import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { horologyAudio } from '../utils/audio';

const CHAPTERS = [
  { id: 'hero', num: '01', label: 'Maison' },
  { id: 'traverse', num: '02', label: 'Traverse' },
  { id: 'reveal', num: '03', label: 'Cinema' },
  { id: 'movement', num: '04', label: 'Calibre' },
  { id: 'materials', num: '05', label: 'Craft' },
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
    <div className="fixed right-6 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-end space-y-4 pointer-events-auto">
      <div className="w-[1px] h-12 bg-gradient-to-b from-transparent to-[#F7F5F0]/20 mb-2" />
      {CHAPTERS.map((ch) => {
        const isActive = activeSection === ch.id;
        return (
          <button
            key={ch.id}
            onClick={() => handleClick(ch.id)}
            data-cursor="GOTO"
            className="group flex items-center space-x-3 py-1 focus:outline-none"
          >
            <span
              className={`text-[9px] font-mono-tech tracking-widest uppercase transition-all duration-300 ${
                isActive
                  ? 'text-[#C5B28B] translate-x-0 opacity-100 font-bold'
                  : 'text-[#8E9297]/60 translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0'
              }`}
            >
              {ch.label}
            </span>
            <div className="flex items-center space-x-1.5">
              <span
                className={`text-[10px] font-mono-tech transition-colors duration-300 ${
                  isActive ? 'text-[#F7F5F0] font-semibold' : 'text-[#8E9297]/40 group-hover:text-[#8E9297]'
                }`}
              >
                {ch.num}
              </span>
              <motion.div
                animate={{
                  width: isActive ? 18 : 6,
                  backgroundColor: isActive ? '#C5B28B' : 'rgba(247, 245, 240, 0.2)',
                }}
                transition={{ duration: 0.3 }}
                className="h-[1.5px] rounded-full"
              />
            </div>
          </button>
        );
      })}
      <div className="w-[1px] h-12 bg-gradient-to-t from-transparent to-[#F7F5F0]/20 mt-2" />
    </div>
  );
};
