import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Grid, List, MapPin, Bed, Bath, Square, Edit2, Trash2, MoreVertical, Filter, Building2 } from 'lucide-react';
import { getProperties, createProperty, updateProperty, deleteProperty } from '../../utils/api.js';
import { fmt, propertyTypeIcon, getBadgeClass } from '../../utils/helpers.js';
import Modal from '../../components/ui/Modal.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import toast from 'react-hot-toast';

const BLANK = { name: '', type: 'apartment', address: { street: '', city: '', state: '', zipCode: '' }, size: '', bedrooms: '', bathrooms: '', rentAmount: '', depositAmount: '', amenities: '', description: '', status: 'available' };

function PropertyForm({ form, setForm, onSubmit, loading }) {
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const setAddr = (k, v) => setForm(p => ({ ...p, address: { ...p.address, [k]: v } }));
  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="modal-grid">
        <div className="input-group"><label className="input-label">Property Name *</label><input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Sunrise Apartment 2B" required /></div>
        <div className="input-group"><label className="input-label">Type *</label>
          <select className="input select" value={form.type} onChange={e => set('type', e.target.value)}>
            {['apartment','house','villa','commercial','office','shop','warehouse'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
          </select>
        </div>
        <div className="input-group"><label className="input-label">Street Address *</label><input className="input" value={form.address.street} onChange={e => setAddr('street', e.target.value)} placeholder="12 MG Road" required /></div>
        <div className="input-group"><label className="input-label">City *</label><input className="input" value={form.address.city} onChange={e => setAddr('city', e.target.value)} placeholder="Bangalore" required /></div>
        <div className="input-group"><label className="input-label">State *</label><input className="input" value={form.address.state} onChange={e => setAddr('state', e.target.value)} placeholder="Karnataka" required /></div>
        <div className="input-group"><label className="input-label">ZIP Code *</label><input className="input" value={form.address.zipCode} onChange={e => setAddr('zipCode', e.target.value)} placeholder="560001" required /></div>
        <div className="input-group"><label className="input-label">Size (sq ft) *</label><input className="input" type="number" value={form.size} onChange={e => set('size', e.target.value)} placeholder="1200" required /></div>
        <div className="input-group"><label className="input-label">Bedrooms</label><input className="input" type="number" value={form.bedrooms} onChange={e => set('bedrooms', e.target.value)} placeholder="2" /></div>
        <div className="input-group"><label className="input-label">Bathrooms</label><input className="input" type="number" value={form.bathrooms} onChange={e => set('bathrooms', e.target.value)} placeholder="2" /></div>
        <div className="input-group"><label className="input-label">Status</label>
          <select className="input select" value={form.status} onChange={e => set('status', e.target.value)}>
            {['available','occupied','maintenance','inactive'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
          </select>
        </div>
        <div className="input-group"><label className="input-label">Rent Amount (₹) *</label><input className="input" type="number" value={form.rentAmount} onChange={e => set('rentAmount', e.target.value)} placeholder="25000" required /></div>
        <div className="input-group"><label className="input-label">Deposit Amount (₹)</label><input className="input" type="number" value={form.depositAmount} onChange={e => set('depositAmount', e.target.value)} placeholder="75000" /></div>
      </div>
      <div className="input-group"><label className="input-label">Amenities (comma-separated)</label><input className="input" value={form.amenities} onChange={e => set('amenities', e.target.value)} placeholder="Parking, Gym, Security, Pool" /></div>
      <div className="input-group"><label className="input-label">Description</label><textarea className="input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief property description…" /></div>
      <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <div className="spinner" /> : 'Save Property'}</button>
    </form>
  );
}

function PropertyCard({ prop, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const statusClass = { available: 'badge-green', occupied: 'badge-blue', maintenance: 'badge-amber', inactive: 'badge-gray' };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ position: 'relative' }}>
      {/* Image placeholder */}
      <div style={{ height: 140, borderRadius: 10, background: 'linear-gradient(135deg, var(--bg-overlay) 0%, var(--bg-raised) 100%)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', border: '1px solid var(--border)' }}>
        {propertyTypeIcon[prop.type] || '🏠'}
      </div>

      {/* Badge + menu */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <span className={`badge ${statusClass[prop.status] || 'badge-gray'}`}>{prop.status}</span>
        <div style={{ position: 'relative' }}>
          <button className="btn btn-icon btn-ghost btn-sm" onClick={() => setMenuOpen(o => !o)}><MoreVertical size={15} /></button>
          {menuOpen && (
            <div style={{ position: 'absolute', right: 0, top: '100%', background: 'var(--bg-overlay)', border: '1px solid var(--border-md)', borderRadius: 10, padding: '0.35rem', zIndex: 10, minWidth: 120 }}>
              <button className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'flex-start', gap: '0.5rem' }} onClick={() => { setMenuOpen(false); onEdit(prop); }}><Edit2 size={14} /> Edit</button>
              <button className="btn btn-danger btn-sm" style={{ width: '100%', justifyContent: 'flex-start', gap: '0.5rem' }} onClick={() => { setMenuOpen(false); onDelete(prop._id); }}><Trash2 size={14} /> Delete</button>
            </div>
          )}
        </div>
      </div>

      <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{prop.name}</div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '0.3rem', alignItems: 'center', marginBottom: '0.85rem' }}>
        <MapPin size={11} />{prop.address?.city}, {prop.address?.state}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.9rem', flexWrap: 'wrap' }}>
        {prop.bedrooms > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Bed size={12} />{prop.bedrooms} beds</span>}
        {prop.bathrooms > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Bath size={12} />{prop.bathrooms} baths</span>}
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Square size={12} />{prop.size} sqft</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
        <div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--blue-light)' }}>{fmt.currency(prop.rentAmount)}</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>per month</div>
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Deposit: {fmt.currency(prop.depositAmount)}</div>
      </div>
    </motion.div>
  );
}

export default function PropertiesPage() {
  const qc = useQueryClient();
  const [view, setView]   = useState('grid');
  const [page, setPage]   = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form,  setForm]  = useState(BLANK);

  const { data, isLoading } = useQuery({ queryKey: ['properties', page, search, statusFilter], queryFn: () => getProperties({ page, limit: view === 'grid' ? 12 : 20, search: search || undefined, status: statusFilter || undefined }) });

  const saveMutation = useMutation({
    mutationFn: d => modal.editing ? updateProperty(modal.editing._id, d) : createProperty(d),
    onSuccess: () => { qc.invalidateQueries(['properties']); setModal({ open: false, editing: null }); toast.success(modal.editing ? 'Property updated' : 'Property created'); },
    onError: e => toast.error(e.message),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteProperty,
    onSuccess: () => { qc.invalidateQueries(['properties']); toast.success('Property deleted'); },
    onError: e => toast.error(e.message),
  });

  const openAdd = () => { setForm(BLANK); setModal({ open: true, editing: null }); };
  const openEdit = p => { setForm({ ...p, address: p.address || {}, amenities: (p.amenities || []).join(', ') }); setModal({ open: true, editing: p }); };
  const handleDelete = id => { if (window.confirm('Delete this property?')) deleteMutation.mutate(id); };

  const handleSubmit = e => {
    e.preventDefault();
    const payload = { ...form, amenities: form.amenities ? form.amenities.split(',').map(s => s.trim()).filter(Boolean) : [] };
    saveMutation.mutate(payload);
  };

  const columns = [
    { key: 'name', label: 'Property', sortable: true, render: (v, r) => <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><span style={{ fontSize: '1.2rem' }}>{propertyTypeIcon[r.type]}</span><div><strong>{v}</strong><div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.address?.city}</div></div></div> },
    { key: 'type',   label: 'Type',   render: v => <span style={{ textTransform: 'capitalize' }}>{v}</span> },
    { key: 'status', label: 'Status', render: v => <span className={getBadgeClass(v)}>{v}</span> },
    { key: 'rentAmount', label: 'Rent/mo', sortable: true, render: v => <strong style={{ color: 'var(--blue-light)' }}>{fmt.currency(v)}</strong> },
    { key: 'size',   label: 'Size',   render: v => `${v} sqft` },
    { key: '_id',    label: 'Actions', render: (_, r) => (
      <div style={{ display: 'flex', gap: '0.35rem' }}>
        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openEdit(r)} title="Edit"><Edit2 size={14} /></button>
        <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(r._id)} title="Delete"><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Properties</h1>
          <p className="page-subtitle">{data?.pagination?.total || 0} total properties</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Property</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 220 }}>
          <Search size={15} color="var(--text-muted)" />
          <input placeholder="Search properties…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="input select" style={{ width: 150 }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          {['available','occupied','maintenance','inactive'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
        </select>
        <div className="tabs">
          <button className={`tab ${view === 'grid' ? 'active' : ''}`} onClick={() => setView('grid')}><Grid size={14} /></button>
          <button className={`tab ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}><List size={14} /></button>
        </div>
      </div>

      {view === 'grid' ? (
        <div className="grid-3">
          <AnimatePresence>
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 280, borderRadius: 'var(--radius-lg)' }} />)
              : (data?.data || []).map(p => <PropertyCard key={p._id} prop={p} onEdit={openEdit} onDelete={handleDelete} />)
            }
          </AnimatePresence>
          {!isLoading && !data?.data?.length && (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <div className="empty-icon"><Building2 size={28} color="var(--text-muted)" /></div>
              <h3>No properties yet</h3>
              <p>Click "Add Property" to get started</p>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          <DataTable columns={columns} data={data?.data} loading={isLoading} pagination={data?.pagination} onPageChange={setPage} />
        </div>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? 'Edit Property' : 'Add New Property'} width={700}>
        <PropertyForm form={form} setForm={setForm} onSubmit={handleSubmit} loading={saveMutation.isPending} />
      </Modal>
    </div>
  );
}
