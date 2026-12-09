import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Barcode,
  FolderKanban,
  Users,
  ArrowLeftRight,
  BookmarkCheck,
  PackagePlus,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import logo from '../assets/logo.svg';
import authService, { ROLES } from '../services/authService';
import ConfirmDialog from '../components/ConfirmDialog';

const NAV_GROUPS = [
  {
    title: 'Thống kê & Quản trị',
    roles: [ROLES.QUAN_LY],
    items: [
      { to: '/', label: 'Thống kê & Báo cáo', icon: LayoutDashboard, end: true },
      { to: '/nhan-su-tai-khoan', label: 'Quản lý Nhân viên', icon: ShieldCheck },
    ],
  },
  {
    title: 'Kho & Biên mục',
    items: [
      { to: '/sach', label: 'Đầu sách', icon: BookOpen },
      { to: '/ban-sao-sach', label: 'Bản sao & Mã vạch', icon: Barcode },
      { to: '/danh-muc', label: 'Danh mục, Kệ & NCC', icon: FolderKanban },
      { to: '/nhap-sach', label: 'Phiếu nhập sách', icon: PackagePlus },
    ],
  },
  {
    title: 'Lưu thông & Bạn đọc',
    items: [
      { to: '/ban-doc', label: 'Quản lý Bạn đọc', icon: Users },
      { to: '/muon-tra', label: 'Mượn – Trả sách', icon: ArrowLeftRight },
      { to: '/dat-truoc-phat', label: 'Đặt trước & Phạt', icon: BookmarkCheck },
    ],
  },
];

export default function MainLayout() {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const handleLogout = () => {
    setLogoutConfirmOpen(false);
    authService.logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <img src={logo} alt="Logo Thư viện" />
          <div>
            <div className="sidebar-brand-title">Quản lý Thư viện</div>
            <div className="sidebar-brand-sub">Spring Boot · ReactJS</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.filter((g) => !g.roles || authService.hasRole(g.roles)).map((group) => (
            <div key={group.title}>
              <div className="nav-section-title">{group.title}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">Hệ thống Quản lý Thư viện</div>
          <div className="topbar-user">
            <div className="user-meta">
              <div className="user-name">{user?.tenNhanVien || user?.tenDangNhap || 'Khách'}</div>
              <div className="user-role">
                <span className={`badge ${user?.vaiTro === ROLES.QUAN_LY ? 'badge-warning' : 'badge-info'}`}>
                  {user?.vaiTro || 'Chưa xác thực'}
                </span>
              </div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLogoutConfirmOpen(true)}>
              <LogOut size={15} />
              Đăng xuất
            </button>
          </div>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={logoutConfirmOpen}
        title="Xác nhận đăng xuất"
        message={`Bạn có chắc chắn muốn đăng xuất khỏi tài khoản "${user?.tenNhanVien || user?.tenDangNhap || ''}" không?`}
        confirmText="Đăng xuất"
        cancelText="Ở lại"
        onCancel={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
}

