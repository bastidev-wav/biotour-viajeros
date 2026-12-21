import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Estrellas } from '@/components/Estrellas';
import { GateSesion } from '@/components/GateSesion';
import { Boton, Cargando, Insignia, Tarjeta, Txt, Vacio } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { clp, estadoReserva, fechaCorta } from '@/lib/format';
import { useCargar } from '@/lib/useCargar';
import type { Reserva } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function Reservas() {
  return (
    <GateSesion titulo="Tus reservas" detalle="Inicia sesión para ver y gestionar tus solicitudes de reserva." icono="calendar-outline">
      <ReservasInner />
    </GateSesion>
  );
}

function ReservasInner() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { datos, cargando, refrescando, error, refrescar, recargar } = useCargar(() => api.reservas());
  const [resenando, setResenando] = useState<Reserva | null>(null);

  const cancelar = useCallback(
    (r: Reserva) => {
      Alert.alert('Cancelar solicitud', `¿Seguro que quieres cancelar la solicitud ${r.codigo}?`, [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, cancelar',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.cancelarReserva(r.codigo);
              await recargar();
            } catch (e) {
              Alert.alert('No se pudo', e instanceof ApiError ? e.message : 'Intenta de nuevo.');
            }
          },
        },
      ]);
    },
    [recargar],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema, paddingTop: insets.top }}>
      <View style={s.cab}>
        <Txt v="h1">Mis reservas</Txt>
        <Txt v="small">Solicitudes y estadías en el Biobío.</Txt>
      </View>

      {cargando ? (
        <Cargando />
      ) : error ? (
        <Vacio titulo="No pudimos cargar" detalle={error} icono={<Ionicons name="cloud-offline-outline" size={44} color={colors.textoTenue} />} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colors.verde} />}
          showsVerticalScrollIndicator={false}>
          {datos && datos.length > 0 ? (
            datos.map((r) => (
              <TarjetaReserva
                key={r.codigo}
                r={r}
                onCancelar={() => cancelar(r)}
                onResenar={() => setResenando(r)}
                onPagar={() => router.push({ pathname: '/pago/[codigo]', params: { codigo: r.codigo } })}
              />
            ))
          ) : (
            <View style={{ flex: 1, justifyContent: 'center' }}>
              <Vacio
                titulo="Aún no tienes reservas"
                detalle="Explora experiencias y envía tu primera solicitud. El anfitrión la confirma."
                icono={<Ionicons name="calendar-outline" size={46} color={colors.textoTenue} />}
              />
            </View>
          )}
        </ScrollView>
      )}

      <ModalResena
        reserva={resenando}
        onCerrar={() => setResenando(null)}
        onListo={async () => {
          setResenando(null);
          await recargar();
        }}
      />
    </View>
  );
}

function TarjetaReserva({
  r,
  onCancelar,
  onResenar,
  onPagar,
}: {
  r: Reserva;
  onCancelar: () => void;
  onResenar: () => void;
  onPagar: () => void;
}) {
  const est = estadoReserva(r.estado, r.estado_nombre);
  const cancelable = r.estado === 'pendiente' || r.estado === 'por_validar';
  const completada = r.estado === 'completada';
  const pagable = r.estado === 'reservada';
  return (
    <Tarjeta style={{ padding: 0, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row' }}>
        <Image
          source={r.oferta.imagen ? { uri: r.oferta.imagen } : undefined}
          style={{ width: 96, height: 96, backgroundColor: colors.cremaOsc }}
          contentFit="cover"
        />
        <View style={{ flex: 1, padding: spacing.md, gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Txt v="bodyStrong" numberOfLines={2} style={{ flex: 1, paddingRight: spacing.sm }}>
              {r.oferta.nombre ?? 'Experiencia'}
            </Txt>
            <Insignia texto={est.texto} color={est.color} fondo={est.fondo} />
          </View>
          {r.oferta.comuna ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Ionicons name="location-outline" size={13} color={colors.textoSuave} />
              <Txt v="small">{r.oferta.comuna}</Txt>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Ionicons name="calendar-outline" size={13} color={colors.textoSuave} />
            <Txt v="small">
              {fechaCorta(r.fecha_inicio)} → {fechaCorta(r.fecha_fin)} · {r.personas} pers.
            </Txt>
          </View>
          <Txt v="bodyStrong" color={colors.verde}>
            {clp(r.monto_total)}
          </Txt>
        </View>
      </View>

      <View style={s.aviso}>
        <Ionicons name="shield-checkmark-outline" size={16} color={colors.verde} />
        <Txt v="small" style={{ flex: 1 }}>
          {r.codigo}
          {r.codigo_confirmacion ? (
            <Txt v="small">
              {'  ·  palabra clave: '}
              <Txt v="bodyStrong" color={colors.texto}>{r.codigo_confirmacion}</Txt>
            </Txt>
          ) : null}
          {'\n'}Comisión BioTour $0 · el anfitrión confirma tu solicitud.
        </Txt>
      </View>

      {(cancelable || completada || pagable) && (
        <View style={s.acciones}>
          {cancelable ? (
            <Boton titulo="Cancelar solicitud" variante="contorno" onPress={onCancelar} style={{ flex: 1 }} />
          ) : null}
          {pagable ? (
            <Boton titulo="Pagar" onPress={onPagar} style={{ flex: 1 }} icono={<Ionicons name="card-outline" size={16} color={colors.blanco} />} />
          ) : null}
          {completada ? (
            <Boton titulo="Calificar" variante="secundario" onPress={onResenar} style={{ flex: 1 }} icono={<Ionicons name="star" size={16} color={colors.blanco} />} />
          ) : null}
        </View>
      )}
    </Tarjeta>
  );
}

function ModalResena({
  reserva,
  onCerrar,
  onListo,
}: {
  reserva: Reserva | null;
  onCerrar: () => void;
  onListo: () => void;
}) {
  const [estrellas, setEstrellas] = useState(5);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!reserva) return;
    setEnviando(true);
    try {
      await api.resenar(reserva.codigo, estrellas, comentario.trim());
      setComentario('');
      setEstrellas(5);
      onListo();
    } catch (e) {
      Alert.alert('No se pudo', e instanceof ApiError ? e.message : 'Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal visible={!!reserva} transparent animationType="slide" onRequestClose={onCerrar}>
      <Pressable style={s.fondoModal} onPress={onCerrar} />
      <View style={s.hoja}>
        <View style={s.agarre} />
        <Txt v="h3">Califica tu experiencia</Txt>
        <Txt v="small" style={{ marginBottom: spacing.md }}>
          {reserva?.oferta.nombre}
        </Txt>
        <View style={{ alignItems: 'center', marginVertical: spacing.md }}>
          <Estrellas valor={estrellas} tamano={38} onCambio={setEstrellas} />
        </View>
        <TextInput
          placeholder="Cuéntanos cómo te fue (opcional)"
          placeholderTextColor={colors.textoTenue}
          value={comentario}
          onChangeText={setComentario}
          multiline
          style={s.comentario}
        />
        <Boton titulo="Enviar calificación" onPress={enviar} cargando={enviando} />
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  cab: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  aviso: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.crema,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
  },
  acciones: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, paddingTop: 0 },
  fondoModal: { flex: 1, backgroundColor: colors.velo },
  hoja: {
    backgroundColor: colors.crema,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  agarre: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.cremaOsc, marginBottom: spacing.md },
  comentario: {
    minHeight: 90,
    borderWidth: 1.5,
    borderColor: colors.borde,
    borderRadius: radius.md,
    padding: spacing.md,
    fontFamily: 'Quicksand_500Medium',
    fontSize: 15,
    color: colors.texto,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
    backgroundColor: colors.blanco,
  },
});
