export type JustinkNoiseVariant = "dark" | "light";

const GRAIN_SCALE = 2;

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function applyGrainOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
) {
  const grainCanvas = document.createElement("canvas");
  const grainCtx = grainCanvas.getContext("2d");
  if (!grainCtx) return;

  const gw = Math.ceil(w / GRAIN_SCALE);
  const gh = Math.ceil(h / GRAIN_SCALE);
  grainCanvas.width = gw;
  grainCanvas.height = gh;

  const rand = mulberry32(seed);
  const grainData = grainCtx.createImageData(gw, gh);
  const data = grainData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = rand();

    const value = r < 0.56 ? 0 + Math.floor(45 * rand()) : 145 + Math.floor(75 * rand());

    const alpha = r < 0.56 ? 120 + Math.floor(80 * rand()) : 70 + Math.floor(70 * rand());

    data[i] = value;
    data[i + 1] = value;
    data[i + 2] = value;
    data[i + 3] = alpha;
  }

  grainCtx.putImageData(grainData, 0, 0);

  ctx.globalCompositeOperation = "overlay";
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(grainCanvas, 0, 0, gw, gh, 0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
}

function drawDarkLayers(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#020202";
  ctx.fillRect(0, 0, w, h);

  let g = ctx.createRadialGradient(w * 0.82, h * 0.5, 0, w * 0.82, h * 0.5, w * 0.58);
  g.addColorStop(0, "rgba(165,165,158,0.34)");
  g.addColorStop(0.35, "rgba(100,100,96,0.26)");
  g.addColorStop(0.72, "rgba(28,28,28,0.18)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  g = ctx.createRadialGradient(w * 0.72, h * 0.78, 0, w * 0.72, h * 0.78, w * 0.25);
  g.addColorStop(0, "rgba(190,185,170,0.28)");
  g.addColorStop(0.5, "rgba(95,95,90,0.20)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  g = ctx.createRadialGradient(w * 0.86, h * 0.12, 0, w * 0.86, h * 0.12, w * 0.32);
  g.addColorStop(0, "rgba(150,150,145,0.22)");
  g.addColorStop(0.55, "rgba(80,80,76,0.14)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  g = ctx.createRadialGradient(w * 0.45, h * 0.52, 0, w * 0.45, h * 0.52, w * 0.32);
  g.addColorStop(0, "rgba(0,0,0,0.95)");
  g.addColorStop(0.55, "rgba(0,0,0,0.62)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const left = ctx.createLinearGradient(0, 0, w, 0);
  left.addColorStop(0, "rgba(0,0,0,1)");
  left.addColorStop(0.35, "rgba(0,0,0,0.82)");
  left.addColorStop(0.65, "rgba(0,0,0,0.16)");
  left.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, w, h);
}

function drawVeilAndVignette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: JustinkNoiseVariant,
) {
  const isDark = variant === "dark";

  ctx.fillStyle = isDark ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.18)";
  ctx.fillRect(0, 0, w, h);

  const g = ctx.createRadialGradient(
    w * 0.55,
    h * 0.48,
    w * 0.15,
    w * 0.55,
    h * 0.48,
    w * 0.78,
  );

  if (isDark) {
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.65, "rgba(0,0,0,0.24)");
    g.addColorStop(1, "rgba(0,0,0,0.88)");
  } else {
    g.addColorStop(0, "rgba(247,247,247,0)");
    g.addColorStop(0.65, "rgba(220,220,218,0.22)");
    g.addColorStop(1, "rgba(200,200,198,0.72)");
  }

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function drawJustinkNoiseBg(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  variant: JustinkNoiseVariant,
  cssW: number,
  cssH: number,
) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;

  const w = canvas.width;
  const h = canvas.height;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;

  if (variant === "dark") {
    drawDarkLayers(ctx, w, h);
  }

  applyGrainOverlay(ctx, w, h, variant === "dark" ? 123456 : 654321);
  drawVeilAndVignette(ctx, w, h, variant);
}