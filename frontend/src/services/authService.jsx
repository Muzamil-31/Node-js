import { api } from './api'

export function normalizeUser(payload) {
  const user = payload.user ?? payload.data
  const id = user?.id ?? user?._id
  if (!id || !['admin', 'user'].includes(user.role)) throw new Error('Invalid account response')
  return {
    id, name: user.name, email: user.email, role: user.role,
    ...(user.avatar && { avatar: user.avatar }),
  }
}

export function authService({ client, logout } = api) {
  return {
    async restore() {
      try {
        const response = await client.get('/auth/me', { protected: true })
        return normalizeUser(response.data)
      } catch (error) {
        if (error.response?.status === 401) return null
        throw error
      }
    },
    async login({ email, password }) {
      const response = await client.post('/auth/login', { email, password })
      return normalizeUser(response.data)
    },
    async register({ name, email, password }) {
      const response = await client.post('/auth/register', { name, email, password })
      return normalizeUser(response.data)
    },
    async forgot({ email }) {
      await client.post('/auth/forgotpassword', { email })
    },
    async reset({ code, password }) {
      const response = await client.put('/auth/resetpassword/' + encodeURIComponent(code), { password })
      return normalizeUser(response.data)
    },
    async getProfile() {
      const response = await client.get('/users/profile/me', { protected: true })
      return normalizeUser(response.data)
    },
    async updateProfile({ name, email }) {
      const response = await client.put('/users/profile/me', { name, email }, { protected: true })
      return normalizeUser(response.data)
    },
    async uploadAvatar(file, onProgress) {
      const formData = new FormData()
      formData.append('avatar', file)
      const response = await client.put('/users/avatar', formData, {
        protected: true,
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: onProgress,
      })
      return normalizeUser(response.data)
    },
    async updatePassword({ currentPassword, newPassword }) {
      const response = await client.put('/auth/updatepassword', { currentPassword, newPassword }, { protected: true })
      return normalizeUser(response.data)
    },
    logout,
  }
}

export const auth = authService()
