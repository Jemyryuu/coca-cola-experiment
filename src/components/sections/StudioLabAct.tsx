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
      className="relative flex min-h-[calc(100dvh-3.5rem)] w-full flex-col justify-between bg-white text-[#111111]"
    >
      <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-7xl flex-col justify-between px-4 pb-4 pt-2 sm:px-6 sm:pb-5 sm:pt-3 lg:px-8">
        <div className="relative z-30 mx-auto max-w-3xl px-2 pb-1 pt-1 text-center">
          <h2
            id="studio-lab-heading"
            className="font-display text-[clamp(1.625rem,3.4vw,2.75rem)] font-bold leading-[1.04] tracking-[-0.025em] text-[#111111] text-balance"
          >
            360 Studio Inspection.
          </h2>

          <p className="mx-auto mt-1 max-w-[64ch] text-xs leading-snug text-[#525252] sm:text-sm">
            Drag the can directly or choose an angle.{' '}
            <span className="font-semibold text-[#111111]">
              Inspecting: <span translate="no">{variantLabel}</span> (355 mL)
            </span>
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none flex-1 min-h-[34dvh] w-full sm:min-h-[40dvh]"
        />

        <div className="relative z-30 mx-auto w-full max-w-4xl rounded-lg border-2 border-[#111111]/20 bg-white p-2.5 sm:p-3.5">
          <div
            role="group"
            aria-label="Camera angle presets"
            className="grid grid-cols-2 gap-2 md:grid-cols-4"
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
                  className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 px-3 py-2 text-center text-sm font-semibold transition-colors duration-150 touch-manipulation sm:text-base ${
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
            className="mt-2 text-center text-xs font-medium text-[#525252] sm:mt-2.5 sm:text-sm"
          >
            {selectedPreset ? selectedPreset.description : DEFAULT_STUDIO_CAPTION}
          </p>

          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#111111]/15 pt-2 sm:mt-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:pt-2.5">
            <button
              type="button"
              onClick={() => nudgeManualYaw(-Math.PI / 4)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#111111] bg-white px-3.5 py-2 text-sm font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#FAF7F2] touch-manipulation sm:text-base"
            >
              Rotate Left
            </button>

            <button
              type="button"
              onClick={() => nudgeManualYaw(Math.PI / 4)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#111111] bg-white px-3.5 py-2 text-sm font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#FAF7F2] touch-manipulation sm:text-base"
            >
              Rotate Right
            </button>

            <button
              type="button"
              onClick={() => {
                resetManualOrbit();
                onPresetChange(null);
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#525252] bg-white px-3.5 py-2 text-sm font-semibold text-[#111111] transition-colors duration-150 hover:border-[#111111] hover:bg-[#FAF7F2] touch-manipulation sm:text-base"
            >
              Reset View
            </button>

            <button
              type="button"
              aria-pressed={frosted}
              onClick={() => onFrostedChange(!frosted)}
              className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 px-3.5 py-2 text-sm font-semibold transition-colors duration-150 touch-manipulation sm:text-base ${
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
