import React, { useEffect, useRef, useState } from 'react';

export const BackgroundMusic: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  // Track URL: Dark Cinematic Ambient (Royalty Free for demo)
  const trackUrl = "https://cdn.pixabay.com/audio/2023/10/24/audio_3496924296.mp3"; 

  useEffect(() => {
    // 1. Try to autoplay immediately
    const audio = audioRef.current;
    if (audio) {
        audio.volume = 0.5; // Set volume to 50%
        audio.play()
            .then(() => setIsPlaying(true))
            .catch(() => {
                // Autoplay was prevented.
                // We wait for the first user interaction to start it.
                const startAudioOnInteraction = () => {
                    audio.play()
                        .then(() => {
                            setIsPlaying(true);
                            window.removeEventListener('click', startAudioOnInteraction);
                            window.removeEventListener('keydown', startAudioOnInteraction);
                        })
                        .catch(e => console.error("Audio play failed", e));
                };
                window.addEventListener('click', startAudioOnInteraction);
                window.addEventListener('keydown', startAudioOnInteraction);
            });
    }
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <>
      <audio ref={audioRef} src={trackUrl} loop crossOrigin="anonymous" />

      {/* 
        Position: Fixed Bottom Left
        Z-Index: 10000 (Above Intro and Overlay)
      */}
      <button
        onClick={togglePlay}
        className="fixed bottom-8 left-8 z-[10000] flex items-center gap-3 group cursor-pointer"
        aria-label={isPlaying ? "Mute Music" : "Play Music"}
      >
        {/* Animated Equalizer Icon */}
        <div className="flex items-end gap-[3px] h-4 w-4 justify-center">
            <span 
                className={`w-[2px] bg-maeef-brightRed rounded-full transition-all duration-300 ${isPlaying ? 'animate-music-bar-1 h-full' : 'h-1'}`}
            ></span>
            <span 
                className={`w-[2px] bg-maeef-brightRed rounded-full transition-all duration-300 ${isPlaying ? 'animate-music-bar-2 h-full' : 'h-1'}`}
            ></span>
            <span 
                className={`w-[2px] bg-maeef-brightRed rounded-full transition-all duration-300 ${isPlaying ? 'animate-music-bar-3 h-full' : 'h-1'}`}
            ></span>
             <span 
                className={`w-[2px] bg-maeef-brightRed rounded-full transition-all duration-300 ${isPlaying ? 'animate-music-bar-4 h-full' : 'h-1'}`}
            ></span>
        </div>

        {/* Label */}
        <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-white opacity-60 group-hover:opacity-100 group-hover:text-maeef-brightRed transition-all duration-300">
            {isPlaying ? 'AUDIO ON' : 'AUDIO OFF'}
        </span>
      </button>

      <style>{`
        @keyframes music-bar {
            0%, 100% { height: 20%; }
            50% { height: 100%; }
        }
        .animate-music-bar-1 { animation: music-bar 0.8s ease-in-out infinite; }
        .animate-music-bar-2 { animation: music-bar 0.8s ease-in-out 0.15s infinite; }
        .animate-music-bar-3 { animation: music-bar 0.8s ease-in-out 0.3s infinite; }
        .animate-music-bar-4 { animation: music-bar 0.8s ease-in-out 0.45s infinite; }
      `}</style>
    </>
  );
};