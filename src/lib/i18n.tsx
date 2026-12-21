import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Idioma = 'es' | 'en';
const CLAVE = 'bt_idioma';

const dict = {
  es: {
    tab_explorar: 'Explorar',
    tab_buscar: 'Buscar',
    tab_cerca: 'Cerca',
    tab_reservas: 'Reservas',
    tab_perfil: 'Perfil',
    saludo_manana: 'Buenos días',
    saludo_tarde: 'Buenas tardes',
    saludo_noche: 'Buenas noches',
    home_desc: '{nombre}, descubre el Biobío',
    home_buscar_ph: '¿Qué experiencia buscas hoy?',
    home_planifica: 'Planifica tu viaje',
    home_explora_cat: 'Explora por categoría',
    home_destacados: 'Destacados de la semana',
    home_vertodo: 'Ver todo',
    home_sin_exp: 'Aún no hay experiencias',
    home_sin_exp_det: 'Vuelve pronto: los anfitriones están publicando.',
    perfil_favoritos: 'Mis favoritos',
    perfil_reservas: 'Mis reservas',
    perfil_mensajes: 'Mensajes',
    perfil_editar: 'Editar perfil',
    perfil_descubre: 'Descubre',
    perfil_blog: 'Blog y consejos',
    perfil_rutas: 'Rutas e itinerarios',
    perfil_eventos: 'Eventos',
    perfil_idioma: 'Idioma',
    perfil_sincomision: 'Sin comisiones · turismo local',
    perfil_cerrar: 'Cerrar sesión',
    perfil_slogan: 'BioTour · Vive el Biobío de verdad',
    blog_titulo: 'Blog y consejos',
    rutas_titulo: 'Rutas e itinerarios',
    eventos_titulo: 'Eventos',
    contenido_vacio_titulo: 'Próximamente',
    contenido_vacio_det: 'Estamos preparando contenido para ti. ¡Vuelve pronto!',
    contenido_leer: 'Leer',
    pago_titulo: 'Pago de la reserva',
    pago_monto: 'Monto a transferir',
    pago_datos: 'Datos para transferir',
    pago_sin_cuentas: 'El anfitrión aún no cargó una cuenta. Coordina el pago por el chat.',
    pago_subir: 'Subir comprobante',
    pago_cambiar: 'Cambiar comprobante',
    pago_no_pagable: 'El pago se habilita cuando el anfitrión aprueba tu reserva.',
    pago_estado_por_validar: 'Comprobante enviado · en validación',
    pago_estado_validado: 'Pago validado ✓',
    pago_estado_rechazado: 'Comprobante rechazado',
    pago_ok: 'Comprobante enviado. El anfitrión lo validará.',
    pago_aviso: 'Transfiere a la cuenta del anfitrión y sube una foto del comprobante. Comisión BioTour $0.',
    reintentar: 'Reintentar',
    ver_detalle: 'Ver detalle',
  },
  en: {
    tab_explorar: 'Explore',
    tab_buscar: 'Search',
    tab_cerca: 'Nearby',
    tab_reservas: 'Bookings',
    tab_perfil: 'Profile',
    saludo_manana: 'Good morning',
    saludo_tarde: 'Good afternoon',
    saludo_noche: 'Good evening',
    home_desc: '{nombre}, discover Biobío',
    home_buscar_ph: 'What experience are you looking for?',
    home_planifica: 'Plan your trip',
    home_explora_cat: 'Explore by category',
    home_destacados: 'Featured this week',
    home_vertodo: 'See all',
    home_sin_exp: 'No experiences yet',
    home_sin_exp_det: 'Check back soon: hosts are publishing.',
    perfil_favoritos: 'My favorites',
    perfil_reservas: 'My bookings',
    perfil_mensajes: 'Messages',
    perfil_editar: 'Edit profile',
    perfil_descubre: 'Discover',
    perfil_blog: 'Blog & tips',
    perfil_rutas: 'Routes & itineraries',
    perfil_eventos: 'Events',
    perfil_idioma: 'Language',
    perfil_sincomision: 'No fees · local tourism',
    perfil_cerrar: 'Log out',
    perfil_slogan: 'BioTour · Experience the real Biobío',
    blog_titulo: 'Blog & tips',
    rutas_titulo: 'Routes & itineraries',
    eventos_titulo: 'Events',
    contenido_vacio_titulo: 'Coming soon',
    contenido_vacio_det: "We're preparing content for you. Check back soon!",
    contenido_leer: 'Read',
    pago_titulo: 'Booking payment',
    pago_monto: 'Amount to transfer',
    pago_datos: 'Transfer details',
    pago_sin_cuentas: "The host hasn't added an account yet. Arrange payment via chat.",
    pago_subir: 'Upload receipt',
    pago_cambiar: 'Change receipt',
    pago_no_pagable: 'Payment opens once the host approves your booking.',
    pago_estado_por_validar: 'Receipt sent · under review',
    pago_estado_validado: 'Payment verified ✓',
    pago_estado_rechazado: 'Receipt rejected',
    pago_ok: 'Receipt sent. The host will verify it.',
    pago_aviso: "Transfer to the host's account and upload a photo of the receipt. BioTour fee $0.",
    reintentar: 'Retry',
    ver_detalle: 'View detail',
  },
} as const;

export type ClaveI18n = keyof (typeof dict)['es'];

interface I18nCtx {
  idioma: Idioma;
  setIdioma: (i: Idioma) => void;
  t: (clave: ClaveI18n, vars?: Record<string, string | number>) => string;
}

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [idioma, setIdiomaState] = useState<Idioma>('es');

  useEffect(() => {
    SecureStore.getItemAsync(CLAVE)
      .then((v) => {
        if (v === 'es' || v === 'en') setIdiomaState(v);
      })
      .catch(() => {});
  }, []);

  const setIdioma = useCallback((i: Idioma) => {
    setIdiomaState(i);
    SecureStore.setItemAsync(CLAVE, i).catch(() => {});
  }, []);

  const t = useCallback(
    (clave: ClaveI18n, vars?: Record<string, string | number>) => {
      let s: string = (dict[idioma] as Record<string, string>)[clave] ?? (dict.es as Record<string, string>)[clave] ?? clave;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
      }
      return s;
    },
    [idioma],
  );

  const valor = useMemo<I18nCtx>(() => ({ idioma, setIdioma, t }), [idioma, setIdioma, t]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useI18n(): I18nCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n debe usarse dentro de <I18nProvider>');
  return ctx;
}
