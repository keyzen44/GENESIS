import * as THREE from 'three'
import { simplexNoise } from './noise'

// Glowing energy sphere for the final CTA — fresnel corona + flowing plasma veins (HDR → bloom).
export function createOrbMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uColorA: { value: new THREE.Color('#7fb2ff') },
      uColorB: { value: new THREE.Color('#b26bff') },
      uCore: { value: new THREE.Color('#0b1240') },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      ${simplexNoise}
      void main() {
        vec3 p = position;
        p += normal * snoise(normal * 1.8 + vec3(0.0, uTime * 0.35, 0.0)) * 0.035;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        vP = position;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uCore;
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      ${simplexNoise}
      void main() {
        float fres = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.4);
        float e1 = snoise(vP * 2.2 + vec3(0.0, uTime * 0.45, 0.0));
        float e2 = snoise(vP * 4.5 - vec3(uTime * 0.3));
        float energy = smoothstep(0.15, 0.95, e1 * 0.65 + e2 * 0.35 + 0.35);
        float veins = 1.0 - smoothstep(0.0, 0.08, abs(e1 * 0.7 + e2 * 0.3));
        vec3 col = mix(uCore, uColorA, smoothstep(0.0, 0.8, fres));
        col = mix(col, uColorB, energy * 0.55);
        float lum = 0.3 + energy * 0.85 + fres * 2.6 + veins * 1.4;
        gl_FragColor = vec4(col * lum * uIntensity, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

// Soft billboard halo behind the orb (keeps the glow even without bloom on low tiers).
export function createHaloMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#4a5cff') },
      uIntensity: { value: 0.9 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float a = pow(max(1.0 - d, 0.0), 2.6);
        gl_FragColor = vec4(uColor * a * uIntensity, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}
