import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Wrench, Clock, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { getMaintenanceRequests, createMaintenance } from '../../utils/api.js';
import { fmt, getBadgeClass, maintenanceCategoryIcon, priorityColor } from '../../utils/helpers.js';
import Modal from '../../components/ui/Modal.jsx';
import toast from 'react-hot-toast';

const BLANK = { title: '', description: '', category: 'plumbing', priority: 'medium' };

function RequestCard({ req }) {
  const flowColors = { pending: 'var(--amber)', in_progress: 'var(--blue)', resolved: 'var(--emerald)', closed: 'var(--text-muted)' };
  const FlowIcon = { pending: Clock, in_progress: ArrowRight, resolved: CheckCircle2, closed: CheckCircle2 }[req.status] || Clock;
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ borderLeft: `3px solid ${flowColors[req.status] || 'var(--border)'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{ fontSize: '1.3rem' }}>{maintenanceCategoryIcon[req.category] || '🔧'}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{req.title}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{req.category} · {fmt.relative(req.createdAt)}</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexdirection: 'column', gap: '0.35rem', alignItems: 'flex-end' }}>
          <span className={`badge badge-${priorityColor[req.priority]}`}>{req.priority}</span>
          <span className={getBadgeClass(req.status)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.65rem' }}>
            <FlowIcon size={10} />{req.status.replace('_',' ')}
          </span>
        </div>
      </div>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '0.75rem' }}>{req.description}</p>
      {req.assignedTo && <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', padding: '0.4rem 0.7rem', background: 'var(--bg-raised)', borderRadius: 6, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>👷 Assigned to: <strong>{req.assignedTo}</strong></div>}
      {req.scheduledDate && <div style={{ fontSize: '0.75rem', color: 'var(--blue-light)', marginTop: '0.35rem' }}>📅 Scheduled: {fmt.date(req.scheduledDate)}</div>}
      {req.statusHistory?.length > 0 && (
        <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>Status History</div>
          {req.statusHistory.slice(-2).reverse().map((h, i) => (
            <div key={i} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>{fmt.date(h.changedAt)}</span>
              <span>→</span>
              <span style={{ fontWeight: 600 }}>{h.status.replace('_',' ')}</span>
              {h.note && <span style={{ color: 'var(--text-muted)' }}>· {h.note}</span>}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default function TenantMaintenance() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({ queryKey: ['tenant-maintenance', statusFilter], queryFn: () => getMaintenanceRequests({ limit: 50, status: statusFilter || undefined }) });

  const createMutation = useMutation({
    mutationFn: createMaintenance,
    onSuccess: () => { qc.invalidateQueries(['tenant-maintenance']); setModal(false); setForm(BLANK); toast.success('Request submitted! Your landlord has been notified.'); },
    onError: e => toast.error(e.message),
  });

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  const handleSubmit = e => { e.preventDefault(); createMutation.mutate(form); };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Maintenance Requests</h1><p className="page-subtitle">Report issues and track repairs</p></div>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={16} /> Raise Request</button>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div className="tabs">
          {['','pending','in_progress','resolved'].map(s => (
            <button key={s} className={`tab ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s ? s.replace('_',' ').replace(/\b\w/g,c=>c.toUpperCase()) : 'All'}
            </button>
          ))}
        </div>
      </div>

      {isLoading
        ? <div className="grid-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 160, borderRadius: 'var(--radius-lg)' }} />)}</div>
        : data?.data?.length === 0
        ? <div className="empty-state"><div className="empty-icon"><Wrench size={28} color="var(--text-muted)" /></div><h3>No requests yet</h3><p>Raise a maintenance request for any issue in your property</p></div>
        : <div className="grid-2">{data.data.map(r => <RequestCard key={r._id} req={r} />)}</div>
      }

      <Modal open={modal} onClose={() => setModal(false)} title="Raise Maintenance Request" width={520}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="input-group"><label className="input-label">Issue Title *</label><input className="input" value={form.title} onChange={set('title')} placeholder="e.g. Leaking kitchen tap" required /></div>
          <div className="modal-grid">
            <div className="input-group"><label className="input-label">Category *</label>
              <select className="input select" value={form.category} onChange={set('category')}>
                {['plumbing','electrical','hvac','appliance','structural','pest','cleaning','other'].map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
              </select>
            </div>
            <div className="input-group"><label className="input-label">Priority *</label>
              <select className="input select" value={form.priority} onChange={set('priority')}>
                {['low','medium','high','urgent'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div className="input-group"><label className="input-label">Description *</label><textarea className="input" rows={4} value={form.description} onChange={set('description')} placeholder="Describe the issue in detail so the landlord can understand and assign the right repair person." required /></div>
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={createMutation.isPending}>
            {createMutation.isPending ? <div className="spinner" /> : <><Wrench size={16} /> Submit Request</>}
          </button>
        </form>
      </Modal>
    </div>
  );
}
