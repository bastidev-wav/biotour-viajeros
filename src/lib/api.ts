import Constants from 'expo-constants';
import type {
  Categoria,
  Contenido,
  Conversacion,
  Hilo,
  InfoPago,
  Meta,
  Oferta,
  PerfilViajero,
  Reserva,
  Sesion,
  TipoContenido,
  Usuario,
} from './types';

export const API_BASE_URL: string =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ?? 'https://biotourchile.cl/api/v1';

export class ApiError extends Error {
  codigo: string;
  http: number;
  detalles?: Record<string, string>;
  constructor(codigo: string, mensaje: string, http: number, detalles?: Record<string, string>) {
    super(mensaje);
    this.name = 'ApiError';
    this.codigo = codigo;
    this.http = http;
    this.detalles = detalles;
  }
}

let accessToken: string | null = null;
let refreshToken: string | null = null;
let onTokens: ((access: string, refresh: string) => void) | null = null;
let onLogout: (() => void) | null = null;

export function configurarTokens(access: string | null, refresh: string | null) {
  accessToken = access;
  refreshToken = refresh;
}

export function registrarCallbacks(cbs: {
  onTokens?: (access: string, refresh: string) => void;
  onLogout?: () => void;
}) {
  onTokens = cbs.onTokens ?? null;
  onLogout = cbs.onLogout ?? null;
}

function qs(query?: Record<string, string | number | undefined | null>): string {
  if (!query) return '';
  const p = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.append(k, String(v));
  });
  const s = p.toString();
  return s ? `?${s}` : '';
}

interface Opciones {
  query?: Record<string, string | number | undefined | null>;
  body?: unknown;
  form?: FormData;
  auth?: boolean;
  _reintento?: boolean;
}

async function crudo<T>(
  metodo: string,
  ruta: string,
  opts: Opciones = {},
): Promise<{ data: T; meta?: Meta }> {
  const { query, body, form, auth = true } = opts;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let payload: BodyInit | undefined;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let resp: Response;
  try {
    resp = await fetch(`${API_BASE_URL}/${ruta}${qs(query)}`, { method: metodo, headers, body: payload });
  } catch {
    throw new ApiError('red', 'No se pudo conectar con BioTour. Revisa tu conexión.', 0);
  }

  if (resp.status === 401 && auth && !opts._reintento && refreshToken) {
    const ok = await refrescar();
    if (ok) return crudo<T>(metodo, ruta, { ...opts, _reintento: true });
    onLogout?.();
    throw new ApiError('sesion_expirada', 'Tu sesión expiró. Vuelve a ingresar.', 401);
  }

  let json: any = null;
  try {
    json = await resp.json();
  } catch {
  }

  if (!resp.ok || (json && json.ok === false)) {
    const e = json?.error ?? {};
    throw new ApiError(e.codigo ?? 'error', e.mensaje ?? 'Ocurrió un error.', resp.status, e.detalles);
  }

  return { data: json?.data as T, meta: json?.meta as Meta | undefined };
}

async function refrescar(): Promise<boolean> {
  if (!refreshToken) return false;
  try {
    const resp = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    const json = await resp.json();
    if (!resp.ok || json?.ok === false) return false;
    accessToken = json.data.access_token;
    refreshToken = json.data.refresh_token;
    onTokens?.(accessToken!, refreshToken!);
    return true;
  } catch {
    return false;
  }
}

async function get<T>(ruta: string, query?: Opciones['query'], auth = true) {
  return crudo<T>('GET', ruta, { query, auth });
}
async function post<T>(ruta: string, body?: unknown, auth = true) {
  return (await crudo<T>('POST', ruta, { body, auth })).data;
}

export const api = {
  async login(email: string, password: string): Promise<Sesion> {
    return post<Sesion>('auth/login', { email, password }, false);
  },
  async registro(datos: {
    nombre: string;
    apellidos: string;
    email: string;
    password: string;
    telefono?: string;
    pais?: string;
  }): Promise<Sesion> {
    return post<Sesion>('auth/registro', datos, false);
  },
  async logout(): Promise<void> {
    try {
      if (refreshToken) await post('auth/logout', { refresh_token: refreshToken }, false);
    } catch {
    }
  },
  async social(proveedor: 'google' | 'facebook', token: string): Promise<Sesion> {
    return post<Sesion>('auth/social', { proveedor, token }, false);
  },
  async me(): Promise<Usuario> {
    return (await get<Usuario>('auth/me')).data;
  },

  async categorias(): Promise<Categoria[]> {
    return (await get<Categoria[]>('categorias')).data;
  },
  async destacados(limite = 8): Promise<Oferta[]> {
    return (await get<Oferta[]>('ofertas/destacados', { limite })).data;
  },
  async ofertas(filtros: {
    q?: string;
    categoria?: string;
    comuna?: string;
    personas?: number;
    precio_min?: number;
    precio_max?: number;
    orden?: 'precio_asc' | 'precio_desc' | 'relevancia';
    page?: number;
    por_pagina?: number;
  } = {}): Promise<{ data: Oferta[]; meta?: Meta }> {
    return get<Oferta[]>('ofertas', filtros);
  },
  async cerca(lat: number, lng: number, limite = 12): Promise<Oferta[]> {
    return (await get<Oferta[]>('ofertas/cerca', { lat, lng, limite })).data;
  },
  async oferta(id: number): Promise<Oferta> {
    return (await get<Oferta>(`ofertas/${id}`)).data;
  },

  async contenido(tipo: TipoContenido): Promise<Contenido[]> {
    return (await get<Contenido[]>(`contenido/${tipo}`)).data;
  },
  async contenidoDetalle(tipo: TipoContenido, slug: string): Promise<Contenido> {
    return (await get<Contenido>(`contenido/${tipo}/${slug}`)).data;
  },

  async favoritos(): Promise<Oferta[]> {
    return (await get<Oferta[]>('favoritos')).data;
  },
  async agregarFavorito(ofertaId: number): Promise<void> {
    await post(`favoritos/${ofertaId}`);
  },
  async quitarFavorito(ofertaId: number): Promise<void> {
    await crudo('DELETE', `favoritos/${ofertaId}`);
  },

  async reservas(): Promise<Reserva[]> {
    return (await get<Reserva[]>('reservas')).data;
  },
  async reserva(codigo: string): Promise<Reserva> {
    return (await get<Reserva>(`reservas/${codigo}`)).data;
  },
  async crearReserva(datos: {
    oferta_id: number;
    fecha_inicio: string;
    fecha_fin: string;
    personas: number;
  }): Promise<{ reserva: Reserva | null; noches: number; mensaje: string }> {
    return post('reservas', datos);
  },
  async cancelarReserva(codigo: string): Promise<{ mensaje: string }> {
    return post(`reservas/${codigo}/cancelar`);
  },
  async resenar(codigo: string, estrellas: number, comentario: string): Promise<{ mensaje: string }> {
    return post(`reservas/${codigo}/resena`, { estrellas, comentario });
  },
  async pagoInfo(codigo: string): Promise<InfoPago> {
    return (await get<InfoPago>(`reservas/${codigo}/pago`)).data;
  },
  async subirComprobante(
    codigo: string,
    imagen: { uri: string; nombre?: string; tipo?: string },
  ): Promise<{ mensaje: string }> {
    const form = new FormData();
    form.append('comprobante', {
      uri: imagen.uri,
      name: imagen.nombre ?? 'comprobante.jpg',
      type: imagen.tipo ?? 'image/jpeg',
    } as unknown as Blob);
    return (await crudo<{ mensaje: string }>('POST', `reservas/${codigo}/pago`, { form })).data;
  },

  async registrarDispositivo(token: string, plataforma?: string): Promise<void> {
    await post('dispositivo', { token, plataforma });
  },
  async eliminarDispositivo(token: string): Promise<void> {
    await crudo('DELETE', 'dispositivo', { body: { token } });
  },

  async perfil(): Promise<PerfilViajero> {
    return (await get<PerfilViajero>('perfil')).data;
  },
  async actualizarPerfil(datos: Record<string, unknown>): Promise<PerfilViajero> {
    return post<PerfilViajero>('perfil', datos);
  },

  async conversaciones(): Promise<Conversacion[]> {
    return (await get<Conversacion[]>('conversaciones')).data;
  },
  async conversacion(id: number): Promise<Hilo> {
    return (await get<Hilo>(`conversaciones/${id}`)).data;
  },
  async iniciarConversacion(ofertaId: number, mensaje?: string): Promise<{ conversacion_id: number }> {
    return post('conversaciones', { oferta_id: ofertaId, mensaje });
  },
  async enviarMensaje(
    id: number,
    cuerpo: string,
    imagen?: { uri: string; nombre?: string; tipo?: string } | null,
  ): Promise<{ mensaje: string }> {
    if (imagen?.uri) {
      const form = new FormData();
      if (cuerpo) form.append('cuerpo', cuerpo);
      form.append('adjunto', {
        uri: imagen.uri,
        name: imagen.nombre ?? 'foto.jpg',
        type: imagen.tipo ?? 'image/jpeg',
      } as unknown as Blob);
      return (await crudo<{ mensaje: string }>('POST', `conversaciones/${id}/mensajes`, { form })).data;
    }
    return post(`conversaciones/${id}/mensajes`, { cuerpo });
  },

  async ping(): Promise<unknown> {
    return (await get('ping', undefined, false)).data;
  },
};
