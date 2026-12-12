import axiosClient from '@/api/axiosClient'

export const ingredientApi = {
  list: (params) => axiosClient.get('/ingredients', { params }).then((r) => r.data),
  get: (id) => axiosClient.get(`/ingredients/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/ingredients', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/ingredients/${id}`, payload).then((r) => r.data),
  recordMovement: (id, payload) => axiosClient.post(`/ingredients/${id}/movements`, payload).then((r) => r.data),
  movements: (id, params) => axiosClient.get(`/ingredients/${id}/movements`, { params }).then((r) => r.data),
  lowStockCount: () => axiosClient.get('/ingredients/low-stock-count').then((r) => r.data.count),
}
