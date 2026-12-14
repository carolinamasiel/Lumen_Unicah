
import PizZip from 'pizzip'

const EXTENSIONES_PERMITIDAS = [
  'pdf',
  'jpg',
  'jpeg',
  'png',
  'doc',
  'docx'
]

const LIMITE_ARCHIVO = 10 * 1024 * 1024
const LIMITE_TOTAL = 50 * 1024 * 1024

export async function crearZipExpediente({
  tipoBeca,
  archivos
}) {
  if (!tipoBeca?.trim()) {
    throw new Error('Selecciona el tipo de beca.')
  }

  if (!Array.isArray(archivos) || archivos.length === 0) {
    throw new Error('Debes adjuntar los documentos requeridos.')
  }

  const zip = new PizZip()
  const resumen = [
    'EXPEDIENTE DE SOLICITUD DE BECA - UNICAH',
    '',
    `Tipo de beca: ${tipoBeca}`,
    '',
    'DOCUMENTOS INCLUIDOS:'
  ]

  let tamanioTotal = 0

  for (let i = 0; i < archivos.length; i++) {
    const { requisito, archivo } = archivos[i]

    if (!(archivo instanceof File)) {
      throw new Error(
        `Falta adjuntar el documento: ${requisito}`
      )
    }

    const extension = archivo.name
      .split('.')
      .pop()
      .toLowerCase()

    if (!EXTENSIONES_PERMITIDAS.includes(extension)) {
      throw new Error(
        `Formato no permitido en: ${requisito}`
      )
    }

    if (archivo.size === 0 || archivo.size > LIMITE_ARCHIVO) {
      throw new Error(
        `El archivo de "${requisito}" debe pesar entre 1 byte y 10 MB.`
      )
    }

    tamanioTotal += archivo.size

    if (tamanioTotal > LIMITE_TOTAL) {
      throw new Error(
        'El expediente supera el límite total de 50 MB.'
      )
    }

    
const numero = String(i + 1).padStart(2, '0')

const nombreRequisito = requisito
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-zA-Z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '')
  .slice(0, 65)

const nombreArchivo =
  `${numero}_${nombreRequisito || 'Documento'}.${extension}`


    const contenido = await archivo.arrayBuffer()

    zip.file(nombreArchivo, new Uint8Array(contenido))

    resumen.push(`${numero}. ${requisito}`)
    resumen.push(`    Archivo: ${nombreArchivo}`)
  }

  resumen.push('')
  resumen.push(
    'Este expediente debe ser enviado manualmente a Bienestar Universitario.'
  )
  resumen.push(
    'Generar el ZIP no significa que la solicitud haya sido entregada.'
  )

  zip.file('LEEME_EXPEDIENTE.txt', resumen.join('\n'))

  return zip.generate({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  })
}
