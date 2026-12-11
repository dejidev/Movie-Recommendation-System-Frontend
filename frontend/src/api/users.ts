import { api } from '../lib/api'
import type { Role, User, UsersPage } from '../types/api'

export async function getUsers(params: { page: number; limit?: number; role?: Role }) {
  const { data } = await api.get<UsersPage>('/users', { params: { limit: 20, ...params } })
  return data
}

export async function changeRole(id: string, role: Role) {
  const { data } = await api.patch<{ message: string; user: User }>(`/users/${id}/role`, { role })
  return data
}

/** Also deletes their comments, likes and movie activity. */
export async function deleteUser(id: string) {
  const { data } = await api.delete<{ message: string }>(`/users/${id}`)
  return data
}
