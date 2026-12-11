import { api } from '../lib/api'
import type { Comment, CommentSort, CommentsPage, LikeResponse } from '../types/api'

export type NewComment = { text: string; isSpoiler?: boolean; parentId?: string | null }

export async function getMovieComments(movieId: string, sort: CommentSort, page: number, limit = 10) {
  const { data } = await api.get<CommentsPage>(`/movies/${encodeURIComponent(movieId)}/comments`, { params: { sort, page, limit } })
  return data
}

export async function getReplies(commentId: string, page: number, limit = 20) {
  const { data } = await api.get<CommentsPage>(`/comments/${commentId}/replies`, { params: { page, limit } })
  return data
}

export async function getComment(id: string) {
  const { data } = await api.get<{ comment: Comment }>(`/comments/${encodeURIComponent(id)}`)
  return data.comment
}

/** A comment, or a reply when parentId is set (a reply to a reply joins the same thread). */
export async function postComment(movieId: string, body: NewComment) {
  const { data } = await api.post<{ comment: Comment }>(`/movies/${encodeURIComponent(movieId)}/comments`, body)
  return data.comment
}

export async function editComment(id: string, body: { text?: string; isSpoiler?: boolean }) {
  const { data } = await api.patch<{ comment: Comment }>(`/comments/${id}`, body)
  return data.comment
}

export async function deleteComment(id: string) {
  const { data } = await api.delete<{ message: string }>(`/comments/${id}`)
  return data
}

export async function setLiked(id: string, liked: boolean) {
  const { data } = liked ? await api.post<LikeResponse>(`/comments/${id}/like`) : await api.delete<LikeResponse>(`/comments/${id}/like`)
  return data
}
