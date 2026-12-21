import { useCallback, useEffect, useState } from 'react';
import { ApiError } from './api';

export function useCargar<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [datos, setDatos] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const correr = useCallback(fn, deps);

  const cargar = useCallback(
    async (esRefresco = false) => {
      esRefresco ? setRefrescando(true) : setCargando(true);
      setError(null);
      try {
        setDatos(await correr());
      } catch (e) {
        setError(e instanceof ApiError ? e.message : 'No se pudieron cargar los datos.');
      } finally {
        setCargando(false);
        setRefrescando(false);
      }
    },
    [correr],
  );

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return { datos, cargando, refrescando, error, refrescar: () => cargar(true), recargar: () => cargar() };
}
