import React, { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/authService';
import MsLogo from '../components/MsLogo';
import PasswordField, { passwordRules, isPasswordStrong } from '../components/PasswordField';

const ROLES = [
  { key: 'USER', label: 'Customer', desc: 'Shop, create group carts, split bills', icon: '🛍️' },
  { key: 'DELIVERY_PARTNER', label: 'Delivery Partner', desc: 'Deliver M&S orders to customers', icon: '🛵' },
];

const USERNAME_RE = /^[a-zA-Z0-9._-]+$/;
// address: at least 10 chars, must contain a digit (postcode / house number)
const ADDRESS_MIN = 10;
const ADDRESS_HAS_DIGIT = /\d/;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState('USER');
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    password: '',
    confirmPassword: '',
    address: '',
  });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const markTouched = (field) => () => setTouched({ ...touched, [field]: true });

  const fieldErrors = useMemo(() => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    else if (form.fullName.trim().length < 2) e.fullName = 'Full name looks too short.';

    if (!form.username.trim()) e.username = 'Username is required.';
    else if (form.username.trim().length < 3) e.username = 'Must be at least 3 characters.';
    else if (!USERNAME_RE.test(form.username.trim())) e.username = 'Only letters, digits, . _ -';

    if (!isPasswordStrong(form.password)) e.password = 'Password does not meet all rules below.';

    if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match.';
    else if (!form.confirmPassword) e.confirmPassword = 'Please confirm your password.';

    if (role === 'USER') {
      const a = form.address.trim();
      if (!a) e.address = 'Delivery address is required.';
      else if (a.length < ADDRESS_MIN) e.address = `Please enter a full address (at least ${ADDRESS_MIN} characters).`;
      else if (!ADDRESS_HAS_DIGIT.test(a)) e.address = 'Include a house / flat number or postcode.';
    }
    return e;
  }, [form, role]);

  const showErr = (field) => touched[field] && fieldErrors[field];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTouched({ fullName: true, username: true, password: true, confirmPassword: true, address: true });
    if (Object.keys(fieldErrors).length) return;

    setLoading(true);
    try {
      await register({
        username: form.username.trim(),
        password: form.password,
        fullName: form.fullName.trim(),
        role,
        address: role === 'USER' ? form.address.trim() : null,
      });
      navigate('/home', { state: { registered: true } });
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-teal" style={{ minHeight: 'calc(100vh - 68px)', padding: '48px 16px' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-10 col-lg-8 col-xl-7">
            {/* Header */}
            <div className="text-center mb-4">
              <div className="d-inline-block mb-3">
                <MsLogo size={60} />
              </div>
              <h1 className="brand-serif text-white mb-2" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', fontWeight: 700 }}>
                Create your account
              </h1>
              <p className="mb-0" style={{ color: '#8BC5C5', fontSize: '0.95rem', fontStyle: 'italic', fontFamily: 'var(--font-display)' }}>
                Join the M&amp;S Group Cart community.
              </p>
            </div>

            {/* Card */}
            <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 24px 60px rgba(0,0,0,0.45)' }}>
              <div style={{ padding: '36px 40px 32px' }}>

                {/* Role toggle */}
                <div className="mb-4">
                  <label className="form-label fw-medium mb-2" style={labelStyle}>I want to register as</label>
                  <div className="row g-2">
                    {ROLES.map((r) => {
                      const active = role === r.key;
                      return (
                        <div className="col-6" key={r.key}>
                          <button type="button"
                            onClick={() => setRole(r.key)}
                            style={{
                              width: '100%',
                              padding: '14px 12px',
                              borderRadius: 6,
                              border: active ? '2px solid var(--teal)' : '1.5px solid var(--border)',
                              background: active ? 'var(--teal-tint)' : '#fff',
                              textAlign: 'left',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}>
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <span style={{ fontSize: '1.15rem' }}>{r.icon}</span>
                              <span style={{ fontWeight: 700, fontSize: '0.92rem', color: active ? 'var(--teal-dark)' : 'var(--text)' }}>{r.label}</span>
                              {active && <span style={{ marginLeft: 'auto', color: 'var(--teal)', fontSize: '1rem' }}>✓</span>}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', lineHeight: 1.35 }}>{r.desc}</div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <div className="py-2 px-3 mb-3" style={{ background: 'var(--danger-tint)', color: 'var(--danger)', borderRadius: 6, fontSize: '0.85rem' }}>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <Field label="Full name" error={showErr('fullName')}>
                    <input type="text" className="form-control"
                      style={inputStyle(showErr('fullName'))}
                      placeholder="Your full name"
                      value={form.fullName}
                      onChange={update('fullName')}
                      onBlur={markTouched('fullName')}
                      autoFocus />
                  </Field>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <Field label="Username" error={showErr('username')} hint="letters, digits, dot, dash, underscore">
                        <input type="text" className="form-control"
                          style={inputStyle(showErr('username'))}
                          placeholder="Pick a username"
                          value={form.username}
                          onChange={update('username')}
                          onBlur={markTouched('username')} />
                      </Field>
                    </div>
                    <div className="col-md-6">
                      <Field label="Password" error={showErr('password')}>
                        <PasswordField
                          value={form.password}
                          onChange={update('password')}
                          onBlur={markTouched('password')}
                          placeholder="Create a strong password"
                          autoComplete="new-password"
                          invalid={!!showErr('password')} />
                      </Field>
                    </div>
                  </div>

                  {/* Live password checklist */}
                  {(form.password.length > 0 || touched.password) && (
                    <div className="mb-3">
                      {passwordRules(form.password, 'strong').map((r) => (
                        <span key={r.key} className={`pw-rule ${form.password.length === 0 ? '' : (r.ok ? 'ok' : 'fail')}`}>
                          <span style={{ fontSize: '0.7rem' }}>{r.ok ? '✓' : '•'}</span>
                          {r.label}
                        </span>
                      ))}
                    </div>
                  )}

                  <Field label="Confirm password" error={showErr('confirmPassword')}>
                    <PasswordField
                      value={form.confirmPassword}
                      onChange={update('confirmPassword')}
                      onBlur={markTouched('confirmPassword')}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      invalid={!!showErr('confirmPassword')} />
                  </Field>

                  {/* Address only for customers */}
                  {role === 'USER' && (
                    <Field
                      label={<>Delivery address <span style={{ color: 'var(--danger)' }}>*</span></>}
                      hint="Your M&S orders will be delivered here. Include house/flat number or postcode."
                      error={showErr('address')}>
                      <textarea className="form-control" rows={3}
                        style={{ ...inputStyle(showErr('address')), resize: 'vertical' }}
                        placeholder="House / flat, street, city, postcode"
                        value={form.address}
                        onChange={update('address')}
                        onBlur={markTouched('address')} />
                    </Field>
                  )}

                  {role === 'DELIVERY_PARTNER' && (
                    <div className="py-2 px-3 mb-3" style={{ background: 'var(--teal-tint)', border: '1px solid var(--teal-line)', color: 'var(--teal-dark)', fontSize: '0.82rem', borderRadius: 6 }}>
                      Delivery partners don't need to provide an address — the store manager assigns you to nearby orders.
                    </div>
                  )}

                  <button type="submit" className="btn w-100 fw-bold mt-2" disabled={loading}
                    style={{ background: 'var(--teal)', color: '#fff', padding: '13px', borderRadius: 6, border: 'none', fontSize: '0.85rem', letterSpacing: 1.5 }}>
                    {loading
                      ? <><span className="spinner-border spinner-border-sm me-2"></span>CREATING ACCOUNT…</>
                      : (role === 'USER' ? 'CREATE CUSTOMER ACCOUNT' : 'JOIN AS DELIVERY PARTNER')}
                  </button>
                </form>

                <div className="text-center mt-4 pt-3" style={{ borderTop: '1px solid var(--border-soft)' }}>
                  <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Already have an account? </span>
                  <Link to="/home" style={{ color: 'var(--teal)', fontWeight: 700, textDecoration: 'none', fontSize: '0.88rem' }}>
                    Sign in →
                  </Link>
                </div>
              </div>
            </div>

            <p className="text-center mt-4 mb-0" style={{ color: '#8BC5C5', fontSize: '0.72rem', letterSpacing: 2, textTransform: 'uppercase' }}>
              Marks &amp; Spencer · Est. 1884
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, hint, children }) {
  return (
    <div className="mb-3">
      <label className="form-label fw-medium mb-2" style={labelStyle}>{label}</label>
      {children}
      {error
        ? <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: 4 }}>{error}</div>
        : hint && <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 4 }}>{hint}</div>}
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
