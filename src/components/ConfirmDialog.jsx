import React, { useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title = 'Xác nhận thao tác',
  message = 'Bạn có chắc chắn muốn thực hiện thao tác này không?',
  confirmText = 'Xác nhận',
  cancelText = 'Quay lại',
  loading = false,
  zIndex = 1200,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      style={{ zIndex }}
      onClick={() => {
        if (!loading) onCancel?.();
      }}
    >
      <div className="modal-box confirm-dialog-box" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true">
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button
            type="button"
            className="btn-ghost"
            onClick={onCancel}
            disabled={loading}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body confirm-dialog-body">
          <div className="confirm-dialog-icon">
            <HelpCircle size={22} />
          </div>
          <p className="confirm-dialog-message">{message}</p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            {cancelText}
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm} disabled={loading}>
            {loading ? 'Đang xử lý...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

