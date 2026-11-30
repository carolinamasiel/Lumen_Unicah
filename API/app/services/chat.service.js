
const { obtenerServicios } = require('./servicios.service')
const { obtenerGrupos } = require('./grupos.service')

async function responderConIA(mensaje, historial = []) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('La clave de Gemini no está configurada')
  }

  const { GoogleGenAI } = await import('@google/genai')

  const ia = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  })

  // Información institucional disponible
  const informacion = {
    institucion: 'Universidad Católica de Honduras',
    ubicacion: 'Oficina de Bienestar y Pastoral, Edificio B',
    servicios: obtenerServicios(),
    grupos: obtenerGrupos()
  }

  // Conservar únicamente los últimos seis mensajes válidos
  const conversacion = historial
    .slice(-6)
    .filter(item =>
      item &&
      ['user', 'model'].includes(item.role) &&
      typeof item.text === 'string' &&
      item.text.trim()
    )
    .map(item => ({
      role: item.role,
      parts: [
        { text: item.text.slice(0, 1500) }
      ]
    }))

  // Agregar la pregunta actual
  conversacion.push({
    role: 'user',
    parts: [{ text: mensaje }]
  })

  const respuesta = await ia.models.generateContent({
    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',

    contents: conversacion,

    config: {
      systemInstruction: `
Eres LUMEN, el asistente virtual de Bienestar y
Pastoral de la Universidad Católica de Honduras.

Responde en español de forma amable, clara y breve.

INFORMACIÓN INSTITUCIONAL:
${JSON.stringify(informacion)}

REGLAS:

1. Utiliza la información institucional proporcionada.

2. Ten en cuenta los mensajes anteriores para entender
   preguntas de seguimiento.

3. Si el estudiante pregunta "¿y dónde?", "¿y cuándo?"
   o "¿cómo lo solicito?", identifica el servicio del
   que estaban hablando.

4. No inventes fechas, horarios, contactos, requisitos
   ni actividades que no estén confirmadas.

5. No reveles información personal que no esté
   autorizada para publicarse.

6. Si desconoces una respuesta institucional,
   indícalo claramente.

7. No sustituyas la atención profesional.

8. Responde normalmente en 2 a 5 oraciones.

9. Mantén una actitud cercana y respetuosa.
      `
    }
  })

  return respuesta.text ||
    'No pude generar una respuesta en este momento.'
}

module.exports = { responderConIA }
