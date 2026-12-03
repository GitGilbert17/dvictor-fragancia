/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ARCHIVO: Frontend/src/landing/App.tsx
 * QUÉ ES: Componente raíz de la app. Guarda el estado global (carrito,
 *         pestaña activa, modales) y decide qué se renderiza.
 * DÓNDE SE VE: Toda la página (Inicio / Catálogo / Showroom) + modales.
 * QUÉ TOCAR:
 *   - Estado global (carrito en memoria, modales) → bloque "ESTADO GLOBAL".
 *   - Lógica de la bolsa → funciones `handleUpdateQuantity`,
 *     `handleRemoveFromCart`, `handleClearCart`.
 *   - Pestañas / scroll → `handleNavigate`, `handleScrollToSection`.
 *   - Qué aparece en Inicio → bloque "ROUTER DE PESTAÑAS" (`activeTab`).
 *   - Orden de los modales → bloque "MODALES GLOBALES" al final del return.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './Header';
import { Hero } from './Hero';
import { PerfumeCarousel } from './PerfumeCarousel';
import { CampaignBanners } from './CampaignBanners';
import { Catalog } from './Catalog';
import { ProductDetailModal } from './ProductDetailModal';
import { CartDrawer } from './CartDrawer';
import { SearchModal } from './SearchModal';
import { OrderConfirmationModal } from './OrderConfirmationModal';
import { Footer } from './Footer';
import { ImageGallery, GALLERY_PERFUMES } from './ImageGallery';
import { productService } from '../services/productService';
import { realtime } from '../services/realtimeService';
import { Perfume, CartItem, CheckoutFormData, OrderItem } from '../types';

// Límite de unidades para UNA presentación (ml). Cada ml se limita por
// separado; `null`/`undefined` = sin límite definido.
const stockLimitOfSize = (perfume: Perfume, sizeMl: number): number => {
  const size = perfume.sizes.find((s) => s.ml === sizeMl);
  const stock = size?.stock;
  return stock === null || stock === undefined ? Infinity : Math.max(0, stock);
};

// ── ESTADO GLOBAL ───────────────────────────────────────────────────────────
// Pestaña activa, modales y carrito (en memoria). El catálogo público se carga
// siempre desde el backend (solo productos visibles en el Panel Admin).
export default function App() {
  const [activeTab, setActiveTab] = useState<string>('inicio');
  // tabKey sube con cada cambio de tab para forzar remount y disparar la animación CSS
  const [tabKey, setTabKey] = useState(0);
  const [selectedPerfume, setSelectedPerfume] = useState<Perfume | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderId: string;
    total: number;
    formData: CheckoutFormData;
    items: OrderItem[];
  } | null>(null);

  // Catálogo sincronizado con el Backend (solo productos visibles en el Panel Admin)
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [isLoadingPerfumes, setIsLoadingPerfumes] = useState(false);
  /** true si el backend respondió al menos una vez con éxito */
  const [backendAvailable, setBackendAvailable] = useState(false);

  const loadPerfumes = async () => {
    try {
      setIsLoadingPerfumes(true);
      const data = await productService.getClientPerfumes(true);
      if (data && data.length > 0) {
        setBackendAvailable(true);
      }
      setPerfumes(data || []);
    } catch (err) {
      console.warn('Backend no disponible, usando catálogo estático.');
    } finally {
      setIsLoadingPerfumes(false);
    }
  };

  useEffect(() => {
    loadPerfumes();

    // Sincronización en tiempo real: si un administrador edita un perfume,
    // actualiza el precio, cambia el stock o la disponibilidad, la Landing Page
    // y el catálogo se refrescan automáticamente para el cliente.
    // Solo se suscribe — el realtimeService gestiona los reintentos SSE.
    const unsubscribe = realtime.on('products_updated', () => {
      loadPerfumes();
    });

    return () => unsubscribe();
  }, []);

  // Al abrir la bolsa, refrescamos el catálogo SOLO si el backend está disponible
  useEffect(() => {
    if (isCartOpen && backendAvailable) loadPerfumes();
  }, [isCartOpen]);

  // Carrito en memoria (sin persistencia): vive solo mientras la pestaña esté
  // abierta. Todo lo que se muestra sale del backend.
  const [cart, setCart] = useState<CartItem[]>([]);

  // Mantén el carrito sincronizado con el catálogo administrado: al cargar los
  // perfumes (o al cambiar su stock), actualizamos la "foto" de cada ítem y
  // recortamos la cantidad si supera el stock disponible.
  useEffect(() => {
    if (perfumes.length === 0) return;
    setCart((prevCart) => {
      let changed = false;
      const next = prevCart
        .map((item) => {
          const fresh = perfumes.find((p) => p.id === item.perfume.id);
          if (!fresh) return item;

          const stockLimit = stockLimitOfSize(fresh, item.sizeMl);
          const quantity = Math.min(item.quantity, stockLimit);

          const needsUpdate =
            quantity !== item.quantity ||
            item.perfume.stock !== fresh.stock ||
            item.perfume.image !== fresh.image ||
            item.perfume.name !== fresh.name ||
            JSON.stringify(item.perfume.sizes) !== JSON.stringify(fresh.sizes);

          if (!needsUpdate) return item;

          changed = true;
          return { ...item, quantity, perfume: { ...item.perfume, ...fresh } };
        })
        .filter((item): item is CartItem => item !== null && item.quantity > 0);

      return changed ? next : prevCart;
    });
  }, [perfumes]);

  // Stock real de una presentación (ml), tomado del catálogo actual (fuente de
  // verdad), con respaldo en la copia guardada en el carrito.
  const resolveStockLimit = (perfume: Perfume, sizeMl: number): number => {
    const fresh = perfumes.find((p) => p.id === perfume.id);
    return stockLimitOfSize(fresh ?? perfume, sizeMl);
  };

  // ── CATÁLOGO VISIBLE EN LA LANDING ──────────────────────────────────────────
  // El cliente NUNCA ve cantidades de stock. Además, las presentaciones (ml) que
  // se quedaron en 0 no se muestran (en vez de aparecer como "Agotado"), y un
  // perfume sin ninguna presentación disponible desaparece del catálogo.
  // El stock real se conserva aparte (en `perfumes`) para limitar la bolsa.
  const catalogPerfumes = useMemo(() => {
    return perfumes
      .map((p) => ({
        ...p,
        sizes: p.sizes.filter(
          (s) => s.stock === null || s.stock === undefined || s.stock > 0
        ),
      }))
      .filter((p) => p.sizes.length > 0);
  }, [perfumes]);

  // Cart operations
  const handleAddToCart = (perfume: Perfume, sizeMl: number, priceDOP: number, quantityToAdd: number = 1) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.perfume.id === perfume.id && item.sizeMl === sizeMl
      );
      const stockLimit = resolveStockLimit(perfume, sizeMl);

      if (existing) {
        const nextQty = Math.min(existing.quantity + quantityToAdd, stockLimit);
        return prev.map((item) =>
          item.perfume.id === perfume.id && item.sizeMl === sizeMl
            ? { ...item, quantity: nextQty }
            : item
        );
      }

      return [
        ...prev,
        {
          perfume,
          sizeMl,
          priceDOP,
          quantity: Math.min(quantityToAdd, stockLimit),
        },
      ];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (perfumeId: string, sizeMl: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.perfume.id === perfumeId && item.sizeMl === sizeMl) {
            // Nunca permite superar el stock de esa presentación (catálogo actual).
            const newQty = Math.min(item.quantity + delta, resolveStockLimit(item.perfume, item.sizeMl));
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveFromCart = (perfumeId: string, sizeMl: number) => {
    setCart((prev) =>
      prev.filter((item) => !(item.perfume.id === perfumeId && item.sizeMl === sizeMl))
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleOrderPlaced = (orderId: string, total: number, formData: CheckoutFormData) => {
    // Congelamos los perfumes del pedido para el recibo y para registrar el
    // pedido en el backend (lo confirma el Panel Admin).
    const items: OrderItem[] = cart.map((item) => ({
      perfumeId: item.perfume.id,
      variantId:
        item.perfume.sizes.find((s) => s.ml === item.sizeMl)?.variantId ||
        item.perfume.id,
      perfumeName: item.perfume.name,
      house: item.perfume.house,
      image: item.perfume.image,
      sizeMl: item.sizeMl,
      priceDOP: item.priceDOP,
      quantity: item.quantity,
    }));

    setOrderConfirmation({ orderId, total, formData, items });
    setCart([]);
    setIsCartOpen(false);
  };

  const handleSelectPerfumeById = (perfumeId: string) => {
    // Buscamos en el catálogo visible (sin presentaciones agotadas).
    const found = catalogPerfumes.find((p) => p.id === perfumeId);
    if (found) {
      setSelectedPerfume(found);
    }
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
    setTabKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToSection = (sectionId: string) => {
    if (activeTab !== 'inicio') {
      setActiveTab('inicio');
      setTabKey((k) => k + 1);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const searchablePerfumes = useMemo(
    () => (catalogPerfumes.length > 0 ? catalogPerfumes : GALLERY_PERFUMES),
    [catalogPerfumes]
  );

  // Listas dinámicas del inicio: si hay destacados del Panel Admin los usa;
  // si no hay, selecciona 4 fragancias al azar para la sección Destacados del Mes.
  const featuredList = useMemo(() => {
    const bestsellers = catalogPerfumes.filter((p) => p.isBestseller);
    if (bestsellers.length > 0) return bestsellers;
    const pool = [...searchablePerfumes];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 4);
  }, [catalogPerfumes, searchablePerfumes]);

  // ── LANDING PAGE PÚBLICA DEL CLIENTE ─────────────────────────────────────
  // Orden visual: Header → contenido según pestaña (Inicio/Catálogo) → Footer → modales.
  // Los clientes NO ven ningún acceso ni botón hacia el panel de administración.
  return (
    <div className="min-h-screen bg-[#050505] text-[#FAF7F0] flex flex-col font-sans selection:bg-[#D4AF37] selection:text-[#050505]">
      {/* Minimalist Top Bar (MaxAroma style: Zone 1 - Zone 2 - Zone 3) */}
      <Header
        activeTab={activeTab}
        onNavigate={handleNavigate}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onScrollToSection={handleScrollToSection}
      />

      {/* Main Content Router */}
      <main className="flex-1">
        {activeTab === 'inicio' && (
          <div key={`inicio-${tabKey}`} className="page-transition-enter">
            {/* 1. Inicio (Hero): fondo Wildcard permanente + slider de perfumes
                DESTACADOS del catálogo cuando los hay. */}
            <Hero
              featuredPerfumes={featuredList}
              onShopClick={() => handleNavigate('catalogo')}
              onExploreFeatured={() => handleScrollToSection('destacados')}
            />

            {/* 2. Fragancias Destacadas: todos los perfumes marcados como destacados,
                con el mismo formato de tarjeta grande y su enlace a WhatsApp. */}
            {featuredList.length > 0 && (
              <div id="destacados" className="scroll-mt-20">
                <CampaignBanners
                  perfumes={featuredList}
                  onSelectPerfumeById={handleSelectPerfumeById}
                  onAddToCart={handleAddToCart}
                />
              </div>
            )}

            {/* 3. Carrusel de Catálogo: muestra todo el catálogo.
                "Ver Todo" lleva a la pestaña Catálogo del nav. */}
            {catalogPerfumes.length > 0 && (
              <div id="catalogo-carousel">
                <PerfumeCarousel
                  title="Catálogo"
                  subtitle="Todas Nuestras Fragancias"
                  perfumes={catalogPerfumes}
                  onSelectPerfume={(perfume) => setSelectedPerfume(perfume)}
                  onAddToCart={handleAddToCart}
                  onSeeMore={() => handleNavigate('catalogo')}
                  enableScrollReveal={true}
                />
              </div>
            )}

            <ImageGallery
              perfumes={catalogPerfumes}
              onAddToCart={handleAddToCart}
            />

          </div>
        )}

        {activeTab === 'catalogo' && (
          <div key={`catalogo-${tabKey}`} className="page-transition-enter pt-4">
            <Catalog
              perfumes={catalogPerfumes}
              onSelectPerfume={(perfume) => setSelectedPerfume(perfume)}
              onAddToCart={handleAddToCart}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={handleNavigate}
      />

      {/* PDP Modal (FragranceNet Reference 2) */}
      <ProductDetailModal
        perfume={selectedPerfume}
        onClose={() => setSelectedPerfume(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart & Dominican Checkout Slide-over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onOrderPlaced={handleOrderPlaced}
        onExplore={() => {
          setIsCartOpen(false);
          handleNavigate('catalogo');
        }}
      />

      {/* Instant Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        perfumes={searchablePerfumes}
        onSelectPerfume={(perfume) => setSelectedPerfume(perfume)}
      />

      {/* Order Confirmation */}
      <OrderConfirmationModal
        orderInfo={orderConfirmation}
        onClose={() => setOrderConfirmation(null)}
      />
    </div>
  );
}
