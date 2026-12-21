import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Txt } from '@/components/ui';
import { clp, precioUnidad, rating } from '@/lib/format';
import type { Oferta } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, shadow, spacing } from '@/theme/tokens';

const BLUR = 'L6Pj0^jE.AyE_3t7t7R**0o#DgR4';

export function OfertaCard({
  oferta,
  esFavorito,
  onToggleFavorito,
  ancho,
}: {
  oferta: Oferta;
  esFavorito?: boolean;
  onToggleFavorito?: (o: Oferta) => void;
  ancho?: number;
}) {
  const r = rating(oferta.rating);
  return (
    <Link href={`/oferta/${oferta.id}`} asChild>
      <Pressable style={StyleSheet.flatten([s.card, ancho ? { width: ancho } : { flex: 1 }])}>
        <View style={s.imgWrap}>
          <Image
            source={oferta.imagen ? { uri: oferta.imagen } : undefined}
            style={s.img}
            contentFit="cover"
            placeholder={{ blurhash: BLUR }}
            transition={200}
          />
          {oferta.categoria?.nombre ? (
            <View style={s.catChip}>
              <Txt v="small" color={colors.blanco} style={s.catTxt}>
                {oferta.categoria.nombre}
              </Txt>
            </View>
          ) : null}
          {onToggleFavorito ? (
            <Pressable
              onPress={() => onToggleFavorito(oferta)}
              hitSlop={8}
              style={s.fav}>
              <Ionicons
                name={esFavorito ? 'heart' : 'heart-outline'}
                size={19}
                color={esFavorito ? colors.amanecer : colors.blanco}
              />
            </Pressable>
          ) : null}
          {typeof oferta.distancia_km === 'number' ? (
            <View style={s.dist}>
              <Ionicons name="navigate" size={11} color={colors.blanco} />
              <Txt v="small" color={colors.blanco} style={s.distTxt}>
                {oferta.distancia_km} km
              </Txt>
            </View>
          ) : null}
        </View>

        <View style={s.cuerpo}>
          <View style={s.filaTop}>
            {oferta.comuna ? (
              <View style={s.comuna}>
                <Ionicons name="location-outline" size={12} color={colors.textoSuave} />
                <Txt v="small" numberOfLines={1} style={{ flexShrink: 1 }}>
                  {oferta.comuna}
                </Txt>
              </View>
            ) : (
              <View />
            )}
            {r ? (
              <View style={s.rating}>
                <Ionicons name="star" size={12} color={colors.dorado} />
                <Txt v="small" color={colors.texto} style={s.ratingTxt}>
                  {r}
                </Txt>
              </View>
            ) : null}
          </View>

          <Txt v="bodyStrong" numberOfLines={2} style={{ marginTop: 2, minHeight: 40 }}>
            {oferta.nombre}
          </Txt>

          <View style={s.precioFila}>
            <Txt v="h3" color={colors.verde} style={s.precio}>
              {clp(oferta.precio)}
            </Txt>
            <Txt v="small"> {precioUnidad(oferta.unidad_precio)}</Txt>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.bordeSuave,
    ...(shadow.card as object),
  },
  imgWrap: { height: 140, backgroundColor: colors.cremaOsc },
  img: { width: '100%', height: '100%' },
  catChip: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: 'rgba(61,87,48,0.9)',
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: radius.pill,
  },
  catTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 11 },
  fav: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(29,32,22,0.35)',
  },
  dist: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(29,32,22,0.5)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radius.pill,
  },
  distTxt: { fontFamily: 'Quicksand_600SemiBold', fontSize: 11 },
  comparar: {
    position: 'absolute',
    bottom: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(29,32,22,0.5)',
  },
  cuerpo: { padding: spacing.md },
  filaTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  comuna: { flexDirection: 'row', alignItems: 'center', gap: 3, flexShrink: 1 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 12.5 },
  precioFila: { flexDirection: 'row', alignItems: 'baseline', marginTop: spacing.sm },
  precio: { fontSize: 18 },
});
