import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrderById, getOrderByCartId } from '../services/orderService';

function OrderConfirmationPage() {
  const { orderId, cartId } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = orderId ? getOrderById(orderId) : getOrderByCartId(cartId);
    fetch
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load order.'));
  }, [orderId, cartId]);

  if (error) return <div className="container py-5"><div className="alert alert-danger">{error}</div></div>;
  if (!order) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

  // Per-user split
  const splitByUser = (order.items || []).reduce((acc, item) => {
    const key = item.addedBy;
    if (!acc[key]) acc[key] = { items: [], total: 0 };
    acc[key].items.push(item);
    acc[key].total += item.subtotal || item.price * item.quantity;
    return acc;
  }, {});

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-9">

          {/* Success header */}
          <div className="card shadow border-0 mb-4" style={{ borderTop: '4px solid #198754' }}>
            <div className="card-body text-center py-4"
              style={{ background: 'linear-gradient(135deg,#d1fae5,#ecfdf5)' }}>
              <div style={{ fontSize: '3.5rem' }}>✅</div>
              <h4 className="fw-bold mt-2 mb-1">Order Confirmed!</h4>
              <p className="text-muted mb-0">Your group order has been placed successfully.</p>
            </div>
          </div>

          {/* Order meta */}
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-white fw-semibold">📋 Order Details</div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-6">
                  <p className="mb-1"><span className="text-muted small">Order ID</span><br /><strong>#{order.orderId}</strong></p>
                  <p className="mb-1"><span className="text-muted small">Cart</span><br /><strong>#{order.cartId}</strong></p>
                  <p className="mb-0"><span className="text-muted small">Placed by</span><br /><strong>{order.orderedBy}</strong></p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1"><span className="text-muted small">Delivery</span><br /><strong>{order.deliveryDate} at {order.deliveryTime}</strong></p>
                  <p className="mb-1"><span className="text-muted small">Order Date</span><br /><strong>{new Date(order.createdAt).toLocaleString()}</strong></p>
                  <p className="mb-0"><span className="text-muted small">Total Amount</span><br />
                    <span className="fs-4 fw-bold text-success">₹{order.totalAmount?.toFixed(2)}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Per-person split */}
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-white fw-semibold d-flex justify-content-between">
              <span>💳 Each Person's Share</span>
              <span className="text-success fw-bold">Total: ₹{order.totalAmount?.toFixed(2)}</span>
            </div>
            <div className="card-body p-0">
              {Object.entries(splitByUser).map(([username, data], i) => {
                const pct = order.totalAmount ? ((data.total / order.totalAmount) * 100).toFixed(1) : 0;
                const colors = ['#0d6efd','#198754','#fd7e14','#6f42c1','#0dcaf0','#d63384'];
                const color = colors[i % colors.length];
                return (
                  <div key={username} className="p-3 border-bottom">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <div className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold"
                          style={{ width: 38, height: 38, background: color, fontSize: '0.9rem' }}>
                          {username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="fw-semibold">{username}</span>
                          <div className="text-muted small">{data.items.length} item(s) &bull; {pct}% of total</div>
                        </div>
                      </div>
                      <span className="fw-bold fs-5" style={{ color }}>₹{data.total.toFixed(2)}</span>
                    </div>
                    <div className="progress mb-2" style={{ height: 6 }}>
                      <div className="progress-bar" style={{ width: `${pct}%`, background: color }} />
                    </div>
                    <table className="table table-sm table-borderless mb-0" style={{ fontSize: '0.82rem' }}>
                      <tbody>
                        {data.items.map((item) => (
                          <tr key={item.id}>
                            <td className="text-muted py-0">{item.itemName}</td>
                            <td className="text-muted py-0">× {item.quantity}</td>
                            <td className="py-0 text-end">₹{(item.subtotal ?? item.price * item.quantity).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full items table */}
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-white fw-semibold">🧾 All Order Items</div>
            <div className="table-responsive">
              <table className="table table-bordered mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Subtotal</th>
                    <th>Added By</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((item) => (
                    <tr key={item.id}>
                      <td>{item.itemName}</td>
                      <td>{item.category}</td>
                      <td>{item.quantity}</td>
                      <td>₹{item.price?.toFixed(2)}</td>
                      <td>₹{item.subtotal?.toFixed(2)}</td>
                      <td><span className="badge bg-info text-dark">{item.addedBy}</span></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="table-success">
                    <td colSpan={4} className="text-end fw-bold">Grand Total:</td>
                    <td className="fw-bold">₹{order.totalAmount?.toFixed(2)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="text-center">
            <button className="btn btn-primary px-4" onClick={() => navigate('/home')}>
              🏠 Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmationPage;

