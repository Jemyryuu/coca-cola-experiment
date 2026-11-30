'use client';

import { NUTRITION_ROWS } from '@/lib/brandData';
import type { CanVariant } from '@/types/showcase';

export interface ZeroSugarActProps {
  variant: CanVariant;
  onVariantChange: (variant: CanVariant) => void;
  frosted: boolean;
  onFrostedChange: (frosted: boolean) => void;
}

export function ZeroSugarAct({
  variant,
  onVariantChange,
  frosted,
  onFrostedChange,
}: ZeroSugarActProps) {
  const isOriginal = variant === 'original';
  const isZero = variant === 'zero';

  return (
    <section
      id="zero-sugar"
      data-surface="dark"
      aria-labelledby="zero-sugar-heading"
      className="relative w-full bg-[#0B0B0D] text-white md:bg-[radial-gradient(circle_at_74%_48%,rgba(255,84,90,0.14)_0%,rgba(255,255,255,0.04)_28%,transparent_54%),linear-gradient(180deg,#0B0B0D_0%,#0B0B0D_100%)]"
    >
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-[44dvh] sm:px-6 md:py-28 lg:px-8 lg:py-36">
        <div className="relative z-30 w-full rounded-lg bg-[#0B0B0D] p-5 sm:p-7 md:w-[48%] md:rounded-none md:border-0 md:bg-transparent md:p-0 lg:w-[46%]">
          <p className="font-display text-xs font-bold tracking-[0.14em] text-[#FF545A] uppercase">
            ZERO SUGAR
          </p>

          <h2
            id="zero-sugar-heading"
            className="mt-3 font-display text-[clamp(2.25rem,4.8vw,4.25rem)] font-bold leading-[0.98] tracking-[-0.025em] text-white text-balance"
          >
            All the Sparkle.{' '}
            <span className="font-editorial italic font-normal text-[#FF545A]">
              Zero Sugar.
            </span>
          </h2>

          <p className="mt-5 max-w-[54ch] text-[clamp(1rem,1.1vw,1.125rem)] leading-[1.6] text-[#D0CEC9]">
            Crowned with a bold black band, Coca-Cola Zero Sugar brings that crisp caramel bite
            without a single gram of sugar or calorie. Flip the can right here to compare both
            pours side by side.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Highlight nutrition column by variant"
              className="inline-flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                aria-pressed={isOriginal}
                onClick={() => onVariantChange('original')}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 px-4 py-2 text-sm font-semibold transition-colors duration-150 touch-manipulation sm:text-base ${
                  isOriginal
                    ? 'border-white bg-white text-[#111111]'
                    : 'border-[#D0CEC9] bg-[#0B0B0D] text-white hover:border-white'
                }`}
              >
                Original Taste
              </button>

              <button
                type="button"
                aria-pressed={isZero}
                onClick={() => onVariantChange('zero')}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 px-4 py-2 text-sm font-semibold transition-colors duration-150 touch-manipulation sm:text-base ${
                  isZero
                    ? 'border-[#FF545A] bg-[#FF545A] text-[#0B0B0D]'
                    : 'border-[#D0CEC9] bg-[#0B0B0D] text-white hover:border-white'
                }`}
              >
                Zero Sugar
              </button>
            </div>

            <button
              type="button"
              aria-pressed={frosted}
              onClick={() => onFrostedChange(!frosted)}
              className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 px-4 py-2 text-sm font-semibold transition-colors duration-150 touch-manipulation sm:text-base ${
                frosted
                  ? 'border-[#FF545A] bg-[#0B0B0D] text-[#FF545A]'
                  : 'border-[#D0CEC9] bg-[#0B0B0D] text-[#D0CEC9] hover:border-white hover:text-white'
              }`}
            >
              {frosted ? 'Chilled Condensation: On' : 'Chilled Condensation: Off'}
            </button>
          </div>

          <span className="sr-only" aria-live="polite">
            {`Active formula: ${isOriginal ? 'Coca-Cola Original Taste' : 'Coca-Cola Zero Sugar'}. Chilled condensation ${frosted ? 'on' : 'off'}.`}
          </span>

          <div className="mt-7 overflow-x-auto border-y border-white/25 bg-transparent">
            <table className="w-full min-w-[290px] border-collapse text-left">
              <caption className="sr-only">
                Verified 355 mL nutrition facts comparing Coca-Cola Original Taste and Coca-Cola Zero
                Sugar
              </caption>
              <thead>
                <tr className="border-b border-white/25">
                  <th
                    scope="col"
                    className="px-3 py-3.5 text-xs font-semibold text-[#D0CEC9] sm:px-4 sm:text-sm"
                  >
                    Nutrient
                  </th>
                  <th
                    scope="col"
                    className={`px-3 py-3.5 text-right text-xs font-semibold sm:px-4 sm:text-sm ${
                      isOriginal
                        ? 'border-b-2 border-[#FF545A] text-[#FF545A]'
                        : 'text-[#D0CEC9]'
                    }`}
                  >
                    Original Taste{isOriginal ? ' (Active)' : ''}
                  </th>
                  <th
                    scope="col"
                    className={`px-3 py-3.5 text-right text-xs font-semibold sm:px-4 sm:text-sm ${
                      isZero
                        ? 'border-b-2 border-[#FF545A] text-[#FF545A]'
                        : 'text-[#D0CEC9]'
                    }`}
                  >
                    Zero Sugar{isZero ? ' (Active)' : ''}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/15 tabular-nums">
                {NUTRITION_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th
                      scope="row"
                      className="px-3 py-3 text-sm font-medium text-white sm:px-4"
                    >
                      {row.label}
                    </th>
                    <td
                      className={`px-3 py-3 text-right text-sm sm:px-4 ${
                        isOriginal
                          ? 'font-semibold text-white'
                          : 'font-normal text-[#D0CEC9]'
                      }`}
                    >
                      {row.original}
                    </td>
                    <td
                      className={`px-3 py-3 text-right text-sm sm:px-4 ${
                        isZero
                          ? row.highlightZero
                            ? 'font-semibold text-[#FF545A]'
                            : 'font-semibold text-white'
                          : 'font-normal text-[#D0CEC9]'
                      }`}
                    >
                      {row.zero}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
