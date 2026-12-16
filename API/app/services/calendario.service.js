
const pool = require('../config/database')

async function obtenerCalendario() {
  const resultadoPeriodo = await pool.query(`
    SELECT id_periodo, nombre
    FROM periodos_academicos
    WHERE activo = TRUE
    ORDER BY id_periodo DESC
    LIMIT 1
  `)

  if (resultadoPeriodo.rowCount === 0) {
    return {
      periodo: 'Sin período activo',
      actividades: [],
      actividadesSemanales: [],
      pendientes: []
    }
  }

  const periodo = resultadoPeriodo.rows[0]

  const actividades = await pool.query(`
    SELECT
      id_actividad,
      titulo,
      descripcion,
      TO_CHAR(fecha, 'YYYY-MM-DD') AS fecha,
      hora,
      lugar,
      responsable,
      categoria,
      estado
    FROM actividades
    WHERE id_periodo = $1
      AND estado <> 'cancelada'
    ORDER BY fecha, id_actividad
  `, [periodo.id_periodo])

  const actividadesSemanales = await pool.query(`
    SELECT
      id_actividad_semanal,
      titulo,
      horario,
      lugar,
      responsable
    FROM actividades_semanales
    WHERE id_periodo = $1
      AND activo = TRUE
    ORDER BY id_actividad_semanal
  `, [periodo.id_periodo])

  return {
    periodo: periodo.nombre,
    actividades: actividades.rows,
    actividadesSemanales: actividadesSemanales.rows,
    pendientes: []
  }
}

module.exports = { obtenerCalendario }
