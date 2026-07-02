import React, { useState, useEffect } from 'react';
import { getNotifications, markAsRead, markAllAsRead } from '../services/notificationService';

function NotificationPanel() {
  const [show, setShow] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');

  useEffect(() => {
    const handler = () => setShow(prev => !prev);
    window.addEventListener('toggle-notifications', handler);
    return () => window.removeEventListener('toggle-notifications', handler);
  }, []);

  useEffect(() => {
    if (!show || !user) return;
    fetchNotifications();
  }, [show]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(fetchNotifications, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = () => {
    if (!user) return;
    getNotifications(user.username).then(res => setNotifications(res.data)).catch(() => {});
  };

  const handleMarkRead = async (id) => {
    await markAsRead(id);
    fetchNotifications();
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead(user.username);
    fetchNotifications();
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'CART_JOINED': return '👥';
      case 'ORDER_PLACED': return '📦';
      case 'DELIVERY_ASSIGNED': return '🚗';
      case 'DELIVERY_PARTNER_ASSIGNED': return '🏍️';
      case 'OUT_FOR_DELIVERY': return '🏍️';
      case 'DELIVERED': return '✅';
      default: return '🔔';
    }
  };

  const getTimeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  if (!show || !user) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="position-fixed top-0 start-0 w-100 h-100" 
        style={{ zIndex: 1040, background: 'rgba(0,0,0,0.3)' }}
        onClick={() => setShow(false)} />
      
      {/* Panel */}
      <div className="position-fixed shadow-lg" 
        style={{ 
          top: 56, right: 16, width: 400, maxWidth: 'calc(100vw - 32px)',
          maxHeight: 'calc(100vh - 80px)', 
          background: '#fff', borderRadius: 12,
          zIndex: 1060, overflow: 'hidden',
          display: 'flex', flexDirection: 'column'
        }}>
        {/* Header */}
        <div className="px-4 py-3 border-bottom d-flex justify-content-between align-items-center"
          style={{ background: '#fafafa' }}>
          <h6 className="mb-0 fw-bold">Notifications</h6>
          <div className="d-flex gap-2 align-items-center">
            {notifications.some(n => !n.read) && (
              <button className="btn btn-link btn-sm p-0 text-decoration-none" 
                style={{ fontSize: '0.8rem', color: 'var(--primary)' }}
                onClick={handleMarkAllRead}>
                Mark all read
              </button>
            )}
            <button className="btn btn-sm p-0" onClick={() => setShow(false)} style={{ fontSize: '1.2rem', lineHeight: 1 }}>×</button>
          </div>
        </div>
        
        {/* List */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {notifications.length === 0 ? (
            <div className="text-center py-5">
              <div style={{ fontSize: '3rem', opacity: 0.3 }}>🔔</div>
              <p className="text-muted mt-2 mb-0">No notifications yet</p>
            </div>
          ) : (
            notifications.map(n => (
              <div key={n.id} 
                className={`notification-item ${!n.read ? 'unread' : ''}`}
                style={{ cursor: 'pointer' }}
                onClick={() => !n.read && handleMarkRead(n.id)}>
                <div className="d-flex gap-3">
                  <div style={{ fontSize: '1.5rem', flexShrink: 0 }}>{getTypeIcon(n.type)}</div>
                  <div className="flex-grow-1 min-width-0">
                    <p className="mb-1" style={{ fontSize: '0.85rem', lineHeight: 1.4 }}>{n.message}</p>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted" style={{ fontSize: '0.72rem' }}>{getTimeAgo(n.createdAt)}</span>
                      {!n.read && <span className="badge" style={{ background: 'var(--primary)', fontSize: '0.6rem' }}>NEW</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

export default NotificationPanel;
