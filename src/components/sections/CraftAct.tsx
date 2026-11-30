'use client';

import { HERITAGE_MILESTONES } from '@/lib/brandData';

const TASTING_STRIP = [
  {
    value: '1886',
    label: 'First Poured in Atlanta',
  },
  {
    value: '355 mL',
    label: 'Ice-Cold Classic Pour',
  },
  {
    value: '140 or 0 kcal',
    label: 'Original or Zero Sugar',
  },
  {
    value: '34 mg',
    label: 'Crisp Caffeine Lift',
  },
] as const;

export function CraftAct() {
  return (
    <section
      id="craft"
      data-surface="light"
      aria-labelledby="craft-heading"
      className="relative w-full bg-[#FAF7F2] text-[#111111]"
    >
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-[44dvh] sm:px-6 md:py-28 lg:px-8 lg:py-36">
        <div className="relative z-30 w-full rounded-lg bg-[#FAF7F2] p-5 sm:p-7 md:ml-auto md:w-[48%] md:rounded-none md:border-0 md:bg-transparent md:p-0 lg:w-[46%]">
          <p className="font-display text-xs font-bold tracking-[0.14em] text-[#B80007] uppercase">
            POUR IT COLD
          </p>

          <h2
            id="craft-heading"
            className="mt-3 font-display text-[clamp(2.25rem,4.8vw,4.25rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#111111] text-balance"
          >
            One Crack of the Tab Changes the Room.
          </h2>

          <p className="mt-5 max-w-[54ch] text-[clamp(1rem,1.1vw,1.125rem)] leading-[1.6] text-[#4E4943]">
            Chill a can until frost beads down the red lacquer. Pop the tab, catch the crisp sparkle
            rising to the rim, and taste the caramel-spiced recipe people have gathered around from
            Atlanta soda fountains in 1886 to backyard tables today.
          </p>

          <dl className="mt-8 grid grid-cols-2 border-y-2 border-[#111111]">
            {TASTING_STRIP.map((item, index) => (
              <div
                key={item.label}
                className={`py-4 pr-3 ${
                  index % 2 === 1 ? 'border-l border-[#111111]/20 pl-4' : ''
                } ${index >= 2 ? 'border-t border-[#111111]/20' : ''}`}
              >
                <dt className="text-xs font-semibold text-[#4E4943] sm:text-sm">
                  {item.label}
                </dt>
                <dd className="mt-1 font-display text-lg font-extrabold text-[#111111] tabular-nums sm:text-2xl">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10">
            <h3 className="font-display text-base font-bold text-[#111111]">
              Moments That Made the Icon
            </h3>

            <ol className="mt-3 divide-y divide-[#111111]/20 border-y border-[#111111]/20">
              {HERITAGE_MILESTONES.map((milestone) => (
                <li
                  key={milestone.year}
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[5.5rem_1fr] sm:gap-5"
                >
                  <div className="font-editorial text-3xl font-normal leading-none text-[#B80007] tabular-nums sm:text-4xl">
                    {milestone.year}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <h4 className="font-display text-lg font-bold text-[#111111]">
                        {milestone.title}
                      </h4>
                      <span className="text-sm font-medium text-[#4E4943]">
                        {milestone.location}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4E4943] sm:text-base">
                      {milestone.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
