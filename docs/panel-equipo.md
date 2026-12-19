# Panel del equipo (/equipo)

Cada aplicación de `/aplicar` se guarda en Supabase y el equipo la ve en
<https://panel.paulaincardona.com>: quién es, cuánto puede invertir, qué respondió, su roadmap y un
botón para abrirle el WhatsApp. Ahí mismo se anota en qué quedó cada persona.

No usa GoHighLevel. Supabase tiene un plan gratis que alcanza de sobra para esto.

## Configurarlo (una sola vez)

### 1. Supabase
1. Crear un proyecto nuevo en <https://supabase.com/dashboard>, solo para esto y, si se puede, en la cuenta de
   Paula: los datos son de ella. El plan gratis permite 2 proyectos activos por cuenta.
2. Abrir **SQL Editor**, pegar todo el contenido de `supabase/aplicaciones.sql` y tocar **Run**.
3. Copiar dos datos del proyecto: la dirección (*Project URL*) y la clave secreta (*Settings → API Keys →
   Secret key*, empieza con `sb_secret_`). La clave pública (*publishable*) no sirve.

### 2. Vercel (proyecto `paulaincardona`, entorno Production)

| Variable | Qué va |
|---|---|
| `SUPABASE_URL` | La dirección del proyecto, `https://….supabase.co` |
| `SUPABASE_SECRET_KEY` | La clave secreta, `sb_secret_…` |
| `PANEL_CLAVE` | La clave con la que entra el equipo. Mínimo 12 caracteres: con menos, el panel no abre |

Las variables se aplican recién en la próxima publicación.

### 3. Subdominio
`panel.paulaincardona.com` está agregado al proyecto en Vercel. En el DNS de `paulaincardona.com` va un registro
`CNAME` con nombre `panel` y el destino que muestra Vercel en *Settings → Domains*. El panel también abre en
<https://masterclass.paulaincardona.com/equipo>.

### 4. Probar
Completar `/aplicar` con un mail propio, entrar a `/equipo` y confirmar que aparece con sus respuestas.

### 5. Sacar lo de GHL
Borrar la variable `APLICACION_WEBHOOK_URL` de Vercel: la web ya no la usa. El calendario de `/agenda` sigue
siendo el de GHL hasta cargar el de Calendly (`docs/calendly-agenda.md`).

## Cómo se usa

- Los números de arriba filtran por camino: WhatsApp (menos de USD 500), Llamada (de 500 a 2.000) y Alto ticket
  (más de 2.000).
- El **estado** se guarda solo al elegirlo. La **nota** se guarda con su botón.
- La lista no se actualiza sola: tocar **Actualizar** para ver las nuevas.
- El **código** es el mismo que la persona manda en su mensaje de WhatsApp y el que figura en cada reserva de
  Calendly (`utm_content`): se puede buscar por él.

## Para tener en cuenta

- Las respuestas son muy personales. Compartir la clave solo con quienes atienden. Para sacarle el acceso a
  alguien, cambiar `PANEL_CLAVE` y volver a publicar: se cierran todas las sesiones.
- Supabase pausa los proyectos gratis después de una semana sin uso. Si pasa, se reactiva desde su panel; mientras
  tanto las aplicaciones nuevas no se guardan en la lista.
- Si Supabase falla, la web reintenta una vez. Si tampoco puede, la aplicación queda en los registros de Vercel como
  `APLICACION_FALLBACK` (contacto y puntaje) y las respuestas, en el Blob privado. La persona no se entera.
- Si cambian las preguntas no hay que tocar Supabase: se guardan con su texto y el panel las muestra igual.
