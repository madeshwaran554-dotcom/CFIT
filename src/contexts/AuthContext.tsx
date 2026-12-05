import { useEffect, useState, type ReactNode } from 'react'
import { axiosInstance } from '../api/axiosInstance'
import { AuthContext } from './authContextValue'
import type { Role, User } from '../types/models'

interface AuthSession {
  token: string
  user: User
}

function roleFromToken(token: string): Role | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as {
      role?: unknown
      exp?: unknown
    }
    if (typeof claims.exp === 'number' && claims.exp * 1000 <= Date.now()) return null
    return claims.role === 'customer' || claims.role === 'administrator' ? claims.role : null
  } catch {
    return null
  }
}

function readStoredSession(): User | null {
  try {
    const token = localStorage.getItem('cfit_token')
    const raw = localStorage.getItem('cfit_user')
    if (!token || !raw) return null
    const tokenRole = roleFromToken(token)
    if (!tokenRole) return null
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return null
    const candidate = value as Partial<User>
    if (
      typeof candidate.id !== 'string' ||
      typeof candidate.name !== 'string' ||
      typeof candidate.email !== 'string' ||
      (candidate.status !== 'Active' && candidate.status !== 'Inactive') ||
      typeof candidate.registeredAt !== 'string'
    ) return null
    return { ...candidate, role: tokenRole } as User
  } catch {
    localStorage.removeItem('cfit_token')
    localStorage.removeItem('cfit_user')
    return null
  }
}

function normalizeSession(value: unknown): AuthSession {
  if (typeof value !== 'object' || value === null || !('token' in value) || !('user' in value)) {
    throw new Error('The server returned an invalid session.')
  }
  const { token, user } = value
  if (typeof token !== 'string' || typeof user !== 'object' || user === null) {
    throw new Error('The server returned an invalid session.')
  }
  const account = user as Partial<User>
  if (
    typeof account.id !== 'string' ||
    typeof account.name !== 'string' ||
    typeof account.email !== 'string' ||
    (account.role !== 'customer' && account.role !== 'administrator') ||
    (account.status !== 'Active' && account.status !== 'Inactive') ||
    typeof account.registeredAt !== 'string'
  ) throw new Error('The server returned an invalid user.')
  const tokenRole = roleFromToken(token)
  if (!tokenRole || tokenRole !== account.role) throw new Error('The server returned an invalid authentication token.')
  return { token, user: account as User }
}

function persistSession(session: AuthSession | null): void {
  if (session) {
    localStorage.setItem('cfit_token', session.token)
    localStorage.setItem('cfit_user', JSON.stringify(session.user))
  } else {
    localStorage.removeItem('cfit_token')
    localStorage.removeItem('cfit_user')
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readStoredSession)

  useEffect(() => {
    if (!user && (localStorage.getItem('cfit_token') || localStorage.getItem('cfit_user'))) {
      persistSession(null)
    }
    const clearSession = () => {
      persistSession(null)
      setUser(null)
    }
    window.addEventListener('cfit:unauthorized', clearSession)
    return () => window.removeEventListener('cfit:unauthorized', clearSession)
  }, [user])

  const authenticate = async (path: '/auth/login' | '/auth/register', payload: object) => {
    const response = await axiosInstance.post<unknown>(path, payload)
    const session = normalizeSession(response.data)
    persistSession(session)
    setUser(session.user)
    return session.user
  }

  const login = (email: string, password: string) =>
    authenticate('/auth/login', { email, password })

  const register = (data: { name: string; email: string; password: string }) =>
    authenticate('/auth/register', data)

  const logout = () => {
    persistSession(null)
    setUser(null)
  }

  const refreshUser = (updated: User) => {
    if (!user) return
    const session = { token: localStorage.getItem('cfit_token') || '', user: updated }
    if (session.token) persistSession(session)
    setUser(updated)
  }

  return <AuthContext.Provider value={{ user, login, register, refreshUser, logout }}>{children}</AuthContext.Provider>
}
