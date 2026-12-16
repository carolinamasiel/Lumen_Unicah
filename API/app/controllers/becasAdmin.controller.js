const { z } = require('zod')
const servicio = require('../services/becas.service')

const esquemaBeca = z.object({

  nombre: z.string().trim().min(3).max(250),

  descripcion: z.string().trim().min(3).max(5000),

  beneficios: z.array(
    z.string().trim().min(1).max(2000)
  ).min(1).max(50),

  requisitos: z.array(
    z.string().trim().min(1).max(2000)
  ).min(1).max(50)

})

const esquemaEstado = z.object({
  activo: z.boolean()
})

function validarId(valor) {

  if (
    typeof valor !== 'string' ||
    !/^\d+$/.test(valor)
  ) {
    return null
  }

  const id = Number(valor)

  return Number.isInteger(id) &&
    id > 0 &&
    id <= 2147483647
    ? id
    : null
}

function responderError(res, error) {

  console.error(
    'Error administrativo de Becas:',
    error.message
  )

  return res.status(500).json({
    estado: 'error',
    mensaje: 'No fue posible completar la operación.'
  })
}

function responderValidacion(res, validacion) {

  return res.status(400).json({
    estado: 'error',
    mensaje: 'Revisa los datos del programa de beca.',
    errores: validacion.error.issues.map(error => ({
      campo: error.path.join('.'),
      mensaje: error.message
    }))
  })
}

// Listar todos los programas

async function listar(req, res) {

  try {

    const becas = await servicio.obtenerBecasAdmin()

    return res.json({
      estado: 'ok',
      becas
    })

  } catch (error) {

    return responderError(res, error)

  }
}

// Consultar una beca

async function obtener(req, res) {

  try {

    const id = validarId(req.params.id)

    if (!id) {

      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador inválido.'
      })

    }

    const beca = await servicio.obtenerBecaPorId(id)

    if (!beca) {

      return res.status(404).json({
        estado: 'error',
        mensaje: 'Beca no encontrada.'
      })

    }

    return res.json({
      estado: 'ok',
      beca
    })

  } catch (error) {

    return responderError(res, error)

  }
}

// Crear programa de beca

async function crear(req, res) {

  try {

    const validacion = esquemaBeca.safeParse(req.body)

    if (!validacion.success) {

      return responderValidacion(res, validacion)

    }

    const beca = await servicio.crearBeca(validacion.data)

    return res.status(201).json({
      estado: 'ok',
      mensaje: 'Beca registrada correctamente.',
      beca
    })

  } catch (error) {

    return responderError(res, error)

  }
}

// Actualizar programa

async function actualizar(req, res) {

  try {

    const id = validarId(req.params.id)

    if (!id) {

      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador inválido.'
      })

    }

    const validacion = esquemaBeca.safeParse(req.body)

    if (!validacion.success) {

      return responderValidacion(res, validacion)

    }

    const beca = await servicio.actualizarBeca(
      id,
      validacion.data
    )

    if (!beca) {

      return res.status(404).json({
        estado: 'error',
        mensaje: 'Beca no encontrada.'
      })

    }

    return res.json({
      estado: 'ok',
      mensaje: 'Beca actualizada correctamente.',
      beca
    })

  } catch (error) {

    return responderError(res, error)

  }
}

// Activar o desactivar programa

async function cambiarEstado(req, res) {

  try {

    const id = validarId(req.params.id)

    const validacion = esquemaEstado.safeParse(req.body)

    if (!id || !validacion.success) {

      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador o estado inválido.'
      })

    }

    const beca = await servicio.cambiarEstadoBeca(
      id,
      validacion.data.activo
    )

    if (!beca) {

      return res.status(404).json({
        estado: 'error',
        mensaje: 'Beca no encontrada.'
      })

    }

    return res.json({

      estado: 'ok',

      mensaje: beca.activo
        ? 'Beca activada correctamente.'
        : 'Beca desactivada correctamente.',

      beca

    })

  } catch (error) {

    return responderError(res, error)

  }
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  cambiarEstado
}