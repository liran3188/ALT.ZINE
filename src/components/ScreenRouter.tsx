import React from 'react';

import { useAppState } from '../state/AppContext';
import { BooksList } from './BooksList';
import { CreditsScreen } from './CreditsScreen';
import { HomeGrid } from './HomeGrid';
import { NoteEditor } from './NoteEditor';
import { NotesList } from './NotesList';
import { Reader } from './Reader';
import { SettingsScreen } from './SettingsScreen';
import { CursorScreen } from './CursorScreen';

interface ScreenRouterProps {
  /** Forwards a synthetic key press (used by the touchable HOME grid). */
  onKeyPress: (key: string) => void;
}

/** Maps the current page to its screen component. */
export const ScreenRouter: React.FC<ScreenRouterProps> = ({ onKeyPress }) => {
  const { state, dispatch } = useAppState();

  switch (state.currentPage) {
    case 'HOME':
      return <HomeGrid onKeyPress={onKeyPress} />;

    case 'New Note':
    case 'Edit Note':
      return (
        <NoteEditor
          text={state.editor.text}
          onChangeText={(text) => dispatch({ type: 'SET_EDITOR_TEXT', text })}
        />
      );

    case 'Notes List':
      return <NotesList notes={state.notes} selectedIndex={state.selectedIndex} />;

    case 'Books List':
      return <BooksList books={state.books} selectedIndex={state.selectedIndex} />;

    case 'Reader': {
      const book = state.books.find((b) => b.id === state.currentBookId);
      return book ? <Reader book={book} /> : null;
    }

    case 'Settings Page':
      return <SettingsScreen />;

    case 'Cursor Settings':
      return <CursorScreen />;

    case 'Created By Fl0k1':
      return <CreditsScreen />;

    default:
      return null;
  }
};
