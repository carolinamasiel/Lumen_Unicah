
const pool = require('../config/database')

const {
  obtenerServicios,
  obtenerServiciosAdmin
} = require('./servicios.service')

// Consultar información institucional

async function consultarInformacion(administrador = false) {

  const resultado = await pool.query(`
    SELECT *
    FROM pastoral_informacion
    WHERE id = 1
  `)

  const info = resultado.rows[0]

  if (!info) {
    throw new Error('No existe información de Pastoral.')
  }

  const contacto = {

    nombre: info.contacto_nombre,

    cargo: info.contacto_cargo,

    correo: info.contacto_correo,

    horario: info.contacto_horario,

    ubicacion: info.contacto_ubicacion,

    telefonoPublicoAutorizado:
      info.telefono_publico_autorizado

  }

  if (
    administrador ||
    info.telefono_publico_autorizado
  ) {

    contacto.telefono = info.contacto_telefono

  }

  return {

    nombre: info.nombre,

    descripcion: info.descripcion,

    contacto

  }
}

// Consulta pública

async function obtenerPastoral() {

  const [informacion, servicios] = await Promise.all([

    consultarInformacion(false),

    obtenerServicios()

  ])

  return {
    ...informacion,
    servicios
  }
}

// Consulta administrativa

async function obtenerPastoralAdmin() {

  const [informacion, servicios] = await Promise.all([

    consultarInformacion(true),

    obtenerServiciosAdmin()

  ])

  return {
    ...informacion,
    servicios
  }
}

// Consultar contacto público

async function obtenerContactoPastoral() {

  const informacion = await consultarInformacion(false)

  return informacion.contacto
}

// Actualizar información general y contacto

async function actualizarInformacionPastoral(datos) {

  const contacto = datos.contacto

  const resultado = await pool.query(
    `UPDATE pastoral_informacion
     SET nombre = $1,
         descripcion = $2,
         contacto_nombre = $3,
         contacto_cargo = $4,
         contacto_correo = $5,
         contacto_telefono = $6,
         contacto_horario = $7,
         contacto_ubicacion = $8,
         telefono_publico_autorizado = $9
     WHERE id = 1
     RETURNING id`,
    [
      datos.nombre,
      datos.descripcion,
      contacto.nombre,
      contacto.cargo,
      contacto.correo,
      contacto.telefono,
      contacto.horario,
      contacto.ubicacion,
      contacto.telefonoPublicoAutorizado
    ]
  )

  return resultado.rows[0] || null

}

module.exports = {
  obtenerPastoral,
  obtenerPastoralAdmin,
  obtenerContactoPastoral,
  actualizarInformacionPastoral
}