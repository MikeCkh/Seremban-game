import React from 'react';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  hasSave: boolean;
  saveDay?: number;
  saveRM?: number;
  onStartNew: () => void;
  onContinue: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  saveDay,
  saveRM,
  onStartNew,
  onContinue,
}) => {
  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-between px-4 py-6 sm:px-6 sm:py-12 overflow-y-auto pointer-events-auto bg-gradient-to-b from-[#131d16]/75 via-[#131d16]/40 to-[#131d16]/85">
      <div className="w-full max-w-2xl flex flex-col items-center text-center my-auto py-4">
        {/* Bespoke inline SVG Minangkabau Bumbung Panjang + Seremban Crest */}
        <svg
          width="112"
          height="64"
          viewBox="0 0 112 64"
          fill="none"
          aria-hidden="true"
          className="mb-3 sm:mb-4 w-24 h-14 sm:w-28 sm:h-16 drop-shadow-md"
        >
          <path
            d="M8 22C24 22 38 14 56 6C74 14 88 22 104 22C94 30 82 34 56 34C30 34 18 30 8 22Z"
            fill="#B91C1C"
            stroke="#FBBF24"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M24 34H88V54H24V34Z"
            fill="#78350F"
            stroke="#F59E0B"
            strokeWidth="2"
          />
          <rect x="48" y="40" width="16" height="14" fill="#FDE68A" />
          <circle cx="56" cy="21" r="4.5" fill="#FBBF24" />
          <path d="M16 58H96" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
        </svg>

        <p className="text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-amber-300/90 mb-1.5 sm:mb-2">
          Negeri Sembilan · Malaysia
        </p>

        <h1 className="font-display text-3xl sm:text-6xl font-extrabold tracking-tight text-amber-50 drop-shadow-sm text-balance">
          Seremban Tales
        </h1>

        <p className="mt-2.5 sm:mt-3 max-w-lg text-xs sm:text-base text-amber-100/90 leading-relaxed">
          Slow down along Jalan Dato’ Bandar Tunggal, sip warm Kopi O, fish by Taman Tasik,
          and explore 500+ enterable landmarks across Seremban, Lukut, and Nilai.
        </p>

        <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 w-full">
          {hasSave ? (
            <>
              <button
                onClick={onContinue}
                className="min-h-[44px] px-6 sm:px-7 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#18221b] font-display font-bold text-sm sm:text-base shadow-lg transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
              >
                Continue Day {saveDay} · RM {saveRM}
              </button>
              <button
                onClick={onStartNew}
                className="min-h-[44px] px-5 py-3 rounded-lg bg-[#1d2b22]/90 hover:bg-[#26382c] text-amber-100 border border-amber-300/30 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Start Fresh Life
              </button>
            </>
          ) : (
            <button
              onClick={onStartNew}
              className="min-h-[44px] px-7 sm:px-8 py-3.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#18221b] font-display font-bold text-sm sm:text-base shadow-lg transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
            >
              Start Exploring Seremban
            </button>
          )}
          <PWAInstallButton />
        </div>
      </div>

      <div className="text-[11px] sm:text-sm text-amber-100/80 font-medium tracking-wide text-center pt-2">
        <span className="hidden sm:inline">
          WASD / Arrows Move · E / Space Interact · M Map · B Bag · J Journal · Esc Pause
        </span>
        <span className="sm:hidden">
          Touch D-Pad Move · Drag Orbit · Tap E to Enter &amp; Play
        </span>
      </div>
    </div>
  );
};
