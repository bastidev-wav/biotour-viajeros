import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProtegido } from '@/components/GateSesion';
import { OfertaCard } from '@/components/OfertaCard';
import { Chip, Txt, Vacio } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { COMUNAS } from '@/lib/comunas';
import { useFavoritos } from '@/lib/favoritos';
import type { Categoria, Meta, Oferta } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

const ANCHO = Dimensions.get('window').width;
const COL = (ANCHO - spacing.lg * 2 - spacing.md) / 2;
type Orden = 'relevancia' | 'precio_asc' | 'precio_desc';

export default function Buscar() {
  const params = useLocalSearchParams<{ categoria?: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { esFavorito, alternar } = useFavoritos();
  const { pedir } = useProtegido();

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [q, setQ] = useState('');
  const [categoria, setCategoria] = useState<string | null>(params.categoria ?? null);
  const [orden, setOrden] = useState<Orden>('relevancia');
  const [cerca, setCerca] = useState(false);
  const [comuna, setComuna] = useState<string | null>(null);
  const [personas, setPersonas] = useState<number | null>(null);
  const [precioMin, setPrecioMin] = useState('');
  const [precioMax, setPrecioMax] = useState('');
  const [filtros, setFiltros] = useState(false);
  const filtrosActivos =
    (comuna ? 1 : 0) + (personas ? 1 : 0) + (precioMin.trim() ? 1 : 0) + (precioMax.trim() ? 1 : 0);

  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [buscandoCerca, setBuscandoCerca] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pagina = useRef(1);

  useEffect(() => {
    api.categorias().then(setCategorias).catch(() => {});
  }, []);

  const buscar = useCallback(
    async (reset = true) => {
      if (reset) {
        pagina.current = 1;
        setCargando(true);
        setCerca(false);
      } else {
        setCargandoMas(true);
      }
      setError(null);
      const pmin = precioMin.trim() ? Number(precioMin) : undefined;
      const pmax = precioMax.trim() ? Number(precioMax) : undefined;
      try {
        const { data, meta } = await api.ofertas({
          q: q.trim() || undefined,
          categoria: categoria ?? undefined,
          comuna: comuna ?? undefined,
          personas: personas ?? undefined,
          precio_min: Number.isFinite(pmin) ? pmin : undefined,
          precio_max: Number.isFinite(pmax) ? pmax : undefined,
          orden,
          page: pagina.current,
          por_pagina: 12,
        });
        setMeta(meta ?? null);
        setOfertas((prev) => (reset ? data : [...prev, ...data]));
      } catch (e) {
        setError(e instanceof ApiError ? e.message : 'No se pudo buscar.');
      } finally {
        setCargando(false);
        setCargandoMas(false);
      }
    },
    [q, categoria, comuna, personas, orden, precioMin, precioMax],
  );

  useEffect(() => {
    void buscar(true);
  }, [categoria, comuna, personas, orden]);

  async function cargarMas() {
    if (cerca || cargandoMas || !meta || pagina.current >= meta.total_paginas) return;
    pagina.current += 1;
    await buscar(false);
  }

  async function cercaDeMi() {
    setBuscandoCerca(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Necesitamos tu ubicación para mostrarte experiencias cercanas.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const data = await api.cerca(pos.coords.latitude, pos.coords.longitude, 20);
      setOfertas(data);
      setMeta(null);
      setCerca(true);
      setCategoria(null);
      setComuna(null);
      setPersonas(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos obtener tu ubicación.');
    } finally {
      setBuscandoCerca(false);
    }
  }

  const ordenes: { k: Orden; t: string }[] = [
    { k: 'relevancia', t: 'Relevancia' },
    { k: 'precio_asc', t: 'Precio ↑' },
    { k: 'precio_desc', t: 'Precio ↓' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema, paddingTop: insets.top }}>
      <View style={s.topBar}>
        <View style={s.input}>
          <Ionicons name="search" size={19} color={colors.textoSuave} />
          <TextInput
            placeholder="Busca por nombre o lugar"
            placeholderTextColor={colors.textoTenue}
            value={q}
            onChangeText={setQ}
            onSubmitEditing={() => buscar(true)}
            returnKeyType="search"
            style={s.inputTxt}
          />
          {q ? (
            <Pressable onPress={() => { setQ(''); buscar(true); }} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textoTenue} />
            </Pressable>
          ) : null}
        </View>
        <Pressable onPress={cercaDeMi} style={[s.cercaBtn, cerca && { backgroundColor: colors.verde }]}>
          {buscandoCerca ? (
            <ActivityIndicator size="small" color={cerca ? colors.blanco : colors.verde} />
          ) : (
            <Ionicons name="navigate" size={20} color={cerca ? colors.blanco : colors.verde} />
          )}
        </Pressable>
        <Pressable
          onPress={() => setFiltros((v) => !v)}
          style={[s.cercaBtn, filtros && { backgroundColor: colors.verde }]}>
          <Ionicons name="options-outline" size={20} color={filtros ? colors.blanco : colors.verde} />
          {filtrosActivos > 0 ? (
            <View style={s.badge}>
              <Txt v="small" color={colors.blanco} style={{ fontSize: 10 }}>
                {filtrosActivos}
              </Txt>
            </View>
          ) : null}
        </Pressable>
      </View>

      <FlatList
        data={ofertas}
        keyExtractor={(o) => String(o.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: spacing.md, paddingHorizontal: spacing.lg }}
        contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xxl }}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.4}
        onEndReached={cargarMas}
        ListHeaderComponent={
          <View style={{ gap: spacing.md, marginBottom: spacing.xs }}>
            <FlatList
              horizontal
              data={[{ id: 0, nombre: 'Todas', slug: null, icono: null } as unknown as Categoria, ...categorias]}
              keyExtractor={(c) => String(c.id)}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
              renderItem={({ item }) => (
                <Chip
                  texto={item.nombre}
                  activo={(item.slug ?? null) === categoria}
                  onPress={() => setCategoria(item.slug ?? null)}
                />
              )}
            />
            <View style={s.ordenFila}>
              {ordenes.map((o) => (
                <Chip key={o.k} texto={o.t} activo={orden === o.k} onPress={() => setOrden(o.k)} />
              ))}
            </View>

            {filtros ? (
              <View style={s.panel}>
                <Txt v="small" color={colors.textoSuave} style={{ paddingHorizontal: spacing.lg }}>
                  Comuna
                </Txt>
                <FlatList
                  horizontal
                  data={[{ slug: '', nombre: 'Todas' }, ...COMUNAS]}
                  keyExtractor={(c) => c.slug || 'todas'}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
                  renderItem={({ item }) => (
                    <Chip
                      texto={item.nombre}
                      activo={(item.slug || null) === comuna}
                      onPress={() => setComuna(item.slug || null)}
                    />
                  )}
                />
                <View style={s.filtroFila}>
                  <Txt v="body">Personas</Txt>
                  <View style={s.stepper}>
                    <Pressable hitSlop={8} onPress={() => setPersonas((p) => (p && p > 1 ? p - 1 : null))}>
                      <Ionicons name="remove-circle-outline" size={26} color={colors.verde} />
                    </Pressable>
                    <Txt v="bodyStrong" style={{ minWidth: 28, textAlign: 'center' }}>
                      {personas ?? '—'}
                    </Txt>
                    <Pressable hitSlop={8} onPress={() => setPersonas((p) => (p ?? 0) + 1)}>
                      <Ionicons name="add-circle-outline" size={26} color={colors.verde} />
                    </Pressable>
                  </View>
                </View>
                <View style={[s.filtroFila, { gap: spacing.sm }]}>
                  <Txt v="body">Precio</Txt>
                  <TextInput
                    placeholder="Mín"
                    placeholderTextColor={colors.textoTenue}
                    keyboardType="numeric"
                    value={precioMin}
                    onChangeText={setPrecioMin}
                    style={s.precio}
                  />
                  <TextInput
                    placeholder="Máx"
                    placeholderTextColor={colors.textoTenue}
                    keyboardType="numeric"
                    value={precioMax}
                    onChangeText={setPrecioMax}
                    style={s.precio}
                  />
                </View>
                <View style={s.filtroBotones}>
                  <Pressable
                    hitSlop={8}
                    onPress={() => {
                      setComuna(null);
                      setPersonas(null);
                      setPrecioMin('');
                      setPrecioMax('');
                    }}>
                    <Txt v="bodyStrong" color={colors.textoSuave}>
                      Limpiar
                    </Txt>
                  </Pressable>
                  <Pressable style={s.aplicar} onPress={() => { setFiltros(false); void buscar(true); }}>
                    <Txt v="bodyStrong" color={colors.blanco}>
                      Aplicar
                    </Txt>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {cerca ? (
              <Txt v="small" style={{ paddingHorizontal: spacing.lg }}>
                Mostrando experiencias cerca de ti, por distancia.
              </Txt>
            ) : meta ? (
              <Txt v="small" style={{ paddingHorizontal: spacing.lg }}>
                {meta.total} experiencia{meta.total === 1 ? '' : 's'} encontrada{meta.total === 1 ? '' : 's'}
              </Txt>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <OfertaCard
            oferta={item}
            ancho={COL}
            esFavorito={esFavorito(item.id)}
            onToggleFavorito={(o) => {
              if (pedir('Inicia sesión para guardar tus favoritos.')) alternar(o.id);
            }}
          />
        )}
        ListEmptyComponent={
          cargando ? (
            <View style={{ paddingTop: spacing.xxxl }}>
              <ActivityIndicator size="large" color={colors.verde} />
            </View>
          ) : (
            <View style={{ paddingTop: spacing.xxl }}>
              <Vacio
                titulo={error ? 'Ups' : 'Sin resultados'}
                detalle={error ?? 'Prueba con otra palabra o categoría.'}
                icono={<Ionicons name={error ? 'cloud-offline-outline' : 'search-outline'} size={44} color={colors.textoTenue} />}
              />
            </View>
          )
        }
        ListFooterComponent={
          cargandoMas ? <ActivityIndicator color={colors.verde} style={{ marginVertical: spacing.lg }} /> : undefined
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  input: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.blanco,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borde,
  },
  inputTxt: { flex: 1, fontFamily: 'Quicksand_500Medium', fontSize: 15, color: colors.texto, paddingVertical: 12 },
  cercaBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blanco,
    borderWidth: 1,
    borderColor: colors.verde,
  },
  ordenFila: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.naranja,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  panel: {
    gap: spacing.md,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.lg,
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borde,
  },
  filtroFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  precio: {
    flex: 1,
    backgroundColor: colors.crema,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontFamily: 'Quicksand_500Medium',
    fontSize: 15,
    color: colors.texto,
    borderWidth: 1,
    borderColor: colors.borde,
  },
  filtroBotones: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
  },
  aplicar: {
    backgroundColor: colors.verde,
    borderRadius: radius.pill,
    paddingVertical: 10,
    paddingHorizontal: spacing.xl,
  },
  barraComp: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.verde,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    marginBottom: spacing.sm,
  },
});
