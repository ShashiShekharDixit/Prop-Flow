import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, change, changeLabel, color = 'var(--blue)', subColor, index = 0, prefix = '', suffix = '' }) {
  const isPositive = change > 0;
  const isNeutral  = change === 0 || change === undefined;

  return (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35 }}
      style={{ '--card-color': color }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div
          className="stat-icon"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}
        >
          <Icon size={20} color={color} />
        </div>
        {change !== undefined && (
          <div className={`stat-change ${isNeutral ? '' : isPositive ? 'up' : 'down'}`}>
            {isNeutral ? <Minus size={12} /> : isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            <span>{Math.abs(change)}%</span>
          </div>
        )}
      </div>

      {/* Value */}
      <div style={{ marginTop: '0.75rem' }}>
        <div className="stat-value">{prefix}{value}{suffix}</div>
        <div className="stat-label" style={{ marginTop: '0.25rem' }}>{label}</div>
      </div>

      {/* Change label */}
      {changeLabel && (
        <div style={{ fontSize: '0.72rem', color: 'var(--text-hint)', marginTop: '0.35rem' }}>{changeLabel}</div>
      )}

      {/* Color accent bar */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(to right, ${color}50, transparent)`, borderRadius: '0 0 var(--radius-lg) var(--radius-lg)' }} />
    </motion.div>
  );
}
