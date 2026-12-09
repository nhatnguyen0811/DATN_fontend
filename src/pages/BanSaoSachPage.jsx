import React, { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { banSaoSachService } from '../services/sachService';
import { keSachService } from '../services/danhMucService';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import StatusBadge from '../components/StatusBadge';
import AlertBanner from '../components/AlertBanner';

const TINH_TRANG_OPTIONS = ['Sẵn sàng', 'Đang mượn', 'Hư hỏng', 'Mất', 'Thanh lý'];
const EMPTY_FORM = { code: '', sachId: '', tenSach: '', maVach: '', viTri: '', ngayNhap: '', tinhTrang: 'Sẵn sàng' };

export default function BanSaoSachPage() {
  const [items, setItems] = useState([]);
  const [keSachs, setKeSachs] = useState([]);
  const [filterTinhTrang, setFilterTinhTrang] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async (tinhTrang = filterTinhTrang) => {
    setLoading(true);
    setError('');
    try {
      const [bsList, keList] = await Promise.all([
        banSaoSachService.getAll(tinhTrang ? { tinhTrang } : undefined),
        keSachService.getAll(),
      ]);
      setItems(bsList || []);
      setKeSachs(keList || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData('');
  }, []);

  const openEdit = (row) => {
    setEditingId(row.id);
    setModalError('');
    setForm({
      code: row.code || '',
      sachId: row.sachId || '',
      tenSach: row.tenSach || '',
      maVach: row.maVach || '',
      viTri: row.viTri || '',
      ngayNhap: row.ngayNhap || '',
      tinhTrang: row.tinhTrang || 'Sẵn sàng',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingId) return;
    setSubmitting(true);
    setModalError('');
    setError('');
    try {
      const payload = {
        code: form.code || null,
        sachId: form.sachId,
        maVach: form.maVach || null,
        viTri: form.viTri ? form.viTri.trim() : null,
        ngayNhap: form.ngayNhap || null,
        tinhTrang: form.tinhTrang,
      };
      await banSaoSachService.update(editingId, payload);
      setSuccess(`Cập nhật vị trí kệ / tình trạng bản sao "${form.code}" thành công.`);
      setModalOpen(false);
      loadData();
    } catch (err) {
      setModalError(err.message);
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
        subtitle="Bản sao được tạo tự động từ Phiếu nhập sách — tra cứu mã vạch, xếp vị trí kệ và cập nhật tình trạng"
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
            <button type="button" className="btn btn-secondary btn-sm" title="Cập nhật kệ / tình trạng" onClick={() => openEdit(row)}>
              <Pencil size={14} />
            </button>
            <button type="button" className="btn btn-danger btn-sm" title="Xóa bản sao" onClick={() => handleDelete(row)}>
              <Trash2 size={14} />
            </button>
          </>
        )}
      />

      <ModalForm
        open={modalOpen}
        title={`Cập nhật bản sao ${form.code}`}
        onClose={() => {
          setModalOpen(false);
          setModalError('');
        }}
        onSubmit={handleSubmit}
        submitting={submitting}
        confirmOnSubmit={false}
      >
        <AlertBanner type="error" message={modalError} onClose={() => setModalError('')} />
        <div className="form-grid">
          <div className="form-group full">
            <label className="form-label">Đầu sách</label>
            <input
              className="form-input"
              type="text"
              value={form.tenSach}
              disabled
              readOnly
              style={{ backgroundColor: 'var(--color-neutral-bg)', cursor: 'not-allowed' }}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Vị trí kệ</label>
            <select
              className="form-select"
              value={keSachs.some((k) => k.tenKe === form.viTri) ? form.viTri : ''}
              onChange={(e) => setForm({ ...form, viTri: e.target.value })}
            >
              <option value="">-- Chọn kệ sách --</option>
              {keSachs.map((ke) => (
                <option key={ke.id} value={ke.tenKe}>
                  {ke.tenKe}
                  {ke.khuVuc ? ` (${ke.khuVuc})` : ''} — Trống {ke.conTrong}/{ke.sucChua}
                </option>
              ))}
            </select>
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
