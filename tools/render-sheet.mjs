import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  BASE_SPRITES,
  POSES,
  getAuraFrame,
  getSpriteFrame,
  renderBackgroundPixel,
} from '../shared/sprites-data.js';
import { BG_ORDER } from '../shared/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/2267ab4c-0700-4a36-8c42-369e4469e69a/scratch/sprite_sheet.png';

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[i] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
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
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 6 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
function hex(h) {
  const s = h.replace('#', '');
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16), 255];
}
function fillRect(buf, W, H, x0, y0, w, h, rgba) {
  for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y += 1) {
    for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x += 1) {
      const i = (y * W + x) * 4;
      buf[i] = rgba[0];
      buf[i + 1] = rgba[1];
      buf[i + 2] = rgba[2];
      buf[i + 3] = rgba[3];
    }
  }
}
function drawGrid(buf, W, H, grid, palette, ox, oy, scale) {
  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < grid[y].length; x += 1) {
      const ch = grid[y][x];
      if (ch === '.') continue;
      const rgba = hex(palette[ch]);
      fillRect(buf, W, H, ox + x * scale, oy + y * scale, scale, scale, rgba);
    }
  }
}

const W = 1040;
const H = 820;
const buf = Buffer.alloc(W * H * 4, 0);
fillRect(buf, W, H, 0, 0, W, H, [12, 12, 18, 255]);

// Rows 0..2: 3 Egg Lines x 8 forms (24 creatures)
const lines = [
  ['egg_monster', 'slimelet', 'impkin', 'sparkimp', 'jellybo', 'pyroknight', 'slimeking', 'phantomim'],
  ['egg_pet', 'kittipaw', 'pawlet', 'dashpup', 'fluffkit', 'boltshiba', 'cloudcat', 'moonfox'],
  ['egg_dino', 'piprex', 'chomp', 'raptoro', 'leafy', 'mecharex', 'florasaur', 'astrodrake'],
];

for (let r = 0; r < lines.length; r += 1) {
  for (let c = 0; c < lines[r].length; c += 1) {
    const id = lines[r][c];
    const x = 20 + c * 126;
    const y = 20 + r * 126;
    fillRect(buf, W, H, x, y, 112, 112, [0, 0, 0, 255]);
    const borderColor = r === 0 ? [168, 85, 247, 255] : r === 1 ? [244, 114, 182, 255] : [52, 211, 153, 255];
    fillRect(buf, W, H, x, y, 112, 2, borderColor);
    fillRect(buf, W, H, x, y + 110, 112, 2, borderColor);
    const fr = getSpriteFrame(id, 'idle0');
    drawGrid(buf, W, H, fr.grid, fr.palette, x + 8, y + 8, 4);
  }
}

// Row 3: Pose strip for pyroknight (8 poses)
for (let c = 0; c < POSES.length; c += 1) {
  const x = 20 + c * 126;
  const y = 415;
  fillRect(buf, W, H, x, y, 112, 112, [0, 0, 0, 255]);
  const fr = getSpriteFrame('boltshiba', POSES[c]);
  drawGrid(buf, W, H, fr.grid, fr.palette, x + 8, y + 8, 4);
}

// Row 4: 3 Auras over their adults + 4 Backgrounds
const auraDemos = [
  { line: 'monster', sp: 'phantomim' },
  { line: 'pet', sp: 'moonfox' },
  { line: 'dino', sp: 'astrodrake' },
];
for (let i = 0; i < auraDemos.length; i += 1) {
  const x = 20 + i * 160;
  const y = 550;
  fillRect(buf, W, H, x, y, 144, 144, [0, 0, 0, 255]);
  const aura = getAuraFrame(auraDemos[i].line, 0);
  drawGrid(buf, W, H, aura.grid, aura.palette, x + 8, y + 8, 4);
  const fr = getSpriteFrame(auraDemos[i].sp, 'happy');
  drawGrid(buf, W, H, fr.grid, fr.palette, x + 24, y + 24, 4);
}

for (let i = 0; i < BG_ORDER.length; i += 1) {
  const x = 510 + i * 130;
  const y = 560;
  for (let py = 0; py < 120; py += 1) {
    for (let px = 0; px < 120; px += 1) {
      const [r, g, b, a] = renderBackgroundPixel(BG_ORDER[i], px, py);
      const di = ((y + py) * W + (x + px)) * 4;
      buf[di] = r;
      buf[di + 1] = g;
      buf[di + 2] = b;
      buf[di + 3] = a;
    }
  }
}

// Also render a zoomed row of the 3 secret adults on Meadow bg to check contrast
const secretIds = ['phantomim', 'moonfox', 'astrodrake', 'pyroknight', 'slimeking', 'cloudcat', 'mecharex', 'florasaur'];
for (let i = 0; i < secretIds.length; i += 1) {
  const x = 20 + i * 126;
  const y = 708;
  fillRect(buf, W, H, x, y, 96, 96, [0, 0, 0, 255]);
  const fr = getSpriteFrame(secretIds[i], 'happy');
  drawGrid(buf, W, H, fr.grid, fr.palette, x + 12, y + 12, 3);
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, encodePng(W, H, buf));
console.log(`Rendered sprite sheet to ${OUT_FILE} (${W}x${H})`);
