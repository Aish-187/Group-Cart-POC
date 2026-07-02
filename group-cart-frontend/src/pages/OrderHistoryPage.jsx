import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrdersByUsername } from '../services/orderService';

function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(null);
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!user) return;
    const fetchOrders = () => {
      getOrdersByUsername(user.username)
        .then((res) => setOrders(res.data))
        .catch(() => setError('Failed to load order history.'))
        .finally(() => setLoading(false));
    };
    fetchOrders();
    const interval = setInterval(fetchOrders, 4000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

  return (
    <div style={{ minHeight: '100vh', background: '#F5F8F8' }}>
      <div className="container-fluid px-3 px-md-5 py-4">
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h5 className="fw-bold mb-0" style={{ color: '#212121' }}>My Orders</h5>
            <p className="mb-0" style={{ color: '#878787', fontSize: '0.82rem' }}>{orders.length} order(s)</p>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        {orders.length === 0 && !error && (
          <div className="text-center py-5" style={{ background: '#fff', borderRadius: 8 }}>
            <div style={{ fontSize: '3rem', opacity: 0.3 }}>📭</div>
            <p className="mt-2 mb-2" style={{ color: '#878787' }}>No orders yet</p>
            <button className="btn btn-sm" style={{ color: '#0F5C5C', fontWeight: 600 }} onClick={() => navigate('/home')}>Start Shopping →</button>
          </div>
        )}

        <div className="d-flex flex-column gap-3">
          {orders.map((order) => {
            const isOpen = expanded === order.orderId;
            const splitByUser = (order.items || []).reduce((acc, item) => {
              const key = item.addedBy;
              if (!acc[key]) acc[key] = { items: [], total: 0 };
              acc[key].items.push(item);
              acc[key].total += item.subtotal || item.price * item.quantity;
              return acc;
            }, {});
            const myShare = splitByUser[user.username]?.total || 0;

            return (
              <div key={order.orderId} style={{ background: '#fff', borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                {/* Order header */}
                <div style={{ padding: '16px 20px', cursor: 'pointer' }}
                  className="d-flex align-items-center justify-content-between flex-wrap gap-2"
                  onClick={() => setExpanded(isOpen ? null : order.orderId)}>
                  <div className="d-flex align-items-center gap-3">
                    <div style={{ width: 40, height: 40, background: '#e3f2fd', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: '#1565c0' }}>
                      #{order.orderId}
                    </div>
                    <div>
                      <div className="fw-semibold" style={{ fontSize: '0.88rem' }}>
                        Cart #{order.cartId} • by <span style={{ color: '#0F5C5C' }}>{order.orderedBy}</span>
                      </div>
                      <div style={{ color: '#878787', fontSize: '0.75rem' }}>
                        {new Date(order.createdAt).toLocaleString()} • {order.deliveryDate} {order.deliveryTime}
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <div className="text-end">
                      <div className="fw-bold" style={{ fontSize: '1rem' }}>₹{order.totalAmount?.toFixed(2)}</div>
                      {myShare > 0 && <div style={{ color: '#878787', fontSize: '0.72rem' }}>Your share: ₹{myShare.toFixed(2)}</div>}
                    </div>
                    <span style={{
                      background: order.orderStatus === 'DELIVERED' ? '#E8F0EC' : order.orderStatus === 'OUT_FOR_DELIVERY' ? '#fff3e0' : '#e3f2fd',
                      color: order.orderStatus === 'DELIVERED' ? '#388e3c' : order.orderStatus === 'OUT_FOR_DELIVERY' ? '#e65100' : '#1565c0',
                      fontSize: '0.68rem', fontWeight: 600, padding: '3px 8px', borderRadius: 4
                    }}>{order.orderStatus?.replace(/_/g, ' ')}</span>
                    <span style={{ fontSize: '0.8rem', color: '#bdbdbd' }}>{isOpen ? '▲' : '▼'}</span>
                  </div>
                </div>

                {/* Expanded detail */}
                {isOpen && (
                  <div style={{ borderTop: '1px solid #f0f0f0', padding: '20px' }}>
                    <div className="row g-4">
                      {/* Bill Split */}
                      <div className="col-md-6">
                        <h6 className="fw-bold mb-3" style={{ fontSize: '0.82rem', color: '#878787', textTransform: 'uppercase', letterSpacing: 0.5 }}>Bill Split</h6>
                        {Object.entries(splitByUser).map(([username, data], i) => {
                          const colors = ['#0F5C5C','#388e3c','#004225','#6f42c1','#0dcaf0','#d63384'];
                          const color = colors[i % colors.length];
                          const pct = order.totalAmount ? ((data.total / order.totalAmount) * 100).toFixed(1) : 0;
                          return (
                            <div key={username} className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <div className="d-flex align-items-center gap-2">
                                  <div className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold"
                                    style={{ width: 26, height: 26, background: color, fontSize: '0.65rem' }}>
                                    {username.charAt(0).toUpperCase()}
                                  </div>
                                  <span className="fw-semibold" style={{ fontSize: '0.82rem' }}>{username}
                                    {username === user.username && <span style={{ background: '#e3f2fd', color: '#1565c0', fontSize: '0.6rem', padding: '1px 5px', borderRadius: 3, marginLeft: 4 }}>You</span>}
                                  </span>
                                </div>
                                <span className="fw-bold" style={{ fontSize: '0.82rem', color }}>₹{data.total.toFixed(2)} ({pct}%)</span>
                              </div>
                              <div style={{ height: 3, background: '#f0f0f0', borderRadius: 2, overflow: 'hidden' }}>
                                <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 2 }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Items */}
                      <div className="col-md-6">
                        <h6 className="fw-bold mb-3" style={{ fontSize: '0.82rem', color: '#878787', textTransform: 'uppercase', letterSpacing: 0.5 }}>Items</h6>
                        {(order.items || []).map((item) => (
                          <div key={item.id} className="d-flex justify-content-between py-1 border-bottom" style={{ fontSize: '0.8rem' }}>
                            <span>{item.itemName} ×{item.quantity} <span style={{ color: '#878787' }}>({item.addedBy})</span></span>
                            <span className="fw-semibold">₹{(item.subtotal ?? item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="text-end mt-3 pt-2 border-top">
                      <button className="btn btn-sm fw-semibold"
                        style={{ color: '#0F5C5C', fontSize: '0.82rem' }}
                        onClick={() => navigate(`/orders/${order.orderId}/track`)}>
                        Track Order →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default OrderHistoryPage;
