const pool = require('../config/database')

// Consultar becas activas para el público y LUMEN

async function obtenerBecas() {

  const resultado = await pool.query(`
    SELECT
      id,
      nombre,
      descripcion,
      beneficios,
      requisitos
    FROM becas
    WHERE activo = TRUE
    ORDER BY id ASC
  `)

  return resultado.rows
}

// Consultar todas las becas desde administración

async function obtenerBecasAdmin() {

  const resultado = await pool.query(`
    SELECT *
    FROM becas
    ORDER BY activo DESC, id ASC
  `)

  return resultado.rows
}

// Consultar una beca individual

async function obtenerBecaPorId(id) {

  const resultado = await pool.query(
    `SELECT *
     FROM becas
     WHERE id = $1`,
    [id]
  )

  return resultado.rows[0] || null
}

// Crear programa de beca

async function crearBeca(datos) {

  const resultado = await pool.query(
    `INSERT INTO becas (
      nombre,
      descripcion,
      beneficios,
      requisitos,
      activo
    )
    VALUES ($1, $2, $3::text[], $4::text[], TRUE)
    RETURNING *`,
    [
      datos.nombre,
      datos.descripcion,
      datos.beneficios,
      datos.requisitos
    ]
  )

  return resultado.rows[0]
}

// Actualizar programa de beca

async function actualizarBeca(id, datos) {

  const resultado = await pool.query(
    `UPDATE becas
     SET nombre = $1,
         descripcion = $2,
         beneficios = $3::text[],
         requisitos = $4::text[]
     WHERE id = $5
     RETURNING *`,
    [
      datos.nombre,
      datos.descripcion,
      datos.beneficios,
      datos.requisitos,
      id
    ]
  )

  return resultado.rows[0] || null
}

// Activar o desactivar una beca

async function cambiarEstadoBeca(id, activo) {

  const resultado = await pool.query(
    `UPDATE becas
     SET activo = $1
     WHERE id = $2
     RETURNING *`,
    [activo, id]
  )

  return resultado.rows[0] || null
}

module.exports = {
  obtenerBecas,
  obtenerBecasAdmin,
  obtenerBecaPorId,
  crearBeca,
  actualizarBeca,
  cambiarEstadoBeca
}