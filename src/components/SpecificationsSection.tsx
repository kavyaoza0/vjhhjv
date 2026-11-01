import React, { useState } from 'react';
import { Download, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { watchImages } from '../assets/images';
import { horologyAudio } from '../utils/audio';

interface SpecificationsSectionProps {
  onOpenEnquiry: () => void;
}

export const SpecificationsSection: React.FC<SpecificationsSectionProps> = ({ onOpenEnquiry }) => {
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleDownloadSpec = () => {
    horologyAudio.playCrownClick();
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 4000);

    // Generate downloadable text dossier
    const dossierContent = `=====================================================
CHRONOVA HAUTE HORLOGERIE — TECHNICAL DOSSIER
FLAGSHIP TIMEPIECE: CHRONOVA No. 01 (CONCEPT EDITION)
PHILOSOPHY: "TIME, MADE TANGIBLE."
=====================================================

DISCLAIMER:
CHRONOVA is a fictional independent luxury watchmaker created 
as an exercise in horological design and engineering excellence. 
All technical parameters represent coherent concept specifications.

1. CASE ARCHITECTURE
- Material: Grade 5 Titanium (Ti-6Al-4V)
- Diameter: 39.5 mm
- Total Thickness: 9.8 mm (including box sapphire)
- Lug-to-Lug Distance: 46.2 mm
- Lug Width: 20 mm
- Crown: Fluted ergonomic knurled crown with domed champagne monogram
- Front Crystal: Box-domed single-crystal sapphire with dual anti-reflective coating
- Caseback: Exhibition sapphire crystal secured with 6 titanium fasteners
- Water Resistance: 50 Metres (5 ATM / 165 ft)

2. CALIBRE C-01 (CONCEPT SPECIFICATION)
- Movement Type: Hand-wound mechanical movement
- Diameter: 31.8 mm | Thickness: 3.9 mm
- Regulating Organ: Free-sprung variable-inertia balance with 4 gold masselottes
- Frequency: 21,600 vibrations per hour (3 Hz)
- Hairspring: Antimagnetic terminal curve silicon hairspring
- Power Reserve: 72 hours (Isochronous twin co-axial barrels)
- Jewel Count: 27 synthetic rubies in gold chatons
- Shock Protection: Dual Incabloc springs on balance staff
- Finishing: Côtes de Genève stripes, circular perlage, hand-polished anglage

3. DIAL & HANDS
- Dial Base: Frosted Obsidian mineral wafer
- Register: Recessed small-seconds sub-dial at 6 o'clock with concentric snailing
- Indices: Applied faceted diamond-cut champagne gold batons
- Hands: Faceted feuille hour and minute hands with polished center ridges

4. ATELIER ALLOCATION
- Production: Strictly limited numbered concept editions
- Indicative Concept Valuation: CHF 28,500
- Bracelet Configuration: Integrated Grade 5 Titanium Sculpted H-Link Bracelet with Double Deployant Clasp

CHRONOVA ATELIER — TIME, WITHOUT DISTRACTION.
`;

    const blob = new Blob([dossierContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'CHRONOVA_No01_Technical_Dossier.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="collection" className="py-24 bg-[#0E1013] border-t border-[#F7F5F0]/8">
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B] mb-2">
              Chapter 05 / Flagship Dossier
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl md:text-5xl font-light tracking-[0.08em] text-[#F7F5F0]">
              COLLECTION & SPECIFICATIONS
            </h2>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleDownloadSpec}
              className="inline-flex items-center space-x-2 text-xs font-mono-tech uppercase tracking-wider text-[#F7F5F0] border border-[#F7F5F0]/20 hover:border-[#C5B28B] px-4 py-2.5 rounded transition-colors"
            >
              {downloadSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Dossier Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-[#C5B28B]" />
                  <span>Download Spec Sheet (.TXT)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Flagship Hero Card & Specifications Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Overview Overview (5 Cols) */}
          <div className="lg:col-span-5 bg-[#121418] border border-[#F7F5F0]/8 p-8 rounded-lg flex flex-col justify-between">
            <div>
              {/* Authentic Photo Preview */}
              <div className="w-full aspect-[16/10] rounded-lg overflow-hidden mb-6 border border-[#F7F5F0]/10 bg-[#0A0B0D]">
                <img
                  src={watchImages.heroDial}
                  alt="CHRONOVA No. 01 Flagship Timepiece"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="text-[10px] font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B] mb-2">
                Flagship Concept Timepiece
              </div>
              <h3 className="font-serif-luxury text-3xl md:text-4xl font-light text-[#F7F5F0] mb-2">
                CHRONOVA No. 01
              </h3>
              <div className="font-serif-luxury italic text-lg text-[#C5B28B] mb-6">
                "Time, Made Tangible."
              </div>

              <p className="font-sans-precision text-sm text-[#8E9297] font-light leading-relaxed mb-6">
                Conceived as a pure distillation of horological permanence. Crafted in Grade 5 titanium with an obsidian dial, housing the proprietary hand-wound Calibre C-01.
              </p>

              <div className="p-4 bg-[#0B0C0E]/60 rounded border border-[#F7F5F0]/5 space-y-3 mb-6">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Allocation Tier</span>
                  <span className="font-sans-precision text-[#F7F5F0] font-medium">Bespoke Atelier Commission</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Concept Valuation</span>
                  <span className="font-mono-tech text-[#C5B28B] font-medium">CHF 28,500 (Indicative)</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Availability</span>
                  <span className="font-sans-precision text-[#8E9297]">Concept Reservation Only</span>
                </div>
              </div>
            </div>

            <button
              onClick={onOpenEnquiry}
              className="w-full text-center py-3.5 px-6 bg-[#F7F5F0] text-[#0B0C0E] hover:bg-[#C5B28B] transition-colors uppercase font-sans-precision text-xs font-semibold tracking-[0.2em]"
            >
              Request Private Atelier Enquiry
            </button>
          </div>

          {/* Specifications Table (7 Cols) */}
          <div className="lg:col-span-7 bg-[#121418] border border-[#F7F5F0]/8 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F7F5F0]/8 flex items-center justify-between">
              <span className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#F7F5F0]">
                Full Technical Specifications
              </span>
              <span className="text-[10px] font-mono-tech text-[#8E9297]">
                Ref: CN-01-TITANIUM
              </span>
            </div>

            <div className="divide-y divide-[#F7F5F0]/5 text-xs font-sans-precision">
              <div className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Case Dimensions</span>
                <span className="md:col-span-2 text-[#F7F5F0]">
                  Diameter: 39.5 mm • Height: 9.8 mm • Lug-to-Lug: 46.2 mm
                </span>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Case Material</span>
                <span className="md:col-span-2 text-[#F7F5F0]">
                  Grade 5 Titanium (Ti-6Al-4V), circular satin-brushed with mirror-lapped bevels
                </span>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Dial & Hands</span>
                <span className="md:col-span-2 text-[#F7F5F0]">
                  Frosted Obsidian face with recessed small seconds register at 6 o'clock; hand-faceted champagne gold feuille hands
                </span>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Crystals</span>
                <span className="md:col-span-2 text-[#F7F5F0]">
                  Box-domed corundum sapphire front with dual anti-reflective coating; flat exhibition sapphire caseback
                </span>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Movement Architecture</span>
                <span className="md:col-span-2 text-[#F7F5F0]">
                  Calibre C-01: In-house concept manual-wind movement, 21,600 vph (3 Hz)
                </span>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Power Reserve</span>
                <span className="md:col-span-2 text-[#F7F5F0]">
                  72 hours via twin series-coupled barrels
                </span>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Jewels & Balance</span>
                <span className="md:col-span-2 text-[#F7F5F0]">
                  27 synthetic rubies in gold chatons; variable-inertia balance with silicon hairspring
                </span>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Water Resistance</span>
                <span className="md:col-span-2 text-[#F7F5F0]">
                  50 Metres (5 ATM / 165 Feet)
                </span>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="font-mono-tech text-[#8E9297] uppercase tracking-wider">Bracelet / Clasp</span>
                <span className="md:col-span-2 text-[#F7F5F0]">
                  Integrated Grade 5 Titanium sculpted H-link bracelet with hand-polished bevels and dual-pusher deployant safety clasp
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Fictional Concept Transparency Disclosure */}
        <div className="p-5 rounded bg-[#15171B]/70 border border-[#F7F5F0]/8 flex items-start space-x-3.5">
          <AlertCircle className="w-5 h-5 text-[#C5B28B] shrink-0 mt-0.5" />
          <div className="text-xs text-[#8E9297] font-sans-precision leading-relaxed">
            <strong className="text-[#F7F5F0] font-medium">Concept Specification Disclosure: </strong>
            CHRONOVA is a fictional independent watchmaking maison. All technical dimensions, materials, and movement features have been modeled with genuine horological rigor, but are presented as an illustrative product design and digital flagship experience. No real-world warranty, COSC certificate, or financial transaction is implied.
          </div>
        </div>
      </div>
    </section>
  );
};
