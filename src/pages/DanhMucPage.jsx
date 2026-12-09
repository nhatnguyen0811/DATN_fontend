import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { theLoaiService, tacGiaService, nhaXuatBanService, nhaCungCapService, keSachService } from '../services/danhMucService';
import { sachService } from '../services/sachService';
import { sanitizePhoneInput, validateContactFields } from '../services/validation';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ModalForm from '../components/ModalForm';
import AlertBanner from '../components/AlertBanner';

const TABS = [
  {
    key: 'theLoai',
    label: 'Thể loại',
    nameKey: 'tenTheLoai',
    service: theLoaiService,
    fields: [
      { key: 'code', label: 'Mã thể loại', hideInForm: true },
      { key: 'tenTheLoai', label: 'Tên thể loại *', required: true, full: true },
      { key: 'moTa', label: 'Mô tả', type: 'textarea', full: true },
    ],
  },
  {
    key: 'tacGia',
    label: 'Tác giả',
    nameKey: 'tenTacGia',
    service: tacGiaService,
    fields: [
      { key: 'code', label: 'Mã tác giả', hideInForm: true },
      { key: 'tenTacGia', label: 'Tên tác giả *', required: true, full: true },
      { key: 'ngaySinh', label: 'Ngày sinh', type: 'date' },
      { key: 'quocTich', label: 'Quốc tịch' },
      { key: 'tieuSu', label: 'Tiểu sử', type: 'textarea', full: true },
    ],
  },
  {
    key: 'nhaXuatBan',
    label: 'Nhà xuất bản',
    nameKey: 'tenNxb',
    service: nhaXuatBanService,
    fields: [
      { key: 'code', label: 'Mã NXB', hideInForm: true },
      { key: 'tenNxb', label: 'Tên NXB *', required: true, full: true },
      { key: 'soDienThoai', label: 'Số điện thoại' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'diaChi', label: 'Địa chỉ', full: true },
    ],
  },
  {
    key: 'nhaCungCap',
    label: 'Nhà cung cấp',
    nameKey: 'tenNcc',
    service: nhaCungCapService,
    fields: [
      { key: 'code', label: 'Mã NCC', hideInForm: true },
      { key: 'tenNcc', label: 'Tên nhà cung cấp *', required: true, full: true },
      { key: 'soDienThoai', label: 'Số điện thoại' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'diaChi', label: 'Địa chỉ', full: true },
    ],
  },
  {
    key: 'keSach',
    label: 'Kệ sách',
    nameKey: 'tenKe',
    service: keSachService,
    fields: [
      { key: 'code', label: 'Mã kệ', hideInForm: true },
      { key: 'tenKe', label: 'Tên kệ *', required: true, placeholder: 'VD: Kệ A3' },
      { key: 'khuVuc', label: 'Khu vực / Tầng', placeholder: 'VD: Tầng 1 - Khu CNTT' },
      { key: 'sucChua', label: 'Sức chứa tối đa *', type: 'number', min: 1, required: true, defaultValue: 50 },
      { key: 'moTa', label: 'Mô tả', type: 'textarea', full: true },
    ],
  },
];

export default function DanhMucPage() {
  const [activeKey, setActiveKey] = useState('theLoai');
  const [items, setItems] = useState([]);
  const [allSachs, setAllSachs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalError, setModalError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const currentTab = TABS.find((t) => t.key === activeKey);

  const loadData = async (tab = currentTab) => {
    setLoading(true);
    setError('');
    try {
      const [data, sachList] = await Promise.all([
        tab.service.getAll(),
        tab.key === 'nhaCungCap' ? sachService.getAll() : Promise.resolve(null),
      ]);
      setItems(data || []);
      if (sachList) setAllSachs(sachList);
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
    setModalError('');
    const init = {};
    currentTab.fields.forEach((f) => {
      init[f.key] = f.defaultValue !== undefined ? f.defaultValue : '';
    });
    if (activeKey === 'nhaCungCap') {
      init.sachIds = [];
    }
    setForm(init);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setModalError('');
    const init = {};
    currentTab.fields.forEach((f) => {
      init[f.key] = row[f.key] ?? '';
    });
    if (activeKey === 'nhaCungCap') {
      init.sachIds = row.sachIds || [];
    }
    setForm(init);
    setModalOpen(true);
  };

  const toggleSupplierSach = (sachId) => {
    setForm((prev) => {
      const list = prev.sachIds || [];
      return {
        ...prev,
        sachIds: list.includes(sachId) ? list.filter((id) => id !== sachId) : [...list, sachId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const contactErr = validateContactFields(form);
    if (contactErr) {
      setModalError(contactErr);
      return;
    }
    setSubmitting(true);
    setModalError('');
    setError('');
    try {
      const payload = { ...form, code: editingId ? (form.code || null) : null };
      if (activeKey === 'keSach' && payload.sucChua !== '' && payload.sucChua !== null && payload.sucChua !== undefined) {
        payload.sucChua = Number(payload.sucChua);
      }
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
      setModalError(err.message);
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
        title="Danh mục, Kệ sách & Nhà cung cấp"
        subtitle="Quản lý Thể loại, Tác giả, Nhà xuất bản, Nhà cung cấp và danh mục Kệ sách kho"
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
        columns={[
          ...currentTab.fields.map((f) => ({
            key: f.key,
            label: f.label.replace(' *', ''),
            render: f.key === 'code' ? (r) => <span className="code-chip">{r.code}</span> : undefined,
          })),
          ...(activeKey === 'nhaCungCap'
            ? [{ key: 'tenSachs', label: 'Đầu sách cung cấp', render: (r) => (r.tenSachs || []).join(', ') || 'Chưa có sách' }]
            : []),
          ...(activeKey === 'keSach'
            ? [
                {
                  key: 'dangChua',
                  label: 'Đang chứa / Còn trống',
                  render: (r) => `${r.dangChua ?? 0} / ${r.sucChua ?? 0} (trống ${r.conTrong ?? 0})`,
                },
              ]
            : []),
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
        title={`${editingId ? 'Cập nhật' : 'Thêm'} ${currentTab.label}`}
        onClose={() => {
          setModalOpen(false);
          setModalError('');
        }}
        onSubmit={handleSubmit}
        submitting={submitting}
        confirmOnSubmit={!editingId}
        onBeforeConfirm={() => {
          const contactErr = validateContactFields(form);
          if (contactErr) {
            setModalError(contactErr);
            return false;
          }
          setModalError('');
          return true;
        }}
        confirmTitle={`Xác nhận thêm ${currentTab.label.toLowerCase()}`}
        confirmMessage={`Bạn có chắc chắn muốn thêm ${currentTab.label.toLowerCase()} "${(form[currentTab.nameKey] || '').trim()}" không?`}
      >
        <AlertBanner type="error" message={modalError} onClose={() => setModalError('')} />
        <div className="form-grid">
          {currentTab.fields
            .filter((f) => !f.hideInForm)
            .map((f) => (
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
                  type={f.key === 'soDienThoai' ? 'tel' : f.key === 'email' ? 'text' : f.type || 'text'}
                  min={f.min}
                  inputMode={f.key === 'soDienThoai' ? 'numeric' : undefined}
                  maxLength={f.key === 'soDienThoai' ? 10 : undefined}
                  placeholder={
                    f.placeholder || (f.key === 'soDienThoai' ? '0987654321' : f.key === 'email' ? 'ten@gmail.com' : undefined)
                  }
                  required={Boolean(f.required)}
                  value={form[f.key] ?? ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [f.key]: f.key === 'soDienThoai' ? sanitizePhoneInput(e.target.value) : e.target.value,
                    })
                  }
                />
              )}
            </div>
          ))}
          {activeKey === 'nhaCungCap' && (
            <div className="form-group full">
              <label className="form-label">Đầu sách cung cấp</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {allSachs.map((s) => (
                  <label
                    key={s.id}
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
                      checked={(form.sachIds || []).includes(s.id)}
                      onChange={() => toggleSupplierSach(s.id)}
                    />
                    <span>
                      {s.code} - {s.tenSach}
                    </span>
                  </label>
                ))}
                {allSachs.length === 0 && (
                  <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Chưa có đầu sách nào trong hệ thống.</span>
                )}
              </div>
            </div>
          )}
        </div>
      </ModalForm>
    </div>
  );
}

