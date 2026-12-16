const { z } = require('zod')

const pastoral = require('../services/pastoral.service')
const servicios = require('../services/servicios.service')

function campoOpcional(maximo) {

  return z.string()
    .trim()
    .max(maximo)
    .nullable()
    .optional()
    .transform(valor => valor || null)
}

const esquemaCorreo = z.string()
  .trim()
  .max(254)
  .refine(valor =>
    !valor || z.string().email().safeParse(valor).success,
    'Correo electrónico inválido.'
  )
  .nullable()
  .optional()
  .transform(valor => valor || null)

const esquemaTelefono = z.string()
  .trim()
  .max(40)
  .refine(valor => {

    if (!valor) return true

    const digitos = valor.replace(/\D/g, '')

    return /^[+\d\s()-]+$/.test(valor) &&
      digitos.length >= 8 &&
      digitos.length <= 15

  }, 'Número de teléfono inválido.')
  .nullable()
  .optional()
  .transform(valor => valor || null)

const esquemaEnlace = z.string()
  .trim()
  .max(2048)
  .refine(valor => {

    if (!valor) return true

    try {

      const url = new URL(valor)

      return (
        url.protocol === 'https:' &&
        Boolean(url.hostname) &&
        !url.username &&
        !url.password
      )

    } catch {
      return false
    }

  }, 'El enlace debe ser una dirección HTTPS válida.')
  .nullable()
  .optional()
  .transform(valor => valor || null)

const esquemaContacto = z.object({

  nombre: z.string().trim().min(3).max(250),

  cargo: z.string().trim().min(3).max(250),

  correo: esquemaCorreo,

  telefono: esquemaTelefono,

  horario: z.string().trim().min(1).max(250),

  ubicacion: z.string().trim().min(1).max(250),

  telefonoPublicoAutorizado: z.boolean()

}).refine(
  datos =>
    !datos.telefonoPublicoAutorizado ||
    Boolean(datos.telefono),
  {
    message: 'Registra un teléfono antes de autorizar su publicación.',
    path: ['telefono']
  }
)

const esquemaInformacion = z.object({

  nombre: z.string().trim().min(3).max(250),

  descripcion: z.string().trim().min(3).max(5000),

  contacto: esquemaContacto

})

const esquemaServicio = z.object({

  nombre: z.string().trim().min(3).max(250),

  descripcion: z.string().trim().min(3).max(5000),

  horario: campoOpcional(250),

  requisitos: campoOpcional(5000),

  ubicacion: campoOpcional(250),

  inscripcion: esquemaEnlace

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
    'Error administrativo de Pastoral:',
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
    mensaje: 'Revisa los campos del formulario.',
    errores: validacion.error.issues.map(error => ({
      campo: error.path.join('.'),
      mensaje: error.message
    }))
  })
}

// Obtener información administrativa

async function obtener(req, res) {

  try {

    const datos = await pastoral.obtenerPastoralAdmin()

    return res.json({
      estado: 'ok',
      pastoral: datos
    })

  } catch (error) {

    return responderError(res, error)

  }
}

// Actualizar información general

async function actualizarInformacion(req, res) {

  try {

    const validacion =
      esquemaInformacion.safeParse(req.body)

    if (!validacion.success) {

      return responderValidacion(res, validacion)

    }

    const resultado =
      await pastoral.actualizarInformacionPastoral(
        validacion.data
      )

    if (!resultado) {

      return res.status(404).json({
        estado: 'error',
        mensaje: 'No existe información de Pastoral.'
      })

    }

    return res.json({
      estado: 'ok',
      mensaje: 'Información de Pastoral actualizada correctamente.'
    })

  } catch (error) {

    return responderError(res, error)

  }
}

// Consultar servicio individual

async function obtenerServicio(req, res) {

  try {

    const id = validarId(req.params.id)

    if (!id) {

      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador inválido.'
      })

    }

    const datos =
      await servicios.obtenerServicioPorId(id)

    if (!datos) {

      return res.status(404).json({
        estado: 'error',
        mensaje: 'Servicio no encontrado.'
      })

    }

    return res.json({
      estado: 'ok',
      servicio: datos
    })

  } catch (error) {

    return responderError(res, error)

  }
}

// Crear servicio pastoral

async function crearServicio(req, res) {

  try {

    const validacion =
      esquemaServicio.safeParse(req.body)

    if (!validacion.success) {

      return responderValidacion(res, validacion)

    }

    const datos =
      await servicios.crearServicio(validacion.data)

    return res.status(201).json({
      estado: 'ok',
      mensaje: 'Servicio pastoral registrado correctamente.',
      servicio: datos
    })

  } catch (error) {

    return responderError(res, error)

  }
}

// Actualizar servicio pastoral

async function actualizarServicio(req, res) {

  try {

    const id = validarId(req.params.id)

    if (!id) {

      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador inválido.'
      })

    }

    const validacion =
      esquemaServicio.safeParse(req.body)

    if (!validacion.success) {

      return responderValidacion(res, validacion)

    }

    const datos =
      await servicios.actualizarServicio(
        id,
        validacion.data
      )

    if (!datos) {

      return res.status(404).json({
        estado: 'error',
        mensaje: 'Servicio no encontrado.'
      })

    }

    return res.json({
      estado: 'ok',
      mensaje: 'Servicio actualizado correctamente.',
      servicio: datos
    })

  } catch (error) {

    return responderError(res, error)

  }
}

// Activar o desactivar servicio

async function cambiarEstado(req, res) {

  try {

    const id = validarId(req.params.id)

    const validacion =
      esquemaEstado.safeParse(req.body)

    if (!id || !validacion.success) {

      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador o estado inválido.'
      })

    }

    const datos =
      await servicios.cambiarEstadoServicio(
        id,
        validacion.data.activo
      )

    if (!datos) {

      return res.status(404).json({
        estado: 'error',
        mensaje: 'Servicio no encontrado.'
      })

    }

    return res.json({

      estado: 'ok',

      mensaje: datos.activo
        ? 'Servicio activado correctamente.'
        : 'Servicio desactivado correctamente.',

      servicio: datos

    })

  } catch (error) {

    return responderError(res, error)

  }
}

module.exports = {
  obtener,
  actualizarInformacion,
  obtenerServicio,
  crearServicio,
  actualizarServicio,
  cambiarEstado
}