'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { ActId, LightMood } from '@/types/showcase';
import { getResponsivePose, getViewportTier } from '@/lib/choreography';
import { scrollStore } from '@/lib/scrollStore';

export interface StudioLightingProps {
  activeAct?: ActId;
}

interface MoodLightingPreset {
  ambientIntensity: number;
  keyIntensity: number;
  keyColor: THREE.Color;
  rimIntensity: number;
  rimColor: THREE.Color;
}

const MOOD_PRESETS: Record<LightMood, MoodLightingPreset> = {
  crimson: {
    ambientIntensity: 0.52,
    keyIntensity: 2.45,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 1.75,
    rimColor: new THREE.Color('#FFE8E8'),
  },
  paper: {
    ambientIntensity: 0.58,
    keyIntensity: 2.3,
    keyColor: new THREE.Color('#FFFBF5'),
    rimIntensity: 1.45,
    rimColor: new THREE.Color('#E8EEF6'),
  },
  obsidian: {
    ambientIntensity: 0.36,
    keyIntensity: 2.65,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 2.3,
    rimColor: new THREE.Color('#FF9EA2'),
  },
  studio: {
    ambientIntensity: 0.62,
    keyIntensity: 2.4,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 1.65,
    rimColor: new THREE.Color('#F4F6FA'),
  },
};

export function StudioLighting({ activeAct }: StudioLightingProps) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame((state, delta) => {
    const tier = getViewportTier(state.size.width);
    const mood: LightMood =
      scrollStore.activePreset !== null
        ? 'studio'
        : getResponsivePose(scrollStore.progress, tier).lightMood;
    const preset = MOOD_PRESETS[mood];
    const alpha = 1 - Math.exp(-6 * Math.min(delta, 0.05));

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        preset.ambientIntensity,
        alpha,
      );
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
      {/* 100% procedural studio reflection environment: zero external HDRI URLs */}
      <Environment resolution={256} frames={1}>
        {/* Primary vertical studio softbox strip for clean cylindrical specular highlight */}
        <Lightformer
          form="rect"
          intensity={3.1}
          color="#FFFFFF"
          position={[4.2, 1.0, 3.6]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[2.1, 7.6, 1]}
        />
        {/* Crisp cool back-left rim strip separating the 211 silhouette */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#EEF3FF"
          position={[-4.6, 1.4, -2.4]}
          rotation={[0, Math.PI * 0.68, 0]}
          scale={[1.8, 7.2, 1]}
        />
        {/* Overhead circular softbox illuminating the 202 rim lip and pull-tab */}
        <Lightformer
          form="ring"
          intensity={2.1}
          color="#FFFFFF"
          position={[0, 5.4, 1.1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[4.2, 4.2, 1]}
        />
        {/* Warm archival paper under-fill lifting the concave aluminum base dome */}
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#FAF7F2"
          position={[0, -3.6, 2.2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[6.5, 3.2, 1]}
        />
      </Environment>

      <ambientLight ref={ambientRef} intensity={0.52} />

      <directionalLight
        ref={keyLightRef}
        position={[3.8, 4.6, 4.2]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
      />

      <directionalLight
        ref={rimLightRef}
        position={[-4.2, 2.5, -3.4]}
        intensity={1.6}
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
