/**
 * Configuración editable de la landing de Natalia Sandoval.
 * Todos los enlaces externos, datos de contacto, matrícula y textos de
 * credenciales se centralizan en este archivo para editarlos sin tocar los componentes.
 *
 * Marcas usadas en comentarios:
 * - [completar]: dato que falta cargar antes de publicar.
 * - [confirmar]: supuesto a validar antes de publicar.
 */

export interface CredencialItem {
  id: string;
  texto: string;
}

export interface FrasePacienteItem {
  id: string;
  frase: string;
  enfoque: string;
  respuesta: string;
  especialidadRelacionadaId: string;
}

export interface EspecialidadItem {
  id: string;
  titulo: string;
  acentoCursiva: string;
  programaLabel: string;
  publico: string;
  queSeTrabaja: string;
  queNoHace: string;
  destacada?: boolean;
}

export interface PasoTrabajoItem {
  numero: string;
  titulo: string;
  descripcion: string;
  detalle: string;
}

export interface GuiaTabItem {
  id: 'tapa' | 'incluye' | 'paraque';
  label: string;
  titulo: string;
  puntos: string[];
}

export interface PreguntaFrecuenteItem {
  id: string;
  pregunta: string;
  respuesta: string;
}

export const siteConfig = {
  // --- ENLACES Y CONTACTO PRINCIPAL [completar / confirmar] ---

  // [completar] Enlace público del formulario de Notion para la lista de espera de programas online
  listaEsperaUrl: 'https://www.notion.so/completar-lista-de-espera',

  // [completar] Enlace al formulario externo que entrega el PDF de la guía de fiestas con GLP1
  guiaUrl: 'https://www.notion.so/completar-guia-fiestas-glp1',

  // Número oficial de WhatsApp para solicitud de turnos en Nutrin
  whatsapp: '5492994628300',

  // Mensaje precargado para WhatsApp al pedir turno
  whatsappMensaje: 'Hola, quiero pedir un turno con Natalia Sandoval',

  // [confirmar] Correo electrónico de contacto general y protección de datos
  emailContacto: 'natalia@somosnutrin.com',

  // Enlace oficial de Instagram
  instagramUrl: 'https://instagram.com/comeconnatalia',
  instagramUsuario: '@comeconnatalia',

  // Sitio institucional de Nutrin
  nutrinUrl: 'https://somosnutrin.com',
  nutrinNombre: 'Nutrin',

  // --- IDENTIDAD PROFESIONAL ---
  nombre: 'Natalia Sandoval',
  tituloCorto: 'Mg. en Diabetes',
  tituloCompletoPie: 'Licenciada en Nutrición · Magíster en Diabetes',

  // [completar] Número de matrícula profesional (ej: "MP NQN 1234")
  matricula: '[completar]',

  // [confirmar] HEX del bordó según el manual de marca de Nutrin
  colorBordoHex: '#6B1D2F',

  // --- PORTADA ---
  portada: {
    fraseManuscrita: 'Ciencia en consulta, pan en mi cocina.',
    bajada:
      'Soy Natalia Sandoval, nutricionista y Magíster en Diabetes. Acompaño a personas con diabetes, obesidad, tratamiento con GLP1 o cirugía bariátrica, con evidencia y con la cocina real de todos los días.',
    ctaPrincipal: 'Quiero comenzar',
    ctaSecundario: 'Conocer planes',
  },

  // --- FRANJA DE AUTORIDAD ---
  // [confirmar] Validar cuáles de estas cinco credenciales mostrar al publicar
  credenciales: [
    {
      id: 'austral',
      texto: 'Magíster en Diabetes, Universidad Austral',
    },
    {
      id: 'tesis-glp1',
      texto: 'Tesis sobre abordaje nutricional con GLP1 y tirzepatida',
    },
    {
      id: 'doctorado-uner',
      texto: 'Doctorado en Nutrición, UNER (inicia en 2027)',
    },
    {
      id: 'aalen',
      texto: 'Grupo de Estudio de Diabetes, AALEN',
    },
    {
      id: 'matricula',
      texto: 'Matrícula [completar]',
    },
  ] satisfies CredencialItem[],

  // --- ¿TE PASA ESTO? ---
  frasesPacientes: [
    'Desde que tengo diabetes siento que no puedo comer nada.',
    'Tuve que dejar de aplicarme la medicación por los síntomas gastrointestinales.',
    'Aún no sé reconocer cuáles son los hidratos de carbono para aplicarme insulina en las comidas.',
  ],
  frasesPacientesInteractivas: [
    {
      id: 'comer-nada',
      frase: 'Desde que tengo diabetes siento que no puedo comer nada.',
      enfoque: 'Educación y selección estratégica',
      respuesta:
        'Comer bien también es parte de tu bienestar. Con educación alimentaria aprendés a elegir estratégicamente los alimentos propios de tu cultura y tu mesa diaria, sin restricciones innecesarias, para lograr una buena nutrición que se traduzca en estabilidad glucémica junto al tratamiento médico y la actividad física.',
      especialidadRelacionadaId: 'dt2',
    },
    {
      id: 'tratamiento-peor',
      frase: 'Tuve que dejar de aplicarme la medicación por los síntomas gastrointestinales.',
      enfoque: 'Tolerancia digestiva y músculo',
      respuesta:
        'Las náuseas, el reflujo o la constipación son frecuentes con GLP1/GIP cuando la alimentación no se adapta a esta etapa. Ajustamos texturas, volúmenes, hidratación y proteína para mejorar tu tolerancia digestiva y cuidar el músculo, trabajando junto a tu médico para evaluar cómo retomar o sostener tu tratamiento.',
      especialidadRelacionadaId: 'glp1',
    },
    {
      id: 'mirar-sensor',
      frase:
        'Aún no sé reconocer cuáles son los hidratos de carbono para aplicarme insulina en las comidas.',
      enfoque: 'Conteo de hidratos y tecnología',
      respuesta:
        'Con educación en conteo de hidratos de carbono aprendés a identificarlos en tus comidas cotidianas y a combinar ese aprendizaje con el uso de la tecnología (sensor de glucosa y bomba de insulina), ganando autonomía junto al esquema que definió tu médico.',
      especialidadRelacionadaId: 'dt1',
    },
  ] satisfies FrasePacienteItem[],

  // --- ESPECIALIDADES ---
  especialidades: [
    {
      id: 'dt1',
      titulo: 'Diabetes',
      acentoCursiva: 'tipo 1',
      programaLabel: 'Diabetes tipo 1 y conteo de hidratos',
      publico: 'Personas con diabetes tipo 1 que buscan mayor autonomía en el día a día.',
      queSeTrabaja:
        'Educación alimentaria, conteo de hidratos en tres niveles, uso del sensor de glucosa y bomba de insulina junto a tus comidas y la actividad física.',
      queNoHace: 'Trabajamos en equipo con tu médico, quien define las dosis de insulina.',
      destacada: true,
    },
    {
      id: 'dt2',
      titulo: 'Diabetes',
      acentoCursiva: 'tipo 2',
      programaLabel: 'Diabetes tipo 2',
      publico: 'Personas adultas con diabetes tipo 2 que buscan cuidar su nutrición y disfrutar la mesa.',
      queSeTrabaja:
        'Educación alimentaria y selección estratégica de tus alimentos culturales sin restricciones, para lograr estabilidad glucémica junto al tratamiento médico y la actividad física.',
      queNoHace: 'Potencia tu cuidado desde la alimentación; el seguimiento clínico y la medicación quedan en manos de tu médico.',
    },
    {
      id: 'glp1',
      titulo: 'Obesidad y',
      acentoCursiva: 'GLP1/GIP',
      programaLabel: 'Obesidad y GLP1/GIP',
      publico: 'Personas con obesidad o en tratamiento farmacológico con GLP1/GIP.',
      queSeTrabaja:
        'Educación alimentaria para priorizar proteína, cuidar la masa muscular, acompañar la tolerancia digestiva y sostener hábitos junto al movimiento.',
      queNoHace: 'Nombramos el grupo de fármacos con criterio educativo; nunca marcas comerciales ni cambios de dosis.',
      destacada: true,
    },
    {
      id: 'bariatrica',
      titulo: 'Cirugía',
      acentoCursiva: 'bariátrica',
      programaLabel: 'Cirugía bariátrica',
      publico: 'Pacientes antes y después de una cirugía bariátrica.',
      queSeTrabaja:
        'Educación y preparación alimentaria previa a la intervención y progresión cuidada por etapas para proteger tu nutrición y vitalidad.',
      queNoHace: 'Trabajamos en coordinación con tu equipo quirúrgico, sin indicar medicación.',
    },
  ] satisfies EspecialidadItem[],

  // --- CÓMO TRABAJO ---
  pasosTrabajo: [
    {
      numero: '01',
      titulo: 'Evaluación integral',
      descripcion:
        'Anamnesis clínica, análisis de laboratorio y composición corporal con InBody.',
      detalle:
        'Valoramos tus estudios bioquímicos, esquema terapéutico actual, tolerancia gastrointestinal, contexto cultural y rutina diaria. En la consulta presencial en Neuquén incorporamos bioimpedancia (InBody) para evaluar masa muscular y tejido adiposo con precisión.',
    },
    {
      numero: '02',
      titulo: 'Estrategia nutricional',
      descripcion:
        'Educación alimentaria basada en evidencia y adaptada a tu cultura y rutina.',
      detalle:
        'Definimos prioridades nutricionales claras mediante educación alimentaria y selección estratégica de alimentos cotidianos, cuidando tu masa muscular y favoreciendo la estabilidad glucémica junto a la actividad física.',
    },
    {
      numero: '03',
      titulo: 'Seguimiento continuo',
      descripcion:
        'Monitoreo de tu evolución clínica en coordinación con tu equipo médico.',
      detalle:
        'Acompañamos tus avances en el tiempo, adaptando el abordaje nutricional ante cambios de tratamiento, viajes o nuevas metas clínicas, en articulación permanente con tu médico tratante.',
    },
  ] satisfies PasoTrabajoItem[],

  // --- SOBRE MÍ ---
  sobreMi: {
    parrafos: [
      'Aprendí a respetar el plato mirando cocinar a mi abuela, mucho antes de estudiar nutrición. Ahí entendí que comer bien tiene más que ver con el criterio cotidiano que con las listas rígidas.',
      'Me especialicé en diabetes porque vi cuántas personas quedan atrapadas entre el miedo a la glucemia y dietas imposibles de sostener. Hoy trabajo desde Neuquén en Nutrin, acompañando con evidencia científica y con comida real.',
    ],
  },

  // --- PROGRAMAS ONLINE ---
  programas: {
    subtitulo:
      'Próximamente vas a poder acceder a mis programas de acompañamiento online. El primero que lanzo es el que más personas pidan. Anotate y elegí el tuyo.',
    ejes: [
      'Diabetes tipo 1 y conteo de hidratos',
      'Diabetes tipo 2',
      'Obesidad y GLP1/GIP',
      'Cirugía bariátrica',
    ],
    cta: 'Sumarme a la lista de espera',
    avisoDatos: 'Tus datos se usan solo para avisarte del lanzamiento. Ley 25.326.',
  },

  // --- GUÍA GRATIS ---
  guia: {
    descripcion:
      'Una guía práctica para disfrutar las fiestas durante el tratamiento: cómo armar el plato, qué hacer con las náuseas y cómo cuidar el músculo.',
    cta: 'Quiero la guía',
    tapaTitulo: 'Fiestas con GLP1, sin restringir.',
    tapaSubtitulo: 'Guía práctica para armar el plato, cuidar el músculo y atravesar las fiestas con criterio.',
    tapaAutor: 'Natalia Sandoval · Mg. en Diabetes',
    vistas: [
      {
        id: 'tapa',
        label: 'Portada',
        titulo: 'Fiestas con GLP1, sin restringir.',
        puntos: [
          'Guía práctica para armar el plato, cuidar el músculo y atravesar las fiestas con criterio.',
        ],
      },
      {
        id: 'incluye',
        label: 'Qué incluye',
        titulo: 'Tres herramientas concretas para la mesa',
        puntos: [
          'Cómo distribuir el plato de entrada, principal y mesa dulce en porciones cómodas.',
          'Estrategias simples ante saciedad temprana, náuseas o reflujo.',
          'Ideas prácticas para sostener el aporte proteico sin comer de más.',
        ],
      },
      {
        id: 'paraque',
        label: 'Para quién es',
        titulo: 'Pensada para transitar diciembre tranquilo',
        puntos: [
          'Personas en tratamiento con fármacos del grupo GLP1/GIP.',
          'Quienes buscan compartir las reuniones familiares sin culpa ni malestar digestivo.',
          'Envío gratuito en formato PDF por correo electrónico al completar el formulario.',
        ],
      },
    ] satisfies GuiaTabItem[],
  },

  // --- CONSULTAS EN NUTRIN ---
  consultas: {
    modalidades:
      'Atención presencial en Neuquén y teleconsulta para todo el país. Consultas por obra social y particular.',
    direccion: 'Candelaria 50, Neuquén',
    cta: 'Pedir turno por WhatsApp',
    notaTurnos: 'Consultorio Nutrin · Candelaria 50, Neuquén · Presencial y teleconsulta.',
    detalleModalidades: {
      presencial: {
        titulo: 'Presencial · Candelaria 50, Neuquén',
        descripcion:
          'Evaluación nutricional clínica en consultorio Nutrin, con medición de composición corporal InBody. Atención por obra social y particular.',
      },
      online: {
        titulo: 'Teleconsulta online',
        descripcion:
          'Videoconsulta individual con seguimiento adaptado a tu cocina, horarios y rutina diaria, estés donde estés.',
      },
    },
  },

  // --- PREGUNTAS FRECUENTES ---
  preguntasFrecuentes: [
    {
      id: 'medico',
      pregunta: '¿Reemplaza a mi médico?',
      respuesta: 'No. Trabajo en complemento con tu equipo de salud.',
    },
    {
      id: 'dosis',
      pregunta: '¿Me indicás la dosis de insulina o de la medicación?',
      respuesta: 'No. Eso lo define tu médico. Yo te acompaño con la alimentación.',
    },
    {
      id: 'obra-social',
      pregunta: '¿Atendés por obra social?',
      respuesta:
        'Sí, en las consultas en Nutrin. Consultá por WhatsApp para saber con cuáles atiendo actualmente.',
    },
    {
      id: 'provincias',
      pregunta: '¿Atendés a personas de otras provincias?',
      respuesta: 'Sí, por teleconsulta y en los programas online.',
    },
    {
      id: 'lanzamiento',
      pregunta: '¿Cuándo salen los programas?',
      respuesta: 'El primero se lanza en 2027. La lista de espera recibe el aviso antes que nadie.',
    },
  ] satisfies PreguntaFrecuenteItem[],

  // --- PIE DE PÁGINA ---
  avisoEducativo:
    'La información de este sitio es educativa y no reemplaza la consulta con tu equipo de salud.',

  // --- IMÁGENES ---
  imagenes: {
    portada: {
      archivo:
        '/assets/aistudio/Natalia_prepara_verduras_frescas_en_su_cocina-1_18487ccc.png',
      alt: 'Natalia Sandoval preparando verduras frescas en su cocina con criterio nutricional',
    },
    consultorio: {
      archivo:
        '/assets/aistudio/Natalia_en_su_consulta_de_nutricio_n-4_b83a2fcf.png',
      alt: 'Natalia Sandoval en su consultorio de Nutrin en Neuquén',
    },
    cocinaPan: {
      archivo: 'cocina-pan.jpg',
      alt: 'Pan casero sobre la mesada, parte de una alimentación cotidiana sin prohibiciones',
    },
    cocinaPlato: {
      archivo:
        '/assets/aistudio/Manos_que_sirven_una_comida_equilibrada-2_548b805e.png',
      alt: 'Natalia Sandoval terminando un plato equilibrado con vegetales, proteínas y hierbas frescas',
    },
    ebookFiestas: {
      archivo: '/assets/aistudio/Ebook_Nutrin__Fiestas_con_GLP1-3_de1c5180.png',
      alt: 'Portada del ebook gratuito Fiestas con GLP1, sin restringir, de Natalia Sandoval en Nutrin',
    },
  },
} as const;
