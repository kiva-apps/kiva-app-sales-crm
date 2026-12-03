import { useTheme } from '@kivacore/theme-provider'

export function useColorTheme() {
  const { colorTheme, setColorTheme } = useTheme()

  return { colorTheme, setColorTheme }
}
