import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { axiosInstance } from '../api/axiosInstance'
import { AuthProvider } from './AuthContext'
import ProtectedRoute from '../routes/ProtectedRoute'
import { Login, Register } from '../pages/auth/AuthPages'

vi.mock('../api/axiosInstance', () => ({
  axiosInstance: {
    post: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const post = vi.mocked(axiosInstance.post)

function tokenFor(role: 'customer' | 'administrator') {
  const claims = btoa(JSON.stringify({ role, exp: Math.floor(Date.now() / 1000) + 3600 }))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  return `header.${claims}.signature`
}

function renderRoutes(initialPath: string, routes: React.ReactNode) {
  window.history.pushState({}, '', initialPath)
  return render(<AuthProvider><BrowserRouter><Routes>{routes}</Routes></BrowserRouter></AuthProvider>)
}

describe('backend authentication integration', () => {
  beforeEach(() => {
    localStorage.clear()
    post.mockReset()
  })

  afterEach(() => cleanup())

  it('registers a customer without exposing a role selector or sending a role', async () => {
    const token = tokenFor('customer')
    post.mockResolvedValue({
      data: {
        token,
        user: { id: 'cust-1', name: 'Alex Morgan', email: 'alex@example.com', role: 'customer', status: 'Active', registeredAt: '2026-12-04' },
      },
    })
    renderRoutes('/register', <>
      <Route path="/register" element={<Register/>}/>
      <Route path="/customer" element={<p>Customer home</p>}/>
    </>)

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Alex Morgan' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alex@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secure-password' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'secure-password' } })
    expect(screen.queryByLabelText('Account role')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await screen.findByText('Customer home')
    expect(post).toHaveBeenCalledWith('/auth/register', {
      name: 'Alex Morgan',
      email: 'alex@example.com',
      password: 'secure-password',
    })
    expect(localStorage.getItem('cfit_token')).toBe(token)
  })

  it('routes according to the authenticated backend role, not the email text', async () => {
    post.mockResolvedValue({
      data: {
        token: tokenFor('administrator'),
        user: { id: 'admin-1', name: 'Site Admin', email: 'ops@example.com', role: 'administrator', status: 'Active', registeredAt: '2026-12-04' },
      },
    })
    renderRoutes('/login', <>
      <Route path="/login" element={<Login/>}/>
      <Route path="/admin" element={<p>Administrator home</p>}/>
      <Route path="/customer" element={<p>Customer home</p>}/>
    </>)

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ops@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secure-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await screen.findByText('Administrator home')
    expect(post).toHaveBeenCalledWith('/auth/login', { email: 'ops@example.com', password: 'secure-password' })
  })

  it('shows backend authentication failures without creating a local session', async () => {
    post.mockRejectedValue(new Error('Invalid email or password'))
    renderRoutes('/login', <Route path="/login" element={<Login/>}/>)

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alex@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'bad-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect((await screen.findByRole('alert')).textContent).toContain('Invalid email or password')
    expect(localStorage.getItem('cfit_token')).toBeNull()
  })

  it('blocks protected routes when there is no authenticated session', async () => {
    renderRoutes('/customer', <>
      <Route path="/customer" element={<ProtectedRoute role="customer"/>}>
        <Route index element={<p>Customer dashboard</p>}/>
      </Route>
      <Route path="/login" element={<p>Sign in required</p>}/>
    </>)

    await waitFor(() => expect(screen.getByText('Sign in required')).not.toBeNull())
    expect(screen.queryByText('Customer dashboard')).toBeNull()
  })
})
