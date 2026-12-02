/* Noticia breve con tres errores de tildación y una palabra correcta protegida. */
window.TEXTO_FE_ERRATAS = {
  titulo: "La feria escolar ya tiene fecha",
  lineas: [
    ["Ayer, el colegio ", { id: "anuncio-noticia", t: "anuncio", correcta: "anunció", error: true, clase: "aguda", lleva_tilde: true, silabas: ["a", "nun", "ció"], tonica: 2 }, " los resultados del concurso."],
    ["El ", { id: "cesped-patio", t: "cesped", correcta: "césped", error: true, clase: "grave", lleva_tilde: true, silabas: ["cés", "ped"], tonica: 0 }, " del patio está recién cortado."],
    ["El ", { id: "organo-acto", t: "organo", correcta: "órgano", error: true, clase: "esdrújula", lleva_tilde: true, silabas: ["ór", "ga", "no"], tonica: 0 }, " acompañó la ceremonia de inicio."],
    ["Los estudiantes prepararon un ", { id: "cartel-feria", t: "cartel", correcta: "cartel", error: false }, " para anunciar la feria."]
  ]
};
