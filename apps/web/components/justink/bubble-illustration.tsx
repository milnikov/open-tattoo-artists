"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useInView } from "@/hooks/use-in-view";
import { BubbleScene } from "./bubble-scene";

export type BubbleCanvasBlendMode =
  | "normal"
  | "exclusion"
  | "screen"
  | "overlay"
  | "soft-light"
  | "difference"
  | "multiply"
  | "lighten"
  | "hard-light";

const BLEND_MODE_CLASS: Record<BubbleCanvasBlendMode, string> = {
  normal: "",
  exclusion: "mix-blend-exclusion",
  screen: "mix-blend-screen",
  overlay: "mix-blend-overlay",
  "soft-light": "mix-blend-soft-light",
  "hard-light": "mix-blend-hard-light",
  difference: "mix-blend-difference",
  multiply: "mix-blend-multiply",
  lighten: "mix-blend-lighten",
};

export type BubbleIllustrationProps = {
  back?: ReactNode;
  blendMode?: BubbleCanvasBlendMode;
  lightBackground?: boolean;
  transparentBackground?: boolean;
  className?: string;
  backClassName?: string;
  canvasClassName?: string;
  compact?: boolean;
  bubbleScale?: number;
  pauseWhenOffScreen?: boolean;
};

export function BubbleIllustration({
  back,
  blendMode,
  lightBackground = false,
  transparentBackground = false,
  className,
  backClassName,
  canvasClassName,
  compact = false,
  bubbleScale,
  pauseWhenOffScreen = true,
}: BubbleIllustrationProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);
  const isActive = !pauseWhenOffScreen || inView;

  const resolvedBlendMode =
    blendMode ?? (back ? (lightBackground ? "hard-light" : "exclusion") : "normal");

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative isolate",
        transparentBackground ? "overflow-visible" : "overflow-hidden",
        !transparentBackground && (lightBackground ? "bg-[#f7f7f7]" : "bg-black"),
        className,
      )}
    >
      {back ? (
        <div
          className={cn(
            "pointer-events-none absolute inset-0 z-0 flex items-center justify-center",
            backClassName,
          )}
        >
          {back}
        </div>
      ) : null}

      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-10",
          BLEND_MODE_CLASS[resolvedBlendMode],
          canvasClassName,
        )}
      >
        <BubbleScene
          compact={compact}
          bubbleScale={bubbleScale}
          active={isActive}
        />
      </div>
    </div>
  );
}