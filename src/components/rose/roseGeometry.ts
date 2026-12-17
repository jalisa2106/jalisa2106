import * as THREE from "three";

/**
 * Deterministic PRNG so botanical grain, veins, and subtle imperfections
 * are identical across renders without runtime jitter.
 */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PetalTextures {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates high-resolution procedural PBR textures for velvet crimson rose petals:
 * - Rich burgundy-to-crimson-to-blush gradient
 * - Radiating primary and secondary branching botanical veins
 * - Fine velvety cellular micro-grain
 * - Translucent backlit outer margin emissive mask
 */
export function createPetalTextures(size = 512): PetalTextures {
  const rand = mulberry32(21062026);

  // 1. Albedo Map
  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const actx = albedoCanvas.getContext("2d")!;

  // Base vertical botanical gradient (y = height is claw base, y = 0 is top rim)
  const vGrad = actx.createLinearGradient(0, size, 0, 0);
  vGrad.addColorStop(0.0, "#24030c"); // Deep velvety wine-black claw
  vGrad.addColorStop(0.16, "#4f0519"); // Dark burgundy throat
  vGrad.addColorStop(0.42, "#870c2b"); // Rich velvet crimson body
  vGrad.addColorStop(0.74, "#b81841"); // Deep rose red
  vGrad.addColorStop(0.91, "#d6305c"); // Luminous crimson margin
  vGrad.addColorStop(1.0, "#ed6086"); // Translucent blush edge highlight
  actx.fillStyle = vGrad;
  actx.fillRect(0, 0, size, size);

  // Subtle darker inner belly shading & warm lateral edge variation
  const rGrad = actx.createRadialGradient(
    size * 0.5,
    size * 0.68,
    size * 0.05,
    size * 0.5,
    size * 0.45,
    size * 0.62
  );
  rGrad.addColorStop(0.0, "rgba(25, 2, 10, 0.34)");
  rGrad.addColorStop(0.55, "rgba(120, 12, 38, 0.06)");
  rGrad.addColorStop(1.0, "rgba(255, 130, 162, 0.22)");
  actx.fillStyle = rGrad;
  actx.fillRect(0, 0, size, size);

  // 2. Bump Map (mid-gray neutral base)
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d")!;
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, size, size);

  // 3. Roughness Map (brighter = rougher velvet, darker = softer satin rim)
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext("2d")!;
  const roughGrad = rctx.createLinearGradient(0, size, 0, 0);
  roughGrad.addColorStop(0.0, "#ececec"); // Very matte velvety throat
  roughGrad.addColorStop(0.45, "#dcdcdc");
  roughGrad.addColorStop(0.85, "#b8b8b8"); // Slightly smoother outer petal
  roughGrad.addColorStop(1.0, "#9e9e9e");
  rctx.fillStyle = roughGrad;
  rctx.fillRect(0, 0, size, size);

  // 4. Emissive / Backlit translucency edge mask
  const emissiveCanvas = document.createElement("canvas");
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const ectx = emissiveCanvas.getContext("2d")!;
  ectx.fillStyle = "#000000";
  ectx.fillRect(0, 0, size, size);

  const eTopGrad = ectx.createRadialGradient(
    size * 0.5,
    size * 0.72,
    size * 0.2,
    size * 0.5,
    size * 0.5,
    size * 0.64
  );
  eTopGrad.addColorStop(0.0, "rgba(0,0,0,0)");
  eTopGrad.addColorStop(0.55, "rgba(110, 14, 38, 0.22)");
  eTopGrad.addColorStop(0.86, "rgba(210, 38, 82, 0.55)");
  eTopGrad.addColorStop(1.0, "rgba(255, 110, 145, 0.85)");
  ectx.fillStyle = eTopGrad;
  ectx.fillRect(0, 0, size, size);

  // Organic pigment striations radiating from the base claw
  const striationCount = 54;
  for (let i = 0; i < striationCount; i++) {
    const t = i / (striationCount - 1) - 0.5;
    const spread = t * (0.94 + rand() * 0.08);
    const startX = size * (0.5 + t * 0.14);
    const ctrlX = size * (0.5 + spread * 0.52 + (rand() - 0.5) * 0.04);
    const ctrlY = size * (0.56 + (rand() - 0.5) * 0.08);
    const endX = size * (0.5 + spread * 0.98);
    const endY = size * (0.02 + Math.abs(t) * 0.28 + rand() * 0.06);

    const isLight = rand() > 0.45;
    actx.beginPath();
    actx.moveTo(startX, size);
    actx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    actx.strokeStyle = isLight
      ? `rgba(255, 128, 158, ${0.03 + rand() * 0.05})`
      : `rgba(42, 3, 14, ${0.07 + rand() * 0.08})`;
    actx.lineWidth = 1.5 + rand() * 3.5;
    actx.stroke();
  }

  // Primary & branching botanical veins
  const veinCount = 21;
  for (let i = 0; i < veinCount; i++) {
    const norm = (i / (veinCount - 1)) * 2 - 1; // -1..1
    const baseSpread = norm * 0.09;
    const midSpread = norm * 0.5 + (rand() - 0.5) * 0.045;
    const tipSpread = norm * 0.9 + (rand() - 0.5) * 0.05;

    const sx = size * (0.5 + baseSpread);
    const sy = size * 0.98;
    const cx = size * (0.5 + midSpread);
    const cy = size * (0.52 + Math.abs(norm) * 0.12);
    const ex = size * (0.5 + tipSpread);
    const ey = size * (0.03 + Math.abs(norm) * 0.22);

    const width = 1.15 - Math.abs(norm) * 0.45;

    // Albedo vein line (subtle dark groove near base, soft pink-red highlight higher up)
    const veinGrad = actx.createLinearGradient(sx, sy, ex, ey);
    veinGrad.addColorStop(0.0, "rgba(32, 3, 12, 0.42)");
    veinGrad.addColorStop(0.45, "rgba(70, 5, 22, 0.22)");
    veinGrad.addColorStop(0.8, "rgba(255, 130, 165, 0.16)");
    veinGrad.addColorStop(1.0, "rgba(255, 175, 198, 0.08)");
    actx.beginPath();
    actx.moveTo(sx, sy);
    actx.quadraticCurveTo(cx, cy, ex, ey);
    actx.strokeStyle = veinGrad;
    actx.lineWidth = width * 1.4;
    actx.stroke();

    // Bump vein ridge
    bctx.beginPath();
    bctx.moveTo(sx, sy);
    bctx.quadraticCurveTo(cx, cy, ex, ey);
    bctx.strokeStyle = `rgba(218, 218, 218, ${0.42 - Math.abs(norm) * 0.15})`;
    bctx.lineWidth = width * 1.8;
    bctx.stroke();

    // Secondary darker furrow alongside vein for natural relief
    bctx.beginPath();
    bctx.moveTo(sx + 1.5, sy);
    bctx.quadraticCurveTo(cx + 1.5, cy, ex + 1, ey);
    bctx.strokeStyle = "rgba(65, 65, 65, 0.22)";
    bctx.lineWidth = width;
    bctx.stroke();

    // Roughness accent along veins
    rctx.beginPath();
    rctx.moveTo(sx, sy);
    rctx.quadraticCurveTo(cx, cy, ex, ey);
    rctx.strokeStyle = "rgba(130, 130, 130, 0.3)";
    rctx.lineWidth = width * 1.2;
    rctx.stroke();

    // Sub-branches splitting delicately in upper half
    const branchCount = 2;
    for (let b = 0; b < branchCount; b++) {
      const t = 0.42 + b * 0.22 + rand() * 0.08;
      const bx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex;
      const by = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey;
      const dir = (b % 2 === 0 ? 1 : -1) * (norm === 0 ? 1 : Math.sign(norm));
      const bex = bx + dir * size * (0.045 + rand() * 0.045);
      const bey = by - size * (0.1 + rand() * 0.08);

      actx.beginPath();
      actx.moveTo(bx, by);
      actx.quadraticCurveTo((bx + bex) * 0.5, by - size * 0.04, bex, bey);
      actx.strokeStyle = "rgba(255, 138, 168, 0.11)";
      actx.lineWidth = 0.85;
      actx.stroke();

      bctx.beginPath();
      bctx.moveTo(bx, by);
      bctx.quadraticCurveTo((bx + bex) * 0.5, by - size * 0.04, bex, bey);
      bctx.strokeStyle = "rgba(195, 195, 195, 0.26)";
      bctx.lineWidth = 1;
      bctx.stroke();
    }
  }

  // Velvety papillae micro-grain (subtle organic texture)
  const speckCount = Math.floor(size * 6.5);
  for (let i = 0; i < speckCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const alpha = 0.025 + rand() * 0.045;
    const bright = rand() > 0.5;
    actx.fillStyle = bright
      ? `rgba(255, 190, 205, ${alpha * 0.65})`
      : `rgba(22, 2, 8, ${alpha})`;
    actx.fillRect(x, y, 1.5, 1.5);

    const g = bright ? 168 : 92;
    bctx.fillStyle = `rgba(${g},${g},${g},0.22)`;
    bctx.fillRect(x, y, 1.5, 1.5);
  }

  // Soft natural upper rim imperfection blotches
  for (let i = 0; i < 16; i++) {
    const x = size * (0.12 + rand() * 0.76);
    const y = size * (0.06 + rand() * 0.3);
    const rad = size * (0.03 + rand() * 0.06);
    const blotch = actx.createRadialGradient(x, y, 0, x, y, rad);
    blotch.addColorStop(0, "rgba(255, 120, 152, 0.09)");
    blotch.addColorStop(1, "rgba(255, 120, 152, 0)");
    actx.fillStyle = blotch;
    actx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  const map = configure(albedoCanvas, true);
  const bumpMap = configure(bumpCanvas, false);
  const roughnessMap = configure(roughCanvas, false);
  const emissiveMap = configure(emissiveCanvas, true);

  return {
    map,
    bumpMap,
    roughnessMap,
    emissiveMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      emissiveMap.dispose();
    },
  };
}

/**
 * Generates deep botanical green textures for sepals, stem, and foliage.
 */
export function createBotanicalGreenTextures(size = 256) {
  const rand = mulberry32(99117);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0.0, "#142716");
  grad.addColorStop(0.55, "#234227");
  grad.addColorStop(0.88, "#335834");
  grad.addColorStop(1.0, "#4a3335"); // Subtle burgundy blush on sepal tips
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d")!;
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 18; i++) {
    const x = size * (i / 17);
    ctx.beginPath();
    ctx.moveTo(x, size);
    ctx.quadraticCurveTo(x + (rand() - 0.5) * 14, size * 0.5, size * 0.5 + (x - size * 0.5) * 0.25, 0);
    ctx.strokeStyle = i % 2 === 0 ? "rgba(95, 145, 92, 0.2)" : "rgba(10, 20, 10, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    bctx.beginPath();
    bctx.moveTo(x, size);
    bctx.lineTo(size * 0.5 + (x - size * 0.5) * 0.25, 0);
    bctx.strokeStyle = "rgba(195,195,195,0.28)";
    bctx.lineWidth = 1.2;
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.needsUpdate = true;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export interface PetalGeometryOptions {
  width: number;
  height: number;
  cupDepth: number;
  curlBack: number;
  tipPoint: number;
  waveAmp: number;
  thickness: number;
  seed: number;
  uSegs?: number;
  vSegs?: number;
}

/**
 * Builds a closed thin-shell parametric 3D rose petal with:
 * - Pivot origin (0, 0, 0) located at the base claw attachment
 * - Natural parabolic cupping across the petal belly
 * - Characteristic backward scroll/curl along the upper rose margin
 * - Delicate organic edge ripples and subtle central lip peak
 * - Real tapered thickness between inner and outer surfaces
 */
export function createPetalGeometry(opts: PetalGeometryOptions): THREE.BufferGeometry {
  const {
    width,
    height,
    cupDepth,
    curlBack,
    tipPoint,
    waveAmp,
    thickness,
    seed,
    uSegs = 24,
    vSegs = 26,
  } = opts;

  const rand = mulberry32(seed);
  const wavePhase = rand() * Math.PI * 2;
  const wavePhase2 = rand() * Math.PI * 2;
  const skew = (rand() - 0.5) * 0.06;

  // Evaluate a point on the petal midsurface for (u in [-1, 1], v in [0, 1])
  const evalSurface = (u: number, v: number, target: THREE.Vector3) => {
    // Organic Hybrid Tea rose petal width envelope: narrow claw -> full rounded lobes -> slight taper
    const baseClaw = 0.16;
    const lobe = Math.sin(Math.pow(v, 0.72) * Math.PI * 0.94);
    const upperFullness = 0.18 * Math.pow(Math.sin(Math.min(1, v * 1.18) * Math.PI), 2);
    const halfW = width * 0.5 * (baseClaw + 0.88 * lobe + upperFullness);

    // Upper rim silhouette: rounded crown with gentle central rose tip point
    const edgeRound = 1 - Math.pow(Math.abs(u), 2.35) * 0.24 * Math.pow(v, 0.9);
    const centerTip = tipPoint * Math.exp(-Math.pow(u * 3.1, 2)) * Math.pow(v, 2.2);

    const x = u * halfW + skew * height * v * v;
    const yBase = v * height * edgeRound + centerTip;

    // Concave wrapping around the rose center: spine (u=0) stays at z=0 while lateral edges (u=±1) curl inward (-Z)
    const bellyProfile = Math.sin(Math.pow(v, 0.82) * Math.PI * 0.96);
    const cupZ = -cupDepth * u * u * bellyProfile;

    // Natural recurved lip rolling outward at upper petal edge
    const curlT = Math.max(0, (v - 0.54) / 0.46);
    const curlAngle = curlT * curlT * curlBack;
    // Center tip curls back even slightly further, forming the classic velvet rose scroll
    const centerCurlBoost = 1 + 0.45 * Math.exp(-Math.pow(u * 2.1, 2));
    const curlZ = curlAngle * height * 0.28 * centerCurlBoost;
    const curlY = -curlAngle * curlAngle * height * 0.09 * centerCurlBoost;

    // Soft organic margin ruffle (strongest near upper outer rim)
    const waveWeight = Math.pow(v, 2.4) * (0.35 + 0.65 * Math.abs(u));
    const waveZ =
      waveAmp *
      waveWeight *
      (Math.sin(u * 3.4 + wavePhase) * 0.65 + Math.cos(u * 5.8 + wavePhase2) * 0.35);

    // Slight radial pull inward on side margins when deeply cupped
    const y = Math.max(0, yBase + curlY);
    const z = cupZ + curlZ + waveZ;

    target.set(x, y, z);
  };

  const cols = uSegs + 1;
  const rows = vSegs + 1;
  const layerVerts = cols * rows;

  const positions = new Float32Array(layerVerts * 2 * 3);
  const uvs = new Float32Array(layerVerts * 2 * 2);

  const p = new THREE.Vector3();
  const pu = new THREE.Vector3();
  const pv = new THREE.Vector3();
  const tangentU = new THREE.Vector3();
  const tangentV = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const eps = 0.015;

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = (iu / uSegs) * 2 - 1;
      const idx = iv * cols + iu;

      evalSurface(u, v, p);
      evalSurface(Math.min(1, u + eps), v, pu);
      evalSurface(u, Math.min(1, v + eps), pv);

      tangentU.subVectors(pu, p);
      tangentV.subVectors(pv, p);
      normal.crossVectors(tangentU, tangentV).normalize();
      if (normal.lengthSq() < 0.0001) {
        normal.set(0, 0, 1);
      }

      // Taper thickness gently from claw base toward delicate translucent outer margin
      const tScale = 1 - 0.68 * Math.pow(v, 0.85) - 0.16 * u * u;
      const halfThick = Math.max(0.0022, thickness * 0.5 * tScale);

      // Front / inner-facing surface (offset toward +normal)
      const iFront = idx * 3;
      positions[iFront] = p.x + normal.x * halfThick;
      positions[iFront + 1] = p.y + normal.y * halfThick;
      positions[iFront + 2] = p.z + normal.z * halfThick;

      // Back / outer-facing surface (offset toward -normal)
      const iBack = (layerVerts + idx) * 3;
      positions[iBack] = p.x - normal.x * halfThick;
      positions[iBack + 1] = p.y - normal.y * halfThick;
      positions[iBack + 2] = p.z - normal.z * halfThick;

      const uvX = iu / uSegs;
      const uvY = v;
      uvs[idx * 2] = uvX;
      uvs[idx * 2 + 1] = uvY;
      uvs[(layerVerts + idx) * 2] = uvX;
      uvs[(layerVerts + idx) * 2 + 1] = uvY;
    }
  }

  const indices: number[] = [];

  // Front faces
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  // Back faces (reversed winding)
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = layerVerts + iv * cols + iu;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  // Stitch perimeter edges so petal rim shows clean physical thickness
  // Top edge (iv = vSegs)
  for (let iu = 0; iu < uSegs; iu++) {
    const f1 = vSegs * cols + iu;
    const f2 = f1 + 1;
    const b1 = layerVerts + f1;
    const b2 = layerVerts + f2;
    indices.push(f1, b1, b2, f1, b2, f2);
  }
  // Left edge (iu = 0)
  for (let iv = 0; iv < vSegs; iv++) {
    const f1 = iv * cols;
    const f2 = f1 + cols;
    const b1 = layerVerts + f1;
    const b2 = layerVerts + f2;
    indices.push(f1, f2, b2, f1, b2, b1);
  }
  // Right edge (iu = uSegs)
  for (let iv = 0; iv < vSegs; iv++) {
    const f1 = iv * cols + uSegs;
    const f2 = f1 + cols;
    const b1 = layerVerts + f1;
    const b2 = layerVerts + f2;
    indices.push(f1, b1, b2, f1, b2, f2);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds a slender tapering curved botanical sepal with central midrib crease.
 */
export function createSepalGeometry(length = 1.05, width = 0.28): THREE.BufferGeometry {
  const uSegs = 8;
  const vSegs = 16;
  const cols = uSegs + 1;
  const positions = new Float32Array(cols * (vSegs + 1) * 3);
  const uvs = new Float32Array(cols * (vSegs + 1) * 2);

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    // Narrow base, gentle belly, long tapering pointed tip
    const profile = Math.sin(Math.pow(v, 0.55) * Math.PI) * (1 - v * 0.42);
    const serration = 1 + 0.08 * Math.sin(v * Math.PI * 10);
    const halfW = width * 0.5 * profile * serration;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = (iu / uSegs) * 2 - 1;
      const idx = iv * cols + iu;
      const x = u * halfW;
      const y = v * length;
      // Arches gracefully outward and cups around receptacle base
      const archZ = -Math.pow(v, 1.5) * 0.12 + Math.pow(v, 2.3) * 0.42;
      const midrib = -Math.abs(u) * 0.03 * (1 - v * 0.5);
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = archZ + midrib;

      uvs[idx * 2] = iu / uSegs;
      uvs[idx * 2 + 1] = v;
    }
  }

  const indices: number[] = [];
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds the swollen rose hip receptacle bulb underneath the petals.
 */
export function createReceptacleGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.06, -0.58),
    new THREE.Vector2(0.11, -0.45),
    new THREE.Vector2(0.24, -0.26),
    new THREE.Vector2(0.32, -0.06),
    new THREE.Vector2(0.26, 0.05),
    new THREE.Vector2(0.08, 0.08),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

/**
 * Builds a naturally curved organic rose stem tube descending out of frame.
 */
export function createStemGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, -0.45, 0.0),
    new THREE.Vector3(-0.08, -1.25, -0.04),
    new THREE.Vector3(0.06, -2.2, 0.05),
    new THREE.Vector3(-0.04, -3.25, -0.08),
    new THREE.Vector3(0.02, -4.4, -0.05),
  ]);
  return new THREE.TubeGeometry(curve, 32, 0.072, 12, false);
}

/**
 * Builds a subtle soft-edged circular sprite for floating atmospheric dust motes.
 */
export function createDustTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, "rgba(255, 224, 232, 0.9)");
  grad.addColorStop(0.35, "rgba(255, 196, 212, 0.35)");
  grad.addColorStop(1.0, "rgba(255, 180, 200, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
