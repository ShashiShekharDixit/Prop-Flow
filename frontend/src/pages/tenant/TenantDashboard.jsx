import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Home, CreditCard, Wrench, AlertTriangle, Clock, CheckCircle2, Calendar, MapPin, Bed, Bath, Square } from 'lucide-react';
import { getTenantDashboard } from '../../utils/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { fmt, getBadgeClass, maintenanceCategoryIcon } from '../../utils/helpers.js';
import { useNavigate } from 'react-router-dom';

function LeaseCard({ lease }) {
  if (!lease) return (
    <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
      <Home size={32} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No active lease found</p>
    </div>
  );

  const daysLeft   = fmt.daysLeft(lease.endDate);
  const progress   = Math.max(0, Math.min(100, ((new Date() - new Date(lease.startDate)) / (new Date(lease.endDate) - new Date(lease.startDate))) * 100));

  return (
    <div className="card" style={{ border: '1px solid rgba(59,130,246,0.25)' }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--blue-dim)', border: '1px solid var(--border-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', flexShrink: 0 }}>🏠</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', marginBottom: 3 }}>{lease.property?.name}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><MapPin size={11} />{lease.property?.address?.street}, {lease.property?.address?.city}</div>
        </div>
        <span className="badge badge-green">Active</span>
      </div>

      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {lease.property?.bedrooms > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Bed size={12} />{lease.property.bedrooms} beds</span>}
        {lease.property?.bathrooms > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Bath size={12} />{lease.property.bathrooms} baths</span>}
        {lease.property?.size && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Square size={12} />{lease.property.size} sqft</span>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
        {[
          { label: 'Monthly Rent', value: fmt.currency(lease.rentAmount), color: 'var(--blue-light)' },
          { label: 'Lease Start', value: fmt.date(lease.startDate), color: 'var(--text-primary)' },
          { label: 'Lease End',   value: fmt.date(lease.endDate), color: daysLeft < 30 ? 'var(--amber)' : 'var(--text-primary)' },
        ].map(k => (
          <div key={k.label} style={{ background: 'var(--bg-raised)', borderRadius: 8, padding: '0.65rem 0.85rem' }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{k.label}</div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
          <span>Lease Progress</span>
          <span style={{ color: daysLeft < 30 ? 'var(--amber)' : 'var(--text-secondary)', fontWeight: 600 }}>{daysLeft} days remaining</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%`, background: daysLeft < 30 ? 'var(--amber)' : 'var(--blue)' }} />
        </div>
      </div>
    </div>
  );
}

export default function TenantDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ['tenantDashboard'], queryFn: getTenantDashboard, refetchInterval: 60000 });
  const d = data?.data;

  if (isLoading) return <div className="page-loader"><div className="spinner" /></div>;
  if (d?.noProfile) return (
    <div className="empty-state" style={{ height: '60vh' }}>
      <div className="empty-icon"><Home size={32} color="var(--text-muted)" /></div>
      <h3>No tenant profile found</h3>
      <p>Your landlord needs to add your tenant profile. Contact them for assistance.</p>
    </div>
  );

  return (
    <div>
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', padding: '1.25rem 1.75rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}
      >
        <div style={{ width: 46, height: 46, background: 'var(--blue)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>👋</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Hi, {user?.name}!</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Here's your rental summary for today</div>
        </div>
      </motion.div>

      {/* Alert strips */}
      {d?.stats?.overduePmts > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1.25rem', background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', cursor: 'pointer' }}
          onClick={() => navigate('/tenant/payments')}
        >
          <AlertTriangle size={16} color="var(--red)" />
          <span style={{ fontSize: '0.85rem', color: 'var(--red)', flex: 1 }}>You have <strong>{d.stats.overduePmts}</strong> overdue payment(s). Please pay immediately to avoid penalties.</span>
        </motion.div>
      )}

      {/* Quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { icon: CreditCard, label: 'Pending Payments', value: d?.stats?.pendingPmts || 0, color: 'var(--amber)', path: '/tenant/payments' },
          { icon: AlertTriangle, label: 'Overdue', value: d?.stats?.overduePmts || 0, color: 'var(--red)', path: '/tenant/payments' },
          { icon: Wrench, label: 'Open Requests', value: d?.stats?.openMaintenance || 0, color: 'var(--blue)', path: '/tenant/maintenance' },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="card" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.85rem' }}
            onClick={() => navigate(s.path)}
            whileHover={{ y: -2 }}
          >
            <div style={{ width: 42, height: 42, borderRadius: 10, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <s.icon size={20} color={s.color} />
            </div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid-2">
        {/* Lease card */}
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Home size={16} color="var(--blue)" /> My Lease</div>
          <LeaseCard lease={d?.activeLease} />
        </div>

        {/* Recent payments + maintenance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '0.92rem' }}>Recent Payments</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tenant/payments')}>View all</button>
            </div>
            {(d?.payments || []).slice(0, 4).map(p => (
              <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  {p.status === 'paid' ? <CheckCircle2 size={15} color="var(--emerald)" /> : p.status === 'overdue' ? <AlertTriangle size={15} color="var(--red)" /> : <Clock size={15} color="var(--amber)" />}
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{p.property?.name}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{fmt.date(p.dueDate)}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: p.status === 'paid' ? 'var(--emerald)' : p.status === 'overdue' ? 'var(--red)' : 'var(--amber)' }}>{fmt.currency(p.amount)}</div>
                  <span className={getBadgeClass(p.status)} style={{ fontSize: '0.65rem' }}>{p.status}</span>
                </div>
              </div>
            ))}
            {!d?.payments?.length && <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No payment history</div>}
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '0.92rem' }}>Maintenance Requests</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tenant/maintenance')}>Raise request</button>
            </div>
            {(d?.maintenanceRequests || []).slice(0, 3).map(r => (
              <div key={r._id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.55rem 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '1rem' }}>{maintenanceCategoryIcon[r.category] || '🔧'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{fmt.relative(r.createdAt)}</div>
                </div>
                <span className={getBadgeClass(r.status)} style={{ fontSize: '0.65rem', flexShrink: 0 }}>{r.status.replace('_',' ')}</span>
              </div>
            ))}
            {!d?.maintenanceRequests?.length && <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No requests raised</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
