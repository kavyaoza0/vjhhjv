import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate, type Variants } from 'motion/react';
import { ArrowDown, Compass, Shield } from 'lucide-react';
import { watchImages } from '../assets/images';

interface HeroSectionProps {
  onDiscover: () => void;
  onExploreMovement: () => void;
}

type HeroAngle = 'dial' | 'profile' | 'movement' | 'macro';

interface AngleData {
  id: HeroAngle;
  label: string;
  tag: string;
  sub: string;
  image: string;
}

const HERO_ANGLES: Record<HeroAngle, AngleData> = {
  dial: {
    id: 'dial',
    label: 'Front Elevation',
    tag: 'Flagship No. 01',
    sub: 'Frosted obsidian dial, faceted white gold batons & recessed sub-seconds',
    image: watchImages.heroDial,
  },
  profile: {
    id: 'profile',
    label: '9.8mm Profile',
    tag: 'Grade 5 Titanium',
    sub: '18-flute milled titanium crown, lug chamfers & box-domed sapphire crystal',
    image: watchImages.crownProfile,
  },
  movement: {
    id: 'movement',
    label: 'Calibre C-01',
    tag: 'Exhibition Caseback',
    sub: 'Hand-executed Côtes de Genève, gold chatons & blued steel screws',
    image: watchImages.casebackCalibre,
  },
  macro: {
    id: 'macro',
    label: 'Macro Chamfer',
    tag: 'Hand-Lapped Bevel',
    sub: 'Sculpted lug mirror chamfer meeting circular satin case flank',
    image: watchImages.macroMaterials,
  },
};

const ANGLE_KEYS = Object.keys(HERO_ANGLES) as HeroAngle[];

const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const showcaseVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1] as const,
      delay: 0.25,
    },
  },
};

const ribbonContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.45,
    },
  },
};

const ribbonItemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({ onDiscover, onExploreMovement }) => {
  const [activeKey, setActiveKey] = useState<HeroAngle>('dial');
  const activeAngle = HERO_ANGLES[activeKey];
  const cardRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [4, -4]), { stiffness: 240, damping: 28 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-4, 4]), { stiffness: 240, damping: 28 });
  const sheenPosX = useTransform(mouseX, [0, 1], [15, 85]);
  const sheenPosY = useTransform(mouseY, [0, 1], [15, 85]);
  const sheenBackground = useMotionTemplate`radial-gradient(circle 420px at ${sheenPosX}% ${sheenPosY}%, rgba(255, 255, 255, 0.14), rgba(197, 178, 139, 0.06) 40%, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % ANGLE_KEYS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + ANGLE_KEYS.length) % ANGLE_KEYS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = ANGLE_KEYS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextKey = ANGLE_KEYS[nextIdx];
      setActiveKey(nextKey);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative min-h-screen w-full flex flex-col justify-between pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 text-[#F7F5F0] overflow-x-clip"
    >
      {/* Editorial Headline & Maison Introduction */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 w-full pt-2 md:pt-4 z-10">
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 border-b border-white/10 pb-6 sm:pb-8"
        >
          <div>
            <motion.div
              variants={fadeUpVariants}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-mono-tech tracking-[0.16em] text-[#C5B28B] mb-3"
            >
              <span>Independent Haute Horlogerie</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#B5BBC5]">Geneva</span>
            </motion.div>

            <motion.h1
              id="hero-heading"
              variants={fadeUpVariants}
              className="font-serif-luxury fluid-hero-title font-normal tracking-[0.03em] text-[#F7F5F0] max-w-2xl"
            >
              Time, <span className="italic font-normal text-[#E8E4DC]">without distraction.</span>
            </motion.h1>
          </div>

          <motion.div
            variants={fadeUpVariants}
            className="max-w-md lg:pb-1 flex flex-col space-y-5 sm:space-y-6"
          >
            <p className="font-sans-precision text-[15px] sm:text-base text-[#C4C9D4] leading-relaxed">
              CHRONOVA No. 01. Crafted in Grade 5 titanium with a frosted obsidian dial and hand-wound Calibre C-01. Photographed and finished to physical horological tolerances.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onDiscover}
                data-cursor="DISCOVER"
                className="group liquid-glass-btn inline-flex items-center space-x-2.5 text-xs sm:text-[13px] font-sans-precision uppercase tracking-[0.16em] px-5 sm:px-6 py-3 min-h-[44px] rounded-xl transition-all duration-200 font-semibold whitespace-nowrap shrink-0"
              >
                <span>Inspect Real Watch</span>
                <ArrowDown className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onExploreMovement}
                data-cursor="EXPLORE"
                className="liquid-glass-pill inline-flex items-center space-x-2 text-xs sm:text-[13px] font-sans-precision uppercase tracking-[0.16em] text-[#F7F5F0] hover:text-[#C5B28B] px-5 py-3 min-h-[44px] rounded-xl transition-all duration-200 font-medium whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4 text-[#C5B28B]" aria-hidden="true" />
                <span>Calibre C-01</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Main Real Watch Photographic Masterpiece inside Liquid Glass Crystal Stage */}
      <motion.div
        variants={showcaseVariants}
        initial="hidden"
        animate="visible"
        className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 my-6 sm:my-8 z-10 flex flex-col items-center"
      >
        <motion.div
          id="hero-angle-panel"
          role="tabpanel"
          aria-labelledby={`hero-tab-${activeKey}`}
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            perspective: 1400,
            rotateX,
            rotateY,
          }}
          data-cursor="INSPECT"
          className="relative w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/9] max-h-[580px] rounded-3xl overflow-hidden liquid-glass-elevated p-1.5 sm:p-2 group"
        >
          <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-[#07080A]">
            <motion.img
              key={activeAngle.id}
              src={activeAngle.image}
              alt={`${activeAngle.label} — ${activeAngle.sub}`}
              referrerPolicy="no-referrer"
              decoding="async"
              initial={{ opacity: 0.4, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full object-cover select-none pointer-events-none"
            />

            {/* Interactive Sapphire Specular Light Reflection */}
            <motion.div
              aria-hidden="true"
              style={{ background: sheenBackground }}
              className="hidden md:block absolute inset-0 pointer-events-none mix-blend-screen"
            />

            {/* Soft Glass Depth Scrim */}
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#050608]/85 via-transparent to-[#050608]/20" />

            {/* Top Quiet Angle Identifier */}
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center">
              <div className="liquid-glass-capsule px-3 sm:px-4 py-2 rounded-xl text-xs font-mono-tech text-[#F7F5F0] flex items-center gap-2 min-h-[40px]">
                <span className="text-[#C5B28B]">{activeAngle.tag}</span>
                <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
                <span className="text-[#E2E6EE] hidden sm:inline">Ref. CN-01</span>
              </div>
            </div>

            {/* Liquid Glass Bottom Perspective Switcher Dock */}
            <div
              role="tablist"
              aria-label="Flagship watch photography angles"
              className="no-scrollbar absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 max-w-[94%] overflow-x-auto liquid-glass-capsule p-1.5 rounded-2xl flex items-center gap-1"
            >
              {ANGLE_KEYS.map((key, idx) => {
                const a = HERO_ANGLES[key];
                const isActive = key === activeKey;
                return (
                  <button
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`hero-tab-${key}`}
                    type="button"
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isActive}
                    aria-controls="hero-angle-panel"
                    key={key}
                    onClick={() => setActiveKey(key)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    data-cursor="VIEW"
                    className={`px-3.5 sm:px-4 py-2 min-h-[44px] sm:min-h-[40px] rounded-xl text-xs sm:text-[13px] font-sans-precision tracking-wide transition-all duration-200 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white/95 text-[#07080A] font-semibold shadow-sm'
                        : 'text-[#D1D5DB] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Quiet Metadata Line Under Glass Frame */}
        <div
          aria-live="polite"
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full mt-4 text-xs sm:text-[13px] font-sans-precision text-[#C4C9D4] px-1 sm:px-2 gap-2"
        >
          <span className="flex items-start sm:items-center gap-2">
            <Shield className="w-4 h-4 text-[#C5B28B] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>{activeAngle.sub}</span>
          </span>
          <span className="font-mono-tech text-[#E8ECF2] tracking-wider whitespace-nowrap">
            CHRONOVA No. 01 · Grade 5 Titanium
          </span>
        </div>
      </motion.div>

      {/* Liquid Glass Horological Spec Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 w-full z-10">
        <motion.div
          variants={ribbonContainerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          <motion.div variants={ribbonItemVariants} className="liquid-glass-surface rounded-2xl p-4 sm:p-5">
            <div className="text-xs font-mono-tech text-[#B5BBC5]">Case Architecture</div>
            <div className="text-sm sm:text-[15px] font-sans-precision text-[#F7F5F0] mt-1.5 font-medium">39.5 mm Grade 5 Titanium</div>
          </motion.div>
          <motion.div variants={ribbonItemVariants} className="liquid-glass-surface rounded-2xl p-4 sm:p-5">
            <div className="text-xs font-mono-tech text-[#B5BBC5]">Calibre Architecture</div>
            <div className="text-sm sm:text-[15px] font-sans-precision text-[#F7F5F0] mt-1.5 font-medium">Calibre C-01 Manual Wind</div>
          </motion.div>
          <motion.div variants={ribbonItemVariants} className="liquid-glass-surface rounded-2xl p-4 sm:p-5">
            <div className="text-xs font-mono-tech text-[#B5BBC5]">Oscillation Frequency</div>
            <div className="text-sm sm:text-[15px] font-sans-precision text-[#F7F5F0] mt-1.5 font-medium tabular-nums">21,600 VPH · 3 Hz</div>
          </motion.div>
          <motion.div variants={ribbonItemVariants} className="liquid-glass-surface rounded-2xl p-4 sm:p-5">
            <div className="text-xs font-mono-tech text-[#B5BBC5]">Power Reserve</div>
            <div className="text-sm sm:text-[15px] font-sans-precision text-[#F7F5F0] mt-1.5 font-medium tabular-nums">72 Hours · Twin Barrels</div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
