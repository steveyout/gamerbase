import axios from 'axios'

export function getAuthToken(): string {
  if (typeof window === 'undefined') return ''
  return (
    localStorage.getItem('gamerbase_token') ||
    sessionStorage.getItem('jwt_access_token') ||
    localStorage.getItem('accessToken') ||
    ''
  )
}

function getApiBaseUrl() {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname
    if (host === '157.173.125.157') {
      return 'http://157.173.125.157:3333/api/v1'
    }
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return 'https://api.gamerbase.co/api/v1'
    }
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
  }
  return (
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:3333/api/v1'
  )
}

export const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Dynamically ensure public domain baseURL & attach access token if present
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname
    if (host === '157.173.125.157') {
      config.baseURL = 'http://157.173.125.157:3333/api/v1'
    } else if (host && host !== 'localhost' && host !== '127.0.0.1') {
      config.baseURL = 'https://api.gamerbase.co/api/v1'
    } else if (!config.baseURL || config.baseURL.includes('127.0.0.1')) {
      config.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
    }
    const token = getAuthToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

export default api
