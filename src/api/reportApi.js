import axiosClient from '@/api/axiosClient'

const get = (path, params) => axiosClient.get(path, { params }).then((r) => r.data)

export const reportApi = {
  dashboard: () => get('/reports/dashboard'),
  revenue: (params) => get('/reports/revenue', params),
  itemSales: (params) => get('/reports/item-sales', params),
  discounts: (params) => get('/reports/discounts', params),
  lowStock: () => get('/reports/low-stock'),

  /** Downloads /reports/{name}/csv as a file named by the server's Content-Disposition. */
  downloadCsv: async (name, params) => {
    const response = await axiosClient.get(`/reports/${name}/csv`, { params, responseType: 'blob' })
    const disposition = response.headers['content-disposition'] ?? ''
    const filename = /filename="?([^";]+)"?/.exec(disposition)?.[1] ?? `${name}.csv`
    const url = URL.createObjectURL(response.data)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  },
}
