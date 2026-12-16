import { useEffect, useRef, useState } from 'react'

import {
  Sun,
  LayoutDashboard,
  CalendarDays,
  CalendarRange,
  Clock,
  Users,
  HeartHandshake,
  Church,
  GraduationCap,
  ContactRound,
  FileText,
  Settings,
  LogOut,
  ArrowRight,
  Menu,
  X,
  RefreshCw,
  Info,
  ArrowLeft
} from 'lucide-react'

import './PanelAdmin.css'

import PeriodosAdmin from './PeriodosAdmin'
import ActividadesAdmin from './ActividadesAdmin'
import ActividadesSemanalesAdmin from './ActividadesSemanalesAdmin'
import GruposAdmin from './GruposAdmin'
import BienestarAdmin from './BienestarAdmin'
import PastoralAdmin from './PastoralAdmin'
import BecasAdmin from './BecasAdmin'
import ContactosAdmin from './ContactosAdmin'
import DocumentosAdmin from './DocumentosAdmin'

const modulos = [
  { nombre: 'Inicio', Icono: LayoutDashboard },
  { nombre: 'Calendario', Icono: CalendarDays },
  { nombre: 'Actividades semanales', Icono: Clock },
  { nombre: 'Períodos académicos', Icono: CalendarRange },
  { nombre: 'Grupos y comunidades', Icono: Users },
  { nombre: 'Bienestar', Icono: HeartHandshake },
  { nombre: 'Pastoral', Icono: Church },
  { nombre: 'Becas', Icono: GraduationCap },
  { nombre: 'Contactos', Icono: ContactRound },
  { nombre: 'Documentos', Icono: FileText }
]

const accesos = [
  {
    nombre: 'Calendario',
    texto: 'Administrar actividades registradas',
    Icono: CalendarDays
  },
  {
    nombre: 'Actividades semanales',
    texto: 'Gestionar horarios y responsables',
    Icono: Clock
  },
  {
    nombre: 'Períodos académicos',
    texto: 'Crear, editar y activar períodos',
    Icono: CalendarRange
  },
  {
    nombre: 'Documentos',
    texto: 'Módulo pendiente de implementación',
    Icono: FileText
  }
]

const meses = [
  'ENE', 'FEB', 'MAR', 'ABR',
  'MAY', 'JUN', 'JUL', 'AGO',
  'SEP', 'OCT', 'NOV', 'DIC'
]

function fechaHonduras() {

  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date())

  const valor = tipo =>
    partes.find(p => p.type === tipo)?.value

  return `${valor('year')}-${valor('month')}-${valor('day')}`
}

function ListaAgenda({ actividades }) {

  if (!actividades.length) {
    return (
      <p className="empty">
        No hay próximas actividades registradas en el período activo.
      </p>
    )
  }

  return actividades.map((actividad, i) => (

    <article
      className="event"
      key={
        actividad.id_actividad ??
        `${actividad.fecha}-${actividad.titulo}-${i}`
      }
    >

      <div className="date">

        <b>{actividad.fecha.slice(8, 10)}</b>

        <small>
          {meses[Number(actividad.fecha.slice(5, 7)) - 1]}
        </small>

      </div>

      <div className="eventname">

        <strong>{actividad.titulo}</strong>

        <small>
          {actividad.hora || 'Por confirmar'}
          {' · '}
          {actividad.lugar || 'Por confirmar'}
        </small>

      </div>

      <span className="status">
        {actividad.estado || 'programada'}
      </span>

    </article>

  ))
}

function PanelAdmin({ sesion, cerrarSesion }) {

  const [pagina, setPagina] = useState('Inicio')
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [recarga, setRecarga] = useState(0)

  const botonMenu = useRef(null)
  const botonCerrar = useRef(null)

  const nombre = sesion.usuario.nombre

  // Consultar información general del calendario

  useEffect(() => {

    const control = new AbortController()

    async function cargar() {

      setCargando(true)
      setError('')

      try {

        const respuesta = await fetch('/api/calendario', {
          signal: control.signal,
          cache: 'no-store'
        })

        if (!respuesta.ok) {
          throw new Error('No se pudo consultar el calendario.')
        }

        const resultado = await respuesta.json()

        if (
          !Array.isArray(resultado.actividades) ||
          !Array.isArray(resultado.actividadesSemanales)
        ) {
          throw new Error(
            'La respuesta del calendario no tiene el formato esperado.'
          )
        }

        if (!control.signal.aborted) {
          setDatos(resultado)
        }

      } catch (e) {

        if (!control.signal.aborted) {
          setDatos(null)
          setError(e.message)
        }

      } finally {

        if (!control.signal.aborted) {
          setCargando(false)
        }

      }
    }

    cargar()

    return () => control.abort()

  }, [recarga])

  // Menú adaptable a dispositivos móviles

  useEffect(() => {

    if (!menuAbierto) return

    botonCerrar.current?.focus()

    const cerrarConEscape = e => {

      if (e.key === 'Escape') {

        setMenuAbierto(false)

        requestAnimationFrame(() =>
          botonMenu.current?.focus()
        )
      }
    }

    const media = window.matchMedia('(min-width: 851px)')

    const ajustar = e => {

      if (e.matches) {
        setMenuAbierto(false)
      }
    }

    document.addEventListener(
      'keydown',
      cerrarConEscape
    )

    media.addEventListener('change', ajustar)

    return () => {

      document.removeEventListener(
        'keydown',
        cerrarConEscape
      )

      media.removeEventListener('change', ajustar)
    }

  }, [menuAbierto])

  function cerrarMenu() {

    setMenuAbierto(false)

    requestAnimationFrame(() =>
      botonMenu.current?.focus()
    )
  }

  function navegar(destino) {

    setPagina(destino)

    if (menuAbierto) {
      cerrarMenu()
    }
  }

  const actividades = datos?.actividades ?? []
  const semanales = datos?.actividadesSemanales ?? []

  const hoy = fechaHonduras()

  const proximas = actividades
    .filter(a =>
      typeof a.fecha === 'string' &&
      a.fecha >= hoy &&
      !['cancelada', 'realizada'].includes(a.estado)
    )
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(0, 4)

  const resumen = [
    {
      titulo: 'Actividades registradas',
      valor: datos ? actividades.length : '—',
      Icono: CalendarDays
    },
    {
      titulo: 'Actividades semanales',
      valor: datos ? semanales.length : '—',
      Icono: Clock
    },
    {
      titulo: 'Período académico activo',
      valor: datos?.periodo || '—',
      Icono: CalendarRange
    }
  ]

  return (

    <div
      className={`lumen-dashboard${menuAbierto ? ' open' : ''}`}
    >

      {/* Fondo del menú móvil */}

      <button
        type="button"
        className="backdrop"
        aria-label="Cerrar menú"
        tabIndex={-1}
        onClick={cerrarMenu}
      />

      {/* Menú lateral */}

      <aside
        id="lumen-admin-menu"
        aria-label="Menú administrativo"
      >

        <div className="brand">

          <div className="brandmark">
            <Sun />
          </div>

          <div>
            <strong>LUMEN</strong>
            <small>U N I C A H</small>
          </div>

          <button
            ref={botonCerrar}
            type="button"
            className="mobile sideclose"
            aria-label="Cerrar menú"
            onClick={cerrarMenu}
          >
            <X />
          </button>

        </div>

        <div className="navlabel">
          GENERAL
        </div>

        <nav aria-label="Módulos">

          {modulos.map(({ nombre: n, Icono }) => (

            <button
              type="button"
              key={n}
              className={`navitem${pagina === n ? ' active' : ''}`}
              aria-current={
                pagina === n ? 'page' : undefined
              }
              onClick={() => navegar(n)}
            >

              <Icono />
              {n}

            </button>

          ))}

        </nav>

        <div className="sidebottom">

          <button
            type="button"
            className={`navitem${pagina === 'Configuración' ? ' active' : ''}`}
            aria-current={
              pagina === 'Configuración'
                ? 'page'
                : undefined
            }
            onClick={() => navegar('Configuración')}
          >

            <Settings />
            Configuración

          </button>

          <button
            type="button"
            className="navitem"
            onClick={cerrarSesion}
          >

            <LogOut />
            Cerrar sesión

          </button>

          <p className="sidecaption">

            Campus Santiago Apóstol

            <br />

            Bienestar y Pastoral Universitaria

          </p>

        </div>

      </aside>

      {/* Área principal */}

      <div
        className="workspace"
        inert={menuAbierto ? true : undefined}
      >

        <header className="topbar">

          <button
            ref={botonMenu}
            type="button"
            className="mobile"
            aria-label="Abrir menú"
            aria-expanded={menuAbierto}
            aria-controls="lumen-admin-menu"
            onClick={() => setMenuAbierto(true)}
          >

            <Menu />

          </button>

          <div>

            <h2>Panel administrativo</h2>

            <div className="crumb">
              General / {pagina}
            </div>

          </div>

          <div className="spacer" />

          <div className="profile">

            <div
              className="avatar"
              aria-hidden="true"
            >

              {nombre.charAt(0).toUpperCase()}

            </div>

            <div>

              <b>{nombre}</b>

              <small>Administrador</small>

            </div>

          </div>

        </header>

        <main className="main">

          <div className="data-toolbar">

            <span role="status">

              {cargando
                ? 'Consultando datos…'
                : error
                  ? 'Datos no disponibles'
                  : 'Calendario conectado'}

            </span>

            <button
              type="button"
              className="linkbtn"
              disabled={cargando}
              onClick={() => setRecarga(v => v + 1)}
            >

              <RefreshCw />
              Actualizar datos

            </button>

          </div>

          {error && (

            <p
              className="data-error"
              role="alert"
            >

              {error}
              {' Comprueba la conexión con la API.'}

            </p>

          )}

          {/* PÁGINA DE INICIO */}

          {pagina === 'Inicio' ? (

            <section>

              <div className="welcome">

                <div className="welcome-copy">

                  <div className="overline">
                    BIENESTAR Y PASTORAL · UNICAH
                  </div>

                  <h1>
                    ¡Bienvenido, {nombre}!
                  </h1>

                  <p>
                    Una luz que acompaña. Gestiona desde aquí
                    las actividades y la información de nuestra
                    comunidad universitaria.
                  </p>

                  <button
                    type="button"
                    className="goldbtn"
                    onClick={() => navegar('Calendario')}
                  >

                    <CalendarDays />

                    Consultar calendario

                    <ArrowRight />

                  </button>

                </div>

                <picture className="mascot-wrap">

                  <source
                    media="(prefers-reduced-motion: reduce)"
                    srcSet="/mascotas/lumen_01.png"
                  />

                  <img
                    alt="Mascota de LUMEN"
                    className="mascot"
                    src="/mascotas/lumen_sentado.gif"
                  />

                </picture>

              </div>

              <div className="sectionhead">

                <h2>Resumen institucional</h2>

                <small>Período activo</small>

              </div>

              <div className="metrics">

                {resumen.map(({ titulo, valor, Icono }) => (

                  <article
                    className="metric"
                    key={titulo}
                  >

                    <div className="metricicon">

                      <Icono />

                    </div>

                    <div>

                      <strong>{valor}</strong>

                      <p>{titulo}</p>

                    </div>

                  </article>

                ))}

              </div>

              <div className="columns">

                <section className="panel">

                  <div className="panelhead">

                    <h2>Próximas actividades</h2>

                    <button
                      type="button"
                      className="linkbtn"
                      onClick={() => navegar('Calendario')}
                    >

                      Ver calendario
                      <ArrowRight />

                    </button>

                  </div>

                  {cargando ? (

                    <p className="empty">
                      Cargando agenda…
                    </p>

                  ) : datos ? (

                    <ListaAgenda actividades={proximas} />

                  ) : (

                    <p className="empty">
                      Agenda no disponible.
                    </p>

                  )}

                </section>

                <section className="panel">

                  <div className="panelhead">

                    <h2>Accesos rápidos</h2>

                  </div>

                  <div className="quick">

                    {accesos.map(({ nombre: n, texto, Icono }) => (

                      <button
                        type="button"
                        key={n}
                        onClick={() => navegar(n)}
                      >

                        <Icono />

                        <span>

                          <b>{n}</b>

                          <small>{texto}</small>

                        </span>

                        <ArrowRight />

                      </button>

                    ))}

                  </div>

                </section>

              </div>

              <p className="bottomnote">

                <Info />

                Gestiona la programación y los períodos
                académicos desde sus respectivos módulos.

              </p>

            </section>

          ) : (

            /* MÓDULOS ADMINISTRATIVOS */

            <section className="modulepage">

              <h1>{pagina}</h1>

              <p className="intro">

                {pagina === 'Calendario'
                  ? 'Administra las actividades del calendario institucional.'
                  : pagina === 'Actividades semanales'
                    ? 'Gestiona los horarios y las actividades recurrentes.'
                    : pagina === 'Períodos académicos'
                      ? 'Organiza los períodos académicos y selecciona la programación vigente.'
                      : 'Área de administración de LUMEN.'}

              </p>

              {/* CALENDARIO */}

              {pagina === 'Calendario' ? (

                <ActividadesAdmin
                  token={sesion.token}
                  alCambiar={() => setRecarga(v => v + 1)}
                />

              ) : pagina === 'Actividades semanales' ? (

                /* ACTIVIDADES SEMANALES */

                <ActividadesSemanalesAdmin
                  token={sesion.token}
                  alCambiar={() => setRecarga(v => v + 1)}
                />

              ) : pagina === 'Períodos académicos' ? (

                /* PERÍODOS ACADÉMICOS */

                <PeriodosAdmin
                  token={sesion.token}
                  alCambiar={() => setRecarga(v => v + 1)}
                />

            ) : pagina === 'Grupos y comunidades' ? (

  <GruposAdmin token={sesion.token} />

) : pagina === 'Pastoral' ? (

  <PastoralAdmin token={sesion.token} />

) : pagina === 'Contactos' ? (

  <ContactosAdmin token={sesion.token} />


) : pagina === 'Documentos' ? (

  <DocumentosAdmin token={sesion.token} />

) : pagina === 'Bienestar' ? (
  <BienestarAdmin token={sesion.token} />

) : pagina === 'Becas' ? (

  <BecasAdmin token={sesion.token} />

) : pagina === 'Configuración' ? (

                /* CONFIGURACIÓN */

                <div className="panel">

                  <h2>Cuenta administrativa</h2>

                  <p>{nombre}</p>

                  <p>{sesion.usuario.correo}</p>

                  <p>Rol: {sesion.usuario.rol}</p>

                  <p className="empty">

                    La edición de usuarios y configuraciones
                    se habilitará posteriormente.

                  </p>

                </div>

              ) : (

                /* MÓDULOS PENDIENTES */

                <div className="panel moduleempty">

                  <img
                    src="/mascotas/lumen_01.png"
                    alt=""
                  />

                  <h3>Módulo pendiente</h3>

                  <p>
                    Esta sección aún no permite crear,
                    editar ni eliminar información.
                  </p>

                </div>

              )}

              <button
                type="button"
                className="linkbtn return-home"
                onClick={() => navegar('Inicio')}
              >

                <ArrowLeft />
                Volver al inicio

              </button>

            </section>

          )}

        </main>

      </div>

    </div>

  )
}

export default PanelAdmin