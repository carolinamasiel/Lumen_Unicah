const pool = require('../config/database')

// Consulta pública: solamente grupos activos

async function obtenerGrupos() {

  const resultado = await pool.query(`
    SELECT
      id,
      nombre,
      area,
      descripcion,
      horario,
      lugar,
      encargado,
      inscripcion
    FROM grupos
    WHERE activo = TRUE
    ORDER BY id ASC
  `)

  return resultado.rows
}

// Consulta administrativa: todos los grupos

async function listarGruposAdmin() {

  const resultado = await pool.query(`
    SELECT *
    FROM grupos
    ORDER BY activo DESC, id ASC
  `)

  return resultado.rows
}

// Consultar un grupo por identificador

async function obtenerGrupoPorId(id) {

  const resultado = await pool.query(
    `SELECT *
     FROM grupos
     WHERE id = $1`,
    [id]
  )

  return resultado.rows[0] || null
}

// Crear grupo

async function crearGrupo(datos) {

  const resultado = await pool.query(
    `INSERT INTO grupos (
      nombre,
      area,
      descripcion,
      horario,
      lugar,
      encargado,
      inscripcion,
      activo
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
    RETURNING *`,
    [
      datos.nombre,
      datos.area,
      datos.descripcion,
      datos.horario,
      datos.lugar,
      datos.encargado,
      datos.inscripcion
    ]
  )

  return resultado.rows[0]
}

// Actualizar grupo

async function actualizarGrupo(id, datos) {

  const resultado = await pool.query(
    `UPDATE grupos
     SET nombre = $1,
         area = $2,
         descripcion = $3,
         horario = $4,
         lugar = $5,
         encargado = $6,
         inscripcion = $7
     WHERE id = $8
     RETURNING *`,
    [
      datos.nombre,
      datos.area,
      datos.descripcion,
      datos.horario,
      datos.lugar,
      datos.encargado,
      datos.inscripcion,
      id
    ]
  )

  return resultado.rows[0] || null
}

// Activar o desactivar grupo

async function cambiarEstadoGrupo(id, activo) {

  const resultado = await pool.query(
    `UPDATE grupos
     SET activo = $1
     WHERE id = $2
     RETURNING *`,
    [activo, id]
  )

  return resultado.rows[0] || null
}

module.exports = {
  obtenerGrupos,
  listarGruposAdmin,
  obtenerGrupoPorId,
  crearGrupo,
  actualizarGrupo,
  cambiarEstadoGrupo
}