import axiosClient from '@/api/axiosClient'

export const categoryApi = {
  list: (params) => axiosClient.get('/categories', { params }).then((r) => r.data),
  create: (payload) => axiosClient.post('/categories', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/categories/${id}`, payload).then((r) => r.data),
}
