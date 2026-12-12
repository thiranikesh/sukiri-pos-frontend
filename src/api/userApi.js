import axiosClient from '@/api/axiosClient'

export const userApi = {
  list: () => axiosClient.get('/users').then((r) => r.data),
  create: (payload) => axiosClient.post('/users', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/users/${id}`, payload).then((r) => r.data),
  resetPassword: (id, newPassword) =>
    axiosClient.post(`/users/${id}/reset-password`, { newPassword }).then((r) => r.data),
}
