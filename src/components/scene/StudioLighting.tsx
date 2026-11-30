'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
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
  bounceIntensity: number;
  bounceColor: THREE.Color;
  domeColor: THREE.Color;
  floorColor: THREE.Color;
  keyScrimColor: THREE.Color;
  fillColor: THREE.Color;
  ringColor: THREE.Color;
  rimKickerColor: THREE.Color;
}

function hdrColor(hex: string, intensity: number): THREE.Color {
  return new THREE.Color(hex).multiplyScalar(intensity);
}

const MOOD_PRESETS: Record<LightMood, MoodLightingPreset> = {
  crimson: {
    hemiIntensity: 0.36,
    hemiGroundColor: new THREE.Color('#C85256'),
    keyIntensity: 0.98,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 0.5,
    rimColor: new THREE.Color('#FFE8E8'),
    bounceIntensity: 0.55,
    bounceColor: new THREE.Color('#FF3B42'),
    domeColor: hdrColor('#8F0B12', 1.0),
    floorColor: hdrColor('#E62028', 1.25),
    keyScrimColor: hdrColor('#FFFBF4', 1.95),
    fillColor: hdrColor('#FFCCC8', 1.1),
    ringColor: hdrColor('#FFFFFF', 1.7),
    rimKickerColor: hdrColor('#FFDFDF', 1.35),
  },
  paper: {
    hemiIntensity: 0.42,
    hemiGroundColor: new THREE.Color('#EAE2D6'),
    keyIntensity: 0.95,
    keyColor: new THREE.Color('#FFFBF5'),
    rimIntensity: 0.44,
    rimColor: new THREE.Color('#FFFFFF'),
    bounceIntensity: 0.45,
    bounceColor: new THREE.Color('#FAF7F2'),
    domeColor: hdrColor('#CFC5B8', 1.0),
    floorColor: hdrColor('#FAF7F2', 1.15),
    keyScrimColor: hdrColor('#FFFBF4', 1.9),
    fillColor: hdrColor('#FAF7F2', 1.15),
    ringColor: hdrColor('#FFFFFF', 1.65),
    rimKickerColor: hdrColor('#FFFFFF', 1.35),
  },
  obsidian: {
    hemiIntensity: 0.34,
    hemiGroundColor: new THREE.Color('#3A282C'),
    keyIntensity: 1.06,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 0.78,
    rimColor: new THREE.Color('#FF6B70'),
    bounceIntensity: 0.28,
    bounceColor: new THREE.Color('#FF4D54'),
    domeColor: hdrColor('#121216', 1.0),
    floorColor: hdrColor('#2A1216', 1.15),
    keyScrimColor: hdrColor('#FFFFFF', 2.05),
    fillColor: hdrColor('#484A54', 1.25),
    ringColor: hdrColor('#FFFFFF', 1.75),
    rimKickerColor: hdrColor('#FF4D54', 1.95),
  },
  studio: {
    hemiIntensity: 0.42,
    hemiGroundColor: new THREE.Color('#E6E8EC'),
    keyIntensity: 0.96,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 0.48,
    rimColor: new THREE.Color('#F2F6FC'),
    bounceIntensity: 0.42,
    bounceColor: new THREE.Color('#FFFFFF'),
    domeColor: hdrColor('#DCDCE2', 1.0),
    floorColor: hdrColor('#FFFFFF', 1.15),
    keyScrimColor: hdrColor('#FFFDF9', 1.95),
    fillColor: hdrColor('#FFFFFF', 1.15),
    ringColor: hdrColor('#FFFFFF', 1.7),
    rimKickerColor: hdrColor('#F4F7FC', 1.35),
  },
};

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

interface EnvRigChannel {
  material: THREE.MeshBasicMaterial;
  lastBaked: THREE.Color;
  getTarget: (preset: MoodLightingPreset) => THREE.Color;
}

interface ProceduralEnvRig {
  envScene: THREE.Scene;
  cubeRT: THREE.WebGLCubeRenderTarget;
  cubeCamera: THREE.CubeCamera;
  channels: EnvRigChannel[];
  dispose: () => void;
}

const ENV_CHANNEL_THRESHOLD = 0.008;

function resolveActiveMood(
  width: number,
  activeActProp?: ActId,
): LightMood {
  if (
    scrollStore.activePreset !== null ||
    scrollStore.activeAct === 'studio-lab' ||
    activeActProp === 'studio-lab'
  ) {
    return 'studio';
  }
  const tier = getViewportTier(width);
  return getResponsivePose(scrollStore.progress, tier).lightMood;
}

function createProceduralEnvRig(initialMood: LightMood): ProceduralEnvRig {
  const initialPreset = MOOD_PRESETS[initialMood];
  const envScene = new THREE.Scene();

  const cubeRT = new THREE.WebGLCubeRenderTarget(128, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });
  const cubeCamera = new THREE.CubeCamera(0.1, 100, cubeRT);

  const softboxTex = createSoftboxScrimTexture();
  const ringSilkTex = createRingSilkTexture();
  const bounceCardTex = createBounceCardTexture();

  const domeGeo = new THREE.SphereGeometry(28, 32, 24);
  const planeGeo = new THREE.PlaneGeometry(1, 1);

  const domeMat = new THREE.MeshBasicMaterial({
    color: initialPreset.domeColor.clone(),
    side: THREE.BackSide,
    toneMapped: false,
  });
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  envScene.add(domeMesh);

  const makeCard = (
    map: THREE.Texture,
    initialColor: THREE.Color,
    position: [number, number, number],
    scale: [number, number],
  ): THREE.MeshBasicMaterial => {
    const mat = new THREE.MeshBasicMaterial({
      map,
      color: initialColor.clone(),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(planeGeo, mat);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(scale[0], scale[1], 1);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    return mat;
  };

  // Feathered studio bounce & scrim rig synced dynamically to active chapter mood
  const floorMat = makeCard(
    bounceCardTex,
    initialPreset.floorColor,
    [0, -5.2, 1.0],
    [14, 14],
  );
  const keyScrimMat = makeCard(
    softboxTex,
    initialPreset.keyScrimColor,
    [4.2, 1.5, 4.4],
    [4.2, 9.5],
  );
  const fillMat = makeCard(
    softboxTex,
    initialPreset.fillColor,
    [-4.8, 1.0, 3.0],
    [5.2, 8.5],
  );
  const ringMat = makeCard(
    ringSilkTex,
    initialPreset.ringColor,
    [0, 5.8, 1.0],
    [7.2, 7.2],
  );
  const rimKickerMat = makeCard(
    softboxTex,
    initialPreset.rimKickerColor,
    [-3.0, 2.0, -5.2],
    [4.2, 8.5],
  );

  const channels: EnvRigChannel[] = [
    {
      material: domeMat,
      lastBaked: domeMat.color.clone(),
      getTarget: (p) => p.domeColor,
    },
    {
      material: floorMat,
      lastBaked: floorMat.color.clone(),
      getTarget: (p) => p.floorColor,
    },
    {
      material: keyScrimMat,
      lastBaked: keyScrimMat.color.clone(),
      getTarget: (p) => p.keyScrimColor,
    },
    {
      material: fillMat,
      lastBaked: fillMat.color.clone(),
      getTarget: (p) => p.fillColor,
    },
    {
      material: ringMat,
      lastBaked: ringMat.color.clone(),
      getTarget: (p) => p.ringColor,
    },
    {
      material: rimKickerMat,
      lastBaked: rimKickerMat.color.clone(),
      getTarget: (p) => p.rimKickerColor,
    },
  ];

  const dispose = () => {
    cubeRT.dispose();
    domeGeo.dispose();
    planeGeo.dispose();
    domeMat.dispose();
    floorMat.dispose();
    keyScrimMat.dispose();
    fillMat.dispose();
    ringMat.dispose();
    rimKickerMat.dispose();
    softboxTex.dispose();
    ringSilkTex.dispose();
    bounceCardTex.dispose();
  };

  return { envScene, cubeRT, cubeCamera, channels, dispose };
}

function bakeCubeEnvironment(
  gl: THREE.WebGLRenderer,
  rig: ProceduralEnvRig,
): void {
  const prevAutoClear = gl.autoClear;
  gl.autoClear = true;
  rig.cubeCamera.update(gl, rig.envScene);
  gl.autoClear = prevAutoClear;

  // Force WebGLCubeUVMaps to regenerate PMREM mipmaps for updated cube faces
  rig.cubeRT.texture.pmremVersion += 1;

  for (const channel of rig.channels) {
    channel.lastBaked.copy(channel.material.color);
  }
}

function attachCubeEnvironment(
  targetScene: THREE.Scene,
  gl: THREE.WebGLRenderer,
  rig: ProceduralEnvRig,
): THREE.Texture | null {
  const prevEnvironment = targetScene.environment;
  bakeCubeEnvironment(gl, rig);
  targetScene.environment = rig.cubeRT.texture;
  return prevEnvironment;
}

export function StudioLighting({ activeAct }: StudioLightingProps) {
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const bounceLightRef = useRef<THREE.DirectionalLight>(null);
  const envRigRef = useRef<ProceduralEnvRig | null>(null);
  const activeActRef = useRef<ActId | undefined>(activeAct);

  const getThree = useThree((state) => state.get);

  useEffect(() => {
    activeActRef.current = activeAct;
  }, [activeAct]);

  useLayoutEffect(() => {
    const { gl, scene, size } = getThree();
    const initialMood = resolveActiveMood(size.width, activeActRef.current);
    const rig = createProceduralEnvRig(initialMood);
    envRigRef.current = rig;

    const prevEnvironment = attachCubeEnvironment(scene, gl, rig);

    return () => {
      scene.environment = prevEnvironment;
      envRigRef.current = null;
      rig.dispose();
    };
  }, [getThree]);

  useFrame((state, delta) => {
    const mood = resolveActiveMood(state.size.width, activeActRef.current);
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

    if (bounceLightRef.current) {
      bounceLightRef.current.intensity = THREE.MathUtils.lerp(
        bounceLightRef.current.intensity,
        preset.bounceIntensity,
        alpha,
      );
      bounceLightRef.current.color.lerp(preset.bounceColor, alpha);
    }

    const rig = envRigRef.current;
    if (!rig) return;

    let needsRebake = false;
    for (const channel of rig.channels) {
      const target = channel.getTarget(preset);
      const current = channel.material.color;
      current.lerp(target, alpha);

      if (
        Math.abs(current.r - target.r) < 0.001 &&
        Math.abs(current.g - target.g) < 0.001 &&
        Math.abs(current.b - target.b) < 0.001
      ) {
        current.copy(target);
      }

      if (
        Math.abs(current.r - channel.lastBaked.r) > ENV_CHANNEL_THRESHOLD ||
        Math.abs(current.g - channel.lastBaked.g) > ENV_CHANNEL_THRESHOLD ||
        Math.abs(current.b - channel.lastBaked.b) > ENV_CHANNEL_THRESHOLD
      ) {
        needsRebake = true;
      }
    }

    if (needsRebake) {
      bakeCubeEnvironment(state.gl, rig);
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiRef} args={['#FFFFFF', '#C85256', 0.36]} />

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
        intensity={0.5}
        color="#FFE8E8"
      />

      <directionalLight
        ref={bounceLightRef}
        position={[0.4, -4.5, 2.6]}
        intensity={0.55}
        color="#FF3B42"
      />

      {activeAct === 'studio-lab' ? (
        <ContactShadows
          position={[0, -0.87, 0]}
          opacity={0.2}
          scale={3.8}
          blur={2.8}
          far={2.6}
          resolution={256}
          color="#111111"
        />
      ) : null}
    </>
  );
}
