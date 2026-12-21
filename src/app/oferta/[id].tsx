import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useProtegido } from '@/components/GateSesion';
import { useCarrito } from '@/lib/carrito';
import { OfertaCard } from '@/components/OfertaCard';
import { Boton, Txt, Vacio } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { clp, precioUnidad, rating } from '@/lib/format';
import { useFavoritos } from '@/lib/favoritos';
import { useCargar } from '@/lib/useCargar';
import { colors } from '@/theme/colors';
import { radius, shadow, spacing } from '@/theme/tokens';

const ANCHO = Dimensions.get('window').width;
const WA_BIOTOUR = '56993055993';

export default function Ficha() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ofertaId = Number(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { esFavorito, alternar } = useFavoritos();
  const { tiene: enCarrito, agregar: agregarCarrito } = useCarrito();
  const { pedir } = useProtegido();

  const { datos: oferta, cargando, error } = useCargar(() => api.oferta(ofertaId), [ofertaId]);
  const [slide, setSlide] = useState(0);
  const [iniciando, setIniciando] = useState(false);

  async function mensajeAnfitrion() {
    if (!pedir('Inicia sesión para escribirle al anfitrión.')) return;
    setIniciando(true);
    try {
      const { conversacion_id } = await api.iniciarConversacion(ofertaId);
      router.push({ pathname: '/chat/[id]', params: { id: String(conversacion_id), titular: oferta?.operador ?? 'Anfitrión' } });
    } catch (e) {
      if (e instanceof ApiError) console.warn(e.message);
    } finally {
      setIniciando(false);
    }
  }

  async function compartir() {
    if (!oferta) return;
    const url = oferta.slug ? `https://biotourchile.cl/ofertas/${oferta.slug}` : 'https://biotourchile.cl';
    try {
      await Share.share({ message: `${oferta.nombre}${oferta.comuna ? ' · ' + oferta.comuna : ''} en BioTour\n${url}` });
    } catch {
    }
  }

  function abrirWhatsApp() {
    const txt = encodeURIComponent(`Hola BioTour, quiero más información sobre "${oferta?.nombre ?? ''}".`);
    void Linking.openURL(`https://wa.me/${WA_BIOTOUR}?text=${txt}`).catch(() => {});
  }

  function abrirMapa() {
    const ub = oferta?.ubicacion;
    if (ub?.lat == null || ub?.lng == null) return;
    void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${ub.lat},${ub.lng}`).catch(() => {});
  }

  const galeria = oferta?.imagenes?.length ? oferta.imagenes : oferta?.imagen ? [oferta.imagen] : [];
  const r = rating(oferta?.rating);
  const fav = oferta ? esFavorito(oferta.id) : false;
  const tieneMapa = oferta?.ubicacion?.lat != null && oferta?.ubicacion?.lng != null;
  const flexible = (oferta?.politica_cancelacion || '').toLowerCase().includes('flex');

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[s.topBar, { top: insets.top + 6 }]} pointerEvents="box-none">
        <Pressable style={s.circulo} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={colors.texto} />
        </Pressable>
        {oferta ? (
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Pressable style={s.circulo} onPress={compartir}>
              <Ionicons name="share-social-outline" size={20} color={colors.texto} />
            </Pressable>
            <Pressable style={s.circulo} onPress={() => { if (pedir('Inicia sesión para guardar tus favoritos.')) alternar(oferta.id); }}>
              <Ionicons name={fav ? 'heart' : 'heart-outline'} size={21} color={fav ? colors.amanecer : colors.texto} />
            </Pressable>
          </View>
        ) : null}
      </View>

      {cargando ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.verde} />
        </View>
      ) : error || !oferta ? (
        <Vacio titulo="No encontramos la experiencia" detalle={error ?? undefined} icono={<Ionicons name="alert-circle-outline" size={46} color={colors.textoTenue} />} />
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
            <View>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / ANCHO))}>
                {galeria.length ? (
                  galeria.map((uri, i) => (
                    <Image key={i} source={{ uri }} style={{ width: ANCHO, height: 300 }} contentFit="cover" transition={150} />
                  ))
                ) : (
                  <View style={{ width: ANCHO, height: 300, backgroundColor: colors.cremaOsc }} />
                )}
              </ScrollView>
              {galeria.length > 1 ? (
                <View style={s.puntos}>
                  {galeria.map((_, i) => (
                    <View key={i} style={[s.punto, i === slide && { backgroundColor: colors.blanco, width: 18 }]} />
                  ))}
                </View>
              ) : null}
            </View>

            <View style={s.cuerpo}>
              <View style={s.filaMeta}>
                {oferta.categoria?.nombre ? (
                  <View style={s.catChip}>
                    <Txt v="small" color={colors.verde} style={{ fontFamily: 'Quicksand_700Bold' }}>
                      {oferta.categoria.nombre}
                    </Txt>
                  </View>
                ) : <View />}
                {r ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Ionicons name="star" size={15} color={colors.dorado} />
                    <Txt v="bodyStrong">{r}</Txt>
                  </View>
                ) : null}
              </View>

              <Txt v="h1" style={{ marginTop: spacing.sm }}>
                {oferta.nombre}
              </Txt>
              {oferta.comuna ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                  <Ionicons name="location-outline" size={16} color={colors.textoSuave} />
                  <Txt v="body" color={colors.textoSuave}>
                    {oferta.comuna}
                  </Txt>
                </View>
              ) : null}

              <View style={s.rapidos}>
                <Dato icono="people-outline" texto={`Hasta ${oferta.capacidad} pers.`} />
                <Dato icono="pricetag-outline" texto="Sin comisión BioTour" />
              </View>

              <Pressable style={s.waBtn} onPress={abrirWhatsApp}>
                <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
                <Txt v="bodyStrong" color={colors.texto}>
                  Consultar por WhatsApp
                </Txt>
              </Pressable>

              {oferta.operador ? (
                <View style={s.anfitrion}>
                  <View style={s.anfAvatar}>
                    <Ionicons name="storefront" size={20} color={colors.verde} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt v="small">Anfitrión local</Txt>
                    <Txt v="bodyStrong">{oferta.operador}</Txt>
                  </View>
                </View>
              ) : null}

              {oferta.descripcion ? (
                <>
                  <Txt v="h3" style={s.secTitulo}>
                    Sobre la experiencia
                  </Txt>
                  <Txt v="body" color={colors.textoSuave}>
                    {oferta.descripcion}
                  </Txt>
                </>
              ) : null}

              {oferta.servicios?.length ? (
                <>
                  <Txt v="h3" style={s.secTitulo}>
                    Qué incluye
                  </Txt>
                  <View style={s.servicios}>
                    {oferta.servicios.map((srv, i) => (
                      <View key={i} style={s.servChip}>
                        <Ionicons name="checkmark-circle" size={15} color={colors.verde} />
                        <Txt v="small" color={colors.texto}>
                          {srv}
                        </Txt>
                      </View>
                    ))}
                  </View>
                </>
              ) : null}

              <Txt v="h3" style={s.secTitulo}>
                Dónde queda
              </Txt>
              {tieneMapa ? (
                <View style={s.mapaBox}>
                  <WebView
                    originWhitelist={['*']}
                    source={{ html: mapaMiniHtml(Number(oferta.ubicacion.lat), Number(oferta.ubicacion.lng)) }}
                    style={{ flex: 1, backgroundColor: colors.cremaOsc }}
                    scrollEnabled={false}
                    javaScriptEnabled
                  />
                </View>
              ) : null}
              <View style={s.notaUbic}>
                <Ionicons name="lock-closed-outline" size={15} color={colors.textoSuave} />
                <Txt v="small" color={colors.textoSuave} style={{ flex: 1 }}>
                  La ubicación exacta se revela al confirmar tu reserva.
                </Txt>
              </View>
              {tieneMapa ? (
                <Pressable onPress={abrirMapa} style={{ marginTop: spacing.sm }} hitSlop={6}>
                  <Txt v="small" color={colors.teal} style={{ fontFamily: 'Quicksand_700Bold' }}>
                    Ver la zona en Google Maps →
                  </Txt>
                </Pressable>
              ) : null}

              <Txt v="h3" style={s.secTitulo}>
                Política de cancelación
              </Txt>
              <View style={s.polBox}>
                <View style={s.polHead}>
                  <Ionicons name="shield-checkmark-outline" size={18} color={colors.verde} />
                  <Txt v="bodyStrong">{oferta.politica_cancelacion || 'Flexible'}</Txt>
                </View>
                {flexible ? (
                  <>
                    <PolFila plazo="1 día o más de anticipación" valor="100%" bueno />
                    <PolFila plazo="Menos de 24 horas" valor="0%" />
                  </>
                ) : (
                  <Txt v="small" color={colors.textoSuave}>
                    Revisa las condiciones de cancelación al momento de reservar.
                  </Txt>
                )}
                <Txt v="small" color={colors.textoSuave} style={{ marginTop: spacing.sm }}>
                  Los plazos se calculan desde el inicio del servicio.
                </Txt>
              </View>

              {oferta.resenas?.length ? (
                <>
                  <View style={s.resHead}>
                    <Txt v="h3">Reseñas</Txt>
                    {r ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="star" size={15} color={colors.dorado} />
                        <Txt v="bodyStrong">{r}</Txt>
                        <Txt v="small" color={colors.textoSuave}>
                          · {oferta.resenas_total ?? oferta.resenas.length} reseña
                          {(oferta.resenas_total ?? oferta.resenas.length) === 1 ? '' : 's'}
                        </Txt>
                      </View>
                    ) : null}
                  </View>
                  {oferta.resenas.map((rs, i) => (
                    <View key={i} style={s.resItem}>
                      <View style={s.resTop}>
                        <View style={s.resAvatar}>
                          <Ionicons name="person" size={16} color={colors.verde} />
                        </View>
                        <Txt v="bodyStrong" style={{ flex: 1 }}>
                          {rs.autor ?? 'Viajero'}
                        </Txt>
                        <View style={{ flexDirection: 'row', gap: 1 }}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Ionicons key={n} name={n <= rs.estrellas ? 'star' : 'star-outline'} size={13} color={colors.dorado} />
                          ))}
                        </View>
                      </View>
                      {rs.comentario ? (
                        <Txt v="body" color={colors.textoSuave} style={{ marginTop: 4 }}>
                          {rs.comentario}
                        </Txt>
                      ) : null}
                      {rs.creada_en ? (
                        <Txt v="small" color={colors.textoTenue} style={{ marginTop: 4 }}>
                          {fechaCorta(rs.creada_en)}
                        </Txt>
                      ) : null}
                    </View>
                  ))}
                </>
              ) : null}

              {oferta.relacionadas?.length ? (
                <>
                  <Txt v="h3" style={s.secTitulo}>
                    Cerca de aquí
                  </Txt>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md }}>
                    {oferta.relacionadas.map((o) => (
                      <OfertaCard key={o.id} oferta={o} ancho={230} />
                    ))}
                  </ScrollView>
                </>
              ) : null}
            </View>
          </ScrollView>

          <View style={[s.barra, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
            <View style={{ flex: 1 }}>
              <Txt v="h3" color={colors.verde}>
                {clp(oferta.precio)}
              </Txt>
              <Txt v="small">{precioUnidad(oferta.unidad_precio)}</Txt>
            </View>
            <Pressable style={s.msgBtn} onPress={mensajeAnfitrion} disabled={iniciando}>
              {iniciando ? (
                <ActivityIndicator size="small" color={colors.verde} />
              ) : (
                <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.verde} />
              )}
            </Pressable>
            <Pressable
              style={s.msgBtn}
              onPress={() => (enCarrito(oferta.id) ? router.push('/carrito') : agregarCarrito(oferta))}>
              <Ionicons name={enCarrito(oferta.id) ? 'bag-check' : 'bag-add-outline'} size={22} color={colors.verde} />
            </Pressable>
            <Boton
              titulo="Solicitar reserva"
              onPress={() => {
                if (pedir('Inicia sesión para reservar esta experiencia.')) {
                  router.push({ pathname: '/reservar/[id]', params: { id: String(oferta.id) } });
                }
              }}
              style={{ flex: 1.4 }}
            />
          </View>
        </>
      )}
    </View>
  );
}

function Dato({ icono, texto }: { icono: keyof typeof Ionicons.glyphMap; texto: string }) {
  return (
    <View style={s.dato}>
      <Ionicons name={icono} size={16} color={colors.verde} />
      <Txt v="small" color={colors.texto} style={{ flexShrink: 1 }}>
        {texto}
      </Txt>
    </View>
  );
}

function PolFila({ plazo, valor, bueno }: { plazo: string; valor: string; bueno?: boolean }) {
  return (
    <View style={s.polFila}>
      <Txt v="small" color={colors.textoSuave} style={{ flex: 1 }}>
        {plazo}
      </Txt>
      <Txt v="bodyStrong" color={bueno ? colors.verde : colors.amanecer}>
        {valor}
      </Txt>
    </View>
  );
}

function fechaCorta(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-CL', { month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

function mapaMiniHtml(lat: number, lng: number): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{height:100%;margin:0;background:#e9e4ce}</style></head>
<body><div id="map"></div><script>
  var map = L.map('map', { zoomControl:false, attributionControl:false, dragging:false, scrollWheelZoom:false, doubleClickZoom:false, touchZoom:false, keyboard:false }).setView([${lat}, ${lng}], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:19 }).addTo(map);
  L.circle([${lat}, ${lng}], { radius:650, color:'#4d6d48', weight:2, fillColor:'#7bacca', fillOpacity:0.28 }).addTo(map);
</script></body></html>`;
}

const s = StyleSheet.create({
  topBar: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  circulo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(246,244,228,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...(shadow.soft as object),
  },
  puntos: { position: 'absolute', bottom: spacing.md, alignSelf: 'center', flexDirection: 'row', gap: 5 },
  punto: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.55)' },
  cuerpo: {
    backgroundColor: colors.crema,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    marginTop: -spacing.xl,
    padding: spacing.lg,
  },
  filaMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catChip: { backgroundColor: colors.cremaOsc, paddingVertical: 4, paddingHorizontal: 12, borderRadius: radius.pill },
  rapidos: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.lg },
  dato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.blanco,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  anfitrion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.blanco,
    padding: spacing.md,
    borderRadius: radius.lg,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  anfAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.cremaOsc, alignItems: 'center', justifyContent: 'center' },
  secTitulo: { marginTop: spacing.xl, marginBottom: spacing.sm },
  servicios: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  servChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.blanco,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  barra: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.blanco,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
  },
  msgBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: colors.verde,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.blanco,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  mapaBox: {
    height: 170,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  notaUbic: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  polBox: {
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  polHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  polFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
  },
  resHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  resItem: {
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  resTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  resAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.cremaOsc, alignItems: 'center', justifyContent: 'center' },
});
