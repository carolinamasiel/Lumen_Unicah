
const BASE_URL = '/api/actividades'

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

// Listar actividades de un período académico
export function obtenerActividades(token, idPeriodo) {
  return realizarSolicitud(
    token,
    `?id_periodo=${encodeURIComponent(idPeriodo)}`
  )
}

// Consultar una actividad
export function obtenerActividadPorId(token, id) {
  return realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}`
  )
}

// Crear una actividad
export function crearActividad(token, datos) {
  return realizarSolicitud(
    token,
    '',
    'POST',
    datos
  )
}

// Actualizar una actividad
export function actualizarActividad(token, id, datos) {
  return realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}`,
    'PUT',
    datos
  )
}

// Cancelar una actividad
export function cancelarActividad(token, id) {
  return realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}/cancelar`,
    'PATCH'
  )
}

export function importarActividades(token, datos) {
  return realizarSolicitud(token, '/importar', 'POST', datos)
}
