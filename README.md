# BioTour - App de viajeros

Esta es la app movil de viajeros de BioTour, el marketplace de turismo local del Biobio.
Con la app el viajero explora experiencias, reserva, paga por transferencia, le escribe al
anfitrion y recibe avisos. Esta hecha con Expo y React Native (TypeScript) y se conecta a la
API del portal web.

- Package Android / Bundle iOS: `cl.biotour.viajeros`
- API de produccion: `https://biotourchile.cl/api/v1` (se configura en `app.json` > `expo.extra.apiBaseUrl`)

## Que trae

- Entrar con correo o con Google/Facebook. La sesion se guarda cifrada y el token se renueva solo.
- Explorar: categorias, destacados y buscador con filtros (comuna, personas, precio).
- Cerca: mapa con las experiencias cercanas (OpenStreetMap, sin API key).
- Ficha: fotos, servicios, politica de cancelacion, compartir y escribir al anfitrion por WhatsApp o chat.
- Reservar: elegir fechas y personas; la reserva queda pendiente hasta que el anfitrion la aprueba.
- Pagar: subir el comprobante de transferencia cuando la reserva esta aprobada.
- Mis reservas, favoritos, comparador, planifica tu viaje y contenido (blog, rutas, eventos).
- Idioma espanol / ingles.
- Notificaciones push (Expo): avisos cuando el anfitrion aprueba o rechaza la reserva.

## Como correrla

Necesitas Node 20+ y una cuenta de Expo/EAS.

1. `npm install`
2. `npx expo start`
3. Abrirla en un dispositivo con dev build (o Expo Go para pruebas basicas).

## Build

- Prueba (APK): `eas build -p android --profile preview`
- Produccion: `eas build -p android --profile production`

Para que lleguen las notificaciones en Android hay que subir la llave FCM V1 a las
credenciales de EAS del proyecto en Expo.

## Estructura

- `src/app`: pantallas y navegacion (expo-router)
- `src/lib`: api, auth y estados globales (favoritos, carrito, comparador, idioma)
- `src/components`: componentes reutilizables
- `src/theme`: colores y tokens de diseno

## Configuracion

- URL de la API: `app.json` > `expo.extra.apiBaseUrl`
- Client id de Google/Facebook: `app.json` > `expo.extra`
- La app solo consume la API; el backend (portal web) va en su propio repo.
