import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Dimensions,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OfertaCard } from '@/components/OfertaCard';
import { Cargando, Chip, Txt, Vacio } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useCarrito } from '@/lib/carrito';
import { useI18n, type ClaveI18n } from '@/lib/i18n';
import { useCargar } from '@/lib/useCargar';
import type { Categoria, Oferta } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

const ANCHO = Dimensions.get('window').width;
const COL = (ANCHO - spacing.lg * 2 - spacing.md) / 2;

function iconoCat(slug: string | null): keyof typeof Ionicons.glyphMap {
  const s = slug ?? '';
  if (s.includes('cabana') || s.includes('aloj')) return 'home-outline';
  if (s.includes('camp')) return 'bonfire-outline';
  if (s.includes('tour') || s.includes('trek') || s.includes('sender')) return 'trail-sign-outline';
  if (s.includes('agua') || s.includes('kayak') || s.includes('rio') || s.includes('lago')) return 'boat-outline';
  if (s.includes('gastro') || s.includes('comida')) return 'restaurant-outline';
  if (s.includes('bici') || s.includes('cicl')) return 'bicycle-outline';
  return 'leaf-outline';
}

export default function Explorar() {
  const { usuario } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { count } = useCarrito();
  const { t } = useI18n();

  const { datos, cargando, refrescando, error, refrescar } = useCargar(async () => {
    const [categorias, destacados] = await Promise.all([api.categorias(), api.destacados(10)]);
    return { categorias, destacados };
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colors.verde} />}
        contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <LinearGradient
          colors={['#2f4d2b', '#3d6d48', '#3f7f78', '#3d7e92']}
          locations={[0, 0.28, 0.64, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[s.hero, { paddingTop: insets.top + spacing.md }]}>
          <Pressable style={[s.carrito, { top: insets.top + spacing.md }]} onPress={() => router.push('/carrito')} hitSlop={8}>
            <Ionicons name="bag-handle-outline" size={22} color={colors.crema} />
            {count > 0 ? (
              <View style={s.carritoBadge}>
                <Txt v="small" color={colors.verde} style={{ fontSize: 10 }}>
                  {count}
                </Txt>
              </View>
            ) : null}
          </Pressable>
          <Txt v="script" color={colors.lima} style={{ fontSize: 22 }}>
            {t(saludoKey())}
          </Txt>
          <Txt v="h1" color={colors.crema} style={{ fontSize: 28 }}>
            {t('home_desc', { nombre: usuario?.nombre ?? 'Viajero' })}
          </Txt>
          <Pressable style={s.buscar} onPress={() => router.push('/(tabs)/buscar')}>
            <Ionicons name="search" size={20} color={colors.textoSuave} />
            <Txt v="body" color={colors.textoSuave}>
              {t('home_buscar_ph')}
            </Txt>
          </Pressable>
          <Pressable style={s.planifica} onPress={() => router.push('/planifica')}>
            <Ionicons name="sparkles-outline" size={18} color={colors.lima} />
            <Txt v="bodyStrong" color={colors.crema}>
              {t('home_planifica')}
            </Txt>
            <Ionicons name="chevron-forward" size={18} color={colors.crema} style={{ marginLeft: 'auto' }} />
          </Pressable>
        </LinearGradient>

        {cargando ? (
          <View style={{ height: 320 }}>
            <Cargando />
          </View>
        ) : error ? (
          <View style={{ height: 320 }}>
            <Vacio titulo="No pudimos cargar" detalle={error} icono={<Ionicons name="cloud-offline-outline" size={44} color={colors.textoTenue} />} />
          </View>
        ) : (
          <>
            {datos?.categorias?.length ? (
              <View style={{ marginTop: spacing.xl }}>
                <Txt v="h3" style={s.tituloSec}>
                  {t('home_explora_cat')}
                </Txt>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
                  {datos.categorias.map((c: Categoria) => (
                    <Chip
                      key={c.id}
                      texto={c.nombre}
                      icono={<Ionicons name={iconoCat(c.slug)} size={15} color={colors.verde} />}
                      onPress={() => router.push({ pathname: '/(tabs)/buscar', params: { categoria: c.slug } })}
                    />
                  ))}
                </ScrollView>
              </View>
            ) : null}

            <View style={{ marginTop: spacing.xl }}>
              <View style={s.filaTitulo}>
                <Txt v="h3">{t('home_destacados')}</Txt>
                <Pressable onPress={() => router.push('/(tabs)/buscar')} hitSlop={6}>
                  <Txt v="bodyStrong" color={colors.naranja}>
                    {t('home_vertodo')}
                  </Txt>
                </Pressable>
              </View>
              {datos?.destacados?.length ? (
                <View style={s.grid}>
                  {datos.destacados.map((o: Oferta) => (
                    <OfertaCard key={o.id} oferta={o} ancho={COL} />
                  ))}
                </View>
              ) : (
                <Vacio titulo={t('home_sin_exp')} detalle={t('home_sin_exp_det')} />
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function saludoKey(): ClaveI18n {
  const h = new Date().getHours();
  if (h < 12) return 'saludo_manana';
  if (h < 20) return 'saludo_tarde';
  return 'saludo_noche';
}

const s = StyleSheet.create({
  hero: {
    backgroundColor: colors.verde,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  buscar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.blanco,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 13,
    marginTop: spacing.lg,
  },
  carrito: {
    position: 'absolute',
    right: spacing.lg,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    zIndex: 5,
  },
  carritoBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.lima,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  planifica: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  tituloSec: { paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  filaTitulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
});
