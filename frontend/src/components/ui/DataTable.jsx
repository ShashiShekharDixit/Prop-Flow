import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DataTable({ columns, data = [], loading, pagination, onPageChange, emptyMessage = 'No records found' }) {
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const handleSort = key => {
    if (sortCol === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(key); setSortDir('asc'); }
  };

  let rows = [...data];
  if (sortCol) {
    rows.sort((a, b) => {
      const av = a[sortCol], bv = b[sortCol];
      if (av == null) return 1; if (bv == null) return -1;
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }

  const Skeleton = () => (
    <tr>
      {columns.map((_, i) => (
        <td key={i}><div className="skeleton" style={{ height: 18, width: '80%', borderRadius: 6 }} /></td>
      ))}
    </tr>
  );

  return (
    <div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key || col.label} onClick={col.sortable ? () => handleSort(col.key) : undefined} style={{ cursor: col.sortable ? 'pointer' : 'default', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    {col.label}
                    {col.sortable && <ChevronsUpDown size={12} style={{ opacity: 0.5 }} />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} />)
              : rows.length === 0
              ? <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>{emptyMessage}</td></tr>
              : rows.map((row, i) => (
                <motion.tr key={row._id || i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                  {columns.map(col => (
                    <td key={col.key || col.label}>
                      {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </motion.tr>
              ))
            }
          </tbody>
        </table>
      </div>

      {pagination && pagination.pages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0 0', borderTop: '1px solid var(--border)', marginTop: '0.5rem' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Page {pagination.page} of {pagination.pages} ({pagination.total} records)
          </span>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <button className="btn btn-ghost btn-sm btn-icon" disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)}>
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
              let p = i + 1;
              if (pagination.pages > 5) {
                if (pagination.page <= 3) p = i + 1;
                else if (pagination.page >= pagination.pages - 2) p = pagination.pages - 4 + i;
                else p = pagination.page - 2 + i;
              }
              return (
                <button key={p} className={`btn btn-sm btn-icon ${p === pagination.page ? 'btn-primary' : 'btn-ghost'}`} onClick={() => onPageChange(p)} style={{ width: 32, height: 32, fontSize: '0.8rem' }}>
                  {p}
                </button>
              );
            })}
            <button className="btn btn-ghost btn-sm btn-icon" disabled={pagination.page >= pagination.pages} onClick={() => onPageChange(pagination.page + 1)}>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
