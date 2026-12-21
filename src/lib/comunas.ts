export interface Comuna {
  slug: string;
  nombre: string;
}

export const COMUNAS: Comuna[] = [
  { slug: 'los-angeles', nombre: 'Los Ángeles' },
  { slug: 'antuco', nombre: 'Antuco' },
  { slug: 'cabrero', nombre: 'Cabrero' },
  { slug: 'laja', nombre: 'Laja' },
  { slug: 'mulchen', nombre: 'Mulchén' },
  { slug: 'nacimiento', nombre: 'Nacimiento' },
  { slug: 'negrete', nombre: 'Negrete' },
  { slug: 'quilaco', nombre: 'Quilaco' },
  { slug: 'quilleco', nombre: 'Quilleco' },
  { slug: 'san-rosendo', nombre: 'San Rosendo' },
  { slug: 'santa-barbara', nombre: 'Santa Bárbara' },
  { slug: 'tucapel', nombre: 'Tucapel' },
  { slug: 'yumbel', nombre: 'Yumbel' },
  { slug: 'alto-biobio', nombre: 'Alto Biobío' },
];

export function nombreComuna(slug: string | null | undefined): string | null {
  if (!slug) return null;
  return COMUNAS.find((c) => c.slug === slug)?.nombre ?? slug;
}
