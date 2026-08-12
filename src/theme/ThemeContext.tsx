import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import {
  ColorName,
  COLOR_ORDER,
  ModeName,
  MODE_ORDER,
  Theme,
  buildTheme,
} from './themes';
import {
  FONT_SIZE_ORDER,
  FontSizeName,
  Typography,
  createTypography,
} from './typography';
import { loadTheme, saveTheme } from '../storage/persistence';

interface ThemeContextValue {
  theme: Theme;
  colorName: ColorName;
  mode: ModeName;
  typography: Typography;
  fontSize: FontSizeName;
  setColor: (color: ColorName) => void;
  setMode: (mode: ModeName) => void;
  setFontSize: (size: FontSizeName) => void;
  cycleColor: (direction: 1 | -1) => void;
  cycleMode: (direction: 1 | -1) => void;
  cycleFont: (direction: 1 | -1) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Returns the next item in a list, wrapping around at either end. */
const cycle = <T,>(list: T[], current: T, direction: 1 | -1): T => {
  const index = list.indexOf(current);
  return list[(index + direction + list.length) % list.length];
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [colorName, setColorState] = useState<ColorName>('green');
  const [mode, setModeState] = useState<ModeName>('dark');
  const [fontSize, setFontSizeState] = useState<FontSizeName>('M');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    loadTheme().then((saved) => {
      if (!active) {
        return;
      }
      if (saved?.color && COLOR_ORDER.includes(saved.color)) {
        setColorState(saved.color);
      }
      if (saved?.mode && MODE_ORDER.includes(saved.mode)) {
        setModeState(saved.mode);
      }
      if (saved?.fontSize && FONT_SIZE_ORDER.includes(saved.fontSize)) {
        setFontSizeState(saved.fontSize);
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    saveTheme({ color: colorName, mode, fontSize });
  }, [hydrated, colorName, mode, fontSize]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: buildTheme(colorName, mode),
      colorName,
      mode,
      typography: createTypography(fontSize),
      fontSize,
      setColor: setColorState,
      setMode: setModeState,
      setFontSize: setFontSizeState,
      cycleColor: (direction) => setColorState((prev) => cycle(COLOR_ORDER, prev, direction)),
      cycleMode: (direction) => setModeState((prev) => cycle(MODE_ORDER, prev, direction)),
      cycleFont: (direction) => setFontSizeState((prev) => cycle(FONT_SIZE_ORDER, prev, direction)),
    }),
    [colorName, mode, fontSize],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
