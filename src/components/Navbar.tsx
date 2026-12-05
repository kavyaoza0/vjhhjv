import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  onOpenEnquiry: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, onOpenEnquiry }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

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
    <header className="fixed top-2.5 sm:top-4 left-0 right-0 z-50 px-3 sm:px-5 md:px-8 pointer-events-none">
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 md:px-8 rounded-2xl liquid-glass-capsule pointer-events-auto transition-all duration-300 ${
          scrolled ? 'py-2.5 sm:py-3 shadow-[0_24px_60px_rgba(0,0,0,0.85)]' : 'py-3 sm:py-3.5'
        }`}
      >
        <div className="flex items-center justify-between gap-3 sm:gap-6 lg:gap-8">
          {/* Zone 1: Single-Line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('hero')}
            aria-label="CHRONOVA Home"
            className="font-serif-luxury text-lg sm:text-xl md:text-2xl tracking-[0.2em] sm:tracking-[0.28em] md:tracking-[0.34em] text-[#F7F5F0] hover:text-[#C5B28B] transition-colors whitespace-nowrap shrink-0 min-h-[44px] flex items-center rounded"
          >
            CHRONOVA
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs tracking-[0.16em] uppercase font-sans-precision font-medium text-[#E2E6EE]/90">
            {navItems.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => handleLinkClick(item.id)}
                className="relative transition-colors duration-200 hover:text-[#F7F5F0] min-h-[44px] px-1.5 whitespace-nowrap shrink-0 group rounded flex items-center"
              >
                {item.label}
                <span className="absolute bottom-2 left-1.5 right-1.5 scale-x-0 origin-left h-[1px] bg-gradient-to-r from-[#F7F5F0] to-[#C5B28B] transition-transform duration-300 group-hover:scale-x-100" />
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenEnquiry}
              className="liquid-glass-btn px-4 sm:px-5 py-2 min-h-[44px] rounded-xl text-xs tracking-[0.14em] sm:tracking-[0.18em] uppercase font-sans-precision font-semibold transition-all duration-200 whitespace-nowrap shrink-0"
            >
              Enquire
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#F7F5F0] hover:bg-white/10 transition-colors"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Liquid Glass Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="lg:hidden mt-3 pt-3 pb-2 border-t border-white/10 flex flex-col gap-1"
          >
            {navItems.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => handleLinkClick(item.id)}
                className="text-left text-sm uppercase tracking-[0.18em] text-[#F7F5F0]/90 hover:text-[#C5B28B] min-h-[44px] px-3 rounded-xl hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};
