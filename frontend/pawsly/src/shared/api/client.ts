const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
const ACCESS_TOKEN_KEY = 'pawsly-access-token'
const REFRESH_TOKEN_KEY = 'pawsly-refresh-token'

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

function getErrorMessage(payload: unknown) {
  if (typeof payload === 'string') return payload
  if (payload && typeof payload === 'object' && 'detail' in payload) {
    const detail = (payload as { detail: unknown }).detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) return detail.map(item => typeof item === 'object' && item && 'msg' in item ? String(item.msg) : String(item)).join(', ')
  }
  return 'Не удалось выполнить запрос. Попробуйте ещё раз.'
}

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)
  if (!refreshToken) return false
  const response = await fetch(`${API_URL}/auth/refresh?refresh_token=${encodeURIComponent(refreshToken)}`, { method: 'POST' })
  if (!response.ok) return false
  const tokens = await response.json() as { access_token: string; refresh_token: string }
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token)
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token)
  return true
}

export async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  const token = localStorage.getItem(ACCESS_TOKEN_KEY)
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError('Не удалось связаться с сервером. Проверьте, запущен ли backend.', 0)
  }

  if (response.status === 401 && retry) {
    if (await refreshAccessToken()) return api<T>(path, init, false)
    clearTokens()
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    throw new ApiError(getErrorMessage(payload), response.status)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export function saveTokens(tokens: { access_token: string; refresh_token: string }) {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token)
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token)
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem(ACCESS_TOKEN_KEY))
}
