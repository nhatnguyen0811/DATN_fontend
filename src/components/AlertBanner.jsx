import React from 'react';
import { X } from 'lucide-react';

export default function AlertBanner({ type = 'error', message, onClose }) {
  if (!message) return null;
  return (
    <div className={`alert ${type === 'success' ? 'alert-success' : 'alert-error'}`}>
      <span>{message}</span>
      {onClose && (
        <button type="button" className="btn-ghost" onClick={onClose} aria-label="Đóng thông báo">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

