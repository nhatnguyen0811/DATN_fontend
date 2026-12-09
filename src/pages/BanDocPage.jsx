import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Lock, Unlock } from 'lucide-react';
import { banDocService } from '../services/nguoiDungService';
import { sanitizePhoneInput, validateBanDocForm } from '../services/validation';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import StatusBadge from '../components/StatusBadge';
import AlertBanner from '../components/AlertBanner';

const EMPTY_FORM = {
  code: '',
  hoTen: '',
  ngaySinh: '',
  gioiTinh: 'Nam',
  diaChi: '',
  soDienThoai: '',
  email: '',
  ngayHetHan: '',
  trangThai: 'Hoạt động',
};

export default function BanDocPage() {
  const [items, setItems] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalError, setModalError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingNgayDangKy, setEditingNgayDangKy] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async (q = keyword) => {
    setLoading(true);
    setError('');
    try {
      const data = await banDocService.getAll(q ? { keyword: q } : undefined);
      setItems(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData('');
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setEditingNgayDangKy(null);
    setModalError('');
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setEditingNgayDangKy(row.ngayDangKy || null);
    setModalError('');
    setForm({
      code: row.code || '',
      hoTen: row.hoTen || '',
      ngaySinh: row.ngaySinh || '',
      gioiTinh: row.gioiTinh || 'Nam',
      diaChi: row.diaChi || '',
      soDienThoai: row.soDienThoai || '',
      email: row.email || '',
      ngayHetHan: row.ngayHetHan || '',
      trangThai: row.trangThai || 'Hoạt động',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validateBanDocForm(form, editingNgayDangKy);
    if (validationErr) {
      setModalError(validationErr);
      return;
    }
    setSubmitting(true);
    setModalError('');
    setError('');
    try {
      const payload = {
        ...form,
        code: editingId ? (form.code || null) : null,
        hoTen: form.hoTen.trim(),
        soDienThoai: form.soDienThoai ? form.soDienThoai.trim() : null,
        email: form.email ? form.email.trim() : null,
        ngaySinh: form.ngaySinh || null,
        ngayHetHan: form.ngayHetHan || null,
      };
      if (editingId) {
        await banDocService.update(editingId, payload);
        setSuccess('Cập nhật bạn đọc thành công.');
      } else {
        await banDocService.create(payload);
        setSuccess('Thêm bạn đọc mới thành công.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLock = async (row) => {
    const nextStatus = row.trangThai === 'Khóa' ? 'Hoạt động' : 'Khóa';
    try {
      await banDocService.updateTrangThai(row.id, nextStatus);
      setSuccess(`Đã chuyển trạng thái thẻ "${row.code}" sang ${nextStatus}.`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xóa bạn đọc "${row.hoTen}"?`)) return;
    try {
      await banDocService.remove(row.id);
      setSuccess('Đã xóa bạn đọc.');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Quản lý Bạn đọc"
        subtitle="Quản lý thẻ bạn đọc, hạn sử dụng và trạng thái hoạt động"
        actions={
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Thêm bạn đọc
          </button>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <DataTable
        loading={loading}
        data={items}
        searchValue={keyword}
        onSearchChange={(val) => {
          setKeyword(val);
          loadData(val);
        }}
        searchPlaceholder="Tìm bạn đọc theo họ tên..."
        columns={[
          { key: 'code', label: 'Mã bạn đọc', render: (r) => <span className="code-chip">{r.code}</span> },
          { key: 'hoTen', label: 'Họ tên' },
          { key: 'soDienThoai', label: 'Số điện thoại' },
          { key: 'email', label: 'Email' },
          { key: 'ngayDangKy', label: 'Ngày đăng ký' },
          { key: 'ngayHetHan', label: 'Ngày hết hạn' },
          { key: 'trangThai', label: 'Trạng thái', render: (r) => <StatusBadge value={r.trangThai} /> },
        ]}
        renderActions={(row) => (
          <>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              title={row.trangThai === 'Khóa' ? 'Mở khóa' : 'Khóa thẻ'}
              onClick={() => handleToggleLock(row)}
            >
              {row.trangThai === 'Khóa' ? <Unlock size={14} /> : <Lock size={14} />}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(row)}>
              <Pencil size={14} />
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(row)}>
              <Trash2 size={14} />
            </button>
          </>
        )}
      />

      <ModalForm
        open={modalOpen}
        title={editingId ? 'Cập nhật bạn đọc' : 'Thêm bạn đọc mới'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitting={submitting}
        confirmOnSubmit={!editingId}
        onBeforeConfirm={() => {
          const validationErr = validateBanDocForm(form, editingNgayDangKy);
          if (validationErr) {
            setModalError(validationErr);
            return false;
          }
          setModalError('');
          return true;
        }}
        confirmTitle="Xác nhận thêm bạn đọc mới"
        confirmMessage={`Bạn có chắc chắn muốn thêm bạn đọc "${form.hoTen.trim()}" không?`}
      >
        <AlertBanner type="error" message={modalError} onClose={() => setModalError('')} />
        <div className="form-grid">
          <div className="form-group full">
            <label className="form-label">Họ tên *</label>
            <input
              className="form-input"
              required
              minLength={2}
              maxLength={150}
              value={form.hoTen}
              onChange={(e) => setForm({ ...form, hoTen: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ngày sinh</label>
            <input
              className="form-input"
              type="date"
              value={form.ngaySinh}
              onChange={(e) => setForm({ ...form, ngaySinh: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Giới tính</label>
            <select
              className="form-select"
              value={form.gioiTinh}
              onChange={(e) => setForm({ ...form, gioiTinh: e.target.value })}
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Số điện thoại</label>
            <input
              className="form-input"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="0987654321"
              value={form.soDienThoai}
              onChange={(e) => setForm({ ...form, soDienThoai: sanitizePhoneInput(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="text"
              placeholder="ten@gmail.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ngày hết hạn</label>
            <input
              className="form-input"
              type="date"
              value={form.ngayHetHan}
              onChange={(e) => setForm({ ...form, ngayHetHan: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Trạng thái</label>
            <select
              className="form-select"
              value={form.trangThai}
              onChange={(e) => setForm({ ...form, trangThai: e.target.value })}
            >
              <option value="Hoạt động">Hoạt động</option>
              <option value="Khóa">Khóa</option>
              <option value="Hết hạn">Hết hạn</option>
            </select>
          </div>
          <div className="form-group full">
            <label className="form-label">Địa chỉ</label>
            <input
              className="form-input"
              value={form.diaChi}
              onChange={(e) => setForm({ ...form, diaChi: e.target.value })}
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}

