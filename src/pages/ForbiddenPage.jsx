import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import authService from '../services/authService';

export default function ForbiddenPage() {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const homeRoute = authService.getDefaultRoute();

  const handleSwitchAccount = () => {
    authService.logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-simple-card">
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'var(--color-danger-bg)',
            color: 'var(--color-danger)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
          }}
        >
          <ShieldAlert size={30} />
        </div>
        <h1 style={{ fontSize: 32, margin: 0, color: 'var(--color-danger)' }}>403</h1>
        <h2 style={{ fontSize: 18, margin: '8px 0 6px' }}>Không có quyền truy cập</h2>
        <p style={{ color: 'var(--color-text-muted)', margin: '0 0 22px', fontSize: 13.5 }}>
          Tài khoản hiện tại (<strong>{user?.vaiTro || 'Chưa xác định'}</strong>) không có quyền truy cập phân hệ <strong>Thống kê – Báo cáo</strong> hoặc <strong>Quản lý Nhân viên</strong> (chỉ dành cho <strong>Quản lý</strong>).
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Link to={homeRoute} className="btn btn-primary">
            Quay về trang chính
          </Link>
          <button type="button" className="btn btn-secondary" onClick={handleSwitchAccount}>
            Đổi tài khoản
          </button>
        </div>
      </div>
    </div>
  );
}
