import React from 'react';
import { Reveal } from '../components/Reveal';

const IMAGE_FILES = [
  'Asad Bourbon.jpeg',
  'Carolina Herrera 212 VIP Black NYC.jpeg',
  'French Avenue Atlantis Extrait.jpeg',
  'French Avenue Irida Extrait.jpeg',
  'Game of Spades Rouge.jpeg',
  'Game of Spades Royale.jpeg',
  'Game of Spades Ruby.jpeg',
  'Game of Spades Wildcard.jpeg',
  'Hawas Atlantis.jpeg',
  'Lataffa Pride Art of Nature.jpeg',
  'Marshmellow Blush.jpeg',
  'Odyssey Aqua.jpeg',
  'Odyssey MandarinSky.jpeg',
  'Paris Corner Khair Felicity.jpeg',
  'Stallion 53.jpeg',
  'Vulcan Baie.jpeg',
  'Vulcan Sable.jpeg',
];

const imageUrl = (file: string) => `/assets/Img/${encodeURI(file)}`;

export const ImageGallery: React.FC = () => (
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
          const name = file.replace(/\.jpeg$/i, '');
          return (
            <Reveal key={file} delay={(index % 4) * 0.06} className="h-full">
              <figure className="group h-full overflow-hidden rounded-lg border border-[#262626] bg-[#0c0c0c] transition-colors duration-300 hover:border-[#D4AF37]/50">
                <div className="aspect-square overflow-hidden">
                  <img
                    src={imageUrl(file)}
                    alt={name}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <figcaption className="px-3 py-3 text-center font-sans text-[11px] leading-snug tracking-wide text-[#F5E6B3]">
                  {name}
                </figcaption>
              </figure>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);
