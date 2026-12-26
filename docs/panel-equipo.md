# Panel del equipo (/equipo)

El CRM de las ventas: <https://panel.paulaincardona.com>. Cada aplicación de `/aplicar`, el formulario de venta, se guarda en Supabase con
sus respuestas, de dónde vino, a qué closer le tocó y todo lo que hizo después. Los closers siguen ahí cada lead y
la pestaña **Métricas** junta todo para decidir.

Quien solo pidió el roadmap de regalo (`/aplicar-roadmap`) queda aparte, en **Estado → Solo roadmap**: no está en la cola,
no avisa y no cuenta en Métricas. Si un closer la contacta o la persona compra, pasa a la lista con las demás.

No usa GoHighLevel. Supabase tiene un plan gratis que alcanza de sobra para esto.

## Configurarlo (una sola vez)

### 1. Supabase
1. Crear un proyecto nuevo en <https://supabase.com/dashboard>, solo para esto y, si se puede, en la cuenta de
   Paula: los datos son de ella. El plan gratis permite 2 proyectos activos por cuenta. Región: *East US (North
   Virginia)*, al lado de la web.
2. Abrir **SQL Editor**, pegar todo el contenido de `supabase/aplicaciones.sql` y tocar **Run**.
   Se puede volver a correr cuando cambie: agrega lo que falta y no borra nada.
3. Copiar dos datos del proyecto: la dirección (*Project URL*) y la clave secreta (*Settings → API Keys →
   Secret key*, empieza con `sb_secret_`). La clave pública (*publishable*) no sirve.

### 2. Vercel (proyecto `paulaincardona`, entorno Production)

| Variable | Qué va |
|---|---|
| `SUPABASE_URL` | La dirección del proyecto, `https://….supabase.co` |
| `SUPABASE_SECRET_KEY` | La clave secreta, `sb_secret_…` |
| `PANEL_CLAVE` | La clave con la que entra el equipo. Mínimo 12 caracteres: con menos, el panel no abre |

Las variables se aplican recién en la próxima publicación.

### 2 bis. Ingresos manuales (opcional, se puede hacer después)
Para que los ingresos a mano manden el mail y den el acceso solos, en Vercel:

| Variable | Qué va |
|---|---|
| `TIENDUP_API_KEY` | La clave de la API de Tiendup. Sin ella el acceso se da a mano y se marca con **Ya se lo di** |
| `MAILERLITE_GROUP_ID_COMPRA_RESERVA` | El grupo del mail de las reservas, Whop incluido. Sin él las reservas no mandan mail |

Los cursos que se dan están en `CURSOS` (`src/lib/tiendup.ts`). Los grupos de los tickets son los de `docs/whop-compras.md`.
Antes de publicar o después, volver a correr `supabase/aplicaciones.sql` en el SQL Editor: agrega las columnas de los ingresos
(`pesos`, `comprobante`, `cargada_por`, `anulada`, `nombre`, `telefono`, `medio`, `mail_en`, `acceso_en`, `cortada`). Hasta que se corra, todo lo demás
funciona y guardar un ingreso avisa que falta actualizar la base.

### 3. Subdominio
`panel.paulaincardona.com` está agregado al proyecto en Vercel. En el DNS de `paulaincardona.com` va un registro
`CNAME` con nombre `panel` y el destino que muestra Vercel en *Settings → Domains*. El panel también abre en
<https://masterclass.paulaincardona.com/equipo>.

### 4. Probar
Completar `/aplicar` con un mail propio, entrar al panel y confirmar que aparece con sus respuestas, su origen y su
closer.

### 5. Sacar lo de GHL
Borrar la variable `APLICACION_WEBHOOK_URL` de Vercel: la web ya no la usa.

## Cómo se usa

Se entra con la clave del equipo, la misma para todos, y todos ven todo. Cada lead muestra la inicial del closer que
tiene asignado.

**El perfil.** La primera vez en cada navegador pregunta quién sos. Eso solo decide qué se ve primero: cada closer ve
**Mis leads** y pasa a **Todo el equipo** cuando quiere. Se cambia tocando el nombre, abajo en el menú.

**Atender.** Arriba de la lista dice cuántos leads nuevos esperan y hace cuánto. El botón abre el que sigue: primero los
de más interés y, entre ellos, el que más espera. En la ficha, **Siguiente** pasa al próximo. El número también está en el
menú y en la pestaña del navegador. Con **Activar avisos** (en la computadora) salta un aviso por cada lead nuevo, aunque
se esté en otra pestaña.

**La lista.** El buscador encuentra por nombre, mail, teléfono, código o por lo que la persona escribió («deudas»).
Siempre a la vista, con cuántos hay: **Todos**, **Para hoy** (el próximo contacto es hoy o ya venció), **Compraron** y
**Reservaron**. Los demás estados, y **Solo roadmap**, se eligen en **Estado**, al lado del buscador. En **Filtros** (el botón con
las rayitas) se elige por inversión, interés, closer y origen. Se actualiza sola cada 45 segundos.

**La ficha.** Arriba, abrirle el WhatsApp, ver su roadmap o copiar el link para mandárselo. **Copiar para mi IA** arma un
texto con todo lo que contó, en qué está y qué ofrecemos, para pegar en ChatGPT, Claude o la que se use: pide el primer
mensaje, las objeciones y qué opción le conviene. Va sin apellido, teléfono ni mail. La oferta y los precios de ese texto
están en `OFERTAS` (`src/components/equipo/contenido.ts`). Después: lo que escribió
con sus palabras, su práctica, su perfil, el seguimiento, el recorrido, de dónde vino y el historial.

**Su práctica diaria.** Si la persona escribió en la práctica de su roadmap, la ficha muestra el último día y un botón para
ver los demás. Se lee al abrir la ficha y solo la de ese lead. El roadmap le dice a la persona que eso lo leen solo ella y
el equipo de Paula: no pegarlo en una IA ni reenviarlo. Por eso no va en **Copiar para mi IA** ni en la planilla.

| Estado | Cuándo se usa |
|---|---|
| Nuevo | Todavía no habló con nadie |
| En conversación | Ya se escribieron. Se pone solo al tocar **Me escribió** |
| Llamada agendada | Se pone solo cuando reserva en Calendly |
| No se presentó | Tenía llamada y no fue |
| Falta que pague | Dijo que sí y falta el pago. Se pone solo cuando paga una reserva |
| Compró | Se pone solo, con el ticket y el monto, cuando paga en Whop con el mismo mail. Si no, con **Cerrar lead** |
| No avanza | Con **Cerrar lead** se elige el motivo: así se ve por qué se pierden |

**Cerrar lead.** Cuando la conversación termina, el closer toca **Cerrar lead** y elige:
- **Vendido:** qué ticket compró y a qué precio. El precio viene puesto y se puede cambiar, por un descuento o un upgrade. Si no hay
  un pago del ticket, también pregunta **cuánto pagó**: eso es lo que cuenta como cobrado.
- **No avanza:** por qué.

Arriba de la ficha queda el resultado y si Whop confirmó el pago. Si la persona pagó con otro mail, en esa misma ventana
**¿Pagó en Whop con otro mail?** muestra los pagos sin dueño: al elegir el suyo, la venta queda confirmada y no se cuenta
dos veces. Quien sube de ticket cuenta como una sola venta: el último ticket, con todo lo que pagó. Los tickets y sus precios están en `TICKETS` (`src/components/equipo/contenido.ts`).

**Reservas.** Quien paga una de las dos reservas de Whop (50.000 o 100.000 pesos) con el mail de su aplicación pasa sola a
«Falta que pague», y su ficha muestra cuánto reservó. Whop no sabe para qué ticket es: lo elige el closer en
**Para qué ticket es**, que se guarda solo y se puede cambiar. Cuando después paga el ticket en Whop, el lead pasa a «Compró»
y el monto suma la reserva, en dólares. Si el resto se paga por fuera de Whop, se carga en **Ingresos**: así cuenta como cobrado.

Todas están en la pestaña **Reservaron**. Al final de esa lista aparecen las que no coinciden con ningún lead, porque
pagaron con otro mail o no completaron el formulario. Se unen desde la ficha, igual que una venta: **Cerrar lead** y
**¿Pagó en Whop con otro mail?**. En **Métricas** las reservas van aparte y no se suman a la facturación.

**Plata.** Métricas muestra tres cifras, en dólares:

| Cifra | Qué suma |
|---|---|
| Facturación | El precio de cada venta, esté o no pagada entera. Los pagos de ticket sin ficha cuentan una vez por mail, al precio de lista |
| Cash collect | Todo lo que entró: cada pago vigente (cuotas y reservas incluidas). Una venta cerrada a mano sin ningún pago cargado cuenta por lo que se anotó en **Cuánto pagó** |
| Reservas | Lo que entró de reservas de quien todavía no compró |

El **precio de la venta** se cambia en la ficha (o con **Cerrar lead**). Vacío, vale el de lista del ticket. Un «Compró» sin monto,
precio ni pago de ticket (por ejemplo, con su único pago anulado) no suma hasta completarlo. Los pagos nunca lo
pisan. La ficha muestra al lado lo **cobrado** y lo que **falta**. **Falta completar**, debajo de las cifras, lista a quienes
todavía deben: reservas abiertas y ventas cobradas a medias (cuotas, pago parcial o un descuento sin anotar como precio).
Para que el precio se guarde hay que volver a correr `supabase/aplicaciones.sql`: hasta entonces **Cerrar lead** guarda todo lo
demás y la ficha avisa que falta.

Cada cambio queda en el historial con su fecha. Como la clave es una sola, no dice quién lo hizo.

**Métricas.** Tres vistas, una pregunta cada una:
- **Ventas:** facturación, cash collect y reservas, quién falta completar, qué ticket se vendió, quiénes compraron (al tocar un nombre se abre su ficha), cuántos aplicaron,
  agendaron y compraron, y cómo viene cada closer. Se filtra por día y por closer. En la lista de leads, los mismos están en
  la pestaña **Compraron**.
- **Las personas:** lo que más se repite en cada respuesta. Al tocar una pregunta se ven todas las opciones. Abajo, lo
  que escribieron, para usar en anuncios y guiones.
- **De dónde vienen:** cuántos entran, abren y envían el formulario, en qué pregunta se van, y qué trajo cada link.
  Cuenta todo desde el primer día.

**Ingresos.** La lista de todo lo que se pagó, de Whop y a mano, y la puerta para lo que no llega por Whop: Mercado Pago,
transferencia, efectivo. Con **Agregar ingreso** el closer
carga nombre y apellido, mail, WhatsApp, qué pagó (un ticket o una reserva), cuánto (en pesos, con los dólares que son, o en
dólares), cuándo y cómo pagó, quién lo carga y, si hay, el comprobante (PDF o foto; las fotos se achican solas, máximo 4 MB).
Al guardar pasa lo mismo que con una venta de Whop: el lead se cierra (o queda en «Falta que pague» si es una reserva), suma a la
venta, **se manda el mail de compra** (grupo de MailerLite) y **se le da el acceso** en Tiendup. Cada fila dice «Enviados»
o qué falta, y **Reintentar** hace solo eso, sin repetir un mail ya enviado. Sin la clave de Tiendup el acceso se da a mano: después se
toca **Ya se lo di**.

Con **Editar** se corrige cualquier dato de un ingreso cargado a mano, también el comprobante, y la cuenta de su lead se rehace sola. Corregir
el monto, el nombre, el WhatsApp o la fecha no manda ningún mail. Con **otro ticket** sale el mail de compra de ese ticket. Con **otro mail**
el pago pasa al lead de ese mail, y ahí se mandan el mail y el acceso; lo que ya recibió el mail anterior se saca a mano en Tiendup y en
MailerLite. En los campos de plata el punto de los miles se pone solo, y la coma marca los centavos.

Un ingreso que no iba se **anula** desde **Editar**: sale de los totales, de la ficha, de las métricas y de la planilla, y queda tachado con su comprobante; el
estado del lead no cambia y el mail y el acceso ya dados no se deshacen. Los de Whop no se editan ni se anulan acá. Si ya hay un pago igual de esa persona en la misma semana, pregunta antes de guardarlo. Desde la ficha del lead, **Cargar
un pago** abre el formulario con su nombre y mail. Los comprobantes están en el Blob privado (`comprobantes/`) y solo se abren con sesión.

**Accesos que terminan.** El ticket de USD 247 dura 3 meses corridos desde el primer pago (el plan en cuotas cuenta desde la primera)
y nadie lo corta solo. Esa sección, debajo de la lista de **Ingresos** (o arriba, si hay alguien para cortar), muestra a quien lo tiene (de Whop o a mano), de la fecha más cercana a la más lejana, sin quien también
compró el 777 o el 1997. Los que terminan en 7 días o ya terminaron dicen «Cortar en Tiendup»: se saca el acceso allá y se toca
**Ya lo corté** (hay **Deshacer** en «Ya cortados»). La fecha también está en la ficha.

**Roadmaps.** Tiene dos pestañas: **Pedidos** y **Métricas** (`/equipo/roadmaps/metricas`). **Pedidos** son todos los del regalo
(`/aplicar-roadmap`), del más nuevo al más viejo. Cada uno dice en qué punto está: **Falló el envío** (con el motivo
que dio MailerLite, o sin link), **Sin registro del envío** (pedidos de antes de que se anotara), **Enviado, sin abrir**, **Lo abrió**,
**Lo terminó** o **Practica**; abrirlo prueba que el mail llegó. Al tocar uno se ven sus 7 respuestas, la línea de tiempo (mail, reenvíos,
lectura, práctica) y, consultado en el momento, lo que MailerLite sabe de ese mail (estado, enviados, aperturas, clics). Se puede ver
el roadmap, copiar el link y **Reenviar roadmap** (MailerLite lo manda como mucho una vez cada 24 horas por persona). El envío se anota
desde que se publicó esto, como movimientos `mail` y `reenvio` del lead: no hace falta tocar Supabase.

**Métricas del roadmap.** Cinco cifras (pedidos, mail enviado (confirmado), abiertos, aplicaron, compraron), los pedidos por día (últimos 30
días, o todo agrupado por semana), la entrega del mail (lo abrieron + enviado sin abrir + sin registro + fallaron = pedidos), el
embudo de lectura (lo abrieron, leyeron 50 % o más, terminaron, practican) y el perfil (área y nivel) de quienes lo piden. «Mail enviado
(confirmado)» son los abiertos más los enviados sin abrir; los pedidos sin registro del envío (de antes del 23/12) no entran y se
anotan aparte debajo de la cifra. «Practican» puede superar a «Terminaron»: se puede practicar sin terminar de leer.

**Conversión del roadmap.** En Métricas, «Después del roadmap» cuenta, con el % de los pedidos: **Tocaron aplicar**
(el botón «Quiero aplicar» del final del roadmap; movimiento `aplicar`, uno por día, anotado desde el 23/12/2026, así que los clics
anteriores no figuran), **WhatsApp** (abrieron WhatsApp desde el roadmap: movimiento `whatsapp` con detalle `roadmap`), **Aplicaron** y
**Compraron**. Aplicó = hay un lead del programa con el mismo mail, el más viejo posterior al pedido (o, si no hay, uno cuyo origen trae
`utm_source=roadmap`); quien aplicó antes de pedir el roadmap se muestra pero no cuenta. Compró = ese lead compró (o el pedido mismo se
cerró como venta). Quien aplicó por el link del roadmap cuenta también como «tocó aplicar». Todo se arma al leer: no hay tablas nuevas.
Los filtros **Tocó «Quiero aplicar»**, **WhatsApp desde el roadmap**, **Aplicó al programa** y **Compró** son independientes del estado
de la entrega. En cada pedido, el bloque **Conversión** lista esos pasos con su fecha y el link a su lead del programa.

**Descargar planilla** baja todo para Excel o Google Sheets.

## Cómo se asigna cada lead

La web reparte sola y parejo según el código de la persona: entre los números de `WHATSAPP_EQUIPO`
(`src/components/aplicar/contenido.ts`) si va a WhatsApp, o entre los links de `CALENDLY`
(`src/components/agenda/contenido.ts`) si va a una llamada. El panel anota al closer de ese número o de ese link, y se
puede cambiar desde la ficha. Los nombres del equipo están en `src/components/equipo/contenido.ts`.

Al sumar o sacar a alguien de esas listas cambia el reparto de los que entran desde ese momento. Los que ya estaban
siguen con su closer.

Santiago está en `CLOSERS` sin número ni link: no recibe leads solos, se le asignan desde la ficha.

## Qué se mide solo y qué no

| Solo | A mano |
|---|---|
| Respuestas, origen, dispositivo y ciudad | Que el mensaje de WhatsApp llegó: botón **Me escribió** |
| Que se le abrió WhatsApp con el mensaje listo | Día y hora de la llamada: **Próximo contacto** (Calendly no la manda) |
| Que vio el calendario y que reservó | Si se presentó |
| Que abrió su roadmap, cuánto leyó y si lo terminó | Cómo siguió la conversación: las notas |
| Qué días escribió en su práctica, y qué escribió | Ventas cobradas por fuera de Whop: **Ingresos** |
| La compra en Whop | |

WhatsApp no le avisa a ninguna web si un mensaje se mandó: para eso hace falta la API de WhatsApp Business.

## Links y QR

Para saber cuánta gente trae cada link al formulario, usar uno distinto en cada lugar:

`https://masterclass.paulaincardona.com/ir/<canal>/<pieza>`

Por ejemplo `/ir/webinar/qr-1`, `/ir/webinar/chat`, `/ir/mail` o `/ir/whatsapp/grupo-vip`. Cualquier nombre funciona sin
tocar la web: letras sin acento, números y guiones. **Métricas → De dónde vienen → Links y QR** muestra de cada uno
cuántos entraron, aplicaron y compraron, y cuánto se vendió.

El QR del webinar está en `docs/qr/`. Para hacer otro sirve cualquier generador de QR, con el link nuevo.

Los links con `utm_source`, `utm_campaign` y `utm_content`, como los de los anuncios, también aparecen en esa tabla.

## Para tener en cuenta

- Las respuestas y la práctica diaria son muy personales. Compartir la clave solo con quienes atienden. Para sacarle el acceso a
  alguien, cambiar `PANEL_CLAVE` y volver a publicar: se cierran todas las sesiones.
- Supabase pausa los proyectos gratis después de una semana sin uso. Si pasa, se reactiva desde su panel; mientras
  tanto las aplicaciones nuevas no se guardan en la lista.
- Si Supabase falla, la web reintenta una vez. Si tampoco puede, la aplicación queda en los registros de Vercel como
  `APLICACION_FALLBACK` (contacto y puntaje) y las respuestas, en el Blob privado. La persona no se entera.
- Si cambian las preguntas no hay que tocar Supabase: se guardan con su texto y el panel las muestra igual.
