
import { useState } from 'react'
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
  'Excelencia académica – Beca completa 100% (primer lugar)',
  'Excelencia académica – Beca completa 100% (segundo lugar, primer lugar declinó)',
  'Excelencia académica – Media beca 50%',
  'Excelencia académica – Beca 25% (tercer lugar)',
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

  const actualizarCampo = (campo, valor) => {
    setDatos(anteriores => ({
      ...anteriores,
      [campo]: valor
    }))
    setError('')
  }

  const limpiarFormulario = () => {
    setDatos({ ...datosIniciales })
    setError('')
  }

  const mostrarCampo = campo => {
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
              actualizarCampo(campo.clave, evento.target.value)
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

    if (
      !datos.nombreCompleto.trim() ||
      !datos.carrera.trim() ||
      !datos.tipoBeca
    ) {
      setError(
        'Completa al menos el nombre, la carrera y el tipo de beca.'
      )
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

          <p>
            Los requisitos dependen de la beca seleccionada.
            Consulta con Bienestar Universitario cuáles debes
            adjuntar. No cargues documentos personales en LUMEN.
          </p>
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
      </form>
    </section>
  )
}

export default SolicitudBeca
