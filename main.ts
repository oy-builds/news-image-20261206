// news-image-20261206: draws a one-page newspaper front page summing up the
// world news of Sunday 6 December 2026. Node 22, standard library only.
// The program is fully deterministic: fixed text, fixed geometry, no clock,
// no randomness, no network. It writes entry.png to MAKEFUN_OUTPUT_DIR
// (or /output) as a 1024x1024 PNG under the 1 MiB gate limit.

import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join } from 'node:path';

// ---------------------------------------------------------------- palette
const PAPER: RGB = [246, 241, 222];
const INK: RGB = [18, 18, 18];
const RED: RGB = [163, 22, 33];
const GREY: RGB = [90, 88, 80];
const ORANGE: RGB = [214, 106, 24];
const BLUE: RGB = [38, 84, 124];
const GREEN: RGB = [46, 110, 64];
const BROWN: RGB = [122, 90, 58];
const LIGHT: RGB = [226, 218, 196];

type RGB = [number, number, number];

// ------------------------------------------------------------------- font
// Hand-drawn 5x7 pixel font, uppercase only. Each glyph is 7 rows of 5 cells.
// '#' is ink, '.' is empty. Only the characters the page uses are defined.
const FONT: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#..##', '#.#.#', '##..#', '#...#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '.##..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.#...'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.##.', '#..##'],
  '&': ['.###.', '#...#', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  $: ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  '"': ['.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....'],
};

// ------------------------------------------------------------------ canvas
class Canvas {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8Array;
  constructor(w: number, h: number, bg: RGB) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      this.data[i * 3] = bg[0];
      this.data[i * 3 + 1] = bg[1];
      this.data[i * 3 + 2] = bg[2];
    }
  }
  px(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
  }
  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) this.px(i, j, c);
  }
  hline(x: number, y: number, w: number, c: RGB, t = 1): void {
    this.rect(x, y, w, t, c);
  }
  vline(x: number, y: number, h: number, c: RGB, t = 1): void {
    this.rect(x, y, t, h, c);
  }
  // Filled triangle (scanline fill), deterministic.
  tri(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, c: RGB): void {
    const minY = Math.min(y1, y2, y3);
    const maxY = Math.max(y1, y2, y3);
    for (let y = minY; y <= maxY; y++) {
      const xs: number[] = [];
      const edges: [number, number, number, number][] = [
        [x1, y1, x2, y2],
        [x2, y2, x3, y3],
        [x3, y3, x1, y1],
      ];
      for (const [ax, ay, bx, by] of edges) {
        if ((ay <= y && by > y) || (by <= y && ay > y)) {
          xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
        }
      }
      if (xs.length >= 2) {
        const lo = Math.ceil(Math.min(...xs));
        const hi = Math.floor(Math.max(...xs));
        for (let x = lo; x <= hi; x++) this.px(x, y, c);
      }
    }
  }
  disc(cx: number, cy: number, r: number, c: RGB): void {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) this.px(x, y, c);
  }
  text(s: string, x: number, y: number, scale: number, c: RGB, bold = false): void {
    const up = s.toUpperCase();
    let cx = x;
    for (const ch of up) {
      const g = FONT[ch] ?? FONT[' '];
      for (let r = 0; r < 7; r++) {
        for (let col = 0; col < 5; col++) {
          if (g[r][col] === '#') {
            this.rect(cx + col * scale, y + r * scale, scale, scale, c);
            if (bold) this.rect(cx + col * scale + 1, y + r * scale, scale, scale, c);
          }
        }
      }
      cx += 6 * scale;
    }
  }
  textW(s: string, scale: number): number {
    return s.length * 6 * scale - scale;
  }
  centered(s: string, y: number, scale: number, c: RGB, bold = false): void {
    this.text(s, Math.round((this.w - this.textW(s, scale)) / 2), y, scale, c, bold);
  }
}

function wrap(s: string, maxW: number, scale: number, cv: Canvas): string[] {
  const words = s.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (cv.textW(test, scale) <= maxW) {
      cur = test;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function para(cv: Canvas, s: string, x: number, y: number, maxW: number, scale: number, c: RGB, lh: number): number {
  const lines = wrap(s, maxW, scale, cv);
  lines.forEach((ln, i) => cv.text(ln, x, y + i * lh, scale, c));
  return y + lines.length * lh;
}

// --------------------------------------------------------------- PNG out
const CRC_TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}

function encodePNG(cv: Canvas): Buffer {
  const raw = Buffer.alloc(cv.h * (1 + cv.w * 3));
  for (let y = 0; y < cv.h; y++) {
    raw[y * (1 + cv.w * 3)] = 0; // filter: none
    raw.set(cv.data.subarray(y * cv.w * 3, (y + 1) * cv.w * 3), y * (1 + cv.w * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(cv.w, 0);
  ihdr.writeUInt32BE(cv.h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ------------------------------------------------------------------ page
function drawPage(): Canvas {
  const W = 1024;
  const H = 1024;
  const cv = new Canvas(W, H, PAPER);
  const M = 28; // margin
  const RW = W - 2 * M; // 968 content width

  // Double border frame.
  cv.rect(14, 14, W - 28, H - 28, INK);
  cv.rect(18, 18, W - 36, H - 36, PAPER);
  cv.rect(20, 20, W - 40, 3, INK);
  cv.rect(20, H - 23, W - 40, 3, INK);

  // Masthead.
  cv.centered('THE WORLD TODAY', 44, 7, INK, true);
  cv.hline(M, 128, RW, INK, 3);
  cv.centered('SUNDAY, 6 DECEMBER 2026', 140, 3, RED, true);
  cv.centered('ONE DAY - ONE PAGE - THE WORLD IN BRIEF', 166, 2, GREY);
  cv.hline(M, 196, RW, INK, 6);

  // ---- Lead story: Pakistan mine attack.
  let y = 214;
  cv.text('LEAD STORY - PAKISTAN', M, y, 2, RED, true);
  y += 30;
  cv.text('MILITANTS STORM GOLD MINE:', M, y, 4, INK, true);
  y += 42;
  cv.text('8 KILLED, HOSTAGES SEIZED', M, y, 4, INK, true);
  y += 48;
  const leadText =
    'SEPARATIST GUNMEN ATTACKED BARRICK\'S REKO DIQ MINE IN BALOCHISTAN, KILLING EIGHT, INCLUDING ONE AUSTRALIAN AND TWO SOUTH AFRICANS. TROOPS KILLED ALL SEVEN ATTACKERS AND FREED THE HOSTAGES.';
  const leadW = 620;
  const endY = para(cv, leadText, M, y, leadW, 2, INK, 26);
  // Mine drawing, right of the lead text.
  const dx = 700;
  const dy = 246;
  cv.tri(dx, dy + 130, dx + 110, dy + 10, dx + 220, dy + 130, BROWN);
  cv.tri(dx + 150, dy + 130, dx + 210, dy + 60, dx + 268, dy + 130, GREY);
  cv.disc(dx + 110, dy + 8, 12, [250, 220, 120]);
  cv.rect(dx + 60, dy + 96, 100, 34, INK);
  cv.rect(dx + 68, dy + 104, 84, 18, PAPER);
  cv.text('REKO DIQ', dx + 58, dy + 142, 2, INK, true);
  cv.text('BALOCHISTAN', dx + 40, dy + 166, 2, GREY);

  y = Math.max(endY, 430) + 6;
  cv.hline(M, y, RW, INK, 2);
  y += 14;

  // ---- Two columns: China tunnel fire / Fort Hood execution.
  const colW = 466;
  const col2X = M + colW + 36;
  cv.text('CHINA', M, y, 2, RED, true);
  cv.text('UNITED STATES', col2X, y, 2, RED, true);
  y += 26;
  const h1 = ['TUNNEL FIRE KILLS 26', 'IN FUJIAN'];
  h1.forEach((ln, i) => cv.text(ln, M, y + i * 34, 3, INK, true));
  const h2 = ['FORT HOOD SHOOTER', 'EXECUTED'];
  h2.forEach((ln, i) => cv.text(ln, col2X, y + i * 34, 3, INK, true));
  const ty = y + 2 * 34 + 8;
  const b1 =
    'A TRUCK CAUGHT FIRE IN THE JIKENG TUNNEL LATE ON FRIDAY, TRAPPING VEHICLES. 26 PEOPLE DIED, STATE MEDIA SAID.';
  const b2 =
    'NIDAL HASAN, CONVICTED OF KILLING 13 IN THE 2009 FORT HOOD SHOOTING, WAS EXECUTED BY FIRING SQUAD ON SATURDAY.';
  const end1 = para(cv, b1, M, ty, colW, 2, INK, 26);
  para(cv, b2, col2X, ty, colW, 2, INK, 26);
  y = end1 + 14;
  cv.hline(M, y, RW, INK, 2);
  y += 14;

  // ---- Three columns: F-16 / Waltz / missile test.
  const cw = 306;
  const c2 = M + cw + 25;
  const c3 = c2 + cw + 25;
  cv.text('GULF', M, y, 2, RED, true);
  cv.text('WASHINGTON', c2, y, 2, RED, true);
  cv.text('SPACE', c3, y, 2, RED, true);
  y += 26;
  const heads: [string, string[]][] = [
    ['F-16 DOWN NEAR HORMUZ', ['F-16 DOWN', 'NEAR HORMUZ']],
    ['WALTZ TO BE PRESS SECRETARY', ['WALTZ TO BE', 'PRESS SECRETARY']],
    ['CHINA TESTS SPACE MISSILE SHIELD', ['CHINA TESTS', 'MISSILE SHIELD']],
  ];
  const bodies = [
    'A U.S. F-16 WENT DOWN NEAR THE STRAIT OF HORMUZ. THE PILOT WAS RESCUED.',
    'TRUMP NAMED U.N. AMBASSADOR MIKE WALTZ PRESS SECRETARY FROM 1 JANUARY.',
    'REUTERS: CHINA TESTED A SATELLITE-BASED MISSILE INTERCEPTION.',
  ];
  const cols = [M, c2, c3];
  heads.forEach(([_, lines], i) => {
    lines.forEach((ln, j) => cv.text(ln, cols[i], y + j * 30, 2, INK, true));
  });
  const by = y + 2 * 30 + 8;
  let bend = by;
  bodies.forEach((b, i) => {
    bend = Math.max(bend, para(cv, b, cols[i], by, cw, 2, INK, 22));
  });

  y = bend + 12;
  cv.hline(M, y, RW, INK, 2);
  y += 12;

  // ---- Also today strip.
  cv.text('ALSO TODAY', M, y, 2, RED, true);
  y += 26;
  const also = [
    'UK SPY CHIEF: MORE THAN 600,000 RUSSIAN TROOPS KILLED IN UKRAINE.',
    'SAUDI-LED COALITION STRIKES HOUTHIS AS THEY THREATEN RIYADH.',
    'CHESS: GUKESH DRAWS GAME 8 WITH SINDAROV AT THE WORLD CHAMPIONSHIP.',
  ];
  also.forEach((ln) => {
    cv.text('- ' + ln, M, y, 2, INK);
    y += 20;
  });

  // Footer.
  cv.hline(M, 978, RW, INK, 3);
  cv.centered('SOURCES: AP - REUTERS - XINHUA - AFP - BBC', 984, 2, GREY);
  return cv;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const png = encodePNG(drawPage());
writeFileSync(join(outDir, 'entry.png'), png);
console.log(`wrote ${join(outDir, 'entry.png')} (${png.length} bytes, 1024x1024)`);
