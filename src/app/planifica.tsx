import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { OfertaCard } from '@/components/OfertaCard';
import { Boton, Chip, Txt, Vacio } from '@/components/ui';
import { api } from '@/lib/api';
import { COMUNAS } from '@/lib/comunas';
import type { Categoria, Oferta } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

const ANCHO = Dimensions.get('window').width;
const COL = (ANCHO - spacing.lg * 2 - spacing.md) / 2;

export default function Planifica() {
  const router = useRouter();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoria, setCategoria] = useState<string | null>(null);
  const [comuna, setComuna] = useState<string | null>(null);
  const [personas, setPersonas] = useState(2);

  const [resultados, setResultados] = useState<Oferta[] | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    api.categorias().then(setCategorias).catch(() => {});
  }, []);

  async function sugerir() {
    setCargando(true);
    try {
      const { data } = await api.ofertas({
        categoria: categoria ?? undefined,
        comuna: comuna ?? undefined,
        personas,
        por_pagina: 20,
      });
      setResultados(data);
    } catch {
      setResultados([]);
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.crema }}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}
      keyboardShouldPersistTaps="handled">
      <Txt v="body" color={colors.textoSuave}>
        Cuéntanos qué buscas y te sugerimos experiencias del Biobío a tu medida.
      </Txt>

      <Txt v="h3" style={s.sec}>
        ¿Qué tipo de experiencia?
      </Txt>
      <View style={s.chips}>
        <Chip texto="Cualquiera" activo={categoria === null} onPress={() => setCategoria(null)} />
        {categorias.map((c) => (
          <Chip key={c.id} texto={c.nombre} activo={categoria === c.slug} onPress={() => setCategoria(c.slug)} />
        ))}
      </View>

      <Txt v="h3" style={s.sec}>
        ¿En qué comuna?
      </Txt>
      <View style={s.chips}>
        <Chip texto="Cualquiera" activo={comuna === null} onPress={() => setComuna(null)} />
        {COMUNAS.map((c) => (
          <Chip key={c.slug} texto={c.nombre} activo={comuna === c.slug} onPress={() => setComuna(c.slug)} />
        ))}
      </View>

      <Txt v="h3" style={s.sec}>
        ¿Cuántas personas?
      </Txt>
      <View style={s.stepper}>
        <Pressable hitSlop={8} onPress={() => setPersonas((p) => Math.max(1, p - 1))}>
          <Ionicons name="remove-circle-outline" size={30} color={colors.verde} />
        </Pressable>
        <Txt v="h3" style={{ minWidth: 40, textAlign: 'center' }}>
          {personas}
        </Txt>
        <Pressable hitSlop={8} onPress={() => setPersonas((p) => p + 1)}>
          <Ionicons name="add-circle-outline" size={30} color={colors.verde} />
        </Pressable>
      </View>

      <Boton titulo="Ver sugerencias" onPress={sugerir} style={{ marginTop: spacing.xl }} />

      {cargando ? (
        <ActivityIndicator size="large" color={colors.verde} style={{ marginTop: spacing.xl }} />
      ) : resultados ? (
        resultados.length ? (
          <>
            <Txt v="h3" style={s.sec}>
              {resultados.length} sugerencia{resultados.length === 1 ? '' : 's'} para ti
            </Txt>
            <View style={s.grid}>
              {resultados.map((o) => (
                <OfertaCard key={o.id} oferta={o} ancho={COL} />
              ))}
            </View>
          </>
        ) : (
          <View style={{ marginTop: spacing.xl }}>
            <Vacio
              titulo="Sin coincidencias"
              detalle="Prueba con otra comuna o menos filtros."
              icono={<Ionicons name="compass-outline" size={44} color={colors.textoTenue} />}
            />
            <Boton titulo="Explorar todo" variante="contorno" onPress={() => router.push('/(tabs)/buscar')} style={{ marginTop: spacing.md }} />
          </View>
        )
      ) : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  sec: { marginTop: spacing.xl, marginBottom: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
