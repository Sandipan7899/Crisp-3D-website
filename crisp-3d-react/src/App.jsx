import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FLAVORS, BITE_STYLE, LINEUP_STYLE } from './data/flavors.js';
import Scene from './three/Scene.jsx';
import Navbar from './components/Navbar.jsx';
import JumpDots from './components/JumpDots.jsx';
import SilkBackdrop from './components/SilkBackdrop.jsx';
import PacketShowcase from './components/PacketShowcase.jsx';
import PackConfigurator from './components/PackConfigurator.jsx';
import AboutSection from './components/AboutSection.jsx';
import BagDrawer from './components/BagDrawer.jsx';
import { playSoftChewSound } from './utils/crunchSound.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const RGB_STOPS = [
  hexToRgb(FLAVORS[0].bg),
  hexToRgb(FLAVORS[1].bg),
  hexToRgb(FLAVORS[2].bg),
  hexToRgb(BITE_STYLE.bg),
  hexToRgb(LINEUP_STYLE.bg),
];

export default function App() {
  // Start on Magic Masala (1) so landing hero opens in the warm peach-orange mockup palette
  const [activeFlavorIndex, setActiveFlavorIndex] = useState(1);
  const [activeSection, setActiveSection] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDimmed, setIsDimmed] = useState(false);
  const [wordState, setWordState] = useState({
    text: FLAVORS[0].word,
    color: FLAVORS[0].wordColor,
    swapping: false,
  });
  const [accentColor, setAccentColor] = useState(FLAVORS[1].biteText);
  const [showDragCue, setShowDragCue] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);
  const [biteSignal, setBiteSignal] = useState(0);
  const [chewSpeed, setChewSpeed] = useState(1.2);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [crunchPopKey, setCrunchPopKey] = useState(0);
  const [showCrunchPop, setShowCrunchPop] = useState(false);

  const [cart, setCart] = useState({});
  const [configSelection, setConfigSelection] = useState(1); // 0 | 1 | 2 | 'trio'
  const [packSize, setPackSize] = useState('single'); // 'single' | 'share'
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [orderConfirmedId, setOrderConfirmedId] = useState(null);
  const [bumpTick, setBumpTick] = useState(0);
  const [toast, setToast] = useState(null);

  const currentWordRef = useRef(FLAVORS[0].word);
  const wordTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const crunchPopTimerRef = useRef(null);

  const SPEED_STEPS = [0.8, 1.2, 1.6, 2.0];
  const cycleChewSpeed = useCallback(() => {
    setChewSpeed((prev) => {
      const idx = SPEED_STEPS.indexOf(prev);
      return SPEED_STEPS[(idx + 1) % SPEED_STEPS.length];
    });
  }, []);

  const handleBitePop = useCallback(() => {
    setCrunchPopKey((k) => k + 1);
    setShowCrunchPop(true);
    clearTimeout(crunchPopTimerRef.current);
    crunchPopTimerRef.current = setTimeout(() => setShowCrunchPop(false), 1080);
  }, []);

  const handleConfigSelect = useCallback((sel) => {
    setConfigSelection(sel);
    motionRef.current.configSelection = sel;
    setIsFlipped(false);
    if (typeof sel === 'number') {
      motionRef.current.activeIndex = sel;
      setActiveFlavorIndex(sel);
    }
  }, []);

  const handleConfigSize = useCallback((size) => {
    setPackSize(size);
    motionRef.current.configSizeScale = size === 'share' ? 1.15 : 1.0;
  }, []);

  const handleSelectFlavor = useCallback(
    (idx) => {
      motionRef.current.activeIndex = idx;
      motionRef.current.configSelection = idx;
      setActiveFlavorIndex(idx);
      setConfigSelection(idx);
      setIsFlipped(false);
      if (activeSection === 0) {
        setBiteSignal((s) => s + 1);
      } else if (activeSection <= 3) {
        const el = document.getElementById(FLAVORS[idx].id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [activeSection]
  );

  // Shared mutable ref read inside R3F useFrame for 60fps zero-rerender motion
  const motionRef = useRef({
    progress: 0,
    biteFocus: 1,
    lineupBlend: 0,
    activeIndex: 1,
    configSelection: 1,
    configSizeScale: 1,
    dragTarget: 0,
    dragAngle: 0,
    flipTarget: 0,
    flipAngle: 0,
    pointerX: 0,
    pointerY: 0,
  });

  const triggerWord = useCallback((nextText, nextColor) => {
    if (nextText === currentWordRef.current) {
      setWordState((prev) => (prev.color === nextColor ? prev : { ...prev, color: nextColor }));
      return;
    }
    currentWordRef.current = nextText;
    clearTimeout(wordTimerRef.current);
    setWordState((prev) => ({ ...prev, swapping: true }));
    wordTimerRef.current = setTimeout(() => {
      setWordState({ text: nextText, color: nextColor, swapping: false });
    }, 150);
  }, []);

  useEffect(() => {
    let rafId = null;

    const updateFromScroll = () => {
      rafId = null;
      const saltedEl = document.getElementById('salted');
      const buyEl = document.getElementById('buy');
      const aboutEl = document.getElementById('about');
      const vh = Math.max(window.innerHeight, 1);
      const sy = window.scrollY || window.pageYOffset || 0;
      const saltedTop = saltedEl ? saltedEl.offsetTop : vh;
      const buyTop = buyEl ? buyEl.offsetTop : saltedTop + vh * 3;
      const aboutTop = aboutEl ? aboutEl.offsetTop : buyTop + vh;

      // Top-down chapter order: 0 (#bite Crunchie hero) -> 1 (#salted) -> 2 (#masala) -> 3 (#onion) -> 4 (#buy)
      let progress;
      if (sy <= saltedTop) {
        progress = sy / Math.max(saltedTop, 1);
      } else if (sy <= buyTop) {
        progress = 1 + ((sy - saltedTop) / Math.max(buyTop - saltedTop, 1)) * 3;
      } else {
        progress = 4;
      }
      progress = clamp(progress, 0, 4);

      const biteFocus = 1 - smoothstep(0.08, 0.58, progress);
      const lineupBlend = smoothstep(3.25, 3.98, progress);
      const belowLineup = smoothstep(aboutTop - vh * 0.82, aboutTop - vh * 0.18, sy);

      motionRef.current.progress = progress;
      motionRef.current.biteFocus = biteFocus;
      motionRef.current.lineupBlend = lineupBlend;

      // Smooth full-page background RGB interpolation across all 5 light-editorial stops
      const biteColor = hexToRgb(FLAVORS[motionRef.current.activeIndex]?.biteBg || BITE_STYLE.bg);
      const buyBg = hexToRgb(FLAVORS[motionRef.current.activeIndex]?.bg || '#f7f8fc');
      const stops = [biteColor, RGB_STOPS[0], RGB_STOPS[1], RGB_STOPS[2], buyBg];
      const seg = Math.min(Math.floor(progress), 3);
      const localT = smoothstep(0.12, 0.88, progress - seg);
      const cA = stops[seg];
      const cB = stops[seg + 1];
      const r = Math.round(lerp(cA[0], cB[0], localT));
      const g = Math.round(lerp(cA[1], cB[1], localT));
      const b = Math.round(lerp(cA[2], cB[2], localT));
      document.body.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;

      const dimmed = belowLineup > 0.55;
      setIsDimmed((prev) => (prev === dimmed ? prev : dimmed));

      if (sy + vh * 0.35 >= aboutTop) {
        setActiveSection(5);
        setAccentColor(FLAVORS[motionRef.current.activeIndex]?.aboutAccent || '#f2b705');
        setShowDragCue(false);
      } else if (progress >= 3.52) {
        setActiveSection(4);
        setAccentColor(FLAVORS[motionRef.current.activeIndex]?.biteText || BITE_STYLE.accent);
        setShowDragCue(false);
      } else if (progress < 0.48) {
        setActiveSection(0);
        setAccentColor(FLAVORS[motionRef.current.activeIndex]?.biteText || BITE_STYLE.accent);
        setShowDragCue(false);
      } else {
        const nextIdx = clamp(Math.round(progress) - 1, 0, 2);
        motionRef.current.activeIndex = nextIdx;
        setActiveFlavorIndex((prev) => (prev === nextIdx ? prev : nextIdx));
        if (motionRef.current.configSelection !== 'trio') {
          motionRef.current.configSelection = nextIdx;
          setConfigSelection((prev) => (prev === 'trio' || prev === nextIdx ? prev : nextIdx));
        }
        setActiveSection(nextIdx + 1);
        const f = FLAVORS[nextIdx];
        triggerWord(f.word, f.wordColor);
        setAccentColor(f.biteText);
        setShowDragCue(progress >= 0.7 && progress < 3.2);
      }
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
      clearTimeout(wordTimerRef.current);
      clearTimeout(toastTimerRef.current);
      clearTimeout(crunchPopTimerRef.current);
    };
  }, [triggerWord]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const handleAddConfigured = useCallback(
    (item) => {
      setOrderConfirmedId(null);
      setCart((prev) => {
        const existing = prev[item.key];
        return {
          ...prev,
          [item.key]: existing
            ? { ...existing, qty: existing.qty + item.qty }
            : item,
        };
      });
      setBumpTick((t) => t + 1);
      showToast(`Added ${item.qty > 1 ? `${item.qty}× ` : ''}${item.title} to bag`);
    },
    [showToast]
  );

  const handleAddToBag = useCallback(
    (flavorIdx) => {
      const f = FLAVORS[flavorIdx];
      handleAddConfigured({
        key: `${f.id}-52`,
        flavorIndex: f.index,
        title: f.name,
        subtitle: '52 g Foil Pack',
        price: f.price,
        weight: f.weight,
        qty: 1,
        isTrio: false,
      });
    },
    [handleAddConfigured]
  );

  const handleInc = useCallback((key) => {
    setCart((prev) => {
      const item = prev[key];
      if (!item) return prev;
      return { ...prev, [key]: { ...item, qty: item.qty + 1 } };
    });
  }, []);

  const handleDec = useCallback((key) => {
    setCart((prev) => {
      const item = prev[key];
      if (!item) return prev;
      if (item.qty <= 1) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return { ...prev, [key]: { ...item, qty: item.qty - 1 } };
    });
  }, []);

  const handleRemove = useCallback((key) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }, []);

  const handleCheckout = useCallback(() => {
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    setOrderConfirmedId(`CRP-0412-${suffix}`);
    setCart({});
  }, []);

  const cartItems = Object.values(cart);
  const bagCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.qty * item.price, 0);
  const activeFlavor = FLAVORS[activeFlavorIndex] || FLAVORS[1];
  const isBiteTheme = activeSection === 0;
  const isConfigTheme = activeSection === 4;
  const isLightTheme = activeSection <= 4;
  const silkMode = isBiteTheme ? 'bite' : isConfigTheme ? 'config' : 'packet';

  return (
    <div className="relative min-h-screen select-none">
      {/* Dark studio vignette & subtle grain only on dark #ingredients footer */}
      <div
        className={`bg-vignette fixed inset-0 pointer-events-none z-0 transition-opacity duration-500 ${isLightTheme ? 'opacity-0' : 'opacity-100'
          }`}
        aria-hidden="true"
      />
      <div
        className={`bg-grain fixed inset-0 pointer-events-none z-[1] transition-opacity duration-500 ${isLightTheme ? 'opacity-0' : 'opacity-100'
          }`}
        aria-hidden="true"
      />

      {/* Unified Silk Ribbon Studio Backdrops across #bite + #salted + #masala + #onion + #buy */}
      <SilkBackdrop
        flavor={activeFlavor}
        isActive={isLightTheme}
        mode={silkMode}
      />

      {/* Giant fixed background display word (hidden on light editorial chapters) */}
      <div
        className="fixed inset-0 flex items-center justify-center pointer-events-none z-[2] overflow-hidden opacity-0"
        aria-hidden="true"
      >
        <div id="word" style={{ color: wordState.color }}>
          {wordState.text}
        </div>
      </div>

      {/* Dynamic Comic "CRUNCH!" Pop Callout right beside 3D Crunchie on bite */}
      {showCrunchPop && isBiteTheme && (
        <div
          key={crunchPopKey}
          aria-hidden="true"
          style={{ color: activeFlavor.biteText }}
          className="crunch-pop fixed left-[53%] top-[29%] md:top-[32%] z-[15] pointer-events-none font-display text-[36px] sm:text-[46px] leading-none tracking-[0.02em] uppercase drop-shadow-[0_4px_10px_rgba(255,255,255,0.65)]"
        >
          <span>CRUNCH!</span>
          <svg
            width="42"
            height="22"
            viewBox="0 0 42 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="block ml-auto -mt-0.5"
          >
            <line x1="6" y1="4" x2="18" y2="18" />
            <line x1="20" y1="2" x2="26" y2="17" />
            <line x1="34" y1="4" x2="34" y2="16" />
          </svg>
        </div>
      )}

      {/* Fixed full-screen R3F 3D Scene */}
      <Scene
        activeFlavorIndex={activeFlavorIndex}
        isFlipped={isFlipped}
        isDimmed={isDimmed}
        motionRef={motionRef}
        biteSignal={biteSignal}
        chewSpeed={chewSpeed}
        soundEnabled={soundEnabled}
        onBitePop={handleBitePop}
        onTriggerBite={() => setBiteSignal((s) => s + 1)}
        onFirstDrag={() => setHasDragged(true)}
      />

      {/* Adaptive Minimal Fixed Navbar (mode. editorial light top bar across #bite + packet chapters) */}
      <Navbar
        activeSection={activeSection}
        activeFlavorIndex={activeFlavorIndex}
        accentColor={accentColor}
        isLightTheme={isLightTheme}
        bagCount={bagCount}
        bumpTick={bumpTick}
        onSelectFlavor={handleSelectFlavor}
        onAddToBag={handleAddToBag}
        onOpenBag={() => setDrawerOpen(true)}
      />

      {/* Right-edge Jump Dots */}
      <JumpDots
        activeSection={activeSection}
        isLightTheme={isLightTheme}
        accentDotColor={activeFlavor.biteText}
      />

      {/* Subtle Drag Hint */}
      <div
        aria-hidden="true"
        className={`hidden md:inline-flex fixed bottom-6 left-1/2 -translate-x-1/2 z-[25] items-center gap-2 px-3.5 py-[7px] rounded-full border backdrop-blur-md text-[11px] font-medium tracking-[0.06em] uppercase pointer-events-none transition-all duration-300 ${isLightTheme
          ? 'bg-white/75 border-[#131110]/15 text-[#2d2722]'
          : 'bg-[#0f0d0b]/55 border-white/[0.14] text-white/85'
          } ${showDragCue && !hasDragged ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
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
        >
          <polyline points="8 7 3 12 8 17" />
          <polyline points="16 7 21 12 16 17" />
        </svg>
        <span>Drag to spin · Scroll to switch</span>
      </div>

      {/* Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed top-[76px] left-1/2 -translate-x-1/2 z-[80] bg-[#0e0c0a]/90 border border-white/20 backdrop-blur-xl text-white text-[13px] font-semibold px-[18px] py-2.5 rounded-full shadow-[0_14px_34px_rgba(0,0,0,0.32)] pointer-events-none transition-all duration-200 whitespace-nowrap ${toast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
          }`}
      >
        {toast}
      </div>

      {/* Main Scroll Chapters — #bite Crunchie Hero leads as the top landing page */}
      <main className="relative z-10 pointer-events-none">
        {/* Chapter 1 (Landing): Restructured, balanced Hero Section featuring 3D Crunchie */}
        <section
          id="bite"
          className="relative min-h-screen w-full flex flex-col justify-end md:justify-center px-5 sm:px-9 lg:px-14 pt-24 pb-20 md:pb-20"
        >
          <div className="w-full max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-[minmax(0,560px)_1fr] items-center">
            <div className="pointer-events-auto select-text">
              {/* Clean minimal chapter eyebrow (consistent with PacketShowcase!) */}
              <div className="inline-flex items-center gap-3 text-[11.5px] font-bold tracking-[0.15em] uppercase mb-5">
                <span style={{ color: activeFlavor.biteText }}>01</span>
                <span className="w-7 h-px bg-[#131110]/25 inline-block" />
                <span className="text-[#131110]/65">THE CRUNCH MOMENT</span>
              </div>

              <h1 className="font-sans font-extrabold uppercase text-[#131110] text-[40px] sm:text-[54px] lg:text-[66px] leading-[0.94] tracking-[-0.04em] mb-4 sm:mb-5">
                CRUNCH IT.
                <br />
                LIVE THE
                <br className="hidden sm:inline lg:hidden" /> MOMENT
                <span style={{ color: activeFlavor.biteText }}>.</span>
              </h1>

              <p className="text-[15.5px] sm:text-[17.5px] leading-[1.58] text-[#453e38] max-w-[440px] mb-7 font-normal">
                {activeFlavor.story}
              </p>

              {/* Primary Dark Pill + Secondary Outlined Pill */}
              <div className="flex flex-wrap items-center gap-3 mb-7">
                <button
                  type="button"
                  onClick={() => setBiteSignal((s) => s + 1)}
                  className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#131110] hover:bg-[#2a2521] text-white text-[14px] font-semibold shadow-[0_12px_28px_rgba(19,17,16,0.2)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer"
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
                    <path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v0" />
                    <path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" />
                    <path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" />
                    <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
                  </svg>
                  <span>Feed Him a Chip</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAddToBag(activeFlavor.index)}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-white/85 hover:bg-white border border-[#131110]/25 hover:border-[#131110]/65 text-[#131110] text-[14px] font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer"
                >
                  <span>Add to Bag</span>
                  <span className="opacity-40">·</span>
                  <span>₹{activeFlavor.price}</span>
                </button>
              </div>

              {/* Clean Grounding Micro-Spec Strip matching editorial poster style */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-5 border-t border-[#131110]/10 max-w-[420px] text-[11.5px] font-semibold tracking-[0.08em] uppercase text-[#131110]/60">
                <span>{activeFlavor.origin}</span>
                <span className="w-1 h-1 rounded-full bg-[#131110]/25" aria-hidden="true" />
                <span>{activeFlavor.cut}</span>
                <span className="w-1 h-1 rounded-full bg-[#131110]/25" aria-hidden="true" />
                <span>0g Trans Fat</span>
              </div>
            </div>

            <div className="hidden md:block h-[420px] pointer-events-none" aria-hidden="true" />
          </div>

          {/* Bottom-left Chewing Speed & Sound pill (fades cleanly out when leaving hero) */}
          <div
            className={`fixed bottom-5 left-5 sm:left-9 lg:left-14 z-[25] inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/80 border border-[#131110]/10 backdrop-blur-md text-[12px] font-medium text-[#2c2621] shadow-sm transition-all duration-300 ${
              isBiteTheme
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="4" y1="21" x2="4" y2="14" />
              <line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" />
              <line x1="20" y1="12" x2="20" y2="3" />
            </svg>
            <button
              type="button"
              onClick={cycleChewSpeed}
              className="hover:underline cursor-pointer"
            >
              Speed: <strong className="font-bold text-[#131110]">{chewSpeed.toFixed(1)}x</strong>
            </button>
            <span className="opacity-35">•</span>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="hover:underline cursor-pointer"
            >
              Sound:{' '}
              <strong className="font-bold text-[#131110]">
                {soundEnabled ? 'ON' : 'OFF'}
              </strong>
            </button>
          </div>

          {/* Bottom-center circular scroll-down chevron (fades cleanly out when leaving hero) */}
          <a
            href="#salted"
            aria-label="Scroll to explore all flavours"
            className={`hidden sm:inline-flex fixed bottom-5 left-1/2 -translate-x-1/2 z-[25] w-10 h-10 rounded-full border border-[#131110]/25 bg-white/80 hover:bg-white hover:border-[#131110]/60 items-center justify-center text-[#131110] transition-all duration-300 hover:translate-y-0.5 shadow-sm ${
              isBiteTheme ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </a>
        </section>

        {/* Flavour Showcase Chapters (#salted, #masala, #onion) — mode. editorial 3-column layout */}
        {FLAVORS.map((flavor) => (
          <PacketShowcase
            key={flavor.id}
            flavor={flavor}
            isFlipped={isFlipped}
            onToggleFlip={() => setIsFlipped((prev) => !prev)}
            onAddToBag={handleAddToBag}
          />
        ))}

        {/* Chapter 5 (#buy): Elevated 3D Pack Configurator ("05 — MAKE IT YOURS") */}
        <PackConfigurator
          selection={configSelection}
          packSize={packSize}
          isFlipped={isFlipped}
          cartSubtotal={cartSubtotal}
          onSelect={handleConfigSelect}
          onSelectSize={handleConfigSize}
          onToggleFlip={() => setIsFlipped((prev) => !prev)}
          onAddConfigured={handleAddConfigured}
        />

        {/* Chapter 6 (#about): Color-shifting Manifesto Poster + Interactive 3-Position Switch + Footer */}
        <AboutSection
          activeFlavorIndex={activeFlavorIndex}
          onSelectFlavor={(idx) => {
            motionRef.current.activeIndex = idx;
            motionRef.current.configSelection = idx;
            setActiveFlavorIndex(idx);
            setConfigSelection(idx);
            if (soundEnabled) playSoftChewSound();
          }}
        />
      </main>

      {/* Slide-over Cart Drawer */}
      <BagDrawer
        isOpen={drawerOpen}
        cart={cart}
        orderConfirmedId={orderConfirmedId}
        onClose={() => setDrawerOpen(false)}
        onInc={handleInc}
        onDec={handleDec}
        onRemove={handleRemove}
        onCheckout={handleCheckout}
        onResetConfirm={() => setOrderConfirmedId(null)}
      />
    </div>
  );
}
