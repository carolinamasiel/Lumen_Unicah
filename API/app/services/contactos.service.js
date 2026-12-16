const {
  obtenerBienestar
} = require('./bienestar.service')

const {
  obtenerContactoPastoral
} = require('./pastoral.service')

function construirContacto(id, area, contacto) {

  return {

    id,

    nombre: contacto.nombre,

    cargo: contacto.cargo,

    area,

    telefono: contacto.telefonoPublicoAutorizado
      ? contacto.telefono || null
      : null,

    ubicacion: contacto.ubicacion,

    correo: contacto.correo,

    horario: contacto.horario,

    telefonoPublicoAutorizado:
      contacto.telefonoPublicoAutorizado,

    fotografia: null

  }

}

async function obtenerContactos() {

  const [bienestar, pastoral] = await Promise.all([

    obtenerBienestar(),

    obtenerContactoPastoral()

  ])

  return [

    construirContacto(
      1,
      'Bienestar',
      bienestar.contacto
    ),

    construirContacto(
      2,
      'Pastoral',
      pastoral
    )

  ]

}

module.exports = { obtenerContactos }