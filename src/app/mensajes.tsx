import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { GateSesion } from '@/components/GateSesion';
import { Cargando, Txt, Vacio } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { hora } from '@/lib/format';
import type { Conversacion } from '@/lib/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/tokens';

export default function Mensajes() {
  return (
    <GateSesion titulo="Tus mensajes" detalle="Inicia sesión para conversar con tus anfitriones." icono="chatbubbles-outline">
      <MensajesInner />
    </GateSesion>
  );
}

function MensajesInner() {
  const router = useRouter();
  const [convs, setConvs] = useState<Conversacion[] | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async (refresco = false) => {
    refresco ? setRefrescando(true) : setCargando(true);
    setError(null);
    try {
      setConvs(await api.conversaciones());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudieron cargar los mensajes.');
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <View style={s.cab}>
        <Txt v="small">Habla con tus anfitriones dentro de BioTour.</Txt>
      </View>

      {cargando ? (
        <Cargando />
      ) : error ? (
        <Vacio titulo="No pudimos cargar" detalle={error} icono={<Ionicons name="cloud-offline-outline" size={44} color={colors.textoTenue} />} />
      ) : convs && convs.length > 0 ? (
        <ScrollView
          refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => cargar(true)} tintColor={colors.verde} />}
          contentContainerStyle={{ paddingBottom: spacing.xxl }}
          showsVerticalScrollIndicator={false}>
          {convs.map((c) => (
            <Pressable
              key={c.id}
              style={s.fila}
              onPress={() => router.push({ pathname: '/chat/[id]', params: { id: String(c.id), titular: c.titular } })}>
              <View style={s.avatar}>
                <Ionicons name="storefront" size={22} color={colors.verde} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={s.filaTop}>
                  <Txt v="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>
                    {c.titular}
                  </Txt>
                  <Txt v="small">{hora(c.ultimo_en)}</Txt>
                </View>
                {c.oferta ? (
                  <Txt v="small" color={colors.verde} numberOfLines={1}>
                    {c.oferta}
                  </Txt>
                ) : null}
                <View style={s.filaBottom}>
                  <Txt v="small" numberOfLines={1} style={{ flex: 1 }}>
                    {c.ultimo || 'Inicia la conversación'}
                  </Txt>
                  {c.no_leidos > 0 ? (
                    <View style={s.badge}>
                      <Txt v="small" color={colors.blanco} style={{ fontFamily: 'Quicksand_700Bold', fontSize: 11 }}>
                        {c.no_leidos}
                      </Txt>
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <Vacio
          titulo="Sin conversaciones"
          detalle="Cuando escribas a un anfitrión desde una experiencia, aparecerá aquí."
          icono={<Ionicons name="chatbubbles-outline" size={46} color={colors.textoTenue} />}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  cab: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  fila: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.bordeSuave,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.cremaOsc,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filaTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  filaBottom: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 2 },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    backgroundColor: colors.amanecer,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
