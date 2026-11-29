import React from 'react';

export default function StatCard({ label, value, icon: Icon, iconBg = '#e8eff7', iconColor = '#1e3a5f' }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
      {Icon && (
        <div className="stat-icon" style={{ background: iconBg, color: iconColor }}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}

