import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Eye, Move, Sparkles } from 'lucide-react';
import { watchImages } from '../assets/images';

export type LoupeViewMode = 'dial' | 'profile' | 'movement' | 'macroDial' | 'atelier';

interface ViewConfig {
  id: LoupeViewMode;
  label: string;
  image: string;
  title: string;
  caption: string;
  specs: { label: string; value: string }[];
}

const VIEW_CONFIGS: Record<LoupeViewMode, ViewConfig> = {
  dial: {
    id: 'dial',
    label: 'Dial Face',
    image: watchImages.heroDial,
    title: 'Frosted Obsidian Face & Champagne Leaf Hands',
    caption:
      'Inspect the light-absorbing mineral dial with microscopic granular texture, faceted white gold indices (double baton at 12), and recessed small-seconds sub-dial at 6 o’clock.',
    specs: [
      { label: 'Surface Finish', value: 'Frosted Mineral Obsidian' },
      { label: 'Indices', value: 'Faceted White Gold Batons' },
      { label: 'Sub-Register', value: 'Concentric Snailing · Blued Needle' },
      { label: 'Chapter Ring', value: 'Railway Minute Track' },
    ],
  },
  profile: {
    id: 'profile',
    label: '9.8mm Profile',
    image: watchImages.crownProfile,
    title: '9.8mm Slim Architecture & 18-Flute Crown',
    caption:
      'Notice the circular satin-brushed Grade 5 titanium caseband meeting diamond-lapped lug bevels and the 18-flute winding crown engraved with our geometric shield seal.',
    specs: [
      { label: 'Case Profile', value: '9.8 mm Total Height' },
      { label: 'Bezel', value: 'Brushed & Mirror-Chamfered Ring' },
      { label: 'Crown', value: '18-Flute Titanium with Shield' },
      { label: 'Crystal', value: 'Box-Domed Corundum Sapphire' },
    ],
  },
  movement: {
    id: 'movement',
    label: 'Calibre C-01',
    image: watchImages.casebackCalibre,
    title: 'Exhibition Caseback & Hand-Finished Bridges',
    caption:
      'Examine the internal mechanical soul: German silver three-quarter bridge with Côtes de Genève stripes, 27 rubies in screwed gold chatons, blued screws, and twin barrels.',
    specs: [
      { label: 'Decoration', value: 'Hand-Executed Côtes de Genève' },
      { label: 'Jewel Bearings', value: '27 Rubies in Gold Chatons' },
      { label: 'Barrels', value: 'Twin Co-Axial (72h Reserve)' },
      { label: 'Regulation', value: 'Free-Sprung Balance (21,600 VPH)' },
    ],
  },
  macroDial: {
    id: 'macroDial',
    label: 'Macro Dial',
    image: watchImages.macroDial,
    title: 'Microscopic Obsidian Grain & Leaf Hand Bevels',
    caption:
      'Extreme macro view of the faceted hour marker and champagne gold leaf hand hovering above the concentric azurage seconds counter.',
    specs: [
      { label: 'Dial Grain', value: 'Sub-Micron Frosted Obsidian' },
      { label: 'Marker Geometry', value: 'Diamond-Milled Dual Facet' },
      { label: 'Sub-Dial Step', value: '0.2 mm Recessed Ring' },
      { label: 'Tolerances', value: '±0.002 mm Placement Precision' },
    ],
  },
  atelier: {
    id: 'atelier',
    label: 'Atelier Bench',
    image: watchImages.atelierBench,
    title: 'Geneva Watchmaker Bench & Optical Assembly',
    caption:
      'Every timepiece is poised, regulated, and cased by hand at our Geneva workbench using traditional pegwood, brass tweezers, and optical loupes.',
    specs: [
      { label: 'Case Alloy', value: 'Grade 5 Titanium (Ti-6Al-4V)' },
      { label: 'Lug Chamfer', value: 'Hand-Lapped Wood-Wheel Polish' },
      { label: 'Inspection', value: 'Six-Position Timing Verification' },
      { label: 'Water Resistance', value: '50 Metres (5 ATM)' },
    ],
  },
};

const VIEW_KEYS = Object.keys(VIEW_CONFIGS) as LoupeViewMode[];
const LOUPE_DIAMETER = 176;

export const HorologicalLoupe: React.FC<{
  currentView?: LoupeViewMode;
  onViewChange?: (view: LoupeViewMode) => void;
  className?: string;
}> = ({ currentView = 'dial', onViewChange, className = '' }) => {
  const [activeView, setActiveView] = useState<LoupeViewMode>(currentView);
  const [zoomFactor, setZoomFactor] = useState<number>(3.5);
  const [isHovering, setIsHovering] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const loupeElemRef = useRef<HTMLDivElement>(null);
  const loupeBgRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const posRef = useRef<{ x: number; y: number; relX: number; relY: number }>({
    x: 0,
    y: 0,
    relX: 50,
    relY: 50,
  });

  const currentConfig = VIEW_CONFIGS[activeView] || VIEW_CONFIGS.dial;

  const applyLoupeDomPosition = useCallback((x: number, y: number, relX: number, relY: number) => {
    posRef.current = { x, y, relX, relY };
    if (loupeElemRef.current) {
      loupeElemRef.current.style.transform = `translate3d(${x - LOUPE_DIAMETER / 2}px, ${y - LOUPE_DIAMETER / 2}px, 0)`;
    }
    if (loupeBgRef.current) {
      loupeBgRef.current.style.backgroundPosition = `${relX}% ${relY}%`;
    }
  }, []);

  useEffect(() => {
    if (isHovering) {
      const { x, y, relX, relY } = posRef.current;
      applyLoupeDomPosition(x, y, relX, relY);
    }
  }, [isHovering, zoomFactor, activeView, applyLoupeDomPosition]);

  const handleSelectView = (v: LoupeViewMode) => {
    setActiveView(v);
    if (onViewChange) onViewChange(v);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % VIEW_KEYS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + VIEW_KEYS.length) % VIEW_KEYS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = VIEW_KEYS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      handleSelectView(VIEW_KEYS[nextIdx]);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const updateFromClientXY = useCallback(
    (clientX: number, clientY: number) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const relX = Math.max(0, Math.min(100, (x / rect.width) * 100));
      const relY = Math.max(0, Math.min(100, (y / rect.height) * 100));
      applyLoupeDomPosition(x, y, relX, relY);
    },
    [applyLoupeDomPosition]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      updateFromClientXY(e.clientX, e.clientY);
    },
    [updateFromClientXY]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (e.touches.length === 0) return;
      updateFromClientXY(e.touches[0].clientX, e.touches[0].clientY);
      if (!isHovering) setIsHovering(true);
    },
    [isHovering, updateFromClientXY]
  );

  return (
    <div className={`w-full flex flex-col space-y-5 sm:space-y-6 ${className}`}>
      {/* Liquid Glass View Selector Bar */}
      <div
        role="tablist"
        aria-label="Macro inspection angles"
        className="no-scrollbar liquid-glass-capsule p-1.5 rounded-2xl inline-flex items-center gap-1 overflow-x-auto max-w-full self-start"
      >
        {VIEW_KEYS.map((vKey, idx) => {
          const cfg = VIEW_CONFIGS[vKey];
          const isSelected = vKey === activeView;
          return (
            <button
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`loupe-tab-${vKey}`}
              type="button"
              role="tab"
              tabIndex={isSelected ? 0 : -1}
              aria-selected={isSelected}
              aria-controls="loupe-tabpanel"
              key={vKey}
              onClick={() => handleSelectView(vKey)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`px-3.5 sm:px-4 py-2 min-h-[44px] text-xs sm:text-[13px] font-sans-precision rounded-xl transition-all whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-white/95 text-[#07080A] font-semibold shadow-sm'
                  : 'text-[#D1D5DB] hover:text-white hover:bg-white/10'
              }`}
            >
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Main Optical Stage + Liquid Glass Dossier */}
      <div
        id="loupe-tabpanel"
        role="tabpanel"
        aria-labelledby={`loupe-tab-${activeView}`}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch"
      >
        <div className="lg:col-span-7">
          <div
            ref={containerRef}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onMouseMove={handleMouseMove}
            onTouchStart={(e) => {
              if (e.touches.length > 0) {
                updateFromClientXY(e.touches[0].clientX, e.touches[0].clientY);
              }
              setIsHovering(true);
            }}
            onTouchMove={handleTouchMove}
            onTouchEnd={() => setIsHovering(false)}
            className="relative w-full aspect-square max-h-[580px] liquid-glass-elevated rounded-3xl p-1.5 sm:p-2 overflow-hidden cursor-crosshair select-none touch-pan-y group"
          >
            <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-[#060709]">
              <img
                src={currentConfig.image}
                alt={currentConfig.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.01]"
              />

              <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#050608]/60 via-transparent to-transparent" />

              {/* GPU-Accelerated Refractive Liquid Glass Optical Loupe (Zero Re-Render Positioning) */}
              {isHovering && (
                <div
                  ref={loupeElemRef}
                  aria-hidden="true"
                  className="absolute top-0 left-0 pointer-events-none rounded-full overflow-hidden z-30 will-change-transform"
                  style={{
                    width: `${LOUPE_DIAMETER}px`,
                    height: `${LOUPE_DIAMETER}px`,
                    border: '2px solid rgba(255, 255, 255, 0.5)',
                    boxShadow:
                      'inset 0 0 22px rgba(255, 255, 255, 0.3), 0 24px 60px rgba(0, 0, 0, 0.92)',
                  }}
                >
                  <div
                    ref={loupeBgRef}
                    className="w-full h-full"
                    style={{
                      backgroundImage: `url(${currentConfig.image})`,
                      backgroundSize: `${zoomFactor * 100}%`,
                      backgroundRepeat: 'no-repeat',
                    }}
                  />

                  {/* Optical Crosshair */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
                    <div className="w-8 h-[1px] bg-[#C5B28B]/70" />
                    <div className="w-[1px] h-8 bg-[#C5B28B]/70 absolute" />
                    <div className="w-5 h-5 rounded-full border border-[#C5B28B]/45 absolute" />
                  </div>

                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 liquid-glass-capsule px-2.5 py-0.5 rounded-full text-xs font-mono-tech text-[#C5B28B] z-20 tabular-nums">
                    {zoomFactor.toFixed(1)}×
                  </div>
                </div>
              )}

              {/* Instruction Bar */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2 text-xs font-sans-precision text-[#E2E6EE] liquid-glass-capsule px-3.5 sm:px-4 py-2 rounded-2xl pointer-events-none">
                <span className="flex items-center gap-2 min-w-0">
                  <Move className="w-3.5 h-3.5 text-[#C5B28B] shrink-0" aria-hidden="true" />
                  <span className="truncate">Move pointer or touch to engage loupe</span>
                </span>
                <span className="text-[#C5B28B] font-mono-tech text-xs hidden sm:inline shrink-0">
                  Macro Inspection
                </span>
              </div>

              {/* Zoom Factor Selector */}
              <div
                role="group"
                aria-label="Loupe magnification"
                className="absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center space-x-1 liquid-glass-capsule p-1 rounded-xl z-20"
              >
                {[2.5, 3.5, 4.5].map((z) => (
                  <button
                    type="button"
                    key={z}
                    aria-pressed={zoomFactor === z}
                    aria-label={`Set magnification to ${z}x`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomFactor(z);
                    }}
                    className={`px-2.5 py-1.5 min-w-[44px] min-h-[44px] rounded-lg text-xs font-mono-tech transition-colors tabular-nums ${
                      zoomFactor === z
                        ? 'bg-white/95 text-[#07080A] font-semibold'
                        : 'text-[#D1D5DB] hover:text-white'
                    }`}
                  >
                    {z}×
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Liquid Glass Craft Dossier (5 Cols) */}
        <div aria-live="polite" className="lg:col-span-5 liquid-glass-surface p-6 sm:p-8 rounded-3xl flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono-tech text-[#C5B28B] mb-2">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Haute Horlogerie Finition</span>
            </div>
            <h3 className="font-serif-luxury text-2xl sm:text-3xl font-normal text-[#F7F5F0] mb-3 leading-snug">
              {currentConfig.title}
            </h3>
            <p className="font-sans-precision text-[15px] text-[#C4C9D4] leading-relaxed mb-6">
              {currentConfig.caption}
            </p>

            <div className="border-t border-white/10 pt-4 space-y-2.5">
              {currentConfig.specs.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs sm:text-[13px] py-2 border-b border-white/5 font-sans-precision"
                >
                  <span className="text-[#A8AFB9] font-mono-tech">{item.label}</span>
                  <span className="text-[#F7F5F0] font-medium sm:text-right">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tech text-[#A8AFB9] border-t border-white/10">
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#C5B28B]" aria-hidden="true" />
              <span>Studio Optical Master</span>
            </span>
            <span className="text-[#C5B28B]">CHRONOVA No. 01</span>
          </div>
        </div>
      </div>
    </div>
  );
};
