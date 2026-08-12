import React, { createContext, useContext, useEffect, useReducer } from 'react';

import { AppState } from '../types';
import { loadAppData, saveAppData } from '../storage/persistence';
import { Action, DEFAULT_CURSOR, appReducer, initialState } from './appReducer';

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load persisted notes/books exactly once on mount.
  useEffect(() => {
    let active = true;
    loadAppData().then((data) => {
      if (!active) {
        return;
      }
      dispatch({
        type: 'HYDRATE',
        notes: data?.notes ?? [],
        books: data?.books ?? [],
        currentBookId: data?.currentBookId ?? null,
        cursor: data?.cursor ?? DEFAULT_CURSOR,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist whenever the durable slices change (never before hydration, or we
  // would overwrite stored data with the empty initial state).
  useEffect(() => {
    if (!state.hydrated) {
      return;
    }
    saveAppData({
      notes: state.notes,
      books: state.books,
      currentBookId: state.currentBookId,
      cursor: state.cursor,
    });
  }, [state.hydrated, state.notes, state.books, state.currentBookId, state.cursor]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
};

export function useAppState(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}
