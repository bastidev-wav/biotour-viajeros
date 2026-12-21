import { Platform, TextStyle } from 'react-native';
import { colors } from './colors';

export const fonts = {
  titulo: 'Oswald_600SemiBold',
  tituloBold: 'Oswald_700Bold',
  tituloMed: 'Oswald_500Medium',
  cuerpo: 'Quicksand_500Medium',
  cuerpoSemi: 'Quicksand_600SemiBold',
  cuerpoBold: 'Quicksand_700Bold',
  script: 'Caveat_600SemiBold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const shadow = {
  card: Platform.select({
    ios: {
      shadowColor: colors.negro,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 14,
    },
    android: { elevation: 3 },
    default: {},
  }),
  soft: Platform.select({
    ios: {
      shadowColor: colors.negro,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
    },
    android: { elevation: 1 },
    default: {},
  }),
} as const;

export const type = {
  h1: { fontFamily: fonts.tituloBold, fontSize: 30, lineHeight: 34, color: colors.texto } as TextStyle,
  h2: { fontFamily: fonts.titulo, fontSize: 24, lineHeight: 28, color: colors.texto } as TextStyle,
  h3: { fontFamily: fonts.titulo, fontSize: 19, lineHeight: 24, color: colors.texto } as TextStyle,
  overline: {
    fontFamily: fonts.cuerpoBold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textoSuave,
  } as TextStyle,
  body: { fontFamily: fonts.cuerpo, fontSize: 15, lineHeight: 22, color: colors.texto } as TextStyle,
  bodyStrong: { fontFamily: fonts.cuerpoSemi, fontSize: 15, lineHeight: 22, color: colors.texto } as TextStyle,
  small: { fontFamily: fonts.cuerpo, fontSize: 13, lineHeight: 18, color: colors.textoSuave } as TextStyle,
  script: { fontFamily: fonts.script, fontSize: 24, color: colors.verde } as TextStyle,
} as const;
