import React from 'react';

const STATUS_VARIANTS = {
  'Sẵn sàng': 'badge-success',
  'Hoạt động': 'badge-success',
  'Đã trả': 'badge-success',
  'Đã thanh toán': 'badge-success',
  'Đã nhận': 'badge-success',
  'Đang mượn': 'badge-info',
  'Đang chờ': 'badge-info',
  'Miễn': 'badge-info',
  'Chưa trả': 'badge-warning',
  'Chưa thanh toán': 'badge-warning',
  'Hư hỏng': 'badge-warning',
  'Quá hạn': 'badge-danger',
  'Mất': 'badge-danger',
  'Khóa': 'badge-danger',
  'Hết hạn': 'badge-danger',
  'Đã hủy': 'badge-neutral',
  'Thanh lý': 'badge-neutral',
};

export default function StatusBadge({ value }) {
  if (typeof value === 'boolean') {
    return (
      <span className={`badge ${value ? 'badge-success' : 'badge-danger'}`}>
        {value ? 'Hoạt động' : 'Đã khóa'}
      </span>
    );
  }
  const cls = STATUS_VARIANTS[value] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{value || '—'}</span>;
}

