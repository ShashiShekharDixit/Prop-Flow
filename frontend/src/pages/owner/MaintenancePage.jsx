import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Wrench, Clock, CheckCircle2, AlertTriangle, ArrowRight, User, Calendar, DollarSign } from 'lucide-react';
import { getMaintenanceRequests, updateMaintenance, getMaintenanceStats } from '../../utils/api.js';
import { fmt, getBadgeClass, priorityColor, maintenanceCategoryIcon } from '../../utils/helpers.js';
import Modal from '../../components/ui/Modal.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import toast from 'react-hot-toast';

const STATUS_FLOW = ['pending','in_progress','resolved','closed'];
const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };

function UpdateModal({ req, onClose, onUpdate, loading }) {
  const [form, setForm] = useState({ status: req?.status || 'pending', assignedTo: req?.assignedTo || '', estimatedCost: req?.estimatedCost || '', actualCost: req?.actualCost || '', scheduledDate: req?.scheduledDate ? req.scheduledDate.split('T')[0] : '', note: '' });
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  if (!req) return null;
  return (
    <form onSubmit={e => { e.preventDefault(); onUpdate(form); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Request summary */}
      <div style={{ padding: '1rem', background: 'var(--bg-raised)', borderRadius: 10, border: '1px solid var(--border)' }}>
        <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>{req.title}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{req.description}</div>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
          <span className={`badge badge-${priorityColor[req.priority]}`}>{req.priority}</span>
          <span className="badge badge-gray">{req.category}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><User size={11} />{req.tenant?.name}</span>
        </div>
      </div>
      <div className="modal-grid">
        <div className="input-group"><label className="input-label">Update Status</label>
          <select className="input select" value={form.status} onChange={set('status')}>
            {STATUS_FLOW.map(s => <option key={s} value={s}>{s.replace('_',' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
          </select>
        </div>
        <div className="input-group"><label className="input-label">Assigned To</label><input className="input" value={form.assignedTo} onChange={set('assignedTo')} placeholder="Vendor / worker name" /></div>
        <div className="input-group"><label className="input-label">Estimated Cost (₹)</label><input className="input" type="number" value={form.estimatedCost} onChange={set('estimatedCost')} /></div>
        <div className="input-group"><label className="input-label">Actual Cost (₹)</label><input className="input" type="number" value={form.actualCost} onChange={set('actualCost')} /></div>
        <div className="input-group" style={{ gridColumn: '1/-1' }}><label className="input-label">Scheduled Date</label><input className="input" type="date" value={form.scheduledDate} onChange={set('scheduledDate')} /></div>
      </div>
      <div className="input-group"><label className="input-label">Note / Update Message</label><textarea className="input" rows={2} value={form.note} onChange={set('note')} placeholder="Update note for tenant…" /></div>
      <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <div className="spinner" /> : 'Update Request'}</button>
    </form>
  );
}

function RequestCard({ req, onUpdate }) {
  const priorityBadge = { urgent: 'badge-red', high: 'badge-red', medium: 'badge-amber', low: 'badge-gray' };
  const statusColor   = { pending: 'var(--amber)', in_progress: 'var(--blue)', resolved: 'var(--emerald)', closed: 'var(--text-muted)' };
  const StatusIcon = { pending: Clock, in_progress: ArrowRight, resolved: CheckCircle2, closed: CheckCircle2 }[req.status] || Clock;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ borderLeft: `3px solid ${statusColor[req.status] || 'var(--border)'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem', gap: '0.75rem' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.1rem' }}>{maintenanceCategoryIcon[req.category] || '🔧'}</span>
            <span style={{ fontWeight: 700, fontSize: '0.92rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{req.title}</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{req.description}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-end', flexShrink: 0 }}>
          <span className={`badge ${priorityBadge[req.priority]}`}>{req.priority}</span>
          <span className={getBadgeClass(req.status)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <StatusIcon size={11} />{req.status.replace('_',' ')}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><User size={11} />{req.tenant?.name}</span>
        <span>📍 {req.property?.name}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Calendar size={11} />{fmt.relative(req.createdAt)}</span>
        {req.assignedTo && <span>👷 {req.assignedTo}</span>}
        {req.estimatedCost && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><DollarSign size={11} />Est: {fmt.currency(req.estimatedCost)}</span>}
      </div>

      {req.status !== 'resolved' && req.status !== 'closed' && (
        <button className="btn btn-primary btn-sm" onClick={() => onUpdate(req)}>
          <Wrench size={13} /> Update Status
        </button>
      )}
    </motion.div>
  );
}

export default function MaintenancePage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('cards');
  const [modal, setModal] = useState({ open: false, req: null });

  const { data, isLoading } = useQuery({ queryKey: ['maintenance', page, statusFilter, priorityFilter], queryFn: () => getMaintenanceRequests({ page, limit: 20, status: statusFilter || undefined, priority: priorityFilter || undefined }) });
  const { data: stats } = useQuery({ queryKey: ['maintenance-stats'], queryFn: getMaintenanceStats });

  const updateMutation = useMutation({
    mutationFn: d => updateMaintenance(modal.req._id, d),
    onSuccess: () => { qc.invalidateQueries(['maintenance']); qc.invalidateQueries(['maintenance-stats']); setModal({ open: false, req: null }); toast.success('Request updated — tenant notified'); },
    onError: e => toast.error(e.message),
  });

  const statBoxes = [
    { label: 'Total', value: stats?.data?.total || 0, color: 'var(--blue)', icon: Wrench },
    { label: 'Pending', value: stats?.data?.pending || 0, color: 'var(--amber)', icon: Clock },
    { label: 'In Progress', value: stats?.data?.inProgress || 0, color: 'var(--blue)', icon: ArrowRight },
    { label: 'Resolved', value: stats?.data?.resolved || 0, color: 'var(--emerald)', icon: CheckCircle2 },
  ];

  const tableColumns = [
    { key: 'title', label: 'Request', render: (v, r) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '1rem' }}>{maintenanceCategoryIcon[r.category]}</span>
        <div><strong style={{ fontSize: '0.85rem' }}>{v}</strong><div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.category}</div></div>
      </div>
    )},
    { key: 'tenant', label: 'Tenant', render: v => v?.name || '—' },
    { key: 'property', label: 'Property', render: v => v?.name || '—' },
    { key: 'priority', label: 'Priority', render: v => <span className={`badge badge-${priorityColor[v]}`}>{v}</span> },
    { key: 'status', label: 'Status', render: v => <span className={getBadgeClass(v)}>{v.replace('_',' ')}</span> },
    { key: 'createdAt', label: 'Raised', sortable: true, render: v => fmt.date(v) },
    { key: '_id', label: 'Actions', render: (_, r) => r.status !== 'resolved' && r.status !== 'closed' ? (
      <button className="btn btn-primary btn-sm" onClick={() => setModal({ open: true, req: r })}><Wrench size={13} /> Update</button>
    ) : null },
  ];

  const sortedData = [...(data?.data || [])].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Maintenance</h1>
          <p className="page-subtitle">Manage and resolve tenant requests</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {statBoxes.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}
          >
            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <s.icon size={18} color={s.color} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="tabs">
          {['','pending','in_progress','resolved','closed'].map(s => (
            <button key={s} className={`tab ${statusFilter === s ? 'active' : ''}`} onClick={() => { setStatusFilter(s); setPage(1); }}>
              {s ? s.replace('_',' ').replace(/\b\w/g,c=>c.toUpperCase()) : 'All'}
            </button>
          ))}
        </div>
        <select className="input select" style={{ width: 140 }} value={priorityFilter} onChange={e => { setPriorityFilter(e.target.value); setPage(1); }}>
          <option value="">All Priority</option>
          {['urgent','high','medium','low'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
        </select>
        <div className="tabs" style={{ marginLeft: 'auto' }}>
          <button className={`tab ${viewMode === 'cards' ? 'active' : ''}`} onClick={() => setViewMode('cards')}>Cards</button>
          <button className={`tab ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')}>Table</button>
        </div>
      </div>

      {viewMode === 'cards' ? (
        isLoading
          ? <div className="grid-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 180, borderRadius: 'var(--radius-lg)' }} />)}</div>
          : sortedData.length === 0
          ? <div className="empty-state"><div className="empty-icon"><Wrench size={28} color="var(--text-muted)" /></div><h3>No maintenance requests</h3><p>Requests from tenants will appear here</p></div>
          : <div className="grid-2">{sortedData.map(r => <RequestCard key={r._id} req={r} onUpdate={r => setModal({ open: true, req: r })} />)}</div>
      ) : (
        <div className="card">
          <DataTable columns={tableColumns} data={data?.data} loading={isLoading} pagination={data?.pagination} onPageChange={setPage} emptyMessage="No requests found" />
        </div>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false, req: null })} title="Update Maintenance Request" width={580}>
        <UpdateModal req={modal.req} onClose={() => setModal({ open: false, req: null })} onUpdate={d => updateMutation.mutate(d)} loading={updateMutation.isPending} />
      </Modal>
    </div>
  );
}
