import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Cpu, Zap, Activity, Clock, ShieldCheck, Info } from 'lucide-react';
import { watchImages } from '../assets/images';
import { horologyAudio } from '../utils/audio';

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
    horologyAudio.playCrownClick();
  };

  return (
    <section
      id="movement"
      ref={sectionRef}
      className="relative py-28 border-t border-white/10 overflow-hidden"
    >
      {/* Subtle Parallax Background */}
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
            className="w-full h-full object-cover filter blur-[3px] contrast-125 saturate-50"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#050608] via-[#050608]/80 to-[#050608]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-12 w-full z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono-tech text-[#C5B28B] mb-2">
              <span>Calibre Architecture</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#9CA3AF]">Calibre C-01 Manual Wind</span>
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl md:text-5xl font-light tracking-[0.04em] text-[#F7F5F0]" style={{ textWrap: 'balance' }}>
              The Architecture of Mechanical Time
            </h2>
          </div>
          <p className="font-sans-precision text-sm text-[#A2A7B0] max-w-md font-light leading-relaxed">
            A manual-wind movement engineered from first principles. Inspect each component directly on the exhibition caseback.
          </p>
        </div>

        {/* Exhibition Caseback & Liquid Glass Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-10">
          {/* Caseback Photo Stage with Calibrated Hotspots (7 Cols) */}
          <div className="lg:col-span-7 relative aspect-square max-h-[580px] rounded-3xl liquid-glass-elevated p-2 overflow-hidden group">
            <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-[#060709]">
              <motion.div
                style={{ y: focalImageY }}
                className="w-full h-full relative will-change-transform"
              >
                <img
                  src={watchImages.casebackCalibre}
                  alt="Calibre C-01 Mechanical Movement Exhibition Caseback"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.06] select-none pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.08]"
                />

                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#050608]/55 via-transparent to-transparent" />

                {/* Interactive Liquid Glass Callout Pins */}
                {PRINCIPLES.map((p) => {
                  const isSelected = p.id === selectedPrinciple.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelect(p)}
                      style={{ left: `${p.hotspot.x}%`, top: `${p.hotspot.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group/pin z-20 focus:outline-none"
                      title={p.subtitle}
                    >
                      <div className="relative flex items-center justify-center">
                        <span
                          className={`w-9 h-9 rounded-full transition-all duration-200 flex items-center justify-center ${
                            isSelected
                              ? 'liquid-glass-pill border-[#C5B28B] scale-110 shadow-[0_0_24px_rgba(197,178,139,0.45)]'
                              : 'liquid-glass-capsule hover:scale-105'
                          }`}
                        >
                          <span
                            className={`w-2.5 h-2.5 rounded-full transition-colors ${
                              isSelected ? 'bg-[#C5B28B]' : 'bg-white/85'
                            }`}
                          />
                        </span>

                        <div
                          className={`absolute bottom-11 left-1/2 -translate-x-1/2 whitespace-nowrap liquid-glass-capsule px-3 py-1 rounded-xl text-[11px] font-sans-precision pointer-events-none transition-all duration-200 ${
                            isSelected
                              ? 'text-[#C5B28B] opacity-100'
                              : 'text-[#D1D5DB] opacity-0 group-hover/pin:opacity-100'
                          }`}
                        >
                          {p.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}

                <div className="absolute top-4 left-4 liquid-glass-capsule px-4 py-2 rounded-2xl pointer-events-none">
                  <div className="text-xs font-sans-precision font-medium text-[#F7F5F0]">
                    Regulating Organ
                  </div>
                  <div className="text-[11px] font-mono-tech text-[#A5AAB3]">
                    3 Hz · 21,600 VPH · Free-Sprung Balance
                  </div>
                </div>

                <div className="absolute bottom-4 left-4 right-4 liquid-glass-capsule px-4 py-2.5 rounded-2xl flex items-center justify-between text-xs font-sans-precision text-[#B0B6C0] pointer-events-none">
                  <span>Sapphire Exhibition Caseback</span>
                  <span className="text-[#C5B28B]">Select a pin to inspect</span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Active Principle Liquid Glass Dossier (5 Cols) */}
          <div className="lg:col-span-5 liquid-glass-surface p-8 rounded-3xl flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2.5 text-xs font-mono-tech text-[#C5B28B] mb-3">
                <selectedPrinciple.icon className="w-4 h-4" />
                <span>{selectedPrinciple.title}</span>
              </div>
              <h3 className="font-serif-luxury text-2xl md:text-3xl font-light text-[#F7F5F0] mb-4 leading-snug">
                {selectedPrinciple.subtitle}
              </h3>
              <p className="font-sans-precision text-sm text-[#B2B8C2] font-light leading-relaxed mb-6">
                {selectedPrinciple.description}
              </p>
            </div>

            <div className="space-y-4 pt-6 border-t border-white/10">
              <div>
                <div className="text-[11px] font-mono-tech text-[#9CA3AF]">
                  Technical Parameter
                </div>
                <div className="text-sm font-sans-precision text-[#F7F5F0] font-medium mt-1">
                  {selectedPrinciple.specification}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-tech text-[#9CA3AF]">
                  Material Composition
                </div>
                <div className="text-sm font-sans-precision text-[#C5B28B] mt-1">
                  {selectedPrinciple.materials}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Mechanical Principles Liquid Glass Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PRINCIPLES.map((p) => {
            const isSelected = selectedPrinciple.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => handleSelect(p)}
                className={`p-5 text-left rounded-2xl transition-all duration-200 focus:outline-none ${
                  isSelected
                    ? 'liquid-glass-elevated border-[#C5B28B]/50'
                    : 'liquid-glass-surface hover:bg-white/[0.06]'
                }`}
              >
                <p.icon className={`w-4 h-4 mb-3 ${isSelected ? 'text-[#C5B28B]' : 'text-[#9CA3AF]'}`} />
                <div className={`text-xs font-sans-precision font-semibold mb-1 ${
                  isSelected ? 'text-[#F7F5F0]' : 'text-[#B5BBC5]'
                }`}>
                  {p.title.split('. ')[1]}
                </div>
                <div className="text-[11px] font-sans-precision text-[#9CA3AF] line-clamp-2">
                  {p.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Conceptual Note */}
        <div className="mt-6 liquid-glass-surface px-5 py-4 rounded-2xl flex items-start space-x-3 text-xs text-[#A2A7B0] font-sans-precision">
          <Info className="w-4 h-4 text-[#C5B28B] shrink-0 mt-0.5" />
          <p>
            <strong className="text-[#F7F5F0] font-medium">Concept Calibre Note:</strong> Calibre C-01 is an original horological concept designed around authentic Swiss mechanical engineering tolerances (21,600 VPH, twin barrels, 72h power reserve).
          </p>
        </div>
      </div>
    </section>
  );
};
