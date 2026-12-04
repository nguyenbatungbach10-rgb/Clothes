import Sheet from './Sheet.jsx'

// Hỏi lại trước khi xóa một món đồ
function ConfirmDialog({ item, onCancel, onConfirm }) {
  return (
    <Sheet open={Boolean(item)} onClose={onCancel} labelledBy="confirm-title" className="confirm">
      <div className="confirm-inner">
        <h2 id="confirm-title">Xóa “{item?.name}”?</h2>
        <p>Món này sẽ bị xóa khỏi tủ đồ và không khôi phục được.</p>
        <div className="confirm-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Hủy
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            Xóa
          </button>
        </div>
      </div>
    </Sheet>
  )
}

export default ConfirmDialog
