import { Ionicons } from '@expo/vector-icons';
import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import * as Facebook from 'expo-auth-session/providers/facebook';
import Constants from 'expo-constants';
import { Link, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import {
  Alert,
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

WebBrowser.maybeCompleteAuthSession();

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string>;

export default function Login() {
  const { login, loginSocial } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verPass, setVerPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [social, setSocial] = useState<'google' | 'facebook' | null>(null);

  useEffect(() => {
    GoogleSignin.configure({ webClientId: extra.googleWebClientId || undefined });
  }, []);

  const [fbReq, fbResp, fbPrompt] = Facebook.useAuthRequest({
    clientId: extra.facebookAppId || '',
  });

  function volver() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  async function entrarSocial(proveedor: 'google' | 'facebook', token?: string) {
    if (!token) {
      setError('No recibimos el token de ' + proveedor + '.');
      setSocial(null);
      return;
    }
    try {
      await loginSocial(proveedor, token);
      volver();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo iniciar con ' + proveedor + '.');
    } finally {
      setSocial(null);
    }
  }

  useEffect(() => {
    if (!fbResp) return;
    if (fbResp.type === 'success') {
      const tok = fbResp.authentication?.accessToken ?? (fbResp.params?.access_token as string | undefined);
      void entrarSocial('facebook', tok);
    } else if (fbResp.type === 'error') {
      setSocial(null);
      setError('No se pudo iniciar con Facebook.');
    } else if (fbResp.type === 'dismiss' || fbResp.type === 'cancel') {
      setSocial(null);
    }
  }, [fbResp]);

  async function entrar() {
    setError(null);
    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }
    setCargando(true);
    try {
      await login(email.trim(), password);
      volver();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  }

  async function conGoogle() {
    setError(null);
    setSocial('google');
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const resp = await GoogleSignin.signIn();
      if (isSuccessResponse(resp)) {
        await entrarSocial('google', resp.data?.idToken ?? undefined);
      } else {
        setSocial(null);
      }
    } catch (e) {
      setSocial(null);
      if (isErrorWithCode(e) && (e.code === statusCodes.SIGN_IN_CANCELLED || e.code === statusCodes.IN_PROGRESS)) {
        return;
      }
      setError('No se pudo iniciar con Google.');
    }
  }

  function conFacebook() {
    if (!fbReq || !extra.facebookAppId) {
      Alert.alert('Falta configurar', 'Agrega el App ID de Facebook en app.json (expo.extra.facebookAppId).');
      return;
    }
    setError(null);
    setSocial('facebook');
    void fbPrompt();
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={[s.hero, { paddingTop: insets.top + spacing.md }]}>
            <Pressable onPress={volver} hitSlop={10} style={s.cerrar}>
              <Ionicons name="close" size={24} color={colors.crema} />
            </Pressable>
            <View style={s.marca}>
              <Ionicons name="leaf" size={26} color={colors.lima} />
              <Txt v="h1" color={colors.crema} style={s.marcaTxt}>
                Bio<Txt v="h1" color={colors.lima} style={s.marcaTxt}>Tour</Txt>
              </Txt>
            </View>
            <Txt v="script" color={colors.lima} style={{ fontSize: 26 }}>
              Vive el Biobío, de verdad
            </Txt>
            <Txt v="small" color="#dfe6cf" style={{ marginTop: 4 }}>
              Turismo con dueño local, sin comisiones.
            </Txt>
          </View>

          <View style={s.form}>
            <Txt v="h2">Hola de nuevo 👋</Txt>
            <Txt v="small" style={{ marginBottom: spacing.xl }}>
              Ingresa para reservar tus próximas experiencias.
            </Txt>

            {error ? (
              <View style={s.alerta}>
                <Ionicons name="alert-circle" size={18} color={colors.error} />
                <Txt v="small" color={colors.error} style={{ flex: 1 }}>
                  {error}
                </Txt>
              </View>
            ) : null}

            <Pressable style={[s.social, s.google]} onPress={conGoogle} disabled={!!social}>
              <Ionicons name="logo-google" size={19} color="#ea4335" />
              <Txt v="bodyStrong" color={colors.texto}>
                {social === 'google' ? 'Conectando…' : 'Continuar con Google'}
              </Txt>
            </Pressable>
            <Pressable style={[s.social, s.facebook]} onPress={conFacebook} disabled={!!social}>
              <Ionicons name="logo-facebook" size={20} color={colors.blanco} />
              <Txt v="bodyStrong" color={colors.blanco}>
                {social === 'facebook' ? 'Conectando…' : 'Continuar con Facebook'}
              </Txt>
            </Pressable>

            <View style={s.divisor}>
              <View style={s.linea} />
              <Txt v="small">o con tu correo</Txt>
              <View style={s.linea} />
            </View>

            <Campo
              etiqueta="Correo"
              placeholder="tucorreo@ejemplo.cl"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              value={email}
              onChangeText={setEmail}
            />
            <View>
              <Campo
                etiqueta="Contraseña"
                placeholder="Tu contraseña"
                secureTextEntry={!verPass}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable onPress={() => setVerPass((v) => !v)} style={s.ojo} hitSlop={8}>
                <Ionicons name={verPass ? 'eye-off' : 'eye'} size={20} color={colors.textoSuave} />
              </Pressable>
            </View>

            <Boton titulo="Ingresar" onPress={entrar} cargando={cargando} />

            <View style={s.pie}>
              <Txt v="small">¿Aún no tienes cuenta? </Txt>
              <Link href="/(auth)/registro" asChild>
                <Pressable hitSlop={6}>
                  <Txt v="bodyStrong" color={colors.naranja}>
                    Crea una gratis
                  </Txt>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  hero: {
    backgroundColor: colors.verde,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  cerrar: { alignSelf: 'flex-end', width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  marca: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 2 },
  marcaTxt: { fontSize: 34, lineHeight: 40 },
  form: { padding: spacing.xl, paddingTop: spacing.xl },
  alerta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#f7e2dd',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  social: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: 13,
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  google: { backgroundColor: colors.blanco, borderWidth: 1, borderColor: colors.borde },
  facebook: { backgroundColor: '#1877f2' },
  divisor: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: spacing.lg },
  linea: { flex: 1, height: 1, backgroundColor: colors.borde },
  ojo: { position: 'absolute', right: spacing.md, top: 34 },
  pie: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: spacing.xl },
});
