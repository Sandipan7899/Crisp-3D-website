import React, { useEffect, useRef, useState } from 'react';
import { FLAVORS } from '../data/flavors.js';

export default function Navbar({
  activeSection,
  activeFlavorIndex,
  accentColor,
  isLightTheme,
  bagCount,
  bumpTick,
  onSelectFlavor,
  onAddToBag,
  onOpenBag,
}) {
  const [bumping, setBumping] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (bumpTick === 0) return;
    setBumping(false);
    const id = requestAnimationFrame(() => setBumping(true));
    const timer = setTimeout(() => setBumping(false), 400);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(timer);
    };
  }, [bumpTick]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onDocClick);
    return () => document.removeEventListener('pointerdown', onDocClick);
  }, []);

  const currentFlavor = FLAVORS[activeFlavorIndex] || FLAVORS[1];
  const shortFlavorName =
    currentFlavor.word.charAt(0) + currentFlavor.word.slice(1).toLowerCase();

  const navItems = [
    { href: '#bite', label: 'Home', active: activeSection === 0 },
    { href: '#salted', label: 'Flavors', active: activeSection >= 1 && activeSection <= 3 },
    { href: '#buy', label: 'Shop', active: activeSection === 4 },
    { href: '#about', label: 'About', active: activeSection === 5 },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? isLightTheme
            ? 'bg-white/65 backdrop-blur-xl border-b border-[#131110]/10 shadow-[0_6px_24px_rgba(19,17,16,0.04)]'
            : 'bg-black/25 backdrop-blur-xl border-b border-white/10'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto h-[68px] px-4 sm:px-7 lg:px-12 grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-3">
        {/* LEFT — Brand wordmark + hairline + compact active flavor selector */}
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#bite"
            aria-label="crisp. home"
            className={`font-sans font-extrabold text-[26px] leading-none tracking-[-0.045em] inline-flex items-baseline transition-colors duration-300 shrink-0 ${
              isLightTheme ? 'text-[#131110]' : 'text-[#f6f1e6]'
            }`}
          >
            crisp
            <span
              className="transition-colors duration-500"
              style={{ color: isLightTheme ? currentFlavor.biteText : accentColor }}
            >
              .
            </span>
          </a>

          <span
            className={`hidden sm:block h-4 w-px shrink-0 transition-colors ${
              isLightTheme ? 'bg-[#131110]/15' : 'bg-white/20'
            }`}
            aria-hidden="true"
          />

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={`Select flavor, currently ${currentFlavor.name}`}
              className={`inline-flex items-center gap-2 h-8 px-3 rounded-full border text-[12px] font-semibold tracking-[-0.01em] transition-all duration-200 cursor-pointer shrink-0 ${
                isLightTheme
                  ? 'bg-white/80 hover:bg-white border-[#131110]/15 text-[#131110]'
                  : 'bg-white/10 hover:bg-white/15 border-white/20 text-[#f6f1e6]'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 transition-colors duration-300"
                style={{ backgroundColor: currentFlavor.packTop }}
              />
              <span className="hidden sm:inline">{shortFlavorName}</span>
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`opacity-60 transition-transform duration-200 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {menuOpen && (
              <div
                className={`absolute left-0 top-[calc(100%+10px)] w-[224px] rounded-2xl p-1.5 border backdrop-blur-2xl shadow-[0_20px_48px_rgba(0,0,0,0.18)] ${
                  isLightTheme
                    ? 'bg-white/95 border-[#131110]/10 text-[#131110]'
                    : 'bg-[#171412]/95 border-white/15 text-[#f6f1e6]'
                }`}
              >
                <div
                  className={`px-3 pt-1.5 pb-1 text-[10px] font-bold tracking-[0.14em] uppercase ${
                    isLightTheme ? 'text-[#131110]/45' : 'text-white/45'
                  }`}
                >
                  Choose Flavor
                </div>
                {FLAVORS.map((f) => {
                  const isActive = f.index === activeFlavorIndex;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        if (onSelectFlavor) onSelectFlavor(f.index);
                        setMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isLightTheme
                          ? isActive
                            ? 'bg-[#131110]/5'
                            : 'hover:bg-[#131110]/5'
                          : isActive
                            ? 'bg-white/15'
                            : 'hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 ring-2 ring-black/5"
                        style={{
                          background: `linear-gradient(145deg, ${f.packTop}, ${f.packBottom})`,
                        }}
                      />
                      <span className="flex-1 min-w-0">
                        <span className="block text-[12.5px] font-semibold leading-tight">
                          {f.name}
                        </span>
                        <span
                          className={`block text-[10.5px] leading-tight mt-0.5 ${
                            isLightTheme ? 'text-[#131110]/50' : 'text-white/50'
                          }`}
                        >
                          {f.origin} · {f.spice}
                        </span>
                      </span>
                      {isActive && (
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="shrink-0 opacity-80"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* CENTER — Clean, balanced 4-link capsule */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-0.5 p-1 h-10 rounded-full border transition-all duration-300 ${
            isLightTheme
              ? 'bg-[#131110]/5 border-[#131110]/10'
              : 'bg-white/10 border-white/15'
          }`}
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`h-8 px-4 inline-flex items-center rounded-full text-[12.5px] font-semibold tracking-[-0.01em] transition-all duration-200 whitespace-nowrap ${
                isLightTheme
                  ? item.active
                    ? 'bg-white text-[#131110] shadow-[0_2px_8px_rgba(19,17,16,0.08)]'
                    : 'text-[#131110]/65 hover:text-[#131110]'
                  : item.active
                    ? 'bg-[#f6f1e6] text-[#131110]'
                    : 'text-[#f6f1e6]/75 hover:text-white'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* RIGHT — Minimal circular Bag icon w/ live badge */}
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag (${bagCount} items)`}
            className={`relative w-10 h-10 rounded-full border inline-flex items-center justify-center transition-all duration-200 hover:-translate-y-px cursor-pointer shrink-0 ${
              isLightTheme
                ? 'bg-white/85 hover:bg-white text-[#131110] border-[#131110]/15 hover:border-[#131110]/35'
                : 'bg-white/10 hover:bg-white/20 text-[#f6f1e6] border-white/20'
            } ${bumping ? 'bag-bump' : ''}`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span
              style={
                bagCount > 0
                  ? { backgroundColor: isLightTheme ? currentFlavor.biteText : accentColor }
                  : undefined
              }
              className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center leading-none transition-all duration-200 ${
                bagCount > 0
                  ? 'text-white shadow-sm scale-100'
                  : isLightTheme
                    ? 'bg-[#131110]/10 text-[#131110]/60 scale-95'
                    : 'bg-white/20 text-white scale-95'
              }`}
            >
              {bagCount}
            </span>
          </button>

          {/* Compact mobile nav trigger (< md) */}
          <button
            type="button"
            onClick={() => setMobileNavOpen((o) => !o)}
            aria-expanded={mobileNavOpen}
            aria-label="Toggle navigation menu"
            className={`md:hidden w-10 h-10 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              isLightTheme
                ? 'bg-white/85 border-[#131110]/15 text-[#131110]'
                : 'bg-white/10 border-white/20 text-[#f6f1e6]'
            }`}
          >
            {mobileNavOpen ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="4" y1="8" x2="20" y2="8" />
                <line x1="4" y1="16" x2="20" y2="16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileNavOpen && (
        <div
          className={`md:hidden mx-4 mb-3 p-2 rounded-2xl border backdrop-blur-2xl shadow-[0_20px_48px_rgba(0,0,0,0.18)] ${
            isLightTheme
              ? 'bg-white/95 border-[#131110]/10 text-[#131110]'
              : 'bg-[#171412]/95 border-white/15 text-[#f6f1e6]'
          }`}
        >
          <div className="grid grid-cols-2 gap-1 mb-2">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-[13.5px] font-semibold transition-colors ${
                  isLightTheme
                    ? item.active
                      ? 'bg-[#131110]/10 text-[#131110]'
                      : 'text-[#131110]/70 hover:bg-[#131110]/5'
                    : item.active
                      ? 'bg-white/15 text-white'
                      : 'text-white/75 hover:bg-white/10'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (onAddToBag) onAddToBag(currentFlavor.index);
              setMobileNavOpen(false);
            }}
            className={`w-full h-10 rounded-xl text-[13px] font-semibold cursor-pointer ${
              isLightTheme ? 'bg-[#131110] text-white' : 'bg-[#f6f1e6] text-[#131110]'
            }`}
          >
            Order {currentFlavor.name} · ₹{currentFlavor.price}
          </button>
        </div>
      )}
    </header>
  );
}
