import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'motion/react';
import { ShieldCheck, Eye, Sparkles, Layers, Sliders } from 'lucide-react';
import { watchImages } from '../assets/images';
import { horologyAudio } from '../utils/audio';

interface RevealStage {
  step: number;
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  highlightSpecs: string[];
  macroInsight: string;
  depthLabel: string;
}

const REVEAL_STAGES: RevealStage[] = [
  {
    step: 1,
    id: 'silhouette',
    title: 'Stage 01 — Silhouette',
    subtitle: 'The 9.8mm profile emerges from obsidian shadow',
    description:
      'A narrow grazing band of studio rim light articulates the 9.8mm ultra-slim case profile. The circular satin-brushed caseband reflects subtle gradient highlights while the box-domed sapphire crystal forms an uninterrupted arc over the dial.',
    image: watchImages.profileView,
    highlightSpecs: ['9.8mm Case Thickness', 'Circular Satin-Brushed Caseband', 'High-Dome Box Sapphire'],
    macroInsight: 'Notice the knurled fluted crown at 3 o’clock with its domed monogram relief cap and downward-sculpted ergonomic lugs.',
    depthLabel: 'Focal Plane: Case Profile (Z: 0.0mm)',
  },
  {
    step: 2,
    id: 'dial',
    title: 'Stage 02 — The Dial',
    subtitle: 'Frosted mineral obsidian with faceted champagne markers',
    description:
      'As illumination centers on the face, the mineral frosted obsidian dial completely diffuses stray reflections. Faceted white gold hour batons and hand-beveled leaf hands float above the perimeter railroad minute track.',
    image: watchImages.heroDial,
    highlightSpecs: ['Frosted Obsidian Mineral Face', 'Faceted White Gold Batons', 'Concentric Small-Seconds Register'],
    macroInsight: 'The sub-dial at 6 o’clock is recessed 0.2mm and finished with micro-grooved concentric snailing and a blued steel needle.',
    depthLabel: 'Focal Plane: Dial Face (Z: +2.4mm)',
  },
  {
    step: 3,
    id: 'case',
    title: 'Stage 03 — Case & Metallurgy',
    subtitle: 'Grade 5 titanium transitions and sculpted link architecture',
    description:
      'Extreme macro inspection reveals the transition between aerospace metallurgy and hand-finished surfaces. The razor-sharp mirror chamfer is diamond-lapped by hand to reflect light without softening the crisp geometric bevel, flowing seamlessly into the sculpted H-links.',
    image: watchImages.macroMaterials,
    highlightSpecs: ['Ti-6Al-4V Grade 5 Titanium', 'Diamond-Lapped Mirror Chamfer', 'Articulated H-Link Architecture'],
    macroInsight: 'Every individual titanium link undergoes progressive abrasive hand-finishing, pairing satin-brushed flanks with mirror-polished beveled edges.',
    depthLabel: 'Focal Plane: Lug Chamfer (Z: +4.8mm)',
  },
  {
    step: 4,
    id: 'movement',
    title: 'Stage 04 — The Movement Architecture',
    subtitle: 'Calibre C-01 exhibition sapphire caseback',
    description:
      'Turned over to inspect the mechanical heart. The open exhibition caseback reveals the three-quarter German silver bridge finished with traditional Côtes de Genève stripes, screwed gold chatons holding synthetic rubies, and twin series-coupled barrels.',
    image: watchImages.casebackCalibre,
    highlightSpecs: ['Côtes de Genève Hand Finishing', '27 Rubies in Screwed Gold Chatons', 'Twin Co-Axial Barrels (72h Reserve)'],
    macroInsight: 'Heat-tempered cornflower blued screws secure the structural bridges against the circular titanium exhibition case ring.',
    depthLabel: 'Focal Plane: Movement Bridges (Z: -3.2mm)',
  },
  {
    step: 5,
    id: 'detail',
    title: 'Stage 05 — Dial Micro-Horology',
    subtitle: 'Extreme macro resolution of the small-seconds sub-dial',
    description:
      'The optical lens approaches the 6 o’clock register. Observe the micron-precision concentric guilloché micro-grooves and the flame-blued counterweighted needle ticking serenely across the railway seconds track.',
    image: watchImages.macroDial,
    highlightSpecs: ['Concentric Micro-Guilloché', 'Flame-Blued Steel Needle', 'Faceted White Gold Hour Baton'],
    macroInsight: 'Executed with traditional rose-engine snailing to eliminate optical glare and enhance instantaneous reading.',
    depthLabel: 'Focal Plane: Sub-Register (Z: +6.5mm Macro)',
  },
];

export const CinematicReveal: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);

  // Framer Motion useScroll hook bound to pinned container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Silky smooth spring physics to avoid jittering
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 34,
    mass: 0.25,
  });

  // Layer 0: Silhouette (Profile)
  const opacity0 = useTransform(smoothProgress, [0, 0.15, 0.24], [1, 1, 0]);
  const scale0 = useTransform(smoothProgress, [0, 0.24], [1.0, 1.14]);
  const y0 = useTransform(smoothProgress, [0, 0.24], [0, -30]);

  // Layer 1: Dial Face
  const opacity1 = useTransform(smoothProgress, [0.16, 0.24, 0.36, 0.44], [0, 1, 1, 0]);
  const scale1 = useTransform(smoothProgress, [0.16, 0.24, 0.36, 0.44], [0.92, 1.0, 1.04, 1.14]);
  const y1 = useTransform(smoothProgress, [0.16, 0.44], [30, -30]);

  // Layer 2: Case & Metallurgy
  const opacity2 = useTransform(smoothProgress, [0.36, 0.44, 0.56, 0.64], [0, 1, 1, 0]);
  const scale2 = useTransform(smoothProgress, [0.36, 0.44, 0.56, 0.64], [0.92, 1.0, 1.04, 1.14]);
  const y2 = useTransform(smoothProgress, [0.36, 0.64], [30, -30]);

  // Layer 3: Movement Architecture
  const opacity3 = useTransform(smoothProgress, [0.56, 0.64, 0.76, 0.84], [0, 1, 1, 0]);
  const scale3 = useTransform(smoothProgress, [0.56, 0.64, 0.76, 0.84], [0.92, 1.0, 1.04, 1.14]);
  const y3 = useTransform(smoothProgress, [0.56, 0.84], [30, -30]);

  // Layer 4: Dial Micro-Horology
  const opacity4 = useTransform(smoothProgress, [0.76, 0.84, 1.0], [0, 1, 1]);
  const scale4 = useTransform(smoothProgress, [0.76, 0.84, 1.0], [0.90, 1.0, 1.08]);
  const y4 = useTransform(smoothProgress, [0.76, 1.0], [30, 0]);

  // Dynamic Depth Meter
  const focalDepthMM = useTransform(
    smoothProgress,
    [0, 0.25, 0.5, 0.75, 1.0],
    ['Z: 0.0 mm', 'Z: +2.4 mm', 'Z: +4.8 mm', 'Z: -3.2 mm', 'Z: +6.5 mm']
  );

  // Sync active stage state for editorial text and sound
  useEffect(() => {
    return smoothProgress.on('change', (latest) => {
      let idx = 0;
      if (latest < 0.2) idx = 0;
      else if (latest < 0.4) idx = 1;
      else if (latest < 0.6) idx = 2;
      else if (latest < 0.8) idx = 3;
      else idx = 4;

      if (idx !== activeStageIdx) {
        setActiveStageIdx(idx);
        horologyAudio.playCrownClick();
      }
    });
  }, [smoothProgress, activeStageIdx]);

  const currentStage = REVEAL_STAGES[activeStageIdx];

  const jumpToStage = (idx: number) => {
    if (!containerRef.current) return;
    const containerTop = containerRef.current.offsetTop;
    const containerHeight = containerRef.current.offsetHeight - window.innerHeight;
    const targetProgress = (idx / (REVEAL_STAGES.length - 1)) * 0.95 + 0.02;
    const targetScroll = containerTop + targetProgress * containerHeight;
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    horologyAudio.playCrownClick();
  };

  const layers = [
    { stage: REVEAL_STAGES[0], opacity: opacity0, scale: scale0, y: y0 },
    { stage: REVEAL_STAGES[1], opacity: opacity1, scale: scale1, y: y1 },
    { stage: REVEAL_STAGES[2], opacity: opacity2, scale: scale2, y: y2 },
    { stage: REVEAL_STAGES[3], opacity: opacity3, scale: scale3, y: y3 },
    { stage: REVEAL_STAGES[4], opacity: opacity4, scale: scale4, y: y4 },
  ];

  return (
    <section
      id="reveal"
      ref={containerRef}
      className="relative bg-[#07080A] text-[#F7F5F0] h-[380vh]"
    >
      {/* Sticky Pinned Cinematic Viewport */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-between py-10 px-6 md:px-12 overflow-hidden z-20">
        {/* Subtle Ambient Radial Lighting Glow */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <motion.div
            animate={{
              scale: [1, 1.12, 1],
              opacity: [0.12, 0.22, 0.12],
            }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="w-[750px] h-[750px] rounded-full bg-gradient-to-b from-[#C5B28B]/12 via-[#C5B28B]/3 to-transparent blur-3xl"
          />
        </div>

        {/* Top Header Bar */}
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between border-b border-[#F7F5F0]/10 pb-4 z-20">
          <div>
            <div className="flex items-center space-x-2 text-[10px] font-mono-tech uppercase tracking-[0.3em] text-[#C5B28B] mb-1">
              <Sparkles className="w-3 h-3" />
              <span>Chapter 02 / Scroll-Driven Cinematic Reveal</span>
            </div>
            <h2 className="font-serif-luxury text-2xl sm:text-3xl md:text-4xl font-light tracking-[0.08em] text-[#F7F5F0]">
              THE CINEMATIC PRODUCT REVEAL
            </h2>
          </div>

          <div className="hidden sm:flex items-center space-x-4 text-xs font-mono-tech text-[#8E9297]">
            {/* Dynamic Focal Depth Badge */}
            <div className="flex items-center space-x-2 bg-[#0B0C0E]/80 backdrop-blur-md px-3 py-1 rounded border border-[#C5B28B]/30 text-[#C5B28B]">
              <Layers className="w-3.5 h-3.5" />
              <motion.span>{focalDepthMM}</motion.span>
            </div>
            <span>•</span>
            <span className="text-[#F7F5F0]">0{activeStageIdx + 1} / 05</span>
          </div>
        </div>

        {/* Central Display: Multi-Layered Optical Depth Stage & Editorial Commentary */}
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto z-20">
          {/* Main Cinematic Image Stage with Smooth useScroll Continuous Scale & Opacity */}
          <div
            data-cursor="INSPECT"
            className="lg:col-span-7 relative aspect-square sm:aspect-[4/3] lg:aspect-square max-h-[520px] rounded-lg overflow-hidden border border-[#F7F5F0]/12 shadow-[0_24px_80px_rgba(0,0,0,0.9)] bg-[#0A0B0D] group"
          >
            {/* Stacked Motion Layers Animated via useScroll */}
            {layers.map((layer, idx) => (
              <motion.div
                key={layer.stage.id}
                style={{
                  opacity: layer.opacity,
                  scale: layer.scale,
                  y: layer.y,
                }}
                className="absolute inset-0 w-full h-full pointer-events-none will-change-transform"
              >
                <img
                  src={layer.stage.image}
                  alt={layer.stage.title}
                  className="w-full h-full object-cover select-none"
                />
              </motion.div>
            ))}

            {/* Vignette Shadow Gradients */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#07080A]/80 via-transparent to-[#07080A]/20" />

            {/* Dynamic Stage Indicator Badge */}
            <div className="absolute top-4 left-4 bg-[#0B0C0E]/85 backdrop-blur-md px-3.5 py-1.5 rounded border border-[#F7F5F0]/12 flex items-center space-x-2 text-xs font-mono-tech text-[#F7F5F0]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C5B28B]" />
              <span className="uppercase tracking-wider font-medium">{currentStage.title}</span>
            </div>

            {/* Macro Insight Pill with Optical Depth */}
            <div className="absolute bottom-4 left-4 right-4 bg-[#0B0C0E]/85 backdrop-blur-md px-4 py-2.5 rounded border border-[#F7F5F0]/10 flex items-center justify-between text-xs font-sans-precision text-[#9A9EA6]">
              <span className="truncate pr-4">{currentStage.macroInsight}</span>
              <span className="text-[#C5B28B] font-mono-tech text-[10px] uppercase tracking-wider shrink-0 flex items-center gap-1.5">
                <Eye className="w-3 h-3" />
                <span>{currentStage.depthLabel.split(':')[0]}</span>
              </span>
            </div>
          </div>

          {/* Editorial Commentary Card (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStage.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="bg-[#101216]/90 backdrop-blur-md border border-[#F7F5F0]/10 p-8 rounded-lg shadow-2xl"
              >
                <div className="text-[10px] font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B] mb-2 flex items-center justify-between">
                  <span>Horological Study • Stage 0{currentStage.step}</span>
                  <span className="text-[#8E9297]">{currentStage.depthLabel}</span>
                </div>

                <h3 className="font-serif-luxury text-2xl md:text-3xl font-light text-[#F7F5F0] mb-3 leading-snug">
                  {currentStage.subtitle}
                </h3>

                <p className="font-sans-precision text-sm text-[#8E9297] font-light leading-relaxed mb-6">
                  {currentStage.description}
                </p>

                {/* Documented Attributes */}
                <div className="border-t border-[#F7F5F0]/10 pt-5 space-y-2.5">
                  <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8E9297] mb-2">
                    Observed Attributes
                  </div>
                  {currentStage.highlightSpecs.map((spec, sIdx) => (
                    <div key={sIdx} className="flex items-center space-x-2.5 text-xs font-sans-precision text-[#F7F5F0]/90">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#C5B28B]" />
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Scroll Navigation Pills */}
            <div className="flex items-center space-x-2">
              {REVEAL_STAGES.map((stg, idx) => {
                const isActive = idx === activeStageIdx;
                return (
                  <button
                    key={stg.id}
                    onClick={() => jumpToStage(idx)}
                    data-cursor="STAGE"
                    className={`flex-1 py-2 text-center text-[10px] font-mono-tech uppercase tracking-wider rounded border transition-all ${
                      isActive
                        ? 'border-[#C5B28B] bg-[#C5B28B]/15 text-[#F7F5F0] font-semibold'
                        : 'border-[#F7F5F0]/10 text-[#8E9297] hover:text-[#F7F5F0] hover:border-[#F7F5F0]/25'
                    }`}
                  >
                    0{stg.step}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Scroll Progress Bar with Scrub Indicator */}
        <div className="max-w-7xl mx-auto w-full z-20 pt-4">
          <div className="flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-widest text-[#8E9297] mb-1.5">
            <span className="flex items-center gap-1.5">
              <Sliders className="w-3 h-3 text-[#C5B28B]" /> Continuous Z-Axis Depth Scrub
            </span>
            <span className="text-[#C5B28B]">
              Stage 0{activeStageIdx + 1} of 05
            </span>
          </div>
          <div className="relative w-full h-[2px] bg-[#F7F5F0]/10 rounded-full overflow-hidden">
            <motion.div
              style={{ scaleX: smoothProgress }}
              className="absolute top-0 left-0 bottom-0 w-full bg-gradient-to-r from-[#C5B28B] via-[#E2DDD2] to-[#FAF8F5] origin-left"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
