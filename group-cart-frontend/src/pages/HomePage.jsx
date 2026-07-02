import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/authService';
import { getActiveCarts } from '../services/cartService';
import MsLogo from '../components/MsLogo';
import PasswordField, { passwordRules, isPasswordValidForLogin } from '../components/PasswordField';

function HomePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('user') || 'null'));
  const [activeCarts, setActiveCarts] = useState([]);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pwTouched, setPwTouched] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    if (user && user.role === 'USER') {
      getActiveCarts(user.username).then(res => setActiveCarts(res.data)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      if (user.role === 'STORE_MANAGER') navigate('/store-manager');
      if (user.role === 'DELIVERY_PARTNER') navigate('/delivery-partner');
    }
  }, [user]);

  const pwRules = passwordRules(password, 'login');
  const pwOk = isPasswordValidForLogin(password);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setPwTouched(true);
    if (!username.trim()) return setLoginError('Please enter your username.');
    if (!pwOk) return setLoginError('Please enter a valid password (min 6 characters).');
    setLoginLoading(true);
    try {
      const response = await login({ username: username.trim(), password });
      const userData = response.data;
      sessionStorage.setItem('user', JSON.stringify(userData));
      window.dispatchEvent(new Event('auth-change'));
      setUser(userData);
    } catch (err) {
      setLoginError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  // ─── UNAUTH LANDING ─────────────────────────────────────────────────────────
  if (!user) {
    return (
      <div className="hero-teal" style={{ minHeight: 'calc(100vh - 68px)' }}>
        <div className="container py-5">
          <div className="row align-items-center g-5" style={{ minHeight: 'calc(100vh - 148px)' }}>
            {/* LEFT — brand pitch */}
            <div className="col-lg-6 text-white">
              <div className="d-inline-flex align-items-center gap-3 mb-4">
                <MsLogo size={68} />
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ color: '#8BC5C5', fontSize: '0.68rem', letterSpacing: 3, textTransform: 'uppercase', fontWeight: 700 }}>Est. 1884</div>
                  <div className="brand-serif" style={{ color: '#fff', fontSize: '1.15rem', fontWeight: 600 }}>Group Cart</div>
                </div>
              </div>

              <h1 className="brand-serif mb-3" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.9rem)', lineHeight: 1.05, fontWeight: 700 }}>
                Shop Together.<br />
                <span style={{ color: '#8BC5C5', fontStyle: 'italic' }}>Split Effortlessly.</span>
              </h1>

              <p className="mb-2" style={{ fontSize: '1.15rem', opacity: 0.95, maxWidth: 520, fontStyle: 'italic', fontFamily: 'var(--font-display)' }}>
                This isn't just group shopping — this is <span style={{ color: '#8BC5C5' }}>M&amp;S</span> group shopping.
              </p>
              <p className="mb-4" style={{ fontSize: '1rem', opacity: 0.85, maxWidth: 480, fontWeight: 300 }}>
                Create a shared basket, invite friends, add items together — one delivery, one bill, everyone pays their share.
              </p>

              <div className="d-flex flex-column gap-3 mb-4" style={{ maxWidth: 460 }}>
                {[
                  { icon: '🔗', text: 'Share basket via unique code or link' },
                  { icon: '💳', text: 'Pay by UPI, Card, Netbanking, Wallet or COD' },
                  { icon: '📦', text: 'Track from checkout to doorstep' },
                  { icon: '💰', text: 'Automatic bill split — pay only your share' },
                ].map((f) => (
                  <div key={f.text} className="d-flex align-items-center gap-3">
                    <div style={{ width: 38, height: 38, background: 'rgba(255,255,255,0.08)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0, border: '1px solid rgba(139,197,197,0.35)' }}>
                      {f.icon}
                    </div>
                    <span style={{ fontSize: '0.94rem', opacity: 0.95 }}>{f.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — login card */}
            <div className="col-lg-6">
              <div className="mx-auto" style={{ maxWidth: 460, background: '#fff', borderRadius: 10, boxShadow: '0 24px 60px rgba(0,0,0,0.45)', overflow: 'hidden' }}>
                <div style={{ padding: '38px 42px 30px' }}>
                  <div className="text-center mb-4">
                    <h4 className="brand-serif fw-bold mb-2" style={{ color: 'var(--text)', fontSize: '1.65rem' }}>Welcome back</h4>
                    <p className="mb-0" style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Sign in to your M&amp;S Group Cart</p>
                  </div>

                  {loginError && (
                    <div className="py-2 px-3 mb-3" style={{ background: 'var(--danger-tint)', color: 'var(--danger)', borderRadius: 6, fontSize: '0.85rem' }}>
                      {loginError}
                    </div>
                  )}

                  <form onSubmit={handleLogin} noValidate>
                    <div className="mb-3">
                      <label className="form-label fw-medium mb-2" style={labelStyle}>Username</label>
                      <input type="text" className="form-control"
                        style={inputStyle}
                        placeholder="Enter your username"
                        value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
                    </div>
                    <div className="mb-2">
                      <label className="form-label fw-medium mb-2" style={labelStyle}>Password</label>
                      <PasswordField
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onBlur={() => setPwTouched(true)}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        invalid={pwTouched && !pwOk}
                      />
                      {(pwTouched || password.length > 0) && (
                        <div style={{ marginTop: 6 }}>
                          {pwRules.map((r) => (
                            <span key={r.key} className={`pw-rule ${password.length === 0 ? '' : (r.ok ? 'ok' : 'fail')}`}>
                              <span style={{ fontSize: '0.7rem' }}>{r.ok ? '✓' : '•'}</span>
                              {r.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button type="submit" className="btn w-100 fw-bold mt-3"
                      disabled={loginLoading || (pwTouched && !pwOk)}
                      style={{ background: 'var(--teal)', color: '#fff', padding: '13px', borderRadius: 6, border: 'none', fontSize: '0.85rem', letterSpacing: 1.5 }}>
                      {loginLoading ? <><span className="spinner-border spinner-border-sm me-2"></span>SIGNING IN…</> : 'SIGN IN'}
                    </button>
                  </form>

                  <div className="text-center mt-4 pt-3" style={{ borderTop: '1px solid var(--border-soft)' }}>
                    <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>New to M&amp;S Group Cart? </span>
                    <Link to="/register" style={{ color: 'var(--teal)', fontWeight: 700, textDecoration: 'none', fontSize: '0.88rem' }}>
                      Create an account →
                    </Link>
                  </div>
                </div>

                {/* Demo login area */}
                <div style={{ background: 'var(--bg-alt)', padding: '20px 32px 24px', borderTop: '1px solid var(--border-soft)' }}>
                  <p className="text-center mb-3" style={{ color: 'var(--muted)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase' }}>Quick Demo Login</p>
                  <DemoGroup title="Customers" users={['alice', 'bob', 'carol']} color="var(--teal)"
                    onPick={(u) => { setUsername(u); setPassword('password123'); setPwTouched(false); }} />
                  <DemoGroup title="Store Manager" users={['manager']} color="var(--green)"
                    onPick={(u) => { setUsername(u); setPassword('password123'); setPwTouched(false); }} />
                  <DemoGroup title="Delivery Partners" users={['delivery1', 'delivery2']} color="#0A1F1F" last
                    onPick={(u) => { setUsername(u); setPassword('password123'); setPwTouched(false); }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── USER DASHBOARD ─────────────────────────────────────────────────────────
  const features = [
    { icon: '🆕', label: 'Create Cart', desc: 'Start a shared cart and invite friends', path: '/create-cart' },
    { icon: '🤝', label: 'Join Cart',   desc: 'Enter a share code or paste a link',   path: '/join-cart' },
    { icon: '🛍️', label: 'Browse Items', desc: 'Explore our full catalogue',           path: '/items' },
    { icon: '📦', label: 'My Orders',   desc: 'Track orders in real-time',            path: '/orders' },
  ];

  return (
    <div style={{ minHeight: 'calc(100vh - 68px)', background: 'var(--bg-alt)' }}>
      {/* Active cart banner */}
      {activeCarts.length > 0 && (
        <div style={{ background: '#fff', borderBottom: '1px solid var(--border-soft)' }}>
          <div className="container-fluid px-3 px-md-5 py-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center"
                style={{ width: 42, height: 42, background: 'var(--teal-tint)', borderRadius: 8, fontSize: '1.2rem' }}>🛒</div>
              <div>
                <div className="fw-bold" style={{ fontSize: '0.95rem', color: 'var(--text)' }}>{activeCarts[0].cartName}</div>
                <div className="d-flex align-items-center gap-2">
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Share Code:</span>
                  <code style={{ background: 'var(--teal-tint)', padding: '2px 10px', borderRadius: 4, fontWeight: 700, fontSize: '0.82rem', color: 'var(--teal-dark)', letterSpacing: 1 }}>
                    {activeCarts[0].shareCode}
                  </code>
                </div>
              </div>
            </div>
            <div className="d-flex gap-2">
              <button className="btn btn-sm fw-semibold"
                style={{ background: 'var(--teal)', color: '#fff', borderRadius: 6, padding: '8px 18px', fontSize: '0.82rem', border: 'none' }}
                onClick={() => { sessionStorage.setItem('activeCartId', activeCarts[0].id); navigate('/items'); }}>
                + Add Items
              </button>
              <button className="btn btn-sm fw-semibold"
                style={{ border: '1.5px solid var(--teal)', color: 'var(--teal)', borderRadius: 6, padding: '8px 18px', fontSize: '0.82rem', background: '#fff' }}
                onClick={() => { sessionStorage.setItem('activeCartId', activeCarts[0].id); navigate('/cart'); }}>
                View Cart →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Welcome header */}
      <div className="container-fluid px-3 px-md-5 pt-4 pb-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h4 className="brand-serif fw-bold mb-1" style={{ color: 'var(--text)' }}>Hello, {user.fullName} 👋</h4>
            <p className="mb-0" style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>What would you like to do today?</p>
          </div>
          <button className="btn fw-bold px-4"
            style={{ background: 'var(--teal)', color: '#fff', borderRadius: 6, padding: '10px 24px', border: 'none', letterSpacing: 0.3 }}
            onClick={() => navigate('/create-cart')}>
            + New Group Cart
          </button>
        </div>
      </div>

      <div className="container-fluid px-3 px-md-5 pb-5">
        {/* Feature cards */}
        <div className="row g-3 mb-4">
          {features.map((f) => (
            <div className="col-6 col-lg-3" key={f.label}>
              <div className="h-100"
                style={{
                  background: '#fff', borderRadius: 10, padding: 24, cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)', transition: 'all 0.2s',
                  border: '1px solid var(--border-soft)',
                }}
                onClick={() => navigate(f.path)}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; e.currentTarget.style.borderColor = 'var(--teal)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.borderColor = 'var(--border-soft)'; }}>
                <div className="d-flex align-items-center justify-content-center mb-3"
                  style={{ width: 48, height: 48, background: 'var(--teal-tint)', color: 'var(--teal-dark)', borderRadius: 8, fontSize: '1.3rem' }}>
                  {f.icon}
                </div>
                <h6 className="fw-bold mb-1" style={{ fontSize: '0.95rem', color: 'var(--text)' }}>{f.label}</h6>
                <p className="mb-0" style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div style={{ background: '#fff', borderRadius: 10, padding: '32px 24px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-soft)' }}>
          <h5 className="brand-serif fw-bold text-center mb-4" style={{ color: 'var(--text)' }}>How Group Cart Works</h5>
          <div className="row g-4 text-center">
            {[
              { step: '1', title: 'Create', desc: 'Start a cart — get a unique share code' },
              { step: '2', title: 'Invite', desc: 'Share code or link — friends join instantly' },
              { step: '3', title: 'Shop',   desc: 'Everyone adds what they need' },
              { step: '4', title: 'Deliver',desc: 'One order, real-time tracking to doorstep' },
            ].map((s, i) => (
              <div className="col-6 col-md-3" key={s.step}>
                <div className="d-inline-flex align-items-center justify-content-center mb-3"
                  style={{ width: 52, height: 52, borderRadius: '50%',
                           background: i % 2 === 0 ? 'var(--teal)' : 'var(--green)',
                           color: '#fff', fontWeight: 700, fontSize: '1.15rem' }}>
                  {s.step}
                </div>
                <h6 className="fw-bold mb-1" style={{ fontSize: '0.88rem', color: 'var(--text)' }}>{s.title}</h6>
                <p className="mb-0" style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DemoGroup({ title, users, color, onPick, last }) {
  return (
    <div className={last ? '' : 'mb-3'}>
      <div className="text-center mb-2" style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>{title}</div>
      <div className="d-flex flex-wrap gap-2 justify-content-center">
        {users.map((u) => (
          <button key={u} type="button" className="btn btn-sm px-3"
            style={{ border: `1.5px solid ${color}`, color, borderRadius: 6, fontWeight: 500, fontSize: '0.78rem', background: '#fff' }}
            onClick={() => onPick(u)}>{u}</button>
        ))}
      </div>
    </div>
  );
}

const labelStyle = { fontSize: '0.72rem', color: 'var(--text)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600 };
const inputStyle = { padding: '12px 14px', borderRadius: 4, border: '1.5px solid var(--border)', fontSize: '0.92rem' };

export default HomePage;
