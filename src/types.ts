export interface Note {
  id: string;
  text: string;
  updatedAt: number;
}

export interface Book {
  id: string;
  title: string;
  content: string;
  segments: string[];
  currentSegment: number;
  totalSegments: number;
  lastRead: number;
}

/**
 * Every screen the app can render. Actions triggered from HOME (open last book,
 * pick a file, edit last note) are not pages — they resolve to one of these.
 */
export type PageType =
  | 'HOME'
  | 'Books List'
  | 'Notes List'
  | 'New Note'
  | 'Edit Note'
  | 'Reader'
  | 'Settings Page'
  | 'Cursor Settings'
  | 'Created By Fl0k1';

export interface EditorState {
  /** Id of the note being edited, or null when composing a new note. */
  id: string | null;
  text: string;
  initialText: string;
}

/** Device-wide D-pad cursor preferences. */
export interface CursorSettings {
  enabled: boolean;
  styleIndex: number;
  colorIndex: number;
  /** Interior-fill option index into CURSOR_INFILLS (0 = NONE). */
  infillIndex: number;
  /** 0.1–1 cursor size multiplier. */
  size: number;
  /** 0.1–1 overlay opacity. */
  opacity: number;
  /** 0.1–1 movement speed multiplier. */
  sensitivity: number;
}

export interface AppState {
  currentPage: PageType;
  notes: Note[];
  books: Book[];
  currentBookId: string | null;
  /** Highlighted row within the active list screen (Notes / Books). */
  selectedIndex: number;
  /** Highlighted row on the Settings screen (color / mode / font). */
  settingsIndex: number;
  /** Highlighted row on the Cursor screen (style / color / opacity / …). */
  cursorIndex: number;
  cursor: CursorSettings;
  editor: EditorState;
  /** True once persisted data has been loaded, gating the save effect. */
  hydrated: boolean;
}
