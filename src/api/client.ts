import axios, { AxiosError } from 'axios'
import type { ApiErrorBody } from '@/types/models'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach the bearer token from localStorage on every request.
// (The auth store is the single writer of this key — see stores/auth.ts.)
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('foolix_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Normalize the mock server's { message } error shape and handle 401s
// in one place so views never have to think about auth expiry.
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('foolix_token')
      localStorage.removeItem('foolix_user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }

    const message = error.response?.data?.message ?? 'Something went wrong. Please try again.'
    return Promise.reject(new Error(message))
  },
)
