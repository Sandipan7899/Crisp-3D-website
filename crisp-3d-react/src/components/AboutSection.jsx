import React, { useEffect, useRef, useState } from 'react';
import { FLAVORS } from '../data/flavors.js';

const PILLARS = [
  {
    kicker: 'THE POTATO',
    title: 'Farm-Grown Slices',
    body: 'Sourced directly from partner farms in Punjab and washed, sorted, and sliced within hours of harvest for crisp natural starch.',
  },
  {
    kicker: 'THE COOK',
    title: 'Small-Batch Kettle Craft',
    body: 'Hand-tended batches cooked slower at lower temperatures create blistered golden edges and a deeper, louder crunch than continuous fryers.',
  },
  {
    kicker: 'THE SEAL',
    title: 'Zero Trans Fat Freshness',
    body: 'Dusted exclusively with whole ground spices, sea salt, and nitrogen-flushed foil pouches — zero artificial colours or preservatives.',
  },
];

const STATS = [
  { value: '3', label: 'Regional Origins' },
  { value: '0g', label: 'Trans Fat' },
  { value: '100%', label: 'Real Potatoes' },
];

export default function AboutSection({ activeFlavorIndex, onSelectFlavor }) {
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);

  const flavor = FLAVORS[activeFlavorIndex] || FLAVORS[1];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setRevealed(entry.isIntersecting),
      { threshold: 0.16 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cycleFlavor = () => {
    const nextIdx = (activeFlavorIndex + 1) % FLAVORS.length;
    if (onSelectFlavor) onSelectFlavor(nextIdx);
  };

  // Exact responsive 3-position knob placement (works across mobile & desktop)
  const knobPositionStyle =
    activeFlavorIndex === 0
      ? { left: '10px', transform: 'translate(0%, -50%)' }
      : activeFlavorIndex === 1
        ? { left: '50%', transform: 'translate(-50%, -50%)' }
        : { left: 'calc(100% - 10px)', transform: 'translate(-100%, -50%)' };

  return (
    <section
      ref={sectionRef}
      id="about"
      style={{ backgroundColor: flavor.aboutBg }}
      className="relative z-[12] pointer-events-auto min-h-screen w-full text-[#f6f1e6] px-5 sm:px-9 lg:px-14 pt-24 sm:pt-28 pb-10 flex flex-col justify-between overflow-hidden transition-colors duration-700 ease-out select-text"
    >
      {/* Subtle ambient radial glow tied to active flavour accent */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 18% 42%, ${flavor.aboutAccent}24 0%, transparent 55%)`,
          transition: 'background 0.7s ease',
        }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Top Subtle Hairline Metadata Header */}
      <div className="relative z-10 max-w-[1320px] w-full mx-auto">
        <div className="flex items-center justify-between gap-4 pb-10 sm:pb-14 text-[11.5px] font-semibold tracking-[0.18em] uppercase text-[#f6f1e6]/75">
          <span>ABOUT</span>
          <span className="hidden sm:inline-flex items-center gap-2 text-[10.5px] tracking-[0.16em] text-[#f6f1e6]/55">
            <span
              className="w-1.5 h-1.5 rounded-full transition-colors duration-500"
              style={{ backgroundColor: flavor.aboutAccent }}
            />
            PACKED 30.12.26 · LOT 0412
          </span>
          <span>FLIP YOUR CRUNCH</span>
        </div>

        {/* Monumental Two-Column Editorial Poster */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-end gap-12 lg:gap-16 pb-14 sm:pb-20">
          {/* LEFT: Giant crisp. + Interactive 3-Position Switch + Manifesto Headline */}
          <div
            className={`transition-all duration-700 ease-out ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div className="font-sans font-extrabold text-[clamp(74px,13vw,164px)] leading-[0.84] tracking-[-0.045em] text-[#f6f1e6] mb-6 sm:mb-8">
              crisp
              <span
                className="transition-colors duration-500"
                style={{ color: flavor.aboutAccent }}
              >
                .
              </span>
            </div>

            {/* Interactive Oversized 3-Position Flavour Switch */}
            <div className="flex flex-wrap items-center gap-4 mb-7 sm:mb-9">
              <button
                type="button"
                onClick={cycleFlavor}
                aria-label={`Switch active flavour. Currently ${flavor.name}. Click for next flavour.`}
                style={{ backgroundColor: flavor.aboutTrack }}
                className="group relative w-[204px] sm:w-[258px] h-[64px] sm:h-[78px] rounded-full p-2.5 flex items-center cursor-pointer transition-colors duration-500 shadow-[inset_0_4px_14px_rgba(0,0,0,0.45)] border border-white/10"
              >
                {/* Subtle 3-position notch dots */}
                <span className="absolute inset-0 flex items-center justify-between px-8 sm:px-10 pointer-events-none">
                  {FLAVORS.map((f) => (
                    <span
                      key={f.id}
                      className="w-2 h-2 rounded-full bg-white/15"
                    />
                  ))}
                </span>

                {/* Sliding cream tactile knob */}
                <span
                  style={knobPositionStyle}
                  className="absolute top-1/2 z-10 w-[44px] h-[44px] sm:w-[58px] sm:h-[58px] rounded-full bg-[#f6f1e6] shadow-[0_8px_22px_rgba(0,0,0,0.35)] flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                >
                  <span
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full transition-colors duration-500"
                    style={{ backgroundColor: flavor.packTop }}
                  />
                </span>
              </button>

              <div className="text-[11.5px] font-medium text-[#f6f1e6]/65 leading-snug">
                <span className="block uppercase tracking-[0.14em] text-[#f6f1e6]/45 text-[10px]">
                  Click to flip flavour
                </span>
                <strong className="text-[#f6f1e6] font-semibold text-[13.5px]">
                  {flavor.name}
                </strong>
              </div>
            </div>

            <h2 className="font-sans font-extrabold uppercase text-[clamp(40px,6.8vw,86px)] leading-[0.9] tracking-[-0.04em] text-[#f6f1e6]">
              CRUNCH IS
              <br />
              A MOOD
              <span
                className="transition-colors duration-500"
                style={{ color: flavor.aboutTrack }}
              >
                .
              </span>
            </h2>
          </div>

          {/* RIGHT: Editorial Manifesto + Live Stats */}
          <div
            style={{ transitionDelay: '150ms' }}
            className={`transition-all duration-700 ease-out ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <p className="text-[17px] sm:text-[21px] leading-[1.52] text-[#f6f1e6]/90 font-normal mb-9 max-w-[500px]">
              Nobody grabs chips for the same craving twice. Some afternoons call for clean Punjab
              sea salt, late nights crave Guntur heat, and easy evenings belong to Nashik spring
              onion and cool cream. <strong className="font-semibold text-white">crisp.</strong> is
              three small-batch kettle crunches built for every moment — with a flip on every bag
              to remind you the crunch is yours.
            </p>

            {/* Hairline Stat Strip */}
            <div className="grid grid-cols-3 gap-6 border-t border-[#f6f1e6]/15 pt-6 mb-7">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <div
                    className="font-sans font-extrabold text-[28px] sm:text-[36px] leading-none tracking-[-0.03em] mb-1.5 transition-colors duration-500"
                    style={{ color: flavor.aboutAccent }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#f6f1e6]/60">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Quick-Select Flavour Pills + CTA */}
            <div className="flex flex-wrap items-center gap-2">
              {FLAVORS.map((f) => {
                const isSelected = f.index === activeFlavorIndex;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onSelectFlavor && onSelectFlavor(f.index)}
                    className={`text-[12px] font-semibold px-3.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#f6f1e6] text-[#131110] border-[#f6f1e6]'
                        : 'bg-transparent text-[#f6f1e6]/80 border-[#f6f1e6]/25 hover:border-[#f6f1e6]/60 hover:text-white'
                    }`}
                  >
                    {f.name}
                  </button>
                );
              })}
              <a
                href="#buy"
                className="ml-auto inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#f6f1e6] hover:opacity-80 underline underline-offset-4 transition-opacity"
              >
                Shop Packs →
              </a>
            </div>
          </div>
        </div>

        {/* Bottom 3-Column Hairline-Divided Editorial Pillars (THE POTATO / THE COOK / THE SEAL) */}
        <div className="border-t border-[#f6f1e6]/20 pt-9 pb-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {PILLARS.map((pillar, idx) => (
            <article
              key={pillar.kicker}
              style={{ transitionDelay: `${220 + idx * 100}ms` }}
              className={`transition-all duration-700 ease-out ${
                revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              <div
                className="text-[11px] font-bold tracking-[0.18em] uppercase mb-2.5 transition-colors duration-500"
                style={{ color: flavor.aboutAccent }}
              >
                {pillar.kicker}
              </div>
              <h3 className="font-sans font-bold text-[20px] text-[#f6f1e6] tracking-[-0.02em] mb-2">
                {pillar.title}
              </h3>
              <p className="text-[13.5px] leading-[1.6] text-[#f6f1e6]/70">{pillar.body}</p>
            </article>
          ))}
        </div>

        {/* Minimal Footer */}
        <footer className="border-t border-[#f6f1e6]/15 pt-6 flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-[#f6f1e6]/60">
          <div className="font-sans font-extrabold text-[22px] text-[#f6f1e6] tracking-[-0.045em]">
            crisp
            <span
              className="transition-colors duration-500"
              style={{ color: flavor.aboutAccent }}
            >
              .
            </span>
          </div>

          <div className="flex flex-wrap gap-5">
            <a href="#bite" className="text-[#f6f1e6]/75 hover:text-white transition-colors">
              Home
            </a>
            <a href="#salted" className="text-[#f6f1e6]/75 hover:text-white transition-colors">
              Flavors
            </a>
            <a href="#buy" className="text-[#f6f1e6]/75 hover:text-white transition-colors">
              Shop
            </a>
            <a href="#about" className="text-[#f6f1e6]/75 hover:text-white transition-colors">
              About
            </a>
          </div>

          <div className="flex items-center gap-4">
            <span>© 2026 crisp. Foods · Made in India</span>
            <a
              href="#bite"
              aria-label="Back to top"
              className="w-8 h-8 rounded-full border border-[#f6f1e6]/25 hover:border-[#f6f1e6]/70 hover:bg-white/10 inline-flex items-center justify-center text-[#f6f1e6] transition-all"
            >
              ↑
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
