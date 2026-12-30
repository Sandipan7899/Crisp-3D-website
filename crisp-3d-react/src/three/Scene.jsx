import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { FLAVORS } from '../data/flavors.js';
import { ensureFontsRefreshTextures } from '../utils/textures.js';
import ChipBag from './ChipBag.jsx';
import FloatingChips from './FloatingChips.jsx';
import ChipEater from './ChipEater.jsx';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[5] flex items-center justify-center p-6 pointer-events-none">
          <div className="max-w-sm rounded-2xl bg-[#100e0c]/80 border border-white/15 backdrop-blur-xl px-6 py-5 text-center text-sm text-white/90">
            <strong className="block mb-1">3D preview unavailable.</strong>
            Your browser could not initialize WebGL. You can still browse every crisp. flavour, compare specs, and add packs to your bag below.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SceneRig({
  activeFlavorIndex,
  isFlipped,
  motionRef,
  isPortrait,
  biteSignal,
  chewSpeed,
  soundEnabled,
  onBitePop,
  onTriggerBite,
}) {
  const { camera } = useThree();
  const camPos = useRef({ x: 0, y: 0.05, z: 8.2 });

  useEffect(() => {
    ensureFontsRefreshTextures();
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const m = motionRef.current;

    m.flipTarget = isFlipped ? Math.PI : 0;
    const damp = 1 - Math.exp(-8 * dt);
    m.dragAngle += (m.dragTarget - m.dragAngle) * damp;
    m.flipAngle += (m.flipTarget - m.flipAngle) * damp;

    const aspect = camera.aspect || 1.33;
    const baseCamZ =
      aspect < 0.8
        ? clamp(7.6 / Math.max(aspect, 0.42), 9.8, 15.0)
        : clamp(7.6 / Math.min(aspect / 1.35, 1.15), 6.9, 8.8);

    const desiredZ =
      baseCamZ +
      (isPortrait
        ? m.biteFocus * 0.7 + m.lineupBlend * 2.2
        : m.biteFocus * 0.65 + m.lineupBlend * 0.75);
    const desiredX = m.pointerX * (isPortrait ? 0.14 : 0.28);
    const desiredY =
      (isPortrait ? (m.lineupBlend > 0.5 ? 0.0 : -0.25) : 0.05) - m.pointerY * 0.16;

    const camDamp = 1 - Math.exp(-4.5 * dt);
    camPos.current.x += (desiredX - camPos.current.x) * camDamp;
    camPos.current.y += (desiredY - camPos.current.y) * camDamp;
    camPos.current.z += (desiredZ - camPos.current.z) * camDamp;

    camera.position.set(camPos.current.x, camPos.current.y, camPos.current.z);
    camera.lookAt(0, isPortrait && m.lineupBlend < 0.5 ? 0.18 : 0.0, 0);
  });

  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3.6} color="#fffaf0" scale={[9, 16, 1]} position={[-9, 4, 6]} rotation={[0, 0.9, 0]} />
        <Lightformer form="rect" intensity={2.7} color="#dbe9ff" scale={[7, 15, 1]} position={[10, 3, -2]} rotation={[0, -1.4, 0]} />
        <Lightformer form="rect" intensity={2.5} color="#ffffff" scale={[14, 7, 1]} position={[0, 10, 2]} rotation={[Math.PI / 2.2, 0, 0]} />
        <Lightformer form="rect" intensity={1.35} color="#ffe0b2" scale={[12, 8, 1]} position={[0, -9, 5]} rotation={[-Math.PI / 2.1, 0, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#ffffff" scale={[6, 12, 1]} position={[8, 2, 9]} rotation={[0, -0.7, 0]} />
      </Environment>

      <hemisphereLight args={['#fffaf0', '#26201a', 0.65]} />
      <directionalLight position={[-4.5, 5.5, 6.5]} intensity={1.35} color="#fff7ea" />
      <directionalLight position={[5.5, 3.0, -4.5]} intensity={0.9} color="#cfe2ff" />
      <directionalLight position={[3.2, -2.5, 5.0]} intensity={0.45} color="#ffe8c8" />

      {FLAVORS.map((flavor, idx) => (
        <ChipBag
          key={flavor.id}
          flavor={flavor}
          index={idx}
          motionRef={motionRef}
          isPortrait={isPortrait}
        />
      ))}

      <FloatingChips
        activeFlavorIndex={activeFlavorIndex}
        motionRef={motionRef}
        isPortrait={isPortrait}
      />

      <ChipEater
        activeFlavorIndex={activeFlavorIndex}
        motionRef={motionRef}
        isPortrait={isPortrait}
        biteSignal={biteSignal}
        chewSpeed={chewSpeed}
        soundEnabled={soundEnabled}
        onBitePop={onBitePop}
        onCharacterClick={onTriggerBite}
      />
    </>
  );
}

export default function Scene({
  activeFlavorIndex,
  isFlipped,
  isDimmed,
  motionRef,
  biteSignal,
  chewSpeed,
  soundEnabled,
  onBitePop,
  onTriggerBite,
  onFirstDrag,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isPortrait, setIsPortrait] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth / Math.max(window.innerHeight, 1) < 0.8 : false
  );

  const dragState = useRef({ active: false, startX: 0, startAngle: 0, lastX: 0, vel: 0 });

  useEffect(() => {
    const onResize = () => setIsPortrait(window.innerWidth / Math.max(window.innerHeight, 1) < 0.8);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      motionRef.current.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      motionRef.current.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
      if (!dragState.current.active) return;
      const dx = e.clientX - dragState.current.startX;
      motionRef.current.dragTarget = dragState.current.startAngle + dx * 0.0088;
      dragState.current.vel = (e.clientX - dragState.current.lastX) * 0.0055;
      dragState.current.lastX = e.clientX;
    };
    const onUp = () => {
      if (!dragState.current.active) return;
      dragState.current.active = false;
      setIsDragging(false);
      motionRef.current.dragTarget += dragState.current.vel * 11;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [motionRef]);

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startAngle: motionRef.current.dragTarget,
      lastX: e.clientX,
      vel: 0,
    };
    setIsDragging(true);
    if (onFirstDrag) onFirstDrag();
  };

  const glConfig = useMemo(
    () => ({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.08,
    }),
    []
  );

  return (
    <SceneErrorBoundary>
      <div
        id="gl-wrap"
        onPointerDown={handlePointerDown}
        style={{ touchAction: 'pan-y' }}
        className={`fixed inset-0 z-[4] transition-opacity duration-500 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
          } ${isDimmed ? 'opacity-[0.08] pointer-events-none' : 'opacity-100 pointer-events-auto'}`}
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ fov: 36, near: 0.1, far: 80, position: [0, 0.12, 8.2] }}
          gl={glConfig}
        >
          <SceneRig
            activeFlavorIndex={activeFlavorIndex}
            isFlipped={isFlipped}
            motionRef={motionRef}
            isPortrait={isPortrait}
            biteSignal={biteSignal}
            chewSpeed={chewSpeed}
            soundEnabled={soundEnabled}
            onBitePop={onBitePop}
            onTriggerBite={onTriggerBite}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
