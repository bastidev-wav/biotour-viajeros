import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GateSesion } from '@/components/GateSesion';
import { Boton, Tarjeta, Txt, Vacio } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { useCarrito } from '@/lib/carrito';
import { clp, fechaCorta, noches as calcNoches, precioUnidad } from '@/lib/format';
import { notificar } from '@/lib/notificaciones';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function masDias(base: Date, n: number): Date {
  const x = new Date(base);
  x.setDate(x.getDate() + n);
  return x;
}
function totalItem(precio: number, porPersona: boolean, personas: number, n: number): number {
  return porPersona ? precio * personas * n : precio * n;
}

export default function Carrito() {
  return (
    <GateSesion titulo="Inicia sesión para reservar" detalle="Necesitas una cuenta para enviar tus solicitudes de reserva.">
      <CarritoInner />
    </GateSesion>
  );
}

function CarritoInner() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, actualizar, quitar, limpiar } = useCarrito();
  const [picker, setPicker] = useState<{ id: number; campo: 'inicio' | 'fin' } | null>(null);
  const [enviando, setEnviando] = useState(false);

  const totalGeneral = items.reduce((acc, it) => {
    const n = calcNoches(it.fecha_inicio, it.fecha_fin);
    return acc + totalItem(it.oferta.precio, it.oferta.unidad_precio === 'persona', it.personas, n);
  }, 0);

  function onFecha(_event: unknown, date?: Date) {
    const actual = picker;
    if (Platform.OS === 'android') setPicker(null);
    if (!date || !actual) return;
    const it = items.find((x) => x.oferta.id === actual.id);
    if (!it) return;
    if (actual.campo === 'inicio') {
      const nuevoInicio = iso(date);
      const patch: { fecha_inicio: string; fecha_fin?: string } = { fecha_inicio: nuevoInicio };
      if (it.fecha_fin <= nuevoInicio) patch.fecha_fin = iso(masDias(date, 1));
      actualizar(it.oferta.id, patch);
    } else {
      const finIso = date <= new Date(it.fecha_inicio) ? iso(masDias(new Date(it.fecha_inicio), 1)) : iso(date);
      actualizar(it.oferta.id, { fecha_fin: finIso });
    }
  }

  async function reservarTodas() {
    setEnviando(true);
    const okIds: number[] = [];
    const errores: string[] = [];
    for (const it of items) {
      try {
        await api.crearReserva({
          oferta_id: it.oferta.id,
          fecha_inicio: it.fecha_inicio,
          fecha_fin: it.fecha_fin,
          personas: it.personas,
        });
        okIds.push(it.oferta.id);
      } catch (e) {
        errores.push(`• ${it.oferta.nombre}: ${e instanceof ApiError ? e.message : 'no se pudo reservar'}`);
      }
    }
    okIds.forEach((id) => quitar(id));
    setEnviando(false);

    if (errores.length === 0) {
      void notificar('Solicitudes enviadas 🌿', `Enviaste ${okIds.length} solicitud${okIds.length === 1 ? '' : 'es'} de reserva.`);
      router.replace('/(tabs)/reservas');
    } else {
      Alert.alert(
        okIds.length ? 'Algunas quedaron pendientes' : 'No se pudo reservar',
        (okIds.length ? `Enviamos ${okIds.length} y estas quedaron sin enviar:\n\n` : '') + errores.join('\n'),
      );
    }
  }

  if (items.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.crema, justifyContent: 'center' }}>
        <Vacio
          titulo="Tu carrito está vacío"
          detalle="Agrega experiencias desde su ficha y reserva varias juntas."
          icono={<Ionicons name="bag-handle-outline" size={46} color={colors.textoTenue} />}
        />
        <Boton titulo="Explorar experiencias" variante="contorno" onPress={() => router.push('/(tabs)/buscar')} style={{ marginHorizontal: spacing.xl }} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        {items.map((it) => {
          const n = calcNoches(it.fecha_inicio, it.fecha_fin);
          const porPersona = it.oferta.unidad_precio === 'persona';
          const sub = totalItem(it.oferta.precio, porPersona, it.personas, n);
          return (
            <Tarjeta key={it.oferta.id} style={{ marginBottom: spacing.md, gap: spacing.md }}>
              <View style={{ flexDirection: 'row', gap: spacing.md }}>
                <Image
                  source={it.oferta.imagen ? { uri: it.oferta.imagen } : undefined}
                  style={{ width: 64, height: 64, borderRadius: radius.md, backgroundColor: colors.cremaOsc }}
                  contentFit="cover"
                />
                <View style={{ flex: 1 }}>
                  <Txt v="bodyStrong" numberOfLines={2}>
                    {it.oferta.nombre}
                  </Txt>
                  {it.oferta.comuna ? <Txt v="small">{it.oferta.comuna}</Txt> : null}
                  <Txt v="small" color={colors.verde}>
                    {clp(it.oferta.precio)} {precioUnidad(it.oferta.unidad_precio)}
                  </Txt>
                </View>
                <Pressable hitSlop={8} onPress={() => quitar(it.oferta.id)}>
                  <Ionicons name="trash-outline" size={20} color={colors.textoSuave} />
                </Pressable>
              </View>

              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <Pressable style={s.selFecha} onPress={() => setPicker({ id: it.oferta.id, campo: 'inicio' })}>
                  <Txt v="small">Entrada</Txt>
                  <View style={s.selFechaVal}>
                    <Ionicons name="calendar-outline" size={15} color={colors.verde} />
                    <Txt v="bodyStrong">{fechaCorta(it.fecha_inicio)}</Txt>
                  </View>
                </Pressable>
                <Pressable style={s.selFecha} onPress={() => setPicker({ id: it.oferta.id, campo: 'fin' })}>
                  <Txt v="small">Salida</Txt>
                  <View style={s.selFechaVal}>
                    <Ionicons name="calendar-outline" size={15} color={colors.verde} />
                    <Txt v="bodyStrong">{fechaCorta(it.fecha_fin)}</Txt>
                  </View>
                </Pressable>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Txt v="small">
                    {n} noche{n === 1 ? '' : 's'} · máx. {it.oferta.capacidad} pers.
                  </Txt>
                  <Txt v="bodyStrong" color={colors.verde}>
                    {clp(sub)}
                  </Txt>
                </View>
                <View style={s.stepper}>
                  <Pressable hitSlop={8} onPress={() => actualizar(it.oferta.id, { personas: Math.max(1, it.personas - 1) })}>
                    <Ionicons name="remove-circle-outline" size={26} color={colors.verde} />
                  </Pressable>
                  <Txt v="bodyStrong" style={{ minWidth: 26, textAlign: 'center' }}>
                    {it.personas}
                  </Txt>
                  <Pressable
                    hitSlop={8}
                    onPress={() => actualizar(it.oferta.id, { personas: Math.min(it.oferta.capacidad, it.personas + 1) })}>
                    <Ionicons name="add-circle-outline" size={26} color={colors.verde} />
                  </Pressable>
                </View>
              </View>
            </Tarjeta>
          );
        })}

        <View style={s.aviso}>
          <Ionicons name="information-circle-outline" size={20} color={colors.teal} />
          <Txt v="small" style={{ flex: 1 }}>
            No pagas ahora. Enviamos una solicitud por experiencia y cada anfitrión la confirma. Comisión BioTour $0.
          </Txt>
        </View>

        <Pressable style={s.vaciar} hitSlop={8} onPress={limpiar}>
          <Txt v="bodyStrong" color={colors.textoSuave}>
            Vaciar carrito
          </Txt>
        </Pressable>
      </ScrollView>

      <View style={[s.barra, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <View style={{ flex: 1 }}>
          <Txt v="small">Total estimado</Txt>
          <Txt v="h3" color={colors.verde}>
            {clp(totalGeneral)}
          </Txt>
        </View>
        <Boton
          titulo={`Reservar ${items.length}`}
          onPress={reservarTodas}
          cargando={enviando}
          style={{ flex: 1.3 }}
        />
      </View>

      {picker ? (
        <DateTimePicker
          value={new Date((picker.campo === 'inicio'
            ? items.find((x) => x.oferta.id === picker.id)?.fecha_inicio
            : items.find((x) => x.oferta.id === picker.id)?.fecha_fin) ?? new Date())}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={new Date()}
          onChange={onFecha}
        />
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  selFecha: {
    flex: 1,
    backgroundColor: colors.crema,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borde,
  },
  selFechaVal: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  aviso: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.cremaOsc,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  vaciar: { alignItems: 'center', marginTop: spacing.lg },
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
