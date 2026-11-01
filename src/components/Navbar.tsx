import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Menu, X } from 'lucide-react';
import { horologyAudio } from '../utils/audio';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  onOpenEnquiry: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, onOpenEnquiry }) => {
  const [scrolled, setScrolled] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSound = () => {
    const active = horologyAudio.toggleMute();
    setIsMuted(!active);
  };

  const navItems = [
    { label: '3D Traverse', id: 'traverse' },
    { label: 'Collection', id: 'collection' },
    { label: 'The Movement', id: 'movement' },
    { label: 'Craft & Materials', id: 'materials' },
    { label: 'Atelier Studio', id: 'studio' },
    { label: 'Philosophy', id: 'philosophy' },
  ];

  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#0B0C0E]/95 backdrop-blur-md border-b border-[#F7F5F0]/8 py-4 text-[#F7F5F0]'
          : 'bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#0B0C0E]/8 py-5 text-[#0B0C0E]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Brand Wordmark */}
        <button
          onClick={() => handleLinkClick('hero')}
          className="text-left group focus:outline-none"
        >
          <span className={`font-serif-luxury text-2xl md:text-3xl tracking-[0.38em] transition-colors duration-300 ${
            scrolled ? 'text-[#F7F5F0] group-hover:text-[#C5B28B]' : 'text-[#0B0C0E] group-hover:text-[#C5B28B]'
          }`}>
            CHRONOVA
          </span>
          <span className={`hidden sm:block text-[9px] font-mono-tech tracking-[0.25em] uppercase mt-0.5 ${
            scrolled ? 'text-[#8E9297]' : 'text-[#6B7280]'
          }`}>
            Haute Horlogerie • Concept No. 01
          </span>
        </button>

        {/* Desktop Navigation Links */}
        <nav className={`hidden lg:flex items-center space-x-10 text-xs tracking-[0.2em] uppercase font-sans-precision font-medium ${
          scrolled ? 'text-[#F7F5F0]/70' : 'text-[#0B0C0E]/70'
        }`}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleLinkClick(item.id)}
              className="relative transition-colors duration-300 hover:text-[#C5B28B] focus:outline-none py-1 group"
            >
              {item.label}
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#C5B28B] transition-all duration-300 group-hover:w-full" />
            </button>
          ))}
        </nav>

        {/* Actions: Sound & Enquire */}
        <div className="flex items-center space-x-4 md:space-x-6">
          {/* Mechanical Sound Toggle */}
          <button
            onClick={toggleSound}
            title={isMuted ? 'Enable mechanical escapement sound' : 'Mute escapement sound'}
            className={`flex items-center space-x-2 text-xs tracking-wider font-mono-tech transition-colors p-2 rounded border focus:outline-none ${
              scrolled
                ? 'text-[#8E9297] hover:text-[#F7F5F0] border-[#F7F5F0]/10 hover:border-[#C5B28B]/30'
                : 'text-[#6B7280] hover:text-[#0B0C0E] border-[#0B0C0E]/10 hover:border-[#C5B28B]'
            }`}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#C5B28B]" />}
            <span className="hidden sm:inline text-[10px] uppercase font-medium">
              {isMuted ? 'Muted' : 'Escapement'}
            </span>
          </button>

          {/* Enquire Primary Action */}
          <button
            onClick={onOpenEnquiry}
            className={`text-xs tracking-[0.22em] uppercase font-sans-precision px-5 py-2.5 transition-all duration-300 focus:outline-none font-medium ${
              scrolled
                ? 'text-[#F7F5F0] border border-[#C5B28B]/50 hover:border-[#C5B28B] bg-[#C5B28B]/10 hover:bg-[#C5B28B]/20'
                : 'text-[#FAF8F5] border border-[#0B0C0E] bg-[#0B0C0E] hover:bg-[#2A2C31]'
            }`}
          >
            Enquire
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden p-1.5 focus:outline-none ${scrolled ? 'text-[#F7F5F0]' : 'text-[#0B0C0E]'}`}
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0B0C0E]/98 border-b border-[#F7F5F0]/10 px-6 py-8 flex flex-col space-y-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleLinkClick(item.id)}
              className="text-left text-sm uppercase tracking-[0.25em] text-[#F7F5F0] hover:text-[#C5B28B] transition-colors"
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenEnquiry();
            }}
            className="w-full text-center text-xs tracking-[0.25em] uppercase text-[#F7F5F0] border border-[#C5B28B] bg-[#C5B28B]/10 py-3"
          >
            Enquire for Allocation
          </button>
        </div>
      )}
    </header>
  );
};
