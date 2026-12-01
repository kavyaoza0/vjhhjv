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
    <footer className="border-t border-white/10 pt-20 pb-12 text-[#9CA3AF] font-sans-precision">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-14 border-b border-white/10 gap-8">
          <div>
            <span className="font-serif-luxury text-3xl md:text-4xl tracking-[0.34em] text-[#F7F5F0] block">
              CHRONOVA
            </span>
            <span className="font-serif-luxury italic text-sm text-[#C5B28B] tracking-wider mt-1 block">
              Time, Made Tangible.
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="liquid-glass-surface px-4 py-2.5 rounded-2xl flex items-center space-x-3">
              <Clock className="w-4 h-4 text-[#C5B28B]" />
              <div>
                <div className="text-[10px] font-mono-tech text-[#9CA3AF]">
                  Atelier Time (Geneva)
                </div>
                <div className="text-sm font-mono-tech text-[#F7F5F0] font-semibold tabular-nums">
                  {genevaTime || '12:00:00'}
                </div>
              </div>
            </div>

            <button
              onClick={scrollToTop}
              className="liquid-glass-pill p-3 rounded-2xl text-[#F7F5F0] hover:text-[#C5B28B] transition-colors focus:outline-none"
              title="Return to top"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 py-14 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="text-xs font-mono-tech text-[#F7F5F0]">
              The House of Chronova
            </div>
            <p className="text-sm text-[#A2A7B0] font-light leading-relaxed max-w-sm">
              An independent horological exploration dedicated to mechanical integrity, architectural restraint, and hand-finished metallurgy.
            </p>
            <div className="text-xs font-mono-tech text-[#C5B28B]">
              Concept Series · No. 01 Edition
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-xs font-sans-precision">
            <div className="text-[#F7F5F0] font-semibold mb-3">Chapters</div>
            <div>
              <button onClick={() => onNavigate('traverse')} className="hover:text-[#C5B28B] transition-colors">
                Optical Traverse
              </button>
            </div>
            <div>
              <button onClick={() => onNavigate('movement')} className="hover:text-[#C5B28B] transition-colors">
                Calibre C-01
              </button>
            </div>
            <div>
              <button onClick={() => onNavigate('materials')} className="hover:text-[#C5B28B] transition-colors">
                Materials & Craft
              </button>
            </div>
            <div>
              <button onClick={() => onNavigate('studio')} className="hover:text-[#C5B28B] transition-colors">
                Atelier Loupe
              </button>
            </div>
            <div>
              <button onClick={() => onNavigate('collection')} className="hover:text-[#C5B28B] transition-colors">
                Specifications
              </button>
            </div>
          </div>

          <div className="md:col-span-4 space-y-4">
            <div className="text-xs font-mono-tech text-[#F7F5F0]">
              The Chronova Gazette
            </div>
            <p className="text-xs text-[#A2A7B0] font-light leading-relaxed">
              Occasional private notes on mechanical horology and atelier milestones.
            </p>
            {subscribed ? (
              <div className="text-xs font-mono-tech text-emerald-400 liquid-glass-surface p-3 rounded-xl border-emerald-500/30">
                Address registered for private dispatch.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="collector@domain.com"
                  className="liquid-glass-input text-xs px-3.5 py-2.5 rounded-xl text-[#F7F5F0] focus:outline-none w-full"
                />
                <button
                  type="submit"
                  className="liquid-glass-btn text-xs font-sans-precision font-semibold px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between text-xs font-mono-tech text-[#9CA3AF]/70 gap-4">
          <div>
            © {new Date().getFullYear()} CHRONOVA HAUTE HORLOGERIE.
          </div>
          <div>
            Fictional horological brand & digital flagship concept.
          </div>
        </div>
      </div>
    </footer>
  );
};
