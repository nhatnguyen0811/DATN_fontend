import React, { useEffect, useState } from 'react';
import { Plus, RotateCcw, Ban, Trash2, UserPlus } from 'lucide-react';
import { phieuMuonService, phieuTraService } from '../services/nghiepVuService';
import { banDocService, nhanVienService } from '../services/nguoiDungService';
import { banSaoSachService } from '../services/sachService';
import authService from '../services/authService';
import thongKeService from '../services/thongKeService';
import { sanitizePhoneInput, validateBanDocForm } from '../services/validation';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import StatusBadge from '../components/StatusBadge';
import AlertBanner from '../components/AlertBanner';

export default function MuonTraPage() {
  const currentUser = authService.getCurrentUser();
  const isManager = authService.isManager();

  const [tab, setTab] = useState('phieuMuon');
  const [phieuMuons, setPhieuMuons] = useState([]);
  const [phieuTras, setPhieuTras] = useState([]);
  const [lichSu, setLichSu] = useState([]);
  const [banDocs, setBanDocs] = useState([]);
  const [nhanViens, setNhanViens] = useState([]);
  const [banSaoSanSangs, setBanSaoSanSangs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [muonModal, setMuonModal] = useState(false);
  const [muonModalError, setMuonModalError] = useState('');
  const [muonForm, setMuonForm] = useState({
    code: '',
    banDocId: '',
    nhanVienId: currentUser?.nhanVienId || '',
    soNgayMuon: 14,
    danhSachBanSaoId: [],
  });
  const [traModal, setTraModal] = useState(false);
  const [traForm, setTraForm] = useState({
    code: '',
    chiTietMuonId: '',
    nhanVienId: currentUser?.nhanVienId || '',
    trangThaiTra: 'Đã trả',
    ghiChu: '',
  });
  const [quickBanDocModal, setQuickBanDocModal] = useState(false);
  const [quickBanDocForm, setQuickBanDocForm] = useState({
    hoTen: '',
    gioiTinh: 'Nam',
    soDienThoai: '',
    email: '',
    ngaySinh: '',
    ngayHetHan: '',
    diaChi: '',
  });
  const [quickBanDocSubmitting, setQuickBanDocSubmitting] = useState(false);
  const [quickBanDocError, setQuickBanDocError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      const [pm, pt, ls, bd, nv, bs] = await Promise.all([
        phieuMuonService.getAll(),
        phieuTraService.getAll(),
        isManager ? thongKeService.getLichSuMuonTra() : Promise.resolve([]),
        banDocService.getAll({ trangThai: 'Hoạt động' }),
        nhanVienService.getAll(),
        banSaoSachService.getAll({ tinhTrang: 'Sẵn sàng' }),
      ]);
      const nvList = nv || [];
      setPhieuMuons(pm || []);
      setPhieuTras(pt || []);
      setLichSu(ls || []);
      setBanDocs(bd || []);
      setNhanViens(nvList);
      setBanSaoSanSangs(bs || []);

      const resolvedId = resolveCurrentNhanVienId(nvList);
      if (resolvedId) {
        setMuonForm((prev) => ({ ...prev, nhanVienId: prev.nhanVienId || resolvedId }));
        setTraForm((prev) => ({ ...prev, nhanVienId: prev.nhanVienId || resolvedId }));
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

  const openMuonModal = () => {
    setError('');
    setMuonModalError('');
    setMuonForm({
      code: '',
      banDocId: '',
      nhanVienId: defaultNhanVienId,
      soNgayMuon: 14,
      danhSachBanSaoId: [],
    });
    setMuonModal(true);
  };

  const openTraModal = () => {
    setError('');
    setTraForm({
      code: '',
      chiTietMuonId: '',
      nhanVienId: defaultNhanVienId,
      trangThaiTra: 'Đã trả',
      ghiChu: '',
    });
    setTraModal(true);
  };

  const openQuickBanDocModal = () => {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    setQuickBanDocError('');
    setQuickBanDocForm({
      hoTen: '',
      gioiTinh: 'Nam',
      soDienThoai: '',
      email: '',
      ngaySinh: '',
      ngayHetHan: nextYear.toISOString().slice(0, 10),
      diaChi: '',
    });
    setQuickBanDocModal(true);
  };

  const handleQuickCreateBanDoc = async (e) => {
    e.preventDefault();
    const validationErr = validateBanDocForm(quickBanDocForm);
    if (validationErr) {
      setQuickBanDocError(validationErr);
      return;
    }
    setQuickBanDocSubmitting(true);
    setQuickBanDocError('');
    try {
      const created = await banDocService.create({
        code: null,
        hoTen: quickBanDocForm.hoTen.trim(),
        gioiTinh: quickBanDocForm.gioiTinh,
        soDienThoai: quickBanDocForm.soDienThoai ? quickBanDocForm.soDienThoai.trim() : null,
        email: quickBanDocForm.email ? quickBanDocForm.email.trim() : null,
        ngaySinh: quickBanDocForm.ngaySinh || null,
        ngayHetHan: quickBanDocForm.ngayHetHan || null,
        diaChi: quickBanDocForm.diaChi || null,
        trangThai: 'Hoạt động',
      });
      setBanDocs((prev) => [...prev, created]);
      setMuonForm((prev) => ({ ...prev, banDocId: created.id }));
      setSuccess(`Đã thêm nhanh bạn đọc "${created.hoTen}" (${created.code}) và chọn sẵn vào phiếu mượn.`);
      setQuickBanDocModal(false);
    } catch (err) {
      setQuickBanDocError(err.message);
    } finally {
      setQuickBanDocSubmitting(false);
    }
  };

  const toggleBanSao = (id) => {
    setMuonForm((prev) => ({
      ...prev,
      danhSachBanSaoId: prev.danhSachBanSaoId.includes(id)
        ? prev.danhSachBanSaoId.filter((x) => x !== id)
        : [...prev.danhSachBanSaoId, id],
    }));
  };

  const handleLapPhieu = async (e) => {
    e.preventDefault();
    if (muonForm.danhSachBanSaoId.length === 0) {
      setMuonModalError('Vui lòng chọn ít nhất một bản sao sách sẵn sàng.');
      return;
    }
    const nhanVienIdToSubmit = lockedToCurrentStaff ? defaultNhanVienId : muonForm.nhanVienId;
    setSubmitting(true);
    setMuonModalError('');
    setError('');
    try {
      await phieuMuonService.lapPhieuMuon({
        code: muonForm.code || null,
        banDocId: muonForm.banDocId,
        nhanVienId: nhanVienIdToSubmit,
        soNgayMuon: Number(muonForm.soNgayMuon),
        danhSachBanSaoId: muonForm.danhSachBanSaoId,
      });
      setSuccess('Lập phiếu mượn thành công.');
      setMuonModal(false);
      setMuonForm({
        code: '',
        banDocId: '',
        nhanVienId: defaultNhanVienId,
        soNgayMuon: 14,
        danhSachBanSaoId: [],
      });
      loadData();
    } catch (err) {
      setMuonModalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTraSach = async (e) => {
    e.preventDefault();
    const nhanVienIdToSubmit = lockedToCurrentStaff ? defaultNhanVienId : traForm.nhanVienId;
    setSubmitting(true);
    setError('');
    try {
      await phieuTraService.traSach({
        code: traForm.code || null,
        chiTietMuonId: traForm.chiTietMuonId,
        nhanVienId: nhanVienIdToSubmit,
        trangThaiTra: traForm.trangThaiTra,
        ghiChu: traForm.ghiChu || null,
      });
      setSuccess('Ghi nhận trả sách thành công.');
      setTraModal(false);
      setTraForm({
        code: '',
        chiTietMuonId: '',
        nhanVienId: defaultNhanVienId,
        trangThaiTra: 'Đã trả',
        ghiChu: '',
      });
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleHuyPhieu = async (row) => {
    if (!window.confirm(`Hủy phiếu mượn "${row.code}"?`)) return;
    try {
      await phieuMuonService.huyPhieuMuon(row.id);
      setSuccess(`Đã hủy phiếu mượn ${row.code}.`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeletePhieu = async (row) => {
    if (!window.confirm(`Xóa phiếu mượn "${row.code}"?`)) return;
    try {
      await phieuMuonService.remove(row.id);
      setSuccess('Đã xóa phiếu mượn.');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const chiTietChuaTras = phieuMuons.flatMap((pm) =>
    (pm.chiTietMuons || [])
      .filter((ct) => ct.trangThaiTra === 'Chưa trả')
      .map((ct) => ({ ...ct, maPhieu: pm.code, tenBanDoc: pm.tenBanDoc }))
  );

  return (
    <div>
      <PageHeader
        title="Nghiệp vụ Mượn – Trả sách"
        subtitle="Lập phiếu mượn, ghi nhận trả sách và theo dõi lịch sử lưu thông"
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={openMuonModal}>
              <Plus size={16} />
              Lập phiếu mượn
            </button>
            <button type="button" className="btn btn-success" onClick={openTraModal}>
              <RotateCcw size={16} />
              Trả sách
            </button>
          </>
        }
      />

      <div className="tabs">
        <button type="button" className={`tab-btn${tab === 'phieuMuon' ? ' active' : ''}`} onClick={() => setTab('phieuMuon')}>
          Phiếu mượn ({phieuMuons.length})
        </button>
        <button type="button" className={`tab-btn${tab === 'phieuTra' ? ' active' : ''}`} onClick={() => setTab('phieuTra')}>
          Phiếu trả ({phieuTras.length})
        </button>
        {isManager && (
          <button type="button" className={`tab-btn${tab === 'lichSu' ? ' active' : ''}`} onClick={() => setTab('lichSu')}>
            Báo cáo lịch sử mượn – trả
          </button>
        )}
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      {tab === 'phieuMuon' && (
        <DataTable
          loading={loading}
          data={phieuMuons}
          columns={[
            { key: 'code', label: 'Mã phiếu', render: (r) => <span className="code-chip">{r.code}</span> },
            { key: 'tenBanDoc', label: 'Bạn đọc', render: (r) => `${r.maBanDoc} - ${r.tenBanDoc}` },
            { key: 'tenNhanVien', label: 'Nhân viên lập' },
            { key: 'ngayMuon', label: 'Ngày mượn' },
            { key: 'hanTra', label: 'Hạn trả' },
            {
              key: 'chiTietMuons',
              label: 'Bản sao',
              render: (r) => (r.chiTietMuons || []).map((c) => `${c.maBanSao} (${c.trangThaiTra})`).join(', ') || '—',
            },
            { key: 'trangThai', label: 'Trạng thái', render: (r) => <StatusBadge value={r.trangThai} /> },
          ]}
          renderActions={(row) => (
            <>
              {row.trangThai === 'Đang mượn' && (
                <button type="button" className="btn btn-warning btn-sm" title="Hủy phiếu" onClick={() => handleHuyPhieu(row)}>
                  <Ban size={14} />
                </button>
              )}
              {row.trangThai === 'Đã hủy' && (
                <button type="button" className="btn btn-danger btn-sm" title="Xóa phiếu" onClick={() => handleDeletePhieu(row)}>
                  <Trash2 size={14} />
                </button>
              )}
            </>
          )}
        />
      )}

      {tab === 'phieuTra' && (
        <DataTable
          loading={loading}
          data={phieuTras}
          columns={[
            { key: 'code', label: 'Mã phiếu trả', render: (r) => <span className="code-chip">{r.code}</span> },
            { key: 'maPhieu', label: 'Mã phiếu mượn' },
            { key: 'tenNhanVien', label: 'Nhân viên nhận' },
            { key: 'ngayTra', label: 'Ngày trả' },
            { key: 'ghiChu', label: 'Ghi chú' },
          ]}
        />
      )}

      {tab === 'lichSu' && (
        <DataTable
          loading={loading}
          data={lichSu}
          rowKey="maVach"
          columns={[
            { key: 'maPhieu', label: 'Mã phiếu', render: (r) => <span className="code-chip">{r.maPhieu}</span> },
            { key: 'tenBanDoc', label: 'Bạn đọc' },
            { key: 'tenSach', label: 'Tên sách' },
            { key: 'maBanSao', label: 'Mã bản sao' },
            { key: 'ngayMuon', label: 'Ngày mượn' },
            { key: 'hanTra', label: 'Hạn trả' },
            { key: 'ngayTraThucTe', label: 'Ngày trả thực tế' },
            { key: 'trangThaiTra', label: 'Trạng thái', render: (r) => <StatusBadge value={r.trangThaiTra} /> },
          ]}
        />
      )}

      <ModalForm
        open={muonModal}
        title="Lập phiếu mượn sách"
        submitText="Tạo phiếu mượn"
        onClose={() => {
          setMuonModal(false);
          setMuonModalError('');
        }}
        onSubmit={handleLapPhieu}
        submitting={submitting}
        confirmOnSubmit={true}
        onBeforeConfirm={() => {
          if (muonForm.danhSachBanSaoId.length === 0) {
            setMuonModalError('Vui lòng chọn ít nhất một bản sao sách sẵn sàng.');
            return false;
          }
          setMuonModalError('');
          return true;
        }}
        confirmTitle="Xác nhận lập phiếu mượn"
        confirmMessage={() => {
          const selectedBd = banDocs.find((bd) => bd.id === muonForm.banDocId);
          const bdLabel = selectedBd ? `${selectedBd.hoTen} (${selectedBd.code})` : 'đã chọn';
          return `Bạn có chắc chắn muốn lập phiếu mượn ${muonForm.danhSachBanSaoId.length} bản sao cho bạn đọc ${bdLabel} trong ${muonForm.soNgayMuon} ngày không?`;
        }}
      >
        <AlertBanner type="error" message={muonModalError} onClose={() => setMuonModalError('')} />
        <div className="form-grid">
          <div className="form-group full">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <label className="form-label">Bạn đọc *</label>
              <button type="button" className="btn btn-secondary btn-sm" onClick={openQuickBanDocModal}>
                <UserPlus size={14} />
                Thêm nhanh bạn đọc
              </button>
            </div>
            <select
              className="form-select"
              required
              value={muonForm.banDocId}
              onChange={(e) => setMuonForm({ ...muonForm, banDocId: e.target.value })}
            >
              <option value="">-- Chọn bạn đọc --</option>
              {banDocs.map((bd) => (
                <option key={bd.id} value={bd.id}>
                  {bd.code} - {bd.hoTen}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Số ngày mượn *</label>
            <input
              className="form-input"
              type="number"
              min="1"
              required
              value={muonForm.soNgayMuon}
              onChange={(e) => setMuonForm({ ...muonForm, soNgayMuon: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Nhân viên lập *</label>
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
                value={muonForm.nhanVienId}
                onChange={(e) => setMuonForm({ ...muonForm, nhanVienId: e.target.value })}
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
            <label className="form-label">Chọn bản sao sẵn sàng *</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
              {banSaoSanSangs.map((bs) => (
                <label
                  key={bs.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 10px',
                    borderRadius: 6,
                    border: '1px solid var(--color-border)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={muonForm.danhSachBanSaoId.includes(bs.id)}
                    onChange={() => toggleBanSao(bs.id)}
                  />
                  <span>
                    <strong>{bs.code}</strong> ({bs.maVach}) — {bs.tenSach}
                  </span>
                </label>
              ))}
              {banSaoSanSangs.length === 0 && (
                <span style={{ color: 'var(--color-text-muted)' }}>Không có bản sao nào sẵn sàng.</span>
              )}
            </div>
          </div>
        </div>
      </ModalForm>

      <ModalForm
        open={traModal}
        title="Ghi nhận trả sách"
        submitText="Xác nhận trả"
        onClose={() => setTraModal(false)}
        onSubmit={handleTraSach}
        submitting={submitting}
        confirmOnSubmit={true}
        confirmTitle="Xác nhận ghi nhận trả sách"
        confirmMessage={`Bạn có chắc chắn muốn tạo phiếu trả sách với tình trạng "${traForm.trangThaiTra}" không?`}
      >
        <div className="form-grid">
          <div className="form-group full">
            <label className="form-label">Chi tiết mượn đang chờ trả *</label>
            <select
              className="form-select"
              required
              value={traForm.chiTietMuonId}
              onChange={(e) => setTraForm({ ...traForm, chiTietMuonId: e.target.value })}
            >
              <option value="">-- Chọn sách cần trả --</option>
              {chiTietChuaTras.map((ct) => (
                <option key={ct.id} value={ct.id}>
                  {ct.maPhieu} | {ct.maBanSao} - {ct.tenSach} ({ct.tenBanDoc})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Nhân viên tiếp nhận *</label>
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
                value={traForm.nhanVienId}
                onChange={(e) => setTraForm({ ...traForm, nhanVienId: e.target.value })}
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
          <div className="form-group">
            <label className="form-label">Tình trạng trả *</label>
            <select
              className="form-select"
              value={traForm.trangThaiTra}
              onChange={(e) => setTraForm({ ...traForm, trangThaiTra: e.target.value })}
            >
              <option value="Đã trả">Đã trả (Nguyên vẹn)</option>
              <option value="Hư hỏng">Hư hỏng</option>
              <option value="Mất">Mất</option>
            </select>
          </div>
          <div className="form-group full">
            <label className="form-label">Ghi chú</label>
            <input
              className="form-input"
              value={traForm.ghiChu}
              onChange={(e) => setTraForm({ ...traForm, ghiChu: e.target.value })}
              placeholder="VD: Sách nguyên vẹn"
            />
          </div>
        </div>
      </ModalForm>

      <ModalForm
        open={quickBanDocModal}
        title="Thêm nhanh bạn đọc"
        submitText="Lưu & Chọn bạn đọc"
        zIndex={1100}
        onClose={() => setQuickBanDocModal(false)}
        onSubmit={handleQuickCreateBanDoc}
        submitting={quickBanDocSubmitting}
        confirmOnSubmit={true}
        onBeforeConfirm={() => {
          const validationErr = validateBanDocForm(quickBanDocForm);
          if (validationErr) {
            setQuickBanDocError(validationErr);
            return false;
          }
          setQuickBanDocError('');
          return true;
        }}
        confirmTitle="Xác nhận thêm nhanh bạn đọc"
        confirmMessage={`Bạn có chắc chắn muốn thêm nhanh bạn đọc "${quickBanDocForm.hoTen.trim()}" và chọn vào phiếu mượn không?`}
      >
        <AlertBanner type="error" message={quickBanDocError} onClose={() => setQuickBanDocError('')} />
        <div className="form-grid">
          <div className="form-group full">
            <label className="form-label">Họ tên *</label>
            <input
              className="form-input"
              required
              value={quickBanDocForm.hoTen}
              onChange={(e) => setQuickBanDocForm({ ...quickBanDocForm, hoTen: e.target.value })}
              placeholder="Nhập họ tên bạn đọc"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Số điện thoại</label>
            <input
              className="form-input"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="0987654321"
              value={quickBanDocForm.soDienThoai}
              onChange={(e) => setQuickBanDocForm({ ...quickBanDocForm, soDienThoai: sanitizePhoneInput(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="text"
              placeholder="ten@gmail.com"
              value={quickBanDocForm.email}
              onChange={(e) => setQuickBanDocForm({ ...quickBanDocForm, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Giới tính</label>
            <select
              className="form-select"
              value={quickBanDocForm.gioiTinh}
              onChange={(e) => setQuickBanDocForm({ ...quickBanDocForm, gioiTinh: e.target.value })}
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Ngày sinh</label>
            <input
              className="form-input"
              type="date"
              value={quickBanDocForm.ngaySinh}
              onChange={(e) => setQuickBanDocForm({ ...quickBanDocForm, ngaySinh: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ngày hết hạn thẻ</label>
            <input
              className="form-input"
              type="date"
              value={quickBanDocForm.ngayHetHan}
              onChange={(e) => setQuickBanDocForm({ ...quickBanDocForm, ngayHetHan: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Địa chỉ</label>
            <input
              className="form-input"
              value={quickBanDocForm.diaChi}
              onChange={(e) => setQuickBanDocForm({ ...quickBanDocForm, diaChi: e.target.value })}
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
