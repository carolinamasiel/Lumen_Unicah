
const API_URL = 'http://localhost:3001'

export async function enviarMensajeIA(mensaje, historial = []) {
  const respuesta = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ mensaje, historial })
  })

  const datos = await respuesta.json()

  if (!respuesta.ok) {
    throw new Error(
      datos.error || 'No se pudo conectar con Gemini'
    )
  }

  if (typeof datos.respuesta !== 'string') {
    throw new Error('La respuesta de Gemini no es válida')
  }

  return datos.respuesta
}
