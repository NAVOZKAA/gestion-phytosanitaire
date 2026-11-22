import React from 'react';
import { IconTrash, IconAlerte, IconClose, IconCheck } from './Icons';
import './ConfirmModal.css';

function ConfirmModal({
  isOpen,
  title = "Confirmer l'action",
  message = "Êtes-vous sûr de vouloir continuer ?",
  confirmText = "Confirmer",
  cancelText = "Annuler",
  type = "danger", // 'danger' | 'warning' | 'success'
  onConfirm,
  onCancel,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="confirm-modal-overlay" onClick={onCancel}>
      <div
        className="confirm-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button
          type="button"
          className="confirm-modal-close"
          onClick={onCancel}
          disabled={loading}
          aria-label="Fermer"
        >
          <IconClose size={16} />
        </button>

        <div className="confirm-modal-body">
          <div className={`confirm-modal-icon-wrap ${type}`}>
            {type === 'danger' && <IconTrash size={22} />}
            {type === 'warning' && <IconAlerte size={22} />}
            {type === 'success' && <IconCheck size={22} />}
          </div>

          <div className="confirm-modal-text">
            <h3 className="confirm-modal-title">{title}</h3>
            <p className="confirm-modal-message">{message}</p>
          </div>
        </div>

        <div className="confirm-modal-footer">
          <button
            type="button"
            className="confirm-btn-cancel"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`confirm-btn-action ${type}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Chargement...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
