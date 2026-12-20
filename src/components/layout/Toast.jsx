import { useEffect } from 'react'
import './Toast.css'

// A short message above the tab bar that goes away on its own after
// `duration` ms (onClose). An optional action button (like Undo) sits on
// the right. Give it a new `key` to restart the timer for a new message.
function Toast({ message, actionLabel, onAction, onClose, duration = 5000 }) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [onClose, duration])

  return (
    <div className="toast" role="status">
      <span className="toast__message">{message}</span>
      {actionLabel && (
        <button type="button" className="toast__action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default Toast
