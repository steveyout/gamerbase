import axios from 'axios'

function getApiBaseUrl() {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return 'https://api.gamerbase.co/api/v1'
    }
  }
  return (
    process.env.INTERNAL_API_URL ||
    (process.env.NEXT_PUBLIC_API_URL && !process.env.NEXT_PUBLIC_API_URL.includes('localhost')
      ? process.env.NEXT_PUBLIC_API_URL
      : 'http://127.0.0.1:3333/api/v1')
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
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      config.baseURL = 'https://api.gamerbase.co/api/v1'
    }
    const token =
      localStorage.getItem('gamerbase_token') ||
      sessionStorage.getItem('jwt_access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

export default api
