import React from 'react';
import { HorologicalLoupe } from './HorologicalLoupe';

export const ShowroomStudio: React.FC = () => {
  return (
    <section id="studio" className="relative w-full py-24 border-t border-white/10 flex flex-col justify-between overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full z-10 mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
          <div>
            <div className="text-xs font-mono-tech text-[#C5B28B] mb-2 flex items-center space-x-2">
              <span>Atelier Showroom</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#9CA3AF]">Optical Loupe Inspection</span>
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl md:text-5xl font-light tracking-[0.04em] text-[#F7F5F0]">
              Inspect Chronova No. 01
            </h2>
          </div>
          <p className="font-sans-precision text-sm text-[#A2A7B0] max-w-md font-light leading-relaxed">
            Hover across the watch to engage the watchmaker’s loupe. Examine brushed Grade 5 titanium, hand-lapped bevels, and Côtes de Genève bridges.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full z-10">
        <HorologicalLoupe currentView="dial" />
      </div>
    </section>
  );
};
