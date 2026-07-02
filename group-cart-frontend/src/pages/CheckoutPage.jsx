import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCartSummary, placeOrder, recordPayment, unmarkPayment } from '../services/cartService';
import ScheduleDelivery from '../components/ScheduleDelivery';
import PaymentModal from '../components/PaymentModal';

function CheckoutPage() {
  const [summary, setSummary]             = useState(null);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState('');
  const [orderLoading, setOrderLoading]   = useState(false);
  const [confirmOrder, setConfirmOrder]   = useState(false);
  const [showPay, setShowPay]             = useState(false);

  const navigate      = useNavigate();
  const user          = JSON.parse(sessionStorage.getItem('user') || 'null');
  const activeCartId  = sessionStorage.getItem('activeCartId');

  const fetchSummary = useCallback(async () => {
    if (!activeCartId) {
      setError('No active cart. Please create or join a cart first.');
      setLoading(false);
      return;
    }
    try {
      const res = await getCartSummary(Number(activeCartId));
      setSummary(res.data);
      if (res.data.status === 'ORDER_PLACED') {
        sessionStorage.removeItem('activeCartId');
      }
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load cart.');
    } finally {
      setLoading(false);
    }
  }, [activeCartId]);

  useEffect(() => {
    fetchSummary();
    const t = setInterval(fetchSummary, 4000); // stay in sync with other participants
    return () => clearInterval(t);
  }, [fetchSummary]);

  const paymentByUser = (summary?.payments || []).reduce((acc, p) => {
    acc[p.username] = p; return acc;
  }, {});
  const splitByUser = summary?.splitByUser || {};

  const myShare   = splitByUser[user?.username] || 0;
  const myPayment = paymentByUser[user?.username];
  const myPaid    = myPayment?.status === 'PAID';

  const handlePay = async ({ paymentMethod, reference }) => {
    await recordPayment(Number(activeCartId), {
      username: user.username,
      paymentMethod,
      amount: myShare,
      reference,
    });
    setShowPay(false);
    await fetchSummary();
  };

  const handleUnmark = async () => {
    if (!window.confirm('Undo your payment? You will need to pay again to place the order.')) return;
    try {
      await unmarkPayment(Number(activeCartId), user.username);
      await fetchSummary();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to undo payment.');
    }
  };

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

  if (loading) {
    return <div className="text-center py-5"><div className="spinner-border" style={{ color: '#004225' }}></div></div>;
  }

  if (error && !summary) {
    return (
      <div className="container py-5">
        <div className="alert text-center" style={{ background: '#F5F8F8', border: '1px solid #D4E0E0', color: '#1A1A1A', borderRadius: 2 }}>
          <p>{error}</p>
          <button className="btn me-2" style={{ background: '#004225', color: '#fff', borderRadius: 2 }} onClick={() => navigate('/create-cart')}>Create Cart</button>
          <button className="btn" style={{ background: '#000', color: '#fff', borderRadius: 2 }} onClick={() => navigate('/join-cart')}>Join Cart</button>
        </div>
      </div>
    );
  }

  const isCreator   = summary?.createdBy === user?.username;
  const isActive    = summary?.status === 'ACTIVE';
  const hasItems    = (summary?.items?.length || 0) > 0;
  const hasSchedule = !!summary?.deliveryDate;
  const allPaid     = !!summary?.allPaid;
  const paidCount   = summary?.participants?.filter(p => paymentByUser[p]?.status === 'PAID').length || 0;
  const totalPart   = summary?.participants?.length || 0;

  const methodLabel = (m) => ({
    UPI: '📱 UPI', CARD: '💳 Card', NETBANKING: '🏦 Net Banking',
    WALLET: '👛 Wallet', COD: '💵 COD'
  }[m] || m || '—');

  return (
    <div style={{ minHeight: '100vh', background: '#F5F8F8' }}>
      <div className="container py-4" style={{ maxWidth: 940 }}>

        {/* Header */}
        <div className="mb-4 pb-3" style={{ borderBottom: '1px solid #D4E0E0' }}>
          <div style={{ fontSize: '0.7rem', letterSpacing: 2, color: '#0F5C5C', fontWeight: 600 }}>M&amp;S GROUP CART</div>
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mt-1">
            <div>
              <h3 className="brand-serif fw-bold mb-1" style={{ color: '#1A1A1A' }}>Checkout</h3>
              <p className="mb-0" style={{ color: '#6B6B6B', fontSize: '0.85rem' }}>
                {summary?.cartName} <span style={{ color: '#0F5C5C' }}>•</span> #{summary?.cartId}
              </p>
            </div>
            <span className="badge px-3 py-2" style={{
              background: isActive ? '#004225' : '#1A1A1A',
              color: '#fff', fontSize: '0.75rem', borderRadius: 2, letterSpacing: 1
            }}>{summary?.status}</span>
          </div>
        </div>

        {summary?.status === 'ORDER_PLACED' && (
          <div className="alert text-center mb-4" style={{ background: '#004225', color: '#fff', borderRadius: 2, border: 'none' }}>
            ✅ Order already placed! <button className="btn btn-sm ms-2" style={{ background: '#fff', color: '#004225', fontWeight: 700, borderRadius: 2 }} onClick={() => navigate('/orders')}>View Orders</button>
          </div>
        )}

        {/* Delivery */}
        {hasSchedule ? (
          <div className="d-flex align-items-center gap-3 mb-4 p-3" style={{ background: '#fff', border: '1px solid #D4E0E0', borderLeft: '4px solid #0F5C5C', borderRadius: 2 }}>
            <span style={{ fontSize: '1.5rem' }}>📅</span>
            <div>
              <div style={{ fontSize: '0.7rem', color: '#6B6B6B', letterSpacing: 1, textTransform: 'uppercase' }}>Delivery Scheduled</div>
              <div style={{ fontWeight: 600 }}>{summary.deliveryDate} at {summary.deliveryTime}</div>
            </div>
          </div>
        ) : (
          isCreator && isActive && (
            <div className="mb-4" style={{ background: '#fff', border: '1px solid #D4E0E0', borderRadius: 2, padding: 16 }}>
              <h6 className="brand-serif fw-bold mb-3">Schedule Delivery</h6>
              <ScheduleDelivery cartId={summary.cartId} onScheduled={fetchSummary} />
            </div>
          )
        )}

        {/* Bill Split by Person */}
        <div className="mb-4" style={{ background: '#fff', border: '1px solid #D4E0E0', borderRadius: 2 }}>
          <div className="d-flex justify-content-between align-items-center p-3" style={{ borderBottom: '1px solid #D4E0E0' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: '#6B6B6B', letterSpacing: 1, textTransform: 'uppercase' }}>Bill split</div>
              <h6 className="brand-serif fw-bold mb-0">By Person</h6>
            </div>
            <div className="text-end">
              <div style={{ fontSize: '0.7rem', color: '#6B6B6B', letterSpacing: 1, textTransform: 'uppercase' }}>Grand total</div>
              <div style={{ fontWeight: 700, fontSize: '1.35rem', color: '#004225' }}>₹{summary?.totalAmount?.toFixed(2) || '0.00'}</div>
            </div>
          </div>

          {Object.entries(splitByUser).map(([uname, amount]) => {
            const pay  = paymentByUser[uname];
            const paid = pay?.status === 'PAID';
            const isMe = uname === user?.username;
            const pct  = summary?.totalAmount ? ((amount / summary.totalAmount) * 100).toFixed(1) : 0;

            return (
              <div key={uname} className="p-3" style={{
                borderBottom: '1px solid #F0EDE4',
                background: paid ? 'rgba(0,169,79,0.04)' : '#fff'
              }}>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                  <div className="d-flex align-items-center gap-3">
                    <div style={{
                      width: 40, height: 40, borderRadius: 2,
                      background: paid ? '#004225' : '#1A1A1A',
                      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: '0.9rem'
                    }}>{uname.charAt(0).toUpperCase()}</div>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {uname}
                        {isMe && <span className="ms-2 px-2 py-1" style={{ background: '#0F5C5C', color: '#000', fontSize: '0.65rem', borderRadius: 2, letterSpacing: 1 }}>YOU</span>}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#6B6B6B' }}>{pct}% of bill</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <div className="text-end">
                      <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>₹{amount.toFixed(2)}</div>
                      {paid ? (
                        <div style={{ fontSize: '0.72rem', color: '#004225', fontWeight: 600 }}>
                          {methodLabel(pay.paymentMethod)} · Paid
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.72rem', color: '#B00020', fontWeight: 600 }}>Pending</div>
                      )}
                    </div>
                    {isMe && isActive && amount > 0 && (
                      paid ? (
                        <button className="btn btn-sm" style={{ border: '1.5px solid #D4E0E0', color: '#6B6B6B', borderRadius: 2 }} onClick={handleUnmark}>Undo</button>
                      ) : (
                        <button className="btn btn-sm fw-bold" style={{ background: '#004225', color: '#fff', borderRadius: 2 }} onClick={() => setShowPay(true)}>Pay ₹{amount.toFixed(2)}</button>
                      )
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-2" style={{ height: 3, background: '#F0EDE4', borderRadius: 2 }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: paid ? '#004225' : '#0F5C5C', borderRadius: 2 }} />
                </div>
              </div>
            );
          })}

          {!hasItems && <div className="p-4 text-center" style={{ color: '#6B6B6B' }}>No items in cart yet.</div>}

          {totalPart > 0 && (
            <div className="d-flex justify-content-between align-items-center p-3" style={{ background: '#F5F8F8', fontSize: '0.85rem' }}>
              <span style={{ color: '#6B6B6B' }}>
                <strong style={{ color: '#1A1A1A' }}>{paidCount}</strong> of <strong style={{ color: '#1A1A1A' }}>{totalPart}</strong> participants have paid
              </span>
              <span style={{ color: allPaid ? '#004225' : '#0F5C5C', fontWeight: 600 }}>
                {allPaid ? '✔ All settled' : '⏳ Awaiting payments'}
              </span>
            </div>
          )}
        </div>

        {/* Place order (creator only) */}
        {isCreator && isActive && (
          <div style={{ background: '#000', color: '#fff', borderRadius: 2, borderTop: '3px solid #0F5C5C', padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: '0.7rem', letterSpacing: 2, color: '#0F5C5C', fontWeight: 600 }}>FINAL STEP</div>
            <h5 className="brand-serif fw-bold mt-1 mb-2">Place the group order</h5>
            <p className="mb-3" style={{ opacity: 0.75, fontSize: '0.85rem' }}>
              {!hasSchedule && '⚠️ Schedule delivery first. '}
              {!hasItems && '⚠️ Add at least one item. '}
              {hasItems && hasSchedule && !allPaid && '⚠️ All participants must pay their share first. '}
              {hasItems && hasSchedule && allPaid && 'Everything looks good — ready to send to the store.'}
            </p>
            {!confirmOrder ? (
              <button className="btn fw-bold px-5"
                style={{ background: '#004225', color: '#fff', padding: '12px 40px', borderRadius: 2, border: 'none', fontSize: '0.9rem', letterSpacing: 1 }}
                onClick={() => setConfirmOrder(true)}
                disabled={!hasItems || !hasSchedule || !allPaid}>
                PLACE GROUP ORDER
              </button>
            ) : (
              <div className="d-inline-flex align-items-center gap-3 px-4 py-3" style={{ background: '#1A1A1A', border: '1px solid #0F5C5C', borderRadius: 2 }}>
                <span style={{ fontSize: '0.85rem' }}>Confirm order for everyone?</span>
                <button className="btn btn-sm fw-bold" style={{ background: '#004225', color: '#fff', borderRadius: 2 }} onClick={handlePlaceOrder} disabled={orderLoading}>
                  {orderLoading ? 'Placing…' : 'Yes, Place'}
                </button>
                <button className="btn btn-sm" style={{ background: 'transparent', color: '#fff', border: '1px solid #6B6B6B', borderRadius: 2 }} onClick={() => setConfirmOrder(false)}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}

        {/* Non-creator waiting */}
        {!isCreator && isActive && (
          <div className="text-center p-3" style={{ background: '#fff', border: '1px solid #D4E0E0', borderRadius: 2, color: '#1A1A1A' }}>
            {allPaid
              ? <>✅ All paid. Waiting for <strong>{summary?.createdBy}</strong> to place the final order.</>
              : (myPaid
                  ? <>✅ Your share is paid. Waiting for the others to settle.</>
                  : <>💡 Please pay your share above so <strong>{summary?.createdBy}</strong> can place the order.</>)
            }
          </div>
        )}
      </div>

      <PaymentModal
        open={showPay}
        amount={myShare}
        username={user?.username}
        onClose={() => setShowPay(false)}
        onSubmit={handlePay}
      />
    </div>
  );
}

export default CheckoutPage;
