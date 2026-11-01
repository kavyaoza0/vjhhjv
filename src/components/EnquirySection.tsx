import React, { useState } from 'react';
import { Send, CheckCircle2, Copy, Check, Clock, ShieldCheck, AlertCircle } from 'lucide-react';
import { horologyAudio } from '../utils/audio';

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
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    horologyAudio.playCrownClick();

    // Simulate atelier dossier submission
    setTimeout(() => {
      setIsSubmitting(false);
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const code = `CN01-CONCEPT-${randomSuffix}`;
      setSubmittedCode(code);
      horologyAudio.playChime();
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
    <section id="enquire" className="py-28 bg-[#0E1013] border-t border-[#F7F5F0]/8">
      <div className="max-w-4xl mx-auto px-6 md:px-12 w-full">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="text-[11px] font-mono-tech uppercase tracking-[0.3em] text-[#C5B28B] mb-3 block">
            Chapter 07 / Atelier Consultation
          </span>
          <h2 className="font-serif-luxury text-4xl sm:text-5xl md:text-6xl font-light tracking-[0.08em] text-[#F7F5F0]">
            AN OBJECT TO KEEP.
          </h2>
          <p className="font-sans-precision text-sm md:text-base text-[#8E9297] font-light max-w-lg mx-auto mt-4 leading-relaxed">
            Register your interest in the CHRONOVA No. 01 concept. We engage with collectors through quiet, personal dialogue.
          </p>
        </div>

        {/* Form or Confirmation View */}
        <div className="bg-[#121418] border border-[#F7F5F0]/8 rounded-lg p-8 md:p-12 shadow-2xl relative">
          {submittedCode ? (
            <div className="text-center py-6 space-y-6">
              <div className="w-14 h-14 bg-[#C5B28B]/10 rounded-full flex items-center justify-center mx-auto border border-[#C5B28B]/30">
                <CheckCircle2 className="w-7 h-7 text-[#C5B28B]" />
              </div>

              <div>
                <span className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[#C5B28B]">
                  Dossier Logged Successfully
                </span>
                <h3 className="font-serif-luxury text-3xl font-light text-[#F7F5F0] mt-1 mb-2">
                  Thank You, {formData.fullName}.
                </h3>
                <p className="font-sans-precision text-sm text-[#8E9297] max-w-md mx-auto leading-relaxed">
                  Your enquiry for CHRONOVA No. 01 has been registered in the concept atelier registry.
                </p>
              </div>

              {/* Reference Code Card */}
              <div className="bg-[#0B0C0E] border border-[#F7F5F0]/10 p-5 rounded-lg max-w-md mx-auto flex items-center justify-between">
                <div className="text-left">
                  <div className="text-[10px] font-mono-tech uppercase text-[#8E9297]">
                    Atelier Reference Code
                  </div>
                  <div className="font-mono-tech text-lg text-[#F7F5F0] tracking-wider mt-0.5 font-medium">
                    {submittedCode}
                  </div>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="flex items-center space-x-1.5 text-xs font-mono-tech uppercase tracking-wider text-[#C5B28B] hover:text-white px-3 py-2 border border-[#C5B28B]/30 rounded transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Honest Concept Notice */}
              <div className="max-w-lg mx-auto p-4 bg-[#15171B] border border-[#F7F5F0]/8 rounded text-left flex items-start space-x-3 text-xs text-[#8E9297] leading-relaxed">
                <AlertCircle className="w-4 h-4 text-[#C5B28B] shrink-0 mt-0.5" />
                <p>
                  <strong className="text-[#F7F5F0] font-medium">Concept Registry Disclosure: </strong>
                  This digital flagship and enquiry experience is an authentic interactive demonstration for the fictional house of CHRONOVA. No financial transaction or binding reservation has been processed. To configure real outbound email forwarding, integrate an SMTP or webhook service.
                </p>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleReset}
                  className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#8E9297] hover:text-[#F7F5F0] underline decoration-[#C5B28B]/40 underline-offset-4 transition-colors"
                >
                  Submit Another Consultation Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label htmlFor="fullName" className="block text-xs font-mono-tech uppercase tracking-wider text-[#8E9297] mb-2">
                    Client Full Name *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Jean-Luc Laurent"
                    className="w-full bg-[#0B0C0E] border border-[#F7F5F0]/10 focus:border-[#C5B28B] rounded px-4 py-3 text-sm text-[#F7F5F0] placeholder-[#8E9297]/40 focus:outline-none transition-colors"
                  />
                  {errors.fullName && (
                    <span className="text-xs text-rose-400 mt-1 block font-sans-precision">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                {/* Email Address */}
                <div>
                  <label htmlFor="email" className="block text-xs font-mono-tech uppercase tracking-wider text-[#8E9297] mb-2">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="client@domain.com"
                    className="w-full bg-[#0B0C0E] border border-[#F7F5F0]/10 focus:border-[#C5B28B] rounded px-4 py-3 text-sm text-[#F7F5F0] placeholder-[#8E9297]/40 focus:outline-none transition-colors"
                  />
                  {errors.email && (
                    <span className="text-xs text-rose-400 mt-1 block font-sans-precision">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* City & Country */}
                <div>
                  <label htmlFor="location" className="block text-xs font-mono-tech uppercase tracking-wider text-[#8E9297] mb-2">
                    City & Country of Residence *
                  </label>
                  <input
                    id="location"
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Geneva, Switzerland"
                    className="w-full bg-[#0B0C0E] border border-[#F7F5F0]/10 focus:border-[#C5B28B] rounded px-4 py-3 text-sm text-[#F7F5F0] placeholder-[#8E9297]/40 focus:outline-none transition-colors"
                  />
                  {errors.location && (
                    <span className="text-xs text-rose-400 mt-1 block font-sans-precision">
                      {errors.location}
                    </span>
                  )}
                </div>

                {/* Area of Interest */}
                <div>
                  <label htmlFor="interestArea" className="block text-xs font-mono-tech uppercase tracking-wider text-[#8E9297] mb-2">
                    Nature of Enquiry
                  </label>
                  <select
                    id="interestArea"
                    value={formData.interestArea}
                    onChange={(e) => setFormData({ ...formData, interestArea: e.target.value })}
                    className="w-full bg-[#0B0C0E] border border-[#F7F5F0]/10 focus:border-[#C5B28B] rounded px-4 py-3 text-sm text-[#F7F5F0] focus:outline-none transition-colors"
                  >
                    <option value="allocation">Concept Allocation Waitlist</option>
                    <option value="private_viewing">Private Atelier Viewing</option>
                    <option value="custom_finishing">Bespoke Hand-Finishing Consultation</option>
                    <option value="press">Horological Press & Editorial Inquiries</option>
                  </select>
                </div>
              </div>

              {/* Bracelet Preference */}
              <div>
                <label className="block text-xs font-mono-tech uppercase tracking-wider text-[#8E9297] mb-2">
                  Bracelet Architecture
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className={`flex items-center space-x-3 p-3.5 rounded border cursor-pointer transition-all ${
                    formData.strapPreference === 'bracelet_hlink'
                      ? 'border-[#C5B28B] bg-[#C5B28B]/10 text-[#F7F5F0]'
                      : 'border-[#F7F5F0]/10 bg-[#0B0C0E] text-[#8E9297]'
                  }`}>
                    <input
                      type="radio"
                      name="strapPreference"
                      value="bracelet_hlink"
                      checked={formData.strapPreference === 'bracelet_hlink'}
                      onChange={() => setFormData({ ...formData, strapPreference: 'bracelet_hlink' })}
                      className="accent-[#C5B28B]"
                    />
                    <div className="text-xs">
                      <div className="font-medium text-[#F7F5F0]">Sculpted H-Link Bracelet</div>
                      <div className="text-[10px] text-[#8E9297]">Grade 5 titanium • Mirror-polished chamfers</div>
                    </div>
                  </label>

                  <label className={`flex items-center space-x-3 p-3.5 rounded border cursor-pointer transition-all ${
                    formData.strapPreference === 'bracelet_milanese'
                      ? 'border-[#C5B28B] bg-[#C5B28B]/10 text-[#F7F5F0]'
                      : 'border-[#F7F5F0]/10 bg-[#0B0C0E] text-[#8E9297]'
                  }`}>
                    <input
                      type="radio"
                      name="strapPreference"
                      value="bracelet_milanese"
                      checked={formData.strapPreference === 'bracelet_milanese'}
                      onChange={() => setFormData({ ...formData, strapPreference: 'bracelet_milanese' })}
                      className="accent-[#C5B28B]"
                    />
                    <div className="text-xs">
                      <div className="font-medium text-[#F7F5F0]">Titanium Milanese Mesh</div>
                      <div className="text-[10px] text-[#8E9297]">Aerospace micro-weave • Low profile slide</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Personal Message / Atelier Query */}
              <div>
                <label htmlFor="message" className="block text-xs font-mono-tech uppercase tracking-wider text-[#8E9297] mb-2">
                  Atelier Notes or Questions (Optional)
                </label>
                <textarea
                  id="message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Share any specific collection focus, wrist dimension considerations, or questions regarding Calibre C-01..."
                  className="w-full bg-[#0B0C0E] border border-[#F7F5F0]/10 focus:border-[#C5B28B] rounded px-4 py-3 text-sm text-[#F7F5F0] placeholder-[#8E9297]/40 focus:outline-none transition-colors resize-none"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-8 bg-[#F7F5F0] hover:bg-[#C5B28B] text-[#0B0C0E] font-sans-precision uppercase tracking-[0.22em] text-xs font-semibold transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" />
                      <span>Transmitting Dossier to Atelier...</span>
                    </>
                  ) : (
                    <>
                      <span>Transmit Atelier Enquiry</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <div className="text-center text-[10px] font-mono-tech text-[#8E9297] tracking-wider pt-2">
                All client communications are strictly confidential. No commercial automated solicitations.
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
