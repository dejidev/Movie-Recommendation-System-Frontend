import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData, type QueryClient } from '@tanstack/react-query'
import {
  deleteComment,
  editComment,
  getComment,
  getMovieComments,
  getReplies,
  postComment,
  setLiked,
  type NewComment,
} from '../api/comments'
import type { Comment, CommentSort, CommentsPage, Movie } from '../types/api'
import { movieKey } from './useMovie'

export const commentKeys = {
  movie: (movieId: string) => ['comments', 'movie', movieId] as const,
  list: (movieId: string, sort: CommentSort) => ['comments', 'movie', movieId, sort] as const,
  replies: (id: string) => ['comments', 'replies', id] as const,
  one: (id: string) => ['comments', 'one', id] as const,
}

const PAGE_SIZE = 10

const nextPage = (last: CommentsPage) => (last.pagination.page < last.pagination.totalPages ? last.pagination.page + 1 : undefined)

/** Pages flattened, without the duplicates that appear when new comments shift the pages. */
export function flattenComments(data: InfiniteData<CommentsPage> | undefined) {
  const seen = new Set<string>()
  const out: Comment[] = []
  for (const page of data?.pages ?? []) {
    for (const c of page.comments) {
      if (!seen.has(c.id)) {
        seen.add(c.id)
        out.push(c)
      }
    }
  }
  return out
}

export function useMovieComments(movieId: string, sort: CommentSort) {
  return useInfiniteQuery({
    queryKey: commentKeys.list(movieId, sort),
    queryFn: ({ pageParam }) => getMovieComments(movieId, sort, pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    staleTime: 30_000,
  })
}

export function useReplies(commentId: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: commentKeys.replies(commentId),
    queryFn: ({ pageParam }) => getReplies(commentId, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled,
    staleTime: 30_000,
  })
}

export function useComment(id: string | null) {
  return useQuery({
    queryKey: commentKeys.one(id ?? ''),
    queryFn: () => getComment(id!),
    enabled: !!id,
    retry: false,
  })
}

/** Apply a change to a comment wherever it's cached: lists, reply threads and single lookups. */
function patchComment(queryClient: QueryClient, id: string, change: (c: Comment) => Comment) {
  queryClient.setQueriesData<unknown>({ queryKey: ['comments'] }, (data: unknown) => {
    if (!data || typeof data !== 'object') return data
    if ('pages' in data) {
      const inf = data as InfiniteData<CommentsPage>
      return { ...inf, pages: inf.pages.map((p) => ({ ...p, comments: p.comments.map((c) => (c.id === id ? change(c) : c)) })) }
    }
    const one = data as Comment
    return one.id === id ? change(one) : one
  })
}

function bumpMovieComments(queryClient: QueryClient, movieId: string, by: number) {
  queryClient.setQueryData<Movie>(movieKey(movieId), (m) =>
    m?.stats ? { ...m, stats: { ...m.stats, comments: Math.max(0, m.stats.comments + by) } } : m,
  )
}

/** Post a comment or a reply. The new comment appears right away in the right place. */
export function usePostComment(movieId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: NewComment) => postComment(movieId, body),
    onSuccess: (comment) => {
      if (comment.parentId) {
        // A reply: add it to the end of its thread and count it on the parent.
        queryClient.setQueryData<InfiniteData<CommentsPage>>(commentKeys.replies(comment.parentId), (data) => {
          if (!data) return data
          const pages = [...data.pages]
          const last = pages[pages.length - 1]
          pages[pages.length - 1] = { ...last, comments: [...last.comments, comment] }
          return { ...data, pages }
        })
        patchComment(queryClient, comment.parentId, (c) => ({ ...c, replyCount: c.replyCount + 1 }))
      } else {
        queryClient.setQueryData<InfiniteData<CommentsPage>>(commentKeys.list(movieId, 'newest'), (data) => {
          if (!data) return data
          const [first, ...rest] = data.pages
          return {
            ...data,
            pages: [{ ...first, comments: [comment, ...first.comments], pagination: { ...first.pagination, total: first.pagination.total + 1 } }, ...rest],
          }
        })
        void queryClient.invalidateQueries({ queryKey: commentKeys.list(movieId, 'top') })
      }
      bumpMovieComments(queryClient, movieId, 1)
      void queryClient.invalidateQueries({ queryKey: ['trending', 'here'] })
    },
  })
}

export function useEditComment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; text: string; isSpoiler: boolean }) => editComment(id, body),
    onSuccess: (comment) => patchComment(queryClient, comment.id, () => comment),
  })
}

/** Delete; a comment with replies stays as "[deleted]", so reload the threads from the server. */
export function useDeleteComment(movieId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (comment: Comment) => deleteComment(comment.id),
    onSuccess: (_, comment) => {
      if (comment.parentId) patchComment(queryClient, comment.parentId, (c) => ({ ...c, replyCount: Math.max(0, c.replyCount - 1) }))
      void queryClient.invalidateQueries({ queryKey: commentKeys.movie(movieId) })
      void queryClient.invalidateQueries({ queryKey: ['comments', 'replies'] })
      void queryClient.invalidateQueries({ queryKey: ['comments', 'one'] })
      void queryClient.invalidateQueries({ queryKey: movieKey(movieId) })
    },
  })
}

/** Like / unlike, shown instantly and corrected by the server's count. */
export function useLikeComment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, liked }: { id: string; liked: boolean }) => setLiked(id, liked),
    onMutate: ({ id, liked }) => {
      patchComment(queryClient, id, (c) => ({ ...c, likedByMe: liked, likes: Math.max(0, c.likes + (liked ? 1 : -1)) }))
    },
    onError: (_, { id, liked }) => {
      patchComment(queryClient, id, (c) => ({ ...c, likedByMe: !liked, likes: Math.max(0, c.likes + (liked ? -1 : 1)) }))
    },
    onSuccess: (res, { id }) => patchComment(queryClient, id, (c) => ({ ...c, ...res })),
  })
}
