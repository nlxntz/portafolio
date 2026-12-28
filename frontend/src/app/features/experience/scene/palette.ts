import { Color } from 'three';

export const HEX = {
  rio: '#0d6a6e',
  agua: '#1b9a98',
  hondo: '#07474c',
  niebla: '#e3ebe7',
  gris: '#9db5b2',
  copihue: '#f0304f',
  grua: '#f6b92f',
  tinta: '#06292d',
  casco: '#b3203a',
  nogal: '#7a4c33',
  nogal2: '#5d3826'
} as const;

export type ColorName = keyof typeof HEX;

export const COLORS = Object.fromEntries(Object.entries(HEX).map(([name, hex]) => [name, new Color(hex)])) as Record<
  ColorName,
  Color
>;
