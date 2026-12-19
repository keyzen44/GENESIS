import * as THREE from 'three'
import { curlNoise } from './noise'
import { sculptUniforms, shapeChunk } from './liquidMaterial'

/*
  The immersive transition. Every particle knows:
    • a direction on the sculpture  → it starts *exactly* on the sculpture's surface
      (same GLSL + shared uniforms) and is released when the dissolve front passes it
    • a slot on a Lorenz strange attractor → the abstract pattern (flows along the curve)
    • a slot on the final orb (shell or one of two rings) → the reassembled object
  Turbulence (curl noise) keeps every hand-off organic; the cursor pushes and swirls them.
*/

const vertexShader = /* glsl */ `
${shapeChunk}
${curlNoise}

uniform float uSize;
uniform float uPixelRatio;
uniform mat4 uSculptMatrix;
uniform float uRelease;
uniform float uPattern;
uniform float uAssemble;
uniform float uOrbSpin;
uniform float uAttrSpin;
uniform vec3 uMouse;
uniform float uMouseStrength;
uniform float uOpacity;
uniform float uTurbulence;
uniform sampler2D uTraj;
uniform vec2 uTrajSize;

attribute vec4 aRand;
attribute vec3 aOrb;
attribute float aOrbType;
attribute float aTraj;

varying vec3 vColor;
varying float vAlpha;

mat3 gRotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 gRotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 gRotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }

vec3 trajAt(float u) {
  float count = uTrajSize.x * uTrajSize.y;
  float f = u * (count - 1.0);
  float i0 = floor(f);
  float i1 = min(i0 + 1.0, count - 1.0);
  ivec2 c0 = ivec2(int(mod(i0, uTrajSize.x)), int(floor(i0 / uTrajSize.x)));
  ivec2 c1 = ivec2(int(mod(i1, uTrajSize.x)), int(floor(i1 / uTrajSize.x)));
  return mix(texelFetch(uTraj, c0, 0).xyz, texelFetch(uTraj, c1, 0).xyz, f - i0);
}

vec3 orbTarget() {
  if (aOrbType < 0.5) {
    float breathe = 1.0 + 0.03 * sin(uTime * 1.4 + aRand.y * 6.2831);
    return gRotY(uOrbSpin) * (aOrb * 1.36 * breathe);
  }
  bool inner = aOrbType < 1.5;
  float ang = aOrb.x + uOrbSpin * (inner ? 2.0 : -1.4);
  vec3 p = vec3(cos(ang) * aOrb.y, aOrb.z, sin(ang) * aOrb.y);
  return inner ? gRotZ(0.34) * (gRotX(0.5) * p) : gRotZ(-0.52) * (gRotX(-0.3) * p);
}

void main() {
  vec3 dir = normalize(position);

  // 1 · exact point on the sculpture surface
  vec3 sObj = genesisShape(dir);
  vec3 pSculpt = (uSculptMatrix * vec4(sObj, 1.0)).xyz;
  vec3 center = (uSculptMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float dis = genesisDissolve(sObj);
  float release = smoothstep(dis - 0.01, dis + 0.16, uRelease);

  float st = aRand.y;
  float kP = smoothstep(st * 0.4, st * 0.4 + 0.6, uPattern);
  float kA = smoothstep(st * 0.3, st * 0.3 + 0.7, uAssemble);

  // 2 · burst outward with drifting turbulence
  vec3 outward = normalize(pSculpt - center + vec3(1e-5));
  vec3 q = pSculpt * 0.55;
  vec3 drift = vec3(
    snoise(q + vec3(uTime * 0.11, 0.0, 0.0)),
    snoise(q + vec3(0.0, uTime * 0.11, 7.1)),
    snoise(q + vec3(3.3, 0.0, uTime * 0.11))
  );
  vec3 pos = pSculpt + (outward * (0.4 + aRand.z * 2.2) + drift * 1.15) * release;

  // 3 · flow along the strange attractor
  float tu = fract(aTraj + uTime * (0.003 + aRand.z * 0.003));
  if (kP > 0.0) {
    vec3 pAttr = gRotY(uAttrSpin) * (trajAt(tu) + (aRand.xzw - 0.5) * 0.16);
    pos = mix(pos, pAttr, kP);
  }

  // 4 · reassemble into the orb
  if (kA > 0.0) pos = mix(pos, orbTarget(), kA);

  // organic turbulence during every hand-off
  float between = 0.8 * sin(kP * 3.14159) + sin(kA * 3.14159);
  if (uTurbulence > 0.0 && between > 0.01) {
    pos += curlNoise(pos * 0.3 + vec3(0.0, uTime * 0.06, 0.0)) * between * uTurbulence;
  }

  // cursor: push away + swirl
  vec3 toP = pos - uMouse;
  float dist = length(toP);
  float infl = (1.0 - smoothstep(0.0, 2.2, dist)) * uMouseStrength;
  vec3 nd = toP / max(dist, 1e-4);
  pos += nd * infl * 0.9 + cross(nd, vec3(0.0, 0.0, 1.0)) * infl * 0.55;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  vec3 cBlue = vec3(0.22, 0.4, 1.0);
  vec3 cViolet = vec3(0.6, 0.26, 1.0);
  vec3 cCyan = vec3(0.35, 0.85, 1.0);
  vColor = aRand.w < 0.48 ? cBlue : (aRand.w < 0.82 ? cViolet : cCyan);
  float hot = release * (1.0 - kP) * (1.0 - kA);
  vColor *= 1.0 + hot * 1.2 + infl * 1.6;

  float seam = mix(1.0, smoothstep(0.0, 0.012, tu) * (1.0 - smoothstep(0.988, 1.0, tu)), kP * (1.0 - kA));
  vAlpha = release * uOpacity * seam;

  float size = uSize * (0.35 + aRand.x * aRand.x * 1.3) * (1.0 + infl * 0.7);
  gl_PointSize = vAlpha > 0.001 ? size * uPixelRatio / max(-mv.z, 0.5) : 0.0;
}
`

const fragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  if (d > 1.0 || vAlpha <= 0.001) discard;
  float glow = exp(-d * d * 4.5);
  float core = 1.0 - smoothstep(0.0, 0.32, d);
  vec3 col = vColor * glow + vec3(0.9, 0.95, 1.0) * core * 0.85;
  gl_FragColor = vec4(col * vAlpha, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function createSwarmMaterial({ trajectory, turbulence = true }) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...sculptUniforms,
      uSize: { value: 46 },
      uPixelRatio: { value: 1 },
      uSculptMatrix: { value: new THREE.Matrix4() },
      uRelease: { value: 0 },
      uPattern: { value: 0 },
      uAssemble: { value: 0 },
      uOrbSpin: { value: 0 },
      uAttrSpin: { value: 0 },
      uMouse: { value: new THREE.Vector3(999, 999, 999) },
      uMouseStrength: { value: 0 },
      uOpacity: { value: 1 },
      uTurbulence: { value: turbulence ? 0.9 : 0 },
      uTraj: { value: trajectory.texture },
      uTrajSize: { value: new THREE.Vector2(trajectory.width, trajectory.height) },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

/** Integrate the Lorenz system into a float texture the vertex shader can walk along. */
export function createLorenzTrajectory(width = 128, height = 64) {
  const count = width * height
  const data = new Float32Array(count * 4)
  const sigma = 10
  const rho = 28
  const beta = 8 / 3
  const dt = 0.004
  let x = 0.1
  let y = 0
  let z = 0
  const step = () => {
    const dx = sigma * (y - x)
    const dy = x * (rho - z) - y
    const dz = x * y - beta * z
    x += dx * dt
    y += dy * dt
    z += dz * dt
  }
  for (let i = 0; i < 3000; i++) step() // settle onto the attractor
  const scale = 0.105
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 4; k++) step()
    data[i * 4] = x * scale
    data[i * 4 + 1] = (z - 25) * scale
    data[i * 4 + 2] = y * scale
    data[i * 4 + 3] = 1
  }
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType)
  texture.minFilter = THREE.NearestFilter
  texture.magFilter = THREE.NearestFilter
  texture.needsUpdate = true
  return { texture, width, height }
}

/** Per-particle attributes: sculpture direction, orb slot, attractor slot, randomness. */
export function createSwarmGeometry(count) {
  const position = new Float32Array(count * 3)
  const orb = new Float32Array(count * 3)
  const orbType = new Float32Array(count)
  const rand = new Float32Array(count * 4)
  const traj = new Float32Array(count)
  const golden = Math.PI * (3 - Math.sqrt(5))
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5

  for (let i = 0; i < count; i++) {
    // Fibonacci sphere → even coverage of the sculpture surface.
    const y = 1 - ((i + 0.5) / count) * 2
    const r = Math.sqrt(1 - y * y)
    const phi = i * golden
    position[i * 3] = Math.cos(phi) * r
    position[i * 3 + 1] = y
    position[i * 3 + 2] = Math.sin(phi) * r

    const u = Math.random()
    if (u < 0.62) {
      // shell — random direction on the unit sphere
      const zz = Math.random() * 2 - 1
      const t = Math.random() * Math.PI * 2
      const rr = Math.sqrt(1 - zz * zz)
      orb[i * 3] = Math.cos(t) * rr
      orb[i * 3 + 1] = zz
      orb[i * 3 + 2] = Math.sin(t) * rr
      orbType[i] = 0
    } else if (u < 0.84) {
      orb[i * 3] = Math.random() * Math.PI * 2
      orb[i * 3 + 1] = 2.05 + gauss() * 0.07
      orb[i * 3 + 2] = gauss() * 0.035
      orbType[i] = 1
    } else {
      orb[i * 3] = Math.random() * Math.PI * 2
      orb[i * 3 + 1] = 2.65 + gauss() * 0.1
      orb[i * 3 + 2] = gauss() * 0.05
      orbType[i] = 2
    }

    rand[i * 4] = Math.random()
    rand[i * 4 + 1] = Math.random()
    rand[i * 4 + 2] = Math.random()
    rand[i * 4 + 3] = Math.random()
    traj[i] = Math.random()
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
  geometry.setAttribute('aOrb', new THREE.BufferAttribute(orb, 3))
  geometry.setAttribute('aOrbType', new THREE.BufferAttribute(orbType, 1))
  geometry.setAttribute('aRand', new THREE.BufferAttribute(rand, 4))
  geometry.setAttribute('aTraj', new THREE.BufferAttribute(traj, 1))
  return geometry
}
