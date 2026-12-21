import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { useAuth } from './auth';

interface FavCtx {
  ids: Set<number>;
  esFavorito: (id: number) => boolean;
  alternar: (id: number) => Promise<void>;
  recargar: () => Promise<void>;
}

const Ctx = createContext<FavCtx | null>(null);

export function FavoritosProvider({ children }: { children: React.ReactNode }) {
  const { autenticado } = useAuth();
  const [ids, setIds] = useState<Set<number>>(new Set());

  const recargar = useCallback(async () => {
    if (!autenticado) {
      setIds(new Set());
      return;
    }
    try {
      const favs = await api.favoritos();
      setIds(new Set(favs.map((o) => o.id)));
    } catch {
    }
  }, [autenticado]);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  const alternar = useCallback(
    async (id: number) => {
      const esta = ids.has(id);
      setIds((prev) => {
        const n = new Set(prev);
        esta ? n.delete(id) : n.add(id);
        return n;
      });
      try {
        esta ? await api.quitarFavorito(id) : await api.agregarFavorito(id);
      } catch {
        setIds((prev) => {
          const n = new Set(prev);
          esta ? n.add(id) : n.delete(id);
          return n;
        });
      }
    },
    [ids],
  );

  const valor = useMemo<FavCtx>(
    () => ({ ids, esFavorito: (id) => ids.has(id), alternar, recargar }),
    [ids, alternar, recargar],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useFavoritos(): FavCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useFavoritos debe usarse dentro de <FavoritosProvider>');
  return ctx;
}
