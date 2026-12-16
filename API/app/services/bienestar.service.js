const pool = require('../config/database')

// Construir la información con su estructura original

function construirInformacion(info, servicios, administrador) {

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
    contacto,
    servicios,
    procedimientoAtencion: info.procedimiento_atencion,
    derivaciones: info.derivaciones
  }
}

// Consultar información de Bienestar

async function consultarBienestar(administrador = false) {

  const [informacion, servicios] = await Promise.all([

    pool.query(`
      SELECT *
      FROM bienestar_informacion
      WHERE id = 1
    `),

    administrador
      ? pool.query(`
          SELECT *
          FROM bienestar_servicios
          ORDER BY activo DESC, id ASC
        `)
      : pool.query(`
          SELECT
            id,
            nombre,
            categoria,
            descripcion,
            requisitos,
            importante
          FROM bienestar_servicios
          WHERE activo = TRUE
          ORDER BY id ASC
        `)
  ])

  if (!informacion.rows.length) {
    throw new Error('No existe información de Bienestar.')
  }

  return construirInformacion(
    informacion.rows[0],
    servicios.rows,
    administrador
  )
}

// Consulta pública: servicios activos y contacto autorizado

async function obtenerBienestar() {

  return consultarBienestar(false)

}

// Consulta administrativa: todos los datos

async function obtenerBienestarAdmin() {

  return consultarBienestar(true)

}

// Actualizar información general y de atención

async function actualizarInformacionBienestar(datos) {

  const contacto = datos.contacto

  const resultado = await pool.query(
    `UPDATE bienestar_informacion
     SET nombre = $1,
         descripcion = $2,
         contacto_nombre = $3,
         contacto_cargo = $4,
         contacto_correo = $5,
         contacto_telefono = $6,
         contacto_horario = $7,
         contacto_ubicacion = $8,
         telefono_publico_autorizado = $9,
         procedimiento_atencion = $10::jsonb,
         derivaciones = $11::jsonb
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
      contacto.telefonoPublicoAutorizado,
      JSON.stringify(datos.procedimientoAtencion),
      JSON.stringify(datos.derivaciones)
    ]
  )

  return resultado.rows[0] || null
}

// Consultar un servicio

async function obtenerServicioBienestarPorId(id) {

  const resultado = await pool.query(
    `SELECT *
     FROM bienestar_servicios
     WHERE id = $1`,
    [id]
  )

  return resultado.rows[0] || null
}

// Crear servicio

async function crearServicioBienestar(datos) {

  const resultado = await pool.query(
    `INSERT INTO bienestar_servicios (
      nombre,
      categoria,
      descripcion,
      requisitos,
      importante,
      activo
    )
    VALUES ($1, $2, $3, $4, $5, TRUE)
    RETURNING *`,
    [
      datos.nombre,
      datos.categoria,
      datos.descripcion,
      datos.requisitos,
      datos.importante
    ]
  )

  return resultado.rows[0]
}

// Actualizar servicio

async function actualizarServicioBienestar(id, datos) {

  const resultado = await pool.query(
    `UPDATE bienestar_servicios
     SET nombre = $1,
         categoria = $2,
         descripcion = $3,
         requisitos = $4,
         importante = $5
     WHERE id = $6
     RETURNING *`,
    [
      datos.nombre,
      datos.categoria,
      datos.descripcion,
      datos.requisitos,
      datos.importante,
      id
    ]
  )

  return resultado.rows[0] || null
}

// Activar o desactivar servicio

async function cambiarEstadoServicioBienestar(id, activo) {

  const resultado = await pool.query(
    `UPDATE bienestar_servicios
     SET activo = $1
     WHERE id = $2
     RETURNING *`,
    [activo, id]
  )

  return resultado.rows[0] || null
}

module.exports = {
  obtenerBienestar,
  obtenerBienestarAdmin,
  actualizarInformacionBienestar,
  obtenerServicioBienestarPorId,
  crearServicioBienestar,
  actualizarServicioBienestar,
  cambiarEstadoServicioBienestar
}