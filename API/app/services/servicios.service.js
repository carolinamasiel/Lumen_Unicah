const pool = require('../config/database')

// Consulta pública de servicios activos

async function obtenerServicios() {

  const resultado = await pool.query(`
    SELECT
      id,
      nombre,
      area,
      descripcion,
      horario,
      requisitos,
      ubicacion,
      inscripcion
    FROM pastoral_servicios
    WHERE activo = TRUE
    ORDER BY id ASC
  `)

  return resultado.rows

}

// Consulta administrativa

async function obtenerServiciosAdmin() {

  const resultado = await pool.query(`
    SELECT *
    FROM pastoral_servicios
    ORDER BY activo DESC, id ASC
  `)

  return resultado.rows

}

// Consultar servicio por identificador

async function obtenerServicioPorId(id) {

  const resultado = await pool.query(
    `SELECT *
     FROM pastoral_servicios
     WHERE id = $1`,
    [id]
  )

  return resultado.rows[0] || null
}

// Crear un servicio pastoral

async function crearServicio(datos) {

  const resultado = await pool.query(
    `INSERT INTO pastoral_servicios (
      nombre,
      area,
      descripcion,
      horario,
      requisitos,
      ubicacion,
      inscripcion,
      activo
    )
    VALUES ($1, 'Pastoral', $2, $3, $4, $5, $6, TRUE)
    RETURNING *`,
    [
      datos.nombre,
      datos.descripcion,
      datos.horario,
      datos.requisitos,
      datos.ubicacion,
      datos.inscripcion
    ]
  )

  return resultado.rows[0]
}

// Actualizar servicio

async function actualizarServicio(id, datos) {

  const resultado = await pool.query(
    `UPDATE pastoral_servicios
     SET nombre = $1,
         descripcion = $2,
         horario = $3,
         requisitos = $4,
         ubicacion = $5,
         inscripcion = $6
     WHERE id = $7
     RETURNING *`,
    [
      datos.nombre,
      datos.descripcion,
      datos.horario,
      datos.requisitos,
      datos.ubicacion,
      datos.inscripcion,
      id
    ]
  )

  return resultado.rows[0] || null
}

// Activar o desactivar servicio

async function cambiarEstadoServicio(id, activo) {

  const resultado = await pool.query(
    `UPDATE pastoral_servicios
     SET activo = $1
     WHERE id = $2
     RETURNING *`,
    [activo, id]
  )

  return resultado.rows[0] || null
}

module.exports = {
  obtenerServicios,
  obtenerServiciosAdmin,
  obtenerServicioPorId,
  crearServicio,
  actualizarServicio,
  cambiarEstadoServicio
}