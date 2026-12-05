import React, { useState, useEffect } from 'react';
import { ArrowUp, Clock } from 'lucide-react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [genevaTime, setGenevaTime] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      document.getElementById('gazette-email')?.focus();
      return;
    }
    setNewsletterError('');
    setSubscribed(true);
    setTimeout(() => {
      setSubscribed(false);
      setNewsletterEmail('');
    }, 4000);
  };

  return (
    <footer className="border-t border-white/10 pt-16 sm:pt-20 pb-10 sm:pb-12 text-[#B5BBC5] font-sans-precision">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-10 sm:pb-14 border-b border-white/10 gap-6 sm:gap-8">
          <div>
            <span className="font-serif-luxury text-2xl sm:text-3xl md:text-4xl tracking-[0.26em] sm:tracking-[0.34em] text-[#F7F5F0] block">
              CHRONOVA
            </span>
            <span className="font-serif-luxury italic text-sm sm:text-base text-[#C5B28B] tracking-wider mt-1 block">
              Time, Made Tangible.
            </span>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="liquid-glass-surface px-4 py-2.5 rounded-2xl flex items-center space-x-3">
              <Clock className="w-4 h-4 text-[#C5B28B]" aria-hidden="true" />
              <div>
                <div className="text-xs font-mono-tech text-[#A8AFB9]">
                  Atelier Time (Geneva)
                </div>
                <div className="text-sm font-mono-tech text-[#F7F5F0] font-semibold tabular-nums">
                  {genevaTime || '12:00:00'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="liquid-glass-pill min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl text-[#F7F5F0] hover:text-[#C5B28B] transition-colors"
              title="Return to top"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 py-10 sm:py-14 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="text-xs sm:text-[13px] font-mono-tech text-[#F7F5F0]">
              The House of Chronova
            </div>
            <p className="text-[15px] text-[#B8BEC8] leading-relaxed max-w-sm">
              An independent horological exploration dedicated to mechanical integrity, architectural restraint, and hand-finished metallurgy.
            </p>
            <div className="text-xs font-mono-tech text-[#C5B28B]">
              Concept Series · No. 01 Edition
            </div>
          </div>

          <nav aria-label="Footer chapter links" className="md:col-span-3 space-y-0.5 text-sm font-sans-precision">
            <div className="text-[#F7F5F0] font-semibold mb-2">Chapters</div>
            <div>
              <button type="button" onClick={() => onNavigate('traverse')} className="hover:text-[#C5B28B] transition-colors py-1.5 min-h-[44px] flex items-center">
                Optical Traverse
              </button>
            </div>
            <div>
              <button type="button" onClick={() => onNavigate('movement')} className="hover:text-[#C5B28B] transition-colors py-1.5 min-h-[44px] flex items-center">
                Calibre C-01
              </button>
            </div>
            <div>
              <button type="button" onClick={() => onNavigate('materials')} className="hover:text-[#C5B28B] transition-colors py-1.5 min-h-[44px] flex items-center">
                Materials &amp; Craft
              </button>
            </div>
            <div>
              <button type="button" onClick={() => onNavigate('studio')} className="hover:text-[#C5B28B] transition-colors py-1.5 min-h-[44px] flex items-center">
                Atelier Loupe
              </button>
            </div>
            <div>
              <button type="button" onClick={() => onNavigate('collection')} className="hover:text-[#C5B28B] transition-colors py-1.5 min-h-[44px] flex items-center">
                Specifications
              </button>
            </div>
          </nav>

          <div className="md:col-span-4 space-y-4">
            <div className="text-xs sm:text-[13px] font-mono-tech text-[#F7F5F0]">
              The Chronova Gazette
            </div>
            <p className="text-sm text-[#B8BEC8] leading-relaxed">
              Occasional private notes on mechanical horology and atelier milestones.
            </p>
            {subscribed ? (
              <div role="status" aria-live="polite" className="text-xs sm:text-[13px] font-mono-tech text-emerald-400 liquid-glass-surface p-3.5 rounded-xl border-emerald-500/30">
                Address registered for private dispatch.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <label htmlFor="gazette-email" className="sr-only">
                    Email address for The Chronova Gazette
                  </label>
                  <input
                    id="gazette-email"
                    type="email"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(newsletterError)}
                    aria-describedby={newsletterError ? 'gazette-email-error' : undefined}
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterError) setNewsletterError('');
                    }}
                    placeholder="collector@domain.com"
                    className="liquid-glass-input text-sm min-h-[44px] px-3.5 py-2.5 rounded-xl text-[#F7F5F0] placeholder-[#B5BBC5]/80 w-full"
                  />
                  <button
                    type="submit"
                    className="liquid-glass-btn text-xs sm:text-[13px] font-sans-precision font-semibold px-5 py-2.5 min-h-[44px] rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    Join
                  </button>
                </div>
                {newsletterError && (
                  <span id="gazette-email-error" role="alert" className="text-xs text-rose-400 block font-sans-precision">
                    {newsletterError}
                  </span>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between text-xs font-mono-tech text-[#A8AFB9] gap-3">
          <div>
            © {new Date().getFullYear()} CHRONOVA HAUTE HORLOGERIE.
          </div>
          <div>
            Fictional horological brand &amp; digital flagship concept.
          </div>
        </div>
      </div>
    </footer>
  );
};
