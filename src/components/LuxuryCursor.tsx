import React, { useEffect, useRef, useState } from 'react';
import { motion, useSpring, useMotionValue } from 'motion/react';

export const LuxuryCursor: React.FC = () => {
  const [cursorText, setCursorText] = useState<string>('');
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  const visibleRef = useRef(false);
  const hoveredRef = useRef(false);
  const textRef = useRef('');

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springConfig = { damping: 30, stiffness: 450, mass: 0.45 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  useEffect(() => {
    if (
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setIsVisible(true);
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorTarget = target.closest('[data-cursor]') as HTMLElement | null;
      if (cursorTarget) {
        const nextText = cursorTarget.getAttribute('data-cursor') || '';
        if (textRef.current !== nextText) {
          textRef.current = nextText;
          setCursorText(nextText);
        }
        if (!hoveredRef.current) {
          hoveredRef.current = true;
          setIsHovered(true);
        }
      } else if (target.closest('button, a, input, select, textarea')) {
        if (textRef.current !== '') {
          textRef.current = '';
          setCursorText('');
        }
        if (!hoveredRef.current) {
          hoveredRef.current = true;
          setIsHovered(true);
        }
      } else {
        if (textRef.current !== '') {
          textRef.current = '';
          setCursorText('');
        }
        if (hoveredRef.current) {
          hoveredRef.current = false;
          setIsHovered(false);
        }
      }
    };

    const handleMouseLeave = () => {
      visibleRef.current = false;
      setIsVisible(false);
    };
    const handleMouseEnter = () => {
      visibleRef.current = true;
      setIsVisible(true);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [mouseX, mouseY]);

  if (!isVisible) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden hidden md:block">
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
        }}
        className="fixed -top-4 -left-4 flex items-center justify-center pointer-events-none"
      >
        <motion.div
          animate={{
            scale: isHovered ? (cursorText ? 2.6 : 1.55) : 1,
            borderColor: isHovered ? '#C5B28B' : 'rgba(197, 178, 139, 0.4)',
            backgroundColor: isHovered && cursorText ? 'rgba(11, 12, 14, 0.85)' : 'transparent',
          }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="w-8 h-8 rounded-full border border-[#C5B28B]/40 flex items-center justify-center bg-[#07080A]/20"
        >
          {cursorText && (
            <span className="text-[6px] font-mono-tech tracking-widest text-[#C5B28B] uppercase select-none font-semibold px-1">
              {cursorText}
            </span>
          )}
        </motion.div>
      </motion.div>

      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
        }}
        className="fixed -top-1 -left-1 w-2 h-2 rounded-full bg-[#C5B28B] pointer-events-none opacity-80"
        animate={{
          scale: isHovered && cursorText ? 0 : 1,
        }}
        transition={{ duration: 0.12 }}
      />
    </div>
  );
};
