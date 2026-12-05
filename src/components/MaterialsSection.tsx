import React, { useState } from 'react';
import { Layers, Sparkles, Compass, Shield, ZoomIn } from 'lucide-react';
import { watchImages } from '../assets/images';

interface MaterialSpec {
  id: string;
  name: string;
  category: string;
  hardness: string;
  description: string;
  tactileQuality: string;
  craftsmanshipNote: string;
  accentColor: string;
  image: string;
  icon: React.ElementType;
}

const MATERIALS: MaterialSpec[] = [
  {
    id: 'titanium',
    name: 'Grade 5 Titanium (Ti-6Al-4V)',
    category: 'Case Architecture & Bezel',
    hardness: '350 HV',
    description:
      'A metallurgical union of titanium, aluminum, and vanadium delivering high tensile resilience at roughly 45% lower density than stainless steel. Naturally hypoallergenic and corrosion-proof.',
    tactileQuality: 'Warm on the wrist, featherweight balance, silken brushed flank grain.',
    craftsmanshipNote:
      'Each lug transition is hand-lapped against boxwood peg wheels to achieve mirror-reflective bevels without softening crisp edges.',
    accentColor: '#989DA4',
    image: watchImages.macroMaterials,
    icon: Shield,
  },
  {
    id: 'obsidian',
    name: 'Frosted Obsidian Dial',
    category: 'Dial Surface & Sub-Counter',
    hardness: '5.5 Mohs',
    description:
      'Natural volcanic glass sintered into a dense mineral dial plate. Its micro-granular finish diffuses direct light completely, providing an ink-black backdrop for the faceted batons.',
    tactileQuality: 'Velvety matte light absorption with zero harsh glare.',
    craftsmanshipNote:
      'The small-seconds counter at 6 o’clock is step-milled 0.2 mm deeper and finished with concentric circular snailing.',
    accentColor: '#1E2128',
    image: watchImages.macroDial,
    icon: Layers,
  },
  {
    id: 'sapphire',
    name: 'Box-Domed Corundum Sapphire',
    category: 'Front & Caseback Crystals',
    hardness: '9 Mohs',
    description:
      'Grown from single-crystal alumina boule and diamond-ground into a vintage-inspired box dome with virtual scratch immunity and crisp perimeter refraction.',
    tactileQuality: 'Cool glassy optical refraction with dual-sided clarity.',
    craftsmanshipNote:
      'Seven colorless anti-reflective dielectric layers are vapor-deposited across interior and exterior faces.',
    accentColor: '#DCE4F0',
    image: watchImages.crownProfile,
    icon: Sparkles,
  },
  {
    id: 'anatomy',
    name: 'Integrated Mechanical Hardware',
    category: 'Crown Stem, Gears & Chassis',
    hardness: '±0.002 mm',
    description:
      'Every structural bridge, cycloidal wheel, and CNC-milled 18-flute crown is machined to micro-tolerances and hand-assembled on the watchmaker bench for crisp tactile winding.',
    tactileQuality: 'Decisive crown engagement with play-free mechanical articulation.',
    craftsmanshipNote:
      'Twin compression gaskets inside the titanium tube seal the movement against moisture to 50 meters.',
    accentColor: '#4A5059',
    image: watchImages.explodedParts,
    icon: Layers,
  },
  {
    id: 'movement_finishing',
    name: 'German Silver & Blued Steel',
    category: 'Calibre Bridges & Fasteners',
    hardness: 'Maillechort',
    description:
      'Calibre C-01 bridges are milled from untreated German silver which develops a warm honey patina over decades. Screws are flame-blued at 290°C to achieve deep cornflower contrast.',
    tactileQuality: 'Warm metallic luster paired with luminous blued steel accents.',
    craftsmanshipNote:
      'Every interior angle on the three-quarter bridge is filed and burnished by hand to a sharp jewel-like bevel.',
    accentColor: '#C5B28B',
    image: watchImages.casebackCalibre,
    icon: Compass,
  },
];

export const MaterialsSection: React.FC = () => {
  const [activeMaterial, setActiveMaterial] = useState<MaterialSpec>(MATERIALS[0]);

  const handleSelect = (m: MaterialSpec) => {
    setActiveMaterial(m);
  };

  return (
    <section id="materials" aria-labelledby="materials-heading" className="py-16 sm:py-24 lg:py-28 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div>
            <div className="text-xs font-mono-tech text-[#C5B28B] mb-2">
              Material Integrity · Tactile Metallurgy
            </div>
            <h2 id="materials-heading" className="font-serif-luxury fluid-section-title font-normal tracking-[0.03em] text-[#F7F5F0]">
              Materials &amp; Hand Craft
            </h2>
          </div>
          <p className="font-sans-precision text-[15px] sm:text-base text-[#B8BEC8] max-w-md leading-relaxed">
            Selected for permanence, density, and honest surface light play. Every bevel is finished by hand.
          </p>
        </div>

        {/* Liquid Glass Material Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Material Selector List (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col space-y-3" role="group" aria-label="Timepiece materials">
            {MATERIALS.map((mat) => {
              const isActive = mat.id === activeMaterial.id;
              return (
                <button
                  type="button"
                  key={mat.id}
                  onClick={() => handleSelect(mat)}
                  aria-pressed={isActive}
                  aria-controls="material-dossier"
                  className={`p-4 sm:p-5 text-left rounded-2xl transition-all duration-200 min-h-[60px] flex items-center justify-between ${
                    isActive
                      ? 'liquid-glass-elevated border-[#C5B28B]/55'
                      : 'liquid-glass-surface hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center space-x-3.5 sm:space-x-4 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: mat.accentColor,
                        borderColor: isActive ? '#C5B28B' : 'rgba(255, 255, 255, 0.2)',
                      }}
                    >
                      <mat.icon className="w-4 h-4 text-white/95" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className={`text-sm sm:text-[15px] font-sans-precision font-medium truncate ${
                        isActive ? 'text-[#F7F5F0]' : 'text-[#D1D5DB]'
                      }`}>
                        {mat.name}
                      </div>
                      <div className="text-xs font-mono-tech text-[#A8AFB9] truncate">
                        {mat.category}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-mono-tech text-[#C5B28B] shrink-0 pl-3 tabular-nums">
                    {mat.hardness}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Macro Specimen Liquid Glass Card (7 Cols) */}
          <div
            id="material-dossier"
            role="region"
            aria-labelledby="material-dossier-heading"
            aria-live="polite"
            className="lg:col-span-7 liquid-glass-elevated rounded-3xl overflow-hidden flex flex-col md:flex-row p-1.5 sm:p-2"
          >
            <div className="md:w-1/2 relative aspect-[16/10] md:aspect-auto md:min-h-full rounded-2xl overflow-hidden bg-[#060709]">
              <img
                src={activeMaterial.image}
                alt={activeMaterial.name}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 liquid-glass-capsule px-3 py-1.5 rounded-xl text-xs font-mono-tech text-[#C5B28B] flex items-center gap-1.5">
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Macro Specimen</span>
              </div>
            </div>

            <div className="md:w-1/2 p-5 sm:p-6 lg:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-mono-tech mb-3">
                  <span className="text-[#C5B28B]">Material Dossier</span>
                  <span className="text-[#B5BBC5] tabular-nums">{activeMaterial.hardness}</span>
                </div>

                <h3 id="material-dossier-heading" className="font-serif-luxury text-2xl sm:text-[1.75rem] font-normal text-[#F7F5F0] mb-1.5 leading-snug">
                  {activeMaterial.name}
                </h3>
                <div className="text-xs font-mono-tech text-[#A8AFB9] mb-4">
                  {activeMaterial.category}
                </div>

                <p className="font-sans-precision text-[15px] text-[#D1D5DB] leading-relaxed mb-5">
                  {activeMaterial.description}
                </p>
              </div>

              <div className="space-y-4 pt-5 border-t border-white/10">
                <div>
                  <div className="text-xs font-mono-tech text-[#A8AFB9] mb-1">
                    Tactile Character
                  </div>
                  <div className="text-sm font-sans-precision text-[#F7F5F0] leading-snug">
                    {activeMaterial.tactileQuality}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-mono-tech text-[#C5B28B] mb-1">
                    Hand-Finishing
                  </div>
                  <div className="text-sm font-sans-precision text-[#C4C9D4] leading-relaxed">
                    {activeMaterial.craftsmanshipNote}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
