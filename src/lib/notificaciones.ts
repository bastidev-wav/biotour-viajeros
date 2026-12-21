import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { colors } from '@/theme/colors';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let registrado = false;
let ultimoToken: string | null = null;

export async function registrarNotificaciones(): Promise<string | null> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'General',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: colors.verde,
    }).catch(() => {});
  }

  if (!Device.isDevice) return null;

  try {
    const actual = await Notifications.getPermissionsAsync();
    let estado = actual.status;
    if (estado !== 'granted' && actual.canAskAgain) {
      estado = (await Notifications.requestPermissionsAsync()).status;
    }
    if (estado !== 'granted') return null;
  } catch {
    return null;
  }

  const projectId =
    (Constants.expoConfig?.extra as any)?.eas?.projectId ?? (Constants as any).easConfig?.projectId;
  if (!projectId) {
    registrado = true;
    return null;
  }
  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    registrado = true;
    ultimoToken = data;
    return data;
  } catch {
    return null;
  }
}

export function yaRegistrado(): boolean {
  return registrado;
}

export function ultimoTokenPush(): string | null {
  return ultimoToken;
}

export async function notificar(titulo: string, cuerpo: string) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: cuerpo },
      trigger: null,
    });
  } catch {
  }
}
