# Libra App

Nueva aplicación móvil de Libra en React Native y Expo. La primera entrega migra el recorrido de solicitud y atención del repositorio [wrench-wagon-way](https://github.com/torresmarcoa/wrench-wagon-way): inicio de sesión, catálogo, SOS, ubicación actual, solicitudes, aceptación por proveedor y cambios de estado. La base conserva el esquema y las funciones existentes de Supabase en `supabase/`.

Si continúas el desarrollo desde otra computadora o desde otro chat, lee primero [`docs/continuidad.md`](docs/continuidad.md).

## Organización

- `apps/mobile`: aplicación Android/iOS.
- `supabase`: migraciones y Edge Functions del proyecto original, copiadas como base de revisión. No se aplican automáticamente.
- El panel administrativo web permanece en el repositorio original durante esta primera entrega.

## Ejecutar

Requiere Node.js y un proyecto Supabase **de pruebas separado del proyecto de Lovable** con el esquema de `supabase/`. Para compilar Android localmente se necesita Android Studio; con un Android físico también se puede crear una [compilación de desarrollo en la nube](https://docs.expo.dev/develop/development-builds/introduction/) e instalarla sin Android Studio. Para compilar iOS localmente se requiere Xcode. El proyecto de Lovable está bloqueado en el cliente móvil para evitar escrituras accidentales durante esta fase.

```sh
cd apps/mobile
npm ci
cp .env.example .env.local
# Completar las dos variables EXPO_PUBLIC_SUPABASE_* con los datos del proyecto de pruebas
# Si Android Studio está instalado:
npx expo run:android
```

En un iPhone o simulador iOS, usar `npx expo run:ios` desde macOS con Xcode. Después del primer build, `npx expo start --dev-client` permite actualizar el código JavaScript sin compilar todo de nuevo.

La aplicación exige `EXPO_PUBLIC_APP_ENV=development` para habilitar la creación de solicitudes en esta fase. Usa exclusivamente datos y cuentas de prueba. La clave de `service_role` de Supabase y las claves secretas de Stripe nunca van en la app.

## Alcance de esta entrega

El recorrido de solicitud usa la tabla existente `service_requests` y los estados `pending → accepted → enroute → arrived → in_progress → completed`. La app muestra las solicitudes del cliente, las pendientes compatibles para un proveedor aprobado, y recibe actualizaciones mediante Supabase Realtime. El GPS del proveedor funciona mientras la aplicación está abierta.

Antes de probar el recorrido completo hay que crear en Supabase de pruebas un cliente y un proveedor aprobado, con sus roles en `user_roles`. Faltan en la migración móvil el seguimiento GPS en segundo plano, evidencias, cobro móvil, altas de proveedores y equivalencia de todas las pantallas. Ninguna de esas funciones se considera validada con esta entrega.
