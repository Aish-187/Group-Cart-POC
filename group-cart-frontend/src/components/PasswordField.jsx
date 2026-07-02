import React, { useState } from 'react';

/**
 * Password input with a show/hide eye toggle.
 *
 * Props:
 *   value, onChange   — controlled input
 *   placeholder       — placeholder text
 *   autoComplete      — "current-password" | "new-password"
 *   ariaLabel         — optional accessibility label
 *   style             — style overrides for the input
 *   invalid           — boolean, applies a red border when true
 */
export default function PasswordField({
  value,
  onChange,
  placeholder = 'Enter password',
  autoComplete = 'current-password',
  ariaLabel = 'Password',
  style,
  invalid = false,
  ...rest
}) {
  const [visible, setVisible] = useState(false);

  const inputStyle = {
    padding: '12px 14px',
    borderRadius: 4,
    border: `1.5px solid ${invalid ? '#B00020' : '#D4E0E0'}`,
    fontSize: '0.92rem',
    width: '100%',
    ...style,
  };

  return (
    <div className="pw-field">
      <input
        type={visible ? 'text' : 'password'}
        className="form-control"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        aria-label={ariaLabel}
        style={inputStyle}
        {...rest}
      />
      <button
        type="button"
        className="pw-toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a19.5 19.5 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a19.6 19.6 0 0 1-3.17 4.19" />
      <path d="M14.12 14.12A3 3 0 1 1 9.88 9.88" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

/**
 * Password strength/validity rules used across login + register.
 * Login uses `minOnly` (just non-empty + min 6). Register uses full set.
 */
export const passwordRules = (pw, mode = 'strong') => {
  const rules = [
    { key: 'len', label: 'At least 8 characters', ok: pw.length >= 8 },
    { key: 'letter', label: 'A letter', ok: /[a-zA-Z]/.test(pw) },
    { key: 'digit', label: 'A digit', ok: /\d/.test(pw) },
    { key: 'special', label: 'A symbol (!@#$…)', ok: /[^a-zA-Z0-9]/.test(pw) },
  ];
  if (mode === 'login') {
    return [
      { key: 'notEmpty', label: 'Password required', ok: pw.length > 0 },
      { key: 'min', label: 'At least 6 characters', ok: pw.length >= 6 },
    ];
  }
  return rules;
};

export const isPasswordStrong = (pw) => passwordRules(pw, 'strong').every((r) => r.ok);
export const isPasswordValidForLogin = (pw) => passwordRules(pw, 'login').every((r) => r.ok);

export function PasswordRules({ pw, mode = 'strong', showUntouched = true }) {
  const rules = passwordRules(pw, mode);
  return (
    <div style={{ marginTop: 6 }}>
      {rules.map((r) => (
        <span key={r.key} className={`pw-rule ${pw.length === 0 ? (showUntouched ? '' : '') : (r.ok ? 'ok' : 'fail')}`}>
          <span style={{ fontSize: '0.7rem' }}>{r.ok ? '✓' : '•'}</span>
          {r.label}
        </span>
      ))}
    </div>
  );
}
