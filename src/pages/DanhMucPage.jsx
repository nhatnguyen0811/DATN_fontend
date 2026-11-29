import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { theLoaiService, tacGiaService, nhaXuatBanService, nhaCungCapService } from '../services/danhMucService';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import AlertBanner from '../components/AlertBanner';

const TABS = [
  {
    key: 'theLoai',
    label: 'Thể loại',
    service: theLoaiService,
    fields: [
      { key: 'code', label: 'Mã thể loại *', required: true },
      { key: 'tenTheLoai', label: 'Tên thể loại *', required: true },
      { key: 'moTa', label: 'Mô tả', type: 'textarea', full: true },
    ],
  },
  {
    key: 'tacGia',
    label: 'Tác giả',
    service: tacGiaService,
    fields: [
      { key: 'code', label: 'Mã tác giả *', required: true },
      { key: 'tenTacGia', label: 'Tên tác giả *', required: true },
      { key: 'ngaySinh', label: 'Ngày sinh', type: 'date' },
      { key: 'quocTich', label: 'Quốc tịch' },
      { key: 'tieuSu', label: 'Tiểu sử', type: 'textarea', full: true },
    ],
  },
  {
    key: 'nhaXuatBan',
    label: 'Nhà xuất bản',
    service: nhaXuatBanService,
    fields: [
      { key: 'code', label: 'Mã NXB *', required: true },
      { key: 'tenNxb', label: 'Tên NXB *', required: true },
      { key: 'soDienThoai', label: 'Số điện thoại' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'diaChi', label: 'Địa chỉ', full: true },
    ],
  },
  {
    key: 'nhaCungCap',
    label: 'Nhà cung cấp',
    service: nhaCungCapService,
    fields: [
      { key: 'code', label: 'Mã NCC *', required: true },
      { key: 'tenNcc', label: 'Tên nhà cung cấp *', required: true },
      { key: 'soDienThoai', label: 'Số điện thoại' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'diaChi', label: 'Địa chỉ', full: true },
    ],
  },
];

export default function DanhMucPage() {
  const [activeKey, setActiveKey] = useState('theLoai');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const currentTab = TABS.find((t) => t.key === activeKey);

  const loadData = async (tab = currentTab) => {
    setLoading(true);
    setError('');
    try {
      const data = await tab.service.getAll();
      setItems(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(currentTab);
  }, [activeKey]);

  const openCreate = () => {
    setEditingId(null);
    const init = {};
    currentTab.fields.forEach((f) => {
      init[f.key] = '';
    });
    setForm(init);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    const init = {};
    currentTab.fields.forEach((f) => {
      init[f.key] = row[f.key] ?? '';
    });
    setForm(init);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = { ...form };
      Object.keys(payload).forEach((k) => {
        if (payload[k] === '') payload[k] = null;
      });
      if (editingId) {
        await currentTab.service.update(editingId, payload);
        setSuccess(`Cập nhật ${currentTab.label.toLowerCase()} thành công.`);
      } else {
        await currentTab.service.create(payload);
        setSuccess(`Thêm ${currentTab.label.toLowerCase()} thành công.`);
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
    if (!window.confirm(`Xóa bản ghi mã "${row.code}"?`)) return;
    try {
      await currentTab.service.remove(row.id);
      setSuccess('Đã xóa bản ghi.');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Danh mục & Nhà cung cấp"
        subtitle="Quản lý Thể loại, Tác giả, Nhà xuất bản và Nhà cung cấp sách"
        actions={
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Thêm {currentTab.label}
          </button>
        }
      />

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`tab-btn${activeKey === t.key ? ' active' : ''}`}
            onClick={() => setActiveKey(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <DataTable
        loading={loading}
        data={items}
        columns={currentTab.fields.map((f) => ({
          key: f.key,
          label: f.label.replace(' *', ''),
          render: f.key === 'code' ? (r) => <span className="code-chip">{r.code}</span> : undefined,
        }))}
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
        title={`${editingId ? 'Cập nhật' : 'Thêm'} ${currentTab.label}`}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitting={submitting}
      >
        <div className="form-grid">
          {currentTab.fields.map((f) => (
            <div key={f.key} className={`form-group${f.full ? ' full' : ''}`}>
              <label className="form-label">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea
                  className="form-textarea"
                  value={form[f.key] ?? ''}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                />
              ) : (
                <input
                  className="form-input"
                  type={f.type || 'text'}
                  required={Boolean(f.required)}
                  value={form[f.key] ?? ''}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                />
              )}
            </div>
          ))}
        </div>
      </ModalForm>
    </div>
  );
}

