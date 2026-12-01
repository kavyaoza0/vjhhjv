import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate, type Variants } from 'motion/react';
import { ArrowDown, Compass, Shield, Volume2, VolumeX } from 'lucide-react';
import { watchImages } from '../assets/images';
import { horologyAudio } from '../utils/audio';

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

const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.12,
    },
  },
};

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.0,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const showcaseVariants: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1] as const,
      delay: 0.38,
    },
  },
};

const ribbonContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.65,
    },
  },
};

const ribbonItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({ onDiscover, onExploreMovement }) => {
  const [activeKey, setActiveKey] = useState<HeroAngle>('dial');
  const [isMuted, setIsMuted] = useState(true);
  const activeAngle = HERO_ANGLES[activeKey];
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [5, -5]), { stiffness: 260, damping: 28 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-5, 5]), { stiffness: 260, damping: 28 });
  const sheenPosX = useTransform(mouseX, [0, 1], [15, 85]);
  const sheenPosY = useTransform(mouseY, [0, 1], [15, 85]);
  const sheenBackground = useMotionTemplate`radial-gradient(circle 420px at ${sheenPosX}% ${sheenPosY}%, rgba(255, 255, 255, 0.14), rgba(197, 178, 139, 0.06) 40%, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const handleAngleChange = (key: HeroAngle) => {
    setActiveKey(key);
    horologyAudio.playCrownClick();
  };

  const toggleSound = () => {
    const active = horologyAudio.toggleMute();
    setIsMuted(!active);
  };

  return (
    <section id="hero" className="relative min-h-screen w-full flex flex-col justify-between pt-32 pb-16 text-[#F7F5F0] overflow-hidden">
      {/* Editorial Headline & Maison Introduction */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full pt-2 md:pt-4 z-10">
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-white/10 pb-8"
        >
          <div>
            <motion.div
              variants={fadeUpVariants}
              className="flex items-center space-x-2.5 text-xs font-mono-tech tracking-[0.2em] text-[#C5B28B] mb-3"
            >
              <span>Independent Haute Horlogerie</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#A5AAB3]">Geneva</span>
            </motion.div>

            <motion.h1
              variants={fadeUpVariants}
              className="font-serif-luxury text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light tracking-[0.04em] text-[#F7F5F0] leading-[1.04] max-w-2xl"
              style={{ textWrap: 'balance' }}
            >
              Time, <span className="italic font-light text-[#E8E4DC]">without distraction.</span>
            </motion.h1>
          </div>

          <motion.div
            variants={fadeUpVariants}
            className="max-w-md lg:pb-1 flex flex-col space-y-6"
          >
            <p className="font-sans-precision text-sm md:text-base text-[#A2A7B0] leading-relaxed font-light">
              CHRONOVA No. 01. Crafted in Grade 5 titanium with a frosted obsidian dial and hand-wound Calibre C-01. Photographed and finished to physical horological tolerances.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onDiscover}
                data-cursor="DISCOVER"
                className="group liquid-glass-btn inline-flex items-center space-x-2.5 text-xs font-sans-precision uppercase tracking-[0.18em] px-6 py-3 rounded-xl transition-all duration-200 font-semibold whitespace-nowrap shrink-0"
              >
                <span>Inspect Real Watch</span>
                <ArrowDown className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
              <button
                onClick={onExploreMovement}
                data-cursor="EXPLORE"
                className="liquid-glass-pill inline-flex items-center space-x-2 text-xs font-sans-precision uppercase tracking-[0.18em] text-[#F7F5F0] hover:text-[#C5B28B] px-5 py-3 rounded-xl transition-all duration-200 font-medium whitespace-nowrap shrink-0"
              >
                <Compass className="w-3.5 h-3.5 text-[#C5B28B]" />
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
        className="relative w-full max-w-6xl mx-auto px-6 my-8 z-10 flex flex-col items-center"
      >
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            perspective: 1400,
            rotateX,
            rotateY,
          }}
          data-cursor="INSPECT"
          className="relative w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/9] max-h-[600px] rounded-3xl overflow-hidden liquid-glass-elevated p-2 group cursor-grab"
        >
          <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-[#07080A]">
            <motion.img
              key={activeAngle.id}
              src={activeAngle.image}
              alt={activeAngle.label}
              referrerPolicy="no-referrer"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.015]"
            />

            {/* Interactive Sapphire Specular Light Reflection */}
            <motion.div
              style={{ background: sheenBackground }}
              className="absolute inset-0 pointer-events-none mix-blend-screen"
            />

            {/* Soft Glass Depth Scrim */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#050608]/80 via-transparent to-[#050608]/15" />

            {/* Top Quiet Angle & Audio Bar */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-4">
              <div className="liquid-glass-capsule px-4 py-1.5 rounded-xl text-xs font-mono-tech text-[#F7F5F0] flex items-center gap-2">
                <span className="text-[#C5B28B]">{activeAngle.tag}</span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-[#D4D8DF] hidden sm:inline">Ref. CN-01</span>
              </div>

              <button
                onClick={toggleSound}
                className="liquid-glass-capsule px-3.5 py-1.5 rounded-xl flex items-center gap-2 text-[11px] font-mono-tech text-[#E2E6EE] hover:text-[#C5B28B] transition-colors whitespace-nowrap shrink-0"
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#98A0AC]" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#C5B28B]" />
                )}
                <span>{isMuted ? 'Sound Off' : '21,600 VPH Live'}</span>
              </button>
            </div>

            {/* Liquid Glass Bottom Perspective Switcher Dock */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 max-w-[95%] overflow-x-auto liquid-glass-capsule p-1.5 rounded-2xl flex items-center gap-1">
              {(Object.keys(HERO_ANGLES) as HeroAngle[]).map((key) => {
                const a = HERO_ANGLES[key];
                const isActive = key === activeKey;
                return (
                  <button
                    key={key}
                    onClick={() => handleAngleChange(key)}
                    data-cursor="VIEW"
                    className={`px-4 py-1.5 rounded-xl text-xs font-sans-precision tracking-wide transition-all duration-200 whitespace-nowrap shrink-0 focus:outline-none ${
                      isActive
                        ? 'bg-white/90 text-[#07080A] font-semibold shadow-sm'
                        : 'text-[#C4C9D2] hover:text-white hover:bg-white/10'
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
        <div className="flex flex-col sm:flex-row items-center justify-between w-full mt-4 text-xs font-sans-precision text-[#9CA3AF] px-2 gap-2">
          <span className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-[#C5B28B] shrink-0" />
            <span>{activeAngle.sub}</span>
          </span>
          <span className="font-mono-tech text-[#E2E6EE] tracking-wider whitespace-nowrap">
            CHRONOVA No. 01 · Grade 5 Titanium
          </span>
        </div>
      </motion.div>

      {/* Liquid Glass Horological Spec Strip */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full z-10">
        <motion.div
          variants={ribbonContainerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <motion.div variants={ribbonItemVariants} className="liquid-glass-surface rounded-2xl p-4">
            <div className="text-[11px] font-mono-tech text-[#9CA3AF]">Case Architecture</div>
            <div className="text-sm font-sans-precision text-[#F7F5F0] mt-1 font-medium">39.5 mm Grade 5 Titanium</div>
          </motion.div>
          <motion.div variants={ribbonItemVariants} className="liquid-glass-surface rounded-2xl p-4">
            <div className="text-[11px] font-mono-tech text-[#9CA3AF]">Calibre Architecture</div>
            <div className="text-sm font-sans-precision text-[#F7F5F0] mt-1 font-medium">Calibre C-01 Manual Wind</div>
          </motion.div>
          <motion.div variants={ribbonItemVariants} className="liquid-glass-surface rounded-2xl p-4">
            <div className="text-[11px] font-mono-tech text-[#9CA3AF]">Oscillation Frequency</div>
            <div className="text-sm font-sans-precision text-[#F7F5F0] mt-1 font-medium">21,600 VPH · 3 Hz</div>
          </motion.div>
          <motion.div variants={ribbonItemVariants} className="liquid-glass-surface rounded-2xl p-4">
            <div className="text-[11px] font-mono-tech text-[#9CA3AF]">Power Reserve</div>
            <div className="text-sm font-sans-precision text-[#F7F5F0] mt-1 font-medium">72 Hours · Twin Barrels</div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
