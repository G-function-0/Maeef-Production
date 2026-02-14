import React, { useState } from 'react';
import { Logo } from './Logo';

interface NavigationProps {
  activeSection: string;
}

export const Navigation: React.FC<NavigationProps> = ({ activeSection }) => {
  const [isOpen, setIsOpen] = useState(false);

  // 'About' now points to the 'story' section (Section 2)
  const navItems = [
    { id: 'story', label: 'About' },
  ];

  return (
    <>
      {/* HEADER: Z-Index 200 to stay above Overlay (Z-150) */}
      <header className="fixed top-0 left-0 w-full px-8 py-6 md:px-16 md:py-10 z-[200] flex justify-between items-center text-white pointer-events-none transition-opacity duration-500">
        
        {/* LEFT: BRANDING */}
        <a href="#" className="pointer-events-auto flex items-center gap-4 group">
           <div className="w-8 h-8 md:w-10 md:h-10 text-white transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:rotate-90">
              <Logo />
           </div>
           <div className="flex flex-col">
              <span className={`font-bold text-lg md:text-xl tracking-[0.3em] leading-none transition-colors duration-300 ${isOpen ? 'text-maeef-brightRed' : 'text-white'}`}>MAEEF</span>
              <span className="text-[0.5rem] md:text-[0.6rem] font-mono tracking-widest opacity-60 group-hover:text-maeef-brightRed transition-colors">
                STUDIO
              </span>
           </div>
        </a>

        {/* RIGHT: NAVIGATION (DESKTOP) */}
        <nav className="hidden md:flex items-center gap-12 pointer-events-auto">
          {navItems.map((item, index) => {
             const isActive = activeSection === item.id;
             return (
               <a 
                 key={item.id} 
                 href={`#section-${item.id}`}
                 className="group relative py-2 flex items-center gap-2"
               >
                 {/* Tech-inspired number prefix */}
                 <span className={`text-[0.65rem] font-mono transition-colors duration-300 ${isActive ? 'text-maeef-brightRed' : 'text-gray-600 group-hover:text-gray-400'}`}>
                   0{index + 1}
                 </span>
                 
                 {/* Label */}
                 <span className={`text-xs font-bold tracking-[0.2em] uppercase transition-colors duration-300
                   ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`}
                 >
                   {item.label}
                 </span>

                 {/* Animated Underline */}
                 <span className={`absolute -bottom-1 left-6 h-[2px] bg-maeef-brightRed transition-all duration-300 ease-out
                   ${isActive ? 'w-[calc(100%-1.5rem)] opacity-100' : 'w-0 opacity-0 group-hover:w-[calc(100%-1.5rem)] group-hover:opacity-50'}`} 
                 />
               </a>
             );
          })}
          
          {/* Call to Action Button - Acts as Contact Link */}
          <a 
            href="#section-contact"
            className="ml-8 px-6 py-2 border border-white/20 hover:border-maeef-brightRed hover:bg-maeef-brightRed/10 text-xs font-bold tracking-widest uppercase transition-all duration-300 text-white no-underline flex items-center justify-center"
          >
              Let's Talk
          </a>
        </nav>

        {/* MOBILE HAMBURGER / CLOSE BUTTON */}
        <button 
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden pointer-events-auto group flex flex-col items-end justify-center gap-1.5 p-2"
            aria-label="Toggle Menu"
        >
            <span className={`h-[2px] bg-white transition-all duration-300 origin-right ${isOpen ? 'w-6 -rotate-45 bg-maeef-brightRed' : 'w-8 group-hover:bg-maeef-brightRed'}`} />
            <span className={`h-[2px] bg-white transition-all duration-300 origin-right ${isOpen ? 'w-6 rotate-45 bg-maeef-brightRed' : 'w-5 group-hover:w-8'}`} />
        </button>

      </header>

      {/* MOBILE MENU OVERLAY - Z-Index 150 */}
      <div className={`fixed inset-0 z-[150] md:hidden transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none delay-200'}`}>
          
          {/* Background with Red/Dark Theme and Slide Effect */}
          <div className={`absolute inset-0 bg-[#050505] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] origin-top ${isOpen ? 'scale-y-100' : 'scale-y-0'}`}>
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-maeef-red/20 rounded-full blur-[120px] pointer-events-none opacity-50" />
              <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-maeef-brightRed/10 rounded-full blur-[100px] pointer-events-none opacity-50" />
              
              {/* Large Watermark */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[25vh] font-black text-white/[0.03] pointer-events-none whitespace-nowrap rotate-90 md:rotate-0 select-none">
                  MAEEF
              </div>
          </div>

          {/* Content Container */}
          <nav className={`relative h-full flex flex-col justify-center px-10 transition-opacity duration-500 delay-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
             
             {/* Divider Line */}
             <div className="w-16 h-[2px] bg-maeef-brightRed mb-12 shadow-[0_0_10px_rgba(255,31,31,0.8)]" />

             {/* Links */}
             <div className="flex flex-col gap-8">
                 {navItems.map((item, idx) => (
                     <a 
                        key={item.id}
                        href={`#section-${item.id}`}
                        onClick={() => setIsOpen(false)}
                        className="group flex items-baseline gap-4 w-fit"
                     >
                        <span className="text-sm font-mono text-maeef-brightRed opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500 ease-out">
                            0{idx + 1}
                        </span>
                        {/* Text Stroke Effect: Transparent fill with stroke, fills white on hover */}
                        <span 
                            className="text-6xl font-black tracking-tighter text-transparent hover:text-white transition-colors duration-300" 
                            style={{ WebkitTextStroke: '1px rgba(255,255,255,0.4)' }}
                        >
                            {item.label}
                        </span>
                     </a>
                 ))}
                 
                 <a 
                    href="#section-contact"
                    onClick={() => setIsOpen(false)}
                    className="group flex items-baseline gap-4 mt-4 w-fit"
                 >
                    <span className="text-sm font-mono text-maeef-brightRed opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500 ease-out">
                        0{navItems.length + 1}
                    </span>
                    <span className="text-6xl font-black tracking-tighter text-white hover:text-maeef-brightRed transition-colors duration-300">
                        LET'S TALK
                    </span>
                 </a>
             </div>

             {/* Footer Info */}
             <div className="absolute bottom-12 left-10 space-y-4">
                 <p className="text-gray-600 text-[0.6rem] font-mono tracking-[0.2em] uppercase">Connect With Us</p>
                 <div className="flex gap-8 text-sm font-bold text-gray-400">
                     <a href="#" className="hover:text-maeef-brightRed transition-colors">INSTAGRAM</a>
                     <a href="#" className="hover:text-maeef-brightRed transition-colors">TWITTER</a>
                     <a href="#" className="hover:text-maeef-brightRed transition-colors">LINKEDIN</a>
                 </div>
             </div>
          </nav>
      </div>
    </>
  );
};