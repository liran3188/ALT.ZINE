import { AppState, PageType } from '../types';
import { Action } from '../state/appReducer';
import { KEY } from './keycodes';

/**
 * A resolved intent from a key press. Reducer state changes are wrapped in
 * `ACTION`; everything else (side effects, theme/font tweaks that live outside
 * the reducer) gets its own variant so the host can route it appropriately.
 */
export type Command =
  | { type: 'ACTION'; action: Action }
  | { type: 'PICK_FILE' }
  | { type: 'EXIT_APP' }
  | { type: 'COLOR_CYCLE'; dir: 1 | -1 }
  | { type: 'MODE_CYCLE'; dir: 1 | -1 }
  | { type: 'FONT_CYCLE'; dir: 1 | -1 }
  | { type: 'OPEN_CURSOR_PERMISSIONS' };

const act = (action: Action): Command => ({ type: 'ACTION', action });
const navigate = (page: PageType): Command => act({ type: 'NAVIGATE', page });

const isEditor = (page: PageType): boolean => page === 'New Note' || page === 'Edit Note';

const isConfirm = (key: string): boolean =>
  key === KEY.ENTER || key === KEY.NUMPAD_ENTER || key === KEY.DPAD_RIGHT;

/**
 * Pure translation of a hardware key into a command, given the current state.
 * Returns null when the key has no meaning on the active screen. This is the
 * single source of truth for navigation and is trivially unit-testable.
 */
export function resolveKeyCommand(state: AppState, key: string): Command | null {
  // BACK is global: save-and-exit the editor, otherwise walk back toward HOME,
  // and finally quit the app when already home.
  if (key === KEY.BACK) {
    if (isEditor(state.currentPage)) {
      return act({ type: 'SAVE_NOTE' });
    }
    if (state.currentPage !== 'HOME') {
      return act({ type: 'GO_HOME' });
    }
    return { type: 'EXIT_APP' };
  }

  switch (state.currentPage) {
    case 'HOME':
      return resolveHome(key);
    case 'Notes List':
      return resolveNotesList(key);
    case 'Books List':
      return resolveBooksList(key);
    case 'Reader':
      return resolveReader(key);
    case 'Settings Page':
      return resolveSettingsScreen(state, key);
    case 'Cursor Settings':
      return resolveCursorScreen(state, key);
    default:
      return null;
  }
}

function resolveHome(key: string): Command | null {
  switch (key) {
    case KEY.NUM_1:
      return navigate('Books List');
    case KEY.NUM_2:
      return act({ type: 'OPEN_LAST_BOOK' });
    case KEY.NUM_3:
      return { type: 'PICK_FILE' };
    case KEY.NUM_4:
      return navigate('Notes List');
    case KEY.NUM_5:
      return act({ type: 'NEW_NOTE' });
    case KEY.NUM_6:
      return act({ type: 'EDIT_LAST_NOTE' });
    case KEY.NUM_7:
      return navigate('Settings Page');
    case KEY.NUM_8:
      return navigate('Cursor Settings');
    case KEY.NUM_9:
      return navigate('Created By Fl0k1');
    default:
      return null;
  }
}

function resolveNotesList(key: string): Command | null {
  if (key === KEY.DPAD_DOWN) {
    return act({ type: 'SELECT_NEXT' });
  }
  if (key === KEY.DPAD_UP) {
    return act({ type: 'SELECT_PREV' });
  }
  if (key === KEY.DPAD_LEFT) {
    return act({ type: 'DELETE_SELECTED' });
  }
  if (isConfirm(key)) {
    return act({ type: 'OPEN_SELECTED' });
  }
  return null;
}

function resolveBooksList(key: string): Command | null {
  if (key === KEY.DPAD_DOWN) {
    return act({ type: 'SELECT_NEXT' });
  }
  if (key === KEY.DPAD_UP) {
    return act({ type: 'SELECT_PREV' });
  }
  if (isConfirm(key)) {
    return act({ type: 'OPEN_SELECTED' });
  }
  return null;
}

function resolveReader(key: string): Command | null {
  if (key === KEY.DPAD_DOWN) {
    return act({ type: 'READER_NEXT' });
  }
  if (key === KEY.DPAD_UP) {
    return act({ type: 'READER_PREV' });
  }
  return null;
}

function resolveSettingsScreen(state: AppState, key: string): Command | null {
  // Up/down pick the setting row (colour / mode / font); left/right change it.
  if (key === KEY.DPAD_UP) {
    return act({ type: 'SETTINGS_ROW_PREV' });
  }
  if (key === KEY.DPAD_DOWN) {
    return act({ type: 'SETTINGS_ROW_NEXT' });
  }
  if (key === KEY.DPAD_LEFT || key === KEY.DPAD_RIGHT) {
    const dir: 1 | -1 = key === KEY.DPAD_RIGHT ? 1 : -1;
    switch (state.settingsIndex) {
      case 0:
        return { type: 'COLOR_CYCLE', dir };
      case 1:
        return { type: 'MODE_CYCLE', dir };
      default:
        return { type: 'FONT_CYCLE', dir };
    }
  }
  return null;
}

function resolveCursorScreen(state: AppState, key: string): Command | null {
  // Up/down pick the row; left/right adjust it; ENTER on the last row opens the
  // permission screens.
  if (key === KEY.DPAD_UP) {
    return act({ type: 'CURSOR_ROW_PREV' });
  }
  if (key === KEY.DPAD_DOWN) {
    return act({ type: 'CURSOR_ROW_NEXT' });
  }
  if (key === KEY.DPAD_LEFT) {
    return act({ type: 'CURSOR_ADJUST', dir: -1 });
  }
  if (key === KEY.DPAD_RIGHT) {
    return act({ type: 'CURSOR_ADJUST', dir: 1 });
  }
  if (key === KEY.ENTER || key === KEY.NUMPAD_ENTER) {
    if (state.cursorIndex === 4) {
      return { type: 'OPEN_CURSOR_PERMISSIONS' };
    }
  }
  return null;
}
