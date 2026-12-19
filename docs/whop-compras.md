# Whop · Mail automático de cada compra

Qué pasa cuando alguien paga, y qué hay que dejar armado para que el mail salga solo.

## Cómo funciona

1. La persona paga en Whop.
2. Whop avisa a la web (`/api/whop`). La web comprueba que el aviso sea de Whop de verdad.
3. Según lo que compró, la suma a un grupo de MailerLite.
4. Entrar al grupo dispara la automatización, que manda el mail de su nivel.
5. La venta queda anotada en el panel del equipo (`/equipo`). Si pagó con el mismo mail de su aplicación, el lead pasa solo a
   «Compró» con el monto; si no, aparece en **Métricas** como compra sin aplicación y se une a su lead con **Cerrar lead**.

Si MailerLite no responde, Whop vuelve a intentar durante unos 3 días. Esto manda el mail: **no da acceso al curso**.
El acceso a Tiendup lo da la conexión de Whop con Tiendup, aparte (ver el final).

## Lo que hay que armar, en este orden

### 1. MailerLite: tres grupos y tres automatizaciones

| Grupo | Disparador de la automatización | Mail |
|---|---|---|
| `Compra · 247` | Joins a group: `Compra · 247` | `docs/emails/compra-247.html` |
| `Compra · 777` | Joins a group: `Compra · 777` | `docs/emails/compra-777.html` |
| `Compra · 1997` | Joins a group: `Compra · 1997` | `docs/emails/compra-1997.html` |

Las tres sin espera. Asunto: «Ya estás adentro». Antes de activarlas, reemplazar `[LINK-COMUNIDAD]` por el link del grupo
de WhatsApp: en el repo no va, porque es público.

### 2. Whop: crear el webhook

1. Entrar a <https://whop.com/dashboard/developer> con la cuenta de Paula elegida y tocar **Create webhook**.
2. URL: `https://masterclass.paulaincardona.com/api/whop`
3. Evento: solo `payment.succeeded`.
4. Copiar la clave de la columna **Secret** (empieza con `ws_`). No se pega en el chat.

### 3. Vercel: cuatro variables (Settings → Environment Variables, solo Production, y después Redeploy)

- `WHOP_WEBHOOK_SECRET`: la clave del paso anterior.
- `MAILERLITE_GROUP_ID_COMPRA_247`, `MAILERLITE_GROUP_ID_COMPRA_777` y `MAILERLITE_GROUP_ID_COMPRA_1997`: el ID de cada grupo.

### 4. Probar

En Whop, el menú del webhook permite mandar un evento de prueba: tiene que responder 200. Ese aviso trae una compra
inventada, así que no manda ningún mail. Para ver el mail, sumar a mano un contacto propio al grupo en MailerLite.

## Si se cambia un precio o un producto en Whop

El mail sale según el **producto**. Un precio nuevo dentro del mismo producto (un descuento, o los USD 530 de quien ya
tenía el de 247) anda solo, sin tocar la web. Un producto nuevo sí hay que sumarlo en `src/lib/whop.ts`.

## Si un mail no salió

Buscar `COMPRA_SIN_MAIL` en los logs de Vercel. Trae el código del pago (`pay_…`) para encontrarlo en Whop.
- `producto desconocido`: se vendió un producto que no es de estos tres.
- `422`: la persona se había dado de baja de los mails, o su dirección rebota. Escribirle por WhatsApp.

## El acceso al curso en Tiendup

La conexión «TiendUp Sync» inscribe a quien compra **solo si el precio en Whop tiene el dato `tiendup_course_id`**.
Cada precio nuevo lo necesita. Sin ese dato, la persona paga y no queda inscripta.
