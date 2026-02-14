import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { ThreeElements } from '@react-three/fiber';

// Create the shader material class
export const EraserMaterial = shaderMaterial(
  {
    uVideo: new THREE.Texture(),
    uMask: new THREE.Texture(),
    uResolution: new THREE.Vector2(1, 1),
    uBlurStrength: 2.0,
    uColorTint: new THREE.Color('#330000'), 
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform sampler2D uVideo;
    uniform sampler2D uMask;
    uniform vec2 uResolution;
    uniform float uBlurStrength;
    uniform vec3 uColorTint;
    
    varying vec2 vUv;

    vec3 blur(sampler2D image, vec2 uv, vec2 resolution, float strength) {
        vec3 color = vec3(0.0);
        float total = 0.0;
        
        // Optimized 9-tap blur
        float aspect = resolution.x / resolution.y;
        vec2 dir = vec2(1.0, aspect) * strength / resolution;
        
        for(float x = -1.5; x <= 1.5; x+=1.0) {
            for(float y = -1.5; y <= 1.5; y+=1.0) {
                vec2 offset = vec2(x, y) * dir;
                color += texture2D(image, uv + offset).rgb;
                total += 1.0;
            }
        }
        return color / total;
    }

    float random(vec2 p) {
        return fract(sin(dot(p.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }

    void main() {
      float maskValue = texture2D(uMask, vUv).r;
      vec4 clearVideo = texture2D(uVideo, vUv);
      
      // Blur calculation
      vec3 blurredVideo = blur(uVideo, vUv, uResolution, uBlurStrength * 5.0);
      float noise = random(vUv * 500.0) * 0.1;
      vec3 baseObscured = mix(blurredVideo, uColorTint, 0.7);
      vec3 obscuredLook = baseObscured + vec3(noise * 0.2);

      float revealFactor = smoothstep(0.05, 0.6, maskValue);
      vec3 finalColor = mix(obscuredLook, clearVideo.rgb, revealFactor);

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
);

// Type definition for JSX
declare module '@react-three/fiber' {
  interface ThreeElements {
    eraserMaterial: ThreeElements['shaderMaterial'] & {
      uVideo?: THREE.Texture | null;
      uMask?: THREE.Texture | null;
      uResolution?: THREE.Vector2 | [number, number];
      uBlurStrength?: number;
      uColorTint?: THREE.Color;
    };
  }
}