const authRoutes = require('./routes/auth.routes')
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
const periodosRoutes = require('./routes/periodos.routes')
const actividadesRoutes = require('./routes/actividades.routes')
const actividadesSemanalesRoutes = require('./routes/actividadesSemanales.routes')
const gruposAdminRoutes = require('./routes/gruposAdmin.routes')
const bienestarAdminRoutes = require('./routes/bienestarAdmin.routes')
const pastoralRoutes = require('./routes/pastoral.routes')
const pastoralAdminRoutes = require('./routes/pastoralAdmin.routes')
const becasAdminRoutes = require('./routes/becasAdmin.routes')
const documentosRoutes = require('./routes/documentos.routes')
const documentosAdminRoutes = require('./routes/documentosAdmin.routes')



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
app.use('/api/auth', authRoutes)
app.use('/api/periodos', periodosRoutes)
app.use('/api/actividades', actividadesRoutes)
app.use('/api/actividades-semanales', actividadesSemanalesRoutes)
app.use('/api/admin/grupos', gruposAdminRoutes)
app.use('/api/admin/bienestar', bienestarAdminRoutes)
app.use('/api/pastoral', pastoralRoutes)
app.use('/api/admin/pastoral', pastoralAdminRoutes)
app.use('/api/admin/becas', becasAdminRoutes)
app.use('/api/documentos', documentosRoutes)
app.use('/api/admin/documentos', documentosAdminRoutes)

module.exports = app
