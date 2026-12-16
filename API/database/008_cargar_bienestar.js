require('dotenv').config()

const pool = require('../app/config/database')

const {
  obtenerBienestar
} = require('./bienestar_original')

async function cargarBienestar() {

  const datos = obtenerBienestar()
  const contacto = datos.contacto

  const cliente = await pool.connect()

  try {

    await cliente.query('BEGIN')

    await cliente.query(
      `INSERT INTO bienestar_informacion (
        id,
        nombre,
        descripcion,
        contacto_nombre,
        contacto_cargo,
        contacto_correo,
        contacto_telefono,
        contacto_horario,
        contacto_ubicacion,
        telefono_publico_autorizado,
        procedimiento_atencion,
        derivaciones
      )
      VALUES (
        1, $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10::jsonb, $11::jsonb
      )
      ON CONFLICT (id) DO NOTHING`,
      [
        datos.nombre,
        datos.descripcion,
        contacto.nombre,
        contacto.cargo,
        contacto.correo,
        contacto.telefono,
        contacto.horario,
        contacto.ubicacion,
        contacto.telefonoPublicoAutorizado === true,
        JSON.stringify(datos.procedimientoAtencion),
        JSON.stringify(datos.derivaciones)
      ]
    )

    let insertados = 0

    for (const servicio of datos.servicios) {

      const resultado = await cliente.query(
        `INSERT INTO bienestar_servicios (
          id,
          nombre,
          categoria,
          descripcion,
          requisitos,
          importante,
          activo
        )
        VALUES ($1, $2, $3, $4, $5, $6, TRUE)
        ON CONFLICT (id) DO NOTHING`,
        [
          servicio.id,
          servicio.nombre,
          servicio.categoria,
          servicio.descripcion,
          servicio.requisitos || null,
          servicio.importante || null
        ]
      )

      insertados += resultado.rowCount
    }

    await cliente.query(`
      SELECT setval(
        pg_get_serial_sequence(
          'bienestar_servicios',
          'id'
        ),
        (SELECT MAX(id) FROM bienestar_servicios),
        TRUE
      )
    `)

    await cliente.query('COMMIT')

    console.log('Información general de Bienestar registrada.')
    console.log('Servicios originales:', datos.servicios.length)
    console.log('Servicios nuevos registrados:', insertados)

  } catch (error) {

    await cliente.query('ROLLBACK')
    throw error

  } finally {

    cliente.release()

  }
}

cargarBienestar()
  .catch(error => {

    console.error('Error:', error.message)
    process.exitCode = 1

  })
  .finally(() => pool.end())