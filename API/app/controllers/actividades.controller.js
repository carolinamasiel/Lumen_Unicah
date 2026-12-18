
const { z } = require('zod')

const {
  importarActividades,
  obtenerActividades,
  obtenerActividadPorId,
  crearActividad,
  actualizarActividad,
  cancelarActividad
} = require('../services/actividades.service')

// Validar fechas reales
function fechaValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false
  }

  if (valor.startsWith('0000-')) {
    return false
  }

  const fecha = new Date(`${valor}T00:00:00Z`)

  return (
    !Number.isNaN(fecha.getTime()) &&
    fecha.toISOString().slice(0, 10) === valor
  )
}

// Validar identificadores
function validarId(valor) {
  if (!/^[1-9]\d*$/.test(String(valor))) {
    return null
  }

  const id = Number(valor)

  return Number.isSafeInteger(id) &&
    id <= 2147483647
    ? id
    : null
}

// Validar los datos de una actividad
const actividadSchema = z.object({
  id_periodo: z.number()
    .int()
    .positive()
    .max(2147483647),

  titulo: z.string()
    .trim()
    .min(3)
    .max(250),

  descripcion: z.string()
    .trim()
    .max(5000)
    .nullable()
    .optional(),

  fecha: z.string()
    .refine(fechaValida, {
      message: 'Ingresa una fecha válida.'
    }),

  hora: z.string()
    .trim()
    .max(100)
    .optional(),

  lugar: z.string()
    .trim()
    .max(250)
    .optional(),

  responsable: z.string()
    .trim()
    .max(250)
    .optional(),

  categoria: z.string()
    .trim()
    .min(1)
    .max(100),

  estado: z.enum([
    'programada',
    'confirmada',
    'realizada',
    'cancelada'
  ])
})

const crearActividadSchema = actividadSchema.extend({
  estado: actividadSchema.shape.estado.default('programada')
})

// Manejar errores de validación
function responderValidacion(res, validacion) {
  return res.status(400).json({
    estado: 'error',
    mensaje: 'Verifica los datos de la actividad.',
    errores: validacion.error.issues.map(error => ({
      campo: error.path.join('.'),
      mensaje: error.message
    }))
  })
}

// Manejar errores de PostgreSQL
function manejarError(res, error) {
  if (error.code === '23503') {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'El período académico seleccionado no existe.'
    })
  }

  if (error.code === '23514' || error.code === '22001') {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Los datos de la actividad no son válidos.'
    })
  }

  console.error(
    'Error en actividades:',
    error.code || error.name
  )

  return res.status(500).json({
    estado: 'error',
    mensaje: 'No fue posible completar la operación.'
  })
}

// Listar actividades por período
async function listar(req, res) {
  const idPeriodo = validarId(req.query.id_periodo)

  if (!idPeriodo) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Selecciona un período académico válido.'
    })
  }

  try {
    const actividades = await obtenerActividades(idPeriodo)

    return res.status(200).json({
      estado: 'ok',
      datos: actividades
    })

  } catch (error) {
    return manejarError(res, error)
  }
}

// Consultar una actividad
async function obtener(req, res) {
  const id = validarId(req.params.id)

  if (!id) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Identificador no válido.'
    })
  }

  try {
    const actividad = await obtenerActividadPorId(id)

    if (!actividad) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Actividad no encontrada.'
      })
    }

    return res.status(200).json({
      estado: 'ok',
      datos: actividad
    })

  } catch (error) {
    return manejarError(res, error)
  }
}

// Crear actividad
async function crear(req, res) {
  const validacion = crearActividadSchema.safeParse(req.body)

  if (!validacion.success) {
    return responderValidacion(res, validacion)
  }

  try {
    const actividad = await crearActividad(validacion.data)

    return res.status(201).json({
      estado: 'ok',
      mensaje: 'Actividad creada correctamente.',
      datos: actividad
    })

  } catch (error) {
    return manejarError(res, error)
  }
}

// Actualizar actividad
async function actualizar(req, res) {
  const id = validarId(req.params.id)

  if (!id) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Identificador no válido.'
    })
  }

  const validacion = actividadSchema.safeParse(req.body)

  if (!validacion.success) {
    return responderValidacion(res, validacion)
  }

  try {
    const actividad = await actualizarActividad(
      id,
      validacion.data
    )

    if (!actividad) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Actividad no encontrada.'
      })
    }

    return res.status(200).json({
      estado: 'ok',
      mensaje: 'Actividad actualizada correctamente.',
      datos: actividad
    })

  } catch (error) {
    return manejarError(res, error)
  }
}

// Cancelar actividad
async function cancelar(req, res) {
  const id = validarId(req.params.id)

  if (!id) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Identificador no válido.'
    })
  }

  try {
    const actividad = await cancelarActividad(id)

    if (!actividad) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Actividad no encontrada.'
      })
    }

    return res.status(200).json({
      estado: 'ok',
      mensaje: 'Actividad cancelada correctamente.',
      datos: actividad
    })

  } catch (error) {
    return manejarError(res, error)
  }
}


const importarSchema = z.object({
  id_periodo: actividadSchema.shape.id_periodo,
  actividades: z.array(
    crearActividadSchema.omit({ id_periodo: true })
  ).min(1).max(500)
})

async function importar(req, res) {
  const validacion = importarSchema.safeParse(req.body)

  if (!validacion.success) {
    return responderValidacion(res, validacion)
  }

  try {
    const { id_periodo, actividades } = validacion.data
    const datos = await importarActividades(id_periodo, actividades)

    return res.status(201).json({
      estado: 'ok',
      mensaje: 'Calendario importado correctamente.',
      datos
    })
  } catch (error) {
    return manejarError(res, error)
  }
}

module.exports = {
  importar,
  listar,
  obtener,
  crear,
  actualizar,
  cancelar
}
