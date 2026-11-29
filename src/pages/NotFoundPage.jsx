import React from 'react';
import { Link } from 'react-router-dom';
import authService from '../services/authService';

export default function NotFoundPage() {
  return (
    <div className="auth-wrapper">
      <div className="auth-simple-card">
        <h1 style={{ fontSize: 44, margin: 0, color: 'var(--color-primary)' }}>404</h1>
        <p style={{ color: 'var(--color-text-muted)', margin: '10px 0 20px' }}>
          Trang bạn tìm kiếm không tồn tại.
        </p>
        <Link to={authService.getDefaultRoute()} className="btn btn-primary">
          Quay về trang chính
        </Link>
      </div>
    </div>
  );
}
