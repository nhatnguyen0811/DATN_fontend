import React, { useEffect, useState } from 'react';
import { BookOpen, BookMarked, AlertTriangle, Banknote, RefreshCw } from 'lucide-react';
import thongKeService from '../services/thongKeService';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import AlertBanner from '../components/AlertBanner';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('quaHan');
  const [thongKeSach, setThongKeSach] = useState([]);
  const [dangMuon, setDangMuon] = useState([]);
  const [quaHan, setQuaHan] = useState([]);
  const [lichSu, setLichSu] = useState([]);
  const [tongPhat, setTongPhat] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [tkSach, dm, qh, ls, phat] = await Promise.all([
        thongKeService.getThongKeSach(),
        thongKeService.getSachDangMuon(),
        thongKeService.getSachQuaHan(),
        thongKeService.getLichSuMuonTra(),
        thongKeService.getTongTienPhat(),
      ]);
      setThongKeSach(tkSach || []);
      setDangMuon(dm || []);
      setQuaHan(qh || []);
      setLichSu(ls || []);
      setTongPhat(phat?.tongTienPhatChuaThanhToan ?? 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const tongBanSao = thongKeSach.reduce((sum, item) => sum + (item.tongSoBanSao || 0), 0);

  return (
    <div>
      <PageHeader
        title="Thống kê & Báo cáo"
        subtitle="Phân hệ dành riêng cho Quản lý: theo dõi tồn kho, sách đang mượn, quá hạn, lịch sử lưu thông và công nợ phạt"
        actions={
          <button type="button" className="btn btn-secondary" onClick={loadData}>
            <RefreshCw size={15} />
            Làm mới báo cáo
          </button>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      <div className="stats-grid">
        <StatCard
          label="Đầu sách / Tổng bản sao"
          value={`${thongKeSach.length} / ${tongBanSao}`}
          icon={BookOpen}
          iconBg="#e8eff7"
          iconColor="#1e3a5f"
        />
        <StatCard
          label="Bản sao đang mượn"
          value={dangMuon.length}
          icon={BookMarked}
          iconBg="#dbeafe"
          iconColor="#1d4ed8"
        />
        <StatCard
          label="Sách quá hạn"
          value={quaHan.length}
          icon={AlertTriangle}
          iconBg="#fee2e2"
          iconColor="#b91c1c"
        />
        <StatCard
          label="Tiền phạt chưa thu"
          value={`${Number(tongPhat).toLocaleString('vi-VN')} đ`}
          icon={Banknote}
          iconBg="#fef3c7"
          iconColor="#b45309"
        />
      </div>

      <div className="tabs">
        <button type="button" className={`tab-btn${activeTab === 'quaHan' ? ' active' : ''}`} onClick={() => setActiveTab('quaHan')}>
          Sách quá hạn ({quaHan.length})
        </button>
        <button type="button" className={`tab-btn${activeTab === 'dangMuon' ? ' active' : ''}`} onClick={() => setActiveTab('dangMuon')}>
          Sách đang mượn ({dangMuon.length})
        </button>
        <button type="button" className={`tab-btn${activeTab === 'tonKho' ? ' active' : ''}`} onClick={() => setActiveTab('tonKho')}>
          Báo cáo tồn kho ({thongKeSach.length})
        </button>
        <button type="button" className={`tab-btn${activeTab === 'lichSu' ? ' active' : ''}`} onClick={() => setActiveTab('lichSu')}>
          Lịch sử mượn – trả ({lichSu.length})
        </button>
      </div>

      {activeTab === 'quaHan' && (
        <DataTable
          loading={loading}
          data={quaHan}
          rowKey="banSaoSachId"
          emptyMessage="Hiện không có sách quá hạn."
          columns={[
            { key: 'maPhieu', label: 'Mã phiếu', render: (r) => <span className="code-chip">{r.maPhieu}</span> },
            { key: 'hoTen', label: 'Bạn đọc' },
            { key: 'tenSach', label: 'Tên sách' },
            { key: 'maBanSao', label: 'Mã bản sao' },
            { key: 'ngayMuon', label: 'Ngày mượn' },
            { key: 'hanTra', label: 'Hạn trả' },
            { key: 'tinhTrangMuon', label: 'Tình trạng', render: (r) => <StatusBadge value={r.tinhTrangMuon} /> },
          ]}
        />
      )}

      {activeTab === 'dangMuon' && (
        <DataTable
          loading={loading}
          data={dangMuon}
          rowKey="banSaoSachId"
          emptyMessage="Hiện không có sách nào đang mượn."
          columns={[
            { key: 'maPhieu', label: 'Mã phiếu', render: (r) => <span className="code-chip">{r.maPhieu}</span> },
            { key: 'hoTen', label: 'Bạn đọc' },
            { key: 'tenSach', label: 'Tên sách' },
            { key: 'maBanSao', label: 'Mã bản sao' },
            { key: 'ngayMuon', label: 'Ngày mượn' },
            { key: 'hanTra', label: 'Hạn trả' },
            { key: 'tinhTrangMuon', label: 'Tình trạng', render: (r) => <StatusBadge value={r.tinhTrangMuon} /> },
          ]}
        />
      )}

      {activeTab === 'tonKho' && (
        <DataTable
          loading={loading}
          data={thongKeSach}
          rowKey="sachId"
          emptyMessage="Chưa có dữ liệu sách."
          columns={[
            { key: 'maSach', label: 'Mã sách', render: (r) => <span className="code-chip">{r.maSach}</span> },
            { key: 'tenSach', label: 'Tên sách' },
            { key: 'tenTheLoai', label: 'Thể loại' },
            { key: 'tongSoBanSao', label: 'Tổng bản sao' },
            { key: 'soLuongSanSang', label: 'Sẵn sàng' },
            { key: 'soLuongDangMuon', label: 'Đang mượn' },
          ]}
        />
      )}

      {activeTab === 'lichSu' && (
        <DataTable
          loading={loading}
          data={lichSu}
          rowKey="maVach"
          emptyMessage="Chưa có lịch sử mượn – trả."
          columns={[
            { key: 'maPhieu', label: 'Mã phiếu', render: (r) => <span className="code-chip">{r.maPhieu}</span> },
            { key: 'tenBanDoc', label: 'Bạn đọc' },
            { key: 'nhanVienLap', label: 'Nhân viên lập' },
            { key: 'tenSach', label: 'Tên sách' },
            { key: 'maBanSao', label: 'Mã bản sao' },
            { key: 'ngayMuon', label: 'Ngày mượn' },
            { key: 'hanTra', label: 'Hạn trả' },
            { key: 'ngayTraThucTe', label: 'Ngày trả thực tế' },
            { key: 'trangThaiTra', label: 'Trạng thái', render: (r) => <StatusBadge value={r.trangThaiTra} /> },
          ]}
        />
      )}
    </div>
  );
}
