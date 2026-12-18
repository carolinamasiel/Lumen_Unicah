const { Pool } = require('pg')

const configuracion = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      enableChannelBinding: true
    }
  : {
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT || 5432),
      database: process.env.PGDATABASE,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD
    }

const pool = new Pool(configuracion)

pool.on('error', (error) => {
  console.error('Error inesperado de PostgreSQL:', error.message)
})

module.exports = pool
