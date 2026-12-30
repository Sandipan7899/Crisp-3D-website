import React, { useEffect } from 'react';
import { FLAVORS, FREE_SHIP_THRESHOLD } from '../data/flavors.js';

export default function BagDrawer({
  isOpen,
  cart,
  orderConfirmedId,
  onClose,
  onInc,
  onDec,
  onRemove,
  onCheckout,
  onResetConfirm,
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.classList.toggle('drawer-open', isOpen);
    return () => document.body.classList.remove('drawer-open');
  }, [isOpen]);

  const items = Object.values(cart).filter((item) => item && item.qty > 0);
  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const shipPct = Math.min(100, (subtotal / FREE_SHIP_THRESHOLD) * 100);
  const freeShipUnlocked = subtotal >= FREE_SHIP_THRESHOLD;

  const handleBrowse = () => {
    onClose();
    const buyEl = document.getElementById('buy');
    if (buyEl) buyEl.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-[60] bg-black/60 backdrop-blur-[6px] transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Shopping Bag"
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 bottom-0 z-[70] w-[min(410px,100vw)] bg-[#141210] border-l border-white/[0.12] flex flex-col shadow-[-24px_0_60px_rgba(0,0,0,0.48)] transition-transform duration-300 ease-out select-text ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="px-[22px] py-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="font-display text-[26px] font-normal uppercase tracking-[0.02em] text-white flex items-baseline gap-2">
            Your Bag
            <span className="font-sans text-[13px] font-semibold text-white/55">
              ({totalCount})
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full border border-white/[0.16] bg-white/[0.06] hover:bg-white/[0.16] text-white flex items-center justify-center transition-colors cursor-pointer"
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
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {!orderConfirmedId && (
          <div className="px-[22px] py-3 bg-white/[0.03] border-b border-white/[0.08] text-[12px] text-white/80">
            <span>
              {freeShipUnlocked
                ? 'Free express shipping unlocked'
                : `Add ₹${FREE_SHIP_THRESHOLD - subtotal} more for free express shipping`}
            </span>
            <div className="mt-2 h-1 rounded-full bg-white/[0.12] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${shipPct}%`,
                  backgroundColor: freeShipUnlocked ? '#7ac94f' : '#f2b705',
                }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-[22px] py-[18px] flex flex-col gap-3">
          {orderConfirmedId ? (
            <div className="my-auto px-[18px] py-6 rounded-[18px] bg-[#5c9c3a]/[0.14] border border-[#77c64c]/[0.38] text-center">
              <div className="w-12 h-12 rounded-full bg-[#5c9c3a] text-white inline-flex items-center justify-center mb-3">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h4 className="font-display text-[26px] font-normal uppercase text-white mb-1.5">
                Order Placed (Demo)
              </h4>
              <p className="text-[13.5px] leading-[1.5] text-white/80 mb-3.5">
                Fresh kettle-cooked packs would be dispatched from our partner kitchen within 24
                hours. No payment was charged.
              </p>
              <div className="inline-block text-[12px] font-bold tracking-[0.08em] px-3 py-1.5 rounded-full bg-white/[0.12] text-white mb-[18px]">
                {orderConfirmedId}
              </div>
              <button
                type="button"
                onClick={() => {
                  onResetConfirm();
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center text-[13px] font-semibold rounded-xl px-4 py-[11px] bg-white hover:bg-[#f3ede0] text-[#12100d] cursor-pointer transition-colors"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="my-auto text-center py-6 px-3 text-white/65">
              <h4 className="font-display text-[24px] font-normal text-white uppercase mb-1.5">
                Your bag is empty
              </h4>
              <p className="text-[13.5px] mb-[18px] leading-[1.5]">
                Pick your favourite kettle-cooked crunch or grab the Party Trio to start your box.
              </p>
              <button
                type="button"
                onClick={handleBrowse}
                className="inline-flex items-center justify-center text-[13px] font-semibold rounded-xl px-5 py-[11px] bg-white hover:bg-[#f3ede0] text-[#12100d] cursor-pointer transition-colors"
              >
                Build Your Pack
              </button>
            </div>
          ) : (
            items.map((item) => {
              const flavor = FLAVORS[item.flavorIndex] || FLAVORS[0];
              return (
                <div
                  key={item.key}
                  className="flex gap-3.5 p-3 rounded-2xl bg-white/[0.05] border border-white/[0.09] items-center"
                >
                  {item.isTrio ? (
                    <div className="relative w-[50px] h-[66px] shrink-0 flex items-center justify-center">
                      <span
                        className="w-6 h-9 rounded-[4px] absolute left-0 -rotate-12 border border-white/20 shadow-md"
                        style={{ background: 'linear-gradient(155deg,#1746b8,#0b2468)' }}
                      />
                      <span
                        className="w-6 h-9 rounded-[4px] absolute right-0 rotate-12 border border-white/20 shadow-md"
                        style={{ background: 'linear-gradient(155deg,#14764a,#07402a)' }}
                      />
                      <span
                        className="w-7 h-10 rounded-[4px] relative z-10 border border-white/25 shadow-lg flex items-center justify-center"
                        style={{ background: 'linear-gradient(155deg,#c4161c,#6d070b)' }}
                      >
                        <span className="font-display text-[7px] text-white lowercase">crisp.</span>
                      </span>
                    </div>
                  ) : (
                    <div
                      className="relative w-[50px] h-[66px] rounded-[6px] shrink-0 flex flex-col items-center justify-center overflow-hidden shadow-[0_8px_18px_rgba(0,0,0,0.35)] border border-white/[0.22]"
                      style={{
                        background: `linear-gradient(155deg, ${flavor.packTop}, ${flavor.packBottom})`,
                      }}
                    >
                      <div
                        className="absolute top-0 left-0 right-0 h-1.5"
                        style={{
                          background:
                            'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0 2px, rgba(0,0,0,0.16) 2px 4px)',
                        }}
                      />
                      <span className="font-display text-[11px] tracking-[0.02em] text-white lowercase">
                        crisp.
                      </span>
                      <small className="text-[6.5px] font-bold uppercase tracking-[0.06em] text-white/85 mt-0.5">
                        {flavor.word}
                      </small>
                      <div
                        className="absolute bottom-0 left-0 right-0 h-1.5"
                        style={{
                          background:
                            'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0 2px, rgba(0,0,0,0.16) 2px 4px)',
                        }}
                      />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[14px] text-white mb-0.5">{item.title}</div>
                    <div className="text-[12px] text-white/60 mb-[9px]">
                      {item.subtitle} · ₹{item.price} each
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full bg-white/[0.08] border border-white/[0.14] p-0.5">
                        <button
                          type="button"
                          onClick={() => onDec(item.key)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 rounded-full text-white hover:bg-white/[0.16] text-[15px] leading-none flex items-center justify-center cursor-pointer transition-colors"
                        >
                          −
                        </button>
                        <span className="text-[12.5px] font-bold min-w-[24px] text-center">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onInc(item.key)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 rounded-full text-white hover:bg-white/[0.16] text-[15px] leading-none flex items-center justify-center cursor-pointer transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-[14px] font-bold text-white">
                        ₹{item.qty * item.price}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.key)}
                        aria-label={`Remove ${item.title}`}
                        className="text-[11px] font-semibold text-white/45 hover:text-[#ff7a59] p-1 cursor-pointer transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {!orderConfirmedId && items.length > 0 && (
          <div className="px-[22px] pt-[18px] pb-[22px] border-t border-white/10 bg-white/[0.02]">
            <div className="flex justify-between items-baseline mb-1.5 text-[14px]">
              <span className="text-white/70">Subtotal</span>
              <strong className="text-[22px] font-bold text-white">₹{subtotal}</strong>
            </div>
            <div className="text-[11.5px] text-white/45 mb-3.5">
              All prices inclusive of GST · Demo store checkout
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full inline-flex items-center justify-center text-[13px] font-semibold rounded-xl px-4 py-[11px] bg-white hover:bg-[#f3ede0] text-[#12100d] shadow-[0_8px_20px_rgba(0,0,0,0.2)] transition-all duration-200 hover:-translate-y-px active:scale-[0.97] cursor-pointer"
            >
              Checkout
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
