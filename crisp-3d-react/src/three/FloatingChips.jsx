import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FLAVORS } from '../data/flavors.js';
import { getFlavorTextures, getSharedBumpTextures } from '../utils/textures.js';

const CHIP_SPECS = [
  { angle: 0.25, radius: 2.38, y: 1.25, z: 0.65, scale: 1.02, speed: 0.55, bobPhase: 0.2, tilt: 0.4 },
  { angle: 1.15, radius: 2.52, y: 0.15, z: -0.55, scale: 0.92, speed: -0.48, bobPhase: 1.4, tilt: -0.35 },
  { angle: 2.05, radius: 2.25, y: -1.18, z: 0.55, scale: 1.12, speed: 0.42, bobPhase: 2.6, tilt: 0.5 },
  { angle: 2.85, radius: 2.68, y: 1.12, z: -0.75, scale: 0.86, speed: -0.52, bobPhase: 3.3, tilt: -0.25 },
  { angle: 3.65, radius: 2.32, y: -0.32, z: 0.72, scale: 0.98, speed: 0.6, bobPhase: 4.1, tilt: 0.3 },
  { angle: 4.45, radius: 2.55, y: -1.32, z: -0.45, scale: 0.9, speed: -0.4, bobPhase: 4.9, tilt: -0.45 },
  { angle: 5.25, radius: 2.42, y: 0.88, z: 0.4, scale: 0.84, speed: 0.5, bobPhase: 5.7, tilt: 0.25 },
  { angle: 5.95, radius: 2.75, y: -0.55, z: -0.68, scale: 0.78, speed: -0.58, bobPhase: 0.9, tilt: -0.2 },
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function createWavyChipGeometry(radius = 0.46) {
  const size = radius * 2;
  const geo = new THREE.PlaneGeometry(size, size, 20, 20);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / radius;
    const v = y / radius;
    // Hyperbolic paraboloid saddle curve + subtle crispy ripple
    const z = radius * 0.24 * (u * u - v * v) + radius * 0.055 * Math.sin(u * 4.2) * Math.cos(v * 3.1);
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function FloatingChips({ activeFlavorIndex, motionRef, isPortrait }) {
  const meshRefs = useRef([]);
  const { gl } = useThree();

  const geometry = useMemo(() => createWavyChipGeometry(0.46), []);
  const { chipBumpTex } = useMemo(() => getSharedBumpTextures(), []);

  const chipTextures = useMemo(() => {
    const maxAniso = Math.min(4, gl.capabilities.getMaxAnisotropy() || 4);
    return FLAVORS.map((f) => getFlavorTextures(f, maxAniso).chipTex);
  }, [gl]);

  // Single shared chip material across all 8 meshes (disposed cleanly on unmount)
  const chipMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: chipTextures[0],
        bumpMap: chipBumpTex,
        bumpScale: 0.038,
        roughness: 0.62,
        metalness: 0.02,
        alphaTest: 0.42,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      }),
    [chipTextures, chipBumpTex]
  );

  useEffect(() => {
    return () => {
      chipMaterial.dispose();
    };
  }, [chipMaterial]);

  // Swap chip texture map ONLY when activeFlavorIndex actually changes
  useEffect(() => {
    chipMaterial.map = chipTextures[activeFlavorIndex] || chipTextures[0];
    chipMaterial.needsUpdate = true;
  }, [activeFlavorIndex, chipTextures, chipMaterial]);

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime;
    const { progress, biteFocus, lineupBlend, pointerX, pointerY } = motionRef.current;

    const chipFade = 1 - smoothstep(0.05, 0.78, lineupBlend);
    const spreadBoost = isPortrait ? 0.78 : 1.0;

    chipMaterial.opacity = Math.max(chipFade, 0.001);

    const visible = chipFade > 0.02;

    CHIP_SPECS.forEach((sp, i) => {
      const chip = meshRefs.current[i];
      if (!chip) return;

      chip.visible = visible;
      if (!visible) return;

      // Energetic vortex burst right as the bag leaps out of Crunchie's hands!
      const transitionBurst = Math.sin(clamp(1 - biteFocus, 0, 1) * Math.PI);
      const orbit =
        sp.angle + elapsed * 0.11 * Math.sign(sp.speed) + progress * 1.15 + transitionBurst * 1.6;
      const rSpread =
        sp.radius * spreadBoost * (1 - biteFocus * 0.22 + transitionBurst * 0.38 + lineupBlend * 0.55);
      // Orbit around center bag tightly in chapters 1-3 (clearing side specs), frame Crunchie on #bite
      const centerOffsetX = lerp(0, isPortrait ? 0.08 : 1.56, biteFocus) * (1 - lineupBlend);
      const packetTightenX = lerp(isPortrait ? 0.85 : 0.72, 1.0, biteFocus);

      const cx =
        centerOffsetX +
        Math.cos(orbit) * rSpread * packetTightenX +
        pointerX * (0.24 + (i % 3) * 0.08);
      const cy =
        (sp.y + (isPortrait ? 0.62 : 0.12)) * spreadBoost +
        Math.sin(elapsed * 1.25 + sp.bobPhase) * 0.14 -
        pointerY * (0.16 + (i % 2) * 0.08);
      const cz = sp.z * (1 - biteFocus * 0.45) + Math.sin(orbit * 1.3) * 0.28 + transitionBurst * 0.5;

      const freeRotX = sp.tilt * 0.65 + Math.sin(elapsed * 0.7 + sp.bobPhase) * 0.35;
      const freeRotY = Math.sin(elapsed * 0.55 + sp.bobPhase * 1.2) * 0.52;
      const heroRotX = sp.tilt * 0.55 + Math.sin(elapsed * 0.9 + sp.bobPhase) * 0.22;
      const heroRotY = Math.sin(elapsed * 0.65 + sp.bobPhase * 1.3) * 0.42;

      chip.scale.setScalar(sp.scale * lerp(0.15, lerp(0.82, 0.88, biteFocus), chipFade));
      chip.position.set(cx, cy, cz);
      chip.rotation.x = lerp(freeRotX, heroRotX, biteFocus);
      chip.rotation.y = lerp(freeRotY, heroRotY, biteFocus);
      chip.rotation.z = Math.sin(elapsed * 0.6 + sp.bobPhase) * 0.32;
    });
  });

  return (
    <group>
      {CHIP_SPECS.map((sp, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          geometry={geometry}
          material={chipMaterial}
          scale={sp.scale}
        />
      ))}
    </group>
  );
}
