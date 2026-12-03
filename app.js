/* 1. Configuración de misiones y estado de trabajo */
const M1_IDS = ["canción", "árbol", "teléfono"];
// M2: 8 ejercicios, 2 por clase. Aguda: café (sí) y reloj (no).
// Grave: árbol (sí) y examen (no). Esdrújula: página y teléfono
// (siempre llevan tilde). Sobreesdrújula: cuéntamelo y préstamelo
// (siempre llevan tilde). Las 5 primeras se mantienen en su orden
// original; las 3 nuevas van al final de su clase.
const M2_IDS = ["café", "reloj", "árbol", "examen", "página", "teléfono", "cuéntamelo", "préstamelo"];
const M3_GUIADO_IDS = ["animal", "ventana", "médico"];
const M3_HUECOS_IDS = ["ciudad", "lunes", "sábado"];
const M3_PRUEBA_IDS = ["arroz", "brújula", "préstamelo"];
const M1_IDS_BREVE = ["canción", "teléfono"];
const M3_GUIADO_IDS_BREVE = ["animal", "médico"];
const M3_HUECOS_IDS_BREVE = ["lunes", "sábado"];
const M3_PRUEBA_IDS_BREVE = ["arroz", "brújula"];
const M4_PARES_EJERCICIOS = [
  "publico-audiencia",
  "termino-primera-persona",
  "limite-pasado"
];
const M4_PARES_BREVES = ["publico-audiencia", "termino-primera-persona"];
const M3_TARJETAS = [
  { id: "separo", texto: "Separo en sílabas" },
  { id: "ubico", texto: "Ubico la sílaba tónica" },
  { id: "cuento", texto: "Cuento desde el final" },
  { id: "ultima", texto: "Última: aguda" },
  { id: "penultima", texto: "Penúltima: grave" },
  { id: "antepenultima", texto: "Antepenúltima: esdrújula" },
  { id: "anterior", texto: "Anterior a la antepenúltima: sobreesdrújula" },
  { id: "regla-aguda", texto: "Aguda: tilde si termina en n, s o vocal" },
  { id: "regla-grave", texto: "Grave: tilde si NO termina en n, s o vocal" },
  { id: "regla-esdrujula", texto: "Esdrújula y sobreesdrújula: siempre llevan tilde" },
  { id: "distractor-aguda", texto: "Aguda: siempre lleva tilde" },
  { id: "distractor-grave", texto: "Grave: lleva tilde si termina en vocal, n o s" }
];
const M3_CASILLAS = [
  { titulo: "Proceso", ids: ["separo", "ubico", "cuento"] },
  { titulo: "Ubico la fuerza", ids: ["ultima", "penultima", "antepenultima", "anterior"] },
  { titulo: "Aplico la regla", ids: ["regla-aguda", "regla-grave", "regla-esdrujula"] }
];
const MISIONES = [
  { id: "mision1", titulo: "Titulares", render: renderizarMision1 },
  { id: "mision2", titulo: "Clasificar y decidir", render: renderizarMision2 },
  { id: "mision3", titulo: "Manual de estilo", render: renderizarMision3 },
  { id: "mision4", titulo: "Fe de erratas", render: renderizarMision4 },
  { id: "mision5", titulo: "Tu nota", render: renderizarMision5 }
];
window.MISIONES = MISIONES;

const STORE_KEY = "latilde:v1";
const MOTION_KEY = "latilde:reduce-motion";
const SHORT_MODE_KEY = "latilde:short-mode";
const DEMO_PROFILE_ID = "editor/a demo";
const MIN_PALABRAS_MANUAL_M3 = 30;
const MAX_PALABRAS_MANUAL_M3 = 60;
// 15.5: la unica validacion del texto M3-D es el largo (30 a 60 palabras).
function textoManualValidoM3(cantidad) {
  return cantidad >= MIN_PALABRAS_MANUAL_M3 && cantidad <= MAX_PALABRAS_MANUAL_M3;
}
const CLASES = ["aguda", "grave", "esdrújula", "sobreesdrújula"];
const MISIONES_INICIALES = MISIONES.map((mision) => mision.id);
const DEMO = new URLSearchParams(window.location.search).get("demo") === "1";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const state = {
  nombre: "",
  perfilId: "",
  misionActual: "portada",
  puntaje: 0,
  recompensasPuntaje: [],
  racha: 0,
  mejorRacha: 0,
  erroresPorClase: crearErroresVacios(),
  palabraM1: 0,
  palabraM2: 0,
  palabrasFalladas: {},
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
  m3Fase: "guiado",
  m3Indice: 0,
  m3Paso: 0,
  m3Tablero: Array(M3_TARJETAS.length - 2).fill(""),
  m3TarjetaSeleccionada: "",
  m3DiagramaCompleto: false,
  m3TextoValido: false,
  m3Clase: "",
  m3Tilde: null,
  m3Resuelta: false,
  // En la prueba E, la parte acertada solo se bloquea DESPUÉS de
  // revisar; antes de revisar el estudiante puede cambiar de opinión.
  m3ClaseFija: false,
  m3TildeFija: false,
  m3PruebaFallo: false,
  m4Parte: "pares",
  m4Indice: 0,
  m4Reparadas: [],
  m4Intentadas: [],
  m4Pista: 0,
  m4Resuelta: false,
  m4Respuesta: false,
  m4TargetId: "",
  m4ErrorContado: false,
  m4Seleccion: "",
  m4SeleccionTilde: null,
  m4Regla: "",
  m4ProducePaso: "redactar",
  m4TextoProduce: "",
  m4ProduceResuelta: false,
  m5Fase: "redactar",
  m5Destinatario: "",
  m5Proposito: "",
  m5Titulo: "",
  m5Cuerpo: "",
  m5Checks: { destinatario: false, proposito: false },
  m5Hallazgos: [],
  m5HallazgoIndex: 0,
  m5Paso: "significado",
  m5CandidatoIndex: 0,
  m5Tonica: null,
  m5Terminacion: "",
  m5Tilde: null,
  m5TextoRevisado: "",
  m5Revisando: false,
  m5RevisionMotor: "banco local",
  m5RevisionAviso: "",
  m5NotaEnviadaFirma: "",
  m5NotaEnviandoFirma: "",
  m5PracticaIndice: 0,
  m5PracticaResuelta: false,
  m5PracticaFeedback: "",
  palabrasFalladas: {},
  modoBreve: leerModoBreve(),
  ultimoMensaje: {},
  perfilEnVista: "",
  crearPerfilVisible: false,
  reduceMotion: leerPreferenciaMovimiento()
};

let store = leerStore();
const stage = document.querySelector("#stage-content");
const errorSummary = document.querySelector("#error-summary");
let pantallaRenderizada = "";
let palabrasM1 = [];
let palabrasM2 = [];
let m3GuiadoIdsActuales = [];
let m3HuecosIdsActuales = [];
let m3PruebaIdsActuales = [];

function reconstruirListasDeEjercicios() {
  const idsM1 = state.modoBreve ? M1_IDS_BREVE : M1_IDS;
  m3GuiadoIdsActuales = state.modoBreve ? M3_GUIADO_IDS_BREVE : M3_GUIADO_IDS;
  m3HuecosIdsActuales = state.modoBreve ? M3_HUECOS_IDS_BREVE : M3_HUECOS_IDS;
  m3PruebaIdsActuales = state.modoBreve ? M3_PRUEBA_IDS_BREVE : M3_PRUEBA_IDS;
  palabrasM1 = idsM1.map(buscarPalabra);
  palabrasM2 = M2_IDS.map(buscarPalabra);
  const listas = [palabrasM1, palabrasM2, m3GuiadoIdsActuales, m3HuecosIdsActuales, m3PruebaIdsActuales];
  if (listas.some((lista) => lista.some((palabra) => !palabra))) {
    throw new Error("Hay una palabra de ejercicio que no existe en el banco.");
  }
}

function reiniciarEstadoMision3() {
  Object.assign(state, {
    m3Fase: "guiado",
    m3Indice: 0,
    m3Paso: 0,
    m3Tablero: Array(M3_TARJETAS.length - 2).fill(""),
    m3TarjetaSeleccionada: "",
    m3DiagramaCompleto: false,
    m3TextoValido: false,
    m3Clase: "",
    m3Tilde: null,
    m3Resuelta: false,
    m3ClaseFija: false,
    m3TildeFija: false,
    m3PruebaFallo: false
  });
}

function reiniciarEstadoMision4() {
  Object.assign(state, {
    m4Parte: "pares",
    m4Indice: 0,
    m4Reparadas: [],
  m4Intentadas: [],
    m4Pista: 0,
    m4Resuelta: false,
    m4Respuesta: false,
    m4TargetId: "",
    m4Seleccion: "",
    m4SeleccionTilde: null,
    m4Regla: "",
    m4ProducePaso: "redactar",
    m4TextoProduce: textoProduceM4(),
    m4ProduceResuelta: false
  });
}

function leerPreferenciaMovimiento() {
  try {
    const preference = window.localStorage.getItem(MOTION_KEY);
    return preference === null ? reduceMotion.matches : preference === "true";
  } catch (error) {
    return reduceMotion.matches;
  }
}

function leerModoBreve() {
  try {
    return window.localStorage.getItem(SHORT_MODE_KEY) === "true";
  } catch (error) {
    console.warn("No se pudo leer el modo de ejercicios breves; se usará la versión completa.", error);
    return false;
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
    recompensasPuntaje: [],
    racha: 0,
    mejorRacha: 0,
    erroresPorClase: crearErroresVacios(),
    palabraM1: 0,
    palabraM2: 0,
    m4Parte: "pares",
    m4Indice: 0,
    m4Reparadas: [],
  m4Intentadas: [],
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
  state.recompensasPuntaje = Array.isArray(progreso.recompensasPuntaje)
    ? progreso.recompensasPuntaje.filter((id) => typeof id === "string")
    : [];
  state.racha = Number(progreso.racha) || 0;
  state.mejorRacha = Number(progreso.mejorRacha) || 0;
  state.erroresPorClase = { ...crearErroresVacios(), ...(progreso.erroresPorClase || {}) };
  state.palabrasFalladas = { ...(progreso.palabrasFalladas || {}) };
  state.palabraM1 = Number(progreso.palabraM1) || 0;
  state.palabraM2 = Number(progreso.palabraM2) || 0;
  state.m4Parte = ["pares", "texto", "produce", "fin"].includes(progreso.m4Parte) ? progreso.m4Parte : "pares";
  state.m4Indice = Number(progreso.m4Indice) || 0;
  state.m4Reparadas = Array.isArray(progreso.m4Reparadas) ? progreso.m4Reparadas : [];
  state.m4Intentadas = Array.isArray(progreso.m4Intentadas) ? progreso.m4Intentadas : [];
  state.m4TextoProduce = typeof perfil.textos?.feErratasPropia === "string" ? perfil.textos.feErratasPropia : "";
  state.m4ProducePaso = progreso.m4ProducePaso === "reto" ? "reto" : "redactar";
  state.m4Pista = 0;
  state.m4Resuelta = false;
  state.m4Respuesta = false;
  state.m4TargetId = "";
  state.m4Seleccion = "";
  state.m4SeleccionTilde = null;
  state.m4Regla = "";
  state.m4ProduceResuelta = false;
  const borradorM5 = perfil.textos?.notaBorrador;
  state.m5Fase = perfil.textos?.notaPublicada && !perfil.textos?.notaEnEdicion ? "publicada" : "redactar";
  state.m5Destinatario = borradorM5?.destinatario || "";
  state.m5Proposito = borradorM5?.proposito || "";
  state.m5Titulo = borradorM5?.titulo || "";
  state.m5Cuerpo = borradorM5?.cuerpo || "";
  state.m5Checks = {
    destinatario: Boolean(borradorM5?.checks?.destinatario),
    proposito: Boolean(borradorM5?.checks?.proposito)
  };
  // Panel docente (2026-12-02): si esta versión de la nota ya se envió a
  // Supabase, no volver a insertarla al republicarla sin cambios.
  state.m5NotaEnviadaFirma = typeof perfil.textos?.notaPublicada?.enviadaFirma === "string" ? perfil.textos.notaPublicada.enviadaFirma : "";
  state.m5NotaEnviandoFirma = "";
  resetearRevisionM5();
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
  reiniciarEstadoMision3();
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
    recompensasPuntaje: [...state.recompensasPuntaje],
    racha: state.racha,
    mejorRacha: state.mejorRacha,
    erroresPorClase: { ...state.erroresPorClase },
    palabrasFalladas: { ...state.palabrasFalladas },
    palabraM1: opciones.palabraM1 ?? state.palabraM1,
    palabraM2: opciones.palabraM2 ?? state.palabraM2,
    m4Parte: state.m4Parte,
    m4Indice: state.m4Indice,
    m4Reparadas: [...state.m4Reparadas],
    m4Intentadas: [...state.m4Intentadas],
    m4ProducePaso: state.m4ProducePaso,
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
  state.m5Fase = "redactar";
  state.m5Checks = { destinatario: false, proposito: false };
  state.m5PracticaIndice = 0;
  state.m5PracticaResuelta = false;
  state.m5PracticaFeedback = "";
  resetearRevisionM5();
  perfil.textos = perfil.textos && typeof perfil.textos === "object" ? perfil.textos : {};
  if (perfil.textos.notaPublicada) perfil.textos.notaEnEdicion = true;
  reiniciarEstadoMision3();
  reiniciarEstadoMision4();
  guardarProgreso();
  irA("mision1");
  // Catorceava tanda: confirmación visible del reinicio (antes se
  // volvía a M1 sin decir nada y parecía que no había pasado).
  retroalimentacion("acierto", "Progreso reiniciado: empiezas de cero con este perfil. Las ediciones anteriores se conservan.");
}

function buscarPalabra(texto) {
  return window.BANCO_PALABRAS.find((palabra) => palabra.palabra === texto);
}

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

function mapaSilabico(palabra, conPosiciones = false) {
  const posiciones = ["última", "penúltima", "antepenúltima", "anterior"];
  return `<div class="syllable-map" aria-label="Mapa de sílabas de ${escaparHTML(palabra.palabra)}">${palabra.silabas.map((silaba, indice) => {
    const distanciaAlFinal = palabra.silabas.length - indice - 1;
    const posicion = posiciones[Math.min(distanciaAlFinal, posiciones.length - 1)];
    return `<span class="syllable-chip${indice === palabra.tonica ? " is-tonic" : ""}">${escaparHTML(conPosiciones ? silaba : sinTildes(silaba))}${conPosiciones ? `<small>${posicion}</small>` : ""}</span>`;
  }).join("")}</div>`;
}

function explicaTilde(palabra) {
  const termina = palabra.termina || palabra.palabra.slice(-1).toLocaleLowerCase("es-PE");
  if (palabra.clase === "aguda") {
    return palabra.lleva_tilde
      ? `Es aguda porque la fuerza cae al final; termina en «${termina}», por eso lleva tilde.`
      : `Es aguda porque la fuerza cae al final; termina en «${termina}», por eso no lleva tilde.`;
  }
  if (palabra.clase === "grave") {
    return palabra.lleva_tilde
      ? `Es grave porque la fuerza cae en la penúltima sílaba; termina en «${termina}», por eso lleva tilde.`
      : "Es grave porque la fuerza cae en la penúltima sílaba y termina en vocal, «n» o «s», por eso no lleva tilde.";
  }
  if (palabra.clase === "esdrújula") {
    return "Es esdrújula porque la fuerza cae en la antepenúltima sílaba; siempre lleva tilde.";
  }
  return "Es sobreesdrújula porque la fuerza cae en una sílaba anterior a la antepenúltima; siempre lleva tilde.";
}

function posicionTonica(palabra) {
  const posiciones = ["última", "penúltima", "antepenúltima", "anterior a la antepenúltima"];
  const distancia = palabra.silabas.length - palabra.tonica - 1;
  return posiciones[Math.min(distancia, posiciones.length - 1)];
}

function explicarReglaTildacion(palabra, incluirSeparacion = true) {
  const partida = incluirSeparacion ? `se separa ${palabra.silabas.join("-")}: es` : "es";
  if (palabra.clase === "aguda") {
    return `«${palabra.palabra}» ${partida} aguda, la fuerza cae en la última sílaba y termina en «${palabra.termina}». Las agudas llevan tilde si terminan en vocal, n o s.`;
  }
  if (palabra.clase === "grave") {
    return `«${palabra.palabra}» ${partida} grave, la fuerza cae en la penúltima sílaba y termina en «${palabra.termina}». Las graves llevan tilde si NO terminan en vocal, n o s.`;
  }
  if (palabra.clase === "esdrújula") {
    return `«${palabra.palabra}» ${partida} esdrújula, la fuerza cae en la antepenúltima sílaba y siempre lleva tilde.`;
  }
  return `«${palabra.palabra}» ${partida} sobreesdrújula, la fuerza cae antes de la antepenúltima y siempre lleva tilde.`;
}

/* Retroalimentación de error: socrática y por opción elegida.
   NUNCA revela la respuesta: no nombra la palabra con tilde, ni su
   separación con tilde, ni la sílaba tónica, ni su posición, ni su
   clase, ni su terminación correcta. Solo habla de la opción que
   tocó el estudiante y le pide que vuelva a escuchar / mirar.
   La respuesta solo se muestra en la revelación final, marcada
   como "Respuesta editorial" (M1 tras el 2.º intento, M2 tras
   agotar las 3 pistas, M4 tras agotar las 3 pistas). */
function explicarErrorTonica(palabra, seleccion) {
  const silabaElegida = sinTildes(palabra.silabas[seleccion]);
  // La opción elegida está después de la tónica (más cerca del final):
  // el impulso está más atrás. Si está antes, el impulso está más adelante.
  // Decir solo la dirección no entrega qué sílaba es la tónica.
  if (seleccion > palabra.tonica) {
    if (seleccion === palabra.tonica + 1) {
      return `Elegiste «${silabaElegida}». Compara su fuerza con las sílabas que van antes de ella: ¿dónde cae de verdad el golpe de voz?`;
    }
    if (seleccion === palabra.silabas.length - 1) {
      return `Probaste con «${silabaElegida}». Lee la palabra en voz alta cargando ahí la fuerza: ¿suena natural o sientes el impulso antes?`;
    }
    return `Marcarte «${silabaElegida}» te ubica cerca del final. Pronúnciala despacio: ¿la voz se apoya ahí o más atrás?`;
  }
  return `Elegiste «${silabaElegida}». Pronúnciala despacio: ¿la voz se apoya ahí o un poco más adelante, hacia el final?`;
}

function explicarErrorTerminacion(palabra, seleccion) {
  // `seleccion`: "vocal" | "ns" | "consonante". Solo se nombra lo que
  // eligió el estudiante; nunca la terminación correcta ni la letra final.
  if (seleccion === "vocal") {
    return "Elegiste vocal. Mira solo la última letra de la palabra: ¿es una vocal o es otra letra? Pronúnciala y fíjate en cómo termina.";
  }
  if (seleccion === "ns") {
    return "Elegiste n o s. Mira solo la última letra: ¿termina en n, en s o en otra letra?";
  }
  return "Elegiste otra consonante. Mira solo la última letra: ¿es una consonante distinta de n y s, o termina en vocal, n o s?";
}

function explicarErrorM2(palabra, detalle = {}) {
  const claseMal = detalle.claseMal !== false;
  const tildeMal = detalle.tildeMal !== false;
  if (claseMal && tildeMal) {
    return "Las dos decisiones no encajan todavía. Primero escucha dónde cae la fuerza y cuenta desde el final; después mira la última letra. Revisa una por una.";
  }
  if (claseMal) {
    return "La clase no encaja todavía. Pronuncia la palabra despacio y cuenta desde el final: última, penúltima, antepenúltima… ¿dónde cae la fuerza?";
  }
  return "La clase está bien; revisa tu decisión sobre la tilde. Con esa clase, mira la última letra y revisa la regla de tu manual.";
}

function obtenerPista(palabra, nivel) {
  if (nivel === 1) return "Separa en sílabas y escucha la fuerza.";
  if (nivel === 2) {
    return "Cuenta desde el final y mira la última letra: la regla cambia según dónde cae la fuerza y cómo termina la palabra.";
  }
  if (nivel === 3) {
    return "Pronuncia la palabra sílaba por sílaba y quédate con la que suena más fuerte; luego mira solo su última letra. Todavía no te digo la clase ni la tilde: decide tú con esos dos datos.";
  }
  if (nivel === 4) {
    // Nivel 4 solo se usa en la revelación final ("Respuesta editorial").
    return `${claseBonita(palabra.clase)}; ${palabra.lleva_tilde ? "sí" : "no"} lleva tilde. ${explicaTilde(palabra)}`;
  }
  throw new RangeError(`Nivel de pista no válido: ${nivel}`);
}

// El usuario pidió que no se le llame por un rol genérico en los
// comentarios/feedbacks, sino por su nombre guardado. "lector" no existe
// en ningún mensaje (solo es vocabulario del banco); los saludos usan
// "editor/a" y "reportero/a". Se sustituyen aquí, en el punto único
// donde se elige el mensaje, y en el alt del arte de Reaccion().
function conNombreUsuario(texto) {
  const nombre = (state.nombre || "").trim();
  if (!nombre) return texto;
  return texto
    .replace("Editor/a en llamas", `${nombre} en llamas`)
    .replace("Pausa de reportero/a", `Pausa, ${nombre}`)
    .replace("¡Buen trabajo, editor/a!", `¡Buen trabajo, ${nombre}!`)
    .replace("Editor/a con ojo de águila", `${nombre} con ojo de águila`);
}

function seleccionarMensaje(tipo) {
  const opciones = window.MENSAJES_REACCION[tipo];
  let indice = Math.floor(Math.random() * opciones.length);
  if (opciones.length > 1 && indice === state.ultimoMensaje[tipo]) {
    indice = (indice + 1 + Math.floor(Math.random() * (opciones.length - 1))) % opciones.length;
  }
  state.ultimoMensaje[tipo] = indice;
  return conNombreUsuario(opciones[indice]);
}

function Reaccion(tipo, mensaje, explicacion) {
  const presentaciones = {
    acierto: ["😎", "Editor/a con ojo de águila"],
    // P1 (segunda revisión 2026-12-01): las variantes sin tilde añadidas en la
    // sexta tanda a window.MENSAJES_REACCION no tenían arte aquí, así que
    // Reaccion() hacía TypeError al desestructurar presentaciones[tipo] y la
    // hoja de retroalimentación no se abría para palabras sin tilde.
    // Reutilizan el arte de acierto / error_leve, como indica el informe.
    aciertoSinTilde: ["😎", "Editor/a con ojo de águila"],
    aciertoNeutro: ["😎", "Editor/a con ojo de águila"],
    errorLeveSinTilde: ["🧐", "Una palabra que invita a revisar"],
    error_leve: ["🧐", "Una palabra que invita a revisar"],
    racha: ["🔥", "Una racha de titulares acertados"],
    mision_completada: ["📰", "Misión editorial completada"],
    error_repetido: ["🤝", "Una pausa para aprender en equipo"]
  };
  const [emoji, altBruto] = presentaciones[tipo];
  const alt = conNombreUsuario(altBruto);
  return `
    <section class="reaction" aria-live="polite">
      <div class="reaction-art">
        <svg viewBox="0 0 80 80" role="img" aria-label="${alt}">
          <circle cx="40" cy="40" r="34" fill="#fffdf7" stroke="#1d1730" stroke-width="3"></circle>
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
  const colores = ["#ffd60a", "#ff5d5d", "#00b3a6", "#6a4dff"];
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
  document.querySelector("#edition-date").textContent = ahora;
  const activo = Boolean(state.perfilId);
  const shell = document.querySelector(".page-shell");
  shell.classList.toggle("is-mission", activo);
  shell.classList.toggle("is-cover", !activo);
  shell.classList.toggle("is-report",
    activo && state.misionActual === "mision5" && state.m5Fase === "informe");
  document.body.classList.toggle("reduce-motion", state.reduceMotion);
  document.querySelector("#compact-bar").hidden = !activo;
  document.querySelector("#progress-track").hidden = !activo;
  document.querySelector("#page-footer").hidden = activo;
  document.querySelector("#demo-menu-item").hidden = !DEMO;
  document.querySelector("#reduce-motion-toggle").checked = state.reduceMotion;
  document.querySelector("#mission-menu").hidden = !activo || document.querySelector("#menu-toggle").getAttribute("aria-expanded") !== "true";
  if (!activo) {
    document.querySelector("#action-bar").hidden = true;
    document.querySelector("#feedback-sheet").hidden = true;
    return;
  }

  document.querySelector("#editor-name").textContent = `CREDENCIAL: ${state.nombre}`;
  document.querySelector("#compact-page").textContent = `PÁG ${String(Math.max(indiceMision() + 1, 1)).padStart(2, "0")}/${MISIONES.length}`;
  document.querySelector("#score").textContent = state.puntaje;
  document.querySelector("#streak").textContent = state.mejorRacha;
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
    demoSelect.value = destinoDemoActual();
    actualizarFlechasDemo();
  }
}

function destinoDemoActual() {
  if (state.misionActual === "mision3") {
    return `mision3:${state.misionesCompletadas.includes("mision3") ? "fin" : state.m3Fase}`;
  }
  if (state.misionActual === "mision4") return `mision4:${state.m4Parte}`;
  if (state.misionActual === "mision5") {
    if (state.m5Fase === "revisar") return "mision5:review";
    if (state.m5Fase === "publicada") return "mision5:published";
    if (state.m5Fase === "informe") return "mision5:report";
    return "mision5";
  }
  return state.misionActual;
}

// Orden de pantallas del modo demo (para el desplegable y las flechas ← →).
const DESTINOS_DEMO = [
  { grupo: "Páginas", valor: "mision1", etiqueta: "1 · Titulares" },
  { grupo: "Páginas", valor: "mision2", etiqueta: "2 · Clasificar y decidir" },
  { grupo: "Misión 3 · ¿Lleva tilde o no?", valor: "mision3:guiado", etiqueta: "A) Guiado" },
  { grupo: "Misión 3 · ¿Lleva tilde o no?", valor: "mision3:huecos", etiqueta: "B) Con huecos" },
  { grupo: "Misión 3 · ¿Lleva tilde o no?", valor: "mision3:construccion", etiqueta: "C) Diagrama" },
  { grupo: "Misión 3 · ¿Lleva tilde o no?", valor: "mision3:texto", etiqueta: "D) Texto instructivo" },
  { grupo: "Misión 3 · ¿Lleva tilde o no?", valor: "mision3:prueba", etiqueta: "E) Prueba" },
  { grupo: "Misión 3 · ¿Lleva tilde o no?", valor: "mision3:fin", etiqueta: "Cierre" },
  { grupo: "Misión 4 · Fe de erratas", valor: "mision4:pares", etiqueta: "A) Pares mínimos" },
  { grupo: "Misión 4 · Fe de erratas", valor: "mision4:texto", etiqueta: "B) Corrige la noticia" },
  { grupo: "Misión 4 · Fe de erratas", valor: "mision4:produce", etiqueta: "C) Produce" },
  { grupo: "Misión 4 · Fe de erratas", valor: "mision4:fin", etiqueta: "Cierre" },
  { grupo: "Misión 5 · Tu nota", valor: "mision5", etiqueta: "Escribir la nota" },
  { grupo: "Misión 5 · Tu nota", valor: "mision5:published", etiqueta: "Nota publicada" },
  { grupo: "Misión 5 · Tu nota", valor: "mision5:report", etiqueta: "Informe del editor/a" }
];

function actualizarFlechasDemo() {
  if (!DEMO) return;
  const prev = document.querySelector("#demo-prev");
  const next = document.querySelector("#demo-next");
  if (!prev || !next) return;
  const indice = DESTINOS_DEMO.findIndex((destino) => destino.valor === destinoDemoActual());
  prev.disabled = indice <= 0;
  next.disabled = indice >= DESTINOS_DEMO.length - 1;
  prev.onclick = () => { if (indice > 0) seleccionarMisionDemo(DESTINOS_DEMO[indice - 1].valor); };
  next.onclick = () => {
    if (indice < 0) seleccionarMisionDemo(DESTINOS_DEMO[0].valor);
    else if (indice < DESTINOS_DEMO.length - 1) seleccionarMisionDemo(DESTINOS_DEMO[indice + 1].valor);
  };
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
  floater.textContent = `${end - start > 0 ? "+" : ""}${end - start}`;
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

function otorgarPuntosUnaVez(id, puntos) {
  if (state.recompensasPuntaje.includes(id)) return false;
  const anterior = state.puntaje;
  state.recompensasPuntaje.push(id);
  state.puntaje += puntos;
  guardarProgreso();
  actualizarPuntaje(anterior);
  return true;
}

function establecerError(palabra) {
  state.erroresPorClase[palabra.clase] += 1;
  const texto = String(palabra.palabra || "").toLocaleLowerCase("es-PE");
  if (texto) state.palabrasFalladas[texto] = (state.palabrasFalladas[texto] || 0) + 1;
  state.racha = 0;
  guardarProgreso();
}

function tipoAcierto() {
  return state.racha > 0 && state.racha % 3 === 0 ? "racha" : "acierto";
}

// Reacciones que no mencionan la tilde. La reacción "Esa tilde estaba
// en su lugar" era falsa cuando la palabra no lleva tilde ("ciudad",
// "reloj", "publico") y, en los pasos intermedios de M3, la tilde es
// la decisión final: ni siquiera se la puede nombrar antes del paso 4.
if (window.MENSAJES_REACCION) {
  window.MENSAJES_REACCION.aciertoSinTilde = [
    "¡Decisión correcta! La palabra queda tal cual.",
    "¡Exacto! Buen oído editorial.",
    "¡Bien! Esa palabra no necesita cambios.",
    "La decisión quedó clarísima."
  ];
  window.MENSAJES_REACCION.aciertoNeutro = [
    "¡Bien! La fuerza está clara.",
    "¡Exacto! Sigamos con la siguiente palabra.",
    "Ese oído editorial va fino.",
    "¡Muy bien! Sigamos con el siguiente paso."
  ];
  window.MENSAJES_REACCION.errorLeveSinTilde = [
    "Casi, casi. Escucha dónde cae la fuerza de voz.",
    "La palabra pidió una segunda lectura.",
    "Un borrador también es parte de la noticia.",
    "Pausa de reportero/a: prueba otra vez."
  ];
}

// Devuelve el tipo de reacción adecuado a la palabra: si no lleva
// tilde, usa la variante sin tilde; "racha" se respeta tal cual.
function tipoSegunTilde(tipo, llevaTilde) {
  if (tipo === "racha" || llevaTilde) return tipo;
  if (tipo === "acierto") return "aciertoSinTilde";
  if (tipo === "error_leve") return "errorLeveSinTilde";
  return tipo;
}

function enfocarTitulo() {
  const titulo = stage.querySelector("h1, h2");
  if (titulo) titulo.focus({ preventScroll: true });
}

function terminarRender(pantalla, opciones = {}) {
  const cambio = pantallaRenderizada !== pantalla;
  if (cambio) pantallaRenderizada = pantalla;
  if (opciones.entering !== false) {
    const card = stage.querySelector(".mission-card, .mission-end, .welcome-card");
    if (card && !state.reduceMotion) {
      // Cambio de pantalla/paso/palabra: pop; mismo contenido que se
      // vuelve a dibujar (construcción, borrador, informe): fundido
      // suave con button-enter, que ya existía. Antes esos redibujos
      // aparecían de golpe, como un parpadeo.
      const claseEntrada = cambio ? "is-entering" : "is-entering-soft";
      card.classList.add(claseEntrada);
      card.addEventListener("animationend", () => card.classList.remove(claseEntrada), { once: true });
    }
  }
  if (cambio && opciones.focusTitle !== false) enfocarTitulo();
}

function transicionarRender(callback) {
  if (document.startViewTransition && !state.reduceMotion) {
    document.startViewTransition(callback);
  } else {
    callback();
  }
}

function actualizarBarraAccion(primario, accionPrimaria, secundario = "", accionSecundaria = null, primarioDesactivado = false, secundarioDesactivado = false) {
  const bar = document.querySelector("#action-bar");
  const primary = document.querySelector("#primary-action");
  const secondary = document.querySelector("#secondary-action");
  primary.textContent = primario;
  primary.disabled = primarioDesactivado;
  primary.onclick = () => accionPrimaria();
  secondary.hidden = !secundario;
  secondary.textContent = secundario;
  secondary.onclick = () => accionSecundaria();
  secondary.disabled = Boolean(secundarioDesactivado);
  // Novena tanda: el color del secundario sigue su papel (sistema de
  // colores): violeta para las pistas, verde para publicar, neutro
  // para el resto (p. ej. "Vaciar casillas").
  secondary.className = `button ${secundario === "Dame una pista" || secundario === "Mostrar respuesta" ? "button-hint" : secundario === "Publicar nota" ? "button-publish" : ""}`;
  // 15.2: el primario tambien se viste de publicar cuando es "Publicar nota"
  // (M5 ahora publica directo desde el borrador).
  primary.className = `button${primario === "Publicar nota" ? " button-publish" : ""}`;
  // Novena tanda: la barra nunca sale del flujo mientras hay perfil;
  // con la hoja abierta solo se vuelve invisible, para que nada se
  // mueva al abrir/cerrar la hoja.
  bar.hidden = !state.perfilId;
  bar.style.visibility = document.querySelector("#feedback-sheet:not([hidden])") ? "hidden" : "";
}

function cerrarHoja() {
  const sheet = document.querySelector("#feedback-sheet");
  sheet.hidden = true;
  sheet.classList.remove("is-open");
  // Novena tanda: se devuelve la visibilidad a la barra (la hoja la
  // dejó invisible para reservar su hueco mientras estaba abierta).
  const barraAccion = document.querySelector("#action-bar");
  if (barraAccion) barraAccion.style.visibility = "";
  actualizarBarraParaMision();
  // El medidor de pistas siempre refleja el estado actual al cerrar
  // la hoja, para que el conteo nunca parezca volver a cero.
  actualizarMedidorPistas();
  // La hoja ya no mueve el escenario al abrirse, asi que al cerrarse
  // no hay nada que devolver: la tarjeta quedo siempre en su sitio.
}

// Diálogo de confirmación propio (16.1): reemplaza al diálogo nativo.
// Devuelve una promesa: true si el usuario acepta, false si cancela
// (botón Cancelar, tecla Escape o clic en el fondo). El foco cae en
// Cancelar cuando la acción es destructiva, y en Aceptar si no lo es.
function mostrarConfirmacion({ titulo, mensaje, aceptar = "Sí, continuar", cancelar = "Cancelar", peligroso = false }) {
  document.querySelector(".confirm-overlay")?.remove();
  return new Promise((resolver) => {
    const overlay = document.createElement("div");
    overlay.className = "confirm-overlay";
    overlay.innerHTML = `
      <div class="confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title" class="confirm-title">${escaparHTML(titulo)}</h2>
        <p class="confirm-message">${escaparHTML(mensaje)}</p>
        <div class="confirm-actions">
          <button type="button" class="button confirm-cancel">${escaparHTML(cancelar)}</button>
          <button type="button" class="button ${peligroso ? "confirm-accept-danger" : "confirm-accept"}">${escaparHTML(aceptar)}</button>
        </div>
      </div>`;
    const cerrar = (valor) => {
      overlay.remove();
      document.removeEventListener("keydown", alTeclar, true);
      resolver(valor);
    };
    const alTeclar = (evento) => {
      if (evento.key === "Escape") {
        evento.preventDefault();
        cerrar(false);
      }
    };
    overlay.querySelector(".confirm-cancel").addEventListener("click", () => cerrar(false));
    overlay.querySelector(".confirm-accept, .confirm-accept-danger").addEventListener("click", () => cerrar(true));
    overlay.addEventListener("click", (evento) => {
      if (evento.target === overlay) cerrar(false);
    });
    document.addEventListener("keydown", alTeclar, true);
    document.body.append(overlay);
    const foco = peligroso
      ? overlay.querySelector(".confirm-cancel")
      : overlay.querySelector(".confirm-accept, .confirm-accept-danger");
    foco?.focus();
  });
}

function abrirHoja(contenido, siguiente = null, etiqueta = "Siguiente", tono = "hint") {
  const sheet = document.querySelector("#feedback-sheet");
  sheet.dataset.tone = tono;
  sheet.innerHTML = `<button id="sheet-x" class="sheet-close-x" type="button" aria-label="Cerrar">×</button>${contenido}
    <div class="sheet-actions">
      ${siguiente ? `<button id="sheet-next" class="button button-primary" type="button">${etiqueta}</button>` : '<button id="sheet-close" class="button button-primary" type="button">Volver a la actividad</button>'}
    </div>`;
  sheet.hidden = false;
  sheet.classList.remove("is-open");
  void sheet.offsetWidth;
  if (!state.reduceMotion) sheet.classList.add("is-open");
  // Novena tanda: la hoja es fija y no desplaza la página, así que ya
  // no se desplaza nada al abrirla. Antes, el scroll a la hoja y el
  // re-scroll al encabezado (P4) se peleaban: en pantallas altas, como
  // M2-examen, la hoja quedaba fuera de la vista tras el primer clic.
  // La barra se oculta con visibility para reservar su hueco: con
  // display:none el pie subía y se veía "moverse" al abrir/cerrar.
  const barraAccion = document.querySelector("#action-bar");
  if (barraAccion) barraAccion.style.visibility = "hidden";
  // La hoja es un overlay fijo en PC (>=1100px) y NO mueve la tarjeta:
  // al abrirse no se mide solape, no hay espaciador ni scroll. Antes el
  // espaciador + scrollBy subia la tarjeta de golpe al abrir una pista
  // o un feedback y se veia brusco. Ahora la tarjeta queda quieta y
  // la hoja se cierra con la X de arriba a la derecha o con
  // "Volver a la actividad". Decision del usuario 2026-12-02.
  if (siguiente) sheet.querySelector("#sheet-next").addEventListener("click", () => siguiente());
  else sheet.querySelector("#sheet-close").addEventListener("click", cerrarHoja);
  // La X hace lo mismo que el boton principal de la hoja: si hay un
  // "Siguiente" (avanzar de ejercicio), avanza; si no, cierra. Si solo
  // cerrara, en M1/M2 el usuario quedaba atascado porque la barra de
  // accion esta oculta y el unico avance era el boton de la hoja.
  sheet.querySelector("#sheet-x").addEventListener("click", () => {
    const principal = sheet.querySelector("#sheet-next") || sheet.querySelector("#sheet-close");
    if (principal) principal.click();
  });
}

function actualizarBarraParaMision() {
  if (!state.perfilId) {
    document.querySelector("#action-bar").hidden = true;
    return;
  }
  // Pantallas de cierre de misión: la barra es "Abrir página N →".
  // Antes, al cerrar el navbar, se llegaba aquí y las ramas de abajo
  // la ocultaban (M1 siempre la oculta, M3 oculta si está completada,
  // M4 oculta si m4Parte es "fin", M2 mostraba un "Siguiente" que no
  // correspondía), así que la barra no volvía a aparecer y la secuencia
  // se rompía. El informe y la nota publicada ocultan la barra en la
  // rama M5 de abajo: "Portada" vive arriba en el panel del informe y
  // la nota publicada trae su propio botón "Ver informe del editor".
  if (state.misionActual === "mision1" && state.palabraM1 >= palabrasM1.length) {
    actualizarBarraAccion("Abrir página 2 →", () => irA("mision2"));
    return;
  }
  if (state.misionActual === "mision2" && state.palabraM2 >= palabrasM2.length) {
    actualizarBarraAccion("Abrir página 3 →", () => irA("mision3"));
    return;
  }
  if (state.misionActual === "mision3" && state.misionesCompletadas.includes("mision3")) {
    actualizarBarraAccion("Abrir página 4 →", () => irA("mision4"));
    return;
  }
  if (state.misionActual === "mision4" && state.m4Parte === "fin") {
    actualizarBarraAccion("Abrir página 5 →", () => irA("mision5"));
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
    document.querySelector("#action-bar").hidden = true;
    return;
  }
  if (state.misionActual === "mision3") {
    if (state.misionesCompletadas.includes("mision3")) {
      document.querySelector("#action-bar").hidden = true;
      return;
    }
    if (state.m3Fase === "guiado") {
      const listo = state.m3Paso === 2;
      actualizarBarraAccion(
        listo ? state.m3Indice < m3GuiadoIdsActuales.length - 1 ? "Siguiente palabra →" : "Seguir: con huecos →" : "Sigue los pasos",
        listo ? avanzarGuiadoM3 : () => {},
        "",
        null,
        !listo
      );
    } else if (state.m3Fase === "huecos") {
      const listo = state.m3Paso === 4;
      actualizarBarraAccion(
        listo ? state.m3Indice < m3HuecosIdsActuales.length - 1 ? "Siguiente palabra →" : "Armar mi diagrama →" : "Completa el paso",
        listo ? avanzarHuecosM3 : () => {},
        "",
        null,
        !listo
      );
    } else if (state.m3Fase === "construccion") {
      actualizarBarraAccion(
        state.m3DiagramaCompleto ? "Continuar al texto →" : "Revisar diagrama",
        state.m3DiagramaCompleto ? avanzarAlTextoM3 : validarDiagramaM3,
        "Vaciar casillas",
        vaciarDiagramaM3,
        !state.m3DiagramaCompleto && state.m3Tablero.some((id) => !id)
      );
    } else if (state.m3Fase === "texto") {
      actualizarBarraAccion(
        "Probar mi método →",
        iniciarPruebaM3,
        "",
        null,
        !state.m3TextoValido
      );
    } else if (state.m3Fase === "prueba") {
      actualizarBarraAccion(
        state.m3Resuelta ? state.m3Indice < m3PruebaIdsActuales.length - 1 ? "Siguiente palabra →" : "Cerrar misión →" : "Revisar decisión",
        state.m3Resuelta ? avanzarPruebaM3 : comprobarPruebaM3,
        "",
        null,
        !state.m3Resuelta && !(state.m3Clase && state.m3Tilde !== null)
      );
    }
    return;
  }
  if (state.misionActual === "mision4") {
    if (state.m4Parte === "pares") {
      const done = state.m4Resuelta || state.m4Respuesta;
      actualizarBarraAccion(
        done ? "Siguiente frase →" : "Revisar respuesta",
        done ? avanzarParMinimoM4 : comprobarParMinimoM4,
        done ? "" : state.m4Pista < 3 ? "Dame una pista" : "Mostrar respuesta",
        done ? null : state.m4Pista < 3 ? avanzarPistaM4 : revelarRespuestaM4,
        !done && !state.m4Seleccion
      );
    } else if (state.m4Parte === "texto") {
      // La respuesta es tocar la palabra: la barra solo ofrece pistas
      // y, al terminar, el paso a la siguiente parte.
      if (!erroresPendientesTextoM4().length) {
        actualizarBarraAccion("Escribir mi oración →", pasarAProduceM4);
      } else if (state.m4Pista < 3) {
        actualizarBarraAccion("Dame una pista", avanzarPistaM4);
      } else {
        actualizarBarraAccion("Mostrar respuesta", revelarRespuestaM4);
      }
    } else if (state.m4Parte === "produce" && state.m4ProducePaso === "redactar") {
      actualizarBarraAccion(
        "Publicar oración →",
        prepararRetoProduceM4,
        "",
        null,
        !(contieneFormaExacta(state.m4TextoProduce, "terminó") && tieneMinimoPalabrasM4(state.m4TextoProduce, 5) && !esCopiaDelEjemploM4(state.m4TextoProduce))
      );
    } else if (state.m4Parte === "produce") {
      actualizarBarraAccion(
        state.m4ProduceResuelta ? "Cerrar misión →" : "Revisar respuesta",
        state.m4ProduceResuelta ? terminarMision4 : comprobarRetoProduceM4,
        "",
        null,
        !state.m4ProduceResuelta && !state.m4Seleccion
      );
    } else {
      document.querySelector("#action-bar").hidden = true;
    }
    return;
  }
  if (state.misionActual === "mision5") {
    if (state.m5Fase === "publicada" || state.m5Fase === "informe") {
      document.querySelector("#action-bar").hidden = true;
    } else {
      // 15.2: ya no hay pagina de revision (la revision la hace una
      // docente en el panel). Se publica directo desde el borrador.
      actualizarBarraAccion(
        "Publicar nota",
        publicarNotaM5,
        "",
        null,
        !puedePublicarM5()
      );
    }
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
      const syllables = state.misionActual === "mision1" && window.matchMedia("(min-width: 760px)").matches
        ? document.querySelector(".syllable-list")
        : null;
      if (syllables) {
        // Estilo 8 (segunda revisión): el sello caía sobre la lista de
        // sílabas y tapaba el botón central ("le ✓" en "teléfono").
        // Ahora cae en la esquina superior derecha de la tarjeta, fuera
        // de los botones. Se mide tras añadirlo al documento; la
        // animación termina en translate(-50%, 0), así que se compensa
        // medio ancho para que el borde derecho quede a 12px del borde.
        document.body.append(stamp);
        const card = document.querySelector(".mission-card");
        const bounds = (card || syllables).getBoundingClientRect();
        const ancho = stamp.offsetWidth || 160;
        stamp.style.top = `${Math.max(8, bounds.top + 8)}px`;
        stamp.style.left = `${bounds.right - 12 - ancho / 2}px`;
      } else {
        document.body.append(stamp);
      }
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
    <button class="syllable-button" type="button" data-syllable="${indice}" ${state.resueltaM1 ? "disabled" : ""}>
      ${escaparHTML(sinTildes(silaba))}
    </button>`).join("");
  const intentoLabel = `Titular ${state.palabraM1 + 1} de ${palabrasM1.length}`;
  const notaIntento = state.resueltaM1
    ? `Intentos usados: ${state.intentosM1} de 2`
    : `Intento ${state.intentosM1 + 1} de 2 · Puedes volver a probar.`;

  stage.innerHTML = `
    <section class="mission-card sticker">
      <header class="mission-heading">
        <div>
          <p class="kicker">Página 1 · ${escaparHTML(MISIONES[0].titulo)}</p>
          <h1 tabindex="-1">¿Dónde suena más fuerte?</h1>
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
      responderMision1(state.seleccionM1, boton);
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
    botonElegido.dataset.state = "correct";
    const anterior = state.puntaje;
    state.racha += 1;
    state.mejorRacha = Math.max(state.mejorRacha, state.racha);
    state.puntaje += state.intentosM1 === 1 ? 10 : 5;
    state.resueltaM1 = true;
    const tipo = tipoSegunTilde(tipoAcierto(), palabra.lleva_tilde);
    state.feedbackM1 = retroalimentacion(tipo, `La sílaba tónica es «${palabra.silabas[palabra.tonica]}»: allí recae la mayor fuerza de voz.`);
    guardarProgreso({ palabraM1: state.palabraM1 });
    celebrar(true, state.puntaje - anterior, botonElegido);
    actualizarPuntaje(anterior);
    abrirHoja(`${state.feedbackM1}${mapaSilabico(palabra, true)}<div class="hint-card answer-reveal"><strong>¡Bien visto!</strong>La sílaba tónica es «${palabra.silabas[palabra.tonica]}».</div>`,
      avanzarMision1, state.palabraM1 === palabrasM1.length - 1 ? "Cerrar misión →" : "Siguiente titular →", "ok");
  } else {
    botonElegido.dataset.state = "wrong";
    establecerError(palabra);
    const intentoFinal = state.intentosM1 >= 2;
    const tipo = intentoFinal ? "error_repetido" : "error_leve";
    const pista = obtenerPistaM1(palabra, state.intentosM1);
    state.feedbackM1 = `${retroalimentacion(tipo, explicarErrorTonica(palabra, seleccion))}<div class="hint-card ${intentoFinal ? "answer-reveal" : ""}"><strong>${intentoFinal ? "Respuesta editorial" : "Pista"}</strong>${escaparHTML(pista)}</div>`;
    if (intentoFinal) {
      state.resueltaM1 = true;
      stage.querySelector(`[data-syllable="${palabra.tonica}"]`).dataset.state = "answer";
    }
    celebrar(false, 0, botonElegido);
    guardarProgreso({ palabraM1: state.palabraM1 });
    abrirHoja(`${state.feedbackM1}${intentoFinal ? mapaSilabico(palabra, true) : ""}`,
      intentoFinal ? avanzarMision1 : null, "Siguiente titular →", intentoFinal ? "answer" : "error");
    // Novena tanda: la nota de intentos quedaba con el texto del
    // render (decía "Siguiente intento: 1 de 2" tras fallar una vez,
    // porque la tarjeta no se vuelve a dibujar al fallar).
    const notaM1 = stage.querySelector(".attempt-note");
    if (notaM1) notaM1.textContent = intentoFinal ? `Intentos usados: ${state.intentosM1} de 2` : `Intento ${state.intentosM1} de 2 usado · Te queda 1 intento.`;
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
      <p class="kicker">Página 1 · Cerrada</p>
      <h1 tabindex="-1">¡Titulares revisados!</h1>
      <p>Ya escuchaste dónde cae la fuerza de voz. La siguiente página trae decisiones de edición.</p>
      <div class="end-summary" role="list" aria-label="Tu avance">
        <span class="end-stat" role="listitem"><strong>${state.puntaje}</strong> puntos</span>
        <span class="end-stat" role="listitem"><strong>${state.mejorRacha}</strong> mejor racha</span>
        <span class="end-stat" role="listitem"><strong>${state.misionesCompletadas.length} de 5</strong> páginas cerradas</span>
      </div>
      ${retroalimentacion("mision_completada", `Sumaste ${state.puntaje} puntos hasta aquí. Si algo costó, tus errores solo cuentan como pistas para practicar.`)}
    </section>`;
  actualizarBarraAccion("Abrir página 2 →", () => irA("mision2"));
  actualizarCabecera();
  terminarRender("mision1:completed");
}

/* 5. Misión 2: clasificación y tres pistas antes de revelar */
function renderizarMision2() {
  if (state.palabraM2 >= palabrasM2.length) {
    completarMision("mision2");
    renderizarFinMision2();
    return;
  }
  const palabra = palabrasM2[state.palabraM2];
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
          <p class="kicker">Página 2 · ${escaparHTML(MISIONES[1].titulo)}</p>
          <h1 tabindex="-1">Clasificar y decidir</h1>
        </div>
        <span class="page-sticker">${state.palabraM2 + 1} / ${palabrasM2.length}</span>
      </header>
      <div class="word-banner">
        <small>VERSIÓN DEL BORRADOR</small>
        <span class="word">${escaparHTML(sinTildes(palabra.palabra))}</span>
        ${meterPistasMarkup()}
      </div>
      <fieldset class="choice-group" ${state.resueltaM2 || state.respuestaM2 ? "disabled" : ""}>
        <legend><span class="step-badge">1</span>Clasifica la palabra</legend>
        <div class="choice-row">${opcionesClase}</div>
      </fieldset>
      <fieldset class="choice-group" ${state.resueltaM2 || state.respuestaM2 ? "disabled" : ""}>
        <legend><span class="step-badge">2</span>¿Lleva tilde?</legend>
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

function meterPistasMarkup() {
  const puntos = Array.from({ length: 3 }, (_, indice) =>
    `<span class="dot${indice < state.pistaM2 ? " is-used" : ""}" aria-hidden="true"></span>`
  ).join("");
  // El número va escrito ("Pistas 1 de 3"), no solo en los puntos:
  // los puntos solos se leían como si el conteo volviera a cero.
  return `<div class="hint-meter" aria-label="Pistas usadas: ${state.pistaM2} de 3"><span class="hint-count">Pistas ${state.pistaM2} de 3</span>${puntos}</div>`;
}

function actualizarMedidorPistas() {
  const meter = stage.querySelector(".hint-meter");
  if (meter) {
    meter.setAttribute("aria-label", `Pistas usadas: ${state.pistaM2} de 3`);
    const contador = meter.querySelector(".hint-count");
    if (contador) contador.textContent = `Pistas ${state.pistaM2} de 3`;
    meter.querySelectorAll(".dot").forEach((dot, indice) => {
      dot.classList.toggle("is-used", indice < state.pistaM2);
    });
  }
  // P5 (segunda revisión): M4-A y M4-B no usan .hint-meter; su
  // "Pistas: N de 3" vive en .m4-progress y quedaba en 0 tras el error
  // (solo subía al acertar, cuando la tarjeta se volvía a dibujar).
  stage.querySelectorAll(".m4-progress").forEach((linea) => {
    linea.textContent = linea.textContent.replace(/Pistas: \d+ de 3/, `Pistas: ${state.m4Pista} de 3`);
  });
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
  actualizarMedidorPistas();
  const palabra = palabrasM2[state.palabraM2];
  const pista = `<div class="hint-card"><strong>Pista ${state.pistaM2} de 3</strong>${escaparHTML(obtenerPista(palabra, state.pistaM2))}</div>`;
  // Sin mapa aquí: mapaSilabico marca la sílaba tónica y la entregaría
  // antes de agotar las pistas. El mapa solo aparece al acertar o al revelar.
  abrirHoja(`${retroalimentacion(tipoSegunTilde("error_leve", palabra.lleva_tilde), "Una pista más para revisar la edición.")}${pista}<p class="helper-note">Cada intento fallido muestra una pista y baja los puntos de esta palabra.</p>`,
    null, "Volver a la actividad", "hint");
}

function marcarOpcionesM2(palabra, revelar = false) {
  const opcionClase = stage.querySelector(`[data-class="${state.seleccionClase}"]`);
  const opcionTilde = stage.querySelector(`[data-tilde="${state.seleccionTilde}"]`);
  if (opcionClase) opcionClase.dataset.state = state.seleccionClase === palabra.clase ? "correct" : "wrong";
  if (opcionTilde) opcionTilde.dataset.state = state.seleccionTilde === palabra.lleva_tilde ? "correct" : "wrong";
  if (revelar) {
    const claseCorrecta = stage.querySelector(`[data-class="${palabra.clase}"]`);
    const tildeCorrecta = stage.querySelector(`[data-tilde="${palabra.lleva_tilde}"]`);
    if (claseCorrecta) claseCorrecta.dataset.state = "answer";
    if (tildeCorrecta) tildeCorrecta.dataset.state = "answer";
  }
}

function revelarRespuestaM2(contarError = true) {
  if (state.respuestaM2 || state.resueltaM2) return;
  const palabra = palabrasM2[state.palabraM2];
  marcarOpcionesM2(palabra, true);
  if (contarError) establecerError(palabra);
  state.respuestaM2 = true;
  state.seleccionClase = "";
  state.seleccionTilde = null;
  guardarProgreso({ palabraM2: state.palabraM2 });
  state.feedbackM2 = retroalimentacion("error_repetido", "Aquí está la decisión correcta y la razón. Sigue sin perder puntos.");
  celebrar(false);
  actualizarBarraParaMision();
  abrirHoja(`${state.feedbackM2}<div class="hint-card answer-reveal"><strong>Respuesta editorial</strong>${escaparHTML(obtenerPista(palabra, 4))}</div>${mapaSilabico(palabra, true)}`,
    avanzarMision2, "Siguiente palabra →", "answer");
}

function comprobarMision2() {
  if (state.respuestaM2 || state.resueltaM2) return;
  const palabra = palabrasM2[state.palabraM2];
  const acerto = state.seleccionClase === palabra.clase && state.seleccionTilde === palabra.lleva_tilde;
  marcarOpcionesM2(palabra);
  if (acerto) {
    const anterior = state.puntaje;
    state.racha += 1;
    state.mejorRacha = Math.max(state.mejorRacha, state.racha);
    state.puntaje += [15, 10, 5, 0][state.pistaM2];
    state.resueltaM2 = true;
    state.feedbackM2 = retroalimentacion(
      tipoSegunTilde(tipoAcierto(), palabra.lleva_tilde),
      `${claseBonita(palabra.clase)}: ${palabra.lleva_tilde ? "sí" : "no"} lleva tilde. ${explicaTilde(palabra)}`
    );
    guardarProgreso({ palabraM2: state.palabraM2 });
    celebrar(true, state.puntaje - anterior, stage.querySelector(`[data-class="${state.seleccionClase}"]`));
    actualizarPuntaje(anterior);
    abrirHoja(`${state.feedbackM2}${mapaSilabico(palabra, true)}`, avanzarMision2, "Siguiente palabra →", "ok");
  } else {
    const elegido = state.seleccionClase === palabra.clase
      ? stage.querySelector(`[data-tilde="${state.seleccionTilde}"]`)
      : stage.querySelector(`[data-class="${state.seleccionClase}"]`);
    establecerError(palabra);
    if (state.pistaM2 < 3) {
      state.pistaM2 += 1;
      if (state.seleccionClase !== palabra.clase) state.seleccionClase = "";
      if (state.seleccionTilde !== palabra.lleva_tilde) state.seleccionTilde = null;
      state.feedbackM2 = retroalimentacion(tipoSegunTilde("error_leve", palabra.lleva_tilde), explicarErrorM2(palabra, {
        claseMal: state.seleccionClase !== palabra.clase,
        tildeMal: state.seleccionTilde !== palabra.lleva_tilde
      }));
      const pista = `<div class="hint-card"><strong>Pista ${state.pistaM2} de 3</strong>${escaparHTML(obtenerPista(palabra, state.pistaM2))}</div>`;
      actualizarMedidorPistas();
      celebrar(false, 0, elegido);
      // Sin mapa aquí: marcaría la sílaba tónica antes de agotar las pistas.
      // Se avisa de que el fallo muestra una pista y baja los puntos:
      // antes era un castigo invisible.
      abrirHoja(`${state.feedbackM2}${pista}<p class="helper-note">Cada intento fallido muestra una pista y baja los puntos de esta palabra.</p>`, null, "Volver a la actividad", "error");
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
      <p class="kicker">Página 2 · Cerrada</p>
      <h1 tabindex="-1">¡Corrección aprobada!</h1>
      <p>Completaste la clasificación. Ahora toca crear tu propio manual de estilo.</p>
      <div class="end-summary" role="list" aria-label="Tu avance">
        <span class="end-stat" role="listitem"><strong>${state.puntaje}</strong> puntos</span>
        <span class="end-stat" role="listitem"><strong>${state.mejorRacha}</strong> mejor racha</span>
        <span class="end-stat" role="listitem"><strong>${state.misionesCompletadas.length} de 5</strong> páginas cerradas</span>
      </div>
      ${retroalimentacion("mision_completada", `Sumaste ${state.puntaje} puntos. En la siguiente página explicarás cómo decides si una palabra lleva tilde.`)}
    </section>`;
  actualizarBarraAccion("Abrir página 3 →", () => irA("mision3"));
  actualizarCabecera();
  terminarRender("mision2:completed");
}

/* 6. Misión 3: explicar y poner a prueba un método propio */
function m3Posicion(palabra) {
  return posicionTonica(palabra);
}

function m3GrupoTerminacion(palabra) {
  const letra = sinTildes(palabra.termina).toLocaleLowerCase("es-PE");
  if ("aeiou".includes(letra)) return "vocal";
  if (letra === "n" || letra === "s") return "ns";
  return "consonante";
}

function m3TerminacionMarkup() {
  return `<div class="m3-choices" role="group" aria-label="Tipo de terminación">
    <button class="button button-primary" type="button" data-m3-ending="vocal">Vocal</button>
    <button class="button button-primary" type="button" data-m3-ending="ns">N o s</button>
    <button class="button button-primary" type="button" data-m3-ending="consonante">Otra consonante</button>
  </div>`;
}

function m3CabeceraMarkup(seccion, indice, total) {
  // Cabecera mínima: solo misión + sección y el título. La píldora
  // larga con la explicación de la fase se quitó porque distraía y
  // alargaba la cabecera; "Manual de estilo" es el nombre de la
  // misión 3 y los pasos son su actividad.
  return `<header class="mission-heading">
    <div>
      <p class="kicker">Misión 3 · ${escaparHTML(seccion)}</p>
      <h1 tabindex="-1">¿Lleva tilde o no?</h1>
    </div>
    <span class="page-sticker">${indice < 0 ? `${total} palabras` : `${indice + 1} / ${total}`}</span>
  </header>`;
}

function m4CabeceraMarkup(tituloFase, indice, total, contador = `${indice + 1} / ${total}`) {
  // 15.6: el subtítulo de fase solo se muestra si hay texto (M4-A ya no
  // lleva "A) Pares mínimos"; B y C conservan el suyo).
  return `<header class="mission-heading">
    <div>
      <p class="kicker">Página 4 · Fe de erratas</p>
      <h1 tabindex="-1">Fe de erratas</h1>
      ${tituloFase ? `<p class="m4-phase-label">${escaparHTML(tituloFase)}</p>` : ""}
    </div>
    <span class="page-sticker">${escaparHTML(contador)}</span>
  </header>`;
}

function m3MostrarFeedback(tipo, explicacion, tono = ["acierto", "aciertoSinTilde", "aciertoNeutro", "racha"].includes(tipo) ? "ok" : "error") {
  // "Volver a la actividad": antes decía "Volver al manual" pero solo
  // cerraba la hoja y dejaba en la misma pantalla; la etiqueta prometía
  // una navegación que no ocurría.
  abrirHoja(retroalimentacion(tipo, explicacion), cerrarHoja, "Volver a la actividad", tono);
}

function m3ContarError(palabra) {
  establecerError(palabra);
}

function renderizarMision3() {
  if (state.misionesCompletadas.includes("mision3")) {
    renderizarFinMision3();
    return;
  }
  if (state.m3Fase === "guiado") {
    renderizarGuiadoM3();
  } else if (state.m3Fase === "huecos") {
    renderizarHuecosM3();
  } else if (state.m3Fase === "construccion") {
    renderizarConstruccionM3();
  } else if (state.m3Fase === "texto") {
    renderizarTextoM3();
  } else if (state.m3Fase === "prueba") {
    renderizarPruebaM3();
  } else {
    renderizarFinMision3();
  }
}

function renderizarGuiadoM3() {
  const palabra = buscarPalabra(m3GuiadoIdsActuales[state.m3Indice]);
  const silabas = palabra.silabas.map((silaba, indice) =>
    `<button class="button button-primary" type="button" data-m3-tonic="${indice}">${escaparHTML(sinTildes(silaba))}</button>`
  ).join("");
  const paso = state.m3Paso === 0
    ? `<p class="m3-step">La palabra ya viene separada en sílabas: toca la que suena con más fuerza.</p>
     <div class="m3-syllables" role="group" aria-label="Sílabas de ${escaparHTML(sinTildes(palabra.palabra))}">${silabas}</div>`
    : state.m3Paso === 1
    ? `<p class="m3-step">2. Contando desde el final: última / penúltima / antepenúltima.</p>
         ${mapaSilabico(palabra)}
         <div class="m3-count">La fuerza cae en la ${escaparHTML(m3Posicion(palabra))}.</div>
         <p class="m3-step">3. ¿Cómo termina la palabra?</p>${m3TerminacionMarkup()}`
      : `<p class="m3-step">4. Resultado</p>
         <div class="m3-result ${palabra.lleva_tilde ? "is-yes" : "is-no"}">${palabra.lleva_tilde ? "Lleva tilde" : "No lleva tilde"}</div>
         <div class="m3-result-why ${palabra.lleva_tilde ? "is-yes" : "is-no"}"><strong>Por qué</strong><span>${escaparHTML(explicaTilde(palabra))}</span></div>`;
  stage.innerHTML = `<section class="mission-card sticker m3-card">
    ${m3CabeceraMarkup("A · Guiado", state.m3Indice, m3GuiadoIdsActuales.length)}
    <div class="m3-word"><strong>${escaparHTML(sinTildes(palabra.palabra))}</strong></div>
    ${paso}
  </section>`;

  stage.querySelectorAll("[data-m3-tonic]").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (Number(boton.dataset.m3Tonic) !== palabra.tonica) {
        m3ContarError(palabra);
        m3MostrarFeedback("errorLeveSinTilde", explicarErrorTonica(palabra, Number(boton.dataset.m3Tonic)));
        return;
      }
      state.m3Paso = 1;
      renderizarGuiadoM3();
      // La sílaba se muestra SIN tilde: con tilde («sá») le adelantaba
      // al estudiante que la palabra lleva tilde, que es el resultado
      // final de los pasos (paso 4), no el de este paso. La reacción
      // tampoco puede nombrar la tilde todavía: por eso "aciertoNeutro".
      m3MostrarFeedback("aciertoNeutro", `¡La fuerza está en «${sinTildes(palabra.silabas[palabra.tonica])}»! Contando desde el final: ${m3Posicion(palabra)}.`, "ok");
    });
  });
  stage.querySelectorAll("[data-m3-ending]").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (boton.dataset.m3Ending !== m3GrupoTerminacion(palabra)) {
        m3ContarError(palabra);
        // Caso de la captura de "ciudad": antes decía que termina en
        // "d" y cuenta como consonante, es decir, entregaba la respuesta.
        // Ahora solo se nombra lo que eligió y se le pide mirar la última letra.
        // La reacción tampoco nombra la tilde: es el paso 3, no el resultado.
        m3MostrarFeedback("errorLeveSinTilde", explicarErrorTerminacion(palabra, boton.dataset.m3Ending));
        return;
      }
      state.m3Paso = 2;
      renderizarGuiadoM3();
      m3MostrarFeedback("aciertoNeutro", `¡Bien observado! Termina en «${palabra.termina}». El resultado aparece en el siguiente paso.`, "ok");
    });
  });
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender(`mision3:guiado:${state.m3Indice}:${state.m3Paso}`);
}

function avanzarGuiadoM3() {
  if (state.m3Paso !== 2) return;
  state.m3Indice += 1;
  state.m3Paso = 0;
  if (state.m3Indice >= m3GuiadoIdsActuales.length) {
    state.m3Fase = "huecos";
    state.m3Indice = 0;
  }
  renderizarMision3();
}

function m3PosicionPorClase(clase) {
  return {
    aguda: "última",
    grave: "penúltima",
    esdrújula: "antepenúltima",
    sobreesdrújula: "anterior a la antepenúltima"
  }[clase];
}

function m3OpcionesClaseMarkup() {
  return `<div class="m3-choices" role="group" aria-label="Clase de palabra">
    ${CLASES.map((clase) => `<button class="button button-primary" type="button" data-m3-class="${escaparHTML(clase)}">${escaparHTML(claseBonita(clase))}</button>`).join("")}
  </div>`;
}

function m3OpcionTildeMarkup() {
  return `<div class="m3-choices" role="group" aria-label="Decisión de tilde">
    <button class="button button-primary" type="button" data-m3-tilde="true">Sí lleva tilde</button>
    <button class="button button-primary" type="button" data-m3-tilde="false">No lleva tilde</button>
  </div>`;
}

function renderizarHuecosM3() {
  const palabra = buscarPalabra(m3HuecosIdsActuales[state.m3Indice]);
  // Los pasos ya acertados quedan visibles como resumen: antes, al
  // acertar la tónica, la instrucción del paso 1 desaparecía y ya no
  // se podía releer. El resumen solo nombra lo ya decidido, nunca
  // adelanta la tilde (paso 4).
  const pasosHechos = [];
  if (state.m3Paso > 0) pasosHechos.push(`1. Tónica «${sinTildes(palabra.silabas[palabra.tonica])}»`);
  if (state.m3Paso > 1) pasosHechos.push(`2. Clase: ${claseBonita(palabra.clase)}`);
  if (state.m3Paso > 2) pasosHechos.push(`3. Termina en «${palabra.termina}»`);
  if (state.m3Paso > 3) pasosHechos.push(`4. ${palabra.lleva_tilde ? "Lleva" : "No lleva"} tilde`);
  const resumenPasos = pasosHechos.length
    ? `<p class="m3-steps-done"><span class="m3-steps-done-check">✓</span> ${pasosHechos.join(" · ")}</p>`
    : "";
  let pasoMarkup = "";
  if (state.m3Paso === 0) {
    pasoMarkup = `<p class="m3-step">1. La palabra ya viene separada en sílabas; toca la tónica.</p>
      <div class="m3-syllables" role="group" aria-label="Opciones de sílaba tónica">
        ${palabra.silabas.map((silaba, indice) => `<button class="button button-primary" type="button" data-m3-tonic="${indice}">${escaparHTML(sinTildes(silaba))}</button>`).join("")}
      </div>`;
  } else if (state.m3Paso === 1) {
    pasoMarkup = `<p class="m3-step">2. Cuenta desde el final y elige la clase.</p>${m3OpcionesClaseMarkup()}`;
  } else if (state.m3Paso === 2) {
    pasoMarkup = `<p class="m3-step">3. ¿Cómo termina la palabra?</p>${m3TerminacionMarkup()}`;
  } else if (state.m3Paso === 3) {
    pasoMarkup = `<p class="m3-step">4. Con esa clase y terminación, ¿lleva tilde?</p>${m3OpcionTildeMarkup()}`;
  } else {
    pasoMarkup = `<p class="m3-step">5. Pasos completos</p>
      <div class="m3-count">Contando desde el final: ${escaparHTML(m3Posicion(palabra))}.</div>
      <div class="m3-result ${palabra.lleva_tilde ? "is-yes" : "is-no"}">${palabra.lleva_tilde ? "Lleva tilde" : "No lleva tilde"}</div>
      <div class="m3-result-why ${palabra.lleva_tilde ? "is-yes" : "is-no"}"><strong>Por qué</strong><span>${escaparHTML(explicaTilde(palabra))}</span></div>`;
  }
  stage.innerHTML = `<section class="mission-card sticker m3-card">
    ${m3CabeceraMarkup("B · Con huecos", state.m3Indice, m3HuecosIdsActuales.length)}
    <div class="m3-word"><strong>${escaparHTML(sinTildes(palabra.palabra))}</strong></div>
    ${resumenPasos}
    ${pasoMarkup}
  </section>`;

  stage.querySelectorAll("[data-m3-tonic]").forEach((boton) => {
    boton.addEventListener("click", () => validarHuecoM3(palabra, Number(boton.dataset.m3Tonic) === palabra.tonica, "tonica", Number(boton.dataset.m3Tonic)));
  });
  stage.querySelectorAll("[data-m3-class]").forEach((boton) => {
    boton.addEventListener("click", () => validarHuecoM3(palabra, boton.dataset.m3Class === palabra.clase, "clase", boton.dataset.m3Class));
  });
  stage.querySelectorAll("[data-m3-ending]").forEach((boton) => {
    boton.addEventListener("click", () => validarHuecoM3(palabra, boton.dataset.m3Ending === m3GrupoTerminacion(palabra), "terminacion", boton.dataset.m3Ending));
  });
  stage.querySelectorAll("[data-m3-tilde]").forEach((boton) => {
    boton.addEventListener("click", () => validarHuecoM3(palabra, (boton.dataset.m3Tilde === "true") === palabra.lleva_tilde, "tilde", boton.dataset.m3Tilde === "true"));
  });
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender(`mision3:huecos:${state.m3Indice}:${state.m3Paso}`);
}

function explicarErrorHuecoM3(palabra, paso, seleccion) {
  if (paso === "tonica") return explicarErrorTonica(palabra, seleccion);
  if (paso === "clase") {
    return `Elegiste ${claseBonita(seleccion)}. Pronuncia la palabra despacio y cuenta desde el final: última, penúltima, antepenúltima… ¿dónde cae de verdad la fuerza?`;
  }
  if (paso === "terminacion") return explicarErrorTerminacion(palabra, seleccion);
  return seleccion
    ? "Elegiste que sí lleva tilde. Con la clase y la terminación que ya revisaste, vuelve a tu manual: ¿esa combinación pide tilde o no?"
    : "Elegiste que no lleva tilde. Con la clase y la terminación que ya revisaste, vuelve a tu manual: ¿esa combinación pide tilde o no?";
}

function validarHuecoM3(palabra, correcto, paso, seleccion = null) {
  if (!correcto) {
    m3ContarError(palabra);
    // Solo en el paso de la tilde puede nombrarse la tilde: en los
    // pasos anteriores es la decisión final y no se la adelanta.
    m3MostrarFeedback(paso === "tilde" ? "error_leve" : "errorLeveSinTilde", `${explicarErrorHuecoM3(palabra, paso, seleccion)} Puedes intentarlo las veces que necesites.`);
    return;
  }
  state.m3Paso += 1;
  renderizarHuecosM3();
  const explicaciones = [
    // Sin tilde: «sá» le adelantaba al estudiante que la palabra
    // lleva tilde, que es la decisión del paso 4, no la de este paso.
    `¡Encontraste la sílaba tónica «${sinTildes(palabra.silabas[palabra.tonica])}»!`,
    `¡Correcto! Desde el final, la fuerza cae en la ${m3Posicion(palabra)}.`,
    `¡Bien! La palabra termina en «${palabra.termina}».`,
    `¡El paso final encaja! ${claseBonita(palabra.clase)}: ${palabra.lleva_tilde ? "sí" : "no"} lleva tilde.`
  ];
  // Reacción neutra: en los pasos 1-3 la tilde es la decisión final y
  // no se la puede nombrar; en el paso 4 la explicación ya la dice.
  m3MostrarFeedback("aciertoNeutro", explicaciones[state.m3Paso - 1], "ok");
}

function avanzarHuecosM3() {
  if (state.m3Paso !== 4) return;
  state.m3Indice += 1;
  state.m3Paso = 0;
  if (state.m3Indice >= m3HuecosIdsActuales.length) {
    state.m3Fase = "construccion";
    state.m3Indice = 0;
    state.m3Tablero = Array(M3_TARJETAS.length - 2).fill("");
    state.m3TarjetaSeleccionada = "";
    state.m3DiagramaCompleto = false;
  }
  renderizarMision3();
}

function renderizarConstruccionM3() {
  const tarjetas = M3_TARJETAS.map((tarjeta) => {
    const colocada = state.m3Tablero.includes(tarjeta.id);
    return `<button class="button button-primary m3-card-token${colocada ? " is-placed" : ""}" type="button"
      draggable="true" data-m3-card="${tarjeta.id}" aria-pressed="${state.m3TarjetaSeleccionada === tarjeta.id}">${escaparHTML(tarjeta.texto)}</button>`;
  }).join("");
  const grupos = M3_CASILLAS.map((grupo) => `<fieldset class="m3-slot-group">
    <legend>${escaparHTML(grupo.titulo)}</legend>
    <div class="m3-slots">${grupo.ids.map((idTarjeta) => {
      const indice = M3_CASILLAS.slice(0, M3_CASILLAS.indexOf(grupo))
        .reduce((total, anterior) => total + anterior.ids.length, 0) + grupo.ids.indexOf(idTarjeta);
      const idEnCasilla = state.m3Tablero[indice];
      const tarjeta = M3_TARJETAS.find((opcion) => opcion.id === idTarjeta);
      const valor = idEnCasilla ? M3_TARJETAS.find((opcion) => opcion.id === idEnCasilla)?.texto : "";
      return `<button class="m3-slot${idEnCasilla ? " is-filled" : ""}" type="button" data-m3-slot="${indice}"
        aria-label="Casilla ${indice + 1}, ${escaparHTML(grupo.titulo)}${valor ? `: ${escaparHTML(valor)}` : ", vacía"}">
        ${valor ? escaparHTML(valor) : `Casilla ${indice + 1}: toca o suelta una tarjeta`}
      </button>`;
    }).join("")}</div>
  </fieldset>`).join("");
  stage.innerHTML = `<section class="mission-card sticker m3-card m3-builder">
    ${m3CabeceraMarkup("C · Construcción", 0, 1)}
    <p class="m3-step">Toca una tarjeta y luego una casilla, o arrástrala. Ubica cada tarjeta en el grupo que corresponde; el orden dentro de cada grupo no importa.</p>
    <div class="m3-card-pool" role="group" aria-label="Tarjetas para el diagrama">${tarjetas}</div>
    <div class="m3-slots-area">${grupos}</div>
  </section>`;

  stage.querySelectorAll("[data-m3-card]").forEach((boton) => {
    boton.addEventListener("click", () => seleccionarTarjetaM3(boton.dataset.m3Card));
    boton.addEventListener("dragstart", (evento) => {
      evento.dataTransfer.setData("text/plain", boton.dataset.m3Card);
      evento.dataTransfer.effectAllowed = "move";
    });
  });
  stage.querySelectorAll("[data-m3-slot]").forEach((casilla) => {
    casilla.addEventListener("click", () => activarCasillaM3(Number(casilla.dataset.m3Slot)));
    casilla.addEventListener("dragover", (evento) => evento.preventDefault());
    casilla.addEventListener("drop", (evento) => {
      evento.preventDefault();
      colocarTarjetaM3(evento.dataTransfer.getData("text/plain"), Number(casilla.dataset.m3Slot));
    });
  });
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender("mision3:construccion");
}

function seleccionarTarjetaM3(id) {
  if (state.m3DiagramaCompleto) return;
  const indiceExistente = state.m3Tablero.indexOf(id);
  if (indiceExistente !== -1) state.m3Tablero[indiceExistente] = "";
  state.m3TarjetaSeleccionada = state.m3TarjetaSeleccionada === id ? "" : id;
  actualizarTableroM3();
}

function activarCasillaM3(indice) {
  if (state.m3DiagramaCompleto) return;
  if (state.m3TarjetaSeleccionada) {
    colocarTarjetaM3(state.m3TarjetaSeleccionada, indice);
    return;
  }
  state.m3Tablero[indice] = "";
  actualizarTableroM3();
}

function colocarTarjetaM3(id, indice) {
  if (!id || state.m3DiagramaCompleto) return;
  const casillaActual = state.m3Tablero.indexOf(id);
  if (casillaActual !== -1) state.m3Tablero[casillaActual] = "";
  state.m3Tablero[indice] = id;
  state.m3TarjetaSeleccionada = "";
  actualizarTableroM3();
}

function actualizarTableroM3() {
  stage.querySelectorAll("[data-m3-card]").forEach((boton) => {
    const id = boton.dataset.m3Card;
    boton.classList.toggle("is-placed", state.m3Tablero.includes(id));
    boton.setAttribute("aria-pressed", String(state.m3TarjetaSeleccionada === id));
  });
  stage.querySelectorAll("[data-m3-slot]").forEach((casilla) => {
    const indice = Number(casilla.dataset.m3Slot);
    const id = state.m3Tablero[indice];
    const tarjeta = M3_TARJETAS.find((opcion) => opcion.id === id);
    casilla.textContent = tarjeta ? tarjeta.texto : `Casilla ${indice + 1}: toca o suelta una tarjeta`;
    casilla.classList.toggle("is-filled", Boolean(tarjeta));
    casilla.setAttribute("aria-label", `Casilla ${indice + 1}${tarjeta ? `: ${tarjeta.texto}` : ", vacía"}`);
  });
  actualizarBarraParaMision();
}

function validarDiagramaM3() {
  if (state.m3Tablero.some((id) => !id)) return;
  const [proceso, posiciones, reglas] = M3_CASILLAS;
  const inicioPosiciones = proceso.ids.length;
  const inicioReglas = inicioPosiciones + posiciones.ids.length;
  const coincideElGrupo = (idsEsperados, idsColocados) =>
    idsColocados.length === idsEsperados.length
    && new Set(idsColocados).size === idsEsperados.length
    && idsEsperados.every((id) => idsColocados.includes(id));
  const procesoEnOrden = proceso.ids.every((id, indice) => state.m3Tablero[indice] === id);
  const posicionesCorrectas = coincideElGrupo(
    posiciones.ids,
    state.m3Tablero.slice(inicioPosiciones, inicioReglas)
  );
  const reglasCorrectas = coincideElGrupo(reglas.ids, state.m3Tablero.slice(inicioReglas));
  if (!procesoEnOrden || !posicionesCorrectas || !reglasCorrectas) {
    const gruposMal = [];
    if (!procesoEnOrden) gruposMal.push("Proceso");
    if (!posicionesCorrectas) gruposMal.push("Ubico la fuerza");
    if (!reglasCorrectas) gruposMal.push("Aplico la regla");
    const detalle = gruposMal.length
      ? `En ${gruposMal.join(" y ")} hay una tarjeta fuera de lugar. Revisa ese grupo con calma.`
      : "Hay tarjetas fuera de su grupo o quedó un distractor. Revisa cada grupo con calma.";
    m3MostrarFeedback("errorLeveSinTilde", detalle);
    return;
  }
  state.m3DiagramaCompleto = true;
  actualizarBarraParaMision();
  m3MostrarFeedback("aciertoNeutro", "¡Diagrama aprobado! Primero separas, luego ubicas la fuerza, cuentas desde el final y aplicas la regla de la clase.", "ok");
}

function vaciarDiagramaM3() {
  if (state.m3DiagramaCompleto) return;
  state.m3Tablero = Array(M3_TARJETAS.length - 2).fill("");
  state.m3TarjetaSeleccionada = "";
  actualizarTableroM3();
}

function avanzarAlTextoM3() {
  if (!state.m3DiagramaCompleto) return;
  state.m3Fase = "texto";
  state.m3Indice = 0;
  const texto = textoManualM3();
  state.m3TextoValido = textoManualValidoM3(evaluarTextoManualM3(texto).cantidad);
  renderizarMision3();
}

function textoManualM3() {
  const textos = perfilActual()?.textos;
  return textos && typeof textos.manual === "string" ? textos.manual : "";
}

function evaluarTextoManualM3(texto) {
  // 15.5: solo cuenta palabras. Los 4 items ya no se validan: son solo
  // recomendaciones y nada se pone en verde al mencionarse en el texto.
  const palabras = texto.trim() ? texto.trim().split(/\s+/).filter(Boolean).length : 0;
  return { cantidad: palabras };
}

function renderizarTextoM3() {
  const texto = textoManualM3();
  const revision = evaluarTextoManualM3(texto);
  // 15.7: 3 recomendaciones (sin validación ni verde). "Tipo" y
  // "clase" decían lo mismo con dos palabras distintas y confundían,
  // así que quedaron fusionadas en un solo ítem.
  const recomendaciones = [
    "Usa conectores de secuencia (primero, luego, después, finalmente).",
    "Explica el tipo de palabra: según la posición de la sílaba tónica, es aguda, grave, esdrújula o sobreesdrújula.",
    "Explica la regla de terminación: Dile qué hacer si termina en N, S o vocal."
  ].map((etiqueta) => `<li>${etiqueta}</li>`).join("");
  stage.innerHTML = `<section class="mission-card sticker m3-card m3-writing-card">
    ${m3CabeceraMarkup("D · Tu texto", 0, 1)}
    <div class="m3-writing-layout">
      <div class="m3-writing-editor">
        <label class="m3-step" for="m3-manual-text">Explícale a un compañero el paso a paso que debe seguir para saber si una palabra lleva tilde.</label>
        <textarea id="m3-manual-text" class="m3-textarea" maxlength="4000" placeholder="Escribe con tus propias palabras…" aria-describedby="m3-word-count">${escaparHTML(texto)}</textarea>
        <p id="m3-word-count" class="attempt-note">${revision.cantidad} palabras · Entre ${MIN_PALABRAS_MANUAL_M3} y ${MAX_PALABRAS_MANUAL_M3}</p>
      </div>
      <aside class="m3-writing-support" aria-label="Recomendaciones">
        <h2>Recomendaciones</h2>
        <ul class="m3-checklist" aria-label="Recomendaciones">${recomendaciones}</ul>
      </aside>
    </div>
  </section>`;
  const area = stage.querySelector("#m3-manual-text");
  area.addEventListener("input", () => {
    const perfil = perfilActual();
    if (!perfil) return;
    perfil.textos = perfil.textos && typeof perfil.textos === "object" ? perfil.textos : {};
    perfil.textos.manual = area.value;
    perfil.ultimaVez = new Date().toISOString();
    guardarStore();
    const datos = evaluarTextoManualM3(area.value);
    state.m3TextoValido = textoManualValidoM3(datos.cantidad);
    stage.querySelector("#m3-word-count").textContent = `${datos.cantidad} palabras · Entre ${MIN_PALABRAS_MANUAL_M3} y ${MAX_PALABRAS_MANUAL_M3}`;
    actualizarBarraParaMision();
  });
  actualizarCabecera();
  state.m3TextoValido = textoManualValidoM3(revision.cantidad);
  actualizarBarraParaMision();
  terminarRender("mision3:texto");
}

// 15.5: el texto M3-D se envia al panel docente (tabla textos_m3d, una
// fila por estudiante: si reescribe y vuelve a avanzar, se actualiza la
// misma fila sin borrar los puntos que ya le puso la docente).
async function enviarTextoM3DASupabase(texto) {
  const cliente = obtenerClienteSupabaseM5();
  if (!cliente) return;
  try {
    const { error } = await cliente.from("textos_m3d").upsert({
      player_id: state.perfilId || "",
      player_name: (state.nombre || "").trim() || "Editor/a",
      texto: texto,
      updated_at: new Date().toISOString()
    }, { onConflict: "player_name" });
    if (error) throw error;
  } catch (error) {
    // No bloquea: el texto queda guardado en local.
  }
}

function iniciarPruebaM3() {
  if (!state.m3TextoValido) return;
  enviarTextoM3DASupabase(textoManualM3());
  state.m3Fase = "prueba";
  state.m3Indice = 0;
  state.m3Clase = "";
  state.m3Tilde = null;
  state.m3Resuelta = false;
  state.m3PruebaFallo = false;
  renderizarMision3();
}

function renderizarPruebaM3() {
  const palabra = buscarPalabra(m3PruebaIdsActuales[state.m3Indice]);
  const texto = textoManualM3();
  const clases = CLASES.map((clase) => `<button class="button button-primary" type="button" data-m3-test-class="${escaparHTML(clase)}" aria-pressed="${state.m3Clase === clase}">${escaparHTML(claseBonita(clase))}</button>`).join("");
  const tilde = [true, false].map((valor) => `<button class="button button-primary" type="button" data-m3-test-tilde="${valor}" aria-pressed="${state.m3Tilde === valor}">${valor ? "Sí lleva tilde" : "No lleva tilde"}</button>`).join("");
  stage.innerHTML = `<section class="mission-card sticker m3-card">
    ${m3CabeceraMarkup("E · Prueba", state.m3Indice, m3PruebaIdsActuales.length)}
    <div class="m3-test-layout">
      <p class="m3-step">Aplica los pasos que explicaste. Tu texto sigue visible para consultarlo.</p>
      <aside class="m3-method-panel"><strong>Tu método</strong><p>${escaparHTML(texto)}</p></aside>
      <div class="m3-word"><strong>${escaparHTML(sinTildes(palabra.palabra))}</strong></div>
      <fieldset class="choice-group">
        <legend><span class="step-badge">1</span>Clasifica la palabra</legend>
        <div class="m3-class-grid">${clases}</div>
      </fieldset>
      <fieldset class="choice-group">
        <legend><span class="step-badge">2</span>¿Lleva tilde?</legend>
        <div class="m3-class-grid">${tilde}</div>
      </fieldset>
    </div>
  </section>`;
  stage.querySelectorAll("[data-m3-test-class]").forEach((boton) => {
    boton.addEventListener("click", () => {
      // P6: la parte fijada no se puede cambiar ni siquiera si el
      // botón llegara activo (defensa en profundidad del disabled).
      if (state.m3Resuelta || state.m3ClaseFija) return;
      state.m3Clase = boton.dataset.m3TestClass;
      actualizarSeleccionPruebaM3();
    });
  });
  stage.querySelectorAll("[data-m3-test-tilde]").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (state.m3Resuelta || state.m3TildeFija) return;
      state.m3Tilde = boton.dataset.m3TestTilde === "true";
      actualizarSeleccionPruebaM3();
    });
  });
  actualizarCabecera();
  actualizarSeleccionPruebaM3();
  terminarRender(`mision3:prueba:${state.m3Indice}`);
}

function actualizarSeleccionPruebaM3() {
  stage.querySelectorAll("[data-m3-test-class]").forEach((boton) => {
    boton.setAttribute("aria-pressed", String(boton.dataset.m3TestClass === state.m3Clase));
    // P6 (segunda revisión): antes solo se bloqueaba el botón de la
    // parte acertada, pero sus hermanos seguían activos y al pulsarlos
    // el estado cambiaba y el bloqueo se evaporaba. Ahora se bloquea
    // TODA la parte fijada, y el clic también lo respeta (ver abajo).
    boton.disabled = state.m3Resuelta || state.m3ClaseFija;
  });
  stage.querySelectorAll("[data-m3-test-tilde]").forEach((boton) => {
    boton.setAttribute("aria-pressed", String((boton.dataset.m3TestTilde === "true") === state.m3Tilde));
    boton.disabled = state.m3Resuelta || state.m3TildeFija;
  });
  actualizarBarraParaMision();
}

function comprobarPruebaM3() {
  if (state.m3Resuelta || !state.m3Clase || state.m3Tilde === null) return;
  const palabra = buscarPalabra(m3PruebaIdsActuales[state.m3Indice]);
  if (state.m3Clase !== palabra.clase || state.m3Tilde !== palabra.lleva_tilde) {
    m3ContarError(palabra);
    state.m3PruebaFallo = true;
    const parteCorrecta = state.m3Clase === palabra.clase
      ? "La clase está bien; revisa tu decisión sobre la tilde."
      : state.m3Tilde === palabra.lleva_tilde
        ? "La decisión sobre la tilde está bien; revisa la clase."
        : "Revisa tanto la clase como la decisión sobre la tilde.";
    // Antes aquí se anteponía explicarReglaTildacion(), que decía la
    // palabra con tilde, su clase y su terminación (caso "brújula").
    // Ahora solo se dice qué parte está bien y se da una pista socrática.
    const consejo = state.m3Clase === palabra.clase
      ? "Con esa clase, mira la última letra y revisa la regla de tu manual."
      : state.m3Tilde === palabra.lleva_tilde
        ? "Pronuncia la palabra despacio y cuenta desde el final: ¿dónde cae la fuerza?"
        : "Primero escucha dónde cae la fuerza y cuenta desde el final; después mira la última letra.";
    // La parte acertada se fija solo AHORA, después de revisar: antes
    // el estudiante podía cambiar de opinión y los botones ya estaban
    // bloqueados al elegir la clase correcta.
    if (state.m3Clase === palabra.clase) state.m3ClaseFija = true;
    if (state.m3Tilde === palabra.lleva_tilde) state.m3TildeFija = true;
    actualizarSeleccionPruebaM3();
    m3MostrarFeedback("error_leve", `${parteCorrecta} ${consejo} Una parte correcta se queda marcada; ajusta solo la otra.`);
    return;
  }
  state.m3Resuelta = true;
  const puntosM3 = state.m3PruebaFallo ? 5 : 10;
  const sumoPuntos = otorgarPuntosUnaVez(`m3-prueba:${palabra.palabra}`, puntosM3);
  celebrar(true, sumoPuntos ? puntosM3 : 0);
  actualizarSeleccionPruebaM3();
  m3MostrarFeedback(tipoSegunTilde("acierto", palabra.lleva_tilde), `${claseBonita(palabra.clase)}: ${palabra.lleva_tilde ? "sí" : "no"} lleva tilde. ${explicaTilde(palabra)}${sumoPuntos ? ` +${puntosM3} puntos.` : ""}`, "ok");
}

function avanzarPruebaM3() {
  if (!state.m3Resuelta) return;
  state.m3Indice += 1;
  state.m3Clase = "";
  state.m3Tilde = null;
  state.m3Resuelta = false;
  state.m3ClaseFija = false;
  state.m3TildeFija = false;
  state.m3PruebaFallo = false;
  if (state.m3Indice >= m3PruebaIdsActuales.length) {
    state.m3Fase = "fin";
    completarMision("mision3");
    renderizarFinMision3();
    return;
  }
  renderizarPruebaM3();
}

function renderizarFinMision3() {
  stage.innerHTML = `<section class="mission-end sticker">
    <p class="kicker">Página 3 · Cerrada</p>
    <h1 tabindex="-1">¡Manual aprobado!</h1>
    <p>Construiste un método, lo explicaste con tus palabras y lo probaste con palabras nuevas.</p>
    <div class="end-summary" role="list" aria-label="Tu avance">
      <span class="end-stat" role="listitem"><strong>${state.puntaje}</strong> puntos</span>
      <span class="end-stat" role="listitem"><strong>${state.mejorRacha}</strong> mejor racha</span>
      <span class="end-stat" role="listitem"><strong>${state.misionesCompletadas.length} de 5</strong> páginas cerradas</span>
    </div>
    ${retroalimentacion("mision_completada", "Tu explicación ahora puede ayudar a otra persona a revisar la tildación.")}
  </section>`;
  actualizarCabecera();
  actualizarBarraAccion("Abrir página 4 →", () => irA("mision4"));
  terminarRender("mision3:completed");
}

/* 7. Misión 4: detectar, corregir y producir tildes en contexto */
function paresM4Actuales() {
  const ids = state.modoBreve ? M4_PARES_BREVES : M4_PARES_EJERCICIOS;
  return window.PARES_MINIMOS.filter((par) => ids.includes(par.id));
}

function parM4Actual() {
  return paresM4Actuales()[state.m4Indice];
}

function formaM4(par, forma) {
  return { forma, ...par.datosFormas[forma] };
}

function sentidoPorClaseM4(clase) {
  if (clase === "esdrújula") return "una persona o una cosa";
  if (clase === "grave") return "una acción presente o habitual";
  return "una acción que ya ocurrió";
}

function explicarErrorDecisionM4(par, formaElegida) {
  // Solo se nombra la forma que eligió el estudiante. No se dice su
  // clase, ni dónde cae su fuerza, ni el sentido que necesita la frase,
  // ni cuál es la forma correcta: eso lo decide él releyendo el contexto.
  return `Probaste con «${formaElegida}». Relee la frase completa: ¿quién hace la acción y cuándo ocurre? ¿esa palabra encaja con ese momento o necesitas otra?`;
}

function m4MapaFormasMarkup(par) {
  return `<div class="m4-form-analysis" aria-label="Sílabas tónicas y clases de las palabras">
    ${par.formas.map((forma) => {
    const palabra = formaM4(par, forma);
    return `<article>
        <strong>${escaparHTML(forma)}</strong>
        ${mapaSilabico({ palabra: forma, silabas: palabra.silabas, tonica: palabra.tonica }, false)}
        <small>${claseBonita(palabra.clase)}</small>
      </article>`;
  }).join("")}
  </div>`;
}

function renderizarParesM4() {
  const pares = paresM4Actuales();
  if (state.m4Indice >= pares.length) {
    state.m4Parte = "texto";
    state.m4Indice = 0;
    state.m4TargetId = "";
    guardarProgreso();
    renderizarMision4();
    return;
  }
  const par = parM4Actual();
  const hueco = escaparHTML(par.frase).replace("______", '<span class="m4-gap" aria-label="espacio en blanco">______</span>');
  const opciones = par.formas.map((forma) => `<button class="button button-primary" type="button" data-m4-pair="${escaparHTML(forma)}"
    aria-pressed="${state.m4Seleccion === forma}" ${state.m4Resuelta || state.m4Respuesta ? "disabled" : ""}>${escaparHTML(forma)}</button>`).join("");
  stage.innerHTML = `<section class="mission-card sticker m4-card">
    ${m4CabeceraMarkup("", state.m4Indice, pares.length)}
    <div class="m4-layout">
      <section class="m4-panel">
        <h2>¿Qué palabra completa el titular?</h2>
        <p class="m4-prompt">${hueco}</p>
        <div class="m4-options" role="group" aria-label="Formas para completar la frase">${opciones}</div>
        ${state.m4Resuelta || state.m4Respuesta ? m4MapaFormasMarkup(par) : ""}
      </section>
      <aside class="m4-panel">
        <h2>Lee el sentido</h2>
        <p class="m4-hint-note">${escaparHTML(par.pistaSentido)}</p>
        <p class="m4-progress">Frase ${state.m4Indice + 1} de ${pares.length} · Pistas: ${state.m4Pista} de 3</p>
      </aside>
    </div>
  </section>`;
  stage.querySelectorAll("[data-m4-pair]").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (state.m4Resuelta || state.m4Respuesta) return;
      state.m4Seleccion = boton.dataset.m4Pair;
      stage.querySelectorAll("[data-m4-pair]").forEach((opcion) => {
        opcion.setAttribute("aria-pressed", String(opcion === boton));
      });
      actualizarBarraParaMision();
    });
  });
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender(`mision4:pares:${state.m4Indice}`);
}

function comprobarParMinimoM4() {
  if (state.m4Resuelta || state.m4Respuesta || !state.m4Seleccion) return;
  const par = parM4Actual();
  if (state.m4Seleccion === par.correcta) {
    const correcta = formaM4(par, par.correcta);
    const puntosAnteriores = state.puntaje;
    state.racha += 1;
    state.mejorRacha = Math.max(state.mejorRacha, state.racha);
    state.puntaje += [15, 10, 5, 0][state.m4Pista];
    state.m4Resuelta = true;
    guardarProgreso();
    celebrar(true, state.puntaje - puntosAnteriores, stage.querySelector(`[data-m4-pair="${CSS.escape(state.m4Seleccion)}"]`));
    actualizarPuntaje(puntosAnteriores);
    renderizarParesM4();
    abrirHoja(`${retroalimentacion(tipoSegunTilde(tipoAcierto(), correcta.lleva_tilde), `¡Encaja con el sentido! «${par.correcta}» completa la frase. Mira cómo cambia la fuerza de voz en las tres palabras.`)}${mapaSilabico({ palabra: correcta.forma, silabas: correcta.silabas, tonica: correcta.tonica }, true)}`,
      avanzarParMinimoM4, "Siguiente frase →", "ok");
    return;
  }
  const explicacion = explicarErrorDecisionM4(par, state.m4Seleccion);
  registrarErrorM4(formaM4(par, par.correcta));
  state.m4ErrorContado = true;
  const elegidaM4 = state.m4Seleccion;
  state.m4Seleccion = "";
  if (state.m4Pista < 3) {
    renderizarParesM4();
    // P5 (segunda revisión): la selección errónea se conserva marcada
    // (como en M2), para que al cerrar la hoja se vea qué se eligió mal
    // en vez de parecer que nunca se eligió nada.
    const botonElegido = stage.querySelector(`[data-m4-pair="${CSS.escape(elegidaM4)}"]`);
    if (botonElegido) botonElegido.setAttribute("data-state", "wrong");
    avanzarPistaM4(explicacion, "error");
    return;
  }
  revelarRespuestaM4(false, explicacion);
}

function avanzarParMinimoM4() {
  if (!state.m4Resuelta && !state.m4Respuesta) return;
  cerrarHoja();
  state.m4Indice += 1;
  resetearIntentoM4();
  if (state.m4Indice >= paresM4Actuales().length) {
    state.m4Parte = "texto";
    state.m4Indice = 0;
  }
  guardarProgreso();
  renderizarMision4();
}

function listaErroresTextoM4() {
  return window.TEXTO_FE_ERRATAS.lineas.flat()
    .filter((item) => typeof item === "object" && item.error);
}

function erroresPracticaTextoM4() {
  // Siempre las 3, también en versión breve: antes el modo breve
  // recortaba a 2 y la tercera palabra (música) aparecía ya
  // corregida en la noticia, como si el ejercicio estuviera roto.
  // Con solo 4 oraciones no hay nada que recortar aquí; el modo
  // breve sigue acortando M1, M3 y M4-A.
  return listaErroresTextoM4().slice(0, 3);
}

function contarErroresPracticaReparadosM4() {
  return erroresPracticaTextoM4().filter((item) => state.m4Reparadas.includes(item.id)).length;
}

function obtenerErrorTextoM4(id) {
  return listaErroresTextoM4().find((item) => item.id === id);
}

function erroresPendientesTextoM4() {
  return erroresPracticaTextoM4().filter((item) => !state.m4Reparadas.includes(item.id));
}

// M4-B rediseñada (14.2): cada palabra de la noticia es un enlace en el
// que se puede hacer click. No hay palabras marcadas: el estudiante lee
// y caza los 3 errores. Tocar una palabra correcta resta 5 puntos y
// queda marcada como revisada. Se quitó el paso "Sí/No lleva tilde +
// regla": la corrección es tocar la palabra con error.
function palabrasClicablesM4(segmento, lineaIdx) {
  // Divide un trozo de texto en palabras clicables y puntuación (que
  // queda como texto). La clave es la posición del token en la línea:
  // el texto no cambia, así que es estable entre renders y recargas.
  return String(segmento).split(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)/g).map((trozo, i) => {
    if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+$/.test(trozo)) return escaparHTML(trozo);
    const clave = `l${lineaIdx}t${i}`;
    const intentada = state.m4Intentadas.includes(clave);
    return `<button class="m4-word-link${intentada ? " is-tried" : ""}" type="button" data-m4-palabra="${clave}" ${intentada ? "disabled" : ""}>${escaparHTML(trozo)}</button>`;
  }).join("");
}

function renderizarNoticiaM4() {
  const reparadas = new Set(state.m4Reparadas);
  const ejercicios = new Set(erroresPracticaTextoM4().map((item) => item.id));
  return `<section class="m4-news" aria-label="Noticia escolar para corregir">
    <h2>${escaparHTML(window.TEXTO_FE_ERRATAS.titulo)}</h2>
    ${window.TEXTO_FE_ERRATAS.lineas.map((linea, indice) => `<p class="m4-news-line"><strong>${indice + 1}.</strong> ${linea.map((item) => {
    if (typeof item === "string") return palabrasClicablesM4(item, indice);
    if (!item.error) {
      // Palabra correcta: también es un enlace (la trampa). Si ya se
      // tocó, queda marcada como revisada y no se puede volver a tocar.
      const intentada = state.m4Intentadas.includes(item.id);
      return `<button class="m4-word-link${intentada ? " is-tried" : ""}" type="button" data-m4-palabra="${escaparHTML(item.id)}" ${intentada ? "disabled" : ""}>${escaparHTML(item.t)}</button>`;
    }
    if (!ejercicios.has(item.id)) return escaparHTML(item.correcta);
    const corregida = reparadas.has(item.id);
    if (corregida) return `<span class="m4-word-fixed">${escaparHTML(item.correcta)}</span>`;
    return `<button class="m4-word-link" type="button" data-m4-palabra="${escaparHTML(item.id)}">${escaparHTML(item.t)}</button>`;
  }).join("")}</p>`).join("")}
  </section>`;
}

function panelCorreccionM4() {
  const pendientes = erroresPendientesTextoM4().length;
  return `<aside class="m4-panel" aria-label="Cómo corregir la noticia">
    <h2>Busca los errores</h2>
    <p>${pendientes
      ? "Toca una palabra si crees que lleva tilde y se escribió sin ella."
      : "¡Noticia revisada! Ya encontraste las tres palabras."}</p>
    <p class="helper-note">Tocar una palabra correcta resta 5 puntos.</p>
    <p class="m4-progress">Palabras corregidas: ${contarErroresPracticaReparadosM4()} de ${erroresPracticaTextoM4().length} · Pistas: ${state.m4Pista} de 3</p>
  </aside>`;
}

function revisarPalabraTextoM4(clave) {
  if (state.m4Parte !== "texto") return;
  const target = obtenerErrorTextoM4(clave);
  const esEjercicio = target && erroresPracticaTextoM4().some((item) => item.id === clave);
  if (esEjercicio && !state.m4Reparadas.includes(clave)) {
    // Palabra con error: se corrige en su sitio, +15 puntos.
    const anterior = state.puntaje;
    state.puntaje += 15;
    state.racha += 1;
    state.mejorRacha = Math.max(state.mejorRacha, state.racha);
    state.m4Reparadas = [...new Set([...state.m4Reparadas, clave])];
    guardarProgreso();
    actualizarPuntaje(anterior);
    renderizarCorreccionTextoM4();
    const quedan = erroresPendientesTextoM4().length;
    abrirHoja(`${retroalimentacion(tipoSegunTilde(tipoAcierto(), target.lleva_tilde), `¡Corrección lista! «${target.correcta}»: ${explicaTilde(palabraCorregidaM4(target))}`)}${mapaSilabico(palabraCorregidaM4(target), true)}`,
      quedan ? cerrarHoja : pasarAProduceM4, quedan ? "Volver a la noticia" : "Escribir mi oración →", "ok");
    return;
  }
  // Palabra correcta: resta 5 puntos, queda marcada y no se puede
  // volver a tocar (para no restar dos veces por la misma palabra).
  if (state.m4Intentadas.includes(clave)) return;
  const anterior = state.puntaje;
  state.m4Intentadas = [...new Set([...state.m4Intentadas, clave])];
  state.puntaje = Math.max(0, state.puntaje - 5);
  state.racha = 0;
  guardarProgreso();
  actualizarPuntaje(anterior);
  renderizarCorreccionTextoM4();
  abrirHoja(`${retroalimentacion("error_leve", "Esa palabra está bien escrita. Lee la frase en voz alta y fíjate en dónde cae la fuerza de voz: las palabras con error suenan distinto.")}<p class="helper-note">Tocar una palabra correcta resta 5 puntos.</p>`,
    cerrarHoja, "Volver a la noticia", "error");
}

function renderizarCorreccionTextoM4() {
  stage.innerHTML = `<section class="mission-card sticker m4-card">
    ${m4CabeceraMarkup(
      "B) Corrige la noticia",
      contarErroresPracticaReparadosM4(),
      erroresPracticaTextoM4().length,
      `${contarErroresPracticaReparadosM4()} / ${erroresPracticaTextoM4().length} corregidas`
    )}
    <p class="m4-intro">3 de las siguientes 4 oraciones contienen una palabra con error de tildación, ¡encuéntralas!</p>
    <p class="m4-progress">Corregidas: ${contarErroresPracticaReparadosM4()} de ${erroresPracticaTextoM4().length}</p>
    <div class="m4-news-layout">
      ${renderizarNoticiaM4()}
      ${panelCorreccionM4()}
    </div>
  </section>`;
  stage.querySelectorAll("[data-m4-palabra]").forEach((boton) => {
    boton.addEventListener("click", () => revisarPalabraTextoM4(boton.dataset.m4Palabra));
  });
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender(`mision4:texto:${state.m4Reparadas.length}:${state.m4Intentadas.length}`);
}

function palabraCorregidaM4(target) {
  return {
    palabra: target.correcta,
    clase: target.clase,
    lleva_tilde: target.lleva_tilde,
    silabas: target.silabas,
    tonica: target.tonica,
    termina: target.correcta.slice(-1)
  };
}

function textoProduceM4() {
  const perfil = perfilActual();
  return typeof perfil?.textos?.feErratasPropia === "string" ? perfil.textos.feErratasPropia : "";
}

// 15.4: un solo ejemplo largo en M4-C. La oracion del estudiante no puede
// ser igual al ejemplo (no vale copiarlo al 100%).
const EJEMPLO_M4C = "Ayer, mi compañero Juan terminó la tarea de Comunicación.";
function normalizarOracionM4(texto) {
  return String(texto || "").toLocaleLowerCase("es-PE").replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
}
function esCopiaDelEjemploM4(texto) {
  return normalizarOracionM4(texto) === normalizarOracionM4(EJEMPLO_M4C);
}

function tieneMinimoPalabrasM4(texto, n) {
  const palabras = String(texto || "").trim().split(/\s+/).filter(Boolean);
  return palabras.length >= n;
}

function contieneFormaExacta(texto, forma) {
  return (String(texto).toLocaleLowerCase("es-PE").match(/\p{L}+/gu) || [])
    .includes(forma.toLocaleLowerCase("es-PE"));
}

function renderizarProduceM4() {
  const par = window.PARES_MINIMOS.find((item) => item.id === "termino-pasado");
  if (state.m4ProducePaso === "reto") {
    const frase = escaparHTML(state.m4TextoProduce).replace(/\p{L}+/gu, (palabra) =>
      palabra.toLocaleLowerCase("es-PE") === "terminó" ? '<span class="m4-gap">______</span>' : palabra
    );
    stage.innerHTML = `<section class="mission-card sticker m4-card">
      ${m4CabeceraMarkup("C) Produce", 0, 1)}
      <p class="m4-intro">Ahora otra persona lee tu oración y elige qué palabra completa el espacio.</p>
      <div class="m4-layout">
        <section class="m4-panel">
          <h2>Tu oración convertida en reto</h2>
          <p class="m4-own-sentence">${frase}</p>
          <p class="m4-hint-note">¿Qué palabra escribiste exactamente en tu oración?</p>
          <div class="m4-options" role="group" aria-label="Opciones para completar tu oración">
            ${par.formas.map((forma) => `<button class="button button-primary" type="button" data-m4-pair="${escaparHTML(forma)}" aria-pressed="${state.m4Seleccion === forma}">${escaparHTML(forma)}</button>`).join("")}
          </div>
        </section>
      </div>
    </section>`;
    stage.querySelectorAll("[data-m4-pair]").forEach((boton) => {
      boton.addEventListener("click", () => {
        state.m4Seleccion = boton.dataset.m4Pair;
        stage.querySelectorAll("[data-m4-pair]").forEach((opcion) => opcion.setAttribute("aria-pressed", String(opcion === boton)));
        actualizarBarraParaMision();
      });
    });
  } else {
    stage.innerHTML = `<section class="mission-card sticker m4-card">
      ${m4CabeceraMarkup("C) Produce · escribe una oración propia.", 0, 1)}
      <div class="m4-layout">
        <section class="m4-panel">
          <h2>usa exactamente la palabra TERMINÓ</h2>
          <p class="m4-intro">Escribe una oración sobre otra persona (él, ella, un compañero…) usando la palabra «terminó».</p>
          <label class="m3-step" for="m4-own-sentence">Tu oración</label>
          <textarea id="m4-own-sentence" class="m4-produced" maxlength="300" aria-describedby="m4-produce-note">${escaparHTML(state.m4TextoProduce)}</textarea>
          <p id="m4-produce-note" class="m4-progress">Ejemplo: «Ayer, mi compañero Juan terminó la tarea de Comunicación.» La única regla: tu oración debe tener la palabra «terminó» y al menos 5 palabras, y no puede ser igual al ejemplo.</p>
        </section>
        <aside class="m4-panel">
          <h2>Al publicar, se crea un reto</h2>
          <p class="m4-own-sentence">La otra persona verá tu propia oración con un espacio en blanco.</p>
          <p class="helper-note">La otra persona elegirá entre término / termino / terminó.</p>
        </aside>
      </div>
    </section>`;
    const area = stage.querySelector("#m4-own-sentence");
    area.addEventListener("input", () => {
      state.m4TextoProduce = area.value;
      const perfil = perfilActual();
      if (perfil) {
        perfil.textos = perfil.textos && typeof perfil.textos === "object" ? perfil.textos : {};
        perfil.textos.feErratasPropia = area.value;
        guardarStore();
      }
      actualizarBarraParaMision();
    });
  }
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender(`mision4:produce:${state.m4ProducePaso}`);
}

// 15.5: la oración M4-C también se envía al panel docente (tabla
// oraciones_m4c, una fila por estudiante) para que la califique la docente.
async function enviarOracionM4CASupabase(oracion) {
  const cliente = obtenerClienteSupabaseM5();
  if (!cliente) return;
  try {
    const { error } = await cliente.from("oraciones_m4c").upsert({
      player_id: state.perfilId || "",
      player_name: (state.nombre || "").trim() || "Editor/a",
      oracion: oracion,
      updated_at: new Date().toISOString()
    }, { onConflict: "player_name" });
    if (error) throw error;
  } catch (error) {
    // No bloquea: la oración queda guardada en local.
  }
}

// El reto solo es inequívoco si la oración dice cuándo pasó: sin
// marcador de pasado, otra forma también podría encajar al vaciarla.
function prepararRetoProduceM4() {
  if (!contieneFormaExacta(state.m4TextoProduce, "terminó")) return;
  if (!tieneMinimoPalabrasM4(state.m4TextoProduce, 5)) return;
  if (esCopiaDelEjemploM4(state.m4TextoProduce)) return;
  enviarOracionM4CASupabase(state.m4TextoProduce.trim());
  state.m4ProducePaso = "reto";
  state.m4Seleccion = "";
  guardarProgreso();
  renderizarProduceM4();
}

function comprobarRetoProduceM4() {
  if (state.m4ProduceResuelta || !state.m4Seleccion) return;
  if (state.m4Seleccion === "terminó") {
    const anterior = state.puntaje;
    state.puntaje += 15;
    state.racha += 1;
    state.mejorRacha = Math.max(state.mejorRacha, state.racha);
    state.m4ProduceResuelta = true;
    guardarProgreso();
    actualizarPuntaje(anterior);
    renderizarProduceM4();
    abrirHoja(`${retroalimentacion(tipoSegunTilde(tipoAcierto(), true), "¡El hueco conserva la palabra exacta que escribiste! La tilde ayuda a distinguirla de término y termino.")}${m4MapaFormasMarkup(parM4Produccion())}`,
      terminarMision4, "Cerrar misión →", "ok");
    return;
  }
  const par = parM4Produccion();
  const explicacion = explicarErrorDecisionM4(par, state.m4Seleccion);
  registrarErrorM4(formaM4(par, state.m4Seleccion));
  state.m4Seleccion = "";
  renderizarProduceM4();
  abrirHoja(retroalimentacion("error_leve", explicacion),
    null, "Volver al reto", "error");
}

function parM4Produccion() {
  return window.PARES_MINIMOS.find((item) => item.id === "termino-pasado");
}

function pasarAProduceM4() {
  if (erroresPendientesTextoM4().length) return;
  cerrarHoja();
  state.m4Parte = "produce";
  state.m4ProducePaso = "redactar";
  state.m4TextoProduce = textoProduceM4();
  state.m4ProduceResuelta = false;
  guardarProgreso();
  renderizarMision4();
}

function terminarMision4() {
  cerrarHoja();
  state.m4Parte = "fin";
  completarMision("mision4");
  renderizarFinMision4();
}

function renderizarFinMision4() {
  stage.innerHTML = `<section class="mission-end sticker">
    <p class="kicker">Página 4 · Cerrada</p>
    <h1 tabindex="-1">¡Fe de erratas aprobada!</h1>
    <p>Leíste el contexto, justificaste las tildes y creaste un reto propio para otra persona.</p>
    <div class="end-summary" role="list" aria-label="Tu avance">
      <span class="end-stat" role="listitem"><strong>${state.puntaje}</strong> puntos</span>
      <span class="end-stat" role="listitem"><strong>${state.mejorRacha}</strong> mejor racha</span>
      <span class="end-stat" role="listitem"><strong>${state.misionesCompletadas.length} de 5</strong> páginas cerradas</span>
    </div>
    ${retroalimentacion("mision_completada", `Revisaste ${erroresPracticaTextoM4().length} palabras en la noticia y practicaste cómo cambia el sentido con la sílaba tónica.`)}
  </section>`;
  actualizarCabecera();
  actualizarBarraAccion("Abrir página 5 →", () => irA("mision5"));
  terminarRender("mision4:completed");
}

function renderizarMision4() {
  if (state.misionesCompletadas.includes("mision4") && !DEMO) {
    renderizarFinMision4();
    return;
  }
  if (state.m4Parte === "pares") renderizarParesM4();
  else if (state.m4Parte === "texto") renderizarCorreccionTextoM4();
  else if (state.m4Parte === "produce") renderizarProduceM4();
  else renderizarFinMision4();
  document.querySelector("#stage").scrollTop = 0;
}

function resetearIntentoM4() {
  state.m4Pista = 0;
  state.m4Resuelta = false;
  state.m4Respuesta = false;
  state.m4Seleccion = "";
  state.m4SeleccionTilde = null;
  state.m4Regla = "";
  state.m4ErrorContado = false;
}

function registrarErrorM4(palabra) {
  establecerError(palabra);
  state.m4ErrorContado = true;
}

function pistaActualM4() {
  if (state.m4Parte === "pares") {
    const par = parM4Actual();
    return [
      "Lee la frase completa y piensa qué sentido necesita.",
      "Fíjate quién realiza la acción y cuándo ocurre.",
      par.pistaSentido
    ][state.m4Pista - 1];
  }
  if (state.m4Parte === "texto") {
    const pendientes = erroresPendientesTextoM4();
    if (!pendientes.length) return "Ya revisaste las tres palabras.";
    if (state.m4Pista === 1) return "Hay 3 palabras que necesitan tilde en la noticia.";
    if (state.m4Pista === 2) return "Busca palabras que suenan con tilde pero se escribieron sin ella.";
    // La pista 3 señala la frase (no la palabra) de la primera pendiente.
    const primera = pendientes[0];
    const lineaIdx = window.TEXTO_FE_ERRATAS.lineas.findIndex((linea) => linea.some((item) => typeof item === "object" && item.id === primera.id));
    return `Relee la frase ${lineaIdx + 1}: ahí hay una palabra que necesita tilde.`;
  }
  const target = palabraCorregidaM4({ ...parM4Produccion().datosFormas["terminó"], correcta: "terminó" });
  if (!target) return "Vuelve a leer la frase con atención.";
  if (state.m4Pista === 1) return "Lee el contexto y pronuncia la palabra despacio.";
  if (state.m4Pista === 2) return obtenerPista({ clase: target.clase }, 2);
  // La pista 3 antes nombraba la sílaba tónica con tilde. Ahora solo
  // pide pronunciar sílaba por sílaba; la respuesta llega solo al revelar.
  return "Pronuncia la palabra sílaba por sílaba y quédate con la que suena más fuerte; luego mira solo su última letra.";
}

function abrirPistaM4(explicacion = "", tono = "hint") {
  if (typeof explicacion !== "string") explicacion = "";
  if (state.m4Parte === "texto") {
    // En "texto" ya no hay palabra seleccionada: la pista es general
    // y no nombra ninguna palabra ni su tilde.
    const tipo = state.m4Pista >= 3 ? "error_repetido" : "error_leve";
    const detalle = explicacion || "Lee la noticia en voz alta, frase por frase, y marca dónde cae la fuerza de voz.";
    abrirHoja(`${retroalimentacion(tipo, detalle)}<div class="hint-card"><strong>Pista ${state.m4Pista} de 3</strong>${escaparHTML(pistaActualM4())}</div><p class="helper-note">Tocar una palabra correcta resta 5 puntos.</p>`,
      null, "Volver a la actividad", tono);
    return;
  }
  // La reacción no nombra la tilde cuando la forma correcta no la
  // lleva ("publico", "termino"): "Esa tilde se escapó" era falsa ahí.
  const llevaTildeM4 = sinTildes(parM4Actual()?.correcta || "") !== (parM4Actual()?.correcta || "");
  const tipo = state.m4Pista >= 3 ? "error_repetido" : tipoSegunTilde("error_leve", llevaTildeM4);
  const detalle = explicacion || "Una pista amable para ayudarte a mirar el contexto.";
  abrirHoja(`${retroalimentacion(tipo, detalle)}<div class="hint-card"><strong>Pista ${state.m4Pista} de 3</strong>${escaparHTML(pistaActualM4())}</div><p class="helper-note">Cada intento fallido muestra una pista y baja los puntos de esta palabra.</p>`,
    null, "Volver a la actividad", tono);
}

function avanzarPistaM4(explicacion = "", tono = "hint") {
  if (typeof explicacion !== "string") explicacion = "";
  if (state.m4Pista >= 3 || state.m4Resuelta || state.m4Respuesta) return;
  state.m4Pista += 1;
  // P5: el conteo de .m4-progress se actualiza ya aquí, no solo al
  // cerrar la hoja, para que nunca parezca volver a cero.
  actualizarMedidorPistas();
  abrirPistaM4(explicacion, tono);
}

function revelarRespuestaM4(contarError = true, explicacion = "") {
  if (typeof contarError !== "boolean") contarError = true;
  if (typeof explicacion !== "string") explicacion = "";
  if (state.m4Parte === "texto") {
    // Revela todas las palabras que faltan (0 puntos por ellas).
    const pendientes = erroresPendientesTextoM4();
    if (!pendientes.length || state.m4Respuesta) return;
    pendientes.forEach((item) => {
      registrarErrorM4(item);
      state.m4Reparadas = [...new Set([...state.m4Reparadas, item.id])];
    });
    state.m4Respuesta = true;
    guardarProgreso();
    renderizarCorreccionTextoM4();
    const lista = pendientes.map((item) => `${escaparHTML(item.t)} → ${escaparHTML(item.correcta)}`).join(" · ");
    abrirHoja(`${retroalimentacion("error_repetido", explicacion || "Aquí tienes las palabras que faltaban.")}<div class="hint-card answer-reveal"><strong>Respuesta editorial</strong>${lista}</div>`,
      pasarAProduceM4, "Escribir mi oración →", "answer");
    return;
  }
  if (state.m4Resuelta || state.m4Respuesta) return;
  if (contarError && !state.m4ErrorContado) {
    if (state.m4Parte === "pares") {
      const par = parM4Actual();
      registrarErrorM4(formaM4(par, par.correcta));
    }
  }
  state.m4Respuesta = true;
  if (state.m4Parte === "pares") {
    const par = parM4Actual();
    renderizarParesM4();
    abrirHoja(`${retroalimentacion("error_repetido", explicacion || "Ya tienes la respuesta y el sentido que la acompaña. Continúa cuando quieras.")}<div class="hint-card answer-reveal"><strong>Respuesta editorial</strong>${escaparHTML(par.correcta)} completa la frase.</div>${m4MapaFormasMarkup(par)}`,
      avanzarParMinimoM4, "Siguiente frase →", "answer");
  }
}

function m4IrAParte(parte) {
  state.m4Parte = parte;
  state.m4Indice = 0;
  state.m4TargetId = "";
  resetearIntentoM4();
  guardarProgreso();
  renderizarMision4();
}

/* 8. Misión 5: escritura autónoma y revisión guiada */
function resetearRevisionM5() {
  state.m5Hallazgos = [];
  state.m5HallazgoIndex = 0;
  state.m5Paso = "significado";
  state.m5CandidatoIndex = 0;
  state.m5Tonica = null;
  state.m5Terminacion = "";
  state.m5Tilde = null;
  state.m5TextoRevisado = "";
}

function firmaNotaM5() {
  return `${state.m5Titulo.trim()}\n${state.m5Cuerpo.trim()}`;
}

function guardarBorradorM5() {
  const perfil = perfilActual();
  if (!perfil) return;
  perfil.textos = perfil.textos && typeof perfil.textos === "object" ? perfil.textos : {};
  perfil.textos.notaBorrador = {
    destinatario: state.m5Destinatario,
    proposito: state.m5Proposito,
    titulo: state.m5Titulo,
    cuerpo: state.m5Cuerpo,
    checks: { ...state.m5Checks }
  };
  perfil.ultimaVez = new Date().toISOString();
  guardarStore();
}

function palabrasNotaM5() {
  const resultado = [];
  const fuente = [
    { campo: "titulo", texto: state.m5Titulo },
    { campo: "cuerpo", texto: state.m5Cuerpo }
  ];
  for (const item of fuente) {
    const expresion = /\p{L}+/gu;
    const ocurrencias = new Map();
    let coincidencia;
    while ((coincidencia = expresion.exec(item.texto))) {
      const base = sinTildes(coincidencia[0]).toLocaleLowerCase("es-PE");
      const ocurrencia = ocurrencias.get(base) || 0;
      ocurrencias.set(base, ocurrencia + 1);
      resultado.push({
        campo: item.campo,
        texto: coincidencia[0],
        ocurrencia,
        inicio: coincidencia.index,
        fin: coincidencia.index + coincidencia[0].length
      });
    }
  }
  return resultado;
}

function indiceVigiladas() {
  const indice = new Map();
  for (const palabra of window.LISTA_VIGILADA) {
    const base = sinTildes(palabra.palabra).toLocaleLowerCase("es-PE");
    const grupo = indice.get(base) || [];
    if (!grupo.some((item) => item.palabra.toLocaleLowerCase("es-PE") === palabra.palabra.toLocaleLowerCase("es-PE"))) {
      grupo.push(palabra);
      indice.set(base, grupo);
    } else {
      const existente = grupo.find((item) => item.palabra.toLocaleLowerCase("es-PE") === palabra.palabra.toLocaleLowerCase("es-PE"));
      if (!existente.sentido && palabra.sentido) existente.sentido = palabra.sentido;
    }
  }
  return indice;
}

function detectarHallazgosM5() {
  const indice = indiceVigiladas();
  return palabrasNotaM5().flatMap((token) => {
    const base = sinTildes(token.texto).toLocaleLowerCase("es-PE");
    const candidatos = indice.get(base) || [];
    if (!candidatos.length) return [];
    if (candidatos.some((candidata) =>
      token.texto.toLocaleLowerCase("es-PE") === candidata.palabra.toLocaleLowerCase("es-PE")
    )) return [];
    if (candidatos.length > 1) {
      return [{ ...token, tipo: "ambiguo", candidatos, estado: "pendiente" }];
    }
    const candidata = candidatos[0];
    return [{
      ...token,
      tipo: candidata.lleva_tilde ? "tilde-faltante" : "tilde-de-mas",
      candidatos,
      estado: "pendiente"
    }];
  });
}

/* 2026-12-02: la revisión con IA se quitó por decisión del usuario.
   Antes, la revisión llamaba a la Edge Function revisar-nota (Gemini y
   luego Groq) y validaba sus hallazgos con validarHallazgosIA_M5. Ahora
   la revisión usa SOLO el banco local (detectarHallazgosM5) y la
   calificación de la nota la hacen las docentes en el panel docente. */

function claveHallazgoM5(hallazgo) {
  return `${hallazgo.campo}:${hallazgo.texto.toLocaleLowerCase("es-PE")}:${hallazgo.ocurrencia}`;
}

function combinarHallazgosM5(locales, remotos, anteriores = []) {
  const resultado = [...locales];
  for (const hallazgo of remotos) {
    const duplicado = resultado.some((actual) => actual.campo === hallazgo.campo && actual.inicio === hallazgo.inicio);
    if (!duplicado) resultado.push(hallazgo);
  }
  const estadosAnteriores = new Map(anteriores
    .filter((hallazgo) => hallazgo.estado !== "pendiente")
    .map((hallazgo) => [claveHallazgoM5(hallazgo), hallazgo]));
  return resultado
    .map((hallazgo) => {
      const anterior = estadosAnteriores.get(claveHallazgoM5(hallazgo));
      return anterior ? { ...hallazgo, estado: anterior.estado, notaIgnorado: anterior.notaIgnorado } : hallazgo;
    })
    .sort((a, b) => (a.campo === b.campo ? a.inicio - b.inicio : a.campo === "titulo" ? -1 : 1));
}

function contarPalabrasCuerpoM5() {
  return state.m5Cuerpo.match(/\p{L}+/gu)?.length || 0;
}

/* Duodécima tanda (2026-12-01): clasificar por la tilde escrita las
   palabras que NO están en el banco vigilado. La tilde escrita marca la
   sílaba tónica, así que la clase se deduce contando los núcleos vocálicos
   que hay después de la vocal tildada: 0 = aguda, 1 = grave,
   2 = esdrújula, 3 o más = sobreesdrújula (no cuenta para el requisito).
   Solo se usa cuando el banco no reconoce la palabra exacta; las palabras
   del banco siguen mandando, y una palabra sin tilde escrita nunca cuenta,
   porque sin tilde no se puede saber dónde cae la fuerza. */
function clasePorTildeEscrita(palabra) {
  const texto = String(palabra || "").toLocaleLowerCase("es-PE");
  const indiceTilde = [...texto].findIndex((caracter) => "áéíóú".includes(caracter));
  if (indiceTilde < 0) return null;
  const esVocal = (caracter) => "aeiouáéíóúü".includes(caracter);
  const esDebil = (caracter) => "iuíúü".includes(caracter);
  const esFuerte = (caracter) => "aeoáéó".includes(caracter);
  /* ¿La vocal siguiente forma diptongo con la anterior? Una vocal débil
     tildada (í, ú) rompe el diptongo con una fuerte siguiente (púa, río);
     dos fuertes seguidas siempre son hiato; en los demás casos
     (débil+fuerte, fuerte+débil, débil+débil) es un solo núcleo. */
  const formaDiptongo = (anterior, actual, anteriorTildada) => {
    if (anteriorTildada && esDebil(anterior) && esFuerte(actual)) return false;
    if (esFuerte(anterior) && esFuerte(actual)) return false;
    return true;
  };
  let nucleosDespues = 0;
  let vocalAnterior = texto[indiceTilde];
  let anteriorTildada = true;
  for (let i = indiceTilde + 1; i < texto.length; i += 1) {
    const caracter = texto[i];
    if (caracter === "h") continue; // la h no rompe el diptongo
    if (!esVocal(caracter)) { vocalAnterior = ""; anteriorTildada = false; continue; }
    if (vocalAnterior && formaDiptongo(vocalAnterior, caracter, anteriorTildada)) {
      vocalAnterior = caracter; anteriorTildada = false; continue;
    }
    nucleosDespues += 1;
    vocalAnterior = caracter; anteriorTildada = false;
  }
  if (nucleosDespues === 0) return "aguda";
  if (nucleosDespues === 1) return "grave";
  if (nucleosDespues === 2) return "esdrújula";
  return "sobreesdrújula";
}

function contarRequisitosNotaM5() {
  const indice = indiceVigiladas();
  const conteos = { aguda: 0, grave: 0, esdrújula: 0 };
  for (const token of palabrasNotaM5()) {
    const candidatas = (indice.get(sinTildes(token.texto).toLocaleLowerCase("es-PE")) || [])
      .filter((item) => item.palabra.toLocaleLowerCase("es-PE") === token.texto.toLocaleLowerCase("es-PE"));
    if (candidatas.length) {
      for (const candidata of candidatas) {
        // P7 (segunda revisión 2026-12-01): aguda y grave también deben llevar
        // tilde para contar; antes bastaba "colegio"/"ciudad" sin tilde y la
        // nota se podía publicar sin ninguna tilde. Solo la esdrújula lo exigía.
        if ((candidata.clase === "aguda" || candidata.clase === "grave" || candidata.clase === "esdrújula")
          && candidata.lleva_tilde) conteos[candidata.clase] += 1;
      }
      continue;
    }
    // Duodécima tanda: la palabra lleva tilde escrita pero no está en el
    // banco (p. ej. "marcó", "paró"). La tilde marca la tónica, así que su
    // clase se deduce por la regla y cuenta igual que una del banco.
    const clase = clasePorTildeEscrita(token.texto);
    if (clase && Object.hasOwn(conteos, clase)) conteos[clase] += 1;
  }
  return conteos;
}

function requisitosNotaListos() {
  // Se necesitan 2 palabras de cada tipo (aguda, grave y esdrújula).
  const conteos = contarRequisitosNotaM5();
  return conteos.aguda >= 2 && conteos.grave >= 2 && conteos.esdrújula >= 2;
}

function notaBaseLista() {
  // 15.3: destinatario y propósito son obligatorios (ya no son solo una
  // guía); publicar exige destinatario, propósito, título y 25-50 palabras.
  const cantidad = contarPalabrasCuerpoM5();
  return Boolean((state.m5Destinatario || "").trim() && (state.m5Proposito || "").trim() && state.m5Titulo.trim() && cantidad >= 25 && cantidad <= 50);
}

function puedePublicarM5() {
  // 15.2: ya no hay pagina de revision ni casillas; publicar solo exige
  // titulo y entre 25 y 50 palabras. La revision la hace una docente.
  return notaBaseLista();
}

function markupRequisitosNotaM5() {
  const conteos = contarRequisitosNotaM5();
  return `<div class="m5-counter-grid" aria-label="Requisitos de tildación">
    ${[
      ["aguda", "Agudas con tilde"],
      ["grave", "Graves con tilde"],
      ["esdrújula", "Esdrújulas con tilde"]
    ].map(([clase, texto]) => `<div class="m5-counter${conteos[clase] >= 2 ? " is-met" : ""}" aria-live="polite">
      ${conteos[clase] >= 2 ? "✓" : "○"} ${texto}: ${conteos[clase]}/2
    </div>`).join("")}
  </div>`;
}

function markupChecklistM5() {
  // 15.2: ya no hay casillas (la revision la hace una docente). Solo queda
  // el requisito y la aclaracion de que la nota se envia a revision.
  return `<fieldset class="m5-panel">
    <legend class="m5-field-label">Para publicar</legend>
    <p class="m5-line-count">Necesitas: destinatario, propósito, título y 25 a 50 palabras. Al publicar, tu nota se envía para que una docente la revise y le ponga puntos.</p>
    <p class="m5-line-count">Procura tener 1 aguda con tilde, 1 grave con tilde, 1 esdrújula y 1 sobreesdrújula.</p>
  </fieldset>`;
}

function enlazarChecklistM5() {
  stage.querySelectorAll("[data-m5-check]").forEach((casilla) => {
    casilla.addEventListener("change", () => {
      state.m5Checks[casilla.dataset.m5Check] = casilla.checked;
      guardarBorradorM5();
      actualizarBarraParaMision();
    });
  });
}

function enlazarCamposNotaM5() {
  const destinatario = stage.querySelector("#m5-recipient");
  const destinatarioCustom = stage.querySelector("#m5-recipient-custom");
  const proposito = stage.querySelector("#m5-purpose");
  const propositoCustom = stage.querySelector("#m5-purpose-custom");
  const titulo = stage.querySelector("#m5-title");
  const cuerpo = stage.querySelector("#m5-body");
  const actualizar = () => {
    if (destinatario) {
      if (destinatario.value === "__personalizado__") {
        if (destinatarioCustom) destinatarioCustom.hidden = false;
        state.m5Destinatario = destinatarioCustom ? destinatarioCustom.value.trim() : "";
      } else {
        if (destinatarioCustom) destinatarioCustom.hidden = true;
        state.m5Destinatario = destinatario.value;
      }
    }
    if (proposito) {
      if (proposito.value === "__personalizado__") {
        if (propositoCustom) propositoCustom.hidden = false;
        state.m5Proposito = propositoCustom ? propositoCustom.value.trim() : "";
      } else {
        if (propositoCustom) propositoCustom.hidden = true;
        state.m5Proposito = proposito.value;
      }
    }
    state.m5Titulo = titulo.value;
    state.m5Cuerpo = cuerpo.value;
    guardarBorradorM5();
    actualizarContadoresM5();
    actualizarBarraParaMision();
  };
  [destinatario, destinatarioCustom, proposito, propositoCustom, titulo, cuerpo].filter(Boolean).forEach((campo) => {
    campo.addEventListener("input", actualizar);
    campo.addEventListener("change", actualizar);
  });
}

function actualizarContadoresM5() {
  const contenedor = stage.querySelector("#m5-counters");
  if (contenedor) contenedor.innerHTML = markupRequisitosNotaM5();
  const contadorPalabras = stage.querySelector("#m5-line-count");
  if (contadorPalabras) {
    const cantidad = contarPalabrasCuerpoM5();
    // Sin reponer los paneles quitados: la línea del contador avisa
    // Qué clase falta para poder publicar (2 de cada tipo). Se actualiza
    // en vivo mientras se escribe.
    const conteos = contarRequisitosNotaM5();
    // Catorceava tanda: el aviso nombra solo los campos que faltan
    // (antes decía los tres aunque solo faltara el título).
    const faltantesBase = [
      (state.m5Destinatario || "").trim() ? "" : "el destinatario",
      (state.m5Proposito || "").trim() ? "" : "el propósito",
      state.m5Titulo.trim() ? "" : "el título"
    ].filter(Boolean);
    const textoBase = faltantesBase.length
      ? `Completa ${faltantesBase.length > 1 ? `${faltantesBase.slice(0, -1).join(", ")} y ${faltantesBase[faltantesBase.length - 1]}` : faltantesBase[0]}`
      : (cantidad > 50 ? `Te pasaste por ${cantidad - 50} ${cantidad - 50 === 1 ? "palabra" : "palabras"}`
        : cantidad >= 25 ? "Lista para publicar"
        : `Te faltan ${25 - cantidad} ${25 - cantidad === 1 ? "palabra" : "palabras"}`);
    stage.querySelectorAll("[data-m5-count]").forEach((el) => {
      const n = conteos[el.dataset.m5Count];
      el.textContent = `${n}/2${n >= 2 ? " ✓" : ""}`;
      el.classList.toggle("is-met", n >= 2);
    });
    contadorPalabras.textContent = `${cantidad} / 50 palabras${cantidad >= 25 && cantidad <= 50 ? " ✓" : ""} · ${textoBase}`;
  }
}

function markupFormularioM5() {
  const destinatarios = ["Un compañero de aula", "La directora", "Las familias"];
  const propositos = ["Informar", "Invitar", "Agradecer", "Tema libre"];
  const esDestPersonalizado = Boolean(state.m5Destinatario) && !destinatarios.includes(state.m5Destinatario);
  const esPropPersonalizado = Boolean(state.m5Proposito) && !propositos.includes(state.m5Proposito);
  return `<section class="m5-panel m5-fields">
    <h2>Redacta tu nota</h2>
    <div class="m5-recipient-purpose">
      <div><label for="m5-recipient">¿A quién escribes?</label>
        <select id="m5-recipient"><option value="">Elige destinatario</option>${destinatarios.map((opcion) => `<option ${state.m5Destinatario === opcion ? "selected" : ""}>${opcion}</option>`).join("")}<option value="__personalizado__"${esDestPersonalizado ? " selected" : ""}>Personalizado…</option></select>
        <input id="m5-recipient-custom" class="m5-recipient-custom" type="text" maxlength="60" placeholder="Escribe el destinatario…" value="${esDestPersonalizado ? escaparHTML(state.m5Destinatario) : ""}"${esDestPersonalizado ? "" : " hidden"}>
      </div>
      <div><label for="m5-purpose">¿Para qué escribes?</label>
        <select id="m5-purpose"><option value="">Elige propósito</option>${propositos.map((opcion) => `<option ${state.m5Proposito === opcion ? "selected" : ""}>${opcion}</option>`).join("")}<option value="__personalizado__"${esPropPersonalizado ? " selected" : ""}>Personalizado…</option></select>
        <input id="m5-purpose-custom" class="m5-recipient-custom" type="text" maxlength="60" placeholder="Escribe el propósito…" value="${esPropPersonalizado ? escaparHTML(state.m5Proposito) : ""}"${esPropPersonalizado ? "" : " hidden"}>
      </div>
    </div>
    <p class="m5-consigna">ELIGE de forma libre el TEMA DE TU ESCRITO</p>
    <div><label for="m5-title">Título de la nota</label><input id="m5-title" maxlength="100" value="${escaparHTML(state.m5Titulo)}" placeholder="Escribe un titular claro"></div>
    <div><label for="m5-body">Nota o crónica breve · 25 a 50 palabras</label>
      <textarea id="m5-body" spellcheck="false" maxlength="1600" aria-describedby="m5-line-count m5-privacy">${escaparHTML(state.m5Cuerpo)}</textarea>
      <p id="m5-line-count" class="m5-line-count"></p>
    </div>
  </section>`;
}

function renderizarBorradorM5() {
  stage.innerHTML = `<section class="mission-card sticker m5-card">
    ${m5CabeceraMarkup("Escribe y publica una nota propia.")}
    <p class="m4-intro">Elige a quién le escribes y qué quieres lograr. Cuando publiques, una docente revisará tu nota y le pondrá puntos.</p>
    <div class="m5-layout">
      ${markupFormularioM5()}
      <div class="m5-fields">
        
        ${markupChecklistM5()}
      </div>
    </div>
  </section>`;
  enlazarCamposNotaM5();
  enlazarChecklistM5();
  actualizarContadoresM5();
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender("mision5:write");
}

function m5CabeceraMarkup(etiqueta) {
  return `<header class="mission-heading">
    <div><p class="kicker">Página 5 · Tu nota</p><h1 tabindex="-1">Tu nota</h1>
    <p class="m5-heading-label">${escaparHTML(etiqueta)}</p></div>
    <span class="page-sticker">5 / ${MISIONES.length}</span>
  </header>`;
}

async function revisarNotaM5() {
  // 15.2: SIN USO. La pagina de revision se quito (la revision la hace una
  // docente en el panel). Se publica directo desde el borrador. Se deja la
  // funcion para no romper referencias; nada la llama ya.
  // Décima tanda: se puede revisar sin la base completa; la pantalla de
  // revisión lista lo que falta. Publicar sigue exigiendo todo.
  if (state.m5Revisando) return;
  const firmaAlIniciar = firmaNotaM5();
  const hallazgosAnteriores = state.m5Hallazgos;
  state.m5Revisando = true;
  state.m5RevisionAviso = "";
  const estado = stage.querySelector("#m5-review-launch-status");
  if (estado) {
    estado.hidden = false;
    estado.textContent = "Revisando tu borrador…";
  }
  actualizarBarraParaMision();
  /* 2026-12-02: la IA se quitó por decisión del usuario. La revisión
     usa SOLO el banco local de palabras vigiladas (detectarHallazgosM5);
     la calificación de la nota la hacen las docentes en el panel docente. */
  state.m5RevisionMotor = "banco local";
  state.m5RevisionAviso = "";
  state.m5Revisando = false;
  if (state.misionActual !== "mision5" || state.m5Fase !== "redactar" || firmaNotaM5() !== firmaAlIniciar) {
    const estadoActual = state.misionActual === "mision5" ? stage.querySelector("#m5-review-launch-status") : null;
    if (estadoActual) {
      estadoActual.hidden = false;
      estadoActual.textContent = "El borrador cambió durante la revisión. Vuelve a revisar la versión actualizada.";
    }
    actualizarBarraParaMision();
    return;
  }
  state.m5Fase = "revisar";
  resetearRevisionM5();
  state.m5Hallazgos = combinarHallazgosM5(detectarHallazgosM5(), [], hallazgosAnteriores);
  if (state.m5Hallazgos.every((hallazgo) => hallazgo.estado !== "pendiente")) {
    state.m5TextoRevisado = firmaNotaM5();
  }
  state.m5HallazgoIndex = buscarHallazgoPendienteM5(0);
  guardarBorradorM5();
  renderizarRevisionM5();
}

function buscarHallazgoPendienteM5(desde) {
  const cantidad = state.m5Hallazgos.length;
  for (let desplazamiento = 0; desplazamiento < cantidad; desplazamiento += 1) {
    const indice = (desde + desplazamiento) % cantidad;
    if (state.m5Hallazgos[indice].estado === "pendiente") return indice;
  }
  return -1;
}

function hallazgoM5Actual() {
  return state.m5Hallazgos[state.m5HallazgoIndex] || null;
}

function candidatoM5Actual(hallazgo = hallazgoM5Actual()) {
  return hallazgo?.candidatos[state.m5CandidatoIndex] || hallazgo?.candidatos[0] || null;
}

function avanzarHallazgoM5() {
  const siguiente = buscarHallazgoPendienteM5(state.m5HallazgoIndex + 1);
  state.m5HallazgoIndex = siguiente;
  state.m5CandidatoIndex = 0;
  state.m5Tonica = null;
  state.m5Terminacion = "";
  state.m5Tilde = null;
  if (siguiente < 0) {
    state.m5TextoRevisado = firmaNotaM5();
  }
  renderizarRevisionM5();
}

function marcarHallazgoRevisadoM5() {
  const hallazgo = hallazgoM5Actual();
  if (!hallazgo) return;
  hallazgo.estado = "resuelto";
  state.m5Feedback = "Revisada. Si la corregiste en tu nota, el cambio ya quedó guardado.";
  avanzarHallazgoM5();
}

function ignorarHallazgoM5() {
  const hallazgo = hallazgoM5Actual();
  if (!hallazgo) return;
  hallazgo.estado = "ignorado";
  hallazgo.notaIgnorado = true;
  state.m5Feedback = "Anotado. La palabra queda en tu texto; no haremos ningún cambio.";
  avanzarHallazgoM5();
}

// Sin separación en sílabas: la IA partía mal las palabras (p. ej.,
// "aleatoria" en "ri-a" en vez de "ria") y el ejercicio guiado se
// apoyaba en esa separación. Ahora solo se pide revisar la palabra.
function markupPasoHallazgoM5(hallazgo) {
  const candidata = candidatoM5Actual(hallazgo);
  if (!candidata) return "";
  const tipo = hallazgo.tipo === "ambiguo" ? "puede escribirse de varias formas"
    : hallazgo.tipo === "tilde-faltante" ? "posible tilde faltante"
    : "posible tilde de más";
  return `<section class="m5-step-card"><h3>Revisa esta posible palabra incorrecta o mal escrita</h3>
    <p>«${escaparHTML(hallazgo.texto)}» · ${tipo}. Léela en tu nota: si está mal escrita o le falta o le sobra una tilde, corrígela ahí mismo. Cuando esté bien, pulsa "Ya la revisé".</p>
    <div class="m5-step-options">
      <button class="button button-primary" type="button" id="m5-reviewed">Ya la revisé</button>
    </div></section>`;
}

function markupNavegacionHallazgosM5() {
  return `<nav class="m5-finding-nav" aria-label="Hallazgos del corrector">
    ${state.m5Hallazgos.map((hallazgo, indice) => `<button class="button${indice === state.m5HallazgoIndex ? " is-current" : ""}" type="button" data-m5-finding="${indice}" aria-label="Hallazgo ${indice + 1}: ${hallazgo.estado}" ${hallazgo.estado !== "pendiente" ? "disabled" : ""}>
      ${indice + 1}. ${escaparHTML(hallazgo.texto)}${hallazgo.estado === "resuelto" ? " ✓" : hallazgo.estado === "ignorado" ? " ↷" : ""}
    </button>`).join("")}
  </nav>`;
}

function hallazgoParaTokenM5(token) {
  return state.m5Hallazgos.find((hallazgo) =>
    hallazgo.campo === token.campo && hallazgo.inicio === token.inicio
  );
}

function coincidenciasExactasNotaM5() {
  const indice = indiceVigiladas();
  return palabrasNotaM5().flatMap((token) => {
    const base = sinTildes(token.texto).toLocaleLowerCase("es-PE");
    const candidata = (indice.get(base) || []).find((item) =>
      item.palabra.toLocaleLowerCase("es-PE") === token.texto.toLocaleLowerCase("es-PE")
    );
    return candidata ? [{ ...token, candidata }] : [];
  });
}

function markupEvidenciaM5() {
  const indice = indiceVigiladas();
  const palabras = palabrasNotaM5().flatMap((token) => {
    const hallazgo = hallazgoParaTokenM5(token);
    const base = sinTildes(token.texto).toLocaleLowerCase("es-PE");
    const candidata = (indice.get(base) || []).find((item) =>
      item.palabra.toLocaleLowerCase("es-PE") === token.texto.toLocaleLowerCase("es-PE")
    ) || hallazgo?.candidatos.find((item) =>
      item.palabra.toLocaleLowerCase("es-PE") === token.texto.toLocaleLowerCase("es-PE")
    ) || hallazgo?.candidatos[0];
    if (!hallazgo && !candidata) return [];
    const clase = hallazgo?.estado === "pendiente"
      ? "is-pending"
      : hallazgo?.estado === "ignorado"
        ? "is-ignored"
        : "";
    const detalle = hallazgo?.estado === "pendiente"
      ? hallazgo.tipo === "ambiguo"
        ? "Confirma qué palabra querías escribir."
        : hallazgo.tipo === "tilde-faltante"
          ? "Posible tilde faltante; decide con las pistas."
          : "Posible tilde de más; decide con las pistas."
      : hallazgo?.estado === "ignorado"
        ? "Sugerencia omitida; queda a tu criterio."
        : candidata
          ? `${claseBonita(candidata.clase)} · ${candidata.lleva_tilde ? "lleva" : "no lleva"} tilde`
          : "Palabra revisada.";
    return [{ texto: token.texto, campo: token.campo, detalle, clase }];
  });
  const palabrasUnicas = [...new Map(palabras.map((palabra) => [
    `${palabra.campo}:${palabra.texto.toLocaleLowerCase("es-PE")}:${palabra.clase}`,
    palabra
  ])).values()];
  const coincidencias = coincidenciasExactasNotaM5().length;
  // P8 (segunda revisión): con 0 palabras en coral el panel seguía
  // diciendo "revisa las palabras en coral", aunque no hubiera ninguna.
  const pendientesM5 = state.m5Hallazgos.filter((item) => item.estado === "pendiente").length;
  const resumen = coincidencias
    ? pendientesM5
      ? `Banco local: ${coincidencias} palabras reconocidas · revisa las palabras en coral.`
      : `Banco local: ${coincidencias} palabras reconocidas · no hay palabras en coral.`
    : "Sin coincidencias en el banco local; eso no significa que estén mal.";
  return `<section class="m5-evidence" aria-label="Palabras identificadas en tu nota">
    <details class="m5-engine-info">
      <summary aria-label="Información del motor de revisión" title="Información del motor de revisión">?</summary>
      <div class="m5-engine-message">
        <strong>Motor usado: ${escaparHTML(state.m5RevisionMotor)}.</strong>
        <p>${escaparHTML(state.m5RevisionAviso || "La revisión usa solo el banco local de palabras vigiladas. Las sugerencias deben comprobarse.")}</p>
      </div>
    </details>
    <h3>Palabras detectadas</h3>
    <p class="m5-evidence-legend">Verde: reconocida · Coral: revisa · Beige: omitida</p>
    <p class="m5-review-status">${escaparHTML(resumen)}</p>
    ${palabrasUnicas.length ? `<ul class="m5-evidence-list">${palabrasUnicas.map((palabra) => {
      const etiqueta = palabra.clase === "is-pending" ? "revisar" : palabra.clase === "is-ignored" ? "omitida" : palabra.detalle.split(" · ")[0];
      return `<li class="${palabra.clase}" title="${palabra.campo === "titulo" ? "Titular" : "Nota"} · ${escaparHTML(palabra.detalle)}">
      <mark class="m5-evidence-mark${palabra.clase === "is-pending" ? " is-pending" : palabra.clase === "is-ignored" ? " is-ignored" : ""}">${escaparHTML(palabra.texto)}</mark>
      <span>${escaparHTML(etiqueta)}</span>
    </li>`;}).join("")}</ul>` : ""}
  </section>`;
}

function renderizarRevisionM5() {
  const hallazgo = hallazgoM5Actual();
  // Confirmación de revisión terminada: antes la revisión acababa en
  // silencio y no se sabía si ya se podía publicar. "Coral" son los
  // hallazgos pendientes de decidir.
  const pendientesM5 = state.m5Hallazgos.filter((item) => item.estado === "pendiente").length;
  const palabrasM5 = contarPalabrasCuerpoM5();
  const avisoPalabrasM5 = palabrasM5 < 25
    ? ` Te faltan ${25 - palabrasM5} ${25 - palabrasM5 === 1 ? "palabra" : "palabras"} para el mínimo.`
    : palabrasM5 > 50
    ? ` Te pasaste por ${palabrasM5 - 50} ${palabrasM5 - 50 === 1 ? "palabra" : "palabras"} del máximo.`
    : "";
  // Décima tanda: la revisión también nombra lo que falta de la base
  // (título, destinatario, propósito y clases con tilde), porque ahora
  // se puede llegar aquí sin la base completa.
  const faltantesM5 = [];
  if (!state.m5Titulo.trim()) faltantesM5.push("el título");
  const avisoFaltantesM5 = faltantesM5.length
    ? ` Te falta: ${faltantesM5.join(", ")}.`
    : "";
  const mensajeRevisionM5 = state.m5Fase === "revisar"
    ? `<p class="m5-review-status">${pendientesM5
      ? `Revisión terminada: tienes ${pendientesM5} ${pendientesM5 === 1 ? "palabra" : "palabras"} en coral para revisar antes de publicar.${avisoPalabrasM5}${avisoFaltantesM5}`
      : `Revisión terminada: no hay palabras en coral. Revisa las verdes, marca las dos casillas y publica tu nota.${avisoPalabrasM5}${avisoFaltantesM5}`}</p>`
    : "";
  stage.innerHTML = `<section class="mission-card sticker m5-card m5-review-card">
    ${m5CabeceraMarkup("El corrector pregunta; tú decides y editas.")}
    <div class="m5-review-layout">
      <section class="m5-panel">
        <div class="m5-editor-area">
          <h2>Tú decides qué cambiar</h2>
          <div class="m5-fields">
            <label for="m5-title">Título · puedes editarlo aquí</label><input id="m5-title" maxlength="100" value="${escaparHTML(state.m5Titulo)}">
            <label for="m5-body">Nota · puedes editarla aquí</label><textarea id="m5-body" spellcheck="false" maxlength="1600">${escaparHTML(state.m5Cuerpo)}</textarea>
          </div>
        </div>
        <div id="m5-current-finding" ${state.m5Fase !== "revisar" ? "hidden" : ""}>
        ${state.m5Hallazgos.length ? markupNavegacionHallazgosM5() : ""}
        ${hallazgo ? `<p>Revisa <span class="m5-token">${escaparHTML(hallazgo.texto)}</span>
          · ${hallazgo.tipo === "ambiguo" ? "posible palabra ambigua" : hallazgo.tipo === "tilde-faltante" ? "posible tilde faltante" : "posible tilde de más"}.</p>
          ${markupPasoHallazgoM5(hallazgo)}
          ${state.m5Feedback ? `<p class="m5-step-feedback">${escaparHTML(state.m5Feedback)}</p>` : ""}
          <div class="m5-word-actions">
            <button class="m5-ignore-link" id="m5-ignore" type="button">Omitir esta sugerencia</button>
          </div>`
          : ""}
        ${mensajeRevisionM5}
        </div>
        <p id="m5-review-stale" class="m5-review-status" hidden></p>
      </section>
      <div id="m5-evidence-area">
        ${markupEvidenciaM5()}
      </div>
      <aside class="m5-fields m5-review-sidebar">
        ${markupChecklistM5()}
        
      </aside>
    </div>
  </section>`;
  enlazarCamposNotaM5();
  enlazarChecklistM5();
  actualizarContadoresM5();
  stage.querySelector("#m5-ignore")?.addEventListener("click", ignorarHallazgoM5);
  stage.querySelector("#m5-reviewed")?.addEventListener("click", marcarHallazgoRevisadoM5);
  stage.querySelectorAll("[data-m5-finding]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.m5HallazgoIndex = Number(boton.dataset.m5Finding);
      state.m5CandidatoIndex = 0;
      state.m5Feedback = "";
      renderizarRevisionM5();
    });
  });

  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender(`mision5:review:${state.m5HallazgoIndex}:${state.m5Paso}`);
}

/* --- Notas a Supabase + panel docente + tabla de misiones (2026-12-02) ---
   Al publicar, la nota y el puntaje total de misiones se envían a Supabase
   para que las docentes los revisen y califiquen en el panel docente
   (panel/) y se vean en la tabla de misiones
   (puntos/). Es INDEPENDIENTE de Arena: su tabla arena_scores
   y sus puntos no se tocan. Nada de esto bloquea la publicación: la nota
   local ya quedó guardada antes de enviar, y cualquier fallo de red solo
   se registra en consola. */
let clienteSupabaseM5 = null;
function obtenerClienteSupabaseM5() {
  if (clienteSupabaseM5) return clienteSupabaseM5;
  try {
    if (!window.supabase || !window.supabase.createClient) return null;
    const configuracion = window.LATILDE_SUPABASE;
    if (!configuracion?.url || !configuracion?.anonKey) return null;
    clienteSupabaseM5 = window.supabase.createClient(configuracion.url, configuracion.anonKey);
    return clienteSupabaseM5;
  } catch (error) {
    return null;
  }
}
function firmaNotaEnviadaM5(nota) {
  const texto = [nota.titulo || "", nota.cuerpo || "", nota.destinatario || "", nota.proposito || ""].join("\n");
  let hash = 5381;
  for (let i = 0; i < texto.length; i += 1) hash = ((hash << 5) + hash + texto.charCodeAt(i)) >>> 0;
  return hash.toString(16);
}
async function enviarNotaM5ASupabase(nota, firma) {
  const cliente = obtenerClienteSupabaseM5();
  if (!cliente) { state.m5NotaEnviandoFirma = ""; return; }
  try {
    const { data, error } = await cliente.from("notas_m5").insert({
      player_id: state.perfilId || "",
      player_name: (state.nombre || "").trim() || "Editor/a",
      titulo: nota.titulo,
      cuerpo: nota.cuerpo,
      destinatario: nota.destinatario,
      proposito: nota.proposito,
      puntos: null,
      revisado: false
    }).select("id").single();
    if (error) throw error;
    state.m5NotaEnviadaFirma = firma;
    state.m5NotaEnviandoFirma = "";
    const perfil = perfilActual();
    if (perfil?.textos?.notaPublicada) {
      perfil.textos.notaPublicada.enviadaFirma = firma;
      if (data?.id) perfil.textos.notaPublicada.supabaseId = data.id;
      guardarProgreso();
    }
  } catch (error) {
    state.m5NotaEnviandoFirma = "";
    console.warn("No se pudo enviar la nota a Supabase (la nota local quedó guardada):", error);
  }
}
async function enviarPuntajeMisionesASupabase() {
  const cliente = obtenerClienteSupabaseM5();
  if (!cliente) return;
  const nombre = (state.nombre || "").trim();
  if (!nombre) return;
  const puntos = Number(state.puntaje) || 0;
  try {
    const { data: existente, error: errorLectura } = await cliente.from("puntajes_misiones")
      .select("puntos").eq("player_name", nombre).maybeSingle();
    if (errorLectura) throw errorLectura;
    if (existente && Number(existente.puntos) >= puntos) return; // nunca bajar el puntaje
    const { error } = await cliente.from("puntajes_misiones").upsert({
      player_name: nombre,
      puntos,
      updated_at: new Date().toISOString()
    }, { onConflict: "player_name" });
    if (error) throw error;
  } catch (error) {
    console.warn("No se pudo enviar el puntaje de misiones a Supabase:", error);
  }
}

function publicarNotaM5() {
  if (!puedePublicarM5()) return;
  const perfil = perfilActual();
  if (!perfil) return;
  perfil.textos = perfil.textos && typeof perfil.textos === "object" ? perfil.textos : {};
  perfil.textos.notaPublicada = {
    destinatario: state.m5Destinatario || "tu comunidad",
    proposito: state.m5Proposito || "Tema libre",
    titulo: state.m5Titulo.trim(),
    cuerpo: state.m5Cuerpo.trim(),
    fecha: new Date().toISOString()
  };
  delete perfil.textos.notaEnEdicion;
  state.m5Fase = "publicada";
  state.misionesCompletadas = [...new Set([...state.misionesCompletadas, "mision5"])];
  registrarCierreSiCompleto();
  guardarProgreso();
  // Enviar a Supabase (no bloquea; la nota local ya quedó guardada). Si
  // esta misma versión ya se envió, no se duplica; si se editó, es una
  // versión nueva y se envía como otra fila.
  const firmaNota = firmaNotaEnviadaM5(perfil.textos.notaPublicada);
  if (state.m5NotaEnviadaFirma !== firmaNota && state.m5NotaEnviandoFirma !== firmaNota) {
    state.m5NotaEnviandoFirma = firmaNota;
    enviarNotaM5ASupabase(perfil.textos.notaPublicada, firmaNota);
  }
  enviarPuntajeMisionesASupabase();
  renderizarPublicacionM5();
}

function markupNotaPublicadaM5(nota, clase = "") {
  if (!nota) return "";
  return `<article class="m5-note-paper m5-published-note ${clase}">
    <header class="m5-note-masthead"><span>LA TILDE · NOTA ESCOLAR</span><span>${escaparHTML(fechaVisible(nota.fecha))}</span></header>
    <p><strong>Para:</strong> ${escaparHTML(nota.destinatario)} · <strong>Propósito:</strong> ${escaparHTML(nota.proposito.toLocaleLowerCase("es-PE"))}</p>
    <h2>${escaparHTML(nota.titulo)}</h2>
    <p class="m5-note-body">${escaparHTML(nota.cuerpo)}</p>
    <footer class="m5-note-masthead"><span>Credencial de prensa · ${escaparHTML(state.nombre)}</span><span>LA TILDE ★</span></footer>
  </article>`;
}

function renderizarPublicacionM5() {
  const perfil = perfilActual();
  const nota = perfil?.textos?.notaPublicada;
  stage.innerHTML = `<section class="mission-card sticker m5-card">
    ${m5CabeceraMarkup("Nota publicada en la edición escolar.")}

    ${markupNotaPublicadaM5(nota, "m5-report-note")}
    <div class="button-row">
      <button class="button" id="m5-edit-published" type="button">Volver a editar</button>
      <button class="button button-yellow" id="m5-report" type="button">Ver informe del editor</button>
    </div>
  </section>`;
  stage.querySelector("#m5-report").addEventListener("click", () => {
    state.m5Fase = "informe";
    renderizarInforme();
  });
  stage.querySelector("#m5-edit-published").addEventListener("click", () => {
    state.m5Fase = "redactar";
    state.misionesCompletadas = state.misionesCompletadas.filter((id) => id !== "mision5");
    state.m5Checks = { destinatario: false, proposito: false };
    const perfil = perfilActual();
    if (perfil?.textos) perfil.textos.notaEnEdicion = true;
    guardarBorradorM5();
    guardarProgreso();
    renderizarBorradorM5();
  });
  actualizarCabecera();
  document.querySelector("#action-bar").hidden = true;
  terminarRender("mision5:published");
  // Catorceava tanda: al venir de la revisión (pantalla alta y con scroll),
  // la nota se pintaba desplazada y se veía cortada; se vuelve arriba.
  document.querySelector("#stage").scrollTop = 0;
}

function renderizarMision5() {
  if (state.m5Fase === "publicada" || state.m5Fase === "informe") {
    renderizarPublicacionM5();
  } else if (state.m5Fase === "revisar") {
    renderizarRevisionM5();
  } else {
    renderizarBorradorM5();
  }
}

/* 8. Misiones 5, informe final y resumen histórico */
function renderizarProximamente() {
  const mision = MISIONES[indiceMision()];
  stage.innerHTML = `
    <section class="mission-end sticker">
      <p class="kicker">Página ${indiceMision() + 1} · ${escaparHTML(mision.titulo)}</p>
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
  const lista = `<ul class="history-list">${historial.map((edicion) => {
    const errores = Object.entries(edicion.erroresPorClase || {})
      .map(([clase, total]) => `${claseBonita(clase)}: ${Number(total) || 0}`)
      .join(" · ");
    return `<li class="history-item"><strong>${fechaVisible(edicion.fecha)} · ${Number(edicion.puntaje) || 0} puntos</strong><small>Errores: ${escaparHTML(errores || "Sin errores registrados")}</small></li>`;
  }).join("")}</ul>`;
  if (historial.length === 1) return lista;
  return `<details class="history-dropdown"><summary>Ver las ${historial.length} ediciones anteriores</summary>${lista}</details>`;
}

function palabrasParaPracticarM5() {
  const frecuentes = Object.entries(state.palabrasFalladas)
    .sort((a, b) => b[1] - a[1])
    .map(([base]) => {
      const entrada = window.LISTA_VIGILADA.find((item) => item.palabra.toLocaleLowerCase("es-PE") === base);
      return entrada || null;
    })
    .filter(Boolean);
  const resultado = [...frecuentes];
  for (const palabra of ["árbol", "canción", "música"]) {
    if (resultado.length >= 3) break;
    const entrada = window.LISTA_VIGILADA.find((item) => item.palabra === palabra);
    if (entrada && !resultado.some((item) => item.palabra === entrada.palabra)) resultado.push(entrada);
  }
  return resultado.slice(0, 3);
}

function markupMiniPracticaInforme() {
  const palabras = palabrasParaPracticarM5();
  const palabra = palabras[state.m5PracticaIndice];
  if (!palabra) {
    const hechas = palabrasParaPracticarM5();
    return `<section class="m5-practice m5-practice-done">
      <p class="kicker">Mini práctica · 3 de 3</p>
      <h3>¡Mini práctica completada!</h3>
      <p>¡Tres toques editoriales listos! Estas son las palabras que repasaste:</p>
      <p class="m5-practice-words">${hechas.map((entrada) => `<span class="m5-practice-chip">✓ ${escaparHTML(entrada.palabra)}</span>`).join("")}</p>
    </section>`;
  }
  return `<section class="m5-practice">
    <p class="kicker">Mini práctica · toque ${state.m5PracticaIndice + 1} de 3</p>
    <h3>¿Dónde cae la fuerza?</h3>
    <p class="m5-practice-word">${escaparHTML(sinTildes(palabra.palabra))}</p>
    <div class="m5-step-options">
      ${palabra.silabas.map((silaba, indice) => `<button class="button button-primary" type="button" data-report-tonic="${indice}" ${state.m5PracticaResuelta ? "disabled" : ""}>${escaparHTML(sinTildes(silaba))}</button>`).join("")}
    </div>
    <p class="m5-step-feedback${state.m5PracticaResuelta ? " is-good" : " is-try"}${state.m5PracticaFeedback ? "" : " m5-practice-hidden"}"${state.m5PracticaFeedback ? "" : ' aria-hidden="true"'}>${state.m5PracticaFeedback ? escaparHTML(state.m5PracticaFeedback) : ""}</p>
    <button id="report-practice-next" class="button button-yellow button-wide${state.m5PracticaResuelta ? "" : " m5-practice-hidden"}" type="button"${state.m5PracticaResuelta ? "" : ' disabled aria-hidden="true"'}>Siguiente palabra →</button>
  </section>`;
}

// Undécima tanda: al elegir una sílaba solo se actualiza el panel de
// la mini práctica (y las barras de errores), no todo el informe; así
// no se recarga toda la página con cada elección.
function actualizarMiniPracticaInforme() {
  const panel = stage.querySelector(".m5-practice");
  if (panel) panel.outerHTML = markupMiniPracticaInforme();
  const barras = stage.querySelector(".report-bars");
  if (barras) barras.outerHTML = markupBarrasInforme();
  conectarMiniPracticaInforme();
}

function conectarMiniPracticaInforme() {
  const palabra = palabrasParaPracticarM5()[state.m5PracticaIndice];
  stage.querySelectorAll("[data-report-tonic]").forEach((boton) => {
    boton.addEventListener("click", () => {
      const acierto = Number(boton.dataset.reportTonic) === palabra.tonica;
      if (acierto) {
        state.m5PracticaResuelta = true;
        state.m5PracticaFeedback = `¡Sí! ${palabra.silabas[palabra.tonica]} lleva la fuerza. ${explicaTilde(palabra)}`;
      } else {
        establecerError(palabra);
        state.m5PracticaFeedback = "Casi. Prueba otra sílaba: aquí practicamos sin apuro.";
      }
      actualizarMiniPracticaInforme();
    });
  });
  stage.querySelector("#report-practice-next")?.addEventListener("click", () => {
    state.m5PracticaIndice += 1;
    state.m5PracticaResuelta = false;
    state.m5PracticaFeedback = "";
    actualizarMiniPracticaInforme();
  });
}

function markupBarrasInforme() {
  const entradas = Object.entries(state.erroresPorClase);
  const maximo = Math.max(1, ...entradas.map(([, total]) => Number(total) || 0));
  return `<div class="report-bars" role="list" aria-label="Errores por clase">
    ${entradas.map(([clase, total]) => {
      const cantidad = Number(total) || 0;
      const ancho = cantidad ? Math.max(4, Math.round(cantidad / maximo * 100)) : 0;
      return `<div class="report-bar-row" role="listitem">
        <span>${claseBonita(clase)}</span>
        <span class="report-bar-track" role="meter" aria-label="${claseBonita(clase)}: ${cantidad} errores" aria-valuemin="0" aria-valuemax="${maximo}" aria-valuenow="${cantidad}">
          <span class="report-bar-fill" style="display:block;width:${ancho}%"></span>
        </span>
        <strong>${cantidad}</strong>
      </div>`;
    }).join("")}
  </div>`;
}

function markupLogrosInforme() {
  const logros = [
    ["📰 Nota publicada", Boolean(perfilActual()?.textos?.notaPublicada)],
    ["🎯 Cinco misiones", MISIONES.every((mision) => state.misionesCompletadas.includes(mision.id))],
    ["🔥 Racha de tres", state.mejorRacha >= 3],
    ["🧐 Revisión consciente", Boolean(perfilActual()?.textos?.notaPublicada)]
  ];
  return `<div class="m5-seal-row" aria-label="Logros editoriales">${logros.filter(([, logrado]) => logrado).map(([texto]) => `<span class="m5-seal">${texto}</span>`).join("")}</div>`;
}

function renderizarInforme() {
  state.m5Fase = "informe";
  const perfil = perfilActual();
  if (!perfil) {
    volverAPortada();
    return;
  }
  const nota = perfil.textos?.notaPublicada;
  stage.innerHTML = `
    <section class="mission-end sticker" data-screen="report">
      <p class="kicker">Cierre de edición</p>
      <h1 tabindex="-1">Informe del editor/a</h1>
      <p>Buen trabajo, ${escaparHTML(state.nombre)}. Escribiste para ${escaparHTML(nota?.destinatario || "tu comunidad")} y revisaste sin perder tu voz.</p>
      ${retroalimentacion("mision_completada", `Puntaje final: ${state.puntaje}. Los errores no restan puntos; muestran qué conviene seguir practicando.`)}
      <div class="end-score">PUNTAJE FINAL: ${state.puntaje} · MEJOR RACHA: ${state.mejorRacha}</div>
      ${markupLogrosInforme()}
      <div class="report-columns">
        <div class="report-col">
          <h2>Errores por clase</h2>
          ${markupBarrasInforme()}
          <h2>Palabras para practicar</h2>
          ${markupMiniPracticaInforme()}
        </div>
        <div class="report-col">
          <h2>Ediciones anteriores</h2>
          ${historialMarkup(perfil)}
          <h2>Nota publicada</h2>
          ${nota ? markupNotaPublicadaM5(nota, "m5-report-note") : "<p>Todavía no hay una nota publicada.</p>"}
        </div>
      </div>

      <div class="button-row profile-actions report-top-actions">
        <p class="report-credits">Creado por Valeria Rodriguez y Diana Flores</p>
        <div class="report-pills" aria-label="Puntaje, racha y menú">
          <span class="compact-score">★ <strong>${state.puntaje}</strong></span>
          <span class="compact-streak">🔥 <strong>${state.mejorRacha}</strong></span>
          <button id="report-scores" class="button report-scores-gold" type="button">Tabla de puntuaciones</button>
          <button id="report-menu-toggle" class="menu-toggle" type="button" aria-expanded="false" aria-controls="mission-menu" aria-label="Abrir menú">☰</button>
        </div>
        <button id="restart-profile" class="button button-yellow" type="button">Empezar de nuevo</button>
        <button id="report-cover" class="button button-primary" type="button">Portada</button>
      </div>
    </section>`;
  stage.querySelector("#report-menu-toggle").addEventListener("click", () => {
    document.querySelector("#menu-toggle").click();
  });
  stage.querySelector("#restart-profile").addEventListener("click", () => {
    mostrarConfirmacion({
      titulo: "¿Empezar de nuevo?",
      mensaje: "Se reiniciará el progreso, pero las ediciones anteriores se conservarán.",
      aceptar: "Sí, empezar de nuevo",
    }).then((ok) => {
      if (ok) reiniciarProgresoPerfil();
    });
  });
  stage.querySelector("#report-scores").addEventListener("click", () => {
    window.open("puntos/", "_blank", "noopener");
  });
  stage.querySelector("#report-cover").addEventListener("click", volverAPortada);
  conectarMiniPracticaInforme();
  actualizarCabecera();
  // Undécima tanda: la barra se oculta en el informe; "Portada" vive
  // arriba, en el panel junto al crédito (el botón flotante se quitó).
  document.querySelector("#action-bar").hidden = true;
  terminarRender("report");
}

/* 7. Portada, perfiles, borrado y modo demo */
function listaPerfilesMarkup(mostrarTitulo = true) {
  const perfiles = Object.entries(store.perfiles)
    .sort(([, a], [, b]) => String(b.ultimaVez).localeCompare(String(a.ultimaVez)));
  if (!perfiles.length) return "";
  return `<div class="profile-picker">
    ${mostrarTitulo ? "<h2>¿Quién edita hoy?</h2>" : ""}
    <div class="profile-list">${perfiles.map(([id, perfil]) => {
      const puntaje = Number(perfil.progreso?.puntaje) || 0;
      const iniciales = String(perfil.nombre || "?").trim().slice(0, 2).toUpperCase() || "?";
      const acento = [...String(id)].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 4;
      return `<button class="profile-card" type="button" data-profile="${escaparHTML(id)}" data-acento="${acento}">
        <span class="profile-avatar" aria-hidden="true">${escaparHTML(iniciales)}</span>
        <span class="profile-info"><strong>${escaparHTML(perfil.nombre)}</strong><span class="profile-meta"><span class="profile-points">★ ${puntaje} puntos</span> · Última vez: ${fechaVisible(perfil.ultimaVez)}</span></span>
        <span class="profile-go">Continuar <span aria-hidden="true">→</span></span>
      </button>`;
    }).join("")}</div>
  </div>`;
}

function comoFuncionaMarkup() {
  return `<ul class="how-it-works">
    <li class="how-step"><span>👀</span><span>Lee la palabra</span></li>
    <li class="how-step"><span>🧩</span><span>Decide la clase</span></li>
    <li class="how-step"><span>💡</span><span>Aprende con pistas</span></li>
    <li class="how-step"><span>📰</span><span>Publica tu nota</span></li>
  </ul>`;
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
    const iniciales = String(perfil.nombre || "?").trim().slice(0, 2).toUpperCase() || "?";
    const acento = [...String(id)].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 4;
    stage.innerHTML = `
      <section class="welcome-card sticker" data-screen="selected-profile">
        <div class="welcome-spark" aria-hidden="true">★</div>
        <div class="profile-welcome">
          <span class="profile-avatar" data-acento="${acento}" aria-hidden="true">${escaparHTML(iniciales)}</span>
          <div class="profile-welcome-info">
            <p class="kicker">Credencial de prensa</p>
            <h1 tabindex="-1">Bienvenido/a, editor/a ${escaparHTML(perfil.nombre)}</h1>
            <p class="welcome-caption"><span class="welcome-score">★ ${Number(progreso.puntaje) || 0} puntos</span> · Última vez: ${fechaVisible(perfil.ultimaVez)}</p>
          </div>
        </div>

        <button id="continue-profile" class="button button-primary button-wide profile-primary-action" type="button">${tieneProgreso ? "Continuar" : "Comenzar"} <span aria-hidden="true">→</span></button>
        <details class="profile-admin">
          <summary>Administrar perfiles y progreso</summary>
          <div class="profile-actions">
            ${tieneProgreso ? '<button id="restart-profile" class="button button-yellow" type="button">Empezar de nuevo</button>' : ""}
            <button id="new-profile-from-selected" class="button" type="button">Nuevo/a editor/a</button>
            <button id="delete-profile" class="button" type="button">Borrar mis datos</button>
            <button id="delete-all" class="button button-coral" type="button">Borrar todo</button>
          </div>
        </details>
        <p class="privacy-note">Tu progreso se guarda solo en este navegador.</p>
      </section>`;
    stage.querySelector("#continue-profile").addEventListener("click", () => {
      if (cargarPerfil(id)) {
        irA(store.perfiles[id].progreso.misionActual || "mision1");
      }
    });
    stage.querySelector("#restart-profile")?.addEventListener("click", () => {
      if (!cargarPerfil(id)) return;
      mostrarConfirmacion({
        titulo: "¿Empezar de nuevo?",
        mensaje: "Se reiniciará el progreso, pero las ediciones anteriores se conservarán.",
        aceptar: "Sí, empezar de nuevo",
      }).then((ok) => {
        if (ok) {
          reiniciarProgresoPerfil();
        } else {
          state.perfilId = "";
          state.nombre = "";
          state.misionActual = "portada";
        }
      });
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
        <div class="welcome-spark" aria-hidden="true">★</div>
        <p class="kicker">Mesa de redacción</p>
        <h1 tabindex="-1">¿Quién edita hoy?</h1>
        ${listaPerfilesMarkup(false)}
        <div class="profile-actions">
          <button id="new-profile" class="button button-coral" type="button">Nuevo/a editor/a</button>
          <button id="delete-all" class="button" type="button">Borrar todo</button>
        </div>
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
        <div class="welcome-spark" aria-hidden="true">★</div>
        <p class="kicker">Nueva edición, nuevo/a editor/a</p>
        <h1 tabindex="-1">${state.crearPerfilVisible ? "Nuevo/a editor/a" : "¿Cómo te llamas?"}</h1>
        <p class="welcome-caption">Tu credencial de prensa empieza aquí.</p>
        <form id="welcome-form" class="welcome-form">
          <label for="editor-input">Nombre y apellido de editor/a</label>
          <input id="editor-input" name="nombre" type="text" maxlength="40" autocomplete="name" placeholder="Ej.: Valeria Rodriguez" required>
          <button class="button button-primary button-wide" type="submit">Comenzar <span aria-hidden="true">→</span></button>
          </form>
          <figure class="cover-art">
            <img src="./ilustracion-redaccion.jpg" alt="Una editora o un editor en la redacción, leyendo el periódico recién impreso">
            <figcaption class="press-pass-preview">
              <span>Credencial de prensa</span>
              <strong>LA TILDE</strong>
              <small>Edición escolar · 5 páginas</small>
            </figcaption>
          </figure>
          ${(state.crearPerfilVisible || Object.keys(store.perfiles).length) ? `<div class="cover-actions">
            ${state.crearPerfilVisible ? '<button id="welcome-back" class="button" type="button">Volver a perfiles</button>' : ""}
            ${Object.keys(store.perfiles).length ? '<button id="delete-all" class="button button-coral" type="button">Borrar todo</button>' : ""}
          </div>` : ""}
        ${comoFuncionaMarkup()}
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
  if (DEMO) {
    const botonDemo = document.createElement("button");
    botonDemo.className = "button button-yellow";
    botonDemo.type = "button";
    botonDemo.textContent = "Entrar al modo demo";
    botonDemo.addEventListener("click", () => seleccionarMisionDemo("mision1"));
    const accionesPerfil = stage.querySelector(".profile-admin .profile-actions") || stage.querySelector(".welcome-card > .profile-actions");
    const accionesPortada = stage.querySelector(".welcome-card > .cover-actions");
    if (accionesPerfil) accionesPerfil.append(botonDemo);
    else if (accionesPortada) accionesPortada.append(botonDemo);
    else stage.querySelector(".privacy-note")?.before(botonDemo);
  }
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
  if (!perfil) return;
  mostrarConfirmacion({
    titulo: `¿Borrar los datos de ${perfil.nombre}?`,
    mensaje: "Esta acción no se puede deshacer.",
    aceptar: "Sí, borrar",
    peligroso: true,
  }).then((ok) => {
    if (!ok) return;
    delete store.perfiles[id];
    if (store.ultimoPerfil === id) store.ultimoPerfil = Object.keys(store.perfiles)[0] || "";
    if (state.perfilId === id) {
      state.perfilId = "";
      state.nombre = "";
    }
    state.perfilEnVista = "";
    guardarStore();
    renderizarPortada();
  });
}

function borrarPerfilActual() {
  if (state.perfilId) borrarPerfil(state.perfilId);
}

function borrarTodo() {
  mostrarConfirmacion({
    titulo: "¿Borrar todo?",
    mensaje: "Se borrarán todos los perfiles, progresos e historiales de este navegador.",
    aceptar: "Sí, borrar todo",
    peligroso: true,
  }).then((ok) => {
    if (!ok) return;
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
  });
}

function prepararDemo() {
  if (!DEMO) return;
  const select = document.querySelector("#demo-mission");
  const grupos = [...new Set(DESTINOS_DEMO.map((destino) => destino.grupo))];
  select.innerHTML = grupos.map((grupo) => `<optgroup label="${escaparHTML(grupo)}">${DESTINOS_DEMO.filter((destino) => destino.grupo === grupo).map((destino) => `<option value="${destino.valor}">${escaparHTML(destino.etiqueta)}</option>`).join("")}</optgroup>`).join("");
  select.value = destinoDemoActual();
  if (!select.value) select.value = DESTINOS_DEMO[0].valor;
  select.onchange = () => seleccionarMisionDemo(select.value);
  actualizarFlechasDemo();
}

function asegurarPerfilDemo() {
  if (!store.perfiles[DEMO_PROFILE_ID]) {
    const ahora = new Date().toISOString();
    store.perfiles[DEMO_PROFILE_ID] = {
      nombre: "Editor/a demo",
      creado: ahora,
      ultimaVez: ahora,
      progreso: crearProgresoVacio(),
      textos: {},
      historial: []
    };
    guardarStore();
  }
  return store.perfiles[DEMO_PROFILE_ID];
}

function prepararNotaDemoM5() {
  if (notaBaseLista()) return;
  state.m5Destinatario = "Un compañero de aula";
  state.m5Proposito = "Invitar";
  state.m5Titulo = "Avisos de la feria escolar";
  state.m5Cuerpo = [
    "La canción abre la mañana.",
    "El arbol dará sombra.",
    "La música suena en el patio.",
    "El árbol cuida el recreo y el pájaro canta.",
    "Publico una invitación para la comunidad."
  ].join("\n");
  guardarBorradorM5();
}

function asegurarNotaPublicadaDemoM5() {
  const perfil = perfilActual();
  if (!perfil) return;
  perfil.textos = perfil.textos && typeof perfil.textos === "object" ? perfil.textos : {};
  if (!perfil.textos.notaPublicada) {
    prepararNotaDemoM5();
    perfil.textos.notaPublicada = {
      destinatario: state.m5Destinatario,
      proposito: state.m5Proposito,
      titulo: state.m5Titulo,
      cuerpo: state.m5Cuerpo,
      fecha: new Date().toISOString()
    };
  }
  delete perfil.textos.notaEnEdicion;
  state.misionesCompletadas = [...new Set([...state.misionesCompletadas, "mision5"])];
  state.m5Fase = "publicada";
}

function seleccionarMisionDemo(idMision) {
  const [misionId, submision] = idMision.split(":");
  if (!DEMO || !MISIONES.some((mision) => mision.id === misionId)) return;
  asegurarPerfilDemo();
  if (state.perfilId !== DEMO_PROFILE_ID) cargarPerfil(DEMO_PROFILE_ID);
  const indice = indiceMision(misionId);
  state.misionesCompletadas = MISIONES.slice(0, indice).map((mision) => mision.id);
  state.palabraM1 = 0;
  state.palabraM2 = 0;
  state.misionActual = misionId;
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
  reiniciarEstadoMision3();
  if (misionId === "mision3" && ["guiado", "huecos", "construccion", "texto", "prueba", "fin"].includes(submision)) {
    state.m3Fase = submision;
    if (submision === "fin") state.misionesCompletadas.push("mision3");
    if (submision === "texto") {
      state.m3TextoValido = textoManualValidoM3(evaluarTextoManualM3(textoManualM3()).cantidad);
    }
  }
  reiniciarEstadoMision4();
  if (misionId === "mision4" && ["pares", "texto", "produce", "fin"].includes(submision)) {
    state.m4Parte = submision;
    if (submision === "fin") state.misionesCompletadas.push("mision4");
  }
  if (misionId === "mision5") {
    if (submision === "published" || submision === "report") asegurarNotaPublicadaDemoM5();
  }
  document.querySelector("#mission-menu").hidden = true;
  document.querySelector("#menu-toggle").setAttribute("aria-expanded", "false");
  document.querySelector("#menu-toggle").setAttribute("aria-label", "Abrir menú");
  guardarProgreso();
  cerrarHoja();
  if (misionId === "mision5" && submision === "report") renderizarInforme();
  else renderizar({ focusTitle: true, entering: true });
}

function reiniciarTodo() {
  cerrarMenu();
  if (DEMO) {
    mostrarConfirmacion({
      titulo: "¿Reiniciar el perfil demo?",
      mensaje: "Los demás perfiles no se modificarán.",
      aceptar: "Sí, reiniciar",
      peligroso: true,
    }).then((ok) => {
      if (!ok) return;
      delete store.perfiles[DEMO_PROFILE_ID];
      if (store.ultimoPerfil === DEMO_PROFILE_ID) {
        store.ultimoPerfil = Object.keys(store.perfiles)[0] || "";
      }
      if (state.perfilId === DEMO_PROFILE_ID) {
        state.perfilId = "";
        state.nombre = "";
      }
      state.perfilEnVista = "";
      state.crearPerfilVisible = false;
      state.misionActual = "portada";
      guardarStore();
      renderizarPortada();
    });
  } else {
    borrarPerfilActual();
  }
}

function instalarControlModoBreve() {
  const menu = document.querySelector("#mission-menu");
  if (menu.querySelector("#short-mode-toggle")) return;
  const label = document.createElement("label");
  label.className = "motion-setting";
  label.htmlFor = "short-mode-toggle";
  label.innerHTML = '<span>Versión breve de práctica</span><input id="short-mode-toggle" type="checkbox">';
  menu.querySelector(".motion-setting")?.after(label);
  label.querySelector("input").checked = state.modoBreve;
  label.querySelector("input").addEventListener("change", (evento) => {
    state.modoBreve = evento.currentTarget.checked;
    try {
      window.localStorage.setItem(SHORT_MODE_KEY, String(state.modoBreve));
    } catch (error) {
      console.warn("No se pudo guardar la preferencia de práctica breve.", error);
    }
    reconstruirListasDeEjercicios();
    if (state.misionActual === "mision1") {
      state.palabraM1 = 0;
      state.intentosM1 = 0;
      state.resueltaM1 = false;
      state.seleccionM1 = null;
    } else if (state.misionActual === "mision2") {
      state.palabraM2 = 0;
      state.pistaM2 = 0;
      state.respuestaM2 = false;
      state.seleccionClase = "";
      state.seleccionTilde = null;
      state.resueltaM2 = false;
    } else if (state.misionActual === "mision3") {
      reiniciarEstadoMision3();
    } else if (state.misionActual === "mision4") {
      if (state.m4Parte === "pares") state.m4Indice = 0;
      state.m4TargetId = "";
      resetearIntentoM4();
    }
    state.misionesCompletadas = state.misionesCompletadas.filter((id) => id !== state.misionActual);
    guardarProgreso();
    renderizar();
  });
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
  if (!DEMO && state.misionActual === "mision5" && state.m5Fase === "informe"
      && MISIONES.every((item) => state.misionesCompletadas.includes(item.id))) {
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

function cerrarMenu() {
  const menu = document.querySelector("#mission-menu");
  if (menu) menu.hidden = true;
  const toggle = document.querySelector("#menu-toggle");
  if (toggle) {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menú");
  }
  const botonInforme = document.querySelector("#report-menu-toggle");
  if (botonInforme) {
    botonInforme.setAttribute("aria-expanded", "false");
    botonInforme.setAttribute("aria-label", "Abrir menú");
  }
  actualizarBarraParaMision();
}

document.querySelector("#menu-close").addEventListener("click", cerrarMenu);

document.querySelector("#menu-toggle").addEventListener("click", (evento) => {
  const boton = evento.currentTarget;
  const abierto = boton.getAttribute("aria-expanded") === "true";
  boton.setAttribute("aria-expanded", String(!abierto));
  boton.setAttribute("aria-label", abierto ? "Abrir menú" : "Cerrar menú");
  document.querySelector("#mission-menu").hidden = abierto;
  if (abierto) actualizarBarraParaMision();
  else document.querySelector("#action-bar").hidden = true;
});

// Cerrar el menú al hacer clic fuera de él: abierto, el propio menú
// tapa el botón ☰ (en el informe la barra compacta está oculta y el
// único ☰ es el del informe), así que sin esto no había forma de
// quitarlo. Los clics dentro del menú y en los botones ☰ no cierran.
document.addEventListener("click", (evento) => {
  const menu = document.querySelector("#mission-menu");
  if (!menu || menu.hidden) return;
  const objetivo = evento.target;
  if (menu.contains(objetivo)) return;
  if (objetivo.closest && objetivo.closest("#menu-toggle, #report-menu-toggle")) return;
  document.querySelector("#menu-toggle").setAttribute("aria-expanded", "false");
  document.querySelector("#menu-toggle").setAttribute("aria-label", "Abrir menú");
  const botonInforme = document.querySelector("#report-menu-toggle");
  if (botonInforme) {
    botonInforme.setAttribute("aria-expanded", "false");
    botonInforme.setAttribute("aria-label", "Abrir menú");
  }
  menu.hidden = true;
  actualizarBarraParaMision();
});

document.querySelector("#change-editor").addEventListener("click", volverAPortada);
document.querySelector("#go-cover").addEventListener("click", volverAPortada);
document.querySelector("#demo-reset").addEventListener("click", reiniciarTodo);
document.querySelector("#reduce-motion-toggle").addEventListener("change", (evento) => {
  state.reduceMotion = evento.currentTarget.checked;
  document.body.classList.toggle("reduce-motion", state.reduceMotion);
  try {
    window.localStorage.setItem(MOTION_KEY, String(state.reduceMotion));
  } catch (error) {
    console.warn("No se pudo guardar la preferencia de animaciones.", error);
  }
});

reconstruirListasDeEjercicios();
instalarControlModoBreve();
renderizar();
