import React, { useState } from 'react';
import { Cpu, Zap, Activity, Clock, ShieldCheck, Info, Sparkles } from 'lucide-react';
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
  hotspot: { x: number; y: number }; // Percentage position on caseback photo
}

const PRINCIPLES: HorologicalPrinciple[] = [
  {
    id: 'energy',
    title: '1. Energy Storage',
    subtitle: 'Twin Co-Axial Mainspring Barrels',
    icon: Zap,
    description:
      'Rather than relying on a single large mainspring that delivers erratic torque when winding down, Calibre C-01 utilizes twin series-coupled barrels. This architecture delivers uniform, isochronous torque to the escapement throughout its 72-hour power reserve.',
    specification: '72 Hours Isochronous Torque Delivery',
    materials: 'Nivaflex mainsprings housed within brushed brass barrels with sunburst graining',
    hotspot: { x: 64, y: 52 },
  },
  {
    id: 'transmission',
    title: '2. Power Transmission',
    subtitle: 'Precision Cycloidal Gear Train',
    icon: Cpu,
    description:
      'Rotational power is channeled from the barrels through the center, third, and fourth wheels. The gear teeth feature high-tolerance cycloidal profiles, machined to eliminate backlash and minimize friction losses across the entire power curve.',
    specification: '4-Stage Micro-Pinion Train with 0.002mm Tolerances',
    materials: 'Hardened beryllium bronze with mirror-polished steel arbors',
    hotspot: { x: 44, y: 52 },
  },
  {
    id: 'oscillation',
    title: '3. Oscillation & Regulation',
    subtitle: 'Variable-Inertia Balance & Silicon Hairspring',
    icon: Activity,
    description:
      'The regulating organ oscillates at a measured 21,600 vibrations per hour (3 Hz) — a frequency chosen deliberately for mechanical serenity and reduced wear. Four gold inertia weights (masselottes) on the balance rim permit micro-poising without disturbing the silicon hairspring geometry.',
    specification: '21,600 VPH (3 Hz) • Free-Sprung Masselotte Balance',
    materials: 'Glucydur balance rim with oxidized hairspring & ruby pallet stones',
    hotspot: { x: 38, y: 66 },
  },
  {
    id: 'display',
    title: '4. Display of Time',
    subtitle: 'Decoupled Small-Seconds & Central Train',
    icon: Clock,
    description:
      'The small seconds counter is driven directly by the fourth wheel arbor positioned at 6 o’clock, avoiding parasitic gearing. Central hour and minute leaf hands operate on jeweled friction clutches for seamless setting via the fluted crown.',
    specification: 'Sub-Dial 6-Beat Sweep with Central Leaf Display',
    materials: 'Hand-beveled champagne gold hands with blued counterweight needle',
    hotspot: { x: 42, y: 40 },
  },
  {
    id: 'finishing',
    title: '5. Haute Finition & Protection',
    subtitle: 'Anglage, Côtes de Genève & Shock Absorption',
    icon: ShieldCheck,
    description:
      'All structural bridges are openworked and decorated by hand: straight Geneva striping across the primary plate, perlage circular graining on the recessed base, and 45-degree polished chamfers (anglage). 27 synthetic rubies are housed in friction-fit gold chatons.',
    specification: '27 Jewels • Incabloc Shock Absorption • Hand-Finished Anglage',
    materials: 'German silver bridges with tempered blued screws',
    hotspot: { x: 38, y: 32 },
  },
];

export const MovementSection: React.FC = () => {
  const [selectedPrinciple, setSelectedPrinciple] = useState<HorologicalPrinciple>(PRINCIPLES[2]);

  const handleSelect = (p: HorologicalPrinciple) => {
    setSelectedPrinciple(p);
    horologyAudio.playCrownClick();
  };

  return (
    <section id="movement" className="py-24 bg-[#0B0C0E] border-t border-[#F7F5F0]/8">
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="flex items-center space-x-2 text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B] mb-2">
              <span>Chapter 02 / Conceptual Horology</span>
              <span className="inline-block px-2 py-0.5 text-[9px] bg-[#C5B28B]/10 text-[#C5B28B] rounded border border-[#C5B28B]/20">
                Fictional Concept Calibre
              </span>
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl md:text-5xl font-light tracking-[0.08em] text-[#F7F5F0]">
              CALIBRE C-01: THE ARCHITECTURE OF MECHANICAL TIME
            </h2>
          </div>
          <p className="font-sans-precision text-sm text-[#8E9297] max-w-md font-light leading-relaxed">
            A manual-wind movement conceived from first principles. Every wheel, bridge, and jewel fulfills an authentic mechanical imperative.
          </p>
        </div>

        {/* Exhibition Caseback & Interactive Principle Hotspot Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
          {/* Movement Photography with Hotspots (7 Cols) */}
          <div className="lg:col-span-7 relative aspect-square max-h-[580px] bg-[#0A0B0D] border border-[#F7F5F0]/10 rounded-lg overflow-hidden shadow-2xl group">
            <img
              src={watchImages.casebackCalibre}
              alt="Calibre C-01 Mechanical Movement Exhibition Caseback"
              className="w-full h-full object-cover select-none pointer-events-none"
            />

            {/* Vignette Shadow */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0B0C0E]/40 via-transparent to-transparent" />

            {/* Interactive Component Callout Pins */}
            {PRINCIPLES.map((p) => {
              const isSelected = p.id === selectedPrinciple.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelect(p)}
                  style={{ left: `${p.hotspot.x}%`, top: `${p.hotspot.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group/pin z-20 focus:outline-none"
                  title={p.title}
                >
                  <div className="relative flex items-center justify-center">
                    <span className={`w-8 h-8 rounded-full border transition-all duration-300 flex items-center justify-center ${
                      isSelected
                        ? 'border-[#C5B28B] bg-[#C5B28B]/30 scale-110'
                        : 'border-[#F7F5F0]/40 bg-[#0B0C0E]/60 hover:border-[#C5B28B] hover:scale-105'
                    }`}>
                      <span className={`w-2.5 h-2.5 rounded-full transition-colors ${
                        isSelected ? 'bg-[#C5B28B]' : 'bg-[#F7F5F0]'
                      }`} />
                    </span>

                    {/* Tooltip on pin */}
                    <div className={`absolute bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#0B0C0E]/95 border border-[#F7F5F0]/15 px-2.5 py-1 rounded text-[10px] font-mono-tech tracking-wider pointer-events-none transition-all duration-200 ${
                      isSelected
                        ? 'text-[#C5B28B] opacity-100'
                        : 'text-[#8E9297] opacity-0 group-hover/pin:opacity-100'
                    }`}>
                      {p.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Top Left Live Status */}
            <div className="absolute top-4 left-4 bg-[#0B0C0E]/85 backdrop-blur-md px-3.5 py-2 border border-[#F7F5F0]/10 rounded flex items-center space-x-3 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <div className="text-[10px] font-mono-tech uppercase tracking-wider text-[#F7F5F0]">
                  Regulating Organ
                </div>
                <div className="text-[9px] font-mono-tech text-[#8E9297]">
                  3 Hz • 21,600 vph • Free-Sprung Masselotte Balance
                </div>
              </div>
            </div>

            {/* Bottom Bar Info */}
            <div className="absolute bottom-4 left-4 right-4 bg-[#0B0C0E]/85 backdrop-blur-md p-3 border border-[#F7F5F0]/10 rounded flex items-center justify-between text-xs font-mono-tech text-[#8E9297] pointer-events-none">
              <span>Exhibition Sapphire Caseback View</span>
              <span className="text-[#C5B28B]">Click markers to explore components</span>
            </div>
          </div>

          {/* Active Principle Dossier (5 Cols) */}
          <div className="lg:col-span-5 bg-[#121418] border border-[#F7F5F0]/8 p-8 rounded-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-3 text-xs font-mono-tech text-[#C5B28B] mb-2">
                <selectedPrinciple.icon className="w-4 h-4" />
                <span className="uppercase tracking-widest">{selectedPrinciple.title}</span>
              </div>
              <h3 className="font-serif-luxury text-2xl md:text-3xl font-light text-[#F7F5F0] mb-4">
                {selectedPrinciple.subtitle}
              </h3>
              <p className="font-sans-precision text-sm text-[#8E9297] font-light leading-relaxed mb-6">
                {selectedPrinciple.description}
              </p>
            </div>

            <div className="space-y-4 pt-6 border-t border-[#F7F5F0]/8">
              <div>
                <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8E9297]">
                  Technical Parameter
                </div>
                <div className="text-sm font-sans-precision text-[#F7F5F0] font-medium mt-0.5">
                  {selectedPrinciple.specification}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8E9297]">
                  Material Composition
                </div>
                <div className="text-sm font-sans-precision text-[#C5B28B] mt-0.5">
                  {selectedPrinciple.materials}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Mechanical Principles Switcher Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {PRINCIPLES.map((p) => {
            const isSelected = selectedPrinciple.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => handleSelect(p)}
                className={`p-5 text-left rounded border transition-all duration-300 focus:outline-none ${
                  isSelected
                    ? 'border-[#C5B28B] bg-[#C5B28B]/10'
                    : 'border-[#F7F5F0]/8 bg-[#121418] hover:border-[#F7F5F0]/20'
                }`}
              >
                <p.icon className={`w-5 h-5 mb-3 ${isSelected ? 'text-[#C5B28B]' : 'text-[#8E9297]'}`} />
                <div className={`text-xs font-sans-precision font-medium uppercase tracking-wider mb-1 ${
                  isSelected ? 'text-[#F7F5F0]' : 'text-[#8E9297]'
                }`}>
                  {p.title.split('. ')[1]}
                </div>
                <div className="text-[11px] font-mono-tech text-[#8E9297] line-clamp-2">
                  {p.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Clear Conceptual Horology Notice */}
        <div className="mt-8 p-4 rounded bg-[#15171B]/60 border border-[#F7F5F0]/6 flex items-start space-x-3 text-xs text-[#8E9297] font-sans-precision">
          <Info className="w-4 h-4 text-[#C5B28B] shrink-0 mt-0.5" />
          <p>
            <strong className="text-[#F7F5F0] font-medium">Horological Concept Note:</strong> Calibre C-01 is a fictional movement designed to celebrate authentic mechanical watchmaking principles. All specifications (21,600 vph, twin barrels, 72h reserve) are architecturally coherent and manufacturable within high-horology tolerances.
          </p>
        </div>
      </div>
    </section>
  );
};
