import React, { useState } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { Perfume, Gender } from '../types';

const IMAGE_FILES = [
  'Asad Bourbon.jpg',
  'Carolina Herrera 212 VIP Black NYC.jpg',
  'French Avenue Atlantis Extrait.jpg',
  'French Avenue Irida Extrait.jpg',
  'Game of Spades Rouge.jpg',
  'Game of Spades Royale.jpg',
  'Game of Spades Ruby.jpg',
  'Game of Spades Wildcard.jpg',
  'Hawas Atlantis.jpg',
  'Lataffa Pride Art of Nature.jpg',
  'Marshmellow Blush.jpg',
  'Odyssey Aqua.jpg',
  'Odyssey MandarinSky.jpg',
  'Paris Corner Khair Felicity.jpg',
  'Stallion 53.jpg',
  'Vulcan Baie.jpg',
  'Vulcan Sable.jpg',
];

const imageUrl = (file: string) => `/assets/Img/${encodeURI(file)}`;

const GENDER_BY_FILE: Record<string, Gender> = {
  'Asad Bourbon.jpg': 'Hombre',
  'Carolina Herrera 212 VIP Black NYC.jpg': 'Hombre',
  'French Avenue Atlantis Extrait.jpg': 'Hombre',
  'Game of Spades Ruby.jpg': 'Hombre',
  'Game of Spades Wildcard.jpg': 'Hombre',
  'Hawas Atlantis.jpg': 'Hombre',
  'Odyssey MandarinSky.jpg': 'Hombre',
  'Stallion 53.jpg': 'Hombre',
  'Paris Corner Khair Felicity.jpg': 'Mujer',
  'French Avenue Irida Extrait.jpg': 'Unisex',
  'Game of Spades Rouge.jpg': 'Unisex',
  'Game of Spades Royale.jpg': 'Unisex',
  'Lataffa Pride Art of Nature.jpg': 'Unisex',
  'Marshmellow Blush.jpg': 'Unisex',
  'Odyssey Aqua.jpg': 'Unisex',
  'Vulcan Baie.jpg': 'Unisex',
  'Vulcan Sable.jpg': 'Unisex',
};

export const GALLERY_PERFUMES: Perfume[] = IMAGE_FILES.map((file) => {
  const name = file.replace(/\.(jpe?g|png|webp)$/i, '');
  return {
    id: `gallery-${file}`,
    name,
    house: 'D’ Victor Fragancias',
    gender: GENDER_BY_FILE[file] || 'Unisex',
    category: 'Nicho',
    family: 'Amaderada',
    concentration: 'Eau de Parfum',
    description: `Fragancia ${name} disponible en D’ Victor Fragancias.`,
    sizes: [{ ml: 100, priceDOP: 0, inStock: true }],
    image: imageUrl(file),
    topNotes: [],
    heartNotes: [],
    baseNotes: [],
    longevity: '8+ horas',
    sillage: 'Moderada',
    bestOccasion: 'Todo uso',
    rating: 5,
    reviewsCount: 0,
    batchCodeExample: 'DV-001',
  };
});

interface ImageGalleryProps {
  perfumes?: Perfume[];
  onAddToCart?: (perfume: Perfume, sizeMl: number, priceDOP: number) => void;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  perfumes = [],
  onAddToCart,
}) => {
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  const handleAdd = (file: string, name: string) => {
    if (!onAddToCart) return;

    const matched = perfumes.find(
      (p) =>
        p.name.toLowerCase().includes(name.toLowerCase()) ||
        name.toLowerCase().includes(p.name.toLowerCase())
    );

    if (matched && matched.sizes.length > 0) {
      const size = matched.sizes[0];
      onAddToCart(matched, size.ml, size.priceDOP);
    } else {
      const fallbackPerfume: Perfume = {
        id: `gallery-${file}`,
        name,
        house: 'D’ Victor Fragancias',
        gender: 'Unisex',
        category: 'Nicho',
        family: 'Amaderada',
        concentration: 'Eau de Parfum',
        description: `Fragancia ${name} disponible en D’ Victor Fragancias.`,
        sizes: [{ ml: 100, priceDOP: 0, inStock: true }],
        image: imageUrl(file),
        topNotes: [],
        heartNotes: [],
        baseNotes: [],
        longevity: '8+ horas',
        sillage: 'Moderada',
        bestOccasion: 'Todo uso',
        rating: 5,
        reviewsCount: 0,
        batchCodeExample: 'DV-001',
      };
      onAddToCart(fallbackPerfume, 100, 0);
    }

    setAddedItems((prev) => ({ ...prev, [file]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [file]: false }));
    }, 1800);
  };

  return (
    <section id="galeria" className="py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gold-shimmer-line mb-10" />

        <Reveal className="text-center mb-9">
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF37] font-sans font-semibold">
            Nuestra Colección
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#FAF7F0] mt-2 font-normal">
            Galería de <span className="italic">Fragancias</span>
          </h2>
        </Reveal>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {IMAGE_FILES.map((file, index) => {
            const name = file.replace(/\.(jpe?g|png|webp)$/i, '');
            const isJustAdded = !!addedItems[file];
            return (
              <Reveal key={file} delay={(index % 4) * 0.06} className="h-full">
                <figure className="group h-full flex flex-col justify-between overflow-hidden rounded-lg border border-[#262626] bg-[#0c0c0c] transition-colors duration-300 hover:border-[#D4AF37]/50">
                  <div>
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={imageUrl(file)}
                        alt={name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <figcaption className="px-3 pt-3 pb-2 text-center font-sans text-[11px] leading-snug tracking-wide text-[#F5E6B3]">
                      {name}
                    </figcaption>
                  </div>

                  {onAddToCart && (
                    <div className="px-3 pb-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAdd(file, name)}
                        className={`w-full py-2 px-3 rounded-md font-sans text-[11px] font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                          isJustAdded
                            ? 'bg-[#25D366] text-[#050505]'
                            : 'bg-gradient-to-r from-[#D4AF37] to-[#B38F24] hover:from-[#FFD76A] hover:to-[#D4AF37] text-[#050505] shadow-[0_2px_10px_rgba(212,175,55,0.25)]'
                        }`}
                        aria-label={`Añadir ${name} a la bolsa`}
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
                  )}
                </figure>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
