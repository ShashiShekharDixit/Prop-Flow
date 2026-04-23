import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Shield, UserCheck, UserX } from 'lucide-react';
import { getUsers, toggleUser } from '../../utils/api.js';
import { fmt, getInitials, avatarColor } from '../../utils/helpers.js';
import DataTable from '../../components/ui/DataTable.jsx';
import toast from 'react-hot-toast';

const ROLE_COLORS = { admin: 'badge-violet', owner: 'badge-blue', tenant: 'badge-green' };

export default function AdminUsers() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const { data, isLoading } = useQuery({ queryKey: ['users', page, search, roleFilter], queryFn: () => getUsers({ page, limit: 20, search: search || undefined, role: roleFilter || undefined }) });

  const toggleMutation = useMutation({
    mutationFn: toggleUser,
    onSuccess: () => { qc.invalidateQueries(['users']); toast.success('User status updated'); },
    onError: e => toast.error(e.message),
  });

  const columns = [
    { key: 'name', label: 'User', sortable: true, render: (v, r) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <div className="avatar" style={{ width: 34, height: 34, background: avatarColor(v), color: 'white', fontSize: '0.72rem', flexShrink: 0 }}>{getInitials(v)}</div>
        <div><strong style={{ fontSize: '0.85rem' }}>{v}</strong><div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.email}</div></div>
      </div>
    )},
    { key: 'role', label: 'Role', render: v => <span className={`badge ${ROLE_COLORS[v] || 'badge-gray'}`}><Shield size={10} />{v}</span> },
    { key: 'phone', label: 'Phone', render: v => v || '—' },
    { key: 'isActive', label: 'Status', render: v => <span className={`badge ${v ? 'badge-green' : 'badge-gray'}`}>{v ? 'Active' : 'Inactive'}</span> },
    { key: 'lastLogin', label: 'Last Login', sortable: true, render: v => v ? fmt.relative(v) : 'Never' },
    { key: 'createdAt', label: 'Joined', sortable: true, render: v => fmt.date(v) },
    { key: '_id', label: 'Actions', render: (id, r) => (
      <button
        className={`btn btn-sm ${r.isActive ? 'btn-danger' : 'btn-success'}`}
        onClick={() => toggleMutation.mutate(id)}
        disabled={toggleMutation.isPending}
      >
        {r.isActive ? <><UserX size={13} /> Deactivate</> : <><UserCheck size={13} /> Activate</>}
      </button>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{data?.pagination?.total || 0} registered users</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 220 }}>
          <Search size={15} color="var(--text-muted)" />
          <input placeholder="Search users…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <div className="tabs">
          {['','admin','owner','tenant'].map(r => (
            <button key={r} className={`tab ${roleFilter === r ? 'active' : ''}`} onClick={() => { setRoleFilter(r); setPage(1); }}>
              {r ? r.charAt(0).toUpperCase()+r.slice(1) : 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <DataTable columns={columns} data={data?.data} loading={isLoading} pagination={data?.pagination} onPageChange={setPage} emptyMessage="No users found" />
      </div>
    </div>
  );
}
