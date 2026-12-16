import { useEffect, useState } from 'react'
import {
  CalendarRange, CalendarDays, Plus, Search, Pencil,
  CheckCircle2, RefreshCw, X, Info
} from 'lucide-react'
import {
  obtenerPeriodos, crearPeriodo, actualizarPeriodo, activarPeriodo
} from '../../api/periodos.api'
import './PeriodosAdmin.css'

const formularioVacio = { nombre: '', fecha_inicio: '', fecha_fin: '' }

function mostrarFecha(fecha) {
  if (!fecha) return 'Por definir'
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}/${mes}/${anio}`
}

function ordenar(periodos) {
  return [...periodos].sort((a, b) =>
    Number(b.activo) - Number(a.activo) || b.id_periodo - a.id_periodo
  )
}

function PeriodosAdmin({ token, alCambiar }) {
  const [periodos, setPeriodos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [disponible, setDisponible] = useState(false)
  const [recarga, setRecarga] = useState(0)
  const [formulario, setFormulario] = useState(null)
  const [editando, setEditando] = useState(null)
  const [confirmacion, setConfirmacion] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    let vigente = true
    async function cargar() {
      setCargando(true)
      setDisponible(false)
      setError('')
      try {
        const datos = await obtenerPeriodos(token)
        if (!Array.isArray(datos)) throw new Error('Respuesta de períodos no válida.')
        if (vigente) {
          setPeriodos(ordenar(datos))
          setDisponible(true)
        }
      } catch (e) {
        if (vigente) setError(e.message || 'No fue posible cargar los períodos.')
      } finally {
        if (vigente) setCargando(false)
      }
    }
    cargar()
    return () => { vigente = false }
  }, [token, recarga])

  const ocupado = cargando || guardando
  const activo = periodos.find(p => p.activo)
  const filtro = busqueda.trim().toLocaleLowerCase('es')
  const visibles = periodos.filter(p => p.nombre.toLocaleLowerCase('es').includes(filtro))

  function abrirFormulario(periodo = null) {
    setMensaje('')
    setError('')
    setConfirmacion(null)
    setEditando(periodo?.id_periodo ?? null)
    setFormulario(periodo ? {
      nombre: periodo.nombre,
      fecha_inicio: periodo.fecha_inicio || '',
      fecha_fin: periodo.fecha_fin || ''
    } : { ...formularioVacio })
  }

  function cerrarFormulario() {
    setFormulario(null)
    setEditando(null)
    setError('')
  }

  function cambiarCampo(e) {
    const { name, value } = e.target
    setFormulario(anterior => ({ ...anterior, [name]: value }))
  }

  async function guardar(e) {
    e.preventDefault()
    if (ocupado || !formulario || !disponible) return
    const datos = {
      nombre: formulario.nombre.trim(),
      fecha_inicio: formulario.fecha_inicio || null,
      fecha_fin: formulario.fecha_fin || null
    }
    setError('')
    setMensaje('')
    if (datos.nombre.length < 3) {
      setError('El nombre debe tener al menos tres caracteres.')
      return
    }
    if (datos.fecha_inicio && datos.fecha_fin && datos.fecha_fin < datos.fecha_inicio) {
      setError('La fecha final no puede ser anterior a la inicial.')
      return
    }
    setGuardando(true)
    try {
      if (editando === null) {
        await crearPeriodo(token, datos)
        setMensaje('Período creado correctamente. Se encuentra inactivo.')
      } else {
        await actualizarPeriodo(token, editando, datos)
        setMensaje('Período actualizado correctamente.')
      }
      setFormulario(null)
      setEditando(null)
      setDisponible(false)
      setRecarga(v => v + 1)
      alCambiar?.()
    } catch (e) {
      setError(e.message || 'No fue posible guardar el período.')
    } finally {
      setGuardando(false)
    }
  }

  function solicitarActivacion(periodo) {
    setFormulario(null)
    setEditando(null)
    setError('')
    setMensaje('')
    setConfirmacion(periodo)
  }

  async function confirmarActivacion() {
    if (!confirmacion || ocupado || !disponible) return
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      await activarPeriodo(token, confirmacion.id_periodo)
      setMensaje('Período activado correctamente.')
      setConfirmacion(null)
      setDisponible(false)
      setRecarga(v => v + 1)
      alCambiar?.()
    } catch (e) {
      setError(e.message || 'No fue posible activar el período.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="lumen-periodos">
      <div className="lp-resumen">
        <article className="lp-metrica">
          <div className="lp-icono"><CalendarRange /></div>
          <div><small>Períodos registrados</small><strong>{disponible ? periodos.length : '—'}</strong></div>
        </article>
        <article className="lp-metrica">
          <div className="lp-icono lp-dorado"><CalendarDays /></div>
          <div><small>Período activo</small><strong>{disponible ? activo?.nombre || 'Sin período activo' : '—'}</strong></div>
        </article>
      </div>

      <div className="lp-nota"><Info /><span>Las actividades de los períodos anteriores se conservan. El calendario público y Gemini consultan el período activo.</span></div>
      {mensaje && <p className="lp-mensaje" role="status"><CheckCircle2 />{mensaje}</p>}
      {error && <p className="lp-error" role="alert">{error}</p>}

      <section className="lp-panel" aria-label="Historial académico">
        <div className="lp-cabecera">
          <div><h2>Historial académico</h2><p>Organiza la programación institucional.</p></div>
          <button type="button" className="lp-primario" disabled={ocupado || !disponible || !!formulario || !!confirmacion} onClick={() => abrirFormulario()}><Plus />Nuevo período</button>
        </div>

        <div className="lp-herramientas">
          <label className="lp-busqueda"><Search /><input aria-label="Buscar período académico" placeholder="Buscar período académico…" value={busqueda} onChange={e => setBusqueda(e.target.value)} /></label>
          <button type="button" className="lp-secundario" disabled={ocupado || !!formulario || !!confirmacion} onClick={() => setRecarga(v => v + 1)}><RefreshCw />Actualizar</button>
        </div>

        {formulario && (
          <form className="lp-formulario" onSubmit={guardar}>
            <div className="lp-cabecera"><h3>{editando === null ? 'Nuevo período académico' : 'Editar período académico'}</h3><button type="button" className="lp-iconbtn" aria-label="Cerrar formulario" disabled={guardando} onClick={cerrarFormulario}><X /></button></div>
            <label htmlFor="lp-nombre">Nombre del período</label>
            <input id="lp-nombre" name="nombre" value={formulario.nombre} onChange={cambiarCampo} placeholder="Ej. I período 2027" required minLength={3} maxLength={100} disabled={guardando} />
            <div className="lp-fechas">
              <div><label htmlFor="lp-inicio">Fecha de inicio (opcional)</label><input id="lp-inicio" name="fecha_inicio" type="date" value={formulario.fecha_inicio} onChange={cambiarCampo} disabled={guardando} /></div>
              <div><label htmlFor="lp-fin">Fecha de finalización (opcional)</label><input id="lp-fin" name="fecha_fin" type="date" value={formulario.fecha_fin} onChange={cambiarCampo} disabled={guardando} /></div>
            </div>
            <div className="lp-acciones"><button type="button" className="lp-secundario" onClick={cerrarFormulario} disabled={guardando}>Cancelar</button><button type="submit" className="lp-primario" disabled={ocupado}>{guardando ? 'Guardando…' : 'Guardar período'}</button></div>
          </form>
        )}

        {confirmacion && (
          <section className="lp-confirmacion" aria-label="Confirmar activación">
            <h3>¿Activar {confirmacion.nombre}?</h3>
            <p>{activo ? `El período ${activo.nombre} quedará inactivo. ` : ''}El calendario público y Gemini pasarán a consultar el período seleccionado. Sus actividades anteriores no se eliminarán.</p>
            <div className="lp-acciones"><button type="button" className="lp-secundario" disabled={guardando} onClick={() => { setConfirmacion(null); setError('') }}>Cancelar</button><button type="button" className="lp-primario" disabled={ocupado} onClick={confirmarActivacion}>{guardando ? 'Activando…' : 'Confirmar activación'}</button></div>
          </section>
        )}

        {cargando ? <p className="lp-vacio" role="status">Cargando períodos…</p> : !disponible ? <p className="lp-vacio">No hay datos disponibles. Utiliza Actualizar para reintentar.</p> : !visibles.length ? <p className="lp-vacio">{periodos.length ? 'No se encontraron coincidencias.' : 'Todavía no hay períodos registrados.'}</p> : (
          <div className="lp-lista">
            {visibles.map(p => (
              <article className="lp-fila" key={p.id_periodo}>
                <div className="lp-identidad"><div className="lp-icono lp-dorado"><CalendarDays /></div><div><h3>{p.nombre}</h3><p>Inicio: {mostrarFecha(p.fecha_inicio)} · Fin: {mostrarFecha(p.fecha_fin)}</p></div></div>
                <span className={`lp-estado${p.activo ? ' lp-activo' : ''}`}>{p.activo ? 'Activo' : 'Inactivo'}</span>
                <div className="lp-acciones"><button type="button" className="lp-secundario" disabled={ocupado || !!formulario || !!confirmacion} onClick={() => abrirFormulario(p)}><Pencil />Editar</button>{!p.activo && <button type="button" className="lp-primario" disabled={ocupado || !!formulario || !!confirmacion} onClick={() => solicitarActivacion(p)}>Activar</button>}</div>
              </article>
            ))}
          </div>
        )}
        {disponible && <p className="lp-pie">{visibles.length} de {periodos.length} períodos registrados</p>}
      </section>
    </div>
  )
}

export default PeriodosAdmin
