import { useTheme } from '@kivacore/theme-provider'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ThemeLanguage = 'en' | 'tr'

export type KivaTheme = {
  isDark: boolean;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

/**
 * Thin adapter over @kivacore/theme-provider for components that need isDark.
 */
export function useKivaTheme(): KivaTheme {
  const { resolvedTheme, theme, setTheme } = useTheme()

  return {
    isDark: resolvedTheme === 'dark',
    mode: (theme as ThemeMode) ?? 'system',
    setMode: setTheme
  }
}
