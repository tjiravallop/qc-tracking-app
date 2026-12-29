import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  BASE_SPRITES,
  POSES,
  UI_SPRITES,
  getAuraFrame,
  getSpriteFrame,
  renderBackgroundPixel,
} from '../shared/sprites-data.js';
import { BG_ORDER } from '../shared/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'balance2');
const DOCS_SHARED_DIR = path.join(ROOT, 'docs', 'shared');

// Minimal pure-Node 32-bit RGBA PNG encoder
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

function encodePng(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function hexToRgba(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
    255,
  ];
}

function renderGridRgba(grid, palette, scale, label) {
  const h = grid.length;
  const w = grid[0].length;
  const outW = w * scale;
  const outH = h * scale;
  const buf = Buffer.alloc(outW * outH * 4, 0);

  for (let y = 0; y < h; y += 1) {
    const row = grid[y];
    if (row.length !== w) {
      throw new Error(`Sprite ${label} row ${y} length ${row.length} !== ${w}`);
    }
    for (let x = 0; x < w; x += 1) {
      const ch = row[x];
      if (ch === '.') continue;
      const colorHex = palette[ch];
      if (!colorHex) {
        throw new Error(`Sprite ${label} unknown char '${ch}' at (${x},${y})`);
      }
      const [r, g, b, a] = hexToRgba(colorHex);
      for (let sy = 0; sy < scale; sy += 1) {
        for (let sx = 0; sx < scale; sx += 1) {
          const idx = ((y * scale + sy) * outW + (x * scale + sx)) * 4;
          buf[idx] = r;
          buf[idx + 1] = g;
          buf[idx + 2] = b;
          buf[idx + 3] = a;
        }
      }
    }
  }
  return { width: outW, height: outH, rgba: buf };
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

let totalFiles = 0;
let totalBytes = 0;

function writePng(filePath, width, height, rgba) {
  ensureDir(path.dirname(filePath));
  const data = encodePng(width, height, rgba);
  fs.writeFileSync(filePath, data);
  totalFiles += 1;
  totalBytes += data.length;
}

function drawRect(buf, bw, bh, x0, y0, w, h, rgba) {
  for (let y = Math.max(0, y0); y < Math.min(bh, y0 + h); y += 1) {
    for (let x = Math.max(0, x0); x < Math.min(bw, x0 + w); x += 1) {
      const idx = (y * bw + x) * 4;
      buf[idx] = rgba[0];
      buf[idx + 1] = rgba[1];
      buf[idx + 2] = rgba[2];
      buf[idx + 3] = rgba[3];
    }
  }
}

function blit(dst, dw, dh, src, sw, sh, ox, oy) {
  for (let y = 0; y < sh; y += 1) {
    const dy = oy + y;
    if (dy < 0 || dy >= dh) continue;
    for (let x = 0; x < sw; x += 1) {
      const dx = ox + x;
      if (dx < 0 || dx >= dw) continue;
      const si = (y * sw + x) * 4;
      if (src[si + 3] === 0) continue;
      const di = (dy * dw + dx) * 4;
      dst[di] = src[si];
      dst[di + 1] = src[si + 1];
      dst[di + 2] = src[si + 2];
      dst[di + 3] = src[si + 3];
    }
  }
}

function main() {
  if (fs.existsSync(OUT_DIR)) {
    fs.rmSync(OUT_DIR, { recursive: true, force: true });
  }
  ensureDir(OUT_DIR);

  const ids = Object.keys(BASE_SPRITES);
  console.log(`Validating and generating ${ids.length} creature forms...`);

  for (const id of ids) {
    const base = BASE_SPRITES[id];
    if (base.grid.length !== 24) {
      throw new Error(`Sprite ${id} height ${base.grid.length} !== 24`);
    }
    for (const pose of POSES) {
      const frame = getSpriteFrame(id, pose);
      const img = renderGridRgba(frame.grid, frame.palette, 7, `${id}_${pose}`);
      writePng(path.join(OUT_DIR, 'pets', `${id}_${pose}.png`), img.width, img.height, img.rgba);
    }
    const thumb = getSpriteFrame(id, 'idle0');
    const thumbImg = renderGridRgba(thumb.grid, thumb.palette, 3, `${id}_thumb`);
    writePng(path.join(OUT_DIR, 'pets', `${id}_thumb.png`), thumbImg.width, thumbImg.height, thumbImg.rgba);
  }

  // Aura overlays (32x32 * 7 = 224x224)
  for (const line of ['monster', 'pet', 'dino']) {
    for (const f of [0, 1]) {
      const aura = getAuraFrame(line, f);
      const img = renderGridRgba(aura.grid, aura.palette, 7, `aura_${line}_${f}`);
      writePng(path.join(OUT_DIR, 'auras', `aura_${line}_${f}.png`), img.width, img.height, img.rgba);
    }
  }

  // UI & Minigame sprites
  for (const key of Object.keys(UI_SPRITES)) {
    const sp = UI_SPRITES[key];
    const scale = key === 'runaway' ? 7 : 3;
    const img = renderGridRgba(sp.grid, sp.palette, scale, `ui_${key}`);
    writePng(path.join(OUT_DIR, 'ui', `${key}.png`), img.width, img.height, img.rgba);
  }

  // 480x480 AMOLED backgrounds (120x120 upscaled 4x)
  for (const bgId of BG_ORDER) {
    const w = 480;
    const h = 480;
    const buf = Buffer.alloc(w * h * 4, 0);
    for (let py = 0; py < 120; py += 1) {
      for (let px = 0; px < 120; px += 1) {
        const [r, g, b, a] = renderBackgroundPixel(bgId, px, py);
        for (let sy = 0; sy < 4; sy += 1) {
          for (let sx = 0; sx < 4; sx += 1) {
            const idx = ((py * 4 + sy) * w + (px * 4 + sx)) * 4;
            buf[idx] = r;
            buf[idx + 1] = g;
            buf[idx + 2] = b;
            buf[idx + 3] = a;
          }
        }
      }
    }
    writePng(path.join(OUT_DIR, 'bgs', `bg_${bgId}.png`), w, h, buf);
  }

  // App Icon (248x248 circular dark badge with Slimelet — meets Zepp OS minimum icon size)
  {
    const w = 248;
    const h = 248;
    const buf = Buffer.alloc(w * h * 4, 0);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const dx = x - 123.5;
        const dy = y - 123.5;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= 120) {
          const idx = (y * w + x) * 4;
          if (d >= 110) {
            buf[idx] = 56;
            buf[idx + 1] = 189;
            buf[idx + 2] = 248;
            buf[idx + 3] = 255;
          } else {
            buf[idx] = 10;
            buf[idx + 1] = 14;
            buf[idx + 2] = 26;
            buf[idx + 3] = 255;
          }
        }
      }
    }
    const slime = getSpriteFrame('slimelet', 'happy');
    const sImg = renderGridRgba(slime.grid, slime.palette, 7, 'icon_slime');
    blit(buf, w, h, sImg.rgba, sImg.width, sImg.height, 40, 40);
    writePng(path.join(OUT_DIR, 'icon.png'), w, h, buf);
  }

  // Widget Preview (400x240)
  {
    const w = 400;
    const h = 240;
    const buf = Buffer.alloc(w * h * 4, 0);
    drawRect(buf, w, h, 0, 0, w, h, [11, 16, 30, 255]);
    drawRect(buf, w, h, 4, 4, w - 8, h - 8, [17, 24, 39, 255]);
    drawRect(buf, w, h, 160, 88, 190, 14, [30, 41, 59, 255]);
    drawRect(buf, w, h, 160, 88, 150, 14, [74, 222, 128, 255]);
    drawRect(buf, w, h, 160, 122, 190, 14, [30, 41, 59, 255]);
    drawRect(buf, w, h, 160, 122, 168, 14, [244, 114, 182, 255]);
    drawRect(buf, w, h, 160, 162, 92, 42, [56, 189, 248, 255]);
    drawRect(buf, w, h, 268, 162, 92, 42, [139, 92, 246, 255]);
    const pet = getSpriteFrame('pyroknight', 'idle0');
    const pImg = renderGridRgba(pet.grid, pet.palette, 5, 'preview_pet');
    blit(buf, w, h, pImg.rgba, pImg.width, pImg.height, 24, 58);
    writePng(path.join(OUT_DIR, 'widget_preview.png'), w, h, buf);
  }

  // Sync shared/*.js -> docs/shared/*.js (skip package.json)
  ensureDir(DOCS_SHARED_DIR);
  const sharedFiles = fs.readdirSync(path.join(ROOT, 'shared')).filter((f) => f.endsWith('.js'));
  for (const f of sharedFiles) {
    fs.copyFileSync(path.join(ROOT, 'shared', f), path.join(DOCS_SHARED_DIR, f));
  }

  const kb = (totalBytes / 1024).toFixed(1);
  console.log(`Done! Generated ${totalFiles} PNGs (${kb} KB) in assets/balance2/`);
  console.log(`Synced ${sharedFiles.length} JS modules to docs/shared/`);
}

main();
