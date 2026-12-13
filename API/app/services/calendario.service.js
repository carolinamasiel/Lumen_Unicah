
/*
  LUMEN UNICAH
  Calendario institucional - III período 2026

  Fuentes:
  - Plan general de Pastoral
  - Plan de Pastoral Juvenil Universitaria

  Las actividades representan programación del período.
  No confirman por sí mismas que se realizaron.
*/

/*
  ACTIVIDADES DEL PLAN GENERAL DE PASTORAL
  III período 2026 - Campus Santiago Apóstol

  Los eventos de varios días se registran en
  cada fecha del período correspondiente.
*/

function actividadGeneral(
  fecha,
  titulo,
  responsable,
  lugar = 'Por confirmar',
  hora = 'Por confirmar',
  categoria = 'Pastoral general'
) {
  return {
    fecha,
    titulo,
    hora,
    lugar,
    responsable,
    categoria
  }
}

function actividadGeneralRango(
  inicio,
  fin,
  titulo,
  responsable,
  lugar = 'Por confirmar',
  hora = 'Por confirmar'
) {
  const resultado = []
  const fechaFinal = new Date(`${fin}T12:00:00Z`)
  const dia = new Date(`${inicio}T12:00:00Z`)

  while (dia <= fechaFinal) {
    resultado.push(
      actividadGeneral(
        dia.toISOString().slice(0, 10),
        titulo,
        responsable,
        lugar,
        hora
      )
    )

    dia.setUTCDate(dia.getUTCDate() + 1)
  }

  return resultado
}

const actividadesPastoralGeneral = [
  // SEPTIEMBRE
  ...actividadGeneralRango(
    '2026-09-04',
    '2026-09-06',
    'Retiro de sanación de padres de familia',
    'Vicerrectoría de Pastoral'
  ),

  actividadGeneral(
    '2026-09-08',
    'Natividad de la Virgen María',
    'Pastoral Universitaria'
  ),

  ...actividadGeneralRango(
    '2026-09-08',
    '2026-09-09',
    'Seminario de Humanización',
    'Lic. Sandra'
  ),

  actividadGeneral(
    '2026-09-09',
    'Inducción de padres de familia',
    'Equipos de Pastoral'
  ),

  actividadGeneral(
    '2026-09-14',
    'Fiesta de la Santa Cruz',
    'Pastoral de Liturgia'
  ),

  actividadGeneral(
    '2026-09-14',
    'Novena a San Pío de Pietrelcina',
    'Pastoral de la Salud'
  ),

  ...actividadGeneralRango(
    '2026-09-24',
    '2026-09-25',
    'ESVU I - Seminario de iniciación',
    'Pastoral de Evangelización'
  ),

  actividadGeneral(
    '2026-09-25',
    'Celebración del día 25 de cada mes',
    'Pastoral Mariana',
    'Capilla'
  ),

  actividadGeneral(
    '2026-09-26',
    'Seminario de padres',
    'Vicerrectoría de Pastoral'
  ),

  actividadGeneral(
    '2026-09-28',
    'Misa de inicio de período',
    'Pastoral de Liturgia',
    'Por confirmar',
    '10:00 a. m.'
  ),

  ...actividadGeneralRango(
    '2026-09-28',
    '2026-10-06',
    'Novena a Nuestra Señora del Rosario',
    'Pastoral Mariana'
  ),

  actividadGeneral(
    '2026-09-30',
    'Taller de Biblia',
    'Pastoral de Liturgia / Abg. Mario G.'
  ),

  // OCTUBRE
  actividadGeneral(
    '2026-10-01',
    'Jornada Laudato Si',
    'Pastoral Ambiental'
  ),

  ...actividadGeneralRango(
    '2026-10-02',
    '2026-10-03',
    'ESVU II - Seminario de Madurez',
    'Pastoral de Evangelización'
  ),

  actividadGeneral(
    '2026-10-05',
    'Taller de Liturgia',
    'Pastoral de Liturgia'
  ),

  actividadGeneral(
    '2026-10-06',
    'San Francisco de Asís: bendición de las mascotas',
    'Pastoral de Liturgia'
  ),

  actividadGeneral(
    '2026-10-07',
    'Nuestra Señora del Santo Rosario',
    'Pastoral de Liturgia'
  ),

  ...actividadGeneralRango(
    '2026-10-19',
    '2026-10-20',
    'ESVU III - Seminario de Vida Profesional',
    'Pastoral de Evangelización'
  ),

  actividadGeneral(
    '2026-10-26',
    'Celebración del día 25 de cada mes',
    'Pastoral Mariana'
  ),

  ...actividadGeneralRango(
    '2026-10-28',
    '2026-10-30',
    'Evento cultural intercampus',
    'Campus Sagrado Corazón',
    'Campus Sagrado Corazón de Jesús'
  ),

  ...actividadGeneralRango(
    '2026-10-29',
    '2026-10-30',
    'Misión Bibliatón Nacional',
    'Campus Sagrado Corazón',
    'Campus Sagrado Corazón de Jesús'
  ),

  actividadGeneral(
    '2026-10-29',
    '12 horas de adoración',
    'Pastoral SAS',
    'Templo',
    '6:00 a. m. a 6:00 p. m.'
  ),

  // NOVIEMBRE
  actividadGeneral(
    '2026-11-07',
    'Feria del Emprendedor',
    'Bienestar Universitario',
    'Por confirmar',
    'Por confirmar',
    'Bienestar'
  ),

  actividadGeneral(
    '2026-11-13',
    'Jornada Mundial de los Pobres',
    'Pastoral Social'
  ),

  ...actividadGeneralRango(
    '2026-11-20',
    '2026-11-22',
    'Retiro de sanación de docentes y administrativos',
    'Coordinación Pastoral'
  ),

  ...actividadGeneralRango(
    '2026-11-23',
    '2026-11-28',
    'Libra del Amor',
    'Pastoral Social'
  ),

  actividadGeneral(
    '2026-11-25',
    'Celebración del día 25 de cada mes',
    'Pastoral Mariana'
  ),

  ...actividadGeneralRango(
    '2026-11-27',
    '2026-11-29',
    'Retiro de sanación interior para jóvenes',
    'Coordinación Pastoral'
  ),

  actividadGeneral(
    '2026-11-30',
    'Retiro de graduandos',
    'Pastoral de Evangelización'
  )
]

const actividades = [
  // ==========================================
  // SEPTIEMBRE - PASTORAL JUVENIL
  // ==========================================
  {
    fecha: '2026-09-16',
    titulo: 'Bienvenida por inicio de clases e invitación a PJU',
    hora: 'Por confirmar',
    lugar: 'Pasillos de la Universidad',
    responsable: 'Jóvenes de Pastoral',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-09-18',
    titulo: '¿Quién soy? Identidad humana y cristiana',
    hora: 'Por confirmar',
    lugar: 'Área verde por la cafetería',
    responsable: 'Lic. Julissa Rodríguez',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-09-25',
    titulo: 'Encuentro personal con Jesucristo',
    hora: 'Por confirmar',
    lugar: 'Maestría / Templo',
    responsable: 'Sor Lucía',
    categoria: 'Pastoral Juvenil'
  },

  // ==========================================
  // OCTUBRE - PASTORAL JUVENIL
  // ==========================================
  {
    fecha: '2026-10-09',
    titulo: 'La comunidad como familia de fe',
    hora: 'Por confirmar',
    lugar: 'Auditorio del campus',
    responsable: 'Luis Martínez',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-10-16',
    titulo: 'Jesús también sintió: descubriendo su lado humano',
    hora: 'Por confirmar',
    lugar: 'Diferentes áreas del campus',
    responsable: 'Jóvenes de Pastoral',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-10-23',
    titulo: '¿Qué hago con lo que siento?',
    hora: 'Por confirmar',
    lugar: 'Sala de Maestría',
    responsable: 'Lic. Julissa Rodríguez',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-10-31',
    titulo: 'Concierto Cielo Abierto',
    hora: 'Por confirmar',
    lugar: 'Campus Sagrado Corazón de Jesús',
    responsable: 'Por confirmar',
    categoria: 'Pastoral Juvenil'
  },

  // ==========================================
  // NOVIEMBRE - PASTORAL JUVENIL
  // ==========================================
  {
    fecha: '2026-11-06',
    titulo: 'Liderazgo cristiano',
    hora: 'Por confirmar',
    lugar: 'Aula Pastoral',
    responsable: 'María Ramírez',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-11-13',
    titulo: 'Espiritualidad del servidor',
    hora: 'Por confirmar',
    lugar: 'UNICAH',
    responsable: 'Sor Catalina',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-11-20',
    titulo: 'Proyecto de vida: ¿hacia dónde voy?',
    hora: 'Por confirmar',
    lugar: 'Campo de los Zavala',
    responsable: 'Lic. José Abraham',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-11-27',
    titulo: 'Vocación y discernimiento profesional',
    hora: 'Por confirmar',
    lugar: 'Sala de Maestría',
    responsable: 'Ing. Eduardo Martínez',
    categoria: 'Pastoral Juvenil'
  },

  // ==========================================
  // DICIEMBRE - PASTORAL GENERAL Y JUVENIL
  // ==========================================
  {
    fecha: '2026-12-01',
    titulo: 'Eucaristía con motivo de la graduación',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Pastoral de Liturgia',
    categoria: 'Pastoral general'
  },
  {
    fecha: '2026-12-04',
    titulo: 'Evangelización universitaria y testimonio cristiano',
    hora: '1:00 p. m.',
    lugar: 'Área verde cerca de la cafetería',
    responsable: 'Sor Lucía',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-12-04',
    titulo: 'Taller de misiones',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Pastoral de Evangelización',
    categoria: 'Pastoral general'
  },
  {
    fecha: '2026-12-05',
    titulo: 'Misión',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Pastoral de Evangelización',
    categoria: 'Pastoral general'
  },
  {
    fecha: '2026-12-11',
    titulo: 'Un año para agradecer y crecer',
    hora: '1:00 p. m.',
    lugar: 'Aula pastoral 1212, edificio A',
    responsable: 'Sor Lucía y jóvenes del Consejo PJU',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-12-11',
    titulo: 'Posada navideña',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Pastoral Universitaria',
    categoria: 'Pastoral general'
  },
  {
    fecha: '2026-12-18',
    titulo: 'Convivio de Adviento',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Dirección',
    categoria: 'Pastoral general'
  }
]

// ==========================================
// ACTIVIDADES SEMANALES DEL III PERÍODO
// ==========================================

const actividadesSemanales = [
  {
    titulo: 'Catequesis',
    horario: 'Miércoles · 2:00 p. m. / Jueves · 3:00 p. m.',
    lugar: 'Sala de audiovisuales',
    responsable: 'Hermanas Misioneras y PhD. Ivis Romero'
  },
  {
    titulo: 'Grupo de oración «Ven y verás»',
    horario: 'Viernes · 11:00 a. m.',
    lugar: 'Por confirmar',
    responsable: 'Sor Catalina'
  }
]

// ==========================================
// ACTIVIDADES PENDIENTES DEL PLAN
// ==========================================

const pendientes = []
// ==========================================
// FUNCIÓN UTILIZADA POR LA API Y GEMINI
// ==========================================


function obtenerCalendario() {
  const actividadesCompletas = [
    ...actividades,
    ...actividadesPastoralGeneral
  ]
    .map(actividad => {
      const esViernes =
        new Date(`${actividad.fecha}T12:00:00Z`).getUTCDay() === 5

      if (
        actividad.categoria === 'Pastoral Juvenil' &&
        esViernes &&
        actividad.hora === 'Por confirmar'
      ) {
        return {
          ...actividad,
          hora: '1:00 p. m.'
        }
      }

      return actividad
    })
    .sort((a, b) => a.fecha.localeCompare(b.fecha))

  return {
    periodo: 'III período 2026',
    actividades: actividadesCompletas,
    actividadesSemanales,
    pendientes
  }
}


module.exports = { obtenerCalendario }
