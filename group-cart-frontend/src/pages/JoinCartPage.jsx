import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCartByShareCode, joinCart } from '../services/cartService';

function JoinCartPage() {
  const { shareCode: urlShareCode } = useParams();
  const [shareCode, setShareCode] = useState(urlShareCode || '');
  const [cartInfo, setCartInfo] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');

  useEffect(() => {
    if (urlShareCode) {
      handleLookup(urlShareCode);
    }
  }, [urlShareCode]);

  const handleLookup = async (code) => {
    setError('');
    setCartInfo(null);
    if (!code.trim()) return setError('Please enter a share code.');
    setLoading(true);
    try {
      const res = await getCartByShareCode(code.trim().toUpperCase());
      setCartInfo(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Cart not found. Please check the code.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    setError('');
    setLoading(true);
    try {
      await joinCart(cartInfo.id, { username: user.username });
      sessionStorage.setItem('activeCartId', cartInfo.id);
      setSuccess('Successfully joined the cart!');
      setTimeout(() => navigate('/items'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to join cart.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F5F8F8', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
      <div style={{ width: '100%', maxWidth: 440, background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', padding: 32 }}>
        <h5 className="fw-bold mb-1" style={{ color: '#212121' }}>Join a Group Cart</h5>
        <p className="mb-4" style={{ color: '#878787', fontSize: '0.85rem' }}>Enter the share code from your friend</p>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        {!cartInfo ? (
          <div>
            <div className="mb-4">
              <label className="form-label fw-medium" style={{ fontSize: '0.82rem', color: '#555' }}>Share Code</label>
              <input type="text" className="form-control text-center"
                style={{ padding: '14px', borderRadius: 4, border: '1.5px solid #e0e0e0', letterSpacing: 4, fontSize: '1.4rem', fontFamily: 'monospace', fontWeight: 700, color: '#0F5C5C' }}
                placeholder="A1B2C3D4"
                value={shareCode}
                onChange={(e) => setShareCode(e.target.value.toUpperCase())}
                maxLength={8} autoFocus />
            </div>
            <button className="btn w-100 fw-bold mb-3"
              style={{ background: '#0F5C5C', color: '#fff', padding: '12px', borderRadius: 4, border: 'none' }}
              onClick={() => handleLookup(shareCode)} disabled={loading}>
              {loading ? 'Looking up...' : 'Find Cart'}
            </button>
            <div className="text-center">
              <button className="btn btn-sm" style={{ color: '#0F5C5C', fontSize: '0.82rem' }} onClick={() => navigate('/home')}>← Back to Home</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 20, marginBottom: 20 }}>
              <div className="d-flex align-items-center gap-3 mb-2">
                <div style={{ width: 40, height: 40, background: '#e3f2fd', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🛒</div>
                <div>
                  <h6 className="fw-bold mb-0">{cartInfo.cartName}</h6>
                  <span style={{ fontSize: '0.78rem', color: '#878787' }}>by {cartInfo.createdBy}</span>
                </div>
              </div>
              <div className="d-flex gap-3 mt-2">
                <span style={{ fontSize: '0.75rem', background: '#E8F0EC', color: '#388e3c', padding: '2px 8px', borderRadius: 4 }}>{cartInfo.status}</span>
                <span style={{ fontSize: '0.75rem', color: '#878787' }}>Code: <strong>{cartInfo.shareCode}</strong></span>
              </div>
            </div>
            <div className="d-flex gap-2">
              <button className="btn flex-grow-1 fw-bold"
                style={{ background: '#004225', color: '#fff', padding: '12px', borderRadius: 4, border: 'none' }}
                onClick={handleJoin} disabled={loading}>
                {loading ? 'Joining...' : '✓ Join Cart'}
              </button>
              <button className="btn"
                style={{ border: '1.5px solid #e0e0e0', borderRadius: 4, padding: '12px 20px' }}
                onClick={() => { setCartInfo(null); setShareCode(''); }}>Back</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default JoinCartPage;
