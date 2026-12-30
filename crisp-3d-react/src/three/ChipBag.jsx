import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getFlavorTextures, getSharedBumpTextures } from '../utils/textures.js';

const BAG_W = 2.08;
const BAG_H = 2.86;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

let cachedPouchGeometry = null;
function getPouchGeometry() {
  if (cachedPouchGeometry) return cachedPouchGeometry;

  const segX = 48;
  const segY = 64;
  const geo = new THREE.PlaneGeometry(BAG_W, BAG_H, segX, segY);
  const pos = geo.attributes.position;
  const hw = BAG_W / 2;
  const hh = BAG_H / 2;

  for (let i = 0; i < pos.count; i++) {
    const rawX = pos.getX(i);
    const rawY = pos.getY(i);
    const u = rawX / hw;
    const v = rawY / hh;
    const absU = Math.abs(u);
    const absV = Math.abs(v);

    const belly = 1 + 0.032 * Math.cos(v * Math.PI * 0.9) - 0.028 * Math.pow(absV, 3);
    const x = rawX * belly;
    let y = rawY;
    let z = 0;

    const sealStart = 0.84;
    if (absV < sealStart) {
      const nv = v / sealStart;
      const edgeX = Math.pow(Math.max(0, 1 - Math.pow(absU, 2.15)), 0.56);
      const edgeY = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(nv), 2.35)), 0.48);
      const depth = 0.44 * edgeX * edgeY;

      const cornerProx = smoothstep(0.45, 0.96, absV) * smoothstep(0.2, 1.0, absU);
      const seamWrinkle = smoothstep(0.58, 0.84, absV) * (1 - absU * 0.65);
      const wrinkle =
        0.016 * cornerProx * Math.sin(u * 14 + v * 11) +
        0.014 * seamWrinkle * Math.sin(u * 22) * Math.cos(v * 9) +
        0.008 * edgeX * Math.sin(v * 8.5 + u * 2.5);

      z = depth + wrinkle;
    } else {
      const flapT = (absV - sealStart) / (1 - sealStart);
      const rib = 0.006 * Math.sin(u * 52) * flapT;
      z = 0.006 * (1 - flapT) + rib;

      if (absV > 0.978) {
        y += Math.sign(v) * 0.014 * (Math.floor((u + 1) * 28) % 2 === 0 ? 1 : -0.4);
      }
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  cachedPouchGeometry = geo;
  return geo;
}

export default function ChipBag({ flavor, index, motionRef, isPortrait }) {
  const groupRef = useRef();
  const scaleRef = useRef(0.001);
  const posXRef = useRef(0);
  const posYRef = useRef(-5.4);
  const posZRef = useRef(0);
  const rotYRef = useRef(0);
  const rotXRef = useRef(0);
  const rotZRef = useRef(0);
  const { gl } = useThree();

  const geometry = useMemo(() => getPouchGeometry(), []);
  const { foilBumpTex } = useMemo(() => getSharedBumpTextures(), []);
  const textures = useMemo(() => {
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy() || 4);
    return getFlavorTextures(flavor, maxAniso);
  }, [flavor, gl]);

  useFrame((state, delta) => {
    const bag = groupRef.current;
    if (!bag) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const m = motionRef.current;

    const {
      progress,
      biteFocus,
      lineupBlend,
      activeIndex,
      configSelection,
      configSizeScale,
      dragAngle,
      flipAngle,
      pointerX,
      pointerY,
    } = m;

    const isTrio = configSelection === 'trio';
    const isHero = index === activeIndex;
    const isConfigBagVisible = isTrio || isHero;

    const heroY = isPortrait ? 0.86 : 0.02;
    const heroScale = isPortrait ? 0.78 : 1.0;

    const configCenterX = isPortrait ? 0.0 : -1.78;
    const configCenterY = isPortrait ? 1.48 : 0.06;
    const trioSpread = isPortrait ? 1.15 : 1.34;
    const configX = isTrio ? configCenterX + (index - 1) * trioSpread : configCenterX;
    const configY =
      configCenterY +
      (isTrio && index === 1 ? 0.14 : 0) +
      Math.sin(elapsed * 1.45 + index * 0.7) * 0.05;
    const configZ = isTrio ? (index === 1 ? 0.35 : -0.35) : 0.15;
    const configScale = isTrio
      ? isPortrait
        ? 0.56
        : 0.72
      : (isPortrait ? 0.68 : 1.06) * (configSizeScale || 1);

    // Cinematic 3D Hand-Off Arc: leaps straight out of Crunchie's chest hands -> sweeps up -> 360° flip -> lands center stage!
    const bob = Math.sin(elapsed * 1.5) * 0.065;
    const handOffT = 1 - biteFocus; // 0 = still held by Crunchie, 1 = landed dead center on #salted
    const easedArc = smoothstep(0.08, 0.92, handOffT);
    const arcLiftY = Math.sin(easedArc * Math.PI) * (isPortrait ? 0.95 : 1.18);
    const arcPopZ = Math.sin(easedArc * Math.PI) * 1.45;

    // Exact world coordinates matching Crunchie's held mini bag at the moment of launch (exitT = 0.08)
    const handStartX = isPortrait ? 0.12 : 1.43;
    const handStartY = isPortrait ? 0.45 : -0.96;
    const handStartZ = isPortrait ? 1.07 : 1.28;
    const handStartScale = isPortrait ? 0.35 : 0.51;

    const launchX = lerp(handStartX, 0, easedArc);
    const launchY = lerp(handStartY, heroY + bob, easedArc) + arcLiftY;
    const launchZ = lerp(handStartZ, 0.0, easedArc) + arcPopZ;
    const launchScale = lerp(handStartScale, heroScale, easedArc);

    const targetX = lerp(launchX, configX, lineupBlend);
    const targetY = lerp(launchY, configY, lineupBlend);
    const targetZ = lerp(isHero ? launchZ : -0.9, configZ, lineupBlend);

    const handOffActive = handOffT > 0.08 || lineupBlend > 0.04;
    const targetScale = lerp(
      isHero && handOffActive ? launchScale : 0.001,
      isConfigBagVisible ? configScale : 0.001,
      lineupBlend
    );

    const dampPos = 1 - Math.exp(-10.0 * dt);
    if (!handOffActive) {
      bag.visible = false;
      scaleRef.current = handStartScale;
      posXRef.current = handStartX;
      posYRef.current = handStartY;
      posZRef.current = handStartZ;
      rotYRef.current = -0.08;
      return;
    }
    scaleRef.current += (targetScale - scaleRef.current) * dampPos;
    bag.visible = scaleRef.current > 0.02;
    if (!bag.visible) return;

    posXRef.current += (targetX - posXRef.current) * dampPos;
    posYRef.current += (targetY - posYRef.current) * dampPos;
    posZRef.current += (targetZ - posZRef.current) * dampPos;

    bag.scale.setScalar(scaleRef.current);
    bag.position.set(posXRef.current, posYRef.current, posZRef.current);

    // Snappy forward 360° celebratory hand-off flip during launch arc + 360° spin per flavour chapter!
    const handOffSpin = easedArc * Math.PI * 2;
    const bagSpinProgress = clamp(progress - 1, 0, 2);
    const scrollSpin = bagSpinProgress * Math.PI * 2;
    const heroRotY = handOffSpin + scrollSpin + dragAngle + flipAngle + pointerX * 0.12;
    const launchTiltX = Math.sin(easedArc * Math.PI) * -0.22;
    const launchTiltZ = Math.sin(easedArc * Math.PI) * -0.18;
    const configDrag = clamp(Math.sin(dragAngle * 0.5) * 0.45, -0.45, 0.45);
    const configYaw = isTrio
      ? (index === 0 ? 0.34 : index === 2 ? -0.34 : 0.08) + configDrag
      : 0.34 + flipAngle + configDrag;
    const nearestTurn = Math.round((heroRotY - flipAngle) / (Math.PI * 2)) * (Math.PI * 2);
    const targetRotY = lerp(
      heroRotY,
      nearestTurn + configYaw + pointerX * 0.09 + Math.sin(elapsed * 0.8 + index) * 0.035,
      lineupBlend
    );
    const targetRotX = lerp(
      Math.sin(elapsed * 0.9) * 0.035 + pointerY * 0.07 + launchTiltX,
      0.04 + pointerY * 0.045,
      lineupBlend
    );
    const targetRotZ = lerp(
      Math.sin(elapsed * 0.7) * 0.025 + launchTiltZ,
      isTrio ? (index - 1) * -0.08 : -0.07,
      lineupBlend
    );

    rotYRef.current += (targetRotY - rotYRef.current) * dampPos;
    rotXRef.current += (targetRotX - rotXRef.current) * dampPos;
    rotZRef.current += (targetRotZ - rotZRef.current) * dampPos;

    bag.rotation.set(rotXRef.current, rotYRef.current, rotZRef.current);
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          map={textures.frontTex}
          bumpMap={foilBumpTex}
          bumpScale={0.024}
          metalness={0.35}
          roughness={0.28}
          envMapIntensity={1.3}
        />
      </mesh>
      <mesh geometry={geometry} rotation={[0, Math.PI, 0]}>
        <meshStandardMaterial
          map={textures.backTex}
          bumpMap={foilBumpTex}
          bumpScale={0.022}
          metalness={0.35}
          roughness={0.28}
          envMapIntensity={1.25}
        />
      </mesh>
    </group>
  );
}
