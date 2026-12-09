import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';

export default function ModalForm({
  open,
  title,
  onClose,
  onSubmit,
  submitText = 'Lưu',
  submitting = false,
  zIndex = 1000,
  confirmOnSubmit = true,
  onBeforeConfirm,
  confirmTitle,
  confirmMessage,
  confirmText = 'Xác nhận',
  children,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmOpen(false);
    }
  }, [open]);

  if (!open) return null;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!confirmOnSubmit) {
      onSubmit?.(e);
      return;
    }
    if (onBeforeConfirm && onBeforeConfirm() === false) {
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmed = () => {
    setConfirmOpen(false);
    onSubmit?.({ preventDefault: () => {} });
  };

  const resolvedConfirmTitle = confirmTitle || (title ? `Xác nhận ${title.toLowerCase()}` : 'Xác nhận thao tác');
  const resolvedConfirmMessage =
    typeof confirmMessage === 'function'
      ? confirmMessage()
      : confirmMessage || `Bạn có chắc chắn muốn thực hiện "${title}" không?`;

  return (
    <>
      <div className="modal-backdrop" style={{ zIndex }} onClick={onClose}>
        <div className="modal-box" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3 className="modal-title">{title}</h3>
            <button type="button" className="btn-ghost" onClick={onClose} aria-label="Đóng">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleFormSubmit}>
            <div className="modal-body">{children}</div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Đang xử lý...' : submitText}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={resolvedConfirmTitle}
        message={resolvedConfirmMessage}
        confirmText={confirmText}
        loading={submitting}
        zIndex={zIndex + 50}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmed}
      />
    </>
  );
}
