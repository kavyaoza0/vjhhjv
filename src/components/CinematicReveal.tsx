import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'motion/react';
import { Eye, Layers, ShieldCheck, Sliders } from 'lucide-react';
import { watchImages } from '../assets/images';

interface RevealStage {
  id: string;
  step: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  depthLabel: string;
  macroInsight: string;
  highlightSpecs: string[];
}

const REVEAL_STAGES: RevealStage[] = [
  {
    id: 'silhouette',
    step: 1,
    title: '01 · 9.8mm Profile',
    subtitle: 'Architectural Mass in Brushed Grade 5 Titanium',
    description:
      'Every contour begins with a solid billet of Grade 5 titanium. Machined down to 9.8mm total height with sculpted lugs and an 18-flute crown, balancing structural presence with featherweight comfort.',
    image: watchImages.crownProfile,
    depthLabel: 'Z: 0.0 mm',
    macroInsight: 'Box-domed corundum sapphire meeting stepped mirror-polished bezel',
    highlightSpecs: ['39.5 mm Case Diameter', '9.8 mm Slim Profile', '18-Flute Milled Crown'],
  },
  {
    id: 'dial',
    step: 2,
    title: '02 · The Obsidian Dial',
    subtitle: 'Frosted Mineral Face & Faceted White Gold',
    description:
      'Sintered volcanic obsidian creates an ink-black granular backdrop that absorbs stray glare. Applied diamond-cut white gold batons and warm champagne leaf hands give instant horological contrast.',
    image: watchImages.flagshipPure,
    depthLabel: 'Z: +2.4 mm',
    macroInsight: 'Double-baton marker at 12 o’clock and concentric small-seconds at 6',
    highlightSpecs: ['Frosted Obsidian Plate', 'White Gold Batons', 'Champagne Leaf Hands'],
  },
  {
    id: 'chamfer',
    step: 3,
    title: '03 · Hand-Lapped Chamfers',
    subtitle: 'Wood-Wheel Mirror Polish Against Satin Flanks',
    description:
      'Where circular satin-brushed flanks turn inward toward the lugs, master finishers hand-lap crisp 45-degree bevels using boxwood pegs and diamond paste until every edge catches light cleanly.',
    image: watchImages.macroMaterials,
    depthLabel: 'Z: +4.8 mm',
    macroInsight: 'Razor-sharp anglage transition along Grade 5 titanium lugs',
    highlightSpecs: ['350 HV Surface Hardness', 'Hand-Lapped 45° Bevel', '46.2 mm Lug-to-Lug'],
  },
  {
    id: 'movement',
    step: 4,
    title: '04 · Calibre C-01',
    subtitle: 'Twin Barrels & Côtes de Genève Bridges',
    description:
      'Through the sapphire exhibition caseback, untreated German silver bridges reveal hand-applied Geneva stripes, 27 ruby jewels in gold chatons, and a free-sprung balance oscillating at 3 Hz.',
    image: watchImages.casebackCalibre,
    depthLabel: 'Z: -3.2 mm',
    macroInsight: 'Twin series-coupled mainspring barrels delivering 72-hour reserve',
    highlightSpecs: ['21,600 VPH (3 Hz)', '72-Hour Power Reserve', '27 Rubies in Gold Chatons'],
  },
  {
    id: 'bench',
    step: 5,
    title: '05 · Geneva Bench Craft',
    subtitle: 'Assembled & Regulated by One Watchmaker',
    description:
      'Each CHRONOVA No. 01 is assembled, poised, and regulated across six positions by a single horologist at our bench — inspected under optical loupes before receiving its serial engraving.',
    image: watchImages.atelierBench,
    depthLabel: 'Z: +6.5 mm',
    macroInsight: 'Single-watchmaker bench regulation and final optical verification',
    highlightSpecs: ['Individually Numbered', 'Six-Position Poising', '50m Hermetic Seal'],
  },
];

export const CinematicReveal: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const syncDesktop = () => setIsDesktop(mq.matches);
    syncDesktop();
    mq.addEventListener('change', syncDesktop);
    return () => mq.removeEventListener('change', syncDesktop);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    mass: 0.22,
  });

  const opacity0 = useTransform(smoothProgress, [0, 0.15, 0.24], [1, 1, 0]);
  const scale0 = useTransform(smoothProgress, [0, 0.24], [1.0, 1.1]);
  const y0 = useTransform(smoothProgress, [0, 0.24], [0, -24]);

  const opacity1 = useTransform(smoothProgress, [0.16, 0.24, 0.36, 0.44], [0, 1, 1, 0]);
  const scale1 = useTransform(smoothProgress, [0.16, 0.24, 0.36, 0.44], [0.94, 1.0, 1.04, 1.1]);
  const y1 = useTransform(smoothProgress, [0.16, 0.44], [24, -24]);

  const opacity2 = useTransform(smoothProgress, [0.36, 0.44, 0.56, 0.64], [0, 1, 1, 0]);
  const scale2 = useTransform(smoothProgress, [0.36, 0.44, 0.56, 0.64], [0.94, 1.0, 1.04, 1.1]);
  const y2 = useTransform(smoothProgress, [0.36, 0.64], [24, -24]);

  const opacity3 = useTransform(smoothProgress, [0.56, 0.64, 0.76, 0.84], [0, 1, 1, 0]);
  const scale3 = useTransform(smoothProgress, [0.56, 0.64, 0.76, 0.84], [0.94, 1.0, 1.04, 1.1]);
  const y3 = useTransform(smoothProgress, [0.56, 0.84], [24, -24]);

  const opacity4 = useTransform(smoothProgress, [0.76, 0.84, 1.0], [0, 1, 1]);
  const scale4 = useTransform(smoothProgress, [0.76, 0.84, 1.0], [0.94, 1.0, 1.07]);
  const y4 = useTransform(smoothProgress, [0.76, 1.0], [24, 0]);

  const focalDepthMM = useTransform(
    smoothProgress,
    [0, 0.25, 0.5, 0.75, 1.0],
    ['Z: 0.0 mm', 'Z: +2.4 mm', 'Z: +4.8 mm', 'Z: -3.2 mm', 'Z: +6.5 mm']
  );

  const activeStageIdxRef = useRef<number>(0);
  activeStageIdxRef.current = activeStageIdx;

  useEffect(() => {
    return smoothProgress.on('change', (latest) => {
      if (!isDesktop) return;
      let idx = 0;
      if (latest < 0.2) idx = 0;
      else if (latest < 0.4) idx = 1;
      else if (latest < 0.6) idx = 2;
      else if (latest < 0.8) idx = 3;
      else idx = 4;

      if (idx !== activeStageIdxRef.current) {
        activeStageIdxRef.current = idx;
        setActiveStageIdx(idx);
      }
    });
  }, [smoothProgress, isDesktop]);

  const currentStage = REVEAL_STAGES[activeStageIdx];

  const jumpToStage = (idx: number) => {
    if (!isDesktop) {
      setActiveStageIdx(idx);
      return;
    }
    if (!containerRef.current) return;
    const containerTop = containerRef.current.offsetTop;
    const containerHeight = containerRef.current.offsetHeight - window.innerHeight;
    const targetProgress = (idx / (REVEAL_STAGES.length - 1)) * 0.95 + 0.02;
    const targetScroll = containerTop + targetProgress * containerHeight;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: targetScroll, behavior: reduced ? 'auto' : 'smooth' });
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
      aria-labelledby="reveal-heading"
      className="relative text-[#F7F5F0] py-14 sm:py-16 lg:py-0 lg:h-[265vh] border-t border-white/10"
    >
      <div className="lg:sticky lg:top-0 lg:min-h-screen w-full flex flex-col justify-between lg:pt-24 lg:pb-8 px-5 sm:px-6 md:px-10 lg:px-12 gap-5 lg:gap-0 lg:overflow-hidden z-20">
        {/* Top Header */}
        <div className="max-w-7xl mx-auto w-full flex items-end justify-between border-b border-white/10 pb-3 sm:pb-4 z-20 shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono-tech text-[#C5B28B] mb-1">
              <span>Cinematic Study</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#B5BBC5]">Depth Sequence</span>
            </div>
            <h2
              id="reveal-heading"
              className="font-serif-luxury fluid-section-title font-normal tracking-[0.03em] text-[#F7F5F0]"
            >
              Anatomy of Craft
            </h2>
          </div>

          <div className="hidden sm:flex items-center space-x-3 text-xs font-mono-tech text-[#B5BBC5]">
            <span className="flex items-center gap-1.5 text-[#C5B28B]">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              {isDesktop ? <motion.span>{focalDepthMM}</motion.span> : <span>{currentStage.depthLabel}</span>}
            </span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-[#F7F5F0] tabular-nums">0{activeStageIdx + 1} / 05</span>
          </div>
        </div>

        {/* Central Optical Stage & Liquid Glass Commentary */}
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-center my-auto min-h-0 z-20">
          {/* Photographic Optical Stage (7 Cols) */}
          <div
            data-cursor="INSPECT"
            className="lg:col-span-7 relative w-full aspect-[16/10] sm:aspect-[16/10] lg:aspect-[16/11] max-h-[240px] sm:max-h-[340px] lg:max-h-[520px] rounded-2xl sm:rounded-3xl liquid-glass-elevated p-1.5 sm:p-2 overflow-hidden group"
          >
            <div className="relative w-full h-full rounded-[16px] sm:rounded-[20px] overflow-hidden bg-[#060709]">
              {layers.map((layer, layerIdx) => (
                <motion.div
                  key={layer.stage.id}
                  style={
                    isDesktop
                      ? {
                          opacity: layer.opacity,
                          scale: layer.scale,
                          y: layer.y,
                        }
                      : {
                          opacity: layerIdx === activeStageIdx ? 1 : 0,
                          transition: 'opacity 0.35s ease',
                        }
                  }
                  className="absolute inset-0 w-full h-full pointer-events-none will-change-transform"
                >
                  <img
                    src={layer.stage.image}
                    alt={`${layer.stage.title} — ${layer.stage.subtitle}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover select-none"
                  />
                </motion.div>
              ))}

              <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#050608]/85 via-transparent to-[#050608]/20" />

              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 liquid-glass-capsule px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-mono-tech text-[#F7F5F0]">
                {currentStage.title}
              </div>

              <div className="hidden sm:flex absolute bottom-4 left-4 right-4 liquid-glass-capsule px-4 py-2.5 rounded-xl items-center justify-between text-xs font-sans-precision text-[#E2E6EE]">
                <span className="truncate pr-4">{currentStage.macroInsight}</span>
                <span className="text-[#C5B28B] font-mono-tech text-xs shrink-0 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{currentStage.depthLabel}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Liquid Glass Editorial Commentary Panel (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-3 sm:space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                id="reveal-stage-panel"
                aria-live="polite"
                key={currentStage.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="liquid-glass-surface p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl"
              >
                <div className="text-xs font-mono-tech text-[#C5B28B] mb-1.5 sm:mb-2 flex items-center justify-between">
                  <span>Study 0{currentStage.step}</span>
                  <span className="text-[#B5BBC5]">{currentStage.depthLabel}</span>
                </div>

                <h3 className="font-serif-luxury text-xl sm:text-2xl lg:text-3xl font-normal text-[#F7F5F0] mb-2 sm:mb-3 leading-snug">
                  {currentStage.subtitle}
                </h3>

                <p className="font-sans-precision text-sm sm:text-[15px] text-[#C4C9D4] leading-relaxed mb-4 sm:mb-5 line-clamp-3 sm:line-clamp-none">
                  {currentStage.description}
                </p>

                <div className="border-t border-white/10 pt-3 sm:pt-4 space-y-2">
                  {currentStage.highlightSpecs.map((spec, sIdx) => (
                    <div key={sIdx} className="flex items-center space-x-2.5 text-xs sm:text-[13px] font-sans-precision text-[#E8ECF2]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#C5B28B] shrink-0" aria-hidden="true" />
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Liquid Glass Stage Selector */}
            <div className="liquid-glass-capsule p-1.5 rounded-2xl flex items-center gap-1" role="group" aria-label="Depth study stages">
              {REVEAL_STAGES.map((stg, idx) => {
                const isActive = idx === activeStageIdx;
                return (
                  <button
                    type="button"
                    key={stg.id}
                    onClick={() => jumpToStage(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    aria-controls="reveal-stage-panel"
                    aria-label={`Stage 0${stg.step}: ${stg.subtitle}`}
                    data-cursor="STAGE"
                    className={`flex-1 py-2 min-h-[44px] text-center text-xs sm:text-[13px] font-mono-tech rounded-xl transition-all ${
                      isActive
                        ? 'bg-white/95 text-[#07080A] font-semibold'
                        : 'text-[#C4C9D4] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    0{stg.step}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Progress Line */}
        <div className="max-w-7xl mx-auto w-full z-20 pt-2 shrink-0">
          <div className="flex items-center justify-between text-xs font-mono-tech text-[#B5BBC5] mb-2">
            <span className="flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[#C5B28B]" aria-hidden="true" />
              <span>Continuous Optical Depth Scrub</span>
            </span>
            <span className="text-[#C5B28B] tabular-nums">
              Stage 0{activeStageIdx + 1} / 05
            </span>
          </div>
          <div className="relative w-full h-[2px] bg-white/15 rounded-full overflow-hidden">
            {isDesktop ? (
              <motion.div
                style={{ scaleX: smoothProgress }}
                className="absolute inset-0 bg-gradient-to-r from-[#C5B28B] via-[#F7F5F0] to-[#C5B28B] origin-left"
              />
            ) : (
              <div
                style={{ transform: `scaleX(${(activeStageIdx + 1) / REVEAL_STAGES.length})` }}
                className="absolute inset-0 bg-gradient-to-r from-[#C5B28B] via-[#F7F5F0] to-[#C5B28B] origin-left transition-transform duration-300"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
