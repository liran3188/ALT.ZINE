import React from 'react';

import { AppShell } from './src/AppShell';
import { AppStateProvider } from './src/state/AppContext';
import { ThemeProvider } from './src/theme/ThemeContext';

/**
 * Composition root. Providers only — all behaviour lives in {@link AppShell} and
 * the hooks/reducer it consumes:
 *   ThemeProvider    → colour scheme + font size (persisted)
 *   AppStateProvider → notes / books / navigation reducer (persisted)
 */
export default function App() {
  return (
    <ThemeProvider>
      <AppStateProvider>
        <AppShell />
      </AppStateProvider>
    </ThemeProvider>
  );
}
