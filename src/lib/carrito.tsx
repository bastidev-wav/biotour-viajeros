import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { Oferta } from './types';

export interface ItemCarrito {
  oferta: Oferta;
  fecha_inicio: string;
  fecha_fin: string;
  personas: number;
}

function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function masDias(base: Date, n: number): Date {
  const x = new Date(base);
  x.setDate(x.getDate() + n);
  return x;
}

interface CarritoCtx {
  items: ItemCarrito[];
  tiene: (id: number) => boolean;
  agregar: (o: Oferta) => void;
  actualizar: (id: number, patch: Partial<Omit<ItemCarrito, 'oferta'>>) => void;
  quitar: (id: number) => void;
  limpiar: () => void;
  count: number;
}

const Ctx = createContext<CarritoCtx | null>(null);

export function CarritoProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);

  const tiene = useCallback((id: number) => items.some((i) => i.oferta.id === id), [items]);

  const agregar = useCallback((o: Oferta) => {
    setItems((prev) => {
      if (prev.some((i) => i.oferta.id === o.id)) return prev;
      const hoy = new Date();
      return [...prev, { oferta: o, fecha_inicio: iso(masDias(hoy, 1)), fecha_fin: iso(masDias(hoy, 2)), personas: 1 }];
    });
  }, []);

  const actualizar = useCallback((id: number, patch: Partial<Omit<ItemCarrito, 'oferta'>>) => {
    setItems((prev) => prev.map((i) => (i.oferta.id === id ? { ...i, ...patch } : i)));
  }, []);

  const quitar = useCallback((id: number) => setItems((prev) => prev.filter((i) => i.oferta.id !== id)), []);
  const limpiar = useCallback(() => setItems([]), []);

  const valor = useMemo<CarritoCtx>(
    () => ({ items, tiene, agregar, actualizar, quitar, limpiar, count: items.length }),
    [items, tiene, agregar, actualizar, quitar, limpiar],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useCarrito(): CarritoCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCarrito debe usarse dentro de <CarritoProvider>');
  return ctx;
}
