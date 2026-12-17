"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  createBotanicalGreenTextures,
  createDustTexture,
  createPetalGeometry,
  createPetalTextures,
  createReceptacleGeometry,
  createSepalGeometry,
  createStemGeometry,
} from "./roseGeometry";

export interface AnchorScreenPos {
  x: number;
  y: number;
  visible: boolean;
}

export interface RoseSceneProps {
  projectCount: number;
  progressRef: React.MutableRefObject<number>;
  hoveredProjectRef: React.MutableRefObject<number | null>;
  onAnchorsFrame?: (anchors: AnchorScreenPos[]) => void;
  reducedMotion?: boolean;
  isMobile?: boolean;
  onWebGLUnavailable?: () => void;
}

interface PetalController {
  holder: THREE.Group;
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  anchor: THREE.Object3D;
  closedRotX: number;
  openRotX: number;
  closedRotZ: number;
  openRotZ: number;
  closedRotY: number;
  openRotY: number;
  closedR: number;
  openR: number;
  closedY: number;
  openY: number;
  start: number;
  end: number;
  projectIndex: number; // -1 for companion/filler petals
  swayPhase: number;
  baseEmissiveIntensity: number;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Smooth organic botanical curve with slight graceful settle */
function easeBotanical(t: number) {
  const c = clamp01(t);
  return c < 0.5
    ? 4 * c * c * c
    : 1 - Math.pow(-2 * c + 2, 3) * 0.5;
}

// Compute balanced azimuths matching the editorial layout around the central rose
function getHeroAngles(count: number): Array<{
  theta: number;
  openRotX: number;
  openRotZ: number;
  openRotY: number;
  openR: number;
}> {
  const preset = [
    // 01 Upper-left
    { theta: -2.16, openRotX: 1.06, openRotZ: -0.14, openRotY: 0.14, openR: 0.42 },
    // 02 Upper-right
    { theta: 2.16, openRotX: 1.06, openRotZ: 0.14, openRotY: -0.14, openR: 0.42 },
    // 03 Middle-left
    { theta: -1.28, openRotX: 1.24, openRotZ: -0.1, openRotY: 0.1, openR: 0.46 },
    // 04 Middle-right
    { theta: 1.28, openRotX: 1.24, openRotZ: 0.1, openRotY: -0.1, openR: 0.46 },
    // 05 Lower foreground
    { theta: 0.04, openRotX: 1.44, openRotZ: 0.02, openRotY: 0.0, openR: 0.49 },
  ];

  if (count <= preset.length) return preset.slice(0, count);

  return Array.from({ length: count }, (_, i) => {
    const theta = ((i / count) * Math.PI * 2) - Math.PI * 0.75;
    return {
      theta,
      openRotX: 1.22,
      openRotZ: Math.sin(theta) * 0.1,
      openRotY: 0,
      openR: 0.44,
    };
  });
}

export default function RoseScene({
  projectCount,
  progressRef,
  hoveredProjectRef,
  onAnchorsFrame,
  reducedMotion = false,
  isMobile = false,
  onWebGLUnavailable,
}: RoseSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onAnchorsRef = useRef(onAnchorsFrame);
  const onUnavailableRef = useRef(onWebGLUnavailable);

  useEffect(() => {
    onAnchorsRef.current = onAnchorsFrame;
  }, [onAnchorsFrame]);

  useEffect(() => {
    onUnavailableRef.current = onWebGLUnavailable;
  }, [onWebGLUnavailable]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onUnavailableRef.current?.();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onUnavailableRef.current?.();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    // Scene & Camera
    const scene = new THREE.Scene();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(34, width / Math.max(1, height), 0.1, 40);
    camera.position.set(0, 2.35, 5.2);
    camera.lookAt(0, 0.35, 0);

    // Atmospheric lighting rig (cinematic studio + botanical green shadow fill + rose backlight)
    const hemiLight = new THREE.HemisphereLight(0xf6d4dc, 0x162919, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e6, 2.35);
    keyLight.position.set(2.8, 5.8, 4.2);
    if (!isMobile) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -3.2;
      keyLight.shadow.camera.right = 3.2;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -3.2;
      keyLight.shadow.bias = -0.0006;
      keyLight.shadow.radius = 3.5;
    }
    scene.add(keyLight);

    // Warm rose-crimson rim/backlight for translucent petal edge glow
    const rimLight = new THREE.DirectionalLight(0xff5e87, 2.2);
    rimLight.position.set(-2.4, 2.9, -4.6);
    scene.add(rimLight);

    // Cool botanical edge fill to sculpt shadowed curves
    const fillLight = new THREE.DirectionalLight(0x5a7f62, 0.72);
    fillLight.position.set(-4.2, 0.8, 2.2);
    scene.add(fillLight);

    // Soft top grazing spotlight illuminating inner velvet swirls
    const topSpot = new THREE.SpotLight(0xffdce5, 1.85, 14, Math.PI * 0.28, 0.82, 1.2);
    topSpot.position.set(0.4, 6.2, 1.2);
    scene.add(topSpot);

    // Inner heart warm golden light revealed progressively as the rose opens
    const heartLight = new THREE.PointLight(0xffb563, 0.1, 2.8, 1.6);
    heartLight.position.set(0, 0.52, 0);
    scene.add(heartLight);

    // Procedural PBR Textures (shared across petals for fast memory & crisp rendering)
    const petalTex = createPetalTextures(isMobile ? 512 : 1024);
    const greenTex = createBotanicalGreenTextures(256);
    const dustTex = createDustTexture();

    const disposables: Array<{ dispose: () => void }> = [petalTex, greenTex, dustTex];

    // Master rose group (subtle breathing sway + mouse parallax)
    const roseRoot = new THREE.Group();
    roseRoot.position.set(0, -0.15, 0);
    scene.add(roseRoot);

    const greenMat = new THREE.MeshStandardMaterial({
      map: greenTex.map,
      bumpMap: greenTex.bumpMap,
      bumpScale: 0.02,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    disposables.push(greenMat);

    // Stem & Receptacle bulb
    const receptacleGeo = createReceptacleGeometry();
    const receptacle = new THREE.Mesh(receptacleGeo, greenMat);
    receptacle.receiveShadow = !isMobile;
    receptacle.castShadow = !isMobile;
    roseRoot.add(receptacle);
    disposables.push(receptacleGeo);

    const stemGeo = createStemGeometry();
    const stem = new THREE.Mesh(stemGeo, greenMat);
    stem.castShadow = !isMobile;
    roseRoot.add(stem);
    disposables.push(stemGeo);

    // Subtle botanical thorns along the stem
    const thornGeo = new THREE.ConeGeometry(0.036, 0.14, 7);
    const thornPositions = [
      { pos: [-0.075, -1.45, 0.02], rot: [0.1, 0, 1.32] },
      { pos: [0.068, -2.35, 0.07], rot: [0.2, 0.3, -1.25] },
      { pos: [-0.052, -3.15, -0.05], rot: [-0.15, 0, 1.28] },
    ];
    for (const tp of thornPositions) {
      const thorn = new THREE.Mesh(thornGeo, greenMat);
      thorn.position.set(tp.pos[0], tp.pos[1], tp.pos[2]);
      thorn.rotation.set(tp.rot[0], tp.rot[1], tp.rot[2]);
      roseRoot.add(thorn);
    }
    disposables.push(thornGeo);

    // Golden-amber stamen heart hidden deep inside the closed bud
    const stamenGroup = new THREE.Group();
    stamenGroup.position.set(0, 0.14, 0);
    roseRoot.add(stamenGroup);

    const filamentMat = new THREE.MeshStandardMaterial({
      color: 0xd99b43,
      roughness: 0.65,
      emissive: 0x6b3a08,
      emissiveIntensity: 0.35,
    });
    const antherMat = new THREE.MeshStandardMaterial({
      color: 0xffc668,
      roughness: 0.55,
      emissive: 0x995a10,
      emissiveIntensity: 0.5,
    });
    const filamentGeo = new THREE.CylinderGeometry(0.008, 0.011, 0.42, 5);
    const antherGeo = new THREE.SphereGeometry(0.022, 6, 5);
    disposables.push(filamentMat, antherMat, filamentGeo, antherGeo);

    const stamenCount = isMobile ? 16 : 28;
    const goldenAngle = 2.39996323;
    for (let i = 0; i < stamenCount; i++) {
      const frac = i / stamenCount;
      const r = 0.04 + Math.sqrt(frac) * 0.18;
      const angle = i * goldenAngle;
      const holder = new THREE.Group();
      holder.position.set(Math.sin(angle) * r, 0, Math.cos(angle) * r);
      holder.rotation.y = angle;
      holder.rotation.x = 0.16 + frac * 0.42;

      const hScale = 0.72 + (1 - frac) * 0.38;
      const fil = new THREE.Mesh(filamentGeo, filamentMat);
      fil.position.y = 0.21 * hScale;
      fil.scale.y = hScale;
      holder.add(fil);

      const ant = new THREE.Mesh(antherGeo, antherMat);
      ant.position.y = 0.42 * hScale;
      ant.scale.set(1.2, 0.85, 0.9);
      holder.add(ant);

      stamenGroup.add(holder);
    }

    // 5 Recurved green sepals cradling the base of the rose
    const sepalControllers: Array<{
      pivot: THREE.Group;
      closedX: number;
      openX: number;
    }> = [];
    const sepalGeo = createSepalGeometry(1.12, 0.31);
    disposables.push(sepalGeo);

    for (let i = 0; i < 5; i++) {
      const theta = (i / 5) * Math.PI * 2 + 0.35;
      const holder = new THREE.Group();
      holder.position.set(Math.sin(theta) * 0.27, -0.1, Math.cos(theta) * 0.27);
      holder.rotation.y = theta;

      const pivot = new THREE.Group();
      const sepalMesh = new THREE.Mesh(sepalGeo, greenMat);
      sepalMesh.receiveShadow = !isMobile;
      pivot.add(sepalMesh);
      holder.add(pivot);
      roseRoot.add(holder);

      sepalControllers.push({
        pivot,
        closedX: 0.34,
        openX: 1.72,
      });
    }

    // Build all layered petals (companion layers + 5 hero project petals)
    const petals: PetalController[] = [];
    const makePetalMaterial = (tintHex: number, emissiveIntensity: number, roughness: number) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(tintHex),
        map: petalTex.map,
        bumpMap: petalTex.bumpMap,
        bumpScale: 0.032,
        roughnessMap: petalTex.roughnessMap,
        roughness,
        metalness: 0.0,
        sheen: 1.0,
        sheenRoughness: 0.56,
        sheenColor: new THREE.Color(0xff5c8a),
        emissive: new THREE.Color(0x52081c),
        emissiveMap: petalTex.emissiveMap,
        emissiveIntensity,
        clearcoat: 0.06,
        clearcoatRoughness: 0.72,
      });
      disposables.push(mat);
      return mat;
    };

    const addPetal = (cfg: {
      theta: number;
      width: number;
      height: number;
      cupDepth: number;
      curlBack: number;
      tipPoint: number;
      waveAmp: number;
      thickness: number;
      closedRotX: number;
      openRotX: number;
      closedRotZ: number;
      openRotZ: number;
      closedRotY: number;
      openRotY: number;
      closedR: number;
      openR: number;
      closedY: number;
      openY: number;
      start: number;
      end: number;
      tint: number;
      emissiveIntensity: number;
      roughness: number;
      projectIndex: number;
      seed: number;
      segs?: [number, number];
    }) => {
      const geo = createPetalGeometry({
        width: cfg.width,
        height: cfg.height,
        cupDepth: cfg.cupDepth,
        curlBack: cfg.curlBack,
        tipPoint: cfg.tipPoint,
        waveAmp: cfg.waveAmp,
        thickness: cfg.thickness,
        seed: cfg.seed,
        uSegs: cfg.segs?.[0] ?? (isMobile ? 16 : 24),
        vSegs: cfg.segs?.[1] ?? (isMobile ? 18 : 26),
      });
      disposables.push(geo);

      const mat = makePetalMaterial(cfg.tint, cfg.emissiveIntensity, cfg.roughness);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = !isMobile;
      mesh.receiveShadow = !isMobile;

      const holder = new THREE.Group();
      holder.rotation.y = cfg.theta;

      const pivot = new THREE.Group();
      pivot.add(mesh);

      const anchor = new THREE.Object3D();
      anchor.position.set(0, cfg.height * 0.84, 0.06);
      pivot.add(anchor);

      holder.add(pivot);
      roseRoot.add(holder);

      petals.push({
        holder,
        pivot,
        mesh,
        material: mat,
        anchor,
        closedRotX: cfg.closedRotX,
        openRotX: cfg.openRotX,
        closedRotZ: cfg.closedRotZ,
        openRotZ: cfg.openRotZ,
        closedRotY: cfg.closedRotY,
        openRotY: cfg.openRotY,
        closedR: cfg.closedR,
        openR: cfg.openR,
        closedY: cfg.closedY,
        openY: cfg.openY,
        start: cfg.start,
        end: cfg.end,
        projectIndex: cfg.projectIndex,
        swayPhase: cfg.seed * 0.13,
        baseEmissiveIntensity: cfg.emissiveIntensity,
      });
    };

    // Layer 0: Tight inner bud heart (6 petals) — softens gently to reveal stamens
    for (let i = 0; i < 6; i++) {
      const theta = i * goldenAngle + 0.15;
      addPetal({
        theta,
        width: 0.72 + (i % 2) * 0.06,
        height: 0.96 + (i % 3) * 0.04,
        cupDepth: 0.34,
        curlBack: 0.42,
        tipPoint: 0.06,
        waveAmp: 0.032,
        thickness: 0.015,
        closedRotX: -0.08 + i * 0.02,
        openRotX: 0.42 + (i / 6) * 0.22,
        closedRotZ: 0.12 * (i % 2 === 0 ? 1 : -1),
        openRotZ: 0.04 * (i % 2 === 0 ? 1 : -1),
        closedRotY: 0.22,
        openRotY: 0.06,
        closedR: 0.11 + i * 0.015,
        openR: 0.18 + i * 0.016,
        closedY: 0.16,
        openY: 0.14,
        start: 0.28 + i * 0.06,
        end: 0.92,
        tint: 0xdc93a2, // Slightly deeper velvet heart shading
        emissiveIntensity: 0.22,
        roughness: 0.84,
        projectIndex: -1,
        seed: 100 + i * 17,
      });
    }

    // Layer 1: Inner-mid swirl (8 lush petals)
    for (let i = 0; i < 8; i++) {
      const theta = (i + 6) * goldenAngle;
      addPetal({
        theta,
        width: 1.04 + (i % 3) * 0.06,
        height: 1.18 + (i % 2) * 0.08,
        cupDepth: 0.32,
        curlBack: 0.68,
        tipPoint: 0.08,
        waveAmp: 0.048,
        thickness: 0.017,
        closedRotX: 0.06 + i * 0.02,
        openRotX: 0.72 + (i / 8) * 0.22,
        closedRotZ: (i % 2 === 0 ? 1 : -1) * 0.08,
        openRotZ: (i % 2 === 0 ? 1 : -1) * 0.03,
        closedRotY: 0.14,
        openRotY: 0.04,
        closedR: 0.19 + i * 0.015,
        openR: 0.29 + i * 0.015,
        closedY: 0.11,
        openY: 0.08,
        start: 0.16 + i * 0.055,
        end: 0.86,
        tint: 0xeeadb9,
        emissiveIntensity: 0.3,
        roughness: 0.78,
        projectIndex: -1,
        seed: 240 + i * 19,
      });
    }

    // Layer 2: Outer guard filler petals (7 petals keeping the rose lush & unbroken)
    for (let i = 0; i < 7; i++) {
      const theta = (i / 7) * Math.PI * 2 + 0.56;
      addPetal({
        theta,
        width: 1.38 + (i % 2) * 0.08,
        height: 1.38 + (i % 3) * 0.07,
        cupDepth: 0.28,
        curlBack: 0.88,
        tipPoint: 0.1,
        waveAmp: 0.062,
        thickness: 0.018,
        closedRotX: 0.18 + (i % 3) * 0.03,
        openRotX: 1.04 + (i % 2) * 0.12,
        closedRotZ: (i % 2 === 0 ? -1 : 1) * 0.06,
        openRotZ: (i % 2 === 0 ? -1 : 1) * 0.03,
        closedRotY: 0.08,
        openRotY: 0.0,
        closedR: 0.27 + (i % 2) * 0.02,
        openR: 0.39 + (i % 2) * 0.02,
        closedY: 0.03,
        openY: 0.01,
        start: 0.12 + i * 0.065,
        end: 0.82,
        tint: 0xf7cfd7,
        emissiveIntensity: 0.38,
        roughness: 0.72,
        projectIndex: -1,
        seed: 410 + i * 23,
      });
    }

    // Layer 3: HERO PROJECT PETALS — each deterministically mapped to one scroll milestone
    const heroAngles = getHeroAngles(projectCount);
    const introEnd = 0.1;
    const outroStart = 0.84;
    const slice = (outroStart - introEnd) / Math.max(1, projectCount);

    for (let i = 0; i < projectCount; i++) {
      const ha = heroAngles[i];
      const start = introEnd + i * slice;
      const end = start + slice * 0.92;
      addPetal({
        theta: ha.theta,
        width: 1.62,
        height: 1.62,
        cupDepth: 0.26,
        curlBack: 1.02,
        tipPoint: 0.13,
        waveAmp: 0.072,
        thickness: 0.021,
        closedRotX: 0.24,
        openRotX: ha.openRotX,
        closedRotZ: ha.openRotZ * 0.4,
        openRotZ: ha.openRotZ,
        closedRotY: ha.openRotY * 0.5,
        openRotY: ha.openRotY,
        closedR: 0.34,
        openR: ha.openR,
        closedY: -0.02,
        openY: -0.04,
        start,
        end,
        tint: 0xffffff,
        emissiveIntensity: 0.46,
        roughness: 0.68,
        projectIndex: i,
        seed: 700 + i * 37,
        segs: [isMobile ? 20 : 28, isMobile ? 22 : 30],
      });
    }

    // Subtle floating atmospheric botanical dust motes
    const dustCount = isMobile ? 26 : 64;
    const dustPos = new Float32Array(dustCount * 3);
    const dustPhase = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      const r = 1.4 + Math.random() * 4.4;
      const a = Math.random() * Math.PI * 2;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = -1.6 + Math.random() * 4.6;
      dustPos[i * 3 + 2] = Math.sin(a) * r * 0.6 - 0.5;
      dustPhase[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: dustTex,
      size: isMobile ? 0.085 : 0.095,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);
    disposables.push(dustGeo, dustMat);

    // Subtle desktop mouse parallax (additive, never fights scroll progress)
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    // Resize observer for crisp responsiveness
    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Reusable objects for zero-GC animation loop
    const tempVec = new THREE.Vector3();
    const anchorBuffer: AnchorScreenPos[] = Array.from({ length: projectCount }, () => ({
      x: 0,
      y: 0,
      visible: false,
    }));

    let smoothedProgress = reducedMotion ? 1 : clamp01(progressRef.current);
    let rafId = 0;
    const startTime = performance.now();
    const hoverGlows = new Float32Array(projectCount);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = (performance.now() - startTime) * 0.001;

      // Smoothly catch up to actual scroll progress (fast enough to feel crisp, silky enough to feel organic)
      const targetProgress = reducedMotion ? 1 : clamp01(progressRef.current);
      smoothedProgress += (targetProgress - smoothedProgress) * (reducedMotion ? 1 : 0.14);
      const p = smoothedProgress;

      // Gentle breathing sway & pointer parallax
      smoothPointerX += (pointerX - smoothPointerX) * 0.04;
      smoothPointerY += (pointerY - smoothPointerY) * 0.04;
      const swayAmt = reducedMotion ? 0 : 1;

      roseRoot.rotation.y =
        p * 0.24 + Math.sin(t * 0.36) * 0.032 * swayAmt + smoothPointerX * 0.085;
      roseRoot.rotation.z = Math.sin(t * 0.28 + 1.1) * 0.02 * swayAmt;
      roseRoot.rotation.x = Math.cos(t * 0.24) * 0.015 * swayAmt + smoothPointerY * 0.04;

      // Camera gracefully transitions from intimate 3/4 bud close-up to majestic open bloom view
      const camEase = easeInOutCubic(p);
      const baseZ = isMobile ? 6.35 : 5.15;
      const openZ = isMobile ? 7.35 : 6.05;
      const camY = THREE.MathUtils.lerp(2.15, isMobile ? 3.55 : 3.2, camEase);
      const camZ = THREE.MathUtils.lerp(baseZ, openZ, camEase);
      const lookY = THREE.MathUtils.lerp(0.32, isMobile ? 0.05 : 0.18, camEase);

      camera.position.set(
        smoothPointerX * 0.16,
        camY - smoothPointerY * 0.1,
        camZ
      );
      camera.lookAt(0, lookY, 0);

      // Subtle living illumination shifts + warm golden inner bud light awakening
      heartLight.intensity = 0.08 + easeOutCubic(clamp01((p - 0.18) / 0.72)) * 0.92;
      rimLight.intensity = 2.05 + Math.sin(t * 0.5) * 0.15 * swayAmt + p * 0.38;

      // Sepals relax downward as the bud blooms
      const sepalOpen = easeOutCubic(clamp01(p * 1.15));
      for (const s of sepalControllers) {
        s.pivot.rotation.x = THREE.MathUtils.lerp(s.closedX, s.openX, sepalOpen);
      }

      // Animate every individual petal deterministically from scroll progress
      const hoveredIdx = hoveredProjectRef.current;
      for (let i = 0; i < petals.length; i++) {
        const pc = petals[i];
        const localT = clamp01((p - pc.start) / Math.max(0.001, pc.end - pc.start));
        const e = easeBotanical(localT);

        // Subtle additive hover illumination & gentle breath lift for hero project petals
        let hoverBoost = 0;
        if (pc.projectIndex >= 0) {
          const targetHover = hoveredIdx === pc.projectIndex ? 1 : 0;
          hoverGlows[pc.projectIndex] += (targetHover - hoverGlows[pc.projectIndex]) * 0.1;
          hoverBoost = hoverGlows[pc.projectIndex];
          pc.material.emissiveIntensity =
            pc.baseEmissiveIntensity + e * 0.14 + hoverBoost * 0.48;
        }

        const breath =
          Math.sin(t * 0.72 + pc.swayPhase) * 0.012 * swayAmt * (0.35 + e * 0.65);

        pc.pivot.rotation.x =
          THREE.MathUtils.lerp(pc.closedRotX, pc.openRotX, e) + breath - hoverBoost * 0.045;
        pc.pivot.rotation.z = THREE.MathUtils.lerp(pc.closedRotZ, pc.openRotZ, e);
        pc.pivot.rotation.y = THREE.MathUtils.lerp(pc.closedRotY, pc.openRotY, e);

        const r = THREE.MathUtils.lerp(pc.closedR, pc.openR, e) + hoverBoost * 0.025;
        const y = THREE.MathUtils.lerp(pc.closedY, pc.openY, e);
        pc.pivot.position.set(0, y, r);
      }

      // Gently drift dust motes
      if (!reducedMotion) {
        const posAttr = dustGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < dustCount; i++) {
          const baseY = posAttr.getY(i);
          let nextY = baseY + 0.0018 + Math.sin(t * 0.4 + dustPhase[i]) * 0.0008;
          if (nextY > 3.2) nextY = -1.6;
          posAttr.setY(i, nextY);
        }
        posAttr.needsUpdate = true;
        dustPoints.rotation.y = t * 0.015;
      }

      renderer.render(scene, camera);

      // Project hero petal anchor tips to 2D screen coordinates for crisp hairline connectors
      if (onAnchorsRef.current) {
        const cw = container.clientWidth || window.innerWidth;
        const ch = container.clientHeight || window.innerHeight;
        for (let i = 0; i < petals.length; i++) {
          const pc = petals[i];
          if (pc.projectIndex < 0) continue;
          pc.anchor.getWorldPosition(tempVec);
          tempVec.project(camera);
          const idx = pc.projectIndex;
          anchorBuffer[idx].x = (tempVec.x * 0.5 + 0.5) * cw;
          anchorBuffer[idx].y = (-tempVec.y * 0.5 + 0.5) * ch;
          anchorBuffer[idx].visible = tempVec.z < 1 && tempVec.z > -1;
        }
        onAnchorsRef.current(anchorBuffer);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [projectCount, progressRef, hoveredProjectRef, reducedMotion, isMobile]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative pointer-events-none"
      aria-hidden="true"
    />
  );
}
