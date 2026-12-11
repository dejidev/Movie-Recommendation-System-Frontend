import { ErrorScenePage } from './ErrorScenePage'

export default function NotFoundPage() {
  return (
    <ErrorScenePage
      code="404"
      title="This reel’s gone missing."
      description="The page you’re looking for was cut in the edit, or never made it to the cinema. Try the lobby, or search for a film."
    />
  )
}
