'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'three';
import type { ActId, LightMood } from '@/types/showcase';
import { getResponsivePose, getViewportTier } from '@/lib/choreography';
import { scrollStore } from '@/lib/scrollStore';

export interface StudioLightingProps {
  activeAct?: ActId;
}

interface MoodLightingPreset {
  hemiIntensity: number;
  hemiGroundColor: THREE.Color;
  keyIntensity: number;
  keyColor: THREE.Color;
  rimIntensity: number;
  rimColor: THREE.Color;
}

const MOOD_PRESETS: Record<LightMood, MoodLightingPreset> = {
  crimson: {
    hemiIntensity: 0.36,
    hemiGroundColor: new THREE.Color('#B8B0A8'),
    keyIntensity: 0.98,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 0.48,
    rimColor: new THREE.Color('#FFE8E8'),
  },
  paper: {
    hemiIntensity: 0.4,
    hemiGroundColor: new THREE.Color('#C4BCB4'),
    keyIntensity: 0.95,
    keyColor: new THREE.Color('#FFFBF5'),
    rimIntensity: 0.44,
    rimColor: new THREE.Color('#E8F0FA'),
  },
  obsidian: {
    hemiIntensity: 0.34,
    hemiGroundColor: new THREE.Color('#9E9892'),
    keyIntensity: 1.06,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 0.68,
    rimColor: new THREE.Color('#FFB8BC'),
  },
  studio: {
    hemiIntensity: 0.4,
    hemiGroundColor: new THREE.Color('#BEB7B0'),
    keyIntensity: 0.98,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 0.48,
    rimColor: new THREE.Color('#F2F6FC'),
  },
};

function createStudioCycloramaTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    const empty = new THREE.CanvasTexture(
      undefined as unknown as HTMLCanvasElement,
    );
    empty.colorSpace = THREE.SRGBColorSpace;
    return empty;
  }

  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Rich dark negative-fill studio dome grading cleanly through mid-charcoal horizon
    const vGrad = ctx.createLinearGradient(0, 0, 0, height);
    vGrad.addColorStop(0.0, '#1A1718');
    vGrad.addColorStop(0.28, '#292526');
    vGrad.addColorStop(0.5, '#46413F');
    vGrad.addColorStop(0.72, '#302B2A');
    vGrad.addColorStop(1.0, '#1E1B1A');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle periodic negative-fill flags and studio walls for metallic contrast
    const cols = 128;
    const colW = width / cols;
    for (let i = 0; i < cols; i += 1) {
      const u = i / cols;
      const theta = u * Math.PI * 2;
      const flagShade =
        Math.sin(2 * theta + 0.4) * 0.5 + Math.cos(3 * theta - 0.8) * 0.5;
      if (flagShade > 0.1) {
        const alpha = Math.min(0.32, (flagShade - 0.1) * 0.28);
        ctx.fillStyle = `rgba(26, 23, 24, ${alpha.toFixed(3)})`;
        ctx.fillRect(i * colW, 0, colW + 1, height);
      } else if (flagShade < -0.15) {
        const alpha = Math.min(0.18, (-flagShade - 0.15) * 0.18);
        ctx.fillStyle = `rgba(116, 110, 106, ${alpha.toFixed(3)})`;
        ctx.fillRect(i * colW, height * 0.18, colW + 1, height * 0.64);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

function createSoftboxScrimTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    const empty = new THREE.CanvasTexture(
      undefined as unknown as HTMLCanvasElement,
    );
    empty.colorSpace = THREE.SRGBColorSpace;
    return empty;
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    for (let y = 0; y < size; y += 1) {
      const ny = (y / (size - 1)) * 2 - 1;
      const wy = Math.pow(Math.max(0, Math.cos((ny * Math.PI) / 2)), 1.65);

      for (let x = 0; x < size; x += 1) {
        const nx = (x / (size - 1)) * 2 - 1;
        // Gaussian horizontal feather + soft edge taper -> creamy wrap, zero hard rectangle bar
        const gaussX = Math.exp(-(nx * nx) / 0.34);
        const edgeX = Math.pow(Math.max(0, Math.cos((nx * Math.PI) / 2)), 1.15);
        const alpha = Math.min(1, Math.max(0, gaussX * edgeX * wy));

        const idx = (y * size + x) * 4;
        data[idx] = 255;
        data[idx + 1] = 255;
        data[idx + 2] = 255;
        data[idx + 3] = Math.round(alpha * 255);
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createRingSilkTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    const empty = new THREE.CanvasTexture(
      undefined as unknown as HTMLCanvasElement,
    );
    empty.colorSpace = THREE.SRGBColorSpace;
    return empty;
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    for (let y = 0; y < size; y += 1) {
      const ny = (y / (size - 1)) * 2 - 1;
      for (let x = 0; x < size; x += 1) {
        const nx = (x / (size - 1)) * 2 - 1;
        const r = Math.hypot(nx, ny);
        const ringDelta = (r - 0.62) / 0.22;
        const edgeFade = Math.max(0, 1 - Math.max(0, (r - 0.78) / 0.2));
        const alpha = Math.min(1, Math.exp(-ringDelta * ringDelta) * edgeFade);

        const idx = (y * size + x) * 4;
        data[idx] = 255;
        data[idx + 1] = 255;
        data[idx + 2] = 255;
        data[idx + 3] = Math.round(alpha * 255);
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createBounceCardTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    const empty = new THREE.CanvasTexture(
      undefined as unknown as HTMLCanvasElement,
    );
    empty.colorSpace = THREE.SRGBColorSpace;
    return empty;
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    for (let y = 0; y < size; y += 1) {
      const ny = (y / (size - 1)) * 2 - 1;
      for (let x = 0; x < size; x += 1) {
        const nx = (x / (size - 1)) * 2 - 1;
        const r = Math.hypot(nx, ny);
        const alpha =
          r >= 1 ? 0 : Math.pow(Math.max(0, Math.cos((r * Math.PI) / 2)), 1.4);

        const idx = (y * size + x) * 4;
        data[idx] = 255;
        data[idx + 1] = 255;
        data[idx + 2] = 255;
        data[idx + 3] = Math.round(alpha * 255);
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

interface FeatheredSoftboxProps {
  map: THREE.Texture;
  color: string;
  intensity: number;
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
}

function FeatheredSoftbox({
  map,
  color,
  intensity,
  position,
  scale,
  rotation,
}: FeatheredSoftboxProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const hdrColor = useMemo(
    () => new THREE.Color(color).multiplyScalar(intensity),
    [color, intensity],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || rotation) return;
    mesh.lookAt(0, 0, 0);
  }, [position, rotation]);

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={map}
        color={hdrColor}
        transparent
        depthWrite={false}
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function StudioLighting({ activeAct }: StudioLightingProps) {
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const envTextures = useMemo(() => {
    return {
      cyclorama: createStudioCycloramaTexture(),
      softbox: createSoftboxScrimTexture(),
      ringSilk: createRingSilkTexture(),
      bounceCard: createBounceCardTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      envTextures.cyclorama.dispose();
      envTextures.softbox.dispose();
      envTextures.ringSilk.dispose();
      envTextures.bounceCard.dispose();
    };
  }, [envTextures]);

  useFrame((state, delta) => {
    const tier = getViewportTier(state.size.width);
    const mood: LightMood =
      scrollStore.activePreset !== null
        ? 'studio'
        : getResponsivePose(scrollStore.progress, tier).lightMood;
    const preset = MOOD_PRESETS[mood];
    const alpha = 1 - Math.exp(-6 * Math.min(delta, 0.05));

    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        preset.hemiIntensity,
        alpha,
      );
      hemiRef.current.groundColor.lerp(preset.hemiGroundColor, alpha);
    }

    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        preset.keyIntensity,
        alpha,
      );
      keyLightRef.current.color.lerp(preset.keyColor, alpha);
    }

    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        preset.rimIntensity,
        alpha,
      );
      rimLightRef.current.color.lerp(preset.rimColor, alpha);
    }
  });

  return (
    <>
      {/* Commercial beverage studio rig: negative-fill dome + feathered scrim softboxes */}
      <Environment resolution={256} frames={1}>
        {/* Cyclorama gradient dome: deep shadow negative-fill grading smoothly through warm charcoal horizon */}
        <mesh scale={28}>
          <sphereGeometry args={[1, 48, 32]} />
          <meshBasicMaterial
            map={envTextures.cyclorama}
            side={THREE.BackSide}
            toneMapped={false}
          />
        </mesh>

        {/* Primary feathered vertical key scrim creating creamy specular roll across shoulder & lacquer */}
        <FeatheredSoftbox
          map={envTextures.softbox}
          color="#FFFDF9"
          intensity={2.05}
          position={[4.6, 1.8, 4.4]}
          scale={[4.8, 10.5, 1]}
        />

        {/* Broad feathered warm fill scrim wrapping the left flank softly with zero hard bar edge */}
        <FeatheredSoftbox
          map={envTextures.softbox}
          color="#FFF7F0"
          intensity={0.82}
          position={[-5.4, 0.8, 3.2]}
          scale={[7.5, 10.5, 1]}
        />

        {/* Subtle cool back-left edge kicker separating the left silhouette */}
        <FeatheredSoftbox
          map={envTextures.softbox}
          color="#EEF4FF"
          intensity={1.2}
          position={[-3.6, 2.2, -5.0]}
          scale={[4.0, 9.0, 1]}
        />

        {/* Back-right silver rim kicker carving crisp brushed aluminum shoulder contrast */}
        <FeatheredSoftbox
          map={envTextures.softbox}
          color="#F4F7FC"
          intensity={1.15}
          position={[3.8, 1.6, -4.6]}
          scale={[3.8, 8.8, 1]}
        />

        {/* Overhead soft ring silk illuminating the recessed aluminum lid and pull-tab */}
        <FeatheredSoftbox
          map={envTextures.ringSilk}
          color="#FFFFFF"
          intensity={1.75}
          position={[0, 6.0, 0.9]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7.2, 7.2, 1]}
        />

        {/* Lower warm-silver bounce card lifting the concave base dome and standing chime */}
        <FeatheredSoftbox
          map={envTextures.bounceCard}
          color="#EAE3DC"
          intensity={1.15}
          position={[0, -4.6, 1.2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[11.0, 11.0, 1]}
        />
      </Environment>

      <hemisphereLight ref={hemiRef} args={['#FFFFFF', '#B8B0A8', 0.36]} />

      <directionalLight
        ref={keyLightRef}
        position={[4.0, 4.4, 4.6]}
        intensity={0.98}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
      />

      <directionalLight
        ref={rimLightRef}
        position={[-4.2, 2.6, -3.2]}
        intensity={0.48}
      />

      {activeAct === 'studio-lab' ? (
        <ContactShadows
          position={[0, -1.55, 0]}
          opacity={0.32}
          scale={5.4}
          blur={2.4}
          far={3.6}
          resolution={256}
          frames={1}
          color="#111111"
        />
      ) : null}
    </>
  );
}
