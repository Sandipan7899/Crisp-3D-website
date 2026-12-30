import React from 'react';

export default function SilkBackdrop({ flavor, isActive, mode = 'bite' }) {
  const gradA = `silk-a-${flavor.id}-${mode}`;
  const gradB = `silk-b-${flavor.id}-${mode}`;
  const gradC = `silk-c-${flavor.id}-${mode}`;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-[1] transition-opacity duration-700 ease-out ${isActive ? 'opacity-100' : 'opacity-0'
        }`}
      style={{ backgroundColor: mode === 'bite' ? flavor.biteBg : flavor.bg }}
    >
      {mode === 'config' ? (
        <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="w-full h-full block">
          <defs>
            <linearGradient id={gradA} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={flavor.biteRibbonB} stopOpacity="0.62" />
              <stop offset="28%" stopColor={flavor.biteRibbonC} stopOpacity="0.48" />
              <stop offset="52%" stopColor="#ffffff" stopOpacity="0.82" />
              <stop offset="76%" stopColor={flavor.biteRibbonB} stopOpacity="0.56" />
              <stop offset="100%" stopColor={flavor.biteRibbonC} stopOpacity="0.46" />
            </linearGradient>
            <linearGradient id={gradB} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={flavor.biteRibbonA} stopOpacity="0.5" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.7" />
              <stop offset="100%" stopColor={flavor.biteRibbonB} stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <ellipse cx="430" cy="400" rx="460" ry="340" fill={flavor.biteRibbonA} opacity="0.24" />
          <path d="M -40 705 C 240 625 560 775 940 705 C 1180 660 1320 620 1480 645 L 1480 920 L -40 920 Z" fill={`url(#${gradA})`} />
          <path d="M -40 742 C 260 668 585 806 965 732 C 1190 688 1335 654 1480 676 L 1480 718 C 1325 700 1180 732 955 776 C 575 850 250 722 -40 788 Z" fill="#ffffff" opacity="0.52" />
          <path d="M -40 820 C 310 760 680 865 1120 795 C 1270 770 1380 755 1480 770 L 1480 920 L -40 920 Z" fill={`url(#${gradB})`} />
        </svg>
      ) : mode === 'packet' ? (
        <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="w-full h-full block">
          <defs>
            <linearGradient id={gradA} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={flavor.biteRibbonC} stopOpacity="0.18" />
              <stop offset="28%" stopColor={flavor.biteRibbonB} stopOpacity="0.58" />
              <stop offset="48%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="68%" stopColor={flavor.biteRibbonC} stopOpacity="0.55" />
              <stop offset="100%" stopColor={flavor.biteRibbonB} stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id={gradB} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={flavor.biteRibbonB} stopOpacity="0.14" />
              <stop offset="35%" stopColor={flavor.biteRibbonC} stopOpacity="0.46" />
              <stop offset="52%" stopColor="#ffffff" stopOpacity="0.82" />
              <stop offset="72%" stopColor={flavor.biteRibbonB} stopOpacity="0.48" />
              <stop offset="100%" stopColor={flavor.biteRibbonA} stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id={gradC} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={flavor.biteRibbonC} stopOpacity="0.62" />
              <stop offset="40%" stopColor="#ffffff" stopOpacity="0.72" />
              <stop offset="75%" stopColor={flavor.biteRibbonB} stopOpacity="0.42" />
              <stop offset="100%" stopColor={flavor.biteRibbonA} stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <path d="M 1030 -40 C 890 220 715 470 505 790 L 660 860 C 845 550 1045 270 1205 -40 Z" fill={`url(#${gradA})`} />
          <path d="M 1110 -40 C 970 215 790 480 570 810 L 620 840 C 835 510 1020 240 1160 -40 Z" fill="#ffffff" opacity="0.42" />
          <path d="M 380 940 C 705 765 1035 610 1480 480 L 1480 610 C 1075 730 760 855 560 940 Z" fill={`url(#${gradC})`} />
          <path d="M 1185 -40 C 1225 140 1320 250 1480 305 L 1480 430 C 1265 365 1135 215 1070 -40 Z" fill={`url(#${gradB})`} />
          <path d="M -40 760 C 145 785 280 845 430 940 L -40 940 Z" fill={flavor.biteRibbonA} opacity="0.32" />
        </svg>
      ) : (
        <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="w-full h-full block">
          <defs>
            <linearGradient id={gradA} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={flavor.biteRibbonA} stopOpacity="0.62" />
              <stop offset="55%" stopColor={flavor.biteRibbonB} stopOpacity="0.42" />
              <stop offset="100%" stopColor={flavor.biteRibbonA} stopOpacity="0.72" />
            </linearGradient>
            <radialGradient id={gradB} cx="72%" cy="50%" r="42%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
              <stop offset="65%" stopColor={flavor.biteRibbonA} stopOpacity="0.36" />
              <stop offset="100%" stopColor={flavor.biteRibbonA} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={gradC} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={flavor.biteRibbonB} stopOpacity="0.28" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="100%" stopColor={flavor.biteRibbonB} stopOpacity="0.42" />
            </linearGradient>
          </defs>
          <path d="M 780 -20 L 1460 -20 L 1460 920 L 660 920 C 705 560 725 260 780 -20 Z" fill={`url(#${gradA})`} />
          <rect x="460" y="0" width="1000" height="900" fill={`url(#${gradB})`} />
          <path d="M -20 790 C 380 735 840 830 1460 745 L 1460 920 L -20 920 Z" fill={`url(#${gradC})`} />
          <path d="M -20 818 C 420 764 880 852 1460 770 L 1460 786 C 885 866 420 782 -20 832 Z" fill="#ffffff" opacity="0.55" />
        </svg>
      )}
    </div>
  );
}
