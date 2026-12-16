require('dotenv').config()

const pool = require('../app/config/database')

const {
  obtenerServicios
} = require('./pastoral_original')

async function cargarPastoral() {

  const servicios = obtenerServicios()

  const cliente = await pool.connect()

  try {

    await cliente.query('BEGIN')

    await cliente.query(
      `INSERT INTO pastoral_informacion (
        id,
        nombre,
        descripcion,
        contacto_nombre,
        contacto_cargo,
        contacto_correo,
        contacto_telefono,
        contacto_horario,
        contacto_ubicacion,
        telefono_publico_autorizado
      )
      VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (id) DO NOTHING`,
      [
        'Pastoral Universitaria',

        'Formación y acompañamiento para tu vida universitaria.',

        'Hermana Lucía',

        'Encargada de Pastoral Universitaria',

        'pastoralsa@unicah.edu',

        '+504 9700-0774',

        'Lunes a viernes, de 8:00 a. m. a 4:00 p. m.',

        'Oficina de Bienestar y Pastoral, Edificio B',

        true
      ]
    )

    let insertados = 0

    for (const servicio of servicios) {

      const resultado = await cliente.query(
        `INSERT INTO pastoral_servicios (
          id,
          nombre,
          area,
          descripcion,
          horario,
          requisitos,
          ubicacion,
          inscripcion,
          activo
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
        ON CONFLICT (id) DO NOTHING`,
        [
          servicio.id,
          servicio.nombre,
          servicio.area,
          servicio.descripcion,
          servicio.horario || null,
          servicio.requisitos || null,
          servicio.ubicacion || null,
          servicio.inscripcion || null
        ]
      )

      insertados += resultado.rowCount

    }

    await cliente.query(`
      SELECT setval(
        pg_get_serial_sequence(
          'pastoral_servicios',
          'id'
        ),
        (SELECT MAX(id) FROM pastoral_servicios),
        TRUE
      )
    `)

    await cliente.query('COMMIT')

    console.log('Información de Pastoral registrada.')
    console.log('Servicios originales:', servicios.length)
    console.log('Servicios nuevos registrados:', insertados)

  } catch (error) {

    await cliente.query('ROLLBACK')
    throw error

  } finally {

    cliente.release()

  }
}

cargarPastoral()
  .catch(error => {

    console.error('Error:', error.message)
    process.exitCode = 1

  })
  .finally(() => pool.end())