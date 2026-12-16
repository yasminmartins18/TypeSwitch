/**
 * Gera ícones PNG do TypeSwitch sem dependências externas.
 * Desenha em supersampling 3x, codifica PNG com zlib e escreve os tamanhos
 * exigidos pelo manifest e pelo iOS.
 */
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(ROOT, "public/icons");
mkdirSync(OUT, { recursive: true });

const BG_TOP = [27, 23, 36];
const BG_BOTTOM = [14, 12, 19];
const LIME = [217, 245, 109];
const VIOLET = [90, 52, 240];
const PAPER = [244, 239, 228];

function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function roundedRectSdf(x, y, cx, cy, hw, hh, radius) {
  const qx = Math.abs(x - cx) - (hw - radius);
  const qy = Math.abs(y - cy) - (hh - radius);
  const ax = Math.max(qx, 0);
  const ay = Math.max(qy, 0);
  return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ax * ax + ay * ay) - radius;
}

function capsuleSdf(x, y, x1, y1, x2, y2, radius) {
  const px = x - x1;
  const py = y - y1;
  const bx = x2 - x1;
  const by = y2 - y1;
  const h = Math.max(0, Math.min(1, (px * bx + py * by) / (bx * bx + by * by)));
  const dx = px - bx * h;
  const dy = py - by * h;
  return Math.sqrt(dx * dx + dy * dy) - radius;
}

function blend(dst, src, alpha) {
  dst[0] = Math.round(dst[0] + (src[0] - dst[0]) * alpha);
  dst[1] = Math.round(dst[1] + (src[1] - dst[1]) * alpha);
  dst[2] = Math.round(dst[2] + (src[2] - dst[2]) * alpha);
}

function render(size) {
  const ss = 3;
  const N = size * ss;
  const data = Buffer.alloc(size * size * 4);
  const px = Buffer.alloc(N * N * 3);

  for (let y = 0; y < N; y += 1) {
    const t = y / N;
    const base = mix(BG_TOP, BG_BOTTOM, t);
    for (let x = 0; x < N; x += 1) {
      const i = (y * N + x) * 3;
      const c = [base[0], base[1], base[2]];

      // Halo violeta no canto superior direito.
      const halo = Math.max(0, 1 - Math.hypot(x - N * 0.82, y - N * 0.18) / (N * 0.55));
      blend(c, VIOLET, halo * halo * 0.55);

      // Marca d'água "T" deslocada, criando profundidade.
      const shadow =
        roundedRectSdf(x, y, N * 0.5, N * 0.5, N * 0.29, N * 0.29, N * 0.11);
      if (shadow < 0) blend(c, [20, 16, 28], 0.35);

      // Barra superior do T.
      const topBar = capsuleSdf(
        x,
        y,
        N * 0.32,
        N * 0.35,
        N * 0.68,
        N * 0.35,
        N * 0.052,
      );
      if (topBar < 0) blend(c, LIME, 1);

      // Haste do T.
      const stem = capsuleSdf(
        x,
        y,
        N * 0.5,
        N * 0.35,
        N * 0.5,
        N * 0.69,
        N * 0.052,
      );
      if (stem < 0) blend(c, LIME, 1);

      // Ponto violeta: a letra que muda.
      const dot = Math.hypot(x - N * 0.71, y - N * 0.69) - N * 0.055;
      if (dot < 0) blend(c, VIOLET, 1);

      // Pequeno traço de papel na base.
      const baseLine = roundedRectSdf(
        x,
        y,
        N * 0.5,
        N * 0.79,
        N * 0.14,
        N * 0.012,
        N * 0.012,
      );
      if (baseLine < 0) blend(c, PAPER, 0.5);

      px[i] = c[0];
      px[i + 1] = c[1];
      px[i + 2] = c[2];
    }
  }

  // Downsample com média (box filter).
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < ss; sy += 1) {
        for (let sx = 0; sx < ss; sx += 1) {
          const i = ((y * ss + sy) * N + (x * ss + sx)) * 3;
          r += px[i];
          g += px[i + 1];
          b += px[i + 2];
        }
      }
      const count = ss * ss;
      const o = (y * size + x) * 4;
      data[o] = Math.round(r / count);
      data[o + 1] = Math.round(g / count);
      data[o + 2] = Math.round(b / count);
      data[o + 3] = 255;
    }
  }
  return data;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function encodePng(size, rgba) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const targets = [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["maskable-512.png", 512],
  ["apple-touch-icon.png", 180],
  ["favicon-32.png", 32],
];

for (const [name, size] of targets) {
  writeFileSync(resolve(OUT, name), encodePng(size, render(size)));
  console.log(`✓ public/icons/${name}`);
}
