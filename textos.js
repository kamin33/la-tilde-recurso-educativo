/* Noticia breve con ocho errores de tildación y dos palabras correctas protegidas. */
window.TEXTO_FE_ERRATAS = {
  titulo: "La feria escolar ya tiene fecha",
  lineas: [
    ["Ayer, el colegio ", { id: "publico-noticia", t: "publico", correcta: "publicó", error: true, clase: "aguda", lleva_tilde: true, silabas: ["pu", "bli", "có"], tonica: 2 }, " los resultados del concurso."],
    ["El ", { id: "arbol-patio", t: "arbol", correcta: "árbol", error: true, clase: "grave", lleva_tilde: true, silabas: ["ár", "bol"], tonica: 0 }, " del patio tendrá una placa nueva."],
    ["La ", { id: "musica-acto", t: "musica", correcta: "música", error: true, clase: "esdrújula", lleva_tilde: true, silabas: ["mú", "si", "ca"], tonica: 0 }, " acompañó la ceremonia de inicio."],
    ["El ", { id: "examen-aula", t: "exámen", correcta: "examen", error: true, clase: "grave", lleva_tilde: false, silabas: ["e", "xa", "men"], tonica: 1 }, " de Comunicación se realizó en el aula grande."],
    ["Los estudiantes prepararon un ", { id: "cartel-feria", t: "cartel", correcta: "cartel", error: false }, " para anunciar la feria."],
    ["La directora ", { id: "explico-horario", t: "explico", correcta: "explicó", error: true, clase: "aguda", lleva_tilde: true, silabas: ["ex", "pli", "có"], tonica: 2 }, " el horario de visita."],
    ["El ", { id: "telefono-biblioteca", t: "telefono", correcta: "teléfono", error: true, clase: "esdrújula", lleva_tilde: true, silabas: ["te", "lé", "fo", "no"], tonica: 1 }, " de la biblioteca quedó en recepción."],
    ["El equipo ", { id: "trabajo-recreo", t: "trabajo", correcta: "trabajó", error: true, clase: "aguda", lleva_tilde: true, silabas: ["tra", "ba", "jó"], tonica: 2 }, " con cuidado durante la mañana."],
    ["Al final, cada ", { id: "lapiz-cartel", t: "lapiz", correcta: "lápiz", error: true, clase: "grave", lleva_tilde: true, silabas: ["lá", "piz"], tonica: 0 }, " volvió a su estuche."],
    ["El grupo guardó todo con ", { id: "cuidado-correcta", t: "cuidado", correcta: "cuidado", error: false }, " antes de salir."]
  ]
};
