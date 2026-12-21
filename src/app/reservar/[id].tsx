import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GateSesion } from '@/components/GateSesion';
import { Boton, Tarjeta, Txt, Vacio } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { clp, fechaCorta, noches as calcNoches, precioUnidad } from '@/lib/format';
import { notificar } from '@/lib/notificaciones';
import { useCargar } from '@/lib/useCargar';
import type { Reserva } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function masDias(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export default function Reservar() {
  return (
    <GateSesion titulo="Inicia sesión para reservar" detalle="Necesitas una cuenta para enviar tu solicitud de reserva.">
      <ReservarInner />
    </GateSesion>
  );
}

function ReservarInner() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ofertaId = Number(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { datos: oferta, cargando, error } = useCargar(() => api.oferta(ofertaId), [ofertaId]);

  const hoy = new Date();
  const [inicio, setInicio] = useState<Date>(masDias(hoy, 1));
  const [fin, setFin] = useState<Date>(masDias(hoy, 2));
  const [personas, setPersonas] = useState(1);
  const [picker, setPicker] = useState<'inicio' | 'fin' | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [confirmada, setConfirmada] = useState<{ reserva: Reserva | null; mensaje: string } | null>(null);

  const noches = calcNoches(iso(inicio), iso(fin));
  const porPersona = oferta?.unidad_precio === 'persona';
  const total = oferta ? (porPersona ? oferta.precio * personas * noches : oferta.precio * noches) : 0;
  const capacidad = oferta?.capacidad ?? 1;

  function onFecha(event: unknown, date?: Date) {
    const campo = picker;
    if (Platform.OS === 'android') setPicker(null);
    if (!date || !campo) return;
    if (campo === 'inicio') {
      setInicio(date);
      if (fin <= date) setFin(masDias(date, 1));
    } else {
      setFin(date <= inicio ? masDias(inicio, 1) : date);
    }
  }

  async function solicitar() {
    if (!oferta) return;
    setErrMsg(null);
    setEnviando(true);
    try {
      const res = await api.crearReserva({
        oferta_id: oferta.id,
        fecha_inicio: iso(inicio),
        fecha_fin: iso(fin),
        personas,
      });
      setConfirmada({ reserva: res.reserva, mensaje: res.mensaje });
      void notificar(
        'Solicitud enviada 🌿',
        `${oferta.nombre}: el anfitrión revisará tu reserva${res.reserva?.codigo ? ` (${res.reserva.codigo})` : ''}.`,
      );
    } catch (e) {
      setErrMsg(e instanceof ApiError ? e.message : 'No se pudo enviar la solicitud.');
    } finally {
      setEnviando(false);
    }
  }

  if (cargando) {
    return (
      <View style={s.cont}>
        <ActivityIndicator size="large" color={colors.verde} style={{ marginTop: spacing.xxxl }} />
      </View>
    );
  }
  if (error || !oferta) {
    return (
      <View style={s.cont}>
        <Vacio titulo="No encontramos la experiencia" detalle={error ?? undefined} />
      </View>
    );
  }

  if (confirmada) {
    return (
      <View style={s.cont}>
        <Stack.Screen options={{ title: 'Solicitud enviada', headerLeft: () => null, gestureEnabled: false }} />
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: insets.bottom + spacing.xl }}>
          <View style={s.exitoIcono}>
            <Ionicons name="checkmark-circle" size={72} color={colors.verde} />
          </View>
          <Txt v="h2" style={{ textAlign: 'center' }}>
            ¡Solicitud enviada!
          </Txt>
          <Txt v="body" color={colors.textoSuave} style={{ textAlign: 'center', marginTop: spacing.sm }}>
            {confirmada.mensaje}
          </Txt>

          {confirmada.reserva ? (
            <Tarjeta style={{ marginTop: spacing.xl, gap: spacing.sm }}>
              <FilaDato etiqueta="Código" valor={confirmada.reserva.codigo} fuerte />
              {confirmada.reserva.codigo_confirmacion ? (
                <FilaDato etiqueta="Palabra clave" valor={confirmada.reserva.codigo_confirmacion} fuerte />
              ) : null}
              <FilaDato etiqueta="Fechas" valor={`${fechaCorta(iso(inicio))} → ${fechaCorta(iso(fin))}`} />
              <FilaDato etiqueta="Personas" valor={String(personas)} />
              <View style={s.sep} />
              <FilaDato etiqueta="Total estimado" valor={clp(confirmada.reserva.monto_total)} fuerte />
            </Tarjeta>
          ) : null}

          <View style={s.avisoBox}>
            <Ionicons name="information-circle-outline" size={20} color={colors.teal} />
            <Txt v="small" style={{ flex: 1 }}>
              El anfitrión revisará tu solicitud. No pagas ahora: cuando la apruebe, recibirás el plazo y los datos
              para coordinar el pago. Comisión BioTour $0.
            </Txt>
          </View>

          <Boton titulo="Ver mis reservas" onPress={() => router.replace('/(tabs)/reservas')} style={{ marginTop: spacing.xl }} />
          <Boton titulo="Volver al inicio" variante="texto" onPress={() => router.replace('/(tabs)')} />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={s.cont}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <Tarjeta style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center', padding: spacing.md }}>
          <Image
            source={oferta.imagen ? { uri: oferta.imagen } : undefined}
            style={{ width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.cremaOsc }}
            contentFit="cover"
          />
          <View style={{ flex: 1 }}>
            <Txt v="bodyStrong" numberOfLines={2}>
              {oferta.nombre}
            </Txt>
            {oferta.comuna ? <Txt v="small">{oferta.comuna}</Txt> : null}
            <Txt v="bodyStrong" color={colors.verde} style={{ marginTop: 2 }}>
              {clp(oferta.precio)} <Txt v="small">{precioUnidad(oferta.unidad_precio)}</Txt>
            </Txt>
          </View>
        </Tarjeta>

        <Txt v="h3" style={s.secTitulo}>
          ¿Cuándo?
        </Txt>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <SelectorFecha etiqueta="Entrada" valor={fechaCorta(iso(inicio))} onPress={() => setPicker('inicio')} />
          <SelectorFecha etiqueta="Salida" valor={fechaCorta(iso(fin))} onPress={() => setPicker('fin')} />
        </View>
        <Txt v="small" style={{ marginTop: spacing.sm }}>
          {noches} noche{noches === 1 ? '' : 's'}
        </Txt>

        <Txt v="h3" style={s.secTitulo}>
          ¿Cuántas personas?
        </Txt>
        <View style={s.stepper}>
          <Txt v="body" style={{ flex: 1 }}>
            Huéspedes <Txt v="small">(máx. {capacidad})</Txt>
          </Txt>
          <Pressable onPress={() => setPersonas((p) => Math.max(1, p - 1))} style={s.pasoBtn}>
            <Ionicons name="remove" size={20} color={colors.verde} />
          </Pressable>
          <Txt v="h3" style={{ minWidth: 28, textAlign: 'center' }}>
            {personas}
          </Txt>
          <Pressable onPress={() => setPersonas((p) => Math.min(capacidad, p + 1))} style={s.pasoBtn}>
            <Ionicons name="add" size={20} color={colors.verde} />
          </Pressable>
        </View>

        <Tarjeta style={{ marginTop: spacing.xl, gap: spacing.sm }}>
          <FilaDato
            etiqueta={`${clp(oferta.precio)} × ${noches} noche${noches === 1 ? '' : 's'}${porPersona ? ` × ${personas} pers.` : ''}`}
            valor={clp(total)}
          />
          <FilaDato etiqueta="Comisión BioTour" valor="$0" />
          <View style={s.sep} />
          <FilaDato etiqueta="Total" valor={clp(total)} fuerte />
        </Tarjeta>

        <View style={s.avisoBox}>
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.verde} />
          <Txt v="small" style={{ flex: 1 }}>
            No pagas al reservar. Envías una solicitud y el anfitrión la confirma con un código y una palabra clave.
          </Txt>
        </View>

        {errMsg ? (
          <View style={[s.avisoBox, { backgroundColor: '#f7e2dd' }]}>
            <Ionicons name="alert-circle" size={20} color={colors.error} />
            <Txt v="small" color={colors.error} style={{ flex: 1 }}>
              {errMsg}
            </Txt>
          </View>
        ) : null}
      </ScrollView>

      <View style={[s.barra, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <View style={{ flex: 1 }}>
          <Txt v="small">Total</Txt>
          <Txt v="h3" color={colors.verde}>
            {clp(total)}
          </Txt>
        </View>
        <Boton titulo="Solicitar reserva" onPress={solicitar} cargando={enviando} style={{ flex: 1.5 }} />
      </View>

      {picker ? (
        <DateTimePicker
          value={picker === 'inicio' ? inicio : fin}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={picker === 'inicio' ? hoy : masDias(inicio, 1)}
          onChange={onFecha}
        />
      ) : null}
    </View>
  );
}

function SelectorFecha({ etiqueta, valor, onPress }: { etiqueta: string; valor: string; onPress: () => void }) {
  return (
    <Pressable style={s.selFecha} onPress={onPress}>
      <Txt v="small">{etiqueta}</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
        <Ionicons name="calendar-outline" size={16} color={colors.verde} />
        <Txt v="bodyStrong">{valor}</Txt>
      </View>
    </Pressable>
  );
}

function FilaDato({ etiqueta, valor, fuerte }: { etiqueta: string; valor: string; fuerte?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
      <Txt v={fuerte ? 'bodyStrong' : 'small'} style={{ flex: 1 }}>
        {etiqueta}
      </Txt>
      <Txt v={fuerte ? 'h3' : 'bodyStrong'} color={fuerte ? colors.verde : colors.texto}>
        {valor}
      </Txt>
    </View>
  );
}

const s = StyleSheet.create({
  cont: { flex: 1, backgroundColor: colors.crema },
  secTitulo: { marginTop: spacing.xl, marginBottom: spacing.md },
  selFecha: {
    flex: 1,
    backgroundColor: colors.blanco,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.borde,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.blanco,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  pasoBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: colors.verde,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sep: { height: 1, backgroundColor: colors.bordeSuave, marginVertical: 2 },
  avisoBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.cremaOsc,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  exitoIcono: { alignItems: 'center', marginVertical: spacing.xl },
  barra: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.blanco,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
  },
});
