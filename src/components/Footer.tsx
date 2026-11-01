import React, { useState, useEffect } from 'react';
import { ArrowUp, Clock } from 'lucide-react';
import { horologyAudio } from '../utils/audio';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [genevaTime, setGenevaTime] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      // Geneva is UTC+1 (or UTC+2 in DST)
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Europe/Zurich',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      };
      setGenevaTime(new Intl.DateTimeFormat('en-GB', options).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    horologyAudio.playCrownClick();
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) return;
    setSubscribed(true);
    horologyAudio.playChime();
    setTimeout(() => {
      setSubscribed(false);
      setNewsletterEmail('');
    }, 4000);
  };

  return (
    <footer className="bg-[#08090B] border-t border-[#F7F5F0]/8 pt-20 pb-12 text-[#8E9297] font-sans-precision">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Top Tier: Wordmark & Geneva Atelier Clock */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-16 border-b border-[#F7F5F0]/8 gap-8">
          <div>
            <span className="font-serif-luxury text-3xl md:text-4xl tracking-[0.35em] text-[#F7F5F0] block">
              CHRONOVA
            </span>
            <span className="font-serif-luxury italic text-sm text-[#C5B28B] tracking-wider mt-1 block">
              Time, Made Tangible.
            </span>
          </div>

          <div className="flex items-center space-x-6">
            <div className="bg-[#121418] px-4 py-2.5 rounded border border-[#F7F5F0]/8 flex items-center space-x-3">
              <Clock className="w-4 h-4 text-[#C5B28B]" />
              <div>
                <div className="text-[9px] font-mono-tech uppercase tracking-widest text-[#8E9297]">
                  Atelier Time (Geneva CET)
                </div>
                <div className="text-sm font-mono-tech text-[#F7F5F0] font-semibold">
                  {genevaTime || '12:00:00'}
                </div>
              </div>
            </div>

            <button
              onClick={scrollToTop}
              className="p-3 bg-[#121418] hover:bg-[#181B20] text-[#F7F5F0] border border-[#F7F5F0]/8 rounded transition-colors focus:outline-none"
              title="Return to peak"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Middle Tier: Editorial Links & Horological Dispatch */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 py-16 border-b border-[#F7F5F0]/8">
          {/* Brand Manifesto summary (5 Cols) */}
          <div className="md:col-span-5 space-y-4">
            <div className="text-xs font-mono-tech uppercase tracking-[0.25em] text-[#F7F5F0]">
              The House of Chronova
            </div>
            <p className="text-sm text-[#8E9297] font-light leading-relaxed max-w-sm">
              An independent horological exploration dedicated to the beauty of mechanical integrity, architectural restraint, and the timeless dignity of human handcraft.
            </p>
            <div className="text-xs font-mono-tech text-[#C5B28B] pt-2">
              Concept Series • No. 01 Edition
            </div>
          </div>

          {/* Quick Chapters (3 Cols) */}
          <div className="md:col-span-3 space-y-3 text-xs tracking-wider uppercase font-mono-tech">
            <div className="text-[#F7F5F0] mb-2 font-semibold">Flagship Chapters</div>
            <div>
              <button onClick={() => onNavigate('collection')} className="hover:text-[#C5B28B] transition-colors">
                No. 01 Specifications
              </button>
            </div>
            <div>
              <button onClick={() => onNavigate('movement')} className="hover:text-[#C5B28B] transition-colors">
                Calibre C-01 Architecture
              </button>
            </div>
            <div>
              <button onClick={() => onNavigate('materials')} className="hover:text-[#C5B28B] transition-colors">
                Titanium & Materials
              </button>
            </div>
            <div>
              <button onClick={() => onNavigate('studio')} className="hover:text-[#C5B28B] transition-colors">
                Showroom 3D Studio
              </button>
            </div>
            <div>
              <button onClick={() => onNavigate('philosophy')} className="hover:text-[#C5B28B] transition-colors">
                Brand Philosophy
              </button>
            </div>
          </div>

          {/* Horological Dispatch (4 Cols) */}
          <div className="md:col-span-4 space-y-4">
            <div className="text-xs font-mono-tech uppercase tracking-[0.25em] text-[#F7F5F0]">
              The Chronova Gazette
            </div>
            <p className="text-xs text-[#8E9297] font-light leading-relaxed">
              Occasional private dispatches on mechanical horology, movement metallurgy, and atelier milestones.
            </p>
            {subscribed ? (
              <div className="text-xs font-mono-tech text-emerald-400 bg-emerald-950/30 p-3 rounded border border-emerald-800/40">
                ✓ Your address has been appended to the private dispatch ledger.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="collector@domain.com"
                  className="bg-[#121418] border border-[#F7F5F0]/10 text-xs px-3.5 py-2.5 rounded-l text-[#F7F5F0] focus:outline-none focus:border-[#C5B28B] w-full"
                />
                <button
                  type="submit"
                  className="bg-[#C5B28B] hover:bg-[#D4AF37] text-[#0B0C0E] text-xs font-mono-tech font-semibold px-4 py-2.5 rounded-r transition-colors"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Tier: Legal & Fictional Transparency Notice */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between text-xs font-mono-tech text-[#8E9297]/60 gap-4">
          <div>
            © {new Date().getFullYear()} CHRONOVA HAUTE HORLOGERIE. All rights reserved.
          </div>
          <div className="text-[11px] text-[#8E9297]/70">
            Fictional horological brand & digital flagship concept.
          </div>
        </div>
      </div>
    </footer>
  );
};
