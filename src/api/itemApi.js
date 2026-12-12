import axiosClient from '@/api/axiosClient'

export const itemApi = {
  list: (params) => axiosClient.get('/items', { params }).then((r) => r.data),
  get: (id) => axiosClient.get(`/items/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/items', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/items/${id}`, payload).then((r) => r.data),
  setAvailability: (id, available) =>
    axiosClient.patch(`/items/${id}/availability`, { available }).then((r) => r.data),
}
