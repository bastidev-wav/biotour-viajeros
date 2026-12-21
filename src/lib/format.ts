
const CLP = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

export function clp(valor: number | null | undefined): string {
  if (valor == null) return '—';
  return CLP.format(valor);
}

export function precioUnidad(unidad: string | null | undefined): string {
  if (unidad === 'persona') return 'por persona';
  if (unidad === 'noche') return 'por noche';
  return unidad ? `por ${unidad}` : '';
}

export function fechaCorta(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso.length <= 10 ? `${iso}T00:00:00` : iso);
  if (isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
}

export function hora(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso.replace(' ', 'T'));
  if (isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('es-CL', { hour: '2-digit', minute: '2-digit' }).format(d);
}

export function noches(inicio: string, fin: string): number {
  const a = new Date(`${inicio}T00:00:00`).getTime();
  const b = new Date(`${fin}T00:00:00`).getTime();
  if (isNaN(a) || isNaN(b) || b <= a) return 1;
  return Math.max(1, Math.round((b - a) / 86400000));
}

export interface EstiloEstado {
  texto: string;
  color: string;
  fondo: string;
}

export function estadoReserva(cod: string | null | undefined, nombre?: string | null): EstiloEstado {
  switch (cod) {
    case 'pendiente':
    case 'por_validar':
      return { texto: nombre ?? 'Pendiente', color: '#8a6d1f', fondo: '#f6edcf' };
    case 'reservada':
      return { texto: nombre ?? 'Confirmada', color: '#2f6b38', fondo: '#dcefdd' };
    case 'completada':
      return { texto: nombre ?? 'Completada', color: '#3d5730', fondo: '#e4ecd7' };
    case 'cancelada':
      return { texto: nombre ?? 'Cancelada', color: '#9c3a2f', fondo: '#f4ddd8' };
    default:
      return { texto: nombre ?? cod ?? '—', color: '#5a6149', fondo: '#eceade' };
  }
}

export function rating(valor: number | string | null | undefined): string | null {
  if (valor == null || valor === '') return null;
  const n = typeof valor === 'string' ? parseFloat(valor) : valor;
  if (isNaN(n) || n <= 0) return null;
  return n.toFixed(1);
}
