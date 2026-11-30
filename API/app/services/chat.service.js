
const { obtenerServicios } = require('./servicios.service')
const { obtenerGrupos } = require('./grupos.service')
const { obtenerBienestar } = require('./bienestar.service')
const { obtenerBecas } = require('./becas.service')
const { obtenerContactos } = require('./contactos.service')

async function responderConIA(mensaje, historial = []) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('La clave de Gemini no está configurada')
  }

  const { GoogleGenAI } = await import('@google/genai')

  const ia = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  })

  // Información institucional disponible
  
const datosBienestar = obtenerBienestar()

const contactoBienestar = {
  ...datosBienestar.contacto
}

// No enviar teléfonos no autorizados a Gemini
if (!contactoBienestar.telefonoPublicoAutorizado) {
  delete contactoBienestar.telefono
}

const informacion = {
  contactos: obtenerContactos(),
  institucion: 'Universidad Católica de Honduras',

  pastoral: {
  ubicacion: 'Oficina de Bienestar y Pastoral, Edificio B',
  correo: 'pastoralsa@unicah.edu',
  telefono: '+504 9700-0774',
  horario: 'Lunes a viernes, de 8:00 a. m. a 4:00 p. m.',
  contacto: 'Hermana Lucía',
  servicios: obtenerServicios(),
  grupos: obtenerGrupos()
},

  bienestar: {
    ...datosBienestar,
    contacto: contactoBienestar
  },

  becas: {
    programas: obtenerBecas(),
    aviso:
      'Información basada en material proporcionado ' +
      'para el prototipo. Los beneficios, requisitos ' +
      'y vigencia deben confirmarse con Bienestar.'
  }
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
10. También puedes orientar sobre Bienestar Universitario,
    becas, beneficios, requisitos y trámites estudiantiles.

11. Cuando expliques una beca, distingue entre beneficio,
    requisitos para solicitarla y condiciones para mantenerla.

12. No inventes porcentajes, convocatorias, plazos,
    formularios ni aprobaciones de becas.

13. Si preguntan por una beca específica, usa los datos
    correspondientes a ese programa.

14. Aclara que los beneficios de las becas están sujetos
    a confirmación de vigencia y condiciones institucionales.

15. Si preguntan por atención emocional, explica que
    Bienestar ofrece orientación y asesoramiento,
    pero no diagnósticos clínicos.

16. Si un estudiante necesita una cita, orienta sobre
    la oficina y los medios de contacto disponibles.
    No afirmes que puedes reservarla automáticamente.

17. No proporciones teléfonos que no estén autorizados
    para publicación.

    18. Cuando un estudiante pregunte con quién comunicarse,
    a quién acudir o cómo solicitar acompañamiento,
    proporciona el contacto institucional correspondiente.

    Para acompañamiento espiritual, indica que puede
    consultar por la Hermana Lucía en Pastoral Universitaria.

    Teléfono: +504 9700-0774.
    Correo: pastoralsa@unicah.edu.
    Horario: lunes a viernes, de 8:00 a. m. a 4:00 p. m.
    Ubicación: Oficina de Bienestar y Pastoral, Edificio B.

    No afirmes que puedes agendar una cita directamente.

19. Cuando un estudiante solicite el contacto de Bienestar,
    proporciona el nombre de la Lic. Julissa Lizeth
    Rodríguez Torres, su correo, teléfono y horario
    según la información institucional disponible.
      `
    }
  })

  return respuesta.text ||
    'No pude generar una respuesta en este momento.'
}

module.exports = { responderConIA }
