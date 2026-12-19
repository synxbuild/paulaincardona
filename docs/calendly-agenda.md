# Calendly · Agenda de llamadas

Cómo pasar `/agenda` del calendario de GHL a Calendly. La cuenta es de Paula; los closers se suman a ella.

## Lo que hay que crear en Calendly

1. Cuenta de Paula con el plan **Teams**: el reparto por turnos no viene en los planes más baratos, y cada closer
   necesita su propio asiento pago.
2. Un evento de 20 minutos, «Llamada de claridad», con reparto por turnos (*round robin*) entre los closers.
3. Cada closer conecta su propio Google Calendar, para que no se pisen los horarios.
4. Lugar de la llamada: Google Meet o Zoom, así el link sale solo en la confirmación.
5. Las preguntas del evento: solo nombre y mail. La web ya los completa con los de la aplicación.
6. Dejar activa la confirmación por mail y sumar un recordatorio el día anterior y otro una hora antes.
7. No hace falta configurar una redirección: al agendar, la web lleva sola a `/agenda-confirmada`.

## Lo que hay que cambiar en la web

Pegar el link del evento en `CALENDLY` (`src/components/agenda/contenido.ts`). Ejemplo:
`https://calendly.com/usuario/llamada-de-claridad`. Mientras esté vacío, `/agenda` muestra el calendario de GHL.

## Cómo encontrar a la persona

Cada reserva lleva el código de su aplicación en `utm_content`, el mismo que figura en el panel del equipo (`/equipo`).

## Probar

Completar `/aplicar` eligiendo USD 500 o más, agendar y confirmar que: el calendario abre con el nombre y el mail
cargados, al agendar se ve `/agenda-confirmada` y llega el mail de Calendly. Después, cancelar esa reserva.
