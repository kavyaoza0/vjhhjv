import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { horologyAudio } from '../utils/audio';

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
    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.4;
      for (let i = CHAPTERS.length - 1; i >= 0; i--) {
        const el = document.getElementById(CHAPTERS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(CHAPTERS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClick = (id: string) => {
    onNavigate(id);
    horologyAudio.playCrownClick();
  };

  return (
    <div className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-end space-y-2.5 liquid-glass-capsule px-3 py-4 rounded-2xl pointer-events-auto">
      {CHAPTERS.map((ch) => {
        const isActive = activeSection === ch.id;
        return (
          <button
            key={ch.id}
            onClick={() => handleClick(ch.id)}
            data-cursor="GOTO"
            className="group flex items-center space-x-2.5 py-0.5 focus:outline-none"
          >
            <span
              className={`text-[10px] font-mono-tech tracking-wider transition-all duration-200 ${
                isActive
                  ? 'text-[#C5B28B] opacity-100 font-semibold'
                  : 'text-[#9CA3AF] opacity-0 group-hover:opacity-100'
              }`}
            >
              {ch.label}
            </span>
            <div className="flex items-center space-x-1.5">
              <span
                className={`text-[10px] font-mono-tech tabular-nums transition-colors duration-200 ${
                  isActive ? 'text-[#F7F5F0] font-semibold' : 'text-[#9CA3AF]/60 group-hover:text-[#D1D5DB]'
                }`}
              >
                {ch.num}
              </span>
              <motion.div
                animate={{
                  width: isActive ? 14 : 5,
                  backgroundColor: isActive ? '#C5B28B' : 'rgba(255, 255, 255, 0.22)',
                }}
                transition={{ duration: 0.25 }}
                className="h-[2px] rounded-full"
              />
            </div>
          </button>
        );
      })}
    </div>
  );
};
