
import { useRef, useState } from 'react'
import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater'
import { crearZipExpediente } from '../../utilities/expedienteBeca'

const datosIniciales = {
  nombreCompleto: '',
  dni: '',
  fechaNacimiento: '',
  telefono: '',
  correo: '',
  direccion: '',
  fechaSolicitud: '',
  menorEdad: '',
  campus: '',
  carrera: '',
  nivel: '',
  modalidad: '',
  condicion: '',
  numeroCuenta: '',
  indice: '',
  periodoInicio: '',
  centroProcedencia: '',
  anioInicio: '',
  tipoBeca: '',
  institucionRelacionada: '',
  familiarVinculado: '',
  motivo: '',
  nombreRepresentante: '',
  dniRepresentante: ''
}

// Opciones obtenidas del Word REG-PS.206
const opcionesCampus = [
  'Sagrado Corazón de Jesús – Tegucigalpa',
  'San Pedro y San Pablo – San Pedro Sula',
  'San Isidro – La Ceiba',
  'Santa Rosa de Lima – Santa Rosa de Copán',
  'Jesús Sacramentado – Siguatepeque',
  'Santa Clara – Juticalpa',
  'Santiago Apóstol – Danlí',
  'Dios Espíritu Santo – Choluteca',
  'San Jorge – Olanchito',
  'San Juan Bautista – Trujillo',
  'Centro San Francisco de Asís – Comayagua',
  'San Carlo Acutis – Educación a distancia'
]

const opcionesBecas = [
 
'Excelencia académica – Beca completa 100% (primer lugar, licenciaturas e ingenierías)',
'Excelencia académica – Media beca 50% (primer lugar, Medicina y Cirugía o Cirugía Dental)',
'Excelencia académica – Media beca 50% (segundo lugar, licenciaturas e ingenierías)',
'Excelencia académica – Cuarto de beca 25% (tercer lugar)',

  'Beca Solidaridad (fondo recuperable) – Total',
  'Beca Solidaridad (fondo recuperable) – Media beca 50%',
  'Beca 25% – Graduados UNICAH',
  'Beca 25% – Hijos de graduados UNICAH',
  'Beca 25% – Egresados del Instituto Católico Bilingüe Nuestra Señora Reina de la Paz – Danlí',
  'Núcleo familiar – 10% (segundo hijo)',
  'Núcleo familiar – 15% (tercer hijo)',
  'Núcleo familiar – 25% (cuarto hijo o más)',
  'Beneficio laboral – Colaborador UNICAH',
  'Beneficio laboral – Hijo de colaborador UNICAH',
  'Beca diocesana',
  'Beca deportiva – 100% (reconocimiento internacional)',
  'Beca deportiva – 50% (liga federada nacional)',
  'San Carlo Acutis (a distancia) – 25%',
  'Beca corporativa / convenio institucional',
  'Concurso académico – 1.er lugar (100%)',
  'Concurso académico – 2.º lugar (75%)',
  'Concurso académico – 3.er lugar (50%)'
]

const secciones = [
  {
    titulo: '1. Datos del solicitante',
    campos: [
      { clave: 'nombreCompleto', etiqueta: 'Nombre completo', requerido: true },
      { clave: 'dni', etiqueta: 'Número de identidad (DNI)', max: 15 },
      { clave: 'fechaNacimiento', etiqueta: 'Fecha de nacimiento', tipo: 'date' },
      { clave: 'telefono', etiqueta: 'Teléfono / celular', tipo: 'tel', max: 20 },
      { clave: 'correo', etiqueta: 'Correo electrónico', tipo: 'email' },
      { clave: 'direccion', etiqueta: 'Dirección exacta' },
      { clave: 'fechaSolicitud', etiqueta: 'Fecha de solicitud', tipo: 'date' },
      {
        clave: 'menorEdad',
        etiqueta: '¿Es menor de 18 años?',
        opciones: ['Sí', 'No']
      }
    ]
  },
  {
    titulo: '2. Datos académicos',
    campos: [
      { clave: 'campus', etiqueta: 'Campus', opciones: opcionesCampus },
      { clave: 'carrera', etiqueta: 'Carrera o programa', requerido: true },
      {
        clave: 'nivel',
        etiqueta: 'Nivel académico',
        opciones: ['Pregrado', 'Maestría', 'Especialidad', 'Doctorado']
      },
      {
        clave: 'modalidad',
        etiqueta: 'Modalidad de estudio',
        opciones: [
          'Presencial',
          'Distancia en tiempo real (DTR)',
          'Virtual / a distancia'
        ]
      },
      {
        clave: 'condicion',
        etiqueta: 'Condición',
        opciones: ['Primer ingreso', 'Reingreso']
      },
      { clave: 'numeroCuenta', etiqueta: 'Número de cuenta (solo reingreso)' },
      { clave: 'indice', etiqueta: 'Índice académico (%)', max: 10 },
      {
        clave: 'periodoInicio',
        etiqueta: 'Período de inicio',
        opciones: ['I periodo', 'II periodo', 'III periodo']
      },
      {
        clave: 'centroProcedencia',
        etiqueta: 'Centro educativo de procedencia'
      },
      { clave: 'anioInicio', etiqueta: 'Año de inicio', max: 4 }
    ]
  },
  {
    titulo: '3. Tipo de beca solicitada',
    campos: [
      {
        clave: 'tipoBeca',
        etiqueta: 'Selecciona una sola beca',
        opciones: opcionesBecas,
        requerido: true
      },
      {
        clave: 'institucionRelacionada',
        etiqueta: 'Institución relacionada (si aplica)'
      },
      {
        clave: 'familiarVinculado',
        etiqueta: 'Familiar vinculado (si aplica)'
      }
    ]
  }
]

const informacionBecas = {
  excelencia: {
    documentos: [
      'Constancia original del centro educativo que acredite el lugar obtenido en la promoción.',
      'Constancia original firmada por el párroco o la iglesia a la que asiste.'
    ],
    condiciones: [
      'Cumplir los requisitos de admisión.',
      'Ingresar en el período académico inmediato a la graduación de secundaria.',
      'Para mantener la beca: índice académico mínimo de 85%, práctica obligatoria y graduación dentro del tiempo del plan de estudios.'
    ]
  },

  graduados: {
    documentos: [
      'Documento que acredite la condición de egresado o graduado UNICAH.',
      'Para hijos de graduados: partida de nacimiento del aspirante y copia del DNI del padre o madre graduado.'
    ],
    condiciones: [
      'No requiere índice académico para solicitar o mantener este beneficio.'
    ]
  },

  familiar: {
    documentos: [
      'Partidas de nacimiento para acreditar el parentesco.'
    ],
    condiciones: [
      'Contar con dos o más hijos activos en UNICAH, o que alguno sea graduado de la institución.',
      'El padre o la madre puede formar parte del núcleo familiar beneficiado.',
      'No requiere índice académico para solicitud ni mantenimiento.'
    ]
  },

  acutis: {
    documentos: [],
    condiciones: [
      'Aplica a estudiantes de pregrado y postgrado en modalidad virtual o a distancia del Campus San Carlo Acutis.',
      'Confirmar desde la inscripción la matrícula de asignaturas en estas modalidades.',
      'No requiere índice académico para solicitud ni mantenimiento.',
      'Se mantiene mientras el estudiante continúe matriculado en la modalidad correspondiente.',
      'No aplica a programas del área de salud.'
    ]
  },

  deportiva: {
    documentos: [
      'Constancias originales de trayectoria y nivel deportivo firmadas por la liga federada.',
      'Documentación de premios internacionales, cuando corresponda.'
    ],
    condiciones: [
      'Ser estudiante de primer ingreso o reingreso y cumplir los requisitos de admisión.',
      'Mantener índice académico mínimo de 80%.',
      'Participar en actividades deportivas, representativas e institucionales requeridas.',
      'Los cupos son limitados por campus.'
    ]
  },

  solidaridad: {
    documentos: [
      'Constancia de parroquia.',
      'Documentación de dos avales solidarios que acrediten solvencia económica y récord crediticio.'
    ],
    condiciones: [
      'Ser hondureño por nacimiento y mantener índice académico mínimo de 80%.',
      'El apoyo es recuperable y se reembolsa según el contrato de asistencia educativa.',
      'En Medicina y Cirugía o Cirugía Dental, el apoyo recuperable es del 50% de las mensualidades.'
    ]
  },

  corporativa: {
    documentos: [
      'Constancia laboral para acreditar el beneficio, cuando corresponda.'
    ],
    condiciones: [
      'Ser colaborador activo, hijo de colaborador o miembro de una organización con convenio vigente con UNICAH, según la modalidad.',
      'Cumplir los requisitos de admisión y las condiciones del convenio.',
      'En grupos cerrados, mantener el mínimo de participantes requerido.',
      'No aplica a carreras del área de salud ni a especialidades odontológicas.'
    ]
  }
}

function obtenerInformacionBeca(tipoBeca) {
  if (tipoBeca.startsWith('Excelencia académica')) {
    return informacionBecas.excelencia
  }

  if (
    tipoBeca.startsWith('Beca 25% – Graduados') ||
    tipoBeca.startsWith('Beca 25% – Hijos de graduados')
  ) {
    return informacionBecas.graduados
  }

  if (tipoBeca.startsWith('Núcleo familiar')) {
    return informacionBecas.familiar
  }

  if (tipoBeca.startsWith('San Carlo Acutis')) {
    return informacionBecas.acutis
  }

  if (tipoBeca.startsWith('Beca deportiva')) {
    return informacionBecas.deportiva
  }

  if (tipoBeca.startsWith('Beca Solidaridad')) {
    return informacionBecas.solidaridad
  }

  if (
    tipoBeca.startsWith('Beca corporativa') ||
    tipoBeca.startsWith('Beneficio laboral')
  ) {
    return informacionBecas.corporativa
  }

  return null
}

// Agregar únicamente el número institucional autorizado, con código de país.
// Ejemplo de formato: 504XXXXXXXX (sin + ni espacios).
const NUMERO_WHATSAPP_JULISSA = '50495000022'

// El Word del formulario se genera automáticamente para el ZIP.
// Aquí solo se enumeran los respaldos que debe adjuntar el estudiante.
function requisitosParaExpediente(tipoBeca) {
  const informacion = obtenerInformacionBeca(tipoBeca)
  if (!informacion) return null

  let documentos = [...informacion.documentos]

  // La documentación del hijo de graduado es distinta de la del graduado.
  if (tipoBeca.startsWith('Beca 25% – Graduados UNICAH')) {
    documentos = [informacionBecas.graduados.documentos[0]]
  }
  if (tipoBeca.startsWith('Beca 25% – Hijos de graduados')) {
    documentos = [informacionBecas.graduados.documentos[1]]
  }

  // Los premios internacionales solo corresponden a la variante internacional.
  if (tipoBeca.startsWith('Beca deportiva – 50%')) {
    documentos = [informacionBecas.deportiva.documentos[0]]
  }

  // Las modalidades sin respaldo confirmado quedan pendientes de verificación,
  // no se inventan requisitos ni se declara completo el expediente.
  if (documentos.length === 0) return null

  return documentos
}

const ESTILO_FIELDSET_EXPEDIENTE = {
  marginBottom: '20px', padding: '16px',
  border: '1px solid #dce3ed', borderRadius: '12px', minWidth: 0
}

function formatearFecha(fecha) {
  if (!fecha) return ''
  const partes = fecha.split('-')

  if (partes.length !== 3) return fecha

  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

function SolicitudBeca() {
  const [datos, setDatos] = useState({ ...datosIniciales })
const [generando, setGenerando] = useState(false)
const [error, setError] = useState('')
const [documentoListo, setDocumentoListo] = useState(false)
const avisoRef = useRef(null)
const [archivosExpediente, setArchivosExpediente] = useState({})
const [generandoZip, setGenerandoZip] = useState(false)
const [zipListo, setZipListo] = useState(false)
const [mostrarAvisoWhatsapp, setMostrarAvisoWhatsapp] = useState(false)
const [errorZip, setErrorZip] = useState('')
const requisitosExpediente = requisitosParaExpediente(datos.tipoBeca)
const documentosCargados = requisitosExpediente
  ? requisitosExpediente.filter((_, i) => archivosExpediente[i]).length
  : 0
const telefonoWhatsapp = NUMERO_WHATSAPP_JULISSA.replace(/\D/g, '')
const mensajeWhatsapp = `Buenos días, Lic. Julissa. Estoy solicitando la beca: ${datos.tipoBeca}. Adjunto manualmente mi expediente ZIP, que incluye el formulario REG-PS.206 generado por LUMEN (pendiente de firma, según las indicaciones de Bienestar) y los documentos de respaldo. Agradezco la revisión y las instrucciones para completar las firmas y la entrega formal. Muchas gracias.`

 
const actualizarCampo = (campo, valor) => {
  let valorLimpio = valor

  const camposSoloLetras = [
    'nombreCompleto',
    'nombreRepresentante'
  ]

  const camposSoloNumeros = [
    'dni',
    'telefono',
    'numeroCuenta',
    'anioInicio',
    'dniRepresentante'
  ]

  if (camposSoloLetras.includes(campo)) {
    valorLimpio = valor.replace(/[^\p{L}\s'’-]/gu, '')
  }

  if (camposSoloNumeros.includes(campo)) {
    valorLimpio = valor.replace(/\D/g, '')
  }

  if (campo === 'indice') {
    valorLimpio = valor.replace(/[^\d.,]/g, '')
  }

  setDatos(anteriores => ({
    ...anteriores,
    [campo]: valorLimpio
  }))

  setError('')
  setDocumentoListo(false)
  setZipListo(false)
  setErrorZip('')
  if (campo === 'tipoBeca') setArchivosExpediente({})
}


 const limpiarFormulario = () => {
  setDatos({ ...datosIniciales })
  setError('')
  setDocumentoListo(false)
  setArchivosExpediente({})
  setZipListo(false)
  setErrorZip('')
  setMostrarAvisoWhatsapp(false)
}

  const mostrarCampo = campo => {
    const camposSoloNumeros = [
  'dni',
  'telefono',
  'numeroCuenta',
  'anioInicio',
  'dniRepresentante'
]

const camposSoloLetras = [
  'nombreCompleto',
  'nombreRepresentante'
]

const normalizarValor = (clave, valor) => {
  if (camposSoloNumeros.includes(clave)) {
    return valor.replace(/\D/g, '')
  }

  if (camposSoloLetras.includes(clave)) {
    return valor.replace(/[^\p{L}\s'’-]/gu, '')
  }

  if (clave === 'indice') {
    return valor.replace(/[^\d.,]/g, '')
  }

  return valor
}
    const id = `solicitud-${campo.clave}`

    return (
      <div key={campo.clave} style={{ marginBottom: '14px' }}>
        <label htmlFor={id}>
          {campo.etiqueta}
        </label>

        {campo.opciones ? (
          <select
            id={id}
            value={datos[campo.clave]}
            required={Boolean(campo.requerido)}
            onChange={evento =>
  actualizarCampo(
    campo.clave,
    normalizarValor(campo.clave, evento.target.value)
  )
}
          >
            <option value="">Selecciona una opción</option>

            {campo.opciones.map(opcion => (
              <option key={opcion} value={opcion}>
                {opcion}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            type={campo.tipo || 'text'}
            value={datos[campo.clave]}
            required={Boolean(campo.requerido)}
            maxLength={campo.max || 250}
            autoComplete="off"
            onChange={evento =>
              actualizarCampo(campo.clave, evento.target.value)
            }
          />
        )}
      </div>
    )
  }

  const seleccionarArchivo = (indice, archivo) => {
    setArchivosExpediente(anteriores => ({ ...anteriores, [indice]: archivo || null }))
    setZipListo(false)
    setErrorZip('')
  }

  const crearWordSolicitud = async () => {
      // Se utiliza la plantilla REG-PS.206 local, sin enviar información a Gemini.
      const respuesta = await fetch(
        '/formularios/plantilla-solicitud-beca.docx',
        { cache: 'no-store' }
      )

      if (!respuesta.ok) {
        throw new Error('No se encontró la plantilla.')
      }

      const contenido = await respuesta.arrayBuffer()
      const zip = new PizZip(contenido)

      const documento = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true
      })

      // Los datos se insertan dentro del navegador.
      documento.render({
        nombre_completo: datos.nombreCompleto.trim(),
        dni: datos.dni.trim(),
        fecha_nacimiento: formatearFecha(datos.fechaNacimiento),
        telefono: datos.telefono.trim(),
        correo: datos.correo.trim(),
        direccion: datos.direccion.trim(),
        fecha_solicitud: formatearFecha(datos.fechaSolicitud),
        menor_edad: datos.menorEdad,
        campus: datos.campus,
        carrera: datos.carrera.trim(),
        nivel: datos.nivel,
        modalidad: datos.modalidad,
        condicion: datos.condicion,
        numero_cuenta: datos.numeroCuenta.trim(),
        indice: datos.indice.trim(),
        periodo_inicio: datos.periodoInicio,
        periodo: datos.periodoInicio,
        centro_procedencia: datos.centroProcedencia.trim(),
        anio_inicio: datos.anioInicio.trim(),
        tipo_beca: datos.tipoBeca,
        institucion_relacionada: datos.institucionRelacionada.trim(),
        familiar_vinculado: datos.familiarVinculado.trim(),
        motivo: datos.motivo.trim(),
        nombre_representante:
          datos.menorEdad === 'Sí'
            ? datos.nombreRepresentante.trim()
            : '',
        dni_representante:
          datos.menorEdad === 'Sí'
            ? datos.dniRepresentante.trim()
            : ''
      })

      const archivo = documento.getZip().generate({
        type: 'blob',
        mimeType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      })

      return archivo
  }

  const generarExpediente = async () => {
    if (generandoZip) return
    setErrorZip('')
    setZipListo(false)

    if (!requisitosExpediente) {
      setErrorZip('Los documentos obligatorios de esta modalidad deben confirmarse con Bienestar antes de generar el expediente.')
      return
    }
    // El ZIP exige datos completos y genera automáticamente el Word.
    const obligatorios = {
      nombreCompleto: 'Nombre completo', dni: 'DNI',
      fechaNacimiento: 'Fecha de nacimiento', telefono: 'Teléfono',
      correo: 'Correo', direccion: 'Dirección',
      fechaSolicitud: 'Fecha de solicitud', menorEdad: '¿Es menor de edad?',
      campus: 'Campus', carrera: 'Carrera', nivel: 'Nivel académico',
      modalidad: 'Modalidad', condicion: 'Condición de ingreso',
      periodoInicio: 'Período de inicio', centroProcedencia: 'Centro de procedencia',
      anioInicio: 'Año de inicio', tipoBeca: 'Tipo de beca', motivo: 'Motivo'
    }
    if (datos.condicion === 'Reingreso') obligatorios.numeroCuenta = 'Número de cuenta'
    if (datos.menorEdad === 'Sí') {
      obligatorios.nombreRepresentante = 'Nombre del representante'
      obligatorios.dniRepresentante = 'DNI del representante'
    }
    const faltanCampos = Object.entries(obligatorios)
      .filter(([clave]) => !String(datos[clave] ?? '').trim())
      .map(([, nombre]) => nombre)
    if (faltanCampos.length) {
      setErrorZip(`Completa primero los datos del formulario: ${faltanCampos.join(', ')}.`)
      return
    }
    if (!/^\d{13}$/.test(datos.dni) ||
        !/^\d{8,15}$/.test(datos.telefono) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim()) ||
        !/^\d{4}$/.test(datos.anioInicio) ||
        (datos.menorEdad === 'Sí' && !/^\d{13}$/.test(datos.dniRepresentante))) {
      setErrorZip('Revisa el formato de DNI, teléfono, correo y año de inicio antes de preparar el expediente.')
      return
    }

    const archivos = requisitosExpediente.map((requisito, i) => ({
      requisito, archivo: archivosExpediente[i]
    }))
    const falta = archivos.find(item => !item.archivo)
    if (falta) {
      setErrorZip(`Debes adjuntar un archivo para: ${falta.requisito}`)
      return
    }

    setGenerandoZip(true)
    try {
      // El formulario se genera automáticamente; no se exige firmarlo ni volver a subirlo.
      const word = await crearWordSolicitud()
      const formulario = new File(
        [word],
        'solicitud-beca-completada.docx',
        { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }
      )
      const todosLosArchivos = [
        { requisito: 'Formulario REG-PS.206 generado por LUMEN (sin firma)', archivo: formulario },
        ...archivos
      ]
      const blob = await crearZipExpediente({ tipoBeca: datos.tipoBeca, archivos: todosLosArchivos })
      const url = URL.createObjectURL(blob)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = 'Expediente_Beca_UNICAH.zip'
      document.body.appendChild(enlace)
      enlace.click()
      enlace.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 60000)
      setZipListo(true)
      setMostrarAvisoWhatsapp(true)
    } catch (err) {
      setErrorZip(err?.message || 'No se pudo generar el expediente ZIP.')
    } finally {
      setGenerandoZip(false)
    }
  }

  const abrirWhatsapp = () => {
    // Nunca afirmamos que se ha enviado ni adjuntamos archivos automáticamente.
    if (!telefonoWhatsapp) return
    window.open(`https://wa.me/${telefonoWhatsapp}?text=${encodeURIComponent(mensajeWhatsapp)}`, '_blank', 'noopener,noreferrer')
    setMostrarAvisoWhatsapp(false)
  }

  const generarDocumento = async () => {
    if (generando) return

    
const camposRequeridos = {
  nombreCompleto: 'Nombre completo',
  dni: 'DNI',
  fechaNacimiento: 'Fecha de nacimiento',
  telefono: 'Teléfono',
  correo: 'Correo electrónico',
  direccion: 'Dirección',
  fechaSolicitud: 'Fecha de solicitud',
  menorEdad: '¿Es menor de edad?',
  campus: 'Campus',
  carrera: 'Carrera',
  nivel: 'Nivel académico',
  modalidad: 'Modalidad',
  condicion: 'Condición de ingreso',
  periodoInicio: 'Período de inicio',
  centroProcedencia: 'Centro educativo de procedencia',
  anioInicio: 'Año de inicio',
  tipoBeca: 'Tipo de beca',
  motivo: 'Motivo de solicitud'
}

if (datos.condicion === 'Reingreso') {
  camposRequeridos.numeroCuenta = 'Número de cuenta'
}

if (datos.menorEdad === 'Sí') {
  camposRequeridos.nombreRepresentante = 'Nombre del representante'
  camposRequeridos.dniRepresentante = 'DNI del representante'
}

const faltantes = Object.entries(camposRequeridos)
  .filter(([clave]) => !String(datos[clave] ?? '').trim())
  .map(([, etiqueta]) => etiqueta)

if (faltantes.length > 0) {
  setError(
    'Completa los siguientes campos: ' +
    faltantes.join(', ') + '.'
  )
  return
}

if (!/^\d{13}$/.test(datos.dni)) {
  setError('El DNI debe contener 13 dígitos, sin guiones.')
  return
}

if (!/^\d{8,15}$/.test(datos.telefono)) {
  setError('Escribe un teléfono válido de 8 a 15 dígitos.')
  return
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) {
  setError('Introduce un correo electrónico válido.')
  return
}

if (!/^\d{4}$/.test(datos.anioInicio)) {
  setError('El año de inicio debe tener 4 dígitos.')
  return
}

if (
  datos.menorEdad === 'Sí' &&
  !/^\d{13}$/.test(datos.dniRepresentante)
) {
  setError('El DNI del representante debe tener 13 dígitos.')
  return
}


    setGenerando(true)
    setError('')

    try {
      const archivo = await crearWordSolicitud()

      const enlaceTemporal = URL.createObjectURL(archivo)
      const enlace = document.createElement('a')

      enlace.href = enlaceTemporal
      enlace.download = 'solicitud-beca-completada.docx'

      document.body.appendChild(enlace)
      enlace.click()
enlace.remove()

setDocumentoListo(true)

requestAnimationFrame(() => {
  avisoRef.current?.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest'
  })
})
setDocumentoListo(true)
      setTimeout(() => {
        URL.revokeObjectURL(enlaceTemporal)
      }, 1000)

    } catch {
      setError(
        'No se pudo generar el documento. Revisa los marcadores de la plantilla.'
      )
    } finally {
      setGenerando(false)
    }
  }

  return (
    <section className="bienestar-descarga">
      <h3>Preparar mi solicitud de beca</h3>

      <p>
        Completa los siguientes campos para preparar
        tu solicitud REG-PS.206. La generación se
        realiza localmente en tu navegador.
      </p>

      <form
        autoComplete="off"
        onSubmit={evento => evento.preventDefault()}
      >
        {secciones.map(seccion => (
          <fieldset
            key={seccion.titulo}
            style={{
              marginBottom: '20px',
              padding: '16px',
              border: '1px solid #dce3ed',
              borderRadius: '12px',
              minWidth: 0
            }}
          >
            <legend style={{ fontWeight: 'bold' }}>
              {seccion.titulo}
            </legend>

            {seccion.campos.map(campo => {
              if (
                campo.clave === 'numeroCuenta' &&
                datos.condicion !== 'Reingreso'
              ) {
                return null
              }

              return mostrarCampo(campo)
            })}
          </fieldset>
        ))}

        <fieldset
          style={{
            marginBottom: '20px',
            padding: '16px',
            border: '1px solid #dce3ed',
            borderRadius: '12px'
          }}
        >
          <legend>4. Motivo de solicitud</legend>

          <label htmlFor="solicitud-motivo">
            Explica por qué solicitas la beca
          </label>

          <textarea
            id="solicitud-motivo"
            value={datos.motivo}
            onChange={evento =>
              actualizarCampo('motivo', evento.target.value)
            }
            rows={5}
            maxLength={1500}
            autoComplete="off"
            placeholder="Escribe tu motivo de solicitud"
          />
        </fieldset>

        <fieldset
          style={{
            marginBottom: '20px',
            padding: '16px',
            border: '1px solid #dce3ed',
            borderRadius: '12px'
          }}
        >
          <legend>5. Documentos de respaldo</legend>

          
{!datos.tipoBeca ? (
  <p>
    Selecciona un tipo de beca en la sección 3
    para consultar sus requisitos.
  </p>
) : (() => {
  const informacion = obtenerInformacionBeca(datos.tipoBeca)

  if (!informacion) {
    return (
      <p>
        Los requisitos específicos de esta beca
        deben consultarse con Bienestar Universitario.
      </p>
    )
  }

  return (
    <div>
      <h4>Documentos para preparar</h4>

      {informacion.documentos.length > 0 ? (
        <ul>
          {informacion.documentos.map((documento, indice) => (
            <li key={indice}>{documento}</li>
          ))}
        </ul>
      ) : (
        <p>
          La información proporcionada no especifica
          documentos de respaldo adicionales.
          Confirma los requisitos con Bienestar.
        </p>
      )}

      <h4>Condiciones importantes</h4>

      <ul>
        {informacion.condiciones.map((condicion, indice) => (
          <li key={indice}>{condicion}</li>
        ))}
      </ul>

      <p>
        <strong>Importante:</strong> esta información
        sirve para preparar tu expediente. Bienestar
        Universitario debe confirmar los requisitos
        definitivos y el procedimiento de entrega.
        Los documentos se seleccionan localmente en tu navegador; no se envían a Gemini.
        Verifica los requisitos definitivos con Bienestar.
      </p>
    </div>
  )
})()}

        </fieldset>

        <fieldset style={ESTILO_FIELDSET_EXPEDIENTE}>
          <legend style={{ fontWeight: 'bold' }}>5.1 Adjuntar documentos de respaldo</legend>
          {!datos.tipoBeca ? (
            <p>Primero selecciona tu tipo de beca en la sección 3.</p>
          ) : !requisitosExpediente ? (
            <p role="status" style={{ color: '#805900' }}>
              Para esta modalidad aún no están confirmados todos los documentos
              obligatorios. Consulta a Bienestar Universitario antes de preparar el ZIP.
              LUMEN no marcará este expediente como completo sin esa confirmación.
            </p>
          ) : (
            <>
              <p>
                <strong>LUMEN incluirá automáticamente el formulario REG-PS.206</strong>
                que completes aquí. No necesitas descargarlo, subirlo ni firmarlo antes de preparar el ZIP.
              </p>
              <p>
                Adjunta <strong>un archivo por cada documento de respaldo</strong> solicitado.
                Se aceptan PDF, JPG, PNG y documentos Word (máximo 10 MB por archivo,
                50 MB en total). Si un requisito reúne varios documentos, combínalos en
                un mismo PDF antes de adjuntarlo.
              </p>
              <p><strong>Importante:</strong> la firma y la entrega formal se realizarán
                conforme a las indicaciones de Bienestar Universitario. El ZIP es un expediente
                preparado, no una solicitud oficialmente aprobada ni entregada.
              </p>
              {requisitosExpediente.map((requisito, indice) => (
                <div key={`${datos.tipoBeca}-${indice}`} style={{ marginBottom: '18px' }}>
                  <label htmlFor={`respaldo-${indice}`} style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>
                    {indice + 1}. {requisito} <span style={{ color: '#b42318' }}>* Obligatorio</span>
                  </label>
                  <input
                    id={`respaldo-${indice}`}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    required
                    onChange={evento => seleccionarArchivo(indice, evento.target.files?.[0] || null)}
                  />
                  <div style={{ fontSize: '0.9rem', marginTop: '5px', color: archivosExpediente[indice] ? '#176b43' : '#64748b' }}>
                    {archivosExpediente[indice]
                      ? `✓ Seleccionado: ${archivosExpediente[indice].name}`
                      : 'Pendiente de adjuntar'}
                  </div>
                </div>
              ))}
              <p style={{ fontWeight: 600 }}>
                Respaldos adjuntados: {documentosCargados} de {requisitosExpediente.length} (el Word se añade automáticamente)
              </p>
              <button
                type="button"
                className="bienestar-boton-becas"
                onClick={generarExpediente}
                disabled={generandoZip}
              >
                {generandoZip ? 'Preparando ZIP...' : 'Generar expediente ZIP'}
              </button>
              {errorZip && <p role="alert" style={{ color: '#b42318', marginTop: '10px' }}>{errorZip}</p>}
              {zipListo && (
                <div role="status" style={{ marginTop: '18px', padding: '14px', borderRadius: '12px', background: '#eef5ff', border: '1px solid #b7ccef' }}>
                  <strong>ZIP preparado; expediente PENDIENTE DE ENVÍO.</strong>
                  <p>El ZIP incluye automáticamente tu formulario Word sin firmar y los respaldos adjuntos. Comprueba la descarga; luego abre WhatsApp, adjunta manualmente el ZIP y pulsa Enviar. Consulta con Bienestar cómo completar la firma.</p>
                  <p><strong>Mensaje sugerido:</strong> {mensajeWhatsapp}</p>
                  <button type="button" className="bienestar-boton-becas" onClick={() => setMostrarAvisoWhatsapp(true)}>
                    Abrir WhatsApp para enviar expediente
                  </button>
                  {!telefonoWhatsapp && (
                    <p style={{ color: '#805900' }}>
                      Falta configurar el número institucional autorizado de la Lic. Julissa.
                      Por ahora copia el mensaje y utiliza únicamente el contacto oficial confirmado.
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </fieldset>

        {datos.menorEdad === 'Sí' && (
          <fieldset
            style={{
              marginBottom: '20px',
              padding: '16px',
              border: '1px solid #dce3ed',
              borderRadius: '12px'
            }}
          >
            <legend>Datos del representante legal</legend>

            {mostrarCampo({
              clave: 'nombreRepresentante',
              etiqueta: 'Nombre del representante'
            })}

            {mostrarCampo({
              clave: 'dniRepresentante',
              etiqueta: 'DNI del representante',
              max: 15
            })}
          </fieldset>
        )}

        <fieldset
          style={{
            marginBottom: '20px',
            padding: '16px',
            border: '1px solid #dce3ed',
            borderRadius: '12px'
          }}
        >
          <legend>6. Declaración y firmas</legend>

          <p>
            Revisa las declaraciones del formulario
            oficial antes de firmarlo.
          </p>

          <p>
            Las firmas y el apartado de uso exclusivo de
            Bienestar Universitario no se llenan
            automáticamente.
          </p>
        </fieldset>

        {error && (
          <p role="alert" style={{ color: '#b42318' }}>
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={generarDocumento}
          className="bienestar-boton-becas"
          disabled={generando}
        >
          {generando
            ? 'Generando Word...'
            : 'Generar mi solicitud Word'}
        </button>

        <button
          type="button"
          onClick={limpiarFormulario}
          className="bienestar-boton-becas"
          disabled={generando}
        >
          Limpiar mis datos
        </button>

{documentoListo && (
  <div
    ref={avisoRef}
    role="status"
    aria-live="polite"
    style={{
      marginTop: '20px',
      padding: '18px',
      background: '#eef5ff',
      border: '1px solid #b7ccef',
      borderLeft: '4px solid #174ba0',
      borderRadius: '12px',
      color: '#173b79',
      lineHeight: 1.6
    }}
  >
    <h4 style={{ margin: '0 0 10px' }}>
      ✅ Tu formulario está preparado
    </h4>

    <p>
      LUMEN generó tu documento Word e inició
      su descarga. Comprueba que se haya guardado.
    </p>

    <p>
      <strong>Importante:</strong> este documento NO
      ha sido enviado a Bienestar Universitario.
      La Lic. Julissa todavía no ha recibido
      tu solicitud mediante LUMEN.
    </p>

    <p style={{ marginBottom: 0 }}>
      Revisa el formulario Word incluido en el ZIP.
      Las firmas y la entrega formal se completan
      según el procedimiento que confirme Bienestar.
    </p>
  </div>
)}

      </form>

      {mostrarAvisoWhatsapp && (
        <div
          role="presentation"
          style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,24,57,0.68)', padding: '20px' }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="aviso-zip-titulo"
            aria-describedby="aviso-zip-detalle"
            style={{ background: 'white', borderRadius: '18px', padding: '26px', maxWidth: '520px', width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 15px 50px rgba(0,0,0,.25)', color: '#173b79' }}
          >
            <h3 id="aviso-zip-titulo" style={{ marginTop: 0 }}>⚠️ Tu solicitud todavía NO ha sido enviada</h3>
            <p id="aviso-zip-detalle">
              El ZIP incluye tu formulario Word <strong>todavía sin firmar</strong> y los respaldos. Comenzó su descarga, pero <strong>la Lic. Julissa NO lo ha recibido</strong> mediante LUMEN.
            </p>
            <ol style={{ paddingLeft: '22px', lineHeight: 1.7 }}>
              <li>Comprueba que descargaste <strong>Expediente_Beca_UNICAH.zip</strong>.</li>
              <li>Abre el WhatsApp autorizado de Bienestar.</li>
              <li>Usa el botón de adjuntar para elegir ese ZIP de tu equipo.</li>
              <li>Verifica que el ZIP esté adjunto y presiona <strong>Enviar</strong>.</li>
              <li>Comprueba en el chat que el mensaje y el archivo efectivamente se enviaron.</li>
              <li>Consulta a Bienestar cuándo y cómo deben realizarse las firmas.</li>
            </ol>
            <p style={{ fontWeight: 600 }}>
              Abrir WhatsApp o escribir el mensaje no entrega automáticamente el expediente.
            </p>
            {!telefonoWhatsapp && (
              <p style={{ color: '#805900' }}>
                No hay número autorizado configurado. No se abrirá un contacto desconocido.
              </p>
            )}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '18px' }}>
              <button type="button" onClick={() => setMostrarAvisoWhatsapp(false)}>
                Entendido, cerrar aviso
              </button>
              <button
                type="button"
                className="bienestar-boton-becas"
                disabled={!telefonoWhatsapp}
                onClick={abrirWhatsapp}
              >
                Continuar a WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default SolicitudBeca
