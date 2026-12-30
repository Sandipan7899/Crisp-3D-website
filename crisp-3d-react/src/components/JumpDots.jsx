import React from 'react';

const DOTS = [
  { id: 'bite', label: 'Home', idx: 0 },
  { id: 'salted', label: 'Salted', idx: 1 },
  { id: 'masala', label: 'Masala', idx: 2 },
  { id: 'onion', label: 'Onion', idx: 3 },
  { id: 'buy', label: 'Shop', idx: 4 },
];

export default function JumpDots({ activeSection, isLightTheme, accentDotColor }) {
  const handleJump = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <aside
      aria-label="Flavour navigation"
      className="fixed right-2.5 sm:right-6 top-1/2 -translate-y-1/2 z-[35] flex flex-col gap-2.5 sm:gap-3 items-end"
    >
      {DOTS.map((dot) => {
        const isActive = activeSection === dot.idx;
        return (
          <button
            key={dot.id}
            type="button"
            onClick={() => handleJump(dot.id)}
            aria-label={dot.label}
            className="group inline-flex items-center gap-2.5 p-1 bg-transparent border-0 cursor-pointer"
          >
            <span
              className={`hidden sm:inline-block text-[11px] font-semibold tracking-[0.08em] uppercase px-2.5 py-1 rounded-full border backdrop-blur-md opacity-0 translate-x-1.5 pointer-events-none transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 whitespace-nowrap ${
                isLightTheme
                  ? 'bg-white/90 border-[#131110]/15 text-[#131110]'
                  : 'bg-[#0e0c0a]/70 border-white/15 text-white'
              }`}
            >
              {dot.label}
            </span>
            <span
              style={
                isLightTheme && isActive
                  ? { backgroundColor: accentDotColor || '#d8431f', borderColor: accentDotColor || '#d8431f' }
                  : undefined
              }
              className={`w-[9px] rounded-full border-[1.5px] transition-all duration-300 ${
                isLightTheme
                  ? isActive
                    ? 'h-[26px] shadow-sm'
                    : 'h-[9px] bg-[#131110]/20 border-[#131110]/25'
                  : isActive
                    ? 'h-[26px] bg-white border-white shadow-[0_2px_10px_rgba(0,0,0,0.22)]'
                    : 'h-[9px] bg-white/45 border-white/75 shadow-[0_2px_10px_rgba(0,0,0,0.22)]'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
