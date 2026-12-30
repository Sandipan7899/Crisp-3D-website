import React from 'react';

export default function InfoCard({ flavor, isFlipped, onToggleFlip, onAddToBag }) {
  return (
    <article className="pointer-events-auto w-full max-w-[440px] md:max-w-[360px] xl:max-w-[392px] bg-[#100e0c]/[0.68] border border-white/[0.16] backdrop-blur-2xl rounded-[22px] p-[18px] sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.08)] select-text">
      <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] uppercase text-white/75 mb-2.5">
        <span
          className="w-2 h-2 rounded-full ring-2 ring-white/25 inline-block"
          style={{ backgroundColor: flavor.packTop }}
        />
        <span>{flavor.eyebrow}</span>
      </div>

      <h2 className="font-display text-[32px] sm:text-[42px] leading-[0.98] tracking-[0.01em] uppercase text-white mb-2.5 font-normal">
        {flavor.name}
      </h2>

      <p className="text-[13px] sm:text-[14px] leading-[1.52] text-[#f7f4ee]/80 mb-3.5 sm:mb-4">
        {flavor.story}
      </p>

      <div className="flex flex-wrap gap-[7px] mb-3.5 sm:mb-[18px]">
        <span className="text-[11.5px] font-semibold text-white/95 bg-white/10 border border-white/[0.14] px-2.5 py-[5px] rounded-full whitespace-nowrap">
          Origin: {flavor.origin}
        </span>
        <span className="text-[11.5px] font-semibold text-white/95 bg-white/10 border border-white/[0.14] px-2.5 py-[5px] rounded-full whitespace-nowrap">
          Cut: {flavor.cut}
        </span>
        <span className="text-[11.5px] font-semibold text-white/95 bg-white/10 border border-white/[0.14] px-2.5 py-[5px] rounded-full whitespace-nowrap">
          Spice: {flavor.spice}
        </span>
        <span className="text-[11.5px] font-semibold text-white/95 bg-white/[0.18] border border-white/[0.28] px-2.5 py-[5px] rounded-full whitespace-nowrap">
          ₹{flavor.price} / {flavor.weight.replace(' ', '')}
        </span>
      </div>

      <div className="flex items-stretch gap-2.5">
        <button
          type="button"
          onClick={onToggleFlip}
          className={`inline-flex items-center justify-center gap-[7px] text-[13px] font-semibold rounded-xl px-3.5 py-[11px] border transition-all duration-200 active:scale-[0.97] whitespace-nowrap cursor-pointer ${
            isFlipped
              ? 'bg-white/25 border-white/55 text-white'
              : 'bg-white/10 hover:bg-white/[0.18] border-white/20 hover:border-white/35 text-white'
          }`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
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
          className="flex-1 inline-flex items-center justify-center text-[13px] font-semibold rounded-xl px-4 py-[11px] bg-white hover:bg-[#f3ede0] text-[#12100d] shadow-[0_8px_20px_rgba(0,0,0,0.2)] transition-all duration-200 hover:-translate-y-px active:scale-[0.97] whitespace-nowrap cursor-pointer"
        >
          Add to Bag — ₹{flavor.price}
        </button>
      </div>
    </article>
  );
}
