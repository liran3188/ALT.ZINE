/**
 * The palette is built from two independent axes the user controls on the theme
 * screen: an accent COLOUR (cycled left/right) and a light/dark MODE (cycled
 * up/down). Neutral tokens come from the mode; the accent comes from the colour
 * (tuned per mode so it stays legible on both black and white backgrounds).
 */
export type ColorName = 'green' | 'amber' | 'red' | 'pink' | 'purple' | 'blue' | 'cyan' | 'mono';
export type ModeName = 'dark' | 'light';

export interface Theme {
  color: ColorName;
  mode: ModeName;
  /** Screen background. */
  bg: string;
  /** Raised surfaces (grid tiles, selected rows). */
  surface: string;
  /** Hairline borders. */
  border: string;
  /** Slightly brighter dividers. */
  divider: string;
  /** Primary readable text. */
  text: string;
  /** Long-form reader body text. */
  read: string;
  /** De-emphasised hints / progress. */
  dim: string;
  /** Idle icon glyphs. */
  faint: string;
  /** Brand accent (labels, highlights). */
  accent: string;
  /** Destructive affordance (delete). */
  danger: string;
}

interface ColorSpec {
  name: ColorName;
  label: string;
  /** Accent tuned for a dark background. */
  accentDark: string;
  /** Accent tuned for a light background. */
  accentLight: string;
}

export const COLORS: Record<ColorName, ColorSpec> = {
  // Green and amber keep the same accent in both modes; the vivid hues are
  // brightened for dark backgrounds and deepened for light ones so they stay
  // legible either way. Mono flips (white on dark, black on light).
  green: { name: 'green', label: 'GREEN', accentDark: '#00FF00', accentLight: '#00FF00' },
  amber: { name: 'amber', label: 'AMBER', accentDark: '#FFB000', accentLight: '#FFB000' },
  red: { name: 'red', label: 'RED', accentDark: '#FF4D4D', accentLight: '#D10000' },
  pink: { name: 'pink', label: 'PINK', accentDark: '#FF5FA2', accentLight: '#D6197D' },
  purple: { name: 'purple', label: 'PURPLE', accentDark: '#B26BFF', accentLight: '#7C3AED' },
  blue: { name: 'blue', label: 'BLUE', accentDark: '#5AA9FF', accentLight: '#0060DF' },
  cyan: { name: 'cyan', label: 'CYAN', accentDark: '#22D3EE', accentLight: '#0891B2' },
  mono: { name: 'mono', label: 'MONO', accentDark: '#FFFFFF', accentLight: '#000000' },
};

export const COLOR_ORDER: ColorName[] = ['green', 'amber', 'red', 'pink', 'purple', 'blue', 'cyan', 'mono'];

interface ModeSpec {
  name: ModeName;
  label: string;
  bg: string;
  surface: string;
  border: string;
  divider: string;
  text: string;
  read: string;
  dim: string;
  faint: string;
  danger: string;
}

const MODES: Record<ModeName, ModeSpec> = {
  dark: {
    name: 'dark',
    label: 'DARK',
    bg: '#000000',
    surface: '#111111',
    border: '#222222',
    divider: '#333333',
    text: '#FFFFFF',
    read: '#CCCCCC',
    dim: '#555555',
    faint: '#333333',
    danger: '#FF4444',
  },
  light: {
    name: 'light',
    label: 'LIGHT',
    bg: '#FFFFFF',
    surface: '#F2F2F2',
    border: '#DDDDDD',
    divider: '#CCCCCC',
    text: '#111111',
    read: '#333333',
    dim: '#888888',
    faint: '#BBBBBB',
    danger: '#CC0000',
  },
};

export const MODE_ORDER: ModeName[] = ['dark', 'light'];

/** The accent a colour resolves to under a given mode. */
export const accentOf = (color: ColorName, mode: ModeName): string =>
  mode === 'dark' ? COLORS[color].accentDark : COLORS[color].accentLight;

export const colorLabel = (color: ColorName): string => COLORS[color].label;
export const modeLabel = (mode: ModeName): string => MODES[mode].label;

/** Compose the full token set from the two selected axes. */
export function buildTheme(color: ColorName, mode: ModeName): Theme {
  const m = MODES[mode];
  return {
    color,
    mode,
    bg: m.bg,
    surface: m.surface,
    border: m.border,
    divider: m.divider,
    text: m.text,
    read: m.read,
    dim: m.dim,
    faint: m.faint,
    accent: accentOf(color, mode),
    danger: m.danger,
  };
}
