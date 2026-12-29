import { useProgressError } from '../progressStore'
import './progress-notice.css'

export function ProgressNotice() {
  const error = useProgressError()
  return error ? (
    <p className="progress-notice" role="alert">
      {error}
    </p>
  ) : null
}
