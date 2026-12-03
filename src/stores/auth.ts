import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { UserRole } from '@/types/models'
import { loginApi } from '@/api/auth'

export interface AuthUser {
  id: number
  username: string
  email?: string
  role: UserRole
}

const TOKEN_KEY = 'deskmind_token'
const USER_KEY = 'deskmind_user'

function loadStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem(TOKEN_KEY) || '')
  const userInfo = ref<AuthUser | null>(loadStoredUser())

  const isAuthenticated = computed(() => Boolean(token.value))

  async function login(username: string, password: string) {
    const res = await loginApi({ username, password })
    token.value = res.accessToken
    userInfo.value = res.user
    localStorage.setItem(TOKEN_KEY, res.accessToken)
    localStorage.setItem(USER_KEY, JSON.stringify(res.user))
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  return { token, userInfo, isAuthenticated, login, logout }
})