import React from 'react';
import { FLAVORS } from '../data/flavors.js';

export default function ComparisonGrid({ onAddToBag }) {
  return (
    <section
      id="buy"
      className="relative min-h-screen w-full flex flex-col justify-end px-4 sm:px-7 lg:px-14 pt-[84px] pb-[52px]"
    >
      {/* Dedicated open viewport area where the 3 fanned 3D packs float */}
      <div className="h-[240px] sm:h-[340px] lg:h-[420px] w-full pointer-events-none" />

      <div className="w-full max-w-[1200px] mx-auto">
        <div className="pointer-events-auto flex flex-wrap items-end justify-between gap-4 mb-[18px]">
          <div>
            <div className="text-[11.5px] font-semibold tracking-[0.14em] uppercase text-[#f2b705] mb-2">
              The Full Lineup
            </div>
            <h2 className="font-display text-[32px] sm:text-[44px] lg:text-[52px] leading-[0.95] uppercase font-normal text-white">
              Pick Your Crunch
            </h2>
          </div>
          <p className="text-[14px] text-white/75 max-w-[380px] leading-[1.45]">
            Three regional spice profiles, one small-batch kettle standard. Mix any packs in your
            bag — free delivery over ₹200.
          </p>
        </div>

        <div className="pointer-events-auto grid grid-cols-1 lg:grid-cols-3 gap-4 max-w-[480px] lg:max-w-none mx-auto select-text">
          {FLAVORS.map((f) => (
            <article
              key={f.id}
              className="flex flex-col bg-[#12100e]/[0.82] border border-white/[0.14] hover:border-white/[0.28] backdrop-blur-2xl rounded-[22px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.36)] transition-all duration-200 hover:-translate-y-1"
            >
              <div className="h-[6px] w-full" style={{ background: f.stripe }} />
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-3 mb-3.5">
                  <div>
                    <h3 className="font-display text-[27px] leading-none uppercase font-normal text-white">
                      {f.name}
                    </h3>
                    <div className="text-[12px] text-white/60 mt-1">{f.subtitle}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="block text-[22px] font-bold leading-[1.05] text-white">
                      ₹{f.price}
                    </strong>
                    <span className="text-[11px] text-white/55">incl. taxes</span>
                  </div>
                </div>

                <dl className="border-t border-white/10 mb-[18px]">
                  <div className="flex justify-between items-start gap-3 py-[9px] border-b border-white/[0.08] text-[12.5px] leading-[1.38]">
                    <dt className="text-white/60 shrink-0 font-medium">Origin</dt>
                    <dd className="text-white/95 text-right font-semibold">{f.origin}</dd>
                  </div>
                  <div className="flex justify-between items-start gap-3 py-[9px] border-b border-white/[0.08] text-[12.5px] leading-[1.38]">
                    <dt className="text-white/60 shrink-0 font-medium">Spice Level</dt>
                    <dd className="text-white/95 text-right font-semibold inline-flex items-center">
                      <span className="inline-flex gap-1 mr-1.5" aria-hidden="true">
                        {[1, 2, 3].map((level) => (
                          <i
                            key={level}
                            className={`w-1.5 h-1.5 rounded-full inline-block ${
                              level <= f.heatLevel ? 'bg-[#ff6b3d]' : 'bg-white/20'
                            }`}
                          />
                        ))}
                      </span>
                      {f.spice}
                    </dd>
                  </div>
                  <div className="flex justify-between items-start gap-3 py-[9px] border-b border-white/[0.08] text-[12.5px] leading-[1.38]">
                    <dt className="text-white/60 shrink-0 font-medium">Notes</dt>
                    <dd className="text-white/95 text-right font-semibold">{f.notes}</dd>
                  </div>
                  <div className="flex justify-between items-start gap-3 py-[9px] border-b border-white/[0.08] text-[12.5px] leading-[1.38]">
                    <dt className="text-white/60 shrink-0 font-medium">Nutrition / 100g</dt>
                    <dd className="text-white/95 text-right font-semibold">
                      {f.nutritionHighlight}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => onAddToBag(f.index)}
                  className="mt-auto w-full inline-flex items-center justify-center text-[13px] font-semibold rounded-xl px-4 py-[11px] bg-white hover:bg-[#f3ede0] text-[#12100d] shadow-[0_8px_20px_rgba(0,0,0,0.2)] transition-all duration-200 hover:-translate-y-px active:scale-[0.97] cursor-pointer"
                >
                  Add to Bag
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
