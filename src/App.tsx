import React from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ScrollToTraverse3D } from './components/ScrollToTraverse3D';
import { CinematicReveal } from './components/CinematicReveal';
import { MovementSection } from './components/MovementSection';
import { MaterialsSection } from './components/MaterialsSection';
import { ShowroomStudio } from './components/ShowroomStudio';
import { SpecificationsSection } from './components/SpecificationsSection';
import { PhilosophySection } from './components/PhilosophySection';
import { EnquirySection } from './components/EnquirySection';
import { Footer } from './components/Footer';
import { LuxuryCursor } from './components/LuxuryCursor';
import { FilmGrain } from './components/FilmGrain';
import { SideNavHUD } from './components/SideNavHUD';

export default function App() {
  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const handleOpenEnquiry = () => {
    scrollToSection('enquire');
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#050608] text-[#F7F5F0] selection:bg-[#C5B28B]/30 selection:text-white flex flex-col relative">
      {/* Keyboard Skip Navigation Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#C5B28B] focus:text-[#07080A] focus:font-sans-precision focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Ambient Liquid Caustic Light Field (Zero-Blur Radial Gradients for 60fps Compositing) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-48 left-1/4 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,rgba(197,178,139,0.085)_0%,rgba(197,178,139,0.025)_42%,transparent_70%)]" />
        <div className="absolute top-[38%] -right-32 w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(196,210,232,0.075)_0%,rgba(142,155,176,0.02)_42%,transparent_70%)]" />
        <div className="absolute -bottom-48 left-[12%] w-[720px] h-[720px] rounded-full bg-[radial-gradient(circle,rgba(197,178,139,0.065)_0%,rgba(140,152,172,0.02)_45%,transparent_72%)]" />
      </div>

      {/* Luxury Magnetic Reticle Cursor */}
      <LuxuryCursor />

      {/* Tactile Medium-Format Film Grain Texture */}
      <FilmGrain />

      {/* Vertical Chapter Indicator HUD */}
      <SideNavHUD onNavigate={scrollToSection} />

      {/* Floating Liquid Glass Top Navigation */}
      <Navbar
        onNavigate={scrollToSection}
        onOpenEnquiry={handleOpenEnquiry}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 relative z-10 outline-none">
        {/* 1. Hero Section: Time, Without Distraction */}
        <HeroSection
          onDiscover={() => scrollToSection('traverse')}
          onExploreMovement={() => scrollToSection('movement')}
        />

        {/* 2. Photorealistic Optical Watch Traverse */}
        <ScrollToTraverse3D />

        {/* 3. Scroll-Triggered Cinematic Product Reveal */}
        <CinematicReveal />

        {/* 4. The Movement: Calibre C-01 Horological Architecture */}
        <MovementSection />

        {/* 5. Materials and Craft: Titanium, Obsidian, Sapphire */}
        <MaterialsSection />

        {/* 6. Interactive Watchmaker's Loupe Atelier */}
        <ShowroomStudio />

        {/* 7. Collection and Flagship Specifications */}
        <SpecificationsSection onOpenEnquiry={handleOpenEnquiry} />

        {/* 8. Brand Philosophy */}
        <PhilosophySection />

        {/* 9. Enquiry Experience */}
        <EnquirySection />
      </main>

      {/* 10. Editorial Footer with Geneva Clock */}
      <Footer onNavigate={scrollToSection} />
    </div>
    </MotionConfig>
  );
}
