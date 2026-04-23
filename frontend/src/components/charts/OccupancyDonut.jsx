import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = { available: '#10b981', occupied: '#3b82f6', maintenance: '#f59e0b', inactive: '#64748b' };
const LABELS = { available: 'Available', occupied: 'Occupied', maintenance: 'Maintenance', inactive: 'Inactive' };

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-overlay)', border: '1px solid var(--border-md)', borderRadius: 10, padding: '0.6rem 0.9rem', fontSize: '0.8rem' }}>
      <div style={{ color: payload[0].payload.color, fontWeight: 700 }}>{payload[0].name}</div>
      <div style={{ color: 'var(--text-secondary)' }}>{payload[0].value} properties</div>
    </div>
  );
};

export default function OccupancyDonut({ data = [], total = 0 }) {
  const chartData = data.map(d => ({
    name: LABELS[d._id] || d._id,
    value: d.count,
    color: COLORS[d._id] || '#64748b',
  })).filter(d => d.value > 0);

  const occupied = data.find(d => d._id === 'occupied')?.count || 0;
  const rate     = total > 0 ? Math.round((occupied / total) * 100) : 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: 160, height: 160, flexShrink: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={chartData} cx="50%" cy="50%" innerRadius={52} outerRadius={72} paddingAngle={3} dataKey="value" stroke="none">
              {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{rate}%</div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Occupied</div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1 }}>
        {chartData.map(d => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', flex: 1 }}>{d.name}</span>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>{d.value}</span>
          </div>
        ))}
        <div style={{ marginTop: '0.25rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Total Properties</span>
          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{total}</span>
        </div>
      </div>
    </div>
  );
}
