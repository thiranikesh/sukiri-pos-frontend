import axios from 'axios'
import { toast } from 'sonner'
import { storage } from '@/lib/storage'

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

axiosClient.interceptors.request.use((config) => {
  const token = storage.getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const isLoginCall = error.config?.url?.includes('/auth/login')

    if (status === 401 && !isLoginCall) {
      // Token missing, expired or user deactivated: back to the login page.
      storage.clear()
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login?expired=1')
      }
      error.handled = true
    } else if (status === 403) {
      toast.error(error.response?.data?.message || 'You do not have permission')
      error.handled = true
    } else if (!error.response) {
      toast.error(error.code === 'ECONNABORTED' ? 'The server took too long to respond' : 'Cannot reach server')
      error.handled = true
    }
    return Promise.reject(error)
  },
)

export default axiosClient
