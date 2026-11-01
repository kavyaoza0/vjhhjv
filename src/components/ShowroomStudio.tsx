import React from 'react';
import { HorologicalLoupe } from './HorologicalLoupe';

export const ShowroomStudio: React.FC = () => {
  return (
    <section id="studio" className="relative w-full py-24 bg-[#0B0C0E] border-t border-[#F7F5F0]/8 flex flex-col justify-between overflow-hidden">
      {/* Top Header & Context */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full z-10 mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#F7F5F0]/8 pb-6">
          <div>
            <div className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B] mb-2 flex items-center space-x-2">
              <span>Chapter 04 / The Atelier Showroom</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#C5B28B]" />
              <span className="text-[#8E9297]">Optical Loupe Inspection</span>
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl md:text-5xl font-light tracking-[0.08em] text-[#F7F5F0]">
              INSPECT CHRONOVA No. 01
            </h2>
          </div>
          <p className="font-sans-precision text-sm text-[#8E9297] max-w-md font-light leading-relaxed">
            Hover across the timepiece to deploy the 3.5× watchmaker’s optical loupe. Examine genuine titanium brushing, hand-lapped bevels, and Côtes de Genève finishing.
          </p>
        </div>
      </div>

      {/* Main Studio Viewport */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full z-10">
        <HorologicalLoupe currentView="dial" />
      </div>
    </section>
  );
};
