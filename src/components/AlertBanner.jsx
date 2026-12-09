import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const CONFIG = {
  success: {
    icon: CheckCircle2,
    title: 'Thành công',
    className: 'alert-success',
  },
  error: {
    icon: AlertCircle,
    title: 'Thông báo lỗi',
    className: 'alert-error',
  },
  warning: {
    icon: AlertTriangle,
    title: 'Lưu ý',
    className: 'alert-warning',
  },
  info: {
    icon: Info,
    title: 'Thông tin',
    className: 'alert-info',
  },
};

export default function AlertBanner({ type = 'error', message, onClose, toast }) {
  const [paused, setPaused] = useState(false);
  const isToast = toast !== undefined ? toast : type === 'success';
  const meta = CONFIG[type] || CONFIG.error;
  const Icon = meta.icon;

  useEffect(() => {
    if (!message || !isToast || !onClose || paused) return undefined;
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [message, isToast, onClose, paused]);

  if (!message) return null;

  if (isToast) {
    return (
      <div
        className={`toast-container`}
        role="status"
        aria-live="polite"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className={`toast-card ${meta.className}`}>
          <div className="alert-icon-wrap">
            <Icon size={20} />
          </div>
          <div className="alert-content">
            <div className="alert-title">{meta.title}</div>
            <div className="alert-message">{message}</div>
          </div>
          {onClose && (
            <button type="button" className="alert-close" onClick={onClose} aria-label="Đóng thông báo">
              <X size={16} />
            </button>
          )}
          {onClose && <div className={`toast-progress${paused ? ' paused' : ''}`} />}
        </div>
      </div>
    );
  }

  return (
    <div className={`alert ${meta.className}`} role="alert">
      <div className="alert-icon-wrap">
        <Icon size={18} />
      </div>
      <div className="alert-content">
        <div className="alert-title">{meta.title}</div>
        <div className="alert-message">{message}</div>
      </div>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Đóng thông báo">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
