'use client';

import { scrollToSection } from '@/lib/scrollStore';
import type { CanVariant } from '@/types/showcase';

export interface ClosingActProps {
  variant: CanVariant;
}

const FOOTER_ANCHORS = [
  { label: 'Top', href: '#hero' },
  { label: 'The Taste', href: '#craft' },
  { label: 'Zero Sugar', href: '#zero-sugar' },
  { label: '360 View', href: '#studio-lab' },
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
      className="relative min-h-[calc(100dvh-4.25rem)] w-full bg-[linear-gradient(180deg,#F40009_0%,#E30009_34%,#C40008_46%,#C40008_100%)] text-white md:bg-[linear-gradient(180deg,transparent_0%,transparent_72%,#C40008_88%,#C40008_100%),linear-gradient(110deg,#C40008_0%,#C40008_54%,#E30009_78%,#F40009_100%)]"
    >
      <div className="mx-auto flex min-h-[calc(100dvh-4.25rem)] max-w-7xl flex-col justify-end px-4 pb-5 pt-[42dvh] sm:px-6 sm:pb-8 md:justify-between md:pb-10 md:pt-28 lg:px-8 lg:pt-32">
        <div className="relative z-30 w-full rounded-lg bg-[#C40008] p-4 sm:p-6 md:w-[48%] md:rounded-none md:border-0 md:bg-transparent md:p-0 lg:w-[46%]">
          <p className="font-display text-xs font-bold tracking-[0.14em] text-white/95 uppercase">
            MAKE IT AN ICE-COLD ONE
          </p>

          <h2
            id="closing-heading"
            className="mt-3 font-display text-[clamp(2rem,4.8vw,4.25rem)] font-bold leading-[0.98] tracking-[-0.025em] text-white text-balance"
          >
            Nothing Beats That First Cold Sip.
          </h2>

          <div className="mt-4 sm:mt-6">
            <p className="max-w-[52ch] text-sm leading-[1.55] text-white sm:text-[clamp(1.0625rem,1.2vw,1.25rem)] sm:leading-[1.55]">
              Original Taste brings the timeless 1886 caramel sparkle. Zero Sugar keeps every bit of
              the bite with zero calories. Pick your favorite pour and take one more spin around the
              can.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('#studio-lab')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#111111] bg-[#111111] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#0B0B0D] touch-manipulation sm:px-5 sm:py-2.5 sm:text-base"
              >
                See It in 360
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('#hero')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-white bg-white px-4 py-2 text-sm font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#FAF7F2] touch-manipulation sm:px-5 sm:py-2.5 sm:text-base"
              >
                Back to Top
              </button>
            </div>
          </div>
        </div>

        <footer className="relative z-30 mt-4 border-t border-white/30 bg-[#C40008] pt-3 sm:mt-16 sm:pt-6 md:bg-transparent">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
            <nav aria-label="Footer sections" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {FOOTER_ANCHORS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => handleAnchorClick(event, link.href)}
                  className="inline-flex min-h-[44px] items-center px-2 text-sm font-semibold text-white underline-offset-4 hover:underline touch-manipulation sm:px-2.5"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <p className="text-xs font-semibold text-white sm:text-sm">
              Active Variant: <span translate="no">{activeLabel}</span>
            </p>
          </div>

          <p className="mt-2.5 border-t border-white/20 pt-2.5 text-xs leading-relaxed text-white sm:mt-4 sm:pt-4 sm:text-sm">
            Independent frontend 3D design showcase. Not affiliated with, endorsed by, or sponsored
            by The Coca-Cola Company.
          </p>
        </footer>
      </div>
    </section>
  );
}
