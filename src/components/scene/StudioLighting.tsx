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
  hemiIntensity: number;
  hemiGroundColor: THREE.Color;
  keyIntensity: number;
  keyColor: THREE.Color;
  rimIntensity: number;
  rimColor: THREE.Color;
}

const MOOD_PRESETS: Record<LightMood, MoodLightingPreset> = {
  crimson: {
    hemiIntensity: 0.42,
    hemiGroundColor: new THREE.Color('#B8B0A8'),
    keyIntensity: 0.95,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 0.5,
    rimColor: new THREE.Color('#FFE8E8'),
  },
  paper: {
    hemiIntensity: 0.45,
    hemiGroundColor: new THREE.Color('#C4BCB4'),
    keyIntensity: 0.92,
    keyColor: new THREE.Color('#FFFBF5'),
    rimIntensity: 0.45,
    rimColor: new THREE.Color('#E8F0FA'),
  },
  obsidian: {
    hemiIntensity: 0.38,
    hemiGroundColor: new THREE.Color('#A6A09A'),
    keyIntensity: 1.05,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 0.72,
    rimColor: new THREE.Color('#FFB8BC'),
  },
  studio: {
    hemiIntensity: 0.46,
    hemiGroundColor: new THREE.Color('#C0B9B2'),
    keyIntensity: 0.95,
    keyColor: new THREE.Color('#FFFFFF'),
    rimIntensity: 0.5,
    rimColor: new THREE.Color('#F2F6FC'),
  },
};

export function StudioLighting({ activeAct }: StudioLightingProps) {
  const hemiRef = useRef<THREE.HemisphereLight>(null);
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
      {/* 100% procedural commercial studio cyclorama environment: balanced metallic silver reflections, zero black voids */}
      <Environment resolution={256} frames={1}>
        {/* Neutral studio mid-gray cyclorama dome gives brushed aluminum true metallic body tone while eliminating pitch-black voids */}
        <mesh scale={28}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="#8E8A86" side={THREE.BackSide} />
        </mesh>

        {/* Primary vertical key softbox creating one clean, appetizing cylindrical specular highlight */}
        <Lightformer
          form="rect"
          intensity={1.65}
          color="#FFFFFF"
          position={[4.4, 1.4, 4.2]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[2.6, 8.5, 1]}
        />

        {/* Soft warm fill card wrapping the opposite flank so red stays vivid without washing out */}
        <Lightformer
          form="rect"
          intensity={0.75}
          color="#FFF6EE"
          position={[-4.8, 1.0, 3.0]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[4.0, 7.5, 1]}
        />

        {/* Crisp circular overhead silk ring illuminating the brushed aluminum rim and pull-tab */}
        <Lightformer
          form="ring"
          intensity={1.35}
          color="#FFFFFF"
          position={[0, 5.8, 1.0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[4.5, 4.5, 1]}
        />

        {/* Wide bright floor bounce card lifting the aluminum base chime to clean brushed silver */}
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#EAE4DD"
          position={[0, -5.2, 1.0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[12, 12, 1]}
        />

        {/* Subtle cool back-left rim softbox separating the silhouette cleanly */}
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#F0F5FF"
          position={[-3.0, 2.0, -5.2]}
          rotation={[0, Math.PI * 0.82, 0]}
          scale={[3.0, 7.5, 1]}
        />
      </Environment>

      <hemisphereLight ref={hemiRef} args={['#FFFFFF', '#B8B0A8', 0.42]} />

      <directionalLight
        ref={keyLightRef}
        position={[3.8, 4.8, 4.8]}
        intensity={0.95}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
      />

      <directionalLight
        ref={rimLightRef}
        position={[-4.2, 2.6, -3.2]}
        intensity={0.5}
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
