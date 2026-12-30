import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FLAVORS } from '../data/flavors.js';
import { getFlavorTextures, getSharedBumpTextures } from '../utils/textures.js';
import { playCrunchSound, playSoftChewSound } from '../utils/crunchSound.js';

const BASE_CYCLE_SECONDS = 5.4;
const CRUMB_COUNT = 22;

const L1 = 0.44;
const L2 = 0.42;
const SHOULDER_R = new THREE.Vector3(-0.39, 0.38, 0.04);
const MOUTH_POS = new THREE.Vector3(-0.04, 0.90, 0.56);
const CATCH_POS = new THREE.Vector3(-0.82, 0.68, 0.46);
const START_ORBIT_POS = new THREE.Vector3(-1.58, 0.98, 0.62);
const REST_POS = new THREE.Vector3(-0.56, 0.12, 0.28);
const ANTICIPATE_POS = new THREE.Vector3(-0.68, 0.34, 0.28);
const CHEW_HOLD_POS = new THREE.Vector3(-0.46, 0.46, 0.52);
const ELBOW_POLE = new THREE.Vector3(-0.82, -0.45, 0.34).normalize();
const UP_AXIS = new THREE.Vector3(0, 1, 0);

const HAIR_CURLS = [
  [0.0, 0.42, -0.02, 0.14],
  [-0.14, 0.41, 0.04, 0.135],
  [0.14, 0.41, 0.04, 0.135],
  [-0.26, 0.36, 0.02, 0.13],
  [0.26, 0.36, 0.02, 0.13],
  [-0.08, 0.46, -0.10, 0.14],
  [0.10, 0.46, -0.10, 0.14],
  [0.0, 0.48, -0.04, 0.13],
  [-0.22, 0.35, 0.19, 0.115],
  [-0.10, 0.39, 0.22, 0.125],
  [0.03, 0.40, 0.24, 0.128],
  [0.16, 0.38, 0.22, 0.122],
  [0.27, 0.32, 0.16, 0.115],
  [-0.31, 0.28, 0.13, 0.112],
  [-0.03, 0.34, 0.28, 0.105],
  [0.11, 0.34, 0.28, 0.10],
  [-0.17, 0.32, 0.27, 0.098],
  [-0.38, 0.21, 0.02, 0.12],
  [-0.39, 0.09, -0.04, 0.115],
  [-0.36, 0.29, -0.08, 0.125],
  [0.38, 0.21, 0.02, 0.12],
  [0.39, 0.09, -0.04, 0.115],
  [0.36, 0.29, -0.08, 0.125],
  [0.0, 0.36, -0.24, 0.155],
  [-0.18, 0.34, -0.22, 0.145],
  [0.18, 0.34, -0.22, 0.145],
  [-0.32, 0.24, -0.22, 0.14],
  [0.32, 0.24, -0.22, 0.14],
  [0.0, 0.22, -0.32, 0.16],
  [-0.19, 0.18, -0.30, 0.145],
  [0.19, 0.18, -0.30, 0.145],
  [-0.32, 0.08, -0.24, 0.135],
  [0.32, 0.08, -0.24, 0.135],
  [0.0, 0.06, -0.34, 0.145],
  [-0.18, 0.02, -0.31, 0.13],
  [0.18, 0.02, -0.31, 0.13],
  [-0.08, 0.50, 0.10, 0.11],
  [0.09, 0.50, 0.09, 0.115],
  [-0.22, 0.44, 0.11, 0.108],
  [0.22, 0.44, 0.10, 0.108],
];

const FRECKLES = [
  [-0.21, -0.055, 0.372],
  [-0.175, -0.08, 0.382],
  [-0.24, -0.085, 0.358],
  [0.21, -0.055, 0.372],
  [0.175, -0.08, 0.382],
  [0.24, -0.085, 0.358],
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function createWavyChipGeometry(radius = 0.22) {
  const size = radius * 2;
  const geo = new THREE.PlaneGeometry(size, size, 18, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / radius;
    const v = y / radius;
    const z =
      radius * 0.25 * (u * u - v * v) + radius * 0.055 * Math.sin(u * 4.2) * Math.cos(v * 3.1);
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createMiniPouchGeometry(width = 0.72, height = 0.96) {
  const geo = new THREE.PlaneGeometry(width, height, 24, 32);
  const pos = geo.attributes.position;
  const hw = width / 2;
  const hh = height / 2;
  for (let i = 0; i < pos.count; i++) {
    const rawX = pos.getX(i);
    const rawY = pos.getY(i);
    const u = rawX / hw;
    const v = rawY / hh;
    const absU = Math.abs(u);
    const absV = Math.abs(v);
    let z = 0;
    if (absV < 0.84) {
      const nv = v / 0.84;
      const ex = Math.pow(Math.max(0, 1 - Math.pow(absU, 2.2)), 0.56);
      const ey = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(nv), 2.3)), 0.48);
      z = 0.16 * ex * ey + 0.008 * Math.sin(u * 18) * Math.cos(v * 10) * absV;
    } else {
      z = 0.003 * Math.sin(u * 40);
    }
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createHoodieTorsoGeometry() {
  const points = [
    new THREE.Vector2(0.01, -0.58),
    new THREE.Vector2(0.46, -0.58),
    new THREE.Vector2(0.50, -0.44),
    new THREE.Vector2(0.49, -0.18),
    new THREE.Vector2(0.50, 0.16),
    new THREE.Vector2(0.48, 0.38),
    new THREE.Vector2(0.38, 0.50),
    new THREE.Vector2(0.24, 0.57),
    new THREE.Vector2(0.14, 0.59),
  ];
  const geo = new THREE.LatheGeometry(points, 36);
  geo.scale(1.06, 1.0, 0.80);
  geo.computeVertexNormals();
  return geo;
}

const _toTarget = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _bendDir = new THREE.Vector3();
const _elbow = new THREE.Vector3();
const _upperDir = new THREE.Vector3();
const _foreDir = new THREE.Vector3();
const _handPos = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _colorTarget = new THREE.Color();

function solveArmIK(shoulder, target, elbowOut, upperDirOut, foreDirOut, handOut) {
  _toTarget.subVectors(target, shoulder);
  const d = clamp(_toTarget.length(), 0.08, L1 + L2 - 0.004);
  _dir.copy(_toTarget).normalize();

  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

  const proj = ELBOW_POLE.dot(_dir);
  _bendDir.copy(ELBOW_POLE).addScaledVector(_dir, -proj);
  if (_bendDir.lengthSq() < 1e-4) _bendDir.set(-1, 0, 0);
  _bendDir.normalize();

  elbowOut
    .copy(shoulder)
    .addScaledVector(_dir, cosA * L1)
    .addScaledVector(_bendDir, sinA * L1);

  upperDirOut.subVectors(elbowOut, shoulder).normalize();
  foreDirOut.subVectors(target, elbowOut).normalize();
  handOut.copy(elbowOut).addScaledVector(foreDirOut, L2);
}

export default function ChipEater({
  activeFlavorIndex,
  motionRef,
  isPortrait,
  biteSignal,
  chewSpeed = 1.2,
  soundEnabled = true,
  onBitePop,
  onCharacterClick,
}) {
  const rootRef = useRef();
  const bodyRef = useRef();
  const headRef = useRef();
  const upperArmRef = useRef();
  const forearmRef = useRef();
  const handRef = useRef();
  const thumbRef = useRef();
  const fingersRef = useRef();
  const eyeLRef = useRef();
  const eyeRRef = useRef();
  const pupilLRef = useRef();
  const pupilRRef = useRef();
  const browLRef = useRef();
  const browRRef = useRef();
  const mouthOpenRef = useRef();
  const smileRef = useRef();
  const cheekLRef = useRef();
  const cheekRRef = useRef();
  const miniBagGroupRef = useRef();
  const miniBagFrontMatRef = useRef();
  const miniBagBackMatRef = useRef();

  const chipRef = useRef();
  const catchRingRef = useRef();
  const biteRingRef = useRef();
  const crumbRefs = useRef([]);

  const phaseRef = useRef(0.0);
  const lastBiteSignalRef = useRef(biteSignal);
  const wasFocusedRef = useRef(true);
  const biteBurstFiredRef = useRef(false);
  const catchPopFiredRef = useRef(false);
  const lastChewIndexRef = useRef(-1);
  const isBittenRef = useRef(false);

  const crumbsState = useRef(
    Array.from({ length: CRUMB_COUNT }, (_, i) => ({
      active: false,
      age: 0,
      life: 0.8 + (i % 5) * 0.14,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      baseScale: 0.7 + (i % 4) * 0.25,
    }))
  );

  const { gl } = useThree();
  const { chipBumpTex, foilBumpTex } = useMemo(() => getSharedBumpTextures(), []);

  const flavorAssets = useMemo(() => {
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy() || 4);
    return FLAVORS.map((f) => getFlavorTextures(f, maxAniso));
  }, [gl]);

  const torsoGeo = useMemo(() => createHoodieTorsoGeometry(), []);
  const miniPouchGeo = useMemo(() => createMiniPouchGeometry(0.72, 0.96), []);
  const chipGeo = useMemo(() => createWavyChipGeometry(0.22), []);
  const crumbGeo = useMemo(() => new THREE.DodecahedronGeometry(0.036, 0), []);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.11, 0.16, 28), []);
  const curlGeo = useMemo(() => new THREE.SphereGeometry(1, 16, 12), []);

  const skinMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#efba96', roughness: 0.56, metalness: 0.02 }),
    []
  );
  const blushMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e58173',
        roughness: 0.88,
        transparent: true,
        opacity: 0.2,
      }),
    []
  );
  const freckleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c98a6b',
        roughness: 0.85,
        transparent: true,
        opacity: 0.55,
      }),
    []
  );
  const hairMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#342016', roughness: 0.68, metalness: 0.04 }),
    []
  );
  const browMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2b1810', roughness: 0.72 }),
    []
  );
  const scleraMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#fcfbfa', roughness: 0.18 }),
    []
  );
  const irisMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#4b2a19', roughness: 0.12 }),
    []
  );
  const pupilMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#140c08', roughness: 0.08 }),
    []
  );
  const catchlightMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff' }), []);
  const mouthInsideMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#531b19', roughness: 0.85 }),
    []
  );
  const tongueMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e86f73', roughness: 0.62 }),
    []
  );
  const teethMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#fbf8f2', roughness: 0.25 }),
    []
  );
  const hoodieMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(FLAVORS[0].hoodieColor),
        roughness: 0.78,
        metalness: 0.02,
      }),
    []
  );
  const hoodieTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(FLAVORS[0].hoodieTrim),
        roughness: 0.82,
        metalness: 0.02,
      }),
    []
  );
  const teeWhiteMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f6f1ea', roughness: 0.74 }),
    []
  );
  const jeansMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#4f7093', roughness: 0.86 }),
    []
  );
  const chipMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: flavorAssets[0].chipTex,
        bumpMap: chipBumpTex,
        bumpScale: 0.036,
        roughness: 0.58,
        metalness: 0.02,
        alphaTest: 0.4,
        side: THREE.DoubleSide,
        transparent: true,
      }),
    [flavorAssets, chipBumpTex]
  );
  const catchRingMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffe49e',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      }),
    []
  );
  const biteRingMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#f27d42',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      }),
    []
  );
  const crumbMats = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ color: '#e6b249', roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: '#c87e22', roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: '#f8e6ab', roughness: 0.6 }),
      new THREE.MeshStandardMaterial({ color: '#5c8a38', roughness: 0.72 }),
    ],
    []
  );

  useEffect(() => {
    return () => {
      torsoGeo.dispose();
      miniPouchGeo.dispose();
      chipGeo.dispose();
      crumbGeo.dispose();
      ringGeo.dispose();
      curlGeo.dispose();
      [
        skinMat,
        blushMat,
        freckleMat,
        hairMat,
        browMat,
        scleraMat,
        irisMat,
        pupilMat,
        catchlightMat,
        mouthInsideMat,
        tongueMat,
        teethMat,
        hoodieMat,
        hoodieTrimMat,
        teeWhiteMat,
        jeansMat,
        chipMat,
        catchRingMat,
        biteRingMat,
        ...crumbMats,
      ].forEach((m) => m.dispose());
    };
  }, [
    torsoGeo,
    miniPouchGeo,
    chipGeo,
    crumbGeo,
    ringGeo,
    curlGeo,
    skinMat,
    blushMat,
    freckleMat,
    hairMat,
    browMat,
    scleraMat,
    irisMat,
    pupilMat,
    catchlightMat,
    mouthInsideMat,
    tongueMat,
    teethMat,
    hoodieMat,
    hoodieTrimMat,
    teeWhiteMat,
    jeansMat,
    chipMat,
    catchRingMat,
    biteRingMat,
    crumbMats,
  ]);

  useEffect(() => {
    const asset = flavorAssets[activeFlavorIndex] || flavorAssets[0];
    chipMat.map = isBittenRef.current ? asset.bittenChipTex : asset.chipTex;
    chipMat.needsUpdate = true;

    if (miniBagFrontMatRef.current) {
      miniBagFrontMatRef.current.map = asset.frontTex;
      miniBagFrontMatRef.current.needsUpdate = true;
    }
    if (miniBagBackMatRef.current) {
      miniBagBackMatRef.current.map = asset.backTex;
      miniBagBackMatRef.current.needsUpdate = true;
    }

    const flavor = FLAVORS[activeFlavorIndex] || FLAVORS[0];
    crumbMats[0].color.set(flavor.chipTint.mid);
    crumbMats[1].color.set(flavor.chipTint.speckA);
    crumbMats[2].color.set(flavor.chipTint.core);
  }, [activeFlavorIndex, flavorAssets, chipMat, crumbMats]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const { biteFocus, dragAngle, pointerX, pointerY } = motionRef.current;

    const enteringBite = biteFocus > 0.35 && !wasFocusedRef.current;
    wasFocusedRef.current = biteFocus > 0.35;

    if (enteringBite || biteSignal !== lastBiteSignalRef.current) {
      lastBiteSignalRef.current = biteSignal;
      phaseRef.current = enteringBite ? 0.16 : 0.24;
      biteBurstFiredRef.current = false;
      catchPopFiredRef.current = false;
      lastChewIndexRef.current = -1;
      isBittenRef.current = false;
      chipMat.map = flavorAssets[activeFlavorIndex].chipTex;
      chipMat.needsUpdate = true;
    }

    // Cinematic "Pass the Bag" choreography:
    // 1) 0..0.22: Crunchie leans forward offering the bag toward camera
    // 2) 0.18..1.0: Real hero ChipBag leaps out of his hands while he glides smoothly back-right off-stage at FULL scale!
    const targetHeroScale = isPortrait ? 1.02 : 1.48;
    const exitT = 1 - biteFocus;
    const offerT = Math.sin(clamp(exitT / 0.36, 0, 1) * Math.PI);
    const stepOutT = smoothstep(0.14, 0.96, exitT);
    const handOffActive = exitT > 0.08;

    root.visible = biteFocus > 0.02;
    if (!root.visible) return;

    // Hide the held mini bag the exact instant the hero ChipBag leaps out of his hands!
    if (miniBagGroupRef.current) {
      miniBagGroupRef.current.visible = !handOffActive;
    }

    const speedMult = clamp(chewSpeed / 1.2, 0.65, 1.8);
    let p = phaseRef.current + (dt / BASE_CYCLE_SECONDS) * speedMult;
    if (p >= 1) {
      p -= 1;
      biteBurstFiredRef.current = false;
      catchPopFiredRef.current = false;
      lastChewIndexRef.current = -1;
      isBittenRef.current = false;
      chipMat.map = flavorAssets[activeFlavorIndex].chipTex;
      chipMat.needsUpdate = true;
    }
    phaseRef.current = p;

    const flavor = FLAVORS[activeFlavorIndex] || FLAVORS[0];
    const colorDamp = 1 - Math.exp(-5.5 * dt);
    hoodieMat.color.lerp(_colorTarget.set(flavor.hoodieColor), colorDamp);
    hoodieTrimMat.color.lerp(_colorTarget.set(flavor.hoodieTrim), colorDamp);

    const baseX = isPortrait ? 0.08 : 1.44;
    const baseY = isPortrait ? 0.42 : -0.96;
    const floatBob = Math.sin(elapsed * 1.8) * 0.028;
    const subtleDragYaw = clamp(Math.sin(dragAngle * 0.5) * 0.45, -0.45, 0.45);

    // Smooth curved depth retreat off the right edge (full natural scale — zero ant-doll shrinking!)
    const retreatX = stepOutT * (isPortrait ? 3.2 : 4.2);
    const retreatY = -stepOutT * 0.45 + offerT * 0.14;
    const retreatZ = -stepOutT * 2.6 + offerT * 0.42;

    root.scale.setScalar(targetHeroScale);
    root.position.set(
      baseX + retreatX + pointerX * 0.08,
      baseY + retreatY + floatBob - pointerY * 0.035,
      0.35 + retreatZ
    );
    // Turns eagerly toward viewer to offer the bag, then swings gracefully aside
    root.rotation.y =
      (isPortrait ? -0.1 : -0.2) +
      subtleDragYaw +
      pointerX * 0.09 +
      offerT * 0.24 +
      stepOutT * 0.92;
    root.rotation.z = -stepOutT * 0.14;

    let gripAmount = 0;
    if (p < 0.22) {
      const t = smoothstep(0.0, 0.22, p);
      _targetPos.lerpVectors(REST_POS, ANTICIPATE_POS, t);
      gripAmount = 0.08;
    } else if (p < 0.40) {
      const t = smoothstep(0.22, 0.39, p);
      _targetPos.lerpVectors(ANTICIPATE_POS, CATCH_POS, t);
      gripAmount = smoothstep(0.34, 0.40, p);
    } else if (p < 0.58) {
      const t = smoothstep(0.41, 0.57, p);
      _targetPos.lerpVectors(CATCH_POS, MOUTH_POS, t);
      _targetPos.y += Math.sin(t * Math.PI) * 0.12;
      _targetPos.z += Math.sin(t * Math.PI) * 0.09;
      gripAmount = 1;
    } else if (p < 0.65) {
      const dip = Math.sin(smoothstep(0.58, 0.65, p) * Math.PI);
      _targetPos.copy(MOUTH_POS);
      _targetPos.z -= dip * 0.08;
      _targetPos.y += dip * 0.015;
      gripAmount = 1;
    } else if (p < 0.86) {
      const t = smoothstep(0.65, 0.74, p);
      _targetPos.lerpVectors(MOUTH_POS, CHEW_HOLD_POS, t);
      gripAmount = 0.9;
    } else {
      const t = smoothstep(0.86, 0.98, p);
      _targetPos.lerpVectors(CHEW_HOLD_POS, REST_POS, t);
      gripAmount = lerp(0.9, 0.0, t);
    }

    solveArmIK(SHOULDER_R, _targetPos, _elbow, _upperDir, _foreDir, _handPos);

    if (upperArmRef.current) {
      upperArmRef.current.position.copy(SHOULDER_R);
      upperArmRef.current.quaternion.setFromUnitVectors(UP_AXIS, _upperDir);
    }
    if (forearmRef.current) {
      forearmRef.current.position.copy(_elbow);
      forearmRef.current.quaternion.setFromUnitVectors(UP_AXIS, _foreDir);
    }
    if (handRef.current) {
      handRef.current.position.copy(_handPos);
      handRef.current.rotation.set(
        lerp(0.25, -0.35, gripAmount),
        lerp(-0.4, 0.15, gripAmount),
        lerp(0.15, 0.42, gripAmount)
      );
    }
    if (thumbRef.current && fingersRef.current) {
      thumbRef.current.rotation.z = lerp(-0.62, -0.14, gripAmount);
      fingersRef.current.rotation.z = lerp(0.62, 0.12, gripAmount);
    }

    if (bodyRef.current) {
      const leanCatch = smoothstep(0.22, 0.39, p) * (1 - smoothstep(0.42, 0.56, p));
      const chompBump = p > 0.60 && p < 0.69 ? Math.sin(smoothstep(0.60, 0.69, p) * Math.PI) : 0;
      const chewBounce =
        p > 0.66 && p < 0.88 ? Math.abs(Math.sin((p - 0.66) * Math.PI * 16)) * 0.026 : 0;
      bodyRef.current.rotation.z = leanCatch * 0.08 - chompBump * 0.04;
      bodyRef.current.rotation.x = leanCatch * 0.04 + chompBump * 0.05;
      bodyRef.current.position.y = chewBounce - chompBump * 0.022;
    }

    if (chipRef.current) {
      const chip = chipRef.current;
      if (p < 0.39) {
        const approach = smoothstep(0.0, 0.39, p);
        const snap = smoothstep(0.28, 0.39, p);
        _lookTarget.lerpVectors(START_ORBIT_POS, CATCH_POS, approach);
        _lookTarget.y += Math.sin(approach * Math.PI) * 0.28;
        _lookTarget.z += Math.sin(approach * Math.PI * 1.2) * 0.22;
        chip.position.lerpVectors(_lookTarget, _handPos, snap);
        chip.rotation.set(
          elapsed * 2.2 * (1 - snap) + 0.35,
          elapsed * 1.8 * (1 - snap) + 0.4,
          Math.sin(elapsed * 1.4) * 0.3
        );
        chip.scale.setScalar(lerp(0.25, 1.0, smoothstep(0.0, 0.08, p)));
        chip.visible = true;
      } else if (p < 0.90) {
        const toMouth = p >= 0.45 && p <= 0.65;
        chip.position.set(
          _handPos.x + (toMouth ? 0.02 : 0.05),
          _handPos.y + 0.04,
          _handPos.z + (toMouth ? 0.02 : 0.06)
        );
        chip.rotation.set(
          toMouth ? -0.22 : 0.24,
          toMouth ? 0.3 : 0.2,
          toMouth ? 0.14 : -0.15
        );
        const disappear = smoothstep(0.84, 0.90, p);
        chip.scale.setScalar(lerp(1.0, 0.01, disappear));
        chip.visible = disappear < 0.98;
      } else {
        chip.visible = false;
      }
    }

    if (p >= 0.395 && !catchPopFiredRef.current) {
      catchPopFiredRef.current = true;
      if (catchRingRef.current) catchRingRef.current.position.copy(_handPos);
    }
    if (catchRingRef.current) {
      const ct = p >= 0.395 && p < 0.52 ? (p - 0.395) / 0.125 : -1;
      if (ct >= 0) {
        catchRingRef.current.visible = true;
        catchRingRef.current.scale.setScalar(lerp(0.4, 2.2, ct));
        catchRingMat.opacity = (1 - ct) * 0.85;
      } else {
        catchRingRef.current.visible = false;
      }
    }

    if (p >= 0.615 && !biteBurstFiredRef.current) {
      biteBurstFiredRef.current = true;
      isBittenRef.current = true;
      chipMat.map = flavorAssets[activeFlavorIndex].bittenChipTex;
      chipMat.needsUpdate = true;

      if (soundEnabled && biteFocus > 0.6) playCrunchSound(1.0);
      if (onBitePop && biteFocus > 0.5) onBitePop();

      if (biteRingRef.current) {
        biteRingRef.current.position.set(MOUTH_POS.x, MOUTH_POS.y, MOUTH_POS.z - 0.02);
      }

      crumbsState.current.forEach((cr, i) => {
        const ang = (i / CRUMB_COUNT) * Math.PI * 2 + (i % 3) * 0.25;
        const speed = 1.0 + (i % 4) * 0.4;
        cr.active = true;
        cr.age = 0;
        cr.pos.set(MOUTH_POS.x, MOUTH_POS.y, MOUTH_POS.z - 0.04);
        cr.vel.set(
          Math.cos(ang) * speed * 0.9 - 0.25,
          Math.abs(Math.sin(ang)) * speed * 1.1 + 0.55,
          0.5 + Math.sin(ang * 2) * 0.6
        );
        cr.rotVel.set(6 + i * 0.4, 7 - i * 0.3, 5 + i * 0.5);
      });
    }

    if (p > 0.66 && p < 0.86) {
      const chewIdx = Math.floor((p - 0.66) / 0.055);
      if (chewIdx !== lastChewIndexRef.current) {
        lastChewIndexRef.current = chewIdx;
        if (soundEnabled && biteFocus > 0.6 && chewIdx > 0 && chewIdx <= 3) playSoftChewSound();
      }
    }

    if (biteRingRef.current) {
      const bt = p >= 0.615 && p < 0.72 ? (p - 0.615) / 0.105 : -1;
      if (bt >= 0) {
        biteRingRef.current.visible = true;
        biteRingRef.current.scale.setScalar(lerp(0.5, 2.7, bt));
        biteRingMat.opacity = (1 - bt) * 0.85;
      } else {
        biteRingRef.current.visible = false;
      }
    }

    crumbsState.current.forEach((cr, i) => {
      const mesh = crumbRefs.current[i];
      if (!mesh) return;
      if (!cr.active) {
        mesh.visible = false;
        return;
      }
      cr.age += dt;
      if (cr.age >= cr.life) {
        cr.active = false;
        mesh.visible = false;
        return;
      }
      cr.vel.y -= 3.9 * dt;
      cr.pos.addScaledVector(cr.vel, dt);
      mesh.visible = true;
      mesh.position.copy(cr.pos);
      mesh.rotation.x += cr.rotVel.x * dt;
      mesh.rotation.y += cr.rotVel.y * dt;
      mesh.rotation.z += cr.rotVel.z * dt;
      mesh.scale.setScalar(cr.baseScale * (1 - cr.age / cr.life));
    });

    if (headRef.current) {
      const lookX =
        p < 0.40 && chipRef.current
          ? chipRef.current.position.x - headRef.current.position.x
          : p < 0.65
            ? -0.08
            : -0.18;
      const lookY =
        p < 0.40 && chipRef.current
          ? chipRef.current.position.y - headRef.current.position.y
          : p < 0.65
            ? -0.08
            : 0.04;

      const chewing = p > 0.65 && p < 0.88;
      const chompDip = p > 0.59 && p < 0.66 ? Math.sin(smoothstep(0.59, 0.66, p) * Math.PI) : 0;
      const chewNod = chewing ? Math.sin((p - 0.65) * Math.PI * 16) * 0.068 : 0;

      const targetYaw = clamp(lookX * 0.34, -0.34, 0.22);
      const targetPitch = clamp(-lookY * 0.2, -0.18, 0.22) + chompDip * 0.14 + chewNod;
      const targetRoll = chewing ? Math.sin((p - 0.65) * Math.PI * 8) * 0.06 : 0;

      headRef.current.rotation.y +=
        (targetYaw - headRef.current.rotation.y) * (1 - Math.exp(-8 * dt));
      headRef.current.rotation.x +=
        (targetPitch - headRef.current.rotation.x) * (1 - Math.exp(-10 * dt));
      headRef.current.rotation.z +=
        (targetRoll - headRef.current.rotation.z) * (1 - Math.exp(-8 * dt));

      const sq = 1 + chompDip * 0.045;
      headRef.current.scale.set(sq, 1 / sq, sq);

      if (pupilLRef.current && pupilRRef.current) {
        const px = clamp(lookX * 0.024, -0.026, 0.022);
        const py = clamp(lookY * 0.02, -0.02, 0.02);
        pupilLRef.current.position.set(px, py, 0.068);
        pupilRRef.current.position.set(px, py, 0.068);
      }
    }

    const mouthAnticipate = smoothstep(0.42, 0.59, p) * (1 - smoothstep(0.62, 0.65, p));
    const chewWave =
      p > 0.65 && p < 0.87 ? Math.abs(Math.sin((p - 0.65) * Math.PI * 16)) * 0.38 : 0;
    const wideJoyOpen = p < 0.42 ? 0.55 : 0;
    const mouthOpenAmt = Math.max(wideJoyOpen, mouthAnticipate * 1.15, chewWave);

    if (mouthOpenRef.current && smileRef.current) {
      if (mouthOpenAmt > 0.14) {
        mouthOpenRef.current.visible = true;
        smileRef.current.visible = false;
        mouthOpenRef.current.scale.set(0.95 + mouthOpenAmt * 0.16, 0.45 + mouthOpenAmt * 0.72, 1);
      } else {
        mouthOpenRef.current.visible = false;
        smileRef.current.visible = true;
      }
    }

    const blinkCycle = Math.sin(elapsed * 1.35) > 0.992;
    const happySquint = p > 0.66 && p < 0.85 ? 0.58 : 1.0;
    const eyeScaleY = blinkCycle ? 0.12 : happySquint;
    if (eyeLRef.current && eyeRRef.current) {
      eyeLRef.current.scale.y += (eyeScaleY - eyeLRef.current.scale.y) * (1 - Math.exp(-16 * dt));
      eyeRRef.current.scale.y += (eyeScaleY - eyeRRef.current.scale.y) * (1 - Math.exp(-16 * dt));
    }

    const browLift =
      smoothstep(0.16, 0.35, p) * (1 - smoothstep(0.42, 0.52, p)) * 0.036 +
      mouthAnticipate * 0.042 +
      (p > 0.66 && p < 0.86 ? 0.025 : 0);
    if (browLRef.current && browRRef.current) {
      browLRef.current.position.y = 0.21 + browLift;
      browRRef.current.position.y = 0.21 + browLift;
      browLRef.current.rotation.z = Math.PI / 2 - 0.14 + mouthAnticipate * 0.08;
      browRRef.current.rotation.z = Math.PI / 2 + 0.14 - mouthAnticipate * 0.08;
    }

    blushMat.opacity = p > 0.65 && p < 0.88 ? 0.34 : 0.18;
    if (cheekLRef.current && cheekRRef.current) {
      const chScale = p > 0.65 && p < 0.88 ? 1.15 + Math.sin(elapsed * 18) * 0.04 : 1.0;
      cheekLRef.current.scale.set(chScale, chScale * 0.72, 0.45);
      cheekRRef.current.scale.set(chScale, chScale * 0.72, 0.45);
    }
  });

  return (
    <group
      ref={rootRef}
      visible={true}
      onClick={(e) => {
        e.stopPropagation();
        if (onCharacterClick) onCharacterClick();
      }}
    >
      <group ref={bodyRef}>
        <mesh geometry={torsoGeo} material={hoodieMat} />
        <mesh
          position={[0, 0.55, -0.04]}
          rotation={[Math.PI / 2 + 0.18, 0, 0]}
          material={hoodieTrimMat}
        >
          <torusGeometry args={[0.22, 0.088, 16, 32]} />
        </mesh>
        <mesh position={[-0.085, 0.35, 0.38]} rotation={[0.14, 0, -0.06]} material={teeWhiteMat}>
          <cylinderGeometry args={[0.013, 0.013, 0.28, 10]} />
        </mesh>
        <mesh position={[0.085, 0.35, 0.38]} rotation={[0.14, 0, 0.06]} material={teeWhiteMat}>
          <cylinderGeometry args={[0.013, 0.013, 0.28, 10]} />
        </mesh>

        {/* Grounded waist-up hoodie hem + white inner tee + denim waist */}
        <mesh position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]} material={hoodieTrimMat}>
          <torusGeometry args={[0.45, 0.06, 14, 36]} />
        </mesh>
        <mesh position={[0, -0.66, 0]} scale={[1.05, 1.0, 0.8]} material={teeWhiteMat}>
          <cylinderGeometry args={[0.44, 0.45, 0.12, 32]} />
        </mesh>
        <mesh position={[0, -0.92, 0]} scale={[1.08, 1.0, 0.82]} material={jeansMat}>
          <cylinderGeometry args={[0.45, 0.48, 0.42, 32]} />
        </mesh>

        {/* Held Miniature 3D crisp. Bag (hands off seamlessly to hero ChipBag on scroll!) */}
        <group ref={miniBagGroupRef} position={[0.08, -0.06, 0.44]} rotation={[-0.08, 0.12, -0.04]}>
          <mesh geometry={miniPouchGeo}>
            <meshStandardMaterial
              ref={miniBagFrontMatRef}
              map={flavorAssets[activeFlavorIndex].frontTex}
              bumpMap={foilBumpTex}
              bumpScale={0.018}
              metalness={0.34}
              roughness={0.28}
              envMapIntensity={1.2}
            />
          </mesh>
          <mesh geometry={miniPouchGeo} rotation={[0, Math.PI, 0]}>
            <meshStandardMaterial
              ref={miniBagBackMatRef}
              map={flavorAssets[activeFlavorIndex].backTex}
              bumpMap={foilBumpTex}
              bumpScale={0.016}
              metalness={0.34}
              roughness={0.28}
              envMapIntensity={1.15}
            />
          </mesh>
        </group>

        {/* Left Arm seamlessly tucked into plush hoodie shoulder */}
        <group position={[0.41, 0.39, 0.04]}>
          <mesh position={[0.01, -0.02, 0]} material={hoodieMat}>
            <sphereGeometry args={[0.145, 16, 12]} />
          </mesh>
          <mesh position={[0.05, -0.22, 0.08]} rotation={[0.36, 0, -0.18]} material={hoodieMat}>
            <capsuleGeometry args={[0.118, 0.34, 10, 16]} />
          </mesh>
          <mesh position={[-0.01, -0.45, 0.28]} rotation={[1.28, 0.32, 0.48]} material={hoodieMat}>
            <capsuleGeometry args={[0.104, 0.31, 10, 16]} />
          </mesh>
          <mesh position={[-0.12, -0.46, 0.43]} rotation={[0.2, 0.4, 1.35]} material={hoodieTrimMat}>
            <cylinderGeometry args={[0.095, 0.098, 0.075, 16]} />
          </mesh>
          <group position={[-0.16, -0.45, 0.49]}>
            <mesh scale={[1.15, 0.9, 0.8]} material={skinMat}>
              <sphereGeometry args={[0.092, 16, 14]} />
            </mesh>
            {[-0.036, -0.01, 0.016, 0.042].map((fy, idx) => (
              <mesh
                key={idx}
                position={[-0.082, fy, 0.02]}
                rotation={[0, 0, Math.PI / 2 - 0.12]}
                material={skinMat}
              >
                <capsuleGeometry args={[0.02, 0.056, 6, 8]} />
              </mesh>
            ))}
          </group>
        </group>

        <mesh position={[0, 0.64, 0]} material={skinMat}>
          <cylinderGeometry args={[0.125, 0.14, 0.22, 20]} />
        </mesh>

        {/* Expressive 3D Head ("Crunchie") */}
        <group ref={headRef} position={[0, 1.04, 0.02]}>
          <mesh scale={[1.02, 1.06, 0.98]} material={skinMat}>
            <sphereGeometry args={[0.41, 36, 30]} />
          </mesh>
          <mesh position={[-0.41, -0.01, -0.02]} scale={[0.55, 0.86, 0.55]} material={skinMat}>
            <sphereGeometry args={[0.095, 16, 12]} />
          </mesh>
          <mesh position={[0.41, -0.01, -0.02]} scale={[0.55, 0.86, 0.55]} material={skinMat}>
            <sphereGeometry args={[0.095, 16, 12]} />
          </mesh>
          <mesh position={[0, -0.02, 0.405]} scale={[0.92, 0.78, 0.95]} material={skinMat}>
            <sphereGeometry args={[0.072, 18, 14]} />
          </mesh>
          <mesh ref={cheekLRef} position={[-0.22, -0.08, 0.34]} scale={[1, 0.72, 0.45]} material={blushMat}>
            <sphereGeometry args={[0.088, 16, 12]} />
          </mesh>
          <mesh ref={cheekRRef} position={[0.22, -0.08, 0.34]} scale={[1, 0.72, 0.45]} material={blushMat}>
            <sphereGeometry args={[0.088, 16, 12]} />
          </mesh>
          {FRECKLES.map(([fx, fy, fz], i) => (
            <mesh key={i} position={[fx, fy, fz]} material={freckleMat}>
              <sphereGeometry args={[0.0055, 8, 6]} />
            </mesh>
          ))}
          <mesh position={[0, 0.14, -0.08]} scale={[1.05, 0.98, 1.02]} material={hairMat}>
            <sphereGeometry args={[0.39, 28, 22]} />
          </mesh>
          {HAIR_CURLS.map(([cx, cy, cz, cr], i) => (
            <mesh
              key={i}
              geometry={curlGeo}
              material={hairMat}
              position={[cx, cy, cz]}
              scale={[cr, cr * 0.94, cr * 0.96]}
            />
          ))}
          <group ref={eyeLRef} position={[-0.145, 0.085, 0.35]}>
            <mesh scale={[0.92, 1.06, 0.72]} material={scleraMat}>
              <sphereGeometry args={[0.095, 22, 18]} />
            </mesh>
            <group ref={pupilLRef} position={[0, 0, 0.068]}>
              <mesh scale={[1, 1, 0.35]} material={irisMat}>
                <sphereGeometry args={[0.056, 18, 14]} />
              </mesh>
              <mesh position={[0, 0, 0.012]} scale={[1, 1, 0.3]} material={pupilMat}>
                <sphereGeometry args={[0.032, 14, 12]} />
              </mesh>
              <mesh position={[-0.018, 0.022, 0.022]} material={catchlightMat}>
                <sphereGeometry args={[0.014, 10, 8]} />
              </mesh>
              <mesh position={[0.015, -0.014, 0.02]} material={catchlightMat}>
                <sphereGeometry args={[0.007, 8, 6]} />
              </mesh>
            </group>
          </group>
          <group ref={eyeRRef} position={[0.145, 0.085, 0.35]}>
            <mesh scale={[0.92, 1.06, 0.72]} material={scleraMat}>
              <sphereGeometry args={[0.095, 22, 18]} />
            </mesh>
            <group ref={pupilRRef} position={[0, 0, 0.068]}>
              <mesh scale={[1, 1, 0.35]} material={irisMat}>
                <sphereGeometry args={[0.056, 18, 14]} />
              </mesh>
              <mesh position={[0, 0, 0.012]} scale={[1, 1, 0.3]} material={pupilMat}>
                <sphereGeometry args={[0.032, 14, 12]} />
              </mesh>
              <mesh position={[-0.018, 0.022, 0.022]} material={catchlightMat}>
                <sphereGeometry args={[0.014, 10, 8]} />
              </mesh>
              <mesh position={[0.015, -0.014, 0.02]} material={catchlightMat}>
                <sphereGeometry args={[0.007, 8, 6]} />
              </mesh>
            </group>
          </group>
          <mesh
            ref={browLRef}
            position={[-0.145, 0.21, 0.37]}
            rotation={[0, 0, Math.PI / 2 - 0.14]}
            material={browMat}
          >
            <capsuleGeometry args={[0.024, 0.095, 8, 12]} />
          </mesh>
          <mesh
            ref={browRRef}
            position={[0.145, 0.21, 0.37]}
            rotation={[0, 0, Math.PI / 2 + 0.14]}
            material={browMat}
          >
            <capsuleGeometry args={[0.024, 0.095, 8, 12]} />
          </mesh>
          <group ref={mouthOpenRef} position={[0, -0.155, 0.365]}>
            <mesh scale={[1.25, 0.85, 0.48]} material={mouthInsideMat}>
              <sphereGeometry args={[0.105, 22, 16]} />
            </mesh>
            <mesh position={[0, 0.052, 0.032]} scale={[1.18, 0.46, 0.32]} material={teethMat}>
              <boxGeometry args={[0.135, 0.06, 0.04]} />
            </mesh>
            <mesh position={[0, -0.052, 0.032]} scale={[1.05, 0.52, 0.42]} material={tongueMat}>
              <sphereGeometry args={[0.065, 16, 12]} />
            </mesh>
          </group>
          <mesh
            ref={smileRef}
            visible={false}
            position={[0, -0.115, 0.378]}
            rotation={[0, 0, Math.PI]}
            material={mouthInsideMat}
          >
            <torusGeometry args={[0.078, 0.012, 10, 22, Math.PI]} />
          </mesh>
        </group>
      </group>

      {/* Right Arm — Seamless Plush Shoulder + 2-Bone IK Catch & Bite */}
      <group ref={upperArmRef}>
        <mesh position={[0, L1 * 0.5, 0]} material={hoodieMat}>
          <capsuleGeometry args={[0.114, L1 - 0.14, 10, 16]} />
        </mesh>
        <mesh position={[0, 0, 0]} material={hoodieMat}>
          <sphereGeometry args={[0.142, 16, 12]} />
        </mesh>
      </group>
      <group ref={forearmRef}>
        <mesh position={[0, L2 * 0.46, 0]} material={hoodieMat}>
          <capsuleGeometry args={[0.095, L2 - 0.14, 10, 16]} />
        </mesh>
        <mesh position={[0, L2 - 0.07, 0]} material={hoodieTrimMat}>
          <cylinderGeometry args={[0.09, 0.095, 0.09, 16]} />
        </mesh>
      </group>
      <group ref={handRef}>
        <mesh material={skinMat} scale={[1.0, 0.9, 0.85]}>
          <sphereGeometry args={[0.092, 16, 14]} />
        </mesh>
        <group ref={thumbRef} position={[0.062, 0.01, 0.03]}>
          <mesh position={[0.02, 0.04, 0]} material={skinMat}>
            <capsuleGeometry args={[0.026, 0.056, 6, 10]} />
          </mesh>
        </group>
        <group ref={fingersRef} position={[-0.042, 0.02, 0.02]}>
          <mesh position={[-0.01, 0.056, 0]} material={skinMat}>
            <capsuleGeometry args={[0.025, 0.072, 6, 10]} />
          </mesh>
          <mesh position={[-0.01, 0.05, -0.042]} material={skinMat}>
            <capsuleGeometry args={[0.023, 0.065, 6, 10]} />
          </mesh>
        </group>
      </group>

      <mesh ref={chipRef} geometry={chipGeo} material={chipMat} />
      <mesh ref={catchRingRef} geometry={ringGeo} material={catchRingMat} visible={false} />
      <mesh ref={biteRingRef} geometry={ringGeo} material={biteRingMat} visible={false} />

      {Array.from({ length: CRUMB_COUNT }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            crumbRefs.current[i] = el;
          }}
          geometry={crumbGeo}
          material={crumbMats[i % crumbMats.length]}
          visible={false}
        />
      ))}
    </group>
  );
}
