import React from 'react';
import { Quote } from 'lucide-react';

export const PhilosophySection: React.FC = () => {
  return (
    <section id="philosophy" className="py-28 border-t border-white/10 relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10">
        <div className="text-center mb-10">
          <span className="text-xs font-mono-tech text-[#C5B28B]">
            Horological Ethos · Geneva
          </span>
        </div>

        <div className="text-center mb-16">
          <h2
            className="font-serif-luxury text-4xl sm:text-5xl md:text-6xl font-light tracking-[0.04em] text-[#F7F5F0] leading-[1.12] mx-auto max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Made to outlast <span className="italic text-[#E2DDD2] font-light">the moment.</span>
          </h2>
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#C5B28B]/50 to-transparent mx-auto mt-8" />
        </div>

        {/* Two-Column Editorial Essay */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-[#B2B8C2] font-sans-precision font-light text-base leading-relaxed">
          <div className="space-y-5">
            <p>
              We live in a culture dominated by the ephemeral — glowing screens that age out within months and interfaces competing relentlessly for fragmented attention.
            </p>
            <p>
              CHRONOVA begins from the opposite conviction. A mechanical watch is an anchor to the present. By storing kinetic tension in coiled springs and releasing it through the steady swing of a balance wheel, time becomes quiet and physical.
            </p>
          </div>

          <div className="space-y-5">
            <p>
              True craft resides in proportion, material honesty, and tactile weight. Every chamfer on Grade 5 titanium on CHRONOVA No. 01 is finished to endure decades of human contact rather than fleeting display lighting.
            </p>
            <p className="text-[#F7F5F0] font-normal">
              When an instrument requires neither batteries nor firmware, its horizon is measured only by dedication — an object kept and passed down unchanged.
            </p>
          </div>
        </div>

        {/* Liquid Glass Manifesto Block */}
        <div className="mt-16 p-8 md:p-12 liquid-glass-elevated rounded-3xl text-center">
          <Quote className="w-7 h-7 text-[#C5B28B]/40 mx-auto mb-4" />
          <blockquote className="font-serif-luxury text-2xl md:text-3xl font-light text-[#F7F5F0] tracking-wide max-w-2xl mx-auto leading-snug">
            "We do not measure the passage of time to count its loss, but to give weight to its presence."
          </blockquote>
          <div className="mt-6 text-xs font-mono-tech text-[#C5B28B]">
            CHRONOVA Atelier Manifesto · Geneva
          </div>
        </div>
      </div>
    </section>
  );
};
