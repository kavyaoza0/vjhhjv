import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  onOpenEnquiry: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, onOpenEnquiry }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Traverse', id: 'traverse' },
    { label: 'Calibre', id: 'movement' },
    { label: 'Materials', id: 'materials' },
    { label: 'Atelier', id: 'studio' },
    { label: 'Specifications', id: 'collection' },
  ];

  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 md:px-8 pointer-events-none">
      <div
        className={`max-w-7xl mx-auto px-6 md:px-8 rounded-2xl liquid-glass-capsule pointer-events-auto transition-all duration-300 ${
          scrolled ? 'py-3 shadow-[0_24px_60px_rgba(0,0,0,0.85)]' : 'py-3.5'
        }`}
      >
        <div className="flex items-center justify-between gap-8">
          {/* Zone 1: Single-Line Brand Wordmark */}
          <button
            onClick={() => handleLinkClick('hero')}
            className="font-serif-luxury text-xl md:text-2xl tracking-[0.34em] text-[#F7F5F0] hover:text-[#C5B28B] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5B28B]/50 rounded"
          >
            CHRONOVA
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs tracking-[0.18em] uppercase font-sans-precision font-medium text-[#F7F5F0]/75">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleLinkClick(item.id)}
                className="relative transition-colors duration-200 hover:text-[#F7F5F0] py-1 whitespace-nowrap shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5B28B]/50 rounded"
              >
                {item.label}
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gradient-to-r from-[#F7F5F0] to-[#C5B28B] transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenEnquiry}
              className="liquid-glass-btn px-5 py-2 rounded-xl text-xs tracking-[0.18em] uppercase font-sans-precision font-semibold transition-all duration-200 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5B28B]"
            >
              Enquire
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-[#F7F5F0] hover:bg-white/10 transition-colors focus:outline-none"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Liquid Glass Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-4 pb-2 border-t border-white/10 flex flex-col space-y-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleLinkClick(item.id)}
                className="text-left text-xs uppercase tracking-[0.22em] text-[#F7F5F0]/85 hover:text-[#C5B28B] py-2 px-2 rounded-lg hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
