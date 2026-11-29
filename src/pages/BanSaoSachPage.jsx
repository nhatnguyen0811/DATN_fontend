import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { banSaoSachService, sachService } from '../services/sachService';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import StatusBadge from '../components/StatusBadge';
import AlertBanner from '../components/AlertBanner';

const TINH_TRANG_OPTIONS = ['Sẵn sàng', 'Đang mượn', 'Hư hỏng', 'Mất', 'Thanh lý'];
const EMPTY_FORM = { code: '', sachId: '', maVach: '', viTri: '', ngayNhap: '', tinhTrang: 'Sẵn sàng' };

export default function BanSaoSachPage() {
  const [items, setItems] = useState([]);
  const [sachs, setSachs] = useState([]);
  const [filterTinhTrang, setFilterTinhTrang] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async (tinhTrang = filterTinhTrang) => {
    setLoading(true);
    setError('');
    try {
      const [bsList, sList] = await Promise.all([
        banSaoSachService.getAll(tinhTrang ? { tinhTrang } : undefined),
        sachService.getAll(),
      ]);
      setItems(bsList || []);
      setSachs(sList || []);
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
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      code: row.code || '',
      sachId: row.sachId || '',
      maVach: row.maVach || '',
      viTri: row.viTri || '',
      ngayNhap: row.ngayNhap || '',
      tinhTrang: row.tinhTrang || 'Sẵn sàng',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = { ...form, ngayNhap: form.ngayNhap || null };
      if (editingId) {
        await banSaoSachService.update(editingId, payload);
        setSuccess('Cập nhật bản sao thành công.');
      } else {
        await banSaoSachService.create(payload);
        setSuccess('Thêm bản sao mới thành công.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xóa bản sao "${row.code}"?`)) return;
    try {
      await banSaoSachService.remove(row.id);
      setSuccess('Đã xóa bản sao.');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Bản sao & Kho sách"
        subtitle="Quản lý bản sao vật lý theo mã bản sao, mã vạch, vị trí kệ và tình trạng"
        actions={
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Thêm bản sao
          </button>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <DataTable
        loading={loading}
        data={items}
        toolbarExtra={
          <select
            className="form-select"
            style={{ width: 200 }}
            value={filterTinhTrang}
            onChange={(e) => {
              setFilterTinhTrang(e.target.value);
              loadData(e.target.value);
            }}
          >
            <option value="">Tất cả tình trạng</option>
            {TINH_TRANG_OPTIONS.map((tt) => (
              <option key={tt} value={tt}>
                {tt}
              </option>
            ))}
          </select>
        }
        columns={[
          { key: 'code', label: 'Mã bản sao', render: (r) => <span className="code-chip">{r.code}</span> },
          { key: 'maVach', label: 'Mã vạch' },
          { key: 'tenSach', label: 'Đầu sách' },
          { key: 'viTri', label: 'Vị trí kệ' },
          { key: 'ngayNhap', label: 'Ngày nhập' },
          { key: 'tinhTrang', label: 'Tình trạng', render: (r) => <StatusBadge value={r.tinhTrang} /> },
        ]}
        renderActions={(row) => (
          <>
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
        title={editingId ? 'Cập nhật bản sao' : 'Thêm bản sao mới'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitting={submitting}
      >
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Mã bản sao (Unique) *</label>
            <input
              className="form-input"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="VD: BS0007"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mã vạch (Unique) *</label>
            <input
              className="form-input"
              required
              value={form.maVach}
              onChange={(e) => setForm({ ...form, maVach: e.target.value })}
              placeholder="VD: BC-BS0007"
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Đầu sách *</label>
            <select
              className="form-select"
              required
              value={form.sachId}
              onChange={(e) => setForm({ ...form, sachId: e.target.value })}
            >
              <option value="">-- Chọn đầu sách --</option>
              {sachs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} - {s.tenSach}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Vị trí kệ</label>
            <input
              className="form-input"
              value={form.viTri}
              onChange={(e) => setForm({ ...form, viTri: e.target.value })}
              placeholder="VD: Kệ A2"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ngày nhập</label>
            <input
              className="form-input"
              type="date"
              value={form.ngayNhap}
              onChange={(e) => setForm({ ...form, ngayNhap: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Tình trạng</label>
            <select
              className="form-select"
              value={form.tinhTrang}
              onChange={(e) => setForm({ ...form, tinhTrang: e.target.value })}
            >
              {TINH_TRANG_OPTIONS.map((tt) => (
                <option key={tt} value={tt}>
                  {tt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}

