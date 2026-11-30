'use client';

import { Suspense, lazy, useCallback, useState, useSyncExternalStore } from 'react';
import { ScrollController } from '@/components/layout/ScrollController';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ClosingAct } from '@/components/sections/ClosingAct';
import { CraftAct } from '@/components/sections/CraftAct';
import { HeroAct } from '@/components/sections/HeroAct';
import { StudioLabAct } from '@/components/sections/StudioLabAct';
import { ZeroSugarAct } from '@/components/sections/ZeroSugarAct';
import { DEFAULT_ASSET_CONFIG } from '@/lib/brandData';
import type { ActId, CameraPresetId, CanVariant } from '@/types/showcase';

const LazyCanStage = lazy(() =>
  import('@/components/scene/CanStage').then((mod) => ({ default: mod.CanStage })),
);

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function StageLoadingStatus() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center"
    >
      <div className="rounded-lg border border-white/25 bg-[#111111] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
        Preparing 3D studio...
      </div>
    </div>
  );
}

export default function HomePage() {
  const isClient = useIsClient();
  const [variant, setVariant] = useState<CanVariant>('original');
  const [frosted, setFrosted] = useState<boolean>(true);
  const [activeAct, setActiveAct] = useState<ActId>('hero');
  const [activePreset, setActivePreset] = useState<CameraPresetId | null>(null);

  const handleActChange = useCallback((nextAct: ActId) => {
    setActiveAct(nextAct);
    if (nextAct !== 'studio-lab') {
      setActivePreset(null);
    }
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <ScrollController onActChange={handleActChange} />

      <SiteHeader
        variant={variant}
        onVariantChange={setVariant}
        activeAct={activeAct}
      />

      {isClient ? (
        <Suspense fallback={<StageLoadingStatus />}>
          <LazyCanStage
            variant={variant}
            frosted={frosted}
            activeAct={activeAct}
            assetConfig={DEFAULT_ASSET_CONFIG}
          />
        </Suspense>
      ) : (
        <StageLoadingStatus />
      )}

      <main id="main-content" className="relative w-full">
        <HeroAct variant={variant} onVariantChange={setVariant} />
        <CraftAct />
        <ZeroSugarAct
          variant={variant}
          onVariantChange={setVariant}
          frosted={frosted}
          onFrostedChange={setFrosted}
        />
        <StudioLabAct
          variant={variant}
          frosted={frosted}
          onFrostedChange={setFrosted}
          activePreset={activePreset}
          onPresetChange={setActivePreset}
        />
        <ClosingAct variant={variant} />
      </main>
    </div>
  );
}
