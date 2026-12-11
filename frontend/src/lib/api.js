const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

/**
 * Small fetch wrapper that keeps the httpOnly session cookie flowing and
 * normalises the backend's `{ message }` error responses.
 */
export async function api(path, { method = 'GET', body, signal } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      credentials: 'include',
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Cannot reach the server. Is the backend running?', 0, null)
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  if (!response.ok) {
    throw new ApiError(data?.message || `Request failed (${response.status})`, response.status, data)
  }

  return data
}

export const authApi = {
  me: () => api('/api/auth/me'),
  login: (payload) => api('/api/auth/login', { method: 'POST', body: payload }),
  adminRegister: (payload) => api('/api/auth/admin-register', { method: 'POST', body: payload }),
  logout: () => api('/api/auth/logout', { method: 'POST' }),
}

export const accountApi = {
  list: () => api('/api/accounts/my-accounts'),
  create: (accountType, userId) =>
    api('/api/accounts/create', {
      method: 'POST',
      body: userId ? { accountType, userId } : { accountType },
    }),
  details: (id) => api(`/api/accounts/details/${id}`),
}

export const transactionApi = {
  forAccount: (accountNumber) => api(`/api/transactions/${accountNumber}`),
  transfer: (payload) => api('/api/transactions/transfer', { method: 'POST', body: payload }),
}

export const adminApi = {
  users: () => api('/api/admin/users'),
  accounts: (status = '') => api(`/api/admin/accounts${status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''}`),
  transactions: () => api('/api/admin/transactions'),
  accessAccount: (payload) => api('/api/admin/accounts/access', { method: 'POST', body: payload }),
  deleteUser: (id) => api(`/api/admin/users/${id}`, { method: 'DELETE' }),
  createCustomerAccount: (payload) =>
    api('/api/accounts/create-customer', { method: 'POST', body: payload }),
  deposit: (payload) => api('/api/admin/accounts/deposit', { method: 'POST', body: payload }),
  withdraw: (payload) => api('/api/admin/accounts/withdraw', { method: 'POST', body: payload }),
  toggleAccount: (id) => api(`/api/admin/accounts/${id}/status`, { method: 'PATCH' }),
}
