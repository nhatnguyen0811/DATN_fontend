import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AuthLayout from '../layout/AuthLayout';
import MainLayout from '../layout/MainLayout';
import ProtectedRoute from './ProtectedRoute';
import { ROLES } from '../services/authService';

import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import SachPage from '../pages/SachPage';
import BanSaoSachPage from '../pages/BanSaoSachPage';
import DanhMucPage from '../pages/DanhMucPage';
import BanDocPage from '../pages/BanDocPage';
import MuonTraPage from '../pages/MuonTraPage';
import DatTruocPhatPage from '../pages/DatTruocPhatPage';
import NhapSachPage from '../pages/NhapSachPage';
import NhanSuTaiKhoanPage from '../pages/NhanSuTaiKhoanPage';
import ForbiddenPage from '../pages/ForbiddenPage';
import NotFoundPage from '../pages/NotFoundPage';

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route path="/403" element={<ForbiddenPage />} />

      <Route element={<ProtectedRoute allowedRoles={[ROLES.QUAN_LY, ROLES.NHAN_VIEN]} />}>
        <Route element={<MainLayout />}>
          {/* Các trang dành riêng cho Quản lý */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.QUAN_LY]} />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/thong-ke" element={<DashboardPage />} />
            <Route path="/nhan-su-tai-khoan" element={<NhanSuTaiKhoanPage />} />
          </Route>

          {/* Các trang nghiệp vụ chung cho cả Quản lý và Nhân viên */}
          <Route path="/sach" element={<SachPage />} />
          <Route path="/ban-sao-sach" element={<BanSaoSachPage />} />
          <Route path="/danh-muc" element={<DanhMucPage />} />
          <Route path="/ban-doc" element={<BanDocPage />} />
          <Route path="/muon-tra" element={<MuonTraPage />} />
          <Route path="/dat-truoc-phat" element={<DatTruocPhatPage />} />
          <Route path="/nhap-sach" element={<NhapSachPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
