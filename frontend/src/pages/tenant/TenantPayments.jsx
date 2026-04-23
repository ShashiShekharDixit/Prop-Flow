import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, CreditCard, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { getPayments, downloadInvoice } from '../../utils/api.js';
import { fmt, getBadgeClass, monthName } from '../../utils/helpers.js';
import DataTable from '../../components/ui/DataTable.jsx';
import toast from 'react-hot-toast';

export default function TenantPayments() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({ queryKey: ['tenant-payments', page, statusFilter], queryFn: () => getPayments({ page, limit: 20, status: statusFilter || undefined }) });

  const handleDownload = async (id, invNum) => {
    try {
      toast('Generating invoice…');
      const blob = await downloadInvoice(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `invoice-${invNum}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Could not download invoice'); }
  };

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #', render: v => <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>{v}</code> },
    { key: 'property', label: 'Property', render: v => v?.name || '—' },
    { key: 'amount', label: 'Amount', sortable: true, render: v => <strong style={{ color: 'var(--blue-light)' }}>{fmt.currency(v)}</strong> },
    { key: 'month', label: 'Period', render: (v, r) => `${monthName(v)} ${r.year}` },
    { key: 'dueDate', label: 'Due Date', sortable: true, render: v => fmt.date(v) },
    { key: 'paidDate', label: 'Paid Date', render: v => v ? fmt.date(v) : '—' },
    { key: 'status', label: 'Status', render: v => <span className={getBadgeClass(v)}>{v}</span> },
    { key: '_id', label: '', render: (id, r) => (
      <button className="btn btn-ghost btn-sm btn-icon" onClick={() => handleDownload(id, r.invoiceNumber)} title="Download Invoice"><Download size={14} /></button>
    )},
  ];

  const paid    = data?.data?.filter(p => p.status === 'paid').length || 0;
  const pending = data?.data?.filter(p => p.status === 'pending').length || 0;
  const overdue = data?.data?.filter(p => p.status === 'overdue').length || 0;

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">My Payments</h1><p className="page-subtitle">Rent history and invoices</p></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { icon: CheckCircle2, label: 'Paid', value: paid, color: 'var(--emerald)' },
          { icon: Clock, label: 'Pending', value: pending, color: 'var(--amber)' },
          { icon: AlertTriangle, label: 'Overdue', value: overdue, color: 'var(--red)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <s.icon size={18} color={s.color} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="tabs">
            {['','pending','paid','overdue'].map(s => (
              <button key={s} className={`tab ${statusFilter === s ? 'active' : ''}`} onClick={() => { setStatusFilter(s); setPage(1); }}>
                {s ? s.charAt(0).toUpperCase()+s.slice(1) : 'All'}
              </button>
            ))}
          </div>
        </div>
        <DataTable columns={columns} data={data?.data} loading={isLoading} pagination={data?.pagination} onPageChange={setPage} emptyMessage="No payment records" />
      </div>
    </div>
  );
}
