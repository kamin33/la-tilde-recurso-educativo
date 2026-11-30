/* Banco lexical local para el corrector de la Misión 5. Todas quedan pendientes de RAE. */
const entradasVigiladas = [
  "canción|can-ción|1|aguda", "camión|ca-mión|1|aguda", "café|ca-fé|1|aguda", "sofá|so-fá|1|aguda",
  "compás|com-pás|1|aguda", "balón|ba-lón|1|aguda", "botón|bo-tón|1|aguda", "limón|li-món|1|aguda",
  "melón|me-lón|1|aguda", "ratón|ra-tón|1|aguda", "cajón|ca-jón|1|aguda", "sillón|si-llón|1|aguda",
  "jabón|ja-bón|1|aguda", "colibrí|co-li-brí|2|aguda", "maní|ma-ní|1|aguda", "menú|me-nú|1|aguda",
  "Perú|Pe-rú|1|aguda", "además|a-de-más|2|aguda", "después|des-pués|1|aguda", "también|tam-bién|1|aguda",
  "jamás|ja-más|1|aguda", "quizás|qui-zás|1|aguda", "interés|in-te-rés|2|aguda", "francés|fran-cés|1|aguda",
  "inglés|in-glés|1|aguda", "acción|ac-ción|1|aguda", "emoción|e-mo-ción|2|aguda", "corazón|co-ra-zón|2|aguda",
  "razón|ra-zón|1|aguda", "estación|es-ta-ción|2|aguda", "televisión|te-le-vi-sión|3|aguda", "salón|sa-lón|1|aguda",
  "solución|so-lu-ción|2|aguda", "ocasión|o-ca-sión|2|aguda", "presión|pre-sión|1|aguda", "nación|na-ción|1|aguda",
  "educación|e-du-ca-ción|3|aguda", "invitación|in-vi-ta-ción|3|aguda", "organización|or-ga-ni-za-ción|4|aguda", "comunicación|co-mu-ni-ca-ción|4|aguda",
  "papel|pa-pel|1|aguda", "reloj|re-loj|1|aguda", "color|co-lor|1|aguda", "doctor|doc-tor|1|aguda",
  "animal|a-ni-mal|2|aguda", "ciudad|ciu-dad|1|aguda", "arroz|a-rroz|1|aguda", "pared|pa-red|1|aguda",
  "feliz|fe-liz|1|aguda", "salud|sa-lud|1|aguda", "verdad|ver-dad|1|aguda", "mitad|mi-tad|1|aguda",
  "capaz|ca-paz|1|aguda", "motor|mo-tor|1|aguda", "lugar|lu-gar|1|aguda", "correr|co-rrer|1|aguda",
  "beber|be-ber|1|aguda", "escribir|es-cri-bir|2|aguda", "comer|co-mer|1|aguda", "vivir|vi-vir|1|aguda",
  "jugar|ju-gar|1|aguda", "cantar|can-tar|1|aguda", "bailar|bai-lar|1|aguda", "corredor|co-rre-dor|2|aguda",
  "favor|fa-vor|1|aguda", "calor|ca-lor|1|aguda", "trabajador|tra-ba-ja-dor|3|aguda", "nariz|na-riz|1|aguda",
  "voluntad|vo-lun-tad|2|aguda", "caminar|ca-mi-nar|2|aguda", "despertar|des-per-tar|2|aguda", "aprender|a-pren-der|2|aguda",
  "lector|lec-tor|1|aguda", "actor|ac-tor|1|aguda", "autor|au-tor|1|aguda", "portal|por-tal|1|aguda",
  "ardor|ar-dor|1|aguda", "pasar|pa-sar|1|aguda", "mural|mu-ral|1|aguda", "tambor|tam-bor|1|aguda",

  "árbol|ár-bol|0|grave", "lápiz|lá-piz|0|grave", "fácil|fá-cil|0|grave", "azúcar|a-zú-car|1|grave",
  "ángel|án-gel|0|grave", "césped|cés-ped|0|grave", "débil|dé-bil|0|grave", "túnel|tú-nel|0|grave",
  "cárcel|cár-cel|0|grave", "mármol|már-mol|0|grave", "álbum|ál-bum|0|grave", "carácter|ca-rác-ter|1|grave",
  "fútbol|fút-bol|0|grave", "huésped|hués-ped|0|grave", "cóndor|cón-dor|0|grave", "tórax|tó-rax|0|grave",
  "cráter|crá-ter|0|grave", "trébol|tré-bol|0|grave", "mártir|már-tir|0|grave", "ítem|í-tem|0|grave",
  "vóley|vó-ley|0|grave", "béisbol|béis-bol|0|grave", "póster|pós-ter|0|grave", "hábil|há-bil|0|grave",
  "fósil|fó-sil|0|grave", "dócil|dó-cil|0|grave", "útil|ú-til|0|grave", "móvil|mó-vil|0|grave",
  "líder|lí-der|0|grave", "cáncer|cán-cer|0|grave", "récord|ré-cord|0|grave", "sándwich|sánd-wich|0|grave",
  "súper|sú-per|0|grave", "cóctel|cóc-tel|0|grave", "píxel|pí-xel|0|grave", "parque|par-que|0|grave",
  "pómez|pó-mez|0|grave", "frágil|frá-gil|0|grave", "portátil|por-tá-til|1|grave", "fénix|fé-nix|0|grave",
  "mesa|me-sa|0|grave", "mochila|mo-chi-la|1|grave", "cuaderno|cua-der-no|1|grave", "joven|jo-ven|0|grave",
  "lunes|lu-nes|0|grave", "pelota|pe-lo-ta|1|grave", "ventana|ven-ta-na|1|grave", "escuela|es-cue-la|1|grave",
  "colegio|co-le-gio|1|grave", "amigo|a-mi-go|1|grave", "familia|fa-mi-lia|1|grave", "zapato|za-pa-to|1|grave",
  "comida|co-mi-da|1|grave", "ensalada|en-sa-la-da|2|grave", "moneda|mo-ne-da|1|grave", "camisa|ca-mi-sa|1|grave",
  "regalo|re-ga-lo|1|grave", "trabajo|tra-ba-jo|1|grave", "deporte|de-por-te|1|grave", "botica|bo-ti-ca|1|grave",
  "dinero|di-ne-ro|1|grave", "estudiante|es-tu-dian-te|2|grave", "profesora|pro-fe-so-ra|2|grave", "camino|ca-mi-no|1|grave",
  "ave|a-ve|0|grave", "mano|ma-no|0|grave", "primo|pri-mo|0|grave", "cocina|co-ci-na|1|grave",
  "guitarra|gui-ta-rra|1|grave", "pollo|po-llo|0|grave", "cancha|can-cha|0|grave", "carretera|ca-rre-te-ra|2|grave",
  "escritorio|es-cri-to-rio|2|grave", "computadora|com-pu-ta-do-ra|3|grave", "panadero|pa-na-de-ro|2|grave", "mercado|mer-ca-do|1|grave",

  "teléfono|te-lé-fo-no|1|esdrújula", "música|mú-si-ca|0|esdrújula", "página|pá-gi-na|0|esdrújula", "sílaba|sí-la-ba|0|esdrújula",
  "lámpara|lám-pa-ra|0|esdrújula", "número|nú-me-ro|0|esdrújula", "médico|mé-di-co|0|esdrújula", "sábado|sá-ba-do|0|esdrújula",
  "brújula|brú-ju-la|0|esdrújula", "cámara|cá-ma-ra|0|esdrújula", "película|pe-lí-cu-la|1|esdrújula", "pájaro|pá-ja-ro|0|esdrújula",
  "máquina|má-qui-na|0|esdrújula", "rápido|rá-pi-do|0|esdrújula", "último|úl-ti-mo|0|esdrújula", "público|pú-bli-co|0|esdrújula",
  "próximo|pró-xi-mo|0|esdrújula", "clásico|clá-si-co|0|esdrújula", "código|có-di-go|0|esdrújula", "célebre|cé-le-bre|0|esdrújula",
  "plátano|plá-ta-no|0|esdrújula", "círculo|cír-cu-lo|0|esdrújula", "ejército|e-jér-ci-to|1|esdrújula", "fantástico|fan-tás-ti-co|1|esdrújula",
  "simpático|sim-pá-ti-co|1|esdrújula",   "matemático|ma-te-má-ti-co|2|esdrújula", "gráfico|grá-fi-co|0|esdrújula", "histórico|his-tó-ri-co|1|esdrújula",
  "artístico|ar-tís-ti-co|1|esdrújula", "científico|cien-tí-fi-co|1|esdrújula", "práctico|prác-ti-co|0|esdrújula", "magnífico|mag-ní-fi-co|1|esdrújula",
  "líquido|lí-qui-do|0|esdrújula", "miércoles|miér-co-les|0|esdrújula", "lágrima|lá-gri-ma|0|esdrújula", "mínimo|mí-ni-mo|0|esdrújula",
  "máximo|má-xi-mo|0|esdrújula", "ánimo|á-ni-mo|0|esdrújula", "espíritu|es-pí-ri-tu|1|esdrújula", "pétalo|pé-ta-lo|0|esdrújula",
  "semáforo|se-má-fo-ro|1|esdrújula", "murciélago|mur-cié-la-go|1|esdrújula", "cálculo|cál-cu-lo|0|esdrújula", "pérdida|pér-di-da|0|esdrújula",
  "párrafo|pá-rra-fo|0|esdrújula", "tímido|tí-mi-do|0|esdrújula", "cómodo|có-mo-do|0|esdrújula", "técnica|téc-ni-ca|0|esdrújula",
  "pacífico|pa-cí-fi-co|1|esdrújula", "eléctrico|e-léc-tri-co|1|esdrújula", "triángulo|trián-gu-lo|0|esdrújula", "píntalo|pín-ta-lo|0|esdrújula",

  "dígamelo|dí-ga-me-lo|0|sobreesdrújula", "cuéntamelo|cuén-ta-me-lo|0|sobreesdrújula", "llévatelo|llé-va-te-lo|0|sobreesdrújula", "regálamelo|re-gá-la-me-lo|1|sobreesdrújula",
  "préstamelo|prés-ta-me-lo|0|sobreesdrújula", "explícamelo|ex-plí-ca-me-lo|1|sobreesdrújula", "recuérdamelo|re-cuér-da-me-lo|1|sobreesdrújula", "cómpramelo|cóm-pra-me-lo|0|sobreesdrújula",
  "repítemelo|re-pí-te-me-lo|1|sobreesdrújula", "permítemelo|per-mí-te-me-lo|1|sobreesdrújula", "muéstramelo|mués-tra-me-lo|0|sobreesdrújula", "guárdatelo|guár-da-te-lo|0|sobreesdrújula",
  "cuéntaselo|cuén-ta-se-lo|0|sobreesdrújula", "dígaselo|dí-ga-se-lo|0|sobreesdrújula", "explícaselo|ex-plí-ca-se-lo|1|sobreesdrújula", "devuélvemelo|de-vuél-ve-me-lo|1|sobreesdrújula",
  "alcánzamelo|al-cán-za-me-lo|1|sobreesdrújula", "enséñamelo|en-sé-ña-me-lo|1|sobreesdrújula", "acércamelo|a-cér-ca-me-lo|1|sobreesdrújula", "entrégaselo|en-tré-ga-se-lo|1|sobreesdrújula",

  "canto|can-to|0|grave|cantar", "cantó|can-tó|1|aguda|cantó", "termino|ter-mi-no|1|grave|terminar", "término|tér-mi-no|0|esdrújula|límite",
  "terminó|ter-mi-nó|2|aguda|terminó", "publico|pu-bli-co|1|grave|publicar", "público|pú-bli-co|0|esdrújula|audiencia", "publicó|pu-bli-có|2|aguda|publicó",
  "medico|me-di-co|1|grave|medicar", "medicó|me-di-có|2|aguda|medicó", "practica|prac-ti-ca|1|grave|practicar", "práctica|prác-ti-ca|0|esdrújula|ejercicio",
  "practicó|prac-ti-có|2|aguda|practicó", "deposito|de-po-si-to|2|grave|depositar", "depósito|de-pó-si-to|1|esdrújula|recipiente", "depositó|de-po-si-tó|3|aguda|depositó",
  "animo|a-ni-mo|1|grave|animar", "ánimo|á-ni-mo|0|esdrújula|energía", "animó|a-ni-mó|2|aguda|animó", "habito|ha-bi-to|1|grave|habitar",
  "hábito|há-bi-to|0|esdrújula|costumbre", "habitó|ha-bi-tó|2|aguda|habitó", "limito|li-mi-to|1|grave|limitar", "límite|lí-mi-te|0|esdrújula|borde",
  "limitó|li-mi-tó|2|aguda|limitó", "calculo|cal-cu-lo|1|grave|calcular", "cálculo|cál-cu-lo|0|esdrújula|operación", "calculó|cal-cu-ló|2|aguda|calculó",
  "dialogo|dia-lo-go|1|grave|dialogar", "diálogo|diá-lo-go|0|esdrújula|conversación", "dialogó|dia-lo-gó|2|aguda|dialogó",   "estimulo|es-ti-mu-lo|2|grave|estimular",
  "estímulo|es-tí-mu-lo|1|esdrújula|incentivo", "estimuló|es-ti-mu-ló|3|aguda|estimuló",   "numero|nu-me-ro|1|grave|numerar", "número|nú-me-ro|0|esdrújula|cifra",
  "numeró|nu-me-ró|2|aguda|numeró", "circulo|cir-cu-lo|1|grave|circular", "círculo|cír-cu-lo|0|esdrújula|figura", "circuló|cir-cu-ló|2|aguda|circuló"
];

const mapaVigiladas = new Map();
entradasVigiladas.map((entrada) => {
  const [palabra, silabasTexto, tonicaTexto, clase, sentido = ""] = entrada.split("|");
  const normalizada = palabra.toLocaleLowerCase("es-PE");
  const actual = {
    palabra,
    silabas: silabasTexto.split("-"),
    tonica: Number(tonicaTexto),
    clase,
    lleva_tilde: /[áéíóú]/i.test(palabra),
    sentido,
    verificada: false
  };
  if (!mapaVigiladas.has(normalizada) || sentido) mapaVigiladas.set(normalizada, actual);
});
window.LISTA_VIGILADA = [...mapaVigiladas.values()];

if (window.LISTA_VIGILADA.length < 150) {
  throw new Error("La lista vigilada necesita al menos 150 palabras.");
}
