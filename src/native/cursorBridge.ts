import { NativeModules, Platform } from 'react-native';

import { CursorSettings } from '../types';
import { CURSOR_COLORS, CURSOR_STYLES, infillColorFor } from '../theme/cursor';

interface CursorNativeModule {
  setConfig: (
    style: string,
    color: string,
    opacity: number,
    sensitivity: number,
    size: number,
    infill: string,
  ) => void;
}

const CursorModule: CursorNativeModule | undefined = NativeModules.CursorModule;

/**
 * Pushes the current cursor preferences to the native accessibility service
 * (via SharedPreferences). Safe to call on any platform / before the service is
 * enabled — the values are simply stored and picked up when the overlay shows.
 */
export function applyCursorConfig(cursor: CursorSettings): void {
  if (Platform.OS !== 'android' || !CursorModule?.setConfig) {
    return;
  }
  const style = CURSOR_STYLES[cursor.styleIndex] ?? CURSOR_STYLES[0];
  const color = CURSOR_COLORS[cursor.colorIndex]?.value ?? CURSOR_COLORS[0].value;
  const infill = infillColorFor(cursor.infillIndex) ?? 'none';
  CursorModule.setConfig(style.id, color, cursor.opacity, cursor.sensitivity, cursor.size, infill);
}
