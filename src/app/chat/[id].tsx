import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Txt } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { hora } from '@/lib/format';
import type { Mensaje } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

type ImgAdjunta = { uri: string; tipo?: string; nombre?: string };

export default function Chat() {
  const { id, titular } = useLocalSearchParams<{ id: string; titular?: string }>();
  const convId = Number(id);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [cargando, setCargando] = useState(true);
  const [texto, setTexto] = useState('');
  const [imagen, setImagen] = useState<ImgAdjunta | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [kb, setKb] = useState(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const cargar = useCallback(async () => {
    try {
      const hilo = await api.conversacion(convId);
      setMensajes(hilo.mensajes);
    } catch {
    } finally {
      setCargando(false);
    }
  }, [convId]);

  useEffect(() => {
    if (titular) navigation.setOptions({ title: titular });
  }, [titular, navigation]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const s1 = Keyboard.addListener(showEvt, (e) => setKb(e.endCoordinates.height));
    const s2 = Keyboard.addListener(hideEvt, () => setKb(0));
    return () => {
      s1.remove();
      s2.remove();
    };
  }, []);

  useEffect(() => {
    if (kb > 0) scroll.current?.scrollToEnd({ animated: true });
  }, [kb]);

  async function adjuntar() {
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) {
        Alert.alert('Permiso necesario', 'Autoriza el acceso a tus fotos para adjuntar una imagen.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (res.canceled || !res.assets?.length) return;
      const a = res.assets[0];
      setImagen({ uri: a.uri, tipo: a.mimeType ?? 'image/jpeg', nombre: a.fileName ?? 'foto.jpg' });
    } catch {
      Alert.alert(
        'Adjuntar no disponible',
        'Vuelve a compilar la app (eas build) para activar el adjuntar fotos.',
      );
    }
  }

  async function enviar() {
    const cuerpo = texto.trim();
    if ((!cuerpo && !imagen) || enviando) return;
    setEnviando(true);
    const img = imagen;
    setTexto('');
    setImagen(null);
    const temp: Mensaje = {
      id: Date.now(),
      cuerpo,
      adjunto: img?.uri ?? null,
      mio: true,
      autor: 'Tú',
      leido: false,
      creado_en: new Date().toISOString(),
    };
    setMensajes((m) => [...m, temp]);
    try {
      await api.enviarMensaje(convId, cuerpo, img);
      await cargar();
    } catch (e) {
      setMensajes((m) => m.filter((x) => x.id !== temp.id));
      setTexto(cuerpo);
      setImagen(img);
      Alert.alert('No se pudo enviar', e instanceof ApiError ? e.message : 'Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  const puedeEnviar = (!!texto.trim() || !!imagen) && !enviando;

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema, paddingBottom: kb }}>
      <Stack.Screen options={{ title: titular ?? 'Conversación' }} />

      {cargando ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.verde} />
        </View>
      ) : (
        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {mensajes.length === 0 ? (
            <View style={s.intro}>
              <Ionicons name="lock-closed" size={16} color={colors.textoSuave} />
              <Txt v="small" style={{ textAlign: 'center' }}>
                Conversación privada dentro de BioTour. Escribe tu primer mensaje al anfitrión.
              </Txt>
            </View>
          ) : (
            mensajes.map((m) => <Burbuja key={m.id} m={m} />)
          )}
        </ScrollView>
      )}

      <View style={[s.barra, { paddingBottom: kb > 0 ? spacing.sm : Math.max(insets.bottom, spacing.sm) }]}>
        {imagen ? (
          <View style={s.previewWrap}>
            <Image source={{ uri: imagen.uri }} style={s.preview} contentFit="cover" />
            <Pressable onPress={() => setImagen(null)} style={s.quitar} hitSlop={8}>
              <Ionicons name="close" size={14} color={colors.blanco} />
            </Pressable>
          </View>
        ) : null}

        <View style={s.fila}>
          <Pressable onPress={adjuntar} style={s.adjBtn} disabled={enviando} hitSlop={6}>
            <Ionicons name="image-outline" size={23} color={colors.verde} />
          </Pressable>
          <TextInput
            placeholder="Escribe un mensaje…"
            placeholderTextColor={colors.textoTenue}
            value={texto}
            onChangeText={setTexto}
            multiline
            style={s.input}
          />
          <Pressable onPress={enviar} disabled={!puedeEnviar} style={[s.enviar, !puedeEnviar && { opacity: 0.5 }]}>
            {enviando ? (
              <ActivityIndicator size="small" color={colors.blanco} />
            ) : (
              <Ionicons name="send" size={19} color={colors.blanco} />
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function Burbuja({ m }: { m: Mensaje }) {
  return (
    <View style={[s.burbWrap, m.mio ? { alignItems: 'flex-end' } : { alignItems: 'flex-start' }]}>
      <View style={[s.burbuja, m.mio ? s.mia : s.suya]}>
        {m.adjunto ? (
          <Image source={{ uri: m.adjunto }} style={s.adjunto} contentFit="cover" />
        ) : null}
        {m.cuerpo ? (
          <Txt v="body" color={m.mio ? colors.blanco : colors.texto}>
            {m.cuerpo}
          </Txt>
        ) : null}
        <Txt v="small" color={m.mio ? '#dce7d2' : colors.textoTenue} style={s.horaTxt}>
          {hora(m.creado_en)}
        </Txt>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  intro: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.cremaOsc,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginTop: spacing.xl,
  },
  burbWrap: { width: '100%' },
  burbuja: { maxWidth: '82%', padding: spacing.md, borderRadius: radius.lg },
  mia: { backgroundColor: colors.verde, borderBottomRightRadius: 4 },
  suya: { backgroundColor: colors.blanco, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.bordeSuave },
  adjunto: { width: 200, height: 150, borderRadius: radius.sm, marginBottom: 6, backgroundColor: colors.cremaOsc },
  horaTxt: { fontSize: 10.5, alignSelf: 'flex-end', marginTop: 3 },
  barra: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    backgroundColor: colors.blanco,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
  },
  fila: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  previewWrap: { width: 72, height: 72, marginBottom: spacing.sm, marginLeft: 44 + spacing.sm },
  preview: { width: 72, height: 72, borderRadius: radius.sm, backgroundColor: colors.cremaOsc },
  quitar: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.amanecer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.crema,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    backgroundColor: colors.crema,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    fontFamily: 'Quicksand_500Medium',
    fontSize: 15,
    color: colors.texto,
  },
  enviar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.verde,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
