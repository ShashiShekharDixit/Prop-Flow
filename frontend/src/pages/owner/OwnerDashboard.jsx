import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Building2, Users, CreditCard, Wrench, TrendingUp, AlertTriangle, Clock, CheckCircle, ArrowRight, Calendar } from 'lucide-react';
import { getOwnerDashboard } from '../../utils/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import RevenueChart from '../../components/charts/RevenueChart.jsx';
import OccupancyDonut from '../../components/charts/OccupancyDonut.jsx';
import { fmt, getBadgeClass, propertyTypeIcon } from '../../utils/helpers.js';
import { useNavigate } from 'react-router-dom';

function WelcomeBanner({ name, stats }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return (
    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
      style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #1e2433 60%, #1a2035 100%)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 'var(--radius-xl)', padding: '1.75rem 2rem', marginBottom: '1.5rem', position: 'relative', overflow: 'hidden' }}
    >
      <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)' }} />
      <div style={{ position: 'absolute', bottom: -40, left: '40%', width: 150, height: 150, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)' }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <p style={{ fontSize: '0.85rem', color: 'var(--blue-light)', fontWeight: 500, marginBottom: '0.25rem' }}>{greeting},</p>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', marginBottom: '0.75rem' }}>{name} 👋</h2>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          {stats?.map(s => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <s.icon size={14} color="var(--blue-light)" />
              <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)' }}><strong style={{ color: 'white' }}>{s.value}</strong> {s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function PropertyCard({ prop, navigate }) {
  const statusColor = { available: 'var(--emerald)', occupied: 'var(--blue)', maintenance: 'var(--amber)', inactive: 'var(--text-muted)' };
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
      className="card"
      style={{ cursor: 'pointer', transition: 'all 0.2s' }}
      onClick={() => navigate('/owner/properties')}
      whileHover={{ y: -3 }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.85rem' }}>
        <div style={{ width: 42, height: 42, borderRadius: 10, background: 'var(--blue-dim)', border: '1px solid var(--border-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
          {propertyTypeIcon[prop.type] || '🏠'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{prop.name}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{prop.address?.city}, {prop.address?.state}</div>
        </div>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: statusColor[prop.status] || 'var(--text-muted)', flexShrink: 0, marginTop: 5 }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--blue-light)' }}>{fmt.currency(prop.rentAmount)}/mo</div>
        <span className={`badge badge-${prop.status === 'available' ? 'green' : prop.status === 'occupied' ? 'blue' : prop.status === 'maintenance' ? 'amber' : 'gray'}`}>{prop.status}</span>
      </div>
      {prop.currentTenant && (
        <div style={{ marginTop: '0.65rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
          <Users size={12} />{prop.currentTenant.name}
        </div>
      )}
    </motion.div>
  );
}

export default function OwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ['ownerDashboard'], queryFn: getOwnerDashboard, refetchInterval: 60000 });

  const d = data?.data;

  if (isLoading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 'var(--radius-lg)' }} />)}
    </div>
  );

  const bannerStats = [
    { icon: Building2, value: d?.stats?.myProperties || 0, label: 'Properties' },
    { icon: Users,     value: d?.stats?.activeTenants || 0, label: 'Tenants' },
    { icon: CreditCard,value: fmt.currency(d?.stats?.thisMonthRevenue || 0), label: 'This Month' },
    { icon: Wrench,    value: d?.stats?.openMaintenance || 0, label: 'Open Requests' },
  ];

  return (
    <div>
      <WelcomeBanner name={user?.name} stats={bannerStats} />

      {/* Alert strips */}
      {d?.stats?.overduePayments > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1.25rem', background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', cursor: 'pointer' }}
          onClick={() => navigate('/owner/payments')}
        >
          <AlertTriangle size={16} color="var(--red)" />
          <span style={{ fontSize: '0.85rem', color: 'var(--red)', flex: 1 }}><strong>{d.stats.overduePayments}</strong> overdue payment(s) require attention</span>
          <ArrowRight size={15} color="var(--red)" />
        </motion.div>
      )}
      {d?.expiringLeases?.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1.25rem', background: 'var(--amber-dim)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', cursor: 'pointer' }}
          onClick={() => navigate('/owner/leases')}
        >
          <Clock size={16} color="var(--amber)" />
          <span style={{ fontSize: '0.85rem', color: 'var(--amber)', flex: 1 }}><strong>{d.expiringLeases.length}</strong> lease(s) expiring within 30 days</span>
          <ArrowRight size={15} color="var(--amber)" />
        </motion.div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon={Building2}  label="Total Properties"   value={d?.stats?.myProperties || 0}    color="var(--blue)"    index={0} />
        <StatCard icon={Users}      label="Active Tenants"     value={d?.stats?.activeTenants || 0}   color="var(--violet)"  index={1} />
        <StatCard icon={CreditCard} label="Revenue This Month" value={fmt.currency(d?.stats?.thisMonthRevenue || 0)} color="var(--emerald)" index={2} />
        <StatCard icon={Wrench}     label="Open Maintenance"   value={d?.stats?.openMaintenance || 0} color="var(--amber)"   index={3} />
      </div>

      {/* Charts row */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Revenue Trend</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>Last 6 months</p>
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--emerald)' }}>{fmt.currency(d?.stats?.thisMonthRevenue)}</span>
          </div>
          <RevenueChart data={d?.monthlyRevenue || []} height={220} />
        </div>

        <div className="card">
          <div style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Occupancy Overview</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>Property status breakdown</p>
          </div>
          <OccupancyDonut data={[
            { _id: 'occupied',    count: d?.stats?.activeTenants || 0 },
            { _id: 'available',   count: (d?.stats?.myProperties || 0) - (d?.stats?.activeTenants || 0) - (d?.stats?.openMaintenance || 0) },
            { _id: 'maintenance', count: d?.stats?.openMaintenance || 0 },
          ].filter(x => x.count > 0)} total={d?.stats?.myProperties || 0} />

          {/* Quick KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
            {[
              { label: 'Pending Payments', value: d?.stats?.pendingPayments || 0, color: 'var(--amber)' },
              { label: 'Overdue Payments', value: d?.stats?.overduePayments || 0, color: 'var(--red)' },
            ].map(k => (
              <div key={k.label} style={{ background: 'var(--bg-raised)', borderRadius: 10, padding: '0.85rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{k.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid-2">
        {/* Properties list */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>My Properties</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/owner/properties')}>View all <ArrowRight size={13} /></button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(d?.properties || []).slice(0, 4).map(p => <PropertyCard key={p._id} prop={p} navigate={navigate} />)}
            {(!d?.properties?.length) && <div className="empty-state" style={{ padding: '2rem' }}><p>No properties yet</p></div>}
          </div>
        </div>

        {/* Recent payments + expiring leases */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Recent Payments</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/owner/payments')}>View all</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {(d?.recentPayments || []).slice(0, 4).map(p => (
                <div key={p._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', background: 'var(--bg-raised)', borderRadius: 8 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: p.status === 'paid' ? 'var(--emerald-dim)' : p.status === 'overdue' ? 'var(--red-dim)' : 'var(--amber-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {p.status === 'paid' ? <CheckCircle size={15} color="var(--emerald)" /> : p.status === 'overdue' ? <AlertTriangle size={15} color="var(--red)" /> : <Clock size={15} color="var(--amber)" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.tenant?.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{p.property?.name}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: p.status === 'paid' ? 'var(--emerald)' : p.status === 'overdue' ? 'var(--red)' : 'var(--amber)' }}>{fmt.currency(p.amount)}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{fmt.date(p.dueDate)}</div>
                  </div>
                </div>
              ))}
              {!d?.recentPayments?.length && <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No recent payments</div>}
            </div>
          </div>

          {/* Expiring leases */}
          {d?.expiringLeases?.length > 0 && (
            <div className="card" style={{ borderColor: 'rgba(245,158,11,0.2)' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
                <Calendar size={16} color="var(--amber)" />
                <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Expiring Leases</h3>
              </div>
              {d.expiringLeases.slice(0, 3).map(l => (
                <div key={l._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: '0.83rem', fontWeight: 600 }}>{l.tenant?.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{l.property?.name}</div>
                  </div>
                  <span className="badge badge-amber">{fmt.daysLeft(l.endDate)}d left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
