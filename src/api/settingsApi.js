import axiosClient from '@/api/axiosClient'

export const settingsApi = {
  get: () => axiosClient.get('/settings').then((r) => r.data),
  update: (payload) => axiosClient.put('/settings', payload).then((r) => r.data),
}
