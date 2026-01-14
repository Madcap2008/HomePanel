export default function ConfirmModal({ text, onConfirm, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <p>{text}</p>

        <div className="modal-actions">
          <button className="danger" onClick={onConfirm}>
            Удалить
          </button>
          <button onClick={onClose}>Отмена</button>
        </div>
      </div>
    </div>
  );
}
