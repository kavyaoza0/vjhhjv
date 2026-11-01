import React from 'react';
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
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenEnquiry = () => {
    scrollToSection('enquire');
  };

  return (
    <div className="min-h-screen bg-[#07080A] text-[#F7F5F0] selection:bg-[#C5B28B]/30 selection:text-white flex flex-col relative">
      {/* Luxury Magnetic Reticle Cursor */}
      <LuxuryCursor />

      {/* Tactile Medium-Format Film Grain Texture */}
      <FilmGrain />

      {/* Vertical Chapter Indicator HUD */}
      <SideNavHUD onNavigate={scrollToSection} />

      {/* Fixed Luxury Minimalist Navigation */}
      <Navbar
        onNavigate={scrollToSection}
        onOpenEnquiry={handleOpenEnquiry}
      />

      <main className="flex-1">
        {/* 1. Hero Section: Time in its Purest Form */}
        <HeroSection
          onDiscover={() => scrollToSection('traverse')}
          onExploreMovement={() => scrollToSection('movement')}
        />

        {/* 2. Scroll-to-Traverse 3D Experience (Kinetic Flight & Exploded View) */}
        <ScrollToTraverse3D />

        {/* 3. Scroll-Triggered Cinematic Product Reveal (Pinned Multi-Viewport Scrub) */}
        <CinematicReveal />

        {/* 3. The Movement: Calibre C-01 Horological Architecture */}
        <MovementSection />

        {/* 4. Materials and Craft: Titanium, Obsidian, Sapphire, Calfskin */}
        <MaterialsSection />

        {/* 5. A Quiet Interactive Detail: Showroom Loupe Studio */}
        <ShowroomStudio />

        {/* 6. Collection and Flagship Specifications */}
        <SpecificationsSection onOpenEnquiry={handleOpenEnquiry} />

        {/* 7. Brand Philosophy: "Made to Outlast the Moment" */}
        <PhilosophySection />

        {/* 8. Enquiry Experience: "An Object to Keep" */}
        <EnquirySection />
      </main>

      {/* 9. Refined Editorial Footer with Geneva Clock */}
      <Footer onNavigate={scrollToSection} />
    </div>
  );
}
