# Whop · Mail automático de cada compra

Qué pasa cuando alguien paga, y qué hay que dejar armado para que el mail salga solo.

## Cómo funciona

1. La persona paga en Whop.
2. Whop avisa a la web (`/api/whop`). La web comprueba que el aviso sea de Whop de verdad.
3. Según lo que compró, la suma a un grupo de MailerLite.
4. Entrar al grupo dispara la automatización, que manda el mail de su nivel.
5. La venta queda anotada en el panel del equipo (`/equipo`). Si pagó con el mismo mail de su aplicación, el lead pasa solo a
   «Compró» con el monto; si no, aparece en **Métricas** como compra sin aplicación y se une a su lead con **Cerrar lead**.

Las **reservas** (50.000 y 100.000 pesos) llegan al panel. Mandan mail solo si está cargada `MAILERLITE_GROUP_ID_COMPRA_RESERVA` (opcional); sin ella no mandan ninguno, como siempre. El lead queda en «Falta que pague» y el
closer elige ahí para qué ticket es. En la base, la reserva es una compra con nivel `reserva-100000`, que pasa a ser
`reserva-100000-777` cuando se elige el ticket; su monto está en dólares, como el de todas.

Si MailerLite no responde, Whop vuelve a intentar durante unos 3 días. Esto manda el mail: **no da acceso al curso**.
El acceso a Tiendup lo da la conexión de Whop con Tiendup, aparte (ver el final).

## Lo que hay que armar, en este orden

### 1. MailerLite: tres grupos y tres automatizaciones

| Grupo | Disparador de la automatización | Mail |
|---|---|---|
| `Compra · 247` | Joins a group: `Compra · 247` | `docs/emails/compra-247.html` |
| `Compra · 777` | Joins a group: `Compra · 777` | `docs/emails/compra-777.html` |
| `Compra · 1997` | Joins a group: `Compra · 1997` | `docs/emails/compra-1997.html` |

Las tres sin espera. Asunto: «Ya estás adentro: empezá por acá». Antes de activarlas, reemplazar `[LINK-COMUNIDAD]` por el link del grupo
de WhatsApp: en el repo no va, porque es público.

### 2. Whop: crear el webhook

1. Entrar a <https://whop.com/dashboard/developer> con la cuenta de Paula elegida y tocar **Create webhook**.
2. URL: `https://masterclass.paulaincardona.com/api/whop`
3. Evento: solo `payment.succeeded`.
4. Copiar la clave de la columna **Secret** (empieza con `ws_`). No se pega en el chat.

### 3. Vercel: cuatro variables (Settings → Environment Variables, solo Production, y después Redeploy)

- `WHOP_WEBHOOK_SECRET`: la clave del paso anterior.
- `MAILERLITE_GROUP_ID_COMPRA_247`, `MAILERLITE_GROUP_ID_COMPRA_777` y `MAILERLITE_GROUP_ID_COMPRA_1997`: el ID de cada grupo. Opcional: `MAILERLITE_GROUP_ID_COMPRA_RESERVA`, el del grupo cuya automatización manda el mail de la reserva. Con ella puesta, si MailerLite falla Whop reintenta igual que con los tickets. Los pagos que se cargan a mano en `/equipo/ingresos` usan los mismos grupos (`grupoDeCompra`, `src/lib/whop.ts`).

### 4. Probar

En Whop, el menú del webhook permite mandar un evento de prueba: tiene que responder 200. Ese aviso trae una compra
inventada, así que no manda ningún mail. Para ver el mail, sumar a mano un contacto propio al grupo en MailerLite.

## Si se cambia un precio o un producto en Whop

El mail sale según el **producto**. Un precio nuevo dentro del mismo producto (un descuento, o los USD 530 de quien ya
tenía el de 247) anda solo, sin tocar la web. Un producto nuevo sí hay que sumarlo en `src/lib/whop.ts`:
en `NIVEL_POR_PRODUCTO` si es un ticket, o en `RESERVA_POR_PRODUCTO` si es una reserva.

## Si un mail no salió

Buscar `COMPRA_SIN_MAIL` en los logs de Vercel. Trae el código del pago (`pay_…`) para encontrarlo en Whop.
- `producto desconocido`: se vendió un producto que no está en `src/lib/whop.ts`. Después de sumarlo y publicar, se recupera desde
  Whop: **Developer**, el webhook, sus envíos, y reenviar el de ese pago. Whop los guarda 30 días. Reenviar dos veces no
  cuenta la venta dos veces, pero sí puede volver a sumar a la persona al grupo del mail.
- `422`: la persona se había dado de baja de los mails, o su dirección rebota. Escribirle por WhatsApp.

## El acceso al curso en Tiendup

La conexión «TiendUp Sync» (una app dentro de la cuenta de Whop) inscribe a quien compra según el **producto**. La lista está
en su propio código, `PRODUCT_TO_COURSES` en `src/lib/sync.ts`: hoy los tres niveles,
«Escuela MAG en 3 cuotas» y las dos reservas inscriben en Magnética 1.0 (`555462`).
El dato `tiendup_course_id` de los precios de Whop **no hace nada**: la conexión no lo lee.

- **Producto nuevo en Whop:** además de `src/lib/whop.ts` de esta web (mail y panel), hay que sumarlo a esa lista y publicar una versión nueva de la app. Si no, la persona paga y no
  queda inscripta.
- **Cuándo se pierde el acceso:** cuando la compra vence o se cancela en Whop. No se quita si otra compra vigente da el mismo
  curso, ni si la persona ya lo tenía antes de comprar acá. La reserva no vence nunca, así que no cuenta: si vence el ticket,
  el acceso se va aunque haya reservado.
- **Cómo comprobar una compra:** en Tiendup, en los inscriptos del curso (tarda hasta un minuto). Los registros de la app no alcanzan:
  `ignored … not mapped` es que falta el producto, pero `enrolled` solo dice que Tiendup contestó OK.
- **El nombre es obligatorio:** si la persona es nueva y va sin nombre, Tiendup contesta OK y no la crea. Whop casi nunca lo trae en la
  cuenta, así que la app usa el del pago o, si falta, el comienzo del mail.
- **Cómo reintentar una compra:** mandar un POST al webhook de la app (`/api/whop-webhook`) con
  `{"type":"membership.activated","data":{"id":"mem_…"}}`. Vuelve a leer la compra en Whop, así que no se puede inventar una.
- **Contraseña:** la inscripción crea la cuenta sin contraseña. La persona la crea en <https://paulaincardona.com/login>, con
  «Recuperar contraseña» y el mismo mail con el que pagó. Falta confirmarlo con una compra real.
