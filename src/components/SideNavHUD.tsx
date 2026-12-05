import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

const CHAPTERS = [
  { id: 'hero', num: '01', label: 'Maison' },
  { id: 'traverse', num: '02', label: 'Traverse' },
  { id: 'reveal', num: '03', label: 'Craft' },
  { id: 'movement', num: '04', label: 'Calibre' },
  { id: 'materials', num: '05', label: 'Materials' },
  { id: 'studio', num: '06', label: 'Atelier' },
  { id: 'collection', num: '07', label: 'Dossier' },
  { id: 'enquire', num: '08', label: 'Enquire' },
];

export const SideNavHUD: React.FC<{ onNavigate: (id: string) => void }> = ({ onNavigate }) => {
  const [activeSection, setActiveSection] = useState<string>('hero');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-38% 0px -52% 0px',
        threshold: 0,
      }
    );

    CHAPTERS.forEach((ch) => {
      const el = document.getElementById(ch.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Page chapters"
      className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden 2xl:flex flex-col items-end space-y-1.5 liquid-glass-capsule px-3 py-3.5 rounded-2xl pointer-events-auto"
    >
      {CHAPTERS.map((ch) => {
        const isActive = activeSection === ch.id;
        return (
          <button
            type="button"
            key={ch.id}
            onClick={() => onNavigate(ch.id)}
            aria-current={isActive ? 'location' : undefined}
            aria-label={`Jump to chapter ${ch.num}: ${ch.label}`}
            data-cursor="GOTO"
            className="group flex items-center space-x-2.5 min-h-[36px] py-1.5 px-1.5 rounded-lg"
          >
            <span
              className={`text-xs font-mono-tech tracking-wider transition-all duration-200 ${
                isActive
                  ? 'text-[#C5B28B] opacity-100 font-semibold'
                  : 'text-[#B5BBC5] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
              }`}
            >
              {ch.label}
            </span>
            <div className="flex items-center space-x-1.5">
              <span
                className={`text-xs font-mono-tech tabular-nums transition-colors duration-200 ${
                  isActive ? 'text-[#F7F5F0] font-semibold' : 'text-[#A8AFB9] group-hover:text-[#F7F5F0]'
                }`}
              >
                {ch.num}
              </span>
              <motion.div
                animate={{
                  width: isActive ? 14 : 5,
                  backgroundColor: isActive ? '#C5B28B' : 'rgba(255, 255, 255, 0.25)',
                }}
                transition={{ duration: 0.2 }}
                className="h-[2px] rounded-full"
              />
            </div>
          </button>
        );
      })}
    </nav>
  );
};
