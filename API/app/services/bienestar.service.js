
/*
  LUMEN UNICAH
  Información de Bienestar Universitario

  Fuente: entrevista con la Lic. Julissa Rodríguez.
  La información debe validarse antes de publicarse
  como documentación institucional oficial.
*/

const bienestar = {
  nombre: 'Bienestar Universitario',

  descripcion:
    'Área encargada de orientar, acompañar y apoyar ' +
    'a los estudiantes en diferentes aspectos de su ' +
    'vida universitaria.',

  contacto: {
    nombre: 'Julissa Lizeth Rodríguez Torres',
    cargo: 'Asistente de Bienestar Universitario del campus',
    correo: 'bienestarsa@unicah.edu',
    telefono: '+504 9500-0022',
    horario: 'Lunes a viernes, de 8:00 a. m. a 5:00 p. m.',
    ubicacion: 'Oficina de Bienestar y Pastoral, Edificio B',
    telefonoPublicoAutorizado: true
  },

  servicios: [
    {
      id: 1,
      nombre: 'Orientación sobre becas',
      categoria: 'Apoyo económico',
      descripcion:
        'Información y orientación sobre los programas ' +
        'de becas y beneficios disponibles para estudiantes.',
      requisitos:
        'Dependen del tipo de beca y de la documentación ' +
        'solicitada para cada proceso.'
    },
    {
      id: 2,
      nombre: 'Orientación vocacional',
      categoria: 'Orientación estudiantil',
      descripcion:
        'Acompañamiento para estudiantes de primer ingreso ' +
        'o reingreso que necesitan orientación vocacional.',
      requisitos:
        'Comunicarse con Bienestar o visitar la oficina ' +
        'para programar un espacio de atención.'
    },
    {
      id: 3,
      nombre: 'Asesoramiento emocional',
      categoria: 'Acompañamiento estudiantil',
      descripcion:
        'Orientación emocional para estudiantes que ' +
        'necesitan acompañamiento y seguimiento.',
      requisitos:
        'Solicitar una cita o acudir a Bienestar ' +
        'para coordinar la atención.',
      importante:
        'Este servicio brinda orientación y asesoramiento. ' +
        'No realiza diagnósticos clínicos.'
    },
    {
      id: 4,
      nombre: 'Trámites y solvencias',
      categoria: 'Gestiones estudiantiles',
      descripcion:
        'Orientación y aprobación de solvencias para ' +
        'historial académico, cambio de carrera ' +
        'o cancelación del período.',
      requisitos:
        'Presentar la documentación correspondiente ' +
        'según el trámite solicitado.'
    },
    {
      id: 5,
      nombre: 'Quejas, sugerencias y conflictos',
      categoria: 'Atención estudiantil',
      descripcion:
        'Recepción de quejas y sugerencias, así como ' +
        'orientación ante conflictos entre estudiantes ' +
        'o entre estudiantes y docentes.',
      requisitos:
        'Acudir a Bienestar y explicar la situación.'
    },
    {
      id: 6,
      nombre: 'Charlas educativas y formativas',
      categoria: 'Formación',
      descripcion:
        'Actividades de formación dirigidas al alumnado, ' +
        'con participación de profesionales e instituciones ' +
        'públicas o privadas.',
      requisitos: 'Participación según la actividad.'
    },
    {
      id: 7,
      nombre: 'Eventos universitarios',
      categoria: 'Vida universitaria',
      descripcion:
        'Organización de eventos relacionados con la ' +
        'vida universitaria y fechas importantes del ' +
        'calendario cívico y cultural.',
      requisitos:
        'La organización de actividades con directivas ' +
        'puede coordinarse mediante una cita previa.'
    },
    {
      id: 8,
      nombre: 'Asesoría a directivas estudiantiles',
      categoria: 'Vida universitaria',
      descripcion:
        'Orientación a directivas de facultades para ' +
        'planificar y organizar sus actividades.',
      requisitos:
        'Coordinar previamente con Bienestar.'
    },
    {
      id: 9,
      nombre: 'Clubes y recreación',
      categoria: 'Vida universitaria',
      descripcion:
        'Organización de actividades recreativas y ' +
        'clubes relacionados con arte, cultura y deportes.',
      requisitos: 'Por confirmar según el club o actividad.'
    },
    {
      id: 10,
      nombre: 'Normativa estudiantil',
      categoria: 'Orientación institucional',
      descripcion:
        'Orientación y seguimiento del cumplimiento ' +
        'del reglamento interno del estudiante.',
      requisitos: 'Según el procedimiento correspondiente.'
    },
    {
      id: 11,
      nombre: 'Promoción y captación estudiantil',
      categoria: 'Proyección institucional',
      descripcion:
        'Colaboración con Admisiones en actividades ' +
        'de promoción universitaria en colegios ' +
        'y captación de nuevos estudiantes.',
      requisitos: 'Según la actividad organizada.'
    }
  ],

  procedimientoAtencion: [
    'El estudiante acude a la oficina de Bienestar.',
    'Explica la necesidad, consulta o situación.',
    'Se brinda orientación o atención inicial.',
    'Si requiere un trámite, se indican los documentos necesarios.',
    'Si corresponde, se programa seguimiento o una cita.',
    'Cuando es necesario, se orienta sobre la remisión a otra área.'
  ],

  derivaciones: {
    pastoral:
      'Bienestar puede orientar al estudiante hacia ' +
      'Pastoral cuando necesita acompañamiento espiritual.',

    academica:
      'Las situaciones académicas pueden remitirse ' +
      'al área académica correspondiente.',

    externa:
      'Cuando una situación requiere atención clínica ' +
      'especializada, se orienta sobre la posibilidad ' +
      'de acudir a profesionales externos.'
  }
}

function obtenerBienestar() {
  return bienestar
}

module.exports = {
  obtenerBienestar
}
