
const { obtenerPastoral } = require('./pastoral.service')
const { obtenerGrupos } = require('./grupos.service')

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

async function responderConRespaldo(mensaje, historial = []) {
  const pregunta = normalizar(mensaje)

  const mensajesAnteriores = Array.isArray(historial)
    ? historial
        .slice(-6)
        .filter(item =>
          item &&
          item.role === 'user' &&
          typeof item.text === 'string'
        )
        .map(item => item.text)
        .join(' ')
    : ''

  const contexto = normalizar(mensajesAnteriores)

const pastoral = await obtenerPastoral()
const servicios = pastoral.servicios

const ubicacionPastoral =
  pastoral.contacto.ubicacion || 'la oficina de Pastoral'

const horarioPastoral =
  pastoral.contacto.horario || 'Horario por confirmar'
 const grupos = await obtenerGrupos()

 // 1. PREGUNTAS SOBRE HORARIOS
if (
  pregunta.includes('horario') ||
  pregunta.includes('a que hora')
) {
  return `Los horarios dependen del área. El horario de atención de Pastoral es: ${horarioPastoral}.`
}

  // 2. PREGUNTAS SOBRE ACTIVIDADES
  if (
    pregunta.includes('actividad') ||
    pregunta.includes('retiro') ||
    pregunta.includes('misa') ||
    pregunta.includes('calendario') ||
    pregunta.includes('convivencia')
  ) {
    return 'Pastoral organiza actividades como misas, retiros y convivencias. Actualmente no tenemos fechas oficiales confirmadas.'
  }

  // 3. PREGUNTAS SOBRE UBICACIÓN
  if (
    pregunta.includes('donde') ||
    pregunta.includes('ubicacion') ||
    pregunta.includes('edificio')
  ) {
    return 'Puedes acudir a la Oficina de Bienestar y Pastoral, ubicada en el Edificio B de la universidad. 💛'
  }

  // 4. CONSEJERÍA ESPIRITUAL
  if (
    pregunta.includes('consejeria') ||
    pregunta.includes('acompanamiento espiritual') ||
    pregunta.includes('necesito hablar') ||
    (
      contexto.includes('consejeria') &&
      (
        pregunta.includes('solicitar') ||
        pregunta.includes('recibir')
      )
    )
  ) {
    return 'Pastoral ofrece consejería espiritual y acompañamiento personalizado. Puedes consultar cómo coordinar la atención en la Oficina de Bienestar y Pastoral, Edificio B. 💛'
  }

  // 5. GRUPOS PASTORALES
  if (
    pregunta.includes('grupo') ||
    pregunta.includes('comunidad') ||
    pregunta.includes('lectores') ||
    pregunta.includes('pastoral juvenil')
  ) {
    const nombres = grupos.map(grupo => grupo.nombre).join(', ')

    return `Los grupos identificados de Pastoral son: ${nombres}. Sus horarios e inscripciones están pendientes de confirmar.`
  }

  // 6. SERVICIOS DE PASTORAL
  if (
    pregunta.includes('servicio') ||
    pregunta.includes('ofrece pastoral') ||
    pregunta.includes('catequesis') ||
    pregunta.includes('formacion humana')
  ) {
    const detalles = servicios
      .map(servicio => `• ${servicio.nombre}: ${servicio.descripcion}`)
      .join('\n')

    return `Pastoral ofrece estos servicios:\n\n${detalles}\n\nPuedes consultar la sección Pastoral de LUMEN para obtener más información.`
  }

  // 7. SALUDOS
  if (
    pregunta.includes('hola') ||
    pregunta.includes('quien eres')
  ) {
    return '¡Hola! 💛 Soy LUMEN, el asistente virtual de Bienestar y Pastoral de la Universidad Católica de Honduras. ¿En qué puedo acompañarte?'
  }

  // 8. RESPUESTA GENERAL
  return 'En este momento no puedo conectarme con la inteligencia artificial. 💛 Puedo orientarte sobre servicios, grupos y ubicación de Pastoral. También puedes consultar las secciones del menú.'
}

module.exports = { responderConRespaldo }
