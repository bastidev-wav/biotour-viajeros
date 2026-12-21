export const colors = {
  verde: '#4d6d48',
  verdeOsc: '#3d5730',
  bosque: '#34502a',
  gris: '#414c35',
  grisSuave: '#5a6149',

  lima: '#d7cc63',
  dorado: '#c08a2d',
  naranja: '#ed832b',
  amanecer: '#e75838',
  tierra: '#6b372c',

  teal: '#3d7e92',
  cielo: '#7bacca',

  crema: '#f6f4e4',
  cremaOsc: '#e9e4ce',
  blanco: '#ffffff',
  negro: '#1d2016',

  texto: '#26301f',
  textoSuave: '#5a6149',
  textoTenue: '#8a8f7d',

  borde: '#e2decb',
  bordeSuave: '#eee9d6',
  exito: '#3f8f4f',
  advertencia: '#c08a2d',
  error: '#c0392b',

  velo: 'rgba(29,32,22,0.45)',
  veloFuerte: 'rgba(29,32,22,0.72)',
} as const;

export type ColorToken = keyof typeof colors;
