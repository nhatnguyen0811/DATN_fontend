import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck, UserCheck } from 'lucide-react';
import authService, { ROLES } from '../services/authService';
import AlertBanner from '../components/AlertBanner';

export default function LoginPage() {
  const navigate = useNavigate();
  const [vaiTro, setVaiTro] = useState(ROLES.QUAN_LY);
  const [tenDangNhap, setTenDangNhap] = useState(() => authService.getRememberedUsername());
  const [matKhau, setMatKhau] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(() => Boolean(authService.getRememberedUsername()));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (authService.isAuthenticated()) {
    return <Navigate to={authService.getDefaultRoute()} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.login({
        tenDangNhap: tenDangNhap.trim(),
        matKhau,
        vaiTro,
        remember,
      });
      navigate(authService.getDefaultRoute(), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    authService.loginDemo(role);
    navigate(authService.getDefaultRoute(), { replace: true });
  };

  const handleSelectRole = (role) => {
    setVaiTro(role);
    setError('');
  };

  return (
    <div>
      <div className="auth-card-header">
        <h2>Đăng nhập hệ thống</h2>
        <p>Chọn đúng vai trò của bạn để truy cập các chức năng được phân quyền</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
        <AlertBanner type="error" message={error} onClose={() => setError('')} />

        <div className="form-group">
          <label className="form-label">Vai trò đăng nhập</label>
          <div className="role-selector">
            <button
              type="button"
              className={`role-option${vaiTro === ROLES.QUAN_LY ? ' active' : ''}`}
              onClick={() => handleSelectRole(ROLES.QUAN_LY)}
            >
              <ShieldCheck size={20} />
              <div>
                <div className="role-option-title">Quản lý</div>
                <div className="role-option-desc">Toàn quyền quản trị</div>
              </div>
            </button>

            <button
              type="button"
              className={`role-option${vaiTro === ROLES.NHAN_VIEN ? ' active' : ''}`}
              onClick={() => handleSelectRole(ROLES.NHAN_VIEN)}
            >
              <UserCheck size={20} />
              <div>
                <div className="role-option-title">Nhân viên</div>
                <div className="role-option-desc">Nghiệp vụ thư viện</div>
              </div>
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="tenDangNhap">
            Tên đăng nhập
          </label>
          <input
            id="tenDangNhap"
            className="form-input"
            type="text"
            required
            autoComplete="username"
            value={tenDangNhap}
            onChange={(e) => setTenDangNhap(e.target.value)}
            placeholder={vaiTro === ROLES.QUAN_LY ? 'Nhập tài khoản Quản lý (vd: quanly)' : 'Nhập tài khoản Nhân viên (vd: nhanvien)'}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="matKhau">
            Mật khẩu
          </label>
          <div className="password-wrap">
            <input
              id="matKhau"
              className="form-input"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              placeholder="Nhập mật khẩu"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-text-muted)', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span>Ghi nhớ tên đăng nhập</span>
        </label>

        <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '10px 16px' }}>
          <LogIn size={16} />
          {loading ? 'Đang xác thực...' : `Đăng nhập với vai trò ${vaiTro}`}
        </button>

        <div
          style={{
            borderTop: '1px solid var(--color-border)',
            marginTop: 6,
            paddingTop: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', textAlign: 'center' }}>
            Chế độ xem thử phân quyền (khi chưa bật Backend / SQL Server)
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleDemoLogin(ROLES.QUAN_LY)}
            >
              Vào nhanh Quản lý
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleDemoLogin(ROLES.NHAN_VIEN)}
            >
              Vào nhanh Nhân viên
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
