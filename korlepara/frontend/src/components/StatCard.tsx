import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  note: string;
  icon: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, note, icon }) => {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-trend">{note}</div>
    </div>
  );
};
