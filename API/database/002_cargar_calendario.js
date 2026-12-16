
require('dotenv').config()

const pool = require('../app/config/database')

const {
  obtenerCalendario
} = require('./calendario_original')

async function migrarCalendario() {
  const cliente = await pool.connect()

  try {
    await cliente.query('BEGIN')

    // Verificar la base de datos
    const base = await cliente.query(
      'SELECT current_database() AS nombre'
    )

    if (base.rows[0].nombre !== 'lumen') {
      throw new Error('Base de datos incorrecta')
    }

    // Obtener la información original
    const calendario = obtenerCalendario()

    // Evitar una migración duplicada
    const existente = await cliente.query(
      `SELECT id_periodo
       FROM periodos_academicos
       WHERE nombre = $1`,
      [calendario.periodo]
    )

    if (existente.rowCount > 0) {
      throw new Error('Este período ya está registrado')
    }

    // Registrar el período académico
    const periodo = await cliente.query(
      `INSERT INTO periodos_academicos
        (nombre, activo)
       VALUES ($1, $2)
       RETURNING id_periodo`,
      [calendario.periodo, true]
    )

    const idPeriodo = periodo.rows[0].id_periodo

    // Migrar actividades del calendario
    for (const actividad of calendario.actividades) {
      await cliente.query(
        `INSERT INTO actividades (
          id_periodo,
          titulo,
          fecha,
          hora,
          lugar,
          responsable,
          categoria,
          estado
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          idPeriodo,
          actividad.titulo,
          actividad.fecha,
          actividad.hora,
          actividad.lugar,
          actividad.responsable,
          actividad.categoria,
          'programada'
        ]
      )
    }

    // Migrar actividades semanales
    for (const actividad of calendario.actividadesSemanales) {
      await cliente.query(
        `INSERT INTO actividades_semanales (
          id_periodo,
          titulo,
          horario,
          lugar,
          responsable
        )
        VALUES ($1, $2, $3, $4, $5)`,
        [
          idPeriodo,
          actividad.titulo,
          actividad.horario,
          actividad.lugar,
          actividad.responsable
        ]
      )
    }

    await cliente.query('COMMIT')

    console.log('Migración completada correctamente')
    console.log('Período:', calendario.periodo)
    console.log('Actividades:', calendario.actividades.length)
    console.log(
      'Actividades semanales:',
      calendario.actividadesSemanales.length
    )

  } catch (error) {
    await cliente.query('ROLLBACK')
    throw error

  } finally {
    cliente.release()
  }
}

migrarCalendario()
  .catch(error => {
    console.error('Error de migración:', error.message)
    process.exitCode = 1
  })
  .finally(() => pool.end())
