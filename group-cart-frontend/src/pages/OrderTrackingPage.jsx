import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrderById } from '../services/orderService';

function OrderTrackingPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 3000);
    return () => clearInterval(interval);
  }, [orderId]);

  const fetchOrder = () => {
    getOrderById(orderId).then(res => { setOrder(res.data); setLoading(false); }).catch(() => setLoading(false));
  };

  const statusSteps = [
    { key: 'ORDER_PLACED', label: 'Order Placed', icon: '📦', desc: 'Your order has been confirmed' },
    { key: 'DELIVERY_PARTNER_ASSIGNED', label: 'Partner Assigned', icon: '🚗', desc: 'A delivery partner has been assigned' },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: '🏍️', desc: 'Your order is on the way' },
    { key: 'DELIVERED', label: 'Delivered', icon: '✅', desc: 'Order delivered successfully' },
  ];

  const getStepIndex = (status) => statusSteps.findIndex(s => s.key === status);

  if (loading) return <div className="container py-5 text-center"><div className="spinner-border"></div></div>;
  if (!order) return <div className="container py-5"><div className="alert alert-danger">Order not found</div></div>;

  const currentStep = getStepIndex(order.orderStatus);

  return (
    <div style={{ minHeight: '100vh', background: '#F5F8F8' }}>
      <div className="container-fluid px-3 px-md-5 py-4">
        <button className="btn btn-sm mb-3 fw-semibold" 
          style={{ color: '#0F5C5C', fontSize: '0.85rem' }}
          onClick={() => navigate('/orders')}>← Back to Orders</button>

        {/* Header */}
        <div style={{ background: '#fff', borderRadius: 8, padding: '20px 24px', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-1" style={{ color: '#212121' }}>Order #{order.orderId}</h5>
              <p className="mb-0" style={{ color: '#878787', fontSize: '0.85rem' }}>
                Placed by <strong>{order.orderedBy}</strong> • Total: <strong>₹{order.totalAmount?.toFixed(2)}</strong>
              </p>
            </div>
            <span style={{ 
              background: order.orderStatus === 'DELIVERED' ? '#E8F0EC' : '#e3f2fd',
              color: order.orderStatus === 'DELIVERED' ? '#388e3c' : '#1565c0',
              fontSize: '0.75rem', fontWeight: 600, padding: '5px 12px', borderRadius: 4
            }}>{order.orderStatus.replace(/_/g, ' ')}</span>
          </div>
        </div>

        {/* Status Timeline */}
        <div style={{ background: '#fff', borderRadius: 8, padding: '32px 24px', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div className="d-flex justify-content-between position-relative">
            {/* Progress line */}
            <div className="position-absolute" style={{ top: 20, left: '12%', right: '12%', height: 3, background: '#e0e0e0', zIndex: 0, borderRadius: 2 }}>
              <div style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%`, height: '100%', background: '#0F5C5C', transition: 'width 0.6s ease', borderRadius: 2 }}></div>
            </div>
            
            {statusSteps.map((step, i) => (
              <div key={step.key} className="text-center position-relative" style={{ zIndex: 1, flex: 1 }}>
                <div className="d-inline-flex align-items-center justify-content-center mb-2"
                  style={{ 
                    width: 44, height: 44, borderRadius: '50%', fontSize: '1.2rem',
                    background: i <= currentStep ? '#0F5C5C' : '#f5f5f5',
                    color: i <= currentStep ? '#fff' : '#bdbdbd',
                    border: i <= currentStep ? 'none' : '2px solid #e0e0e0',
                    transition: 'all 0.3s'
                  }}>
                  {step.icon}
                </div>
                <p className="mb-0 fw-semibold" style={{ fontSize: '0.75rem', color: i <= currentStep ? '#0F5C5C' : '#bdbdbd' }}>{step.label}</p>
                {i === currentStep && (
                  <p className="mb-0 mt-1" style={{ fontSize: '0.7rem', color: '#878787' }}>{step.desc}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="row g-3">
          {/* Left - Items */}
          <div className="col-lg-8">
            <div style={{ background: '#fff', borderRadius: 8, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <h6 className="fw-bold mb-3" style={{ color: '#212121' }}>Order Items ({order.items?.length})</h6>
              {order.items?.map(item => (
                <div key={item.id} className="d-flex justify-content-between align-items-center py-3 border-bottom">
                  <div>
                    <p className="fw-semibold mb-0" style={{ fontSize: '0.9rem' }}>{item.itemName}</p>
                    <span style={{ fontSize: '0.75rem', color: '#878787' }}>Added by {item.addedBy} • Qty: {item.quantity}</span>
                  </div>
                  <span className="fw-bold" style={{ fontSize: '0.9rem' }}>₹{item.subtotal?.toFixed(2)}</span>
                </div>
              ))}
              <div className="d-flex justify-content-between pt-3 fw-bold" style={{ fontSize: '1rem' }}>
                <span>Total</span>
                <span>₹{order.totalAmount?.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Right - Delivery Info */}
          <div className="col-lg-4">
            {order.deliveryPartnerName && (
              <div style={{ background: '#fff', borderRadius: 8, padding: 20, marginBottom: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <h6 className="fw-bold mb-3" style={{ fontSize: '0.8rem', color: '#878787', textTransform: 'uppercase', letterSpacing: 0.5 }}>Delivery Partner</h6>
                <div className="d-flex align-items-center gap-3">
                  <div style={{ width: 44, height: 44, background: '#e3f2fd', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🏍️</div>
                  <div>
                    <p className="fw-bold mb-0" style={{ fontSize: '0.9rem' }}>{order.deliveryPartnerName}</p>
                    {order.estimatedDeliveryTime && <p className="mb-0" style={{ color: '#878787', fontSize: '0.78rem' }}>ETA: {order.estimatedDeliveryTime}</p>}
                  </div>
                </div>
              </div>
            )}

            {order.deliveryDate && (
              <div style={{ background: '#fff', borderRadius: 8, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <h6 className="fw-bold mb-2" style={{ fontSize: '0.8rem', color: '#878787', textTransform: 'uppercase', letterSpacing: 0.5 }}>Scheduled Delivery</h6>
                <p className="fw-semibold mb-0" style={{ fontSize: '0.9rem' }}>📅 {order.deliveryDate}</p>
                <p className="mb-0" style={{ color: '#878787', fontSize: '0.82rem' }}>⏰ {order.deliveryTime}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderTrackingPage;
