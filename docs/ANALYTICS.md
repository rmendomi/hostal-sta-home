# Google Analytics 4

- Propiedad: **406098362** · ID de medición: **G-4681S6PD6G** (en [web/analytics.js](../web/analytics.js)).
- Solo mide en `hostalsantaelena.cl`. En local, pruebas y demo no carga nada.
- El panel de administración no se mide. Quien entra al panel queda marcado en ese navegador y desde entonces sus visitas al sitio público tampoco cuentan.
- Aviso de cookies: hasta que el visitante acepta, GA recibe avisos sin cookies (modo de consentimiento avanzado). Al aceptar, la medición es completa. La elección queda en `localStorage` (`se-consent`).
- Las direcciones que llegan a GA no llevan códigos de reserva ni enlaces privados: `#/reserva/SE-XXXX/token/autorizado` se registra como `/reserva/autorizado`.

## Configuración pendiente en Google Analytics (una sola vez)

1. **Administrar → Flujos de datos → (flujo web) → Medición mejorada → engranaje**: desactivar **"Cambios de página según eventos del historial del navegador"**. El sitio ya envía cada vista a mano, sin datos privados. Si queda activado, las vistas se cuentan dos veces.
2. **Administrar → Eventos clave**: marcar como clave `purchase`, `generate_lead` y `begin_checkout`.
3. **Administrar → Definiciones personalizadas → Crear dimensión** (ámbito *Evento*), con el mismo nombre de parámetro:
   `nights`, `guests`, `lead_time_days` (métrica), `checkin_month`, `checkin_weekday`, `method`, `zone`, `extra_name`, `question`, `result`, `error_message`, `fields`, `choice`, `country`, `arrival_time`.
4. Opcional: **Administrar → Vinculaciones de productos → Search Console**, para ver con qué búsquedas de Google llega la gente.

## Eventos que envía el sitio

| Evento | Cuándo |
|---|---|
| `page_view` | Cada pantalla: `/`, `/buscar`, `/reservar`, `/reserva/<resultado>`, `/mi-reserva`, `/error-pago` |
| `search` | Busca disponibilidad: fechas, noches, adultos, niños, días de anticipación, mes y día de llegada |
| `view_item_list` | Ve la lista de habitaciones libres |
| `no_availability` | La búsqueda no encontró habitaciones (demanda perdida) |
| `view_item` | Abre el detalle de una habitación |
| `view_gallery` | Abre las fotos de la casa |
| `add_to_cart` / `remove_from_cart` | Elige o quita una habitación |
| `extend_stay_click` | Acepta la invitación a quedarse más noches por descuento |
| `begin_checkout` | Llega a "Confirma tu reserva" |
| `add_extra` / `remove_extra` | Agrega o quita un extra (desayuno, almuerzo, etc.) |
| `checkout_form_error` | Intenta pagar con datos incompletos (qué campos) |
| `add_payment_info` | Pulsa pagar con todo correcto (país, hora de llegada) |
| `checkout_error` | La reserva no se pudo crear (mensaje) |
| `purchase` | Vuelve de Flow con el pago aprobado (una vez por reserva): valor total, anticipo, habitaciones |
| `payment_failed` | Pago rechazado, anulado o error al volver de Flow |
| `payment_retry` | Reintenta el pago desde su reserva |
| `refund` | Cancela su reserva (monto devuelto) |
| `change_dates` | Cambia las fechas de su reserva |
| `booking_lookup` | Busca su reserva con código y correo |
| `generate_lead` | Pulsa WhatsApp, teléfono o correo (`method`, `zone`) |
| `get_directions` | Pulsa "Cómo llegar" |
| `social_click` | Pulsa Instagram o Facebook |
| `faq_open` | Abre una pregunta frecuente (cuál) |
| `consent_choice` | Acepta o rechaza las cookies |

Google suma por su cuenta: usuarios, sesiones, origen del tráfico (Google, Instagram, directo…), ciudad y país, dispositivo, navegador, tiempo de interacción, profundidad de scroll y retención.
