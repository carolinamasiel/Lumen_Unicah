
const API_URL = 'http://localhost:3001'

export async function obtenerGrupos(signal) {
  const respuesta = await fetch(`${API_URL}/api/grupos`, {
    signal
  })

  if (!respuesta.ok) {
    throw new Error('No se pudieron obtener los grupos')
  }

  const datos = await respuesta.json()

  if (!Array.isArray(datos.grupos)) {
    throw new Error('La API devolvió grupos inválidos')
  }

  return datos.grupos
}
