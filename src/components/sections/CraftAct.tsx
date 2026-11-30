'use client';

import { CAN_SPECS, HERITAGE_MILESTONES } from '@/lib/brandData';

const SPEC_STRIP = [
  {
    value: `${CAN_SPECS.bodyDiameterMm} mm`,
    label: `Body (${CAN_SPECS.bodyCode})`,
  },
  {
    value: `${CAN_SPECS.heightMm} mm`,
    label: 'Total height',
  },
  {
    value: `${CAN_SPECS.endDiameterMm} mm`,
    label: `Necked-in end (${CAN_SPECS.endCode})`,
  },
  {
    value: `${CAN_SPECS.volumeMl} mL`,
    label: `Volume (${CAN_SPECS.volumeFlOz} fl oz)`,
  },
] as const;

export function CraftAct() {
  return (
    <section
      id="craft"
      data-surface="light"
      aria-labelledby="craft-heading"
      className="relative w-full scroll-mt-14 bg-[#FAF7F2] text-[#111111]"
    >
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-[44dvh] sm:px-6 md:py-24 lg:px-8 lg:py-32">
        <div className="relative z-30 w-full rounded-lg bg-[#FAF7F2] p-5 sm:p-7 md:ml-auto md:w-[52%] md:p-0 lg:w-[48%]">
          <h2
            id="craft-heading"
            className="font-display text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#111111] text-balance"
          >
            Engineered in 211 / 202 Aluminum.
          </h2>

          <p className="mt-5 max-w-[58ch] text-[clamp(1rem,1.1vw,1.125rem)] leading-[1.6] text-[#4E4943]">
            Can makers specify vessel diameters in inches and sixteenths. A 211 cylinder (66 mm)
            tapers smoothly into a 202 necked-in top end (53 mm), trimming lid mass while keeping
            the rolled double seam rigid under carbonation.
          </p>

          <dl className="mt-8 grid grid-cols-2 border-y-2 border-[#111111] sm:grid-cols-4">
            {SPEC_STRIP.map((spec, index) => (
              <div
                key={spec.label}
                className={`py-4 pr-3 ${
                  index % 2 === 1 ? 'border-l border-[#111111]/20 pl-3 sm:pl-4' : ''
                } ${index >= 2 ? 'border-t border-[#111111]/20 sm:border-t-0 sm:border-l sm:pl-4' : ''}`}
              >
                <dt className="text-xs font-semibold text-[#4E4943] sm:text-sm">
                  {spec.label}
                </dt>
                <dd className="mt-1 font-display text-xl font-extrabold text-[#111111] tabular-nums sm:text-2xl">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10">
            <h3 className="font-display text-base font-bold text-[#111111]">
              Verified Packaging Heritage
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
