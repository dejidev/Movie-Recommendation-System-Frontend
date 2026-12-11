import { ErrorScenePage } from './ErrorScenePage'

export default function ForbiddenPage() {
  return (
    <ErrorScenePage
      code="403"
      title="Private screening."
      description="This room is for admins only. If you think you should have access, ask an admin to update your role."
    />
  )
}
