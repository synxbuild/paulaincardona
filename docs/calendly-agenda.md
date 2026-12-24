# Calendly · Agenda de llamadas

`/agenda` muestra el Calendly de los closers adentro de la web. Cada closer usa su propia cuenta. Quien puede invertir
USD 500 o más entra a una **cola por orden de llegada**: va al primer calendario que todavía tiene horarios libres, y cuando
ese se llena pasa al siguiente. No hace falta el plan Teams ni el reparto por turnos de Calendly. (Menos de USD 500 va fijo
al Calendly de Fran, sin cola.)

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

`CALENDLY` (`src/components/agenda/contenido.ts`) es la cola, **en orden**: una línea por closer,
`{ closer: "aldana", link: "https://…", token: "CALENDLY_TOKEN_ALDANA" }`. Es el link del evento, no el del perfil. El `closer`
es su id en `src/components/equipo/contenido.ts`: así el panel sabe a quién le tocó cada persona. `token` es el NOMBRE de la
variable de entorno con su token. Hoy: Aldana primero; la línea de Ismael está comentada con un `TODO`: pegar su link y
descomentarla. Para sacar a alguien, borrar su línea. Si la lista queda vacía, `/agenda` muestra el calendario de GHL.

## Cuándo está «llena» (token de Calendly)

Cada closer genera un token personal en Calendly (Integraciones → API y conexiones → Tokens de acceso personal) con los
permisos `users:read` y `event_types:read`, y se lo pasa a quien carga las variables en Vercel (Production):
`CALENDLY_TOKEN_ALDANA`, `CALENDLY_TOKEN_ISMAEL`. Son secretos: no van en el repo ni en chats.

- La web pregunta a Calendly (`/event_type_available_times`) cuántos horarios libres tiene el evento en los próximos
  `DIAS_A_MIRAR` días (7, el máximo: con más, Calendly responde con error). Con 0, el calendario está **lleno**. La respuesta se guarda unos minutos.
- Sin token, o si Calendly no responde, el calendario cuenta como **libre**: nunca se frena a una persona por esto.
- Si todos están llenos, las personas nuevas van al último de la cola.
- **Instagram no usa la cola:** quien llega por un link de Instagram (`/ir/instagram/…`) y puede invertir USD 500 o más
  va siempre al primer calendario (Aldana), aunque esté lleno: ahí el equipo abre más horarios. La cola es para la
  comunidad (webinar, orgánico). Se decide con `fuenteDe` (`src/lib/fuente.ts`) en `src/app/aplicar/acciones.ts`.
- Se decide una sola vez, al enviar el formulario: queda como closer asignado en el panel y esa persona ve siempre ese
  calendario. Quien entra a `/agenda` sin haber aplicado ve el primero de la cola.
- El estado en vivo (libres, «Llena», cuál está activo, cuántas personas le tocaron hoy y en 7 días) se ve en
  `/equipo/metricas`, pestaña «Agenda 500+». Sin token ahí dice «Sin clave: no se puede ver si está llena».

## Cómo encontrar a la persona

Cada reserva lleva el código de su aplicación en `utm_content`, el mismo que figura en el panel del equipo (`/equipo`).

## Probar

Completar `/aplicar` eligiendo USD 500 o más, agendar y confirmar que: el calendario abre con el nombre y el mail
cargados, al agendar se ve `/agenda-confirmada` y llega el mail de Calendly. Después, cancelar esa reserva.
