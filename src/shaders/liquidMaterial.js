import * as THREE from 'three'
import { simplexNoise } from './noise'

/*
  Liquid-metal sculpture material.

  A MeshPhysicalMaterial (real PBR, environment reflections, clearcoat) extended via
  onBeforeCompile with:
    • a morphable displacement field — organic liquid blob  ⇄  twisted, ribbed "future" form
    • cursor attraction, click ripples and hover distortion
    • analytically re-derived normals (finite differences on the displacement field)
    • purple fresnel rim light + a noise dissolve with glowing edges (for the particle break-up)

  The uniforms below are shared by reference with the particle swarm so the particles can
  sample the exact same surface the sculpture is rendering.
*/

export const sculptUniforms = {
  uTime: { value: 0 },
  uFlow: { value: 0 },
  uMorph: { value: 0 },
  uDistort: { value: 0.34 },
  uFrequency: { value: 0.82 },
  uSeed: { value: new THREE.Vector3(0, 0, 0) },
  uTwist: { value: 2.3 },
  uPulse: { value: 1 },
  uPulseAmp: { value: 0 },
  uPulseDir: { value: new THREE.Vector3(0, 0, 1) },
  uMouseDir: { value: new THREE.Vector3(0, 0, 1) },
  uMouseForce: { value: 0 },
}

export const dissolveChunk = /* glsl */ `
float genesisDissolve(vec3 p) {
  return snoise(p * 1.7 + vec3(2.0, 7.0, 3.0)) * 0.5 + 0.5;
}
`

export const shapeChunk = /* glsl */ `
uniform float uTime;
uniform float uFlow;
uniform float uMorph;
uniform float uDistort;
uniform float uFrequency;
uniform vec3 uSeed;
uniform float uTwist;
uniform float uPulse;
uniform float uPulseAmp;
uniform vec3 uPulseDir;
uniform vec3 uMouseDir;
uniform float uMouseForce;

${simplexNoise}
${dissolveChunk}

// Organic liquid form: softly domain-warped simplex displacement along the sphere normal.
// Low frequencies only — large, slow, molten undulations rather than wrinkles.
vec3 gLiquid(vec3 dir) {
  float t = uFlow;
  vec3 p = dir * uFrequency + uSeed;
  vec3 w = vec3(
    snoise(p * 0.55 + vec3(0.0, t * 0.5, 0.0)),
    snoise(p * 0.55 + vec3(4.3, -t * 0.4, 1.7)),
    snoise(p * 0.55 + vec3(-2.9, 3.1, t * 0.45))
  );
  float n1 = snoise(p + w * 0.38 + vec3(t * 0.22));
  float n2 = snoise(p * 1.7 - w * 0.25 - vec3(0.0, t * 0.45, 0.0));
  return dir * (1.0 + (n1 * 0.9 + n2 * 0.1) * uDistort);
}

// Futuristic form: a twisted, three-lobed spindle with machined ribs and a pinched waist.
vec3 gFuture(vec3 dir) {
  float y = dir.y;
  vec2 h = dir.xz + vec2(1e-6, 0.0);
  float ang = atan(h.y, h.x);
  float a = ang + y * uTwist + uFlow * 0.22;
  float lobe = 0.5 + 0.5 * cos(a * 3.0);
  lobe = lobe * lobe * (3.0 - 2.0 * lobe);
  float ribs = 0.5 + 0.5 * cos(a * 18.0 - y * 4.0);
  float section = 0.74 + 0.4 * lobe + 0.028 * ribs * (1.0 - y * y);
  float waist = 1.0 - 0.17 * exp(-y * y * 8.0);
  vec3 p = vec3(dir.x * section * waist, y * 1.34, dir.z * section * waist);
  float n = snoise(dir * 1.5 + uSeed + vec3(0.0, uFlow * 0.4, 0.0));
  return p + dir * n * (0.035 + uDistort * 0.08);
}

vec3 genesisShape(vec3 dir) {
  vec3 p;
  if (uMorph <= 0.001) {
    p = gLiquid(dir);
  } else if (uMorph >= 0.999) {
    p = gFuture(dir);
  } else {
    // The transformation sweeps across the surface from bottom to top.
    float k = clamp(uMorph * 1.6 - (dir.y * 0.5 + 0.5) * 0.6, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    p = mix(gLiquid(dir), gFuture(dir), k);
  }
  // The liquid reaches toward the cursor.
  float facing = max(dot(dir, uMouseDir), 0.0);
  p += dir * pow(facing, 6.0) * uMouseForce * 0.16;
  // Click ripple travelling across the surface.
  if (uPulseAmp > 0.0001) {
    float ang = acos(clamp(dot(dir, uPulseDir), -1.0, 1.0));
    float w = ang - uPulse * 3.4;
    p += dir * sin(w * 9.0) * exp(-w * w * 3.0) * uPulseAmp;
  }
  return p;
}
`

const fragmentHeader = /* glsl */ `
varying vec3 vObjPos;
uniform float uDissolve;
uniform vec3 uRimColor;
uniform float uRimPower;
uniform float uRimIntensity;
uniform vec3 uEdgeColor;
uniform float uEdgeWidth;
${simplexNoise}
${dissolveChunk}
`

export function createLiquidMaterial({ physical = true, iridescence = false } = {}) {
  const base = {
    color: new THREE.Color('#f4f5fb'),
    metalness: 1,
    roughness: 0.06,
    envMapIntensity: 1.15,
  }

  const material = physical
    ? new THREE.MeshPhysicalMaterial({
        ...base,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        ...(iridescence
          ? { iridescence: 0.12, iridescenceIOR: 1.3, iridescenceThicknessRange: [220, 420] }
          : {}),
      })
    : new THREE.MeshStandardMaterial(base)

  const local = {
    uDissolve: { value: 0 },
    uRimColor: { value: new THREE.Color('#8a4dff') },
    uRimPower: { value: 3.4 },
    uRimIntensity: { value: 0.3 },
    uEdgeColor: { value: new THREE.Color('#79b4ff') },
    uEdgeWidth: { value: 0.075 },
  }
  material.userData.uniforms = local

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sculptUniforms, local)

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${shapeChunk}\nvarying vec3 vObjPos;`)
      .replace(
        '#include <beginnormal_vertex>',
        /* glsl */ `
        vec3 gDir = normalize(position);
        vec3 gRef = abs(gDir.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
        vec3 gT = normalize(cross(gRef, gDir));
        vec3 gB = cross(gDir, gT);
        vec3 gPos = genesisShape(gDir);
        vec3 gPT = genesisShape(normalize(gDir + gT * 0.0075));
        vec3 gPB = genesisShape(normalize(gDir + gB * 0.0075));
        vec3 objectNormal = normalize(cross(gPT - gPos, gPB - gPos));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(tangent.xyz);
        #endif
        `,
      )
      .replace('#include <begin_vertex>', 'vec3 transformed = gPos;\nvObjPos = gPos;')

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${fragmentHeader}`)
      .replace(
        '#include <clipping_planes_fragment>',
        /* glsl */ `
        #include <clipping_planes_fragment>
        float gDis = 1.0;
        if (uDissolve > 0.0) {
          gDis = genesisDissolve(vObjPos);
          if (gDis < uDissolve) discard;
        }
        `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `
        #include <emissivemap_fragment>
        {
          vec3 gV = normalize(vViewPosition);
          float gF = pow(1.0 - clamp(dot(normal, gV), 0.0, 1.0), uRimPower);
          totalEmissiveRadiance += uRimColor * gF * uRimIntensity;
          if (uDissolve > 0.0) {
            float gE = 1.0 - smoothstep(0.0, uEdgeWidth, gDis - uDissolve);
            totalEmissiveRadiance += uEdgeColor * gE * 5.0;
          }
        }
        `,
      )
  }

  material.customProgramCacheKey = () => `genesis-liquid-${physical ? 'p' : 's'}-${iridescence ? 'i' : 'n'}`
  return material
}
