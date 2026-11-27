"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { drawJustinkNoiseBg, type JustinkNoiseVariant } from "./justink-noise-draw";

type JustinkNoiseBgProps = {
  variant?: JustinkNoiseVariant;
  className?: string;
};

export function JustinkNoiseBg({
  variant = "dark",
  className,
}: JustinkNoiseBgProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const rect = wrap.getBoundingClientRect();
      drawJustinkNoiseBg(canvas, ctx, variant, rect.width, rect.height);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [variant]);

  return (
    <div ref={wrapRef} className={cn("absolute inset-0", className)} aria-hidden>
      <canvas ref={canvasRef} className="pointer-events-none h-full w-full" />
    </div>
  );
}