import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { changePassword } from "../../shared/auth/api.js";
import { OrbitIllustration } from "./OrbitIllustration.tsx";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try { await login(email, password); navigate("/", { replace: true }); }
    catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  }

  return <main className={`auth-page ${darkMode ? "auth-dark" : ""}`}><section className="auth-showcase">
    <div className="showcase-brand"><span className="brand-mark">E</span><span>ERP WORKSPACE</span></div>
    <div className="showcase-copy"><p className="showcase-eyebrow">ONE WORKSPACE. EVERY OPERATION.</p><h2>Unified operations,<br />simplified for enterprise.</h2><p>Bring your teams, workflows, and business intelligence together in one secure command center.</p></div>
    <OrbitIllustration />
    <p className="trust-bar">256-bit SSL Encrypted <b>•</b> SSO Ready <b>•</b> 99.99% Uptime</p>
  </section><section className="login-card">
    <div className="login-content"><button className="theme-toggle" type="button" aria-pressed={darkMode} onClick={() => setDarkMode((value) => !value)}>{darkMode ? "☀ Light mode" : "☾ Dark mode"}</button><span className="secure-pill">SECURE PORTAL</span><h1>Welcome back</h1>
    <p className="muted">Sign in with your company account to continue.</p>
    <form onSubmit={submit}>
      <label>Email address<div className="input-with-icon"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 6 9 7 9-7" /><rect x="3" y="5" width="18" height="14" rx="2" /></svg><input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></div></label>
      <label><span className="label-row">Password <a href="#forgot-password" onClick={(e) => e.preventDefault()}>Forgot password?</a></span><div className="input-with-icon"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg><input type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /><button className="password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-9.5-5Z" /><circle cx="12" cy="12" r="2.5" /></svg></button></div></label>
      <label className="remember-row"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Remember me</label>
      {error && <p className="notice error" role="alert">{error}</p>}
      <button className="primary full" disabled={busy}>{busy ? <><span className="spinner" />Signing in…</> : <>Sign in <span className="button-arrow">→</span></>}</button>
    </form><div className="auth-divider"><span>Or continue with</span></div><button className="sso-button" type="button" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#f25022" d="M2 2h9.5v9.5H2z" /><path fill="#7fba00" d="M12.5 2H22v9.5h-9.5z" /><path fill="#00a4ef" d="M2 12.5h9.5V22H2z" /><path fill="#ffb900" d="M12.5 12.5H22V22h-9.5z" /></svg>Continue with Microsoft Entra ID</button><div className="auth-footer"><span className="status-pill connected"><i />System Online <b>•</b> API v1</span><p>Need access? Contact IT</p></div></div>
  </section></main>;
}

export function ChangePasswordPage() {
  const { session, restoreSession } = useAuth();
  const navigate = useNavigate();
  const [current, setCurrent] = useState(""); const [next, setNext] = useState("");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await changePassword(session.csrf_token, current, next);
      await restoreSession();
      navigate("/", { replace: true });
    } catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><section className="login-card"><div className="login-content">
    <p className="eyebrow">ACCOUNT SECURITY</p><h1>Change your password</h1>
    <p className="muted">Your account requires a new password before you continue.</p>
    <form onSubmit={submit}>
      <label>Current password<input type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} /></label>
      <label>New password<input type="password" autoComplete="new-password" minLength="10" required value={next} onChange={(e) => setNext(e.target.value)} /></label>
      {error && <p className="notice error" role="alert">{error}</p>}
      <button className="primary full" disabled={busy}>{busy ? "Saving…" : "Update password"}</button>
    </form></div>
  </section></main>;
}
