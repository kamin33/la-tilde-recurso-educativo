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
  m5Comodines: { aguda: false, grave: false, esdrújula: false },
  m5Hallazgos: [],
  m5HallazgoIndex: 0,
  m5Paso: "significado",
  m5CandidatoIndex: 0,
  m5Tonica: null,
  m5Terminacion: "",
  m5Tilde: null,
  m5TextoRevisado: "",
  m5Revisando: false,
  m5RevisionMotor: "local",
  m5RevisionAviso: "",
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
    m3TildeFija: false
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

function instalarAjustesEscritorio() {
  if (document.querySelector("#desktop-fit-styles")) return;
  const styles = document.createElement("style");
  styles.id = "desktop-fit-styles";
  styles.textContent = `
    @media (min-width: 880px) {
      .page-shell.is-cover .page-footer { display: flex; }
      /* La barra superior ya no se oculta en el informe: al pulsar una
         respuesta de la mini práctica el usuario veía desaparecer la
         barra (y con ella el menú, el puntaje y la racha). El informe
         muestra la misma cabecera que el resto de páginas. */
      .welcome-card[data-screen="selected-profile"] {
        margin: 0 auto;
        padding: .45rem .75rem;
      }
      .welcome-card[data-screen="selected-profile"] h1 {
        font-size: clamp(1.45rem, 3vw, 2rem);
      }
      .welcome-card[data-screen="selected-profile"] .welcome-caption {
        margin: .3rem 0;
        font-size: .85rem;
      }
      .welcome-card[data-screen="selected-profile"] .press-pass-preview {
        min-height: 2.35rem;
        margin: .25rem auto .05rem;
      }
      .welcome-card[data-screen="selected-profile"] .profile-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: .3rem;
        margin-top: .35rem;
      }
      .welcome-card[data-screen="selected-profile"] .profile-actions .button {
        min-width: 0;
        min-height: 2.25rem;
        padding: .25rem .4rem;
        font-size: .8rem;
      }
      .welcome-card[data-screen="selected-profile"] .profile-primary-action {
        width: min(100%, 22rem);
        min-height: 2.75rem;
        margin: .35rem auto 0;
        font-size: 1rem;
      }
      .welcome-card[data-screen="selected-profile"] .profile-admin {
        margin: .25rem auto 0;
        text-align: left;
      }
      .welcome-card[data-screen="selected-profile"] .profile-admin summary {
        width: fit-content;
        margin: 0 auto;
        font-size: .82rem;
      }
      .welcome-card[data-screen="selected-profile"] .profile-admin .profile-actions {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .welcome-card[data-screen="selected-profile"] .privacy-note {
        margin-top: .2rem;
      }
      .page-shell.is-cover .page-footer {
        gap: .2rem .5rem;
        padding: .28rem .25rem;
        font-size: .65rem;
      }
      .mission-end[data-screen="report"] {
        margin: .1rem auto;
        padding: .3rem .8rem;
      }
      /* Pantallas cortas en escritorio: en M3, M4 y la revisión de M5
         el contenido ocupaba solo la mitad de la altura y quedaba una
         gran zona vacía debajo. Más aire interno y cajas de palabra
         más grandes, sin tocar la estructura ni el ajuste sin scroll. */
      .mission-card {
        padding: 1.15rem 1.35rem;
      }
      .m3-card, .m4-card, .m5-card {
        gap: .8rem;
      }
      .m3-word strong {
        font-size: clamp(2rem, 4.5vw, 2.9rem);
      }
      .m4-selected-word {
        font-size: 1.9rem;
      }
      .mission-end[data-screen="report"] h1 {
        font-size: clamp(1.4rem, 4vw, 2rem);
        line-height: 1.05;
      }
      .mission-end[data-screen="report"] > p {
        margin: .25rem 0;
      }
      .mission-end[data-screen="report"] .reaction {
        grid-template-columns: 2.7rem minmax(0, 1fr);
        gap: .4rem;
        margin-bottom: .25rem;
      }
      .mission-end[data-screen="report"] .reaction-art {
        width: 2.7rem;
        height: 2.7rem;
      }
      .mission-end[data-screen="report"] .reaction-art svg {
        width: 2.1rem;
        height: 2.1rem;
      }
      .mission-end[data-screen="report"] .speech {
        margin-bottom: .15rem;
        padding: .3rem .5rem;
      }
      .mission-end[data-screen="report"] .end-score {
        margin: .2rem 0;
        padding: .3rem .55rem;
      }
      .mission-end[data-screen="report"] h2 {
        margin: .35rem 0 .2rem;
      }
      .mission-end[data-screen="report"] .report-list {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: .25rem;
        margin: .2rem 0;
      }
      .mission-end[data-screen="report"] .report-list li {
        min-width: 0;
        padding: .2rem .4rem;
      }
      .mission-end[data-screen="report"] .history-list {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: .2rem;
        margin: .2rem 0;
      }
      .mission-end[data-screen="report"] .history-item {
        padding: .3rem .4rem;
        font-size: .75rem;
        line-height: 1.15;
      }
      .mission-end[data-screen="report"] .history-item small {
        font-size: .68rem;
      }
      .mission-end[data-screen="report"] .profile-actions {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: .35rem;
        margin: .35rem 0 0;
      }
      .mission-end[data-screen="report"] .profile-actions .button {
        min-width: 0;
        min-height: 2.4rem;
        padding: .35rem .45rem;
        font-size: .8rem;
      }
    }
    .m3-card {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: .55rem;
      width: 100%;
      max-width: 62rem;
      margin: .15rem auto .7rem;
      padding: .8rem;
    }
    .mission-heading { scroll-margin-top: 90px; }
    .m3-card .mission-heading { margin-bottom: .1rem; }
    .m3-word {
      display: grid;
      gap: .4rem;
      justify-items: center;
      padding: .55rem;
      border: 2px dashed var(--ink);
      border-radius: .9rem;
      background: var(--yellow);
    }
    .m3-word strong {
      font-size: clamp(1.7rem, 8vw, 2.5rem);
      line-height: 1.05;
    }
    .m3-step {
      margin: 0;
      padding: .45rem .6rem;
      border: 2px solid var(--ink);
      border-radius: .7rem;
      background: var(--hint-soft);
      font-weight: 900;
    }
    .m3-steps-done {
      margin: 0;
      padding: .5rem .65rem;
      border: 2px solid var(--ink);
      border-radius: .7rem;
      background: var(--white);
      font-size: .95rem;
      font-weight: 800;
      line-height: 1.45;
      color: var(--ink);
    }
    .m3-steps-done .m3-steps-done-check {
      color: var(--ok);
      font-size: 1.05rem;
    }
    .m3-choices, .m3-syllables {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.5rem), 1fr));
      gap: .45rem;
      /* Estilo 11 (segunda revisión): los botones quedaban pegados a la
         derecha de su fila en vez de centrados bajo el encabezado. */
      justify-content: center;
    }
    .m3-choices .button, .m3-syllables .button {
      min-width: 0;
      min-height: 2.8rem;
      padding: .45rem;
      /* Opciones = turquesa (sistema de color): el botón principal
         oscuro es solo para navegación; sin esto las opciones de M3
         (sílabas, terminación, clase, tilde) salían oscuras. */
      background: var(--turquoise);
      color: var(--ink);
    }
    .m3-choices .button[aria-pressed="true"], .m3-card .button[aria-pressed="true"] {
      background: var(--yellow);
      color: var(--ink);
      /* El botón principal ya es amarillo: sin borde, lo pulsado no
         se distinguía de lo no pulsado. */
      outline: 3px solid var(--ink);
      outline-offset: 2px;
    }
    .m3-count {
      padding: .55rem;
      border: 2px solid var(--ink);
      border-radius: .75rem;
      background: var(--white);
      font-weight: 900;
      text-align: center;
    }
    .m3-result {
      padding: .7rem;
      border: 3px solid currentColor;
      border-radius: .9rem;
      font-size: 1.15rem;
      font-weight: 900;
      text-align: center;
    }
    .m3-result.is-yes, .m3-result.is-no { background: var(--answer-soft); color: var(--ink); }
    /* La explicación del resultado (explicaTilde) salía como texto
       plano fuera de todo cuadro: ahora es un cuadro "Por qué"
       dentro de la tarjeta, con el color del resultado. */
    .m3-result-why {
      display: grid;
      gap: .1rem;
      margin-top: .5rem;
      padding: .6rem .75rem;
      border: 2px solid var(--ink);
      border-left-width: .45rem;
      border-radius: .7rem;
      background: var(--white);
      text-align: left;
      font-size: 1rem;
      font-weight: 800;
      line-height: 1.4;
    }
    .m3-result-why.is-yes, .m3-result-why.is-no { border-left-color: var(--yellow); }
    .m3-result-why strong {
      font-size: .85rem;
      text-transform: uppercase;
      letter-spacing: .05em;
    }
    .m3-result-why.is-yes strong, .m3-result-why.is-no strong { color: var(--ink); }
    .m3-builder { display: grid; gap: .6rem; }
    .m3-slot-group { margin: 0; padding: .45rem; border: 2px solid var(--ink); border-radius: .8rem; }
    /* Estilo 6 (segunda revisión): la leyenda quedaba cortada por el
       borde del grupo; el fondo blanco la deja leer entera. */
    .m3-slot-group legend { padding: 0 .5rem; background: var(--white); font-weight: 900; }
    .m3-slots { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr)); gap: .3rem; }
    .m3-slot {
      /* Estilo 6: altura mínima uniforme para que las casillas del
         diagrama no queden desiguales según el largo del texto. */
      min-height: 4.5rem;
      padding: .35rem;
      border: 2px dashed var(--ink);
      border-radius: .6rem;
      background: var(--white);
      box-shadow: var(--shadow-sm);
      font-size: .78rem;
      font-weight: 800;
      text-align: left;
      cursor: pointer;
    }
    .m3-slot.is-filled { border-style: solid; background: var(--paper-deep); }
    .m3-slot:focus-visible, .m3-card-token:focus-visible { outline: 3px solid #3d2b9e; outline-offset: 2px; }
    .m3-card-pool { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); gap: .35rem; }
    .m3-card-token { min-height: 2.45rem; padding: .35rem; border: var(--line); border-radius: .6rem; box-shadow: var(--shadow-sm); font-size: .78rem; line-height: 1.15; background: var(--turquoise); /* Estilo 6: evita la "s" huérfana en la tarjeta de grave. */ hyphens: auto; }
    .m3-card-token.is-placed { opacity: .48; }
    .m3-checklist { display: grid; gap: .25rem; margin: 0; padding: 0; list-style: none; }
    .m3-checklist li { padding: .25rem .4rem; border-radius: .5rem; background: var(--paper-deep); font-weight: 800; }
    .m3-checklist li[aria-checked="true"] { background: var(--ok-soft); color: #0a5c36; }
    .m3-textarea { width: 100%; min-height: 9rem; padding: .65rem; border: 2px solid var(--ink); border-radius: .75rem; background: var(--white); font: inherit; resize: vertical; }
    .mission-card.m3-writing-card { grid-template-columns: minmax(0, 1fr); align-content: start; gap: .45rem; margin-bottom: 0; padding: .7rem .7rem .3rem; }
    .m3-writing-card > * { grid-column: 1 / -1; min-width: 0; }
    .m3-writing-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: .65rem; min-width: 0; }
    .m3-writing-editor, .m3-writing-support { display: grid; align-content: start; gap: .45rem; min-width: 0; }
    .m3-writing-support { padding: .7rem; border: 2px solid var(--ink); border-radius: .8rem; background: var(--hint-soft); }
    .m3-writing-support .helper-note { grid-column: auto; margin: 0; text-align: left; }
    .m3-writing-support .m3-checklist { grid-column: auto; }
    .m3-writing-editor .helper-note, .m3-writing-editor .attempt-note { grid-column: auto; margin: 0; text-align: left; }
    .m3-writing-editor .m3-textarea { min-height: 11rem; }
    .m3-card .mission-heading .m3-phase-label {
      display: block;
      width: fit-content;
      max-width: 100%;
      overflow-wrap: normal;
      word-break: normal;
      text-wrap: pretty;
    }
    .m3-card .mission-heading .m3-phase-label::before { content: none; }
    .m3-test-layout { display: grid; gap: .6rem; }
    .m3-method-panel { padding: .6rem; border: 2px solid var(--ink); border-radius: .8rem; background: var(--hint-soft); }
    .m3-method-panel p { margin: .25rem 0 0; white-space: pre-wrap; overflow-wrap: anywhere; }
    .m3-class-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .35rem; }
    .m3-class-grid .button { min-width: 0; padding: .4rem; font-size: .86rem; background: var(--turquoise); color: var(--ink); }
    @media (min-width: 700px) {
      .m3-card { padding: .85rem 1rem; }
      .m3-builder { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); align-items: start; }
      .m3-builder > .m3-step, .m3-builder > .m3-slots-area { grid-column: 1 / -1; }
      .m3-builder > .m3-card-pool { grid-column: 1; grid-row: 3; }
      .m3-builder > .m3-slots-area { grid-column: 2; grid-row: 3; }
      .m3-slots { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .m3-test-layout { grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); align-items: start; }
      .m3-test-layout > .m3-step { grid-column: 1 / -1; }
      .m3-test-layout .choice-group { grid-column: auto; }
      .m3-writing-layout { grid-template-columns: minmax(0, 1.25fr) minmax(17rem, .85fr); align-items: stretch; gap: 1rem; }
      .m3-writing-editor .m3-textarea { height: clamp(8.5rem, 20dvh, 12rem); min-height: 8.5rem; }
      .m3-writing-support { gap: .35rem; padding: .55rem; }
      .m3-writing-support .helper-note { font-size: .78rem; line-height: 1.2; }
      .m3-writing-support .m3-checklist { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .25rem; }
      .m3-writing-support .m3-checklist li { padding: .25rem .35rem; font-size: .75rem; line-height: 1.15; }
    }
      .mission-card.m4-card { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: .4rem; width: 100%; max-width: 70rem; margin: .1rem auto 0; padding: .5rem .7rem .2rem; }
      .m4-card .mission-heading { gap: .4rem; }
      .m4-card .mission-heading h1 { font-size: clamp(1.4rem, 2.8vw, 2rem); }
      .m4-card .mission-heading h1, .m4-card .mission-heading .kicker { margin-block: .05rem; }
      .m4-card .mission-heading .kicker { font-size: .68rem; }
      .m4-card .mission-heading .m4-phase-label { font-size: .85rem; line-height: 1.2; white-space: normal; }
      .m4-card > * { min-width: 0; grid-column: 1 / -1; }
      .m4-card .mission-heading .m4-phase-label { display: block; width: fit-content; max-width: 100%; overflow-wrap: normal; word-break: normal; }
      .m4-card .mission-heading .m4-phase-label::before { content: none; }
      .m4-card .mission-heading .m4-phase-label { margin-top: 0; padding: .08rem .35rem; }
      .m4-intro { margin: 0; color: var(--muted); font-weight: 800; }
      .m4-layout { display: grid; gap: .45rem; min-width: 0; }
      .m4-panel { min-width: 0; padding: .6rem; border: 2px solid var(--ink); border-radius: .85rem; background: var(--white); }
      .m4-panel h2 { margin: 0 0 .4rem; font-size: 1.15rem; line-height: 1.15; }
      .m4-prompt { margin: 0 0 .6rem; padding: .65rem; border: 2px dashed var(--ink); border-radius: .7rem; background: var(--yellow); font-size: 1.15rem; font-weight: 900; line-height: 1.4; }
      .m4-gap { display: inline-block; min-width: 4.2rem; border-bottom: 3px solid currentColor; text-align: center; }
      .m4-options, .m4-rule-options, .m4-tilde-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .3rem; }
      .m4-options .button, .m4-rule-options .button, .m4-tilde-options .button { min-width: 0; min-height: 2.8rem; padding: .4rem; font-size: .92rem; overflow-wrap: anywhere; background: var(--turquoise); color: var(--ink); }
      /* P5: la forma errónea ya probada en M4-A queda marcada en rojo
         (como las opciones erróneas de M2), no se borra sin más. */
      .m4-options .button[data-state="wrong"] { border-color: var(--bad); background: var(--bad-soft); color: #8f1d1d; }
      .m4-tilde-options { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .m4-hint-note { margin: .45rem 0 0; padding: .5rem; border-radius: .65rem; background: var(--hint-soft); font-weight: 800; }
      .m4-form-analysis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .4rem; margin-top: .65rem; }
      .m4-form-analysis article { min-width: 0; padding: .45rem; border: 2px solid var(--ink); border-radius: .65rem; background: var(--paper); text-align: center; }
      .m4-form-analysis strong { display: block; font-size: 1.1rem; }
      .m4-form-analysis small { display: block; margin-top: .25rem; color: var(--muted); font-weight: 900; }
      .m4-form-analysis .syllable-map { justify-content: center; gap: .15rem; margin-top: .3rem; }
      .m4-form-analysis .syllable-chip { min-width: 0; padding: .1rem .25rem; font-size: .78rem; }
      .m4-form-analysis .syllable-chip small { display: none; }
      .m4-news-layout { display: grid; gap: .7rem; }
      .m4-news { display: grid; gap: .15rem; padding: .45rem; border: 2px solid var(--ink); border-radius: .8rem; background: var(--white); }
      .m4-news h2 { margin: 0 0 .15rem; font-family: var(--display); font-size: 1.1rem; font-weight: 400; }
      .m4-news-line { margin: 0; padding: .12rem .3rem; border-radius: .45rem; background: var(--paper); font-size: .92rem; line-height: 1.15; }
      /* M4-B rediseñada: TODAS las palabras son enlaces neutros; nada
         revela cuál tiene error. La corregida queda en verde, la
         correcta ya revisada queda apagada y sin click. */
      .m4-word-link { display: inline; padding: 0 .15rem; border: 0; border-radius: .25rem; background: transparent; color: var(--ink); font: inherit; font-weight: 700; text-decoration: underline dotted; text-underline-offset: .22em; text-decoration-thickness: 2px; cursor: pointer; }
      .m4-word-link:hover { background: var(--answer-soft); }
      .m4-word-link.is-tried { color: var(--muted); text-decoration: none; cursor: default; }
      .m4-word-fixed { font-weight: 900; color: #0a5c36; background: var(--ok-soft); padding: 0 .15rem; border-radius: .25rem; }
      /* Lo elegido debe distinguirse: los botones principales ya son
         amarillos, así que sin borde la opción pulsada se veía igual
         que las demás en M4-A, M4-B y M4-C. */
      .m4-options .button[aria-pressed="true"], .m4-tilde-options .button[aria-pressed="true"], .m4-rules .button[aria-pressed="true"] {
        /* Sistema de colores: la selección es amarilla. */
        background: var(--yellow);
        color: var(--ink);
        outline: 3px solid var(--ink);
        outline-offset: 2px;
      }

      .m4-empty-panel { display: grid; min-height: 100%; align-content: center; padding: 1rem; border: 2px dashed var(--ink); border-radius: .8rem; background: var(--hint-soft); text-align: center; }
      .m4-empty-panel p { margin: .25rem 0; }
      .m4-selected-word { margin: 0; font-size: 1.6rem; font-weight: 900; text-align: center; }
      .m4-rules { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .35rem; }
      .m4-rules .button { min-height: 2.75rem; padding: .35rem; font-size: .82rem; line-height: 1.15; background: var(--turquoise); color: var(--ink); }
      .m4-rule-group { display: grid; gap: .2rem; margin-top: .3rem; }
      .m4-rule-group > strong { font-size: .88rem; }
      .m4-produced { display: block; width: 100%; min-height: 7rem; margin-top: .35rem; padding: .65rem; border: 2px solid var(--ink); border-radius: .75rem; background: var(--white); font: inherit; resize: vertical; }
      .m4-card label.m3-step { display: block; width: fit-content; max-width: 100%; margin-top: .65rem; font-size: 1.05rem; line-height: 1.2; }
      .m4-own-sentence { margin: 0; padding: .7rem; border: 2px dashed var(--ink); border-radius: .75rem; background: var(--yellow); font-size: 1.1rem; font-weight: 900; line-height: 1.5; }
      .m4-progress { margin: 0; color: var(--muted); font-size: .82rem; font-weight: 900; }
      .m4-card .m4-progress { margin-top: .3rem; line-height: 1.2; }
      @media (min-width: 760px) {
        .mission-card.m4-card { gap: .35rem; padding: .4rem .8rem .15rem; }
        .m4-intro { font-size: .82rem; line-height: 1; }
        .m4-layout { grid-template-columns: minmax(0, 1.1fr) minmax(18rem, .9fr); align-items: stretch; gap: .8rem; }
        .m4-panel { padding: .6rem; }
        .m4-prompt { margin-bottom: .45rem; padding: .5rem; font-size: 1.05rem; }
        .m4-news-layout { grid-template-columns: minmax(0, 1fr) minmax(22rem, 1fr); align-items: stretch; gap: .8rem; }
        .m4-news { gap: .1rem; padding: .4rem; }
        .m4-news-line { padding: .02rem .2rem; font-size: .78rem; line-height: 1.04; }
        .m4-news h2 { font-size: 1.1rem; }
        .m4-options .button, .m4-tilde-options .button { min-height: 2.7rem; }
        .m4-tilde-options .button { min-height: 2.5rem; }
        .m4-rules .button { min-height: 2.45rem; padding: .25rem; font-size: .78rem; line-height: 1.08; }
        .m4-produced { min-height: 6rem; }
      }
      @media (max-width: 480px) {
        .m4-options { grid-template-columns: 1fr; }
        .m4-form-analysis { grid-template-columns: 1fr; }
        .m4-news-line { font-size: .88rem; }
        .m4-rules { grid-template-columns: 1fr; }
      }
      .m5-card { max-width: 72rem; }
      .m5-card .mission-heading .m5-heading-label { font-size: .9rem; }
      .m5-layout, .m5-review-layout { display: grid; gap: .65rem; min-width: 0; }
      .m5-panel { min-width: 0; padding: .75rem; border: 2px solid var(--ink); border-radius: .9rem; background: var(--white); }
      .m5-panel h2 { margin: 0 0 .45rem; font-size: 1.1rem; line-height: 1.15; }
      .m5-panel p { margin: .35rem 0; }
      .m5-fields { display: grid; gap: .55rem; }
      .m5-fields label, .m5-field-label { display: block; margin-bottom: .2rem; font-weight: 900; }
      .m5-fields select, .m5-fields input, .m5-fields textarea { width: 100%; min-width: 0; min-height: 2.8rem; padding: .5rem .65rem; border: 2px solid var(--ink); border-radius: .7rem; background: var(--paper); color: var(--ink); font: inherit; }
      .m5-fields textarea { min-height: 9.5rem; resize: vertical; line-height: 1.4; }
      .m5-recipient-purpose { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem; }
      .m5-counter-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .35rem; margin: .55rem 0; }
      .m5-recipient-custom { width: 100%; margin-top: .4rem; }
      .m5-recipient-custom[hidden] { display: none; }
      .m5-layout > div.m5-fields > .m5-wildcards { grid-column: 1 / -1; }
      .m5-wildcards { padding: .7rem; }
      .m5-wildcards h2 { margin-bottom: .1rem; font-size: 1.05rem; }
      .m5-wildcards .helper-note { margin: .1rem 0 .5rem; font-size: .9rem; }
      .m5-wildcard-list { display: grid; gap: .45rem; }
      .m5-wildcard { display: flex; align-items: center; gap: .55rem; padding: .45rem .6rem; border: 2px solid var(--ink); border-radius: .7rem; background: var(--paper); box-shadow: var(--shadow-sm); }
      .m5-wildcard[data-clase="aguda"] { border-left: .45rem solid var(--yellow); }
      .m5-wildcard[data-clase="grave"] { border-left: .45rem solid var(--turquoise); }
      .m5-wildcard[data-clase="esdrújula"] { border-left: .45rem solid var(--violet); }
      .m5-wildcard-name { flex: 1 1 auto; font-weight: 900; font-size: 1.05rem; }
      .m5-wildcard-count { flex: none; font-weight: 900; font-size: 1rem; padding: .15rem .55rem; border-radius: 999px; background: var(--bad-soft); color: var(--bad); border: 2px solid var(--bad); }
      .m5-wildcard-count.is-met { background: var(--ok-soft); color: #0a5c36; border-color: var(--ok); }
      .m5-wildcard-word { flex: none; font-weight: 900; font-size: 1.15rem; padding: .15rem .6rem; border-radius: .5rem; background: var(--answer-soft); border: 2px solid var(--ink); }
      .m5-wildcard-buy { flex: none; min-height: 2.75rem; padding: .35rem .8rem; font-size: .95rem; }
      .m5-wildcard-buy.is-bought { background: var(--ok-soft); color: #0a5c36; border-color: var(--ok); }
      .m5-counter { padding: .4rem; border: 2px solid var(--ink); border-radius: .65rem; background: var(--bad-soft); font-size: .8rem; font-weight: 900; text-align: center; }
      .m5-counter.is-met { background: var(--ok-soft); }
      .m5-line-count { margin: .4rem 0 0; padding: .5rem .65rem; border: 2px solid var(--ink); border-radius: .65rem; background: var(--white); color: var(--ink); font-size: .95rem; font-weight: 900; line-height: 1.4; }
      .m5-privacy { padding: .5rem .65rem; border-radius: .65rem; background: var(--hint-soft); font-size: .85rem; font-weight: 800; }
      .m5-checklist { display: grid; gap: .35rem; margin: .5rem 0 0; padding: 0; list-style: none; }
      .m5-checklist label { display: flex; align-items: flex-start; gap: .5rem; padding: .4rem .5rem; border: 2px solid var(--ink); border-radius: .65rem; background: var(--paper); font-weight: 800; }
      .m5-checklist input { width: 1.2rem; height: 1.2rem; min-height: 1.2rem; flex: 0 0 auto; padding: 0; border: 0; background: transparent; accent-color: #007a52; }
      .m5-review-status { padding: .55rem; border-radius: .65rem; background: var(--hint-soft); font-weight: 900; }
      .m5-review-sidebar > .m5-panel { border-color: #c9b995; border-radius: .75rem; background: #fffaf0; }
      .m5-review-sidebar > .m5-panel h2 { font-family: var(--body); font-size: .95rem; font-weight: 900; }
      .m5-review-sidebar > fieldset.m5-panel { min-width: 0; padding-top: .35rem; }
      .m5-review-sidebar > fieldset.m5-panel legend { padding: 0 .3rem; font-size: .95rem; font-weight: 900; }
      .m5-review-sidebar .m5-checklist label { border-color: #e0d3b3; background: var(--white); }
      .m5-review-sidebar .m5-line-count { color: var(--muted); line-height: 1.35; }
      .m5-review-sidebar > .m5-panel > p:last-child { color: var(--muted); font-size: .8rem; line-height: 1.4; }
      .m5-finding-nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .3rem; margin: .4rem 0; }
      .m5-finding-nav .button { min-height: 2.25rem; padding: .35rem .5rem; font-size: .82rem; }
      .m5-finding-nav .is-current { background: var(--yellow); }
      .m5-token { display: inline-block; padding: .2rem .55rem; border: 2px solid var(--ink); border-radius: .6rem; background: var(--coral); font-size: 1.3rem; font-weight: 900; }
      .m5-evidence { margin-top: .4rem; padding: .35rem; border: 2px solid var(--ink); border-radius: .7rem; background: var(--white); }
      /* Catorceava tanda: la evidencia tiene su propia columna
         (#m5-evidence-area) y crece con la de la nota; sin flex, el
         panel blanco terminaría donde acaba su texto. */
      .m5-review-layout #m5-current-finding:not([hidden]) { display: flex; flex-direction: column; }
      .m5-review-layout .m5-evidence { flex: 1 1 auto; }
      /* Estilo 2 (segunda revisión): el "?" del motor de revisión
         flotaba suelto arriba a la derecha, lejos del panel que
         explica. Ahora vive dentro de este panel, flotando junto a su
         título; al abrirse, el mensaje cae como desplegable. */
      .m5-evidence .m5-engine-info { float: right; margin: 0 0 .3rem .5rem; }
      .m5-evidence h3 { margin: 0 0 .2rem; font-size: .9rem; }
      .m5-evidence-legend { margin: 0 0 .25rem; color: var(--muted); font-size: .84rem; font-weight: 800; }
      .m5-evidence > .m5-review-status { margin: .2rem 0; padding: .3rem .4rem; font-size: .85rem; line-height: 1.25; }
      .m5-evidence-mark { padding: 0 .12em; border-radius: .2em; color: var(--ink); font-weight: 900; }
      mark.m5-evidence-mark { background: var(--ok-soft); box-shadow: inset 0 -2px 0 #007a52; }
      mark.m5-evidence-mark.is-pending { background: var(--bad-soft); box-shadow: inset 0 -2px 0 #8f1d1d; }
      mark.m5-evidence-mark.is-ignored { background: var(--paper-deep); box-shadow: inset 0 -2px 0 var(--muted); }
      .m5-evidence-list { display: flex; flex-wrap: wrap; gap: .25rem; margin: .3rem 0 0; padding: 0; list-style: none; }
      .m5-evidence-list li { padding: .15rem .3rem; border-radius: .45rem; background: var(--ok-soft); font-size: .84rem; line-height: 1.2; }
      .m5-evidence-list li.is-pending { background: var(--bad-soft); }
      .m5-evidence-list li.is-ignored { background: var(--paper-deep); }
      .m5-evidence-list strong { margin-right: .2rem; }
      .m5-steps { display: grid; gap: .5rem; margin-top: .65rem; }
      .m5-step-card { padding: .4rem; border: 2px dashed var(--ink); border-radius: .7rem; background: var(--paper); }
      .m5-step-card h3 { margin: 0 0 .35rem; font-size: 1rem; }
      .m5-step-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .35rem; }
      .m5-step-options .button { min-width: 0; min-height: 2.75rem; padding: .35rem; font-size: .85rem; }
      /* Estilo 10 (segunda revisión): los botones de la mini práctica
         eran franjas amarillas a todo lo ancho. Ahora tienen ancho
         máximo y quedan centrados en su celda. */
      .m5-step-options .button { width: 100%; max-width: 20rem; margin-left: auto; margin-right: auto; background: var(--turquoise); color: var(--ink); }
      .m5-step-feedback { margin: .35rem 0 0; font-weight: 900; }
      .m5-step-feedback.is-good { color: #007a6e; }
      .m5-step-feedback.is-try { color: #8f1d1d; }
      .m5-word-actions { margin-top: .25rem; }
      .m5-ignore-link { padding: .2rem 0; border: 0; background: transparent; color: #5a5470; font-size: .82rem; font-weight: 900; text-decoration: underline; text-underline-offset: .15em; cursor: pointer; }
      .m5-ignore-link:hover { color: #1d1730; }
      .m5-ignore-link:focus-visible { outline: 3px solid #3d2b9e; outline-offset: 2px; border-radius: .2rem; }
      .m5-note-paper { padding: clamp(.8rem, 2vw, 1.5rem); border: 3px double var(--ink); background: var(--white); box-shadow: var(--shadow-sm); }
      .m5-note-masthead { display: flex; justify-content: space-between; gap: .75rem; padding-bottom: .5rem; border-bottom: 3px double var(--ink); font-size: .82rem; font-weight: 900; }
      .m5-note-paper h2 { margin: .8rem 0 .4rem; font-family: var(--display); font-size: clamp(1.35rem, 3vw, 2rem); }
      .m5-note-body { white-space: pre-wrap; line-height: 1.55; }
      .m5-seal-row { display: flex; flex-wrap: wrap; gap: .45rem; margin: .5rem 0; }
      .m5-seal { padding: .35rem .6rem; border: 2px solid var(--ink); border-radius: 999px; background: var(--yellow); font-weight: 900; transform: rotate(-2deg); }
      .report-bars { display: grid; gap: .45rem; margin: .5rem 0; }
      .report-bar-row { display: grid; grid-template-columns: minmax(7rem, .45fr) minmax(0, 1fr) 2rem; align-items: center; gap: .5rem; font-weight: 900; }
      .report-bar-track { height: 1.1rem; overflow: hidden; border: 2px solid var(--ink); border-radius: 999px; background: var(--white); }
      .report-bar-fill { height: 100%; min-width: 0; border-right: 2px solid var(--ink); background: var(--turquoise); }
      .report-bar-row:nth-child(2) .report-bar-fill { background: var(--coral); }
      .report-bar-row:nth-child(3) .report-bar-fill { background: var(--violet); }
      .report-bar-row:nth-child(4) .report-bar-fill { background: var(--yellow); }
      .m5-practice { padding: .6rem; border: 2px solid var(--ink); border-radius: .8rem; background: var(--hint-soft); }
      .m5-practice-done { text-align: center; }
      .m5-practice-done .m5-practice-words { display: flex; flex-wrap: wrap; gap: .5rem; justify-content: center; margin: .6rem 0 .2rem; }
      .m5-practice-chip { display: inline-flex; align-items: center; gap: .3rem; padding: .4rem .7rem; border: 2px solid var(--ink); border-radius: 999px; background: var(--ok-soft); color: #0a5c36; font-weight: 900; }
      /* Décima tanda: panel de acciones del informe (botones + crédito
         de las creadoras). La posición se fija por bloque: esquina
         superior derecha en escritorio, tras la introducción en una
         columna. */
      /* Undécima tanda: el panel ya no es un cuadro con marco; solo
         quedan los botones y el crédito, con una línea fina bajo los
         nombres a modo de regla de diario. */
      .mission-end[data-screen="report"] .report-top-actions {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: .4rem;
        align-content: center;
        padding: 0;
      }
      .mission-end[data-screen="report"] .report-top-actions .report-pills {
        grid-column: 1 / -1;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: .45rem;
        padding-bottom: .35rem;
      }
      .mission-end[data-screen="report"] .report-top-actions .report-credits {
        grid-column: 1 / -1;
        margin: 0;
        padding-bottom: .35rem;
        border-bottom: 2px solid var(--ink);
        font-size: .9rem;
        font-weight: 800;
        text-align: center;
      }
      /* Décima tanda: la mini práctica del informe se veía con textos
         sueltos y simples; ahora el título es una insignia, la palabra
         va en su propia tarjeta y la retroalimentación en una tira. */
      .mission-end[data-screen="report"] .m5-practice .kicker {
        display: inline-block;
        margin: 0 0 .3rem;
        padding: .2rem .55rem;
        border-radius: 999px;
        background: var(--violet);
        color: var(--white);
        font-size: .85rem;
      }
      .mission-end[data-screen="report"] .m5-practice h3 {
        margin: 0 0 .3rem;
        font-size: 1.15rem;
      }
      .mission-end[data-screen="report"] .m5-practice .m5-practice-word {
        padding: .25rem .5rem;
        border: 2px solid var(--ink);
        border-radius: .6rem;
        background: var(--answer-soft);
      }
      /* Undécima tanda: la retroalimentación de la mini práctica va
         teñida según el resultado (verde acierto, coral error), no en
         una tira blanca plana. */
      .mission-end[data-screen="report"] .m5-practice .m5-step-feedback.is-good {
        background: var(--ok-soft);
        border-color: var(--ok);
        color: #0a5c36;
      }
      .mission-end[data-screen="report"] .m5-practice .m5-step-feedback.is-try {
        background: var(--bad-soft);
        border-color: var(--bad);
      }
      /* La tarjeta es columna flex estirada a la columna (1500px) y el
         contenido va centrado. Antes de responder, el feedback y el boton
         no ocupan espacio (display:none) para que la pregunta quede
         centrada de verdad; en pantallas angostas reservan su sitio
         (visibility:hidden) para que la tarjeta no crezca al responder. */
      .mission-end[data-screen="report"] .m5-practice .m5-practice-hidden {
        visibility: hidden;
      }
      .mission-end[data-screen="report"] .m5-practice .m5-step-feedback {
        min-height: 4rem;
        padding: .45rem .6rem;
        border: 2px solid var(--ink);
        border-radius: .6rem;
        background: var(--white);
        box-shadow: var(--shadow-sm);
        font-size: 1rem;
        line-height: 1.4;
      }
      .m5-practice-word { margin: .25rem 0; font-size: 1.5rem; font-weight: 900; text-align: center; }
      /* Sin tope ni barra interna: con 15rem el pie "LA TILDE ★" quedaba
         cortado hasta desplazar la nota; la página del informe ya
         desplaza entera, así que la nota crece con ella. */
      .m5-report-note { max-height: none; overflow: visible; }
      .m5-card .button { overflow-wrap: anywhere; }
      .m5-rubric-note { margin: .55rem 0; padding: .65rem .8rem; border: 2px solid var(--ink); border-radius: .75rem; background: var(--hint-soft); }
      .m5-rubric-note summary { font-weight: 900; cursor: pointer; }
      .m5-rubric-note p, .m5-rubric-note li { line-height: 1.4; }
      .mission-end[data-screen="report"] { max-width: 76rem; text-align: left; }
      .mission-end[data-screen="report"] h1 { margin-bottom: .35rem; }
      .mission-end[data-screen="report"] .reaction { max-width: 52rem; }
      .m5-card { grid-template-columns: minmax(0, 1fr); }
      @media (min-width: 760px) {
        .m5-card { gap: .4rem; padding: .6rem .8rem; }
        .m5-card.m5-review-card { padding-bottom: 5rem; }
        .m5-card > .m4-intro { display: none; }
        .m5-layout { grid-template-columns: minmax(0, 1.2fr) minmax(19rem, .8fr); align-items: stretch; gap: .6rem; }
        .m5-layout > div.m5-fields { display: flex; flex-direction: column; gap: .4rem; }
        .m5-layout > div.m5-fields > .m5-wildcards { flex: 1 1 auto; display: flex; flex-direction: column; }
        .m5-layout > div.m5-fields > .m5-wildcards .m5-wildcard-list { flex: 1 1 auto; display: flex; flex-direction: column; }
        .m5-layout > div.m5-fields > .m5-wildcards .m5-wildcard { flex: 1 1 auto; }
        .m5-layout > section.m5-panel { grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; gap: .35rem .5rem; }
        .m5-layout > section.m5-panel > h2,
        .m5-layout > section.m5-panel > div:nth-of-type(3),
        .m5-layout > section.m5-panel > p.m5-privacy { grid-column: 1 / -1; }
        .m5-layout > section.m5-panel > div:nth-of-type(2) { grid-column: 1 / -1; grid-row: 3; }
        .m5-layout > section.m5-panel > .m5-recipient-purpose { grid-column: 1 / -1; grid-row: 2; }
        .m5-layout > section.m5-panel > p.m5-privacy { display: none; }
        .m5-layout > div.m5-fields > .m5-panel,
        .m5-layout > div.m5-fields > fieldset { margin: 0; }
        .m5-layout > div.m5-fields > .m5-panel > p:first-of-type { display: none; }
        /* La nota de la lista y la ayuda de los comodines sí se ven: son
           la guía del estudiante, no texto sobrante. */
        .m5-layout > div.m5-fields > fieldset.m5-panel > p.m5-line-count { display: block; }
        .m5-layout > div.m5-fields > section.m5-wildcards > p.helper-note { display: block; }
        .m5-layout .m5-panel { padding: .55rem; }
        .m5-layout .m5-panel h2 { margin-bottom: .3rem; font-size: .95rem; }
        .m5-layout .m5-counter-grid { grid-template-columns: 1fr; gap: .2rem; margin: .25rem 0 0; }
        .m5-layout .m5-counter { padding: .25rem .35rem; font-size: .75rem; }
        .m5-layout .m5-checklist { gap: .2rem; margin-top: .25rem; }
        .m5-layout .m5-checklist label { min-height: 0; align-items: center; gap: .3rem; padding: .12rem .25rem; font-size: .75rem; line-height: 1.1; }
        .m5-layout .m5-checklist input { width: .95rem; height: .95rem; min-height: .95rem; padding: 0; border: 0; }
        .m5-layout .m5-privacy { margin: .3rem 0 0; padding: .3rem .4rem; font-size: .68rem; line-height: 1.15; }
        .m5-layout > section.m5-panel textarea { min-height: 6rem; }
        .m5-layout > .m5-panel { gap: .35rem; }
        .m5-layout > .m5-panel > div > label { margin-bottom: .1rem; font-size: .82rem; }
        .m5-layout > .m5-panel > div > input,
        .m5-layout > .m5-panel .m5-recipient-purpose select { min-height: 2.35rem; padding: .3rem .45rem; }
        .m5-layout > .m5-panel .m5-recipient-purpose { gap: .35rem; }
        .m5-layout > .m5-panel .m5-line-count { margin: .4rem 0 0; font-size: .85rem; }
        .m5-review-layout { grid-template-columns: minmax(0, 1.35fr) minmax(16rem, .75fr); align-items: stretch; gap: .75rem; }
        .m5-review-layout > aside { grid-template-columns: minmax(0, 1fr); align-items: start; gap: .6rem; }
        .m5-review-layout > aside .m5-panel { padding: .7rem; }
        .m5-review-layout .m5-fields textarea { min-height: 11rem; }
        .m5-panel { padding: .8rem; }
        .m5-fields textarea { min-height: 11rem; }
        .m5-step-options .button { font-size: .9rem; }
      }
      @media (max-width: 480px) {
        .m5-recipient-purpose { grid-template-columns: 1fr; }
        .m5-counter-grid { grid-template-columns: 1fr; }
        .m5-step-options { grid-template-columns: 1fr; }
        .report-bar-row { grid-template-columns: 6rem minmax(0, 1fr) 1.5rem; gap: .3rem; font-size: .8rem; }
      }
      @media (min-width: 760px) and (max-height: 600px) {
        .m5-card { gap: .25rem; margin-bottom: .1rem; padding: .35rem .7rem 0; }
        .m5-layout { gap: .35rem; }
        .m5-layout .m5-panel { padding: .4rem; }
        .m5-layout > section.m5-panel textarea { min-height: 4.5rem; }
        .m5-layout > div.m5-fields { gap: .25rem; }
      }
      @media print {
        @page { margin: 1.5cm; }
        html, body { width: auto; height: auto; overflow: visible; background: white !important; }
        body * { visibility: hidden !important; }
        #stage-content .m5-note-paper, #stage-content .m5-note-paper * { visibility: visible !important; }
        #stage-content .m5-note-paper { position: absolute; inset: 0 auto auto 0; width: 100%; max-width: none; border: 0; box-shadow: none; }
        .m5-note-paper { border-color: #1d1730; box-shadow: none; }
      }
      @media (max-width: 480px) {
      .m3-card { padding: .65rem; gap: .4rem; }
      .m3-slot-group { padding: .3rem; }
      .m3-slots { gap: .22rem; }
      .m3-slot { min-height: 2.35rem; font-size: .7rem; }
      .m3-card-pool { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-height: 700px) {
      .m3-card { gap: .25rem; margin: .05rem auto .3rem; padding: .35rem; }
      .m3-card .mission-heading { align-items: center; gap: .25rem; }
      .m3-card .mission-heading .kicker, .m3-card .phase-label { display: none; }
      .m3-card .mission-heading h1 { font-size: 1.15rem; line-height: 1; }
      .m3-card .mission-heading p:not(.kicker) { margin-top: .15rem; padding: .18rem .3rem; font-size: .72rem; }
      .m3-card .page-sticker { padding: .2rem .3rem; font-size: .65rem; }
      .m3-card .m3-word { gap: .15rem; padding: .3rem; }
      .m3-card .m3-word strong { font-size: 1.55rem; }
      .m3-card .m3-step { padding: .25rem .4rem; font-size: .8rem; }
      .m3-method-panel { max-height: 5rem; overflow-y: auto; padding: .35rem; font-size: .75rem; }
      .m3-class-grid .button { min-height: 2.75rem; padding: .25rem; font-size: .78rem; }
      .m3-syllables { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .m3-syllables .button { min-width: 0; min-height: 2.75rem; padding: .25rem; }
      .m3-choices { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-height: 460px) {
      .m3-card .page-sticker { display: none; }
    }
    @media (min-width: 880px) {
      /* El informe oculta la barra compacta y el progreso: tiene su
         propio encabezado con "Empezar de nuevo" y "Portada". */
      .page-shell.is-report .compact-bar,
      .page-shell.is-report .progress-track { display: none !important; }
      .welcome-card[data-screen="selected-profile"] { padding: clamp(1.5rem, 4vw, 2.5rem); }
      .welcome-card[data-screen="selected-profile"] h1 {
        font-size: clamp(2rem, 4.5vw, 3rem);
        line-height: 1.05;
      }
      .welcome-card[data-screen="selected-profile"] .welcome-caption { margin: .6rem 0; font-size: 1rem; }
      .welcome-card[data-screen="selected-profile"] .press-pass-preview { min-height: 4rem; margin: .8rem 0 .3rem; }
      .welcome-card[data-screen="selected-profile"] .profile-actions { gap: .65rem; margin-top: .75rem; }
      .welcome-card[data-screen="selected-profile"] .profile-actions .button { min-height: 3rem; padding: .6rem .8rem; font-size: .9rem; }
      .welcome-card[data-screen="selected-profile"] .profile-primary-action { min-height: 3.5rem; margin-top: .6rem; font-size: 1.05rem; }
      .welcome-card[data-screen="selected-profile"] .privacy-note { margin-top: .75rem; }
      #feedback-sheet { position: relative; }
      .sheet-close-x {
        position: absolute;
        top: .45rem;
        right: .45rem;
        z-index: 2;
        display: grid;
        place-items: center;
        width: 2.25rem;
        height: 2.25rem;
        border: 2px solid var(--ink);
        border-radius: 999px;
        background: var(--white);
        color: var(--ink);
        font-size: 1.35rem;
        font-weight: 900;
        line-height: 1;
        cursor: pointer;
      }
      .sheet-close-x:hover { background: var(--paper-deep); }
      .sheet-close-x:active { transform: scale(.92); }
      .feedback-sheet:not([hidden]) {
        grid-template-columns: minmax(0, 1fr);
        gap: .6rem;
        padding: 1rem 3.25rem 1rem 1.2rem;
      }
      .feedback-sheet .reaction,
      .feedback-sheet .hint-card,
      .feedback-sheet .sheet-actions { grid-column: 1 / -1; grid-row: auto; }
      .feedback-sheet .reaction { grid-template-columns: 4rem minmax(0, 1fr); }
      /* Estilo 7 (segunda revisión): el desplegable "Ir a la demo"
         cortaba el texto ("Clasificar y dec"). El menú es más ancho y
         el selector usa todo el ancho de su fila. Estas reglas viven en
         styles.css; aquí se corrigen porque este <style> se añade
         después y manda a igual especificidad. */
      .mission-menu { width: min(22rem, calc(100vw - 1.75rem)); }
      .demo-menu-item select { width: 100%; max-width: 100%; }
      .demo-menu-item { display: grid; gap: .35rem; }
      .demo-nav { display: flex; align-items: center; gap: .35rem; }
      .demo-nav select { flex: 1 1 0; width: auto; min-width: 0; }
      .demo-arrow { flex: 0 0 auto; width: 2.25rem; height: 2.25rem; padding: 0; border: 2px solid var(--ink); border-radius: .5rem; background: var(--yellow); color: var(--ink); font-size: 1.1rem; font-weight: 900; line-height: 1; cursor: pointer; }
      .demo-arrow:disabled { opacity: .35; cursor: default; }
    }
    .mission-card.m3-card {
      max-width: 56rem !important;
      gap: .8rem !important;
      margin: .3rem auto 1rem !important;
      padding: 1.2rem !important;
    }
    .m3-card .mission-heading h1 { font-size: clamp(2rem, 4vw, 2.8rem) !important; line-height: 1.06 !important; }
    .m3-card .mission-heading .kicker { font-size: .9rem !important; }
    .m3-card .mission-heading p:not(.kicker) { font-size: 1rem !important; line-height: 1.4 !important; }
    .m3-card .page-sticker { padding: .45rem .7rem !important; font-size: .9rem !important; }
    .m3-card .m3-word {
      gap: .45rem !important;
      padding: .7rem !important;
      border: 2px solid var(--ink) !important;
      border-radius: .55rem !important;
      background: var(--yellow) !important;
      box-shadow: var(--shadow-sm) !important;
    }
    .m3-card .m3-word small { font-size: .9rem !important; }
    .m3-card .m3-word strong { font-size: clamp(2.5rem, 7vw, 3rem) !important; line-height: 1.1 !important; }
    .m3-card .m3-step,
    .m3-card .m3-method-panel,
    .m3-card .m3-count,
    .m3-card .m3-checklist li { font-size: 1rem !important; line-height: 1.45 !important; }
    .m3-card .m3-step,
    .m3-card .m3-method-panel,
    .m3-card .m3-writing-support {
      padding: .75rem !important;
      border: 1px solid var(--ink) !important;
      border-radius: .45rem !important;
      background: var(--hint-soft) !important;
    }
    .m3-card .m3-method-panel { max-height: none !important; overflow: visible !important; }
    .m3-card .m3-result { padding: .9rem !important; font-size: 1.35rem !important; }
    .m3-builder,
    .m3-writing-layout,
    .m3-test-layout { grid-template-columns: minmax(0, 1fr) !important; gap: .8rem !important; }
    .m3-builder > .m3-card-pool,
    .m3-builder > .m3-slots-area,
    .m3-test-layout > * { grid-column: 1 / -1 !important; grid-row: auto !important; }
    .m3-card .m3-card-pool,
    .m3-card .m3-slots { grid-template-columns: minmax(0, 1fr) !important; gap: .5rem !important; }
    .m3-card .m3-slot-group { padding: .65rem !important; border: 2px solid var(--ink) !important; border-radius: .45rem !important; background: var(--white) !important; }
    .m3-card .m3-slot-group legend { font-size: 1rem !important; }
    .m3-card .m3-slot,
    .m3-card .m3-card-token,
    .m3-card .button { min-height: 3.5rem !important; padding: .65rem .8rem !important; font-size: 1rem !important; line-height: 1.35 !important; }
    .m3-card .m3-card-token.is-placed { opacity: .7 !important; }
    .m3-card .m3-textarea { min-height: 12rem !important; padding: .8rem !important; font-size: 1rem !important; line-height: 1.5 !important; }
    .m3-card .m3-writing-editor,
    .m3-card .m3-writing-support { gap: .7rem !important; }
    .m3-card .m3-checklist { gap: .45rem !important; }
    .m3-card .m3-checklist li { padding: .55rem .65rem !important; border-radius: .35rem !important; }
    .m3-card .m3-class-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: .5rem !important; }
    .m3-card .m3-count { padding: .75rem !important; }
    @media (max-width: 480px) {
      .mission-card.m3-card { padding: 1rem !important; }
    }
    @media (max-height: 700px) {
      .m3-card .mission-heading .kicker,
      .m3-card .phase-label,
      .m3-card .page-sticker { display: block !important; }
      .m3-card .mission-heading h1 { font-size: clamp(1.7rem, 4vw, 2.4rem) !important; line-height: 1.06 !important; }
      .m3-card .m3-step,
      .m3-card .m3-method-panel { max-height: none !important; overflow: visible !important; font-size: 1rem !important; }
      .m3-card .m3-class-grid .button,
      .m3-card .m3-syllables .button { min-height: 3.5rem !important; font-size: 1rem !important; }
    }
    .mission-card.m4-card,
    .mission-card.m5-card {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 1rem !important;
      width: min(100%, 58rem) !important;
      max-width: 58rem !important;
      margin: .4rem auto 1rem !important;
      padding: clamp(1rem, 2.5vw, 1.5rem) !important;
    }
    .m4-card > *,
    .m5-card > * { grid-column: 1 / -1 !important; min-width: 0 !important; }
    .m4-card .mission-heading,
    .m5-card .mission-heading { align-items: flex-start !important; gap: .75rem !important; }
    .m4-card .mission-heading h1,
    .m5-card .mission-heading h1 { font-size: clamp(2rem, 4vw, 2.8rem) !important; line-height: 1.06 !important; }
    .m4-card .mission-heading .kicker,
    .m5-card .mission-heading .kicker,
    .m4-card .mission-heading .m4-phase-label,
    .m5-card .mission-heading .m5-heading-label,
    .m4-card .page-sticker,
    .m5-card .page-sticker { display: block !important; font-size: 1rem !important; line-height: 1.4 !important; }
    .m4-card .m4-layout,
    .m4-card .m4-news-layout,
    .m5-card .m5-layout,
    .m5-card .m5-review-layout,
    .m5-card .m5-review-layout > aside,
    .m5-card .m5-recipient-purpose,
    .m5-card .m5-counter-grid,
    .m5-card .m5-step-options,
    .m5-card .m5-fields {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) !important;
      gap: .8rem !important;
      min-width: 0 !important;
    }
    .m4-card .m4-layout > *,
    .m4-card .m4-news-layout > *,
    .m5-card .m5-layout > *,
    .m5-card .m5-review-layout > *,
    .m5-card .m5-review-layout > aside > * { grid-column: 1 / -1 !important; grid-row: auto !important; }
    .m4-card .m4-panel,
    .m4-card .m4-news,
    .m4-card .m4-empty-panel,
    .m5-card .m5-panel,
    .m5-card .m5-step-card,
    .m5-card .m5-note-paper {
      min-width: 0 !important;
      padding: 1rem !important;
      border: 2px solid var(--ink) !important;
      border-radius: .65rem !important;
      background: var(--white) !important;
    }
    .m4-card .m4-intro,
    .m4-card .m4-hint-note,
    .m4-card .m4-progress,
    .m4-card .helper-note,
    .m4-card .m4-panel h2,
    .m5-card .m5-panel h2,
    .m5-card .m5-panel p,
    .m5-card .m5-step-card h3,
    .m5-card .m5-privacy,
    .m5-card .m5-review-status,
    .m5-card .m5-line-count,
    .m5-card .m5-field-label { font-size: 1rem !important; line-height: 1.5 !important; }
    .m4-card .m4-prompt,
    .m4-card .m4-own-sentence,
    .m4-card .m4-selected-word,
    .m5-card .m5-token,
    .m5-card .m5-practice-word { font-size: clamp(1.5rem, 4vw, 2rem) !important; line-height: 1.35 !important; }
    .m4-card .m4-options,
    .m4-card .m4-rule-options,
    .m4-card .m4-tilde-options,
    .m4-card .m4-rules,
    .m4-card .m4-form-analysis { grid-template-columns: minmax(0, 1fr) !important; gap: .65rem !important; }
    .m4-card .m4-form-analysis article { padding: .8rem !important; text-align: left !important; }
    .m4-card .m4-form-analysis strong { font-size: 1.2rem !important; }
    .m4-card .m4-form-analysis .syllable-map { justify-content: flex-start !important; flex-wrap: wrap !important; gap: .4rem !important; }
    .m4-card .m4-form-analysis .syllable-chip { min-width: 2.5rem !important; padding: .4rem .55rem !important; font-size: 1rem !important; }
    .m4-card .m4-form-analysis .syllable-chip small { display: block !important; font-size: .85rem !important; }
    .m4-card .m4-news { gap: .4rem !important; padding: 1rem !important; }
    .m4-card .m4-news h2 { font-size: 1.35rem !important; line-height: 1.25 !important; }
    .m4-card .m4-news-line { padding: .45rem .5rem !important; font-size: 1rem !important; line-height: 1.6 !important; }
    .m4-card .m4-word-link {
      display: inline-flex !important;
      min-height: 3.5rem !important;
      align-items: center !important;
      margin: .15rem .1rem !important;
      padding: .35rem .55rem !important;
      border: 2px solid transparent !important;
      font: inherit !important;
      font-weight: 700 !important;
      vertical-align: middle !important;
    }
    .m4-card .m4-word-link:hover { border-color: var(--ink) !important; }
    .m4-card .m4-rules .button,
    .m4-card .m4-options .button,
    .m4-card .m4-tilde-options .button,
    .m4-card .m4-produced,
    .m5-card .button,
    .m5-card .m5-ignore-link,
    .m5-card .m5-fields select,
    .m5-card .m5-fields input,
    .m5-card .m5-fields textarea,
    .m5-card .m5-checklist label {
      min-height: 3.5rem !important;
      padding: .65rem .8rem !important;
      font-size: 1rem !important;
      line-height: 1.4 !important;
    }
    .m4-card .m4-produced { min-height: 12rem !important; }
    .m5-card .m5-fields textarea { min-height: 8rem !important; }
    .m5-card .m5-fields label { font-size: 1rem !important; line-height: 1.4 !important; }
    .m5-card .m5-checklist { gap: .55rem !important; }
    .m5-card .m5-checklist label { align-items: center !important; gap: .7rem !important; border: 1px solid var(--ink) !important; }
    .m5-card .m5-checklist input { width: 1.4rem !important; height: 1.4rem !important; min-height: 1.4rem !important; flex: 0 0 auto !important; padding: 0 !important; }
    .m5-card .m5-ignore-link {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 100% !important;
      border: 2px solid var(--ink) !important;
      border-radius: .45rem !important;
      background: var(--hint-soft) !important;
      color: var(--ink) !important;
      text-underline-offset: .2em !important;
    }
    .m5-card .m5-ignore-link:hover { background: var(--yellow) !important; color: var(--ink) !important; }
    .m5-card .m5-step-options .button,
    .m5-card .m5-finding-nav .button { min-height: 2.75rem !important; font-size: .9rem !important; }
    .m5-card .m5-note-paper { max-height: none !important; overflow: visible !important; padding: 1rem !important; }
    .m5-card .m5-note-masthead { flex-wrap: wrap !important; font-size: .95rem !important; line-height: 1.4 !important; }
    .mission-end[data-screen="report"] {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 1rem !important;
      max-width: 58rem !important;
      margin: .4rem auto 1rem !important;
      padding: clamp(1rem, 2.5vw, 1.5rem) !important;
      text-align: left !important;
    }
    .mission-end[data-screen="report"] > * { grid-column: 1 / -1 !important; min-width: 0 !important; }
    .mission-end[data-screen="report"] h1 { font-size: clamp(2rem, 4vw, 2.8rem) !important; line-height: 1.06 !important; }
    .mission-end[data-screen="report"] h2 { margin: .35rem 0 !important; font-size: 1.5rem !important; line-height: 1.2 !important; }
    .mission-end[data-screen="report"] > p,
    .mission-end[data-screen="report"] .m5-rubric-note p,
    .mission-end[data-screen="report"] .m5-rubric-note li { font-size: 1rem !important; line-height: 1.5 !important; }
    .mission-end[data-screen="report"] .end-score { padding: .8rem 1rem !important; font-size: 1.25rem !important; }
    .mission-end[data-screen="report"] .reaction { grid-template-columns: 5rem minmax(0, 1fr) !important; gap: .8rem !important; max-width: none !important; }
    .mission-end[data-screen="report"] .reaction-art { width: 5rem !important; height: 5rem !important; }
    .mission-end[data-screen="report"] .reaction-art svg { width: 3.5rem !important; height: 3.5rem !important; }
    .mission-end[data-screen="report"] .speech { padding: .8rem !important; font-size: 1.05rem !important; }
    .mission-end[data-screen="report"] .history-list { grid-template-columns: minmax(0, 1fr) !important; gap: .5rem !important; }
    .mission-end[data-screen="report"] .history-item { padding: .75rem !important; font-size: 1rem !important; line-height: 1.4 !important; }
    .mission-end[data-screen="report"] .history-item small { font-size: .95rem !important; }
    .mission-end[data-screen="report"] .report-bar-row { grid-template-columns: minmax(0, 1fr) 3rem !important; gap: .5rem !important; font-size: 1rem !important; }
    .mission-end[data-screen="report"] .report-bar-track { grid-column: 1 / -1 !important; grid-row: 2 !important; height: 1.25rem !important; }
    .mission-end[data-screen="report"] .report-bar-row strong { grid-column: 2 !important; grid-row: 1 !important; text-align: right !important; }
    .mission-end[data-screen="report"] .m5-practice .m5-step-options { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
    .mission-end[data-screen="report"] .m5-practice .button { min-height: 3.5rem !important; padding: .7rem 1rem !important; font-size: 1.15rem !important; }
    .mission-end[data-screen="report"] .m5-report-note { max-height: none !important; overflow: visible !important; }
    .mission-end[data-screen="report"] .profile-actions { display: grid !important; grid-template-columns: minmax(0, 1fr) !important; gap: .65rem !important; }
    /* Décima tanda: en una columna el panel de acciones sube tras la
       introducción (en escritorio va en la esquina superior derecha). */
    .mission-end[data-screen="report"] .report-top-actions {
      grid-row: 4 !important;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
    }
    /* Decimoséptima tanda: el informe va en dos columnas independientes
       (cada una fluye sola); en una columna se apilan. */
    .mission-end[data-screen="report"] .report-columns {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) !important;
      gap: .6rem !important;
      align-items: start !important;
      min-width: 0 !important;
    }
    .mission-end[data-screen="report"] .report-col {
      display: flex !important;
      flex-direction: column !important;
      gap: .3rem !important;
      min-width: 0 !important;
    }
    .mission-end[data-screen="report"] .profile-actions .button { min-height: 3.5rem !important; padding: .65rem .8rem !important; font-size: 1rem !important; }
    @media (max-width: 480px) {
      .mission-card.m4-card,
      .mission-card.m5-card,
      .mission-end[data-screen="report"] { padding: 1rem !important; }
      .mission-end[data-screen="report"] .reaction { grid-template-columns: minmax(0, 1fr) !important; }
    }
    @media (min-width: 1100px) {
      .page-shell {
        width: min(calc(100% - 3.5rem), 90rem) !important;
      }
      .paperhead {
        padding: .25rem 1.5rem 0 !important;
      }
      .compact-bar {
        min-height: 2.65rem !important;
        gap: .55rem !important;
      }
      .compact-score,
      .compact-streak,
      .menu-toggle {
        min-height: 2.35rem !important;
      }
      .menu-toggle {
        width: 2.6rem !important;
        height: 2.35rem !important;
      }
      .progress-track {
        height: .55rem !important;
        margin: .05rem 0 .2rem !important;
      }
      .stage {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) !important;
        grid-template-rows: minmax(0, 1fr) auto !important;
        align-content: start !important;
        gap: .45rem 1rem !important;
        padding: .45rem 1.5rem .65rem !important;
      }
      #stage-content {
        grid-column: 1 / -1 !important;
        grid-row: 1 !important;
        min-height: 0 !important;
        /* Estilo 1 (segunda revisión): el hueco crema de 300–500 px bajo
           casi todas las tarjetas. La pantalla se centra en vertical
           dentro de la fila: con margin auto el contenido corto queda
           centrado y el largo sigue empezando arriba y desplazándose. */
        display: flex !important;
        flex-direction: column !important;
      }
      #stage-content > * {
        margin-top: auto !important;
        margin-bottom: auto !important;
      }
      #action-bar {
        position: sticky !important;
        grid-template-columns: minmax(0, 1fr) minmax(12rem, .35fr) !important;
        grid-column: 1 / -1 !important;
        grid-row: 2 !important;
        bottom: 0 !important;
        gap: .55rem !important;
        margin: 0 !important;
        padding: .35rem !important;
        border-radius: .65rem !important;
        background: var(--paper) !important;
        box-shadow: 0 -3px 0 rgba(29, 23, 48, .12) !important;
      }
      #action-bar:not(:has(#secondary-action:not([hidden]))) {
        grid-template-columns: minmax(0, 1fr) !important;
      }
      #action-bar .button {
        min-height: 3rem !important;
        padding: .45rem .8rem !important;
        font-size: 1rem !important;
      }
      /* La barra fija cubría el contador y la última fila de comodines
         en M5: la tarjeta necesita aire abajo para que su contenido
         suba por encima de la barra al bajar. */
      .m5-card { padding-bottom: 6rem !important; }
      /* El aire no bastó: el borrador bajaba con toda la página y la
         barra fija lo tapaba. Como en la revisión, el contenido baja
         dentro de su propio área y la barra queda fija abajo sin
         tapar nada. */
      .stage:has(.m5-card) { overflow: hidden !important; }
      .stage:has(.m5-card) > #stage-content { overflow-y: auto !important; overscroll-behavior: contain; }
      .stage:has(.m5-card) > #action-bar { position: static !important; align-self: end !important; }
      /* Novena tanda (remodelado): la hoja ya no empuja el contenido.
         Antes era un elemento en flujo bajo la tarjeta: al abrirse
         empujaba la barra y el pie hacia abajo y al cerrarse todo
         volvía a subir (eso es lo que se veía "moverse" al hacer
         clic). Ahora flota fija abajo, centrada con márgenes (sin
         transform, para no romper la animación sheet-up), por encima
         de la barra; abrirla o cerrarla no mueve nada más. */
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet {
        position: fixed !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 1.5rem !important;
        z-index: 40 !important;
        /* Estilo 9 (segunda revisión): la hoja medía 48rem y la tarjeta
           56rem, así que quedaba estrecha y centrada con hueco a ambos
           lados. Ahora tiene el mismo ancho que la actividad. */
        width: min(56rem, calc(100vw - 2rem)) !important;
        max-height: min(40dvh, 22rem) !important;
        margin: 0 auto !important;
        padding: .65rem 3rem .65rem .65rem !important;
        overflow: auto !important;
        grid-template-columns: minmax(0, 1fr) !important;
      }
      /* Decimoquinta tanda: la hoja de M1 se veía en dos columnas (la
         reacción en una columna estrecha a la izquierda y el mapa de
         sílabas a la derecha) mientras M2 y M3 se veían en una sola.
         Se fuerza una sola columna y todos los hijos a ancho completo,
         con la especificidad alta del :has() para que nada la vuelva
         a partir en dos. */
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .reaction,
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .syllable-map,
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .hint-card,
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .sheet-actions {
        grid-column: 1 / -1 !important;
        grid-row: auto !important;
      }
      /* La hoja ya no reserva 24rem fijos: ese padding dejaba medio
         metro de hueco invisible y movía la tarjeta aunque ya se viera
         entera. Ahora abrirHoja() mide el solape real y solo sube lo
         justo, solo cuando la hoja tapa de verdad la tarjeta. */
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .reaction {
        grid-template-columns: 4rem minmax(0, 1fr) !important;
        gap: .5rem !important;
      }
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .reaction-art {
        width: 4rem !important;
        height: 4rem !important;
      }
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .reaction-art svg {
        width: 3rem !important;
        height: 3rem !important;
      }
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .speech,
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .hint-card {
        padding: .55rem !important;
        font-size: 1rem !important;
        line-height: 1.35 !important;
      }
      #stage:has(#feedback-sheet:not([hidden])) #feedback-sheet .sheet-actions .button {
        min-height: 3rem !important;
        font-size: 1rem !important;
      }
      /* Decimoséptima tanda: la portada deja de estirarse con hueco abajo;
         la tarjeta mide lo que ocupa su contenido y la ilustración llena
         la columna derecha junto al formulario. */
      .welcome-card:not([data-screen="selected-profile"]) {
        display: grid !important;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr) !important;
        align-content: start !important;
        gap: .5rem .9rem !important;
        width: 100% !important;
        max-width: 76rem !important;
        margin: .1rem auto !important;
        padding: 1rem 1.2rem !important;
        text-align: left !important;
        min-height: 0 !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .kicker,
      .welcome-card:not([data-screen="selected-profile"]) > h1,
      .welcome-card:not([data-screen="selected-profile"]) > .welcome-caption,
      .welcome-card:not([data-screen="selected-profile"]) > .how-it-works,
      .welcome-card:not([data-screen="selected-profile"]) > .privacy-note {
        grid-column: 1 / -1 !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) .welcome-form {
        grid-column: 1 !important;
        align-content: start !important;
        gap: .4rem !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) .welcome-form input,
      .welcome-card:not([data-screen="selected-profile"]) .welcome-form .button {
        min-height: 3rem !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .cover-art {
        grid-column: 2 !important;
        align-self: start !important;
        margin: 0 !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .cover-art img {
        height: 13rem !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .profile-picker {
        grid-column: 1 / -1 !important;
      }
      .profile-list {
        grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)) !important;
        gap: .6rem !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .profile-actions {
        grid-column: 1 / -1 !important;
        margin-top: .4rem !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .profile-actions .button {
        flex: 0 1 auto !important;
        min-height: 3.25rem !important;
        padding-inline: 1.5rem !important;
        border-radius: 999px !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .cover-actions {
        grid-column: 1 / -1 !important;
        display: flex !important;
        flex-wrap: wrap !important;
        justify-content: center !important;
        gap: .6rem !important;
        margin-top: .4rem !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .cover-actions .button {
        flex: 0 1 auto !important;
        min-height: 3.25rem !important;
        padding-inline: 1.5rem !important;
        border-radius: 999px !important;
      }
      .welcome-card .welcome-form .button[type="submit"] {
        width: fit-content !important;
        justify-self: center !important;
        border-radius: 999px !important;
      }
      .mission-end:not([data-screen="report"]) {
        max-width: 62rem !important;
        padding: 1.6rem 1.8rem !important;
        text-align: left !important;
      }
      .profile-picker .button,
      .welcome-card:not([data-screen="selected-profile"]) > .button {
        min-height: 3rem !important;
        margin: 0 !important;
        font-size: 1rem !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .button:not(.button-wide) {
        width: 100% !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) > .how-it-works {
        grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
        gap: .4rem !important;
        margin: .15rem 0 !important;
      }
      .welcome-card:not([data-screen="selected-profile"]) .how-step {
        min-height: 3rem !important;
        padding: .35rem .45rem !important;
        font-size: 1rem !important;
      }
      /* Decimoséptima tanda: la bienvenida es una credencial compacta con
         avatar y puntaje en píldora; la tarjeta mide lo que ocupa y ya no
         queda hueca abajo. El botón principal pasa a amarillo. */
      .welcome-card[data-screen="selected-profile"] {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) !important;
        align-content: start !important;
        gap: .6rem !important;
        width: min(100%, 56rem) !important;
        max-width: 56rem !important;
        margin: .1rem auto !important;
        padding: 1.1rem 1.4rem !important;
        min-height: 0 !important;
      }
      .welcome-card[data-screen="selected-profile"] .profile-welcome {
        gap: 1rem !important;
      }
      .welcome-card[data-screen="selected-profile"] .profile-welcome .profile-avatar {
        width: 5rem !important;
        height: 5rem !important;
        font-size: 1.8rem !important;
      }
      .welcome-card[data-screen="selected-profile"] .profile-welcome-info h1 {
        font-size: clamp(1.8rem, 3.5vw, 2.6rem) !important;
      }
      .welcome-card[data-screen="selected-profile"] .profile-primary-action {
        width: fit-content !important;
        justify-self: center !important;
        min-height: 3.5rem !important;
        margin-top: .2rem !important;
        font-size: 1.1rem !important;
        background: var(--yellow) !important;
        color: var(--ink) !important;
        border-radius: 999px !important;
      }
      .welcome-card[data-screen="selected-profile"] .profile-admin {
        width: 100% !important;
        margin: .1rem 0 !important;
      }
      .welcome-card[data-screen="selected-profile"] .profile-admin summary {
        min-height: 2.75rem !important;
        font-size: 1rem !important;
      }
      .welcome-card[data-screen="selected-profile"] .profile-actions {
        grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
        gap: .4rem !important;
      }
      .welcome-card[data-screen="selected-profile"] .profile-actions .button {
        min-height: 3rem !important;
        font-size: 1rem !important;
        border-radius: 999px !important;
      }
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) {
        display: grid !important;
        grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr) !important;
        align-content: start !important;
        gap: .55rem .9rem !important;
        width: 100% !important;
        max-width: none !important;
        margin: 0 auto !important;
        padding: .7rem .85rem !important;
      }
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) > .mission-heading {
        grid-column: 1 / -1 !important;
        margin: 0 !important;
      }
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) > .word-banner {
        grid-column: 1 !important;
        grid-row: 2 / span 4 !important;
        align-self: stretch !important;
        min-height: 12rem !important;
      }
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) > .syllable-list,
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) > .choice-group,
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) > .attempt-note,
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) > .helper-note {
        grid-column: 2 !important;
        align-self: center !important;
      }
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) .choice-group .choice-row {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: .45rem !important;
      }
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) .choice-button,
      .mission-card:not(.m3-card):not(.m4-card):not(.m5-card) .syllable-button {
        min-height: 3rem !important;
        font-size: 1rem !important;
      }
      .mission-card.m3-card {
        grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr) !important;
        align-content: start !important;
        gap: .4rem .75rem !important;
        width: 100% !important;
        max-width: none !important;
        margin: 0 auto !important;
        padding: .55rem .75rem !important;
      }
      .m3-card > .mission-heading,
      .m3-card > .phase-label {
        grid-column: 1 / -1 !important;
      }
      .m3-card > .m3-word {
        grid-column: 1 !important;
        /* Antes era fila 3: la caja de la palabra empezaba a la altura
           de los botones de sílabas, un renglón por debajo de la
           instrucción, y quedaba desnivelada. Ahora arranca en la
           fila 2, a la misma altura que la primera instrucción, y su
           contenido queda centrado en vertical. Solo afecta a guiado
           y huecos: en prueba la palabra no es hija directa de la
           tarjeta, y en construcción/texto no hay caja de palabra. */
        grid-row: 2 / span 6 !important;
        align-self: stretch !important;
        align-content: center !important;
        padding: .65rem !important;
      }
      .m3-card > .m3-step,
      .m3-card > .m3-syllables,
      .m3-card > .syllable-map,
      .m3-card > .m3-count,
      .m3-card > .m3-result,
      .m3-card > .helper-note,
      .m3-card > .m3-builder,
      .m3-card > .m3-writing-layout,
      .m3-card > .m3-test-layout,
      .m3-card > .m3-method-panel {
        grid-column: 2 !important;
        margin-block: 0 !important;
      }
      .m3-card > .m3-writing-layout,
      .m3-card > .m3-test-layout {
        grid-column: 1 / -1 !important;
      }
      .m3-card .m3-builder {
        display: grid !important;
        grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr) !important;
        gap: .45rem !important;
      }
      .m3-card .m3-builder > .m3-step,
      .m3-card .m3-builder > .m3-slots-area {
        grid-column: 1 / -1 !important;
      }
      .m3-card .m3-builder > .m3-card-pool {
        grid-column: 1 !important;
        grid-row: 3 !important;
      }
      .m3-card .m3-builder > .m3-slots-area {
        grid-column: 2 !important;
        grid-row: 3 !important;
      }
      .m3-card.m3-builder {
        grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr) !important;
      }
      .m3-card.m3-builder > .mission-heading,
      .m3-card.m3-builder > .m3-step {
        grid-column: 1 / -1 !important;
      }
      .m3-card.m3-builder > .m3-card-pool {
        grid-column: 1 !important;
        grid-row: 3 !important;
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        gap: .25rem !important;
      }
      .m3-card.m3-builder .m3-card-pool > button {
        width: 100% !important;
        min-width: 0 !important;
        min-height: 48px !important;
        height: auto !important;
        padding: .25rem !important;
        font-size: 1rem !important;
        line-height: 1.15 !important;
        white-space: normal !important;
        overflow-wrap: anywhere !important;
      }
      .m3-card.m3-builder .m3-slot {
        width: 100% !important;
        min-width: 0 !important;
        min-height: 48px !important;
        height: auto !important;
        padding: .3rem !important;
        line-height: 1.15 !important;
        white-space: normal !important;
        overflow-wrap: anywhere !important;
      }
      .m3-card.m3-builder > .m3-slots-area {
        display: grid !important;
        grid-column: 2 !important;
        grid-row: 3 !important;
        grid-template-columns: minmax(0, 1fr) !important;
        align-content: start !important;
        align-items: start !important;
        gap: .3rem !important;
      }
      .m3-card.m3-builder .m3-slots {
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      }
      .m3-card.m3-builder .m3-slot-group:nth-of-type(2) .m3-slots {
        grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
      }
      .m3-card.m3-builder .m3-slot-group {
        width: 100% !important;
        min-width: 0 !important;
        min-inline-size: 0 !important;
        padding: .35rem !important;
      }
      .m3-card .m3-card-pool,
      .m3-card .m3-slots {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: .35rem !important;
      }
      .m3-card .m3-slot,
      .m3-card .m3-card-token,
      .m3-card .button {
        min-height: 3rem !important;
        padding: .45rem .55rem !important;
        font-size: 1rem !important;
      }
      .m3-card .m3-writing-layout,
      .m3-card .m3-test-layout {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: .55rem !important;
      }
      .m3-card .m3-writing-layout > *,
      .m3-card .m3-test-layout > * {
        grid-column: auto !important;
        grid-row: auto !important;
      }
      .m3-card .m3-writing-layout > .m3-step,
      .m3-card .m3-test-layout > .m3-step {
        grid-column: 1 / -1 !important;
      }
      .m3-card .m3-textarea {
        min-height: 7rem !important;
        height: 8rem !important;
        padding: .55rem !important;
        font-size: 1rem !important;
      }
      .mission-card.m4-card,
      .mission-card.m5-card {
        width: 100% !important;
        max-width: none !important;
        margin: 0 auto !important;
        padding: .6rem .8rem !important;
        gap: .45rem .8rem !important;
      }
      .m4-card > .mission-heading,
      .m5-card > .mission-heading {
        grid-column: 1 / -1 !important;
        margin: 0 !important;
      }
      .m4-card .m4-intro,
      .m5-card > .m4-intro {
        grid-column: 1 / -1 !important;
        margin: 0 !important;
        font-size: 1rem !important;
        line-height: 1.3 !important;
      }
      .m4-card .m4-layout {
        display: grid !important;
        grid-template-columns: minmax(0, 1.2fr) minmax(19rem, .8fr) !important;
        /* Novena tanda: con start, la columna corta (el aside) quedaba
           ~90 px más baja que la del editor. Con stretch, los dos
           paneles igualan su altura. */
        align-items: stretch !important;
        gap: .6rem !important;
      }
      .m4-card .m4-layout > .m4-panel:first-child {
        display: grid !important;
        grid-column: 1 !important;
        grid-template-columns: minmax(0, 1fr) !important;
        align-content: start !important;
        gap: .45rem !important;
        padding: .65rem !important;
      }
      /* Estilo 4 (segunda revisión): en M4-C el panel es hijo único y
         quedaba solo en la primera columna (~55% del ancho). Con un
         solo panel, ocupa todo el ancho de la tarjeta. */
      .m4-card .m4-layout > .m4-panel:only-child { grid-column: 1 / -1 !important; }
      .m4-card .m4-layout > aside {
        grid-column: 2 !important;
        grid-row: 1 !important;
        padding: .65rem !important;
      }
      .m4-card .m4-layout > .m4-panel:first-child > h2 {
        grid-column: 1 / -1 !important;
        margin: 0 !important;
      }
      .m4-card .m4-prompt,
      .m4-card .m4-selected-word {
        grid-column: 1 / -1 !important;
        align-self: center !important;
        margin: 0 !important;
        padding: .55rem !important;
      }
      .m4-card .m4-options,
      .m4-card .m4-form-analysis {
        grid-column: 1 / -1 !important;
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        gap: .35rem !important;
        margin: 0 !important;
      }
      .m4-card .m4-rule-options,
      .m4-card .m4-tilde-options,
      .m4-card .m4-rules {
        grid-column: 1 / -1 !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: .35rem !important;
        margin: 0 !important;
      }
      .m4-card .m4-form-analysis article {
        padding: .45rem !important;
      }
      .m4-card .m4-form-analysis .syllable-chip {
        min-height: 2.4rem !important;
        padding: .3rem .4rem !important;
        font-size: 1rem !important;
      }
      .m4-card .m4-news-layout {
        display: grid !important;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr) !important;
        /* Estilo 5 (segunda revisión): el panel derecho quedaba mucho
           más corto que la noticia y dejaba blanco debajo. Con stretch
           ambos paneles igualan su altura. */
        align-items: stretch !important;
        gap: .6rem !important;
      }
      .m4-card .m4-news-layout > * {
        grid-column: auto !important;
      }
      .m4-card .m4-news,
      .m4-card .m4-panel,
      .m4-card .m4-empty-panel {
        padding: .65rem !important;
      }
      .m4-card .m4-layout > .m4-empty-panel {
        align-self: start !important;
        align-content: start !important;
        justify-items: start !important;
        min-height: 0 !important;
        text-align: left !important;
      }
      .m4-card .m4-news-layout > .m4-empty-panel {
        align-self: start !important;
        align-content: start !important;
        justify-items: start !important;
        min-height: 0 !important;
        text-align: left !important;
      }
      .m4-card .m4-news-line {
        padding: .3rem .4rem !important;
        line-height: 1.35 !important;
      }
      .m4-card .m4-word-link,
      .m4-card .m4-options .button,
      .m4-card .m4-rules .button,
      .m4-card .m4-tilde-options .button,
      .m4-card .m4-produced {
        min-height: 3rem !important;
        padding: .4rem .55rem !important;
        font-size: 1rem !important;
      }
      .m4-card .m4-produced {
        min-height: 8rem !important;
      }
      .mission-card.m5-card {
        grid-template-columns: minmax(0, 1fr) !important;
      }
      .m5-card .m5-layout {
        display: grid !important;
        grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr) !important;
        align-items: start !important;
        gap: .6rem !important;
      }
      .m5-card .m5-layout > * {
        grid-column: auto !important;
      }
      .m5-card .m5-layout > section.m5-panel,
      .m5-card .m5-layout > div.m5-fields {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) !important;
        align-content: start !important;
        gap: .4rem !important;
      }
      .m5-card .m5-recipient-purpose {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: .4rem !important;
      }
      .m5-card .m5-layout .m5-panel,
      .m5-card .m5-panel,
      .m5-card .m5-step-card,
      .m5-card .m5-note-paper {
        padding: .65rem !important;
      }
      .m5-card .m5-counter-grid {
        gap: .3rem !important;
        margin: .3rem 0 !important;
      }
      .m5-card .m5-counter {
        padding: .35rem !important;
        font-size: .85rem !important;
      }
      .m5-card .m5-checklist {
        gap: .35rem !important;
        margin-top: .25rem !important;
      }
      .m5-card .m5-checklist label {
        min-height: 3rem !important;
        padding: .4rem .5rem !important;
        font-size: 1rem !important;
        line-height: 1.25 !important;
      }
      .m5-card .m5-fields select,
      .m5-card .m5-fields input,
      .m5-card .m5-fields textarea {
        min-height: 3rem !important;
        padding: .4rem .55rem !important;
        font-size: 1rem !important;
      }
      .m5-card .m5-fields textarea {
        min-height: 11rem !important;
        height: auto !important;
      }
      .m5-card .m5-review-layout {
        display: grid !important;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, .75fr) minmax(0, .6fr) !important;
        grid-template-areas:
          "editor finding evidence"
          "editor finding evidence"
          "checklist checklist checklist"
          !important;
        /* Estilo 2 (segunda revisión): las columnas quedaban desiguales
           y el área "requirements" vacía (el panel se quitó) dejaba
           hueco. Ahora son dos columnas de igual altura y el "?" vive
           dentro del panel de detectadas, no en una columna propia. */
        align-items: stretch !important;
        gap: .45rem .65rem !important;
      }
      @media (min-width: 760px) {
        .stage:has(.m5-review-card) {
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          padding-bottom: .1rem !important;
        }
        .stage:has(.m5-review-card) > #stage-content {
          flex: 0 0 auto !important;
          width: 100% !important;
        }
        .stage:has(.m5-review-card) > #action-bar {
          position: static !important;
          grid-row: auto !important;
          margin-top: .4rem !important;
        }
      }
      .m5-card .m5-review-layout > .m5-panel:first-child {
        display: contents !important;
      }
      .m5-card .m5-review-layout .m5-editor-area {
        display: grid !important;
        grid-area: editor !important;
        /* Estilo 2: el cuadro de la nota crece con la columna (antes
           quedaba corto y dejaba un hueco blanco enorme debajo). */
        grid-template-rows: auto minmax(0, 1fr) !important;
        align-content: stretch !important;
        gap: .4rem !important;
        min-width: 0 !important;
      }
      .m5-card .m5-review-layout .m5-editor-area > h2 {
        margin: 0 !important;
        font-size: 1rem !important;
      }
      .m5-card .m5-review-layout .m5-editor-area > .m5-fields {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) !important;
        grid-template-rows: auto auto auto minmax(11rem, 1fr) !important;
        align-content: stretch !important;
        gap: .35rem !important;
        min-width: 0 !important;
      }
      .m5-card .m5-review-layout #m5-current-finding {
        grid-area: finding !important;
        min-width: 0 !important;
      }
      .m5-card .m5-review-layout #m5-current-finding:not([hidden]) {
        display: flex !important;
        flex-direction: column !important;
      }
      .m5-card .m5-review-layout #m5-evidence-area {
        grid-area: evidence !important;
        display: flex !important;
        flex-direction: column !important;
        min-width: 0 !important;
      }
      .m5-card .m5-review-layout #m5-evidence-area .m5-evidence {
        flex: 1 1 auto !important;
      }
      .m5-card .m5-review-layout #m5-review-stale {
        grid-area: finding !important;
      }
      .m5-card .m5-review-layout > .m5-review-sidebar {
        display: contents !important;
      }
      .m5-card .m5-review-layout > .m5-review-sidebar > fieldset {
        grid-area: checklist !important;
        min-width: 0 !important;
        margin: 0 !important;
      }
      .m5-card .m5-review-layout > .m5-review-sidebar > .m5-requirements {
        grid-area: requirements !important;
      }
      .m5-card .m5-review-layout .m5-privacy {
        grid-area: privacy !important;
        margin: 0 !important;
        padding: .45rem !important;
        font-size: .85rem !important;
      }
      .m5-card .m5-review-sidebar .m5-line-count,
      .m5-card .m5-review-sidebar .m5-panel > p {
        font-size: .9rem !important;
        line-height: 1.25 !important;
      }
      .m5-card .m5-review-sidebar > .m5-requirements > p:last-child {
        font-size: .82rem !important;
        line-height: 1.25 !important;
      }
      .m5-card .m5-review-sidebar .m5-checklist label {
        min-height: 2.5rem !important;
        padding: .25rem .35rem !important;
        font-size: .85rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-sidebar .m5-checklist {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: .2rem !important;
        margin-top: .25rem !important;
      }
      .m5-card .m5-review-sidebar > fieldset > p {
        margin: .25rem 0 0 !important;
        font-size: .82rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-layout .m5-evidence h3 {
        font-size: .9rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-layout .m5-evidence-legend,
      .m5-card .m5-review-layout .m5-evidence .m5-review-status {
        margin: .15rem 0 !important;
        font-size: .84rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-layout .m5-evidence-list { gap: .15rem !important; margin-top: .2rem !important; }
      .m5-card .m5-review-layout .m5-privacy {
        font-size: .84rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-layout .m5-privacy {
        position: relative !important;
        z-index: 3;
        display: flex;
        justify-content: flex-end;
        align-self: start;
        overflow: visible;
        padding: 0 !important;
        background: transparent !important;
      }
      .m5-card .m5-engine-info { position: relative; }
      .m5-card .m5-engine-info summary {
        display: grid;
        width: 2.25rem;
        height: 2.25rem;
        place-items: center;
        border: 2px solid var(--ink);
        border-radius: 50%;
        background: var(--hint-soft);
        box-shadow: 0 2px 0 var(--ink);
        font-size: 1.1rem;
        font-weight: 900;
        cursor: pointer;
        list-style: none;
      }
      .m5-card .m5-engine-info summary::-webkit-details-marker { display: none; }
      .m5-card .m5-engine-info summary:hover { background: var(--yellow); }
      .m5-card .m5-engine-message {
        position: absolute;
        top: calc(100% + .45rem);
        right: 0;
        z-index: 10;
        width: min(22rem, calc(100vw - 2rem));
        padding: .65rem .75rem;
        border: 2px solid var(--ink);
        border-radius: .75rem;
        background: var(--white);
        box-shadow: var(--shadow-sm);
        font-size: .82rem;
        line-height: 1.3;
      }
      .m5-card .m5-engine-message p { margin: .2rem 0 0 !important; }
      .m5-card .m5-engine-message strong { display: block; }
      .m5-card .m5-review-layout .m5-finding-nav { gap: .2rem; margin: .2rem 0; }
      .m5-card .m5-review-layout .m5-finding-nav .button {
        min-height: 2.2rem !important;
        padding: .2rem .4rem !important;
        font-size: .78rem !important;
        line-height: 1.1 !important;
        box-shadow: 0 1px 0 rgba(29, 23, 48, .12);
      }
      .m5-card .m5-review-layout .m5-token {
        padding: .12rem .35rem !important;
        font-size: .9rem !important;
        line-height: 1.1 !important;
      }
      .m5-card .m5-review-layout #m5-current-finding > p {
        margin: .2rem 0 !important;
        font-size: .85rem !important;
        line-height: 1.25 !important;
      }
      .m5-card .m5-review-sidebar > .m5-requirements {
        padding: .5rem !important;
      }
      .m5-card .m5-review-sidebar > .m5-requirements h2 {
        margin-bottom: .25rem !important;
        font-size: .95rem !important;
      }
      .m5-card .m5-review-sidebar .m5-checklist input {
        width: 1.15rem !important;
        height: 1.15rem !important;
        min-height: 1.15rem !important;
      }
      .m5-card .m5-review-layout .m5-fields > input {
        min-height: 2.5rem !important;
        padding: .35rem .5rem !important;
      }
      .m5-card .m5-review-layout .m5-fields > textarea {
        height: 5.2rem !important;
        min-height: 5.2rem !important;
        padding: .35rem .5rem !important;
      }
      .m5-card .m5-review-layout .m5-fields > label {
        font-size: .85rem !important;
        line-height: 1.2 !important;
      }
      .m5-review-card .mission-heading h1 {
        font-size: 2.25rem !important;
        line-height: 1.1 !important;
      }
      .m5-review-card .mission-heading > div:first-child { flex: 1 1 auto; min-width: 0; }
      .m5-review-card .mission-heading .m5-heading-label {
        max-width: none !important;
        font-size: .85rem !important;
        line-height: 1.25 !important;
      }
      @media (min-width: 760px) and (max-height: 740px) {
        .m5-review-card {
          gap: .3rem !important;
          margin: .05rem auto .2rem !important;
          padding: .2rem .7rem !important;
        }
        .m5-review-card .mission-heading { gap: .35rem !important; }
        .m5-review-card .mission-heading h1 { font-size: 2rem !important; }
        .m5-review-card .mission-heading .m5-heading-label {
          margin-top: .35rem !important;
          padding: .25rem .4rem !important;
        }
        .m5-review-card .m5-review-layout { row-gap: .2rem !important; }
        .m5-review-card .m5-editor-area > .m5-fields { gap: .2rem !important; }
        .m5-review-card .m5-editor-area .m5-fields > textarea {
          height: 4.2rem !important;
          min-height: 4.2rem !important;
        }
      }
      @media (min-width: 1500px) and (min-height: 850px) {
        .m5-review-card .m5-editor-area .m5-fields > textarea {
          height: 15rem !important;
          min-height: 15rem !important;
        }
      }
      .m5-card .m5-finding-nav .button,
      .m5-card .m5-step-options .button,
      .m5-card .m5-ignore-link {
        min-height: 2.75rem !important;
        padding: .4rem .55rem !important;
        font-size: 1rem !important;
      }
      .m5-card .m5-finding-nav .button {
        min-height: 2.2rem !important;
        padding: .2rem .4rem !important;
        font-size: .78rem !important;
        line-height: 1.1 !important;
      }
      .m5-card .m5-ignore-link {
        width: auto !important;
      }
      .m5-card .m5-step-options {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      }
      .m5-card .m5-step-card h3,
      .m5-card .m5-panel h2 {
        margin-block: .2rem !important;
        font-size: 1rem !important;
      }
      /* Decimoséptima tanda: las secciones medias van en .report-columns,
         dos columnas independientes (cada una fluye sola). Antes las
         secciones iban emparejadas por filas y la fila "barras + historial"
         dejaba un hueco en blanco bajo "Aún no hay ediciones anteriores"
         (la nota no podía subir). Ahora el historial queda compacto arriba
         y la nota sube justo debajo, sin hueco. */
      .mission-end[data-screen="report"] {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
        grid-template-areas:
          "kicker kicker"
          "title top-actions"
          "intro top-actions"
          "reaction reaction"
          "score seals"
          "columns columns" !important;
        align-content: start !important;
        gap: .3rem .8rem !important;
        width: 100% !important;
        max-width: none !important;
        margin: 0 auto !important;
        padding: .45rem .65rem !important;
      }
      .mission-end[data-screen="report"] > :nth-child(1) { grid-area: kicker !important; }
      .mission-end[data-screen="report"] > :nth-child(2) { grid-area: title !important; }
      .mission-end[data-screen="report"] > :nth-child(3) { grid-area: intro !important; }
      .mission-end[data-screen="report"] > :nth-child(4) { grid-area: reaction !important; }
      .mission-end[data-screen="report"] > :nth-child(5) { grid-area: score !important; }
      .mission-end[data-screen="report"] > :nth-child(6) { grid-area: seals !important; }
      .mission-end[data-screen="report"] > :nth-child(7) { grid-area: columns !important; }
      .mission-end[data-screen="report"] .report-columns {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
        gap: .8rem !important;
      }
      /* En .report-col (flex en columna) el align-self:end del h2 lo
         alinearía a la derecha; aquí vuelve a estirarse a lo ancho. */
      .mission-end[data-screen="report"] .report-col h2 {
        align-self: stretch !important;
      }
      .mission-end[data-screen="report"] h1 {
        margin: 0 !important;
        font-size: clamp(1.7rem, 3vw, 2.4rem) !important;
      }
      .mission-end[data-screen="report"] h2 {
        align-self: end !important;
        margin: .2rem 0 0 !important;
        font-size: 1.25rem !important;
      }
      .mission-end[data-screen="report"] > p,
      .mission-end[data-screen="report"] .m5-rubric-note p,
      .mission-end[data-screen="report"] .m5-rubric-note li {
        margin: .1rem 0 !important;
        font-size: 1rem !important;
        line-height: 1.3 !important;
      }
      .mission-end[data-screen="report"] .reaction {
        grid-template-columns: 3.5rem minmax(0, 1fr) !important;
        gap: .5rem !important;
        margin: 0 !important;
      }
      .mission-end[data-screen="report"] .reaction-art {
        width: 3.5rem !important;
        height: 3.5rem !important;
      }
      .mission-end[data-screen="report"] .reaction-art svg {
        width: 2.6rem !important;
        height: 2.6rem !important;
      }
      .mission-end[data-screen="report"] .speech,
      .mission-end[data-screen="report"] .end-score {
        margin: 0 !important;
        padding: .4rem .55rem !important;
        font-size: 1rem !important;
      }
      .mission-end[data-screen="report"] .m5-seal-row {
        align-self: center !important;
        gap: .25rem !important;
        margin: 0 !important;
      }
      .mission-end[data-screen="report"] .m5-seal {
        padding: .25rem .4rem !important;
        font-size: .85rem !important;
      }
      .mission-end[data-screen="report"] .report-bars {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: .3rem .6rem !important;
        margin: .1rem 0 !important;
      }
      .mission-end[data-screen="report"] .report-bar-row {
        grid-template-columns: minmax(0, 1fr) 2rem !important;
        gap: .2rem !important;
        font-size: 1rem !important;
      }
      .mission-end[data-screen="report"] .report-bar-track {
        grid-column: 1 / -1 !important;
        grid-row: 2 !important;
        height: .75rem !important;
      }
      .mission-end[data-screen="report"] .report-bar-row strong {
        grid-column: 2 !important;
        grid-row: 1 !important;
      }
      .mission-end[data-screen="report"] .m5-practice .m5-practice-hidden {
        display: none !important;
        visibility: visible !important;
      }
      .mission-end[data-screen="report"] .m5-practice {
        /* Decimoctava tanda: la mini práctica crece para llenar su columna
           (antes quedaba un hueco en blanco debajo) y su contenido es más
           grande, para que no se vea vacía. */
        align-self: stretch !important;
        flex: 1 1 auto !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        gap: .55rem !important;
        padding: 1rem !important;
        min-height: 24rem !important;
      }
      .mission-end[data-screen="report"] .m5-practice-word {
        font-size: 2rem !important;
      }
      .mission-end[data-screen="report"] .m5-practice h3 {
        font-size: 1.35rem !important;
      }
      /* Décima tanda: los botones del pie del informe suben a la esquina
         superior derecha, junto al crédito de las creadoras. */
      .mission-end[data-screen="report"].sticker > .report-top-actions {
        grid-area: top-actions !important;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
      }
      .mission-end[data-screen="report"] .m5-practice .button {
        min-height: 3.5rem !important;
        padding: .7rem 1rem !important;
        font-size: 1.15rem !important;
      }
      .mission-end[data-screen="report"] .profile-actions .button {
        min-height: 2.6rem !important;
        padding: .4rem .55rem !important;
        font-size: 1rem !important;
      }
      .mission-end[data-screen="report"] .history-list {
        grid-template-columns: minmax(0, 1fr) !important;
        gap: .25rem !important;
        margin: .1rem 0 !important;
      }
      .mission-end[data-screen="report"] .history-item {
        padding: .35rem .45rem !important;
        font-size: 1rem !important;
        line-height: 1.25 !important;
      }
      .mission-end:not([data-screen="report"]) {
        max-width: 70rem !important;
      }
      .mission-end[data-screen="report"] .history-item small {
        font-size: .9rem !important;
      }
      .mission-end[data-screen="report"] .m5-report-note {
        /* Estilo 10 (segunda revisión): esta regla volvía a poner
           max-height 18rem con barra interna en escritorio y anulaba
           la corrección de la sexta tanda. La nota crece con la página. */
        max-height: none !important;
        overflow: visible !important;
        padding: .55rem !important;
      }
      .mission-end[data-screen="report"] .m5-report-note h2 {
        margin: .25rem 0 !important;
      }
      .mission-end[data-screen="report"] .m5-rubric-note {
        margin: .1rem 0 !important;
        padding: .4rem .55rem !important;
      }
      .mission-end[data-screen="report"] .profile-actions {
        grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
        gap: .35rem !important;
        margin: .1rem 0 0 !important;
      }
    }
    @media (min-width: 760px) and (max-width: 1239px) {
      .stage:has(.m5-review-card) {
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
        padding-bottom: .1rem !important;
      }
      .stage:has(.m5-review-card) > #stage-content {
        flex: 0 0 auto !important;
        width: 100% !important;
      }
      .stage:has(.m5-review-card) > #action-bar {
        position: static !important;
        grid-row: auto !important;
        margin-top: .4rem !important;
      }
      .m5-review-card {
        gap: .35rem !important;
        margin: .1rem auto .2rem !important;
        padding: .5rem .7rem !important;
      }
      .m5-review-card .mission-heading {
        gap: .4rem !important;
      }
      .m5-review-card .mission-heading h1 {
        font-size: 2rem !important;
      }
      .m5-review-card .mission-heading > div:first-child {
        flex: 1 1 auto;
        min-width: 0;
      }
      .m5-review-card .mission-heading .m5-heading-label {
        max-width: none !important;
        margin-top: .35rem !important;
        padding: .3rem .45rem !important;
        font-size: .85rem !important;
        line-height: 1.25 !important;
      }
      .m5-card .m5-review-layout {
        display: grid !important;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, .75fr) minmax(0, .6fr) !important;
        grid-template-areas:
          "editor finding evidence"
          "editor finding evidence"
          "checklist checklist checklist" !important;
        align-items: stretch !important;
        gap: .35rem .55rem !important;
      }
      .m5-card .m5-review-layout > .m5-panel:first-child,
      .m5-card .m5-review-layout > .m5-review-sidebar {
        display: contents !important;
      }
      .m5-card .m5-review-layout .m5-editor-area {
        display: grid !important;
        grid-area: editor !important;
        grid-template-rows: auto minmax(0, 1fr) !important;
        align-content: stretch !important;
        gap: .3rem !important;
        min-width: 0 !important;
      }
      .m5-card .m5-review-layout .m5-editor-area > h2 {
        margin: 0 !important;
        font-size: 1rem !important;
      }
      .m5-card .m5-review-layout .m5-editor-area > .m5-fields {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) !important;
        grid-template-rows: auto auto auto minmax(11rem, 1fr) !important;
        align-content: stretch !important;
        gap: .25rem !important;
        min-width: 0 !important;
      }
      .m5-card .m5-review-layout .m5-editor-area .m5-fields > label {
        margin: 0 !important;
        font-size: .82rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-layout .m5-editor-area .m5-fields > input {
        min-height: 2.5rem !important;
        padding: .35rem .5rem !important;
      }
      .m5-card .m5-review-layout .m5-editor-area .m5-fields > textarea {
        height: auto !important;
        min-height: 11rem !important;
        padding: .35rem .5rem !important;
      }
      .m5-card .m5-review-layout #m5-current-finding {
        grid-area: finding !important;
        min-width: 0 !important;
      }
      .m5-card .m5-review-layout #m5-current-finding:not([hidden]) {
        display: flex !important;
        flex-direction: column !important;
      }
      .m5-card .m5-review-layout #m5-evidence-area {
        grid-area: evidence !important;
        display: flex !important;
        flex-direction: column !important;
        min-width: 0 !important;
      }
      .m5-card .m5-review-layout #m5-evidence-area .m5-evidence {
        flex: 1 1 auto !important;
      }
      .m5-card .m5-review-layout #m5-review-stale {
        grid-area: finding !important;
      }
      .m5-card .m5-review-layout .m5-privacy {
        position: relative !important;
        z-index: 3;
        display: flex;
        grid-area: privacy !important;
        justify-content: flex-end;
        align-self: start;
        overflow: visible;
        margin: 0 !important;
        padding: 0 !important;
        background: transparent !important;
      }
      .m5-card .m5-engine-info { position: relative; }
      .m5-card .m5-engine-info summary {
        display: grid;
        width: 2.25rem;
        height: 2.25rem;
        place-items: center;
        border: 2px solid var(--ink);
        border-radius: 50%;
        background: var(--hint-soft);
        box-shadow: 0 2px 0 var(--ink);
        font-size: 1.1rem;
        font-weight: 900;
        cursor: pointer;
        list-style: none;
      }
      .m5-card .m5-engine-info summary::-webkit-details-marker { display: none; }
      .m5-card .m5-engine-info summary:hover { background: var(--yellow); }
      .m5-card .m5-engine-message {
        position: absolute;
        top: calc(100% + .45rem);
        right: 0;
        z-index: 10;
        width: min(22rem, calc(100vw - 2rem));
        padding: .65rem .75rem;
        border: 2px solid var(--ink);
        border-radius: .75rem;
        background: var(--white);
        box-shadow: var(--shadow-sm);
        font-size: .82rem;
        line-height: 1.3;
      }
      .m5-card .m5-engine-message p { margin: .2rem 0 0 !important; }
      .m5-card .m5-engine-message strong { display: block; }
      .m5-card .m5-review-layout .m5-finding-nav {
        gap: .2rem;
        margin: .2rem 0;
      }
      .m5-card .m5-review-layout .m5-finding-nav .button {
        min-height: 2.2rem !important;
        padding: .2rem .4rem !important;
        font-size: .78rem !important;
        line-height: 1.1 !important;
        box-shadow: 0 1px 0 rgba(29, 23, 48, .12);
      }
      .m5-card .m5-review-layout .m5-token {
        padding: .12rem .35rem !important;
        font-size: .9rem !important;
        line-height: 1.1 !important;
      }
      .m5-card .m5-review-layout #m5-current-finding > p {
        margin: .2rem 0 !important;
        font-size: .85rem !important;
        line-height: 1.25 !important;
      }
      .m5-card .m5-review-sidebar > fieldset {
        grid-area: checklist !important;
        min-width: 0 !important;
        margin: 0 !important;
        padding: .35rem .5rem !important;
      }
      .m5-card .m5-review-sidebar .m5-checklist {
        grid-template-columns: minmax(0, 1fr) !important;
        gap: .2rem !important;
        margin-top: .2rem !important;
      }
      .m5-card .m5-review-sidebar .m5-checklist label {
        min-height: 2.3rem !important;
        padding: .2rem .3rem !important;
        font-size: .82rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-sidebar > fieldset > p {
        margin: .2rem 0 0 !important;
        font-size: .78rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-sidebar > .m5-requirements {
        grid-area: requirements !important;
        min-width: 0 !important;
        padding: .45rem !important;
      }
      .m5-card .m5-review-sidebar > .m5-requirements h2 {
        margin: 0 0 .2rem !important;
        font-size: .9rem !important;
      }
      .m5-card .m5-review-sidebar .m5-panel > p,
      .m5-card .m5-review-sidebar .m5-line-count {
        margin: .2rem 0 !important;
        font-size: .9rem !important;
        line-height: 1.3 !important;
      }
      .m5-card .m5-review-sidebar .m5-counter-grid {
        grid-template-columns: minmax(0, 1fr) !important;
        gap: .2rem !important;
        margin: .25rem 0 !important;
      }
      .m5-card .m5-review-sidebar .m5-counter {
        padding: .25rem .35rem !important;
        font-size: .78rem !important;
      }
      .m5-card .m5-review-layout .m5-step-card {
        padding: .45rem !important;
      }
      .m5-card .m5-review-layout .m5-step-card h3 {
        margin: .15rem 0 !important;
        font-size: .9rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-layout .m5-step-options {
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        gap: .3rem !important;
      }
      .m5-card .m5-review-layout .m5-step-options .button {
        min-width: 0 !important;
        min-height: 3rem !important;
        padding: .25rem .35rem !important;
        font-size: 1rem !important;
      }
      .m5-card .m5-review-layout .m5-evidence {
        margin-top: .35rem !important;
        padding: .35rem !important;
      }
      .m5-card .m5-review-layout .m5-evidence h3 {
        margin: 0 0 .15rem !important;
        font-size: .9rem !important;
      }
      .m5-card .m5-review-layout .m5-evidence-legend,
      .m5-card .m5-review-layout .m5-evidence .m5-review-status,
      .m5-card .m5-review-layout .m5-evidence-list {
        font-size: .85rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-review-layout .m5-evidence-legend {
        margin: .15rem 0 !important;
      }
      .m5-card .m5-review-layout .m5-evidence .m5-review-status {
        margin: .15rem 0 !important;
        padding: .2rem .3rem !important;
      }
      .m5-card .m5-review-layout .m5-evidence-list {
        gap: .1rem !important;
        margin-top: .2rem !important;
      }
      .m5-card .m5-review-layout .m5-evidence-list li {
        padding: .1rem .25rem !important;
        line-height: 1.2 !important;
      }
      .m5-card .m5-engine-message {
        width: min(18rem, calc(100vw - 2rem));
        padding: .5rem .6rem;
        font-size: .8rem;
        line-height: 1.25;
      }
      .m5-card .m5-engine-message p {
        margin: .2rem 0 0 !important;
        font-size: .85rem !important;
        line-height: 1.25 !important;
      }
      .m5-card .m5-engine-info[open] {
        width: 100%;
      }
      .m5-card .m5-engine-info[open] .m5-engine-message {
        position: static;
        width: 100%;
        margin-top: .35rem;
      }
      .m5-card .m5-review-sidebar .m5-counter-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      }
    }
    @media (min-width: 760px) and (max-width: 1239px) and (max-height: 700px) {
      .stage:has(.m5-review-card) {
        display: grid !important;
        grid-template-rows: minmax(0, 1fr) auto !important;
        gap: .3rem !important;
        overflow: hidden !important;
        min-height: 0 !important;
      }
      .stage:has(.m5-review-card) > #stage-content {
        min-height: 0 !important;
        overflow-y: auto !important;
        overscroll-behavior: contain;
      }
      .stage:has(.m5-review-card) > #action-bar {
        align-self: end !important;
        margin: 0 !important;
      }
    }
  `;
  document.head.append(styles);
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
  state.m5Comodines = {
    aguda: valorComodinM5(borradorM5?.comodines?.aguda, "aguda"),
    grave: valorComodinM5(borradorM5?.comodines?.grave, "grave"),
    esdrújula: valorComodinM5(borradorM5?.comodines?.esdrújula, "esdrújula")
  };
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
  document.querySelector("#demo-reset").hidden = !DEMO;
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
  { grupo: "Misión 5 · Tu nota", valor: "mision5:review", etiqueta: "Revisión guiada" },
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
    "¡Exacto! Sigamos con el semáforo.",
    "Ese oído editorial va fino.",
    "¡Muy bien! Un paso más del semáforo."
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
        listo ? state.m3Indice < m3GuiadoIdsActuales.length - 1 ? "Siguiente palabra →" : "Seguir: con huecos →" : "Sigue el semáforo",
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
        !(contieneFormaExacta(state.m4TextoProduce, "terminó") && tieneMinimoPalabrasM4(state.m4TextoProduce, 3))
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
    } else if (state.m5Fase === "revisar") {
      actualizarBarraAccion(
        "Volver al borrador",
        () => { state.m5Fase = "redactar"; renderizarBorradorM5(); },
        "Publicar nota",
        publicarNotaM5,
        false,
        !puedePublicarM5()
      );
    } else {
      // Décima tanda: "Revisar texto" ya no se bloquea cuando falta la
      // base (título, palabras o clases); la revisión le dice al
      // estudiante qué le falta. Solo se bloquea mientras ya revisa.
      actualizarBarraAccion(
        state.m5Revisando ? "Revisando…" : "Revisar texto",
        revisarNotaM5,
        "",
        null,
        state.m5Revisando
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
    state.puntaje += [15, 12, 9, 6][state.pistaM2];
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
  // misión 3 y el semáforo es su actividad.
  return `<header class="mission-heading">
    <div>
      <p class="kicker">Misión 3 · ${escaparHTML(seccion)}</p>
      <h1 tabindex="-1">¿Lleva tilde o no?</h1>
    </div>
    <span class="page-sticker">${indice < 0 ? `${total} palabras` : `${indice + 1} / ${total}`}</span>
  </header>`;
}

function m4CabeceraMarkup(tituloFase, indice, total, contador = `${indice + 1} / ${total}`) {
  return `<header class="mission-heading">
    <div>
      <p class="kicker">Página 4 · Fe de erratas</p>
      <h1 tabindex="-1">Fe de erratas</h1>
      <p class="m4-phase-label">${escaparHTML(tituloFase)}</p>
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
      : `<p class="m3-step">4. Resultado del semáforo</p>
         <div class="m3-result ${palabra.lleva_tilde ? "is-yes" : "is-no"}">${palabra.lleva_tilde ? "Lleva tilde" : "No lleva tilde"}</div>
         <div class="m3-result-why ${palabra.lleva_tilde ? "is-yes" : "is-no"}"><strong>Por qué</strong><span>${escaparHTML(explicaTilde(palabra))}</span></div>`;
  stage.innerHTML = `<section class="mission-card sticker m3-card">
    ${m3CabeceraMarkup("A · Guiado", state.m3Indice, m3GuiadoIdsActuales.length)}
    <div class="m3-word"><small>PALABRA DEL BANCO</small><strong>${escaparHTML(sinTildes(palabra.palabra))}</strong></div>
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
      // final del semáforo (paso 4), no el de este paso. La reacción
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
      m3MostrarFeedback("aciertoNeutro", `¡Bien observado! Termina en «${palabra.termina}». El resultado aparece en el semáforo.`, "ok");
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
    pasoMarkup = `<p class="m3-step">5. Semáforo completo</p>
      <div class="m3-count">Contando desde el final: ${escaparHTML(m3Posicion(palabra))}.</div>
      <div class="m3-result ${palabra.lleva_tilde ? "is-yes" : "is-no"}">${palabra.lleva_tilde ? "Lleva tilde" : "No lleva tilde"}</div>
      <div class="m3-result-why ${palabra.lleva_tilde ? "is-yes" : "is-no"}"><strong>Por qué</strong><span>${escaparHTML(explicaTilde(palabra))}</span></div>`;
  }
  stage.innerHTML = `<section class="mission-card sticker m3-card">
    ${m3CabeceraMarkup("B · Con huecos", state.m3Indice, m3HuecosIdsActuales.length)}
    <div class="m3-word"><small>PALABRA NUEVA</small><strong>${escaparHTML(sinTildes(palabra.palabra))}</strong></div>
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
  state.m3TextoValido = evaluarTextoManualM3(texto).cantidad >= MIN_PALABRAS_MANUAL_M3;
  renderizarMision3();
}

function textoManualM3() {
  const textos = perfilActual()?.textos;
  return textos && typeof textos.manual === "string" ? textos.manual : "";
}

function evaluarTextoManualM3(texto) {
  const normalizado = texto.toLocaleLowerCase("es-PE").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const palabras = texto.trim() ? texto.trim().split(/\s+/).filter(Boolean).length : 0;
  return {
    cantidad: palabras,
    conectores: ["primero", "luego", "despues", "finalmente"].every((conector) =>
      new RegExp(`\\b${conector}\\b`).test(normalizado)
    ),
    tonica: /\bsilaba\s+tonica\b/.test(normalizado),
    clases: ["aguda", "grave", "esdrujula", "sobreesdrujula"].every((clase) => new RegExp(`\\b${clase}s?\\b`).test(normalizado)),
    terminacion: /\b(termina|terminan|terminacion|terminaciones|vocal|consonante|final)\b/.test(normalizado)
  };
}

function renderizarTextoM3() {
  const texto = textoManualM3();
  const revision = evaluarTextoManualM3(texto);
  const checklist = [
    ["conectores", "Usa conectores de secuencia (primero, luego, después, finalmente)."],
    ["tonica", "Menciona la sílaba tónica."],
    ["clases", "Menciona las cuatro clases de palabras."],
    ["terminacion", "Menciona la terminación de la palabra."]
  ].map(([clave, etiqueta]) => `<li data-manual-check="${clave}" aria-checked="${revision[clave]}">${revision[clave] ? "✓" : "○"} ${etiqueta}</li>`).join("");
  stage.innerHTML = `<section class="mission-card sticker m3-card m3-writing-card">
    ${m3CabeceraMarkup("D · Tu texto", 0, 1)}
    <div class="m3-writing-layout">
      <div class="m3-writing-editor">
        <label class="m3-step" for="m3-manual-text">Explícale a un compañero de aula cómo saber si una palabra lleva tilde.</label>
        <p class="helper-note">Puedes escribirlo como una receta: indica qué haces primero, cómo encuentras la sílaba tónica, cómo nombras la clase y qué revisas al final de la palabra.</p>
        <textarea id="m3-manual-text" class="m3-textarea" maxlength="4000" aria-describedby="m3-word-count m3-check-note m3-writing-guide">${escaparHTML(texto)}</textarea>
        <p id="m3-word-count" class="attempt-note">${revision.cantidad} palabras · Mínimo: ${MIN_PALABRAS_MANUAL_M3}</p>
      </div>
      <aside class="m3-writing-support" aria-label="Guía para revisar tu explicación">
        <p id="m3-writing-guide" class="helper-note">Guía: usa «primero», «luego», «después» y «finalmente»; explica agudas, graves, esdrújulas y sobreesdrújulas, y menciona vocal, n o s.</p>
        <p id="m3-check-note" class="helper-note">La lista se marca sola y no tiene nota. Puedes reescribir cuantas veces quieras.</p>
        <ul class="m3-checklist" aria-label="Lista de verificación">${checklist}</ul>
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
    state.m3TextoValido = datos.cantidad >= MIN_PALABRAS_MANUAL_M3;
    stage.querySelector("#m3-word-count").textContent = `${datos.cantidad} palabras · Mínimo: ${MIN_PALABRAS_MANUAL_M3}`;
    stage.querySelectorAll("[data-manual-check]").forEach((item) => {
      const cumple = Boolean(datos[item.dataset.manualCheck]);
      item.setAttribute("aria-checked", String(cumple));
      item.textContent = `${cumple ? "✓" : "○"} ${item.textContent.replace(/^[✓○]\s*/, "")}`;
    });
    actualizarBarraParaMision();
  });
  actualizarCabecera();
  state.m3TextoValido = revision.cantidad >= MIN_PALABRAS_MANUAL_M3;
  actualizarBarraParaMision();
  terminarRender("mision3:texto");
}

function iniciarPruebaM3() {
  if (!state.m3TextoValido) return;
  state.m3Fase = "prueba";
  state.m3Indice = 0;
  state.m3Clase = "";
  state.m3Tilde = null;
  state.m3Resuelta = false;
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
      <div class="m3-word"><small>PALABRA NUEVA</small><strong>${escaparHTML(sinTildes(palabra.palabra))}</strong></div>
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
  const sumoPuntos = otorgarPuntosUnaVez(`m3-prueba:${palabra.palabra}`, 10);
  celebrar(true, sumoPuntos ? 10 : 0);
  actualizarSeleccionPruebaM3();
  m3MostrarFeedback(tipoSegunTilde("acierto", palabra.lleva_tilde), `${claseBonita(palabra.clase)}: ${palabra.lleva_tilde ? "sí" : "no"} lleva tilde. ${explicaTilde(palabra)}${sumoPuntos ? " +10 puntos." : ""}`, "ok");
}

function avanzarPruebaM3() {
  if (!state.m3Resuelta) return;
  state.m3Indice += 1;
  state.m3Clase = "";
  state.m3Tilde = null;
  state.m3Resuelta = false;
  state.m3ClaseFija = false;
  state.m3TildeFija = false;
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
    ${m4CabeceraMarkup("A) Pares mínimos", state.m4Indice, pares.length)}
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
    state.puntaje += [15, 12, 9, 6][state.m4Pista];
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
    <p class="m4-intro">Toca las palabras que creas que tienen un error de tilde. Hay ${erroresPracticaTextoM4().length} por corregir.</p>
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
          <h2>Usa exactamente «terminó»</h2>
          <p class="m4-intro">Escribe una oración sobre otra persona (él, ella, un compañero…) usando la palabra «terminó».</p>
          <label class="m3-step" for="m4-own-sentence">Tu oración</label>
          <textarea id="m4-own-sentence" class="m4-produced" maxlength="300" aria-describedby="m4-produce-note">${escaparHTML(state.m4TextoProduce)}</textarea>
          <p id="m4-produce-note" class="m4-progress">Ejemplos válidos: «Ayer, mi compañero terminó la tarea.» · «El lunes, ella terminó el libro.» La única regla: tu oración debe tener la palabra «terminó» y al menos 3 palabras.</p>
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

// El reto solo es inequívoco si la oración dice cuándo pasó: sin
// marcador de pasado, otra forma también podría encajar al vaciarla.
function prepararRetoProduceM4() {
  if (!contieneFormaExacta(state.m4TextoProduce, "terminó")) return;
  if (!tieneMinimoPalabrasM4(state.m4TextoProduce, 3)) return;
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
    checks: { ...state.m5Checks },
    comodines: { ...state.m5Comodines }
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

function validarHallazgosIA_M5(respuesta) {
  if (!respuesta || !Array.isArray(respuesta.findings)) {
    throw new Error("La revisión en línea devolvió un formato no válido.");
  }
  const tokens = palabrasNotaM5();
  const hallazgos = respuesta.findings.map((item) => {
    if (!item || !["titulo", "cuerpo"].includes(item.field)
      || typeof item.word !== "string" || !item.word
      || !Number.isInteger(item.occurrence) || item.occurrence < 0
      || !["tilde-faltante", "tilde-de-mas", "ambiguo"].includes(item.issue)
      || !Array.isArray(item.candidates) || !item.candidates.length) {
      throw new Error("La revisión en línea devolvió un hallazgo incompleto.");
    }
    const ocurrencias = tokens.filter((token) => token.campo === item.field
      && sinTildes(token.texto).toLocaleLowerCase("es-PE") === sinTildes(item.word).toLocaleLowerCase("es-PE"));
    const token = ocurrencias[item.occurrence];
    if (!token || token.texto.toLocaleLowerCase("es-PE") !== item.word.toLocaleLowerCase("es-PE")) {
      throw new Error("La revisión en línea señaló una palabra que no coincide con el borrador.");
    }
    const candidatos = item.candidates.map((candidato) => {
      if (!candidato || typeof candidato.word !== "string"
        || sinTildes(candidato.word).toLocaleLowerCase("es-PE") !== sinTildes(token.texto).toLocaleLowerCase("es-PE")
        || !Array.isArray(candidato.syllables) || !candidato.syllables.length
        || !Number.isInteger(candidato.tonicIndex) || candidato.tonicIndex < 0
        || candidato.tonicIndex >= candidato.syllables.length
        || !CLASES.includes(candidato.wordClass)
        || typeof candidato.requiresAccent !== "boolean") {
        throw new Error("La revisión en línea devolvió una palabra candidata no válida.");
      }
      return {
        palabra: candidato.word,
        silabas: candidato.syllables,
        tonica: candidato.tonicIndex,
        clase: candidato.wordClass,
        lleva_tilde: candidato.requiresAccent,
        sentido: typeof candidato.meaning === "string" ? candidato.meaning : ""
      };
    });
    if ((item.issue === "ambiguo" && candidatos.length < 2)
      || (item.issue !== "ambiguo" && candidatos.length !== 1)) {
      throw new Error("La revisión en línea devolvió opciones ambiguas o incompletas.");
    }
    if (candidatos.some((candidata) =>
      token.texto.toLocaleLowerCase("es-PE") === candidata.palabra.toLocaleLowerCase("es-PE")
    )) return null;
    return {
      ...token,
      tipo: item.issue,
      candidatos,
      estado: "pendiente",
      fuente: "ia"
    };
  });
  return hallazgos.filter(Boolean);
}

async function solicitarRevisionIA_M5() {
  const configuracion = window.LATILDE_SUPABASE;
  if (!configuracion?.url || !configuracion?.anonKey) return null;
  if (window.location.protocol === "file:") {
    throw new Error("La página se abrió como archivo local (file://), un origen que Supabase no permite por CORS.");
  }
  const url = configuracion.url.replace(/\/+$/, "");
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(url)) {
    throw new Error("La URL de Supabase no tiene un formato HTTPS válido.");
  }
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 65000);
  try {
    const respuesta = await fetch(`${url}/functions/v1/revisar-nota`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: configuracion.anonKey
      },
      body: JSON.stringify({
        title: state.m5Titulo.trim(),
        body: state.m5Cuerpo.trim(),
        recipient: state.m5Destinatario,
        purpose: state.m5Proposito
      }),
      signal: controller.signal
    });
    const datos = await respuesta.json().catch(() => null);
    if (!respuesta.ok) {
      const mensaje = typeof datos?.error === "string" ? datos.error : `Error HTTP ${respuesta.status}.`;
      const fallosProveedor = Array.isArray(datos?.providerErrors)
        ? datos.providerErrors.filter((fallo) => typeof fallo === "string").join("; ")
        : "";
      throw new Error(fallosProveedor ? `${mensaje} ${fallosProveedor}.` : mensaje);
    }
    if (typeof datos?.provider !== "string") {
      throw new Error("La revisión en línea no indicó qué motor respondió.");
    }
    return {
      provider: datos.provider,
      findings: validarHallazgosIA_M5(datos)
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

function explicarFalloRevisionIA_M5(error) {
  if (window.location.protocol === "file:") {
    return "La página se abrió como archivo local (file://). CORS bloquea la revisión en línea; abre la web desde GitHub Pages por HTTPS.";
  }
  const mensaje = error instanceof Error ? error.message : "";
  if (/HTTP (401|403)\b/.test(mensaje)) {
    return "Supabase respondió, pero una clave de Gemini o Groq no fue aceptada. Revisa que los secretos estén copiados correctamente y sin espacios extra.";
  }
  if (/HTTP 404\b/.test(mensaje)) {
    return "Uno de los modelos configurados no está disponible para su proveedor. Revisa el identificador de modelo de esa IA.";
  }
  if (/HTTP 429\b/.test(mensaje)) {
    return "Uno de los proveedores alcanzó su cuota o límite temporal. Espera un momento o revisa el plan de la API.";
  }
  if (mensaje.includes("no completó una respuesta válida")) {
    return "Los proveedores recibieron la solicitud, pero no devolvieron una respuesta que el corrector pudiera validar.";
  }
  if (/Groq (?:no indicó|devolvió|propuso)/i.test(mensaje)) {
    return "Groq respondió, pero su sugerencia no pasó la validación del corrector. Se usó el banco local para evitar mostrar una respuesta dudosa.";
  }
  if (mensaje.includes("HTTP 502")) {
    return "Supabase respondió, pero Gemini/Groq no pudo completar la revisión. Verifica sus claves, modelos y cuotas.";
  }
  if (mensaje.includes("HTTP 503")) {
    return "Supabase no pudo completar la revisión. Revisa la configuración del servicio y del límite de uso.";
  }
  if (error instanceof DOMException && error.name === "AbortError") {
    return "La revisión en línea tardó demasiado y se canceló. Intenta nuevamente; se usó el banco local.";
  }
  return "No se pudo conectar con la revisión en línea. Revisa la conexión y que el origen del sitio esté permitido en Supabase.";
}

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
  // Comodines comprados: cada uno cuenta como una palabra de su clase.
  for (const clase of ["aguda", "grave", "esdrújula"]) {
    if (state.m5Comodines?.[clase]) conteos[clase] += 1;
  }
  return conteos;
}

function requisitosNotaListos() {
  // Se necesitan 2 palabras de cada tipo (aguda, grave y esdrújula).
  const conteos = contarRequisitosNotaM5();
  return conteos.aguda >= 2 && conteos.grave >= 2 && conteos.esdrújula >= 2;
}

function notaBaseLista() {
  // El destinatario y el propósito son solo una guía (el usuario elige
  // si quiere); publicar solo exige título y 25 palabras.
  return Boolean(state.m5Titulo.trim() && contarPalabrasCuerpoM5() >= 25);
}

function hallazgosResueltosM5() {
  return state.m5Hallazgos.every((hallazgo) => hallazgo.estado !== "pendiente");
}

function puedePublicarM5() {
  return state.m5Fase === "revisar"
    && firmaNotaM5() === state.m5TextoRevisado
    && hallazgosResueltosM5()
    && state.m5Checks.destinatario
    && state.m5Checks.proposito
    && notaBaseLista();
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

function markupComodinesM5() {
  const clases = [
    ["aguda", "Aguda"],
    ["grave", "Grave"],
    ["esdrújula", "Esdrújula"]
  ];
  const conteos = contarRequisitosNotaM5();
  return `<section class="m5-panel m5-wildcards" id="m5-wildcards">
    <h2>Comodines · 2 de cada tipo</h2>
    <p class="helper-note">15 ★ cada uno · cuenta como una palabra · solo 1 por tipo</p>
    <div class="m5-wildcard-list">
      ${clases.map(([clase, nombre]) => {
        const comprado = Boolean(state.m5Comodines?.[clase]);
        const palabra = typeof state.m5Comodines?.[clase] === "string" ? state.m5Comodines[clase] : "";
        const falta = 15 - state.puntaje;
        const etiqueta = comprado ? "✓ Comprado" : (falta > 0 ? `Faltan ${falta} ★` : "Comprar · 15 ★");
        const n = conteos[clase];
        return `<div class="m5-wildcard" data-clase="${clase}">
          <span class="m5-wildcard-name">${nombre}</span>
          <span class="m5-wildcard-count${n >= 2 ? " is-met" : ""}" data-m5-count="${clase}">${n}/2${n >= 2 ? " ✓" : ""}</span>
          ${comprado && palabra ? `<span class="m5-wildcard-word">«${escaparHTML(palabra)}»</span>` : ""}
          <button class="button button-primary m5-wildcard-buy${comprado ? " is-bought" : ""}" type="button" data-m5-comodin="${clase}" ${comprado || falta > 0 ? "disabled" : ""}>${etiqueta}</button>
        </div>`;
      }).join("")}
    </div>
  </section>`;
}

function enlazarComodinesM5() {
  stage.querySelectorAll("[data-m5-comodin]").forEach((boton) => {
    boton.addEventListener("click", () => comprarComodinM5(boton.dataset.m5Comodin));
  });
}

// El comodín entrega una palabra del banco de esa clase y la muestra en
// la fila, bloqueando la compra. Se evita repetir una palabra que ya está
// en la nota para que de verdad sume.
function palabraComodinM5(clase) {
  const enNota = new Set(palabrasNotaM5().map((t) => t.texto.toLocaleLowerCase("es-PE")));
  const candidatas = (window.LISTA_VIGILADA || [])
    .filter((item) => item.clase === clase && item.lleva_tilde && !enNota.has(item.palabra.toLocaleLowerCase("es-PE")));
  const banco = candidatas.length ? candidatas : (window.LISTA_VIGILADA || []).filter((item) => item.clase === clase && item.lleva_tilde);
  if (!banco.length) return "";
  return banco[Math.floor(Math.random() * banco.length)].palabra;
}
function valorComodinM5(valor, clase) {
  if (typeof valor === "string" && valor) return valor;
  if (valor === true) return palabraComodinM5(clase);
  return false;
}

function comprarComodinM5(clase) {
  if (!["aguda", "grave", "esdrújula"].includes(clase)) return;
  if (state.m5Comodines?.[clase]) return;
  if (state.puntaje < 15) return;
  const anterior = state.puntaje;
  state.puntaje -= 15;
  state.m5Comodines[clase] = palabraComodinM5(clase);
  guardarBorradorM5();
  guardarProgreso();
  actualizarPuntaje(anterior);
  const panel = stage.querySelector("#m5-wildcards");
  if (panel) {
    panel.outerHTML = markupComodinesM5();
    enlazarComodinesM5();
  }
  actualizarContadoresM5();
  actualizarBarraParaMision();
}

function markupChecklistM5() {
  const items = [
    ["destinatario", "¿Mi texto se entiende para mi destinatario?", false],
    ["proposito", "¿Cumple mi propósito?", false]
  ];
  return `<fieldset class="m5-panel">
    <legend class="m5-field-label">Lista de revisión</legend>
    <ul class="m5-checklist">${items.map(([id, texto]) => `<li>
      <label><input type="checkbox" data-m5-check="${id}" ${state.m5Checks[id] ? "checked" : ""}>
      <span>${escaparHTML(texto)}</span></label>
    </li>`).join("")}</ul>
    <p class="m5-line-count">Para publicar necesitas: 25 palabras como mínimo y estas dos marcas. Procura tener 2 agudas, 2 graves y 2 esdrújulas con tilde.</p>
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
    if (proposito) state.m5Proposito = proposito.value;
    state.m5Titulo = titulo.value;
    state.m5Cuerpo = cuerpo.value;
    if (state.m5Fase === "revisar" || state.m5TextoRevisado) {
      state.m5Fase = "redactar";
      state.m5TextoRevisado = "";
      const actual = stage.querySelector("#m5-current-finding");
      if (actual) actual.hidden = true;
      const aviso = stage.querySelector("#m5-review-stale");
      if (aviso) {
        aviso.hidden = false;
        aviso.textContent = "Editaste tu nota. Los hallazgos anteriores ya no corresponden; vuelve a pulsar «Revisar texto».";
      }
    }
    guardarBorradorM5();
    actualizarContadoresM5();
    actualizarBarraParaMision();
  };
  [destinatario, destinatarioCustom, proposito, titulo, cuerpo].filter(Boolean).forEach((campo) => {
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
      state.m5Titulo.trim() ? "" : "el título"
    ].filter(Boolean);
    const textoBase = faltantesBase.length
      ? `Completa ${faltantesBase.length > 1 ? `${faltantesBase.slice(0, -1).join(", ")} y ${faltantesBase[faltantesBase.length - 1]}` : faltantesBase[0]}`
      : (cantidad >= 25 ? "Lista para revisar" : "Completa las 25 palabras");
    stage.querySelectorAll("[data-m5-count]").forEach((el) => {
      const n = conteos[el.dataset.m5Count];
      el.textContent = `${n}/2${n >= 2 ? " ✓" : ""}`;
      el.classList.toggle("is-met", n >= 2);
    });
    contadorPalabras.textContent = `${cantidad} / 25 palabras${cantidad >= 25 ? " ✓ mínimo cumplido" : ` · te faltan ${25 - cantidad}`} · ${textoBase}`;
  }
}

function markupFormularioM5() {
  const destinatarios = ["Un compañero de aula", "La directora", "Las familias"];
  const propositos = ["Informar", "Invitar", "Agradecer", "Tema libre"];
  const esDestPersonalizado = Boolean(state.m5Destinatario) && !destinatarios.includes(state.m5Destinatario);
  return `<section class="m5-panel m5-fields">
    <h2>Redacta tu nota</h2>
    <div class="m5-recipient-purpose">
      <div><label for="m5-recipient">¿A quién escribes?</label>
        <select id="m5-recipient"><option value="">Elige destinatario (opcional)</option>${destinatarios.map((opcion) => `<option ${state.m5Destinatario === opcion ? "selected" : ""}>${opcion}</option>`).join("")}<option value="__personalizado__"${esDestPersonalizado ? " selected" : ""}>Personalizado…</option></select>
        <input id="m5-recipient-custom" class="m5-recipient-custom" type="text" maxlength="60" placeholder="Escribe el destinatario…" value="${esDestPersonalizado ? escaparHTML(state.m5Destinatario) : ""}"${esDestPersonalizado ? "" : " hidden"}>
      </div>
      <div><label for="m5-purpose">¿Para qué escribes?</label>
        <select id="m5-purpose"><option value="">Elige propósito (opcional)</option>${propositos.map((opcion) => `<option ${state.m5Proposito === opcion ? "selected" : ""}>${opcion}</option>`).join("")}</select>
      </div>
    </div>
    <p class="helper-note">Solo una guía: elige si quieres, o déjalo así y escribe tu nota.</p>
    <div><label for="m5-title">Título de la nota</label><input id="m5-title" maxlength="100" value="${escaparHTML(state.m5Titulo)}" placeholder="Escribe un titular claro"></div>
    <div><label for="m5-body">Nota o crónica breve · mínimo 25 palabras</label>
      <textarea id="m5-body" spellcheck="false" maxlength="1600" aria-describedby="m5-line-count m5-privacy">${escaparHTML(state.m5Cuerpo)}</textarea>
      <p id="m5-line-count" class="m5-line-count"></p>
    </div>
    <p id="m5-review-launch-status" class="m5-review-status" role="status" aria-live="polite" ${state.m5Revisando ? "" : "hidden"}>${state.m5Revisando ? "Revisando tu borrador…" : ""}</p>
  </section>`;
}

function renderizarBorradorM5() {
  stage.innerHTML = `<section class="mission-card sticker m5-card">
    ${m5CabeceraMarkup("Escribe, revisa y publica una nota propia.")}
    <p class="m4-intro">Elige a quién le escribes y qué quieres lograr. La revisión te hace preguntas; tú decides y editas.</p>
    <div class="m5-layout">
      ${markupFormularioM5()}
      <div class="m5-fields">
        
        ${markupChecklistM5()}
        ${markupComodinesM5()}
      </div>
    </div>
  </section>`;
  enlazarCamposNotaM5();
  enlazarChecklistM5();
  enlazarComodinesM5();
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
  let hallazgosIA = [];
  try {
    const respuestaIA = await solicitarRevisionIA_M5();
    if (respuestaIA) {
      hallazgosIA = respuestaIA.findings;
      state.m5RevisionMotor = respuestaIA.provider;
    } else {
      state.m5RevisionMotor = "banco local";
      state.m5RevisionAviso = "La revisión en línea no está configurada; se usó el banco local.";
    }
  } catch (error) {
    state.m5RevisionMotor = "banco local";
    state.m5RevisionAviso = `${explicarFalloRevisionIA_M5(error)} Se usó el banco local.`;
    console.warn("No se pudo completar la revisión en línea de La Tilde:", error);
  } finally {
    state.m5Revisando = false;
  }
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
  state.m5Hallazgos = combinarHallazgosM5(detectarHallazgosM5(), hallazgosIA, hallazgosAnteriores);
  if (state.m5Hallazgos.every((hallazgo) => hallazgo.estado !== "pendiente")) {
    state.m5TextoRevisado = firmaNotaM5();
  }
  state.m5HallazgoIndex = buscarHallazgoPendienteM5(0);
  state.m5Paso = hallazgoM5Actual()?.tipo === "ambiguo" ? "significado" : "tonica";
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

function aplicarCorreccionHallazgoM5(hallazgo, candidata) {
  const claveCampo = hallazgo.campo === "titulo" ? "m5Titulo" : "m5Cuerpo";
  const original = state[claveCampo];
  const baseHallazgo = sinTildes(hallazgo.texto).toLocaleLowerCase("es-PE");
  let ocurrencia = 0;
  let reemplazado = false;
  const texto = original.replace(/\p{L}+/gu, (palabra) => {
    const coincide = sinTildes(palabra).toLocaleLowerCase("es-PE") === baseHallazgo;
    if (!coincide) return palabra;
    const coincideHallazgo = ocurrencia === hallazgo.ocurrencia;
    ocurrencia += 1;
    if (!coincideHallazgo) return palabra;
    const inicial = [...palabra][0];
    const forma = [...candidata.palabra];
    if (inicial === inicial.toLocaleUpperCase("es-PE")) {
      forma[0] = forma[0].toLocaleUpperCase("es-PE");
    }
    reemplazado = true;
    return forma.join("");
  });
  if (!reemplazado) {
    throw new Error(`No se encontró la aparición ${hallazgo.ocurrencia + 1} de «${hallazgo.texto}» en el borrador.`);
  }
  state[claveCampo] = texto;
  state.m5TextoRevisado = firmaNotaM5();
  guardarBorradorM5();
  return texto;
}

function terminoPalabraM5(palabra) {
  const letra = sinTildes(palabra.palabra.slice(-1)).toLocaleLowerCase("es-PE");
  if ("aeiou".includes(letra)) return "vocal";
  if (letra === "n") return "n";
  if (letra === "s") return "s";
  return "otra consonante";
}

function avanzarHallazgoM5() {
  const siguiente = buscarHallazgoPendienteM5(state.m5HallazgoIndex + 1);
  state.m5HallazgoIndex = siguiente;
  state.m5Paso = hallazgoM5Actual()?.tipo === "ambiguo" ? "significado" : "tonica";
  state.m5CandidatoIndex = 0;
  state.m5Tonica = null;
  state.m5Terminacion = "";
  state.m5Tilde = null;
  if (siguiente < 0) {
    state.m5TextoRevisado = firmaNotaM5();
  }
  renderizarRevisionM5();
}

function seleccionarSignificadoM5(indice) {
  state.m5CandidatoIndex = indice;
  state.m5Paso = "tonica";
  state.m5Tonica = null;
  renderizarRevisionM5();
}

function responderTonicaM5(indice) {
  const candidata = candidatoM5Actual();
  if (indice === candidata.tonica) {
    state.m5Tonica = indice;
    state.m5Paso = "terminacion";
    // Antes aquí se nombraba la clase, y eso adelantaba la decisión
    // de tilde (p. ej., esdrújula = siempre lleva tilde). Ahora solo
    // se confirma la sílaba que ya acertó.
    // Sin tilde: con tilde le adelantaba al estudiante que la palabra
    // lleva tilde, que es la decisión del paso 3, no la de este paso.
    state.m5Feedback = `¡Eso es! La fuerza cae en «${sinTildes(candidata.silabas[indice])}». Ahora mira su última letra.`;
  } else {
    establecerError(candidata);
    state.m5Feedback = "Casi. Pronuncia la palabra despacio y compara qué sílaba suena con más fuerza; vuelve a intentarlo.";
  }
  renderizarRevisionM5();
}

function responderTerminacionM5(respuesta) {
  const candidata = candidatoM5Actual();
  if (respuesta === terminoPalabraM5(candidata)) {
    state.m5Terminacion = respuesta;
    state.m5Paso = "tilde";
    // Antes aquí se añadía explicarReglaNotaM5(), que decía la clase y
    // si lleva tilde, entregando el paso 3 antes de decidirlo. Ahora
    // solo se confirma la terminación que ya acertó.
    state.m5Feedback = `Correcto: termina en ${respuesta}. Ahora, con esa sílaba y esa terminación, ¿lleva tilde?`;
  } else {
    establecerError(candidata);
    state.m5Feedback = "Mira la última letra de la palabra, no la última sílaba. Identifica si termina en vocal, n, s u otra consonante.";
  }
  renderizarRevisionM5();
}

function responderTildeM5(respuesta) {
  const candidata = candidatoM5Actual();
  if (respuesta === candidata.lleva_tilde) {
    const hallazgo = hallazgoM5Actual();
    aplicarCorreccionHallazgoM5(hallazgo, candidata);
    hallazgo.estado = "resuelto";
    state.m5Tilde = respuesta;
    const sumoPuntos = otorgarPuntosUnaVez(
      `m5:${hallazgo.campo}:${hallazgo.texto.toLocaleLowerCase("es-PE")}:${hallazgo.ocurrencia}`,
      10
    );
    state.m5Feedback = `¡Bien revisado! «${candidata.palabra}»: ${explicarReglaNotaM5(candidata)}${sumoPuntos ? " +10 puntos." : ""}`;
    avanzarHallazgoM5();
  } else {
    establecerError(candidata);
    state.m5Feedback = "Vuelve a mirar dónde cae la fuerza y cómo termina la palabra antes de decidir.";
    renderizarRevisionM5();
  }
}

function ignorarHallazgoM5() {
  const hallazgo = hallazgoM5Actual();
  if (!hallazgo) return;
  hallazgo.estado = "ignorado";
  hallazgo.notaIgnorado = true;
  state.m5Feedback = "Anotado. La palabra queda en tu texto; no haremos ningún cambio.";
  avanzarHallazgoM5();
}

function mapaPreguntaTonicaM5(candidata) {
  return `<div class="m5-step-options" role="group" aria-label="Elige la sílaba tónica">
    ${candidata.silabas.map((silaba, indice) => `<button class="button button-primary" type="button" data-m5-tonic="${indice}">${escaparHTML(sinTildes(silaba))}</button>`).join("")}
  </div>`;
}

function markupPasoHallazgoM5(hallazgo) {
  const candidata = candidatoM5Actual(hallazgo);
  if (!candidata) return "";
  if (state.m5Paso === "significado" && hallazgo.tipo === "ambiguo") {
    return `<section class="m5-step-card"><h3>¿Qué quisiste decir con «${escaparHTML(hallazgo.texto)}»?</h3>
      <div class="m5-step-options" role="group" aria-label="Elige el sentido de la palabra">
        ${hallazgo.candidatos.map((opcion, indice) => `<button class="button button-primary" type="button" data-m5-meaning="${indice}">
          ${escaparHTML(opcion.palabra)}${opcion.sentido ? ` · ${escaparHTML(opcion.sentido)}` : ` · ${claseBonita(opcion.clase)}`}
        </button>`).join("")}
      </div></section>`;
  }
  if (state.m5Paso === "tonica") {
    return `<section class="m5-step-card"><h3>1. Toca la sílaba que suena con más fuerza</h3>${mapaPreguntaTonicaM5(candidata)}</section>`;
  }
  if (state.m5Paso === "terminacion") {
    return `<section class="m5-step-card"><h3>2. ¿Cómo termina «${escaparHTML(candidata.palabra)}»?</h3>
      <div class="m5-step-options">${["vocal", "n", "s", "otra consonante"].map((opcion) => `<button class="button button-primary" type="button" data-m5-ending="${opcion}">${claseBonita(opcion)}</button>`).join("")}</div></section>`;
  }
  return `<section class="m5-step-card"><h3>3. Con esa sílaba y terminación, ¿lleva tilde?</h3>
    <div class="m5-step-options">
      <button class="button button-primary" type="button" data-m5-tilde="true">Sí lleva tilde</button>
      <button class="button button-primary" type="button" data-m5-tilde="false">No lleva tilde</button>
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

function explicarReglaNotaM5(candidata) {
  if (candidata.clase === "esdrújula" || candidata.clase === "sobreesdrújula") {
    return `Es ${candidata.clase}; siempre lleva tilde.`;
  }
  const termina = terminoPalabraM5(candidata);
  const terminaEnGrupo = ["vocal", "n", "s"].includes(termina);
  if (candidata.clase === "aguda") {
    return terminaEnGrupo
      ? `Es aguda y termina en ${termina}; lleva tilde.`
      : "Es aguda y termina en otra consonante; no lleva tilde.";
  }
  return terminaEnGrupo
    ? `Es grave y termina en ${termina}; no lleva tilde.`
    : "Es grave y termina en otra consonante; lleva tilde.";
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
        <p>${escaparHTML(state.m5RevisionAviso || "La revisión en línea está disponible. Las sugerencias automáticas deben comprobarse.")}</p>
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
    ? ` Te faltan ${25 - palabrasM5} ${25 - palabrasM5 === 1 ? "palabra" : "palabras"} para llegar a las 25 mínimas.`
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
  stage.querySelectorAll("[data-m5-finding]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.m5HallazgoIndex = Number(boton.dataset.m5Finding);
      state.m5Paso = hallazgoM5Actual()?.tipo === "ambiguo" ? "significado" : "tonica";
      state.m5CandidatoIndex = 0;
      state.m5Feedback = "";
      renderizarRevisionM5();
    });
  });
  stage.querySelectorAll("[data-m5-meaning]").forEach((boton) => boton.addEventListener("click", () => seleccionarSignificadoM5(Number(boton.dataset.m5Meaning))));
  stage.querySelectorAll("[data-m5-tonic]").forEach((boton) => boton.addEventListener("click", () => responderTonicaM5(Number(boton.dataset.m5Tonic))));
  stage.querySelectorAll("[data-m5-ending]").forEach((boton) => boton.addEventListener("click", () => responderTerminacionM5(boton.dataset.m5Ending)));
  stage.querySelectorAll("[data-m5-tilde]").forEach((boton) => boton.addEventListener("click", () => responderTildeM5(boton.dataset.m5Tilde === "true")));
  actualizarCabecera();
  actualizarBarraParaMision();
  terminarRender(`mision5:review:${state.m5HallazgoIndex}:${state.m5Paso}`);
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
    if (window.confirm("¿Empezar de nuevo? Se reiniciará el progreso, pero las ediciones anteriores se conservarán.")) {
      reiniciarProgresoPerfil();
    }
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
          <label for="editor-input">Nombre de editor/a</label>
          <input id="editor-input" name="nombre" type="text" maxlength="28" autocomplete="given-name" required>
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
  const grupos = [...new Set(DESTINOS_DEMO.map((destino) => destino.grupo))];
  select.innerHTML = grupos.map((grupo) => `<optgroup label="${escaparHTML(grupo)}">${DESTINOS_DEMO.filter((destino) => destino.grupo === grupo).map((destino) => `<option value="${destino.valor}">${escaparHTML(destino.etiqueta)}</option>`).join("")}</optgroup>`).join("");
  select.value = destinoDemoActual();
  if (!select.value) select.value = DESTINOS_DEMO[0].valor;
  select.onchange = () => seleccionarMisionDemo(select.value);
  document.querySelector("#demo-reset").onclick = reiniciarDemo;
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
      state.m3TextoValido = evaluarTextoManualM3(textoManualM3()).cantidad >= MIN_PALABRAS_MANUAL_M3;
    }
  }
  reiniciarEstadoMision4();
  if (misionId === "mision4" && ["pares", "texto", "produce", "fin"].includes(submision)) {
    state.m4Parte = submision;
    if (submision === "fin") state.misionesCompletadas.push("mision4");
  }
  if (misionId === "mision5") {
    if (submision === "review") {
      prepararNotaDemoM5();
      state.m5Fase = "redactar";
      document.querySelector("#mission-menu").hidden = true;
      document.querySelector("#menu-toggle").setAttribute("aria-expanded", "false");
      document.querySelector("#menu-toggle").setAttribute("aria-label", "Abrir menú");
      guardarProgreso();
      cerrarHoja();
      revisarNotaM5();
      return;
    }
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

function reiniciarDemo() {
  if (!DEMO || !window.confirm("¿Reiniciar el perfil demo? Los demás perfiles no se modificarán.")) return;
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
instalarAjustesEscritorio();
renderizar();
