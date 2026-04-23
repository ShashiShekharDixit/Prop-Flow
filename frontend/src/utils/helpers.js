import { format, formatDistanceToNow, isAfter, isBefore, differenceInDays } from 'date-fns';

export const fmt = {
  currency: n => `₹${Number(n || 0).toLocaleString('en-IN')}`,
  date:     d => d ? format(new Date(d), 'dd MMM yyyy') : '—',
  dateTime: d => d ? format(new Date(d), 'dd MMM yyyy, hh:mm a') : '—',
  monthYear:d => d ? format(new Date(d), 'MMM yyyy') : '—',
  relative: d => d ? formatDistanceToNow(new Date(d), { addSuffix: true }) : '—',
  daysLeft: d => d ? differenceInDays(new Date(d), new Date()) : 0,
};

export const statusColor = {
  // Payment
  paid:       'green',
  pending:    'amber',
  overdue:    'red',
  partial:    'cyan',
  waived:     'gray',
  // Lease
  active:     'green',
  expired:    'gray',
  terminated: 'red',
  // Property
  available:  'green',
  occupied:   'blue',
  maintenance:'amber',
  inactive:   'gray',
  // Maintenance
  in_progress:'blue',
  resolved:   'green',
  closed:     'gray',
  rejected:   'red',
};

export const getBadgeClass = status => `badge badge-${statusColor[status] || 'gray'}`;

export const propertyTypeIcon = {
  apartment:  '🏢', house: '🏠', villa: '🏡',
  commercial: '🏪', office: '🏬', shop: '🏪', warehouse: '🏭',
};

export const priorityColor = { low: 'gray', medium: 'amber', high: 'red', urgent: 'red' };

export const maintenanceCategoryIcon = {
  plumbing: '🔧', electrical: '⚡', hvac: '❄️', appliance: '📦',
  structural: '🏗️', pest: '🐛', cleaning: '🧹', other: '🔨',
};

export const truncate = (str, n = 40) => str?.length > n ? str.slice(0, n) + '…' : str;

export const getInitials = name => name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U';

export const avatarColor = name => {
  const colors = ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#06b6d4','#f43f5e','#84cc16'];
  const idx = name?.charCodeAt(0) % colors.length || 0;
  return colors[idx];
};

export const calcOccupancyRate = (occupied, total) =>
  total > 0 ? Math.round((occupied / total) * 100) : 0;

export const monthName = n => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][n - 1] || '';
