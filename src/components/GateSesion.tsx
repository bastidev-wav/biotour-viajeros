import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ReactNode, useCallback } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Boton, Txt } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/tokens';

export function useProtegido() {
  const { autenticado } = useAuth();
  const router = useRouter();

  const pedir = useCallback(
    (mensaje = 'Inicia sesión para continuar.') => {
      if (autenticado) return true;
      Alert.alert('Necesitas una cuenta', mensaje, [
        { text: 'Ahora no', style: 'cancel' },
        { text: 'Iniciar sesión', onPress: () => router.push('/(auth)/login') },
      ]);
      return false;
    },
    [autenticado, router],
  );

  return { autenticado, pedir };
}

export function GateSesion({
  children,
  titulo = 'Inicia sesión',
  detalle = 'Crea tu cuenta o ingresa para ver esta sección.',
  icono = 'lock-closed-outline',
}: {
  children: ReactNode;
  titulo?: string;
  detalle?: string;
  icono?: keyof typeof Ionicons.glyphMap;
}) {
  const { autenticado } = useAuth();
  const router = useRouter();

  if (autenticado) return <>{children}</>;

  return (
    <View style={s.cont}>
      <View style={s.circulo}>
        <Ionicons name={icono} size={40} color={colors.verde} />
      </View>
      <Txt v="h2" style={{ textAlign: 'center', marginTop: spacing.lg }}>
        {titulo}
      </Txt>
      <Txt v="body" color={colors.textoSuave} style={{ textAlign: 'center', marginTop: spacing.sm, maxWidth: 300 }}>
        {detalle}
      </Txt>
      <Boton titulo="Iniciar sesión" onPress={() => router.push('/(auth)/login')} style={{ marginTop: spacing.xl, alignSelf: 'stretch' }} />
      <Boton titulo="Crear cuenta gratis" variante="contorno" onPress={() => router.push('/(auth)/registro')} style={{ marginTop: spacing.md, alignSelf: 'stretch' }} />
      <Boton titulo="Seguir explorando" variante="texto" onPress={() => router.replace('/(tabs)')} />
    </View>
  );
}

const s = StyleSheet.create({
  cont: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.crema },
  circulo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.cremaOsc,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
