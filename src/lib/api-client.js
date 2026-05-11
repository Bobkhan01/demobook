import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const apiClient = axios.create({
  baseURL: API_BASE,
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authAPI = {
  register: (data) => apiClient.post('/register', data),
  login: (data) => apiClient.post('/login', data),
  me: () => apiClient.get('/me'),
}

export const propertyAPI = {
  getAll: (params) => apiClient.get('/properties', { params }),
  get: (id) => apiClient.get(`/properties/${id}`),
  create: (data) => apiClient.post('/properties', data),
  search: (params) => apiClient.get('/properties', { params }),
  getByHost: (hostId) => apiClient.get('/properties', { params: { host_id: hostId } }),
}

export const bookingAPI = {
  create: (data) => apiClient.post('/bookings', data),
  get: (id) => apiClient.get(`/bookings/${id}`),
  getMy: () => apiClient.get('/my/bookings'),
  getHost: () => apiClient.get('/host/bookings'),
  updateStatus: (id, status) => apiClient.put(`/bookings/${id}/status`, { status }),
}

export const reviewAPI = {
  getByProperty: (propertyId) => apiClient.get(`/properties/${propertyId}/reviews`),
  create: (propertyId, data) => apiClient.post(`/properties/${propertyId}/reviews`, data),
}

export const messageAPI = {
  send: (data) => apiClient.post('/messages', data),
  getMy: () => apiClient.get('/my/messages'),
}

export const favoriteAPI = {
  add: (propertyId) => apiClient.post('/favorites', { property_id: propertyId }),
  remove: (propertyId) => apiClient.delete(`/favorites/${propertyId}`),
  getMy: () => apiClient.get('/my/favorites'),
}

export const paymentAPI = {
  createIntent: (bookingId) => apiClient.post('/payments/create-intent', { booking_id: bookingId }),
  confirm: (data) => apiClient.post('/payments/confirm', data),
}

export const notificationAPI = {
  getAll: () => apiClient.get('/notifications'),
  markRead: (id) => apiClient.put(`/notifications/${id}/read`),
  markAllRead: () => apiClient.put('/notifications/mark-all-read'),
}

export const adminAPI = {
  getProperties: () => apiClient.get('/admin/properties'),
  updateProperty: (id, data) => apiClient.put(`/admin/properties/${id}`, data),
  deleteProperty: (id) => apiClient.delete(`/admin/properties/${id}`),
  getUsers: () => apiClient.get('/admin/users'),
  getBookings: () => apiClient.get('/admin/bookings'),
  getMessages: () => apiClient.get('/admin/messages'),
  getReviews: () => apiClient.get('/admin/reviews'),
}

export default apiClient