import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, type Variants } from 'motion/react';
import { ArrowDown, Compass, Eye, Shield, Sparkles } from 'lucide-react';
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
    sub: 'Frosted obsidian face, faceted white gold batons & recessed sub-seconds',
    image: watchImages.heroDial,
  },
  profile: {
    id: 'profile',
    label: '9.8mm Profile',
    tag: 'Grade 5 Titanium',
    sub: 'Circular satin-brushed caseband & thick box-domed sapphire crystal',
    image: watchImages.profileView,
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
    sub: 'Sculpted lug mirror chamfer meeting integrated titanium link bracelet',
    image: watchImages.macroMaterials,
  },
};

// Framer Motion Luxury Staggered Arrival Variants
const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.16,
      delayChildren: 0.15,
    },
  },
};

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const headlineLineVariants: Variants = {
  hidden: { opacity: 0, y: 44 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.25,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const showcaseVariants: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 1.3,
      ease: [0.16, 1, 0.3, 1] as const,
      delay: 0.5,
    },
  },
};

const ribbonContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.8,
    },
  },
};

const ribbonItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({ onDiscover, onExploreMovement }) => {
  const [activeKey, setActiveKey] = useState<HeroAngle>('dial');
  const activeAngle = HERO_ANGLES[activeKey];
  const cardRef = useRef<HTMLDivElement>(null);

  // Interactive 3D Perspective Tilt with Mouse
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-6, 6]), { stiffness: 300, damping: 30 });
  const sheenX = useTransform(mouseX, [0, 1], ['-20%', '120%']);
  const sheenY = useTransform(mouseY, [0, 1], ['-20%', '120%']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const handleAngleChange = (key: HeroAngle) => {
    setActiveKey(key);
    horologyAudio.playCrownClick();
  };

  return (
    <section id="hero" className="relative min-h-screen w-full flex flex-col justify-between pt-28 pb-16 bg-[#07080A] text-[#F7F5F0] overflow-hidden">
      {/* Background radial gradient glow */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-[850px] h-[850px] rounded-full bg-gradient-to-b from-[#C5B28B]/8 via-[#C5B28B]/2 to-transparent blur-3xl opacity-60" />
      </div>

      {/* Top Editorial Headline & Maison Introduction with Staggered Reveal */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full pt-4 md:pt-8 z-10">
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-[#F7F5F0]/8 pb-8"
        >
          <div>
            <motion.div
              variants={fadeUpVariants}
              className="flex items-center space-x-3 mb-3"
            >
              <span className="w-1.5 h-1.5 bg-[#C5B28B]" />
              <span className="text-[11px] font-mono-tech tracking-[0.3em] uppercase text-[#8E9297]">
                Independent Haute Horlogerie • Geneve
              </span>
            </motion.div>

            <motion.h1
              variants={headlineLineVariants}
              className="font-serif-luxury text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light tracking-[0.06em] text-[#F7F5F0] leading-[1.05]"
            >
              <span className="block">TIME,</span>
              <span className="italic font-light text-[#E8E4DC] block">WITHOUT DISTRACTION.</span>
            </motion.h1>
          </div>

          <motion.div
            variants={fadeUpVariants}
            className="max-w-md lg:pb-2 flex flex-col space-y-6"
          >
            <motion.p
              variants={fadeUpVariants}
              className="font-sans-precision text-sm md:text-base text-[#8E9297] leading-relaxed font-light"
            >
              CHRONOVA No. 01. A study in mechanical precision, titanium architecture, and enduring form. Handcrafted in limited bespoke series.
            </motion.p>
            <motion.div
              variants={fadeUpVariants}
              className="flex items-center space-x-4"
            >
              <button
                onClick={onDiscover}
                data-cursor="DISCOVER"
                className="group inline-flex items-center space-x-2.5 text-xs font-sans-precision uppercase tracking-[0.2em] text-[#0B0C0E] bg-[#F7F5F0] hover:bg-[#C5B28B] px-6 py-3.5 transition-colors duration-300 font-medium"
              >
                <span>Discover No. 01</span>
                <ArrowDown className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
              <button
                onClick={onExploreMovement}
                data-cursor="EXPLORE"
                className="inline-flex items-center space-x-2 text-xs font-sans-precision uppercase tracking-[0.2em] text-[#F7F5F0]/80 hover:text-[#C5B28B] px-5 py-3.5 border border-[#F7F5F0]/15 hover:border-[#C5B28B]/40 transition-colors duration-300 font-medium"
              >
                <Compass className="w-3.5 h-3.5 text-[#C5B28B]" />
                <span>Calibre C-01</span>
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Main Photographic Masterpiece Presentation with 3D Tilt */}
      <motion.div
        variants={showcaseVariants}
        initial="hidden"
        animate="visible"
        className="relative w-full max-w-5xl mx-auto px-6 my-8 z-10 flex flex-col items-center"
      >
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            perspective: 1200,
            rotateX,
            rotateY,
          }}
          data-cursor="INSPECT"
          className="relative w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/9] max-h-[580px] rounded-lg overflow-hidden border border-[#F7F5F0]/12 shadow-[0_24px_80px_rgba(0,0,0,0.9)] bg-[#0C0D10] group cursor-grab"
        >
          {/* Main Phase One Photographic Masterpiece */}
          <motion.img
            key={activeAngle.id}
            src={activeAngle.image}
            alt={activeAngle.label}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.01]"
          />

          {/* Interactive Specular Sheen (Reflecting soft studio light on sapphire) */}
          <motion.div
            style={{
              background: `radial-gradient(circle 350px at ${sheenX} ${sheenY}, rgba(197, 178, 139, 0.12), transparent 70%)`,
            }}
            className="absolute inset-0 pointer-events-none mix-blend-screen"
          />

          {/* Vignette Shadow Gradients */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#07080A]/80 via-transparent to-[#07080A]/20" />

          {/* Perspective Tag Badge */}
          <div className="absolute top-5 left-5 bg-[#0B0C0E]/85 backdrop-blur-md px-3.5 py-1.5 rounded border border-[#F7F5F0]/12 flex items-center space-x-2 text-xs font-mono-tech text-[#F7F5F0]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5B28B]" />
            <span className="uppercase tracking-wider font-medium">{activeAngle.tag}</span>
          </div>

          {/* Live Cadence Badge */}
          <div className="absolute top-5 right-5 hidden sm:flex items-center space-x-2 bg-[#0B0C0E]/85 backdrop-blur-md px-3.5 py-1.5 rounded border border-[#F7F5F0]/12 text-[11px] font-mono-tech text-[#8E9297]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>21,600 VPH • 3 Hz Mechanical</span>
          </div>

          {/* Perspective Angle Switcher Pinned to Image Bottom */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center space-x-1 bg-[#0B0C0E]/90 backdrop-blur-md px-2 py-1.5 rounded-full border border-[#F7F5F0]/15 shadow-2xl">
            {(Object.keys(HERO_ANGLES) as HeroAngle[]).map((key) => {
              const a = HERO_ANGLES[key];
              const isActive = key === activeKey;
              return (
                <button
                  key={key}
                  onClick={() => handleAngleChange(key)}
                  data-cursor="VIEW"
                  className={`px-3.5 py-1 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all focus:outline-none ${
                    isActive
                      ? 'bg-[#C5B28B] text-[#0B0C0E] font-bold shadow-md'
                      : 'text-[#8E9297] hover:text-[#F7F5F0]'
                  }`}
                >
                  {a.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Quiet Subtitle Under Image */}
        <div className="flex flex-col sm:flex-row items-center justify-between w-full mt-4 text-xs font-mono-tech text-[#8E9297] px-2 gap-2">
          <span className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-[#C5B28B]" />
            {activeAngle.sub}
          </span>
          <span className="text-[#F7F5F0] font-medium tracking-wider">
            CHRONOVA No. 01 • Ref. CN-01
          </span>
        </div>
      </motion.div>

      {/* Bottom Quiet Horological Data Ribbon */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full z-10">
        <motion.div
          variants={ribbonContainerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-[#F7F5F0]/8 text-left"
        >
          <motion.div variants={ribbonItemVariants}>
            <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8E9297]">Case Architecture</div>
            <div className="text-sm font-sans-precision text-[#F7F5F0] mt-1 font-medium">39.5mm Grade 5 Titanium</div>
          </motion.div>
          <motion.div variants={ribbonItemVariants}>
            <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8E9297]">Calibre Architecture</div>
            <div className="text-sm font-sans-precision text-[#F7F5F0] mt-1 font-medium">Calibre C-01 Manual Wind</div>
          </motion.div>
          <motion.div variants={ribbonItemVariants}>
            <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8E9297]">Oscillation Frequency</div>
            <div className="text-sm font-sans-precision text-[#F7F5F0] mt-1 font-medium">21,600 VPH (3 Hz)</div>
          </motion.div>
          <motion.div variants={ribbonItemVariants}>
            <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8E9297]">Power Reserve</div>
            <div className="text-sm font-sans-precision text-[#F7F5F0] mt-1 font-medium">72 Hours (Twin Barrels)</div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
