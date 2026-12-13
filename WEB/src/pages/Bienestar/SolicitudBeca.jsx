
import { useRef, useState } from 'react'
import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater'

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
}


 const limpiarFormulario = () => {
  setDatos({ ...datosIniciales })
  setError('')
  setDocumentoListo(false)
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
      // Solo se descarga la plantilla vacía.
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
        No cargues documentos personales en LUMEN.
      </p>
    </div>
  )
})()}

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
      Revisa, firma y entrega tu formulario junto
      con los documentos de respaldo requeridos,
      siguiendo el procedimiento de Bienestar.
    </p>
  </div>
)}

      </form>
    </section>
  )
}

export default SolicitudBeca
