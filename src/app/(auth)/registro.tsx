import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Boton, Campo, Txt } from '@/components/ui';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function Registro() {
  const { registro } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [f, setF] = useState({ nombre: '', apellidos: '', email: '', password: '', telefono: '' });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  async function crear() {
    setError(null);
    setErrores({});
    if (!f.nombre.trim() || !f.apellidos.trim() || !f.email.trim() || !f.password) {
      setError('Completa nombre, apellidos, correo y contraseña.');
      return;
    }
    if (f.password.length < 8) {
      setErrores({ password: 'Mínimo 8 caracteres.' });
      return;
    }
    setCargando(true);
    try {
      await registro({
        nombre: f.nombre.trim(),
        apellidos: f.apellidos.trim(),
        email: f.email.trim(),
        password: f.password,
        telefono: f.telefono.trim() || undefined,
      });
      router.replace('/(tabs)');
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.detalles) setErrores(e.detalles);
        setError(e.message);
      } else {
        setError('No se pudo crear la cuenta.');
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={[s.top, { paddingTop: insets.top + spacing.md }]}>
            <Pressable onPress={() => router.back()} hitSlop={10} style={s.volver}>
              <Ionicons name="chevron-back" size={24} color={colors.verde} />
            </Pressable>
            <Txt v="h1" style={{ marginTop: spacing.md }}>
              Crea tu cuenta
            </Txt>
            <Txt v="small" style={{ marginTop: 2 }}>
              Es gratis y te toma menos de un minuto.
            </Txt>
          </View>

          <View style={s.form}>
            {error ? (
              <View style={s.alerta}>
                <Ionicons name="alert-circle" size={18} color={colors.error} />
                <Txt v="small" color={colors.error} style={{ flex: 1 }}>
                  {error}
                </Txt>
              </View>
            ) : null}

            <Campo etiqueta="Nombre" placeholder="Camila" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} />
            <Campo etiqueta="Apellidos" placeholder="Rivas Soto" value={f.apellidos} onChangeText={set('apellidos')} error={errores.apellidos} />
            <Campo
              etiqueta="Correo"
              placeholder="tucorreo@ejemplo.cl"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              value={f.email}
              onChangeText={set('email')}
              error={errores.email}
            />
            <Campo
              etiqueta="Contraseña"
              placeholder="Mínimo 8 caracteres"
              secureTextEntry
              value={f.password}
              onChangeText={set('password')}
              error={errores.password}
            />
            <Campo
              etiqueta="Teléfono (opcional)"
              placeholder="+56 9 1234 5678"
              keyboardType="phone-pad"
              value={f.telefono}
              onChangeText={set('telefono')}
              error={errores.telefono}
            />

            <Boton titulo="Crear cuenta" onPress={crear} cargando={cargando} />
            <Txt v="small" style={{ textAlign: 'center', marginTop: spacing.md }}>
              Al registrarte aceptas los términos y la política de privacidad de BioTour.
            </Txt>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  top: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
  volver: { width: 40, height: 40, justifyContent: 'center', marginLeft: -8 },
  form: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl },
  alerta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#f7e2dd',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
});
