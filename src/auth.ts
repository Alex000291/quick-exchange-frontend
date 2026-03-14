const BASE = 'http://localhost:3001'

export interface AuthUser {
  id: string
  username: string
  email: string
}

// In-memory access token (lost on page refresh → restored via /auth/refresh)
let _token: string | null = null

export const getToken  = () => _token
export const setToken  = (t: string | null) => { _token = t }

export function authHeader(): HeadersInit {
  return _token ? { Authorization: `Bearer ${_token}` } : {}
}

export async function tryRestoreSession(): Promise<AuthUser | null> {
  try {
    const res = await fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
    if (!res.ok) return null
    const data = await res.json() as { accessToken: string }
    setToken(data.accessToken)
    const me = await fetch(`${BASE}/auth/me`, {
      headers: authHeader(),
      credentials: 'include',
    })
    if (!me.ok) return null
    return (await me.json()) as AuthUser
  } catch {
    return null
  }
}

export async function apiRegister(username: string, email: string, password: string): Promise<AuthUser> {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, email, password }),
  })
  const data = await res.json() as { ok?: boolean; user?: AuthUser; error?: string }
  if (!res.ok) throw new Error(data.error ?? 'registration failed')
  return data.user!
}

export async function apiLogin(email: string, password: string): Promise<{ user: AuthUser; accessToken: string }> {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json() as { ok?: boolean; user?: AuthUser; accessToken?: string; error?: string }
  if (!res.ok) throw new Error(data.error ?? 'login failed')
  return { user: data.user!, accessToken: data.accessToken! }
}

export async function apiLogout(): Promise<void> {
  await fetch(`${BASE}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  })
  setToken(null)
}
