'use client';

import { scrollToSection } from '@/lib/scrollStore';
import type { CanVariant } from '@/types/showcase';

export interface HeroActProps {
  variant: CanVariant;
  onVariantChange: (variant: CanVariant) => void;
}

export function HeroAct({ variant, onVariantChange }: HeroActProps) {
  const isOriginal = variant === 'original';

  return (
    <section
      id="hero"
      data-surface="crimson"
      aria-labelledby="hero-heading"
      className="relative min-h-[100dvh] w-full scroll-mt-14 overflow-x-clip bg-[linear-gradient(180deg,#F40009_0%,#F40009_64%,#C40008_100%)] text-white"
    >
      <div className="mx-auto flex min-h-[100dvh] max-w-7xl flex-col justify-end px-4 pb-24 pt-[44dvh] sm:px-6 md:justify-center md:pb-28 md:pt-24 lg:px-8">
        <div className="relative z-30 w-full rounded-lg bg-[#C40008] p-5 sm:p-7 md:w-[54%] md:bg-transparent md:p-0 lg:w-[50%]">
          <p className="font-editorial text-lg italic text-white md:inline-block md:rounded-md md:bg-[#C40008] md:px-3 md:py-1">
            355 mL / 12 fl oz Aluminum Can
          </p>

          <h1
            id="hero-heading"
            className="mt-3 font-display text-[clamp(3.25rem,8.5vw,7.75rem)] font-extrabold leading-[0.92] tracking-[-0.035em] text-white text-balance"
          >
            {isOriginal ? 'Original Taste.' : 'Zero Sugar.'}
          </h1>

          <div className="mt-6 rounded-lg border border-white/25 bg-[#C40008] p-5 sm:p-6">
            <p className="max-w-[58ch] text-[clamp(1rem,1.1vw,1.125rem)] leading-[1.6] text-white">
              {isOriginal
                ? 'Standard 211 aluminum body, 202 necked-in end, and 355 mL of the 1886 Atlanta formula. Scroll to inspect the rim geometry, compare verified nutrition facts, or rotate the can in the 360 studio.'
                : 'The 2025 masterbrand red body paired with a matte obsidian Dynamic Ribbon: 355 mL, 0 kcal, and 0 g total sugars. Scroll to inspect every angle or switch back to Original Taste.'}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('#studio-lab')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#111111] bg-[#111111] px-5 py-2.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-[#0B0B0D] touch-manipulation"
              >
                Inspect in 360 Lab
              </button>

              <button
                type="button"
                onClick={() => onVariantChange(isOriginal ? 'zero' : 'original')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-white bg-white px-5 py-2.5 text-base font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#FAF7F2] touch-manipulation"
              >
                {isOriginal ? 'Switch to Zero Sugar' : 'Switch to Original Taste'}
              </button>
            </div>

            <p className="mt-5 text-sm font-medium text-white">
              Scroll down to move through all five chapters.
            </p>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 -mt-12 w-full leading-none sm:-mt-16"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-14 w-full sm:h-20 lg:h-24"
        >
          <path
            d="M0,78 C320,12 680,122 1040,56 C1210,25 1345,18 1440,34 L1440,120 L0,120 Z"
            fill="#FAF7F2"
          />
          <path
            d="M0,70 C320,4 680,114 1040,48 C1210,17 1345,10 1440,26"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeOpacity="0.85"
          />
        </svg>
      </div>
    </section>
  );
}
