import { useEffect, useId, useRef } from 'react'
import './Modal.css'

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

// Base dialog for every popup in the app; on a phone it slides up as a
// bottom sheet. Escape or a tap on the dimmed backdrop calls onClose. Focus
// moves into the panel on open, Tab stays inside it, and focus goes back to
// where it was on close. Page scroll is locked while open. Build specific
// popups on top of this (ConfirmModal, NoteModal, HabitFormModal).
function Modal({ title, onClose, children }) {
  const panelRef = useRef(null)
  const titleId = useId()
  // Kept in a ref so a new onClose each render doesn't re-run the effect.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const previous = document.activeElement
    const panel = panelRef.current
    const first = panel.querySelector('[data-autofocus]') ?? panel.querySelector(FOCUSABLE)
    first?.focus()

    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    function onKey(event) {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = [...panel.querySelectorAll(FOCUSABLE)]
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [])

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current()
      }}
    >
      <div className="modal-panel" ref={panelRef}>
        <div className="modal-panel__head">
          <h2 id={titleId} className="modal-panel__title">
            {title}
          </h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={() => onCloseRef.current()}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default Modal
