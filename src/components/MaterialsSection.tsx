import React, { useState } from 'react';
import { Layers, Sparkles, Feather, Compass, Shield, ZoomIn } from 'lucide-react';
import { watchImages } from '../assets/images';
import { horologyAudio } from '../utils/audio';

interface MaterialSpec {
  id: string;
  name: string;
  category: string;
  hardness: string;
  finish: string;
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
    hardness: '350 HV (Vickers)',
    finish: 'Circular satin grain with hand-lapped mirror-polished chamfers',
    description:
      'A metallurgical union of titanium, aluminum, and vanadium delivering unmatched tensile resilience at approximately 45% lower density than stainless steel. Naturally hypoallergenic and impervious to saltwater corrosion.',
    tactileQuality: 'Warm to the skin, featherweight on wrist, silken brushed flank texture.',
    craftsmanshipNote: 'Each lug transition requires hand-lapping against wooden peg wheels to achieve mirror-reflective facets without rounding crisp geometric edges.',
    accentColor: '#989DA4',
    image: watchImages.macroMaterials,
    icon: Shield,
  },
  {
    id: 'obsidian',
    name: 'Frosted Obsidian Dial',
    category: 'Dial Surface & Sub-Counters',
    hardness: '5.5 Mohs',
    finish: 'Micro-bead blasted mineral texture with concentric snailing',
    description:
      'Natural volcanic glass crushed and sintered into a dense mineral wafer. The granular surface diffuses incoming ambient light completely, providing an absolute ink-black backdrop that maximizes legibility of the faceted markers.',
    tactileQuality: 'Velvety matte absorption, total elimination of harsh glare.',
    craftsmanshipNote: 'The small-seconds register at 6 o’clock is step-milled 0.2mm deeper into the dial plate and finished with micro-grooved concentric snailing.',
    accentColor: '#1A1C20',
    image: watchImages.macroDial,
    icon: Layers,
  },
  {
    id: 'sapphire',
    name: 'Box-Domed Corundum Sapphire',
    category: 'Front Crystal & Exhibition Caseback',
    hardness: '9 Mohs (Second only to diamond)',
    finish: 'Dual-sided multi-layer colorless anti-reflective vapor deposition',
    description:
      'Grown from single-crystal pure alumina boule at 2,050°C. Diamond-ground into a high-profile box dome reminiscent of mid-century acrylic crystals, but possessing virtually indestructible scratch immunity.',
    tactileQuality: 'Cool, glassy liquid edge refraction with imperceptible clarity.',
    craftsmanshipNote: 'Seven microscopic dielectric layers are vapor-deposited on both interior and exterior faces to suppress 99.4% of surface reflections.',
    accentColor: '#E2E8F0',
    image: watchImages.profileView,
    icon: Sparkles,
  },
  {
    id: 'bracelet',
    name: 'Integrated Titanium Bracelet',
    category: 'Articulated Link Architecture',
    hardness: '350 HV (Grade 5 Ti)',
    finish: 'Hand-brushed satin flanks with mirror-polished beveled edges',
    description:
      'An integrated sculpted link bracelet engineered entirely from Grade 5 aerospace titanium. Each curved H-link articulates smoothly against the wrist, tapering from 20mm at the sculpted lugs to 16mm at the low-profile deployant safety clasp.',
    tactileQuality: 'Silky metallic glide, featherweight comfort, zero pinch articulation.',
    craftsmanshipNote: 'Each individual link is diamond-lapped on its outer chamfers to mirror brilliance, while interior pin assemblies are precision-toleranced to 0.005mm for play-free articulation.',
    accentColor: '#4A5059',
    image: watchImages.macroMaterials,
    icon: Layers,
  },
  {
    id: 'movement_finishing',
    name: 'German Silver & Blued Steel',
    category: 'Internal Calibre Bridges & Fasteners',
    hardness: 'Untreated Maillechort',
    finish: 'Hand-executed Côtes de Genève with mirror-polished anglage',
    description:
      'Calibre C-01 bridges are crafted from untreated German silver (an alloy of copper, nickel, and zinc) which develops a noble warm honey-gold patina over decades. Fasteners are heat-tempered at exactly 290°C to achieve a deep cornflower blue.',
    tactileQuality: 'Subtle warm golden luster with brilliant optical contrast from blued screws.',
    craftsmanshipNote: 'Every interior angle on the three-quarter bridge is filed by hand with diamond paste to a razor-sharp apex — a finish impossible to replicate via CNC.',
    accentColor: '#C5B28B',
    image: watchImages.casebackCalibre,
    icon: Compass,
  },
];

export const MaterialsSection: React.FC = () => {
  const [activeMaterial, setActiveMaterial] = useState<MaterialSpec>(MATERIALS[0]);

  const handleSelect = (m: MaterialSpec) => {
    setActiveMaterial(m);
    horologyAudio.playCrownClick();
  };

  return (
    <section id="materials" className="py-24 bg-[#090A0C] border-t border-[#F7F5F0]/8">
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B] mb-2">
              Chapter 03 / Material Integrity
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl md:text-5xl font-light tracking-[0.08em] text-[#F7F5F0]">
              MATERIALS & HAND CRAFT
            </h2>
          </div>
          <p className="font-sans-precision text-sm text-[#8E9297] max-w-md font-light leading-relaxed">
            Chosen not for ornamental excess, but for permanence, weight, and tactile honesty. Every surface is finished by hand.
          </p>
        </div>

        {/* Interactive Material Exploration Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
          {/* Material Swatch Selector List (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col space-y-3">
            {MATERIALS.map((mat) => {
              const isActive = mat.id === activeMaterial.id;
              return (
                <button
                  key={mat.id}
                  onClick={() => handleSelect(mat)}
                  className={`p-5 text-left rounded border transition-all duration-300 focus:outline-none flex items-center justify-between ${
                    isActive
                      ? 'border-[#C5B28B] bg-[#14171C]'
                      : 'border-[#F7F5F0]/8 bg-[#0D0F12] hover:border-[#F7F5F0]/20'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className="w-8 h-8 rounded border flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: mat.accentColor,
                        borderColor: isActive ? '#C5B28B' : 'rgba(247, 245, 240, 0.15)',
                      }}
                    >
                      <mat.icon className="w-4 h-4 text-white/80" />
                    </div>
                    <div>
                      <div className={`text-sm font-sans-precision font-medium ${
                        isActive ? 'text-[#F7F5F0]' : 'text-[#8E9297]'
                      }`}>
                        {mat.name}
                      </div>
                      <div className="text-[11px] font-mono-tech text-[#8E9297]">
                        {mat.category}
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono-tech text-[#C5B28B]">
                    {mat.hardness}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Macro Inspection Card (7 Columns) with Real Macro Photograph */}
          <div className="lg:col-span-7 bg-[#121418] border border-[#F7F5F0]/8 rounded-lg overflow-hidden flex flex-col md:flex-row shadow-2xl">
            {/* Real Macro Photo Preview (50% on desktop) */}
            <div className="md:w-1/2 relative bg-[#0E1013] min-h-[320px] md:min-h-full">
              <img
                src={activeMaterial.image}
                alt={activeMaterial.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 bg-[#0B0C0E]/85 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-mono-tech text-[#C5B28B] border border-[#F7F5F0]/10 flex items-center gap-1.5">
                <ZoomIn className="w-3 h-3" />
                <span>Macro Optical Specimen</span>
              </div>
            </div>

            {/* Material Details (50% on desktop) */}
            <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B]">
                    Material Dossier
                  </span>
                  <span className="text-xs font-mono-tech text-[#8E9297] border border-[#F7F5F0]/10 px-2 py-0.5 rounded">
                    {activeMaterial.hardness}
                  </span>
                </div>

                <h3 className="font-serif-luxury text-xl md:text-2xl font-light text-[#F7F5F0] mb-2 leading-snug">
                  {activeMaterial.name}
                </h3>
                <div className="text-[11px] font-mono-tech text-[#8E9297] mb-4">
                  Target: {activeMaterial.category}
                </div>

                <p className="font-sans-precision text-xs md:text-sm text-[#F7F5F0]/80 font-light leading-relaxed mb-4">
                  {activeMaterial.description}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#F7F5F0]/8">
                <div>
                  <div className="text-[9px] font-mono-tech uppercase tracking-wider text-[#8E9297] mb-0.5">
                    Tactile Quality
                  </div>
                  <div className="text-xs font-sans-precision text-[#E2E8F0]">
                    {activeMaterial.tactileQuality}
                  </div>
                </div>

                <div className="p-3 bg-[#0B0C0E]/70 rounded border border-[#C5B28B]/20 text-[11px] text-[#9A9EA6] font-sans-precision leading-relaxed">
                  <strong className="text-[#C5B28B] font-mono-tech text-[9px] uppercase block mb-0.5">
                    Hand-Finishing
                  </strong>
                  {activeMaterial.craftsmanshipNote}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
