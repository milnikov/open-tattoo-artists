"use client";

import { instrumentSerif } from "@/lib/fonts/instrument-serif";
import { cn } from "@/lib/cn";
import type { BannerLogotypeLayout } from "./bubble-logotype";
import { BubbleIllustration } from "./bubble-illustration";

type JustinkBannerBubbleProps = {
  layout: BannerLogotypeLayout;
  className?: string;
};

export function JustinkBannerBubble({ layout, className }: JustinkBannerBubbleProps) {
  const { containerPx, textPx, strokePx, bubbleScale } = layout;
  const strokeColor = "#fff";

  const bubbleLetterClass = cn(
    instrumentSerif.className,
    "leading-[0.85] tracking-tight lowercase select-none text-white [paint-order:stroke_fill]",
  );

  return (
    <div
      className={cn("pointer-events-none shrink-0", className)}
      style={{ width: containerPx, height: containerPx }}
    >
      <BubbleIllustration
        className="h-full w-full"
        lightBackground={false}
        transparentBackground
        blendMode="exclusion"
        compact
        bubbleScale={bubbleScale}
        back={
          <div className="flex flex-col items-center lowercase select-none">
            <span
              className={bubbleLetterClass}
              style={{
                fontSize: textPx,
                WebkitTextStroke: `${strokePx}px ${strokeColor}`,
              }}
            >
              just
            </span>
            <span
              className={bubbleLetterClass}
              style={{
                fontSize: textPx,
                WebkitTextStroke: `${strokePx}px ${strokeColor}`,
              }}
            >
              ink
            </span>
          </div>
        }
      />
    </div>
  );
}