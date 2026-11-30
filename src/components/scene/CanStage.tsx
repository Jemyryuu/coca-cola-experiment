'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { ActId, CanAssetConfig, CanVariant } from '@/types/showcase';
import {
  nudgeManualYaw,
  resetManualOrbit,
  scrollStore,
} from '@/lib/scrollStore';
import { CocaColaCan } from './CocaColaCan';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import { StudioLighting } from './StudioLighting';

export interface CanStageProps {
  variant: CanVariant;
  frosted: boolean;
  activeAct?: ActId;
  assetConfig?: CanAssetConfig;
}

const MIN_PITCH_RAD = -0.85;
const MAX_PITCH_RAD = 0.95;

interface WebGLStageInnerProps {
  variant: CanVariant;
  frosted: boolean;
  activeAct: ActId;
  assetConfig?: CanAssetConfig;
}

function WebGLStageInner({
  variant,
  frosted,
  activeAct,
  assetConfig,
}: WebGLStageInnerProps) {
  const [sceneReady, setSceneReady] = useState(false);
  const rafRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastX: number;
    lastY: number;
  }>({
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleCreated = useCallback(() => {
    if (typeof requestAnimationFrame === 'function') {
      rafRef.current = requestAnimationFrame(() => {
        setSceneReady(true);
      });
    } else {
      setSceneReady(true);
    }
  }, []);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      dragStateRef.current = {
        active: true,
        pointerId: event.pointerId,
        lastX: event.clientX,
        lastY: event.clientY,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;
      if (!drag.active || drag.pointerId !== event.pointerId) return;

      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;

      nudgeManualYaw(dx * 0.011);
      scrollStore.manualPitchOffset = THREE.MathUtils.clamp(
        scrollStore.manualPitchOffset + dy * 0.0085,
        MIN_PITCH_RAD,
        MAX_PITCH_RAD,
      );
    },
    [],
  );

  const endPointerDrag = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;
      if (!drag.active || drag.pointerId !== event.pointerId) return;

      drag.active = false;
      drag.pointerId = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    },
    [],
  );

  const handleDoubleClick = useCallback(() => {
    resetManualOrbit();
  }, []);

  const isStudioLab = activeAct === 'studio-lab';

  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
      <Canvas
        dpr={[1, 2]}
        shadows="percentage"
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        camera={{ position: [0, 0, 5.4], fov: 36 }}
        onCreated={handleCreated}
      >
        <StudioLighting activeAct={activeAct} />
        <CocaColaCan
          variant={variant}
          frosted={frosted}
          assetConfig={assetConfig}
        />
      </Canvas>

      {/* Accessible studio preloader cleared cleanly after the first rendered frame */}
      {!sceneReady ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="rounded-lg border border-white/25 bg-[#111111] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
            Preparing 3D studio...
          </div>
        </div>
      ) : null}

      {/* Centered drag-to-orbit surface restricted to the unobstructed Studio Lab window */}
      {isStudioLab ? (
        <div
          aria-label="Drag to rotate 3D Coca-Cola can. Double-click to reset view."
          className="pointer-events-auto absolute inset-x-[15%] top-[20%] bottom-[38%] cursor-grab select-none touch-pan-y active:cursor-grabbing md:top-[19%] md:bottom-[24%]"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endPointerDrag}
          onPointerCancel={endPointerDrag}
          onDoubleClick={handleDoubleClick}
        />
      ) : null}
    </div>
  );
}

export function CanStage({
  variant,
  frosted,
  activeAct = 'hero',
  assetConfig,
}: CanStageProps) {
  return (
    <SceneErrorBoundary variant={variant} frosted={frosted}>
      <WebGLStageInner
        variant={variant}
        frosted={frosted}
        activeAct={activeAct}
        assetConfig={assetConfig}
      />
    </SceneErrorBoundary>
  );
}
