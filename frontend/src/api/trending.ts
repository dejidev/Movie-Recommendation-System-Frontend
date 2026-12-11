import { api } from '../lib/api'
import type { MostRecommended, MoviesPage, TrendingHere, TrendingWorldwide } from '../types/api'

export type TrendingWindow = 'day' | 'week'

export async function getTrendingWorldwide(window: TrendingWindow = 'week', page = 1) {
  const { data } = await api.get<TrendingWorldwide>('/trending/worldwide', { params: { window, page } })
  return data
}

/** What this community has been doing with films lately. Can be empty on a quiet week. */
export async function getTrendingHere(days = 7, limit = 20) {
  const { data } = await api.get<TrendingHere>('/trending/here', { params: { days, limit } })
  return data
}

/** Ranked by Wilson score, so 95 👍 of 100 beats 1 of 1. Empty until films have `minVotes` votes. */
export async function getMostRecommended(minVotes = 3, limit = 20) {
  const { data } = await api.get<MostRecommended>('/movies/most-recommended', { params: { minVotes, limit } })
  return data
}

export async function getPopular(page = 1) {
  const { data } = await api.get<MoviesPage>('/movies/popular', { params: { page } })
  return data
}
