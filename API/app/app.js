
const express = require('express')
const cors = require('cors')
const contactosRoutes = require('./routes/contactos.routes')
const serviciosRoutes = require('./routes/servicios.routes')
const gruposRoutes = require('./routes/grupos.routes')
const calendarioRoutes = require('./routes/calendario.routes')
const app = express()
const chatRoutes = require('./routes/chat.routes')
const bienestarRoutes = require('./routes/bienestar.routes')
const becasRoutes = require('./routes/becas.routes')


const origenesPermitidos = [
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean)

app.use(cors({
  origin: origenesPermitidos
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
app.use('/api/calendario', calendarioRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/bienestar', bienestarRoutes)
app.use('/api/becas', becasRoutes)

module.exports = app
