
const contactos = [
  {
    id: 1,
    nombre: 'Lic. Julissa Lizeth Rodríguez Torres',
    cargo: 'Asistente de Bienestar Universitario del campus',
    area: 'Bienestar',
    telefono: '+504 9500-0022',
    ubicacion: 'Oficina de Bienestar y Pastoral, Edificio B',
    correo: 'bienestarsa@unicah.edu',
    horario: 'Lunes a viernes, de 8:00 a. m. a 5:00 p. m.',
    fotografia: null
  },
  {
    id: 2,
    nombre: 'Hermana Lucía',
    cargo: 'Encargada de Pastoral Universitaria',
    area: 'Pastoral',
    telefono: '+504 9700-0774',
    ubicacion: 'Oficina de Bienestar y Pastoral, Edificio B',
    correo: 'pastoralsa@unicah.edu',
    horario: 'Lunes a viernes, de 8:00 a. m. a 4:00 p. m.',
    fotografia: null
  }
]

function obtenerContactos() {
  return contactos
}

module.exports = { obtenerContactos }
