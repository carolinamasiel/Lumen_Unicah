
const servicios = [
  {
    id: 1,
    nombre: 'Catequesis sacramental',
    area: 'Pastoral',
    descripcion: 'Preparación y formación para los sacramentos.',
    horario: 'Jueves a las 2:00 p. m. y viernes a las 3:00 p. m.',
    requisitos: 'Por confirmar',
    ubicacion: '',
    inscripcion: null
  },
  {
    id: 2,
    nombre: 'Consejería espiritual',
    area: 'Pastoral',
    descripcion: 'Acompañamiento espiritual personalizado para estudiantes.',
    horario: 'Según disponibilidad del estudiante y del área.',
    requisitos: 'Acercarse a Pastoral para coordinar la atención.',
    ubicacion: 'Oficina de Bienestar y Pastoral, Edificio B',
    inscripcion: null
  },
  {
    id: 3,
    nombre: 'Formación humana',
    area: 'Pastoral',
    descripcion: 'Espacios de formación y crecimiento humano.',
    horario: 'Una vez al mes; fechas por confirmar.',
    requisitos: 'Por confirmar',
    ubicacion: 'Por confirmar',
    inscripcion: null
  }
]

function obtenerServicios() {
  return servicios
}

module.exports = { obtenerServicios }
