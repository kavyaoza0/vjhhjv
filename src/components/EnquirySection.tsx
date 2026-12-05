import React, { useState } from 'react';
import { Send, CheckCircle2, Copy, Check, Clock, AlertCircle } from 'lucide-react';

interface FormState {
  fullName: string;
  email: string;
  location: string;
  interestArea: string;
  strapPreference: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  fullName: '',
  email: '',
  location: '',
  interestArea: 'allocation',
  strapPreference: 'bracelet_hlink',
  message: '',
};

export const EnquirySection: React.FC = () => {
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormState, string>> = {};
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Please provide your full name.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Please provide your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email format.';
    }
    if (!formData.location.trim()) {
      newErrors.location = 'Please state your city / region.';
    }

    setErrors(newErrors);
    const firstErrorKey = (Object.keys(newErrors) as (keyof FormState)[])[0];
    if (firstErrorKey) {
      document.getElementById(firstErrorKey)?.focus();
    }
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const code = `CN01-CONCEPT-${randomSuffix}`;
      setSubmittedCode(code);
    }, 900);
  };

  const handleCopyCode = () => {
    if (!submittedCode) return;
    navigator.clipboard.writeText(submittedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleReset = () => {
    setSubmittedCode(null);
    setFormData(INITIAL_FORM);
    setErrors({});
  };

  return (
    <section id="enquire" aria-labelledby="enquire-heading" className="py-16 sm:py-24 lg:py-28 border-t border-white/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 w-full">
        <div className="text-center mb-10 sm:mb-14">
          <span className="text-xs font-mono-tech text-[#C5B28B] mb-2 block">
            Atelier Consultation · Geneva
          </span>
          <h2 id="enquire-heading" className="font-serif-luxury fluid-section-title font-normal tracking-[0.03em] text-[#F7F5F0]">
            An Object to Keep
          </h2>
          <p className="font-sans-precision text-[15px] sm:text-base text-[#B8BEC8] max-w-lg mx-auto mt-4 leading-relaxed">
            Register your interest in CHRONOVA No. 01. We engage with collectors through quiet, personal dialogue.
          </p>
        </div>

        {/* Liquid Glass Form Card */}
        <div className="liquid-glass-elevated rounded-3xl p-5 sm:p-8 md:p-12 relative">
          {submittedCode ? (
            <div className="text-center py-4 space-y-6" role="status" aria-live="polite">
              <div className="w-14 h-14 liquid-glass-pill rounded-full flex items-center justify-center mx-auto border-[#C5B28B]/40">
                <CheckCircle2 className="w-7 h-7 text-[#C5B28B]" aria-hidden="true" />
              </div>

              <div>
                <span className="text-xs font-mono-tech text-[#C5B28B]">
                  Dossier Registered
                </span>
                <h3 className="font-serif-luxury text-2xl sm:text-3xl font-normal text-[#F7F5F0] mt-1 mb-2">
                  Thank you, {formData.fullName}.
                </h3>
                <p className="font-sans-precision text-[15px] text-[#C4C9D4] max-w-md mx-auto leading-relaxed">
                  Your enquiry for CHRONOVA No. 01 has been logged in the concept registry.
                </p>
              </div>

              <div className="liquid-glass-surface p-4 sm:p-5 rounded-2xl max-w-md mx-auto flex flex-wrap items-center justify-between gap-3">
                <div className="text-left">
                  <div className="text-xs font-mono-tech text-[#A8AFB9]">
                    Reference Code
                  </div>
                  <div className="font-mono-tech text-base sm:text-lg text-[#F7F5F0] tracking-wider mt-0.5 font-medium">
                    {submittedCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="liquid-glass-pill flex items-center space-x-1.5 text-xs sm:text-[13px] font-mono-tech text-[#C5B28B] hover:text-white px-4 py-2 min-h-[40px] rounded-xl transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="max-w-lg mx-auto liquid-glass-surface p-4 rounded-2xl text-left flex items-start space-x-3 text-xs sm:text-[13px] text-[#B8BEC8] leading-relaxed">
                <AlertCircle className="w-4 h-4 text-[#C5B28B] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong className="text-[#F7F5F0] font-medium">Concept Registry Note: </strong>
                  This flagship enquiry is an interactive digital concept demonstration. No binding financial transaction has been processed.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs sm:text-[13px] font-mono-tech text-[#B5BBC5] hover:text-[#F7F5F0] underline decoration-[#C5B28B]/40 underline-offset-4 py-2 px-3 min-h-[40px] rounded-lg transition-colors"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label htmlFor="fullName" className="block text-xs sm:text-[13px] font-mono-tech text-[#D1D5DB] mb-2">
                    Client Full Name *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Jean-Luc Laurent"
                    className="liquid-glass-input w-full min-h-[46px] rounded-xl px-4 py-3 text-sm sm:text-[15px] text-[#F7F5F0] placeholder-[#B5BBC5]/80 transition-all"
                  />
                  {errors.fullName && (
                    <span id="fullName-error" role="alert" className="text-xs text-rose-400 mt-1.5 block font-sans-precision">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs sm:text-[13px] font-mono-tech text-[#D1D5DB] mb-2">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="client@domain.com"
                    className="liquid-glass-input w-full min-h-[46px] rounded-xl px-4 py-3 text-sm sm:text-[15px] text-[#F7F5F0] placeholder-[#B5BBC5]/80 transition-all"
                  />
                  {errors.email && (
                    <span id="email-error" role="alert" className="text-xs text-rose-400 mt-1.5 block font-sans-precision">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label htmlFor="location" className="block text-xs sm:text-[13px] font-mono-tech text-[#D1D5DB] mb-2">
                    City &amp; Country *
                  </label>
                  <input
                    id="location"
                    type="text"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.location)}
                    aria-describedby={errors.location ? 'location-error' : undefined}
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Geneva, Switzerland"
                    className="liquid-glass-input w-full min-h-[46px] rounded-xl px-4 py-3 text-sm sm:text-[15px] text-[#F7F5F0] placeholder-[#B5BBC5]/80 transition-all"
                  />
                  {errors.location && (
                    <span id="location-error" role="alert" className="text-xs text-rose-400 mt-1.5 block font-sans-precision">
                      {errors.location}
                    </span>
                  )}
                </div>

                <div>
                  <label htmlFor="interestArea" className="block text-xs sm:text-[13px] font-mono-tech text-[#D1D5DB] mb-2">
                    Nature of Enquiry
                  </label>
                  <select
                    id="interestArea"
                    value={formData.interestArea}
                    onChange={(e) => setFormData({ ...formData, interestArea: e.target.value })}
                    className="liquid-glass-input w-full min-h-[46px] rounded-xl px-4 py-3 text-sm sm:text-[15px] text-[#F7F5F0] bg-[#0B0D11] transition-all"
                  >
                    <option value="allocation">Concept Allocation Waitlist</option>
                    <option value="private_viewing">Private Atelier Viewing</option>
                    <option value="custom_finishing">Bespoke Hand-Finishing Consultation</option>
                    <option value="press">Horological Press Inquiries</option>
                  </select>
                </div>
              </div>

              <fieldset>
                <legend className="block text-xs sm:text-[13px] font-mono-tech text-[#D1D5DB] mb-2">
                  Bracelet Architecture
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`flex items-center space-x-3 p-4 min-h-[60px] rounded-2xl cursor-pointer transition-all focus-within:ring-2 focus-within:ring-[#C5B28B] ${
                      formData.strapPreference === 'bracelet_hlink'
                        ? 'liquid-glass-elevated border-[#C5B28B]/55 text-[#F7F5F0]'
                        : 'liquid-glass-surface text-[#B5BBC5]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="strapPreference"
                      value="bracelet_hlink"
                      checked={formData.strapPreference === 'bracelet_hlink'}
                      onChange={() => setFormData({ ...formData, strapPreference: 'bracelet_hlink' })}
                      className="w-4 h-4 accent-[#C5B28B] shrink-0"
                    />
                    <div className="text-xs sm:text-[13px]">
                      <div className="font-medium text-[#F7F5F0]">Sculpted H-Link Titanium</div>
                      <div className="text-xs text-[#A8AFB9]">Grade 5 titanium · Mirror-lapped chamfers</div>
                    </div>
                  </label>

                  <label
                    className={`flex items-center space-x-3 p-4 min-h-[60px] rounded-2xl cursor-pointer transition-all focus-within:ring-2 focus-within:ring-[#C5B28B] ${
                      formData.strapPreference === 'bracelet_milanese'
                        ? 'liquid-glass-elevated border-[#C5B28B]/55 text-[#F7F5F0]'
                        : 'liquid-glass-surface text-[#B5BBC5]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="strapPreference"
                      value="bracelet_milanese"
                      checked={formData.strapPreference === 'bracelet_milanese'}
                      onChange={() => setFormData({ ...formData, strapPreference: 'bracelet_milanese' })}
                      className="w-4 h-4 accent-[#C5B28B] shrink-0"
                    />
                    <div className="text-xs sm:text-[13px]">
                      <div className="font-medium text-[#F7F5F0]">Titanium Milanese Mesh</div>
                      <div className="text-xs text-[#A8AFB9]">Aerospace micro-weave · Deployant clasp</div>
                    </div>
                  </label>
                </div>
              </fieldset>

              <div>
                <label htmlFor="message" className="block text-xs sm:text-[13px] font-mono-tech text-[#D1D5DB] mb-2">
                  Atelier Notes (Optional)
                </label>
                <textarea
                  id="message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Share wrist dimension considerations or questions regarding Calibre C-01..."
                  className="liquid-glass-input w-full rounded-xl px-4 py-3 text-sm sm:text-[15px] text-[#F7F5F0] placeholder-[#B5BBC5]/80 transition-all resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="liquid-glass-btn w-full min-h-[48px] py-4 px-8 rounded-2xl font-sans-precision uppercase tracking-[0.18em] text-xs sm:text-[13px] font-semibold transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Registering Dossier...</span>
                    </>
                  ) : (
                    <>
                      <span>Transmit Atelier Enquiry</span>
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>

              <div className="text-center text-xs font-mono-tech text-[#A8AFB9] pt-1">
                Strictly confidential · Zero automated solicitations
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
