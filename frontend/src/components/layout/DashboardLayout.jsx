import React, { useState, useRef, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Building2, Users, FileText, CreditCard,
  Wrench, Bell, LogOut, Settings, Menu, X, ChevronRight,
  TrendingUp, Shield, Activity, Home, Receipt, Hammer
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import { getInitials, avatarColor, fmt } from '../../utils/helpers.js';
import { getNotifications, markAllNotifsRead } from '../../utils/api.js';
import toast from 'react-hot-toast';

const NAV_ADMIN = [
  { label: 'Overview',    icon: LayoutDashboard, path: '/admin' },
  { label: 'Properties',  icon: Building2,       path: '/admin/properties' },
  { label: 'Tenants',     icon: Users,           path: '/admin/tenants' },
  { label: 'Leases',      icon: FileText,        path: '/admin/leases' },
  { label: 'Payments',    icon: CreditCard,      path: '/admin/payments' },
  { label: 'Maintenance', icon: Wrench,          path: '/admin/maintenance' },
  { label: 'Users',       icon: Shield,          path: '/admin/users' },
  { label: 'Activity Log',icon: Activity,        path: '/admin/activity' },
];

const NAV_OWNER = [
  { label: 'Overview',    icon: LayoutDashboard, path: '/owner' },
  { label: 'Properties',  icon: Building2,       path: '/owner/properties' },
  { label: 'Tenants',     icon: Users,           path: '/owner/tenants' },
  { label: 'Leases',      icon: FileText,        path: '/owner/leases' },
  { label: 'Payments',    icon: CreditCard,      path: '/owner/payments' },
  { label: 'Maintenance', icon: Wrench,          path: '/owner/maintenance' },
];

const NAV_TENANT = [
  { label: 'My Home',     icon: Home,            path: '/tenant' },
  { label: 'My Lease',    icon: FileText,        path: '/tenant/lease' },
  { label: 'Payments',    icon: Receipt,         path: '/tenant/payments' },
  { label: 'Maintenance', icon: Hammer,          path: '/tenant/maintenance' },
];

function NotifPanel({ onClose }) {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { setUnreadCount } = useSocket();

  useEffect(() => {
    getNotifications({ limit: 15 }).then(r => { setNotifs(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const markAll = async () => {
    await markAllNotifsRead();
    setNotifs(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
    toast.success('All marked as read');
  };

  const typeIcon = { rent_due:'⏰', rent_overdue:'🔴', rent_paid:'✅', lease_expiry:'📅', maintenance_update:'🔧', maintenance_new:'🆕', system:'⚙️', document:'📄' };

  return (
    <div className="notif-panel">
      <div className="notif-panel-header">
        <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Notifications</span>
        <button className="btn btn-ghost btn-sm" onClick={markAll}>Mark all read</button>
      </div>
      <div style={{ maxHeight: 360, overflowY: 'auto' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</div>
        ) : notifs.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No notifications</div>
        ) : notifs.map(n => (
          <div key={n._id} style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '0.75rem', background: n.isRead ? 'transparent' : 'var(--blue-dim)', transition: 'background 0.2s' }}>
            <span style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: 2 }}>{typeIcon[n.type] || '🔔'}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{n.title}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{n.message}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-hint)', marginTop: 4 }}>{fmt.relative(n.createdAt)}</div>
            </div>
            {!n.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue)', flexShrink: 0, marginTop: 4 }} />}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { user, signout } = useAuth();
  const { unreadCount, clearUnread } = useSocket();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [collapsed,  setCollapsed]  = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotif,  setShowNotif]  = useState(false);
  const notifRef = useRef(null);

  const navItems = user?.role === 'admin' ? NAV_ADMIN : user?.role === 'owner' ? NAV_OWNER : NAV_TENANT;

  useEffect(() => {
    const handler = e => { if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isActive = path => path === '/admin' || path === '/owner' || path === '/tenant'
    ? location.pathname === path
    : location.pathname.startsWith(path);

  const roleBadge = { admin: { label: 'Admin', color: 'var(--violet)' }, owner: { label: 'Owner', color: 'var(--blue)' }, tenant: { label: 'Tenant', color: 'var(--emerald)' } }[user?.role] || {};

  const SidebarContent = () => (
    <>
      <div className="logo">
        <div className="logo-icon">
          <Building2 size={20} color="white" />
        </div>
        {!collapsed && (
          <div>
            <div className="logo-text">PropFlow</div>
            <div className="logo-sub">PROPERTY MGMT</div>
          </div>
        )}
      </div>

      <nav style={{ flex: 1, overflowY: 'auto', padding: '0.75rem' }}>
        {navItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <div
              key={item.path}
              className={`nav-item ${active ? 'active' : ''}`}
              onClick={() => { navigate(item.path); setMobileOpen(false); }}
              style={collapsed ? { justifyContent: 'center', padding: '0.65rem' } : {}}
              title={collapsed ? item.label : ''}
            >
              <Icon size={18} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{item.label}</span>}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-hover)', marginBottom: '0.5rem' }}>
          <div
            className="avatar"
            style={{ width: 34, height: 34, background: avatarColor(user?.name), color: 'white', fontSize: '0.75rem', flexShrink: 0 }}
          >
            {getInitials(user?.name)}
          </div>
          {!collapsed && (
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: '0.68rem', color: roleBadge.color, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{roleBadge.label}</div>
            </div>
          )}
        </div>
        <button
          className="nav-item"
          style={{ width: '100%', color: 'var(--red)', justifyContent: collapsed ? 'center' : 'flex-start' }}
          onClick={signout}
        >
          <LogOut size={17} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </>
  );

  return (
    <div style={{ display: 'flex' }}>
      {/* Desktop sidebar */}
      <aside
        className="sidebar"
        style={{ width: collapsed ? 68 : 260 }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 99, backdropFilter: 'blur(4px)' }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="sidebar open"
              style={{ width: 260, zIndex: 100 }}
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="main-layout" style={{ flex: 1, marginLeft: collapsed ? 68 : 260 }}>
        {/* Topbar */}
        <div className="topbar">
          <div className="topbar-left">
            <button className="btn btn-icon btn-ghost" onClick={() => { if (window.innerWidth < 1024) setMobileOpen(o => !o); else setCollapsed(c => !c); }}>
              <Menu size={18} />
            </button>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {navItems.find(n => isActive(n.path))?.label || 'Dashboard'}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
          </div>

          <div className="topbar-right">
            {/* Notifications */}
            <div style={{ position: 'relative' }} ref={notifRef}>
              <button
                className="btn btn-icon btn-ghost"
                style={{ position: 'relative' }}
                onClick={() => { setShowNotif(o => !o); clearUnread(); }}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: 4, right: 4, background: 'var(--red)', color: 'white', borderRadius: '50%', width: 16, height: 16, fontSize: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, border: '2px solid var(--bg-surface)' }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {showNotif && (
                  <motion.div initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.95 }} transition={{ duration: 0.15 }}>
                    <NotifPanel onClose={() => setShowNotif(false)} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User avatar */}
            <div
              className="avatar"
              style={{ width: 34, height: 34, background: avatarColor(user?.name), color: 'white', fontSize: '0.75rem', cursor: 'pointer' }}
              title={user?.name}
            >
              {getInitials(user?.name)}
            </div>
          </div>
        </div>

        {/* Page */}
        <div className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
