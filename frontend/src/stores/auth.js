import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import http from '../api/http'

const TOKEN_KEY = 'minipos_token'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) ?? '')
  const user = ref(null)

  const isAuthenticated = computed(() => Boolean(token.value))

  function setSession(accessToken, profile = null) {
    token.value = accessToken
    if (accessToken) {
      localStorage.setItem(TOKEN_KEY, accessToken)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
    user.value = profile
  }

  async function login(email, password) {
    const { data } = await http.post('/login', { email, password })
    setSession(data.token, data.user ?? null)
    return data
  }

  async function register(payload) {
    const { data } = await http.post('/register', payload)
    setSession(data.token, data.user ?? null)
    return data
  }

  async function logout() {
    try {
      if (token.value) {
        await http.post('/logout')
      }
    } finally {
      setSession('', null)
    }
  }

  return {
    token,
    user,
    isAuthenticated,
    setSession,
    login,
    register,
    logout,
  }
})
