# Configurar la revisión de “Tu nota”

La app sigue funcionando sin conexión con `vigiladas.js`. La revisión en línea es opcional: intenta Gemini, luego Groq ante fallas técnicas y, si ninguno está disponible, utiliza el banco local. El flujo no corrige el borrador automáticamente.

## Estado del proyecto

El proyecto `la-tilde-recurso` ya existe en Supabase, en la región `sa-east-1`. La migración de cuotas está aplicada y la función `revisar-nota` está desplegada. `supabase-config.js` ya tiene la URL y la clave publicable del proyecto. Los secretos `GEMINI_API_KEY` y `GROQ_API_KEY` están configurados. En la prueba más reciente, la Edge Function respondió HTTP 200, indicó Gemini como proveedor y devolvió cuatro hallazgos válidos para un borrador ficticio. Esto confirma que Gemini y su secreto funcionan desde Supabase.

La web actualmente publicada en GitHub Pages todavía no usa la integración: su `index.html` no carga `supabase-config.js` y su `app.js` no llama a `revisar-nota`. Por eso, aunque la clave y la función ya respondan, la página publicada no puede utilizarlas hasta desplegar los archivos estáticos actualizados.

Modelos predeterminados en la función:

- Gemini: `gemini-3.5-flash-lite`, modelo rápido y de bajo costo documentado para Gemini API.
- Groq: `openai/gpt-oss-120b`, compatible con salida estructurada JSON estricta.

Una clave API no determina el modelo; el modelo lo escoge la función mediante el identificador de modelo.

## Datos y claves

Cuando está configurada la revisión en línea, se envían a Supabase el título, el texto completo, el destinatario y el propósito. La Edge Function los remite a Gemini; si Gemini falla, Groq recibe el mismo borrador. El proveedor que respondió se indica en la pantalla de revisión. La app no guarda el texto en el servidor ni lo escribe en los logs de la función.

Las claves API de Gemini y Groq **no** van en `app.js`, `supabase-config.js`, GitHub ni en este archivo. Configúralas como secretos de la función desde Supabase Dashboard. No las compartas en chats ni las incluyas en capturas. Si una clave se publicó en un mensaje, captura o repositorio, revócala y genera una nueva antes de continuar.

Los planes gratuitos y las políticas de los proveedores pueden cambiar. En particular, revisa las condiciones vigentes de uso de datos de cada proveedor antes de enviar textos personales o usar la actividad con estudiantes.

## Pasos de configuración

1. No es necesario cambiar `GEMINI_API_KEY` por el resultado de la última prueba: Supabase la usó correctamente. Si una clave se compartió en un chat o quedó expuesta, revócala y genera otra; configura los secretos únicamente en Supabase Dashboard → Edge Functions → Secrets.
2. `GROQ_API_KEY` está configurada y una prueba de conexión sin hallazgos funcionó. `ALLOWED_ORIGINS` y `RATE_LIMIT_SALT` ya están configurados para `https://kamin33.github.io`.
3. La integración está configurada en los archivos locales, pero aún no en la web publicada. Para que GitHub Pages use la revisión IA, publica la versión actualizada de `index.html`, `app.js` y `supabase-config.js`. Mantén el origen del sitio coincidente con `ALLOWED_ORIGINS`.

`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` los proporciona Supabase dentro del entorno Edge Function. No pongas la service-role key en el navegador.

La función es pública porque la página estática no tiene usuarios autenticados. `verify_jwt` queda desactivado; la clave `anon`/publishable del archivo web es pública y no autentica a quien llama. La función restringe orígenes de navegador y aplica un límite de 10 llamadas por hora y dirección IP; esos controles reducen abuso, pero no convierten un endpoint público en privado.

Si la función no tiene secretos, la URL o el origen no coinciden, se supera el límite, hay problemas de red o la respuesta no es válida, la app informa que usó el banco local. Abrir la página como `file://` no permite llamar a la función con el origen configurado; para probar IA localmente, sirve los archivos desde un origen HTTP/HTTPS incluido en `ALLOWED_ORIGINS`.

## Alcance del corrector IA

La función pide revisar únicamente tildes de agudas, graves, esdrújulas y sobreesdrújulas. Excluye del encargo tilde diacrítica, hiatos y otros casos ortográficos. Sus hallazgos son sugerencias y la IA puede equivocarse: la persona responde las preguntas y edita el texto manualmente.
