import AsyncStorage from '@react-native-async-storage/async-storage';

import { Book, CursorSettings, Note } from '../types';
import { ColorName, COLOR_ORDER, ModeName } from '../theme/themes';
import { CURSOR_COLORS, CURSOR_INFILLS, CURSOR_STYLES } from '../theme/cursor';
import { DEFAULT_CURSOR } from '../state/appReducer';
import { FontSizeName } from '../theme/typography';

const APP_DATA_KEY = 'altzine:v1:appdata';
const THEME_KEY = 'altzine:v1:theme';

export interface PersistedAppData {
  notes: Note[];
  books: Book[];
  currentBookId: string | null;
  cursor: CursorSettings;
}

/** Coerces stored cursor settings back into a valid, in-range object. */
function sanitizeCursor(raw: unknown): CursorSettings {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_CURSOR;
  }
  const c = raw as Partial<CursorSettings>;
  const clampIndex = (v: unknown, len: number): number =>
    typeof v === 'number' && v >= 0 && v < len ? Math.floor(v) : 0;
  const clampUnit = (v: unknown, fallback: number): number =>
    typeof v === 'number' ? Math.max(0.1, Math.min(1, v)) : fallback;
  return {
    enabled: c.enabled === true,
    styleIndex: clampIndex(c.styleIndex, CURSOR_STYLES.length),
    colorIndex: clampIndex(c.colorIndex, CURSOR_COLORS.length),
    infillIndex: clampIndex(c.infillIndex, CURSOR_INFILLS.length),
    size: clampUnit(c.size, DEFAULT_CURSOR.size),
    opacity: clampUnit(c.opacity, 1),
    sensitivity: clampUnit(c.sensitivity, DEFAULT_CURSOR.sensitivity),
  };
}

export interface PersistedTheme {
  color: ColorName;
  mode: ModeName;
  fontSize: FontSizeName;
}

/** Map the pre-split preset names onto the new colour axis. */
const LEGACY_COLOR: Record<string, ColorName> = {
  matrix: 'green',
  amber: 'amber',
  mono: 'mono',
};

function normalizeColor(value: unknown): ColorName {
  if (typeof value === 'string') {
    if ((COLOR_ORDER as string[]).includes(value)) {
      return value as ColorName;
    }
    if (value in LEGACY_COLOR) {
      return LEGACY_COLOR[value];
    }
  }
  return 'green';
}

export async function loadAppData(): Promise<PersistedAppData | null> {
  try {
    const raw = await AsyncStorage.getItem(APP_DATA_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedAppData>;
    return {
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      books: Array.isArray(parsed.books) ? parsed.books : [],
      currentBookId: typeof parsed.currentBookId === 'string' ? parsed.currentBookId : null,
      cursor: sanitizeCursor(parsed.cursor),
    };
  } catch {
    /* Corrupt or unavailable storage — start clean rather than crashing. */
    return null;
  }
}

export async function saveAppData(data: PersistedAppData): Promise<void> {
  try {
    await AsyncStorage.setItem(APP_DATA_KEY, JSON.stringify(data));
  } catch {
    /* Best-effort persistence; a failed write must never break the UI. */
  }
}

export async function loadTheme(): Promise<PersistedTheme | null> {
  try {
    const raw = await AsyncStorage.getItem(THEME_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedTheme> & { theme?: string };
    return {
      color: normalizeColor(parsed.color ?? parsed.theme),
      mode: parsed.mode === 'light' ? 'light' : 'dark',
      fontSize: parsed.fontSize ?? 'M',
    };
  } catch {
    return null;
  }
}

export async function saveTheme(theme: PersistedTheme): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_KEY, JSON.stringify(theme));
  } catch {
    /* Best-effort persistence. */
  }
}
