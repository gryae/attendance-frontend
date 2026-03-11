import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import Cookies from 'js-cookie'
import { authApi } from '@/lib/api'

interface User {
  id: string
  email: string
  fullName: string
  role: string
  employeeId: string
  companyId: string
  department?: string
  position?: string
  avatarUrl?: string
  shift?: any
  company?: any
}

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isLoading: boolean
  setAuth: (user: User, token: string, refreshToken: string) => void
  setUser: (user: User) => void
  login: (email: string, password: string) => Promise<void>
  fetchMe: () => Promise<void>
  logout: () => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: Cookies.get('access_token') || null,
      refreshToken: Cookies.get('refresh_token') || null,
      isLoading: false,

      setAuth: (user, token, refreshToken) => {
        Cookies.set('access_token', token, { expires: 1 })
        Cookies.set('refresh_token', refreshToken, { expires: 7 })
        set({ user, token, refreshToken })
      },

      setUser: (user) => set({ user }),

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const { data } = await authApi.login({ email, password })
          const user = data?.user
          const tokens = data?.tokens
          if (!user || !tokens?.accessToken || !tokens?.refreshToken) {
            throw new Error('Invalid login response')
          }

          Cookies.set('access_token', tokens.accessToken, { expires: 1 })
          Cookies.set('refresh_token', tokens.refreshToken, { expires: 7 })
          set({
            user,
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            isLoading: false,
          })
        } catch (e) {
          set({ isLoading: false })
          throw e
        }
      },

      fetchMe: async () => {
        try {
          const { data } = await authApi.me()
          set({ user: data || null })
        } catch {
          set({ user: null })
        }
      },

      logout: () => {
        Cookies.remove('access_token')
        Cookies.remove('refresh_token')
        set({ user: null, token: null, refreshToken: null })
      },

      clearAuth: () => {
        Cookies.remove('access_token')
        Cookies.remove('refresh_token')
        set({ user: null, token: null, refreshToken: null })
      },
    }),
    {
      name: 'auth-store',
      partialize: (s) => ({
        user: s.user,
        token: s.token,
        refreshToken: s.refreshToken,
      }),
    },
  ),
)
