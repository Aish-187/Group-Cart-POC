import React, { useState, useEffect } from 'react';
import { getAllOrders, getNewOrders, getDeliveryPartners, assignDeliveryPartner, markOutForDelivery } from '../services/storeManagerService';

function StoreManagerPage() {
  const [orders, setOrders] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const [activeTab, setActiveTab] = useState('new');
  const [selectedPartner, setSelectedPartner] = useState({});
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const [ordersRes, partnersRes] = await Promise.all([
        activeTab === 'new' ? getNewOrders() : getAllOrders(),
        getDeliveryPartners()
      ]);
      setOrders(ordersRes.data);
      setDeliveryPartners(partnersRes.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const formatSchedule = (order) => {
    if (!order.deliveryDate) return 'Not scheduled';
    const d = new Date(order.deliveryDate + 'T' + (order.deliveryTime || '00:00'));
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) +
           ' · ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const handleAssign = async (orderId) => {
    const partnerId = selectedPartner[orderId];
    if (!partnerId) return alert('Please select a delivery partner');
    const order = orders.find(o => o.orderId === orderId);
    const eta = order?.deliveryDate ? formatSchedule(order) : '30-45 minutes';
    try {
      await assignDeliveryPartner({ orderId, deliveryPartnerId: Number(partnerId), estimatedDeliveryTime: eta }, user.username);
      fetchData();
    } catch (err) { alert(err.response?.data?.error || 'Failed to assign'); }
  };

  const handleOutForDelivery = async (orderId) => {
    try {
      await markOutForDelivery(orderId, user.username);
      fetchData();
    } catch (err) { alert(err.response?.data?.error || 'Failed to update'); }
  };

  const getStatusBadge = (status) => {
    const colors = { ORDER_PLACED: 'warning', DELIVERY_PARTNER_ASSIGNED: 'info', OUT_FOR_DELIVERY: 'primary', DELIVERED: 'success' };
    return <span className={`badge bg-${colors[status] || 'secondary'}`}>{status.replace(/_/g, ' ')}</span>;
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F5F8F8' }}>
      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e0e0e0', padding: '16px 0' }}>
        <div className="container-fluid px-3 px-md-5 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h5 className="fw-bold mb-0" style={{ color: '#212121' }}>🏪 Store Manager</h5>
            <p className="mb-0" style={{ color: '#878787', fontSize: '0.82rem' }}>Manage orders & assign deliveries</p>
          </div>
          <div className="d-flex gap-2">
            <button className={`btn btn-sm fw-semibold px-3`}
              style={{ 
                background: activeTab === 'new' ? '#0F5C5C' : '#fff', 
                color: activeTab === 'new' ? '#fff' : '#212121',
                border: activeTab === 'new' ? 'none' : '1.5px solid #e0e0e0',
                borderRadius: 4, fontSize: '0.82rem'
              }}
              onClick={() => setActiveTab('new')}>New Orders</button>
            <button className={`btn btn-sm fw-semibold px-3`}
              style={{ 
                background: activeTab === 'all' ? '#0F5C5C' : '#fff', 
                color: activeTab === 'all' ? '#fff' : '#212121',
                border: activeTab === 'all' ? 'none' : '1.5px solid #e0e0e0',
                borderRadius: 4, fontSize: '0.82rem'
              }}
              onClick={() => setActiveTab('all')}>All Orders</button>
          </div>
        </div>
      </div>

      <div className="container-fluid px-3 px-md-5 py-4">
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border"></div></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-5" style={{ background: '#fff', borderRadius: 8 }}>
            <div style={{ fontSize: '3rem', opacity: 0.3 }}>📭</div>
            <h6 className="mt-2" style={{ color: '#878787' }}>{activeTab === 'new' ? 'No new orders' : 'No orders yet'}</h6>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {orders.map(order => (
              <div key={order.orderId} style={{ background: '#fff', borderRadius: 8, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h6 className="fw-bold mb-0">Order #{order.orderId}</h6>
                      <span style={{ 
                        background: order.orderStatus === 'ORDER_PLACED' ? '#fff3e0' : 
                                   order.orderStatus === 'DELIVERED' ? '#E8F0EC' : '#e3f2fd',
                        color: order.orderStatus === 'ORDER_PLACED' ? '#e65100' : 
                               order.orderStatus === 'DELIVERED' ? '#388e3c' : '#1565c0',
                        fontSize: '0.68rem', fontWeight: 600, padding: '3px 8px', borderRadius: 4
                      }}>{order.orderStatus.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="mb-0 mt-1" style={{ color: '#878787', fontSize: '0.8rem' }}>
                      By <strong>{order.orderedBy}</strong> • ₹{order.totalAmount?.toFixed(2)}
                      {order.deliveryDate && <> • 📅 {order.deliveryDate} {order.deliveryTime}</>}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div style={{ background: '#fafafa', borderRadius: 6, padding: '10px 14px', marginBottom: 12 }}>
                  <div className="d-flex flex-wrap gap-3">
                    {order.items?.map(item => (
                      <span key={item.id} style={{ fontSize: '0.8rem', color: '#555' }}>
                        {item.itemName} ×{item.quantity} <strong>₹{item.subtotal?.toFixed(2)}</strong>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                {order.orderStatus === 'ORDER_PLACED' && (
                  <div style={{ background: '#f5f5f5', borderRadius: 6, padding: 16 }}>
                    <p className="fw-semibold mb-2" style={{ fontSize: '0.82rem', color: '#212121' }}>Assign Delivery Partner</p>
                    {/* Scheduled delivery time from order */}
                    <div className="d-flex align-items-center gap-2 mb-3 px-3 py-2" style={{ background: 'var(--teal-tint, #E6F0F0)', borderRadius: 6, border: '1px solid var(--teal-line, #B8D0D0)' }}>
                      <span style={{ fontSize: '1rem' }}>📅</span>
                      <div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--muted, #5C7373)', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 600 }}>Scheduled Delivery</div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--teal-dark, #0A3F3F)' }}>{formatSchedule(order)}</div>
                      </div>
                    </div>
                    <div className="row g-2 align-items-end">
                      <div className="col-md-8">
                        <label style={{ fontSize: '0.7rem', color: '#555', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>Delivery Partner</label>
                        <select className="form-select form-select-sm" value={selectedPartner[order.orderId] || ''}
                          onChange={(e) => setSelectedPartner({ ...selectedPartner, [order.orderId]: e.target.value })}>
                          <option value="">Select partner...</option>
                          {deliveryPartners.map(dp => (
                            <option key={dp.id} value={dp.id}>{dp.fullName}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-4">
                        <button className="btn btn-sm w-100 fw-semibold"
                          style={{ background: '#0F5C5C', color: '#fff', borderRadius: 4, border: 'none' }}
                          onClick={() => handleAssign(order.orderId)}>Assign</button>
                      </div>
                    </div>
                  </div>
                )}

                {order.orderStatus === 'DELIVERY_PARTNER_ASSIGNED' && (
                  <div className="d-flex align-items-center justify-content-between" style={{ background: '#e3f2fd', borderRadius: 6, padding: '10px 16px' }}>
                    <span style={{ fontSize: '0.82rem' }}>🏍️ Partner: <strong>{order.deliveryPartnerName}</strong></span>
                    <button className="btn btn-sm fw-semibold"
                      style={{ background: '#004225', color: '#fff', borderRadius: 4, border: 'none', fontSize: '0.8rem' }}
                      onClick={() => handleOutForDelivery(order.orderId)}>Mark Out for Delivery</button>
                  </div>
                )}

                {order.orderStatus === 'OUT_FOR_DELIVERY' && (
                  <div style={{ background: '#fff3e0', borderRadius: 6, padding: '10px 16px', fontSize: '0.82rem' }}>
                    🏍️ <strong>{order.deliveryPartnerName}</strong> is delivering • ETA: {order.estimatedDeliveryTime || 'Soon'}
                  </div>
                )}

                {order.orderStatus === 'DELIVERED' && (
                  <div style={{ background: '#E8F0EC', borderRadius: 6, padding: '10px 16px', fontSize: '0.82rem', color: '#388e3c' }}>
                    ✅ Delivered by <strong>{order.deliveryPartnerName}</strong>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default StoreManagerPage;
