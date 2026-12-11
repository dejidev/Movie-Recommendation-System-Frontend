import { api } from '../lib/api'
import type { MoviesPage } from '../types/api'

export type MyList = 'watchlist' | 'watched'

/** My watchlist or watched films, newest first. Each movie carries my `me` status. */
export async function getMyList(list: MyList, page = 1, limit = 24) {
  const { data } = await api.get<MoviesPage>(`/me/${list}`, { params: { page, limit } })
  return data
}
