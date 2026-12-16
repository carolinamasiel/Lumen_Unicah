
const BASE_URL = '/api/periodos'

async function realizarSolicitud(
  token,
  ruta = '',
  metodo = 'GET',
  datos
) {
  if (!token) {
    throw new Error('Debes iniciar sesión.')
  }

  const opciones = {
    method: metodo,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`
    }
  }

  if (datos !== undefined) {
    opciones.headers['Content-Type'] = 'application/json'
    opciones.body = JSON.stringify(datos)
  }

  const respuesta = await fetch(
    `${BASE_URL}${ruta}`,
    opciones
  )

  const resultado = await respuesta.json()
    .catch(() => null)

  if (!respuesta.ok || resultado?.estado !== 'ok') {
    const error = new Error(
      resultado?.mensaje ||
      'No fue posible completar la operación.'
    )

    error.status = respuesta.status
    error.errores = resultado?.errores || []

    throw error
  }

  return resultado.datos
}

// Obtener todos los períodos
export function obtenerPeriodos(token) {
  return realizarSolicitud(token)
}

// Obtener un período específico
export function obtenerPeriodoPorId(token, id) {
  return realizarSolicitud(token, `/${id}`)
}

// Crear un período académico
export function crearPeriodo(token, datos) {
  return realizarSolicitud(
    token,
    '',
    'POST',
    datos
  )
}

// Actualizar un período académico
export function actualizarPeriodo(token, id, datos) {
  return realizarSolicitud(
    token,
    `/${id}`,
    'PUT',
    datos
  )
}

// Activar un período académico
export function activarPeriodo(token, id) {
  return realizarSolicitud(
    token,
    `/${id}/activar`,
    'PATCH'
  )
}
