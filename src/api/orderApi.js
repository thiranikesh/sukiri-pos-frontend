import axiosClient from '@/api/axiosClient'

export const orderApi = {
  search: (params) => axiosClient.get('/orders', { params }).then((r) => r.data),
  get: (id) => axiosClient.get(`/orders/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/orders', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/orders/${id}`, payload).then((r) => r.data),
  addLine: (id, payload) => axiosClient.post(`/orders/${id}/lines`, payload).then((r) => r.data),
  updateLine: (id, lineId, payload) => axiosClient.put(`/orders/${id}/lines/${lineId}`, payload).then((r) => r.data),
  removeLine: (id, lineId, reason) =>
    axiosClient.delete(`/orders/${id}/lines/${lineId}`, { params: { reason } }).then((r) => r.data),
  sendToKitchen: (id) => axiosClient.post(`/orders/${id}/kot`).then((r) => r.data),
  addPayments: (id, payments) => axiosClient.post(`/orders/${id}/payments`, { payments }).then((r) => r.data),
  cancel: (id, reason) => axiosClient.post(`/orders/${id}/cancel`, { reason }).then((r) => r.data),
  voidOrder: (id, reason) => axiosClient.post(`/orders/${id}/void`, { reason }).then((r) => r.data),
  getBill: (id) => axiosClient.get(`/orders/${id}/bill`).then((r) => r.data),
}
