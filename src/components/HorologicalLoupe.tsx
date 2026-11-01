import React, { useState, useRef, useCallback } from 'react';
import { ZoomIn, Eye, Compass, Move, Sparkles } from 'lucide-react';
import { watchImages } from '../assets/images';
import { horologyAudio } from '../utils/audio';

export type LoupeViewMode = 'dial' | 'profile' | 'movement' | 'macroDial' | 'materials';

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
    title: 'Frosted Obsidian Face & Pale Champagne Leaf Hands',
    caption:
      'Inspect the light-absorbing mineral dial with microscopic granular texture. Applied faceted double-baton marker at 12 o’clock and recessed small-seconds sub-dial at 6 o’clock finished with concentric circular snailing.',
    specs: [
      { label: 'Surface Finish', value: 'Frosted Mineral Obsidian' },
      { label: 'Indices', value: 'Faceted Rhodium White Gold Batons' },
      { label: 'Sub-Register', value: 'Concentric Snailing with Blued Needle' },
      { label: 'Chapter Ring', value: 'Railway Minute Track with Micro-Ticks' },
    ],
  },
  profile: {
    id: 'profile',
    label: 'Side Profile',
    image: watchImages.profileView,
    title: '9.8mm Slim Architecture & Box-Domed Sapphire',
    caption:
      'Notice the circular satin-brushed titanium caseband transitioning into diamond-lapped mirror chamfers. The box-domed sapphire crystal rises smoothly over the stepped bezel, engineered to slip effortlessly beneath a bespoke cuff.',
    specs: [
      { label: 'Case Profile', value: '9.8 mm Total Thickness' },
      { label: 'Bezel', value: 'Stepped Mirror-Polished Ring' },
      { label: 'Crown', value: 'Knurled Fluted Crown with Monogram' },
      { label: 'Crystal', value: 'High-Dome Corundum Sapphire' },
    ],
  },
  movement: {
    id: 'movement',
    label: 'Calibre C-01 Caseback',
    image: watchImages.casebackCalibre,
    title: 'Exhibition Caseback & Hand-Finished Bridges',
    caption:
      'Examine the internal mechanical soul: German silver three-quarter bridge with Côtes de Genève stripes, 27 synthetic rubies seated in screwed gold chatons, heat-tempered blued screws, twin co-axial barrels, and free-sprung balance wheel.',
    specs: [
      { label: 'Decoration', value: 'Hand-Executed Côtes de Genève' },
      { label: 'Jewel Bearings', value: '27 Rubies in Screwed Gold Chatons' },
      { label: 'Barrels', value: 'Twin Co-Axial (72-Hour Reserve)' },
      { label: 'Regulation', value: 'Variable-Inertia Balance (21,600 VPH)' },
    ],
  },
  macroDial: {
    id: 'macroDial',
    label: 'Macro Dial Detail',
    image: watchImages.macroDial,
    title: 'Microscopic Frosted Mineral Obsidian Graining',
    caption:
      'Extreme macro view of the faceted champagne gold hour marker. Observe the brushed upper facet contrasted against mirror-polished 45-degree chamfers, and the subtle shadow cast upon the granular obsidian dial plate.',
    specs: [
      { label: 'Dial Grain', value: 'Sub-Micron Frosted Obsidian' },
      { label: 'Marker Geometry', value: 'Diamond-Milled Dual-Faceted Baton' },
      { label: 'Sub-Dial Border', value: '0.2mm Recessed Step with Guilloché' },
      { label: 'Tolerances', value: '±0.002 mm Placement Precision' },
    ],
  },
  materials: {
    id: 'materials',
    label: 'Case Lug & Strap',
    image: watchImages.macroMaterials,
    title: 'Grade 5 Titanium Bevel & French Calfskin Stitch',
    caption:
      'The meeting of aerospace metallurgy and ancestral leatherwork. The razor-sharp mirror chamfer reflects light while the satin-brushed lug flows into the hand-stitched French saddlery calfskin strap.',
    specs: [
      { label: 'Case Alloy', value: 'Grade 5 Titanium (Ti-6Al-4V)' },
      { label: 'Lug Transition', value: 'Hand-Lapped Wood-Wheel Chamfer' },
      { label: 'Leather', value: 'Vegetable-Tanned French Saddlery Calf' },
      { label: 'Stitchwork', value: 'Two-Needle Hand-Waxed Ecru Saddle' },
    ],
  },
};

export const HorologicalLoupe: React.FC<{
  currentView?: LoupeViewMode;
  onViewChange?: (view: LoupeViewMode) => void;
  className?: string;
}> = ({ currentView = 'dial', onViewChange, className = '' }) => {
  const [activeView, setActiveView] = useState<LoupeViewMode>(currentView);
  const [zoomFactor, setZoomFactor] = useState<number>(3.0);
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const [loupePos, setLoupePos] = useState<{ x: number; y: number; relX: number; relY: number }>({
    x: 0,
    y: 0,
    relX: 50,
    relY: 50,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const currentConfig = VIEW_CONFIGS[activeView] || VIEW_CONFIGS.dial;

  const handleSelectView = (v: LoupeViewMode) => {
    setActiveView(v);
    if (onViewChange) onViewChange(v);
    horologyAudio.playCrownClick();
  };

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const relX = Math.max(0, Math.min(100, (x / rect.width) * 100));
    const relY = Math.max(0, Math.min(100, (y / rect.height) * 100));

    setLoupePos({ x, y, relX, relY });
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (!containerRef.current || e.touches.length === 0) return;
    const touch = e.touches[0];
    const rect = containerRef.current.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const relX = Math.max(0, Math.min(100, (x / rect.width) * 100));
    const relY = Math.max(0, Math.min(100, (y / rect.height) * 100));

    setLoupePos({ x, y, relX, relY });
    setIsHovering(true);
  }, []);

  const loupeDiameter = 190;

  return (
    <div className={`w-full flex flex-col space-y-6 ${className}`}>
      {/* View Selector Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none border-b border-[#F7F5F0]/10">
        {(Object.keys(VIEW_CONFIGS) as LoupeViewMode[]).map((vKey) => {
          const cfg = VIEW_CONFIGS[vKey];
          const isSelected = vKey === activeView;
          return (
            <button
              key={vKey}
              onClick={() => handleSelectView(vKey)}
              className={`px-4 py-2 text-xs font-sans-precision uppercase tracking-[0.18em] rounded transition-all whitespace-nowrap focus:outline-none ${
                isSelected
                  ? 'bg-[#C5B28B] text-[#0B0C0E] font-semibold shadow-lg'
                  : 'text-[#8E9297] hover:text-[#F7F5F0] hover:bg-[#181B20]'
              }`}
            >
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Main Photographic Stage with Loupe Inspection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Optical Stage (7 Cols) */}
        <div className="lg:col-span-7">
          <div
            ref={containerRef}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onMouseMove={handleMouseMove}
            onTouchStart={() => setIsHovering(true)}
            onTouchMove={handleTouchMove}
            onTouchEnd={() => setIsHovering(false)}
            className="relative w-full aspect-square max-h-[580px] bg-[#0E1013] rounded-lg overflow-hidden border border-[#F7F5F0]/10 shadow-2xl cursor-crosshair select-none group"
          >
            {/* Base High-Resolution Photographic Master */}
            <img
              src={currentConfig.image}
              alt={currentConfig.title}
              className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.01]"
            />

            {/* Subtle Vignette Overlay */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0B0C0E]/40 via-transparent to-transparent" />

            {/* Watchmaker's Optical Magnification Loupe */}
            {isHovering && (
              <div
                className="absolute pointer-events-none rounded-full shadow-[0_0_50px_rgba(0,0,0,0.85)] border-2 border-[#C5B28B] overflow-hidden transition-opacity duration-200 z-30"
                style={{
                  width: `${loupeDiameter}px`,
                  height: `${loupeDiameter}px`,
                  left: `${loupePos.x - loupeDiameter / 2}px`,
                  top: `${loupePos.y - loupeDiameter / 2}px`,
                }}
              >
                {/* Loupe Outer Metallic Bezel Ring */}
                <div className="absolute inset-0 rounded-full border-[6px] border-[#22262D] opacity-90 z-10 pointer-events-none" />

                {/* Magnified Image Layer */}
                <div
                  className="w-full h-full"
                  style={{
                    backgroundImage: `url(${currentConfig.image})`,
                    backgroundPosition: `${loupePos.relX}% ${loupePos.relY}%`,
                    backgroundSize: `${zoomFactor * 100}%`,
                    backgroundRepeat: 'no-repeat',
                  }}
                />

                {/* Loupe Optical Reticle & Crosshairs */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
                  <div className="w-8 h-[1px] bg-[#C5B28B]/60" />
                  <div className="w-[1px] h-8 bg-[#C5B28B]/60 absolute" />
                  <div className="w-5 h-5 rounded-full border border-[#C5B28B]/40 absolute" />
                </div>

                {/* Loupe Magnification Indicator Badge */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#0B0C0E]/90 px-2 py-0.5 rounded text-[9px] font-mono-tech text-[#C5B28B] tracking-wider z-20 border border-[#C5B28B]/30">
                  {zoomFactor.toFixed(1)}× LOUPE
                </div>
              </div>
            )}

            {/* Instruction Badge */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-mono-tech text-[#8E9297] bg-[#0B0C0E]/85 backdrop-blur-md px-3.5 py-2 rounded border border-[#F7F5F0]/10 pointer-events-none">
              <span className="flex items-center gap-2">
                <Move className="w-3.5 h-3.5 text-[#C5B28B]" />
                Hover cursor to deploy 3× watchmaker’s optical loupe
              </span>
              <span className="text-[#C5B28B] uppercase tracking-wider hidden sm:inline">
                Macro Inspection
              </span>
            </div>

            {/* Optical Zoom Level Selector */}
            <div className="absolute top-4 right-4 flex items-center space-x-1 bg-[#0B0C0E]/90 backdrop-blur-md p-1 rounded border border-[#F7F5F0]/10 z-20">
              {[2.5, 3.5, 4.5].map((z) => (
                <button
                  key={z}
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomFactor(z);
                    horologyAudio.playCrownClick();
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono-tech transition-colors ${
                    zoomFactor === z
                      ? 'bg-[#C5B28B] text-[#0B0C0E] font-bold'
                      : 'text-[#8E9297] hover:text-white'
                  }`}
                >
                  {z}×
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Horological Dossier & Craft Analysis (5 Cols) */}
        <div className="lg:col-span-5 bg-[#121418] border border-[#F7F5F0]/8 p-8 rounded-lg flex flex-col justify-between h-full space-y-6">
          <div>
            <div className="flex items-center space-x-2 text-[10px] font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B] mb-2">
              <Sparkles className="w-3 h-3" />
              <span>Haute Horlogerie Finition</span>
            </div>
            <h3 className="font-serif-luxury text-2xl md:text-3xl font-light text-[#F7F5F0] mb-3 leading-snug">
              {currentConfig.title}
            </h3>
            <p className="font-sans-precision text-sm text-[#8E9297] font-light leading-relaxed mb-6">
              {currentConfig.caption}
            </p>

            <div className="border-t border-[#F7F5F0]/8 pt-5 space-y-3">
              <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8E9297] mb-2">
                Documented Attributes
              </div>
              {currentConfig.specs.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs py-2 border-b border-[#F7F5F0]/5 font-sans-precision"
                >
                  <span className="text-[#8E9297] font-mono-tech">{item.label}</span>
                  <span className="text-[#F7F5F0] font-medium text-right">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs font-mono-tech text-[#8E9297] border-t border-[#F7F5F0]/8">
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#C5B28B]" />
              Authentic Macro Photography
            </span>
            <span className="text-[#C5B28B]">CHRONOVA No. 01</span>
          </div>
        </div>
      </div>
    </div>
  );
};
