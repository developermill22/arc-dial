import { useColorScheme } from 'react-native';

const light = {
  background: '#F0F0F0',
  ink: '#3B3B3B',
  text: '#666666',
  /** Resting numbers and dots: decorative until they reach the centre. */
  rest: '#CFCFCF',
  line: '#D2D2D2',
};

const dark: typeof light = {
  background: '#141414',
  ink: '#EDEDED',
  text: '#A3A3A3',
  rest: '#3E3E3E',
  line: '#383838',
};

export const fonts = {
  number: 'RobotoMono_700Bold',
  light: 'SpaceGrotesk_300Light',
  regular: 'SpaceGrotesk_400Regular',
  bold: 'SpaceGrotesk_700Bold',
};

export type Theme = typeof light;

export function useTheme() {
  const isDark = useColorScheme() === 'dark';
  return { colors: isDark ? dark : light, isDark };
}
