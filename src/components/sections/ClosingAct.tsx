'use client';

import { scrollToSection } from '@/lib/scrollStore';
import type { CanVariant } from '@/types/showcase';

export interface ClosingActProps {
  variant: CanVariant;
}

const FOOTER_ANCHORS = [
  { label: 'Hero', href: '#hero' },
  { label: 'Craft', href: '#craft' },
  { label: 'Zero Sugar', href: '#zero-sugar' },
  { label: '360 Lab', href: '#studio-lab' },
] as const;

export function ClosingAct({ variant }: ClosingActProps) {
  const isOriginal = variant === 'original';
  const activeLabel = isOriginal ? 'Coca-Cola Original Taste' : 'Coca-Cola Zero Sugar';

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    scrollToSection(href);
  };

  return (
    <section
      id="closing"
      data-surface="crimson"
      aria-labelledby="closing-heading"
      className="relative w-full scroll-mt-14 bg-[linear-gradient(180deg,#F40009_0%,#C40008_48%,#C40008_100%)] text-white"
    >
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-[44dvh] sm:px-6 md:pt-28 lg:px-8 lg:pt-32">
        <div className="relative z-30 w-full rounded-lg bg-[#C40008] p-5 sm:p-7 md:w-[54%] md:bg-transparent md:p-0 lg:w-[52%]">
          <h2
            id="closing-heading"
            className="font-display text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.025em] text-white text-balance"
          >
            355 Milliliters of Industrial Craft.
          </h2>

          <div className="mt-6 rounded-lg border border-white/25 bg-[#C40008] p-5 sm:p-6">
            <p className="max-w-[56ch] text-[clamp(1rem,1.1vw,1.125rem)] leading-[1.6] text-white">
              {isOriginal
                ? 'Currently viewing Coca-Cola Original Taste in lacquer red with the 1969 white Dynamic Ribbon. Reopen the 360 Studio Lab to inspect the rim up close, or jump back to the opening frame.'
                : 'Currently viewing Coca-Cola Zero Sugar with its matte obsidian Dynamic Ribbon and 0 kcal profile. Reopen the 360 Studio Lab to inspect the finish up close, or jump back to the opening frame.'}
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
                onClick={() => scrollToSection('#hero')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-white bg-white px-5 py-2.5 text-base font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#FAF7F2] touch-manipulation"
              >
                Return to Top
              </button>
            </div>
          </div>
        </div>

        <footer className="relative z-30 mt-16 border-t border-white/30 bg-[#C40008] pt-6 sm:mt-24">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <nav aria-label="Footer sections" className="flex flex-wrap items-center gap-2">
              {FOOTER_ANCHORS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => handleAnchorClick(event, link.href)}
                  className="inline-flex min-h-[44px] items-center px-2.5 text-sm font-semibold text-white underline-offset-4 hover:underline touch-manipulation"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <p className="text-sm font-semibold text-white">
              Active Variant: <span translate="no">{activeLabel}</span>
            </p>
          </div>

          <p className="mt-4 border-t border-white/20 pt-4 text-sm leading-relaxed text-white">
            Independent frontend 3D design showcase. Not affiliated with, endorsed by, or sponsored
            by The Coca-Cola Company.
          </p>
        </footer>
      </div>
    </section>
  );
}
