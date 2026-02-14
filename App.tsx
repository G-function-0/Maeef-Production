import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ScrollControls, Scroll } from '@react-three/drei';
import { HeroExperience } from './components/HeroExperience';
import { Overlay } from './components/Overlay';
import { Intro } from './components/Intro';
import { BackgroundMusic } from './components/BackgroundMusic';

// Fallback is now just a solid background matching the theme
// This prevents any "loading text" from being seen if the 3D assets take longer than the intro
const LoadingFallback = () => (
  <div className="absolute inset-0 bg-maeef-black z-0 pointer-events-none" />
);

export default function App() {
  const [introFinished, setIntroFinished] = useState(false);

  return (
    <div className="relative w-full h-full bg-maeef-black">
      
      {/* Persistent Background Music */}
      <BackgroundMusic />

      {/* Intro Overlay: Plays once on load. */}
      {!introFinished && <Intro onComplete={() => setIntroFinished(true)} />}

      <Suspense fallback={<LoadingFallback />}>
        <Canvas
          dpr={[1, 2]}
          gl={{ antialias: false, preserveDrawingBuffer: false }}
          camera={{ position: [0, 0, 5], fov: 45 }}
        >
          {/* ScrollControls: 3 pages (Hero -> Story -> Contact) */}
          <ScrollControls pages={3} damping={0.2}>
            
            {/* 3D Content */}
            <HeroExperience />
            
            {/* HTML Overlay Content mapped to scroll */}
            <Scroll html style={{ width: '100%', height: '100%' }}>
              <Overlay />
            </Scroll>
            
          </ScrollControls>
        </Canvas>
      </Suspense>
    </div>
  );
}