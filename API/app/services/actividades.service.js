
const pool = require('../config/database')

const camposActividad = `
  id_actividad,
  id_periodo,
  titulo,
  descripcion,
  TO_CHAR(fecha, 'YYYY-MM-DD') AS fecha,
  hora,
  lugar,
  responsable,
  categoria,
  estado
`

// Listar actividades de un período académico
async function obtenerActividades(idPeriodo, conexion = pool) {
  const resultado = await conexion.query(`
    SELECT ${camposActividad}
    FROM actividades
    WHERE id_periodo = $1
    ORDER BY fecha ASC, id_actividad ASC
  `, [idPeriodo])

  return resultado.rows
}

// Consultar una actividad por su ID
async function obtenerActividadPorId(idActividad) {
  const resultado = await pool.query(`
    SELECT ${camposActividad}
    FROM actividades
    WHERE id_actividad = $1
  `, [idActividad])

  return resultado.rows[0] || null
}

// Crear una nueva actividad
async function crearActividad(datos, conexion = pool) {
  const resultado = await conexion.query(`
    INSERT INTO actividades (
      id_periodo,
      titulo,
      descripcion,
      fecha,
      hora,
      lugar,
      responsable,
      categoria,
      estado
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING ${camposActividad}
  `, [
    datos.id_periodo,
    datos.titulo.trim(),
    datos.descripcion || null,
    datos.fecha,
    datos.hora || 'Por confirmar',
    datos.lugar || 'Por confirmar',
    datos.responsable || 'Por confirmar',
    datos.categoria.trim(),
    datos.estado || 'programada'
  ])

  return resultado.rows[0]
}

// Actualizar una actividad
async function actualizarActividad(idActividad, datos) {
  const resultado = await pool.query(`
    UPDATE actividades
    SET
      id_periodo = $1,
      titulo = $2,
      descripcion = $3,
      fecha = $4,
      hora = $5,
      lugar = $6,
      responsable = $7,
      categoria = $8,
      estado = $9,
      fecha_actualizacion = NOW()
    WHERE id_actividad = $10
    RETURNING ${camposActividad}
  `, [
    datos.id_periodo,
    datos.titulo.trim(),
    datos.descripcion || null,
    datos.fecha,
    datos.hora || 'Por confirmar',
    datos.lugar || 'Por confirmar',
    datos.responsable || 'Por confirmar',
    datos.categoria.trim(),
    datos.estado,
    idActividad
  ])

  return resultado.rows[0] || null
}

// Cancelar una actividad sin eliminarla
async function cancelarActividad(idActividad) {
  const resultado = await pool.query(`
    UPDATE actividades
    SET
      estado = 'cancelada',
      fecha_actualizacion = NOW()
    WHERE id_actividad = $1
    RETURNING ${camposActividad}
  `, [idActividad])

  return resultado.rows[0] || null
}


function claveActividad(datos) {
  const normalizar = valor => String(valor || '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()

  return JSON.stringify([
    normalizar(datos.titulo),
    normalizar(datos.fecha),
    normalizar(datos.hora || 'Por confirmar'),
    normalizar(datos.lugar || 'Por confirmar')
  ])
}

async function importarActividades(idPeriodo, actividades) {
  const conexion = await pool.connect()

  try {
    await conexion.query('BEGIN')
    await conexion.query("SET LOCAL lock_timeout = '5s'")
    await conexion.query(
      'LOCK TABLE actividades IN SHARE ROW EXCLUSIVE MODE'
    )

    const existentes = await obtenerActividades(idPeriodo, conexion)
    const claves = new Set(existentes.map(claveActividad))

    let insertadas = 0
    let duplicadas = 0

    for (const actividad of actividades) {
      const clave = claveActividad(actividad)

      if (claves.has(clave)) {
        duplicadas++
        continue
      }

      await crearActividad({
        ...actividad,
        id_periodo: idPeriodo
      }, conexion)

      claves.add(clave)
      insertadas++
    }

    await conexion.query('COMMIT')

    return { insertadas, duplicadas }

  } catch (error) {
    await conexion.query('ROLLBACK')
    throw error
  } finally {
    conexion.release()
  }
}

module.exports = {
  importarActividades,
  obtenerActividades,
  obtenerActividadPorId,
  crearActividad,
  actualizarActividad,
  cancelarActividad
}
