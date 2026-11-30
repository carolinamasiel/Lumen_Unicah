
const API_URL = 'http://localhost:3001'

export async function obtenerContactos(signal) {
  const respuesta = await fetch(
    `${API_URL}/api/contactos`,
    { signal }
  )

  if (!respuesta.ok) {
    throw new Error('No se pudieron obtener los contactos')
  }

  const datos = await respuesta.json()

  if (!Array.isArray(datos.contactos)) {
    throw new Error('La API devolvió contactos inválidos')
  }

  return datos.contactos
}
