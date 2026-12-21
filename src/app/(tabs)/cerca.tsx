import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { Boton, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { clp, precioUnidad } from '@/lib/format';
import type { Oferta } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

const CENTRO_BIOBIO = { lat: -36.8269, lng: -73.0498 };

export default function Cerca() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [exacta, setExacta] = useState(false);
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState<string | null>(null);

  const ubicar = useCallback(async () => {
    setCargando(true);
    setAviso(null);
    let centro = CENTRO_BIOBIO;
    let exact = false;
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        centro = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        exact = true;
      } else {
        setAviso('Sin permiso de ubicación: mostramos el centro del Biobío. Puedes activarlo en ajustes.');
      }
    } catch {
      setAviso('No pudimos obtener tu ubicación; mostramos una zona aproximada.');
    }
    setCoords(centro);
    setExacta(exact);
    try {
      setOfertas(await api.cerca(centro.lat, centro.lng, 30));
    } catch {
      setOfertas([]);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void ubicar();
  }, [ubicar]);

  const html = useMemo(() => {
    if (!coords) return '';
    const puntos = ofertas
      .filter((o) => o.ubicacion?.lat != null && o.ubicacion?.lng != null)
      .map((o) => ({
        id: o.id,
        lat: Number(o.ubicacion.lat),
        lng: Number(o.ubicacion.lng),
        n: (o.nombre || '').replace(/'/g, '’'),
        p: `${clp(o.precio)} ${precioUnidad(o.unidad_precio)}`,
      }));
    const topZoom = insets.top + 52;
    return mapaHtml(coords, exacta, puntos, topZoom);
  }, [coords, exacta, ofertas, insets.top]);

  function onMensaje(data: string) {
    try {
      const msg = JSON.parse(data);
      if (msg?.id) router.push({ pathname: '/oferta/[id]', params: { id: String(msg.id) } });
    } catch {
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.crema }}>
      <View style={[s.cab, { top: insets.top + spacing.sm }]} pointerEvents="box-none">
        <View style={s.titulo}>
          <Ionicons name="map" size={18} color={colors.verde} />
          <Txt v="bodyStrong">Cerca de ti</Txt>
        </View>
        <Pressable style={s.recenter} onPress={ubicar}>
          <Ionicons name="locate" size={20} color={colors.verde} />
        </Pressable>
      </View>

      {cargando || !coords ? (
        <View style={s.centro}>
          <ActivityIndicator size="large" color={colors.verde} />
          <Txt v="small" style={{ marginTop: spacing.md }}>
            Buscando experiencias cerca…
          </Txt>
        </View>
      ) : (
        <WebView
          originWhitelist={['*']}
          source={{ html }}
          style={{ flex: 1, backgroundColor: colors.cremaOsc }}
          onMessage={(e: WebViewMessageEvent) => onMensaje(e.nativeEvent.data)}
          javaScriptEnabled
          domStorageEnabled
        />
      )}

      <View style={[s.pie, { paddingBottom: Math.max(insets.bottom, spacing.md) }]} pointerEvents="box-none">
        {aviso ? (
          <View style={s.avisoBox}>
            <Ionicons name="information-circle-outline" size={18} color={colors.teal} />
            <Txt v="small" style={{ flex: 1 }}>
              {aviso}
            </Txt>
          </View>
        ) : !cargando ? (
          <View style={s.resumen}>
            <Ionicons name={exacta ? 'navigate' : 'location'} size={16} color={colors.verde} />
            <Txt v="small" style={{ flex: 1 }}>
              {ofertas.length} experiencia{ofertas.length === 1 ? '' : 's'} {exacta ? 'cerca de ti' : 'en el Biobío'}
            </Txt>
            <Boton titulo="Ver lista" variante="texto" onPress={() => router.push('/(tabs)/buscar')} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function mapaHtml(
  centro: { lat: number; lng: number },
  exacta: boolean,
  puntos: { id: number; lat: number; lng: number; n: string; p: string }[],
  topZoom: number,
): string {
  const data = JSON.stringify(puntos);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html, body, #map { height: 100%; margin: 0; padding: 0; background:#e9e4ce; }
  .leaflet-popup-content { font-family: -apple-system, Roboto, sans-serif; margin: 10px 12px; }
  .bt-n { font-weight: 700; color:#26301f; font-size:14px; }
  .bt-p { color:#4d6d48; font-weight:700; margin-top:2px; font-size:13px; }
  /* Botón del globo: verde con texto BLANCO (se forza por encima del azul de Leaflet) */
  .leaflet-popup-content a.bt-ver, a.bt-ver:link, a.bt-ver:visited {
    display:inline-block; margin-top:8px; background:#4d6d48; color:#ffffff !important;
    padding:7px 16px; border-radius:999px; font-weight:700; font-size:13px;
    text-decoration:none; text-align:center;
  }
  /* Pin blanco propio (sin imágenes externas) */
  .pin-bt { background:transparent; border:0; }
  .pin-bt svg { filter: drop-shadow(0 2px 3px rgba(0,0,0,0.35)); }
  /* Control de zoom por debajo de la cabecera flotante */
  .leaflet-top.leaflet-left { margin-top: ${topZoom}px; }
  .leaflet-control-zoom a {
    color:#3d5730; font-weight:700;
  }
</style>
</head>
<body>
<div id="map"></div>
<script>
  var centro = [${centro.lat}, ${centro.lng}];
  var map = L.map('map', { zoomControl: true, attributionControl: true }).setView(centro, 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
  }).addTo(map);

  // Pin verde con borde y punto blanco al centro
  function pinVerde(){
    var svg = '<svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">'
      + '<path d="M16 1 C8 1 1 7 1 16 C1 27 16 41 16 41 C16 41 31 27 31 16 C31 7 24 1 16 1 Z" '
      + 'fill="#4d6d48" stroke="#ffffff" stroke-width="2.5"/>'
      + '<circle cx="16" cy="16" r="5.5" fill="#ffffff"/></svg>';
    return L.divIcon({ className:'pin-bt', html:svg, iconSize:[32,42], iconAnchor:[16,41], popupAnchor:[0,-36] });
  }

  // Ubicación del viajero
  ${exacta ? `
  L.circle(centro, { radius: 220, color:'#3d7e92', weight:2, fillColor:'#7bacca', fillOpacity:0.35 }).addTo(map);
  L.circleMarker(centro, { radius:7, color:'#fff', weight:2, fillColor:'#3d7e92', fillOpacity:1 }).addTo(map).bindPopup('Estás aquí');
  ` : ''}

  function enviar(id){
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ id: id }));
  }
  window.enviar = enviar;

  var puntos = ${data};
  var grupo = [];
  puntos.forEach(function(o){
    var m = L.marker([o.lat, o.lng], { icon: pinVerde() }).addTo(map);
    m.bindPopup('<div class="bt-n">'+o.n+'</div><div class="bt-p">'+o.p+'</div>'+
                '<a class="bt-ver" href="#" onclick="enviar('+o.id+');return false;">Ver experiencia</a>');
    grupo.push([o.lat, o.lng]);
  });
  if (grupo.length > 0) {
    grupo.push(centro);
    try { map.fitBounds(grupo, { padding:[48,48], maxZoom:14 }); } catch(e){}
  }
</script>
</body>
</html>`;
}

const s = StyleSheet.create({
  cab: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titulo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(246,244,228,0.95)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  recenter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(246,244,228,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pie: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: spacing.lg },
  avisoBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.blanco,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
  resumen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.blanco,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
  },
});
