/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ARCHIVO: Frontend/src/landing/Header.tsx
 * QUÉ ES: Barra superior fija. Logo, menú de navegación, buscador,
 *         indicador de moneda, bolsa y menú móvil.
 * DÓNDE SE VE: Arriba de todas las páginas (sticky).
 * SE RENDERIZA DESDE: App.tsx (<Header ... />).
 * PROPS: activeTab, onNavigate, cartCount, onOpenCart, onOpenSearch,
 *        onOpenBrandSystem, onOpenQuiz, onScrollToSection.
 * QUÉ TOCAR:
 *   - Enlaces del menú de escritorio → "Zone 2".
 *   - Botones de buscar / bolsa → "Zone 3".
 *   - Menú móvil → bloque "Mobile Drawer Navigation".
 *   - Para agregar una pestaña nueva, añade el botón y su caso en
 *     `handleNavClick`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import React, { useState } from 'react';
import { ShoppingBag, Search, Menu, X } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

interface HeaderProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenBrandSystem?: () => void;
  onOpenQuiz?: () => void;
  onScrollToSection?: (sectionId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onNavigate,
  cartCount,
  onOpenCart,
  onOpenSearch,
  onOpenBrandSystem,
  onOpenQuiz,
  onScrollToSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionOrTab: string) => {
    if (sectionOrTab === 'catalogo') {
      onNavigate(sectionOrTab);
    } else if (onScrollToSection && sectionOrTab === 'destacados') {
      if (activeTab !== 'inicio') {
        onNavigate('inicio');
        setTimeout(() => onScrollToSection(sectionOrTab), 150);
      } else {
        onScrollToSection(sectionOrTab);
      }
    } else {
      onNavigate('inicio');
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-[#1f1f1f]">
      {/* Main Top Bar (MaxAroma Style: Logo — Nav — Search & Bag) */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Logo */}
        <button
          onClick={() => handleNavClick('inicio')}
          className="flex items-center text-left whitespace-nowrap shrink-0 group focus:outline-none cursor-pointer"
          aria-label="D’ Victor Fragancias Inicio"
        >
          <BrandLogo variant="horizontal" size="md" />
        </button>

        {/* Zone 2: Clean Minimalist Nav Links (MaxAroma reference 1) */}
        <nav className="hidden lg:flex items-center gap-6 text-[11px] uppercase tracking-[0.18em] font-medium font-sans">
          <button
            onClick={() => handleNavClick('inicio')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 ${
              activeTab === 'inicio' ? 'text-[#D4AF37]' : 'text-[#B8B8B8] hover:text-[#FAF7F0]'
            }`}
          >
            Inicio
          </button>
          <button
            onClick={() => handleNavClick('catalogo')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 ${
              activeTab === 'catalogo' ? 'text-[#D4AF37]' : 'text-[#B8B8B8] hover:text-[#FAF7F0]'
            }`}
          >
            Catálogo
          </button>
          <button
            onClick={() => handleNavClick('destacados')}
            className="whitespace-nowrap shrink-0 text-[#B8B8B8] hover:text-[#D4AF37] transition-colors py-1 flex items-center gap-1 cursor-pointer"
          >
            <span>Destacados del Mes</span>
          </button>
        </nav>

        {/* Zone 3: Search Bar & Bag */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Quick Search Button / Input */}
          <button
            onClick={onOpenSearch}
            className="flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 min-h-[38px] bg-[#111] hover:bg-[#191919] border border-[#2a2a2a] rounded-md text-xs text-[#888] hover:text-[#FAF7F0] transition-colors cursor-pointer"
            aria-label="Buscar fragancias"
          >
            <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#D4AF37] shrink-0" />
            <span className="hidden sm:inline text-[11px]">Buscar fragancia...</span>
          </button>

          {/* Shopping Bag Button (MaxAroma style) */}
          <button
            onClick={onOpenCart}
            className="btn-impact flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 min-h-[38px] bg-[#D4AF37] hover:bg-[#FFD76A] text-[#050505] rounded-md font-sans text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-md shrink-0"
            aria-label="Abrir carrito"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bolsa</span>
            <span className="bg-[#050505] text-[#FAF7F0] text-[10px] px-1.5 py-0.5 rounded-full font-mono tabular-nums">
              {cartCount}
            </span>
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden min-w-[38px] min-h-[38px] flex items-center justify-center text-[#FAF7F0] hover:text-[#D4AF37] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-out bg-[#0a0a0a] ${
          mobileMenuOpen ? 'max-h-60 border-b border-[#222] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <div className="px-4 sm:px-6 py-3 space-y-1 font-sans text-xs uppercase tracking-wider">
          <button
            onClick={() => handleNavClick('inicio')}
            className={`block w-full text-left py-3 px-2 rounded transition-colors ${
              activeTab === 'inicio' ? 'text-[#D4AF37] bg-[#141414]' : 'text-[#FAF7F0]'
            }`}
          >
            Inicio
          </button>
          <button
            onClick={() => handleNavClick('catalogo')}
            className={`block w-full text-left py-3 px-2 rounded transition-colors ${
              activeTab === 'catalogo' ? 'text-[#D4AF37] bg-[#141414]' : 'text-[#FAF7F0]'
            }`}
          >
            Catálogo Completo
          </button>
          <button
            onClick={() => handleNavClick('destacados')}
            className="block w-full text-left py-3 px-2 rounded text-[#B8B8B8] hover:text-[#D4AF37] transition-colors"
          >
            Destacados del Mes
          </button>
        </div>
      </div>
    </header>
  );
};
