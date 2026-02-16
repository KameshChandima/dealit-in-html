"use client";

import { ChevronDown, Eye, EyeOff, Lock, Moon, Phone, Sun } from "lucide-react";
import { setLoggedIn } from "@/lib/api";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark";

const THEME_KEY = "theme-preference";
const REMEMBER_KEY = "remembered-mobile";
const DEMO_ACCOUNTS = [
  { mobile: "0712345678", password: "Dealit@123" },
  { mobile: "0778889900", password: "Auction@456" },
  { mobile: "0761122334", password: "Premium@789" },
];

function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  );
}

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const embedded = searchParams?.get("embedded") === "1";
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [touched, setTouched] = useState({ mobile: false, password: false });

  useEffect(() => {
    const saved = typeof window !== "undefined" && localStorage.getItem(THEME_KEY);
    const initial = (saved as Theme | null) ?? getSystemTheme();
    document.documentElement.dataset.theme = initial;
    const id = window.setTimeout(() => {
      setTheme(initial);
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme, mounted]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const remembered = localStorage.getItem(REMEMBER_KEY);
    if (remembered) {
      const id = window.setTimeout(() => {
        setMobile(remembered);
        setRemember(true);
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  const mobileError = useMemo(() => {
    if (!touched.mobile) return "";
    const digits = mobile.replace(/\D/g, "");
    if (digits.length !== 10) return "Please enter a valid mobile number";
    return "";
  }, [mobile, touched.mobile]);

  const passwordError = useMemo(() => {
    if (!touched.password) return "";
    if (password.length < 8) return "Password must be at least 8 characters";
    return "";
  }, [password, touched.password]);

  const formValid = useMemo(() => {
    const digits = mobile.replace(/\D/g, "");
    return digits.length === 10 && password.length >= 8;
  }, [mobile, password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ mobile: true, password: true });

    if (!formValid) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }

    const normalizedMobile = mobile.replace(/\D/g, "");
    const match = DEMO_ACCOUNTS.some(
      (acct) =>
        acct.mobile === normalizedMobile && acct.password === password.trim(),
    );
    if (!match) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }

    if (remember) {
      localStorage.setItem(REMEMBER_KEY, mobile);
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setLoggedIn(true);
      if (embedded && typeof window !== "undefined") {
        window.parent?.postMessage({ type: "auth-success" }, "*");
        return;
      }
      router.push("/landing");
    }, 1200);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div className="page">
      <button
        className={`floating-toggle ${mounted ? "mounted" : ""}`}
        aria-label="Toggle theme"
        onClick={toggleTheme}
        type="button"
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <main className="content">
        <div className={`card ${shake ? "shake" : ""}`}>
          <div className="card-logo">
            <div className="logo-badge">D</div>
            <div className="logo-text">
              <div className="logo-title">DEAL IT</div>
              <div className="logo-sub">PREMIUM AUCTIONS</div>
            </div>
          </div>
          <h1>Welcome Back</h1>
          <p className="subtitle">Sign in to continue bidding</p>

          <form onSubmit={handleSubmit} className="form">
            <div className="field">
              <label htmlFor="mobile">Mobile Number</label>
              <div
                className={`input-wrap ${
                  mobileError ? "invalid" : mobile && !mobileError ? "valid" : ""
                }`}
              >
                <span className="icon">
                  <Phone size={16} />
                </span>
                <button type="button" className="country">
                  +94 <ChevronDown size={14} />
                </button>
                <input
                  id="mobile"
                  name="mobile"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="Enter your mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, mobile: true }))}
                  aria-invalid={!!mobileError}
                  aria-describedby="mobile-error"
                />
              </div>
              {mobileError && (
                <div id="mobile-error" className="error">
                  <span className="dot" /> {mobileError}
                </div>
              )}
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <div
                className={`input-wrap ${
                  passwordError
                    ? "invalid"
                    : password && !passwordError
                    ? "valid"
                    : ""
                }`}
              >
                <span className="icon">
                  <Lock size={16} />
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  aria-invalid={!!passwordError}
                  aria-describedby="password-error"
                />
                <button
                  type="button"
                  className="eye"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwordError && (
                <div id="password-error" className="error">
                  <span className="dot" /> {passwordError}
                </div>
              )}
            </div>

            <div className="row">
              <label className="remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span className="checkbox" />
                Remember me
              </label>
              <a className="link" href="/forgot-password">
                Forgot Password?
              </a>
            </div>

            <button
              className="submit"
              type="submit"
              disabled={!formValid || loading}
            >
              {loading ? <span className="spinner" /> : "Sign In"}
            </button>

            <div className="divider">
              <span>OR</span>
            </div>

            <div className="signup">
              <span>Don&apos;t have an account?</span>
              <a href={embedded ? "/signup?embedded=1" : "/signup"}>Sign Up</a>
            </div>

            <div className="demo">
              <div className="demo-title">Temporary demo accounts</div>
              <ul>
                {DEMO_ACCOUNTS.map((acct) => (
                  <li key={acct.mobile}>
                    <span>{acct.mobile}</span>
                    <span>{acct.password}</span>
                  </li>
                ))}
              </ul>
            </div>
          </form>
        </div>
      </main>

      <style jsx global>{`
        :root {
          --bg: #f8fafc;
          --card: #ffffff;
          --border: #e2e8f0;
          --text: #0f172a;
          --muted: #64748b;
          --primary: #14b8a6;
          --primary-strong: #0d9488;
          --shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          --shadow-strong: 0 10px 30px rgba(15, 23, 42, 0.08);
          --nav-bg: #ffffff;
          --nav-border: rgba(15, 23, 42, 0.06);
          --input-bg: #ffffff;
          --input-border: #e2e8f0;
          --input-focus: rgba(20, 184, 166, 0.2);
          --danger: #ef4444;
          --success: #10b981;
        }

        [data-theme="dark"] {
          --bg: #020617;
          --card: #1f2937;
          --border: #334155;
          --text: #f8fafc;
          --muted: #94a3b8;
          --primary: #14b8a6;
          --primary-strong: #0d9488;
          --shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
          --shadow-strong: 0 20px 40px rgba(0, 0, 0, 0.45);
          --nav-bg: #0f172a;
          --nav-border: rgba(148, 163, 184, 0.15);
          --input-bg: #0f172a;
          --input-border: #334155;
          --input-focus: rgba(20, 184, 166, 0.25);
        }

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family: "Sora", "Space Grotesk", "Inter", sans-serif;
          background: var(--bg);
          color: var(--text);
          transition: background 0.3s ease, color 0.3s ease;
        }

        a {
          color: inherit;
          text-decoration: none;
        }

        .page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow-x: hidden;
        }

        .page::before {
          content: "";
          position: fixed;
          inset: 0;
          background-image: linear-gradient(
              rgba(148, 163, 184, 0.12) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(148, 163, 184, 0.12) 1px,
              transparent 1px
            );
          background-size: 80px 80px;
          opacity: 0.3;
          pointer-events: none;
        }

        .page::after {
          content: "";
          position: fixed;
          inset: -20% -10% auto;
          height: 60%;
          background: radial-gradient(
            circle at top,
            rgba(20, 184, 166, 0.12),
            transparent 60%
          );
          pointer-events: none;
        }

        .logo-badge {
          width: 40px;
          height: 40px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          font-weight: 800;
          background: var(--primary);
          color: #fff;
          box-shadow: var(--shadow);
        }

        .logo-text {
          display: flex;
          flex-direction: column;
          line-height: 1.1;
        }

        .logo-title {
          font-weight: 800;
          letter-spacing: 0.08em;
        }

        .logo-sub {
          font-size: 11px;
          color: var(--muted);
          letter-spacing: 0.2em;
        }

        .content {
          flex: 1;
          display: grid;
          place-items: center;
          padding: 96px 20px 40px;
          position: relative;
          z-index: 1;
        }

        .card {
          width: 100%;
          max-width: 440px;
          padding: 48px;
          border-radius: 16px;
          background: var(--card);
          border: 1px solid var(--border);
          box-shadow: var(--shadow-strong);
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }

        .card::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            135deg,
            rgba(20, 184, 166, 0.08),
            transparent 55%
          );
          pointer-events: none;
        }

        .card > * {
          position: relative;
          z-index: 1;
        }

        .card h1 {
          margin: 0;
          text-align: center;
          font-size: 32px;
          font-weight: 800;
        }

        .card-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 18px;
        }

        .floating-toggle {
          position: fixed;
          top: 20px;
          right: 20px;
          width: 40px;
          height: 40px;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: var(--input-bg);
          color: var(--text);
          display: grid;
          place-items: center;
          transition: transform 0.3s ease, background 0.3s ease;
          z-index: 5;
        }

        .floating-toggle.mounted {
          transform: rotate(360deg);
        }

        .subtitle {
          margin: 8px 0 32px;
          text-align: center;
          color: var(--muted);
          font-size: 14px;
        }

        .form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .field label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          font-size: 14px;
        }

        .input-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 48px;
          padding: 0 12px;
          border-radius: 8px;
          border: 1px solid var(--input-border);
          background: var(--input-bg);
          transition: all 0.2s ease;
        }

        .input-wrap:focus-within {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--input-focus);
        }

        .input-wrap.invalid {
          border-color: var(--danger);
        }

        .input-wrap.valid {
          border-color: var(--success);
        }

        .input-wrap input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: var(--text);
          font-size: 14px;
        }

        .icon {
          color: var(--muted);
        }

        .country {
          border: none;
          background: transparent;
          color: var(--muted);
          display: flex;
          align-items: center;
          gap: 4px;
          font-weight: 600;
        }

        .eye {
          border: none;
          background: transparent;
          color: var(--muted);
          display: grid;
          place-items: center;
          padding: 0;
        }

        .error {
          margin-top: 6px;
          font-size: 12px;
          color: var(--danger);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .error .dot {
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: var(--danger);
        }

        .row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin: 2px 0 6px;
        }

        .remember {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: var(--muted);
          cursor: pointer;
          position: relative;
        }

        .remember input {
          position: absolute;
          opacity: 0;
          pointer-events: none;
        }

        .checkbox {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 1.5px solid var(--border);
          display: grid;
          place-items: center;
          background: var(--input-bg);
          transition: all 0.2s ease;
        }

        .remember input:checked + .checkbox {
          background: var(--primary);
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--input-focus);
        }

        .remember input:checked + .checkbox::after {
          content: "";
          width: 6px;
          height: 10px;
          border: 2px solid #fff;
          border-top: 0;
          border-left: 0;
          transform: rotate(45deg);
        }

        .link {
          color: var(--primary);
          font-weight: 600;
          font-size: 14px;
        }

        .link:hover {
          color: var(--primary-strong);
        }

        .submit {
          height: 48px;
          border-radius: 8px;
          border: none;
          color: #fff;
          font-weight: 600;
          font-size: 16px;
          background: linear-gradient(135deg, var(--primary), var(--primary-strong));
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          display: grid;
          place-items: center;
        }

        .submit:hover:enabled {
          transform: scale(1.02);
          box-shadow: 0 8px 18px rgba(13, 148, 136, 0.25);
        }

        .submit:active:enabled {
          transform: scale(0.98);
        }

        .submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.4);
          border-top-color: #fff;
          border-radius: 999px;
          animation: spin 0.8s linear infinite;
        }

        .divider {
          position: relative;
          text-align: center;
          margin: 24px 0;
          color: var(--muted);
          font-size: 12px;
        }

        .divider::before,
        .divider::after {
          content: "";
          position: absolute;
          top: 50%;
          width: 45%;
          height: 1px;
          background: var(--border);
        }

        .divider::before {
          left: 0;
        }

        .divider::after {
          right: 0;
        }

        .divider span {
          padding: 0 8px;
          background: var(--card);
        }

        .signup {
          display: flex;
          gap: 6px;
          justify-content: center;
          color: var(--muted);
          font-size: 14px;
        }

        .signup a {
          color: var(--primary);
          font-weight: 700;
        }

        .signup a:hover {
          text-decoration: underline;
        }

        .demo {
          margin-top: 14px;
          border: 1px dashed var(--border);
          border-radius: 12px;
          padding: 12px;
          background: rgba(148, 163, 184, 0.08);
        }

        .demo-title {
          font-size: 12px;
          font-weight: 700;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 8px;
        }

        .demo ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: grid;
          gap: 6px;
        }

        .demo li {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          font-size: 12px;
          color: var(--text);
          background: rgba(20, 184, 166, 0.08);
          border-radius: 8px;
          padding: 6px 8px;
        }

        .shake {
          animation: shake 0.45s ease;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          20% {
            transform: translateX(-8px);
          }
          40% {
            transform: translateX(6px);
          }
          60% {
            transform: translateX(-4px);
          }
          80% {
            transform: translateX(3px);
          }
        }

        @media (max-width: 600px) {
          .card {
            padding: 32px 24px;
          }
        }
      `}</style>
    </div>
  );
}
