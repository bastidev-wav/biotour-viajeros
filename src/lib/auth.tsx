import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { api, ApiError, configurarTokens, registrarCallbacks } from './api';
import { registrarNotificaciones, ultimoTokenPush } from './notificaciones';
import type { Sesion, Usuario } from './types';

const K_ACCESS = 'bt_access';
const K_REFRESH = 'bt_refresh';
const K_USUARIO = 'bt_usuario';

interface AuthCtx {
  cargando: boolean;
  usuario: Usuario | null;
  autenticado: boolean;
  login: (email: string, password: string) => Promise<void>;
  registro: (datos: {
    nombre: string;
    apellidos: string;
    email: string;
    password: string;
    telefono?: string;
    pais?: string;
  }) => Promise<void>;
  loginSocial: (proveedor: 'google' | 'facebook', token: string) => Promise<void>;
  logout: () => Promise<void>;
  refrescarUsuario: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

async function guardar(k: string, v: string) {
  try {
    await SecureStore.setItemAsync(k, v);
  } catch {
  }
}
async function borrar(k: string) {
  try {
    await SecureStore.deleteItemAsync(k);
  } catch {
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [cargando, setCargando] = useState(true);
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const aplicarSesion = useCallback(async (s: Sesion) => {
    configurarTokens(s.access_token, s.refresh_token);
    setUsuario(s.usuario);
    await guardar(K_ACCESS, s.access_token);
    await guardar(K_REFRESH, s.refresh_token);
    await guardar(K_USUARIO, JSON.stringify(s.usuario));
  }, []);

  const cerrarLocal = useCallback(async () => {
    configurarTokens(null, null);
    setUsuario(null);
    await borrar(K_ACCESS);
    await borrar(K_REFRESH);
    await borrar(K_USUARIO);
  }, []);

  useEffect(() => {
    registrarCallbacks({
      onTokens: (access, refresh) => {
        void guardar(K_ACCESS, access);
        void guardar(K_REFRESH, refresh);
      },
      onLogout: () => {
        void cerrarLocal();
      },
    });
  }, [cerrarLocal]);

  useEffect(() => {
    if (!usuario) return;
    void (async () => {
      const token = await registrarNotificaciones();
      if (token) {
        try {
          await api.registrarDispositivo(token, Platform.OS);
        } catch {
        }
      }
    })();
  }, [usuario?.id]);

  useEffect(() => {
    (async () => {
      try {
        const [access, refresh, usuarioStr] = await Promise.all([
          SecureStore.getItemAsync(K_ACCESS),
          SecureStore.getItemAsync(K_REFRESH),
          SecureStore.getItemAsync(K_USUARIO),
        ]);
        if (access && refresh) {
          configurarTokens(access, refresh);
          if (usuarioStr) setUsuario(JSON.parse(usuarioStr) as Usuario);
          try {
            const u = await api.me();
            setUsuario(u);
            await guardar(K_USUARIO, JSON.stringify(u));
          } catch (e) {
            if (e instanceof ApiError && e.http === 401) await cerrarLocal();
          }
        }
      } finally {
        setCargando(false);
      }
    })();
  }, [cerrarLocal]);

  const login = useCallback(
    async (email: string, password: string) => {
      const s = await api.login(email, password);
      await aplicarSesion(s);
    },
    [aplicarSesion],
  );

  const registro = useCallback<AuthCtx['registro']>(
    async (datos) => {
      const s = await api.registro(datos);
      await aplicarSesion(s);
    },
    [aplicarSesion],
  );

  const loginSocial = useCallback<AuthCtx['loginSocial']>(
    async (proveedor, token) => {
      const s = await api.social(proveedor, token);
      await aplicarSesion(s);
    },
    [aplicarSesion],
  );

  const logout = useCallback(async () => {
    const token = ultimoTokenPush();
    if (token) {
      try {
        await api.eliminarDispositivo(token);
      } catch {
      }
    }
    await api.logout();
    await cerrarLocal();
  }, [cerrarLocal]);

  const refrescarUsuario = useCallback(async () => {
    try {
      const u = await api.me();
      setUsuario(u);
      await guardar(K_USUARIO, JSON.stringify(u));
    } catch {
    }
  }, []);

  const valor = useMemo<AuthCtx>(
    () => ({ cargando, usuario, autenticado: !!usuario, login, registro, loginSocial, logout, refrescarUsuario }),
    [cargando, usuario, login, registro, loginSocial, logout, refrescarUsuario],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
