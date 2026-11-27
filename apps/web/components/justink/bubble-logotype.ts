/** Stroke width relative to letter size (/bubble uses 16px at 9.6rem). */
export const BUBBLE_LOGOTYPE_STROKE_EM = 0.105;

const BUBBLE_FOV_DEG = 65;
const BUBBLE_CAMERA_Z = 5;
const BUBBLE_COMPACT_FOV_DEG = 58;
const BUBBLE_COMPACT_CAMERA_MARGIN = 1.2;

/** Desktop /bubble viewport used as the canonical bubble-to-text proportion. */
const BUBBLE_LOGOTYPE_REFERENCE = {
  viewportWidth: 1440,
  viewportHeight: 900,
} as const;

const REM_PX = 16;
const TEXT_MIN_REM = 3.2;
const BUBBLE_PAGE_TEXT_MAX_REM = 9.6;
const BUBBLE_LOGOTYPE_TEXT_FRAC = 14.4;

function projectedBubbleRadiusPxNonCompact(
  bubbleScale: number,
  canvasHeight: number,
): number {
  if (bubbleScale >= BUBBLE_CAMERA_Z) return canvasHeight / 2;

  const halfAngle = Math.asin(bubbleScale / BUBBLE_CAMERA_Z);
  const halfFov = (BUBBLE_FOV_DEG / 2) * (Math.PI / 180);
  return (Math.tan(halfAngle) / Math.tan(halfFov)) * (canvasHeight / 2);
}

function bubbleScaleForTargetDiameter(
  targetDiameterPx: number,
  canvasHeight: number,
): number {
  let lo = 0.05;
  let hi = 5;

  for (let i = 0; i < 48; i++) {
    const mid = (lo + hi) / 2;
    const diameter = 2 * projectedBubbleRadiusPxNonCompact(mid, canvasHeight);
    if (diameter < targetDiameterPx) lo = mid;
    else hi = mid;
  }

  return (lo + hi) / 2;
}

function bubblePageTextSizePx(viewportWidth: number): number {
  const min = TEXT_MIN_REM * REM_PX;
  const preferred = (BUBBLE_LOGOTYPE_TEXT_FRAC / 100) * viewportWidth;
  const max = BUBBLE_PAGE_TEXT_MAX_REM * REM_PX;
  return Math.min(Math.max(min, preferred), max);
}

function bubblePageDiameterToTextRatio(
  viewportWidth: number,
  viewportHeight: number,
): number {
  const textPx = bubblePageTextSizePx(viewportWidth);
  const diameter = 2 * projectedBubbleRadiusPxNonCompact(1, viewportHeight);
  return diameter / textPx;
}

function canonicalLogotypeDiameterToTextRatio(): number {
  return bubblePageDiameterToTextRatio(
    BUBBLE_LOGOTYPE_REFERENCE.viewportWidth,
    BUBBLE_LOGOTYPE_REFERENCE.viewportHeight,
  );
}

export type BannerLogotypeLayout = {
  containerPx: number;
  textPx: number;
  strokePx: number;
  bubbleScale: number;
  bleedPx: number;
  /** Screen-space bubble diameter; box can match this to drop canvas padding. */
  visibleDiameterPx?: number;
};

const INLINE_BANNER_BUBBLE_SCALE = 1.35;

/** Font and stroke for compact logo canvases (matches JustInk BubbleLogo). */
export function computeCompactLogoLogotypeLayout(
  containerPx: number,
  bubbleScale: number,
): Pick<BannerLogotypeLayout, "textPx" | "strokePx"> {
  const diameter = 2 * projectedBubbleRadiusPxCompact(bubbleScale, containerPx);
  const textPx = diameter / canonicalLogotypeDiameterToTextRatio();

  return {
    textPx,
    strokePx: textPx * BUBBLE_LOGOTYPE_STROKE_EM,
  };
}

const INLINE_BANNER_CONTAINER_PX = 90;

/** Compact logotype for horizontal footer banner — tight frame, no hero dead space. */
export function computeInlineBannerLogotypeLayout(
  containerPx: number = INLINE_BANNER_CONTAINER_PX,
): BannerLogotypeLayout {
  const bubbleScale = INLINE_BANNER_BUBBLE_SCALE;
  const projectedRadiusPx = projectedBubbleRadiusPxCompact(bubbleScale, containerPx);
  const visibleDiameterPx = 2 * projectedRadiusPx;
  const { textPx, strokePx } = computeCompactLogoLogotypeLayout(
    containerPx,
    bubbleScale,
  );
  const bleedPx = Math.max(0, containerPx / 2 - projectedRadiusPx);

  return {
    containerPx,
    textPx,
    strokePx,
    bubbleScale,
    bleedPx,
    visibleDiameterPx,
  };
}

/** Footer banner logotype — same proportions as JustInk landing hero, scaled to banner width. */
export function computeBannerLogotypeLayout(bannerWidth: number): BannerLogotypeLayout {
  const containerPx = Math.min(Math.max(bannerWidth * 0.42, 180), 300);
  const textPx = Math.min(Math.max(containerPx * 0.22, 44), 62);
  const targetDiameterPx = canonicalLogotypeDiameterToTextRatio() * textPx;
  const bubbleScale = bubbleScaleForTargetDiameter(targetDiameterPx, containerPx);
  const projectedRadiusPx = projectedBubbleRadiusPxNonCompact(bubbleScale, containerPx);
  const bleedPx = Math.max(0, containerPx / 2 - projectedRadiusPx);

  return {
    containerPx,
    textPx,
    strokePx: textPx * BUBBLE_LOGOTYPE_STROKE_EM,
    bubbleScale,
    bleedPx,
  };
}

export function projectedBubbleRadiusPxCompact(
  bubbleScale: number,
  canvasHeight: number,
): number {
  const cameraZ = Math.max(bubbleScale + BUBBLE_COMPACT_CAMERA_MARGIN, 3);
  if (bubbleScale >= cameraZ) return canvasHeight / 2;

  const halfAngle = Math.asin(bubbleScale / cameraZ);
  const halfFov = (BUBBLE_COMPACT_FOV_DEG / 2) * (Math.PI / 180);
  return (Math.tan(halfAngle) / Math.tan(halfFov)) * (canvasHeight / 2);
}