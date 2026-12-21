import { Caveat_600SemiBold } from '@expo-google-fonts/caveat';
import {
  Oswald_500Medium,
  Oswald_600SemiBold,
  Oswald_700Bold,
} from '@expo-google-fonts/oswald';
import {
  Quicksand_500Medium,
  Quicksand_600SemiBold,
  Quicksand_700Bold,
} from '@expo-google-fonts/quicksand';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/lib/auth';
import { CarritoProvider } from '@/lib/carrito';
import { FavoritosProvider } from '@/lib/favoritos';
import { I18nProvider } from '@/lib/i18n';
import { colors } from '@/theme/colors';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fuentesListas] = useFonts({
    Oswald_500Medium,
    Oswald_600SemiBold,
    Oswald_700Bold,
    Quicksand_500Medium,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
    Caveat_600SemiBold,
  });

  useEffect(() => {
    if (fuentesListas) SplashScreen.hideAsync().catch(() => {});
  }, [fuentesListas]);

  if (!fuentesListas) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <I18nProvider>
        <AuthProvider>
          <FavoritosProvider>
          <CarritoProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.crema },
              headerTintColor: colors.verde,
              headerTitleStyle: { fontFamily: 'Oswald_600SemiBold', color: colors.texto },
              headerShadowVisible: false,
              contentStyle: { backgroundColor: colors.crema },
            }}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="oferta/[id]" options={{ title: '', headerTransparent: true }} />
            <Stack.Screen name="reservar/[id]" options={{ title: 'Solicitar reserva', presentation: 'modal' }} />
            <Stack.Screen name="chat/[id]" options={{ title: 'Conversación' }} />
            <Stack.Screen name="favoritos" options={{ title: 'Mis favoritos', headerShown: true }} />
            <Stack.Screen name="mensajes" options={{ title: 'Mensajes', headerShown: true }} />
            <Stack.Screen name="planifica" options={{ title: 'Planifica tu viaje', headerShown: true }} />
            <Stack.Screen name="carrito" options={{ title: 'Mi carrito', headerShown: true }} />
            <Stack.Screen name="contenido/[tipo]" options={{ headerShown: true }} />
            <Stack.Screen name="contenido/[tipo]/[slug]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="pago/[codigo]" options={{ headerShown: true }} />
          </Stack>
          </CarritoProvider>
          </FavoritosProvider>
        </AuthProvider>
        </I18nProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
