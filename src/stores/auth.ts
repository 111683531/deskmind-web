import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { UserRole } from '@/types/models'

export interface AuthUser {
  id: number
  username: string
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
    await new Promise((resolve) => setTimeout(resolve, 300))
    if (!username || !password) {
      throw new Error('请输入账号和密码')
    }

    const mockRole: UserRole = username === 'admin' ? 'admin' : 'agent'
    const mockToken = `mock-jwt-${Date.now()}`
    const mockUser: AuthUser = { id: 1, username, role: mockRole }

    token.value = mockToken
    userInfo.value = mockUser
    localStorage.setItem(TOKEN_KEY, mockToken)
    localStorage.setItem(USER_KEY, JSON.stringify(mockUser))
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  return { token, userInfo, isAuthenticated, login, logout }
})