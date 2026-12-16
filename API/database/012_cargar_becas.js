require('dotenv').config()

const pool = require('../app/config/database')

const {
  obtenerBecas
} = require('./becas_original')

async function cargarBecas() {

  const becas = obtenerBecas()

  const cliente = await pool.connect()

  try {

    await cliente.query('BEGIN')

    let insertadas = 0

    for (const beca of becas) {

      const resultado = await cliente.query(
        `INSERT INTO becas (
          id,
          nombre,
          descripcion,
          beneficios,
          requisitos,
          activo
        )
        VALUES (
          $1, $2, $3, $4::text[], $5::text[], TRUE
        )
        ON CONFLICT (id) DO NOTHING`,
        [
          beca.id,
          beca.nombre,
          beca.descripcion,
          beca.beneficios,
          beca.requisitos
        ]
      )

      insertadas += resultado.rowCount

    }

    await cliente.query(`
      SELECT setval(
        pg_get_serial_sequence('becas', 'id'),
        (SELECT MAX(id) FROM becas),
        TRUE
      )
    `)

    await cliente.query('COMMIT')

    console.log('Becas originales:', becas.length)
    console.log('Becas nuevas registradas:', insertadas)

  } catch (error) {

    await cliente.query('ROLLBACK')

    throw error

  } finally {

    cliente.release()

  }
}

cargarBecas()
  .catch(error => {

    console.error('Error:', error.message)

    process.exitCode = 1

  })
  .finally(() => pool.end())