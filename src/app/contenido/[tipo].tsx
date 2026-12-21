import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Txt, Vacio } from '@/components/ui';
import { api } from '@/lib/api';
import { useI18n, type ClaveI18n } from '@/lib/i18n';
import type { Contenido, TipoContenido } from '@/lib/types';
import { useCargar } from '@/lib/useCargar';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

const TITULO: Record<TipoContenido, ClaveI18n> = {
  blog: 'blog_titulo',
  ruta: 'rutas_titulo',
  evento: 'eventos_titulo',
};

function esTipo(v: string): v is TipoContenido {
  return v === 'blog' || v === 'ruta' || v === 'evento';
}

function fechaLarga(iso: string | null, idioma: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(idioma === 'en' ? 'en-US' : 'es-CL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function ListaContenido() {
  const { tipo } = useLocalSearchParams<{ tipo: string }>();
  const router = useRouter();
  const { t, idioma } = useI18n();
  const valido = esTipo(tipo);

  const { datos, cargando, error } = useCargar(
    () => (valido ? api.contenido(tipo) : Promise.resolve([] as Contenido[])),
    [tipo],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <Stack.Screen options={{ title: valido ? t(TITULO[tipo]) : 'BioTour' }} />
      {cargando ? (
        <ActivityIndicator size="large" color={colors.verde} style={{ marginTop: spacing.xxxl }} />
      ) : error || !datos?.length ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Vacio
            titulo={t('contenido_vacio_titulo')}
            detalle={error ?? t('contenido_vacio_det')}
            icono={<Ionicons name="sparkles-outline" size={46} color={colors.textoTenue} />}
          />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl }} showsVerticalScrollIndicator={false}>
          {datos.map((c) => (
            <Pressable
              key={c.slug}
              style={s.card}
              onPress={() => router.push({ pathname: '/contenido/[tipo]/[slug]', params: { tipo, slug: c.slug } })}>
              {c.imagen ? <Image source={{ uri: c.imagen }} style={s.img} contentFit="cover" transition={150} /> : null}
              <View style={{ padding: spacing.md, gap: 4 }}>
                {c.publicado_en ? (
                  <Txt v="small" color={colors.textoSuave}>
                    {fechaLarga(c.publicado_en, idioma)}
                  </Txt>
                ) : null}
                <Txt v="bodyStrong" numberOfLines={2}>
                  {c.titulo}
                </Txt>
                {c.resumen ? (
                  <Txt v="small" color={colors.textoSuave} numberOfLines={3}>
                    {c.resumen}
                  </Txt>
                ) : null}
                <Txt v="small" color={colors.verde} style={{ fontFamily: 'Quicksand_700Bold', marginTop: 2 }}>
                  {t('contenido_leer')} →
                </Txt>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  img: { width: '100%', height: 160, backgroundColor: colors.cremaOsc },
});
