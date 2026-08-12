import { useMemo } from 'react';

import { Theme } from './themes';
import { Typography } from './typography';
import { useTheme } from './ThemeContext';

export type StyleFactory<T> = (theme: Theme, typography: Typography) => T;

/**
 * Builds a StyleSheet from the active theme + typography, re-computing only when
 * either changes. Pass a module-level factory so the reference stays stable.
 */
export function useThemedStyles<T>(factory: StyleFactory<T>): T {
  const { theme, typography } = useTheme();
  return useMemo(() => factory(theme, typography), [factory, theme, typography]);
}
