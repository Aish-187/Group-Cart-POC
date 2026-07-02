import React, { useState, useEffect, useMemo } from 'react';
import { getAssignedOrders, getActiveDeliveries, markDelivered } from '../services/deliveryPartnerService';

function DeliveryPartnerPage() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('active');
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 4000);
    return () => clearInterval(interval);
  }, [activeTab]);

  const fetchOrders = async () => {
    try {
      const res = activeTab === 'active'
        ? await getActiveDeliveries(user.username)
        : await getAssignedOrders(user.username);
      setOrders(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  // Sort by delivery date+time — soonest first
  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      const dtA = toTimestamp(a);
      const dtB = toTimestamp(b);
      return dtA - dtB;
    });
  }, [orders]);

  const handleMarkDelivered = async (orderId) => {
    if (!window.confirm('Confirm delivery of order #' + orderId + '?')) return;
    try {
      await markDelivered(orderId, user.username);
      fetchOrders();
    } catch (err) { alert(err.response?.data?.error || 'Failed to update'); }
  };

  const now = Date.now();

  return (
    <div style={{ minHeight: 'calc(100vh - 68px)', background: 'var(--bg-alt, #F5F8F8)' }}>
      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border-soft, #E6ECEC)', padding: '16px 0' }}>
        <div className="container-fluid px-3 px-md-5 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h5 className="brand-serif fw-bold mb-0" style={{ color: 'var(--text, #0A1F1F)' }}>🏍️ My Deliveries</h5>
            <p className="mb-0" style={{ color: 'var(--muted, #5C7373)', fontSize: '0.84rem' }}>Welcome, {user.fullName}</p>
          </div>
          <div className="d-flex gap-2">
            {['active', 'all'].map((tab) => (
              <button key={tab} className="btn btn-sm fw-semibold px-3"
                style={{
                  background: activeTab === tab ? 'var(--teal, #0F5C5C)' : '#fff',
                  color: activeTab === tab ? '#fff' : 'var(--text, #0A1F1F)',
                  border: activeTab === tab ? 'none' : '1.5px solid var(--border, #D4E0E0)',
                  borderRadius: 6, fontSize: '0.82rem', textTransform: 'capitalize',
                }}
                onClick={() => setActiveTab(tab)}>
                {tab === 'active' ? 'Active' : 'All Orders'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container-fluid px-3 px-md-5 py-4">
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border" style={{ color: 'var(--teal)' }}></div></div>
        ) : sortedOrders.length === 0 ? (
          <div className="text-center py-5" style={{ background: '#fff', borderRadius: 10 }}>
            <div style={{ fontSize: '3rem', opacity: 0.3 }}>📭</div>
            <h6 className="mt-2" style={{ color: 'var(--muted)' }}>{activeTab === 'active' ? 'No active deliveries' : 'No orders assigned'}</h6>
            <p className="mb-0" style={{ color: 'var(--muted)', fontSize: '0.82rem', opacity: 0.7 }}>New assignments appear here automatically</p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {sortedOrders.map((order, idx) => {
              const ts = toTimestamp(order);
              const isOverdue = ts < now && order.orderStatus !== 'DELIVERED';
              const isUpcoming = ts >= now && ts - now < 3600000; // within 1 hr

              return (
                <div key={order.orderId} style={{
                  background: '#fff', borderRadius: 10, overflow: 'hidden',
                  boxShadow: 'var(--shadow-sm, 0 1px 3px rgba(10,63,63,0.06))',
                  border: isOverdue ? '1.5px solid var(--danger, #B00020)' : isUpcoming ? '1.5px solid var(--teal, #0F5C5C)' : '1px solid var(--border-soft, #E6ECEC)',
                }}>
                  {/* Priority bar for overdue / imminent */}
                  {isOverdue && (
                    <div style={{ background: 'var(--danger-tint, #FCE9EC)', padding: '6px 20px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--danger, #B00020)', letterSpacing: 0.5 }}>
                      ⚠ OVERDUE — was scheduled for {formatSchedule(order)}
                    </div>
                  )}
                  {isUpcoming && !isOverdue && (
                    <div style={{ background: 'var(--teal-tint, #E6F0F0)', padding: '6px 20px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--teal-dark, #0A3F3F)', letterSpacing: 0.5 }}>
                      🔜 DELIVER SOON — scheduled for {formatSchedule(order)}
                    </div>
                  )}

                  <div style={{ padding: 20 }}>
                    {/* Header row */}
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <div className="d-flex align-items-center gap-2">
                          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>#{idx + 1}</span>
                          <h6 className="fw-bold mb-0">Order #{order.orderId}</h6>
                          <StatusBadge status={order.orderStatus} />
                        </div>
                        <p className="mb-0 mt-1" style={{ color: 'var(--muted, #5C7373)', fontSize: '0.8rem' }}>
                          By <strong>{order.orderedBy}</strong> · ₹{order.totalAmount?.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Scheduled delivery — prominent */}
                    <div className="d-flex align-items-center gap-3 mb-3 px-3 py-2" style={{
                      background: isOverdue ? 'var(--danger-tint, #FCE9EC)' : 'var(--teal-tint, #E6F0F0)',
                      borderRadius: 6,
                      border: `1px solid ${isOverdue ? 'rgba(176,0,32,0.2)' : 'var(--teal-line, #B8D0D0)'}`,
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>📅</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, color: isOverdue ? 'var(--danger)' : 'var(--muted)' }}>
                          Deliver by
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: 700, color: isOverdue ? 'var(--danger)' : 'var(--teal-dark, #0A3F3F)' }}>
                          {formatSchedule(order)}
                        </div>
                      </div>
                      {order.deliveryDate && (
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{timeFromNow(ts)}</div>
                        </div>
                      )}
                    </div>

                    {/* Items */}
                    <div style={{ background: 'var(--bg-alt, #F5F8F8)', borderRadius: 6, padding: 12, marginBottom: 12 }}>
                      {order.items?.map(item => (
                        <div key={item.id} className="d-flex justify-content-between py-1" style={{ fontSize: '0.82rem', borderBottom: '1px solid var(--border-soft, #E6ECEC)' }}>
                          <span>{item.itemName} ×{item.quantity}</span>
                          <span style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>by {item.addedBy}</span>
                        </div>
                      ))}
                      <div className="d-flex justify-content-between pt-2 fw-bold" style={{ fontSize: '0.88rem' }}>
                        <span>Total</span>
                        <span>₹{order.totalAmount?.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    {order.orderStatus === 'OUT_FOR_DELIVERY' && (
                      <button className="btn w-100 fw-bold"
                        style={{ background: 'var(--green, #004225)', color: '#fff', borderRadius: 6, border: 'none', padding: '11px', fontSize: '0.88rem', letterSpacing: 0.5 }}
                        onClick={() => handleMarkDelivered(order.orderId)}>✅ Mark as Delivered</button>
                    )}
                    {order.orderStatus === 'DELIVERY_PARTNER_ASSIGNED' && (
                      <div className="text-center" style={{ background: 'var(--teal-tint, #E6F0F0)', borderRadius: 6, padding: '10px 12px', fontSize: '0.82rem', color: 'var(--teal-dark, #0A3F3F)', fontWeight: 500 }}>
                        ⏳ Waiting for store to dispatch
                      </div>
                    )}
                    {order.orderStatus === 'DELIVERED' && (
                      <div className="text-center" style={{ background: 'var(--green-tint, #E8F0EC)', borderRadius: 6, padding: '10px 12px', fontSize: '0.82rem', color: 'var(--green-dark, #002E19)', fontWeight: 500 }}>
                        ✅ Delivered successfully
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    DELIVERY_PARTNER_ASSIGNED: { bg: 'var(--teal-tint, #E6F0F0)', color: 'var(--teal-dark, #0A3F3F)' },
    OUT_FOR_DELIVERY:          { bg: '#FFF6E0', color: '#7A5C00' },
    DELIVERED:                 { bg: 'var(--green-tint, #E8F0EC)', color: 'var(--green-dark, #002E19)' },
  };
  const s = map[status] || { bg: '#eee', color: '#555' };
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: '0.68rem', fontWeight: 700, padding: '3px 8px', borderRadius: 4, letterSpacing: 0.3 }}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}

function toTimestamp(order) {
  if (!order.deliveryDate) return Infinity;
  return new Date(order.deliveryDate + 'T' + (order.deliveryTime || '00:00')).getTime();
}

function formatSchedule(order) {
  if (!order.deliveryDate) return 'Not scheduled';
  const d = new Date(order.deliveryDate + 'T' + (order.deliveryTime || '00:00'));
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) +
         ' · ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function timeFromNow(ts) {
  const diff = ts - Date.now();
  if (diff < 0) {
    const ago = Math.abs(diff);
    if (ago < 3600000) return Math.round(ago / 60000) + ' min ago';
    if (ago < 86400000) return Math.round(ago / 3600000) + ' hr ago';
    return Math.round(ago / 86400000) + ' day(s) ago';
  }
  if (diff < 3600000) return 'in ' + Math.round(diff / 60000) + ' min';
  if (diff < 86400000) return 'in ' + Math.round(diff / 3600000) + ' hr';
  return 'in ' + Math.round(diff / 86400000) + ' day(s)';
}

export default DeliveryPartnerPage;
