/**
 * Android `KeyEvent.keyCodeToString` names emitted by the native layer over the
 * `onKeyDown` device event. Centralised so the command dispatcher never deals
 * in raw string literals.
 */
export const KEY = {
  BACK: 'KEYCODE_BACK',
  ENTER: 'KEYCODE_ENTER',
  NUMPAD_ENTER: 'KEYCODE_NUMPAD_ENTER',
  DPAD_UP: 'KEYCODE_DPAD_UP',
  DPAD_DOWN: 'KEYCODE_DPAD_DOWN',
  DPAD_LEFT: 'KEYCODE_DPAD_LEFT',
  DPAD_RIGHT: 'KEYCODE_DPAD_RIGHT',
  NUM_1: 'KEYCODE_1',
  NUM_2: 'KEYCODE_2',
  NUM_3: 'KEYCODE_3',
  NUM_4: 'KEYCODE_4',
  NUM_5: 'KEYCODE_5',
  NUM_6: 'KEYCODE_6',
  NUM_7: 'KEYCODE_7',
  NUM_8: 'KEYCODE_8',
  NUM_9: 'KEYCODE_9',
} as const;

export type KeyName = string;
