import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Cpu, Zap, Activity, Clock, ShieldCheck, Info } from 'lucide-react';
import { watchImages } from '../assets/images';

interface HorologicalPrinciple {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  description: string;
  specification: string;
  materials: string;
  hotspot: { x: number; y: number };
}

const PRINCIPLES: HorologicalPrinciple[] = [
  {
    id: 'energy',
    title: '01. Energy Storage',
    subtitle: 'Twin Co-Axial Mainspring Barrels',
    icon: Zap,
    description:
      'Rather than relying on a single large mainspring that delivers uneven torque as it unwinds, Calibre C-01 utilizes twin series-coupled barrels for smooth, isochronous power delivery across 72 hours.',
    specification: '72 Hours Isochronous Torque Delivery',
    materials: 'Nivaflex mainsprings in circular-brushed barrels',
    hotspot: { x: 46, y: 31 },
  },
  {
    id: 'transmission',
    title: '02. Power Transmission',
    subtitle: 'Precision Cycloidal Gear Train',
    icon: Cpu,
    description:
      'Rotational force moves from the twin barrels through the center, third, and fourth wheels. Cycloidal gear tooth geometry minimizes backlash and friction losses across the full power reserve.',
    specification: '4-Stage Micro-Pinion Train · ±0.002 mm Tolerance',
    materials: 'Hardened beryllium bronze with mirror-polished arbors',
    hotspot: { x: 56, y: 50 },
  },
  {
    id: 'oscillation',
    title: '03. Oscillation & Regulation',
    subtitle: 'Variable-Inertia Balance & Silicon Hairspring',
    icon: Activity,
    description:
      'The regulating organ beats at a calm 21,600 vibrations per hour (3 Hz). Four inertia weights on the balance rim allow micro-poising without disturbing the concentric breathing of the hairspring.',
    specification: '21,600 VPH (3 Hz) · Free-Sprung Balance',
    materials: 'Glucydur balance rim with anti-magnetic hairspring',
    hotspot: { x: 75, y: 50 },
  },
  {
    id: 'display',
    title: '04. Jewel Chatons',
    subtitle: 'Friction-Fit Ruby Pivot Bearings',
    icon: Clock,
    description:
      '27 synthetic crimson rubies housed in screwed gold chatons eliminate metal-on-metal wear at high-load gear pivots while adding unmistakable horological depth beneath the sapphire caseback.',
    specification: '27 Synthetic Rubies · Screwed Gold Chatons',
    materials: 'Synthetic corundum rubies & 18K gold chatons',
    hotspot: { x: 52, y: 69 },
  },
  {
    id: 'finishing',
    title: '05. Haute Finition',
    subtitle: 'Côtes de Genève & Blued Screws',
    icon: ShieldCheck,
    description:
      'German silver bridges are decorated with straight Geneva striping, circular perlage graining, and 45-degree hand-beveled chamfers, secured by heat-tempered cornflower blued screws.',
    specification: 'Hand-Filed Anglage · Incabloc Shock Protection',
    materials: 'Untreated German silver & 290°C blued steel screws',
    hotspot: { x: 63, y: 27 },
  },
];

export const MovementSection: React.FC = () => {
  const [selectedPrinciple, setSelectedPrinciple] = useState<HorologicalPrinciple>(PRINCIPLES[2]);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const bgImageY = useTransform(scrollYProgress, [0, 1], [-70, 70]);
  const bgImageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.07, 1.14]);
  const bgImageOpacity = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.03, 0.09, 0.09, 0.03]);
  const focalImageY = useTransform(scrollYProgress, [0, 1], [-22, 22]);

  const handleSelect = (p: HorologicalPrinciple) => {
    setSelectedPrinciple(p);
  };

  return (
    <section
      id="movement"
      ref={sectionRef}
      aria-labelledby="movement-heading"
      className="relative py-16 sm:py-24 lg:py-28 border-t border-white/10 overflow-hidden"
    >
      {/* Subtle GPU-Composited Parallax Background (Zero Blur Filter Cost) */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <motion.div
          style={{
            y: bgImageY,
            scale: bgImageScale,
            opacity: bgImageOpacity,
          }}
          className="absolute -inset-x-12 -inset-y-24 will-change-transform"
        >
          <img
            src={watchImages.casebackCalibre}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover opacity-80 contrast-110 saturate-50"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#050608] via-[#050608]/85 to-[#050608]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 w-full z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono-tech text-[#C5B28B] mb-2">
              <span>Calibre Architecture</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#B5BBC5]">Calibre C-01 Manual Wind</span>
            </div>
            <h2 id="movement-heading" className="font-serif-luxury fluid-section-title font-normal tracking-[0.03em] text-[#F7F5F0]">
              The Architecture of Mechanical Time
            </h2>
          </div>
          <p className="font-sans-precision text-[15px] sm:text-base text-[#B8BEC8] max-w-md leading-relaxed">
            A manual-wind movement engineered from first principles. Inspect each component directly on the exhibition caseback.
          </p>
        </div>

        {/* Exhibition Caseback & Liquid Glass Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch mb-8 sm:mb-10">
          {/* Caseback Photo Stage with Calibrated Hotspots (7 Cols) */}
          <div className="lg:col-span-7 relative aspect-square max-h-[580px] rounded-3xl liquid-glass-elevated p-1.5 sm:p-2 overflow-hidden group">
            <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-[#060709]">
              <motion.div
                style={{ y: focalImageY }}
                className="w-full h-full relative will-change-transform"
              >
                <img
                  src={watchImages.casebackCalibre}
                  alt="Calibre C-01 Mechanical Movement Exhibition Caseback"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover scale-[1.06] select-none pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.08]"
                />

                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#050608]/60 via-transparent to-transparent" />

                {/* Interactive Liquid Glass Callout Pins */}
                {PRINCIPLES.map((p) => {
                  const isSelected = p.id === selectedPrinciple.id;
                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => handleSelect(p)}
                      aria-pressed={isSelected}
                      aria-controls="movement-dossier"
                      aria-label={`Inspect ${p.title}: ${p.subtitle}`}
                      style={{ left: `${p.hotspot.x}%`, top: `${p.hotspot.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center group/pin z-20 rounded-full"
                    >
                      <span
                        className={`w-9 h-9 rounded-full transition-all duration-200 flex items-center justify-center ${
                          isSelected
                            ? 'liquid-glass-pill border-[#C5B28B] scale-110 shadow-[0_0_24px_rgba(197,178,139,0.45)]'
                            : 'liquid-glass-capsule hover:scale-105'
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full transition-colors ${
                            isSelected ? 'bg-[#C5B28B]' : 'bg-white/90'
                          }`}
                        />
                      </span>

                      <span
                        className={`hidden sm:block absolute bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap liquid-glass-capsule px-3 py-1 rounded-xl text-xs font-sans-precision pointer-events-none transition-all duration-200 ${
                          isSelected
                            ? 'text-[#C5B28B] opacity-100'
                            : 'text-[#E8ECF2] opacity-0 group-hover/pin:opacity-100 group-focus-visible/pin:opacity-100'
                        }`}
                      >
                        {p.subtitle}
                      </span>
                    </button>
                  );
                })}

                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 liquid-glass-capsule px-3.5 sm:px-4 py-2 rounded-2xl pointer-events-none max-w-[85%]">
                  <div className="text-xs sm:text-[13px] font-sans-precision font-medium text-[#F7F5F0]">
                    Regulating Organ
                  </div>
                  <div className="text-xs font-mono-tech text-[#B5BBC5]">
                    3 Hz · 21,600 VPH · Free-Sprung Balance
                  </div>
                </div>

                <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 liquid-glass-capsule px-3.5 sm:px-4 py-2 rounded-2xl flex items-center justify-between gap-2 text-xs font-sans-precision text-[#D1D5DB] pointer-events-none">
                  <span className="truncate">Sapphire Exhibition Caseback</span>
                  <span className="text-[#C5B28B] shrink-0">Select pin</span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Active Principle Liquid Glass Dossier (5 Cols) */}
          <div
            id="movement-dossier"
            role="region"
            aria-labelledby="movement-dossier-heading"
            aria-live="polite"
            className="lg:col-span-5 liquid-glass-surface p-6 sm:p-8 rounded-3xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center space-x-2.5 text-xs font-mono-tech text-[#C5B28B] mb-3">
                <selectedPrinciple.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{selectedPrinciple.title}</span>
              </div>
              <h3 id="movement-dossier-heading" className="font-serif-luxury text-2xl sm:text-3xl font-normal text-[#F7F5F0] mb-4 leading-snug">
                {selectedPrinciple.subtitle}
              </h3>
              <p className="font-sans-precision text-[15px] text-[#C4C9D4] leading-relaxed mb-6">
                {selectedPrinciple.description}
              </p>
            </div>

            <div className="space-y-4 pt-6 border-t border-white/10">
              <div>
                <div className="text-xs font-mono-tech text-[#A8AFB9]">
                  Technical Parameter
                </div>
                <div className="text-sm sm:text-[15px] font-sans-precision text-[#F7F5F0] font-medium mt-1 tabular-nums">
                  {selectedPrinciple.specification}
                </div>
              </div>
              <div>
                <div className="text-xs font-mono-tech text-[#A8AFB9]">
                  Material Composition
                </div>
                <div className="text-sm sm:text-[15px] font-sans-precision text-[#C5B28B] mt-1">
                  {selectedPrinciple.materials}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Mechanical Principles Liquid Glass Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4" role="group" aria-label="Movement components">
          {PRINCIPLES.map((p) => {
            const isSelected = selectedPrinciple.id === p.id;
            return (
              <button
                type="button"
                key={p.id}
                onClick={() => handleSelect(p)}
                aria-pressed={isSelected}
                aria-controls="movement-dossier"
                className={`p-4 sm:p-5 text-left rounded-2xl transition-all duration-200 min-h-[44px] ${
                  isSelected
                    ? 'liquid-glass-elevated border-[#C5B28B]/55'
                    : 'liquid-glass-surface hover:bg-white/[0.06]'
                }`}
              >
                <p.icon className={`w-4 h-4 mb-2.5 ${isSelected ? 'text-[#C5B28B]' : 'text-[#A8AFB9]'}`} aria-hidden="true" />
                <div className={`text-sm font-sans-precision font-semibold mb-1 ${
                  isSelected ? 'text-[#F7F5F0]' : 'text-[#D1D5DB]'
                }`}>
                  {p.title.split('. ')[1]}
                </div>
                <div className="text-xs font-sans-precision text-[#A8AFB9] line-clamp-2 leading-snug">
                  {p.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Conceptual Note */}
        <div className="mt-6 liquid-glass-surface px-4 sm:px-5 py-4 rounded-2xl flex items-start space-x-3 text-xs sm:text-[13px] text-[#B8BEC8] font-sans-precision leading-relaxed">
          <Info className="w-4 h-4 text-[#C5B28B] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong className="text-[#F7F5F0] font-medium">Concept Calibre Note:</strong> Calibre C-01 is an original horological concept designed around authentic Swiss mechanical engineering tolerances (21,600 VPH, twin barrels, 72h power reserve).
          </p>
        </div>
      </div>
    </section>
  );
};
