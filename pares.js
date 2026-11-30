/* Pares mínimos contextualizados para la Misión 4. */
window.PARES_MINIMOS = [
  {
    id: "publico-audiencia",
    frase: "El ______ del teatro aplaudió al elenco.",
    pistaSentido: "Aquí se habla de las personas que miran una función.",
    formas: ["público", "publico", "publicó"],
    correcta: "público"
  },
  {
    id: "publico-primera-persona",
    frase: "Yo ______ el aviso en el mural cada lunes.",
    pistaSentido: "La persona que habla cuenta lo que hace habitualmente.",
    formas: ["público", "publico", "publicó"],
    correcta: "publico"
  },
  {
    id: "publico-pasado",
    frase: "Ayer, la escuela ______ los resultados del concurso.",
    pistaSentido: "La acción ya ocurrió; la hizo la escuela.",
    formas: ["público", "publico", "publicó"],
    correcta: "publicó"
  },
  {
    id: "termino-glosario",
    frase: "Este ______ aparece en el glosario del aula.",
    pistaSentido: "Se nombra una palabra o expresión que se explica.",
    formas: ["término", "termino", "terminó"],
    correcta: "término"
  },
  {
    id: "termino-primera-persona",
    frase: "Yo ______ la tarea antes del recreo.",
    pistaSentido: "La persona que habla cuenta lo que hace ahora.",
    formas: ["término", "termino", "terminó"],
    correcta: "termino"
  },
  {
    id: "termino-pasado",
    frase: "Anoche, Julia ______ el afiche para la feria.",
    pistaSentido: "Julia ya completó la acción.",
    formas: ["término", "termino", "terminó"],
    correcta: "terminó"
  },
  {
    id: "medico-profesion",
    frase: "El ______ del barrio visitó el colegio.",
    pistaSentido: "Se habla de la persona que atiende la salud.",
    formas: ["médico", "medico", "medicó"],
    correcta: "médico"
  },
  {
    id: "medico-primera-persona",
    frase: "Yo ______ a mis pacientes en el centro de salud.",
    pistaSentido: "La persona que habla dice qué hace en su trabajo.",
    formas: ["médico", "medico", "medicó"],
    correcta: "medico"
  },
  {
    id: "medico-pasado",
    frase: "Ayer, el doctor ______ al paciente según la receta.",
    pistaSentido: "El doctor ya realizó la acción.",
    formas: ["médico", "medico", "medicó"],
    correcta: "medicó"
  },
  {
    id: "practica-actividad",
    frase: "La ______ de vóley empieza a las cuatro.",
    pistaSentido: "Se nombra una actividad de entrenamiento.",
    formas: ["práctica", "practica", "practicó"],
    correcta: "práctica"
  },
  {
    id: "practica-presente",
    frase: "Ella ______ vóley durante el recreo.",
    pistaSentido: "Se cuenta lo que ella hace habitualmente.",
    formas: ["práctica", "practica", "practicó"],
    correcta: "practica"
  },
  {
    id: "practica-pasado",
    frase: "Ayer, el equipo ______ para el torneo escolar.",
    pistaSentido: "El equipo ya realizó el entrenamiento.",
    formas: ["práctica", "practica", "practicó"],
    correcta: "practicó"
  }
].map((par) => ({
  ...par,
  verificada: false,
  datosFormas: {
    "público": { silabas: ["pú", "bli", "co"], tonica: 0, clase: "esdrújula", lleva_tilde: true },
    "publico": { silabas: ["pu", "bli", "co"], tonica: 1, clase: "grave", lleva_tilde: false },
    "publicó": { silabas: ["pu", "bli", "có"], tonica: 2, clase: "aguda", lleva_tilde: true },
    "término": { silabas: ["tér", "mi", "no"], tonica: 0, clase: "esdrújula", lleva_tilde: true },
    "termino": { silabas: ["ter", "mi", "no"], tonica: 1, clase: "grave", lleva_tilde: false },
    "terminó": { silabas: ["ter", "mi", "nó"], tonica: 2, clase: "aguda", lleva_tilde: true },
    "médico": { silabas: ["mé", "di", "co"], tonica: 0, clase: "esdrújula", lleva_tilde: true },
    "medico": { silabas: ["me", "di", "co"], tonica: 1, clase: "grave", lleva_tilde: false },
    "medicó": { silabas: ["me", "di", "có"], tonica: 2, clase: "aguda", lleva_tilde: true },
    "práctica": { silabas: ["prác", "ti", "ca"], tonica: 0, clase: "esdrújula", lleva_tilde: true },
    "practica": { silabas: ["prac", "ti", "ca"], tonica: 1, clase: "grave", lleva_tilde: false },
    "practicó": { silabas: ["prac", "ti", "có"], tonica: 2, clase: "aguda", lleva_tilde: true }
  }
}));
