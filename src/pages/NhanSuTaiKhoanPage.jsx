import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { nhanVienService, taiKhoanService } from '../services/nguoiDungService';
import { sanitizePhoneInput, validateContactFields } from '../services/validation';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import StatusBadge from '../components/StatusBadge';
import AlertBanner from '../components/AlertBanner';

export default function NhanSuTaiKhoanPage() {
  const [tab, setTab] = useState('nhanVien');
  const [nhanViens, setNhanViens] = useState([]);
  const [taiKhoans, setTaiKhoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [nvModal, setNvModal] = useState(false);
  const [nvEditingId, setNvEditingId] = useState(null);
  const [nvModalError, setNvModalError] = useState('');
  const [nvForm, setNvForm] = useState({ code: '', hoTen: '', gioiTinh: 'Nam', soDienThoai: '', email: '', chucVu: 'Nhân viên' });

  const [tkModal, setTkModal] = useState(false);
  const [tkForm, setTkForm] = useState({ code: '', tenDangNhap: '', matKhau: '', vaiTro: 'Nhân viên', nhanVienId: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [nv, tk] = await Promise.all([nhanVienService.getAll(), taiKhoanService.getAll()]);
      setNhanViens(nv || []);
      setTaiKhoans(tk || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveNhanVien = async (e) => {
    e.preventDefault();
    const contactErr = validateContactFields(nvForm);
    if (contactErr) {
      setNvModalError(contactErr);
      return;
    }
    setSubmitting(true);
    setNvModalError('');
    setError('');
    try {
      const payload = {
        ...nvForm,
        code: nvEditingId ? (nvForm.code || null) : null,
        hoTen: nvForm.hoTen.trim(),
        soDienThoai: nvForm.soDienThoai ? nvForm.soDienThoai.trim() : null,
        email: nvForm.email ? nvForm.email.trim() : null,
      };
      if (nvEditingId) {
        await nhanVienService.update(nvEditingId, payload);
        setSuccess('Cập nhật nhân viên thành công.');
      } else {
        await nhanVienService.create(payload);
        setSuccess('Thêm nhân viên thành công.');
      }
      setNvModal(false);
      loadData();
    } catch (err) {
      setNvModalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateTaiKhoan = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await taiKhoanService.create({
        ...tkForm,
        code: null,
        nhanVienId: tkForm.nhanVienId || null,
      });
      setSuccess('Tạo tài khoản thành công.');
      setTkModal(false);
      setTkForm({ code: '', tenDangNhap: '', matKhau: '', vaiTro: 'Nhân viên', nhanVienId: '' });
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Nhân viên & Tài khoản"
        subtitle="Phân hệ dành riêng cho Quản lý: quản lý hồ sơ nhân viên và tài khoản đăng nhập"
        actions={
          tab === 'nhanVien' ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setNvEditingId(null);
                setNvModalError('');
                setNvForm({ code: '', hoTen: '', gioiTinh: 'Nam', soDienThoai: '', email: '', chucVu: 'Nhân viên' });
                setNvModal(true);
              }}
            >
              <Plus size={16} />
              Thêm nhân viên
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setTkModal(true)}>
              <Plus size={16} />
              Tạo tài khoản
            </button>
          )
        }
      />

      <div className="tabs">
        <button type="button" className={`tab-btn${tab === 'nhanVien' ? ' active' : ''}`} onClick={() => setTab('nhanVien')}>
          Nhân viên ({nhanViens.length})
        </button>
        <button type="button" className={`tab-btn${tab === 'taiKhoan' ? ' active' : ''}`} onClick={() => setTab('taiKhoan')}>
          Tài khoản ({taiKhoans.length})
        </button>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      {tab === 'nhanVien' ? (
        <DataTable
          loading={loading}
          data={nhanViens}
          columns={[
            { key: 'code', label: 'Mã NV', render: (r) => <span className="code-chip">{r.code}</span> },
            { key: 'hoTen', label: 'Họ tên' },
            { key: 'chucVu', label: 'Chức vụ' },
            { key: 'soDienThoai', label: 'Số điện thoại' },
            { key: 'email', label: 'Email' },
          ]}
          renderActions={(row) => (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setNvEditingId(row.id);
                  setNvModalError('');
                  setNvForm({
                    code: row.code || '',
                    hoTen: row.hoTen || '',
                    gioiTinh: row.gioiTinh || 'Nam',
                    soDienThoai: row.soDienThoai || '',
                    email: row.email || '',
                    chucVu: row.chucVu || '',
                  });
                  setNvModal(true);
                }}
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={async () => {
                  if (!window.confirm(`Xóa nhân viên "${row.hoTen}"?`)) return;
                  try {
                    await nhanVienService.remove(row.id);
                    setSuccess('Đã xóa nhân viên.');
                    loadData();
                  } catch (err) {
                    setError(err.message);
                  }
                }}
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        />
      ) : (
        <DataTable
          loading={loading}
          data={taiKhoans}
          columns={[
            { key: 'code', label: 'Mã TK', render: (r) => <span className="code-chip">{r.code}</span> },
            { key: 'tenDangNhap', label: 'Tên đăng nhập' },
            { key: 'vaiTro', label: 'Vai trò' },
            { key: 'tenNhanVien', label: 'Nhân viên liên kết' },
            { key: 'trangThai', label: 'Trạng thái', render: (r) => <StatusBadge value={r.trangThai} /> },
          ]}
          renderActions={(row) => (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                try {
                  await taiKhoanService.updateTrangThai(row.id, !row.trangThai);
                  setSuccess(`Đã cập nhật trạng thái tài khoản ${row.tenDangNhap}.`);
                  loadData();
                } catch (err) {
                  setError(err.message);
                }
              }}
            >
              {row.trangThai ? 'Khóa' : 'Mở'}
            </button>
          )}
        />
      )}

      <ModalForm
        open={nvModal}
        title={nvEditingId ? 'Cập nhật nhân viên' : 'Thêm nhân viên mới'}
        onClose={() => {
          setNvModal(false);
          setNvModalError('');
        }}
        onSubmit={handleSaveNhanVien}
        submitting={submitting}
        confirmOnSubmit={!nvEditingId}
        onBeforeConfirm={() => {
          const contactErr = validateContactFields(nvForm);
          if (contactErr) {
            setNvModalError(contactErr);
            return false;
          }
          setNvModalError('');
          return true;
        }}
        confirmTitle="Xác nhận thêm nhân viên mới"
        confirmMessage={`Bạn có chắc chắn muốn thêm nhân viên "${nvForm.hoTen.trim()}" không?`}
      >
        <AlertBanner type="error" message={nvModalError} onClose={() => setNvModalError('')} />
        <div className="form-grid">
          <div className="form-group full">
            <label className="form-label">Họ tên *</label>
            <input className="form-input" required value={nvForm.hoTen} onChange={(e) => setNvForm({ ...nvForm, hoTen: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Chức vụ</label>
            <input className="form-input" value={nvForm.chucVu} onChange={(e) => setNvForm({ ...nvForm, chucVu: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Số điện thoại</label>
            <input
              className="form-input"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="0987654321"
              value={nvForm.soDienThoai}
              onChange={(e) => setNvForm({ ...nvForm, soDienThoai: sanitizePhoneInput(e.target.value) })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="text"
              placeholder="ten@gmail.com"
              value={nvForm.email}
              onChange={(e) => setNvForm({ ...nvForm, email: e.target.value })}
            />
          </div>
        </div>
      </ModalForm>

      <ModalForm
        open={tkModal}
        title="Tạo tài khoản hệ thống"
        onClose={() => setTkModal(false)}
        onSubmit={handleCreateTaiKhoan}
        submitting={submitting}
        confirmOnSubmit={true}
        confirmTitle="Xác nhận tạo tài khoản"
        confirmMessage={`Bạn có chắc chắn muốn tạo tài khoản "${tkForm.tenDangNhap.trim()}" với vai trò "${tkForm.vaiTro}" không?`}
      >
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Tên đăng nhập *</label>
            <input className="form-input" required value={tkForm.tenDangNhap} onChange={(e) => setTkForm({ ...tkForm, tenDangNhap: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Mật khẩu *</label>
            <input
              className="form-input"
              type="password"
              required
              value={tkForm.matKhau}
              onChange={(e) => setTkForm({ ...tkForm, matKhau: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Vai trò *</label>
            <select className="form-select" value={tkForm.vaiTro} onChange={(e) => setTkForm({ ...tkForm, vaiTro: e.target.value })}>
              <option value="Nhân viên">Nhân viên</option>
              <option value="Quản lý">Quản lý</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Liên kết nhân viên</label>
            <select className="form-select" value={tkForm.nhanVienId} onChange={(e) => setTkForm({ ...tkForm, nhanVienId: e.target.value })}>
              <option value="">-- Chọn nhân viên --</option>
              {nhanViens.map((nv) => (
                <option key={nv.id} value={nv.id}>
                  {nv.code} - {nv.hoTen}
                </option>
              ))}
            </select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}

