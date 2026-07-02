import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCart } from '../services/cartService';

const PRESETS = [
  '🛒 Weekly Groceries',
  '🎉 Party Supplies',
  '🎂 Birthday Celebration',
  '🏠 Housewarming',
  '🍽️ Weekend Dinner',
  '💼 Office Snacks',
  '🥗 Meal Prep',
  '🪔 Festival Shopping',
  '🎬 Movie Night',
  '📚 Study Group Snacks',
];
const OTHER = 'Others (type your own)';

const NAME_RE = /^[a-zA-Z0-9 &'()!.,\-]+$/;

function CreateCartPage() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');

  const [selected, setSelected] = useState(PRESETS[0]);
  const [customName, setCustomName] = useState('');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdCart, setCreatedCart] = useState(null);
  const [copied, setCopied] = useState(false);

  const isCustom = selected === OTHER;
  const cartName = isCustom ? customName.trim() : selected;

  const validationError = useMemo(() => {
    if (isCustom) {
      const n = customName.trim();
      if (!n) return 'Please give your cart a meaningful name.';
      if (n.length < 3) return 'Cart name must be at least 3 characters.';
      if (n.length > 40) return 'Cart name is too long (max 40 characters).';
      if (!NAME_RE.test(n)) return 'Only letters, digits, spaces and & \' ( ) ! . , -';
    }
    return '';
  }, [isCustom, customName]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setTouched(true);
    setError('');
    if (validationError) return;

    setLoading(true);
    try {
      const response = await createCart({ cartName, username: user.username });
      sessionStorage.setItem('activeCartId', response.data.id);
      setCreatedCart(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create cart.');
    } finally {
      setLoading(false);
    }
  };

  const shareLink = createdCart ? `${window.location.origin}/join-cart/${createdCart.shareCode}` : '';
  const copy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 68px)', background: 'var(--bg-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
      <div style={{ width: '100%', maxWidth: 520, background: '#fff', borderRadius: 10, boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-soft)' }}>
        {!createdCart ? (
          <div style={{ padding: '36px 40px 32px' }}>
            <div className="mb-4">
              <h4 className="brand-serif fw-bold mb-1" style={{ color: 'var(--text)' }}>Create Group Cart</h4>
              <p className="mb-0" style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                Start a shared cart and invite friends via code or link.
              </p>
            </div>

            {error && (
              <div className="py-2 px-3 mb-3" style={{ background: 'var(--danger-tint)', color: 'var(--danger)', borderRadius: 6, fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} noValidate>
              <div className="mb-3">
                <label className="form-label fw-medium mb-2" style={labelStyle}>What's this cart for?</label>
                <select className="form-select"
                  style={selectStyle}
                  value={selected}
                  onChange={(e) => { setSelected(e.target.value); setTouched(false); }}>
                  {PRESETS.map((p) => <option key={p} value={p}>{p}</option>)}
                  <option value={OTHER}>{OTHER}</option>
                </select>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 4 }}>
                  Pick a preset — your friends will see this name when they join.
                </div>
              </div>

              {isCustom && (
                <div className="mb-4">
                  <label className="form-label fw-medium mb-2" style={labelStyle}>Custom cart name</label>
                  <input type="text" className="form-control"
                    style={inputStyle(touched && !!validationError)}
                    placeholder="e.g., Anna's Farewell Lunch"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    onBlur={() => setTouched(true)}
                    maxLength={40}
                    autoFocus />
                  {touched && validationError
                    ? <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: 4 }}>{validationError}</div>
                    : <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 4 }}>
                        {customName.length}/40 · letters, digits, spaces and simple punctuation
                      </div>}
                </div>
              )}

              {/* Preview */}
              <div className="mb-4" style={{ background: 'var(--teal-tint)', border: '1px solid var(--teal-line)', borderRadius: 6, padding: '12px 16px' }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--teal-dark)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>Preview</div>
                <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '0.95rem' }}>
                  {cartName || 'Give your cart a name…'}
                </div>
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn flex-grow-1 fw-bold"
                  style={{ background: 'var(--teal)', color: '#fff', padding: '13px', borderRadius: 6, border: 'none', letterSpacing: 0.5 }}
                  disabled={loading || (isCustom && !!validationError)}>
                  {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating…</> : 'Create Cart'}
                </button>
                <button type="button" className="btn"
                  style={{ border: '1.5px solid var(--border)', color: 'var(--text)', borderRadius: 6, padding: '12px 22px', background: '#fff' }}
                  onClick={() => navigate('/home')}>Cancel</button>
              </div>
            </form>
          </div>
        ) : (
          <div className="text-center" style={{ padding: '36px 40px 32px' }}>
            <div style={{ width: 68, height: 68, background: 'var(--green-tint)', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.9rem', marginBottom: 16, color: 'var(--green-dark)' }}>✓</div>
            <h4 className="brand-serif fw-bold mb-1" style={{ color: 'var(--text)' }}>Cart Created!</h4>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Share the code below to invite friends</p>

            <div style={{ background: 'var(--bg-alt)', border: '1px solid var(--border-soft)', borderRadius: 8, padding: '20px 20px 22px', margin: '20px 0' }}>
              <p className="mb-2" style={{ fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5 }}>Share Code</p>
              <h2 className="fw-bold mb-3" style={{ color: 'var(--teal-dark)', letterSpacing: 4, fontFamily: 'monospace' }}>{createdCart.shareCode}</h2>
              <div className="d-flex justify-content-center gap-2">
                <button className="btn btn-sm fw-semibold px-3"
                  style={{ background: 'var(--teal)', color: '#fff', borderRadius: 6, border: 'none', fontSize: '0.8rem' }}
                  onClick={() => copy(createdCart.shareCode)}>
                  {copied ? '✓ Copied!' : '📋 Copy Code'}
                </button>
                <button className="btn btn-sm fw-semibold px-3"
                  style={{ border: '1.5px solid var(--teal)', color: 'var(--teal)', borderRadius: 6, fontSize: '0.8rem', background: '#fff' }}
                  onClick={() => copy(shareLink)}>🔗 Copy Link</button>
              </div>
            </div>

            <div className="mb-4">
              <p className="mb-1" style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Or share this link:</p>
              <div className="input-group input-group-sm">
                <input type="text" className="form-control" style={{ background: 'var(--bg-alt)', fontSize: '0.78rem', borderColor: 'var(--border)' }} value={shareLink} readOnly />
                <button className="btn" style={{ border: '1px solid var(--border)', fontSize: '0.78rem', background: '#fff' }} onClick={() => copy(shareLink)}>Copy</button>
              </div>
            </div>

            <hr className="my-3" style={{ borderColor: 'var(--border-soft)' }} />
            <div className="d-flex justify-content-center gap-2">
              <button className="btn fw-bold"
                style={{ background: 'var(--green)', color: '#fff', borderRadius: 6, border: 'none', padding: '11px 26px', fontSize: '0.85rem', letterSpacing: 0.5 }}
                onClick={() => navigate('/items')}>🛍️ Start Shopping</button>
              <button className="btn"
                style={{ border: '1.5px solid var(--border)', borderRadius: 6, padding: '11px 22px', fontSize: '0.85rem', color: 'var(--text)', background: '#fff' }}
                onClick={() => navigate('/cart')}>View Cart</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const labelStyle = { fontSize: '0.72rem', color: 'var(--text)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600 };
const inputStyle = (invalid) => ({
  padding: '12px 14px',
  borderRadius: 4,
  border: `1.5px solid ${invalid ? 'var(--danger)' : 'var(--border)'}`,
  fontSize: '0.92rem',
});
const selectStyle = { padding: '12px 14px', borderRadius: 4, border: '1.5px solid var(--border)', fontSize: '0.92rem' };

export default CreateCartPage;
