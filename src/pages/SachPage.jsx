import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { sachService } from '../services/sachService';
import { theLoaiService, tacGiaService, nhaXuatBanService, nhaCungCapService } from '../services/danhMucService';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import AlertBanner from '../components/AlertBanner';

const EMPTY_FORM = {
  code: '',
  tenSach: '',
  theLoaiId: '',
  nhaXuatBanId: '',
  namXuatBan: '',
  isbn: '',
  ngonNgu: 'Tiếng Việt',
  soTrang: '',
  giaBia: '',
  moTa: '',
  tacGiaIds: [],
  nhaCungCapIds: [],
};

export default function SachPage() {
  const [items, setItems] = useState([]);
  const [theLoais, setTheLoais] = useState([]);
  const [tacGias, setTacGias] = useState([]);
  const [nxbs, setNxbs] = useState([]);
  const [nccs, setNccs] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const loadAll = async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const [sList, tlList, tgList, nxbList, nccList] = await Promise.all([
        q ? sachService.search(q) : sachService.getAll(),
        theLoaiService.getAll(),
        tacGiaService.getAll(),
        nhaXuatBanService.getAll(),
        nhaCungCapService.getAll(),
      ]);
      setItems(sList || []);
      setTheLoais(tlList || []);
      setTacGias(tgList || []);
      setNxbs(nxbList || []);
      setNccs(nccList || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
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
      tenSach: row.tenSach || '',
      theLoaiId: row.theLoaiId || '',
      nhaXuatBanId: row.nhaXuatBanId || '',
      namXuatBan: row.namXuatBan ?? '',
      isbn: row.isbn || '',
      ngonNgu: row.ngonNgu || '',
      soTrang: row.soTrang ?? '',
      giaBia: row.giaBia ?? '',
      moTa: row.moTa || '',
      tacGiaIds: row.tacGiaIds || [],
      nhaCungCapIds: row.nhaCungCapIds || [],
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        ...form,
        code: editingId ? (form.code || null) : null,
        theLoaiId: form.theLoaiId || null,
        nhaXuatBanId: form.nhaXuatBanId || null,
        namXuatBan: form.namXuatBan ? Number(form.namXuatBan) : null,
        soTrang: form.soTrang ? Number(form.soTrang) : null,
        giaBia: form.giaBia !== '' ? Number(form.giaBia) : null,
      };
      if (editingId) {
        await sachService.update(editingId, payload);
        setSuccess('Cập nhật đầu sách thành công.');
      } else {
        await sachService.create(payload);
        setSuccess('Thêm đầu sách mới thành công.');
      }
      setModalOpen(false);
      loadAll(keyword);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xóa đầu sách "${row.tenSach}"?`)) return;
    try {
      await sachService.remove(row.id);
      setSuccess('Đã xóa đầu sách.');
      loadAll(keyword);
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleTacGia = (id) => {
    setForm((prev) => ({
      ...prev,
      tacGiaIds: prev.tacGiaIds.includes(id)
        ? prev.tacGiaIds.filter((item) => item !== id)
        : [...prev.tacGiaIds, id],
    }));
  };

  const toggleNhaCungCap = (id) => {
    setForm((prev) => ({
      ...prev,
      nhaCungCapIds: prev.nhaCungCapIds.includes(id)
        ? prev.nhaCungCapIds.filter((item) => item !== id)
        : [...prev.nhaCungCapIds, id],
    }));
  };

  return (
    <div>
      <PageHeader
        title="Quản lý Đầu sách"
        subtitle="Biên mục sách, liên kết thể loại, nhà xuất bản và tác giả"
        actions={
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Thêm đầu sách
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
          loadAll(val);
        }}
        searchPlaceholder="Tìm theo tên sách, mã sách hoặc ISBN..."
        columns={[
          { key: 'code', label: 'Mã sách', render: (r) => <span className="code-chip">{r.code}</span> },
          { key: 'tenSach', label: 'Tên sách' },
          { key: 'tenTheLoai', label: 'Thể loại' },
          { key: 'tenNxb', label: 'Nhà xuất bản' },
          { key: 'tenTacGias', label: 'Tác giả', render: (r) => (r.tenTacGias || []).join(', ') || '—' },
          { key: 'tenNhaCungCaps', label: 'Nhà cung cấp', render: (r) => (r.tenNhaCungCaps || []).join(', ') || '—' },
          { key: 'isbn', label: 'ISBN' },
          { key: 'giaBia', label: 'Giá bìa', render: (r) => (r.giaBia != null ? `${Number(r.giaBia).toLocaleString('vi-VN')} đ` : '—') },
          { key: 'soLuongSanSang', label: 'Số lượng' },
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
        title={editingId ? 'Cập nhật đầu sách' : 'Thêm đầu sách mới'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitting={submitting}
        confirmOnSubmit={!editingId}
        confirmTitle="Xác nhận thêm đầu sách mới"
        confirmMessage={`Bạn có chắc chắn muốn thêm đầu sách "${form.tenSach.trim()}" không?`}
      >
        <div className="form-grid">
          <div className="form-group full">
            <label className="form-label">Tên sách *</label>
            <input
              className="form-input"
              required
              value={form.tenSach}
              onChange={(e) => setForm({ ...form, tenSach: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">ISBN</label>
            <input
              className="form-input"
              value={form.isbn}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Thể loại</label>
            <select
              className="form-select"
              value={form.theLoaiId}
              onChange={(e) => setForm({ ...form, theLoaiId: e.target.value })}
            >
              <option value="">-- Chọn thể loại --</option>
              {theLoais.map((tl) => (
                <option key={tl.id} value={tl.id}>
                  {tl.code} - {tl.tenTheLoai}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Nhà xuất bản</label>
            <select
              className="form-select"
              value={form.nhaXuatBanId}
              onChange={(e) => setForm({ ...form, nhaXuatBanId: e.target.value })}
            >
              <option value="">-- Chọn NXB --</option>
              {nxbs.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.code} - {n.tenNxb}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Năm xuất bản</label>
            <input
              className="form-input"
              type="number"
              value={form.namXuatBan}
              onChange={(e) => setForm({ ...form, namXuatBan: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ngôn ngữ</label>
            <input
              className="form-input"
              value={form.ngonNgu}
              onChange={(e) => setForm({ ...form, ngonNgu: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Số trang</label>
            <input
              className="form-input"
              type="number"
              min="1"
              value={form.soTrang}
              onChange={(e) => setForm({ ...form, soTrang: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Giá bìa (VNĐ)</label>
            <input
              className="form-input"
              type="number"
              min="0"
              value={form.giaBia}
              onChange={(e) => setForm({ ...form, giaBia: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Tác giả</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {tacGias.map((tg) => (
                <label
                  key={tg.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 10px',
                    borderRadius: 6,
                    border: '1px solid var(--color-border-strong)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.tacGiaIds.includes(tg.id)}
                    onChange={() => toggleTacGia(tg.id)}
                  />
                  <span>{tg.tenTacGia}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="form-group full">
            <label className="form-label">Nhà cung cấp</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {nccs.map((ncc) => (
                <label
                  key={ncc.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 10px',
                    borderRadius: 6,
                    border: '1px solid var(--color-border-strong)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.nhaCungCapIds.includes(ncc.id)}
                    onChange={() => toggleNhaCungCap(ncc.id)}
                  />
                  <span>{ncc.tenNcc}</span>
                </label>
              ))}
              {nccs.length === 0 && <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Chưa có nhà cung cấp nào.</span>}
            </div>
          </div>
          <div className="form-group full">
            <label className="form-label">Mô tả</label>
            <textarea
              className="form-textarea"
              value={form.moTa}
              onChange={(e) => setForm({ ...form, moTa: e.target.value })}
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}

