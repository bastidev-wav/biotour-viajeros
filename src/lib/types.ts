
export type Rol = 'viajero' | 'pyme' | 'admin';

export interface Usuario {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  rol: Rol;
  telefono: string | null;
  avatar: string | null;
  pyme_id: number | null;
}

export interface Sesion {
  access_token: string;
  refresh_token: string;
  token_type: 'Bearer';
  expires_in: number;
  usuario: Usuario;
}

export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  icono: string | null;
}

export interface Oferta {
  id: number;
  slug: string | null;
  nombre: string;
  descripcion: string;
  precio: number;
  unidad_precio: 'noche' | 'persona' | string;
  capacidad: number;
  comuna: string | null;
  categoria: { nombre: string | null; slug: string | null; icono: string | null };
  ubicacion: { lat: number | null; lng: number | null };
  rating: number | string | null;
  imagen: string | null;
  politica_cancelacion: string | null;
  distancia_km?: number;
  imagenes?: string[];
  servicios?: string[];
  operador?: string | null;
  relacionadas?: Oferta[];
  resenas?: Resena[];
  resenas_total?: number;
}

export interface Resena {
  estrellas: number;
  comentario: string;
  autor: string | null;
  creada_en: string | null;
}

export type EstadoReserva =
  | 'pendiente'
  | 'por_validar'
  | 'reservada'
  | 'completada'
  | 'cancelada'
  | string;

export interface Reserva {
  codigo: string;
  estado: EstadoReserva | null;
  estado_nombre: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  personas: number;
  monto_total: number;
  codigo_confirmacion: string | null;
  expira_en: string | null;
  creado_en: string | null;
  oferta: {
    id: number | null;
    nombre: string | null;
    slug: string | null;
    comuna: string | null;
    unidad_precio: string | null;
    imagen: string | null;
  };
}

export interface Conversacion {
  id: number;
  titular: string;
  oferta: string | null;
  asunto: string | null;
  ultimo: string;
  ultimo_en: string | null;
  no_leidos: number;
  actualizada_en: string | null;
}

export interface Mensaje {
  id: number;
  cuerpo: string;
  adjunto: string | null;
  mio: boolean;
  autor: string | null;
  leido: boolean;
  creado_en: string;
}

export interface Hilo {
  conversacion_id: number;
  asunto: string | null;
  mensajes: Mensaje[];
}

export interface StatsViajero {
  reservas: { total: number; pendientes: number; confirmadas: number; completadas: number };
  favoritos: number;
  mensajes_no_leidos: number;
}

export interface PerfilViajero {
  usuario: Usuario & { pais?: string | null; ciudad?: string | null; intereses?: string[]; recibir_novedades?: boolean };
  stats: StatsViajero;
}

export type TipoContenido = 'blog' | 'ruta' | 'evento';

export interface Contenido {
  tipo: string;
  slug: string;
  titulo: string;
  resumen: string | null;
  imagen: string | null;
  publicado_en: string | null;
  cuerpo?: string;
}

export interface CuentaBancaria {
  banco: string | null;
  tipo_cuenta: string | null;
  numero_cuenta: string | null;
  titular: string | null;
  rut_titular: string | null;
  email: string | null;
}

export interface InfoPago {
  codigo: string;
  estado_reserva: string | null;
  monto: number;
  pyme: string | null;
  pagable: boolean;
  pago: {
    estado: string | null;
    subido_en: string | null;
    validado_en: string | null;
    motivo_rechazo: string | null;
  } | null;
  cuentas: CuentaBancaria[];
}

export interface Meta {
  pagina: number;
  por_pagina: number;
  total: number;
  total_paginas: number;
}
