
require('dotenv').config()

const app = require('./app/app')

const PORT = process.env.PORT || 3001

app.listen(PORT, () => {
  console.log(`API de LUMEN funcionando en http://localhost:${PORT}`)
})
