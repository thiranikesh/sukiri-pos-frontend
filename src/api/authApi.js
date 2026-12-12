import axiosClient from '@/api/axiosClient'

export const authApi = {
  login: (payload) => axiosClient.post('/auth/login', payload).then((r) => r.data),
  me: () => axiosClient.get('/auth/me').then((r) => r.data),
  changePassword: (payload) => axiosClient.post('/auth/change-password', payload).then((r) => r.data),
}
