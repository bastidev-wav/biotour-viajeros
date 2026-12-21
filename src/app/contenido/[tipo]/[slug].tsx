import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Txt, Vacio } from '@/components/ui';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import type { Contenido, TipoContenido } from '@/lib/types';
import { useCargar } from '@/lib/useCargar';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

function esTipo(v: string): v is TipoContenido {
  return v === 'blog' || v === 'ruta' || v === 'evento';
}

function aTexto(cuerpo: string): string {
  return cuerpo
    .replace(/<\s*(br|\/p|\/div|\/li)\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function fechaLarga(iso: string | null, idioma: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(idioma === 'en' ? 'en-US' : 'es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return '';
  }
}

export default function DetalleContenido() {
  const { tipo, slug } = useLocalSearchParams<{ tipo: string; slug: string }>();
  const { idioma } = useI18n();
  const valido = esTipo(tipo);

  const { datos: pieza, cargando, error } = useCargar(
    () => (valido ? api.contenidoDetalle(tipo, slug) : Promise.resolve(null as unknown as Contenido)),
    [tipo, slug],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <Stack.Screen options={{ title: '' }} />
      {cargando ? (
        <ActivityIndicator size="large" color={colors.verde} style={{ marginTop: spacing.xxxl }} />
      ) : error || !pieza ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Vacio titulo="BioTour" detalle={error ?? undefined} icono={<Ionicons name="document-text-outline" size={46} color={colors.textoTenue} />} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl }} showsVerticalScrollIndicator={false}>
          {pieza.imagen ? <Image source={{ uri: pieza.imagen }} style={s.img} contentFit="cover" transition={150} /> : null}
          <View style={{ padding: spacing.lg }}>
            {pieza.publicado_en ? (
              <Txt v="small" color={colors.textoSuave}>
                {fechaLarga(pieza.publicado_en, idioma)}
              </Txt>
            ) : null}
            <Txt v="h2" style={{ marginTop: 4 }}>
              {pieza.titulo}
            </Txt>
            {pieza.resumen ? (
              <Txt v="bodyStrong" color={colors.textoSuave} style={{ marginTop: spacing.sm }}>
                {pieza.resumen}
              </Txt>
            ) : null}
            {pieza.cuerpo ? (
              <Txt v="body" color={colors.texto} style={{ marginTop: spacing.lg, lineHeight: 23 }}>
                {aTexto(pieza.cuerpo)}
              </Txt>
            ) : null}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  img: { width: '100%', height: 240, backgroundColor: colors.cremaOsc, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
});
