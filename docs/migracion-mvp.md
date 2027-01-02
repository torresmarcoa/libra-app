# Migración del MVP desde Lovable

Origen: [`wrench-wagon-way`](https://github.com/torresmarcoa/wrench-wagon-way), rama `main`. Destino: `apps/mobile` y `supabase/` de este repositorio. Este documento registra el avance de la nueva app; la presencia de una pantalla o función en el código original no implica que esté probada en un dispositivo.

| Flujo existente | Estado en la app móvil | Próximo trabajo para la paridad |
| --- | --- | --- |
| Inicio de sesión y roles | Implementado para cuentas de prueba | Recuperación de contraseña y registro de proveedor |
| Catálogo de servicios | Implementado con los nueve tipos del código original | Diseño final y tarifas validadas |
| SOS y solicitud | Envío de prueba con GPS real y prioridad SOS | Pago, cobertura corporativa y flujo guiado completo |
| Solicitudes del cliente | Lista y estados con Realtime | Detalle, mapa y cancelación |
| Disponibilidad del proveedor | GPS mientras la app está abierta | Ubicación en segundo plano, permisos y batería |
| Ofertas cercanas al proveedor | Filtro por servicio y radio, aceptación | Notificaciones push y tiempo límite de aceptación |
| Estados y navegación | Aceptado → En camino → En sitio → En servicio → Completado; ruta externa | Evidencias, cobros por etapa y liquidación |
| Evidencias | Esquema de Supabase conservado | Captura móvil de foto, audio y video |
| Pagos Stripe | Funciones del backend conservadas | Decidir flujo SOS/pago y adaptar checkout a móvil |
| Panel administrativo | Sigue en el proyecto web original | Extraer el panel a una app web separada |
| Mutualidades y facturación diferida | Esquema y funciones del backend conservados | Portal, autorizaciones y conciliación |

## Prueba de aceptación inicial

1. Crear un **proyecto Supabase de pruebas distinto del proyecto de Lovable** y aplicar allí el esquema migrado. Las migraciones copiadas aún no han sido aplicadas ni verificadas contra una base nueva.
2. Entrar con un cliente y un proveedor aprobado en dos dispositivos o sesiones diferentes.
3. Poner al proveedor en servicio y conceder ubicación; colocar ambos dispositivos dentro del radio configurado.
4. Crear una solicitud de prueba desde el cliente. Verificar que aparezca como pendiente para el proveedor.
5. Aceptar y avanzar hasta completado. Verificar que el cliente vea cada estado.

Hasta que se integre el cobro móvil, la app solo permite crear solicitudes con `EXPO_PUBLIC_APP_ENV=development` y etiqueta los registros con `[MOBILE_TEST]`.
