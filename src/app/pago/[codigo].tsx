import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { GateSesion } from '@/components/GateSesion';
import { Boton, Tarjeta, Txt, Vacio } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { clp } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import type { CuentaBancaria } from '@/lib/types';
import { useCargar } from '@/lib/useCargar';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function Pago() {
  const { t } = useI18n();
  return (
    <GateSesion titulo={t('pago_titulo')} detalle="Inicia sesión para gestionar el pago de tu reserva.">
      <PagoInner />
    </GateSesion>
  );
}

function PagoInner() {
  const { codigo } = useLocalSearchParams<{ codigo: string }>();
  const { t } = useI18n();
  const { datos: info, cargando, error, recargar } = useCargar(() => api.pagoInfo(codigo), [codigo]);
  const [subiendo, setSubiendo] = useState(false);

  async function subir() {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (res.canceled || !res.assets?.[0]) return;
    const a = res.assets[0];
    setSubiendo(true);
    try {
      await api.subirComprobante(codigo, { uri: a.uri, nombre: a.fileName ?? 'comprobante.jpg', tipo: a.mimeType ?? 'image/jpeg' });
      Alert.alert('BioTour', t('pago_ok'));
      await recargar();
    } catch (e) {
      Alert.alert('No se pudo', e instanceof ApiError ? e.message : 'Intenta de nuevo.');
    } finally {
      setSubiendo(false);
    }
  }

  if (cargando) {
    return (
      <View style={s.cont}>
        <Stack.Screen options={{ title: t('pago_titulo') }} />
        <ActivityIndicator size="large" color={colors.verde} style={{ marginTop: spacing.xxxl }} />
      </View>
    );
  }
  if (error || !info) {
    return (
      <View style={s.cont}>
        <Stack.Screen options={{ title: t('pago_titulo') }} />
        <Vacio titulo="BioTour" detalle={error ?? undefined} />
      </View>
    );
  }

  const estadoPago = info.pago?.estado ?? null;

  return (
    <View style={s.cont}>
      <Stack.Screen options={{ title: t('pago_titulo') }} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }} showsVerticalScrollIndicator={false}>
        <Tarjeta style={{ gap: 4 }}>
          <Txt v="small" color={colors.textoSuave}>
            {t('pago_monto')} · {info.codigo}
          </Txt>
          <Txt v="h2" color={colors.verde}>
            {clp(info.monto)}
          </Txt>
          {info.pyme ? <Txt v="small">{info.pyme}</Txt> : null}
        </Tarjeta>

        {estadoPago ? (
          <View
            style={[
              s.estado,
              estadoPago === 'validado' && { backgroundColor: '#e3efd9' },
              estadoPago === 'rechazado' && { backgroundColor: '#f7e2dd' },
            ]}>
            <Ionicons
              name={estadoPago === 'validado' ? 'checkmark-circle' : estadoPago === 'rechazado' ? 'close-circle' : 'time-outline'}
              size={20}
              color={estadoPago === 'validado' ? colors.verde : estadoPago === 'rechazado' ? colors.error : colors.teal}
            />
            <View style={{ flex: 1 }}>
              <Txt v="bodyStrong">
                {estadoPago === 'validado'
                  ? t('pago_estado_validado')
                  : estadoPago === 'rechazado'
                    ? t('pago_estado_rechazado')
                    : t('pago_estado_por_validar')}
              </Txt>
              {estadoPago === 'rechazado' && info.pago?.motivo_rechazo ? (
                <Txt v="small" color={colors.textoSuave}>
                  {info.pago.motivo_rechazo}
                </Txt>
              ) : null}
            </View>
          </View>
        ) : null}

        {info.pagable ? (
          <>
            <Txt v="h3" style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
              {t('pago_datos')}
            </Txt>
            {info.cuentas.length ? (
              info.cuentas.map((c, i) => <CuentaCard key={i} c={c} />)
            ) : (
              <View style={s.aviso}>
                <Ionicons name="information-circle-outline" size={20} color={colors.teal} />
                <Txt v="small" style={{ flex: 1 }}>
                  {t('pago_sin_cuentas')}
                </Txt>
              </View>
            )}

            <View style={s.aviso}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.verde} />
              <Txt v="small" style={{ flex: 1 }}>
                {t('pago_aviso')}
              </Txt>
            </View>

            <Boton
              titulo={estadoPago === 'rechazado' ? t('pago_cambiar') : t('pago_subir')}
              onPress={subir}
              cargando={subiendo}
              style={{ marginTop: spacing.md }}
            />
          </>
        ) : !estadoPago ? (
          <View style={[s.aviso, { marginTop: spacing.xl }]}>
            <Ionicons name="lock-closed-outline" size={20} color={colors.textoSuave} />
            <Txt v="small" style={{ flex: 1 }}>
              {t('pago_no_pagable')}
            </Txt>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function CuentaCard({ c }: { c: CuentaBancaria }) {
  return (
    <Tarjeta style={{ gap: 4, marginBottom: spacing.sm }}>
      {c.banco ? <Fila etiqueta="Banco" valor={c.banco} /> : null}
      {c.tipo_cuenta ? <Fila etiqueta="Tipo" valor={c.tipo_cuenta} /> : null}
      {c.numero_cuenta ? <Fila etiqueta="N° cuenta" valor={c.numero_cuenta} /> : null}
      {c.titular ? <Fila etiqueta="Titular" valor={c.titular} /> : null}
      {c.rut_titular ? <Fila etiqueta="RUT" valor={c.rut_titular} /> : null}
      {c.email ? <Fila etiqueta="Email" valor={c.email} /> : null}
    </Tarjeta>
  );
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
      <Txt v="small" color={colors.textoSuave}>
        {etiqueta}
      </Txt>
      <Txt v="bodyStrong" style={{ flex: 1, textAlign: 'right' }}>
        {valor}
      </Txt>
    </View>
  );
}

const s = StyleSheet.create({
  cont: { flex: 1, backgroundColor: colors.crema },
  estado: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    backgroundColor: colors.cremaOsc,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  aviso: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.cremaOsc,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
});
