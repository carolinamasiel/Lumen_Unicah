
/*
  LUMEN UNICAH
  Información sobre becas

  Fuente: material informativo de Becas UNICAH
  proporcionado para el prototipo.

  Confirmar vigencia, requisitos y condiciones
  con el área correspondiente.
*/

const becas = [
  {
    id: 1,
    nombre: 'Excelencia académica',
    descripcion:
      'Becas para estudiantes destacados en su ' +
      'promoción de secundaria.',
    beneficios: [
      '100% de las mensualidades para el primer lugar que estudie una licenciatura o ingeniería.',
      '50% para el primer lugar que estudie Medicina y Cirugía o Cirugía Dental.',
      '50% para el segundo lugar que estudie una licenciatura o ingeniería.',
      '25% para el tercer lugar de la promoción de secundaria.'
    ],
    requisitos: [
      'Cumplir los requisitos de admisión.',
      'Presentar constancia original del puesto obtenido en secundaria.',
      'Presentar constancia original firmada por el párroco o iglesia a la que asiste.',
      'Para mantenerla: índice académico mínimo de 85%, práctica obligatoria y graduación según el tiempo del plan de estudios.',
      'Ingresar en el período académico inmediato a la graduación de secundaria.'
    ]
  },

  {
    id: 2,
    nombre: 'Graduados UNICAH',
    descripcion:
      'Beneficio para egresados o graduados que ' +
      'continúan estudios y para hijos de graduados.',
    beneficios: [
      '25% del valor de las mensualidades, según las condiciones del programa.'
    ],
    requisitos: [
      'Acreditar la condición de egresado o graduado UNICAH, según corresponda.',
      'Para hijos de graduados: presentar partida de nacimiento del aspirante y copia del DNI del padre o madre graduado.',
      'No requiere índice académico mínimo para solicitud ni mantenimiento, según el material recibido.'
    ]
  },

  {
    id: 3,
    nombre: 'Núcleo familiar',
    descripcion:
      'Becas parciales para familias con dos o más ' +
      'hijos vinculados a UNICAH.',
    beneficios: [
      '10% para el segundo hijo.',
      '15% para el tercer hijo.',
      '25% para el cuarto hijo o más.'
    ],
    requisitos: [
      'Contar con dos o más hijos activos en UNICAH o que alguno sea graduado de la institución.',
      'Acreditar parentesco mediante partidas de nacimiento.',
      'El padre o madre puede formar parte del núcleo familiar beneficiado.',
      'No requiere índice académico mínimo para solicitud ni mantenimiento, según el material recibido.'
    ]
  },

  {
    id: 4,
    nombre: 'San Carlo Acutis',
    descripcion:
      'Beca para programas de modalidad virtual ' +
      'o a distancia del Campus San Carlo Acutis.',
    beneficios: [
      '25% del valor de las mensualidades.'
    ],
    requisitos: [
      'Ser estudiante de pregrado o postgrado en modalidad virtual o a distancia del Campus San Carlo Acutis.',
      'Confirmar desde la inscripción la matrícula de asignaturas bajo esas modalidades.',
      'No requiere índice académico mínimo para solicitud ni mantenimiento, según el material recibido.',
      'Mantener la matrícula en la modalidad correspondiente.',
      'No aplica a programas del área de salud.'
    ]
  },

  {
    id: 5,
    nombre: 'Becas deportivas',
    descripcion:
      'Apoyo para estudiantes destacados ' +
      'en actividades deportivas.',
    beneficios: [
      '100% para estudiantes con reconocimiento deportivo internacional destacado, en disciplinas avaladas por la universidad.',
      '50% para estudiantes destacados que formen parte de ligas federadas nacionales.'
    ],
    requisitos: [
      'Ser estudiante de primer ingreso o reingreso y cumplir requisitos de admisión.',
      'Presentar constancias originales de trayectoria y nivel deportivo.',
      'Mantener índice académico mínimo de 80%.',
      'Participar en actividades deportivas representativas e institucionales requeridas.',
      'Cupos limitados por campus; el beneficio aplica a mensualidades.'
    ]
  },

  {
    id: 6,
    nombre: 'Beca Solidaridad',
    descripcion:
      'Fondo de apoyo educativo recuperable ' +
      'para estudiantes de escasos recursos económicos.',
    beneficios: [
      'Financiamiento total o parcial de las mensualidades.',
      'El apoyo es reembolsable después de graduarse, según las condiciones del contrato.',
      'Para Medicina y Cirugía o Cirugía Dental, el material indica un apoyo reembolsable del 50%.'
    ],
    requisitos: [
      'Ser hondureño por nacimiento.',
      'Mantener índice académico mínimo de 80%.',
      'Presentar constancia de parroquia.',
      'Presentar dos avales solidarios que cumplan condiciones de solvencia económica y récord crediticio.',
      'Cumplir las condiciones del contrato de asistencia educativa.',
      'En Medicina y Cirugía o Cirugía Dental, el estudiante debe cubrir la otra mitad de las mensualidades.'
    ]
  },

  {
    id: 7,
    nombre: 'Becas corporativas y convenios',
    descripcion:
      'Beneficios para colaboradores, hijos de ' +
      'colaboradores y participantes de convenios.',
    beneficios: [
      'Pregrado: 25% para colaborador activo y 10% para hijos de colaboradores, según las condiciones del convenio.',
      'Postgrado: 15% para colaborador activo o hijo de colaborador, según las condiciones del convenio.',
      'Formación continua: 10% para colaborador activo.',
      'Algunos grupos cerrados pueden acceder a porcentajes mayores según el número de participantes.'
    ],
    requisitos: [
      'Pertenecer a una empresa, institución o grupo con convenio vigente con UNICAH.',
      'Cumplir los requisitos de admisión y las condiciones específicas del convenio.',
      'En grupos cerrados, mantener el número mínimo de participantes.',
      'Acreditar el beneficio mediante constancia laboral.',
      'No aplica a carreras del área de salud ni a especialidades odontológicas, según el material recibido.'
    ]
  }
]

function obtenerBecas() {
  return becas
}

module.exports = {
  obtenerBecas
}
