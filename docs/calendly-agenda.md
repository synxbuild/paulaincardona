# Calendly · Agenda de llamadas

`/agenda` muestra el Calendly de los closers adentro de la web. Cada closer usa su propia cuenta y la web reparte a las
personas parejo entre todos, así que no hace falta el plan Teams ni el reparto por turnos de Calendly.

## Lo que hay que crear en Calendly

En cada cuenta:

1. Un evento individual de 45 minutos. Todos tienen que durar lo mismo: es lo que dice la web (`DURACION`).
2. El Google Calendar propio conectado, para que no se pisen los horarios.
3. Días y horarios de atención, con los feriados cerrados.
4. Lugar de la llamada: Google Meet o Zoom, así el link sale solo en la confirmación.
5. Las menos preguntas posibles: el nombre y el mail ya los completa la web con los de la aplicación.
6. Dejar activa la confirmación por mail y sumar un recordatorio el día anterior y otro una hora antes.
7. No hace falta configurar una redirección: al agendar, la web lleva sola a `/agenda-confirmada`.

## Lo que hay que cambiar en la web

Sumar a `CALENDLY` (`src/components/agenda/contenido.ts`) una línea por closer, `{ closer: "aldana", link: "https://…" }`.
Es el link del evento, no el del perfil. El `closer` es su id en `src/components/equipo/contenido.ts`: así el panel sabe
a quién le tocó cada persona. Para sacar a alguien, borrar su línea. Si la lista queda vacía, `/agenda` muestra el calendario de GHL.

## Cómo encontrar a la persona

Cada reserva lleva el código de su aplicación en `utm_content`, el mismo que figura en el panel del equipo (`/equipo`).

## Probar

Completar `/aplicar` eligiendo USD 500 o más, agendar y confirmar que: el calendario abre con el nombre y el mail
cargados, al agendar se ve `/agenda-confirmada` y llega el mail de Calendly. Después, cancelar esa reserva.
