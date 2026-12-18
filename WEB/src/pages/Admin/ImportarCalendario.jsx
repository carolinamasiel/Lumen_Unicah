
import { useState } from 'react'
import { readSheet } from 'read-excel-file/browser'
import writeExcelFile from 'write-excel-file/browser'
import { importarActividades } from '../../api/actividades.api'

const columnas = [
  'titulo', 'fecha', 'categoria', 'descripcion',
  'hora', 'lugar', 'responsable', 'estado'
]

const estados = [
  'programada', 'confirmada', 'realizada', 'cancelada'
]

const limites = {
  titulo: 250,
  categoria: 100,
  descripcion: 5000,
  hora: 100,
  lugar: 250,
  responsable: 250
}

function texto(valor) {
  return String(valor ?? '').trim()
}

function encabezado(valor) {
  return texto(valor)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function convertirFecha(valor) {
  let fecha = valor instanceof Date
    ? valor.toISOString().slice(0, 10)
    : texto(valor)

  const partes = fecha.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)

  if (partes) {
    fecha = partes[3] + '-' +
      partes[2].padStart(2, '0') + '-' +
      partes[1].padStart(2, '0')
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha.startsWith('0000-')) {
    throw new Error('Fecha inválida. Usa AAAA-MM-DD.')
  }

  const comprobacion = new Date(fecha + 'T00:00:00Z')

  if (
    Number.isNaN(comprobacion.getTime()) ||
    comprobacion.toISOString().slice(0, 10) !== fecha
  ) {
    throw new Error('La fecha no existe.')
  }

  return fecha
}

function convertirHora(valor) {
  if (valor instanceof Date) {
    return valor.toISOString().slice(11, 16)
  }

  if (typeof valor === 'number' && valor >= 0 && valor < 1) {
    const minutos = Math.round(valor * 1440) % 1440
    return String(Math.floor(minutos / 60)).padStart(2, '0') +
      ':' + String(minutos % 60).padStart(2, '0')
  }

  return texto(valor)
}

function procesarFilas(filas) {
  if (filas.length < 2) {
    throw new Error('El archivo no contiene actividades.')
  }

  const cabecera = filas[0].map(encabezado)

  for (const campo of columnas) {
    if (cabecera.filter(valor => valor === campo).length > 1) {
      throw new Error('Columna repetida: ' + campo)
    }
  }

  for (const campo of ['titulo', 'fecha', 'categoria']) {
    if (!cabecera.includes(campo)) {
      throw new Error('Falta la columna: ' + campo)
    }
  }

  const actividades = []
  const errores = []

  filas.slice(1).forEach((fila, indice) => {
    if (fila.every(valor => texto(valor) === '')) return

    const numero = indice + 2

    try {
      const datos = {}

      for (const campo of columnas) {
        const valor = fila[cabecera.indexOf(campo)]

        datos[campo] = campo === 'fecha'
          ? convertirFecha(valor)
          : campo === 'hora'
            ? convertirHora(valor)
            : texto(valor)
      }

      datos.estado = datos.estado.toLowerCase() || 'programada'

      if (datos.titulo.length < 3 || !datos.categoria) {
        throw new Error('Completa el título y la categoría.')
      }

      for (const [campo, maximo] of Object.entries(limites)) {
        if (datos[campo].length > maximo) {
          throw new Error(campo + ' supera el máximo permitido.')
        }
      }

      if (!estados.includes(datos.estado)) {
        throw new Error('Estado no válido.')
      }

      actividades.push(datos)

    } catch (error) {
      errores.push('Fila ' + numero + ': ' + error.message)
    }
  })

  if (errores.length) {
    throw new Error(errores.slice(0, 10).join('\n'))
  }

  if (!actividades.length || actividades.length > 500) {
    throw new Error('El archivo debe contener entre 1 y 500 actividades.')
  }

  return actividades
}

export default function ImportarCalendario({
  token, idPeriodo, nombrePeriodo, alCerrar, alImportar
}) {
  const [filas, setFilas] = useState([])
  const [archivo, setArchivo] = useState('')
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  async function descargarPlantilla() {
    setError('')
    setOcupado(true)

    try {
      await writeExcelFile([columnas])
        .toFile('Plantilla_calendario_LUMEN.xlsx')
    } catch (error) {
      setError(error.message)
    } finally {
      setOcupado(false)
    }
  }

  async function leerArchivo(evento) {
    const seleccionado = evento.target.files?.[0]
    evento.target.value = ''

    if (!seleccionado) return

    setFilas([])
    setArchivo(seleccionado.name)
    setError('')
    setOcupado(true)

    try {
      if (!seleccionado.name.toLowerCase().endsWith('.xlsx')) {
        throw new Error('Selecciona un archivo Excel .xlsx.')
      }

      if (seleccionado.size > 2 * 1024 * 1024) {
        throw new Error('El archivo no debe superar 2 MB.')
      }

      const contenido = await readSheet(seleccionado)
      setFilas(procesarFilas(contenido))

    } catch (error) {
      setError(error.message)
    } finally {
      setOcupado(false)
    }
  }

  async function confirmarImportacion() {
    if (!filas.length || ocupado) return

    const datos = {
      id_periodo: Number(idPeriodo),
      actividades: filas
    }

    if (new TextEncoder().encode(JSON.stringify(datos)).length > 90000) {
      setError('Divide el calendario en archivos más pequeños.')
      return
    }

    if (!window.confirm(
      '¿Importar ' + filas.length + ' actividades en ' + nombrePeriodo + '?'
    )) return

    setOcupado(true)
    setError('')

    try {
      const resultado = await importarActividades(token, datos)
      alImportar(resultado)
    } catch (error) {
      setError(error.message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <div className="la-panel la-importacion">
      <h3>Importar calendario</h3>

      <p>Período seleccionado: <strong>{nombrePeriodo}</strong></p>

      <p>
        Descarga la plantilla, completa las actividades y selecciona
        el archivo Excel. No se eliminarán registros existentes.
      </p>

      <div className="la-importar-acciones">
        <button
          type="button"
          className="la-secundario"
          disabled={ocupado}
          onClick={descargarPlantilla}
        >
          Descargar plantilla Excel
        </button>

        <input
          type="file"
          accept=".xlsx"
          aria-label="Seleccionar calendario Excel"
          disabled={ocupado}
          onChange={leerArchivo}
        />
      </div>

      <p>Fecha: AAAA-MM-DD. Ejemplo: 2027-01-18.</p>
      {archivo && <p>Archivo: {archivo}</p>}

      {error && (
        <div className="la-mensaje la-error" role="alert"
          style={{ whiteSpace: 'pre-line' }}>
          {error}
        </div>
      )}

      {filas.length > 0 && (
        <>
          <h4>Vista previa: {filas.length} actividades</h4>

          <div className="la-importar-tabla">
            <table>
              <thead>
                <tr>
                  {columnas.map(campo => (
                    <th key={campo}>{campo}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filas.map((fila, indice) => (
                  <tr key={indice}>
                    {columnas.map(campo => (
                      <td key={campo}>{fila[campo] || '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="la-importar-acciones">
        <button type="button" className="la-secundario"
          onClick={alCerrar} disabled={ocupado}>
          Cerrar
        </button>

        <button type="button" className="la-primario"
          onClick={confirmarImportacion}
          disabled={ocupado || !filas.length}>
          {ocupado ? 'Procesando...' : 'Guardar calendario'}
        </button>
      </div>
    </div>
  )
}
