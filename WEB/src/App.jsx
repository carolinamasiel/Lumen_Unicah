import Admin from './pages/Admin/Admin'
import { useState, useEffect, useRef } from 'react'
import {
  MessageCircle,
  CalendarDays,
  Users,
  HeartHandshake,
  Church,
  ContactRound,
    Send,
  Plus,
  Menu,
  X
} from 'lucide-react'

import './App.css'
import ReactMarkdown from 'react-markdown'
import { enviarMensajeIA } from './api/chat.api'
import Grupos from './pages/Grupos/Grupos'
import Pastoral from './pages/Pastoral/Pastoral'
import Contactos from './pages/Contactos/Contactos'
import Bienestar from './pages/Bienestar/Bienestar'
import Calendario from './pages/Calendario/Calendario'
import SolicitudBeca from './pages/Bienestar/SolicitudBeca'

import DescargaDocumento from './components/DescargaDocumento'

const menu = [
  { nombre: 'Asistente', icono: MessageCircle },
  { nombre: 'Calendario', icono: CalendarDays },
  { nombre: 'Grupos y comunidades', icono: Users },
  { nombre: 'Bienestar', icono: HeartHandshake },
  { nombre: 'Pastoral', icono: Church },
  { nombre: 'Contactos', icono: ContactRound }
]

const mensajeInicial = {
  tipo: 'bot',
  texto: '¡Hola! 💛 Soy LUMEN, una luz que te acompaña.\n\nEstoy aquí para orientarte, ayudarte a descubrir nuestra comunidad universitaria y acercarte a los servicios de Bienestar y Pastoral.\n\n¿Cómo puedo acompañarte hoy?'
}

function App() {

  const [mostrarSolicitudBeca, setMostrarSolicitudBeca] = useState(false)
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false)
  const [seccion, setSeccion] = useState('Asistente')
  const [pregunta, setPregunta] = useState('')
  const [pensando, setPensando] = useState(false)
  const [respondiendo, setRespondiendo] = useState(false)
  const [acompanando, setAcompanando] = useState(false)
  const [saludando, setSaludando] = useState(true)
  const [mensajes, setMensajes] = useState([
    mensajeInicial
  ])

  const mensajesRef = useRef(null)

useEffect(() => {
  if (!saludando) return

  const tiempoSaludo = setTimeout(() => {
    setSaludando(false)
  }, 3000)

  return () => clearTimeout(tiempoSaludo)
}, [saludando])

  // DESPLAZAMIENTO AUTOMÁTICO DEL CHAT

  useEffect(() => {
    const contenedor = mensajesRef.current

    if (contenedor) {
      contenedor.scrollTop = contenedor.scrollHeight
    }
  }, [mensajes, seccion])

  // NUEVA CONVERSACIÓN

const nuevaConversacion = () => {
  setMensajes([mensajeInicial])
  setPregunta('')
  setSeccion('Asistente')
  setSaludando(true)
}

  // ENVIAR MENSAJE


const enviarMensaje = async (texto) => {
  const mensaje = texto.trim()
const historial = mensajes
  .slice(1)
  .slice(-6)
  .map(item => ({
    role: item.tipo === 'usuario' ? 'user' : 'model',
    text: item.texto
  }))
  if (
    !mensaje ||
    pensando ||
    respondiendo ||
    acompanando
  ) return

  const textoNormalizado = mensaje
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  const necesitaApoyo = [
    'necesito apoyo',
    'necesito hablar',
    'consejeria',
    'me siento triste',
    'me siento solo',
    'me siento sola',
    'orientacion espiritual',
    'acompanamiento',
    'hablar con alguien',
    'hablar con un sacerdote'
  ].some(frase => textoNormalizado.includes(frase))
  // SOLICITUD DE BECA: mostrar opciones dentro del chat
  
const preguntaSobreFormulario =
  /\b(formulario|formularios|reg-ps\.?206)\b/.test(textoNormalizado)

const accionSobreBeca =
  /\b(solicitar|solicito|solicitud|tramitar|tramite|llenar|llenarlo|rellenar|descargar|descarga|preparar|preparo)\b/.test(
    textoNormalizado
  )

const esSolicitudBeca =
  preguntaSobreFormulario ||
  (
    /\bbecas?\b/.test(textoNormalizado) &&
    accionSobreBeca
  )


  if (esSolicitudBeca) {
    setMensajes(anteriores => [
      ...anteriores,
      {
        tipo: 'usuario',
        texto: mensaje
      },
      
{
  tipo: 'bot',
  texto:
    '¡Claro! 💙💛 Te explicaré cómo preparar tu solicitud de beca en UNICAH.\n\n' +
    '**Pasos para preparar tu solicitud:**\n\n' +
    '1. **Conoce las becas disponibles.** Revisa los beneficios y requisitos de cada modalidad para identificar cuál corresponde a tu situación.\n\n' +
    '2. **Prepara el formulario REG-PS.206.** Puedes descargarlo vacío para llenarlo por tu cuenta o completarlo directamente con LUMEN.\n\n' +
    '3. **Reúne los documentos de respaldo.** Los requisitos dependen del tipo de beca que selecciones. LUMEN puede orientarte sobre los documentos que debes preparar.\n\n' +
    '4. **Revisa y firma tu solicitud.** Comprueba que la información sea correcta y completa las firmas correspondientes.\n\n' +
    '5. **Entrega tu expediente a Bienestar Universitario.** Presenta el formulario y sus documentos de respaldo siguiendo las indicaciones de Bienestar y de la Lic. Julissa.\n\n' +
    '**Importante:** descargar o llenar el formulario en LUMEN **no significa que ya lo enviaste** ni que Bienestar lo recibió.\n\n' +
    '**¿Cómo deseas preparar tu formulario?** Elige una de estas dos opciones:',
  opcionesBeca: true,
  formularioAbierto: false
}

    ])

    setPregunta('')
    return
  }
  // Mostrar el mensaje del estudiante
  setMensajes(anteriores => [
    ...anteriores,
    {
      tipo: 'usuario',
      texto: mensaje
    }
  ])

  setPregunta('')
  setPensando(true)

  try {
    // Consultar Gemini a través de Express
    const respuesta = await enviarMensajeIA(mensaje, historial)

    // Mostrar la respuesta real
    setMensajes(anteriores => [
      ...anteriores,
      {
        tipo: 'bot',
        texto: respuesta
      }
    ])

    setPensando(false)

    // Activar la animación correspondiente
    if (necesitaApoyo) {
      setAcompanando(true)

      setTimeout(() => {
        setAcompanando(false)
      }, 5000)
    } else {
      setRespondiendo(true)

      setTimeout(() => {
        setRespondiendo(false)
      }, 3000)
    }

  } catch (error) {
    console.error('Error al consultar Gemini:', error)

    setPensando(false)

    setMensajes(anteriores => [
      ...anteriores,
      {
        tipo: 'bot',
        texto:
          'Lo siento 💛 No pude obtener una respuesta ' +
          'en este momento. Intenta nuevamente.'
      }
    ])
  }
}



  return (
    <div className="app">

      {/* MENÚ LATERAL */}

      <aside className="sidebar">

        <div className="marca">
          <img
            src="/mascotas/lumen_01.png"
            alt="Mascota LUMEN"
            className="mascota-marca"
          />

          <div>
            <h1>LUMEN</h1>
            <span>UNICAH</span>
          </div>
        </div>

        <p className="subtitulo">
          Bienestar y Pastoral Universitaria
        </p>

        
<div className="menu-movil-barra">
  <span>Menú de navegación</span>

  <button
    type="button"
    className="menu-movil-boton"
    onClick={() => setMenuMovilAbierto(abierto => !abierto)}
    aria-label={menuMovilAbierto ? 'Cerrar menú' : 'Abrir menú'}
    aria-expanded={menuMovilAbierto}
    aria-controls="menu-lumen"
  >
    {menuMovilAbierto ? <X size={23} /> : <Menu size={23} />}
  </button>
</div>

<nav
  id="menu-lumen"
  className={`menu ${menuMovilAbierto ? 'menu-abierto' : ''}`}
>
  {menu.map(({ nombre, icono: Icono }) => (
    <button
      key={nombre}
      type="button"
      className={seccion === nombre ? 'activo' : ''}
      onClick={() => {
        setSeccion(nombre)
        setMenuMovilAbierto(false)
      }}
    >
      <Icono size={20} />
      {nombre}
    </button>
  ))}
</nav>


        <div className="sidebar-footer">
          <span>✦</span>
          <p>Una luz que te acompaña.</p>

          <small>
            Fe · Amor · Servicio
          </small>
        </div>

      </aside>

      {/* CONTENIDO PRINCIPAL */}

      <main className="contenido">

        {/* LOGOTIPO INSTITUCIONAL */}

        <div className="barra-institucional">

          <img
            src="/logos/unicah.png"
            alt="Universidad Católica de Honduras"
            className="logo-unicah"
          />

          
<div className="acciones-superiores">

  <div className="identificacion">
    <span>Bienestar y Pastoral</span>
    <small>Prototipo académico</small>
  </div>

  {seccion === 'Asistente' && (
    <button
      className="nueva-conversacion"
      onClick={nuevaConversacion}
      type="button"
      disabled={pensando || respondiendo || acompanando}
    >
      <Plus size={17} />
      Nueva conversación
    </button>
  )}

</div>


        </div>

        
        {/* ASISTENTE */}

        {seccion === 'Asistente' ? (

          <section className="chat">

           

            {/* MENSAJES */}

            <div
              className="mensajes"
              ref={mensajesRef}
              aria-live="polite"
            >

              {mensajes.map((mensaje, indice) => (

                <div
                  key={indice}
                  className={`fila-mensaje ${mensaje.tipo}`}
                >

                  {mensaje.tipo === 'bot' && (
                    <img
                      src="/mascotas/lumen_03.png"
                      alt="LUMEN"
                      className="avatar-mensaje"
                    />
                  )}

                  
<div className={`mensaje ${mensaje.tipo}`}>
  {mensaje.tipo === 'bot' ? (
    <div className={mensaje.opcionesBeca ? 'mensaje-beca-pasos' : ''}>
  <ReactMarkdown
  components={{
    a: ({ href, children }) => {
      const coincidencia = href?.match(
        /^\/api\/documentos\/([a-z0-9-]+)\/descargar$/
      )

      if (coincidencia) {
        return (
          <DescargaDocumento
            clave={coincidencia[1]}
            className="enlace-descarga-beca"
          >
            📄 {children}
          </DescargaDocumento>
        )
      }

      return <a href={href}>{children}</a>
    }
  }}
>
  {mensaje.texto}
</ReactMarkdown>
</div>
    ) : (
    mensaje.texto
  )}

  {mensaje.opcionesBeca && (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        marginTop: '16px'
      }}
    >
      <DescargaDocumento
  className="enlace-descarga-beca"
  style={{
    display: 'block',
    textAlign: 'center'
  }}
>
  📄 Descargar formulario vacío
</DescargaDocumento>
     <button
  type="button"
  className="bienestar-boton-becas"
  onClick={() => setMostrarSolicitudBeca(true)}
>
  ✍️ Llenar con LUMEN
</button>

     
    </div>
  )}
</div>


                </div>

              ))}

            </div>

            {/* PREGUNTAS RÁPIDAS */}

            {mensajes.length === 1 && (

              <div className="preguntas-rapidas">

                <button
                  onClick={() =>
                    enviarMensaje('¿Qué actividades hay?')
                  }
                >
                  <CalendarDays size={16} />
                  Ver actividades
                </button>

                <button
                  onClick={() =>
                    enviarMensaje('¿Qué grupos existen?')
                  }
                >
                  <Users size={16} />
                  Conocer grupos
                </button>

                <button
                  onClick={() =>
                    enviarMensaje('Necesito acompañamiento')
                  }
                >
                  <HeartHandshake size={16} />
                  Necesito apoyo
                </button>

                <button
                  onClick={() =>
                    enviarMensaje('¿Qué ofrece Pastoral?')
                  }
                >
                  <Church size={16} />
                  Conocer Pastoral
                </button>
<button
  type="button"
  onClick={() =>
    enviarMensaje(
      'Quiero solicitar una beca. Dame el formulario REG-PS.206 y explícame cómo llenarlo paso a paso.'
    )
  }
>
  <HeartHandshake size={16} />
  Solicitar una beca
</button>
              </div>

            )}

            {/* CAMPO DE TEXTO */}

            <form
              className="entrada-chat"
              onSubmit={e => {
                e.preventDefault()
                enviarMensaje(pregunta)
              }}
            >

<img
  src={
    acompanando
      ? '/mascotas/lumen_acompanando.gif'
      : pensando
        ? '/mascotas/lumen_pensando.gif'
        : respondiendo
          ? '/mascotas/lumen_respondiendo.gif'
          : saludando
            ? '/mascotas/lumen_saludando.gif'
            : '/mascotas/lumen_sentado.gif'
  }
  alt=""
  className="mascota-sentada"
/>

              <input
                type="text"
                aria-label="Escribe tu pregunta"
                placeholder="¿En qué puedo acompañarte?"
                value={pregunta}
                onChange={e =>
                  setPregunta(e.target.value)
                }
              />

<button
  type="submit"
  aria-label="Enviar mensaje"
  disabled={!pregunta.trim() || pensando || respondiendo || acompanando}
>
  <Send size={21} />
</button>

            </form>

            <p className="aviso">
              LUMEN brinda orientación informativa.
              No sustituye la consejería ni la atención
              profesional. Evita compartir información
              personal sensible.
            </p>

          
          </section>

        
        ) : seccion === 'Grupos y comunidades' ? (

          <Grupos />

        
        ) : seccion === 'Pastoral' ? (

  <Pastoral
    onVerCalendario={() => setSeccion('Calendario')}
  />

          ) : seccion === 'Calendario' ? (

  <Calendario />

) : seccion === 'Bienestar' ? (

  <Bienestar />
        ) : seccion === 'Contactos' ? (

          <Contactos />

        ) : (



          <section className="panel">


            <h2>{seccion}</h2>

            <p>
              Próximamente encontrarás aquí información
              de {seccion.toLowerCase()}.
            </p>

            <span>Sección en desarrollo</span>

          </section>

        )}

        <footer className="pie">
          LUMEN UNICAH · Bienestar y Pastoral
          · Prototipo académico
               </footer>

      </main>

      {mostrarSolicitudBeca && (
        <div
          className="solicitud-modal-fondo"
          onClick={() => setMostrarSolicitudBeca(false)}
        >
          <div
            className="solicitud-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Preparar solicitud de beca"
            onClick={e => e.stopPropagation()}
          >
            <div className="solicitud-modal-encabezado">
              <div>
                <h3>Preparar solicitud de beca</h3>
                <p>
                  Completa el formulario en tu navegador.
                  No envíes información personal al chat.
                </p>
              </div>

              <button
                type="button"
                className="solicitud-modal-cerrar"
                onClick={() => setMostrarSolicitudBeca(false)}
                aria-label="Cerrar formulario"
              >
                ✕
              </button>
            </div>

            <div className="solicitud-modal-contenido">
              <SolicitudBeca />
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default function Lumen() {
  const ruta = window.location.pathname.replace(/\/+$/, '')

  return ruta === '/admin'
    ? <Admin />
    : <App />
}