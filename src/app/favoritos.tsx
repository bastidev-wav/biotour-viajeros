import { Ionicons } from '@expo/vector-icons';
import { Dimensions, FlatList, StyleSheet, View } from 'react-native';
import { GateSesion } from '@/components/GateSesion';
import { OfertaCard } from '@/components/OfertaCard';
import { Cargando, Txt, Vacio } from '@/components/ui';
import { api } from '@/lib/api';
import { useFavoritos } from '@/lib/favoritos';
import { useCargar } from '@/lib/useCargar';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/tokens';

const ANCHO = Dimensions.get('window').width;
const COL = (ANCHO - spacing.lg * 2 - spacing.md) / 2;

export default function Favoritos() {
  return (
    <GateSesion titulo="Tus favoritos" detalle="Inicia sesión para ver las experiencias que guardaste.">
      <FavoritosInner />
    </GateSesion>
  );
}

function FavoritosInner() {
  const { datos, cargando, error } = useCargar(() => api.favoritos());
  const { esFavorito, alternar } = useFavoritos();

  if (cargando) return <View style={s.cont}><Cargando /></View>;

  return (
    <View style={s.cont}>
      {error ? (
        <Vacio titulo="No pudimos cargar" detalle={error} icono={<Ionicons name="cloud-offline-outline" size={44} color={colors.textoTenue} />} />
      ) : (
        <FlatList
          data={datos ?? []}
          keyExtractor={(o) => String(o.id)}
          numColumns={2}
          columnWrapperStyle={{ gap: spacing.md, paddingHorizontal: spacing.lg }}
          contentContainerStyle={{ gap: spacing.md, paddingVertical: spacing.lg, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            datos && datos.length ? (
              <Txt v="small" style={{ paddingHorizontal: spacing.lg, marginBottom: spacing.xs }}>
                {datos.length} experiencia{datos.length === 1 ? '' : 's'} guardada{datos.length === 1 ? '' : 's'}
              </Txt>
            ) : undefined
          }
          renderItem={({ item }) => (
            <OfertaCard
              oferta={item}
              ancho={COL}
              esFavorito={esFavorito(item.id)}
              onToggleFavorito={(o) => alternar(o.id)}
            />
          )}
          ListEmptyComponent={
            <View style={{ flex: 1, justifyContent: 'center' }}>
              <Vacio
                titulo="Sin favoritos aún"
                detalle="Toca el corazón en una experiencia para guardarla aquí."
                icono={<Ionicons name="heart-outline" size={46} color={colors.textoTenue} />}
              />
            </View>
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  cont: { flex: 1, backgroundColor: colors.crema },
});
