import React from 'react';
import { Outlet } from 'react-router-dom';
import logo from '../assets/logo.svg';

export default function AuthLayout() {
  return (
    <div className="auth-wrapper">
      <div className="auth-split">
        <div className="auth-banner">
          <div>
            <div className="auth-banner-brand">
              <img src={logo} alt="Logo Thư viện" />
              <div>
                <h1>Hệ thống Quản lý Thư viện</h1>
                <p className="auth-banner-sub">Nền tảng số hóa kho sách &amp; lưu thông mượn – trả</p>
              </div>
            </div>
          </div>

          <div className="auth-role-guide">
            <div className="auth-role-box">
              <div className="auth-role-box-title">Vai trò Quản lý</div>
              <p>
                Toàn quyền hệ thống: xem <strong>Thống kê &amp; Báo cáo</strong>, <strong>Quản lý Nhân viên &amp; Tài khoản</strong> và toàn bộ nghiệp vụ thư viện.
              </p>
            </div>
            <div className="auth-role-box">
              <div className="auth-role-box-title">Vai trò Nhân viên</div>
              <p>
                Vận hành kho sách, bản sao, bạn đọc, mượn – trả, đặt trước, thu phạt và nhập sách. <em>Không có quyền xem Thống kê – Báo cáo và Quản lý Nhân viên.</em>
              </p>
            </div>
          </div>

          <div className="auth-banner-footer">
            Tài khoản mẫu (SQL Server): <strong>quanly</strong> / <strong>nhanvien</strong> — Mật khẩu: <strong>123456</strong>
          </div>
        </div>

        <div className="auth-card">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
