import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, MapPin, Calendar, CreditCard, Bed, Bath, Square, CheckCircle2 } from 'lucide-react';
import { getTenantDashboard } from '../../utils/api.js';
import { fmt } from '../../utils/helpers.js';

export default function TenantLease() {
  const { data, isLoading } = useQuery({ queryKey: ['tenantDashboard'], queryFn: getTenantDashboard });
  const lease = data?.data?.activeLease;

  if (isLoading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!lease) return (
    <div className="empty-state" style={{ height: '60vh' }}>
      <div className="empty-icon"><FileText size={28} color="var(--text-muted)" /></div>
      <h3>No active lease</h3>
      <p>Your lease details will appear here once your landlord sets it up.</p>
    </div>
  );

  const daysLeft = fmt.daysLeft(lease.endDate);
  const total    = Math.max(1, Math.ceil((new Date(lease.endDate) - new Date(lease.startDate)) / (1000*60*60*24)));
  const elapsed  = Math.ceil((new Date() - new Date(lease.startDate)) / (1000*60*60*24));
  const progress = Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">My Lease</h1><p className="page-subtitle">Active lease agreement details</p></div>
        <span className="badge badge-green" style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}>● Active</span>
      </div>

      <div className="grid-2">
        {/* Property details */}
        <div className="card" style={{ border: '1px solid rgba(59,130,246,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ width: 50, height: 50, borderRadius: 12, background: 'var(--blue-dim)', border: '1px solid var(--border-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>🏠</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{lease.property?.name}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: 2 }}><MapPin size={11} />{lease.property?.address?.street}, {lease.property?.address?.city}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            {lease.property?.bedrooms > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Bed size={13} />{lease.property.bedrooms} Bedrooms</span>}
            {lease.property?.bathrooms > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Bath size={13} />{lease.property.bathrooms} Bathrooms</span>}
            {lease.property?.size && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Square size={13} />{lease.property.size} sq ft</span>}
          </div>
          {lease.property?.amenities?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {lease.property.amenities.map(a => <span key={a} className="badge badge-blue">{a}</span>)}
            </div>
          )}
        </div>

        {/* Lease details */}
        <div className="card">
          <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FileText size={16} color="var(--blue)" />Lease Details</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { label: 'Monthly Rent', value: fmt.currency(lease.rentAmount), highlight: true },
              { label: 'Security Deposit', value: fmt.currency(lease.depositAmount) },
              { label: 'Lease Start', value: fmt.date(lease.startDate) },
              { label: 'Lease End',   value: fmt.date(lease.endDate) },
              { label: 'Payment Due', value: `${lease.paymentDueDay}${lease.paymentDueDay===1?'st':lease.paymentDueDay===2?'nd':lease.paymentDueDay===3?'rd':'th'} of each month` },
              { label: 'Auto-Renew', value: lease.autoRenew ? '✅ Yes' : '❌ No' },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.55rem 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{r.label}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: r.highlight ? 800 : 600, color: r.highlight ? 'var(--blue-light)' : 'var(--text-primary)' }}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lease progress */}
      <div className="card" style={{ marginTop: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Lease Timeline</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>{elapsed} of {total} days elapsed</p>
          </div>
          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: daysLeft < 30 ? 'var(--amber)' : 'var(--emerald)' }}>
            {daysLeft < 0 ? 'Expired' : `${daysLeft} days remaining`}
          </span>
        </div>
        <div className="progress-bar" style={{ height: 10, marginBottom: '0.75rem' }}>
          <div className="progress-fill" style={{ width: `${progress}%`, background: daysLeft < 30 ? 'linear-gradient(90deg, var(--amber), #f97316)' : 'linear-gradient(90deg, var(--blue), var(--blue-light))' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          <span>{fmt.date(lease.startDate)}</span>
          <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{progress}% complete</span>
          <span>{fmt.date(lease.endDate)}</span>
        </div>
      </div>

      {/* Terms */}
      {lease.terms && (
        <div className="card" style={{ marginTop: '1.25rem' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.85rem' }}>Lease Terms</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{lease.terms}</p>
        </div>
      )}
    </div>
  );
}
