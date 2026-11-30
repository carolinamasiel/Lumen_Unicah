
const express = require('express')
const cors = require('cors')
const contactosRoutes = require('./routes/contactos.routes')
const serviciosRoutes = require('./routes/servicios.routes')
const gruposRoutes = require('./routes/grupos.routes')
const app = express()
const chatRoutes = require('./routes/chat.routes')

app.use(cors({
  origin: 'http://localhost:5173'
}))

app.use(express.json())

app.get('/api/estado', (req, res) => {
  res.json({
    proyecto: 'LUMEN UNICAH',
    estado: 'activo',
    mensaje: 'La API de LUMEN funciona correctamente'
  })
})

app.use('/api/contactos', contactosRoutes)
app.use('/api/servicios', serviciosRoutes)
app.use('/api/grupos', gruposRoutes)
app.use('/api/chat', chatRoutes)

module.exports = app
