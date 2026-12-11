import { api } from '../lib/api'
import type { CastMember, Movie, MovieQuery, MoviesPage, MyStatus, MyStatusResponse, WhereToWatch } from '../types/api'

export async function getMovies(query: MovieQuery = {}) {
  const { data } = await api.get<MoviesPage>('/movies', { params: query })
  return data
}

export async function getGenres() {
  const { data } = await api.get<{ genres: string[] }>('/movies/genres')
  return data.genres
}

export async function getMovie(id: string) {
  const { data } = await api.get<{ movie: Movie }>(`/movies/${encodeURIComponent(id)}`)
  return data.movie
}

export async function getCast(id: string) {
  const { data } = await api.get<{ cast: CastMember[] }>(`/movies/${encodeURIComponent(id)}/cast`)
  return data.cast
}

export async function getWhereToWatch(id: string, country: string) {
  const { data } = await api.get<WhereToWatch>(`/movies/${encodeURIComponent(id)}/where-to-watch`, { params: { country } })
  return data
}

/** Send only what changed; the server applies its rules and returns the resulting status and counts. */
export async function updateMyStatus(id: string, body: Partial<MyStatus>) {
  const { data } = await api.put<MyStatusResponse>(`/movies/${encodeURIComponent(id)}/me`, body)
  return data
}
