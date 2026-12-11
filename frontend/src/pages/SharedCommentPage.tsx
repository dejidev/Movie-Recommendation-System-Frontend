import { Link, Navigate, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { MessagesSquare } from 'lucide-react'
import { useComment } from '../hooks/useComments'
import { getStatus } from '../lib/errors'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { Button, ErrorState } from '../components/ui'
import { ErrorScenePage } from './ErrorScenePage'

/** /comments/:id — finds the comment, then opens its film with the thread pinned and glowing. */
export default function SharedCommentPage() {
  const { id = '' } = useParams()
  const { data: comment, error, refetch } = useComment(id)
  useDocumentTitle('Shared comment')

  if (comment) {
    const params = new URLSearchParams(comment.parentId ? { comment: comment.parentId, reply: comment.id } : { comment: comment.id })
    return <Navigate replace to={`/movies/${comment.movieId}?${params}`} />
  }

  if (error) {
    const status = getStatus(error)
    if (status === 404 || status === 400) {
      return (
        <ErrorScenePage
          code="404 · Cut from the reel"
          title="This comment is gone"
          description="It may have been deleted, or the link is incomplete."
          actions={
            <Button asChild size="lg">
              <Link to="/movies">Browse films</Link>
            </Button>
          }
        />
      )
    }
    return (
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <ErrorState title="We couldn’t open that comment" onRetry={() => void refetch()} />
      </div>
    )
  }

  return (
    <div className="grid min-h-[60vh] place-items-center px-5">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center">
        <span className="relative grid size-16 place-items-center">
          <span className="absolute inset-0 animate-pulse-ring rounded-full border border-accent/40" />
          <MessagesSquare className="size-7 text-accent" />
        </span>
        <p className="mt-6 text-sm text-muted">Finding that comment…</p>
      </motion.div>
    </div>
  )
}
