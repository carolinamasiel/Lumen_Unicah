import { useEffect, useRef, useState } from 'react'
import { GraduationCap, Plus, Pencil, Trash2, Power, RefreshCw } from 'lucide-react'
import {
  obtenerBecasAdmin,
  crearBeca,
  actualizarBeca,
  cambiarEstadoBeca
} from '../../api/becasAdmin.api'
import './ActividadesAdmin.css'

function ListaEditable({ titulo, elementos, onChange, disabled }) {
  return (
    <div className="la-panel">
      <div className="la-listado-titulo">
        <h3>{titulo}</h3>
        <button type="button" className="la-secundario"
          disabled={disabled || elementos.length >= 50}
          onClick={() => onChange([...elementos, ''])}>
          <Plus size={16} /> Agregar
        </button>
      </div>

      {elementos.map((elemento, indice) => (
        <div className="la-filtros" key={indice}>
          <textarea
            aria-label={`${titulo} ${indice + 1}`}
            value={elemento}
            rows={2}
            maxLength={2000}
            disabled={disabled}
            required
            onChange={e => onChange(
              elementos.map((v, i) => i === indice ? e.target.value : v)
            )}
          />
          <div className="la-opciones">
            <button type="button" className="la-cancelar"
              disabled={disabled || elementos.length === 1}
              onClick={() => onChange(elementos.filter((_, i) => i !== indice))}>
              <Trash2 size={15} /> Quitar
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function BecasAdmin({ token }) {
  const [becas, setBecas] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [estado, setEstado] = useState('todos')
  const [formulario, setFormulario] = useState(null)
  const [editando, setEditando] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [disponible, setDisponible] = useState(false)
  const [recarga, setRecarga] = useState(0)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const formularioRef = useRef(null)

  const ocupado = cargando || guardando
  const formularioAbierto = formulario !== null

  useEffect(() => {
    let vigente = true

    async function cargar() {
      setCargando(true)
      setDisponible(false)
      setError('')

      try {
        const datos = await obtenerBecasAdmin(token)

        if (!Array.isArray(datos)) {
          throw new Error('Respuesta de becas no válida.')
        }

        if (vigente) {
          setBecas(datos)
          setDisponible(true)
        }
      } catch (e) {
        if (vigente) {
          setBecas([])
          setError(e.message)
        }
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()
    return () => { vigente = false }
  }, [token, recarga])

  useEffect(() => {
    if (formularioAbierto) {
      formularioRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      })
    }
  }, [formularioAbierto, editando])

  const activas = becas.filter(b => b.activo)
  const inactivas = becas.filter(b => !b.activo)

  const visibles = becas.filter(beca => {
    const coincideBusqueda = [
      beca.nombre, beca.descripcion,
      ...beca.beneficios, ...beca.requisitos
    ].some(v => String(v ?? '').toLowerCase().includes(busqueda.trim().toLowerCase()))

    const coincideEstado =
      estado === 'todos' ||
      (estado === 'activas' && beca.activo) ||
      (estado === 'inactivas' && !beca.activo)

    return coincideBusqueda && coincideEstado
  })

  function abrirFormulario(beca = null) {
    setError('')
    setMensaje('')
    setEditando(beca?.id ?? null)

    setFormulario(beca ? {
      nombre: beca.nombre,
      descripcion: beca.descripcion,
      beneficios: [...beca.beneficios],
      requisitos: [...beca.requisitos]
    } : {
      nombre: '',
      descripcion: '',
      beneficios: [''],
      requisitos: ['']
    })
  }

  function cambiarCampo(e) {
    const { name, value } = e.target
    setFormulario(anterior => ({ ...anterior, [name]: value }))
  }

  function cambiarLista(campo, elementos) {
    setFormulario(anterior => ({ ...anterior, [campo]: elementos }))
  }

  function cerrarFormulario() {
    setFormulario(null)
    setEditando(null)
    setError('')
  }

  async function guardar(e) {
    e.preventDefault()

    if (ocupado || !formulario || !disponible) return

    setError('')
    setMensaje('')

    const datos = {
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim(),
      beneficios: formulario.beneficios.map(v => v.trim()),
      requisitos: formulario.requisitos.map(v => v.trim())
    }

    if (
      datos.nombre.length < 3 ||
      datos.descripcion.length < 3 ||
      datos.beneficios.some(v => !v) ||
      datos.requisitos.some(v => !v)
    ) {
      setError('Completa todos los campos.')
      return
    }

    setGuardando(true)

    try {
      if (editando === null) {
        await crearBeca(token, datos)
        setMensaje('Beca registrada correctamente.')
      } else {
        await actualizarBeca(token, editando, datos)
        setMensaje('Beca actualizada correctamente.')
      }

      setFormulario(null)
      setEditando(null)
      setRecarga(v => v + 1)
    } catch (e) {
      setError(e.errores?.[0]?.mensaje || e.message)
    } finally {
      setGuardando(false)
    }
  }

  async function cambiarEstado(beca) {
    if (ocupado || formularioAbierto) return

    const nuevoEstado = !beca.activo

    if (!window.confirm(
      `¿Deseas ${nuevoEstado ? 'activar' : 'desactivar'} "${beca.nombre}"?`
    )) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {
      await cambiarEstadoBeca(token, beca.id, nuevoEstado)

      setMensaje(nuevoEstado
        ? 'Beca activada correctamente.'
        : 'Beca desactivada correctamente.')

      setRecarga(v => v + 1)
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <section className="lumen-actividades">

      <header className="la-encabezado">
        <div>
          <h2>Programas de becas</h2>
          <p>Administra los beneficios y requisitos de las becas.</p>
        </div>
        <button type="button" className="la-primario"
          disabled={ocupado || !disponible || formularioAbierto}
          onClick={() => abrirFormulario()}>
          <Plus size={18} /> Nueva beca
        </button>
      </header>

      <div className="la-resumen">
        <div className="la-metrica">
          <span>Programas registrados</span>
          <strong>{becas.length}</strong>
        </div>
        <div className="la-metrica">
          <span>Programas activos</span>
          <strong>{activas.length}</strong>
        </div>
        <div className="la-metrica">
          <span>Programas inactivos</span>
          <strong>{inactivas.length}</strong>
        </div>
      </div>

      <div className="la-periodo">
        Confirma la vigencia, beneficios y requisitos con Bienestar antes de publicar cambios.
      </div>

      {error && <div className="la-mensaje la-error" role="alert">{error}</div>}
      {mensaje && <div className="la-mensaje la-exito" role="status">{mensaje}</div>}

      {formulario && (
        <div className="la-panel" ref={formularioRef}>
          <h3>{editando === null ? 'Registrar beca' : 'Editar beca'}</h3>

          <form className="la-formulario" onSubmit={guardar}>
            <label>
              Nombre del programa
              <input name="nombre" value={formulario.nombre}
                onChange={cambiarCampo} minLength={3}
                maxLength={250} disabled={guardando} required />
            </label>

            <label>
              Descripción
              <textarea name="descripcion" value={formulario.descripcion}
                onChange={cambiarCampo} minLength={3}
                maxLength={5000} disabled={guardando} required />
            </label>

            <ListaEditable
              titulo="Beneficios"
              elementos={formulario.beneficios}
              onChange={v => cambiarLista('beneficios', v)}
              disabled={guardando}
            />

            <ListaEditable
              titulo="Requisitos"
              elementos={formulario.requisitos}
              onChange={v => cambiarLista('requisitos', v)}
              disabled={guardando}
            />

            <div className="la-acciones">
              <button type="button" className="la-secundario"
                disabled={guardando} onClick={cerrarFormulario}>
                Cancelar
              </button>

              <button type="submit" className="la-primario" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar programa'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="la-panel">

        <div className="la-listado-titulo">
          <div>
            <h3>Programas registrados</h3>
            <p>{visibles.length} de {becas.length} becas</p>
          </div>

          <button type="button" className="la-secundario"
            disabled={ocupado || formularioAbierto}
            onClick={() => setRecarga(v => v + 1)}>
            <RefreshCw size={15} /> Actualizar
          </button>
        </div>

        <div className="la-filtros">
          <input type="search" aria-label="Buscar becas"
            placeholder="Buscar beca, beneficio o requisito..."
            value={busqueda} onChange={e => setBusqueda(e.target.value)} />

          <select aria-label="Filtrar por estado"
            value={estado} onChange={e => setEstado(e.target.value)}>
            <option value="todos">Todos los estados</option>
            <option value="activas">Activas</option>
            <option value="inactivas">Inactivas</option>
          </select>
        </div>

        {cargando ? (
          <p className="la-vacio">Cargando becas...</p>
        ) : !visibles.length ? (
          <p className="la-vacio">No se encontraron programas.</p>
        ) : (
          <div className="la-listado">
            {visibles.map(beca => (

              <article className="la-actividad" key={beca.id}>

                <div className="la-fecha">
                  <GraduationCap size={25} />
                </div>

                <div className="la-informacion">
                  <h3>{beca.nombre}</h3>
                  <p>{beca.descripcion}</p>

                  <div className="la-detalles">
                    <span>{beca.beneficios.length} beneficios</span>
                    <span>{beca.requisitos.length} requisitos</span>
                  </div>

                  <details>
                    <summary>Ver beneficios y requisitos</summary>

                    <h4>Beneficios</h4>
                    <ul style={{ paddingLeft: '20px' }}>
                      {beca.beneficios.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>

                    <h4>Requisitos</h4>
                    <ul style={{ paddingLeft: '20px' }}>
                      {beca.requisitos.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </details>
                </div>

                <div className="la-opciones">

                  <span className={`la-estado ${beca.activo ? 'confirmada' : 'realizada'}`}>
                    {beca.activo ? 'Activa' : 'Inactiva'}
                  </span>

                  <button type="button" className="la-secundario"
                    disabled={ocupado || formularioAbierto}
                    onClick={() => abrirFormulario(beca)}>
                    <Pencil size={15} /> Editar
                  </button>

                  <button type="button"
                    className={beca.activo ? 'la-cancelar' : 'la-secundario'}
                    disabled={ocupado || formularioAbierto}
                    onClick={() => cambiarEstado(beca)}>
                    <Power size={15} />
                    {beca.activo ? 'Desactivar' : 'Activar'}
                  </button>

                </div>

              </article>

            ))}
          </div>
        )}

      </div>

    </section>
  )
}

export default BecasAdmin
