import React, { useEffect, useState } from 'react';
import { Plus, Trash2, MapPin } from 'lucide-react';
import { phieuNhapService } from '../services/nghiepVuService';
import { nhaCungCapService, keSachService } from '../services/danhMucService';
import { nhanVienService } from '../services/nguoiDungService';
import { sachService } from '../services/sachService';
import authService from '../services/authService';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import AlertBanner from '../components/AlertBanner';

export default function NhapSachPage() {
  const currentUser = authService.getCurrentUser();
  const isManager = authService.isManager();

  const [items, setItems] = useState([]);
  const [nccs, setNccs] = useState([]);
  const [keSachs, setKeSachs] = useState([]);
  const [nhanViens, setNhanViens] = useState([]);
  const [supplierSachs, setSupplierSachs] = useState([]);
  const [loadingSupplierSachs, setLoadingSupplierSachs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    code: '',
    nhaCungCapId: '',
    nhanVienId: currentUser?.nhanVienId || '',
    chiTietNhaps: [{ sachId: '', soLuong: 1, donGia: 0 }],
  });

  const [xepKeModal, setXepKeModal] = useState(false);
  const [xepKeTarget, setXepKeTarget] = useState(null);
  const [xepKeRows, setXepKeRows] = useState([]);
  const [xepKeError, setXepKeError] = useState('');
  const [xepKeSubmitting, setXepKeSubmitting] = useState(false);

  const [quickKeModal, setQuickKeModal] = useState(false);
  const [quickKeForm, setQuickKeForm] = useState({ tenKe: '', khuVuc: '', sucChua: 50, moTa: '' });
  const [quickKeError, setQuickKeError] = useState('');
  const [quickKeSubmitting, setQuickKeSubmitting] = useState(false);

  const resolveCurrentNhanVienId = (nvList = nhanViens) => {
    if (currentUser?.nhanVienId && nvList.some((nv) => nv.id === currentUser.nhanVienId)) {
      return currentUser.nhanVienId;
    }
    if (currentUser?.tenNhanVien) {
      const matched = nvList.find(
        (nv) => nv.hoTen?.trim().toLowerCase() === currentUser.tenNhanVien.trim().toLowerCase()
      );
      if (matched) return matched.id;
    }
    return currentUser?.nhanVienId || '';
  };

  const defaultNhanVienId = resolveCurrentNhanVienId();
  const lockedToCurrentStaff = !isManager && Boolean(defaultNhanVienId);
  const currentNhanVienObj = nhanViens.find((nv) => nv.id === defaultNhanVienId);
  const currentNhanVienLabel = currentNhanVienObj
    ? `${currentNhanVienObj.code} - ${currentNhanVienObj.hoTen}`
    : currentUser?.tenNhanVien || currentUser?.tenDangNhap || '';

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [pn, ncc, nv, keList] = await Promise.all([
        phieuNhapService.getAll(),
        nhaCungCapService.getAll(),
        nhanVienService.getAll(),
        keSachService.getAll(),
      ]);
      const nvList = nv || [];
      setItems(pn || []);
      setNccs(ncc || []);
      setNhanViens(nvList);
      setKeSachs(keList || []);

      const resolvedId = resolveCurrentNhanVienId(nvList);
      if (resolvedId) {
        setForm((prev) => ({ ...prev, nhanVienId: prev.nhanVienId || resolvedId }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setError('');
    setModalError('');
    setSupplierSachs([]);
    setForm({
      code: '',
      nhaCungCapId: '',
      nhanVienId: defaultNhanVienId,
      chiTietNhaps: [{ sachId: '', soLuong: 1, donGia: 0 }],
    });
    setModalOpen(true);
  };

  const openXepKeModal = async (phieuNhap) => {
    const groupedMap = new Map();
    (phieuNhap.chiTietNhaps || []).forEach((ct) => {
      if (!groupedMap.has(ct.sachId)) {
        const initialShelf = ct.viTri && ct.viTri !== 'Chờ xếp kệ' && !ct.viTri.startsWith('Kho nhập (') ? ct.viTri : '';
        groupedMap.set(ct.sachId, {
          sachId: ct.sachId,
          maSach: ct.maSach,
          tenSach: ct.tenSach,
          soLuong: Number(ct.soLuong || 0),
          viTri: initialShelf,
        });
      } else {
        const existing = groupedMap.get(ct.sachId);
        existing.soLuong += Number(ct.soLuong || 0);
      }
    });
    setXepKeTarget(phieuNhap);
    setXepKeRows(Array.from(groupedMap.values()));
    setXepKeError('');
    setXepKeModal(true);
    try {
      const freshKe = await keSachService.getAll();
      setKeSachs(freshKe || []);
    } catch {
      // keep existing cached shelves
    }
  };

  const openQuickKeModal = () => {
    setQuickKeError('');
    setQuickKeForm({ tenKe: '', khuVuc: '', sucChua: 50, moTa: '' });
    setQuickKeModal(true);
  };

  const handleQuickCreateKe = async (e) => {
    e.preventDefault();
    if (!quickKeForm.tenKe.trim()) {
      setQuickKeError('Tên kệ sách không được để trống.');
      return;
    }
    if (!quickKeForm.sucChua || Number(quickKeForm.sucChua) < 1) {
      setQuickKeError('Sức chứa của kệ phải lớn hơn 0.');
      return;
    }
    setQuickKeSubmitting(true);
    setQuickKeError('');
    try {
      const createdKe = await keSachService.create({
        code: null,
        tenKe: quickKeForm.tenKe.trim(),
        khuVuc: quickKeForm.khuVuc ? quickKeForm.khuVuc.trim() : null,
        sucChua: Number(quickKeForm.sucChua),
        moTa: quickKeForm.moTa ? quickKeForm.moTa.trim() : null,
      });
      setKeSachs((prev) => [...prev, createdKe]);
      setXepKeRows((prev) =>
        prev.map((row) => (row.viTri ? row : { ...row, viTri: createdKe.tenKe }))
      );
      setSuccess(`Đã tạo kệ mới "${createdKe.tenKe}" (${createdKe.code}, sức chứa ${createdKe.sucChua} cuốn).`);
      setQuickKeModal(false);
    } catch (err) {
      setQuickKeError(err.message);
    } finally {
      setQuickKeSubmitting(false);
    }
  };

  const handleSaveXepKe = async (e) => {
    e.preventDefault();
    if (!xepKeTarget) return;
    const emptyRow = xepKeRows.find((r) => !r.viTri || !r.viTri.trim());
    if (emptyRow) {
      setXepKeError(`Vui lòng nhập vị trí kệ cho đầu sách "${emptyRow.tenSach}".`);
      return;
    }
    setXepKeSubmitting(true);
    setXepKeError('');
    try {
      await phieuNhapService.xepKe(xepKeTarget.id, {
        danhSachXepKe: xepKeRows.map((r) => ({
          sachId: r.sachId,
          viTri: r.viTri.trim(),
        })),
      });
      setSuccess(`Đã xếp kệ thành công cho toàn bộ bản sao của phiếu nhập ${xepKeTarget.code}.`);
      setXepKeModal(false);
      setXepKeTarget(null);
      loadData();
    } catch (err) {
      setXepKeError(err.message);
    } finally {
      setXepKeSubmitting(false);
    }
  };

  const handleNhaCungCapChange = async (nccId) => {
    setModalError('');
    setForm((prev) => ({
      ...prev,
      nhaCungCapId: nccId,
      chiTietNhaps: [{ sachId: '', soLuong: 1, donGia: 0 }],
    }));
    if (!nccId) {
      setSupplierSachs([]);
      return;
    }
    setLoadingSupplierSachs(true);
    try {
      const list = await sachService.getAll({ nhaCungCapId: nccId });
      setSupplierSachs(list || []);
    } catch (err) {
      setSupplierSachs([]);
      setModalError(err.message);
    } finally {
      setLoadingSupplierSachs(false);
    }
  };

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

  const validateImportForm = () => {
    if (!form.nhaCungCapId) {
      setModalError('Vui lòng chọn nhà cung cấp.');
      return false;
    }
    if (supplierSachs.length === 0) {
      setModalError('Nhà cung cấp này chưa có đầu sách nào nên không thể lập phiếu nhập.');
      return false;
    }
    for (const row of form.chiTietNhaps) {
      if (!row.sachId) {
        setModalError('Vui lòng chọn đầy đủ đầu sách cho từng dòng nhập.');
        return false;
      }
      if (!row.soLuong || Number(row.soLuong) < 1) {
        setModalError('Số lượng nhập phải lớn hơn hoặc bằng 1.');
        return false;
      }
      if (row.donGia === '' || Number(row.donGia) < 0) {
        setModalError('Đơn giá nhập không được âm.');
        return false;
      }
    }
    setModalError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateImportForm()) return;
    const nhanVienIdToSubmit = lockedToCurrentStaff ? defaultNhanVienId : form.nhanVienId;
    setSubmitting(true);
    setModalError('');
    setError('');
    try {
      const created = await phieuNhapService.create({
        code: form.code || null,
        nhaCungCapId: form.nhaCungCapId,
        nhanVienId: nhanVienIdToSubmit,
        chiTietNhaps: form.chiTietNhaps.map((r) => ({
          sachId: r.sachId,
          soLuong: Number(r.soLuong),
          donGia: Number(r.donGia),
        })),
      });
      const totalImportedCopies = form.chiTietNhaps.reduce((sum, r) => sum + Number(r.soLuong || 0), 0);
      setSuccess(
        `Lập phiếu nhập ${created.code} thành công (+${totalImportedCopies} bản sao). Hãy nhập vị trí kệ để xếp sách vào kho.`
      );
      setModalOpen(false);
      setSupplierSachs([]);
      setForm({
        code: '',
        nhaCungCapId: '',
        nhanVienId: defaultNhanVienId,
        chiTietNhaps: [{ sachId: '', soLuong: 1, donGia: 0 }],
      });
      loadData();
      openXepKeModal(created);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const tongTamTinh = form.chiTietNhaps.reduce((sum, r) => sum + Number(r.soLuong || 0) * Number(r.donGia || 0), 0);
  const canPickBooks = Boolean(form.nhaCungCapId) && !loadingSupplierSachs && supplierSachs.length > 0;

  return (
    <div>
      <PageHeader
        title="Quản lý Phiếu nhập sách"
        subtitle="Nhập sách từ nhà cung cấp, tự động tạo bản sao và xếp vị trí kệ trong kho"
        actions={
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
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
            label: 'Chi tiết sách & Kệ',
            render: (r) =>
              (r.chiTietNhaps || [])
                .map((c) => `${c.tenSach} (x${c.soLuong}${c.viTri ? ` · ${c.viTri}` : ''})`)
                .join(', ') || '—',
          },
          { key: 'tongTien', label: 'Tổng tiền', render: (r) => `${Number(r.tongTien || 0).toLocaleString('vi-VN')} đ` },
        ]}
        renderActions={(row) => (
          <>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              title="Xếp kệ cho sách thuộc phiếu nhập"
              onClick={() => openXepKeModal(row)}
            >
              <MapPin size={14} />
              Xếp kệ
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              title="Xóa phiếu nhập"
              onClick={async () => {
                if (!window.confirm(`Xóa phiếu nhập ${row.code}?`)) return;
                try {
                  await phieuNhapService.remove(row.id);
                  setSuccess('Đã xóa phiếu nhập và thu hồi các bản sao chưa mượn.');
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

      <ModalForm
        open={modalOpen}
        title="Tạo phiếu nhập sách"
        onClose={() => {
          setModalOpen(false);
          setModalError('');
        }}
        onSubmit={handleSubmit}
        submitting={submitting}
        confirmOnSubmit={true}
        onBeforeConfirm={validateImportForm}
        confirmTitle="Xác nhận tạo phiếu nhập sách"
        confirmMessage={`Bạn có chắc chắn muốn tạo phiếu nhập gồm ${form.chiTietNhaps.length} đầu sách với tổng tiền ${tongTamTinh.toLocaleString('vi-VN')} đ không?`}
      >
        <AlertBanner type="error" message={modalError} onClose={() => setModalError('')} />
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Nhà cung cấp *</label>
            <select
              className="form-select"
              required
              value={form.nhaCungCapId}
              onChange={(e) => handleNhaCungCapChange(e.target.value)}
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
            {lockedToCurrentStaff ? (
              <input
                className="form-input"
                type="text"
                value={currentNhanVienLabel}
                disabled
                readOnly
                style={{ backgroundColor: 'var(--color-neutral-bg)', cursor: 'not-allowed' }}
              />
            ) : (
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
            )}
          </div>

          <div className="form-group full">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Chi tiết đầu sách nhập *</label>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addRow} disabled={!canPickBooks}>
                + Thêm dòng
              </button>
            </div>

            {!form.nhaCungCapId ? (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 6,
                  background: '#f8fafc',
                  border: '1px dashed var(--color-border-strong)',
                  color: 'var(--color-text-muted)',
                  fontSize: 13,
                }}
              >
                Vui lòng chọn <strong>Nhà cung cấp</strong> trước để hiển thị các đầu sách thuộc nhà cung cấp đó.
              </div>
            ) : loadingSupplierSachs ? (
              <div style={{ padding: '10px 12px', color: 'var(--color-text-muted)', fontSize: 13 }}>
                Đang tải danh sách đầu sách của nhà cung cấp...
              </div>
            ) : supplierSachs.length === 0 ? (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 6,
                  background: 'var(--color-warning-bg)',
                  color: 'var(--color-warning)',
                  border: '1px solid #fde68a',
                  fontSize: 13,
                }}
              >
                Nhà cung cấp này chưa có đầu sách nào được liên kết. Vui lòng gắn đầu sách ở mục{' '}
                <strong>Danh mục → Nhà cung cấp</strong> hoặc <strong>Quản lý Đầu sách</strong> trước khi lập phiếu nhập.
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 95px 145px 36px',
                    gap: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    padding: '0 2px',
                  }}
                >
                  <span>Đầu sách *</span>
                  <span>Số lượng *</span>
                  <span>Đơn giá (VNĐ) *</span>
                  <span />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {form.chiTietNhaps.map((row, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 95px 145px 36px', gap: 8 }}>
                      <select
                        className="form-select"
                        required
                        aria-label="Đầu sách"
                        value={row.sachId}
                        onChange={(e) => updateRow(idx, 'sachId', e.target.value)}
                      >
                        <option value="">-- Chọn sách --</option>
                        {supplierSachs.map((s) => (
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
                        aria-label="Số lượng"
                        title="Số lượng nhập"
                        value={row.soLuong}
                        onChange={(e) => updateRow(idx, 'soLuong', e.target.value)}
                        placeholder="Số lượng"
                      />
                      <input
                        className="form-input"
                        type="number"
                        min="0"
                        required
                        aria-label="Đơn giá (VNĐ)"
                        title="Đơn giá nhập (VNĐ)"
                        value={row.donGia}
                        onChange={(e) => updateRow(idx, 'donGia', e.target.value)}
                        placeholder="Đơn giá (VNĐ)"
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        title="Xóa dòng"
                        disabled={form.chiTietNhaps.length === 1}
                        onClick={() => removeRow(idx)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div style={{ textAlign: 'right', fontWeight: 700, marginTop: 8 }}>
              Tổng tiền tạm tính: {tongTamTinh.toLocaleString('vi-VN')} đ
            </div>
          </div>
        </div>
      </ModalForm>

      <ModalForm
        open={xepKeModal}
        title={`Xếp kệ để sách — ${xepKeTarget?.code || ''}`}
        submitText="Lưu vị trí kệ"
        onClose={() => {
          setXepKeModal(false);
          setXepKeError('');
        }}
        onSubmit={handleSaveXepKe}
        submitting={xepKeSubmitting}
        confirmOnSubmit={false}
      >
        <AlertBanner type="error" message={xepKeError} onClose={() => setXepKeError('')} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)' }}>
            Chọn kệ để gán hàng loạt cho toàn bộ bản sao của phiếu nhập <strong>{xepKeTarget?.code}</strong> (hoặc bấm{' '}
            <strong>Hủy</strong> để xếp sau).
          </p>
          <button type="button" className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }} onClick={openQuickKeModal}>
            <Plus size={14} />
            Thêm nhanh kệ
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {xepKeRows.map((row, idx) => (
            <div
              key={row.sachId}
              style={{
                display: 'grid',
                gridTemplateColumns: '1.3fr 1fr',
                gap: 12,
                alignItems: 'center',
                padding: '10px 12px',
                borderRadius: 8,
                border: '1px solid var(--color-border)',
                background: '#f8fafc',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                  {row.maSach} - {row.tenSach}
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                  Số bản sao cần xếp kệ: <strong>{row.soLuong} cuốn</strong>
                </div>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Vị trí kệ *</label>
                <select
                  className="form-select"
                  required
                  value={row.viTri}
                  onChange={(e) =>
                    setXepKeRows((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, viTri: e.target.value } : item))
                    )
                  }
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
            </div>
          ))}
        </div>
      </ModalForm>

      <ModalForm
        open={quickKeModal}
        title="Thêm nhanh kệ sách mới"
        submitText="Lưu kệ sách"
        zIndex={1100}
        onClose={() => {
          setQuickKeModal(false);
          setQuickKeError('');
        }}
        onSubmit={handleQuickCreateKe}
        submitting={quickKeSubmitting}
        confirmOnSubmit={true}
        confirmTitle="Xác nhận thêm kệ sách mới"
        confirmMessage={`Bạn có chắc chắn muốn thêm kệ "${quickKeForm.tenKe.trim()}" với sức chứa ${quickKeForm.sucChua} cuốn không?`}
      >
        <AlertBanner type="error" message={quickKeError} onClose={() => setQuickKeError('')} />
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Tên kệ *</label>
            <input
              className="form-input"
              required
              placeholder="VD: Kệ D1"
              value={quickKeForm.tenKe}
              onChange={(e) => setQuickKeForm({ ...quickKeForm, tenKe: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Sức chứa tối đa *</label>
            <input
              className="form-input"
              type="number"
              min="1"
              required
              value={quickKeForm.sucChua}
              onChange={(e) => setQuickKeForm({ ...quickKeForm, sucChua: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Khu vực / Tầng</label>
            <input
              className="form-input"
              placeholder="VD: Tầng 2 - Khu Lịch sử"
              value={quickKeForm.khuVuc}
              onChange={(e) => setQuickKeForm({ ...quickKeForm, khuVuc: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Mô tả</label>
            <textarea
              className="form-textarea"
              value={quickKeForm.moTa}
              onChange={(e) => setQuickKeForm({ ...quickKeForm, moTa: e.target.value })}
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
