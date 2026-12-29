async function request(method: string, url: string, data?: unknown) {
  const token = sessionStorage.getItem('token')
  const response = await fetch(url, {
    method,
    mode: 'same-origin',
    headers: {
      ...(data === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: token } : {})
    },
    body: JSON.stringify(data)
  })
  if (response.status === 409) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.message ?? 'Данные изменились. Обновите страницу.')
  }
  if (!response.ok) throw new Error('HTTP ' + response.status)
  const text = await response.text()
  return { data: text ? JSON.parse(text) : null, status: response.status }
}

export default {
  get: (url: string) => request('GET', url),
  post: (url: string, body: unknown) => request('POST', url, body),
  put: (url: string, body: unknown) => request('PUT', url, body),
  patch: (url: string, body?: unknown) => request('PATCH', url, body),
  delete: (url: string, options: { data: unknown }) => request('DELETE', url, options.data)
}
