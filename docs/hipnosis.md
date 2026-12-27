# Hipnosis personalizada (/hipnosis y /equipo/hipnosis)

La reciben las alumnas del plan anual (USD 777) y del VIP (USD 1.997), compradas o reservadas. Cada una tiene un link
personal que primero le muestra el formulario y después, el audio.

## Puesta en marcha (una vez)

1. En Supabase (el mismo proyecto del panel) → **SQL Editor**: pegar todo `supabase/hipnosis.sql` y tocar **Run**.
   Antes de eso, `/equipo/hipnosis` muestra la lista con el aviso «falta crear la tabla» y no guarda nada.
2. No hace falta ninguna variable nueva: usa `ROADMAP_SECRET`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `PANEL_CLAVE`
   y el Blob privado ya conectado (`paula-roadmaps`).
3. Probar con un audio real: subirlo desde el panel, abrir «Ver su página» en un iPhone, adelantar y descargar.

## El flujo

1. La alumna aparece sola en **Hipnosis** cuando el panel registra su venta o reserva de 777 o VIP.
2. El equipo abre su ficha, toca **Copiar mensaje de WhatsApp** (o **Copiar link**) y se lo manda.
3. Ella completa el formulario (14 preguntas, 5 pasos). Si marcó algo de salud, queda **Revisar** en rojo: alguien
   la contacta y toca **Marcar revisada**. Sin eso no se puede enviar el audio.
4. **Copiar datos para el guion** arma el texto (perfil, trato y respuestas, sin salud ni mail). El guion se pega en la
   ficha, se guarda y se aprueba.
5. **Subir el MP3** (hasta 80 MB). Se puede escuchar ahí mismo antes de mandarlo.
6. **Enviar por mail** o mandar el link por WhatsApp y tocar **Marcar como enviada (manual)**. Recién ahí ella puede
   escucharlo y descargarlo.
7. **Escuchó** y **Descargó** se anotan solos la primera vez (no cuando lo abre el equipo con «Ver su página»).

Reemplazar un audio borra el anterior, quita la marca de enviada y vuelve a cero «Escuchó» y «Descargó».

## Agregar una alumna a mano

**Agregar alumna a mano** (nombre, mail y plan), para ventas que están en Tiendup y no en el panel. Si el mail ya
tiene una aplicación, queda unida a ella. Hay una sola hipnosis por mail.

## El link

`https://masterclass.paulaincardona.com/h/<token>`. El token lleva el id del lead (o `email:<mail>`), cifrado con una
clave derivada de `ROADMAP_SECRET` y distinta de la del roadmap. Es siempre el mismo para cada alumna. Al abrirlo
queda en una cookie y la dirección pasa a `/hipnosis`, así el token no llega a las métricas. Cambiar `ROADMAP_SECRET`
rompe todos los links ya mandados.

Quien tiene el link ve esa página: es personal y no hay que reenviarlo. Si se filtra, **Bloquear link** en su ficha
corta la página y el audio solo para ella (**Desbloquear link** lo vuelve a habilitar; el link es el mismo).

## Datos

Tabla `public.hipnosis` (una fila por alumna, se crea con la primera cosa que se guarda de ella): respuestas, alerta de
salud, guion, ruta del audio y las fechas de cada paso. Solo lee y escribe el servidor. Las respuestas de salud son
datos sensibles: se ven en la ficha y no salen de ahí.

El audio vive en el Blob privado, en `hipnosis/<carpeta>/<archivo>.mp3`. El navegador del equipo lo sube directo al
Blob (`/equipo/hipnosis/subida` firma un permiso corto, porque una función de Vercel no recibe más de 4,5 MB) y se
escucha a través del servidor, que respeta los pedidos `Range` (sin eso el iPhone no reproduce).

## Mails (opcional)

Sin estas variables los botones de mail no aparecen.

| Variable | Qué va |
|---|---|
| `MAILERLITE_GROUP_ID_HIPNOSIS` | Grupo cuyo mail avisa que la hipnosis está lista |
| `MAILERLITE_GROUP_ID_HIPNOSIS_FORMULARIO` | Grupo cuyo mail manda el link del formulario |

En MailerLite: crear dos campos de texto, `hipnosis` (el link) y `hipnosis_nombre` (cómo pidió que la llamen; el
`name` del contacto no se toca; en el mail se usa `{$hipnosis_nombre}`), y en cada grupo una automatización «Joins a group» con
**Allow subscribers re-enter automation** activado y el botón apuntando a
`https://masterclass.paulaincardona.com/h/{$hipnosis}`. Que MailerLite acepte el pedido no garantiza la entrega: a
quien se dio de baja no le llega, y el mismo mail sale como mucho una vez cada 24 horas.

## Pendiente (v2)

- Generar la voz con ElevenLabs desde el guion aprobado (hoy el MP3 se produce afuera y se sube).
- Texto de consentimiento y avisos: los tiene que aprobar Paula y revisar un abogado. Versión del texto aceptado:
  `VERSION_CONSENTIMIENTO` en `src/components/hipnosis/preguntas.ts`.
