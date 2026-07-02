import React, { useState } from 'react';
import { scheduleDelivery } from '../services/cartService';

// Delivery window (matches backend GroupCartServiceImpl)
const OPEN_HOUR   = 8;
const CLOSE_HOUR  = 21;
const MIN_LEAD_MS = 60 * 60 * 1000; // 1 hour

function ScheduleDelivery({ cartId, onScheduled }) {
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const validate = () => {
    if (!deliveryDate) return 'Delivery date is required.';
    if (!deliveryTime) return 'Delivery time is required.';

    const [hh, mm] = deliveryTime.split(':').map(Number);
    if (hh < OPEN_HOUR || hh > CLOSE_HOUR || (hh === CLOSE_HOUR && mm > 0)) {
      return `Delivery time must be between ${String(OPEN_HOUR).padStart(2,'0')}:00 and ${String(CLOSE_HOUR).padStart(2,'0')}:00.`;
    }

    const slot = new Date(`${deliveryDate}T${deliveryTime}`);
    if (isNaN(slot.getTime())) return 'Invalid date/time.';
    if (slot.getTime() < Date.now() + MIN_LEAD_MS) {
      return 'Please choose a slot at least 1 hour from now.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const err = validate();
    if (err) return setError(err);

    setLoading(true);
    try {
      await scheduleDelivery(cartId, { deliveryDate, deliveryTime });
      setSuccess('Delivery scheduled successfully.');
      if (onScheduled) onScheduled();
    } catch (ex) {
      setError(ex.response?.data?.error || 'Failed to schedule delivery.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#fff', border: '1px solid #D4E0E0', borderLeft: '4px solid #0F5C5C', borderRadius: 2 }}>
      <div style={{ padding: '10px 16px', background: '#F5F8F8', borderBottom: '1px solid #D4E0E0', fontSize: '0.75rem', letterSpacing: 1, textTransform: 'uppercase', color: '#1A1A1A', fontWeight: 600 }}>
        📅 Schedule Delivery
      </div>
      <div style={{ padding: 16 }}>
        {error && <div className="alert py-2" style={{ background: '#FDECEE', color: '#B00020', border: '1px solid #F5C6CB', borderRadius: 2, fontSize: '0.85rem' }}>{error}</div>}
        {success && <div className="alert py-2" style={{ background: '#E6F4EC', color: '#002E19', border: '1px solid #B7DFC5', borderRadius: 2, fontSize: '0.85rem' }}>{success}</div>}

        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-md-5">
            <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 600, letterSpacing: 0.5 }}>Date</label>
            <input type="date" className="form-control" min={today}
              value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)}
              style={{ borderRadius: 2, border: '1.5px solid #D4E0E0' }} />
          </div>
          <div className="col-md-5">
            <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 600, letterSpacing: 0.5 }}>Time</label>
            <input type="time" className="form-control"
              min={`${String(OPEN_HOUR).padStart(2,'0')}:00`}
              max={`${String(CLOSE_HOUR).padStart(2,'0')}:00`}
              value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)}
              style={{ borderRadius: 2, border: '1.5px solid #D4E0E0' }} />
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button type="submit" className="btn w-100 fw-bold" disabled={loading}
              style={{ background: '#004225', color: '#fff', borderRadius: 2, border: 'none', letterSpacing: 0.5 }}>
              {loading ? '…' : 'SAVE'}
            </button>
          </div>
          <div className="col-12" style={{ fontSize: '0.72rem', color: '#6B6B6B' }}>
            Delivery slots: {String(OPEN_HOUR).padStart(2,'0')}:00 – {String(CLOSE_HOUR).padStart(2,'0')}:00 · Book at least 1 hour ahead.
          </div>
        </form>
      </div>
    </div>
  );
}

export default ScheduleDelivery;
