import React from 'react';
import { Quote } from 'lucide-react';

export const PhilosophySection: React.FC = () => {
  return (
    <section id="philosophy" className="py-32 bg-[#0B0C0E] border-t border-[#F7F5F0]/8 relative overflow-hidden">
      {/* Background delicate typography watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.02]">
        <span className="text-[28vw] font-serif-luxury tracking-widest text-[#F7F5F0]">
          PERMANENCE
        </span>
      </div>

      <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10">
        {/* Subtle Section Label */}
        <div className="text-center mb-12">
          <span className="text-[11px] font-mono-tech uppercase tracking-[0.3em] text-[#C5B28B]">
            Chapter 06 / The Horological Ethos
          </span>
        </div>

        {/* Major Editorial Headline */}
        <div className="text-center mb-16">
          <h2 className="font-serif-luxury text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light tracking-[0.06em] text-[#F7F5F0] leading-[1.12]">
            MADE TO OUTLAST<br />
            <span className="italic text-[#E2DDD2] font-light">THE MOMENT.</span>
          </h2>
          <div className="w-16 h-[1px] bg-[#C5B28B]/40 mx-auto mt-8" />
        </div>

        {/* Editorial Text Essay (Two Columns, High Typographic Grace) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-[#9A9EA6] font-sans-precision font-light text-base md:text-lg leading-relaxed">
          <div className="space-y-6">
            <p>
              We live in a culture dominated by the ephemeral — digital screens that flicker into obsolescence within months, disposable interfaces that demand constant attention, and algorithms that quantify time as something to be consumed.
            </p>
            <p>
              CHRONOVA begins from the opposite conviction. A mechanical timepiece is not a mechanism for rushing forward; it is an anchor to the present moment. By capturing kinetic energy within a coiled spring and regulating its release through the quiet harmonic swing of a balance wheel, time transforms from an abstract calculation into a physical, tangible pulse.
            </p>
          </div>

          <div className="space-y-6">
            <p>
              True luxury does not shout. It does not chase ephemeral trends or cloak itself in gratuitous ornament. It resides entirely in proportion, material truth, and quiet mechanical integrity. Every edge of Grade 5 titanium on CHRONOVA No. 01 is finished not to dazzle in a showcase, but to endure decades of honest human contact.
            </p>
            <p className="text-[#F7F5F0] font-normal">
              When a watch requires neither batteries nor firmware, its lifespan is bounded only by the dedication of human hands. It is made not merely for today’s wearer, but as an heirloom whose heartbeat remains unaltered across generations.
            </p>
          </div>
        </div>

        {/* Philosophical Tenet Quote */}
        <div className="mt-20 p-8 md:p-12 bg-[#121418]/60 border border-[#F7F5F0]/8 rounded-lg relative text-center">
          <Quote className="w-8 h-8 text-[#C5B28B]/30 mx-auto mb-4" />
          <blockquote className="font-serif-luxury text-2xl md:text-3xl font-light text-[#F7F5F0] tracking-wide max-w-2xl mx-auto leading-snug">
            "We do not measure the passage of time to count its loss, but to give weight to its presence."
          </blockquote>
          <div className="mt-6 text-xs font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B]">
            CHRONOVA Atelier Manifesto • Geneve
          </div>
        </div>
      </div>
    </section>
  );
};
