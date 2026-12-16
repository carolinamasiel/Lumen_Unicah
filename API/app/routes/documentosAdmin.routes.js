const express = require('express')

const {
  listarAdmin,
  crear,
  actualizar,
  reemplazar,
  cambiarEstado
} = require('../controllers/documentos.controller')

const {
  autenticarAdministrador
} = require('../middlewares/auth.middleware')

const router = express.Router()

router.use(autenticarAdministrador)

const recibirArchivo = express.raw({
  type: 'application/octet-stream',
  limit: 10 * 1024 * 1024,
  inflate: false
})

router.get('/', listarAdmin)

router.post('/', recibirArchivo, crear)

router.put('/:id', actualizar)

router.put('/:id/archivo', recibirArchivo, reemplazar)

router.patch('/:id/estado', cambiarEstado)

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error)

  if (error.status === 413) {
    return res.status(413).json({
      estado: 'error',
      mensaje: 'El archivo no debe superar los 10 MB.'
    })
  }

  if (error.status === 415) {
    return res.status(415).json({
      estado: 'error',
      mensaje: 'Formato de carga no admitido.'
    })
  }

  return res.status(400).json({
    estado: 'error',
    mensaje: 'No fue posible recibir el archivo.'
  })
})

module.exports = router