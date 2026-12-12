import axiosClient from '@/api/axiosClient'

export const tableApi = {
  list: (params) => axiosClient.get('/tables', { params }).then((r) => r.data),
  create: (payload) => axiosClient.post('/tables', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/tables/${id}`, payload).then((r) => r.data),
}
