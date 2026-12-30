import React, { useState } from 'react';
import { FLAVORS, FREE_SHIP_THRESHOLD } from '../data/flavors.js';

const TRIO_PRICE = 135; // Save ₹15 vs 3 × ₹50
const SHARE_MULTIPLIER = 2;
const SHARE_PRICE = 99; // 130g Share Pack

export default function PackConfigurator({
  selection,
  packSize,
  isFlipped,
  cartSubtotal,
  onSelect,
  onSelectSize,
  onToggleFlip,
  onAddConfigured,
}) {
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const isTrio = selection === 'trio';
  const activeFlavor = isTrio ? FLAVORS[1] : FLAVORS[selection] || FLAVORS[1];
  const accentColor = isTrio ? '#14764a' : activeFlavor.biteText;

  const isShare = !isTrio && packSize === 'share';
  const unitPrice = isTrio ? TRIO_PRICE : isShare ? SHARE_PRICE : activeFlavor.price;
  const weightLabel = isTrio ? '3 × 52 g' : isShare ? '130 g' : activeFlavor.weight;
  const saveAmount = isTrio ? 15 * qty : isShare ? 26 * qty : 0;
  const totalPrice = unitPrice * qty;

  const title = isTrio ? 'PARTY TRIO' : activeFlavor.name.toUpperCase();
  const description = isTrio
    ? 'All three regional kettle-cooked favourites together in one crunch box — Classic Salted, Magic Masala, and Cream & Onion.'
    : activeFlavor.story;

  const handleAdd = () => {
    const item = isTrio
      ? {
          key: 'trio-156',
          flavorIndex: 1,
          title: 'Party Trio (All 3)',
          subtitle: '3 × 52 g · Salted, Masala & Onion',
          price: TRIO_PRICE,
          weight: '156 g',
          qty,
          isTrio: true,
        }
      : {
          key: `${activeFlavor.id}-${isShare ? '130' : '52'}`,
          flavorIndex: activeFlavor.index,
          title: activeFlavor.name,
          subtitle: isShare ? '130 g Share Pack' : '52 g Foil Pack',
          price: unitPrice,
          weight: weightLabel,
          qty,
          isTrio: false,
        };

    onAddConfigured(item);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  const freeShipRemaining = Math.max(0, FREE_SHIP_THRESHOLD - (cartSubtotal + totalPrice));

  return (
    <section
      id="buy"
      className="relative min-h-screen w-full flex flex-col justify-end lg:justify-center px-4 sm:px-8 lg:px-14 pt-24 pb-14 lg:py-24"
    >
      <div className="w-full max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,480px)] items-center gap-6 lg:gap-10">
        {/* LEFT COLUMN — Open stage where the live 3D bag (or 3-bag Trio fan!) floats */}
        <div className="h-[290px] sm:h-[340px] lg:h-[520px] flex items-end justify-center pointer-events-none">
          {!isTrio && (
            <button
              type="button"
              onClick={onToggleFlip}
              className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 hover:bg-white border border-[#131110]/15 backdrop-blur-md text-[12px] font-semibold text-[#131110] shadow-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer mb-2 lg:mb-0"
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
              >
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              <span>{isFlipped ? 'Show Front' : 'Inspect Nutrition Label'}</span>
            </button>
          )}
        </div>

        {/* RIGHT COLUMN — Elevated Studio Configurator Card */}
        <article className="pointer-events-auto w-full max-w-[490px] mx-auto lg:mx-0 bg-white/95 backdrop-blur-2xl rounded-[30px] border border-[#131110]/10 p-5 sm:p-7 shadow-[0_32px_80px_rgba(19,17,16,0.11)] select-text">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.15em] uppercase mb-5">
            <span style={{ color: accentColor }}>04</span>
            <span className="w-7 h-px bg-[#131110]/20 inline-block" />
            <span className="text-[#131110]/65">MAKE IT YOURS</span>
          </div>

          {/* 4-Tile Interactive Flavour + Trio Selector */}
          <div className="grid grid-cols-4 gap-2 mb-5">
            {FLAVORS.map((f) => {
              const selected = !isTrio && selection === f.index;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onSelect(f.index)}
                  style={selected ? { borderColor: f.biteText } : undefined}
                  className={`group flex flex-col items-center gap-1.5 px-1.5 py-2.5 rounded-2xl border-[1.5px] transition-all duration-200 cursor-pointer ${
                    selected
                      ? 'bg-[#faf8f4] shadow-sm'
                      : 'bg-white border-[#131110]/10 hover:border-[#131110]/30'
                  }`}
                >
                  <span
                    className="w-7 h-9 rounded-[4px] flex items-center justify-center shadow-sm relative overflow-hidden"
                    style={{
                      background: `linear-gradient(155deg, ${f.packTop}, ${f.packBottom})`,
                    }}
                  >
                    <span className="font-display text-[6.5px] text-white lowercase tracking-wide">
                      crisp.
                    </span>
                  </span>
                  <span className="text-center leading-tight">
                    <span className="block text-[11.5px] font-bold text-[#131110]">
                      {f.word.charAt(0) + f.word.slice(1).toLowerCase()}
                    </span>
                    <span className="block text-[10px] font-medium text-[#131110]/50">
                      ₹{f.price}
                    </span>
                  </span>
                </button>
              );
            })}

            {/* Party Trio (All 3 Packs) tile */}
            <button
              type="button"
              onClick={() => onSelect('trio')}
              style={isTrio ? { borderColor: '#131110' } : undefined}
              className={`relative flex flex-col items-center gap-1.5 px-1.5 py-2.5 rounded-2xl border-[1.5px] transition-all duration-200 cursor-pointer ${
                isTrio
                  ? 'bg-[#faf8f4] shadow-sm'
                  : 'bg-white border-[#131110]/10 hover:border-[#131110]/30'
              }`}
            >
              <span className="absolute -top-2 right-1 text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#14764a] text-white">
                Save
              </span>
              <span className="w-9 h-9 flex items-center justify-center relative">
                <span
                  className="w-4 h-6 rounded-[3px] absolute left-0 -rotate-12 shadow-sm"
                  style={{ background: 'linear-gradient(155deg,#1746b8,#0b2468)' }}
                />
                <span
                  className="w-4 h-6 rounded-[3px] absolute right-0 rotate-12 shadow-sm"
                  style={{ background: 'linear-gradient(155deg,#14764a,#07402a)' }}
                />
                <span
                  className="w-[18px] h-7 rounded-[3px] relative z-10 shadow-md"
                  style={{ background: 'linear-gradient(155deg,#c4161c,#6d070b)' }}
                />
              </span>
              <span className="text-center leading-tight">
                <span className="block text-[11.5px] font-bold text-[#131110]">All 3</span>
                <span className="block text-[10px] font-medium text-[#131110]/50">
                  ₹{TRIO_PRICE}
                </span>
              </span>
            </button>
          </div>

          {/* Product Headline & Description */}
          <h2 className="font-sans font-bold uppercase text-[#131110] text-[30px] sm:text-[34px] leading-none tracking-[-0.03em] mb-2">
            {title}
            <span style={{ color: accentColor }}>.</span>
          </h2>
          <p className="text-[13.5px] leading-[1.52] text-[#4c453e] mb-4">{description}</p>

          {/* Compact Nutrition & Origin Meta Row */}
          <div className="flex flex-wrap items-center gap-2 pb-4 mb-4 border-b border-[#131110]/10 text-[11.5px] font-semibold text-[#2e2924]">
            {isTrio ? (
              <>
                <span className="px-2.5 py-1 rounded-full bg-[#131110]/5">Punjab · Guntur · Nashik</span>
                <span className="px-2.5 py-1 rounded-full bg-[#131110]/5">0g Trans Fat</span>
                <span className="px-2.5 py-1 rounded-full bg-[#14764a]/10 text-[#14764a]">
                  3 Packs Included
                </span>
              </>
            ) : (
              <>
                <span className="px-2.5 py-1 rounded-full bg-[#131110]/5">{activeFlavor.origin}</span>
                <span className="px-2.5 py-1 rounded-full bg-[#131110]/5">{activeFlavor.cut}</span>
                <span className="px-2.5 py-1 rounded-full bg-[#131110]/5 inline-flex items-center gap-1">
                  {[1, 2, 3].map((lvl) => (
                    <i
                      key={lvl}
                      className={`w-1.5 h-1.5 rounded-full inline-block ${
                        lvl <= activeFlavor.heatLevel ? 'bg-[#d8431f]' : 'bg-[#131110]/15'
                      }`}
                    />
                  ))}
                  {activeFlavor.spice}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#131110]/5">
                  {activeFlavor.nutritionHighlight.split(' · ')[0]}
                </span>
              </>
            )}
          </div>

          {/* Live Price & Weight */}
          <div className="flex items-baseline gap-2.5 mb-4">
            <strong className="text-[32px] font-bold tracking-[-0.02em] leading-none text-[#131110]">
              ₹{totalPrice}
            </strong>
            <span className="text-[13.5px] font-medium text-[#131110]/55">
              {qty > 1 ? `${qty} × ${weightLabel}` : weightLabel}
            </span>
            {saveAmount > 0 && (
              <span className="ml-auto text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#14764a]/10 text-[#14764a]">
                Save ₹{saveAmount}
              </span>
            )}
          </div>

          {/* Pack Size Selector (Single 52g vs Share 130g; Trio locks to 3 × 52g) */}
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <button
              type="button"
              disabled={isTrio}
              onClick={() => onSelectSize('single')}
              className={`text-left px-3.5 py-2.5 rounded-2xl border-[1.5px] transition-all duration-200 ${
                isTrio
                  ? 'bg-[#faf8f4] border-[#131110] cursor-default'
                  : packSize === 'single'
                    ? 'bg-white border-[#131110] shadow-sm cursor-pointer'
                    : 'bg-white border-[#131110]/15 hover:border-[#131110]/40 cursor-pointer'
              }`}
            >
              <span className="block text-[13px] font-bold text-[#131110]">
                {isTrio ? '3 × 52 g Box' : 'Single · 52 g'}
              </span>
              <span className="block text-[11px] text-[#131110]/55">
                {isTrio ? 'All 3 flavours inside' : 'Solo kettle crunch'}
              </span>
            </button>

            <button
              type="button"
              disabled={isTrio}
              onClick={() => onSelectSize('share')}
              className={`text-left px-3.5 py-2.5 rounded-2xl border-[1.5px] transition-all duration-200 ${
                isTrio
                  ? 'bg-[#131110]/5 border-[#131110]/10 opacity-50 cursor-not-allowed'
                  : packSize === 'share'
                    ? 'bg-white border-[#131110] shadow-sm cursor-pointer'
                    : 'bg-white border-[#131110]/15 hover:border-[#131110]/40 cursor-pointer'
              }`}
            >
              <span className="flex items-center gap-1.5 text-[13px] font-bold text-[#131110]">
                Share · 130 g
                {!isTrio && (
                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#f2b705]/25 text-[#8a6000]">
                    {SHARE_MULTIPLIER}.5x
                  </span>
                )}
              </span>
              <span className="block text-[11px] text-[#131110]/55">Bigger pack · ₹99</span>
            </button>
          </div>

          {/* Quantity Stepper + Tactile Toggle Pill Add-to-Bag CTA */}
          <div className="flex items-center gap-2.5 mb-3.5">
            <div className="inline-flex items-center justify-between h-12 px-2 rounded-full border border-[#131110]/20 bg-white min-w-[104px]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-8 h-8 rounded-full hover:bg-[#131110]/5 text-[#131110] text-lg font-medium flex items-center justify-center cursor-pointer"
              >
                −
              </button>
              <span className="text-[14px] font-bold text-[#131110] min-w-[20px] text-center">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="w-8 h-8 rounded-full hover:bg-[#131110]/5 text-[#131110] text-lg font-medium flex items-center justify-center cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="group relative flex-1 h-12 rounded-full bg-[#131110] hover:bg-[#2a2521] text-white px-2 pr-5 flex items-center gap-3 shadow-[0_12px_28px_rgba(19,17,16,0.2)] transition-all duration-200 active:scale-[0.98] cursor-pointer overflow-hidden"
            >
              {/* Signature sliding white toggle knob */}
              <span className="w-8 h-8 rounded-full bg-white shrink-0 flex items-center justify-center transition-transform duration-300 ease-out group-hover:translate-x-1">
                {justAdded ? (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#14764a"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <span
                    className="w-2.5 h-2.5 rounded-full transition-colors"
                    style={{ backgroundColor: accentColor }}
                  />
                )}
              </span>
              <span className="flex-1 text-center text-[13.5px] font-semibold whitespace-nowrap">
                {justAdded ? 'Added to bag!' : `Add to bag · ₹${totalPrice}`}
              </span>
            </button>
          </div>

          {/* Trust & Live Free Shipping Footer Line */}
          <div className="flex items-center justify-center gap-2 text-[11.5px] text-[#131110]/55 text-center">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                freeShipRemaining === 0 ? 'bg-[#14764a]' : 'bg-[#f2b705]'
              }`}
            />
            <span>
              {freeShipRemaining === 0
                ? 'Free express shipping unlocked · PACKED 30.12.26'
                : `Small-batch foil · Add ₹${freeShipRemaining} more for free delivery`}
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}
