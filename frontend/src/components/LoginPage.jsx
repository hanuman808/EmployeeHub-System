import React, { useState } from 'react';
import {
    Briefcase,
    Eye,
    EyeOff,
    LogIn,
    AlertCircle,
    Info,
    Users,
    CalendarCheck,
    ShieldCheck,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const FEATURES = [
    {
        icon: Users,
        title: 'One place for your people',
        text: 'Employee records, departments and roles, always up to date.',
    },
    {
        icon: CalendarCheck,
        title: 'Attendance and leave, simplified',
        text: 'Check in, apply for leave and get approvals without paperwork.',
    },
    {
        icon: ShieldCheck,
        title: 'Access that fits the job',
        text: 'Role-based permissions keep every screen to the right people.',
    },
];

export const LoginPage = () => {
    const { login, notice } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [capsOn, setCapsOn] = useState(false);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (submitting) return;

        const normalizedEmail = email.trim();

        if (!normalizedEmail || !password) {
            setError('Enter your email and password.');
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {
            setError('Enter a valid email address.');
            return;
        }

        setError('');
        setSubmitting(true);

        try {
            await login(normalizedEmail, password);

            // AuthContext updates the user.
            // The authentication gate will display the dashboard.
        } catch (err) {
            const fieldErrors = err?.fieldErrors;

            const firstFieldError =
                fieldErrors && typeof fieldErrors === 'object'
                    ? Object.values(fieldErrors).find(
                        (message) => typeof message === 'string' && message.trim()
                    )
                    : null;

            setError(
                firstFieldError ||
                err?.message ||
                'Login failed. Please check your credentials and try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <style>{CSS}</style>

            <div className="lg-page">
                {/* ---------------- Brand panel ---------------- */}
                <aside className="lg-brand">
                    <div className="lg-brand-inner">
                        <div className="lg-logo-row">
                            <div className="lg-logo">
                                <Briefcase size={22} />
                            </div>
                            <div className="lg-logo-text">
                                EmployeeHub <span>PRO</span>
                            </div>
                        </div>

                        <h1 className="lg-tagline">
                            Everything about your people, in one place.
                        </h1>
                        <p className="lg-tagline-sub">
                            A modern workspace for HR teams and employees.
                        </p>

                        <ul className="lg-features">
                            {FEATURES.map(({ icon: Icon, title, text }) => (
                                <li key={title}>
                                    <span className="lg-feature-icon">
                                        <Icon size={18} />
                                    </span>
                                    <span>
                                        <strong>{title}</strong>
                                        <small>{text}</small>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>

                {/* ---------------- Form panel ---------------- */}
                <main className="lg-main">
                    <div className="lg-form-wrap">
                        <div className="lg-mobile-logo">
                            <div className="lg-logo">
                                <Briefcase size={20} />
                            </div>
                            <div className="lg-logo-text dark">
                                EmployeeHub <span>PRO</span>
                            </div>
                        </div>

                        <h2 className="lg-title">Welcome back</h2>
                        <p className="lg-sub">Sign in to your EmployeeHub account.</p>

                        {notice && (
                            <div className="lg-banner lg-info" role="status">
                                <Info size={16} />
                                <span>{notice}</span>
                            </div>
                        )}

                        {error && (
                            <div className="lg-banner lg-error" role="alert">
                                <AlertCircle size={16} />
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate>
                            <label className="lg-label" htmlFor="login-email">
                                Email
                            </label>
                            <input
                                id="login-email"
                                type="email"
                                className="lg-input"
                                placeholder="you@company.com"
                                autoComplete="username"
                                autoFocus
                                required
                                disabled={submitting}
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (error) setError('');
                                }}
                            />

                            <label
                                className="lg-label"
                                htmlFor="login-password"
                                style={{ marginTop: 18 }}
                            >
                                Password
                            </label>
                            <div className="lg-password">
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    className="lg-input"
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    disabled={submitting}
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (error) setError('');
                                    }}
                                    onKeyUp={(e) =>
                                        setCapsOn(e.getModifierState('CapsLock'))
                                    }
                                    onBlur={() => setCapsOn(false)}
                                />
                                <button
                                    type="button"
                                    className="lg-eye"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={
                                        showPassword ? 'Hide password' : 'Show password'
                                    }
                                    disabled={submitting}
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>

                            {capsOn && (
                                <div className="lg-caps">Caps Lock is on</div>
                            )}

                            <button
                                type="submit"
                                className="lg-submit"
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <span className="lg-spinner" aria-hidden="true" />
                                ) : (
                                    <LogIn size={17} />
                                )}
                                <span>{submitting ? 'Signing in…' : 'Sign in'}</span>
                            </button>
                        </form>


                    </div>

                    <footer className="lg-footer">
                        © {new Date().getFullYear()} EmployeeHub. All rights reserved.
                    </footer>
                </main>
            </div>
        </>
    );
};

export default LoginPage;

const CSS = `
.lg-page {
    --lg-accent: #4f46e5;
    --lg-accent-dark: #4338ca;
    --lg-surface: var(--bg-card, #ffffff);
    --lg-line: var(--border, #e2e5ee);
    --lg-text: var(--text-primary, #111827);
    --lg-sub: var(--text-secondary, #6b7280);
    min-height: 100vh;
    display: grid;
    grid-template-columns: minmax(380px, 46%) 1fr;
    background: var(--lg-surface);
    color: var(--lg-text);
}

/* Brand panel */
.lg-brand {
    position: relative;
    display: flex;
    align-items: center;
    padding: 48px;
    color: #fff;
    background:
        radial-gradient(circle at 15% 10%, rgba(139, 92, 246, 0.55), transparent 45%),
        radial-gradient(circle at 85% 90%, rgba(79, 70, 229, 0.6), transparent 50%),
        linear-gradient(160deg, #1e1b4b 0%, #312e81 55%, #3730a3 100%);
    overflow: hidden;
}
.lg-brand::after {
    content: "";
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px);
    background-size: 22px 22px;
    pointer-events: none;
}
.lg-brand-inner { position: relative; z-index: 1; max-width: 460px; }

.lg-logo-row { display: flex; align-items: center; gap: 12px; margin-bottom: 44px; }
.lg-logo {
    width: 42px; height: 42px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    color: #fff;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    box-shadow: 0 6px 18px rgba(99, 102, 241, 0.45);
}
.lg-logo-text { font-size: 1.15rem; font-weight: 750; letter-spacing: -0.3px; }
.lg-logo-text span { font-size: 0.7em; font-weight: 500; opacity: 0.65; }
.lg-logo-text.dark { color: var(--lg-text); }

.lg-tagline { margin: 0 0 12px; font-size: 2.1rem; line-height: 1.2; font-weight: 750; letter-spacing: -0.8px; }
.lg-tagline-sub { margin: 0 0 40px; font-size: 1rem; color: rgba(255,255,255,0.72); }

.lg-features { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 20px; }
.lg-features li { display: flex; align-items: flex-start; gap: 14px; }
.lg-feature-icon {
    width: 38px; height: 38px; min-width: 38px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    background: rgba(255,255,255,0.12);
    border: 1px solid rgba(255,255,255,0.16);
}
.lg-features strong { display: block; font-size: 0.95rem; font-weight: 650; margin-bottom: 2px; }
.lg-features small { display: block; font-size: 0.84rem; line-height: 1.45; color: rgba(255,255,255,0.7); }

/* Form panel */
.lg-main { display: flex; flex-direction: column; justify-content: space-between; padding: 32px; }
.lg-form-wrap { width: 100%; max-width: 400px; margin: auto; padding: 24px 0; }
.lg-mobile-logo { display: none; align-items: center; gap: 12px; margin-bottom: 28px; }

.lg-title { margin: 0 0 6px; font-size: 1.7rem; font-weight: 750; letter-spacing: -0.5px; }
.lg-sub { margin: 0 0 26px; color: var(--lg-sub); font-size: 0.95rem; }

.lg-banner {
    display: flex; align-items: flex-start; gap: 9px;
    padding: 11px 14px; margin-bottom: 18px;
    border-radius: 10px; font-size: 0.86rem; line-height: 1.4;
}
.lg-banner svg { margin-top: 1px; min-width: 16px; }
.lg-error { background: rgba(239, 68, 68, 0.1); color: #dc2626; border: 1px solid rgba(239, 68, 68, 0.3); }
.lg-info { background: rgba(79, 70, 229, 0.08); color: var(--lg-accent); border: 1px solid rgba(79, 70, 229, 0.22); }

.lg-label { display: block; margin-bottom: 7px; font-size: 0.82rem; font-weight: 600; color: var(--lg-text); }
.lg-input {
    width: 100%; box-sizing: border-box;
    height: 46px; padding: 0 14px;
    border: 1px solid var(--lg-line); border-radius: 10px;
    background: transparent; color: var(--lg-text);
    font-size: 0.95rem; font-family: inherit;
    transition: border-color 0.15s, box-shadow 0.15s;
}
.lg-input::placeholder { color: var(--lg-sub); opacity: 0.7; }
.lg-input:focus { outline: none; border-color: var(--lg-accent); box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.14); }
.lg-input:disabled { opacity: 0.6; cursor: not-allowed; }

.lg-password { position: relative; }
.lg-password .lg-input { padding-right: 46px; }
.lg-eye {
    position: absolute; top: 0; right: 0; height: 46px; width: 46px;
    display: flex; align-items: center; justify-content: center;
    border: none; background: transparent; color: var(--lg-sub); cursor: pointer; border-radius: 10px;
}
.lg-eye:hover { color: var(--lg-text); }

.lg-caps { margin-top: 8px; font-size: 0.8rem; color: #d97706; }

.lg-submit {
    width: 100%; height: 48px; margin-top: 24px;
    display: inline-flex; align-items: center; justify-content: center; gap: 9px;
    border: none; border-radius: 10px;
    background: linear-gradient(135deg, var(--lg-accent), var(--lg-accent-dark));
    color: #fff; font-size: 0.97rem; font-weight: 650; font-family: inherit;
    cursor: pointer;
    box-shadow: 0 8px 20px rgba(79, 70, 229, 0.3);
    transition: transform 0.1s, box-shadow 0.15s, opacity 0.15s;
}
.lg-submit:not(:disabled):hover { box-shadow: 0 10px 24px rgba(79, 70, 229, 0.4); }
.lg-submit:not(:disabled):active { transform: translateY(1px); }
.lg-submit:disabled { opacity: 0.75; cursor: not-allowed; }

.lg-spinner {
    width: 17px; height: 17px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.35); border-top-color: #fff;
    animation: lg-spin 0.7s linear infinite;
}
@keyframes lg-spin { to { transform: rotate(360deg); } }

.lg-help { margin: 22px 0 0; text-align: center; font-size: 0.84rem; color: var(--lg-sub); }
.lg-footer { text-align: center; font-size: 0.78rem; color: var(--lg-sub); }

@media (max-width: 900px) {
    .lg-page { grid-template-columns: 1fr; }
    .lg-brand { display: none; }
    .lg-mobile-logo { display: flex; }
    .lg-main { padding: 24px 20px; }
}
`;