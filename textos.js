/* Noticia breve con tres errores de tildación y una palabra correcta protegida. */
window.TEXTO_FE_ERRATAS = {
  titulo: "La feria escolar ya tiene fecha",
  lineas: [
    ["Ayer, el colegio ", { id: "publico-noticia", t: "publico", correcta: "publicó", error: true, clase: "aguda", lleva_tilde: true, silabas: ["pu", "bli", "có"], tonica: 2 }, " los resultados del concurso."],
    ["El ", { id: "arbol-patio", t: "arbol", correcta: "árbol", error: true, clase: "grave", lleva_tilde: true, silabas: ["ár", "bol"], tonica: 0 }, " del patio tendrá una placa nueva."],
    ["La ", { id: "musica-acto", t: "musica", correcta: "música", error: true, clase: "esdrújula", lleva_tilde: true, silabas: ["mú", "si", "ca"], tonica: 0 }, " acompañó la ceremonia de inicio."],
    ["Los estudiantes prepararon un ", { id: "cartel-feria", t: "cartel", correcta: "cartel", error: false }, " para anunciar la feria."]
  ]
};
