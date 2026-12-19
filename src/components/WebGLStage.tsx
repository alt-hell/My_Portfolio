import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';

export type FormationMode = 'gaussian' | 'lorenz' | 'torus' | 'lattice';
export type ShaderMood = 'ember' | 'silver' | 'obsidian';

interface WebGLStageProps {
  formation: FormationMode;
  mood: ShaderMood;
  pulseCount: number;
}

const MATH_GLYPHS = [
  'Σ',
  '∫',
  '∂',
  '∇',
  'π',
  'σ',
  'μ',
  'λ',
  'θ',
  'β',
  'ρ',
  'Δ',
  '∞',
  '√',
  'R²',
  'P(x)',
];

// Three cohesive anime sky palettes (Dusk = Makoto Shinkai twilight, Dawn = pastel cerulean, Moonlit = sapphire night)
const MOOD_PALETTES: Record<
  ShaderMood,
  {
    primary: THREE.Color;
    secondary: THREE.Color;
    coreBase: THREE.Color;
    zenith: THREE.Color;
    midSky: THREE.Color;
    horizon: THREE.Color;
    sunGlow: THREE.Color;
    mountainFar: THREE.Color;
    mountainNear: THREE.Color;
    ringTint: THREE.Color;
    petalTint: THREE.Color;
  }
> = {
  ember: {
    primary: new THREE.Color('#FF7A59'),
    secondary: new THREE.Color('#FFF2E6'),
    coreBase: new THREE.Color('#191F3A'),
    zenith: new THREE.Color('#090D1F'),
    midSky: new THREE.Color('#23224E'),
    horizon: new THREE.Color('#B85D6E'),
    sunGlow: new THREE.Color('#FFB17A'),
    mountainFar: new THREE.Color('#1D1E42'),
    mountainNear: new THREE.Color('#0E1328'),
    ringTint: new THREE.Color('#E8CBB8'),
    petalTint: new THREE.Color('#FFC8C2'),
  },
  silver: {
    primary: new THREE.Color('#7EC8E3'),
    secondary: new THREE.Color('#F7F5F0'),
    coreBase: new THREE.Color('#16233B'),
    zenith: new THREE.Color('#0B162C'),
    midSky: new THREE.Color('#1E406E'),
    horizon: new THREE.Color('#B3CBE0'),
    sunGlow: new THREE.Color('#FFE0B8'),
    mountainFar: new THREE.Color('#243B5E'),
    mountainNear: new THREE.Color('#101B30'),
    ringTint: new THREE.Color('#D4E2F0'),
    petalTint: new THREE.Color('#FFE7EC'),
  },
  obsidian: {
    primary: new THREE.Color('#F6B96E'),
    secondary: new THREE.Color('#E6ECF5'),
    coreBase: new THREE.Color('#101526'),
    zenith: new THREE.Color('#050814'),
    midSky: new THREE.Color('#121E3D'),
    horizon: new THREE.Color('#2E4266'),
    sunGlow: new THREE.Color('#A7C4E8'),
    mountainFar: new THREE.Color('#121B33'),
    mountainNear: new THREE.Color('#090D1B'),
    ringTint: new THREE.Color('#B8C2D4'),
    petalTint: new THREE.Color('#D7E2F4'),
  },
};

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

/**
 * Painted Makoto Shinkai twilight sky shader: zenith-to-horizon atmospheric gradient,
 * twinkling starfield, stylized glowing anime cumulus cloud bands, sunset glow disc,
 * and an occasional diagonal shooting comet streak.
 */
const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDestroy;
  uniform vec2 uMouse;
  uniform vec3 uZenith;
  uniform vec3 uMidSky;
  uniform vec3 uHorizon;
  uniform vec3 uSunGlow;
  uniform float uEnergy;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 driftUv = uv + vec2(uMouse.x * 0.015, uMouse.y * 0.01);
    float y = clamp(driftUv.y, 0.0, 1.0);

    // Three-stop twilight atmospheric gradient
    vec3 sky = mix(uHorizon, uMidSky, smoothstep(0.14, 0.56, y));
    sky = mix(sky, uZenith, smoothstep(0.45, 0.96, y));

    // Glowing sunset / moon disc peeking near horizon
    vec2 sunPos = vec2(0.66 + uMouse.x * 0.03, 0.25 + uDestroy * 0.06);
    float sunDist = length((uv - sunPos) * vec2(1.45, 1.0));
    float sunHalo = smoothstep(0.58, 0.0, sunDist);
    float sunCore = smoothstep(0.10, 0.055, sunDist);
    sky += uSunGlow * sunHalo * (0.48 + uEnergy * 0.14);
    sky = mix(sky, vec3(1.0, 0.96, 0.9), sunCore * 0.72);

    // Painted drifting anime cumulus clouds with sunlit bottom rims
    vec2 cUv = vec2(driftUv.x * 3.8 + uTime * 0.012, driftUv.y * 5.2);
    float cloudShape = fbm(cUv);
    float cloudBand = smoothstep(0.16, 0.32, y) * smoothstep(0.76, 0.38, y);
    float cloudMask = smoothstep(0.49, 0.72, cloudShape) * cloudBand;
    float cloudRim = smoothstep(0.47, 0.57, cloudShape) * (1.0 - smoothstep(0.58, 0.76, cloudShape)) * cloudBand;
    vec3 cloudShadow = mix(uMidSky * 0.85, uHorizon * 0.78, 0.45);
    vec3 cloudLit = mix(uHorizon, uSunGlow, 0.68);
    sky = mix(sky, cloudShadow, cloudMask * 0.46);
    sky += cloudLit * cloudRim * 0.42;

    // Crisp twinkling twilight stars in upper sky
    vec2 starGrid = floor(uv * vec2(130.0, 74.0));
    vec2 starLocal = fract(uv * vec2(130.0, 74.0)) - 0.5;
    float starSeed = hash(starGrid);
    float isStar = step(0.968, starSeed);
    float twinkle = 0.5 + 0.5 * sin(uTime * (2.0 + starSeed * 3.5) + starSeed * 50.0);
    float starDot = smoothstep(0.28, 0.04, length(starLocal));
    float starFade = smoothstep(0.32, 0.72, y);
    sky += vec3(1.0, 0.97, 0.94) * isStar * starDot * twinkle * starFade * 0.92;

    // Periodic diagonal shooting comet across the upper twilight sky
    float cycle = fract(uTime * 0.09);
    float cometActive = smoothstep(0.0, 0.05, cycle) * (1.0 - smoothstep(0.22, 0.34, cycle));
    vec2 cometHead = vec2(1.15 - cycle * 3.6, 0.96 - cycle * 1.45);
    vec2 dir = normalize(vec2(1.0, 0.40));
    vec2 rel = uv - cometHead;
    float proj = dot(rel, dir);
    float perp = length(rel - dir * proj);
    float streak = smoothstep(0.0085, 0.0, perp) * smoothstep(0.0, 0.01, proj) * smoothstep(0.28, 0.0, proj);
    sky += mix(uSunGlow, vec3(1.0, 0.98, 0.95), 0.7) * streak * cometActive * 1.15;

    // Subtle dark vignette at edges so overlaid UI typography pops effortlessly
    float vig = smoothstep(1.12, 0.38, length((uv - 0.5) * vec2(1.1, 1.05)));
    sky *= mix(0.62, 1.0, vig);

    // Light scrim darkening for comfortable reading across middle band
    sky *= 0.82;

    gl_FragColor = vec4(sky, 1.0);
  }
`;

// Same killer GLSL shatter-destruction core, styled as an anime twilight spirit relic
const SHATTER_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aCentroid;
  attribute vec3 aRandDir;
  attribute vec3 aSpinAxis;
  attribute float aDelay;
  attribute vec3 aBary;

  uniform float uTime;
  uniform float uDestroy;
  uniform float uEnergy;
  uniform float uPulse;
  uniform vec2 uMouse;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vBary;
  varying float vShardProgress;

  vec3 rotateAxis(vec3 v, vec3 axis, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
  }

  void main() {
    float localProg = smoothstep(aDelay * 0.42, 0.58 + aDelay * 0.42, uDestroy);
    float eased = localProg * localProg * (3.0 - 2.0 * localProg);

    float breath = sin(uTime * 1.4 + aCentroid.x * 2.5 + aCentroid.y * 2.2) * 0.032;
    vec3 mousePull = vec3(uMouse * 0.16, 0.0) * smoothstep(1.6, 0.0, length(aCentroid.xy - uMouse));

    float shardScale = mix(1.0, 0.58, eased);
    vec3 localOffset = (position - aCentroid) * shardScale;

    float spinAngle = eased * (4.2 + aDelay * 7.5) + uPulse * 0.45;
    localOffset = rotateAxis(localOffset, normalize(aSpinAxis), spinAngle);

    float blastDist = eased * (3.4 + aDelay * 3.8) + uPulse * (0.28 + aDelay * 0.35);
    vec3 blastOffset = normalize(aCentroid * 0.72 + aRandDir * 0.58) * blastDist;
    blastOffset.y -= eased * eased * (0.8 - aDelay * 1.35);

    blastOffset += vec3(
      sin(uTime * 0.9 + aDelay * 12.0),
      cos(uTime * 0.8 + aDelay * 9.0),
      sin(uTime * 0.7 + aDelay * 15.0)
    ) * eased * 0.22;

    vec3 finalPos = aCentroid + localOffset + aCentroid * (breath + uEnergy * 0.05) + blastOffset + mousePull;
    vec3 rotNormal = rotateAxis(normal, normalize(aSpinAxis), spinAngle);

    vec4 worldPosition = modelMatrix * vec4(finalPos, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * rotNormal);
    vBary = aBary;
    vShardProgress = localProg;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

// Cel-shaded anime stepped lighting combined with luminous sakura/sunset fracture glow
const SHATTER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDestroy;
  uniform float uEnergy;
  uniform float uPulse;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uBaseColor;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vBary;
  varying float vShardProgress;

  void main() {
    vec3 N = normalize(gl_FrontFacing ? vNormalWorld : -vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(vec3(4.5, 5.5, 4.0));

    float ndl = max(dot(N, L), 0.0);
    // Crisp 3-band anime cel shading ramp
    float toon = ndl > 0.65 ? 1.0 : ndl > 0.28 ? 0.62 : 0.34;
    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.4);
    float rimStep = smoothstep(0.48, 0.56, fresnel);

    float edgeDist = min(vBary.x, min(vBary.y, vBary.z));
    float seam = 1.0 - smoothstep(0.0, 0.075 + uDestroy * 0.06, edgeDist);
    float crackGlow = smoothstep(0.02, 0.25, uDestroy) * (0.45 + 0.55 * sin(uTime * 3.0 + vWorldPos.y * 4.0));

    vec3 outerColor = mix(uBaseColor * toon, uSecondary * 0.85, smoothstep(0.86, 0.94, ndl) * 0.48);
    outerColor += mix(uSecondary * 0.25, uPrimary, 0.8) * rimStep * (0.72 + uEnergy * 0.4 + uPulse * 0.65);

    vec3 innerGlow = mix(uBaseColor * 0.9, uPrimary * 1.15, 0.48 + vShardProgress * 0.42);
    vec3 baseCol = gl_FrontFacing ? outerColor : innerGlow;

    vec3 col = baseCol + uPrimary * seam * (0.3 + crackGlow * 1.2 + vShardProgress * 0.92 + uPulse * 0.55);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const NUCLEUS_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDestroy;
  uniform float uEnergy;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying float vNoise;

  void main() {
    float n = sin(position.x * 5.0 + uTime * 2.2) * cos(position.y * 5.2 - uTime * 1.9) * sin(position.z * 4.8 + uTime * 1.4);
    float r = 0.06 + uDestroy * 0.14 + uEnergy * 0.08;
    vec3 displaced = position + normal * n * r;
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vNoise = n;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const NUCLEUS_FRAGMENT_SHADER = /* glsl */ `
  uniform float uDestroy;
  uniform float uEnergy;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying float vNoise;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 1.9);
    vec3 col = mix(uPrimary * 0.5, uSecondary, smoothstep(-0.3, 0.85, vNoise) * 0.55 + rim * 0.65);
    col *= 0.85 + uDestroy * 0.9 + uEnergy * 0.5;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aGaussian;
  attribute vec3 aLorenz;
  attribute vec3 aTorus;
  attribute vec3 aLattice;
  attribute float aScale;
  attribute float aSeed;

  uniform float uTime;
  uniform float uMixLorenz;
  uniform float uMixTorus;
  uniform float uMixLattice;
  uniform float uDestroy;
  uniform float uEnergy;
  uniform float uPulse;
  uniform float uPixelRatio;
  uniform vec2 uMouseWorld;

  varying float vSeed;
  varying float vGlow;

  void main() {
    float wGauss = max(0.0, 1.0 - uMixLorenz - uMixTorus - uMixLattice);
    vec3 pos = aGaussian * wGauss + aLorenz * uMixLorenz + aTorus * uMixTorus + aLattice * uMixLattice;

    float wave = sin(uTime * 0.55 + aSeed * 12.566 + length(pos.xz) * 0.85) * 0.14;
    pos.y += wave;

    vec3 radial = normalize(pos + vec3(0.001, 0.002, 0.001));
    pos += radial * uDestroy * (1.25 + aSeed * 3.1);

    float angle = uTime * (0.045 + aSeed * 0.03) + uDestroy * (0.65 + aSeed * 0.95);
    float s = sin(angle);
    float c = cos(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;

    vec2 delta = pos.xy - uMouseWorld;
    float d = length(delta);
    float repel = smoothstep(2.6, 0.0, d);
    pos.xy += normalize(delta + vec2(0.0001)) * repel * (0.55 + uEnergy * 0.4);
    pos += radial * uPulse * (0.45 + aSeed * 0.55);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = (aScale * (23.0 + uEnergy * 14.0 + repel * 14.0 + uDestroy * 9.0)) * uPixelRatio;
    gl_PointSize = clamp(size / max(1.0, -mvPosition.z), 1.5, 22.0);

    vSeed = aSeed;
    vGlow = clamp(repel * 0.85 + uPulse * 0.9 + uEnergy * 0.35 + uDestroy * 0.35, 0.0, 1.0);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying float vSeed;
  varying float vGlow;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.5, 0.06, dist);
    float hot = pow(core, 2.0);
    vec3 col = mix(uSecondary, uPrimary, smoothstep(0.45, 0.95, vSeed) * 0.72 + vGlow * 0.45);
    float alpha = hot * (0.48 + vGlow * 0.42);
    gl_FragColor = vec4(col, alpha);
  }
`;

const GLYPH_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aDir;
  attribute float aGlyphIdx;
  attribute float aScale;
  attribute float aSeed;

  uniform float uTime;
  uniform float uDestroy;
  uniform float uEnergy;
  uniform float uPulse;
  uniform float uPixelRatio;
  uniform vec2 uMouseWorld;

  varying float vGlyphIdx;
  varying float vAccent;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    float angle = uTime * (0.032 + aSeed * 0.025) + uDestroy * (0.45 + aSeed * 0.65);
    float s = sin(angle);
    float c = cos(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    pos.y += sin(uTime * 0.65 + aSeed * 15.0) * 0.24;

    pos += aDir * uDestroy * (2.1 + aSeed * 3.5);
    pos += aDir * uPulse * (0.45 + aSeed * 0.5);

    vec2 delta = pos.xy - uMouseWorld;
    float d = length(delta);
    float push = smoothstep(2.4, 0.0, d);
    pos.xy += normalize(delta + vec2(0.0001)) * push * 0.55;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthFade = smoothstep(-22.0, -3.5, mvPosition.z);
    float size = (aScale * (165.0 + uEnergy * 40.0 + push * 55.0 + uDestroy * 48.0)) * uPixelRatio;
    gl_PointSize = clamp(size / max(1.0, -mvPosition.z), 10.0, 56.0);

    vGlyphIdx = aGlyphIdx;
    vAccent = clamp(step(0.66, aSeed) + push * 0.7 + uPulse * 0.6 + uDestroy * 0.25, 0.0, 1.0);
    vAlpha = depthFade * (0.42 + uDestroy * 0.34 + push * 0.35);
  }
`;

const GLYPH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;

  varying float vGlyphIdx;
  varying float vAccent;
  varying float vAlpha;

  void main() {
    float idx = floor(vGlyphIdx + 0.5);
    float col = mod(idx, 4.0);
    float row = 3.0 - floor(idx / 4.0);
    vec2 cellUv = (vec2(col, row) + vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y)) * 0.25;
    vec4 tex = texture2D(uAtlas, cellUv);
    if (tex.a < 0.08) discard;

    vec3 tint = mix(uSecondary, uPrimary, vAccent * 0.85);
    gl_FragColor = vec4(tint, tex.a * vAlpha);
  }
`;

const PARTICLE_COUNT = 2200;
const GLYPH_COUNT = 132;
const FIN_COUNT = 24;
const DEBRIS_COUNT = 36;
const PETAL_COUNT = 72;

const _mouseTarget = new THREE.Vector2(0, 0);
const _mouseSmooth = new THREE.Vector2(0, 0);
const _mouseWorld = new THREE.Vector2(0, 0);
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function createShatterGeometry(): THREE.BufferGeometry {
  const base = new THREE.IcosahedronGeometry(1.18, 2);
  const nonIndexed = base.index ? base.toNonIndexed() : base.clone();
  base.dispose();
  nonIndexed.computeVertexNormals();

  const posAttr = nonIndexed.getAttribute('position') as THREE.BufferAttribute;
  const vertCount = posAttr.count;
  const centroids = new Float32Array(vertCount * 3);
  const randDirs = new Float32Array(vertCount * 3);
  const spinAxes = new Float32Array(vertCount * 3);
  const delays = new Float32Array(vertCount);
  const bary = new Float32Array(vertCount * 3);

  const hash = (n: number) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  for (let i = 0; i < vertCount; i += 3) {
    const triIdx = i / 3;
    const cx = (posAttr.getX(i) + posAttr.getX(i + 1) + posAttr.getX(i + 2)) / 3;
    const cy = (posAttr.getY(i) + posAttr.getY(i + 1) + posAttr.getY(i + 2)) / 3;
    const cz = (posAttr.getZ(i) + posAttr.getZ(i + 1) + posAttr.getZ(i + 2)) / 3;

    const rdx = hash(triIdx + 1.1) * 2 - 1;
    const rdy = hash(triIdx + 2.3) * 2 - 1;
    const rdz = hash(triIdx + 3.7) * 2 - 1;
    const rLen = Math.hypot(rdx, rdy, rdz) || 1;

    const sax = hash(triIdx + 5.1) * 2 - 1;
    const say = hash(triIdx + 7.9) * 2 - 1;
    const saz = hash(triIdx + 9.3) * 2 - 1;
    const sLen = Math.hypot(sax, say, saz) || 1;

    const delay = hash(triIdx + 13.7);

    for (let k = 0; k < 3; k++) {
      const vi = i + k;
      const v3 = vi * 3;
      centroids[v3] = cx;
      centroids[v3 + 1] = cy;
      centroids[v3 + 2] = cz;

      randDirs[v3] = rdx / rLen;
      randDirs[v3 + 1] = rdy / rLen;
      randDirs[v3 + 2] = rdz / rLen;

      spinAxes[v3] = sax / sLen;
      spinAxes[v3 + 1] = say / sLen;
      spinAxes[v3 + 2] = saz / sLen;

      delays[vi] = delay;

      bary[v3] = k === 0 ? 1 : 0;
      bary[v3 + 1] = k === 1 ? 1 : 0;
      bary[v3 + 2] = k === 2 ? 1 : 0;
    }
  }

  nonIndexed.setAttribute('aCentroid', new THREE.BufferAttribute(centroids, 3));
  nonIndexed.setAttribute('aRandDir', new THREE.BufferAttribute(randDirs, 3));
  nonIndexed.setAttribute('aSpinAxis', new THREE.BufferAttribute(spinAxes, 3));
  nonIndexed.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));
  nonIndexed.setAttribute('aBary', new THREE.BufferAttribute(bary, 3));
  return nonIndexed;
}

function createMountainRidge(width: number, peakScale: number, seedOffset: number): THREE.BufferGeometry {
  const segments = 64;
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.5, -5);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = (t - 0.5) * width;
    const h =
      Math.sin(t * Math.PI * 3.1 + seedOffset) * 1.15 +
      Math.sin(t * Math.PI * 7.4 + seedOffset * 1.8) * 0.48 +
      Math.cos(t * Math.PI * 13.0 + seedOffset * 0.7) * 0.22 +
      Math.exp(-Math.pow((t - 0.22) * 5.2, 2)) * 2.25;
    shape.lineTo(x, h * peakScale);
  }
  shape.lineTo(width * 0.5, -5);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

function createToriiGate(matBody: THREE.Material, matAccent: THREE.Material): THREE.Group {
  const gate = new THREE.Group();
  const pillarGeo = new THREE.CylinderGeometry(0.11, 0.14, 3.1, 10);
  const leftPillar = new THREE.Mesh(pillarGeo, matBody);
  leftPillar.position.set(-1.1, 1.55, 0);
  const rightPillar = new THREE.Mesh(pillarGeo, matBody);
  rightPillar.position.set(1.1, 1.55, 0);

  const nukiGeo = new THREE.BoxGeometry(3.05, 0.18, 0.18);
  const nuki = new THREE.Mesh(nukiGeo, matBody);
  nuki.position.set(0, 2.38, 0);

  const kasagiGeo = new THREE.BoxGeometry(3.7, 0.24, 0.34);
  const kasagi = new THREE.Mesh(kasagiGeo, matAccent);
  kasagi.position.set(0, 2.98, 0);

  const capGeo = new THREE.BoxGeometry(3.95, 0.1, 0.4);
  const cap = new THREE.Mesh(capGeo, matAccent);
  cap.position.set(0, 3.13, 0);

  const strutGeo = new THREE.BoxGeometry(0.24, 0.48, 0.16);
  const strut = new THREE.Mesh(strutGeo, matBody);
  strut.position.set(0, 2.68, 0);

  gate.add(leftPillar, rightPillar, nuki, kasagi, cap, strut);
  return gate;
}

function createSakuraPetalGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.1);
  shape.bezierCurveTo(0.08, -0.05, 0.1, 0.06, 0.025, 0.12);
  shape.lineTo(0, 0.09);
  shape.lineTo(-0.025, 0.12);
  shape.bezierCurveTo(-0.1, 0.06, -0.08, -0.05, 0, -0.1);
  return new THREE.ShapeGeometry(shape, 5);
}

function createMathGlyphAtlas(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const cell = size / 4;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    MATH_GLYPHS.forEach((glyph, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const cx = col * cell + cell / 2;
      const cy = row * cell + cell / 2;
      const fontSize = glyph.length > 2 ? 42 : glyph.length === 2 ? 52 : 68;
      ctx.font = `italic 500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(glyph, cx, cy);
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function WebGLStage({ formation, mood, pulseCount }: WebGLStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  const formationRef = useRef<FormationMode>(formation);
  const moodRef = useRef<ShaderMood>(mood);
  const pulseImpulseRef = useRef<number>(0);
  const scrollRatioRef = useRef<number>(0);
  const scrollTargetRef = useRef<number>(0);

  useEffect(() => {
    formationRef.current = formation;
  }, [formation]);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    if (pulseCount > 0) {
      pulseImpulseRef.current = 1.0;
    }
  }, [pulseCount]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    const onContextRestored = () => {
      setFallbackActive(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B1022');
    scene.fog = new THREE.FogExp2('#1C2147', 0.022);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 0.25, 8.8);

    const keyLight = new THREE.DirectionalLight('#FFD9B8', 2.4);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight('#A8C4F2', '#3B2340', 1.25);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight('#FF7A59', 1.85);
    rimLight.position.set(-5, -2.5, -4);
    scene.add(rimLight);

    // 1. Painted Makoto Shinkai Twilight Anime Sky Dome
    const skyGeo = new THREE.PlaneGeometry(2, 2);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDestroy: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uZenith: { value: MOOD_PALETTES[moodRef.current].zenith.clone() },
        uMidSky: { value: MOOD_PALETTES[moodRef.current].midSky.clone() },
        uHorizon: { value: MOOD_PALETTES[moodRef.current].horizon.clone() },
        uSunGlow: { value: MOOD_PALETTES[moodRef.current].sunGlow.clone() },
        uEnergy: { value: 0 },
      },
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -20;
    scene.add(skyMesh);

    // 2. Layered 3D Anime Mountain Horizon Silhouettes & Distant Torii Shrine Gate
    const farRidgeGeo = createMountainRidge(48, 1.35, 0.4);
    const farRidgeMat = new THREE.MeshBasicMaterial({
      color: MOOD_PALETTES[moodRef.current].mountainFar.clone(),
      transparent: true,
      opacity: 0.78,
    });
    const farRidge = new THREE.Mesh(farRidgeGeo, farRidgeMat);
    farRidge.position.set(0, -3.55, -18);
    scene.add(farRidge);

    const nearRidgeGeo = createMountainRidge(38, 0.95, 2.6);
    const nearRidgeMat = new THREE.MeshBasicMaterial({
      color: MOOD_PALETTES[moodRef.current].mountainNear.clone(),
      transparent: true,
      opacity: 0.92,
    });
    const nearRidge = new THREE.Mesh(nearRidgeGeo, nearRidgeMat);
    nearRidge.position.set(0, -3.65, -11.5);
    scene.add(nearRidge);

    const toriiBodyMat = new THREE.MeshBasicMaterial({ color: '#1E1529' });
    const toriiAccentMat = new THREE.MeshBasicMaterial({ color: '#FF7A59' });
    const toriiGate = createToriiGate(toriiBodyMat, toriiAccentMat);
    toriiGate.position.set(-4.2, -3.55, -10.8);
    toriiGate.scale.setScalar(0.62);
    scene.add(toriiGate);

    // 3. Drifting Anime Sakura / Twilight Petals (InstancedMesh)
    const petalGeo = createSakuraPetalGeometry();
    const petalMat = new THREE.MeshBasicMaterial({
      color: MOOD_PALETTES[moodRef.current].petalTint.clone(),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    });
    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
    const petalBase = new Float32Array(PETAL_COUNT * 3);
    const petalPhase = new Float32Array(PETAL_COUNT);
    for (let i = 0; i < PETAL_COUNT; i++) {
      const s1 = Math.sin(i * 19.3 + 0.4) * 43758.5453;
      const s2 = Math.sin(i * 41.7 + 2.1) * 43758.5453;
      const s3 = Math.sin(i * 73.1 + 3.9) * 43758.5453;
      petalBase[i * 3] = ((Math.abs(s1 % 1) - 0.5) * 18);
      petalBase[i * 3 + 1] = ((Math.abs(s2 % 1) - 0.5) * 11);
      petalBase[i * 3 + 2] = (Math.abs(s3 % 1) - 0.5) * 9 - 1.5;
      petalPhase[i] = Math.abs((s1 + s2) % 1) * Math.PI * 2;
    }
    petalMesh.frustumCulled = false;
    scene.add(petalMesh);

    const updatePetals = (elapsed: number, destroy: number) => {
      for (let i = 0; i < PETAL_COUNT; i++) {
        const i3 = i * 3;
        const p = petalPhase[i];
        const xBase = petalBase[i3];
        const yBase = petalBase[i3 + 1];
        const zBase = petalBase[i3 + 2];

        const fallY = ((yBase - elapsed * (0.42 + (i % 5) * 0.08) + 6) % 12 + 12) % 12 - 6;
        const swayX = xBase + Math.sin(elapsed * 0.75 + p) * 0.95 - ((elapsed * 0.25) % 18) * 0.15;
        const pushOut = destroy * 1.45;
        _dummy.position.set(
          swayX + (swayX >= 0 ? pushOut : -pushOut) + _mouseSmooth.x * 0.35,
          fallY + _mouseSmooth.y * 0.2,
          zBase + Math.cos(elapsed * 0.5 + p) * 0.5,
        );
        _dummy.rotation.set(
          elapsed * (0.9 + (i % 3) * 0.3) + p,
          elapsed * 0.7 + p,
          elapsed * 0.5 + p,
        );
        _dummy.scale.setScalar(0.65 + (i % 4) * 0.24);
        _dummy.updateMatrix();
        petalMesh.setMatrixAt(i, _dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;
    };
    updatePetals(0, 0);

    // Hero Sculpture Group (Same shatterable core, gimbal rings, fins, debris, math manifolds & glyphs!)
    const sculpture = new THREE.Group();
    const isDesktop = window.innerWidth >= 1024;
    sculpture.position.set(isDesktop ? 2.1 : 0, isDesktop ? 0.15 : 0.4, 0);
    scene.add(sculpture);

    const shatterGeo = createShatterGeometry();
    const shatterMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDestroy: { value: 0 },
        uEnergy: { value: 0 },
        uPulse: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uPrimary: { value: MOOD_PALETTES[moodRef.current].primary.clone() },
        uSecondary: { value: MOOD_PALETTES[moodRef.current].secondary.clone() },
        uBaseColor: { value: MOOD_PALETTES[moodRef.current].coreBase.clone() },
      },
      vertexShader: SHATTER_VERTEX_SHADER,
      fragmentShader: SHATTER_FRAGMENT_SHADER,
      side: THREE.DoubleSide,
    });
    const shatterMesh = new THREE.Mesh(shatterGeo, shatterMat);
    shatterMesh.frustumCulled = false;
    sculpture.add(shatterMesh);

    const nucleusGeo = new THREE.IcosahedronGeometry(0.56, 4);
    const nucleusMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDestroy: { value: 0 },
        uEnergy: { value: 0 },
        uPrimary: { value: MOOD_PALETTES[moodRef.current].primary.clone() },
        uSecondary: { value: MOOD_PALETTES[moodRef.current].secondary.clone() },
      },
      vertexShader: NUCLEUS_VERTEX_SHADER,
      fragmentShader: NUCLEUS_FRAGMENT_SHADER,
    });
    const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat);
    sculpture.add(nucleusMesh);

    const cageSource = new THREE.IcosahedronGeometry(1.5, 1);
    const cageEdges = new THREE.EdgesGeometry(cageSource);
    cageSource.dispose();
    const cageMat = new THREE.LineBasicMaterial({
      color: '#FFF2E6',
      transparent: true,
      opacity: 0.28,
    });
    const cageLines = new THREE.LineSegments(cageEdges, cageMat);
    sculpture.add(cageLines);

    const ringMatA = new THREE.MeshPhysicalMaterial({
      color: '#E8CBB8',
      metalness: 0.9,
      roughness: 0.24,
      clearcoat: 0.45,
    });
    const ringGeoA = new THREE.TorusGeometry(1.9, 0.036, 20, 128);
    const ringA = new THREE.Mesh(ringGeoA, ringMatA);
    ringA.rotation.x = Math.PI * 0.34;
    sculpture.add(ringA);

    const ringMatB = new THREE.MeshPhysicalMaterial({
      color: '#C79278',
      metalness: 0.85,
      roughness: 0.36,
    });
    const ringGeoB = new THREE.TorusGeometry(2.26, 0.024, 18, 128);
    const ringB = new THREE.Mesh(ringGeoB, ringMatB);
    ringB.rotation.y = Math.PI * 0.26;
    ringB.rotation.x = -Math.PI * 0.18;
    sculpture.add(ringB);

    const arcMat = new THREE.MeshStandardMaterial({
      color: '#FF7A59',
      emissive: '#FF7A59',
      emissiveIntensity: 0.72,
      metalness: 0.45,
      roughness: 0.3,
    });
    const arcGeo = new THREE.TorusGeometry(2.58, 0.017, 14, 110, Math.PI * 1.4);
    const arcMesh = new THREE.Mesh(arcGeo, arcMat);
    arcMesh.rotation.z = Math.PI * 0.22;
    sculpture.add(arcMesh);

    const pinGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.38, 18);
    const pinMat = new THREE.MeshStandardMaterial({
      color: '#2B2B4B',
      metalness: 0.65,
      roughness: 0.44,
    });
    const pinLeft = new THREE.Mesh(pinGeo, pinMat);
    pinLeft.position.set(-2.08, 0, 0);
    pinLeft.rotation.z = Math.PI / 2;
    ringA.add(pinLeft);
    const pinRight = new THREE.Mesh(pinGeo, pinMat);
    pinRight.position.set(2.08, 0, 0);
    pinRight.rotation.z = Math.PI / 2;
    ringA.add(pinRight);

    const nodeGeo = new THREE.OctahedronGeometry(0.09, 0);
    const nodeTop = new THREE.Mesh(nodeGeo, arcMat);
    nodeTop.position.set(0, 2.26, 0);
    ringB.add(nodeTop);
    const nodeBottom = new THREE.Mesh(nodeGeo, arcMat);
    nodeBottom.position.set(0, -2.26, 0);
    ringB.add(nodeBottom);

    const finGeo = new THREE.BoxGeometry(0.036, 0.24, 0.11);
    const finMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      metalness: 0.82,
      roughness: 0.28,
    });
    const finMesh = new THREE.InstancedMesh(finGeo, finMat, FIN_COUNT);
    const finBaseAngles = new Float32Array(FIN_COUNT);
    const finScales = new Float32Array(FIN_COUNT);
    for (let i = 0; i < FIN_COUNT; i++) {
      const theta = (i / FIN_COUNT) * Math.PI * 2;
      finBaseAngles[i] = theta;
      finScales[i] = i % 3 === 0 ? 1.38 : 0.72 + (i % 2) * 0.28;
      _tempColor.set(i % 6 === 0 ? '#FF7A59' : i % 2 === 0 ? '#FFF2E6' : '#8590BA');
      finMesh.setColorAt(i, _tempColor);
    }
    if (finMesh.instanceColor) finMesh.instanceColor.needsUpdate = true;
    finMesh.frustumCulled = false;
    ringA.add(finMesh);

    const updateFinInstances = (destroy: number, elapsed: number) => {
      for (let i = 0; i < FIN_COUNT; i++) {
        const theta = finBaseAngles[i];
        const shear = destroy * (1.1 + (i % 5) * 0.42);
        const radialOffset = 1.9 + shear;
        _dummy.position.set(
          Math.cos(theta) * radialOffset,
          Math.sin(theta) * radialOffset,
          Math.sin(i * 2.1 + elapsed * 0.7) * destroy * 1.1,
        );
        _dummy.rotation.set(
          destroy * (2.4 + (i % 3) * 0.9) * (i % 2 === 0 ? 1 : -1),
          destroy * 1.9,
          theta + Math.PI / 2 + destroy * 0.8,
        );
        _dummy.scale.set(1, finScales[i] * (1 + destroy * 0.35), 1);
        _dummy.updateMatrix();
        finMesh.setMatrixAt(i, _dummy.matrix);
      }
      finMesh.instanceMatrix.needsUpdate = true;
    };
    updateFinInstances(0, 0);

    const debrisGeo = new THREE.OctahedronGeometry(0.11, 0);
    const debrisMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      metalness: 0.9,
      roughness: 0.26,
    });
    const debrisMesh = new THREE.InstancedMesh(debrisGeo, debrisMat, DEBRIS_COUNT);
    const debrisDir = new Float32Array(DEBRIS_COUNT * 3);
    const debrisSpeed = new Float32Array(DEBRIS_COUNT);
    for (let i = 0; i < DEBRIS_COUNT; i++) {
      const s1 = Math.sin(i * 45.12 + 0.7) * 43758.5453;
      const s2 = Math.sin(i * 91.37 + 1.9) * 43758.5453;
      const phi = Math.acos(1 - 2 * ((i + 0.5) / DEBRIS_COUNT));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      debrisDir[i * 3] = Math.sin(phi) * Math.cos(theta);
      debrisDir[i * 3 + 1] = Math.cos(phi);
      debrisDir[i * 3 + 2] = Math.sin(phi) * Math.sin(theta);
      debrisSpeed[i] = 2.4 + Math.abs(s1 % 1) * 3.8;
      _tempColor.set(i % 4 === 0 ? '#FF7A59' : Math.abs(s2 % 1) > 0.5 ? '#F7EFE8' : '#4E5882');
      debrisMesh.setColorAt(i, _tempColor);
    }
    if (debrisMesh.instanceColor) debrisMesh.instanceColor.needsUpdate = true;
    debrisMesh.frustumCulled = false;
    sculpture.add(debrisMesh);

    const updateDebris = (destroy: number, elapsed: number) => {
      for (let i = 0; i < DEBRIS_COUNT; i++) {
        const i3 = i * 3;
        const vis = destroy > 0.03 ? Math.min(1, destroy * 1.4) : 0;
        const dist = 0.6 + destroy * debrisSpeed[i];
        _dummy.position.set(
          debrisDir[i3] * dist,
          debrisDir[i3 + 1] * dist - destroy * destroy * 0.45,
          debrisDir[i3 + 2] * dist,
        );
        _dummy.rotation.set(
          elapsed * (0.6 + (i % 4) * 0.35) + destroy * 4.5,
          elapsed * (0.4 + (i % 3) * 0.4) + destroy * 3.2,
          i * 0.5,
        );
        _dummy.scale.setScalar(vis * (0.45 + (i % 4) * 0.28));
        _dummy.updateMatrix();
        debrisMesh.setMatrixAt(i, _dummy.matrix);
      }
      debrisMesh.instanceMatrix.needsUpdate = true;
    };
    updateDebris(0, 0);

    // Math Manifold Particle Universe
    const pGeo = new THREE.BufferGeometry();
    const gaussianPositions = new Float32Array(PARTICLE_COUNT * 3);
    const lorenzPositions = new Float32Array(PARTICLE_COUNT * 3);
    const torusPositions = new Float32Array(PARTICLE_COUNT * 3);
    const latticePositions = new Float32Array(PARTICLE_COUNT * 3);
    const dummyPositions = new Float32Array(PARTICLE_COUNT * 3);
    const scales = new Float32Array(PARTICLE_COUNT);
    const seeds = new Float32Array(PARTICLE_COUNT);

    let lx = 0.1;
    let ly = 0.0;
    let lz = 0.0;
    const ldt = 0.0065;
    const gridSide = Math.ceil(Math.cbrt(PARTICLE_COUNT));

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const sAbs = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
      seeds[i] = sAbs;
      scales[i] = 0.52 + sAbs * 1.45;

      const ringT = (i / PARTICLE_COUNT) * Math.PI * 2 * 19;
      const rNorm = Math.sqrt(i / PARTICLE_COUNT) * 3.85;
      const gx = rNorm * Math.cos(ringT);
      const gz = rNorm * Math.sin(ringT);
      const bellY = 2.75 * Math.exp(-(gx * gx + gz * gz) / (2 * 1.65 * 1.65)) - 1.05;
      const scatter = (sAbs - 0.5) * 0.28;
      gaussianPositions[i3] = gx + scatter;
      gaussianPositions[i3 + 1] = bellY + scatter * 0.6;
      gaussianPositions[i3 + 2] = gz + scatter;

      const dx = 10 * (ly - lx);
      const dy = lx * (28 - lz) - ly;
      const dz = lx * ly - (8 / 3) * lz;
      lx += dx * ldt;
      ly += dy * ldt;
      lz += dz * ldt;
      lorenzPositions[i3] = lx * 0.155;
      lorenzPositions[i3 + 1] = (lz - 25) * 0.135;
      lorenzPositions[i3 + 2] = ly * 0.135;

      const t = (i / PARTICLE_COUNT) * Math.PI * 2 * 3;
      const rKnot = Math.cos((3 * t) / 2) + 2.45;
      const spread = (sAbs - 0.5) * 0.72;
      torusPositions[i3] = rKnot * Math.cos(t) * 1.15 + spread;
      torusPositions[i3 + 1] = rKnot * Math.sin(t) * 1.15 + spread * 0.8;
      torusPositions[i3 + 2] = -Math.sin((3 * t) / 2) * 1.8 + spread;

      const tx = i % gridSide;
      const ty = Math.floor(i / gridSide) % gridSide;
      const tz = Math.floor(i / (gridSide * gridSide));
      const spacing = 0.56;
      const offset = (gridSide - 1) * spacing * 0.5;
      latticePositions[i3] = tx * spacing - offset;
      latticePositions[i3 + 1] = ty * spacing - offset;
      latticePositions[i3 + 2] = tz * spacing - offset;

      dummyPositions[i3] = gaussianPositions[i3];
      dummyPositions[i3 + 1] = gaussianPositions[i3 + 1];
      dummyPositions[i3 + 2] = gaussianPositions[i3 + 2];
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(dummyPositions, 3));
    pGeo.setAttribute('aGaussian', new THREE.BufferAttribute(gaussianPositions, 3));
    pGeo.setAttribute('aLorenz', new THREE.BufferAttribute(lorenzPositions, 3));
    pGeo.setAttribute('aTorus', new THREE.BufferAttribute(torusPositions, 3));
    pGeo.setAttribute('aLattice', new THREE.BufferAttribute(latticePositions, 3));
    pGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const pMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMixLorenz: { value: 0 },
        uMixTorus: { value: 0 },
        uMixLattice: { value: 0 },
        uDestroy: { value: 0 },
        uEnergy: { value: 0 },
        uPulse: { value: 0 },
        uPixelRatio: { value: dpr },
        uMouseWorld: { value: new THREE.Vector2(0, 0) },
        uPrimary: { value: MOOD_PALETTES[moodRef.current].primary.clone() },
        uSecondary: { value: MOOD_PALETTES[moodRef.current].secondary.clone() },
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    particles.frustumCulled = false;
    sculpture.add(particles);

    // Floating Math & Stats Symbol Sprites
    const glyphAtlas = createMathGlyphAtlas(renderer.capabilities.getMaxAnisotropy());
    const gGeo = new THREE.BufferGeometry();
    const gPositions = new Float32Array(GLYPH_COUNT * 3);
    const gDirs = new Float32Array(GLYPH_COUNT * 3);
    const gIndices = new Float32Array(GLYPH_COUNT);
    const gScales = new Float32Array(GLYPH_COUNT);
    const gSeeds = new Float32Array(GLYPH_COUNT);

    for (let i = 0; i < GLYPH_COUNT; i++) {
      const i3 = i * 3;
      const sAbs = Math.abs((Math.sin(i * 78.233 + 1.4) * 43758.5453) % 1);
      const phi = Math.acos(1 - 2 * ((i + 0.5) / GLYPH_COUNT));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.65 + sAbs * 2.55;

      const dx = Math.sin(phi) * Math.cos(theta);
      const dy = Math.cos(phi) * 0.78;
      const dz = Math.sin(phi) * Math.sin(theta);

      gPositions[i3] = dx * radius * (isDesktop ? 1.18 : 0.92);
      gPositions[i3 + 1] = dy * radius;
      gPositions[i3 + 2] = dz * radius * 0.85;

      const len = Math.hypot(dx, dy, dz) || 1;
      gDirs[i3] = dx / len;
      gDirs[i3 + 1] = dy / len;
      gDirs[i3 + 2] = dz / len;

      gIndices[i] = i % MATH_GLYPHS.length;
      gScales[i] = 0.78 + sAbs * 0.72;
      gSeeds[i] = sAbs;
    }

    gGeo.setAttribute('position', new THREE.BufferAttribute(gPositions, 3));
    gGeo.setAttribute('aDir', new THREE.BufferAttribute(gDirs, 3));
    gGeo.setAttribute('aGlyphIdx', new THREE.BufferAttribute(gIndices, 1));
    gGeo.setAttribute('aScale', new THREE.BufferAttribute(gScales, 1));
    gGeo.setAttribute('aSeed', new THREE.BufferAttribute(gSeeds, 1));

    const gMat = new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: glyphAtlas },
        uTime: { value: 0 },
        uDestroy: { value: 0 },
        uEnergy: { value: 0 },
        uPulse: { value: 0 },
        uPixelRatio: { value: dpr },
        uMouseWorld: { value: new THREE.Vector2(0, 0) },
        uPrimary: { value: MOOD_PALETTES[moodRef.current].primary.clone() },
        uSecondary: { value: MOOD_PALETTES[moodRef.current].secondary.clone() },
      },
      vertexShader: GLYPH_VERTEX_SHADER,
      fragmentShader: GLYPH_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glyphPoints = new THREE.Points(gGeo, gMat);
    glyphPoints.frustumCulled = false;
    sculpture.add(glyphPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onPointerMove = (e: PointerEvent) => {
      _mouseTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      _mouseTarget.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollTargetRef.current = window.scrollY / maxScroll;
      soundEngine.setScrollRatio(scrollTargetRef.current);
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const nextDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      pMat.uniforms.uPixelRatio.value = nextDpr;
      gMat.uniforms.uPixelRatio.value = nextDpr;
    };

    const onWindowClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('button') || target.closest('a') || target.closest('[role="dialog"]'))) {
        return;
      }
      pulseImpulseRef.current = Math.min(1.0, pulseImpulseRef.current + 0.9);
      soundEngine.playPulse(0.75);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('click', onWindowClick);
    onScroll();

    const clock = new THREE.Clock();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;
    let mixLorenz = 0;
    let mixTorus = 0;
    let mixLattice = 0;
    let destroySmooth = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.1);
      const speedScale = prefersReducedMotion ? 0.18 : 1.0;
      elapsed += dt * speedScale;

      const audioEnergy = soundEngine.sampleEnergy(dt);
      pulseImpulseRef.current = Math.max(0, pulseImpulseRef.current - dt * 1.35);
      const pulse = pulseImpulseRef.current;

      _mouseSmooth.x = THREE.MathUtils.damp(_mouseSmooth.x, _mouseTarget.x, 4.5, dt);
      _mouseSmooth.y = THREE.MathUtils.damp(_mouseSmooth.y, _mouseTarget.y, 4.5, dt);
      scrollRatioRef.current = THREE.MathUtils.damp(scrollRatioRef.current, scrollTargetRef.current, 3.6, dt);

      const sr = scrollRatioRef.current;
      const targetDestroy = Math.min(1, Math.pow(sr * 1.35, 0.92));
      destroySmooth = THREE.MathUtils.damp(destroySmooth, targetDestroy, 3.2, dt);

      const wide = window.innerWidth >= 1024;
      const targetX = wide ? THREE.MathUtils.lerp(2.15, -1.25, Math.min(1, sr * 1.35)) : 0;
      const targetY = wide ? Math.sin(sr * Math.PI * 1.6) * 0.4 : 0.4;
      const targetZ = wide ? THREE.MathUtils.lerp(0, -1.35, destroySmooth) : -0.65;
      const targetScale = wide ? THREE.MathUtils.lerp(1.0, 1.04, destroySmooth) : 0.66;

      sculpture.position.x = THREE.MathUtils.damp(sculpture.position.x, targetX + _mouseSmooth.x * 0.32, 3.0, dt);
      sculpture.position.y = THREE.MathUtils.damp(sculpture.position.y, targetY + _mouseSmooth.y * 0.25, 3.0, dt);
      sculpture.position.z = THREE.MathUtils.damp(sculpture.position.z, targetZ, 3.0, dt);
      sculpture.scale.setScalar(THREE.MathUtils.damp(sculpture.scale.x, targetScale, 3.4, dt));

      // Parallax drift on layered anime mountain silhouettes & distant Torii shrine
      farRidge.position.x = _mouseSmooth.x * -0.45;
      farRidge.position.y = -3.55 - sr * 1.15;
      nearRidge.position.x = _mouseSmooth.x * -0.95;
      nearRidge.position.y = -3.65 - sr * 1.85;
      toriiGate.position.x = -4.2 - _mouseSmooth.x * 0.95;
      toriiGate.position.y = -3.55 - sr * 1.85;

      // Destruction core & structural ring choreography
      shatterMesh.rotation.y = elapsed * 0.2 + sr * Math.PI * 1.2;
      shatterMesh.rotation.x = Math.sin(elapsed * 0.16) * 0.2 + _mouseSmooth.y * 0.18;
      nucleusMesh.rotation.y = -elapsed * 0.48;
      nucleusMesh.rotation.x = elapsed * 0.32;
      nucleusMesh.scale.setScalar(0.65 + destroySmooth * 0.52 + pulse * 0.18);

      cageLines.rotation.y = -elapsed * 0.16 - sr * 1.8;
      cageLines.rotation.z = elapsed * 0.1 + sr * 1.6;
      cageLines.scale.setScalar(1 + destroySmooth * 0.92);
      cageMat.opacity = Math.max(0.1, 0.28 - destroySmooth * 0.08);

      ringA.position.set(destroySmooth * -1.35, destroySmooth * 0.85, destroySmooth * 0.95);
      ringA.rotation.z = elapsed * 0.18 + sr * 2.1;
      ringA.rotation.y = _mouseSmooth.x * 0.38 + destroySmooth * 0.95;
      ringA.scale.setScalar(1 + destroySmooth * 0.32);

      ringB.position.set(destroySmooth * 1.45, destroySmooth * -0.9, destroySmooth * -0.95);
      ringB.rotation.x = -Math.PI * 0.18 + elapsed * 0.12 + _mouseSmooth.y * 0.25 + destroySmooth * 1.15;
      ringB.rotation.z = -elapsed * 0.1 - sr * 1.8;
      ringB.scale.setScalar(1 + destroySmooth * 0.44);

      arcMesh.position.set(destroySmooth * 0.65, destroySmooth * 1.2, destroySmooth * 1.15);
      arcMesh.rotation.z = elapsed * 0.24 - sr * 2.9;
      arcMesh.rotation.x = Math.sin(elapsed * 0.21) * 0.4 + destroySmooth * 1.1;
      arcMesh.scale.setScalar(1 + destroySmooth * 0.58);

      updateFinInstances(destroySmooth, elapsed);
      updateDebris(destroySmooth, elapsed);
      updatePetals(elapsed, destroySmooth);

      const tLorenz = formationRef.current === 'lorenz' ? 1 : 0;
      const tTorus = formationRef.current === 'torus' ? 1 : 0;
      const tLattice = formationRef.current === 'lattice' ? 1 : 0;
      mixLorenz = THREE.MathUtils.damp(mixLorenz, tLorenz, 2.8, dt);
      mixTorus = THREE.MathUtils.damp(mixTorus, tTorus, 2.8, dt);
      mixLattice = THREE.MathUtils.damp(mixLattice, tLattice, 2.8, dt);

      const palette = MOOD_PALETTES[moodRef.current];
      const lerpAlpha = 1 - Math.exp(-3.5 * dt);
      skyMat.uniforms.uZenith.value.lerp(palette.zenith, lerpAlpha);
      skyMat.uniforms.uMidSky.value.lerp(palette.midSky, lerpAlpha);
      skyMat.uniforms.uHorizon.value.lerp(palette.horizon, lerpAlpha);
      skyMat.uniforms.uSunGlow.value.lerp(palette.sunGlow, lerpAlpha);
      farRidgeMat.color.lerp(palette.mountainFar, lerpAlpha);
      nearRidgeMat.color.lerp(palette.mountainNear, lerpAlpha);
      petalMat.color.lerp(palette.petalTint, lerpAlpha);
      toriiAccentMat.color.lerp(palette.primary, lerpAlpha);

      shatterMat.uniforms.uPrimary.value.lerp(palette.primary, lerpAlpha);
      shatterMat.uniforms.uSecondary.value.lerp(palette.secondary, lerpAlpha);
      shatterMat.uniforms.uBaseColor.value.lerp(palette.coreBase, lerpAlpha);
      nucleusMat.uniforms.uPrimary.value.lerp(palette.primary, lerpAlpha);
      nucleusMat.uniforms.uSecondary.value.lerp(palette.secondary, lerpAlpha);
      pMat.uniforms.uPrimary.value.lerp(palette.primary, lerpAlpha);
      pMat.uniforms.uSecondary.value.lerp(palette.secondary, lerpAlpha);
      gMat.uniforms.uPrimary.value.lerp(palette.primary, lerpAlpha);
      gMat.uniforms.uSecondary.value.lerp(palette.secondary, lerpAlpha);
      ringMatA.color.lerp(palette.ringTint, lerpAlpha);
      arcMat.color.lerp(palette.primary, lerpAlpha);
      arcMat.emissive.lerp(palette.primary, lerpAlpha);
      rimLight.color.lerp(palette.primary, lerpAlpha);

      _mouseWorld.set(_mouseSmooth.x * 4.4 - sculpture.position.x, _mouseSmooth.y * 2.8 - sculpture.position.y);

      skyMat.uniforms.uTime.value = elapsed;
      skyMat.uniforms.uDestroy.value = destroySmooth;
      skyMat.uniforms.uMouse.value.copy(_mouseSmooth);
      skyMat.uniforms.uEnergy.value = audioEnergy + pulse * 0.5;

      shatterMat.uniforms.uTime.value = elapsed;
      shatterMat.uniforms.uDestroy.value = destroySmooth;
      shatterMat.uniforms.uEnergy.value = audioEnergy;
      shatterMat.uniforms.uPulse.value = pulse;
      shatterMat.uniforms.uMouse.value.copy(_mouseSmooth);

      nucleusMat.uniforms.uTime.value = elapsed;
      nucleusMat.uniforms.uDestroy.value = destroySmooth;
      nucleusMat.uniforms.uEnergy.value = audioEnergy;

      pMat.uniforms.uTime.value = elapsed;
      pMat.uniforms.uMixLorenz.value = mixLorenz;
      pMat.uniforms.uMixTorus.value = mixTorus;
      pMat.uniforms.uMixLattice.value = mixLattice;
      pMat.uniforms.uDestroy.value = destroySmooth;
      pMat.uniforms.uEnergy.value = audioEnergy;
      pMat.uniforms.uPulse.value = pulse;
      pMat.uniforms.uMouseWorld.value.copy(_mouseWorld);

      gMat.uniforms.uTime.value = elapsed;
      gMat.uniforms.uDestroy.value = destroySmooth;
      gMat.uniforms.uEnergy.value = audioEnergy;
      gMat.uniforms.uPulse.value = pulse;
      gMat.uniforms.uMouseWorld.value.copy(_mouseWorld);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _mouseSmooth.x * 0.45, 2.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.25 + _mouseSmooth.y * 0.28, 2.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 8.8 + destroySmooth * 1.45, 2.4, dt);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('click', onWindowClick);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      skyGeo.dispose();
      skyMat.dispose();
      farRidgeGeo.dispose();
      farRidgeMat.dispose();
      nearRidgeGeo.dispose();
      nearRidgeMat.dispose();
      toriiBodyMat.dispose();
      toriiAccentMat.dispose();
      petalGeo.dispose();
      petalMat.dispose();
      shatterGeo.dispose();
      shatterMat.dispose();
      nucleusGeo.dispose();
      nucleusMat.dispose();
      cageEdges.dispose();
      cageMat.dispose();
      ringGeoA.dispose();
      ringMatA.dispose();
      ringGeoB.dispose();
      ringMatB.dispose();
      arcGeo.dispose();
      arcMat.dispose();
      pinGeo.dispose();
      pinMat.dispose();
      nodeGeo.dispose();
      finGeo.dispose();
      finMat.dispose();
      debrisGeo.dispose();
      debrisMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      gGeo.dispose();
      gMat.dispose();
      glyphAtlas.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackActive) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, #090D1F 0%, #23224E 55%, #B85D6E 88%, #0E1328 100%)',
        }}
      />
    );
  }

  return <div ref={mountRef} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />;
}
