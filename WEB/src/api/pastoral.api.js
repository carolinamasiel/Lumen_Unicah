export async function obtenerPastoral(signal) {

  const respuesta = await fetch('/api/pastoral', {
    signal,
    cache: 'no-store'
  })

  const resultado = await respuesta.json()
    .catch(() => null)

  if (
    !respuesta.ok ||
    resultado?.estado !== 'ok' ||
    !resultado.pastoral
  ) {
    throw new Error(
      resultado?.mensaje ||
      'No fue posible consultar Pastoral.'
    )
  }

  return resultado.pastoral
}