import axios from 'axios'
import Cookies from 'js-cookie'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'

export const api = axios.create({ baseURL: API_URL })

const unwrap = <T = any>(response: any): { data: T } => ({
  data: response?.data?.data ?? response?.data,
})

api.interceptors.request.use((config) => {
  const token = Cookies.get('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config || {}
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refreshToken = Cookies.get('refresh_token')
      if (!refreshToken) {
        window.location.href = '/login'
        return Promise.reject(error)
      }

      try {
        const response = await axios.post(`${API_URL}/auth/refresh`, { refreshToken })
        const tokens = response?.data?.data ?? response?.data
        Cookies.set('access_token', tokens.accessToken, { expires: 1 })
        Cookies.set('refresh_token', tokens.refreshToken, { expires: 7 })
        original.headers = original.headers || {}
        original.headers.Authorization = `Bearer ${tokens.accessToken}`
        return api(original)
      } catch {
        Cookies.remove('access_token')
        Cookies.remove('refresh_token')
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  },
)

export const authApi = {
  login: (payload: { email: string; password: string }) => api.post('/auth/login', payload).then(unwrap),
  logout: () => api.post('/auth/logout').then(unwrap),
  me: () => api.get('/auth/me').then(unwrap),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }).then(unwrap),
}

export const attendanceApi = {
  checkIn: (payload: any) => api.post('/attendance/check-in', payload).then(unwrap),
  checkOut: (payload: any) => api.post('/attendance/check-out', payload).then(unwrap),
  today: () => api.get('/attendance/today').then(unwrap),
  myHistory: (params?: Record<string, any>) => api.get('/attendance/my-history', { params }).then(unwrap),
  liveTracking: () => api.get('/attendance/live-tracking').then(unwrap),
}

export const dashboardApi = {
  overview: () => api.get('/dashboard/overview').then(unwrap),
  trend: (days = 14) => api.get('/dashboard/trend', { params: { days } }).then(unwrap),
  leaderboard: (month?: string) => api.get('/dashboard/leaderboard', { params: month ? { month } : {} }).then(unwrap),
}

export const leavesApi = {
  list: (params?: Record<string, any>) => api.get('/leaves', { params }).then(unwrap),
  myList: (params?: Record<string, any>) => api.get('/leaves/my', { params }).then(unwrap),
  create: (payload: any) => api.post('/leaves', payload).then(unwrap),
  approve: (id: string, note?: string) => api.patch(`/leaves/${id}/approve`, { note }).then(unwrap),
  reject: (id: string, note?: string) => api.patch(`/leaves/${id}/reject`, { note }).then(unwrap),
}

export const locationsApi = {
  checkRange: (lat: number, lng: number, accuracy?: number) =>
    api.get('/locations/check-range', { params: { lat, lng, accuracy } }).then(unwrap),
}

export default api
