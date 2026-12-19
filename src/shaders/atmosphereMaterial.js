import * as THREE from 'three'

// Atmospheric dust — drifting, twinkling motes filling the whole vertical world.
export function createAtmosphereMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uSize: { value: 30 },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uSize;
      attribute vec4 aData; // x scale · y phase · z speed · w colour
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        float t = uTime * (0.12 + aData.z * 0.22);
        p.x += sin(t + aData.y * 6.2831) * 0.35;
        p.y += cos(t * 0.8 + aData.y * 4.0) * 0.45;
        p.z += sin(t * 0.6 + aData.y * 9.0) * 0.3;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float depth = -mv.z;
        gl_PointSize = uSize * (0.35 + aData.x * aData.x * 1.3) * uPixelRatio / max(depth, 0.5);
        float twinkle = 0.5 + 0.5 * sin(uTime * (0.7 + aData.z * 1.8) + aData.y * 30.0);
        vAlpha = (0.25 + 0.75 * twinkle) * smoothstep(0.8, 3.5, depth) * (1.0 - smoothstep(22.0, 40.0, depth));
        vColor = aData.w < 0.6 ? vec3(0.78, 0.82, 1.0) : (aData.w < 0.84 ? vec3(0.38, 0.55, 1.0) : vec3(0.72, 0.42, 1.0));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float a = exp(-d * d * 5.0) * vAlpha * uOpacity;
        gl_FragColor = vec4(vColor * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}
