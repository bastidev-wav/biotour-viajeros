import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  View,
  ViewStyle,
} from 'react-native';
import { colors } from '@/theme/colors';
import { radius, shadow, spacing, type } from '@/theme/tokens';

type Variante = keyof typeof type;
export function Txt({
  v = 'body',
  style,
  color,
  children,
  ...rest
}: TextProps & { v?: Variante; color?: string; children?: ReactNode }) {
  return (
    <Text {...rest} style={[type[v], color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

type BotonVar = 'primario' | 'secundario' | 'contorno' | 'texto';
export function Boton({
  titulo,
  onPress,
  variante = 'primario',
  cargando,
  disabled,
  icono,
  style,
}: {
  titulo: string;
  onPress?: () => void;
  variante?: BotonVar;
  cargando?: boolean;
  disabled?: boolean;
  icono?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const estilos = varBoton(variante);
  const off = disabled || cargando;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        s.boton,
        estilos.caja,
        off && { opacity: 0.55 },
        pressed && !off && { opacity: 0.85, transform: [{ scale: 0.99 }] },
        style,
      ]}>
      {cargando ? (
        <ActivityIndicator color={estilos.txt.color} />
      ) : (
        <>
          {icono}
          <Text style={[s.botonTxt, estilos.txt]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

function varBoton(v: BotonVar): { caja: ViewStyle; txt: { color: string } } {
  switch (v) {
    case 'secundario':
      return { caja: { backgroundColor: colors.naranja }, txt: { color: colors.blanco } };
    case 'contorno':
      return {
        caja: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.verde },
        txt: { color: colors.verde },
      };
    case 'texto':
      return { caja: { backgroundColor: 'transparent', paddingVertical: 4 }, txt: { color: colors.verde } };
    default:
      return { caja: { backgroundColor: colors.verde }, txt: { color: colors.blanco } };
  }
}

export function Chip({
  texto,
  activo,
  onPress,
  icono,
}: {
  texto: string;
  activo?: boolean;
  onPress?: () => void;
  icono?: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[s.chip, activo ? s.chipActivo : null]}>
      {icono}
      <Text style={[s.chipTxt, activo ? s.chipTxtActivo : null]}>{texto}</Text>
    </Pressable>
  );
}

export function Tarjeta({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.tarjeta, style]}>{children}</View>;
}

export function Insignia({ texto, color, fondo }: { texto: string; color: string; fondo: string }) {
  return (
    <View style={[s.insignia, { backgroundColor: fondo }]}>
      <Text style={[s.insigniaTxt, { color }]}>{texto}</Text>
    </View>
  );
}

export function Cargando({ texto }: { texto?: string }) {
  return (
    <View style={s.centro}>
      <ActivityIndicator size="large" color={colors.verde} />
      {texto ? <Text style={[type.small, { marginTop: spacing.md }]}>{texto}</Text> : null}
    </View>
  );
}

export function Vacio({ titulo, detalle, icono }: { titulo: string; detalle?: string; icono?: ReactNode }) {
  return (
    <View style={s.centro}>
      {icono}
      <Text style={[type.h3, { marginTop: spacing.md, textAlign: 'center' }]}>{titulo}</Text>
      {detalle ? (
        <Text style={[type.small, { marginTop: spacing.xs, textAlign: 'center', maxWidth: 280 }]}>{detalle}</Text>
      ) : null}
    </View>
  );
}

export function Campo({
  etiqueta,
  error,
  style,
  ...rest
}: TextInputProps & { etiqueta?: string; error?: string }) {
  return (
    <View style={{ marginBottom: spacing.lg }}>
      {etiqueta ? <Text style={s.etiqueta}>{etiqueta}</Text> : null}
      <TextInput
        placeholderTextColor={colors.textoTenue}
        style={[s.input, error ? { borderColor: colors.error } : null, style]}
        {...rest}
      />
      {error ? <Text style={s.inputError}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: 14,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
  },
  botonTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 15.5, letterSpacing: 0.3 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.blanco,
    borderWidth: 1,
    borderColor: colors.borde,
  },
  chipActivo: { backgroundColor: colors.verde, borderColor: colors.verde },
  chipTxt: { fontFamily: 'Quicksand_600SemiBold', fontSize: 13.5, color: colors.textoSuave },
  chipTxtActivo: { color: colors.blanco },
  tarjeta: {
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
    ...(shadow.soft as object),
  },
  insignia: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: radius.pill },
  insigniaTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 12 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  etiqueta: {
    fontFamily: 'Quicksand_600SemiBold',
    fontSize: 13,
    color: colors.textoSuave,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.blanco,
    borderWidth: 1.5,
    borderColor: colors.borde,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 13,
    fontFamily: 'Quicksand_500Medium',
    fontSize: 15,
    color: colors.texto,
  },
  inputError: { fontFamily: 'Quicksand_500Medium', fontSize: 12.5, color: colors.error, marginTop: 5 },
});
