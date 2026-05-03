import axios from 'axios'

const http = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('minipos_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('minipos_token')
      const { useAuthStore } = await import('../stores/auth.js')
      useAuthStore().setSession('', null)
      const { default: router } = await import('../router/index.js')
      if (router.currentRoute.value.name !== 'login') {
        await router.replace({ name: 'login' })
      }
    }
    return Promise.reject(error)
  }
)

export default http
