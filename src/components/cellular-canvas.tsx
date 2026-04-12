"use client";

import { useEffect, useRef } from "react";

interface QuietZone {
  // Ellipse centre and radii in normalised [0,1] canvas coords.
  x: number;
  y: number;
  rx: number;
  ry: number;
  // Width of the soft falloff past the ellipse edge (in same units).
  feather?: number;
  // Max suppression at the centre, 0..1 (1 = fully quiet, 0 = no effect).
  // Values <1 leave residual noise even under the text.
  strength?: number;
}

interface CellularCanvasProps {
  className?: string;
  cellSize?: number;
  background?: string;
  foreground?: string;
  speed?: number;
  density?: number;
  preset?: 0 | 1 | 2 | 3 | 4;
  quietZone?: QuietZone;
}

// Curated seed configurations — each yields a distinct, consistent composition.
// Fields: [f1, p1, f2, p2, f3, p3, f4, p4] drive the 4 base sines;
// cascadeDrift = [vx, vy] for the mid-frequency drift; warpAmp = [ax, ay]
// for the offscreen-force displacement amplitude.
const PRESETS: {
  base: [number, number, number, number, number, number, number, number];
  cascadeDrift: [number, number];
  warpAmp: [number, number];
  densityBias: number;
}[] = [
  // 0: archipelago — scattered dense islands on a dotted sea
  {
    base: [0.08, 0.0, 0.09, 0.0, 0.05, 0.0, 0.06, 0.0],
    cascadeDrift: [0.6, 0.18],
    warpAmp: [10, 10],
    densityBias: 0,
  },
  // 1: coast — one broad landmass thinning into open field
  {
    base: [0.04, 0.0, 0.16, 1.5, 0.07, 0.0, 0.05, 2.0],
    cascadeDrift: [0.3, 0.5],
    warpAmp: [8, 12],
    densityBias: 0.08,
  },
  // 2: drift — diagonal current
  {
    base: [0.07, 1.0, 0.07, 2.0, 0.05, 0.0, 0.08, 1.0],
    cascadeDrift: [0.9, 0.6],
    warpAmp: [12, 6],
    densityBias: 0,
  },
  // 3: vortex — swirling density around a rough centre
  {
    base: [0.06, 0.5, 0.07, 2.5, 0.04, 1.5, 0.08, 0.8],
    cascadeDrift: [0.4, 0.4],
    warpAmp: [14, 14],
    densityBias: 0,
  },
  // 4: strata — gently stacked horizontal bands
  {
    base: [0.03, 0.0, 0.18, 0.0, 0.04, 0.0, 0.14, 0.0],
    cascadeDrift: [0.8, 0.1],
    warpAmp: [6, 3],
    densityBias: 0.04,
  },
];

const MOTIF_SIZE = 8;
const NOISE_SIZE = 32;

// Blue-noise threshold matrix built via best-candidate (void-and-cluster light):
// each newly placed rank goes to the cell with the largest toroidal distance
// from all previously placed cells. Ranks normalised to [0,1) give a dither
// matrix with blue-noise spectral properties — stipples stay high-frequency,
// no visible repeat pattern at this tile size.
function generateBlueNoise(size: number): Float32Array {
  const n = size * size;
  const out = new Float32Array(n);
  const filled = new Uint8Array(n);
  const minDist = new Float32Array(n);
  for (let i = 0; i < n; i++) minDist[i] = Infinity;

  const halfSize = size / 2;
  const dist2 = (ax: number, ay: number, bx: number, by: number) => {
    let dx = Math.abs(ax - bx);
    if (dx > halfSize) dx = size - dx;
    let dy = Math.abs(ay - by);
    if (dy > halfSize) dy = size - dy;
    return dx * dx + dy * dy;
  };

  const seed = Math.floor(Math.random() * n);
  filled[seed] = 1;
  out[seed] = 0;
  const sx = seed % size;
  const sy = (seed - sx) / size;
  for (let i = 0; i < n; i++) {
    if (i === seed) continue;
    const x = i % size;
    const y = (i - x) / size;
    minDist[i] = dist2(x, y, sx, sy);
  }

  for (let rank = 1; rank < n; rank++) {
    let best = -1;
    let bestD = -1;
    for (let i = 0; i < n; i++) {
      if (filled[i]) continue;
      if (minDist[i] > bestD) {
        bestD = minDist[i];
        best = i;
      }
    }
    filled[best] = 1;
    out[best] = rank;
    const bx = best % size;
    const by = (best - bx) / size;
    for (let i = 0; i < n; i++) {
      if (filled[i]) continue;
      const x = i % size;
      const y = (i - x) / size;
      const d = dist2(x, y, bx, by);
      if (d < minDist[i]) minDist[i] = d;
    }
  }

  for (let i = 0; i < n; i++) out[i] /= n;
  return out;
}

// Motif ladder: 8 tiers rendered as 8×8 binary stamps.
// Index 0 = empty, 7 = densest. Composed so adjacencies create macro shapes.
const MOTIFS: string[][] = [
  // 0: empty
  [
    "........",
    "........",
    "........",
    "........",
    "........",
    "........",
    "........",
    "........",
  ],
  // 1: single dot (2×2 centre)
  [
    "........",
    "........",
    "........",
    "...##...",
    "...##...",
    "........",
    "........",
    "........",
  ],
  // 2: horizontal mini cross
  [
    "........",
    "........",
    "........",
    "..####..",
    "..####..",
    "........",
    "........",
    "........",
  ],
  // 3: small plus
  [
    "........",
    "...##...",
    "...##...",
    ".######.",
    ".######.",
    "...##...",
    "...##...",
    "........",
  ],
  // 4: four-dot block (2×2 of 2×2)
  [
    "........",
    ".##..##.",
    ".##..##.",
    "........",
    "........",
    ".##..##.",
    ".##..##.",
    "........",
  ],
  // 5: crosslet (plus with perpendicular terminators at each arm)
  [
    "...##...",
    ".######.",
    "##.##.##",
    "########",
    "########",
    "##.##.##",
    ".######.",
    "...##...",
  ],
  // 6: diagonal X
  [
    "##....##",
    "###..###",
    ".######.",
    "..####..",
    "..####..",
    ".######.",
    "###..###",
    "##....##",
  ],
  // 7: densest — full block with punctures (keeps emergent texture)
  [
    "########",
    "########",
    "##.##.##",
    "########",
    "########",
    "##.##.##",
    "########",
    "########",
  ],
];

export function CellularCanvas({
  className = "",
  cellSize = 8,
  background = "#ffffff",
  foreground = "#0c7dfb",
  speed = 1,
  density = 0.55,
  preset = 0,
  quietZone,
}: CellularCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const off = document.createElement("canvas");
    const octx = off.getContext("2d", { willReadFrequently: false });
    if (!octx) return;

    const parseColor = (c: string): [number, number, number] => {
      const m = c.match(/^#([0-9a-f]{6})$/i);
      if (m) {
        const n = parseInt(m[1], 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      return [0, 0, 0];
    };
    const [fr, fg, fb] = parseColor(foreground);
    const [br, bg_, bb] = parseColor(background);

    const blueNoise = generateBlueNoise(NOISE_SIZE);

    // Precompute motif pixel masks for speed: MOTIFS[i][row] bit at col.
    const masks: Uint8Array[] = MOTIFS.map((m) => {
      const arr = new Uint8Array(MOTIF_SIZE * MOTIF_SIZE);
      for (let y = 0; y < MOTIF_SIZE; y++) {
        for (let x = 0; x < MOTIF_SIZE; x++) {
          arr[y * MOTIF_SIZE + x] = m[y][x] === "#" ? 1 : 0;
        }
      }
      return arr;
    });

    let cols = 0;
    let rows = 0;
    let img: ImageData | null = null;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      // Motif cells fit into the canvas at cellSize px each (logical).
      cols = Math.max(4, Math.ceil(rect.width / cellSize));
      rows = Math.max(4, Math.ceil(rect.height / cellSize));
      off.width = cols * MOTIF_SIZE;
      off.height = rows * MOTIF_SIZE;
      img = octx.createImageData(off.width, off.height);
    };

    const P = PRESETS[preset] ?? PRESETS[0];
    const [bf1, bp1, bf2, bp2, bf3, bp3, bf4, bp4] = P.base;
    const [cdx, cdy] = P.cascadeDrift;
    const [wax, way] = P.warpAmp;
    const presetBias = P.densityBias;

    // Ridge (network) field: bright along zero-crossings of the sum of sines,
    // producing long, branching filaments reminiscent of neural connections.
    // Sum two ridge scales so filaments branch and cross at different densities.
    const baseLarge = (x: number, y: number) => {
      // Layer 1: coarsest network backbone.
      const v1 =
        Math.sin(x * bf1 + bp1) +
        Math.sin(y * bf2 + bp2) +
        Math.sin((x + y) * bf3 + bp3) +
        Math.sin((x - y) * bf4 + bp4);
      const r1 = 1 - Math.abs(v1) / 4;
      // Layer 2: medium branches off the backbone.
      const v2 =
        Math.sin(x * bf1 * 2.3 + bp2) +
        Math.sin(y * bf2 * 2.1 - bp3) +
        Math.sin((x - y) * bf4 * 1.9 + bp1);
      const r2 = 1 - Math.abs(v2) / 3;
      // Layer 3: fine dendritic detail — higher freq, weaker, asymmetric phases.
      const v3 =
        Math.sin(x * bf1 * 4.7 - bp4) +
        Math.sin(y * bf2 * 5.1 + bp1 * 1.3) +
        Math.sin((x + y) * bf3 * 4.3 - bp2 * 0.7);
      const r3 = 1 - Math.abs(v3) / 3;
      // Multiplicative mask modulates coarser layers with finer ones — gives
      // the filaments internal structure rather than uniform brightness.
      const coarse = Math.max(r1 * 0.95, r2 * 0.7);
      const fine = 0.55 + 0.45 * r3; // modulate, never fully zero
      const r = coarse * fine;
      return r * r;
    };

    // Medium scale, very gentle drift.
    const cascade = (x: number, y: number, t: number) => {
      const u = x - t * cdx;
      const v = y - t * cdy;
      const s =
        Math.sin(u * 0.18 + v * 0.07) +
        Math.sin(v * 0.22 - u * 0.05) +
        Math.sin((u + v) * 0.13);
      return (s + 3) / 6;
    };

    // Slow coherent shimmer: lerps between random snapshots over ~3s each.
    const hash = (x: number, y: number) => {
      const h = Math.sin(x * 374.49 + y * 192.31) * 43758.5453;
      return h - Math.floor(h);
    };
    const shimmer = (x: number, y: number, t: number) => {
      const tt = t * 0.175;
      const f = Math.floor(tt);
      const k = tt - f;
      // smoothstep for softer tier transitions across the field
      const sk = k * k * (3 - 2 * k);
      const a = hash(x + f * 37.1, y + f * 53.7);
      const b = hash(x + (f + 1) * 37.1, y + (f + 1) * 53.7);
      return a * (1 - sk) + b * sk;
    };

    // Signals: a few narrow wavefronts sweeping diagonally across the canvas.
    // Each contributes a Gaussian bump along a line that advances over time,
    // so pulses appear to race across the underlying network.
    const signalDirs: { dx: number; dy: number; speed: number; period: number; width: number; phase: number }[] = [
      { dx: 0.82, dy: 0.57, speed: 11, period: 220, width: 2.2, phase: 0 },
      { dx: -0.64, dy: 0.77, speed: 9, period: 280, width: 2.6, phase: 37 },
      { dx: 0.95, dy: -0.31, speed: 14, period: 340, width: 2.0, phase: 73 },
    ];
    const signals = (x: number, y: number, t: number) => {
      let total = 0;
      for (const s of signalDirs) {
        // signed distance along travel direction
        const along = x * s.dx + y * s.dy;
        // position within the repeating pulse period
        const p = ((along - s.speed * t + s.phase) % s.period + s.period) % s.period;
        // centre the bell around 0 → bell around p = period/2 ... simpler: keep at 0
        const d = Math.min(p, s.period - p);
        total += Math.exp(-(d * d) / (s.width * s.width));
      }
      return Math.min(1, total);
    };

    // Offscreen "force": a slowly rotating large-scale displacement vector
    // that warps sample coordinates. Makes the whole field feel pushed and
    // reorganising coherently, as if something outside were nudging it.
    const warp = (x: number, y: number, t: number) => {
      // low-freq vector field, amplitudes in cells
      const phase = t * 0.08;
      const gx = wax * Math.sin(y * 0.04 + phase) + wax * 0.6 * Math.cos(x * 0.03 - phase * 0.7);
      const gy = way * Math.cos(x * 0.045 - phase) + way * 0.6 * Math.sin(y * 0.035 + phase * 0.8);
      return [gx, gy] as const;
    };

    let lastFrame = performance.now();
    let tAcc = 0;

    const render = (now: number) => {
      if (!img) return;
      const dt = Math.min(0.1, (now - lastFrame) / 1000) * speed;
      lastFrame = now;
      tAcc += dt;
      const t = tAcc;
      const data = img.data;

      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          const [wx, wy] = warp(cx, cy, t);
          const sx = cx + wx;
          const sy = cy + wy;
          const base = baseLarge(sx, sy);
          // Gate signals so they only boost cells already on the network —
          // a travelling wavefront lights up the filaments it crosses.
          const sig = signals(cx, cy, t) * Math.max(0, base - 0.15);
          const raw =
            0.7 * base +
            0.22 * cascade(sx, sy, t) +
            0.03 * shimmer(cx, cy, t) +
            0.22 * sig;
          let biased = Math.min(
            1,
            Math.max(0, raw + (density - 0.5) * 0.9 + presetBias)
          );
          // Quiet-zone mask: reduce density toward tier-1 floor inside an
          // ellipse so foreground text can sit on a calmer patch without
          // breaking the aesthetic.
          if (quietZone) {
            const nx = cx / cols;
            const ny = cy / rows;
            const dx = (nx - quietZone.x) / quietZone.rx;
            const dy = (ny - quietZone.y) / quietZone.ry;
            const d2 = dx * dx + dy * dy;
            const feather = quietZone.feather ?? 0.6;
            const strength = quietZone.strength ?? 0.7;
            // Gaussian falloff peaked at the centre — no flat interior, so
            // the suppression tapers smoothly even directly under the text,
            // leaving residual pattern everywhere.
            const sigma = 0.5 + feather;
            const q = Math.exp(-d2 / (sigma * sigma)) * strength;
            // Pull partway toward a low-but-nonzero floor.
            biased = biased * (1 - q) + 0.1 * q;
          }
          // Compress range so cells never fall below tier 1 — mirrors the
          // reference composition where background always carries a dot.
          const floored = 0.14 + biased * 0.84;
          // Continuous tier value, then Bayer-dither between adjacent motifs
          // so uniform regions stipple into halftone texture.
          const tierF = floored * 7.999;
          const intTier = Math.floor(tierF);
          const frac = tierF - intTier;
          const threshold =
            blueNoise[(cy & (NOISE_SIZE - 1)) * NOISE_SIZE + (cx & (NOISE_SIZE - 1))];
          let tier = frac > threshold ? intTier + 1 : intTier;
          if (tier > 7) tier = 7;
          if (tier < 0) tier = 0;
          const mask = masks[tier];

          const baseX = cx * MOTIF_SIZE;
          const baseY = cy * MOTIF_SIZE;
          for (let py = 0; py < MOTIF_SIZE; py++) {
            const rowOff = (baseY + py) * off.width;
            for (let px = 0; px < MOTIF_SIZE; px++) {
              const on = mask[py * MOTIF_SIZE + px];
              const p = (rowOff + baseX + px) * 4;
              if (on) {
                data[p] = fr;
                data[p + 1] = fg;
                data[p + 2] = fb;
              } else {
                data[p] = br;
                data[p + 1] = bg_;
                data[p + 2] = bb;
              }
              data[p + 3] = 255;
            }
          }
        }
      }

      octx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
    };

    const loop = (now: number) => {
      render(now);
      animRef.current = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    animRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [cellSize, background, foreground, speed, density, preset, quietZone]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 ${className}`}
      aria-hidden="true"
    />
  );
}
