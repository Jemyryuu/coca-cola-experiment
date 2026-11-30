'use client';

import { CAMERA_PRESETS } from '@/lib/brandData';
import {
  nudgeManualYaw,
  resetManualOrbit,
  setCameraPreset,
} from '@/lib/scrollStore';
import type { CameraPresetId, CanVariant } from '@/types/showcase';

export interface StudioLabActProps {
  variant: CanVariant;
  frosted: boolean;
  onFrostedChange: (frosted: boolean) => void;
  activePreset: CameraPresetId | null;
  onPresetChange: (preset: CameraPresetId | null) => void;
}

const DEFAULT_STUDIO_CAPTION =
  'Free studio orbit active. Drag the can directly or select a preset angle below.';

export function StudioLabAct({
  variant,
  frosted,
  onFrostedChange,
  activePreset,
  onPresetChange,
}: StudioLabActProps) {
  const selectedPreset = CAMERA_PRESETS.find((preset) => preset.id === activePreset) ?? null;
  const variantLabel =
    variant === 'original' ? 'Coca-Cola Original Taste' : 'Coca-Cola Zero Sugar';

  return (
    <section
      id="studio-lab"
      data-surface="light"
      aria-labelledby="studio-lab-heading"
      className="relative w-full scroll-mt-14 bg-white text-[#111111]"
    >
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 md:py-24 lg:px-8">
        <div className="relative z-30 mx-auto max-w-3xl rounded-lg bg-white px-4 py-3 text-center">
          <h2
            id="studio-lab-heading"
            className="font-display text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#111111] text-balance"
          >
            360 Studio Inspection.
          </h2>

          <p className="mx-auto mt-3 max-w-[56ch] text-[clamp(1rem,1.1vw,1.125rem)] leading-[1.6] text-[#525252]">
            Drag the can directly or use the camera controls below.
          </p>

          <p className="mt-2 text-sm font-semibold text-[#111111]">
            Inspecting: <span translate="no">{variantLabel}</span> (355 mL)
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none min-h-[48dvh] w-full md:min-h-[54dvh]"
        />

        <div className="relative z-30 mx-auto max-w-4xl rounded-lg border-2 border-[#111111]/20 bg-white p-4 sm:p-6">
          <div
            role="group"
            aria-label="Camera angle presets"
            className="grid grid-cols-2 gap-2.5 md:grid-cols-4"
          >
            {CAMERA_PRESETS.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setCameraPreset(preset.id);
                    onPresetChange(preset.id);
                  }}
                  className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 px-3.5 py-2.5 text-center text-sm font-semibold transition-colors duration-150 touch-manipulation sm:text-base ${
                    isActive
                      ? 'border-[#B80007] bg-[#B80007] text-white'
                      : 'border-[#525252] bg-white text-[#111111] hover:border-[#111111] hover:bg-[#FAF7F2]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <p
            aria-live="polite"
            className="mt-4 text-center text-sm font-medium text-[#525252] sm:text-base"
          >
            {selectedPreset ? selectedPreset.description : DEFAULT_STUDIO_CAPTION}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 border-t border-[#111111]/15 pt-4">
            <button
              type="button"
              onClick={() => nudgeManualYaw(-Math.PI / 4)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#111111] bg-white px-4 py-2 text-sm font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#FAF7F2] touch-manipulation sm:text-base"
            >
              Rotate Left
            </button>

            <button
              type="button"
              onClick={() => nudgeManualYaw(Math.PI / 4)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#111111] bg-white px-4 py-2 text-sm font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#FAF7F2] touch-manipulation sm:text-base"
            >
              Rotate Right
            </button>

            <button
              type="button"
              onClick={() => {
                resetManualOrbit();
                onPresetChange(null);
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#525252] bg-white px-4 py-2 text-sm font-semibold text-[#111111] transition-colors duration-150 hover:border-[#111111] hover:bg-[#FAF7F2] touch-manipulation sm:text-base"
            >
              Reset View
            </button>

            <button
              type="button"
              aria-pressed={frosted}
              onClick={() => onFrostedChange(!frosted)}
              className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 px-4 py-2 text-sm font-semibold transition-colors duration-150 touch-manipulation sm:text-base ${
                frosted
                  ? 'border-[#111111] bg-[#111111] text-white hover:bg-[#0B0B0D]'
                  : 'border-[#525252] bg-white text-[#111111] hover:border-[#111111] hover:bg-[#FAF7F2]'
              }`}
            >
              {frosted ? 'Frost: On' : 'Frost: Off'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
