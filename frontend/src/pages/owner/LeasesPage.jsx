import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, FileText, Calendar, XCircle, AlertTriangle } from 'lucide-react';
import { getLeases, createLease, terminateLease, getProperties, getTenants } from '../../utils/api.js';
import { fmt, getBadgeClass } from '../../utils/helpers.js';
import Modal from '../../components/ui/Modal.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import toast from 'react-hot-toast';

const BLANK = { propertyId: '', tenantId: '', startDate: '', endDate: '', rentAmount: '', depositAmount: '', paymentDueDay: '1', terms: '', autoRenew: false };

function LeaseForm({ form, setForm, properties, tenants, onSubmit, loading }) {
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="modal-grid">
        <div className="input-group" style={{ gridColumn: '1/-1' }}><label className="input-label">Property *</label>
          <select className="input select" value={form.propertyId} onChange={e => set('propertyId', e.target.value)} required>
            <option value="">— Select Property —</option>
            {(properties || []).map(p => <option key={p._id} value={p._id}>{p.name} — {p.address?.city}</option>)}
          </select>
        </div>
        <div className="input-group" style={{ gridColumn: '1/-1' }}><label className="input-label">Tenant *</label>
          <select className="input select" value={form.tenantId} onChange={e => set('tenantId', e.target.value)} required>
            <option value="">— Select Tenant —</option>
            {(tenants || []).map(t => <option key={t._id} value={t._id}>{t.name} — {t.email}</option>)}
          </select>
        </div>
        <div className="input-group"><label className="input-label">Start Date *</label><input className="input" type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} required /></div>
        <div className="input-group"><label className="input-label">End Date *</label><input className="input" type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} required /></div>
        <div className="input-group"><label className="input-label">Monthly Rent (₹) *</label><input className="input" type="number" value={form.rentAmount} onChange={e => set('rentAmount', e.target.value)} placeholder="25000" required /></div>
        <div className="input-group"><label className="input-label">Security Deposit (₹)</label><input className="input" type="number" value={form.depositAmount} onChange={e => set('depositAmount', e.target.value)} placeholder="75000" /></div>
        <div className="input-group"><label className="input-label">Payment Due Day</label>
          <select className="input select" value={form.paymentDueDay} onChange={e => set('paymentDueDay', e.target.value)}>
            {Array.from({ length: 28 }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}{d===1?'st':d===2?'nd':d===3?'rd':'th'} of month</option>)}
          </select>
        </div>
        <div className="input-group" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '0.5rem', paddingTop: '1.5rem' }}>
          <input type="checkbox" id="autoRenew" checked={form.autoRenew} onChange={e => set('autoRenew', e.target.checked)} style={{ width: 16, height: 16, cursor: 'pointer' }} />
          <label htmlFor="autoRenew" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>Auto-renew lease</label>
        </div>
      </div>
      <div className="input-group"><label className="input-label">Terms & Conditions</label><textarea className="input" rows={3} value={form.terms} onChange={e => set('terms', e.target.value)} placeholder="Additional lease terms…" /></div>
      <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <div className="spinner" /> : 'Create Lease'}</button>
    </form>
  );
}

export default function LeasesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [termModal, setTermModal] = useState({ open: false, id: null });
  const [termReason, setTermReason] = useState('');
  const [form, setForm] = useState(BLANK);

  const { data, isLoading } = useQuery({ queryKey: ['leases', page, statusFilter], queryFn: () => getLeases({ page, limit: 20, status: statusFilter || undefined }) });
  const { data: propData } = useQuery({ queryKey: ['properties-all'], queryFn: () => getProperties({ limit: 100 }) });
  const { data: tenantData } = useQuery({ queryKey: ['tenants-all'], queryFn: () => getTenants({ limit: 100 }) });

  const createMutation = useMutation({ mutationFn: createLease, onSuccess: () => { qc.invalidateQueries(['leases']); setModal(false); toast.success('Lease created — monthly payments generated'); }, onError: e => toast.error(e.message) });
  const termMutation   = useMutation({ mutationFn: ({ id, reason }) => terminateLease(id, { reason }), onSuccess: () => { qc.invalidateQueries(['leases']); setTermModal({ open: false, id: null }); toast.success('Lease terminated'); }, onError: e => toast.error(e.message) });

  const handleSubmit = e => { e.preventDefault(); createMutation.mutate(form); };
  const handleTerminate = () => termMutation.mutate({ id: termModal.id, reason: termReason });

  const daysLeftBadge = endDate => {
    const d = fmt.daysLeft(endDate);
    if (d < 0) return <span className="badge badge-red">Expired</span>;
    if (d <= 30) return <span className="badge badge-amber">{d}d left</span>;
    return <span className="badge badge-green">{d}d left</span>;
  };

  const columns = [
    { key: 'property', label: 'Property', render: v => <strong>{v?.name || '—'}</strong> },
    { key: 'tenant',   label: 'Tenant',   render: v => v?.name || '—' },
    { key: 'rentAmount', label: 'Rent/mo', sortable: true, render: v => <strong style={{ color: 'var(--blue-light)' }}>{fmt.currency(v)}</strong> },
    { key: 'startDate', label: 'Start', render: v => fmt.date(v) },
    { key: 'endDate',   label: 'End',   render: v => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span>{fmt.date(v)}</span>{daysLeftBadge(v)}
      </div>
    )},
    { key: 'status', label: 'Status', render: v => <span className={getBadgeClass(v)}>{v}</span> },
    { key: '_id', label: 'Actions', render: (_, r) => r.status === 'active' ? (
      <button className="btn btn-danger btn-sm" onClick={() => setTermModal({ open: true, id: r._id })}><XCircle size={13} /> Terminate</button>
    ) : null },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leases</h1>
          <p className="page-subtitle">{data?.pagination?.total || 0} total leases</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm(BLANK); setModal(true); }}><Plus size={16} /> New Lease</button>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', alignItems: 'center' }}>
        <div className="tabs">
          {['','active','expired','terminated'].map(s => (
            <button key={s} className={`tab ${statusFilter === s ? 'active' : ''}`} onClick={() => { setStatusFilter(s); setPage(1); }}>
              {s ? s.charAt(0).toUpperCase()+s.slice(1) : 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <DataTable columns={columns} data={data?.data} loading={isLoading} pagination={data?.pagination} onPageChange={setPage} emptyMessage="No leases found" />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Create New Lease" width={680}>
        <LeaseForm form={form} setForm={setForm} properties={propData?.data} tenants={tenantData?.data} onSubmit={handleSubmit} loading={createMutation.isPending} />
      </Modal>

      <Modal open={termModal.open} onClose={() => setTermModal({ open: false, id: null })} title="Terminate Lease" width={420}
        footer={<><button className="btn btn-ghost" onClick={() => setTermModal({ open: false, id: null })}>Cancel</button><button className="btn btn-danger" onClick={handleTerminate} disabled={termMutation.isPending}>{termMutation.isPending ? <div className="spinner" /> : 'Terminate'}</button></>}
      >
        <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem', background: 'var(--red-dim)', borderRadius: 10, border: '1px solid rgba(239,68,68,0.25)', marginBottom: '1rem' }}>
          <AlertTriangle size={18} color="var(--red)" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontSize: '0.85rem', color: 'var(--red)', lineHeight: 1.5 }}>This will free the property, cancel pending payments, and cannot be undone.</p>
        </div>
        <div className="input-group"><label className="input-label">Reason for Termination</label><textarea className="input" rows={3} value={termReason} onChange={e => setTermReason(e.target.value)} placeholder="Describe the reason…" /></div>
      </Modal>
    </div>
  );
}
