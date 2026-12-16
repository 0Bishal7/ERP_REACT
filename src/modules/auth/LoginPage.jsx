import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { changePassword } from "../../shared/auth/api.js";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const salesOrbitRef = useRef(null);
  const logisticsOrbitRef = useRef(null);
  const salesDotRef = useRef(null);
  const logisticsDotRef = useRef(null);
  const salesConnectorRef = useRef(null);
  const logisticsConnectorRef = useRef(null);
  const salesTrailRef = useRef(null);
  const logisticsTrailRef = useRef(null);

  useEffect(() => {
    let frameId;
    const startedAt = performance.now();
    const tau = Math.PI * 2;
    const updateOrbit = (now) => {
      const elapsed = (now - startedAt) / 1000;
      const orbits = [
        { card: salesOrbitRef, dot: salesDotRef, connector: salesConnectorRef, trail: salesTrailRef, radiusX: 155, radiusY: 52, period: 10, offset: 0 },
        { card: logisticsOrbitRef, dot: logisticsDotRef, connector: logisticsConnectorRef, trail: logisticsTrailRef, radiusX: 230, radiusY: 76, period: 20, offset: Math.PI },
      ];
      orbits.forEach(({ card, dot, connector, trail, radiusX, radiusY, period, offset }) => {
        const angle = offset + (elapsed / period) * tau;
        const depth = Math.sin(angle);
        const x = Math.cos(angle) * radiusX;
        const y = depth * radiusY;
        const distanceFromCore = Math.hypot(x, y) || 1;
        const radialX = x / distanceFromCore;
        const radialY = y / distanceFromCore;
        const cardWidth = card.current?.offsetWidth || 145;
        const cardHeight = card.current?.offsetHeight || 80;
        const cardX = x + radialX * (cardWidth / 2 + 26);
        const cardY = y + radialY * 22;
        const tetherLength = Math.hypot(cardX - x, cardY - y) || 1;
        const tetherX = (cardX - x) / tetherLength;
        const tetherY = (cardY - y) / tetherLength;
        const edgeDistance = Math.min(
          Math.abs(tetherX) > 0 ? (cardWidth / 2) / Math.abs(tetherX) : Infinity,
          Math.abs(tetherY) > 0 ? (cardHeight / 2) / Math.abs(tetherY) : Infinity,
        );
        const cardEdgeX = cardX - tetherX * edgeDistance;
        const cardEdgeY = cardY - tetherY * edgeDistance;
        const scale = depth > 0 ? 1.04 : 0.88;
        if (card.current) {
          card.current.style.transformOrigin = "center center";
          card.current.style.transform = `translate3d(${cardX.toFixed(2)}px, ${cardY.toFixed(2)}px, 0) scale(${scale})`;
          card.current.style.zIndex = depth > 0 ? "30" : "10";
          card.current.style.opacity = depth > 0 ? "1" : "0.92";
        }
        if (dot.current) {
          dot.current.setAttribute("cx", (260 + x).toFixed(2));
          dot.current.setAttribute("cy", (110 + y).toFixed(2));
        }
        if (connector.current) {
          connector.current.setAttribute("x1", (260 + x).toFixed(2));
          connector.current.setAttribute("y1", (110 + y).toFixed(2));
          connector.current.setAttribute("x2", (260 + cardEdgeX).toFixed(2));
          connector.current.setAttribute("y2", (110 + cardEdgeY).toFixed(2));
        }
        if (trail.current) {
          trail.current.style.strokeDashoffset = `${(-angle * radiusX * 0.55).toFixed(2)}`;
        }
      });
      frameId = requestAnimationFrame(updateOrbit);
    };
    frameId = requestAnimationFrame(updateOrbit);
    return () => cancelAnimationFrame(frameId);
  }, []);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try { await login(email, password); navigate("/", { replace: true }); }
    catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-page"><section className="auth-showcase">
    <div className="showcase-brand"><span className="brand-mark">E</span><span>ERP WORKSPACE</span></div>
    <div className="showcase-copy"><p className="showcase-eyebrow">ONE WORKSPACE. EVERY OPERATION.</p><h2>Unified operations,<br />simplified for enterprise.</h2><p>Bring your teams, workflows, and business intelligence together in one secure command center.</p></div>
    <div className="robot-stage" aria-hidden="true"><div className="module-glow" /><svg className="orbit-rings" viewBox="0 0 520 220" role="presentation"><ellipse className="orbit-ring orbit-ring-sales" cx="260" cy="110" rx="155" ry="52" /><ellipse ref={salesTrailRef} className="orbit-trail orbit-trail-sales" cx="260" cy="110" rx="155" ry="52" /><ellipse className="orbit-ring orbit-ring-logistics" cx="260" cy="110" rx="230" ry="76" /><ellipse ref={logisticsTrailRef} className="orbit-trail orbit-trail-logistics" cx="260" cy="110" rx="230" ry="76" /><line ref={salesConnectorRef} className="orbit-connector orbit-connector-sales" x1="260" y1="110" x2="260" y2="110" /><line ref={logisticsConnectorRef} className="orbit-connector orbit-connector-logistics" x1="260" y1="110" x2="260" y2="110" /><circle ref={salesDotRef} className="orbit-dot orbit-dot-sales" cx="260" cy="110" r="5" /><circle ref={logisticsDotRef} className="orbit-dot orbit-dot-logistics" cx="260" cy="110" r="6" /></svg><div className="module-orb"><span>ERP</span><small>CORE</small></div><div ref={salesOrbitRef} className="module-popup module-popup-sales"><strong>Sales</strong><small><i />Pipeline active</small><b>+24.8%</b></div><div ref={logisticsOrbitRef} className="module-popup module-popup-logistics"><strong>Logistics</strong><small><i />12 shipments on route</small><b>98.6%</b></div></div>
    <p className="trust-bar">256-bit SSL Encrypted <b>•</b> SSO Ready <b>•</b> 99.99% Uptime</p>
  </section><section className="login-card">
    <div className="login-content"><span className="secure-pill">SECURE PORTAL</span><h1>Welcome back</h1>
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
