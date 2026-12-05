import React from 'react';
import { HorologicalLoupe } from './HorologicalLoupe';

export const ShowroomStudio: React.FC = () => {
  return (
    <section id="studio" aria-labelledby="studio-heading" className="relative w-full py-16 sm:py-24 lg:py-28 border-t border-white/10 flex flex-col justify-between overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 w-full z-10 mb-8 sm:mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 border-b border-white/10 pb-6">
          <div>
            <div className="text-xs font-mono-tech text-[#C5B28B] mb-2 flex flex-wrap items-center gap-x-2">
              <span>Atelier Showroom</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#B5BBC5]">Optical Loupe Inspection</span>
            </div>
            <h2 id="studio-heading" className="font-serif-luxury fluid-section-title font-normal tracking-[0.03em] text-[#F7F5F0]">
              Inspect Chronova No. 01
            </h2>
          </div>
          <p className="font-sans-precision text-[15px] sm:text-base text-[#B8BEC8] max-w-md leading-relaxed">
            Move your pointer or finger across the watch to engage the watchmaker’s loupe. Examine brushed Grade 5 titanium, hand-lapped bevels, and Côtes de Genève bridges.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 w-full z-10">
        <HorologicalLoupe currentView="dial" />
      </div>
    </section>
  );
};
