/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ARCHIVO: Frontend/src/landing/Catalog.tsx
 * QUÉ ES: Catálogo completo con buscador, filtros, orden y grid de tarjetas.
 * DÓNDE SE VE: Inicio → bloque 5 ("Catálogo") y pestaña "Catálogo".
 * SE RENDERIZA DESDE: App.tsx (dos veces).
 * PROPS: perfumes, onSelectPerfume,
 *        initialFilter (opcional; hoy no se usa desde App).
 * QUÉ TOCAR:
 *   - Filtros y orden → estado `filters` + `filteredPerfumes`.
 *   - Barra de búsqueda / género / orden → bloque "Search & Top Action Bar".
 *   - Panel lateral de filtros → bloque "Filters Sidebar".
 *   - Tarjeta de producto → bloque "Product Grid Area".
 *   - Precio máximo del slider → min/max en el input range.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, ShoppingBag, Eye, RotateCcw, Check } from 'lucide-react';
import { Perfume, PerfumeSize, FilterState, Gender, OlfactoryFamily } from '../types';
import { Reveal } from '../components/Reveal';

interface CatalogProps {
  perfumes: Perfume[];
  onSelectPerfume: (perfume: Perfume) => void;
  /** Agrega un perfume con la presentación elegida a la bolsa. */
  onAddToCart: (perfume: Perfume, sizeMl: number, priceDOP: number) => void;
  initialFilter?: Partial<FilterState>;
}

// ¿La presentación (ml) tiene unidades disponibles?
const sizeHasStock = (size: PerfumeSize): boolean =>
  size.inStock && (size.stock === null || size.stock === undefined || size.stock > 0);

export const Catalog: React.FC<CatalogProps> = ({
  perfumes,
  onSelectPerfume,
  onAddToCart,
  initialFilter,
}) => {
  const [filters, setFilters] = useState<FilterState>({
    search: initialFilter?.search || '',
    gender: initialFilter?.gender || 'Todos',
    category: initialFilter?.category || 'Todos',
    family: initialFilter?.family || 'Todos',
    brand: initialFilter?.brand || 'Todas',
    maxPrice: initialFilter?.maxPrice || 45000,
    sortBy: initialFilter?.sortBy || 'featured',
  });

  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>({});
  // Para mostrar feedback visual "✓ Agregado" al pulsar el botón
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  const families: OlfactoryFamily[] = [
    'Amaderada',
    'Oriental / Ámbar',
    'Floral',
    'Cítrica / Fresca',
    'Gourmand / Especiada',
    'Cuero / Chipre',
  ];

  // ── LÓGICA DE FILTRADO Y ORDEN ─────────────────────────────────────────────
  // Aplica búsqueda por nombre/casa/familia/notas, género, categoría, familia,
  // casa y precio máximo. Luego ordena según `filters.sortBy`.
  const filteredPerfumes = useMemo(() => {
    return perfumes
      .filter((perfume) => {
        // Search filter
        if (filters.search.trim()) {
          const q = filters.search.toLowerCase();
          const matchName = perfume.name.toLowerCase().includes(q);
          const matchHouse = perfume.house.toLowerCase().includes(q);
          const matchFamily = perfume.family.toLowerCase().includes(q);
          const matchNotes = [
            ...perfume.topNotes,
            ...perfume.heartNotes,
            ...perfume.baseNotes,
          ].some((note) => note.toLowerCase().includes(q));
          if (!matchName && !matchHouse && !matchFamily && !matchNotes) return false;
        }

        // Gender filter
        if (filters.gender !== 'Todos' && perfume.gender !== filters.gender) {
          return false;
        }

        // Category filter
        if (filters.category !== 'Todos' && perfume.category !== filters.category) {
          return false;
        }

        // Olfactory family filter
        if (filters.family !== 'Todos' && perfume.family !== filters.family) {
          return false;
        }

        // Brand filter
        if (filters.brand !== 'Todas' && perfume.house !== filters.brand) {
          return false;
        }

        // Price filter (based on default base size price)
        const basePrice = perfume.sizes[0].priceDOP;
        if (basePrice > filters.maxPrice) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'price-asc') {
          return a.sizes[0].priceDOP - b.sizes[0].priceDOP;
        }
        if (filters.sortBy === 'price-desc') {
          return b.sizes[0].priceDOP - a.sizes[0].priceDOP;
        }
        if (filters.sortBy === 'name-asc') {
          return a.name.localeCompare(b.name);
        }
        // Featured
        return (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0);
      });
  }, [perfumes, filters]);

  const handleResetFilters = () => {
    setFilters({
      search: '',
      gender: 'Todos',
      category: 'Todos',
      family: 'Todos',
      brand: 'Todas',
      maxPrice: 45000,
      sortBy: 'featured',
    });
  };

  return (
    <section id="catalogo-section" className="py-12 bg-[#050505] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[11px] font-sans tracking-[0.28em] text-[#D4AF37] uppercase font-semibold">
            Colección Selecta
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#FAF7F0] mt-2 mb-3 font-normal">
            Catálogo de Perfumes
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
            Precios oficiales en Pesos Dominicanos (RD$). Cada botella incluye certificado de originalidad y número de lote verificable.
          </p>
        </Reveal>

        {/* Search & Top Action Bar */}
        <Reveal delay={0.08} className="bg-[#111111] p-4 rounded-lg border border-[#262626] mb-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8B8B8]" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Buscar por perfume, casa, notas (ej. Oud, Vainilla, Bergamota)..."
              className="w-full bg-[#050505] border border-[#262626] focus:border-[#D4AF37] text-xs sm:text-sm text-[#FAF7F0] pl-10 pr-4 py-2.5 rounded-md outline-none transition-colors placeholder:text-[#666]"
            />
            {filters.search && (
              <button
                onClick={() => setFilters({ ...filters, search: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#B8B8B8] hover:text-[#FAF7F0]"
              >
                Limpiar
              </button>
            )}
          </div>

          {/* Quick Segmented Gender Control */}
          <div className="flex items-center gap-1.5 bg-[#050505] p-1.5 rounded-lg border border-[#2a2a2a] w-full sm:w-auto overflow-x-auto no-scrollbar shadow-inner">
            {[
              { id: 'Todos', label: 'Todos' },
              { id: 'Hombre', label: 'Hombre' },
              { id: 'Mujer', label: 'Mujer' },
              { id: 'Unisex', label: 'Unisex' },
            ].map(({ id, label }) => {
              const isActive = filters.gender === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilters({ ...filters, gender: id as FilterState['gender'] })}
                  className={`flex-1 sm:flex-initial text-center px-3.5 py-1.5 text-xs font-sans rounded-md transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#D4AF37] to-[#FFD76A] text-[#050505] font-bold shadow-md'
                      : 'text-[#B8B8B8] hover:text-[#FAF7F0] hover:bg-[#151515]'
                  }`}
                  aria-pressed={isActive}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Sort & Mobile Filter Toggle */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={filters.sortBy}
              onChange={(e) =>
                setFilters({ ...filters, sortBy: e.target.value as FilterState['sortBy'] })
              }
              className="flex-1 sm:flex-initial bg-[#050505] border border-[#262626] text-[#FAF7F0] text-xs px-3 py-2.5 rounded-md focus:border-[#D4AF37] outline-none cursor-pointer"
            >
              <option value="featured">Destacados / Más vendidos</option>
              <option value="price-asc">Precio: Menor a Mayor</option>
              <option value="price-desc">Precio: Mayor a Menor</option>
              <option value="name-asc">Nombre: A a la Z</option>
            </select>

            <button
              onClick={() => setShowFiltersMobile(!showFiltersMobile)}
              className="lg:hidden flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#050505] border border-[#262626] text-xs text-[#D4AF37] rounded-md shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros</span>
            </button>
          </div>
        </Reveal>

        {/* Main Grid Layout with Desktop Sidebar Filter */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar (Always visible on desktop, toggleable on mobile) */}
          <Reveal
            as="aside"
            direction="left"
            className={`lg:col-span-1 space-y-6 bg-[#111111] p-5 rounded-lg border border-[#262626] h-fit ${
              showFiltersMobile ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
              <span className="font-serif text-base text-[#FAF7F0] font-semibold tracking-wide">
                Filtros de Búsqueda
              </span>
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-1 text-[11px] text-[#B8B8B8] hover:text-[#D4AF37] transition-colors"
                title="Restablecer todos los filtros"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Restablecer</span>
              </button>
            </div>

            {/* Category / Typology */}
            <div>
              <label className="block text-[11px] font-sans uppercase tracking-wider text-[#D4AF37] font-semibold mb-2">
                Categoría
              </label>
              <div className="space-y-1.5 text-xs">
                {(['Todos', 'Nicho', 'Diseñador'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilters({ ...filters, category: cat })}
                    className={`block w-full text-left px-2.5 py-1.5 rounded transition-colors ${
                      filters.category === cat
                        ? 'bg-[#D4AF37]/15 text-[#D4AF37] font-semibold'
                        : 'text-[#B8B8B8] hover:text-[#FAF7F0] hover:bg-[#050505]'
                    }`}
                  >
                    {cat === 'Todos' ? 'Todas las Categorías' : `Perfumería ${cat}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Olfactory Family */}
            <div>
              <label className="block text-[11px] font-sans uppercase tracking-wider text-[#D4AF37] font-semibold mb-2">
                Familia Olfativa
              </label>
              <div className="space-y-1 text-xs">
                <button
                  onClick={() => setFilters({ ...filters, family: 'Todos' })}
                  className={`block w-full text-left px-2.5 py-1.5 rounded transition-colors ${
                    filters.family === 'Todos'
                      ? 'bg-[#D4AF37]/15 text-[#D4AF37] font-semibold'
                      : 'text-[#B8B8B8] hover:text-[#FAF7F0] hover:bg-[#050505]'
                  }`}
                >
                  Todas las familias
                </button>
                {families.map((fam) => (
                  <button
                    key={fam}
                    onClick={() => setFilters({ ...filters, family: fam })}
                    className={`block w-full text-left px-2.5 py-1.5 rounded transition-colors ${
                      filters.family === fam
                        ? 'bg-[#D4AF37]/15 text-[#D4AF37] font-semibold'
                        : 'text-[#B8B8B8] hover:text-[#FAF7F0] hover:bg-[#050505]'
                    }`}
                  >
                    {fam}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range in DOP */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-sans uppercase tracking-wider text-[#D4AF37] font-semibold mb-2">
                <span>
                  {filters.maxPrice <= 8000
                    ? 'Precio Menor o Igual a'
                    : filters.maxPrice >= 45000
                      ? 'Precio Mayor o Igual a'
                      : 'Precio Máximo'}
                </span>
                <span className="text-[#FAF7F0] font-mono tabular-nums">
                  RD$ {filters.maxPrice.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="8000"
                max="45000"
                step="1000"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                className="w-full accent-[#D4AF37] bg-[#262626] h-1.5 rounded cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#B8B8B8] mt-1 tabular-nums">
                <span>RD$ 8,000</span>
                <span>RD$ 45,000</span>
              </div>
            </div>
          </Reveal>

          {/* Product Grid Area */}
          <div className="lg:col-span-3">
            {(filters.search ||
              filters.gender !== 'Todos' ||
              filters.category !== 'Todos' ||
              filters.family !== 'Todos' ||
              filters.brand !== 'Todas' ||
              filters.maxPrice < 45000) && (
              <div className="flex items-center justify-between mb-4 text-xs text-[#B8B8B8]">
                <span className="text-[#D4AF37] text-[11px]">
                  Filtros activos aplicados
                </span>
              </div>
            )}

            {/* Results Counter Bar */}
            <div className="flex items-center justify-between text-xs text-[#888] font-sans mb-5 pb-2.5 border-b border-[#222]">
              <div className="flex items-center gap-2">
                <span className="text-[#FAF7F0] font-bold text-sm tabular-nums">{filteredPerfumes.length}</span>
                <span>fragancias disponibles</span>
                {filters.gender !== 'Todos' && (
                  <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30 text-[10px] font-bold uppercase tracking-wider">
                    {filters.gender}
                  </span>
                )}
              </div>
              {filters.search && (
                <div className="text-[11px] text-[#B8B8B8] truncate max-w-[200px] sm:max-w-xs">
                  Búsqueda: <span className="text-[#D4AF37]">"{filters.search}"</span>
                </div>
              )}
            </div>

            {filteredPerfumes.length === 0 ? (
              <div className="bg-[#111111] border border-[#262626] rounded-xl p-12 text-center">
                <p className="font-serif text-xl text-[#FAF7F0] mb-2">
                  No se encontraron fragancias con los filtros seleccionados
                </p>
                <p className="text-xs text-[#B8B8B8] mb-6 max-w-md mx-auto">
                  Prueba a cambiar el género, ajustar el rango de precios o restablecer la búsqueda para explorar toda nuestra cava de perfumes.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#FFD76A] text-[#050505] rounded-md font-sans text-xs font-bold uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer shadow-md"
                >
                  Restablecer Filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredPerfumes.map((perfume, index) => {
                  const selectedIdx = selectedSizes[perfume.id] ?? 0;
                  const currentSize = perfume.sizes[selectedIdx] || perfume.sizes[0];
                  const itemKey = `${perfume.id}-${currentSize.ml}`;
                  const isJustAdded = !!addedItems[itemKey];

                  const handleAdd = (e: React.MouseEvent) => {
                    e.stopPropagation();
                    onAddToCart(perfume, currentSize.ml, currentSize.priceDOP);
                    setAddedItems((prev) => ({ ...prev, [itemKey]: true }));
                    setTimeout(() => {
                      setAddedItems((prev) => ({ ...prev, [itemKey]: false }));
                    }, 1800);
                  };

                  return (
                    <Reveal key={perfume.id} delay={(index % 3) * 0.08} className="h-full">
                      <article
                        onClick={() => onSelectPerfume(perfume)}
                        className="group h-full bg-[#111111] border border-[#262626] hover:border-[#D4AF37]/60 rounded-xl overflow-hidden transition-all duration-300 flex flex-col justify-between cursor-pointer hover:-translate-y-1.5 hover:shadow-[0_12px_35px_rgba(0,0,0,0.7)]"
                      >
                        {/* Card Image Area (65-75% visual weight) */}
                        <div className="relative aspect-[4/3] bg-[#0c0c0c] overflow-hidden">
                          <img
                            src={perfume.image}
                            alt={`${perfume.name} - ${perfume.house}`}
                            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                          />

                          {/* Badges */}
                          <div className="absolute top-3 left-3 flex flex-col gap-1 items-start z-10">
                            {perfume.isBestseller && (
                              <span className="text-[9px] tracking-[0.16em] uppercase font-sans font-bold px-2 py-0.5 bg-[#D4AF37] text-[#050505] rounded shadow-md">
                                Destacado del Mes
                              </span>
                            )}
                            {perfume.isNew && (
                              <span className="text-[9px] tracking-[0.16em] uppercase font-sans font-semibold px-2 py-0.5 bg-[#050505]/90 text-[#FFD76A] border border-[#D4AF37]/40 rounded">
                                Lanzamiento
                              </span>
                            )}
                          </div>

                          {/* Gender Pill top right */}
                          <span className="absolute top-3 right-3 z-10 text-[9px] uppercase font-sans font-semibold tracking-wider px-2 py-0.5 bg-[#050505]/85 text-[#B8B8B8] border border-[#333] rounded">
                            {perfume.gender}
                          </span>

                          {/* Quick View Hover Strip */}
                          <div className="absolute inset-x-0 bottom-0 py-2.5 bg-gradient-to-t from-[#050505] via-[#050505]/85 to-transparent flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span className="text-[11px] text-[#FAF7F0] font-medium">Ver detalles y pirámide olfativa</span>
                          </div>
                        </div>

                        {/* Content Area */}
                        <div className="p-4 flex flex-col flex-1 justify-between">
                          <div>
                            {/* House & Concentration */}
                            <div className="flex items-center justify-between text-[11px] text-[#B8B8B8] mb-1">
                              <span className="uppercase tracking-wider font-sans font-bold text-[#D4AF37]">
                                {perfume.house}
                              </span>
                              <span className="font-sans text-[10px] text-[#888]">{perfume.concentration}</span>
                            </div>

                            {/* Perfume Name */}
                            <h3 className="font-serif text-lg font-semibold text-[#FAF7F0] group-hover:text-[#F5E6B3] transition-colors leading-snug line-clamp-1 mb-1">
                              {perfume.name}
                            </h3>

                            {/* Olfactory Family */}
                            <div className="text-[11px] text-[#888] flex items-center gap-1.5 mb-2.5">
                              <span>{perfume.family}</span>
                            </div>

                            {/* Apartado interactivo de selección de presentación (ml) */}
                            <div className="mb-3.5">
                              <span className="text-[10px] uppercase tracking-wider text-[#888] font-sans block mb-1.5">
                                Seleccionar presentación:
                              </span>
                              <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
                                {perfume.sizes.map((s, idx) => {
                                  const isSelected = selectedIdx === idx;
                                  return (
                                    <button
                                      key={s.ml}
                                      type="button"
                                      onClick={() => setSelectedSizes((prev) => ({ ...prev, [perfume.id]: idx }))}
                                      className={`text-[11px] px-2.5 py-1 rounded font-sans transition-all cursor-pointer ${
                                        isSelected
                                          ? 'bg-[#D4AF37] text-[#050505] font-bold shadow-sm ring-1 ring-[#FFD76A]'
                                          : 'bg-[#181818] border border-[#2e2e2e] text-[#B8B8B8] hover:border-[#D4AF37]/50 hover:text-[#FAF7F0]'
                                      }`}
                                      title={`Seleccionar ${s.ml} ml - RD$ ${s.priceDOP.toLocaleString()}`}
                                    >
                                      {s.ml} ml
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Price & Add to Cart Button */}
                          <div className="pt-3 border-t border-[#1f1f1f] flex items-center justify-between gap-2">
                            <div className="flex flex-col shrink-0">
                              <span className="text-[9px] uppercase tracking-wider text-[#888] font-sans">
                                {currentSize.ml} ml
                              </span>
                              <span className="font-sans font-bold text-sm sm:text-base text-[#FAF7F0] tabular-nums">
                                RD$ {currentSize.priceDOP.toLocaleString()}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={handleAdd}
                              className={`btn-impact px-3.5 sm:px-4 py-2 rounded-md font-sans text-xs font-bold tracking-wider uppercase transition-all duration-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                                isJustAdded
                                  ? 'bg-[#25D366] text-[#050505] shadow-[0_2px_12px_rgba(37,211,102,0.4)]'
                                  : 'bg-gradient-to-r from-[#D4AF37] to-[#B38F24] hover:from-[#FFD76A] hover:to-[#D4AF37] text-[#050505] shadow-[0_2px_12px_rgba(212,175,55,0.3)] hover:shadow-[0_4px_16px_rgba(255,215,106,0.5)]'
                              } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]`}
                              aria-label={`Agregar ${perfume.name} ${currentSize.ml}ml a la bolsa`}
                            >
                              {isJustAdded ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#050505] shrink-0" />
                                  <span>Agregado</span>
                                </>
                              ) : (
                                <>
                                  <ShoppingBag className="w-3.5 h-3.5 text-[#050505] shrink-0" />
                                  <span>Añadir a la bolsa</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
