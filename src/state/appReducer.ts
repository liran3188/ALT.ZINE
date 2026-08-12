import { AppState, Book, CursorSettings, EditorState, Note, PageType } from '../types';
import { CURSOR_COLORS, CURSOR_INFILLS, CURSOR_STYLES } from '../theme/cursor';
import { createId } from '../utils/id';

const EMPTY_EDITOR: EditorState = { id: null, text: '', initialText: '' };

export const DEFAULT_CURSOR: CursorSettings = {
  enabled: false,
  styleIndex: 0,
  colorIndex: 0,
  infillIndex: 0,
  size: 0.5,
  opacity: 1,
  sensitivity: 0.5,
};

/** Row counts for the Settings (color/mode/font) and Cursor screens. */
export const SETTINGS_ROW_COUNT = 3;
export const CURSOR_ROW_COUNT = 7;

export const initialState: AppState = {
  currentPage: 'HOME',
  notes: [],
  books: [],
  currentBookId: null,
  selectedIndex: 0,
  settingsIndex: 0,
  cursorIndex: 0,
  cursor: DEFAULT_CURSOR,
  editor: EMPTY_EDITOR,
  hydrated: false,
};

export type Action =
  | {
      type: 'HYDRATE';
      notes: Note[];
      books: Book[];
      currentBookId: string | null;
      cursor: CursorSettings;
    }
  | { type: 'NAVIGATE'; page: PageType }
  | { type: 'GO_HOME' }
  | { type: 'SELECT_NEXT' }
  | { type: 'SELECT_PREV' }
  | { type: 'OPEN_SELECTED' }
  | { type: 'DELETE_SELECTED' }
  | { type: 'NEW_NOTE' }
  | { type: 'EDIT_LAST_NOTE' }
  | { type: 'SET_EDITOR_TEXT'; text: string }
  | { type: 'SAVE_NOTE' }
  | { type: 'OPEN_LAST_BOOK' }
  | { type: 'ADD_BOOK'; book: Book }
  | { type: 'READER_NEXT' }
  | { type: 'READER_PREV' }
  | { type: 'SETTINGS_ROW_PREV' }
  | { type: 'SETTINGS_ROW_NEXT' }
  | { type: 'SETTINGS_SELECT_ROW'; index: number }
  | { type: 'CURSOR_ROW_PREV' }
  | { type: 'CURSOR_ROW_NEXT' }
  | { type: 'CURSOR_SELECT_ROW'; index: number }
  | { type: 'CURSOR_ADJUST'; dir: 1 | -1 };

const clampIndex = (index: number, length: number): number =>
  Math.max(0, Math.min(index, length - 1));

/** Wraps an index around a list length in either direction. */
const wrap = (index: number, length: number): number => (index + length) % length;

/** Clamps a 0.1–1 slider value and snaps it to a clean 0.1 step. */
const clampUnit = (value: number): number =>
  Math.max(0.1, Math.min(1, Math.round(value * 10) / 10));

/** Applies a left/right adjustment to whichever cursor row is selected. */
const adjustCursor = (state: AppState, dir: 1 | -1): AppState => {
  const c = state.cursor;
  switch (state.cursorIndex) {
    case 0:
      return { ...state, cursor: { ...c, styleIndex: wrap(c.styleIndex + dir, CURSOR_STYLES.length) } };
    case 1:
      return { ...state, cursor: { ...c, colorIndex: wrap(c.colorIndex + dir, CURSOR_COLORS.length) } };
    case 2:
      return { ...state, cursor: { ...c, infillIndex: wrap(c.infillIndex + dir, CURSOR_INFILLS.length) } };
    case 3:
      return { ...state, cursor: { ...c, size: clampUnit(c.size + dir * 0.1) } };
    case 4:
      return { ...state, cursor: { ...c, opacity: clampUnit(c.opacity + dir * 0.1) } };
    case 5:
      return { ...state, cursor: { ...c, sensitivity: clampUnit(c.sensitivity + dir * 0.1) } };
    default:
      return state; // permission row has no left/right value
  }
};

/** Length of the list backing the current screen, or 0 for non-list screens. */
const activeListLength = (state: AppState): number => {
  switch (state.currentPage) {
    case 'Notes List':
      return state.notes.length;
    case 'Books List':
      return state.books.length;
    default:
      return 0;
  }
};

/** Opens a book in the reader and stamps it as most-recently read. */
const openBook = (state: AppState, bookId: string): AppState => {
  const now = Date.now();
  return {
    ...state,
    currentBookId: bookId,
    currentPage: 'Reader',
    books: state.books.map((book) => (book.id === bookId ? { ...book, lastRead: now } : book)),
  };
};

/** Advances the active book by one segment in either direction, clamped. */
const moveReader = (state: AppState, direction: 1 | -1): AppState => {
  if (state.currentPage !== 'Reader' || !state.currentBookId) {
    return state;
  }
  const book = state.books.find((b) => b.id === state.currentBookId);
  if (!book) {
    return state;
  }
  const next = book.currentSegment + direction;
  if (next < 0 || next > book.totalSegments - 1) {
    return state;
  }
  return {
    ...state,
    books: state.books.map((b) => (b.id === book.id ? { ...b, currentSegment: next } : b)),
  };
};

/**
 * Persists the editor's contents back into the note list and returns HOME.
 * A note is written only when it has non-empty content and is either new or
 * actually changed. Edited notes bubble to the top; new notes are prepended.
 */
const commitNote = (state: AppState): AppState => {
  const { id, text, initialText } = state.editor;
  const hasContent = text.trim() !== '';
  const isChanged = !id || text !== initialText;

  let notes = state.notes;
  if (hasContent && isChanged) {
    const now = Date.now();
    if (id) {
      const rest = state.notes.filter((n) => n.id !== id);
      notes = [{ id, text, updatedAt: now }, ...rest];
    } else {
      notes = [{ id: createId(), text, updatedAt: now }, ...state.notes];
    }
  }

  return {
    ...state,
    notes,
    editor: EMPTY_EDITOR,
    currentPage: 'HOME',
    selectedIndex: 0,
  };
};

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return {
        ...state,
        notes: action.notes,
        books: action.books,
        currentBookId: action.currentBookId,
        cursor: action.cursor,
        hydrated: true,
      };

    case 'NAVIGATE':
      return {
        ...state,
        currentPage: action.page,
        selectedIndex: 0,
        settingsIndex: 0,
        cursorIndex: 0,
      };

    case 'GO_HOME':
      return {
        ...state,
        currentPage: 'HOME',
        selectedIndex: 0,
        settingsIndex: 0,
        cursorIndex: 0,
        editor: EMPTY_EDITOR,
      };

    case 'SELECT_NEXT': {
      const length = activeListLength(state);
      if (length === 0) {
        return state;
      }
      return { ...state, selectedIndex: Math.min(state.selectedIndex + 1, length - 1) };
    }

    case 'SELECT_PREV': {
      if (activeListLength(state) === 0) {
        return state;
      }
      return { ...state, selectedIndex: Math.max(state.selectedIndex - 1, 0) };
    }

    case 'OPEN_SELECTED': {
      if (state.currentPage === 'Notes List' && state.notes.length > 0) {
        const note = state.notes[clampIndex(state.selectedIndex, state.notes.length)];
        return {
          ...state,
          editor: { id: note.id, text: note.text, initialText: note.text },
          currentPage: 'Edit Note',
        };
      }
      if (state.currentPage === 'Books List' && state.books.length > 0) {
        const book = state.books[clampIndex(state.selectedIndex, state.books.length)];
        return openBook(state, book.id);
      }
      return state;
    }

    case 'DELETE_SELECTED': {
      if (state.currentPage !== 'Notes List' || state.notes.length === 0) {
        return state;
      }
      const index = clampIndex(state.selectedIndex, state.notes.length);
      const target = state.notes[index];
      const notes = state.notes.filter((n) => n.id !== target.id);
      return { ...state, notes, selectedIndex: clampIndex(index, notes.length) };
    }

    case 'NEW_NOTE':
      return { ...state, editor: EMPTY_EDITOR, currentPage: 'New Note' };

    case 'EDIT_LAST_NOTE': {
      const last = state.notes[0];
      if (!last) {
        return { ...state, editor: EMPTY_EDITOR, currentPage: 'New Note' };
      }
      return {
        ...state,
        editor: { id: last.id, text: last.text, initialText: last.text },
        currentPage: 'Edit Note',
      };
    }

    case 'SET_EDITOR_TEXT':
      return { ...state, editor: { ...state.editor, text: action.text } };

    case 'SAVE_NOTE':
      return commitNote(state);

    case 'OPEN_LAST_BOOK': {
      if (state.books.length === 0) {
        return state;
      }
      const last = [...state.books].sort((a, b) => b.lastRead - a.lastRead)[0];
      return openBook(state, last.id);
    }

    case 'ADD_BOOK': {
      const books = [action.book, ...state.books.filter((b) => b.id !== action.book.id)];
      return { ...state, books, currentPage: 'Books List', selectedIndex: 0 };
    }

    case 'READER_NEXT':
      return moveReader(state, 1);

    case 'READER_PREV':
      return moveReader(state, -1);

    case 'SETTINGS_ROW_PREV':
      return { ...state, settingsIndex: Math.max(state.settingsIndex - 1, 0) };

    case 'SETTINGS_ROW_NEXT':
      return { ...state, settingsIndex: Math.min(state.settingsIndex + 1, SETTINGS_ROW_COUNT - 1) };

    case 'SETTINGS_SELECT_ROW':
      return { ...state, settingsIndex: clampIndex(action.index, SETTINGS_ROW_COUNT) };

    case 'CURSOR_ROW_PREV':
      return { ...state, cursorIndex: Math.max(state.cursorIndex - 1, 0) };

    case 'CURSOR_ROW_NEXT':
      return { ...state, cursorIndex: Math.min(state.cursorIndex + 1, CURSOR_ROW_COUNT - 1) };

    case 'CURSOR_SELECT_ROW':
      return { ...state, cursorIndex: clampIndex(action.index, CURSOR_ROW_COUNT) };

    case 'CURSOR_ADJUST':
      return adjustCursor(state, action.dir);

    default:
      return state;
  }
}
