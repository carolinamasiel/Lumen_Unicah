
const pool = require('../config/database')

// Campos que se devolverán al administrador
const camposPeriodo = `
  id_periodo,
  nombre,
  TO_CHAR(fecha_inicio, 'YYYY-MM-DD') AS fecha_inicio,
  TO_CHAR(fecha_fin, 'YYYY-MM-DD') AS fecha_fin,
  activo
`

// Obtener todos los períodos académicos
async function obtenerPeriodos() {
  const resultado = await pool.query(`
    SELECT ${camposPeriodo}
    FROM periodos_academicos
    ORDER BY activo DESC, id_periodo DESC
  `)

  return resultado.rows
}

// Obtener un período por su ID
async function obtenerPeriodoPorId(idPeriodo) {
  const resultado = await pool.query(`
    SELECT ${camposPeriodo}
    FROM periodos_academicos
    WHERE id_periodo = $1
  `, [idPeriodo])

  return resultado.rows[0] || null
}

// Crear un nuevo período académico
async function crearPeriodo(datos) {
  const {
    nombre,
    fecha_inicio,
    fecha_fin
  } = datos

  const resultado = await pool.query(`
    INSERT INTO periodos_academicos (
      nombre,
      fecha_inicio,
      fecha_fin,
      activo
    )
    VALUES ($1, $2, $3, FALSE)
    RETURNING ${camposPeriodo}
  `, [
    nombre.trim(),
    fecha_inicio || null,
    fecha_fin || null
  ])

  return resultado.rows[0]
}

// Actualizar un período académico
async function actualizarPeriodo(idPeriodo, datos) {
  const {
    nombre,
    fecha_inicio,
    fecha_fin
  } = datos

  const resultado = await pool.query(`
    UPDATE periodos_academicos
    SET
      nombre = $1,
      fecha_inicio = $2,
      fecha_fin = $3
    WHERE id_periodo = $4
    RETURNING ${camposPeriodo}
  `, [
    nombre.trim(),
    fecha_inicio || null,
    fecha_fin || null,
    idPeriodo
  ])

  return resultado.rows[0] || null
}

// Activar un período académico
async function activarPeriodo(idPeriodo) {
  const cliente = await pool.connect()

  try {
    await cliente.query('BEGIN')

    // Evitar activaciones simultáneas
    await cliente.query(`
      LOCK TABLE periodos_academicos
      IN SHARE ROW EXCLUSIVE MODE
    `)

    // Comprobar que el período exista
    const existente = await cliente.query(`
      SELECT id_periodo
      FROM periodos_academicos
      WHERE id_periodo = $1
    `, [idPeriodo])

    if (existente.rowCount === 0) {
      await cliente.query('ROLLBACK')
      return null
    }

    // Desactivar el período anterior
    await cliente.query(`
      UPDATE periodos_academicos
      SET activo = FALSE
      WHERE activo = TRUE
        AND id_periodo <> $1
    `, [idPeriodo])

    // Activar el período seleccionado
    const resultado = await cliente.query(`
      UPDATE periodos_academicos
      SET activo = TRUE
      WHERE id_periodo = $1
      RETURNING ${camposPeriodo}
    `, [idPeriodo])

    await cliente.query('COMMIT')

    return resultado.rows[0]

  } catch (error) {
    await cliente.query('ROLLBACK')
    throw error

  } finally {
    cliente.release()
  }
}

module.exports = {
  obtenerPeriodos,
  obtenerPeriodoPorId,
  crearPeriodo,
  actualizarPeriodo,
  activarPeriodo
}
