import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Navigation } from './Navigation';

export const Overlay: React.FC = () => {
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleIntersect = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        // Use a stricter check or wait for a higher ratio
        if (entry.isIntersecting) {
          const id = entry.target.id.replace('section-', '');
          setActiveSection(id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, {
      threshold: 0.55, // Trigger only when more than 55% visible, prevents overlap triggers
    });

    const sections = document.querySelectorAll('section');
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full text-white">
      
      {/* Portal the Navigation to body to ensure it stays fixed relative to the viewport
          and escapes the transform context of the Scroll container */}
      {createPortal(
        <Navigation activeSection={activeSection} />,
        document.body
      )}

      {/* SECTION 1: HERO (ID changed to 'hero' so it doesn't trigger 'about' nav) */}
      <section id="section-hero" className="w-full h-screen flex flex-col justify-center p-8 md:p-16 relative">
        <div className="max-w-4xl space-y-6 pointer-events-none">
          <div className="overflow-hidden">
            <h1 className="text-6xl md:text-9xl font-black tracking-tighter leading-[0.85]">
              REVEAL <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-maeef-brightRed to-maeef-dark">THE UNSEEN</span>
            </h1>
          </div>
          <p className="max-w-md text-gray-300 text-xl font-light pl-2 border-l-4 border-maeef-brightRed">
            Interactive Media House.
            <span className="opacity-60 text-sm block mt-2 font-mono">
              // Drag cursor to erase reality
            </span>
          </p>
        </div>
        <div className="absolute bottom-10 right-10 animate-bounce text-xs font-mono opacity-50">
          SCROLL TO EXPLORE
        </div>
      </section>

      {/* SECTION 2: STORY / PROJECTS (ID changed to 'story' to match About link) */}
      <section id="section-story" className="w-full h-screen flex items-center justify-end p-8 md:p-24 relative pointer-events-none">
        <div className="max-w-xl text-right space-y-6 pointer-events-auto z-10">
            <h2 className="text-5xl md:text-7xl font-bold tracking-tighter text-white">
                OUR <br/>
                <span className="text-maeef-brightRed">PROJECTS.</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-300 leading-relaxed font-light bg-black/50 p-6 backdrop-blur-md border-r-2 border-maeef-brightRed">
                Our studio operates at the speed of culture. Like a high-performance engine, we fine-tune every pixel, every frame, and every interaction.
                <br/><br/>
                We don't just build websites; we build engines for your brand identity.
            </p>
            <button className="bg-white text-black px-8 py-3 font-bold tracking-widest hover:bg-maeef-brightRed hover:text-white transition-colors">
                VIEW WORK
            </button>
        </div>
      </section>

      {/* SECTION 3: CONTACT */}
      <section id="section-contact" className="w-full h-screen flex items-center justify-center relative p-8">
        <div className="text-center space-y-8 pointer-events-auto z-10 mix-blend-screen">
            <h3 className="text-xl font-mono tracking-[0.5em] text-maeef-brightRed uppercase mb-4">
                Initiate Contact
            </h3>
            
            <div className="space-y-2">
                <a href="mailto:hello@maeef.com" className="block text-4xl md:text-6xl font-bold tracking-tighter hover:text-maeef-brightRed transition-colors">
                    hello@maeef.com
                </a>
                <a href="tel:+15550123456" className="block text-2xl md:text-4xl text-gray-400 font-light hover:text-white transition-colors">
                    +1 (555) 012-3456
                </a>
            </div>

            <div className="pt-12 flex justify-center gap-8 text-sm font-bold tracking-widest text-gray-500">
                <a href="#" className="hover:text-maeef-brightRed">INSTAGRAM</a>
                <a href="#" className="hover:text-maeef-brightRed">LINKEDIN</a>
                <a href="#" className="hover:text-maeef-brightRed">TWITTER</a>
            </div>
            
             <p className="text-xs text-gray-700 font-mono pt-20">
                MAEEF STUDIO © 2025. ALL SYSTEMS OPERATIONAL.
            </p>
        </div>
      </section>

    </div>
  );
};