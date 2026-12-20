import Modal from './Modal.jsx'

// "Are you sure?" popup on the base Modal. danger styles the confirm button red.
function ConfirmModal({ title, text, confirmLabel, busy, danger = false, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="modal-panel__text">{text}</p>
      <div className="modal-panel__actions">
        <button type="button" className={`btn btn--block ${danger ? 'btn--danger' : 'btn--primary'}`} disabled={busy} onClick={onConfirm}>
          {busy ? 'Working…' : confirmLabel}
        </button>
        <button type="button" className="btn btn--block btn--plain" onClick={onClose}>
          Cancel
        </button>
      </div>
    </Modal>
  )
}

export default ConfirmModal
