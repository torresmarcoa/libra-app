# Continuidad del desarrollo de Libra

Este archivo permite retomar el trabajo desde otra computadora o un chat nuevo de Codex. Actualízalo cuando cambie una decisión importante o se complete una parte del MVP.

## Objetivo y fuentes

- Migrar el avance de la aplicación web de Lovable a una aplicación instalable para Android e iOS. La primera meta es igualar los flujos existentes; después vendrán las funciones nuevas.
- Repositorio original, solo como fuente y referencia: [`torresmarcoa/wrench-wagon-way`](https://github.com/torresmarcoa/wrench-wagon-way).
- Repositorio nuevo y destino de los cambios: [`torresmarcoa/libra-app`](https://github.com/torresmarcoa/libra-app).
- [Requisición e historias de usuario](https://docs.google.com/document/d/1LtG9ZSIi3x1yc226yuPMcFyQldffx7IpVIAUWHB9dmk/edit?usp=sharing). El documento menciona Kotlin Multiplatform, pero el dueño del proyecto confirmó que no es una exigencia contractual.
- Tecnología acordada: React Native con TypeScript y Expo para móvil. Conservar Supabase como backend y evaluar la adaptación de Stripe al flujo móvil. El panel administrativo permanece web.
- Usar la aplicación Lovable como referencia visual inicial. Si las pantallas de Canva difieren y son las aprobadas, pedir el enlace y actualizar esa referencia.

## Estado comprobado

- `apps/mobile` contiene una **base móvil inicial**, no la migración completa ni una réplica visual de Lovable.
- Implementa acceso, catálogo, SOS y solicitudes **de prueba** con GPS actual; vista de solicitudes del cliente; disponibilidad y GPS del proveedor mientras la app está abierta; ofertas cercanas, aceptación y cambios de estado.
- `supabase/` conserva las 39 migraciones y las Edge Functions copiadas del origen. Todavía no se aplicaron a un proyecto nuevo ni se probaron allí. El panel administrativo sigue en el repositorio original.
- El usuario confirmó que **solo existe el Supabase utilizado por Lovable**. No hay proyecto de pruebas. La app nueva bloquea expresamente ese host en `apps/mobile/src/lib/backend.ts` para evitar escrituras de prueba. No conectar ni probar contra ese proyecto.
- No se han configurado credenciales en `apps/mobile/.env.local`, generado una APK ni probado la app en un dispositivo. En la computadora inicial no se encontraron Android Studio, Xcode ni Docker.
- Verificaciones realizadas: `npm run typecheck`, `npx expo export --platform android` y `npx expo-doctor` (20 de 20 comprobaciones). Verifican tipos, empaquetado JavaScript y compatibilidad, no el flujo real entre dos dispositivos.

## Siguiente trabajo

1. Continuar la migración visual y funcional de las pantallas vigentes del origen. Empezar por inicio del cliente, solicitud/SOS, seguimiento y vista del proveedor. Comparar con el flujo real antes de copiar componentes web.
2. Preparar un Supabase de pruebas separado, aplicar y revisar allí las migraciones, crear cuentas de cliente y proveedor aprobado. No copiar datos reales para esta prueba.
3. Crear una compilación de desarrollo de Expo para un Android físico o emulador. Con el teléfono se puede instalar una APK de desarrollo una vez y luego cargar cambios con el QR de `npx expo start --dev-client`. Una APK de revisión puede funcionar sin el servidor de desarrollo.
4. Probar solicitud → aceptación → enroute → arrived → in_progress → completed con dos cuentas y verificar Realtime y GPS. Seguir el detalle de pendientes en [`migracion-mvp.md`](migracion-mvp.md).
5. Después integrar evidencias, pagos, ubicación en segundo plano, cuentas corporativas y panel separado conforme se confirme su alcance.

## Preparar otra computadora

Clonar `libra-app`, abrir esa carpeta en Codex y ejecutar `npm ci` dentro de `apps/mobile`. Leer el `README.md`, este archivo y `docs/migracion-mvp.md`. Revisar `git status` y la rama antes de editar. Configurar `apps/mobile/.env.local` **solo con la URL y la clave publicable de un Supabase de pruebas**, cuando exista; nunca subirlo a Git. No se necesitan claves secretas en la app.

Mensaje útil para un chat nuevo:

> Continúa el proyecto Libra en este repositorio. Lee `README.md`, `docs/continuidad.md` y `docs/migracion-mvp.md`; revisa el estado de Git y el código antes de cambiar nada. La meta es migrar el avance de `torresmarcoa/wrench-wagon-way` a React Native/Expo, empezando por la paridad visual y funcional del cliente y proveedor. El único Supabase actual es el de Lovable y está bloqueado para pruebas; todavía necesitamos uno separado. Dime qué parte comprobaste y continúa con el siguiente incremento verificable.
