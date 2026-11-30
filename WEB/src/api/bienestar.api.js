
const API_URL = 'http://localhost:3001'

async function consultarAPI(ruta, signal) {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    signal
  })

  if (!respuesta.ok) {
    throw new Error('No se pudo consultar la API de LUMEN')
  }

  return respuesta.json()
}

export async function obtenerBienestar(signal) {
  const datos = await consultarAPI('/api/bienestar', signal)

  if (!datos.bienestar || !Array.isArray(datos.bienestar.servicios)) {
    throw new Error('Información de Bienestar inválida')
  }

  return datos.bienestar
}

export async function obtenerBecas(signal) {
  const datos = await consultarAPI('/api/becas', signal)

  if (!Array.isArray(datos.becas)) {
    throw new Error('Información de becas inválida')
  }

  return datos.becas
}
