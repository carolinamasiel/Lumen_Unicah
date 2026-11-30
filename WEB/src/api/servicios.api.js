
const API_URL = 'http://localhost:3001'

export async function obtenerServicios(signal) {
  const respuesta = await fetch(`${API_URL}/api/servicios`, {
    signal
  })

  if (!respuesta.ok) {
    throw new Error('No se pudieron obtener los servicios')
  }

  const datos = await respuesta.json()

  if (!Array.isArray(datos.servicios)) {
    throw new Error('La API devolvió servicios inválidos')
  }

  return datos.servicios
}
