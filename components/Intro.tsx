import React, { useEffect, useState } from 'react';

export const Intro: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const [count, setCount] = useState(3);
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        // Ticking mechanism: 1000ms per beat
        const interval = setInterval(() => {
            setCount((prev) => {
                if (prev === 1) {
                    clearInterval(interval);
                    // Sequence: Reveal Logo -> Hold -> Exit
                    setTimeout(() => setExiting(true), 1500); 
                    setTimeout(onComplete, 2200); 
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [onComplete]);

    return (
        <div className={`fixed inset-0 z-[9999] bg-[#080202] flex items-center justify-center overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${exiting ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'}`}>
            
            {/* 1. NOISE TEXTURE (Subtle) */}
            <div className="absolute inset-0 z-0 opacity-[0.08] pointer-events-none animate-noise bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150"></div>
            
            {/* 2. RADIAL VIGNETTE */}
            <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000000_90%)] pointer-events-none"></div>

            {/* 3. FLICKER OVERLAY */}
            <div className="absolute inset-0 z-50 bg-maeef-brightRed mix-blend-overlay opacity-0 animate-flash pointer-events-none"></div>

            {/* 4. MAIN HUD CONTAINER */}
            <div className="relative z-10 w-full h-full flex items-center justify-center">
                
                {count > 0 ? (
                    <div className="relative flex items-center justify-center">
                        {/* OUTER RING (Static with Markers) */}
                        <div className="absolute w-[60vmin] h-[60vmin] border border-white/10 rounded-full flex items-center justify-center">
                            <div className="absolute top-0 w-[1px] h-4 bg-maeef-brightRed"></div>
                            <div className="absolute bottom-0 w-[1px] h-4 bg-maeef-brightRed"></div>
                            <div className="absolute left-0 w-4 h-[1px] bg-maeef-brightRed"></div>
                            <div className="absolute right-0 w-4 h-[1px] bg-maeef-brightRed"></div>
                        </div>

                        {/* ROTATING DASHED RING (Mechanical Tick) */}
                        <div 
                            key={count} // Re-triggers animation on count change
                            className="absolute w-[50vmin] h-[50vmin] border-[2px] border-dashed border-maeef-red/60 rounded-full animate-tick-spin"
                        ></div>

                        {/* INNER SCANNER (Fast Reverse Spin) */}
                        <div className="absolute w-[45vmin] h-[45vmin] border-t border-b border-maeef-brightRed/30 rounded-full animate-spin-reverse"></div>

                        {/* CENTER CROSSHAIR */}
                        <div className="absolute w-[100vw] h-[1px] bg-maeef-brightRed/20"></div>
                        <div className="absolute h-[100vh] w-[1px] bg-maeef-brightRed/20"></div>

                        {/* COUNTDOWN NUMBER */}
                        <div className="relative z-20 overflow-hidden">
                             <span 
                                key={count}
                                className="block text-[30vmin] font-black leading-none text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 animate-slide-up-fade relative"
                                data-text={count}
                             >
                                {count}
                                {/* Chromatic Aberration Clone */}
                                <span className="absolute inset-0 text-maeef-brightRed mix-blend-screen opacity-70 animate-glitch-shift" aria-hidden="true">
                                    {count}
                                </span>
                             </span>
                        </div>
                    </div>
                ) : (
                    /* LOGO REVEAL */
                    <div className="relative z-20 flex flex-col items-center">
                        <div className="overflow-hidden">
                            <h1 className="text-[12vw] md:text-[10rem] font-black text-white leading-[0.85] tracking-tighter mix-blend-difference animate-reveal-text">
                                MAEEF
                            </h1>
                        </div>
                        <div className="flex items-center gap-6 mt-6 overflow-hidden">
                            <div className="w-12 h-[2px] bg-maeef-brightRed animate-slide-in-left"></div>
                            <p className="font-mono text-sm md:text-base text-maeef-brightRed tracking-[0.5em] uppercase animate-fade-in">
                                Production
                            </p>
                            <div className="w-12 h-[2px] bg-maeef-brightRed animate-slide-in-right"></div>
                        </div>
                    </div>
                )}
            </div>

            {/* CORNER DATA */}
            <div className="absolute top-8 left-8 font-mono text-[10px] text-maeef-brightRed/70 flex flex-col gap-1 tracking-widest">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-maeef-brightRed rounded-full animate-pulse"></div>
                    REC
                 </div>
                 <span>ISO 800 / 24FPS</span>
            </div>

            <style>{`
                /* NOISE */
                @keyframes noise {
                    0% { background-position: 0 0; }
                    100% { background-position: 100px 100px; }
                }
                .animate-noise { animation: noise 0.2s steps(2) infinite; }

                /* ROTATION LOGIC */
                @keyframes tick-spin {
                    0% { transform: rotate(0deg); }
                    10% { transform: rotate(90deg); } /* Fast Snap */
                    100% { transform: rotate(90deg); } /* Hold */
                }
                .animate-tick-spin {
                    animation: tick-spin 1s cubic-bezier(0.8, 0, 0.2, 1) forwards;
                }

                @keyframes spin-reverse {
                    from { transform: rotate(360deg); }
                    to { transform: rotate(0deg); }
                }
                .animate-spin-reverse {
                    animation: spin-reverse 4s linear infinite;
                }

                /* NUMBER ANIMATIONS */
                @keyframes slide-up-fade {
                    0% { transform: translateY(100%); opacity: 0; }
                    20% { transform: translateY(0); opacity: 1; }
                    80% { transform: scale(1); opacity: 1; }
                    100% { transform: scale(1.1); opacity: 0; }
                }
                .animate-slide-up-fade {
                    animation: slide-up-fade 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }

                @keyframes glitch-shift {
                    0% { transform: translate(0); clip-path: inset(0 0 0 0); }
                    20% { transform: translate(-2px, 2px); clip-path: inset(10% 0 80% 0); }
                    40% { transform: translate(2px, -2px); clip-path: inset(80% 0 10% 0); }
                    60% { transform: translate(-2px, 0); clip-path: inset(40% 0 40% 0); }
                    100% { transform: translate(0); clip-path: inset(0 0 0 0); }
                }
                .animate-glitch-shift {
                    animation: glitch-shift 0.4s steps(5) infinite;
                }

                /* LOGO ANIMATIONS */
                @keyframes reveal-text {
                    0% { transform: translateY(100%); }
                    100% { transform: translateY(0); }
                }
                .animate-reveal-text {
                    animation: reveal-text 1s cubic-bezier(0.23, 1, 0.32, 1) forwards;
                }

                @keyframes slide-in-left {
                    from { transform: translateX(-100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                .animate-slide-in-left { animation: slide-in-left 0.8s ease-out 0.5s forwards; opacity: 0; }

                @keyframes slide-in-right {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                .animate-slide-in-right { animation: slide-in-right 0.8s ease-out 0.5s forwards; opacity: 0; }

                @keyframes fade-in {
                    from { opacity: 0; letter-spacing: 1em; }
                    to { opacity: 1; letter-spacing: 0.5em; }
                }
                .animate-fade-in { animation: fade-in 1s ease-out 0.3s forwards; opacity: 0; }

                /* SCREEN FLASH */
                @keyframes flash {
                    0% { opacity: 0; }
                    5% { opacity: 0.3; }
                    10% { opacity: 0; }
                }
                .animate-flash {
                    animation: flash 1s linear infinite;
                }
            `}</style>
        </div>
    );
};