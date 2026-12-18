
const { z } = require('zod')
const { iniciarSesion, actualizarCuenta } = require('../services/auth.service')

// Validar las credenciales recibidas
const loginSchema = z.object({
  correo: z.string()
    .trim()
    .email()
    .max(150),

  contrasena: z.string()
    .min(12)
    .refine(
      valor => Buffer.byteLength(valor, 'utf8') <= 72,
      { message: 'Contraseña demasiado larga' }
    )
})

async function login(req, res) {
  res.set('Cache-Control', 'no-store')

  try {
    const validacion = loginSchema.safeParse(req.body)

    if (!validacion.success) {
      return res.status(400).json({
        estado: 'error',
        mensaje: 'Los datos ingresados no son válidos.'
      })
    }

    const { correo, contrasena } = validacion.data

    const resultado = await iniciarSesion(
      correo,
      contrasena
    )

    if (!resultado) {
      return res.status(401).json({
        estado: 'error',
        mensaje: 'Correo o contraseña incorrectos.'
      })
    }

    return res.status(200).json({
      estado: 'ok',
      mensaje: 'Inicio de sesión exitoso.',
      token: resultado.token,
      usuario: resultado.usuario
    })

  } catch (error) {
    console.error(
      'Error interno en la autenticación:',
      error.name
    )

    return res.status(500).json({
      estado: 'error',
      mensaje: 'No fue posible iniciar sesión.'
    })
  }
}


const cuentaSchema = z.object({
  nombre: z.string().trim().min(2).max(100),
  correo: loginSchema.shape.correo,
  contrasena_actual: loginSchema.shape.contrasena,
  nueva_contrasena: loginSchema.shape.contrasena.optional()
})

async function actualizarPerfil(req, res) {
  const validacion = cuentaSchema.safeParse(req.body)

  if (!validacion.success) {
    return res.status(400).json({
      estado: 'error',
      mensaje: 'Revisa el nombre, correo y las contraseñas.'
    })
  }

  try {
    const resultado = await actualizarCuenta(
      req.usuario.id_usuario,
      validacion.data
    )

    if (resultado.error) {
      const mensajes = {
        contrasena_incorrecta: 'La contraseña actual es incorrecta.',
        correo_en_uso: 'El correo ya está registrado.',
        conflicto: 'La cuenta cambió. Vuelve a iniciar sesión.'
      }

      return res.status(
        resultado.error === 'contrasena_incorrecta' ? 403 : 409
      ).json({
        estado: 'error',
        mensaje: mensajes[resultado.error]
      })
    }

    return res.status(200).json({
      estado: 'ok',
      mensaje: 'Cuenta actualizada correctamente.',
      usuario: resultado.usuario,
      reiniciarSesion: resultado.reiniciarSesion
    })

  } catch (error) {
    console.error('Error al actualizar cuenta:', error.code || error.name)

    return res.status(error.code === '23505' ? 409 : 500).json({
      estado: 'error',
      mensaje: error.code === '23505'
        ? 'El correo ya está registrado.'
        : 'No fue posible actualizar la cuenta.'
    })
  }
}

module.exports = { login, actualizarPerfil }

