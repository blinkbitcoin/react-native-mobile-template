import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import type { Theme } from './tokens';
import { useTheme } from './useTheme';

export function createStyles<T extends StyleSheet.NamedStyles<T>>(factory: (theme: Theme) => T) {
  // biome-ignore lint/correctness/noComponentHookFactories: createStyles runs once at module scope at every call site, and the hook it returns calls its hooks unconditionally
  return function useStyles(): T {
    const theme = useTheme();
    return useMemo(() => StyleSheet.create(factory(theme)), [theme]);
  };
}
