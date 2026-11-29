import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2, ShieldOff, Trash2 } from 'lucide-react';
import { datTruocService, phieuPhatService, phieuMuonService } from '../services/nghiepVuService';
import { banDocService } from '../services/nguoiDungService';
import { sachService } from '../services/sachService';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import StatusBadge from '../components/StatusBadge';
import AlertBanner from '../components/AlertBanner';

export default function DatTruocPhatPage() {
  const [tab, setTab] = useState('datTruoc');
  const [datTruocs, setDatTruocs] = useState([]);
  const [phieuPhats, setPhieuPhats] = useState([]);
  const [banDocs, setBanDocs] = useState([]);
  const [sachs, setSachs] = useState([]);
  const [chiTietMuons, setChiTietMuons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [dtModal, setDtModal] = useState(false);
  const [dtForm, setDtForm] = useState({ code: '', banDocId: '', sachId: '', hanNhan: '' });
  const [ppModal, setPpModal] = useState(false);
  const [ppForm, setPpForm] = useState({ code: '', chiTietMuonId: '', lyDo: '', soTien: 0 });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [dt, pp, bd, s, pm] = await Promise.all([
        datTruocService.getAll(),
        phieuPhatService.getAll(),
        banDocService.getAll(),
        sachService.getAll(),
        phieuMuonService.getAll(),
      ]);
      setDatTruocs(dt || []);
      setPhieuPhats(pp || []);
      setBanDocs(bd || []);
      setSachs(s || []);
      setChiTietMuons((pm || []).flatMap((p) => (p.chiTietMuons || []).map((c) => ({ ...c, maPhieu: p.code }))));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateDatTruoc = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await datTruocService.create({
        code: dtForm.code || null,
        banDocId: dtForm.banDocId,
        sachId: dtForm.sachId,
        hanNhan: dtForm.hanNhan || null,
      });
      setSuccess('Tạo phiếu đặt trước thành công.');
      setDtModal(false);
      setDtForm({ code: '', banDocId: '', sachId: '', hanNhan: '' });
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePhieuPhat = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await phieuPhatService.create({
        code: ppForm.code || null,
        chiTietMuonId: ppForm.chiTietMuonId,
        lyDo: ppForm.lyDo,
        soTien: Number(ppForm.soTien),
      });
      setSuccess('Lập phiếu phạt thành công.');
      setPpModal(false);
      setPpForm({ code: '', chiTietMuonId: '', lyDo: '', soTien: 0 });
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleThanhToan = async (row) => {
    try {
      await phieuPhatService.thanhToan(row.id);
      setSuccess(`Đã xác nhận thanh toán phiếu phạt ${row.code}.`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMienPhat = async (row) => {
    try {
      await phieuPhatService.mienPhat(row.id);
      setSuccess(`Đã miễn phiếu phạt ${row.code}.`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Đặt trước & Phiếu phạt"
        subtitle="Quản lý yêu cầu đặt trước sách và xử lý thu/miễn tiền phạt"
        actions={
          tab === 'datTruoc' ? (
            <button type="button" className="btn btn-primary" onClick={() => setDtModal(true)}>
              <Plus size={16} />
              Tạo đặt trước
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setPpModal(true)}>
              <Plus size={16} />
              Lập phiếu phạt
            </button>
          )
        }
      />

      <div className="tabs">
        <button type="button" className={`tab-btn${tab === 'datTruoc' ? ' active' : ''}`} onClick={() => setTab('datTruoc')}>
          Đặt trước ({datTruocs.length})
        </button>
        <button type="button" className={`tab-btn${tab === 'phieuPhat' ? ' active' : ''}`} onClick={() => setTab('phieuPhat')}>
          Phiếu phạt ({phieuPhats.length})
        </button>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      {tab === 'datTruoc' ? (
        <DataTable
          loading={loading}
          data={datTruocs}
          columns={[
            { key: 'code', label: 'Mã đặt trước', render: (r) => <span className="code-chip">{r.code}</span> },
            { key: 'tenBanDoc', label: 'Bạn đọc' },
            { key: 'tenSach', label: 'Tên sách' },
            { key: 'ngayDat', label: 'Ngày đặt' },
            { key: 'hanNhan', label: 'Hạn nhận' },
            { key: 'trangThai', label: 'Trạng thái', render: (r) => <StatusBadge value={r.trangThai} /> },
          ]}
          renderActions={(row) => (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={async () => {
                if (!window.confirm(`Xóa đặt trước ${row.code}?`)) return;
                try {
                  await datTruocService.remove(row.id);
                  setSuccess('Đã xóa phiếu đặt trước.');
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
      ) : (
        <DataTable
          loading={loading}
          data={phieuPhats}
          columns={[
            { key: 'code', label: 'Mã phiếu phạt', render: (r) => <span className="code-chip">{r.code}</span> },
            { key: 'maChiTiet', label: 'Mã chi tiết mượn' },
            { key: 'lyDo', label: 'Lý do' },
            { key: 'soTien', label: 'Số tiền', render: (r) => `${Number(r.soTien || 0).toLocaleString('vi-VN')} đ` },
            { key: 'ngayLap', label: 'Ngày lập' },
            { key: 'trangThai', label: 'Trạng thái', render: (r) => <StatusBadge value={r.trangThai} /> },
          ]}
          renderActions={(row) =>
            row.trangThai === 'Chưa thanh toán' ? (
              <>
                <button type="button" className="btn btn-success btn-sm" title="Thanh toán" onClick={() => handleThanhToan(row)}>
                  <CheckCircle2 size={14} />
                </button>
                <button type="button" className="btn btn-secondary btn-sm" title="Miễn phạt" onClick={() => handleMienPhat(row)}>
                  <ShieldOff size={14} />
                </button>
              </>
            ) : null
          }
        />
      )}

      <ModalForm
        open={dtModal}
        title="Tạo phiếu đặt trước sách"
        onClose={() => setDtModal(false)}
        onSubmit={handleCreateDatTruoc}
        submitting={submitting}
      >
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Mã đặt trước (để trống để tự sinh)</label>
            <input className="form-input" value={dtForm.code} onChange={(e) => setDtForm({ ...dtForm, code: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Hạn nhận sách</label>
            <input className="form-input" type="date" value={dtForm.hanNhan} onChange={(e) => setDtForm({ ...dtForm, hanNhan: e.target.value })} />
          </div>
          <div className="form-group full">
            <label className="form-label">Bạn đọc *</label>
            <select className="form-select" required value={dtForm.banDocId} onChange={(e) => setDtForm({ ...dtForm, banDocId: e.target.value })}>
              <option value="">-- Chọn bạn đọc --</option>
              {banDocs.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} - {b.hoTen}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group full">
            <label className="form-label">Đầu sách *</label>
            <select className="form-select" required value={dtForm.sachId} onChange={(e) => setDtForm({ ...dtForm, sachId: e.target.value })}>
              <option value="">-- Chọn sách --</option>
              {sachs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} - {s.tenSach}
                </option>
              ))}
            </select>
          </div>
        </div>
      </ModalForm>

      <ModalForm
        open={ppModal}
        title="Lập phiếu phạt"
        onClose={() => setPpModal(false)}
        onSubmit={handleCreatePhieuPhat}
        submitting={submitting}
      >
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Mã phiếu phạt (để trống để tự sinh)</label>
            <input className="form-input" value={ppForm.code} onChange={(e) => setPpForm({ ...ppForm, code: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Số tiền phạt (VNĐ) *</label>
            <input
              className="form-input"
              type="number"
              min="0"
              required
              value={ppForm.soTien}
              onChange={(e) => setPpForm({ ...ppForm, soTien: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Chi tiết mượn *</label>
            <select
              className="form-select"
              required
              value={ppForm.chiTietMuonId}
              onChange={(e) => setPpForm({ ...ppForm, chiTietMuonId: e.target.value })}
            >
              <option value="">-- Chọn chi tiết mượn --</option>
              {chiTietMuons.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.maPhieu} | {c.code} - {c.tenSach}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group full">
            <label className="form-label">Lý do phạt *</label>
            <input
              className="form-input"
              required
              value={ppForm.lyDo}
              onChange={(e) => setPpForm({ ...ppForm, lyDo: e.target.value })}
              placeholder="VD: Trả sách quá hạn 5 ngày / Hư hỏng bìa"
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}

