
const grupos = [
  {
    id: 1,
    nombre: 'Lectores',
    area: 'Pastoral',
    descripcion: 'Grupo de servicio dedicado a la proclamación de la Palabra en las celebraciones litúrgicas.',
    horario: null,
    lugar: null,
    encargado: null,
    inscripcion: null
  },
  {
    id: 2,
    nombre: 'Pastoral Juvenil',
    area: 'Pastoral',
    descripcion: 'Comunidad de jóvenes universitarios que participan en espacios de fe y convivencia.',
    horario: null,
    lugar: null,
    encargado: null,
    inscripcion: null
  },
  {
    id: 3,
    nombre: 'Catequesis',
    area: 'Pastoral',
    descripcion: 'Espacio de formación y preparación para los sacramentos.',
    horario: null,
    lugar: null,
    encargado: null,
    inscripcion: null
  }
]

function obtenerGrupos() {
  return grupos
}

module.exports = { obtenerGrupos }
