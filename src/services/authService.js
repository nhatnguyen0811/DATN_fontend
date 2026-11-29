import axiosClient from '../api/axiosClient';
import ENDPOINTS from '../api/endpoints';

const STORAGE_KEY = 'qltv_user';
const REMEMBER_KEY = 'qltv_remember_username';

export const ROLES = {
  QUAN_LY: 'Quản lý',
  NHAN_VIEN: 'Nhân viên',
};

const ROLE_PERMISSIONS = {
  [ROLES.QUAN_LY]: [
    'VIEW_REPORTS',
    'MANAGE_BOOKS',
    'MANAGE_CATEGORIES',
    'MANAGE_READERS',
    'MANAGE_LOANS',
    'MANAGE_RESERVATIONS_FINES',
    'MANAGE_IMPORTS',
    'MANAGE_STAFF',
    'MANAGE_ACCOUNTS',
  ],
  [ROLES.NHAN_VIEN]: [
    'MANAGE_BOOKS',
    'MANAGE_CATEGORIES',
    'MANAGE_READERS',
    'MANAGE_LOANS',
    'MANAGE_RESERVATIONS_FINES',
    'MANAGE_IMPORTS',
  ],
};

const authService = {
  async login({ tenDangNhap, matKhau, vaiTro, remember = false }) {
    const data = await axiosClient.post(ENDPOINTS.AUTH_LOGIN, {
      tenDangNhap,
      matKhau,
      vaiTro: vaiTro || null,
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (remember) {
      localStorage.setItem(REMEMBER_KEY, tenDangNhap);
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }
    return data;
  },

  loginDemo(vaiTro = ROLES.QUAN_LY) {
    const isManager = vaiTro === ROLES.QUAN_LY;
    const demoUser = {
      id: isManager ? '11111111-1111-1111-1111-111111111111' : '22222222-2222-2222-2222-222222222222',
      code: isManager ? 'TK001' : 'TK002',
      tenDangNhap: isManager ? 'quanly' : 'nhanvien',
      vaiTro,
      tenNhanVien: isManager ? 'Phạm Thị Lan' : 'Lê Văn Hùng',
      permissions: ROLE_PERMISSIONS[vaiTro] || ROLE_PERMISSIONS[ROLES.NHAN_VIEN],
      isDemo: true,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoUser));
    return demoUser;
  },

  getRememberedUsername() {
    return localStorage.getItem(REMEMBER_KEY) || '';
  },

  logout() {
    localStorage.removeItem(STORAGE_KEY);
  },

  getCurrentUser() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  },

  isAuthenticated() {
    return Boolean(this.getCurrentUser());
  },

  isManager() {
    return this.getCurrentUser()?.vaiTro === ROLES.QUAN_LY;
  },

  isStaff() {
    return this.getCurrentUser()?.vaiTro === ROLES.NHAN_VIEN;
  },

  getDefaultRoute() {
    if (!this.isAuthenticated()) return '/login';
    return this.isManager() ? '/' : '/sach';
  },

  hasRole(allowedRoles) {
    if (!allowedRoles || allowedRoles.length === 0) return true;
    const user = this.getCurrentUser();
    return Boolean(user && allowedRoles.includes(user.vaiTro));
  },

  hasPermission(permission) {
    const user = this.getCurrentUser();
    if (!user) return false;
    const perms = user.permissions || ROLE_PERMISSIONS[user.vaiTro] || [];
    return perms.includes(permission);
  },
};

export default authService;
