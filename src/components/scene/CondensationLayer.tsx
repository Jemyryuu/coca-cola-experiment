'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateDropletTransforms } from '@/lib/canGeometry';

export interface CondensationLayerProps {
  frosted: boolean;
  count?: number;
}

const MIN_SCALE = 0.0001;
const SETTLE_EPSILON = 0.0005;

export function CondensationLayer({
  frosted,
  count = 340,
}: CondensationLayerProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const currentScaleRef = useRef<number>(frosted ? 1.0 : MIN_SCALE);
  const needsSyncRef = useRef<boolean>(true);
  const dummyRef = useRef<THREE.Object3D | null>(null);

  const transforms = useMemo(
    () => generateDropletTransforms(count, 1886),
    [count],
  );

  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 16, 12), []);

  const dropletMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        metalness: 0.0,
        roughness: 0.02,
        transmission: 0.95,
        ior: 1.333,
        thickness: 0.028,
        attenuationColor: new THREE.Color('#FFFFFF'),
        attenuationDistance: 1.5,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        specularIntensity: 1.0,
        envMapIntensity: 1.75,
        transparent: false,
      }),
    [],
  );

  useEffect(() => {
    needsSyncRef.current = true;
  }, [frosted, transforms]);

  useEffect(() => {
    return () => {
      sphereGeo.dispose();
      dropletMat.dispose();
    };
  }, [sphereGeo, dropletMat]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const targetScale = frosted ? 1.0 : MIN_SCALE;
    const diff = Math.abs(targetScale - currentScaleRef.current);

    if (!needsSyncRef.current && diff <= SETTLE_EPSILON) {
      return;
    }

    const alpha = 1 - Math.exp(-10 * Math.min(delta, 0.05));
    const nextScale =
      diff <= SETTLE_EPSILON
        ? targetScale
        : THREE.MathUtils.lerp(currentScaleRef.current, targetScale, alpha);
    currentScaleRef.current = nextScale;

    if (nextScale <= MIN_SCALE * 4 && !frosted) {
      mesh.visible = false;
      needsSyncRef.current = false;
      return;
    }

    mesh.visible = true;

    if (!dummyRef.current) {
      dummyRef.current = new THREE.Object3D();
    }
    const dummy = dummyRef.current;

    for (let i = 0; i < transforms.length; i += 1) {
      const t = transforms[i];
      dummy.position.set(t.position[0], t.position[1], t.position[2]);
      dummy.rotation.set(t.rotation[0], t.rotation[1], t.rotation[2]);
      dummy.scale.set(
        t.scale[0] * nextScale,
        t.scale[1] * nextScale,
        t.scale[2] * nextScale,
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;

    if (Math.abs(targetScale - nextScale) <= SETTLE_EPSILON) {
      needsSyncRef.current = false;
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[sphereGeo, dropletMat, count]}
      dispose={null}
      frustumCulled={false}
    />
  );
}
