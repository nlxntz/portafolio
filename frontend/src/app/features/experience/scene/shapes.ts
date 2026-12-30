import { COLORS, ColorName } from './palette';

/**
 * Every scene is the same set of blocks in a different arrangement, so the
 * shader can morph one into the next. Positions and colors go to two textures.
 *
 * Block `kind`: 0 still, 1 water, 2 rain, 2.6 light bar, 3..4 data flow,
 * 5 keyboard key, 6..7 RGB light (phase), 7.1 fan blade, 8..9 heartbeat line, 9.2 heart, 10+ screen pixel.
 */
export const GRID_W = 120;
export const GRID_H = 100;
export const BLOCKS = GRID_W * GRID_H;

type Block = [x: number, y: number, z: number, size: number, color: ColorName, kind: number];
type Paint = (i: number, j: number, k: number) => ColorName;

interface Builder {
  add(x: number, y: number, z: number, size: number, color: ColorName, kind?: number): void;
  /** Hollow box of nx * ny * nz blocks. */
  box(x: number, y: number, z: number, nx: number, ny: number, nz: number, step: number, color: ColorName | Paint): void;
  water(n: number, step: number, y: number, cz?: number, cx?: number): void;
}
type Shape = (b: Builder) => void;

/** Seeded, so every visitor gets the same scene. */
let seed = 7;
export const R = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** El sistema. */
const system: Shape = ({ add, box, water }) => {
  const g = 0.25;
  box(-6, -1.9, -2.25, 49, 2, 19, g, (i, j) => (i % 4 === 0 ? 'rio' : 'agua')); // Docker: plataforma
  box(-5.6, -1.2, -1.5, 2, 16, 13, g, (i, j, k) =>
    j > 13
      ? k < 3
        ? 'copihue'
        : 'niebla'
      : j > 8 && j < 12 && k > 1 && k < 11
        ? 'copihue'
        : j > 2 && j < 7 && k % 6 > 1
          ? 'agua'
          : 'niebla'
  ); // Angular: ventana
  for (let a = 0; a < 44; a++)
    for (let r = 0; r < 2; r++)
      for (let d = 0; d < 3; d++) {
        const t = (a / 44) * 6.2832,
          q = 1.45 + r * g;
        add(-0.3 + d * g, 0.75 + Math.sin(t) * q, Math.cos(t) * q, g * 0.9, a % 11 < 2 ? 'copihue' : 'grua');
      } // API: anillo
  box(-0.4, 0.4, -0.35, 4, 4, 4, 0.22, 'niebla');
  for (let d = 0; d < 3; d++)
    for (let y = 0; y < 4; y++)
      for (let i = -6; i <= 6; i++)
        for (let k = -6; k <= 6; k++) {
          const q = Math.hypot(i, k);
          if (q <= 6.2 && (q > 5 || y === 3 || y === 0))
            add(4.6 + i * g, -1.2 + d * 1.35 + y * g, k * g, g * 0.94, y === 3 ? 'niebla' : y === 1 ? 'grua' : 'gris');
        } // MySQL: discos
  for (let l = 0; l < 9; l++)
    for (let i = 0; i < 70; i++) {
      const u = i / 69,
        x = -5 + u * 8.1;
      add(x, 0.75 + ((l % 3) - 1) * 0.24, (((l / 3) | 0) - 1) * 0.24, 0.12, 'niebla', 3 + u * 0.999);
    }
  water(66, 0.42, -3.3);
};

/** Hospital bajo la lluvia. */
const hospital: Shape = ({ add, box }) => {
  const g = 0.26,
    win: Paint = (i, j, k) => (j % 4 === 2 && (i % 3 !== 0 || k % 3 === 1) ? 'agua' : 'niebla');
  box(-6.6, -2.6, -3.4, 50, 2, 28, g, (i, j, k) => (j ? ((i + k) % 9 === 0 ? 'agua' : 'rio') : 'hondo'));
  box(-3.6, -2.1, -1.9, 26, 25, 9, g, win);
  box(-5.8, -2.1, -1, 11, 12, 12, g, win);
  box(3.1, -2.1, -1.4, 9, 16, 10, g, win);
  box(-1.1, 1.9, 0.45, 3, 9, 2, g, 'copihue');
  box(-1.88, 2.68, 0.45, 9, 3, 2, g, 'copihue');
  box(-1.4, -2.1, 0.45, 6, 5, 2, g, 'tinta');
  for (const [x, z] of [
    [-5, 2.9],
    [-3.2, 3.1],
    [2.2, 2.8],
    [4, 3.1],
    [5.3, 2.2]
  ]) {
    box(x, -2.1, z, 1, 4, 1, 0.2, 'tinta');
    for (let i = 0; i < 60; i++) {
      const a = R() * 6.28,
        h = R(),
        r = (1 - h) * 0.62;
      add(x + Math.cos(a) * r, -1.4 + h * 1.5, z + Math.sin(a) * r, 0.2, R() < 0.3 ? 'agua' : 'rio');
    }
  }
  for (let i = 0; i < 2300; i++) add(R() * 15 - 3.6, R() * 14 - 4, (R() - 0.5) * 14, 0.07, 'agua', 2);
};

/** Puerto de Corral. */
const port: Shape = ({ add, box, water }) => {
  water(58, 0.46, -2.2, 1.5, -3.5);
  const g = 0.24;
  box(-7, -1.9, -4.6, 56, 3, 14, g, (i, j) => (j === 2 ? 'gris' : 'niebla')); // muelle
  for (let i = 0; i < 46; i++)
    for (let j = 0; j < 8; j++) {
      const w = Math.min(6, 1.4 + (46 - i) * 0.42) * (0.72 + j * 0.04);
      for (let k = -6; k <= 6; k++) {
        const q = Math.abs(k);
        if (q <= w && (q > w - 1 || j === 7 || i === 0))
          add(-5.6 + i * g, -2.1 + j * g, 1.6 + k * g, g * 0.95, j < 2 ? 'casco' : j === 7 ? 'gris' : 'copihue');
      }
    } // barco
  box(-5.4, -0.2, 0.7, 5, 8, 8, g, (i, j, k) => (j === 5 && k % 2 ? 'tinta' : 'niebla')); // puente
  const cs: ColorName[] = ['grua', 'agua', 'niebla', 'copihue', 'rio'];
  for (let c = 0; c < 4; c++)
    for (let l = 0; l < (c === 3 ? 1 : c === 1 ? 3 : 2); l++)
      box(-3.5 + c * 2, -0.15 + l * 0.98, 0.85, 7, 4, 7, g, () => cs[(c * 2 + l) % 5]); // contenedores
  for (const x of [1.2, 4]) for (const z of [-3.9, -1.9]) box(x, -1.2, z, 2, 25, 2, 0.26, 'grua'); // grúa
  box(1.2, 5.1, -3.9, 12, 2, 9, 0.26, 'grua');
  box(2.2, 5.7, -4.4, 3, 3, 38, 0.26, (i, j, k) => (k % 4 < 2 ? 'grua' : 'niebla'));
  for (let i = 0; i < 12; i++) add(2.5, 5.4 - i * 0.24, 1.6, 0.1, 'niebla');
  box(1.7, 1.7, 0.9, 7, 4, 6, g, 'copihue');
};

/** Formación, un libro por certificado; el ancho son sus horas. */
const education: Shape = ({ add, box }) => {
  const g = 0.24;
  const b: [number, ColorName, ColorName][] = [
    [216, 'rio', 'niebla'],
    [198, 'copihue', 'niebla'],
    [162, 'hondo', 'niebla'],
    [162, 'niebla', 'gris'],
    [126, 'agua', 'niebla'],
    [126, 'casco', 'niebla'],
    [126, 'tinta', 'niebla']
  ];
  let y = -3.5;
  b.forEach(([h, c, p], n) => {
    const w = Math.round((h / 216) * 27),
      d = 17,
      x = (-w * g) / 2 + Math.sin(n * 2.1) * 0.45,
      z = (-d * g) / 2 + Math.cos(n * 1.7) * 0.3;
    box(x, y, z, w, 3, d, g, (i, j, k) => (j === 1 && i > 0 ? p : k === d - 1 && j === 1 ? p : c));
    for (let q = 0; q < 4; q++) add(x + g * (3 + q), y + g * 2.02, z + (d - 1) * g + 0.02, g * 0.9, n % 2 ? 'grua' : 'niebla');
    y += g * 3.04;
  });
  for (let a = 0; a < 4; a++)
    for (let q = 0; q < 34; q++) {
      const t = (q / 34) * 6.2832;
      add(Math.cos(t) * 1.25, y + 0.05 + a * g, Math.sin(t) * 1.25, g, 'tinta');
    }
  for (let i = -11; i <= 11; i++)
    for (let k = -11; k <= 11; k++) {
      const u = (i - k) * 0.17,
        v = (i + k) * 0.17;
      add(u, y + 1.08, v, 0.235, Math.abs(i) === 11 || Math.abs(k) === 11 ? 'rio' : 'tinta');
    }
  add(0, y + 1.25, 0, 0.3, 'copihue');
  for (let q = 1; q < 13; q++) add(q * 0.2, y + 1.24, q * 0.09, 0.13, 'copihue');
  for (let q = 0; q < 9; q++) add(2.5, y + 1.1 - q * 0.15, 1.12, 0.15, 'copihue');
  for (let q = 0; q < 14; q++) add(2.5 + (R() - 0.5) * 0.3, y - 0.4 - R() * 0.4, 1.12 + (R() - 0.5) * 0.3, 0.12, 'copihue');
};

/** Ficha de ingreso con latido. */
const patients: Shape = ({ add, box }) => {
  const g = 0.21;
  box(-2.95, -3.7, -0.6, 29, 36, 2, g, 'nogal');
  for (let i = 0; i < 25; i++) for (let j = 0; j < 31; j++) add(-2.53 + i * g, -3.35 + j * g, -0.17, g * 0.98, 'niebla');
  box(-0.95, 3.25, -0.2, 10, 3, 2, g, 'gris');
  box(-0.32, 3.85, -0.2, 4, 2, 2, g, 'gris');
  const line = (x: number, y: number, n: number, c: ColorName) => {
    for (let i = 0; i < n; i++) add(-2.53 + (x + i) * g, -3.35 + y * g, -0.02, g * 0.94, c);
  };
  line(2, 27, 10, 'tinta');
  line(2, 25, 15, 'agua');
  line(2, 22, 7, 'agua');
  line(11, 22, 8, 'agua');
  line(2, 20, 12, 'agua');
  line(2, 5, 20, 'gris');
  line(2, 3, 16, 'gris');
  line(2, 1, 9, 'gris');
  for (let i = 0; i < 4; i++) line(2 + i * 5, 8, 3, i === 1 ? 'copihue' : 'agua');
  for (let i = -9; i <= 9; i++)
    for (let j = -9; j <= 9; j++) {
      const x = i / 7.4,
        y = j / 7.4,
        q = x * x + y * y - 1;
      if (q * q * q - x * x * y * y * y < 0)
        for (let k = 0; k < 3; k++)
          if (k === 2 || R() < 0.35)
            add(
              3.9 + i * 0.2,
              2.1 + j * 0.2,
              1 + k * 0.2 - (Math.abs(i) > 5 ? 0.12 : 0),
              0.195,
              k === 2 && i < -2 && j > 2 ? 'niebla' : 'copihue',
              9.2
            );
    }
  for (let l = 0; l < 3; l++)
    for (let i = 0; i < 170; i++) {
      const u = i / 169;
      add(-7 + u * 14, -0.35 + (l - 1) * 0.1, 0.75, 0.115, 'copihue', 8 + u * 0.95);
    }
};

export const QR =
  '1fc607f,1040b41,175555d,1752c5d,175185d,105c641,1fd557f,15700,17c4c7c,bae122,154370b,4a04f1,1c7eed7,109192a,1248ebb,1729131,16f5df4,1c718,1fc3557,1056718,17523f7,1759bdf,175cf8d,104d9f9,1fd547f'
    .split(',')
    .map(h => parseInt(h, 16));
/** QR real, apunta a https://lintz.cl/#menu. */
const qrCode: Shape = ({ add }) => {
  const M = 29,
    g = 0.082;
  for (let r = 0; r < M; r++)
    for (let c = 0; c < M; c++) {
      const y = r - 2,
        x = c - 2,
        on = y >= 0 && y < 25 && x >= 0 && x < 25 && (QR[y] >> (24 - x)) & 1;
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          add((c * 3 + i - 43) * g, (43 - r * 3 - j) * g, on ? 0.22 : 0, g * 1.01, on ? 'tinta' : 'niebla');
    }
};

/* Escritorio a escala (cm desde la esquina trasera izquierda), según "Mi PC por dentro" */
/** El escritorio, programando sobre el río. */
const desk: Shape = ({ add, box, water }) => {
  water(66, 0.44, -4.1, -1, -2);
  const q = 0.085,
    g = 0.2,
    Y = -1.9,
    X = (x: number) => (x - 60) * q,
    Z = (z: number) => (z - 40) * q;
  for (let i = 0; i < 51; i++)
    for (let k = 0; k < 34; k++) {
      const x = ((i + 0.5) * g) / q,
        z = ((k + 0.5) * g) / q,
        pad = x > 17.5 && x < 107.5 && z > 37 && z < 77;
      add(
        X(x),
        Y + (pad ? 0.05 : 0),
        Z(z),
        g * 0.96,
        pad
          ? x < 20 || x > 105 || z < 39.5 || z > 74.5
            ? 'tinta'
            : R() < 0.12
              ? 'copihue'
              : R() < 0.4
                ? 'casco'
                : 'tinta'
          : (k + (i >> 4) * 3) % 5 === 0
            ? 'nogal2'
            : 'nogal'
      );
    }
  for (const x of [0, 49]) box(X(0) + 0.1 + x * g, Y - 1.8, Z(0) + 0.1, 2, 9, 34, g, 'nogal2');
  box(X(0) + 0.5, Y - 1.6, Z(0) + 0.1, 47, 7, 1, g, 'nogal2');
  for (let i = 0; i < 17; i++)
    for (let k = 0; k < 6; k++)
      add(X(30) + 0.09 + i * 0.178, Y + 0.24, Z(39.5) + k * 0.178, 0.15, k === 0 && i === 16 ? 'niebla' : 'gris', 5); // teclado
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 6; k++)
      add(
        X(71) + i * 0.16,
        Y + 0.2 + (k > 1 && k < 5 ? 0.06 : 0),
        Z(41.8) + k * 0.16,
        0.16,
        (i === 0 || i === 3) && k > 2 ? 'copihue' : 'tinta'
      ); // mouse
  const mon = (cx: number, cy: number, cz: number, w: number, h: number, a: number, off: number) => {
    const c = 0.14,
      co = Math.cos(a),
      si = Math.sin(a),
      P = (u: number, v: number, d: number): [number, number, number] => [cx + u * co + d * si, cy + v, cz - u * si + d * co];
    for (let i = -1; i <= w; i++)
      for (let j = -1; j <= h; j++) {
        const e = i < 0 || j < 0 || i === w || j === h,
          p = P((i - (w - 1) / 2) * c, ((h - 1) / 2 - j) * c, 0);
        add(...p, c * 0.97, 'tinta', e ? 0 : 10 + off + j * w + i);
      }
    for (let i = 0; i < w - 4; i += 2)
      for (let j = 0; j < h - 4; j += 2) add(...P((i - (w - 6) / 2) * c, (j - (h - 6) / 2) * c, -0.24), c * 1.9, 'tinta');
  };
  const mainX = -0.8;
  mon(mainX, Y + 2.45, Z(28), 28, 16, 0, 0);
  mon(-4.55, Y + 2.65, -0.4, 16, 28, 0.5, 448);
  for (let i = 0; i < 22; i++) add(mainX + (i - 10.5) * 0.15, Y + 3.86, Z(29), 0.15, 'grua', 2.6); // barra de luz
  const seg = (a: number[], b: number[], n: number, w: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      add(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, w, 'gris');
    }
  };
  const B0 = [X(37), Y, Z(5)];
  seg(B0, [B0[0], Y + 2.4, B0[2]], 12, 0.26);
  seg([B0[0], Y + 2.4, B0[2]], [X(58), Y + 2.4, Z(7)], 10, 0.22);
  seg([X(58), Y + 2.4, Z(7)], [mainX, Y + 2.45, Z(24)], 10, 0.22);
  seg([B0[0], Y + 2.6, B0[2]], [X(20), Y + 2.7, Z(6)], 10, 0.22);
  seg([X(20), Y + 2.7, Z(6)], [-4.4, Y + 2.65, -0.75], 10, 0.22); // brazo
  // gabinete con vidrio al frente y al costado
  const x0 = X(78.5),
    z0 = Z(2),
    w = 20,
    h = 20,
    d = 10,
    e = 0.175;
  for (let i = 0; i < w; i++)
    for (let j = 0; j < h; j++)
      for (let k = 0; k < d; k++) {
        const edge = [i === 0 || i === w - 1, j === 0 || j === h - 1, k === 0 || k === d - 1].filter(Boolean).length > 1;
        if (k === 0 || i === 0 || j === h - 1 || j === 0 || edge)
          add(x0 + i * e, Y + 0.22 + j * e, z0 + k * e, e * 0.96, k === 0 && !edge ? 'hondo' : 'tinta');
      }
  box(x0 + e, Y + 0.42, z0 + e, 12, 4, 8, e, 'tinta');
  box(x0 + e * 1.5, Y + 1.55, z0 + e * 2, 11, 3, 5, e, (i, j, k) => (j === 1 && i > 6 ? 'copihue' : 'niebla')); // tarjeta de video
  box(x0 + e * 4, Y + 2.5, z0 + e * 2, 4, 4, 2, e, 'gris');
  const ring = (cx: number, cy: number, cz: number, R0: number, n: number, sideways = false) => {
    for (let a = 0; a < n; a++) {
      const t = (a / n) * 6.2832,
        u = Math.cos(t) * R0,
        v = Math.sin(t) * R0;
      add(sideways ? cx : cx + u, cy + v, sideways ? cz + u : cz, 0.13, 'tinta', 6 + (a / n) * 0.98);
    }
  };
  ring(x0 + e * 5.5, Y + 2.78, z0 + e * 4, 0.3, 12);
  // Ventiladores: marco, aro de luz y aspas. El shader las gira y repite estos centros.
  for (let f = 0; f < 3; f++) {
    const cx = x0 + 2.64,
      cy = Y + 0.74 + f * 0.9,
      cz = z0 + e * 2.1;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) add(cx + i * 0.175, cy + j * 0.175, cz - 0.18, 0.172, 'tinta');
    for (let a = 0; a < 32; a++) {
      const t = (a / 32) * 6.2832;
      add(cx + Math.cos(t) * 0.38, cy + Math.sin(t) * 0.38, cz, 0.085, 'tinta', 6 + ((a / 32 + f / 3) % 1) * 0.98);
    }
    for (let blade = 0; blade < 5; blade++)
      for (let n = 0; n < 4; n++) {
        const t = (blade / 5) * 6.2832 + n * 0.2,
          radius = 0.11 + n * 0.06;
        add(cx + Math.cos(t) * radius, cy + Math.sin(t) * radius, cz - 0.02, 0.07 + n * 0.01, 'gris', 7.1);
      }
    add(cx, cy, cz, 0.15, 'niebla');
  }
  ring(x0 + e * 1.4, Y + 2.92, z0 + e * 5, 0.42, 18, true);
  for (let m = 0; m < 2; m++)
    for (let i = 0; i < 9; i++)
      add(x0 + e * (9 + m * 1.3), Y + 2.35 + i * 0.115, z0 + e * 2.4, 0.13, 'tinta', 6 + (i / 9) * 0.98);
  for (const x of [27, 69]) {
    box(X(x) - 0.2, Y + 0.2, Z(24), 4, 4, 3, 0.17, 'tinta');
    ring(X(x) + 0.05, Y + 0.46, Z(24) + 0.45, 0.2, 9);
  } // parlantes
  for (let a = 0; a < 20; a++) {
    const t = (a / 19) * 3.1416;
    add(X(95) + Math.cos(t) * 0.62, Y + 0.32 + Math.sin(t) * 0.16, Z(66) - Math.sin(t) * 0.62, 0.18, 'tinta');
  }
  box(X(95) - 0.8, Y + 0.2, Z(66), 2, 2, 3, 0.18, 'gris');
  box(X(95) + 0.5, Y + 0.2, Z(66), 2, 2, 3, 0.18, 'gris'); // audífonos
  for (let a = 0; a < 14; a++)
    for (let j = 0; j < 5; j++)
      add(
        X(8) + Math.cos((a / 14) * 6.283) * 0.32,
        Y + 0.2 + j * 0.16,
        Z(58) + Math.sin((a / 14) * 6.283) * 0.32,
        0.16,
        j === 2 ? 'copihue' : 'niebla'
      ); // tazón
};

const SHAPES: Shape[] = [system, hospital, port, education, patients, qrCode, desk];
export const SCENES = SHAPES.length;
const QR_SCENE = 5;

function build(shape: Shape): Block[] {
  const blocks: Block[] = [];
  const add: Builder['add'] = (x, y, z, size, color, kind = 0) => {
    blocks.push([x, y, z, size, color, kind]);
  };
  const box: Builder['box'] = (x, y, z, nx, ny, nz, step, color) => {
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++)
        for (let k = 0; k < nz; k++) {
          const surface = !i || !j || !k || i === nx - 1 || j === ny - 1 || k === nz - 1;
          if (surface)
            add(x + i * step, y + j * step, z + k * step, step * 0.94, typeof color === 'function' ? color(i, j, k) : color);
        }
  };
  const water: Builder['water'] = (n, step, y, cz = 0, cx = 0) => {
    for (let i = 0; i < n; i++)
      for (let k = 0; k < n; k++) {
        add(
          (i - n / 2 + 0.5) * step + cx,
          y,
          (k - n / 2 + 0.5) * step + cz,
          step * 0.93,
          R() < 0.16 ? 'agua' : R() < 0.5 ? 'rio' : 'hondo',
          1
        );
      }
  };
  shape({ add, box, water });
  blocks.length = Math.min(blocks.length, BLOCKS);

  // Spare blocks hide (size 0) inside visible ones and come out when morphing.
  const visible = blocks.length;
  while (blocks.length < BLOCKS) {
    const [x, y, z, , color] = blocks[(R() * visible) | 0];
    blocks.push([x, y, z, 0, color, 0]);
  }
  // Sorting by place keeps neighbours together, so morphs flow instead of exploding.
  const order = (b: Block) => b[0] + b[1] * 0.6 + Math.sin(b[2] * 9) * 1.2;
  return blocks.sort((a, b) => order(a) - order(b));
}

export function buildSceneData(): { positions: Float32Array; colors: Float32Array } {
  const positions = new Float32Array(BLOCKS * SCENES * 4);
  const colors = new Float32Array(BLOCKS * SCENES * 4);
  SHAPES.forEach((shape, scene) =>
    build(shape).forEach(([x, y, z, size, name, kind], i) => {
      const offset = (scene * BLOCKS + i) * 4;
      const color = COLORS[name];
      const shade = scene === QR_SCENE ? 1 : 0.86 + R() * 0.2; // the QR needs flat colors to scan
      positions.set([x, y, z, size], offset);
      colors.set([color.r * shade, color.g * shade, color.b * shade, kind], offset);
    })
  );
  return { positions, colors };
}
