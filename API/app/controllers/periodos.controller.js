
const { z } = require('zod')

const {
  obtenerPeriodos,
  obtenerPeriodoPorId,
  crearPeriodo,
  actualizarPeriodo,
  activarPeriodo
} = require('../services/periodos.service')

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

const fechaSchema = z.preprocess(
  valor => valor === '' ? null : valor,
  z.string()
    .refine(fechaValida)
    .nullable()
    .optional()
)

// Validar datos del período académico
const periodoSchema = z.object({
  nombre: z.string()
    .trim()
    .min(3)
    .max(100),

  fecha_inicio: fechaSchema,
  fecha_fin: fechaSchema

}).refine(datos => {
  if (!datos.fecha_inicio || !datos.fecha_fin) {
    return true
  }

  return datos.fecha_fin >= datos.fecha_inicio

}, {
  message: 'La fecha final no puede ser anterior a la inicial.',
  path: ['fecha_fin']
})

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

// Manejar errores
function manejarError(res, error) {
  if (error.code === '23505') {
    return res.status(409).json({
      estado: 'error',
      mensaje: 'Ya existe un período con ese nombre o existe un conflicto de activación.'
    })
  }

  if (error.code === '23514') {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Las fechas del período no son válidas.'
    })
  }

  console.error(
    'Error en períodos académicos:',
    error.code || error.name
  )

  return res.status(500).json({
    estado: 'error',
    mensaje: 'No fue posible completar la operación.'
  })
}

// Listar períodos
async function listar(req, res) {
  try {
    const periodos = await obtenerPeriodos()

    return res.status(200).json({
      estado: 'ok',
      datos: periodos
    })

  } catch (error) {
    return manejarError(res, error)
  }
}

// Consultar un período
async function obtener(req, res) {
  const id = validarId(req.params.id)

  if (!id) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Identificador no válido.'
    })
  }

  try {
    const periodo = await obtenerPeriodoPorId(id)

    if (!periodo) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Período académico no encontrado.'
      })
    }

    return res.status(200).json({
      estado: 'ok',
      datos: periodo
    })

  } catch (error) {
    return manejarError(res, error)
  }
}

// Crear período
async function crear(req, res) {
  const validacion = periodoSchema.safeParse(req.body)

  if (!validacion.success) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Verifica el nombre y las fechas del período.',
      errores: validacion.error.issues.map(error => ({
        campo: error.path.join('.'),
        mensaje: error.message
      }))
    })
  }

  try {
    const periodo = await crearPeriodo(validacion.data)

    return res.status(201).json({
      estado: 'ok',
      mensaje: 'Período creado correctamente.',
      datos: periodo
    })

  } catch (error) {
    return manejarError(res, error)
  }
}

// Actualizar período
async function actualizar(req, res) {
  const id = validarId(req.params.id)

  if (!id) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Identificador no válido.'
    })
  }

  const validacion = periodoSchema.safeParse(req.body)

  if (!validacion.success) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Verifica el nombre y las fechas del período.',
      errores: validacion.error.issues.map(error => ({
        campo: error.path.join('.'),
        mensaje: error.message
      }))
    })
  }

  try {
    const periodo = await actualizarPeriodo(
      id,
      validacion.data
    )

    if (!periodo) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Período académico no encontrado.'
      })
    }

    return res.status(200).json({
      estado: 'ok',
      mensaje: 'Período actualizado correctamente.',
      datos: periodo
    })

  } catch (error) {
    return manejarError(res, error)
  }
}

// Activar período
async function activar(req, res) {
  const id = validarId(req.params.id)

  if (!id) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Identificador no válido.'
    })
  }

  try {
    const periodo = await activarPeriodo(id)

    if (!periodo) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Período académico no encontrado.'
      })
    }

    return res.status(200).json({
      estado: 'ok',
      mensaje: 'Período activado correctamente.',
      datos: periodo
    })

  } catch (error) {
    return manejarError(res, error)
  }
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  activar
}
