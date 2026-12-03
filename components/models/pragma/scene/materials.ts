import * as THREE from "three";

/**
 * The flow pulse: a horizontal band of light that rises through the scene.
 * Every box material reads the same uniforms, so the band costs nothing per
 * instance — the fragment shader adds emissive light near the band's height.
 */
export class WaveClock {
  readonly uniforms = {
    uWaveY: { value: -2.5 },
    uWaveWidth: { value: 0.85 },
    uWaveGain: { value: 0 },
  };

  advance(dt: number, yMax: number, speed = 3.4) {
    this.uniforms.uWaveGain.value = 1.5;
    const y = this.uniforms.uWaveY;
    y.value += Math.min(dt, 0.1) * speed;
    if (y.value > yMax + 3) y.value = -2.5;
  }

  restart() {
    this.uniforms.uWaveY.value = -2.5;
  }
}

function createBoxMaterial(wave: WaveClock, baseGlow: number): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ metalness: 0.3, roughness: 0.36 });
  const glow = { value: baseGlow };

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWaveY = wave.uniforms.uWaveY;
    shader.uniforms.uWaveWidth = wave.uniforms.uWaveWidth;
    shader.uniforms.uWaveGain = wave.uniforms.uWaveGain;
    shader.uniforms.uBaseGlow = glow;

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vPragmaY;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vec4 pragmaWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pragmaWorld = instanceMatrix * pragmaWorld;
        #endif
        vPragmaY = (modelMatrix * pragmaWorld).y;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying float vPragmaY;
        uniform float uWaveY;
        uniform float uWaveWidth;
        uniform float uWaveGain;
        uniform float uBaseGlow;`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float pragmaD = (vPragmaY - uWaveY) / uWaveWidth;
        float pragmaWave = exp(-pragmaD * pragmaD);
        totalEmissiveRadiance += diffuseColor.rgb * (uBaseGlow + pragmaWave * uWaveGain);`,
      );
  };
  material.customProgramCacheKey = () => "pragma-wave";
  return material;
}

export interface SceneKit {
  wave: WaveClock;
  solid: THREE.MeshStandardMaterial;
  glow: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createSceneKit(): SceneKit {
  const wave = new WaveClock();
  const solid = createBoxMaterial(wave, 0.1);
  const glow = createBoxMaterial(wave, 1.5);
  return {
    wave,
    solid,
    glow,
    dispose: () => {
      solid.dispose();
      glow.dispose();
    },
  };
}

export const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
export const UNIT_BOX_EDGES = new THREE.EdgesGeometry(UNIT_BOX);
