import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, AlertTriangle, Download, Plus, Search, CreditCard, TrendingUp } from 'lucide-react';
import { getPayments, recordPayment, getPaymentSummary, downloadInvoice } from '../../utils/api.js';
import { fmt, getBadgeClass, monthName } from '../../utils/helpers.js';
import Modal from '../../components/ui/Modal.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import RevenueChart from '../../components/charts/RevenueChart.jsx';
import toast from 'react-hot-toast';

const STATUS_ICONS = { paid: <CheckCircle2 size={14} color="var(--emerald)" />, pending: <Clock size={14} color="var(--amber)" />, overdue: <AlertTriangle size={14} color="var(--red)" /> };

function RecordModal({ payment, onClose, onSave, loading }) {
  const [form, setForm] = useState({ paymentMethod: 'bank_transfer', transactionId: '', paidDate: new Date().toISOString().split('T')[0], notes: '', lateFee: '0', discount: '0' });
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  if (!payment) return null;
  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ padding: '1rem', background: 'var(--bg-raised)', borderRadius: 10, border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Tenant</span>
          <strong style={{ fontSize: '0.85rem' }}>{payment.tenant?.name}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Property</span>
          <span style={{ fontSize: '0.85rem' }}>{payment.property?.name}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Amount</span>
          <strong style={{ fontSize: '1rem', color: 'var(--blue-light)' }}>{fmt.currency(payment.amount)}</strong>
        </div>
      </div>
      <div className="modal-grid">
        <div className="input-group"><label className="input-label">Payment Method *</label>
          <select className="input select" value={form.paymentMethod} onChange={set('paymentMethod')}>
            {['cash','bank_transfer','upi','cheque','online','other'].map(m => <option key={m} value={m}>{m.replace('_',' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
          </select>
        </div>
        <div className="input-group"><label className="input-label">Paid Date *</label><input className="input" type="date" value={form.paidDate} onChange={set('paidDate')} required /></div>
        <div className="input-group"><label className="input-label">Transaction ID</label><input className="input" value={form.transactionId} onChange={set('transactionId')} placeholder="TXN123456" /></div>
        <div className="input-group"><label className="input-label">Late Fee (₹)</label><input className="input" type="number" value={form.lateFee} onChange={set('lateFee')} /></div>
        <div className="input-group"><label className="input-label">Discount (₹)</label><input className="input" type="number" value={form.discount} onChange={set('discount')} /></div>
      </div>
      <div className="input-group"><label className="input-label">Notes</label><textarea className="input" rows={2} value={form.notes} onChange={set('notes')} placeholder="Any remarks…" /></div>
      <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
        {loading ? <div className="spinner" /> : <><CheckCircle2 size={16} /> Mark as Paid</>}
      </button>
    </form>
  );
}

export default function PaymentsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [recordModal, setRecordModal] = useState({ open: false, payment: null });

  const { data, isLoading } = useQuery({ queryKey: ['payments', page, statusFilter], queryFn: () => getPayments({ page, limit: 20, status: statusFilter || undefined }) });
  const { data: summary } = useQuery({ queryKey: ['payment-summary'], queryFn: getPaymentSummary });

  const recordMutation = useMutation({
    mutationFn: d => recordPayment(recordModal.payment._id, d),
    onSuccess: () => { qc.invalidateQueries(['payments']); qc.invalidateQueries(['payment-summary']); setRecordModal({ open: false, payment: null }); toast.success('Payment recorded!'); },
    onError: e => toast.error(e.message),
  });

  const handleDownload = async (id, invNum) => {
    try {
      toast('Generating invoice…');
      const blob = await downloadInvoice(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `invoice-${invNum}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Failed to download invoice'); }
  };

  const summaryCards = [
    { icon: TrendingUp,   label: 'Total Collected', value: fmt.currency(summary?.data?.totalCollected || 0), color: 'var(--emerald)' },
    { icon: Clock,        label: 'Pending',          value: summary?.data?.pending || 0, color: 'var(--amber)' },
    { icon: AlertTriangle,label: 'Overdue',           value: summary?.data?.overdue || 0, color: 'var(--red)' },
  ];

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice', render: v => <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{v}</code> },
    { key: 'tenant', label: 'Tenant', render: v => <strong>{v?.name || '—'}</strong> },
    { key: 'property', label: 'Property', render: v => v?.name || '—' },
    { key: 'amount', label: 'Amount', sortable: true, render: v => <strong style={{ color: 'var(--blue-light)' }}>{fmt.currency(v)}</strong> },
    { key: 'month', label: 'Period', render: (v, r) => `${monthName(v)} ${r.year}` },
    { key: 'dueDate', label: 'Due Date', sortable: true, render: v => fmt.date(v) },
    { key: 'status', label: 'Status', render: v => (
      <span className={getBadgeClass(v)} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', width: 'fit-content' }}>
        {STATUS_ICONS[v]}{v}
      </span>
    )},
    { key: '_id', label: 'Actions', render: (id, r) => (
      <div style={{ display: 'flex', gap: '0.35rem' }}>
        {r.status !== 'paid' && (
          <button className="btn btn-success btn-sm" onClick={() => setRecordModal({ open: true, payment: r })}>
            <CheckCircle2 size={13} /> Record
          </button>
        )}
        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => handleDownload(id, r.invoiceNumber)} title="Download Invoice">
          <Download size={14} />
        </button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">Track rent collection and invoices</p>
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {summaryCards.map(c => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: `${c.color}15`, border: `1px solid ${c.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <c.icon size={20} color={c.color} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: c.color, lineHeight: 1 }}>{c.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{c.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Revenue chart */}
      {summary?.data?.monthlyRevenue?.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ marginBottom: '1rem', fontWeight: 700, fontSize: '0.95rem' }}>Monthly Revenue</div>
          <RevenueChart data={summary.data.monthlyRevenue} height={200} />
        </div>
      )}

      {/* Filters + table */}
      <div className="card">
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="tabs">
            {['','pending','paid','overdue'].map(s => (
              <button key={s} className={`tab ${statusFilter === s ? 'active' : ''}`} onClick={() => { setStatusFilter(s); setPage(1); }}>
                {s ? s.charAt(0).toUpperCase()+s.slice(1) : 'All'}
              </button>
            ))}
          </div>
        </div>
        <DataTable columns={columns} data={data?.data} loading={isLoading} pagination={data?.pagination} onPageChange={setPage} emptyMessage="No payments found" />
      </div>

      <Modal open={recordModal.open} onClose={() => setRecordModal({ open: false, payment: null })} title="Record Payment" width={500}>
        <RecordModal payment={recordModal.payment} onClose={() => setRecordModal({ open: false, payment: null })} onSave={d => recordMutation.mutate(d)} loading={recordMutation.isPending} />
      </Modal>
    </div>
  );
}
