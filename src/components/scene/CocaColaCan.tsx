'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CanAssetConfig, CanVariant } from '@/types/showcase';
import { CAMERA_PRESETS } from '@/lib/brandData';
import {
  CAN_DIMENSIONS,
  createCanBodyGeometry,
  createCanLidGeometry,
  createCanMetalShellGeometry,
  createPullTabGeometry,
} from '@/lib/canGeometry';
import {
  createBrushedMetalRoughnessMap,
  createCanLabelTexture,
  createChilledFrostRoughnessMap,
} from '@/lib/canTexture';
import { getResponsivePose, getViewportTier } from '@/lib/choreography';
import { scrollStore } from '@/lib/scrollStore';
import {
  prefersReducedMotion,
  subscribeReducedMotion,
} from '@/lib/reducedMotion';
import { CondensationLayer } from './CondensationLayer';

export interface CocaColaCanProps {
  variant: CanVariant;
  frosted: boolean;
  assetConfig?: CanAssetConfig;
}

export function CocaColaCan({
  variant,
  frosted,
  assetConfig,
}: CocaColaCanProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyMaterialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const initializedRef = useRef<boolean>(false);
  const reducedMotionRef = useRef<boolean>(false);
  const [overrideTexture, setOverrideTexture] = useState<THREE.Texture | null>(
    null,
  );

  const geometries = useMemo(() => {
    const body = createCanBodyGeometry();
    const shell = createCanMetalShellGeometry();
    const lid = createCanLidGeometry();
    const tab = createPullTabGeometry();
    const rivet = new THREE.CylinderGeometry(0.032, 0.036, 0.034, 24);
    const scoreRing = new THREE.RingGeometry(0.115, 0.132, 36);
    scoreRing.rotateX(-Math.PI / 2);
    return { body, shell, lid, tab, rivet, scoreRing };
  }, []);

  const proceduralTextures = useMemo(() => {
    return {
      original: createCanLabelTexture('original'),
      zero: createCanLabelTexture('zero'),
      brushedRoughness: createBrushedMetalRoughnessMap(),
      frostRoughness: createChilledFrostRoughnessMap(),
    };
  }, []);

  // Optional drop-in custom label texture URL override
  const customUrl = assetConfig?.labelTextureUrl?.[variant];
  useEffect(() => {
    if (!customUrl) {
      return;
    }
    let cancelled = false;
    let loadedTex: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      customUrl,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        loadedTex = tex;
        setOverrideTexture(tex);
      },
      undefined,
      () => {
        // Silently keep procedural texture if optional custom URL fails
      },
    );

    return () => {
      cancelled = true;
      if (loadedTex) {
        loadedTex.dispose();
      }
      setOverrideTexture(null);
    };
  }, [customUrl]);

  // Dispose all memoized geometries and procedural textures on unmount
  useEffect(() => {
    return () => {
      geometries.body.dispose();
      geometries.shell.dispose();
      geometries.lid.dispose();
      geometries.tab.dispose();
      geometries.rivet.dispose();
      geometries.scoreRing.dispose();
      proceduralTextures.original.dispose();
      proceduralTextures.zero.dispose();
      proceduralTextures.brushedRoughness.dispose();
      proceduralTextures.frostRoughness.dispose();
    };
  }, [geometries, proceduralTextures]);

  // Force shader recompile when toggling clearcoatRoughnessMap on frosted state change
  useEffect(() => {
    if (bodyMaterialRef.current) {
      bodyMaterialRef.current.needsUpdate = true;
    }
  }, [frosted]);

  // Track prefers-reduced-motion cleanly without causing per-frame re-renders
  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion();
    return subscribeReducedMotion((reduced) => {
      reducedMotionRef.current = reduced;
    });
  }, []);

  const activeLabelMap =
    customUrl && overrideTexture
      ? overrideTexture
      : proceduralTextures[variant];

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const viewportTier = getViewportTier(state.size.width);
    const reduced = reducedMotionRef.current;
    const activePreset =
      scrollStore.activeAct === 'studio-lab' && scrollStore.activePreset !== null
        ? CAMERA_PRESETS.find((p) => p.id === scrollStore.activePreset) ?? null
        : null;

    let targetX: number;
    let targetY: number;
    let targetZ: number;
    let targetRotX: number;
    let targetRotY: number;
    let targetRotZ: number;
    let targetScale: number;

    if (activePreset) {
      const tierScaleFactor =
        viewportTier === 'mobile'
          ? 0.62
          : viewportTier === 'tablet'
            ? 0.84
            : 1.0;
      targetX = 0;
      targetY =
        viewportTier === 'mobile'
          ? 0.3 + activePreset.elevation * 0.4
          : -0.02;
      targetZ = 0;
      targetRotX = activePreset.rotation[0];
      targetRotY = activePreset.rotation[1];
      targetRotZ = activePreset.rotation[2];
      targetScale = activePreset.scale * tierScaleFactor;
    } else {
      const pose = getResponsivePose(scrollStore.progress, viewportTier);
      targetX = pose.position[0];
      targetY = pose.position[1];
      targetZ = pose.position[2];
      targetRotX = pose.rotation[0];
      targetRotY = pose.rotation[1];
      targetRotZ = pose.rotation[2];
      targetScale = pose.scale;
    }

    // Apply interactive drag / keyboard offsets on top of both scroll poses and presets
    targetRotX += scrollStore.manualPitchOffset;
    targetRotY += scrollStore.manualYawOffset;

    if (!reduced) {
      // Gentle sinusoidal idle levitation and damped scroll-velocity banking
      const elapsed = state.clock.elapsedTime;
      targetY += Math.sin(elapsed * 1.55) * 0.055;
      const bank = THREE.MathUtils.clamp(
        scrollStore.velocity * 0.0035,
        -0.2,
        0.2,
      );
      targetRotZ += bank;
    }

    if (!initializedRef.current) {
      group.position.set(targetX, targetY, targetZ);
      group.rotation.set(targetRotX, targetRotY, targetRotZ);
      group.scale.setScalar(targetScale);
      initializedRef.current = true;
      return;
    }

    const damp = reduced ? 1 : 1 - Math.exp(-8 * Math.min(delta, 0.05));
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, damp);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, damp);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, damp);

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, damp);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, damp);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, damp);

    const nextScale = THREE.MathUtils.lerp(group.scale.x, targetScale, damp);
    group.scale.setScalar(nextScale);
  });

  return (
    <group ref={groupRef} name="coca-cola-355ml-can">
      {/* Labelled 211 cylindrical wall with vibrant gloss-lacquered finish */}
      <mesh
        geometry={geometries.body}
        dispose={null}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          ref={bodyMaterialRef}
          map={activeLabelMap}
          color="#FFFFFF"
          metalness={0.26}
          roughness={0.22}
          clearcoat={1.0}
          clearcoatRoughness={frosted ? 0.24 : 0.08}
          clearcoatRoughnessMap={
            frosted ? proceduralTextures.frostRoughness : null
          }
          envMapIntensity={0.95}
        />
      </mesh>

      {/* Brushed 211/202 aluminum tapered shoulder, rolled double-seam rim, and base dome */}
      <mesh
        geometry={geometries.shell}
        dispose={null}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#F0F3F6"
          metalness={0.93}
          roughness={1.0}
          roughnessMap={proceduralTextures.brushedRoughness}
          vertexColors
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Recessed 202 top lid with concentric countersink beads */}
      <mesh geometry={geometries.lid} dispose={null} receiveShadow>
        <meshStandardMaterial
          color="#EDF0F4"
          metalness={0.93}
          roughness={1.0}
          roughnessMap={proceduralTextures.brushedRoughness}
          vertexColors
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Subtle etched score-aperture contour under the pull-tab nose */}
      <mesh
        geometry={geometries.scoreRing}
        position={[0, CAN_DIMENSIONS.lidY + 0.011, 0.19]}
        dispose={null}
      >
        <meshStandardMaterial
          color="#9BA3B0"
          metalness={0.82}
          roughness={0.34}
          envMapIntensity={1.0}
        />
      </mesh>

      {/* Stay-on aluminum pull-tab positioned authentically off-center */}
      <mesh
        geometry={geometries.tab}
        position={[0, CAN_DIMENSIONS.lidY + 0.014, -0.025]}
        dispose={null}
        castShadow
      >
        <meshStandardMaterial
          color="#F0F3F6"
          metalness={0.93}
          roughness={1.0}
          roughnessMap={proceduralTextures.brushedRoughness}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Center aluminum rivet securing the pull-tab */}
      <mesh
        geometry={geometries.rivet}
        position={[0, CAN_DIMENSIONS.lidY + 0.024, 0.028]}
        dispose={null}
      >
        <meshStandardMaterial
          color="#E2E6EC"
          metalness={0.93}
          roughness={0.22}
          envMapIntensity={1.1}
        />
      </mesh>

      {/* Toggleable chilled condensation droplet InstancedMesh */}
      <CondensationLayer frosted={frosted} count={340} />
    </group>
  );
}
