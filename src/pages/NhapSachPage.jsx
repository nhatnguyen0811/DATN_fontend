import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { phieuNhapService } from '../services/nghiepVuService';
import { nhaCungCapService } from '../services/danhMucService';
import { nhanVienService } from '../services/nguoiDungService';
import { sachService } from '../services/sachService';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import AlertBanner from '../components/AlertBanner';

export default function NhapSachPage() {
  const [items, setItems] = useState([]);
  const [nccs, setNccs] = useState([]);
  const [nhanViens, setNhanViens] = useState([]);
  const [sachs, setSachs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    code: '',
    nhaCungCapId: '',
    nhanVienId: '',
    chiTietNhaps: [{ sachId: '', soLuong: 1, donGia: 0 }],
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [pn, ncc, nv, s] = await Promise.all([
        phieuNhapService.getAll(),
        nhaCungCapService.getAll(),
        nhanVienService.getAll(),
        sachService.getAll(),
      ]);
      setItems(pn || []);
      setNccs(ncc || []);
      setNhanViens(nv || []);
      setSachs(s || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateRow = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      chiTietNhaps: prev.chiTietNhaps.map((r, i) => (i === index ? { ...r, [field]: value } : r)),
    }));
  };

  const addRow = () => {
    setForm((prev) => ({
      ...prev,
      chiTietNhaps: [...prev.chiTietNhaps, { sachId: '', soLuong: 1, donGia: 0 }],
    }));
  };

  const removeRow = (index) => {
    setForm((prev) => ({
      ...prev,
      chiTietNhaps: prev.chiTietNhaps.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await phieuNhapService.create({
        code: form.code || null,
        nhaCungCapId: form.nhaCungCapId,
        nhanVienId: form.nhanVienId,
        chiTietNhaps: form.chiTietNhaps.map((r) => ({
          sachId: r.sachId,
          soLuong: Number(r.soLuong),
          donGia: Number(r.donGia),
        })),
      });
      setSuccess('Lập phiếu nhập sách thành công.');
      setModalOpen(false);
      setForm({ code: '', nhaCungCapId: '', nhanVienId: '', chiTietNhaps: [{ sachId: '', soLuong: 1, donGia: 0 }] });
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const tongTamTinh = form.chiTietNhaps.reduce((sum, r) => sum + Number(r.soLuong || 0) * Number(r.donGia || 0), 0);

  return (
    <div>
      <PageHeader
        title="Quản lý Phiếu nhập sách"
        subtitle="Nhập sách từ nhà cung cấp và tự động tổng hợp thành tiền"
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            Tạo phiếu nhập
          </button>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <DataTable
        loading={loading}
        data={items}
        columns={[
          { key: 'code', label: 'Mã phiếu nhập', render: (r) => <span className="code-chip">{r.code}</span> },
          { key: 'tenNcc', label: 'Nhà cung cấp' },
          { key: 'tenNhanVien', label: 'Nhân viên nhập' },
          { key: 'ngayNhap', label: 'Ngày nhập' },
          {
            key: 'chiTietNhaps',
            label: 'Chi tiết sách',
            render: (r) => (r.chiTietNhaps || []).map((c) => `${c.tenSach} (x${c.soLuong})`).join(', ') || '—',
          },
          { key: 'tongTien', label: 'Tổng tiền', render: (r) => `${Number(r.tongTien || 0).toLocaleString('vi-VN')} đ` },
        ]}
        renderActions={(row) => (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={async () => {
              if (!window.confirm(`Xóa phiếu nhập ${row.code}?`)) return;
              try {
                await phieuNhapService.remove(row.id);
                setSuccess('Đã xóa phiếu nhập.');
                loadData();
              } catch (err) {
                setError(err.message);
              }
            }}
          >
            <Trash2 size={14} />
          </button>
        )}
      />

      <ModalForm
        open={modalOpen}
        title="Tạo phiếu nhập sách"
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitting={submitting}
      >
        <div className="form-grid">
          <div className="form-group full">
            <label className="form-label">Mã phiếu nhập (để trống để tự sinh)</label>
            <input className="form-input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Nhà cung cấp *</label>
            <select
              className="form-select"
              required
              value={form.nhaCungCapId}
              onChange={(e) => setForm({ ...form, nhaCungCapId: e.target.value })}
            >
              <option value="">-- Chọn nhà cung cấp --</option>
              {nccs.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.code} - {n.tenNcc}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Nhân viên nhập *</label>
            <select
              className="form-select"
              required
              value={form.nhanVienId}
              onChange={(e) => setForm({ ...form, nhanVienId: e.target.value })}
            >
              <option value="">-- Chọn nhân viên --</option>
              {nhanViens.map((nv) => (
                <option key={nv.id} value={nv.id}>
                  {nv.code} - {nv.hoTen}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group full">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Chi tiết đầu sách nhập *</label>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>
                + Thêm dòng
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {form.chiTietNhaps.map((row, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 80px 120px 36px', gap: 8 }}>
                  <select
                    className="form-select"
                    required
                    value={row.sachId}
                    onChange={(e) => updateRow(idx, 'sachId', e.target.value)}
                  >
                    <option value="">-- Chọn sách --</option>
                    {sachs.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.tenSach}
                      </option>
                    ))}
                  </select>
                  <input
                    className="form-input"
                    type="number"
                    min="1"
                    required
                    value={row.soLuong}
                    onChange={(e) => updateRow(idx, 'soLuong', e.target.value)}
                    placeholder="SL"
                  />
                  <input
                    className="form-input"
                    type="number"
                    min="0"
                    required
                    value={row.donGia}
                    onChange={(e) => updateRow(idx, 'donGia', e.target.value)}
                    placeholder="Đơn giá"
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={form.chiTietNhaps.length === 1}
                    onClick={() => removeRow(idx)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div style={{ textAlign: 'right', fontWeight: 700, marginTop: 8 }}>
              Tổng tiền tạm tính: {tongTamTinh.toLocaleString('vi-VN')} đ
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}

