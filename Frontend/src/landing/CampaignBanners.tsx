/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ARCHIVO: Frontend/src/landing/CampaignBanners.tsx
 * QUÉ ES: Sección "Fragancias Destacadas". Muestra TODOS los perfumes destacados
 *         (los que el Panel Admin marca como favoritos) usando el mismo formato
 *         de tarjeta grande con un enlace a WhatsApp para consultar el precio.
 *         Se arma dinámicamente con el prop `perfumes`; si no hay, no se renderiza nada.
 * DÓNDE SE VE: Inicio → bloque "Fragancias Destacadas".
 * ─────────────────────────────────────────────────────────────────────────────
 */

import React, { useState } from 'react';
import { MessageCircle, Sparkles, Eye, ShoppingBag, Check } from 'lucide-react';
import { Perfume } from '../types';
import { whatsappPerfumeBuyUrl } from '../config';
import { Reveal } from '../components/Reveal';

interface CampaignBannersProps {
  perfumes: Perfume[];
  onSelectPerfumeById: (perfumeId: string) => void;
  onAddToCart?: (perfume: Perfume, sizeMl: number, priceDOP: number) => void;
}

const FALLBACK_IMAGE = '/assets/images/hero_luxury_perfume_1793299734093.jpg';

const notesLine = (perfume: Perfume) =>
  perfume.topNotes.slice(0, 3).join(' · ') || perfume.family;

export const CampaignBanners: React.FC<CampaignBannersProps> = ({
  perfumes,
  onSelectPerfumeById,
  onAddToCart,
}) => {
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  // Sin perfumes destacados no hay nada que mostrar.
  if (!perfumes || perfumes.length === 0) return null;

  return (
    <div className="space-y-10 py-10 bg-[#050505]">
      {/* Divider con shimmer dorado animado */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gold-shimmer-line" />
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado de sección */}
        <Reveal className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-[10px] sm:text-xs uppercase tracking-[0.25em] font-sans font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Selección Exclusiva de la Cava</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF7F0] font-normal tracking-tight">
            Los Más Destacados <span className="italic text-[#D4AF37]">del Mes</span>
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#B8B8B8] max-w-xl mx-auto mt-2 font-light">
            Las creaciones olfativas más codiciadas y elogiadas por nuestros clientes en República Dominicana.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {perfumes.map((perfume, index) => {
            const defaultSize = perfume.sizes[0];
            const buyUrl = whatsappPerfumeBuyUrl(perfume, defaultSize, 1);

            return (
              <Reveal
                key={perfume.id}
                direction={index % 2 === 0 ? 'left' : 'right'}
                delay={0.1 + (index % 2) * 0.1}
              >
                <div
                  onClick={() => onSelectPerfumeById(perfume.id)}
                  className="hover-gold-glow group relative min-h-[300px] aspect-[4/3] sm:aspect-[16/11] rounded-xl overflow-hidden cursor-pointer bg-[#0c0c0c] border border-[#222] hover:border-[#D4AF37]/60 shadow-2xl transition-all duration-300"
                >
                  <img
                    src={perfume.image || FALLBACK_IMAGE}
                    alt={`${perfume.house} ${perfume.name}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/10" />

                  {/* Badge superior */}
                  <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#050505]/90 border border-[#D4AF37]/40 text-[#D4AF37] text-[10px] font-sans font-semibold uppercase tracking-widest shadow-md">
                    <Sparkles className="w-3 h-3" />
                    <span>Destacado del Mes</span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 text-center flex flex-col items-center z-10">
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] font-sans font-semibold text-[#D4AF37] mb-1">
                      {perfume.category === 'Nicho' ? 'Alta Perfumería de Nicho' : 'Diseñador Exclusivo'}
                    </span>
                    <h3 className="font-serif text-[clamp(1.35rem,4vw,2.15rem)] text-[#FAF7F0] font-normal leading-tight line-clamp-2">
                      {perfume.house.toUpperCase()}: <span className="italic">{perfume.name}</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F5E6B3] font-sans mt-1.5 max-w-sm font-light line-clamp-2">
                      {notesLine(perfume)}
                    </p>

                    {defaultSize && defaultSize.priceDOP > 0 && (
                      <div className="mt-2 text-xs font-sans text-[#FAF7F0]">
                        <span className="text-[#888] text-[10px] uppercase tracking-wider mr-1">Presentación {defaultSize.ml} ml:</span>
                        <span className="font-bold text-[#D4AF37] text-sm tabular-nums">RD$ {defaultSize.priceDOP.toLocaleString()}</span>
                      </div>
                    )}

                    {/* Botones de acción en la tarjeta destacada */}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                      {onAddToCart && defaultSize && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(perfume, defaultSize.ml, defaultSize.priceDOP);
                            setAddedItems((prev) => ({ ...prev, [perfume.id]: true }));
                            setTimeout(() => {
                              setAddedItems((prev) => ({ ...prev, [perfume.id]: false }));
                            }, 1800);
                          }}
                          className={`btn-impact px-4 py-2.5 text-xs font-sans font-bold tracking-wider uppercase rounded transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
                            addedItems[perfume.id]
                              ? 'bg-[#25D366] text-[#050505]'
                              : 'bg-[#181818] border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#050505]'
                          }`}
                        >
                          {addedItems[perfume.id] ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#050505]" />
                              <span>Agregado</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Agregar a Bolsa</span>
                            </>
                          )}
                        </button>
                      )}

                      <a
                        href={buyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Comprar ${perfume.house} ${perfume.name} por WhatsApp`}
                        className="btn-impact px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B38F24] hover:from-[#FFD76A] hover:to-[#D4AF37] text-[#050505] text-xs font-sans font-bold tracking-widest uppercase rounded transition-all duration-300 cursor-pointer shadow-[0_0_15px_rgba(212,175,55,0.35)] flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                      >
                        <MessageCircle className="w-4 h-4 text-[#050505]" />
                        <span>Comprar por WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPerfumeById(perfume.id);
                        }}
                        aria-label={`Ver ficha técnica de ${perfume.name}`}
                        className="btn-impact px-4 py-2.5 bg-[#141414]/90 hover:bg-[#FAF7F0] text-[#FAF7F0] hover:text-[#050505] border border-[#444] hover:border-[#FAF7F0] text-xs font-sans font-medium tracking-wider uppercase rounded transition-all duration-300 cursor-pointer flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver Ficha</span>
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
};
