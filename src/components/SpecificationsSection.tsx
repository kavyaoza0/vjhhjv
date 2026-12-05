import React, { useState } from 'react';
import { Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { watchImages } from '../assets/images';

interface SpecificationsSectionProps {
  onOpenEnquiry: () => void;
}

export const SpecificationsSection: React.FC<SpecificationsSectionProps> = ({ onOpenEnquiry }) => {
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleDownloadSpec = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 4000);

    const dossierContent = `=====================================================
CHRONOVA HAUTE HORLOGERIE — TECHNICAL DOSSIER
FLAGSHIP TIMEPIECE: CHRONOVA No. 01 (CONCEPT EDITION)
PHILOSOPHY: "TIME, MADE TANGIBLE."
=====================================================

1. CASE ARCHITECTURE
- Material: Grade 5 Titanium (Ti-6Al-4V)
- Diameter: 39.5 mm
- Total Thickness: 9.8 mm (including box sapphire)
- Lug-to-Lug Distance: 46.2 mm
- Lug Width: 20 mm
- Crown: 18-flute CNC-milled titanium crown with engraved shield seal
- Front Crystal: Box-domed single-crystal sapphire with dual anti-reflective coating
- Caseback: Exhibition sapphire crystal secured with titanium fasteners
- Water Resistance: 50 Metres (5 ATM / 165 ft)

2. CALIBRE C-01 (CONCEPT SPECIFICATION)
- Movement Type: Hand-wound mechanical movement
- Diameter: 31.8 mm | Thickness: 3.9 mm
- Regulating Organ: Free-sprung variable-inertia balance
- Frequency: 21,600 vibrations per hour (3 Hz)
- Hairspring: Antimagnetic terminal curve silicon hairspring
- Power Reserve: 72 hours (Isochronous twin co-axial barrels)
- Jewel Count: 27 synthetic rubies in screwed gold chatons
- Shock Protection: Dual Incabloc springs on balance staff
- Finishing: Côtes de Genève stripes, circular perlage, hand-polished anglage

3. DIAL & HANDS
- Dial Base: Frosted Obsidian mineral wafer
- Register: Recessed small-seconds sub-dial at 6 o'clock with concentric snailing
- Indices: Applied faceted white gold batons (double baton at 12 o'clock)
- Hands: Faceted champagne gold feuille hands & flame-blued seconds needle

4. ATELIER ALLOCATION
- Production: Strictly limited numbered concept editions
- Indicative Concept Valuation: CHF 28,500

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
    <section id="collection" aria-labelledby="collection-heading" className="py-16 sm:py-24 lg:py-28 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div>
            <div className="text-xs font-mono-tech text-[#C5B28B] mb-2">
              Flagship Dossier · Ref. CN-01
            </div>
            <h2 id="collection-heading" className="font-serif-luxury fluid-section-title font-normal tracking-[0.03em] text-[#F7F5F0]">
              Collection &amp; Specifications
            </h2>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              type="button"
              onClick={handleDownloadSpec}
              className="liquid-glass-pill inline-flex items-center space-x-2 text-xs sm:text-[13px] font-mono-tech text-[#F7F5F0] hover:text-[#C5B28B] px-4 py-2.5 min-h-[44px] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              {downloadSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Dossier Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-[#C5B28B]" aria-hidden="true" />
                  <span>Download Spec Sheet</span>
                </>
              )}
            </button>
            <span className="sr-only" role="status" aria-live="polite">
              {downloadSuccess ? 'CHRONOVA No. 01 technical specification sheet downloaded.' : ''}
            </span>
          </div>
        </div>

        {/* Flagship Hero Card & Specifications Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start mb-10 sm:mb-12">
          {/* Flagship Overview Card (5 Cols) */}
          <div className="lg:col-span-5 liquid-glass-elevated p-5 sm:p-8 rounded-3xl flex flex-col justify-between">
            <div>
              <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden mb-6 border border-white/15 bg-[#060709]">
                <img
                  src={watchImages.heroDial}
                  alt="CHRONOVA No. 01 Flagship Timepiece"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="text-xs font-mono-tech text-[#C5B28B] mb-1.5">
                Flagship Concept Timepiece
              </div>
              <h3 className="font-serif-luxury text-3xl sm:text-4xl font-normal text-[#F7F5F0] mb-1">
                CHRONOVA No. 01
              </h3>
              <div className="font-serif-luxury italic text-lg text-[#C5B28B] mb-5">
                “Time, Made Tangible.”
              </div>

              <p className="font-sans-precision text-[15px] text-[#C4C9D4] leading-relaxed mb-6">
                Conceived as a pure study in horological permanence. Crafted in Grade 5 titanium with a frosted obsidian dial and hand-wound Calibre C-01.
              </p>

              <div className="border-t border-white/10 pt-4 space-y-3 mb-6">
                <div className="flex justify-between items-center text-xs sm:text-[13px] gap-2">
                  <span className="font-mono-tech text-[#A8AFB9]">Allocation Tier</span>
                  <span className="font-sans-precision text-[#F7F5F0] font-medium text-right">Bespoke Commission</span>
                </div>
                <div className="flex justify-between items-center text-xs sm:text-[13px] gap-2">
                  <span className="font-mono-tech text-[#A8AFB9]">Indicative Valuation</span>
                  <span className="font-mono-tech text-[#C5B28B] font-medium tabular-nums text-right">CHF 28,500</span>
                </div>
                <div className="flex justify-between items-center text-xs sm:text-[13px] gap-2">
                  <span className="font-mono-tech text-[#A8AFB9]">Availability</span>
                  <span className="font-sans-precision text-[#D1D5DB] text-right">Concept Reservation</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenEnquiry}
              className="liquid-glass-btn w-full text-center py-3.5 px-6 min-h-[48px] rounded-xl uppercase font-sans-precision text-xs sm:text-[13px] font-semibold tracking-[0.16em] transition-all"
            >
              Request Private Enquiry
            </button>
          </div>

          {/* Technical Specifications Table (7 Cols) */}
          <div className="lg:col-span-7 liquid-glass-surface rounded-3xl overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-[13px] font-mono-tech text-[#F7F5F0]">
                Full Technical Specifications
              </span>
              <span className="text-xs font-mono-tech text-[#A8AFB9]">
                Ref. CN-01-Ti
              </span>
            </div>

            <dl className="divide-y divide-white/8 text-sm font-sans-precision">
              <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <dt className="text-xs sm:text-[13px] font-mono-tech text-[#A8AFB9]">Case Dimensions</dt>
                <dd className="sm:col-span-2 text-[#F7F5F0] tabular-nums">
                  Diameter 39.5 mm · Height 9.8 mm · Lug-to-Lug 46.2 mm
                </dd>
              </div>
              <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <dt className="text-xs sm:text-[13px] font-mono-tech text-[#A8AFB9]">Case Material</dt>
                <dd className="sm:col-span-2 text-[#F7F5F0]">
                  Grade 5 Titanium (Ti-6Al-4V), circular satin-brushed with hand-lapped mirror bevels
                </dd>
              </div>
              <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <dt className="text-xs sm:text-[13px] font-mono-tech text-[#A8AFB9]">Crown</dt>
                <dd className="sm:col-span-2 text-[#F7F5F0]">
                  18-flute milled Grade 5 titanium crown with engraved geometric shield emblem
                </dd>
              </div>
              <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <dt className="text-xs sm:text-[13px] font-mono-tech text-[#A8AFB9]">Dial &amp; Hands</dt>
                <dd className="sm:col-span-2 text-[#F7F5F0]">
                  Frosted obsidian dial, white gold batons, champagne feuille hands &amp; blued sub-seconds needle
                </dd>
              </div>
              <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <dt className="text-xs sm:text-[13px] font-mono-tech text-[#A8AFB9]">Crystals</dt>
                <dd className="sm:col-span-2 text-[#F7F5F0]">
                  Box-domed corundum sapphire front with dual AR coating · Exhibition sapphire caseback
                </dd>
              </div>
              <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <dt className="text-xs sm:text-[13px] font-mono-tech text-[#A8AFB9]">Movement</dt>
                <dd className="sm:col-span-2 text-[#F7F5F0] tabular-nums">
                  Calibre C-01 manual-wind mechanical · 21,600 VPH (3 Hz)
                </dd>
              </div>
              <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <dt className="text-xs sm:text-[13px] font-mono-tech text-[#A8AFB9]">Power Reserve</dt>
                <dd className="sm:col-span-2 text-[#F7F5F0] tabular-nums">
                  72 hours via twin series-coupled mainspring barrels
                </dd>
              </div>
              <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <dt className="text-xs sm:text-[13px] font-mono-tech text-[#A8AFB9]">Jewels &amp; Balance</dt>
                <dd className="sm:col-span-2 text-[#F7F5F0] tabular-nums">
                  27 synthetic rubies in screwed gold chatons · Free-sprung balance with silicon hairspring
                </dd>
              </div>
              <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <dt className="text-xs sm:text-[13px] font-mono-tech text-[#A8AFB9]">Water Resistance</dt>
                <dd className="sm:col-span-2 text-[#F7F5F0] tabular-nums">
                  50 Metres (5 ATM / 165 ft)
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Concept Transparency Note */}
        <div className="liquid-glass-surface p-4 sm:p-5 rounded-2xl flex items-start space-x-3.5">
          <AlertCircle className="w-5 h-5 text-[#C5B28B] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-[13px] text-[#B8BEC8] font-sans-precision leading-relaxed">
            <strong className="text-[#F7F5F0] font-medium">Concept Specification Disclosure: </strong>
            CHRONOVA is a fictional independent watchmaking maison. Dimensions, materials, and movement parameters are modeled with authentic horological rigor as a digital flagship concept.
          </div>
        </div>
      </div>
    </section>
  );
};
