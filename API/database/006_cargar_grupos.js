require('dotenv').config()

const pool = require('../app/config/database')

const {
  obtenerGrupos
} = require('./grupos_original')

async function cargarGrupos() {

  const grupos = obtenerGrupos()
  const cliente = await pool.connect()

  try {

    await cliente.query('BEGIN')

    let insertados = 0

    for (const grupo of grupos) {

      const resultado = await cliente.query(
        `INSERT INTO grupos (
          id,
          nombre,
          area,
          descripcion,
          horario,
          lugar,
          encargado,
          inscripcion,
          activo
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
        ON CONFLICT (id) DO NOTHING`,
        [
          grupo.id,
          grupo.nombre,
          grupo.area,
          grupo.descripcion,
          grupo.horario,
          grupo.lugar,
          grupo.encargado,
          grupo.inscripcion
        ]
      )

      insertados += resultado.rowCount
    }

    await cliente.query(`
      SELECT setval(
        pg_get_serial_sequence('grupos', 'id'),
        (SELECT MAX(id) FROM grupos),
        TRUE
      )
    `)

    await cliente.query('COMMIT')

    console.log('Grupos originales:', grupos.length)
    console.log('Grupos nuevos registrados:', insertados)

  } catch (error) {

    await cliente.query('ROLLBACK')
    throw error

  } finally {

    cliente.release()

  }
}

cargarGrupos()
  .catch(error => {

    console.error('Error:', error.message)
    process.exitCode = 1

  })
  .finally(() => pool.end())