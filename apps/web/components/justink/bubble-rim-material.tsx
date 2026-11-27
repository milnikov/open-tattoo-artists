"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { MeshPhysicalMaterial } from "three";
import type { MeshDistortMaterialProps } from "@react-three/drei";
import type { WebGLProgramParametersWithUniforms } from "three";
// @ts-expect-error drei ships this GLSL helper without types
import distort from "@react-three/drei/helpers/glsl/distort.vert.glsl.js";

const CENTER_RIM_START = 0.06;
const CENTER_RIM_END = 0.28;
const CENTER_RIM_POWER = 3.7;

class BubbleRimDistortMaterial extends MeshPhysicalMaterial {
  _time = { value: 0 };
  _distort = { value: 0.4 };
  _radius = { value: 1 };

  onBeforeCompile(shader: WebGLProgramParametersWithUniforms) {
    shader.uniforms.time = this._time;
    shader.uniforms.radius = this._radius;
    shader.uniforms.distort = this._distort;

    shader.vertexShader = `
      uniform float time;
      uniform float radius;
      uniform float distort;
      ${distort}
      ${shader.vertexShader}
    `;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
        float updateTime = time / 50.0;
        float noise = snoise(vec3(position / 2.0 + updateTime * 5.0));
        vec3 transformed = vec3(position * (noise * pow(distort, 2.0) + radius));
      `,
    );

    const centerMaskSetup = /* glsl */ `
      float bubbleViewDot = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
      float rimFactor = pow(1.0 - bubbleViewDot, ${CENTER_RIM_POWER.toFixed(1)});
      float bubbleCenterMask = smoothstep(${CENTER_RIM_START.toFixed(2)}, ${CENTER_RIM_END.toFixed(2)}, rimFactor);
    `;

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <transmission_fragment>",
        `${centerMaskSetup}
      #include <transmission_fragment>`,
      )
      .replace(
        "material.transmission = transmission;",
        "material.transmission = transmission * bubbleCenterMask;",
      );

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `outgoingLight *= bubbleCenterMask;
      diffuseColor.a *= bubbleCenterMask;
      #include <opaque_fragment>`,
    );
  }

  customProgramCacheKey() {
    return `bubble-rim-v5-${CENTER_RIM_START}-${CENTER_RIM_END}-${CENTER_RIM_POWER}`;
  }

  get time() {
    return this._time.value;
  }
  set time(value: number) {
    this._time.value = value;
  }
  get distort() {
    return this._distort.value;
  }
  set distort(value: number) {
    this._distort.value = value;
  }
  get radius() {
    return this._radius.value;
  }
  set radius(value: number) {
    this._radius.value = value;
  }
}

export function BubbleRimMaterial({
  speed = 1,
  ...props
}: MeshDistortMaterialProps) {
  const [material] = React.useState(() => {
    const instance = new BubbleRimDistortMaterial();
    instance.transparent = true;
    instance.depthWrite = false;
    return instance;
  });

  useFrame((state) => {
    material.time = state.clock.elapsedTime * speed;
  });

  return <primitive object={material} attach="material" {...props} />;
}