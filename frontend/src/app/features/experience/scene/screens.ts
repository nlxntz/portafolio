import { Color, DataTexture, FloatType, RGBAFormat } from 'three';
import { COLORS, ColorName } from './palette';
import { QR } from './shapes';

/** One texture holds both monitors: 28x16 (main) and then 16x28 (vertical). */
const W = 32,
  H = 28,
  MAIN = 28 * 16;
const NIGHT = new Color('#062025');
const CODE_COLORS: ColorName[] = ['niebla', 'agua', 'grua', 'copihue', 'agua', 'niebla'];

type Rect = (x: number, y: number, w: number, h: number, color: ColorName) => void;
const noise = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

const ART: ((p: Rect) => void)[] = [
  /* hospital */ p => {
    p(7, 4, 14, 11, 'niebla');
    p(3, 8, 4, 7, 'gris');
    p(21, 7, 4, 8, 'gris');
    p(13, 5, 2, 6, 'copihue');
    p(11, 7, 6, 2, 'copihue');
    for (let x = 8; x < 20; x += 3) p(x, 12, 2, 1, 'agua');
    p(0, 15, 28, 1, 'agua');
  },
  /* barco */ p => {
    p(4, 10, 20, 3, 'copihue');
    p(6, 13, 16, 1, 'casco');
    p(5, 6, 3, 4, 'niebla');
    p(9, 8, 4, 2, 'grua');
    p(9, 6, 4, 2, 'agua');
    p(14, 8, 4, 2, 'niebla');
    p(14, 5, 4, 3, 'copihue');
    p(19, 8, 4, 2, 'agua');
    p(0, 14, 28, 2, 'agua');
  },
  /* birrete */ p => {
    for (let i = 0; i < 7; i++) p(14 - 2 * (i < 4 ? i + 1 : 7 - i), 2 + i, 4 * (i < 4 ? i + 1 : 7 - i), 1, 'niebla');
    p(9, 9, 10, 4, 'agua');
    p(23, 5, 1, 7, 'copihue');
    p(22, 12, 3, 2, 'copihue');
  },
  /* qr */ p => {
    p(6, 0, 16, 16, 'niebla');
    for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) if ((QR[y] >> (24 - x)) & 1) p(7 + x, 1 + y, 1, 1, 'tinta');
  }
];

/** Draws code being typed and, in between, small versions of the scenes above. */
export class Screens {
  private readonly data = new Float32Array(W * H * 4);
  readonly texture = new DataTexture(this.data, W, H, RGBAFormat, FloatType);
  private lastFrame = -1;

  draw(time: number): void {
    const frame = Math.floor(time * 10);
    if (frame === this.lastFrame) return;
    this.lastFrame = frame;

    for (let i = 0; i < W * H; i++) this.pixel(i, NIGHT);
    const step = Math.floor(time / 6) % (ART.length * 2),
      elapsed = time % 6;
    if (step % 2 === 0) this.code(0, 28, 7, elapsed * 26, step * 11);
    else this.picture((step - 1) / 2, elapsed);
    this.code(MAIN, 16, 13, Infinity, Math.floor(time * 1.4));
    this.texture.needsUpdate = true;
  }

  private pixel(i: number, c: Color, k = 1): void {
    this.data.set([c.r * k, c.g * k, c.b * k, 1], i * 4);
  }

  private code(offset: number, width: number, rows: number, typed: number, from: number): void {
    for (let r = 0; r < rows; r++) {
      const line = r + from;
      const indent = 1 + Math.floor(noise(line * 3.3) * 3) * 2;
      const length = line % 5 === 4 ? 0 : 4 + Math.floor(noise(line) * (width - indent - 6));
      for (let x = 0; x < length && typed > 0; x++, typed--) {
        const isSpace = (x * 7 + line * 3) % 9 === 8;
        if (indent + x < width - 1 && !isSpace) {
          const color = CODE_COLORS[Math.floor(noise(line * 9 + (x >> 2)) * 6)];
          this.pixel(offset + (r * 2 + 1) * width + indent + x, COLORS[color], 0.8);
        }
      }
    }
  }

  private picture(index: number, elapsed: number): void {
    const pixels = new Array<ColorName | undefined>(MAIN);
    ART[index]((x, y, w, h, color) => {
      for (let j = y; j < y + h && j < 16; j++) for (let i = x; i < x + w; i++) pixels[j * 28 + i] = color;
    });
    pixels.forEach((color, i) => {
      if (color && noise(i + index * 2 + 1) * 2.2 < elapsed) this.pixel(i, COLORS[color], 0.85);
    });
  }
}
