"use client";

import { Suspense } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import { EquirectangularReflectionMapping, TextureLoader } from "three";
import type { ThreeElements } from "@react-three/fiber";
import { BubbleRimMaterial } from "./bubble-rim-material";

const BUBBLE_THICKNESS = 0.3;
const BUBBLE_DARKENING = 0.15;
const BUBBLE_ENV_BLUR = 0.6;
const BUBBLE_ENV_INTENSITY = 1.1;
const BUBBLE_ENV_MAP_INTENSITY = 0.55;
const BUBBLE_COMPACT_ENV_MAP_INTENSITY = 1.15;
const BUBBLE_COMPACT_ENV_INTENSITY = 1.55;
const BUBBLE_SKY_ENV = "/bubble/sky-env.png";
const BUBBLE_FLOAT_SPEED = 0.75;
const BUBBLE_DISTORT_SPEED = 1.5;

function Bubble({
  compact = false,
  attenuationColor = "#1D1D1D",
  attenuationDistance = BUBBLE_DARKENING,
  ...props
}: ThreeElements["mesh"] & {
  compact?: boolean;
  attenuationColor?: string;
  attenuationDistance?: number;
}) {
  return (
    <mesh {...props}>
      <sphereGeometry args={[1, 64, 64]} />
      <BubbleRimMaterial
        speed={BUBBLE_DISTORT_SPEED}
        distort={0.25}
        transmission={1}
        thickness={BUBBLE_THICKNESS}
        ior={1.2}
        roughness={0.08}
        iridescence={1}
        iridescenceIOR={2}
        iridescenceThicknessRange={[40, 320]}
        clearcoat={compact ? 0.4 : 0.25}
        clearcoatRoughness={0}
        envMapIntensity={
          compact ? BUBBLE_COMPACT_ENV_MAP_INTENSITY : BUBBLE_ENV_MAP_INTENSITY
        }
        attenuationColor={attenuationColor}
        attenuationDistance={attenuationDistance}
        specularIntensity={compact ? 0.65 : 0.45}
      />
    </mesh>
  );
}

function SkyEnvironment({ compact = false }: { compact?: boolean }) {
  const texture = useLoader(TextureLoader, BUBBLE_SKY_ENV);
  texture.mapping = EquirectangularReflectionMapping;

  return (
    <Environment
      map={texture}
      background={false}
      blur={BUBBLE_ENV_BLUR}
      environmentIntensity={
        compact ? BUBBLE_COMPACT_ENV_INTENSITY : BUBBLE_ENV_INTENSITY
      }
    />
  );
}

type BubbleSceneProps = {
  compact?: boolean;
  bubbleScale?: number;
  bubbleScaleY?: number;
  centerOffset?: [number, number];
  attenuationColor?: string;
  attenuationDistance?: number;
  active?: boolean;
};

export function BubbleScene({
  compact = false,
  bubbleScale,
  bubbleScaleY,
  centerOffset = [0, 0],
  attenuationColor,
  attenuationDistance,
  active = true,
}: BubbleSceneProps) {
  const resolvedScale = bubbleScale ?? (compact ? 1.7 : 1);
  const resolvedScaleY = bubbleScaleY ?? resolvedScale;
  const resolvedScaleZ = (resolvedScale + resolvedScaleY) / 2;
  const [offsetX, offsetY] = centerOffset;

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{
        fov: compact ? 58 : 65,
        position: [
          0,
          0,
          compact ? Math.max(Math.max(resolvedScale, resolvedScaleY) + 1.2, 3) : 5,
        ],
      }}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent" }}
      className="h-full w-full"
      onCreated={({ gl, scene }) => {
        scene.background = null;
        gl.setClearColor(0x000000, 0);
      }}
    >
      <ambientLight intensity={0.15} />
      <pointLight position={[4, 4, 6]} intensity={4.5} color="#ff50c0" />
      <pointLight position={[-5, -2, 4]} intensity={4} color="#50c8ff" />
      <pointLight position={[0, -4, 2]} intensity={3.5} color="#b0ff50" />
      <pointLight position={[-3, 3, -2]} intensity={3} color="#c080ff" />
      <pointLight position={[2, -2, 5]} intensity={2.5} color="#ff9050" />
      <Float floatIntensity={compact ? 0.9 : 1.5} speed={BUBBLE_FLOAT_SPEED}>
        <Bubble
          compact={compact}
          attenuationColor={attenuationColor}
          attenuationDistance={attenuationDistance}
          scale={[resolvedScale, resolvedScaleY, resolvedScaleZ]}
          position={[offsetX, offsetY, 0]}
        />
      </Float>
      <Suspense fallback={null}>
        <SkyEnvironment compact={compact} />
      </Suspense>
    </Canvas>
  );
}