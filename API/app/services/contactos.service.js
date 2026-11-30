
const contactos = [
  {
    id: 1,
    nombre: 'Lic. Julissa Rodríguez',
    cargo: 'Encargada de Bienestar Universitario',
    area: 'Bienestar',
    telefono: '+504 9500-0022',
    ubicacion: 'Oficina de Bienestar y Pastoral, Edificio B',
    correo: null,
    horario: null,
    fotografia: null
  },
  {
    id: 2,
    nombre: 'Hermana Lucía',
    cargo: 'Encargada de Pastoral Universitaria',
    area: 'Pastoral',
    telefono: '+504 9700-0774',
    ubicacion: 'Oficina de Bienestar y Pastoral, Edificio B',
    correo: null,
    horario: null,
    fotografia: null
  }
]

function obtenerContactos() {
  return contactos
}

module.exports = { obtenerContactos }
