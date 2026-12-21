import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GateSesion } from '@/components/GateSesion';
import { Boton, Campo, Cargando, Tarjeta, Txt, Vacio } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useCargar } from '@/lib/useCargar';
import type { PerfilViajero } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function Perfil() {
  return (
    <GateSesion titulo="Tu perfil" detalle="Inicia sesión para ver tu perfil, tus reservas y tus favoritos." icono="person-outline">
      <PerfilInner />
    </GateSesion>
  );
}

function PerfilInner() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { usuario, logout, refrescarUsuario } = useAuth();
  const { t, idioma, setIdioma } = useI18n();
  const { datos, cargando, refrescando, error, refrescar, recargar } = useCargar(() => api.perfil());
  const [editando, setEditando] = useState(false);

  function cerrar() {
    Alert.alert('Cerrar sesión', '¿Quieres salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: () => logout() },
    ]);
  }

  const st = datos?.stats;

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colors.verde} />}
        showsVerticalScrollIndicator={false}>
        <View style={[s.hero, { paddingTop: insets.top + spacing.lg }]}>
          <View style={s.avatar}>
            {usuario?.avatar ? (
              <Image source={{ uri: usuario.avatar }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
            ) : (
              <Ionicons name="person" size={36} color={colors.verde} />
            )}
          </View>
          <Txt v="h2" color={colors.crema} style={{ marginTop: spacing.sm }}>
            {usuario?.nombre} {usuario?.apellidos}
          </Txt>
          <Txt v="small" color="#dfe6cf">
            {usuario?.email}
          </Txt>
        </View>

        {cargando ? (
          <View style={{ height: 260 }}>
            <Cargando />
          </View>
        ) : error ? (
          <Vacio titulo="No pudimos cargar" detalle={error} />
        ) : (
          <View style={{ padding: spacing.lg, gap: spacing.lg }}>
            {st ? (
              <View style={s.statsFila}>
                <Stat n={st.reservas.total} t="Reservas" />
                <Stat n={st.reservas.confirmadas} t="Confirmadas" />
                <Stat n={st.favoritos} t="Favoritos" />
              </View>
            ) : null}

            <Tarjeta style={{ padding: 0 }}>
              <Item icono="heart-outline" texto={t('perfil_favoritos')} onPress={() => router.push('/favoritos')} />
              <Item icono="calendar-outline" texto={t('perfil_reservas')} onPress={() => router.push('/(tabs)/reservas')} />
              <Item
                icono="chatbubbles-outline"
                texto={t('perfil_mensajes')}
                badge={st?.mensajes_no_leidos}
                onPress={() => router.push('/mensajes')}
              />
              <Item icono="create-outline" texto={t('perfil_editar')} onPress={() => setEditando(true)} ultimo />
            </Tarjeta>

            <Tarjeta style={{ padding: 0 }}>
              <Item icono="newspaper-outline" texto={t('perfil_blog')} onPress={() => router.push({ pathname: '/contenido/[tipo]', params: { tipo: 'blog' } })} />
              <Item icono="trail-sign-outline" texto={t('perfil_rutas')} onPress={() => router.push({ pathname: '/contenido/[tipo]', params: { tipo: 'ruta' } })} />
              <Item icono="calendar-number-outline" texto={t('perfil_eventos')} onPress={() => router.push({ pathname: '/contenido/[tipo]', params: { tipo: 'evento' } })} ultimo />
            </Tarjeta>

            <Tarjeta>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="language-outline" size={21} color={colors.verde} />
                <Txt v="bodyStrong" style={{ flex: 1, marginLeft: spacing.md }}>
                  {t('perfil_idioma')}
                </Txt>
                <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                  <Pressable onPress={() => setIdioma('es')} style={[s.idiomaChip, idioma === 'es' && s.idiomaOn]}>
                    <Txt v="small" color={idioma === 'es' ? colors.blanco : colors.texto}>
                      ES
                    </Txt>
                  </Pressable>
                  <Pressable onPress={() => setIdioma('en')} style={[s.idiomaChip, idioma === 'en' && s.idiomaOn]}>
                    <Txt v="small" color={idioma === 'en' ? colors.blanco : colors.texto}>
                      EN
                    </Txt>
                  </Pressable>
                </View>
              </View>
            </Tarjeta>

            <Tarjeta style={{ padding: 0 }}>
              <Item icono="shield-checkmark-outline" texto={t('perfil_sincomision')} onPress={undefined} />
              <Item icono="log-out-outline" texto={t('perfil_cerrar')} onPress={cerrar} color={colors.error} ultimo />
            </Tarjeta>

            <Txt v="small" style={{ textAlign: 'center', marginTop: spacing.sm }}>
              {t('perfil_slogan')}
            </Txt>
          </View>
        )}
      </ScrollView>

      <ModalEditar
        visible={editando}
        perfil={datos}
        onCerrar={() => setEditando(false)}
        onListo={async () => {
          setEditando(false);
          await Promise.all([recargar(), refrescarUsuario()]);
        }}
      />
    </View>
  );
}

function Stat({ n, t }: { n: number; t: string }) {
  return (
    <View style={s.stat}>
      <Txt v="h2" color={colors.verde}>
        {n}
      </Txt>
      <Txt v="small">{t}</Txt>
    </View>
  );
}

function Item({
  icono,
  texto,
  onPress,
  color,
  badge,
  ultimo,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  onPress?: () => void;
  color?: string;
  badge?: number;
  ultimo?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[s.item, !ultimo && { borderBottomWidth: 1, borderBottomColor: colors.bordeSuave }]}>
      <Ionicons name={icono} size={21} color={color ?? colors.verde} />
      <Txt v="bodyStrong" color={color ?? colors.texto} style={{ flex: 1 }}>
        {texto}
      </Txt>
      {badge && badge > 0 ? (
        <View style={s.badge}>
          <Txt v="small" color={colors.blanco} style={{ fontFamily: 'Quicksand_700Bold', fontSize: 11 }}>
            {badge}
          </Txt>
        </View>
      ) : null}
      {onPress ? <Ionicons name="chevron-forward" size={18} color={colors.textoTenue} /> : null}
    </Pressable>
  );
}

function ModalEditar({
  visible,
  perfil,
  onCerrar,
  onListo,
}: {
  visible: boolean;
  perfil: PerfilViajero | null;
  onCerrar: () => void;
  onListo: () => void;
}) {
  const u = perfil?.usuario;
  const [f, setF] = useState({
    nombre: '',
    apellidos: '',
    telefono: '',
    ciudad: '',
    pais: '',
    recibir_novedades: false,
  });
  const [listo, setListo] = useState(false);
  const [guardando, setGuardando] = useState(false);

  if (visible && !listo && u) {
    setF({
      nombre: u.nombre ?? '',
      apellidos: u.apellidos ?? '',
      telefono: u.telefono ?? '',
      ciudad: u.ciudad ?? '',
      pais: u.pais ?? '',
      recibir_novedades: !!u.recibir_novedades,
    });
    setListo(true);
  }

  async function guardar() {
    setGuardando(true);
    try {
      await api.actualizarPerfil(f);
      setListo(false);
      onListo();
    } catch (e) {
      Alert.alert('No se pudo', e instanceof ApiError ? e.message : 'Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={() => { setListo(false); onCerrar(); }}>
      <Pressable style={s.fondoModal} onPress={() => { setListo(false); onCerrar(); }} />
      <View style={s.hoja}>
        <View style={s.agarre} />
        <Txt v="h3" style={{ marginBottom: spacing.md }}>
          Editar perfil
        </Txt>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Campo etiqueta="Nombre" value={f.nombre} onChangeText={set('nombre')} />
          <Campo etiqueta="Apellidos" value={f.apellidos} onChangeText={set('apellidos')} />
          <Campo etiqueta="Teléfono" value={f.telefono} onChangeText={set('telefono')} keyboardType="phone-pad" />
          <Campo etiqueta="Ciudad" value={f.ciudad} onChangeText={set('ciudad')} />
          <Campo etiqueta="País" value={f.pais} onChangeText={set('pais')} />
          <View style={s.switchFila}>
            <Txt v="bodyStrong" style={{ flex: 1 }}>
              Recibir novedades
            </Txt>
            <Switch
              value={f.recibir_novedades}
              onValueChange={(v) => setF((x) => ({ ...x, recibir_novedades: v }))}
              trackColor={{ true: colors.verde, false: colors.cremaOsc }}
              thumbColor={colors.blanco}
            />
          </View>
          <Boton titulo="Guardar cambios" onPress={guardar} cargando={guardando} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  hero: {
    backgroundColor: colors.verde,
    alignItems: 'center',
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.crema,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.lima,
  },
  statsFila: { flexDirection: 'row', gap: spacing.md },
  stat: {
    flex: 1,
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: colors.amanecer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fondoModal: { flex: 1, backgroundColor: colors.velo },
  hoja: {
    maxHeight: '85%',
    backgroundColor: colors.crema,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
  },
  agarre: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.cremaOsc, marginBottom: spacing.md },
  switchFila: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xl },
  idiomaChip: {
    minWidth: 42,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    alignItems: 'center',
    backgroundColor: colors.cremaOsc,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  idiomaOn: { backgroundColor: colors.verde, borderColor: colors.verde },
});
