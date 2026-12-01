/* Detecta publicaciones nuevas en GitHub Pages y actualiza la pestaña abierta. */
(() => {
  if (!("serviceWorker" in navigator) || !window.crypto?.subtle) return;

  const archivosPublicados = [
    "index.html",
    "styles.css",
    "app.js",
    "datos.js",
    "mensajes.js",
    "pares.js",
    "textos.js",
    "vigiladas.js",
    "supabase-config.js"
  ];
  const intervaloActualizacion = 5 * 60 * 1000;
  const claveRecargaInicial = "la-tilde-sw-reload";
  let versionesPublicadas = null;
  let comprobacionEnCurso = false;

  function urlSinCache(archivo) {
    const url = new URL(archivo, document.baseURI);
    url.searchParams.set("_la_tilde_update", Date.now().toString());
    return url;
  }

  async function obtenerHuella(archivo) {
    const respuesta = await fetch(urlSinCache(archivo), { cache: "no-store" });
    if (!respuesta.ok) {
      throw new Error(`No se pudo comprobar ${archivo}: HTTP ${respuesta.status}.`);
    }

    const contenido = await respuesta.arrayBuffer();
    const huella = await crypto.subtle.digest("SHA-256", contenido);
    return Array.from(new Uint8Array(huella), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  async function comprobarPublicacion() {
    if (comprobacionEnCurso || !navigator.serviceWorker.controller) return;
    comprobacionEnCurso = true;

    try {
      const pares = await Promise.all(archivosPublicados.map(async (archivo) => [
        archivo,
        await obtenerHuella(archivo)
      ]));
      const nuevasVersiones = Object.fromEntries(pares);

      if (versionesPublicadas && archivosPublicados.some((archivo) =>
        versionesPublicadas[archivo] !== nuevasVersiones[archivo]
      )) {
        window.location.reload();
        return;
      }

      versionesPublicadas = nuevasVersiones;
    } catch (error) {
      console.error("No se pudo comprobar si La Tilde tiene una versión nueva.", error);
    } finally {
      comprobacionEnCurso = false;
    }
  }

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (sessionStorage.getItem(claveRecargaInicial) === "1") {
      sessionStorage.removeItem(claveRecargaInicial);
      return;
    }

    sessionStorage.setItem(claveRecargaInicial, "1");
    window.location.reload();
  });

  navigator.serviceWorker.register(new URL("./sw.js", document.baseURI), { updateViaCache: "none" })
    .then(() => {
      if (navigator.serviceWorker.controller) {
        sessionStorage.removeItem(claveRecargaInicial);
        comprobarPublicacion();
        window.setInterval(comprobarPublicacion, intervaloActualizacion);
      }
    })
    .catch((error) => {
      console.error("No se pudo activar la actualización automática de La Tilde.", error);
    });
})();
