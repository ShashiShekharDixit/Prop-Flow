import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext.jsx';
import toast from 'react-hot-toast';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const s = io({ transports: ['websocket'], reconnectionAttempts: 5 });
    s.on('connect', () => {
      s.emit('join_room', user._id);
    });
    s.on('notification', notif => {
      setNotifications(prev => [notif, ...prev].slice(0, 50));
      setUnreadCount(c => c + 1);
      toast(notif.message, {
        icon: notif.type === 'rent_paid' ? '✅' : notif.type === 'maintenance_update' ? '🔧' : '🔔',
        duration: 5000,
      });
    });
    setSocket(s);
    return () => s.disconnect();
  }, [user?._id]);

  const clearUnread = () => setUnreadCount(0);

  return (
    <SocketContext.Provider value={{ socket, notifications, unreadCount, clearUnread, setNotifications, setUnreadCount }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
