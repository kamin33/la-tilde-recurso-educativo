/* 1. Configuración de misiones y estado de trabajo */
const M1_IDS = ["canción", "camión", "papel", "árbol", "examen", "teléfono", "música", "dígamelo"];
const fasesM2 = [
  { titulo: "Titulares agudos", ids: ["café", "sofá", "color", "doctor", "compás"] },
  { titulo: "Titulares graves", ids: ["fácil", "mochila", "cuaderno", "pelota"] },
  { titulo: "Esdrújulas y sobreesdrújulas", ids: ["página", "sílaba", "lámpara", "número", "cuéntamelo", "regálamelo", "explícamelo"] },
  { titulo: "Mezcla con casos trampa", ids: ["reloj", "mesa", "joven", "lápiz"] }
];
const MISIONES = [
  { id: "mision1", titulo: "Titulares", render: renderizarMision1 },
  { id: "mision2", titulo: "Clasificar y decidir", render: renderizarMision2 },
  { id: "mision3", titulo: "Manual de estilo", render: renderizarProximamente },
  { id: "mision4", titulo: "Fe de erratas", render: renderizarProximamente },
  { id: "mision5", titulo: "Tu nota", render: renderizarProximamente }
];
window.MISIONES = MISIONES;

const STORE_KEY = "latilde:v1";
const MOTION_KEY = "latilde:reduce-motion";
const CLASES = ["aguda", "grave", "esdrújula", "sobreesdrújula"];
const MISIONES_INICIALES = MISIONES.map((mision) => mision.id);
const DEMO = new URLSearchParams(window.location.search).get("demo") === "1";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const state = {
  nombre: "",
  perfilId: "",
  misionActual: "portada",
  puntaje: 0,
  racha: 0,
  mejorRacha: 0,
  erroresPorClase: crearErroresVacios(),
  palabraM1: 0,
  palabraM2: 0,
  seleccionM1: null,
  misionesCompletadas: [],
  intentosM1: 0,
  resueltaM1: false,
  pistaM2: 0,
  respuestaM2: false,
  seleccionClase: "",
  seleccionTilde: null,
  resueltaM2: false,
  feedbackM1: "",
  feedbackM2: "",
  ultimoMensaje: {},
  perfilEnVista: "",
  crearPerfilVisible: false,
  reduceMotion: leerPreferenciaMovimiento()
};

let store = leerStore();
const stage = document.querySelector("#stage");
const errorSummary = document.querySelector("#error-summary");
let pantallaRenderizada = "";

function leerPreferenciaMovimiento() {
  try {
    const preference = window.localStorage.getItem(MOTION_KEY);
    return preference === null ? reduceMotion.matches : preference === "true";
  } catch (error) {
    return reduceMotion.matches;
  }
}

/* 2. Helpers de datos, nombres, pistas y mensajes */
function crearErroresVacios() {
  return { aguda: 0, grave: 0, esdrújula: 0, sobreesdrújula: 0 };
}

function crearProgresoVacio() {
  return {
    misionActual: "mision1",
    puntaje: 0,
    racha: 0,
    mejorRacha: 0,
    erroresPorClase: crearErroresVacios(),
    palabraM1: 0,
    palabraM2: 0,
    misionesCompletadas: []
  };
}

function crearStoreVacio() {
  return { ultimoPerfil: "", perfiles: {} };
}

function leerStore() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return crearStoreVacio();
    const guardado = JSON.parse(raw);
    if (!guardado || typeof guardado !== "object" || !guardado.perfiles || typeof guardado.perfiles !== "object") {
      return crearStoreVacio();
    }
    return { ultimoPerfil: guardado.ultimoPerfil || "", perfiles: guardado.perfiles };
  } catch (error) {
    console.warn("No se pudo leer el progreso guardado; la sesión continuará sin depender del almacenamiento.", error);
    return crearStoreVacio();
  }
}

function guardarStore() {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    return true;
  } catch (error) {
    console.warn("No se pudo guardar el progreso; la sesión actual seguirá disponible mientras la página esté abierta.", error);
    return false;
  }
}

function normalizarNombre(nombre) {
  return nombre.trim().replace(/\s+/g, " ").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es-PE");
}

function limitarNombre(nombre) {
  return nombre.trim().replace(/\s+/g, " ").slice(0, 28);
}

function perfilActual() {
  return state.perfilId ? store.perfiles[state.perfilId] : null;
}

function cargarPerfil(id) {
  const perfil = store.perfiles[id];
  if (!perfil) return false;
  const progreso = perfil.progreso || crearProgresoVacio();
  state.nombre = perfil.nombre;
  state.perfilId = id;
  state.misionActual = progreso.misionActual || "mision1";
  if (!MISIONES.some((mision) => mision.id === state.misionActual)) state.misionActual = "mision1";
  state.puntaje = Number(progreso.puntaje) || 0;
  state.racha = Number(progreso.racha) || 0;
  state.mejorRacha = Number(progreso.mejorRacha) || 0;
  state.erroresPorClase = { ...crearErroresVacios(), ...(progreso.erroresPorClase || {}) };
  state.palabraM1 = Number(progreso.palabraM1) || 0;
  state.palabraM2 = Number(progreso.palabraM2) || 0;
  state.misionesCompletadas = Array.isArray(progreso.misionesCompletadas)
    ? progreso.misionesCompletadas.filter((idMision) => MISIONES_INICIALES.includes(idMision))
    : [];
  state.intentosM1 = 0;
  state.resueltaM1 = false;
  state.seleccionM1 = null;
  state.pistaM2 = 0;
  state.respuestaM2 = false;
  state.seleccionClase = "";
  state.seleccionTilde = null;
  state.resueltaM2 = false;
  state.feedbackM1 = "";
  state.feedbackM2 = "";
  state.ultimoMensaje = {};
  store.ultimoPerfil = id;
  perfil.ultimaVez = new Date().toISOString();
  guardarStore();
  return true;
}

function guardarProgreso(opciones = {}) {
  const perfil = perfilActual();
  if (!perfil) return;
  perfil.ultimaVez = new Date().toISOString();
  perfil.progreso = {
    misionActual: state.misionActual,
    puntaje: state.puntaje,
    racha: state.racha,
    mejorRacha: state.mejorRacha,
    erroresPorClase: { ...state.erroresPorClase },
    palabraM1: opciones.palabraM1 ?? state.palabraM1,
    palabraM2: opciones.palabraM2 ?? state.palabraM2,
    misionesCompletadas: [...state.misionesCompletadas]
  };
  store.ultimoPerfil = state.perfilId;
  guardarStore();
}

function reiniciarProgresoPerfil() {
  const perfil = perfilActual();
  if (!perfil) return;
  const progreso = crearProgresoVacio();
  Object.assign(state, progreso, {
    nombre: perfil.nombre,
    perfilId: state.perfilId,
    misionActual: "mision1",
    intentosM1: 0,
    resueltaM1: false,
    pistaM2: 0,
    respuestaM2: false,
    seleccionClase: "",
    seleccionTilde: null,
    resueltaM2: false,
    feedbackM1: "",
    feedbackM2: "",
    ultimoMensaje: {},
    seleccionM1: null
  });
  guardarProgreso();
  irA("mision1");
}

function buscarPalabra(texto) {
  return window.BANCO_PALABRAS.find((palabra) => palabra.palabra === texto);
}

const palabrasM1 = M1_IDS.map(buscarPalabra);
const palabrasM2 = fasesM2.flatMap((fase) => fase.ids.map(buscarPalabra));

function sinTildes(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[caracter]);
}

function claseBonita(clase) {
  return clase.charAt(0).toUpperCase() + clase.slice(1);
}

function explicaTilde(palabra) {
  if (palabra.clase === "aguda") {
    return palabra.lleva_tilde
      ? `Es aguda porque la fuerza cae al final; termina en «${palabra.termina}», por eso lleva tilde.`
      : `Es aguda porque la fuerza cae al final; termina en «${palabra.termina}», por eso no lleva tilde.`;
  }
  if (palabra.clase === "grave") {
    return palabra.lleva_tilde
      ? `Es grave porque la fuerza cae en la penúltima sílaba; termina en «${palabra.termina}», por eso lleva tilde.`
      : "Es grave porque la fuerza cae en la penúltima sílaba y termina en vocal, «n» o «s», por eso no lleva tilde.";
  }
  if (palabra.clase === "esdrújula") {
    return "Es esdrújula porque la fuerza cae en la antepenúltima sílaba; siempre lleva tilde.";
  }
  return "Es sobreesdrújula porque la fuerza cae en una sílaba anterior a la antepenúltima; siempre lleva tilde.";
}

function obtenerPista(palabra, nivel) {
  if (nivel === 1) return "Separa en sílabas y escucha la fuerza.";
  if (nivel === 2) {
    if (palabra.clase === "aguda") return "Si la fuerza cae al final, lleva tilde cuando termina en vocal, n o s.";
    if (palabra.clase === "grave") return "Si la fuerza cae en la penúltima, lleva tilde cuando NO termina en vocal, n ni s.";
    return "Cuenta las sílabas desde el final: última, penúltima, antepenúltima… ¿dónde cae la fuerza?";
  }
  if (nivel === 3) return `La sílaba que lleva la fuerza de voz es «${palabra.silabas[palabra.tonica]}».`;
  if (nivel === 4) {
    return `${claseBonita(palabra.clase)}; ${palabra.lleva_tilde ? "sí" : "no"} lleva tilde. ${explicaTilde(palabra)}`;
  }
  throw new RangeError(`Nivel de pista no válido: ${nivel}`);
}

function seleccionarMensaje(tipo) {
  const opciones = window.MENSAJES_REACCION[tipo];
  let indice = Math.floor(Math.random() * opciones.length);
  if (opciones.length > 1 && indice === state.ultimoMensaje[tipo]) {
    indice = (indice + 1 + Math.floor(Math.random() * (opciones.length - 1))) % opciones.length;
  }
  state.ultimoMensaje[tipo] = indice;
  return opciones[indice];
}

function Reaccion(tipo, mensaje, explicacion) {
  const presentaciones = {
    acierto: ["😎", "Editor/a con ojo de águila"],
    error_leve: ["🧐", "Una palabra que invita a revisar"],
    racha: ["🔥", "Una racha de titulares acertados"],
    mision_completada: ["📰", "Misión editorial completada"],
    error_repetido: ["🤝", "Una pausa para aprender en equipo"]
  };
  const [emoji, alt] = presentaciones[tipo];
  return `
    <section class="reaction" aria-live="polite">
      <div class="reaction-art">
        <svg viewBox="0 0 80 80" role="img" aria-label="${alt}">
          <circle cx="40" cy="40" r="34" fill="#fffdf7" stroke="#1e1b24" stroke-width="3"></circle>
          <text x="40" y="52" text-anchor="middle" font-size="38" aria-hidden="true">${emoji}</text>
        </svg>
      </div>
      <div class="reaction-copy">
        <p class="speech">${escaparHTML(mensaje)}</p>
        <p class="explanation">${escaparHTML(explicacion)}</p>
      </div>
    </section>`;
}

function retroalimentacion(tipo, explicacion) {
  return Reaccion(tipo, seleccionarMensaje(tipo), explicacion);
}

function iniciarConfeti() {
  if (state.reduceMotion) return;
  const colores = ["#ffd447", "#ff7468", "#54d6ca", "#b9a2ff"];
  for (let i = 0; i < 18; i += 1) {
    const pieza = document.createElement("span");
    pieza.className = `confetti-piece ${i % 3 === 0 ? "circle" : i % 3 === 1 ? "strip" : ""}`;
    pieza.style.setProperty("--x", `${Math.random() * 100}vw`);
    pieza.style.setProperty("--confetti", colores[i % colores.length]);
    pieza.style.setProperty("--size", `${6 + Math.random() * 7}px`);
    document.body.append(pieza);
    window.setTimeout(() => pieza.remove(), 450);
  }
}

function fechaVisible(fecha) {
  if (!fecha) return "Sin actividad reciente";
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) return "Sin actividad reciente";
  return new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeZone: "America/Lima" }).format(date);
}

/* 3. Progreso, navegación y almacenamiento de cambios */
function indiceMision(id = state.misionActual) {
  return MISIONES.findIndex((mision) => mision.id === id);
}

function irA(id) {
  if (!MISIONES.some((mision) => mision.id === id)) return;
  const cambiarMision = state.misionActual !== id;
  state.misionActual = id;
  state.pistaM2 = 0;
  state.respuestaM2 = false;
  state.seleccionClase = "";
  state.seleccionTilde = null;
  state.resueltaM2 = false;
  state.feedbackM2 = "";
  document.querySelector("#menu-toggle").setAttribute("aria-expanded", "false");
  document.querySelector("#menu-toggle").setAttribute("aria-label", "Abrir menú");
  guardarProgreso();
  cerrarHoja();
  transicionarRender(() => renderizar({ focusTitle: cambiarMision, entering: cambiarMision, transition: cambiarMision }));
}

function completarMision(id) {
  if (!state.misionesCompletadas.includes(id)) {
    state.misionesCompletadas.push(id);
    registrarCierreSiCompleto();
    guardarProgreso();
    const fill = document.querySelector("#progress-fill");
    fill.classList.add("is-shimmering");
    window.setTimeout(() => fill.classList.remove("is-shimmering"), 750);
  }
}

function actualizarCabecera() {
  const ahora = new Intl.DateTimeFormat("es-PE", {
    day: "numeric", month: "long", year: "numeric", timeZone: "America/Lima"
  }).format(new Date());
  document.querySelector("#edition-date").textContent = ahora.toLocaleUpperCase("es-PE");
  const activo = Boolean(state.perfilId);
  const shell = document.querySelector(".page-shell");
  shell.classList.toggle("is-mission", activo);
  shell.classList.toggle("is-cover", !activo);
  document.body.classList.toggle("reduce-motion", state.reduceMotion);
  document.querySelector("#compact-bar").hidden = !activo;
  document.querySelector("#progress-track").hidden = !activo;
  document.querySelector("#page-footer").hidden = activo;
  document.querySelector("#demo-menu-item").hidden = !DEMO;
  document.querySelector("#demo-reset").hidden = !DEMO;
  document.querySelector("#reduce-motion-toggle").checked = state.reduceMotion;
  document.querySelector("#mission-menu").hidden = !activo || document.querySelector("#menu-toggle").getAttribute("aria-expanded") !== "true";
  if (!activo) return;

  document.querySelector("#editor-name").textContent = `CREDENCIAL: ${state.nombre}`;
  document.querySelector("#compact-page").textContent = `PÁG ${String(Math.max(indiceMision() + 1, 1)).padStart(2, "0")}/${MISIONES.length}`;
  document.querySelector("#score").textContent = state.puntaje;
  document.querySelector("#streak").textContent = state.racha;
  const indice = indiceMision();
  const pagina = Math.max(indice + 1, 1);
  const completada = state.misionesCompletadas.includes(state.misionActual);
  document.querySelector("#compact-page").setAttribute("aria-label",
    `Página ${pagina} de ${MISIONES.length}${completada ? ", completada" : ""}`);
  document.querySelector(".progress-track").setAttribute("aria-valuemax", String(MISIONES.length));
  const progressTrack = document.querySelector(".progress-track");
  progressTrack.setAttribute("aria-valuenow", String(state.misionesCompletadas.length));
  const progressFill = document.querySelector("#progress-fill");
  progressFill.style.setProperty("--progress", String(state.misionesCompletadas.length / MISIONES.length));
  progressTrack.classList.toggle("is-page-complete", completada);
  progressTrack.classList.toggle("is-complete", state.misionesCompletadas.length === MISIONES.length);

  errorSummary.innerHTML = Object.entries(state.erroresPorClase)
    .map(([clase, total]) => `<span class="error-chip">${claseBonita(clase)}: ${total}</span>`)
    .join("");
  const demoSelect = document.querySelector("#demo-mission");
  if (DEMO && demoSelect && MISIONES.some((mision) => mision.id === state.misionActual)) {
    demoSelect.value = state.misionActual;
  }
}

function actualizarPuntaje(anterior) {
  const badge = document.querySelector("#score");
  const start = anterior;
  const end = state.puntaje;
  if (state.reduceMotion || start === end) {
    badge.textContent = end;
    actualizarCabecera();
    return;
  }
  const rect = badge.getBoundingClientRect();
  badge.classList.remove("score-pop");
  void badge.offsetWidth;
  badge.classList.add("score-pop");
  window.setTimeout(() => badge.classList.remove("score-pop"), 400);
  const floater = document.createElement("span");
  floater.className = "score-float";
  floater.textContent = `+${end - start}`;
  floater.style.left = `${rect.left}px`;
  floater.style.top = `${rect.top - 5}px`;
  document.body.append(floater);
  window.setTimeout(() => floater.remove(), 700);
  const started = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - started) / 400, 1);
    badge.textContent = Math.round(start + (end - start) * progress);
    if (progress < 1) window.requestAnimationFrame(tick);
  };
  window.requestAnimationFrame(tick);
  actualizarCabecera();
}

function establecerError(palabra) {
  state.erroresPorClase[palabra.clase] += 1;
  state.racha = 0;
  guardarProgreso();
}

function tipoAcierto() {
  return state.racha > 0 && state.racha % 3 === 0 ? "racha" : "acierto";
}

function enfocarTitulo() {
  const titulo = stage.querySelector("h1, h2");
  if (titulo) titulo.focus({ preventScroll: true });
}

function terminarRender(pantalla, opciones = {}) {
  const cambio = pantallaRenderizada !== pantalla;
  if (cambio) {
    pantallaRenderizada = pantalla;
    if (opciones.entering !== false) {
      const card = stage.querySelector(".mission-card, .mission-end, .welcome-card");
      if (card && !state.reduceMotion) {
        card.classList.add("is-entering");
        card.addEventListener("animationend", () => card.classList.remove("is-entering"), { once: true });
      }
    }
    if (opciones.focusTitle !== false) enfocarTitulo();
  }
}

function transicionarRender(callback) {
  if (document.startViewTransition && !state.reduceMotion) {
    document.startViewTransition(callback);
  } else {
    callback();
  }
}

function actualizarBarraAccion(primario, accionPrimaria, secundario = "", accionSecundaria = null, primarioDesactivado = false) {
  const bar = document.querySelector("#action-bar");
  const primary = document.querySelector("#primary-action");
  const secondary = document.querySelector("#secondary-action");
  primary.textContent = primario;
  primary.disabled = primarioDesactivado;
  primary.onclick = accionPrimaria;
  secondary.hidden = !secundario;
  secondary.textContent = secundario;
  secondary.onclick = accionSecundaria;
  bar.hidden = !state.perfilId || Boolean(document.querySelector("#feedback-sheet:not([hidden])"));
}

function cerrarHoja() {
  const sheet = document.querySelector("#feedback-sheet");
  sheet.hidden = true;
  sheet.classList.remove("is-open");
  actualizarBarraParaMision();
}

function abrirHoja(contenido, siguiente = null, etiqueta = "Siguiente") {
  const sheet = document.querySelector("#feedback-sheet");
  sheet.innerHTML = `${contenido}
    <div class="sheet-actions">
      ${siguiente ? `<button id="sheet-next" class="button button-primary" type="button">${etiqueta}</button>` : '<button id="sheet-close" class="button button-primary" type="button">Volver a la actividad</button>'}
    </div>`;
  sheet.hidden = false;
  sheet.classList.remove("is-open");
  void sheet.offsetWidth;
  if (!state.reduceMotion) sheet.classList.add("is-open");
  document.querySelector("#action-bar").hidden = true;
  if (siguiente) sheet.querySelector("#sheet-next").addEventListener("click", siguiente);
  else sheet.querySelector("#sheet-close").addEventListener("click", cerrarHoja);
  if (!state.reduceMotion) sheet.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function actualizarBarraParaMision() {
  if (!state.perfilId) {
    document.querySelector("#action-bar").hidden = true;
    return;
  }
  if (state.misionActual === "mision2") {
    const done = state.resueltaM2 || state.respuestaM2;
    actualizarBarraAccion(
      done ? "Siguiente" : "Revisar decisión",
      done ? avanzarMision2 : comprobarMision2,
      done ? "" : state.pistaM2 < 3 ? "Dame una pista" : "Mostrar respuesta",
      done ? null : state.pistaM2 < 3 ? avanzarPistaM2 : revelarRespuestaM2,
      !done && !(state.seleccionClase && state.seleccionTilde !== null)
    );
    return;
  }
  if (state.misionActual === "mision1") {
    actualizarBarraAccion(
      "Revisar decisión",
      () => responderMision1(state.seleccionM1),
      "",
      null,
      state.seleccionM1 === null || state.resueltaM1
    );
    return;
  }
  if (state.misionActual === "mision3" || state.misionActual === "mision4" || state.misionActual === "mision5") {
    actualizarBarraAccion(
      state.misionesCompletadas.includes(state.misionActual) ? "Continuar →" : "Marcar como completada (temporal)",
      completarMisionTemporal
    );
    return;
  }
  document.querySelector("#action-bar").hidden = true;
}

function mantenerVisible(selector) {
  const element = document.querySelector(selector);
  if (element) element.scrollIntoView({ block: "nearest", behavior: state.reduceMotion ? "auto" : "smooth" });
}

function celebrar(acierto, puntos = 0, elegido = null) {
  if (elegido) {
    elegido.classList.add(acierto ? "is-correct" : "is-error");
    window.setTimeout(() => elegido.classList.remove("is-correct", "is-error"), 450);
  }
  if (acierto) {
    iniciarConfeti();
    if (!state.reduceMotion) {
      const stamp = document.createElement("span");
      stamp.className = "approval-fall";
      stamp.textContent = "¡APROBADO!";
      document.body.append(stamp);
      window.setTimeout(() => stamp.remove(), 750);
    }
    if (state.racha && state.racha % 3 === 0) {
      document.querySelector(".compact-streak")?.classList.add("is-streaking");
      window.setTimeout(() => document.querySelector(".compact-streak")?.classList.remove("is-streaking"), 550);
    }
  } else if (!state.reduceMotion && navigator.vibrate) {
    navigator.vibrate(20);
  }
  void puntos;
}

function volverAPortada() {
  cerrarHoja();
  state.perfilEnVista = state.perfilId;
  state.perfilId = "";
  state.nombre = "";
  state.misionActual = "portada";
  document.querySelector("#menu-toggle").setAttribute("aria-expanded", "false");
  renderizar();
}

/* 4. Misión 1: identificar la sílaba tónica */
function renderizarMision1() {
  if (state.palabraM1 >= palabrasM1.length) {
    completarMision("mision1");
    renderizarFinMision1();
    return;
  }

  const palabra = palabrasM1[state.palabraM1];
  const silabas = palabra.silabas.map((silaba, indice) => `
    <button class="syllable-button" type="button" data-syllable="${indice}" aria-pressed="${state.seleccionM1 === indice}" ${state.resueltaM1 ? "disabled" : ""}>
      ${escaparHTML(sinTildes(silaba))}
    </button>`).join("");
  const intentoLabel = `Titular ${state.palabraM1 + 1} de ${palabrasM1.length}`;
  const notaIntento = state.resueltaM1
    ? `Intentos usados: ${state.intentosM1} de 2`
    : `Siguiente intento: ${state.intentosM1 + 1} de 2 · Puedes volver a probar.`;

  stage.innerHTML = `
    <section class="mission-card sticker">
      <header class="mission-heading">
        <div>
          <p class="kicker">PÁGINA 01 · ${escaparHTML(MISIONES[0].titulo.toUpperCase())}</p>
          <h1 tabindex="-1">¿Dónde suena más fuerte?</h1>
          <p>La palabra está sin tilde. Toca la sílaba tónica.</p>
        </div>
        <span class="page-sticker">${intentoLabel}</span>
      </header>
      <div class="word-banner">
        <small>LEE EN VOZ ALTA</small>
        <span class="word">${escaparHTML(sinTildes(palabra.palabra))}</span>
      </div>
      <div class="syllable-list" aria-label="Sílabas de ${escaparHTML(sinTildes(palabra.palabra))}">${silabas}</div>
      <p class="attempt-note">${notaIntento}</p>
    </section>`;

  stage.querySelectorAll("[data-syllable]").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (state.resueltaM1) return;
      state.seleccionM1 = Number(boton.dataset.syllable);
      stage.querySelectorAll("[data-syllable]").forEach((opcion) => {
        opcion.setAttribute("aria-pressed", String(Number(opcion.dataset.syllable) === state.seleccionM1));
      });
      actualizarBarraParaMision();
    });
  });
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender(`mision1:${state.palabraM1}`);
}

function responderMision1(seleccion, botonElegido) {
  if (state.resueltaM1) return;
  const palabra = palabrasM1[state.palabraM1];
  botonElegido = botonElegido || stage.querySelector(`[data-syllable="${seleccion}"]`);
  state.intentosM1 += 1;
  if (seleccion === palabra.tonica) {
    const anterior = state.puntaje;
    state.racha += 1;
    state.mejorRacha = Math.max(state.mejorRacha, state.racha);
    state.puntaje += state.intentosM1 === 1 ? 10 : 5;
    state.resueltaM1 = true;
    const tipo = tipoAcierto();
    state.feedbackM1 = retroalimentacion(tipo, `La sílaba tónica es «${palabra.silabas[palabra.tonica]}»: allí recae la mayor fuerza de voz.`);
    guardarProgreso({ palabraM1: state.palabraM1 });
    celebrar(true, state.puntaje - anterior, botonElegido);
    actualizarPuntaje(anterior);
    abrirHoja(`${state.feedbackM1}<div class="hint-card answer-reveal"><strong>¡Bien visto!</strong>La sílaba tónica es «${palabra.silabas[palabra.tonica]}».</div>`,
      avanzarMision1, state.palabraM1 === palabrasM1.length - 1 ? "Cerrar misión →" : "Siguiente titular →");
  } else {
    establecerError(palabra);
    const intentoFinal = state.intentosM1 >= 2;
    const tipo = intentoFinal ? "error_repetido" : "error_leve";
    const pista = obtenerPistaM1(palabra, state.intentosM1);
    state.feedbackM1 = `${retroalimentacion(tipo, intentoFinal ? "Ya tienes la respuesta: vuelve a escucharla en la siguiente palabra." : "Prueba otra vez; cada lectura ayuda a encontrar el golpe de voz.")}<div class="hint-card ${intentoFinal ? "answer-reveal" : ""}"><strong>${intentoFinal ? "Respuesta editorial" : "Pista"}</strong>${escaparHTML(pista)}</div>`;
    if (intentoFinal) state.resueltaM1 = true;
    celebrar(false, 0, botonElegido);
    guardarProgreso({ palabraM1: state.palabraM1 });
    abrirHoja(`${state.feedbackM1}`, intentoFinal ? avanzarMision1 : null);
  }
  if (state.resueltaM1) {
    stage.querySelectorAll("[data-syllable]").forEach((boton) => { boton.disabled = true; });
  }
  mantenerVisible("#feedback-sheet");
}

function obtenerPistaM1(palabra, intento) {
  if (intento === 1) return "Pronúnciala despacio: escucha cuál de sus sílabas suena con más fuerza.";
  return `La sílaba tónica es «${palabra.silabas[palabra.tonica]}». ${explicaTilde(palabra)}`;
}

function avanzarMision1() {
  cerrarHoja();
  state.palabraM1 += 1;
  state.intentosM1 = 0;
  state.resueltaM1 = false;
  state.seleccionM1 = null;
  state.feedbackM1 = "";
  if (state.palabraM1 >= palabrasM1.length) {
    completarMision("mision1");
    renderizarFinMision1();
    return;
  }
  guardarProgreso({ palabraM1: state.palabraM1 });
  renderizarMision1();
}

function renderizarFinMision1() {
  stage.innerHTML = `
    <section class="mission-end sticker">
      <p class="kicker">PÁGINA 01 · CERRADA</p>
      <h1 tabindex="-1">¡Titulares revisados!</h1>
      <p>Ya escuchaste dónde cae la fuerza de voz. La siguiente página trae decisiones de edición.</p>
      ${retroalimentacion("mision_completada", `Sumaste ${state.puntaje} puntos hasta aquí. Si algo costó, tus errores solo cuentan como pistas para practicar.`)}
    </section>`;
  actualizarBarraAccion("Abrir página 2 →", () => irA("mision2"));
  actualizarCabecera();
  terminarRender("mision1:completed");
}

/* 5. Misión 2: clasificación y tres pistas antes de revelar */
function faseActualM2() {
  let acumulado = 0;
  for (const fase of fasesM2) {
    acumulado += fase.ids.length;
    if (state.palabraM2 < acumulado) return fase;
  }
  return fasesM2[fasesM2.length - 1];
}

function renderizarMision2() {
  if (state.palabraM2 >= palabrasM2.length) {
    completarMision("mision2");
    renderizarFinMision2();
    return;
  }
  const palabra = palabrasM2[state.palabraM2];
  const fase = faseActualM2();
  const opcionesClase = CLASES.map((clase) => `
    <button class="choice-button" type="button" data-class="${clase}" aria-pressed="${state.seleccionClase === clase}" ${state.resueltaM2 || state.respuestaM2 ? "disabled" : ""}>
      ${claseBonita(clase)}
    </button>`).join("");
  const opcionesTilde = [true, false].map((valor) => `
    <button class="choice-button" type="button" data-tilde="${valor}" aria-pressed="${state.seleccionTilde === valor}" ${state.resueltaM2 || state.respuestaM2 ? "disabled" : ""}>
      ${valor ? "Sí lleva tilde" : "No lleva tilde"}
    </button>`).join("");

  stage.innerHTML = `
    <section class="mission-card sticker">
      <header class="mission-heading">
        <div>
          <p class="kicker">PÁGINA 02 · ${escaparHTML(MISIONES[1].titulo.toUpperCase())}</p>
          <h1 tabindex="-1">Mesa de corrección</h1>
          <p>¿Qué clase es y necesita tilde?</p>
        </div>
        <span class="page-sticker">${state.palabraM2 + 1} / ${palabrasM2.length}</span>
      </header>
      <p class="phase-label">SECCIÓN: ${escaparHTML(fase.titulo)}</p>
      <div class="word-banner">
        <small>VERSIÓN DEL BORRADOR, SIN TILDE</small>
        <span class="word">${escaparHTML(sinTildes(palabra.palabra))}</span>
      </div>
      <fieldset class="choice-group" ${state.resueltaM2 || state.respuestaM2 ? "disabled" : ""}>
        <legend>1. Clasifica la palabra</legend>
        <div class="choice-row">${opcionesClase}</div>
      </fieldset>
      <fieldset class="choice-group" ${state.resueltaM2 || state.respuestaM2 ? "disabled" : ""}>
        <legend>2. ¿Lleva tilde?</legend>
        <div class="choice-row">${opcionesTilde}</div>
      </fieldset>
    </section>`;

  stage.querySelectorAll("[data-class]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.seleccionClase = boton.dataset.class;
      actualizarSeleccionM2();
    });
  });
  stage.querySelectorAll("[data-tilde]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.seleccionTilde = boton.dataset.tilde === "true";
      actualizarSeleccionM2();
    });
  });
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender(`mision2:${state.palabraM2}`);
}

function actualizarSeleccionM2() {
  const bloqueado = state.resueltaM2 || state.respuestaM2;
  stage.querySelectorAll("[data-class]").forEach((boton) => {
    boton.setAttribute("aria-pressed", String(boton.dataset.class === state.seleccionClase));
    boton.disabled = bloqueado;
  });
  stage.querySelectorAll("[data-tilde]").forEach((boton) => {
    boton.setAttribute("aria-pressed", String((boton.dataset.tilde === "true") === state.seleccionTilde));
    boton.disabled = bloqueado;
  });
  actualizarBarraParaMision();
}

function avanzarPistaM2() {
  if (state.pistaM2 >= 3 || state.resueltaM2 || state.respuestaM2) return;
  state.pistaM2 += 1;
  const palabra = palabrasM2[state.palabraM2];
  const pista = `<div class="hint-card"><strong>Pista ${state.pistaM2} de 3</strong>${escaparHTML(obtenerPista(palabra, state.pistaM2))}</div>`;
  abrirHoja(`${retroalimentacion("error_leve", "Una pista más para revisar la edición.")}${pista}`);
}

function revelarRespuestaM2(contarError = true) {
  if (state.respuestaM2 || state.resueltaM2) return;
  const palabra = palabrasM2[state.palabraM2];
  if (contarError) establecerError(palabra);
  state.respuestaM2 = true;
  state.seleccionClase = "";
  state.seleccionTilde = null;
  guardarProgreso({ palabraM2: state.palabraM2 });
  state.feedbackM2 = retroalimentacion("error_repetido", "Aquí está la decisión correcta y la razón. Sigue sin perder puntos.");
  celebrar(false);
  actualizarBarraParaMision();
  abrirHoja(`${state.feedbackM2}<div class="hint-card answer-reveal"><strong>Respuesta editorial</strong>${escaparHTML(obtenerPista(palabra, 4))}</div>`,
    avanzarMision2, "Siguiente palabra →");
}

function comprobarMision2() {
  if (state.respuestaM2 || state.resueltaM2) return;
  const palabra = palabrasM2[state.palabraM2];
  const acerto = state.seleccionClase === palabra.clase && state.seleccionTilde === palabra.lleva_tilde;
  if (acerto) {
    const anterior = state.puntaje;
    state.racha += 1;
    state.mejorRacha = Math.max(state.mejorRacha, state.racha);
    state.puntaje += [15, 12, 9, 6][state.pistaM2];
    state.resueltaM2 = true;
    state.feedbackM2 = retroalimentacion(
      tipoAcierto(),
      `${claseBonita(palabra.clase)}: ${palabra.lleva_tilde ? "sí" : "no"} lleva tilde. ${explicaTilde(palabra)}`
    );
    guardarProgreso({ palabraM2: state.palabraM2 });
    celebrar(true, state.puntaje - anterior, stage.querySelector(`[data-class="${state.seleccionClase}"]`));
    actualizarPuntaje(anterior);
    abrirHoja(state.feedbackM2, avanzarMision2, "Siguiente palabra →");
  } else {
    const elegido = stage.querySelector(`[data-class="${state.seleccionClase}"]`);
    establecerError(palabra);
    if (state.pistaM2 < 3) {
      state.pistaM2 += 1;
      state.seleccionClase = "";
      state.seleccionTilde = null;
      state.feedbackM2 = retroalimentacion("error_leve", "Tienes otra oportunidad; usa la pista para afinar la decisión.");
      const pista = `<div class="hint-card"><strong>Pista ${state.pistaM2} de 3</strong>${escaparHTML(obtenerPista(palabra, state.pistaM2))}</div>`;
      celebrar(false, 0, elegido);
      abrirHoja(`${state.feedbackM2}${pista}`);
    } else {
      revelarRespuestaM2(false);
    }
  }
  actualizarSeleccionM2();
}

function avanzarMision2() {
  if (!state.resueltaM2 && !state.respuestaM2) return;
  cerrarHoja();
  state.palabraM2 += 1;
  state.pistaM2 = 0;
  state.respuestaM2 = false;
  state.seleccionClase = "";
  state.seleccionTilde = null;
  state.resueltaM2 = false;
  state.feedbackM2 = "";
  if (state.palabraM2 >= palabrasM2.length) {
    completarMision("mision2");
    renderizarFinMision2();
    return;
  }
  guardarProgreso({ palabraM2: state.palabraM2 });
  renderizarMision2();
}

function renderizarFinMision2() {
  stage.innerHTML = `
    <section class="mission-end sticker">
      <p class="kicker">PÁGINA 02 · CERRADA</p>
      <h1 tabindex="-1">¡Corrección aprobada!</h1>
      <p>Completaste la clasificación. Las siguientes páginas del diario llegarán pronto.</p>
      ${retroalimentacion("mision_completada", `Sumaste ${state.puntaje} puntos. La redacción sigue con la siguiente misión.`)}
    </section>`;
  actualizarBarraAccion("Abrir página 3 →", () => irA("mision3"));
  actualizarCabecera();
  terminarRender("mision2:completed");
}

/* 6. Misión 3-5, informe final y resumen histórico */
function renderizarProximamente() {
  const mision = MISIONES[indiceMision()];
  stage.innerHTML = `
    <section class="mission-end sticker">
      <p class="kicker">PÁGINA 0${indiceMision() + 1} · ${escaparHTML(mision.titulo.toUpperCase())}</p>
      <h1 tabindex="-1">${escaparHTML(mision.titulo)}</h1>
      <p>Esta sección llegará en una próxima etapa. Tu progreso anterior sigue guardado.</p>
      ${retroalimentacion("mision_completada", "La redacción conserva tus páginas mientras preparamos esta nueva misión.")}
    </section>`;
  actualizarBarraParaMision();
  actualizarCabecera();
  terminarRender(state.misionActual);
}

function completarMisionTemporal() {
  const indice = indiceMision();
  if (indice < 2) return;
  const id = state.misionActual;
  const yaCompletada = state.misionesCompletadas.includes(id);
  if (!yaCompletada) {
    state.misionesCompletadas.push(id);
    registrarCierreSiCompleto();
    guardarProgreso();
  }
  const todasCompletadas = MISIONES.every((mision) => state.misionesCompletadas.includes(mision.id));
  if (todasCompletadas) {
    renderizarInforme();
    return;
  }
  const siguiente = MISIONES[indice + 1];
  if (siguiente) irA(siguiente.id);
  else {
    const pendiente = MISIONES.find((mision) => !state.misionesCompletadas.includes(mision.id));
    if (pendiente) irA(pendiente.id);
  }
}

function registrarCierreSiCompleto() {
  if (!MISIONES.every((mision) => state.misionesCompletadas.includes(mision.id))) return;
  const perfil = perfilActual();
  if (!perfil) return;
  perfil.historial = Array.isArray(perfil.historial) ? perfil.historial : [];
  perfil.historial.push({
    fecha: new Date().toISOString(),
    puntaje: state.puntaje,
    erroresPorClase: { ...state.erroresPorClase },
    misionesCompletadas: [...state.misionesCompletadas]
  });
  guardarStore();
}

function historialMarkup(perfil) {
  const historial = Array.isArray(perfil?.historial) ? [...perfil.historial].reverse().slice(0, 5) : [];
  if (!historial.length) return "<p>Aún no hay ediciones anteriores.</p>";
  return `<ul class="history-list">${historial.map((edicion) => {
    const errores = Object.entries(edicion.erroresPorClase || {})
      .map(([clase, total]) => `${claseBonita(clase)}: ${Number(total) || 0}`)
      .join(" · ");
    return `<li class="history-item"><strong>${fechaVisible(edicion.fecha)} · ${Number(edicion.puntaje) || 0} puntos</strong><small>Errores: ${escaparHTML(errores || "Sin errores registrados")}</small></li>`;
  }).join("")}</ul>`;
}

function renderizarInforme() {
  const perfil = perfilActual();
  if (!perfil || !MISIONES.every((mision) => state.misionesCompletadas.includes(mision.id))) {
    volverAPortada();
    return;
  }
  const filas = Object.entries(state.erroresPorClase)
    .map(([clase, total]) => `<li><span>${claseBonita(clase)}</span><strong>${total}</strong></li>`)
    .join("");
  stage.innerHTML = `
    <section class="mission-end sticker">
      <p class="kicker">PÁGINA 05 · CIERRE DE EDICIÓN</p>
      <h1 tabindex="-1">Informe del editor/a</h1>
      <p>Buen trabajo, ${escaparHTML(state.nombre)}. Cada revisión suma experiencia.</p>
      ${retroalimentacion("mision_completada", `Puntaje final: ${state.puntaje}. Los errores no restan puntos; muestran qué conviene seguir practicando.`)}
      <div class="end-score">PUNTAJE FINAL: ${state.puntaje} · MEJOR RACHA: ${state.mejorRacha}</div>
      <h2>Errores por clase</h2>
      <ul class="error-summary report-list">${filas}</ul>
      <h2>Ediciones anteriores</h2>
      ${historialMarkup(perfil)}
      <button id="return-cover" class="button" type="button">Portada</button>
      <div class="button-row profile-actions">
        <button id="restart-profile" class="button button-yellow" type="button">Empezar de nuevo</button>
        <button id="delete-profile" class="button" type="button">Borrar mis datos</button>
      </div>
    </section>`;
  stage.querySelector("#return-cover").addEventListener("click", volverAPortada);
  stage.querySelector("#restart-profile").addEventListener("click", () => {
    if (window.confirm("¿Empezar de nuevo? Se reiniciará el progreso, pero las ediciones anteriores se conservarán.")) {
      reiniciarProgresoPerfil();
    }
  });
  stage.querySelector("#delete-profile").addEventListener("click", borrarPerfilActual);
  actualizarCabecera();
  document.querySelector("#action-bar").hidden = true;
  terminarRender("report");
}

/* 7. Portada, perfiles, borrado y modo demo */
function listaPerfilesMarkup() {
  const perfiles = Object.entries(store.perfiles)
    .sort(([, a], [, b]) => String(b.ultimaVez).localeCompare(String(a.ultimaVez)));
  if (!perfiles.length) return "";
  return `<div class="profile-picker">
    <h2>¿Quién edita hoy?</h2>
    <div class="profile-list">${perfiles.map(([id, perfil]) => {
      const puntaje = Number(perfil.progreso?.puntaje) || 0;
      return `<button class="button button-primary" type="button" data-profile="${escaparHTML(id)}">
        <span><strong>${escaparHTML(perfil.nombre)}</strong><br><small>${puntaje} puntos · Última vez: ${fechaVisible(perfil.ultimaVez)}</small></span><span aria-hidden="true">→</span>
      </button>`;
    }).join("")}</div>
  </div>`;
}

function renderizarPortada() {
  const id = state.perfilEnVista;
  const perfil = id ? store.perfiles[id] : null;
  if (perfil) {
    const progreso = perfil.progreso || crearProgresoVacio();
    const tieneProgreso = Number(progreso.puntaje) > 0
      || Number(progreso.palabraM1) > 0
      || Number(progreso.palabraM2) > 0
      || (Array.isArray(progreso.misionesCompletadas) && progreso.misionesCompletadas.length > 0);
    stage.innerHTML = `
      <section class="welcome-card sticker">
        <div class="welcome-spark" aria-hidden="true">✦</div>
        <p class="kicker">CREDENCIAL DE PRENSA</p>
        <h1 tabindex="-1">Bienvenido/a, editor/a ${escaparHTML(perfil.nombre)}</h1>
        <p class="welcome-caption">Puntaje guardado: ${Number(progreso.puntaje) || 0} · Última vez: ${fechaVisible(perfil.ultimaVez)}</p>
        <div class="press-pass-preview" role="img" aria-label="Credencial de prensa de La Tilde a nombre de ${escaparHTML(perfil.nombre)}">
          <span>PRENSA</span><strong>LA TILDE</strong><small>${escaparHTML(perfil.nombre)}</small>
        </div>
        <div class="profile-actions">
          <button id="continue-profile" class="button button-primary" type="button">${tieneProgreso ? "Continuar" : "Comenzar"}</button>
          ${tieneProgreso ? '<button id="restart-profile" class="button button-yellow" type="button">Empezar de nuevo</button>' : ""}
          <button id="new-profile-from-selected" class="button" type="button">Nuevo/a editor/a</button>
          <button id="delete-profile" class="button" type="button">Borrar mis datos</button>
        </div>
        ${listaPerfilesMarkup()}
        <button id="delete-all" class="button button-coral button-wide" type="button">Borrar todo</button>
        <p class="privacy-note">Tu progreso se guarda solo en este navegador.</p>
      </section>`;
    stage.querySelector("#continue-profile").addEventListener("click", () => {
      if (cargarPerfil(id)) {
        irA(store.perfiles[id].progreso.misionActual || "mision1");
      }
    });
    stage.querySelector("#restart-profile")?.addEventListener("click", () => {
      if (!cargarPerfil(id)) return;
      if (window.confirm("¿Empezar de nuevo? Se reiniciará el progreso, pero las ediciones anteriores se conservarán.")) {
        reiniciarProgresoPerfil();
      } else {
        state.perfilId = "";
        state.nombre = "";
        state.misionActual = "portada";
      }
    });
    stage.querySelector("#new-profile-from-selected").addEventListener("click", () => {
      state.perfilEnVista = "";
      renderizarFormularioNuevo();
    });
    stage.querySelector("#delete-profile").addEventListener("click", () => borrarPerfil(id));
    stage.querySelector("#delete-all").addEventListener("click", borrarTodo);
  } else if (Object.keys(store.perfiles).length > 0 && !state.crearPerfilVisible) {
    stage.innerHTML = `
      <section class="welcome-card sticker">
        <div class="welcome-spark" aria-hidden="true">✦</div>
        <p class="kicker">MESA DE REDACCIÓN</p>
        <h1 tabindex="-1">¿Quién edita hoy?</h1>
        ${listaPerfilesMarkup()}
        <button id="new-profile" class="button button-coral button-wide" type="button">Nuevo/a editor/a</button>
        <button id="delete-all" class="button button-wide" type="button">Borrar todo</button>
        <p class="privacy-note">Tu progreso se guarda solo en este navegador.</p>
      </section>`;
    stage.querySelector("#new-profile").addEventListener("click", () => {
      state.crearPerfilVisible = true;
      renderizarPortada();
      stage.querySelector("#editor-input")?.focus();
    });
    stage.querySelector("#delete-all").addEventListener("click", borrarTodo);
  } else {
    stage.innerHTML = `
      <section class="welcome-card sticker">
        <div class="welcome-spark" aria-hidden="true">✦</div>
        <p class="kicker">NUEVA EDICIÓN, NUEVO/A EDITOR/A</p>
        <h1 tabindex="-1">${state.crearPerfilVisible ? "Nuevo/a editor/a" : "¿Cómo te llamas?"}</h1>
        <p class="welcome-caption">Tu credencial de prensa empieza aquí.</p>
        <form id="welcome-form" class="welcome-form">
          <label for="editor-input">Nombre de editor/a</label>
          <input id="editor-input" name="nombre" type="text" maxlength="28" autocomplete="given-name" required>
          <button class="button button-primary button-wide" type="submit">Comenzar <span aria-hidden="true">→</span></button>
          </form>
          ${state.crearPerfilVisible ? '<button id="welcome-back" class="button button-wide" type="button">Volver a perfiles</button>' : ""}
          <div class="press-pass-preview" role="img" aria-label="Credencial de prensa de La Tilde"><span>PRENSA</span><strong>LA TILDE</strong><small id="press-pass-name">EDITOR/A</small></div>
        ${Object.keys(store.perfiles).length ? '<button id="delete-all" class="button button-coral button-wide" type="button">Borrar todo</button>' : ""}
        <p class="privacy-note">Tu progreso se guarda solo en este navegador.</p>
      </section>`;
    stage.querySelectorAll("[data-profile]").forEach((boton) => {
      boton.addEventListener("click", () => {
        state.perfilEnVista = boton.dataset.profile;
        renderizarPortada();
      });
    });
    stage.querySelector("#delete-all")?.addEventListener("click", borrarTodo);
    stage.querySelector("#welcome-back")?.addEventListener("click", () => {
      state.crearPerfilVisible = false;
      renderizarPortada();
    });
    stage.querySelector("#welcome-form").addEventListener("submit", (evento) => {
      evento.preventDefault();
      const input = stage.querySelector("#editor-input");
      const nombre = limitarNombre(input.value);
      if (!nombre) {
        input.focus();
        return;
      }
      const idNuevo = normalizarNombre(nombre);
      if (store.perfiles[idNuevo]) {
        state.perfilEnVista = idNuevo;
        renderizarPortada();
        return;
      }
      state.perfilEnVista = "";
      const ahora = new Date().toISOString();
      store.perfiles[idNuevo] = {
        nombre,
        creado: ahora,
        ultimaVez: ahora,
        progreso: crearProgresoVacio(),
        textos: {},
        historial: []
      };
      store.ultimoPerfil = idNuevo;
      state.crearPerfilVisible = false;
      guardarStore();
      state.perfilEnVista = idNuevo;
      renderizarPortada();
    });
  }

  stage.querySelectorAll("[data-profile]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.perfilEnVista = boton.dataset.profile;
      renderizarPortada();
    });
  });
  actualizarCabecera();
  prepararDemo();
  terminarRender(perfil ? `cover-profile:${id}` : state.crearPerfilVisible ? "cover:new" : "cover:profiles");
}

function renderizarFormularioNuevo() {
  state.perfilEnVista = "";
  state.crearPerfilVisible = true;
  renderizarPortada();
  stage.querySelector("#editor-input")?.focus();
}

function borrarPerfil(id) {
  const perfil = store.perfiles[id];
  if (!perfil || !window.confirm(`¿Borrar los datos de ${perfil.nombre}? Esta acción no se puede deshacer.`)) return;
  delete store.perfiles[id];
  if (store.ultimoPerfil === id) store.ultimoPerfil = Object.keys(store.perfiles)[0] || "";
  if (state.perfilId === id) {
    state.perfilId = "";
    state.nombre = "";
  }
  state.perfilEnVista = "";
  guardarStore();
  renderizarPortada();
}

function borrarPerfilActual() {
  if (state.perfilId) borrarPerfil(state.perfilId);
}

function borrarTodo() {
  if (!window.confirm("¿Borrar todos los perfiles, progresos e historiales de este navegador?")) return;
  store = crearStoreVacio();
  try {
    window.localStorage.removeItem(STORE_KEY);
  } catch (error) {
    console.warn("No se pudo borrar el almacenamiento del navegador.", error);
  }
  state.perfilId = "";
  state.perfilEnVista = "";
  state.crearPerfilVisible = false;
  state.nombre = "";
  state.misionActual = "portada";
  renderizarPortada();
}

function prepararDemo() {
  if (!DEMO) return;
  const select = document.querySelector("#demo-mission");
  select.innerHTML = MISIONES.map((mision) =>
    `<option value="${mision.id}">${escaparHTML(mision.titulo)}</option>`
  ).join("");
  select.value = MISIONES.some((mision) => mision.id === state.misionActual)
    ? state.misionActual
    : MISIONES[0].id;
  select.onchange = () => {
    if (!state.perfilId) {
      const nombreDemo = "Editor/a demo";
      const id = normalizarNombre(nombreDemo);
      if (!store.perfiles[id]) {
        const ahora = new Date().toISOString();
        store.perfiles[id] = {
          nombre: nombreDemo, creado: ahora, ultimaVez: ahora,
          progreso: crearProgresoVacio(), textos: {}, historial: []
        };
      }
      cargarPerfil(id);
    }
    irA(select.value);
  };
  document.querySelector("#demo-reset").onclick = borrarTodo;
}

/* 8. Enrutamiento central por registro de misiones */
function renderizar() {
  actualizarCabecera();
  if (state.misionActual === "portada") {
    renderizarPortada();
    return;
  }
  const mision = MISIONES.find((item) => item.id === state.misionActual);
  if (!mision) {
    volverAPortada();
    return;
  }
  if (MISIONES.every((item) => state.misionesCompletadas.includes(item.id))) {
    state.misionActual = "mision5";
    guardarProgreso();
    renderizarInforme();
    return;
  }
  mision.render();
}

document.querySelector("#errors-toggle").addEventListener("click", (evento) => {
  const boton = evento.currentTarget;
  const abierto = boton.getAttribute("aria-expanded") === "true";
  boton.setAttribute("aria-expanded", String(!abierto));
  errorSummary.hidden = abierto;
});

document.querySelector("#menu-toggle").addEventListener("click", (evento) => {
  const boton = evento.currentTarget;
  const abierto = boton.getAttribute("aria-expanded") === "true";
  boton.setAttribute("aria-expanded", String(!abierto));
  boton.setAttribute("aria-label", abierto ? "Abrir menú" : "Cerrar menú");
  document.querySelector("#mission-menu").hidden = abierto;
});

document.querySelector("#change-editor").addEventListener("click", volverAPortada);
document.querySelector("#go-cover").addEventListener("click", volverAPortada);
document.querySelector("#reduce-motion-toggle").addEventListener("change", (evento) => {
  state.reduceMotion = evento.currentTarget.checked;
  document.body.classList.toggle("reduce-motion", state.reduceMotion);
  try {
    window.localStorage.setItem(MOTION_KEY, String(state.reduceMotion));
  } catch (error) {
    console.warn("No se pudo guardar la preferencia de animaciones.", error);
  }
});

renderizar();
