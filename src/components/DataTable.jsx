import React from 'react';
import { Search } from 'lucide-react';

export default function DataTable({
  columns,
  data = [],
  loading = false,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Tìm kiếm...',
  toolbarExtra,
  emptyMessage = 'Chưa có dữ liệu.',
  renderActions,
  rowKey = 'id',
}) {
  return (
    <div className="card">
      {(onSearchChange || toolbarExtra) && (
        <div className="toolbar">
          {onSearchChange && (
            <div className="search-box">
              <Search size={16} />
              <input
                className="form-input"
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
              />
            </div>
          )}
          {toolbarExtra && <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{toolbarExtra}</div>}
        </div>
      )}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
              {renderActions && <th style={{ width: 150, textAlign: 'right' }}>Thao tác</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + (renderActions ? 1 : 0)} className="table-empty">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (renderActions ? 1 : 0)} className="table-empty">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr key={row[rowKey] ?? idx}>
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                  {renderActions && (
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions">{renderActions(row)}</div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

