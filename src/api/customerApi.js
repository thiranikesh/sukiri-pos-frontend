import axiosClient from '@/api/axiosClient'

export const customerApi = {
  search: (params) => axiosClient.get('/customers', { params }).then((r) => r.data),
  get: (id) => axiosClient.get(`/customers/${id}`).then((r) => r.data),
  orders: (id, params) => axiosClient.get(`/customers/${id}/orders`, { params }).then((r) => r.data),
  create: (payload) => axiosClient.post('/customers', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/customers/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/customers/${id}`).then((r) => r.data),
}
