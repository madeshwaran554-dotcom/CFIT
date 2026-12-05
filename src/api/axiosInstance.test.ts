import axios, { type InternalAxiosRequestConfig } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axiosInstance } from './axiosInstance'

describe('Axios authentication interceptors', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('attaches the stored JWT to API requests', async () => {
    localStorage.setItem('cfit_token', 'signed.jwt.token')
    let authorization: string | undefined
    axiosInstance.defaults.adapter = async (config) => {
      const value = config.headers.get('Authorization')
      authorization = typeof value === 'string' ? value : undefined
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config }
    }

    await axiosInstance.get('/private')

    expect(authorization).toBe('Bearer signed.jwt.token')
  })

  it('clears the session and notifies auth state when the API returns 401', async () => {
    localStorage.setItem('cfit_token', 'expired.token')
    localStorage.setItem('cfit_user', '{"id":"cust-1"}')
    const onUnauthorized = vi.fn()
    window.addEventListener('cfit:unauthorized', onUnauthorized)
    axiosInstance.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      const response = { data: {}, status: 401, statusText: 'Unauthorized', headers: {}, config }
      throw new axios.AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response)
    }

    await expect(axiosInstance.get('/private')).rejects.toMatchObject({ response: { status: 401 } })

    expect(localStorage.getItem('cfit_token')).toBeNull()
    expect(localStorage.getItem('cfit_user')).toBeNull()
    expect(onUnauthorized).toHaveBeenCalledOnce()
    window.removeEventListener('cfit:unauthorized', onUnauthorized)
  })
})
