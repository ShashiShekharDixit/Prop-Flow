import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Building2, Users, CreditCard, Wrench, TrendingUp, Activity, Calendar, Shield } from 'lucide-react';
import { getAdminDashboard } from '../../utils/api.js';
import StatCard from '../../components/ui/StatCard.jsx';
import RevenueChart from '../../components/charts/RevenueChart.jsx';
import OccupancyDonut from '../../components/charts/OccupancyDonut.jsx';
import { fmt, getInitials, avatarColor } from '../../utils/helpers.js';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function ActivityLog({ items = [] }) {
  const actionIcon = a => {
    if (a.includes('LOGIN')) return '🔐'; if (a.includes('PROPERTY')) return '🏢';
    if (a.includes('TENANT')) return '👤'; if (a.includes('PAYMENT')) return '💳';
    if (a.includes('LEASE')) return '📄'; if (a.includes('MAINTENANCE')) return '🔧';
    return '⚙️';
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {items.slice(0, 8).map((log, i) => (
        <motion.div key={log._id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', background: 'var(--bg-raised)', borderRadius: 8 }}
        >
          <span style={{ fontSize: '1rem', flexShrink: 0 }}>{actionIcon(log.action)}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <span style={{ color: 'var(--blue-light)' }}>{log.user?.name}</span> — {log.action.replace(/_/g,' ')}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-hint)' }}>{fmt.relative(log.createdAt)}</div>
          </div>
          <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', background: 'var(--bg-overlay)', borderRadius: 4, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>{log.user?.role}</span>
        </motion.div>
      ))}
      {!items.length && <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No recent activity</div>}
    </div>
  );
}

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['adminDashboard'], queryFn: getAdminDashboard, refetchInterval: 30000 });
  const d = data?.data;

  if (isLoading) return <div className="page-loader"><div className="spinner" /></div>;

  const maintenanceChartData = (d?.stats ? [
    { name: 'Pending', value: d.stats.pendingMaintenance, fill: '#f59e0b' },
    { name: 'In Progress', value: d.stats.inProgressMaintenance, fill: '#3b82f6' },
  ] : []);

  return (
    <div>
      {/* Header banner */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        style={{ background: 'linear-gradient(135deg, #1a1f35 0%, #1e2433 100%)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 'var(--radius-xl)', padding: '1.5rem 2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}
      >
        <div style={{ width: 48, height: 48, background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Shield size={24} color="white" />
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontWeight: 800, fontSize: '1.25rem', color: 'white', marginBottom: 3 }}>Admin Control Centre</h2>
          <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)' }}>Full platform overview — all properties, tenants, and financials</p>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Revenue Growth', value: `${d?.stats?.revenueGrowth || 0}%`, color: '#22c55e' },
            { label: 'Overdue', value: d?.stats?.overduePayments || 0, color: '#ef4444' },
          ].map(k => (
            <div key={k.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: k.color }}>{k.value}</div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>{k.label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="stats-grid">
        <StatCard icon={Building2}   label="Total Properties"    value={d?.stats?.totalProperties || 0}  color="var(--blue)"    index={0} />
        <StatCard icon={Users}       label="Total Tenants"       value={d?.stats?.totalTenants || 0}     color="var(--violet)"  index={1} />
        <StatCard icon={CreditCard}  label="This Month Revenue"  value={fmt.currency(d?.stats?.thisMonthRevenue || 0)} color="var(--emerald)" index={2} change={Number(d?.stats?.revenueGrowth || 0)} />
        <StatCard icon={Wrench}      label="Open Maintenance"    value={(d?.stats?.pendingMaintenance || 0) + (d?.stats?.inProgressMaintenance || 0)} color="var(--amber)" index={3} />
      </div>

      {/* Row 1: Revenue + Occupancy */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Platform Revenue</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>12-month trend</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--emerald)' }}>{fmt.currency(d?.stats?.thisMonthRevenue)}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>This month</div>
            </div>
          </div>
          <RevenueChart data={d?.monthlyRevenue || []} height={220} />
        </div>

        <div className="card">
          <div style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Portfolio Occupancy</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>Across all {d?.stats?.totalProperties} properties</p>
          </div>
          <OccupancyDonut data={d?.propertyBreakdown || []} total={d?.stats?.totalProperties || 0} />
        </div>
      </div>

      {/* Row 2: Expiring leases + Activity */}
      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Expiring Leases (30d)</h3>
            <span className="badge badge-amber">{d?.expiringLeases?.length || 0}</span>
          </div>
          {(d?.expiringLeases || []).length === 0
            ? <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No leases expiring soon</div>
            : d.expiringLeases.map(l => (
              <div key={l._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.7rem 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{l.tenant?.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{l.property?.name} · {fmt.date(l.endDate)}</div>
                </div>
                <span className="badge badge-amber">{fmt.daysLeft(l.endDate)}d left</span>
              </div>
            ))
          }
        </div>

        <div className="card">
          <div style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Activity size={16} color="var(--blue)" /> Recent Activity</h3>
          </div>
          <ActivityLog items={d?.recentActivity || []} />
        </div>
      </div>
    </div>
  );
}
