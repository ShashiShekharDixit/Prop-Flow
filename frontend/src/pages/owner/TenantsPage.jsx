import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, User, Phone, Mail, FileText, Users } from 'lucide-react';
import { getTenants, createTenant, updateTenant, deleteTenant, getProperties } from '../../utils/api.js';
import { fmt, getBadgeClass, getInitials, avatarColor } from '../../utils/helpers.js';
import Modal from '../../components/ui/Modal.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import toast from 'react-hot-toast';

const BLANK = { name: '', email: '', phone: '', idType: 'aadhaar', idNumber: '', propertyId: '', emergencyContact: { name: '', phone: '', relation: '' } };

function TenantForm({ form, setForm, properties, onSubmit, loading }) {
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const setEC = (k, v) => setForm(p => ({ ...p, emergencyContact: { ...p.emergencyContact, [k]: v } }));
  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="modal-grid">
        <div className="input-group"><label className="input-label">Full Name *</label><input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Priya Patel" required /></div>
        <div className="input-group"><label className="input-label">Email *</label><input className="input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="priya@example.com" required /></div>
        <div className="input-group"><label className="input-label">Phone *</label><input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" required /></div>
        <div className="input-group"><label className="input-label">Assign Property</label>
          <select className="input select" value={form.propertyId} onChange={e => set('propertyId', e.target.value)}>
            <option value="">— Select Property —</option>
            {(properties || []).filter(p => p.status === 'available').map(p => <option key={p._id} value={p._id}>{p.name} ({p.address?.city})</option>)}
          </select>
        </div>
        <div className="input-group"><label className="input-label">ID Type *</label>
          <select className="input select" value={form.idType} onChange={e => set('idType', e.target.value)}>
            {['aadhaar','pan','passport','driving_license','voter_id'].map(t => <option key={t} value={t}>{t.replace('_',' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
          </select>
        </div>
        <div className="input-group"><label className="input-label">ID Number *</label><input className="input" value={form.idNumber} onChange={e => set('idNumber', e.target.value)} placeholder="XXXX-XXXX-XXXX" required /></div>
      </div>
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Emergency Contact</div>
        <div className="modal-grid">
          <div className="input-group"><label className="input-label">Name</label><input className="input" value={form.emergencyContact?.name} onChange={e => setEC('name', e.target.value)} placeholder="Ramesh Patel" /></div>
          <div className="input-group"><label className="input-label">Phone</label><input className="input" value={form.emergencyContact?.phone} onChange={e => setEC('phone', e.target.value)} placeholder="+91 98765 00000" /></div>
          <div className="input-group"><label className="input-label">Relation</label><input className="input" value={form.emergencyContact?.relation} onChange={e => setEC('relation', e.target.value)} placeholder="Father" /></div>
        </div>
      </div>
      <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <div className="spinner" /> : 'Save Tenant'}</button>
    </form>
  );
}

export default function TenantsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState(BLANK);

  const { data, isLoading } = useQuery({ queryKey: ['tenants', page, search], queryFn: () => getTenants({ page, limit: 20, search: search || undefined }) });
  const { data: propData } = useQuery({ queryKey: ['properties-all'], queryFn: () => getProperties({ limit: 100 }) });

  const saveMutation = useMutation({
    mutationFn: d => modal.editing ? updateTenant(modal.editing._id, d) : createTenant(d),
    onSuccess: () => { qc.invalidateQueries(['tenants']); setModal({ open: false, editing: null }); toast.success(modal.editing ? 'Tenant updated' : 'Tenant added'); },
    onError: e => toast.error(e.message),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteTenant,
    onSuccess: () => { qc.invalidateQueries(['tenants']); toast.success('Tenant removed'); },
    onError: e => toast.error(e.message),
  });

  const openAdd = () => { setForm(BLANK); setModal({ open: true, editing: null }); };
  const openEdit = t => { setForm({ ...t, propertyId: t.property?._id || t.property || '', emergencyContact: t.emergencyContact || {} }); setModal({ open: true, editing: t }); };
  const handleDelete = id => { if (window.confirm('Remove this tenant?')) deleteMutation.mutate(id); };
  const handleSubmit = e => { e.preventDefault(); saveMutation.mutate(form); };

  const columns = [
    { key: 'name', label: 'Tenant', sortable: true, render: (v, r) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <div className="avatar" style={{ width: 34, height: 34, background: avatarColor(v), color: 'white', fontSize: '0.72rem', flexShrink: 0 }}>{getInitials(v)}</div>
        <div><strong>{v}</strong><div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.email}</div></div>
      </div>
    )},
    { key: 'phone', label: 'Phone', render: v => <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}><Phone size={12} />{v}</span> },
    { key: 'property', label: 'Property', render: v => v ? <span className="badge badge-blue">{v.name || 'Assigned'}</span> : <span className="badge badge-gray">Unassigned</span> },
    { key: 'idType', label: 'ID Type', render: v => <span style={{ textTransform: 'capitalize', fontSize: '0.8rem' }}>{v?.replace('_',' ')}</span> },
    { key: 'isActive', label: 'Status', render: v => <span className={`badge ${v ? 'badge-green' : 'badge-gray'}`}>{v ? 'Active' : 'Inactive'}</span> },
    { key: 'createdAt', label: 'Joined', sortable: true, render: v => fmt.date(v) },
    { key: '_id', label: 'Actions', render: (_, r) => (
      <div style={{ display: 'flex', gap: '0.35rem' }}>
        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openEdit(r)}><Edit2 size={14} /></button>
        <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(r._id)}><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tenants</h1>
          <p className="page-subtitle">{data?.pagination?.total || 0} total tenants</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Tenant</button>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 220 }}>
          <Search size={15} color="var(--text-muted)" />
          <input placeholder="Search by name, email, phone…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="card">
        <DataTable columns={columns} data={data?.data} loading={isLoading} pagination={data?.pagination} onPageChange={setPage} emptyMessage="No tenants found" />
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? 'Edit Tenant' : 'Add New Tenant'} width={660}>
        <TenantForm form={form} setForm={setForm} properties={propData?.data} onSubmit={handleSubmit} loading={saveMutation.isPending} />
      </Modal>
    </div>
  );
}
