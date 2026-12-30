import React, { useEffect, useRef, useState } from 'react';

export default function PacketShowcase({ flavor, isFlipped, onToggleFlip, onAddToBag }) {
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);

  // Trigger crisp staggered reveal every time user scrolls into this packet chapter
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setRevealed(entry.isIntersecting);
      },
      { threshold: 0.22 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id={flavor.id}
      className="relative min-h-screen w-full flex flex-col justify-end lg:justify-center px-5 sm:px-9 lg:px-14 pt-24 pb-8 lg:py-24"
    >
      <div className="w-full max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,390px)_1fr_minmax(0,260px)] items-center gap-6 lg:gap-4">
        {/* LEFT COLUMN — Minimal editorial headline, description & pill actions */}
        <div
          className={`pointer-events-auto select-text transition-all duration-700 ease-out lg:pr-4 ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
          }`}
        >
          <div className="inline-flex items-center gap-3 text-[11.5px] font-bold tracking-[0.14em] uppercase mb-4">
            <span style={{ color: flavor.biteText }}>{flavor.chapterNum}</span>
            <span className="w-7 h-px bg-[#131110]/30 inline-block" />
            <span className="text-[#131110]/70">{flavor.name.toUpperCase()}</span>
          </div>

          <h2 className="font-sans font-bold uppercase text-[#131110] text-[36px] sm:text-[46px] lg:text-[48px] xl:text-[54px] leading-[0.95] tracking-[-0.035em] mb-4">
            {flavor.headline[0]}
            <br />
            {flavor.headline[1]}
            <br />
            {flavor.headline[2]}
            <span style={{ color: flavor.biteText }}>.</span>
          </h2>

          <p className="text-[14px] sm:text-[15.5px] leading-[1.58] text-[#453e38] max-w-[340px] mb-5 lg:mb-6">
            {flavor.story}
          </p>

          {/* Compact mobile/tablet 2x2 speciality grid (desktop uses right column) */}
          <dl className="grid grid-cols-2 gap-x-5 gap-y-3 border-t border-[#131110]/15 pt-4 mb-5 lg:hidden">
            {flavor.specialties.map((spec, idx) => (
              <div
                key={spec.label}
                style={{ transitionDelay: `${120 + idx * 75}ms` }}
                className={`transition-all duration-500 ease-out ${
                  revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <dt className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#131110]/50 mb-0.5">
                  {spec.label}
                </dt>
                <dd className="font-sans font-bold text-[16px] uppercase tracking-[-0.01em] text-[#131110]">
                  {spec.value}
                  {spec.unit && <span className="text-[12px] ml-0.5">{spec.unit}</span>}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleFlip}
              className={`inline-flex items-center justify-center gap-2 text-[13px] font-semibold rounded-full px-4 py-2.5 border-[1.5px] transition-all duration-200 active:scale-[0.97] whitespace-nowrap cursor-pointer ${
                isFlipped
                  ? 'bg-[#131110]/10 border-[#131110] text-[#131110]'
                  : 'bg-white/75 hover:bg-white border-[#131110]/30 hover:border-[#131110]/70 text-[#131110]'
              }`}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              <span>{isFlipped ? 'Show Front' : 'Inspect Back'}</span>
            </button>

            <button
              type="button"
              onClick={() => onAddToBag(flavor.index)}
              className="inline-flex items-center justify-center text-[13px] font-semibold rounded-full px-5 py-2.5 bg-[#131110] hover:bg-[#2a2521] text-white shadow-[0_10px_24px_rgba(19,17,16,0.18)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] whitespace-nowrap cursor-pointer"
            >
              Add to Bag — ₹{flavor.price}
            </button>
          </div>
        </div>

        {/* CENTER COLUMN — Open stage for the floating 3D pillow-pouch packet */}
        <div className="hidden lg:block h-[420px] pointer-events-none" aria-hidden="true" />

        {/* RIGHT COLUMN — Staggered scroll-revealed speciality stack (matches mode. mockup!) */}
        <dl className="hidden lg:flex flex-col select-text pointer-events-auto lg:mr-8 xl:mr-10">
          {flavor.specialties.map((spec, idx) => (
            <div
              key={spec.label}
              style={{ transitionDelay: `${120 + idx * 105}ms` }}
              className={`relative py-5 first:pt-2 last:pb-2 transition-all duration-700 ease-out ${
                revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              {/* Animated hairline rule wipe between specs */}
              {idx > 0 && (
                <span
                  style={{ transitionDelay: `${90 + idx * 105}ms` }}
                  className={`absolute top-0 left-0 right-0 h-px bg-[#131110]/15 origin-left transition-transform duration-700 ease-out ${
                    revealed ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              )}
              <dt className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#131110]/50 mb-1.5">
                {spec.label}
              </dt>
              <dd className="font-sans font-bold text-[26px] xl:text-[30px] leading-none uppercase tracking-[-0.02em] text-[#131110]">
                {spec.value}
                {spec.unit && (
                  <span className="text-[16px] xl:text-[18px] font-bold ml-0.5 align-baseline">
                    {spec.unit}
                  </span>
                )}
              </dd>
            </div>
          ))}

          {/* Final notes speciality line */}
          <div
            style={{ transitionDelay: '540ms' }}
            className={`relative pt-5 transition-all duration-700 ease-out ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            <span
              style={{ transitionDelay: '510ms' }}
              className={`absolute top-0 left-0 right-0 h-px bg-[#131110]/15 origin-left transition-transform duration-700 ease-out ${
                revealed ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
            <dt className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#131110]/50 mb-1.5">
              NOTES
            </dt>
            <dd className="text-[14px] font-semibold text-[#2d2722] leading-snug">
              {flavor.notes}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
