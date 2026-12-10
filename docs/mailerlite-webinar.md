# MailerLite · Landing de registro al webinar

Qué pasa cuando alguien se registra, y qué hay que dejar armado dentro de
MailerLite para que funcione.

## Cómo funciona

1. La persona completa nombre, email y WhatsApp en la landing.
2. La web la carga en MailerLite (o la actualiza si ya existía) con:
   - `name`: el nombre
   - `phone`: el WhatsApp con el código de país (ej. `+5491122334455`)
   - `country`: el país, según el código elegido
3. La suma al **grupo del webinar**.
4. Entrar al grupo dispara la **automatización** que le manda el email de bienvenida.
5. La persona ve la página de gracias con el botón al grupo de WhatsApp.

Si MailerLite falla o no está configurado, la persona igual llega a la página de
gracias. Su registro queda en los logs de Vercel con la marca `REGISTRO_FALLBACK`
para cargarlo a mano.

## Lo que hay que crear en MailerLite

### 1. El grupo
Subscribers → Groups → Create group. Nombre sugerido: `Webinar · Manifestación Avanzada · Dic 2026`.

El ID es el número al final de la URL al entrar al grupo
(`https://dashboard.mailerlite.com/subscribers?group=123456789`).

### 2. La clave de la API
Integrations → MailerLite API → Generate new token. Se copia una sola vez.

### 3. Cargar las dos variables (las carga la persona dueña de la cuenta, no se pegan en el chat)
- En la compu: archivo `.env.local` en la raíz del proyecto (ver `.env.example`).
- En Vercel: Settings → Environment Variables → `MAILERLITE_API_KEY` y
  `MAILERLITE_GROUP_ID_WEBINAR`, y después Redeploy.

### 4. La automatización
Automations → Create workflow.
- Disparador: **When subscriber joins a group** → el grupo del webinar.
- Paso: **Email** → el email de bienvenida (abajo).
- Activarla.

### 5. Revisar el doble opt-in
Account settings → Subscribe settings: si está activado el doble opt-in para la
API, las personas quedan «sin confirmar» y la automatización no les llega hasta
que confirmen. Para este embudo conviene tenerlo apagado.

## Email de bienvenida (borrador para corregir)

**Asunto:** Tu lugar está reservado ✦ Masterclass en Manifestación Avanzada
**Vista previa:** Viernes 18 y sábado 19 de diciembre, en vivo con Paula.

> Hola {$name}:
>
> ¡Tu lugar en la **Masterclass en Manifestación Avanzada** está reservado!
>
> **Cuándo:** viernes 18 y sábado 19 de diciembre
> **Hora:** Argentina y Chile 18:00 · Colombia 16:00 · México 15:00 · España 22:00
> **Dónde:** online, en vivo con Paula Incardona
>
> Lo más importante ahora: **únete al grupo de WhatsApp**. Ahí te vamos a mandar
> el link del directo y todos los avisos.
>
> [Botón: Unirme al grupo de WhatsApp → https://chat.whatsapp.com/LN2JFGtAJRiAQE2Ay4FxQN]
>
> El entrenamiento no empieza el 18: empieza hoy.
>
> Nos vemos en vivo,
> Paula

`{$name}` lo reemplaza MailerLite por el nombre de cada persona.
