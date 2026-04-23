import React from 'react';
import { Activity } from 'lucide-react';
import { fmt } from '../../utils/helpers.js';

export default function AdminActivity() {
  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Activity Log</h1><p className="page-subtitle">Audit trail of all platform actions</p></div>
      </div>
      <div className="card">
        <div className="empty-state">
          <div className="empty-icon"><Activity size={28} color="var(--text-muted)" /></div>
          <h3>Activity Log</h3>
          <p>All platform actions are tracked. Connect to the backend to view the full audit trail.</p>
        </div>
      </div>
    </div>
  );
}
