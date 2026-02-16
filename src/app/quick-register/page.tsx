"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleCheck,
  Info,
  Moon,
  Phone,
  Sparkles,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { setLoggedIn } from "@/lib/api";
import { useRouter, useSearchParams } from "next/navigation";

type Theme = "light" | "dark";
type ValidationState = "idle" | "valid" | "invalid";

const THEME_KEY = "theme-preference";

function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function formatSriLankaMobile(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export default function QuickRegisterPage() {
  return (
    <Suspense fallback={null}>
      <QuickRegisterPageContent />
    </Suspense>
  );
}

function QuickRegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const embedded = searchParams?.get("embedded") === "1";
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  const [mobileRaw, setMobileRaw] = useState("");
  const [mobileDisplay, setMobileDisplay] = useState("");
  const [validation, setValidation] = useState<ValidationState>("idle");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const [otpOpen, setOtpOpen] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(6).fill(""));
  const [otpError, setOtpError] = useState("");
  const [otpTimer, setOtpTimer] = useState(59);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const otpRefs = useRef<HTMLInputElement[]>([]);
  const debounceRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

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
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 200);
    return () => window.clearTimeout(id);
  }, []);

  const isValidMobile = useMemo(() => mobileRaw.length === 10, [mobileRaw]);

  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      if (!mobileRaw) {
        setValidation("idle");
        setError("");
        return;
      }
      if (mobileRaw.length < 10) {
        setValidation("invalid");
        setError("Please enter a complete mobile number");
        return;
      }
      setValidation("valid");
      setError("");
    }, 500);
  }, [mobileRaw]);

  useEffect(() => {
    if (!otpOpen) return;
    const id = window.setTimeout(() => {
      setOtpDigits(Array(6).fill(""));
      setOtpError("");
      setOtpVerified(false);
      setOtpVerifying(false);
      setOtpTimer(59);
      setOtpSent(true);
      otpRefs.current[0]?.focus();
    }, 0);
    return () => window.clearTimeout(id);
  }, [otpOpen]);

  useEffect(() => {
    if (!otpOpen) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setOtpTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [otpOpen]);

  useEffect(() => {
    if (!otpOpen) return;
    const code = otpDigits.join("");
    if (code.length === 6 && !otpVerifying) {
      let verifyId: number | null = null;
      const startId = window.setTimeout(() => {
        setOtpVerifying(true);
        setOtpError("");
        verifyId = window.setTimeout(() => {
          if (code !== "123456") {
            setOtpError("Invalid code. Please try again.");
            setOtpVerifying(false);
            setOtpDigits(Array(6).fill(""));
            otpRefs.current[0]?.focus();
            return;
          }
          setOtpVerified(true);
          setLoggedIn(true);
          setOtpVerifying(false);
          window.setTimeout(() => {
            if (embedded && typeof window !== "undefined") {
              window.parent?.postMessage({ type: "auth-success" }, "*");
              return;
            }
            router.push("/landing");
          }, 400);
        }, 900);
      }, 0);
      return () => {
        window.clearTimeout(startId);
        if (verifyId) window.clearTimeout(verifyId);
      };
    }
  }, [otpDigits, otpOpen, otpVerifying, router]);

  const handleMobileChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 10);
    setMobileRaw(digits);
    setMobileDisplay(formatSriLankaMobile(digits));
    if (!digits) {
      setValidation("idle");
      setError("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidMobile) {
      setValidation("invalid");
      setError("Please enter a complete mobile number");
      setShake(true);
      setTimeout(() => setShake(false), 300);
      return;
    }
    setLoading(true);
    setError("");
    const id = window.setTimeout(() => {
      if (mobileRaw === "0000000000") {
        setError("Connection failed. Please try again.");
        setLoading(false);
        setShake(true);
        setTimeout(() => setShake(false), 300);
        return;
      }
      setLoading(false);
      setOtpOpen(true);
    }, 900);
    return () => window.clearTimeout(id);
  };

  const handleResend = () => {
    if (otpTimer > 0) return;
    setOtpTimer(59);
    setOtpError("");
    setOtpSent(true);
  };

  const handleOtpChange = (idx: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otpDigits];
    next[idx] = value;
    setOtpDigits(next);
    if (value && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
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
          {/* <div className="badge-pill bg-center">
            <Sparkles size={14} />
            QUICK START
          </div> */}
          <h1>Quick Register</h1>
          <p className="subtitle">Get started in seconds</p>

          <form onSubmit={handleSubmit} className="form" noValidate>
            <label htmlFor="mobile">Mobile Number</label>
            <div className={`input-wrap ${validation}`}>
              <span className="icon">
                <Phone size={18} />
              </span>
              <button type="button" className="country">
                🇱🇰 +94 <ChevronDown size={14} />
              </button>
              <input
                id="mobile"
                name="mobile"
                ref={inputRef}
                inputMode="numeric"
                autoComplete="tel"
                placeholder="Enter your mobile number"
                value={mobileDisplay}
                onChange={(e) => handleMobileChange(e.target.value)}
                aria-invalid={validation === "invalid"}
                aria-describedby="mobile-error"
              />
              {mobileRaw && (
                <button
                  type="button"
                  className="clear"
                  aria-label="Clear number"
                  onClick={() => handleMobileChange("")}
                >
                  <X size={16} />
                </button>
              )}
              {validation === "valid" && (
                <span className="status success">
                  <Check size={16} />
                </span>
              )}
              {validation === "invalid" && (
                <span className="status error">
                  <X size={16} />
                </span>
              )}
            </div>
            {error && (
              <div id="mobile-error" className="error" role="alert">
                {error}
              </div>
            )}

            <div className="info-box">
              <Info size={18} />
              <p>
                You&apos;ll receive an OTP to verify your number. Complete your profile
                later to start bidding.
              </p>
            </div>

            <button
              type="submit"
              className="submit"
              disabled={!isValidMobile || loading}
            >
              {loading ? (
                <span className="spinner with-text">
                  <span />
                  Sending OTP...
                </span>
              ) : (
                <>
                  Quick Register &amp; Get OTP
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <div className="divider">
              <span>OR</span>
            </div>

            <div className="alt-links">
              <a
                className="alt-link"
                href={embedded ? "/signup?embedded=1" : "/signup"}
              >
                <UserPlus size={16} />
                Complete Registration Instead
              </a>
              <a
                className="alt-link muted"
                href={embedded ? "/login?embedded=1" : "/login"}
              >
                Already have an account? <span>Sign In</span>
              </a>
            </div>
          </form>
        </div>
      </main>

      {otpOpen && (
        <div className="otp-overlay" role="dialog" aria-modal="true">
          <div className="otp-card">
            <button
              className="otp-close"
              aria-label="Close"
              onClick={() => setOtpOpen(false)}
              type="button"
            >
              <X size={16} />
            </button>
            <div className={`otp-icon ${otpSent ? "sent" : ""}`}>
              <CircleCheck size={22} />
            </div>
            <h2>OTP Sent!</h2>
            <p>
              We&apos;ve sent a verification code to +94{" "}
              {formatSriLankaMobile(mobileRaw)}
            </p>
            <div className={`otp-inputs ${otpError ? "shake" : ""}`}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    if (el) otpRefs.current[idx] = el;
                  }}
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  aria-label={`OTP digit ${idx + 1}`}
                />
              ))}
            </div>
            {otpError && <div className="error otp-error">{otpError}</div>}
            {otpVerified && (
              <div className="success-banner">
                Account verified. Redirecting to dashboard...
              </div>
            )}
            <div className="otp-meta">
              <span>
                Resend OTP in 0:{String(otpTimer).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="resend"
                onClick={handleResend}
                disabled={otpTimer > 0}
              >
                Resend OTP
              </button>
            </div>
            <button
              className="verify"
              type="button"
              disabled={otpDigits.join("").length < 6 || otpVerifying}
            >
              {otpVerifying ? "Verifying..." : "Verify & Continue"}
            </button>
          </div>
        </div>
      )}

      <style jsx global>{`
        :root {
          --bg: #f8fafc;
          --card: #ffffff;
          --text: #0f172a;
          --muted: #64748b;
          --border: #e2e8f0;
          --primary: #14b8a6;
          --primary-strong: #0d9488;
          --info-bg: #ecfdf5;
          --info-border: #10b981;
          --shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          --shadow-strong: 0 12px 28px rgba(15, 23, 42, 0.12);
          --danger: #ef4444;
          --success: #10b981;
          --nav-bg: #ffffff;
        }

        [data-theme="dark"] {
          --bg: #0f172a;
          --card: #1e293b;
          --text: #f8fafc;
          --muted: #94a3b8;
          --border: #334155;
          --primary: #14b8a6;
          --primary-strong: #0d9488;
          --info-bg: #064e3b;
          --info-border: #10b981;
          --shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
          --shadow-strong: 0 20px 40px rgba(0, 0, 0, 0.45);
          --nav-bg: #0f172a;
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

        .page {
          min-height: 100vh;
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
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 96px 20px 40px;
          position: relative;
          z-index: 1;
        }

        .card {
          width: 100%;
          max-width: 480px;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 48px;
          box-shadow: var(--shadow-strong);
          position: relative;
          overflow: hidden;
          animation: fadeInUp 0.4s ease;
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

        .badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 999px;
          background: rgba(20, 184, 166, 0.12);
          color: var(--primary);
          font-weight: 700;
          font-size: 12px;
          margin: 0 auto 16px;
          justify-content: center;
          align-self: center;
        }

        .card-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 14px;
        }

        .floating-toggle {
          position: fixed;
          top: 20px;
          right: 20px;
          width: 40px;
          height: 40px;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: var(--card);
          color: var(--text);
          display: grid;
          place-items: center;
          transition: transform 0.3s ease, background 0.3s ease;
          z-index: 5;
        }

        .floating-toggle.mounted {
          transform: rotate(360deg);
        }

        h1 {
          margin: 0;
          text-align: center;
          font-size: 32px;
          font-weight: 800;
        }

        .subtitle {
          text-align: center;
          color: var(--muted);
          margin: 8px 0 32px;
          font-size: 16px;
        }

        .form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        label {
          font-size: 14px;
          font-weight: 600;
        }

        .input-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          height: 56px;
          padding: 0 12px;
          border-radius: 8px;
          border: 1px solid var(--border);
          background: var(--card);
          transition: all 0.2s ease;
          width: 100%;
        }

        .input-wrap:focus-within {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.2);
        }

        .input-wrap.valid {
          border-color: var(--success);
        }

        .input-wrap.invalid {
          border-color: var(--danger);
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
          padding-right: 12px;
          border-right: 1px solid var(--border);
          font-weight: 600;
        }

        input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: var(--text);
          font-size: 16px;
        }

        .clear {
          border: none;
          background: transparent;
          color: var(--muted);
        }

        .status {
          margin-left: 4px;
          display: grid;
          place-items: center;
        }

        .status.success {
          color: var(--success);
        }

        .status.error {
          color: var(--danger);
        }

        .error {
          font-size: 12px;
          color: var(--danger);
        }

        .info-box {
          margin-top: 8px;
          border-radius: 12px;
          padding: 16px 20px;
          border: 2px solid var(--info-border);
          background: var(--info-bg);
          display: flex;
          gap: 12px;
          align-items: flex-start;
          color: var(--text);
          font-size: 14px;
          line-height: 1.6;
        }

        .submit {
          margin-top: 16px;
          height: 56px;
          border-radius: 8px;
          border: none;
          background: linear-gradient(135deg, var(--primary), var(--primary-strong));
          color: #fff;
          font-size: 16px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .submit:hover:enabled {
          transform: scale(1.02);
          box-shadow: 0 10px 24px rgba(13, 148, 136, 0.25);
        }

        .submit:hover:enabled svg {
          transform: translateX(4px);
          transition: transform 0.2s ease;
        }

        .submit:active:enabled {
          transform: scale(0.98);
        }

        .submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background: #94a3b8;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.4);
          border-top-color: #fff;
          border-radius: 999px;
          animation: spin 0.8s linear infinite;
        }

        .spinner.with-text {
          display: inline-flex;
          align-items: center;
          gap: 10px;
        }

        .spinner.with-text span {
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
          margin: 32px 0;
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

        .alt-links {
          display: flex;
          flex-direction: column;
          gap: 12px;
          align-items: center;
        }

        .alt-link {
          color: var(--primary);
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .alt-link:hover {
          text-decoration: underline;
        }

        .alt-link.muted {
          color: var(--muted);
        }

        .alt-link.muted span {
          color: var(--primary);
          font-weight: 700;
        }

        .shake {
          animation: shake 0.3s ease;
        }

        .otp-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.65);
          display: grid;
          place-items: center;
          z-index: 50;
        }

        .otp-card {
          width: 100%;
          max-width: 420px;
          background: var(--card);
          border-radius: 16px;
          padding: 40px;
          position: relative;
          animation: slideUp 0.3s ease-out;
        }

        .otp-close {
          position: absolute;
          top: 16px;
          right: 16px;
          border: none;
          background: transparent;
          color: var(--muted);
        }

        .otp-icon {
          width: 48px;
          height: 48px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          background: rgba(20, 184, 166, 0.12);
          color: var(--primary);
          margin: 0 auto 12px;
          animation: pulse 0.6s ease;
        }

        .otp-icon.sent {
          background: rgba(20, 184, 166, 0.2);
        }

        .otp-card h2 {
          margin: 0;
          text-align: center;
        }

        .otp-card p {
          text-align: center;
          color: var(--muted);
          font-size: 14px;
          margin-bottom: 20px;
        }

        .otp-inputs {
          display: flex;
          justify-content: center;
          gap: 10px;
        }

        .otp-inputs input {
          width: 48px;
          height: 56px;
          text-align: center;
          font-size: 24px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--card);
        }

        .otp-inputs input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.2);
          outline: none;
        }

        .otp-error {
          text-align: center;
          margin-top: 10px;
        }

        .otp-meta {
          margin-top: 16px;
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          color: var(--muted);
        }

        .resend {
          border: none;
          background: transparent;
          color: var(--primary);
          font-weight: 600;
        }

        .resend:disabled {
          color: var(--muted);
        }

        .verify {
          width: 100%;
          height: 48px;
          margin-top: 18px;
          border-radius: 10px;
          border: none;
          background: var(--primary);
          color: #fff;
          font-weight: 700;
        }

        .success-banner {
          margin-top: 12px;
          padding: 10px 12px;
          border-radius: 10px;
          background: rgba(16, 185, 129, 0.12);
          color: var(--success);
          font-size: 13px;
          text-align: center;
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
          30% {
            transform: translateX(-6px);
          }
          60% {
            transform: translateX(6px);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0% {
            transform: scale(0.9);
            opacity: 0.7;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @media (max-width: 768px) {
          .card {
            padding: 32px;
            max-width: calc(100% - 32px);
          }
        }
      `}</style>
    </div>
  );
}
