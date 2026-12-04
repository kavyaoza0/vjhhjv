import React, { useEffect, useState } from 'react';
import { motion, useSpring, useMotionValue } from 'motion/react';

export const LuxuryCursor: React.FC = () => {
  const [cursorText, setCursorText] = useState<string>('');
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springConfig = { damping: 28, stiffness: 400, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Check if device supports fine hover pointer
    if (window.matchMedia('(hover: none)').matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorTarget = target.closest('[data-cursor]') as HTMLElement | null;
      if (cursorTarget) {
        const text = cursorTarget.getAttribute('data-cursor') || '';
        setCursorText(text);
        setIsHovered(true);
      } else if (target.closest('button, a, input, select, textarea')) {
        setCursorText('');
        setIsHovered(true);
      } else {
        setCursorText('');
        setIsHovered(false);
      }
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [isVisible, mouseX, mouseY]);

  if (!isVisible) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden hidden md:block">
      {/* Outer Magnetic Ring / Loupe Pill */}
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
        }}
        className="fixed -top-4 -left-4 flex items-center justify-center pointer-events-none"
      >
        <motion.div
          animate={{
            scale: isHovered ? (cursorText ? 2.8 : 1.6) : 1,
            borderColor: isHovered ? '#C5B28B' : 'rgba(197, 178, 139, 0.4)',
            backgroundColor: isHovered && cursorText ? 'rgba(11, 12, 14, 0.85)' : 'transparent',
          }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="w-8 h-8 rounded-full border border-[#C5B28B]/40 flex items-center justify-center bg-[#07080A]/20"
        >
          {cursorText && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[6px] font-mono-tech tracking-widest text-[#C5B28B] uppercase select-none font-semibold px-1"
            >
              {cursorText}
            </motion.span>
          )}
        </motion.div>
      </motion.div>

      {/* Center Precise Reticle Pinpoint */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
        }}
        className="fixed -top-1 -left-1 w-2 h-2 rounded-full bg-[#C5B28B] pointer-events-none opacity-80"
        animate={{
          scale: isHovered && cursorText ? 0 : 1,
        }}
        transition={{ duration: 0.15 }}
      />
    </div>
  );
};
