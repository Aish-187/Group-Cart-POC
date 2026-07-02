import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCartSummary, getCart, placeOrder } from '../services/cartService';
import CartSummary from '../components/CartSummary';
import ScheduleDelivery from '../components/ScheduleDelivery';

function GroupCartPage() {
  const [summary, setSummary] = useState(null);
  const [cartInfo, setCartInfo] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [orderLoading, setOrderLoading] = useState(false);
  const [confirmOrder, setConfirmOrder] = useState(false);
  const [editSchedule, setEditSchedule] = useState(false);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');
  const activeCartId = sessionStorage.getItem('activeCartId');

  const fetchSummary = useCallback(async () => {
    if (!activeCartId) {
      setError('No active cart. Please create or join a cart first.');
      setLoading(false);
      return;
    }
    try {
      const [summaryRes, cartRes] = await Promise.all([
        getCartSummary(Number(activeCartId)),
        getCart(Number(activeCartId))
      ]);
      setSummary(summaryRes.data);
      setCartInfo(cartRes.data);
      if (summaryRes.data.status === 'ORDER_PLACED') {
        sessionStorage.removeItem('activeCartId');
      }
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load cart summary.');
    } finally {
      setLoading(false);
    }
  }, [activeCartId]);

  useEffect(() => {
    fetchSummary();
    const interval = setInterval(fetchSummary, 4000);
    return () => clearInterval(interval);
  }, [fetchSummary]);

  const handlePlaceOrder = async () => {
    setOrderLoading(true);
    try {
      const res = await placeOrder(Number(activeCartId), { username: user.username });
      sessionStorage.removeItem('activeCartId');
      navigate(`/orders/${res.data.orderId}/track`);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to place order.');
    } finally {
      setOrderLoading(false);
      setConfirmOrder(false);
    }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border"></div></div>;

  if (error && !summary) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning text-center">
          <p>{error}</p>
          <button className="btn btn-primary me-2" onClick={() => navigate('/create-cart')}>Create Cart</button>
          <button className="btn btn-info text-white" onClick={() => navigate('/join-cart')}>Join Cart</button>
        </div>
      </div>
    );
  }

  const isCreator = summary?.createdBy === user?.username;
  const isActive = summary?.status === 'ACTIVE';

  return (
    <div style={{ minHeight: '100vh', background: '#F5F8F8' }}>
      <div className="container-fluid px-3 px-md-5 py-4">
        {/* Cart Header */}
        <div style={{ background: '#fff', borderRadius: 8, padding: '20px 24px', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <h4 className="fw-bold mb-0" style={{ color: '#212121' }}>🛒 {summary?.cartName}</h4>
                <span className="badge" style={{ 
                  background: isActive ? '#E8F0EC' : '#f5f5f5', 
                  color: isActive ? '#388e3c' : '#878787',
                  fontSize: '0.72rem', fontWeight: 600, padding: '4px 10px', borderRadius: 4
                }}>{summary?.status}</span>
              </div>
              <p className="mb-0" style={{ color: '#878787', fontSize: '0.85rem' }}>Created by <strong>{summary?.createdBy}</strong></p>
            </div>
            {cartInfo?.shareCode && (
              <div className="d-flex align-items-center gap-2" style={{ background: '#f5f5f5', padding: '8px 16px', borderRadius: 6 }}>
                <span style={{ fontSize: '0.78rem', color: '#878787' }}>Share Code:</span>
                <code style={{ fontWeight: 700, fontSize: '1rem', color: '#0F5C5C', letterSpacing: 1 }}>{cartInfo.shareCode}</code>
                <button className="btn btn-sm p-0" style={{ border: 'none', background: 'none', fontSize: '1rem' }}
                  onClick={() => { navigator.clipboard.writeText(cartInfo.shareCode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                  {copied ? '✅' : '📋'}
                </button>
              </div>
            )}
          </div>

          {/* Participants */}
          <div className="mt-3 d-flex align-items-center gap-2 flex-wrap">
            <span style={{ fontSize: '0.8rem', color: '#878787' }}>👥 Participants:</span>
            {summary?.participants?.map((p) => (
              <span key={p} style={{ background: '#e3f2fd', color: '#1565c0', fontSize: '0.75rem', fontWeight: 600, padding: '3px 10px', borderRadius: 12 }}>
                {p}
              </span>
            ))}
          </div>
        </div>

        <div className="row g-3">
          {/* Main Cart Area */}
          <div className="col-lg-8">
            {/* Delivery Schedule */}
            {summary?.deliveryDate && !editSchedule && (
              <div style={{ background: '#fff3e0', borderRadius: 8, padding: '12px 20px', marginBottom: 12, border: '1px solid #ffe0b2' }}
                className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                <span style={{ fontSize: '0.85rem' }}>📅 Delivery: <strong>{summary.deliveryDate}</strong> at <strong>{summary.deliveryTime}</strong></span>
                {isCreator && isActive && (
                  <button className="btn btn-sm" style={{ color: '#0F5C5C', fontWeight: 600, fontSize: '0.8rem' }} onClick={() => setEditSchedule(true)}>Change</button>
                )}
              </div>
            )}

            {/* Cart Items */}
            <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <CartSummary summary={summary} onRefresh={fetchSummary} />
            </div>

            {/* Schedule Delivery */}
            {isCreator && isActive && (!summary?.deliveryDate || editSchedule) && (
              <div style={{ background: '#fff', borderRadius: 8, padding: 20, marginTop: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <ScheduleDelivery cartId={summary.cartId} onScheduled={() => { fetchSummary(); setEditSchedule(false); }} />
              </div>
            )}
          </div>

          {/* Sidebar - Order Summary */}
          <div className="col-lg-4">
            <div style={{ background: '#fff', borderRadius: 8, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', position: 'sticky', top: 80 }}>
              <h6 className="fw-bold mb-3 pb-2 border-bottom" style={{ color: '#878787', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Price Details
              </h6>
              <div className="d-flex justify-content-between mb-2" style={{ fontSize: '0.88rem' }}>
                <span>Items ({summary?.items?.length || 0})</span>
                <span>₹{summary?.totalAmount?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="d-flex justify-content-between mb-2" style={{ fontSize: '0.88rem' }}>
                <span>Delivery</span>
                <span style={{ color: '#388e3c', fontWeight: 600 }}>FREE</span>
              </div>
              <hr className="my-3" />
              <div className="d-flex justify-content-between fw-bold" style={{ fontSize: '1rem' }}>
                <span>Total Amount</span>
                <span>₹{summary?.totalAmount?.toFixed(2) || '0.00'}</span>
              </div>

              {/* Place Order */}
              {isCreator && isActive && (
                <div className="mt-4">
                  <button className="btn w-100 fw-bold"
                    style={{ background: '#004225', color: '#fff', padding: '12px', borderRadius: 4, border: 'none', fontSize: '0.9rem', letterSpacing: 0.5 }}
                    onClick={() => navigate('/checkout')}
                    disabled={!summary?.items?.length}>
                    PROCEED TO CHECKOUT
                  </button>
                  {!summary?.items?.length && (
                    <p className="text-center mt-2 mb-0" style={{ color: '#878787', fontSize: '0.75rem' }}>Add items to cart first</p>
                  )}
                </div>
              )}

              {/* Non-creator: link to checkout too, to pay their split */}
              {!isCreator && isActive && (summary?.items?.length > 0) && (
                <div className="mt-4">
                  <button className="btn w-100 fw-bold"
                    style={{ background: '#004225', color: '#fff', padding: '12px', borderRadius: 4, border: 'none', fontSize: '0.9rem', letterSpacing: 0.5 }}
                    onClick={() => navigate('/checkout')}>
                    PAY MY SHARE
                  </button>
                </div>
              )}

              {summary?.status === 'ORDER_PLACED' && (
                <div className="mt-3 text-center" style={{ background: '#E8F0EC', borderRadius: 6, padding: 16 }}>
                  <p className="fw-bold mb-2" style={{ color: '#388e3c' }}>✅ Order Placed!</p>
                  <button className="btn btn-sm fw-semibold" style={{ background: '#0F5C5C', color: '#fff', borderRadius: 4 }}
                    onClick={() => navigate('/orders')}>Track Order</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GroupCartPage;
