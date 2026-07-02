import React, { useState } from 'react';

const METHODS = [
  { key: 'UPI',        label: 'UPI',            icon: '📱', hint: 'GPay / PhonePe / Paytm' },
  { key: 'CARD',       label: 'Credit / Debit', icon: '💳', hint: 'Visa / Master / Rupay' },
  { key: 'NETBANKING', label: 'Net Banking',    icon: '🏦', hint: 'All major banks' },
  { key: 'WALLET',     label: 'Wallet',         icon: '👛', hint: 'M&S Sparks / Paytm' },
  { key: 'COD',        label: 'Cash on Delivery', icon: '💵', hint: 'Pay when it arrives' },
];

/**
 * PaymentModal
 * Props:
 *   open        boolean
 *   amount      number  (in ₹)
 *   username    string  (for display only)
 *   onClose     () => void
 *   onSubmit    ({ paymentMethod, reference }) => Promise<void>
 */
function PaymentModal({ open, amount, username, onClose, onSubmit }) {
  const [method, setMethod]   = useState('UPI');
  const [upi, setUpi]         = useState('');
  const [card, setCard]       = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [bank, setBank]       = useState('HDFC');
  const [wallet, setWallet]   = useState('M&S Sparks');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]     = useState('');

  if (!open) return null;

  const buildReference = () => {
    switch (method) {
      case 'UPI':        return `UPI:${upi}`;
      case 'CARD':       return `CARD:****${card.number.slice(-4)}`;
      case 'NETBANKING': return `NB:${bank}`;
      case 'WALLET':     return `WLT:${wallet}`;
      case 'COD':        return 'COD';
      default:           return null;
    }
  };

  const validate = () => {
    if (method === 'UPI') {
      if (!/^[\w.\-]+@[\w]+$/.test(upi)) return 'Enter a valid UPI ID (e.g. name@bank).';
    }
    if (method === 'CARD') {
      if (!/^\d{12,19}$/.test(card.number.replace(/\s/g, ''))) return 'Card number looks invalid.';
      if (!card.name.trim()) return 'Cardholder name is required.';
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) return 'Expiry must be MM/YY.';
      if (!/^\d{3,4}$/.test(card.cvv)) return 'CVV must be 3 or 4 digits.';
    }
    return null;
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    const err = validate();
    if (err) { setError(err); return; }
    setSubmitting(true);
    try {
      await onSubmit({ paymentMethod: method, reference: buildReference() });
    } catch (ex) {
      setError(ex?.response?.data?.error || 'Payment failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1080, padding: 16
    }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: '#fff', width: '100%', maxWidth: 520, borderRadius: 4,
        borderTop: '4px solid #0F5C5C', boxShadow: '0 20px 60px rgba(0,0,0,0.35)', overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{ background: '#000', color: '#fff', padding: '16px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.7rem', letterSpacing: 2, color: '#0F5C5C' }}>M&amp;S PAYMENT</div>
            <div className="brand-serif" style={{ fontSize: '1.15rem', fontWeight: 700 }}>Pay ₹{Number(amount || 0).toFixed(2)}</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.75 }}>Your share, {username}</div>
          </div>
          <button onClick={onClose} className="btn btn-sm" style={{ color: '#0F5C5C', background: 'transparent', border: 'none', fontSize: '1.4rem', lineHeight: 1 }}>×</button>
        </div>

        <form onSubmit={handlePay} style={{ padding: '20px 22px 22px' }}>
          {/* Method chooser */}
          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 1, color: '#6B6B6B', marginBottom: 8, fontWeight: 600 }}>
            Choose payment method
          </div>
          <div className="d-flex flex-wrap gap-2 mb-3">
            {METHODS.map((m) => {
              const active = method === m.key;
              return (
                <button type="button" key={m.key} onClick={() => setMethod(m.key)}
                  style={{
                    flex: '1 1 30%', minWidth: 130,
                    background: active ? '#004225' : '#F5F8F8',
                    color: active ? '#fff' : '#1A1A1A',
                    border: active ? '1.5px solid #004225' : '1.5px solid #D4E0E0',
                    borderRadius: 2, padding: '10px 12px',
                    textAlign: 'left', cursor: 'pointer', transition: 'all .15s ease'
                  }}>
                  <div style={{ fontSize: '1.05rem' }}>{m.icon} <span style={{ fontWeight: 600, fontSize: '0.85rem', marginLeft: 4 }}>{m.label}</span></div>
                  <div style={{ fontSize: '0.68rem', opacity: 0.75, marginTop: 2 }}>{m.hint}</div>
                </button>
              );
            })}
          </div>

          {/* Dynamic fields */}
          {method === 'UPI' && (
            <div className="mb-3">
              <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 600 }}>UPI ID</label>
              <input value={upi} onChange={(e) => setUpi(e.target.value)}
                className="form-control" placeholder="yourname@okhdfcbank"
                style={{ borderRadius: 2, border: '1.5px solid #D4E0E0', padding: '10px 14px' }} />
            </div>
          )}

          {method === 'CARD' && (
            <div className="mb-3">
              <div className="mb-2">
                <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 600 }}>Card Number</label>
                <input value={card.number} maxLength={19}
                  onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, '') })}
                  className="form-control" placeholder="1234 5678 9012 3456"
                  style={{ borderRadius: 2, border: '1.5px solid #D4E0E0', padding: '10px 14px', letterSpacing: 2 }} />
              </div>
              <div className="mb-2">
                <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 600 }}>Cardholder Name</label>
                <input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })}
                  className="form-control" placeholder="Name on card"
                  style={{ borderRadius: 2, border: '1.5px solid #D4E0E0', padding: '10px 14px' }} />
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 600 }}>Expiry (MM/YY)</label>
                  <input value={card.expiry} maxLength={5}
                    onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                    className="form-control" placeholder="12/28"
                    style={{ borderRadius: 2, border: '1.5px solid #D4E0E0', padding: '10px 14px' }} />
                </div>
                <div className="col-6">
                  <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 600 }}>CVV</label>
                  <input type="password" value={card.cvv} maxLength={4}
                    onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })}
                    className="form-control" placeholder="•••"
                    style={{ borderRadius: 2, border: '1.5px solid #D4E0E0', padding: '10px 14px' }} />
                </div>
              </div>
            </div>
          )}

          {method === 'NETBANKING' && (
            <div className="mb-3">
              <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 600 }}>Choose Bank</label>
              <select value={bank} onChange={(e) => setBank(e.target.value)}
                className="form-select" style={{ borderRadius: 2, border: '1.5px solid #D4E0E0', padding: '10px 14px' }}>
                {['HDFC', 'ICICI', 'SBI', 'Axis', 'Kotak', 'Yes Bank'].map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
          )}

          {method === 'WALLET' && (
            <div className="mb-3">
              <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 600 }}>Choose Wallet</label>
              <select value={wallet} onChange={(e) => setWallet(e.target.value)}
                className="form-select" style={{ borderRadius: 2, border: '1.5px solid #D4E0E0', padding: '10px 14px' }}>
                {['M&S Sparks', 'Paytm', 'Amazon Pay', 'Mobikwik', 'PhonePe'].map(w => <option key={w}>{w}</option>)}
              </select>
            </div>
          )}

          {method === 'COD' && (
            <div className="alert" style={{ background: '#F5F8F8', border: '1px solid #D4E0E0', color: '#1A1A1A', borderRadius: 2, fontSize: '0.85rem' }}>
              💵 You'll pay <strong>₹{Number(amount || 0).toFixed(2)}</strong> in cash when the delivery arrives.
              Please keep the exact amount ready.
            </div>
          )}

          {error && <div className="alert alert-danger py-2 mb-3" style={{ fontSize: '0.85rem', borderRadius: 2 }}>{error}</div>}

          <button type="submit" className="btn w-100 fw-bold" disabled={submitting}
            style={{ background: '#004225', color: '#fff', padding: '12px', borderRadius: 2, border: 'none', fontSize: '0.9rem', letterSpacing: 1 }}>
            {submitting ? 'PROCESSING…' : `PAY ₹${Number(amount || 0).toFixed(2)}`}
          </button>
          <p className="text-center mt-3 mb-0" style={{ fontSize: '0.7rem', color: '#6B6B6B' }}>
            🔒 Secured by M&amp;S — this is a simulated payment for demo purposes.
          </p>
        </form>
      </div>
    </div>
  );
}

export default PaymentModal;
