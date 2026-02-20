"use client";

import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Moon,
  Phone,
  Sun,
  User,
  X,
} from "lucide-react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { setLoggedIn } from "@/lib/api";
import { useRouter, useSearchParams } from "next/navigation";

type Theme = "light" | "dark";
type FieldState = "idle" | "valid" | "invalid" | "checking";

const THEME_KEY = "theme-preference";

const nameRegex = /^[a-zA-Z][a-zA-Z\s'-]+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupPageContent />
    </Suspense>
  );
}

function SignupPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const embedded = searchParams?.get("embedded") === "1";
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shake, setShake] = useState(false);

  const [touched, setTouched] = useState({
    firstName: false,
    lastName: false,
    mobile: false,
    email: false,
    address: false,
    password: false,
    confirmPassword: false,
    terms: false,
  });

  const [mobileStatus, setMobileStatus] = useState<FieldState>("idle");
  const [emailStatus, setEmailStatus] = useState<FieldState>("idle");

  const emailCheckRef = useRef<number | null>(null);
  const mobileCheckRef = useRef<number | null>(null);

  useEffect(() => {
    router.replace("/landing?auth=signup");
  }, [router]);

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

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const firstNameError = useMemo(() => {
    if (!touched.firstName) return "";
    if (firstName.trim().length < 2 || !nameRegex.test(firstName.trim())) {
      return "Please enter a valid name (letters only, min 2 characters)";
    }
    return "";
  }, [firstName, touched.firstName]);

  const lastNameError = useMemo(() => {
    if (!touched.lastName) return "";
    if (lastName.trim().length < 2 || !nameRegex.test(lastName.trim())) {
      return "Please enter a valid name (letters only, min 2 characters)";
    }
    return "";
  }, [lastName, touched.lastName]);

  const mobileError = useMemo(() => {
    if (!touched.mobile) return "";
    const digits = mobile.replace(/\D/g, "");
    if (digits.length !== 10) return "Please enter a valid 10-digit mobile number";
    return "";
  }, [mobile, touched.mobile]);

  const emailError = useMemo(() => {
    if (!touched.email) return "";
    if (!emailRegex.test(email.trim())) {
      return "Please enter a valid email address (e.g., user@example.com)";
    }
    return "";
  }, [email, touched.email]);

  const addressError = useMemo(() => {
    if (!touched.address) return "";
    if (address.trim().length < 10) return "Address must be at least 10 characters";
    return "";
  }, [address, touched.address]);

  const passwordRules = useMemo(() => {
    return {
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  const passwordScore = useMemo(() => {
    const rules = Object.values(passwordRules).filter(Boolean).length;
    return rules;
  }, [passwordRules]);

  const passwordError = useMemo(() => {
    if (!touched.password) return "";
    if (passwordScore < 5) return "Password does not meet all requirements";
    return "";
  }, [passwordScore, touched.password]);

  const confirmError = useMemo(() => {
    if (!touched.confirmPassword) return "";
    if (confirmPassword !== password || confirmPassword.length === 0) {
      return "Passwords do not match";
    }
    return "";
  }, [confirmPassword, password, touched.confirmPassword]);

  const termsError = useMemo(() => {
    if (!touched.terms) return "";
    if (!terms) return "You must accept the terms and conditions to continue";
    return "";
  }, [terms, touched.terms]);

  const formValid = useMemo(() => {
    const digits = mobile.replace(/\D/g, "");
    return (
      firstNameError === "" &&
      lastNameError === "" &&
      mobileError === "" &&
      emailError === "" &&
      addressError === "" &&
      passwordError === "" &&
      confirmError === "" &&
      terms &&
      digits.length === 10 &&
      emailRegex.test(email.trim()) &&
      passwordScore === 5
    );
  }, [
    firstNameError,
    lastNameError,
    mobileError,
    emailError,
    addressError,
    passwordError,
    confirmError,
    terms,
    mobile,
    email,
    passwordScore,
  ]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!mobile) {
        setMobileStatus("idle");
        return;
      }
      const digits = mobile.replace(/\D/g, "");
      if (digits.length !== 10) {
        setMobileStatus("invalid");
        return;
      }
      setMobileStatus("checking");
      if (mobileCheckRef.current) window.clearTimeout(mobileCheckRef.current);
      mobileCheckRef.current = window.setTimeout(() => {
        setMobileStatus("valid");
      }, 600);
    }, 0);
    return () => window.clearTimeout(id);
  }, [mobile]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!email) {
        setEmailStatus("idle");
        return;
      }
      if (!emailRegex.test(email.trim())) {
        setEmailStatus("invalid");
        return;
      }
      setEmailStatus("checking");
      if (emailCheckRef.current) window.clearTimeout(emailCheckRef.current);
      emailCheckRef.current = window.setTimeout(() => {
        setEmailStatus("valid");
      }, 600);
    }, 0);
    return () => window.clearTimeout(id);
  }, [email]);

  const firstNameStatus: FieldState = !firstName
    ? "idle"
    : firstNameError
      ? "invalid"
      : "valid";
  const lastNameStatus: FieldState = !lastName
    ? "idle"
    : lastNameError
      ? "invalid"
      : "valid";
  const addressStatus: FieldState = !address
    ? "idle"
    : address.trim().length >= 10
      ? "valid"
      : "invalid";
  const passwordStatus: FieldState = !password
    ? "idle"
    : passwordScore === 5
      ? "valid"
      : "invalid";
  const confirmStatus: FieldState = !confirmPassword
    ? "idle"
    : confirmPassword === password && confirmPassword.length > 0
      ? "valid"
      : "invalid";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      firstName: true,
      lastName: true,
      mobile: true,
      email: true,
      address: true,
      password: true,
      confirmPassword: true,
      terms: true,
    });

    if (!formValid) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setLoggedIn(true);
      window.setTimeout(() => {
        if (embedded && typeof window !== "undefined") {
          window.parent?.postMessage({ type: "auth-success" }, "*");
          return;
        }
        router.push("/landing");
      }, 500);
    }, 1400);
  };

  const statusIcon = (state: FieldState) => {
    if (state === "checking") return <span className="spinner sm" />;
    if (state === "valid") return <Check size={14} />;
    if (state === "invalid") return <X size={14} />;
    return null;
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
          <div className="badge-step">Step 1 of 1</div>
          <h1>Create Your Account</h1>
          <p className="subtitle">Join live auctions and win premium lots</p>

          <form onSubmit={handleSubmit} className="form" noValidate>
            <div className="grid">
              <div className="field">
                <label htmlFor="firstName">
                  First Name <span>*</span>
                </label>
                <div className={`input-wrap ${firstNameStatus}`}>
                  <span className="icon">
                    <User size={16} />
                  </span>
                  <input
                    id="firstName"
                    name="firstName"
                    placeholder="Enter first name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, firstName: true }))}
                    aria-invalid={!!firstNameError}
                    aria-describedby="firstName-error"
                  />
                  <span className="status">{statusIcon(firstNameStatus)}</span>
                </div>
                {firstNameError && (
                  <div id="firstName-error" className="error" role="alert">
                    {firstNameError}
                  </div>
                )}
              </div>

              <div className="field">
                <label htmlFor="lastName">
                  Last Name <span>*</span>
                </label>
                <div className={`input-wrap ${lastNameStatus}`}>
                  <span className="icon">
                    <User size={16} />
                  </span>
                  <input
                    id="lastName"
                    name="lastName"
                    placeholder="Enter last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, lastName: true }))}
                    aria-invalid={!!lastNameError}
                    aria-describedby="lastName-error"
                  />
                  <span className="status">{statusIcon(lastNameStatus)}</span>
                </div>
                {lastNameError && (
                  <div id="lastName-error" className="error" role="alert">
                    {lastNameError}
                  </div>
                )}
              </div>

              <div className="field">
                <label htmlFor="mobile">
                  Mobile Number <span>*</span>
                </label>
                <div className={`input-wrap ${mobileStatus}`}>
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
                    placeholder="Enter mobile number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, mobile: true }))}
                    aria-invalid={!!mobileError}
                    aria-describedby="mobile-error"
                  />
                  <span className="status">{statusIcon(mobileStatus)}</span>
                </div>
                {mobileError && (
                  <div id="mobile-error" className="error" role="alert">
                    {mobileError}
                  </div>
                )}
              </div>

              <div className="field">
                <label htmlFor="email">
                  Email Address <span>*</span>
                </label>
                <div className={`input-wrap ${emailStatus}`}>
                  <span className="icon">
                    <Mail size={16} />
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    aria-invalid={!!emailError}
                    aria-describedby="email-error"
                  />
                  <span className="status">{statusIcon(emailStatus)}</span>
                </div>
                {emailError && (
                  <div id="email-error" className="error" role="alert">
                    {emailError}
                  </div>
                )}
              </div>
            </div>

            <div className="field full">
              <label htmlFor="address">
                Address <span>*</span>
              </label>
              <div className={`input-wrap textarea ${addressStatus}`}>
                <span className="icon">
                  <MapPin size={16} />
                </span>
                <textarea
                  id="address"
                  name="address"
                  rows={4}
                  placeholder="Enter your complete address for delivery"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, address: true }))}
                  aria-invalid={!!addressError}
                  aria-describedby="address-error"
                />
                <span className="status">{statusIcon(addressStatus)}</span>
                <div className="counter">{address.length}/500</div>
              </div>
              {addressError && (
                <div id="address-error" className="error" role="alert">
                  {addressError}
                </div>
              )}
            </div>

            <div className="grid">
              <div className="field">
                <label htmlFor="password">
                  Password <span>*</span>
                </label>
                <div className={`input-wrap ${passwordStatus}`}>
                  <span className="icon">
                    <Lock size={16} />
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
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
                <div className="strength">
                  <div
                    className={`bar ${passwordScore >= 1 ? "on" : ""}`}
                    style={{ width: `${(passwordScore / 5) * 100}%` }}
                  />
                  <span className="strength-label">
                    {passwordScore <= 2
                      ? "Weak"
                      : passwordScore === 3
                      ? "Medium"
                      : "Strong"}
                  </span>
                </div>
                {touched.password && (
                  <div className="requirements">
                    <span className={passwordRules.length ? "ok" : ""}>
                      ✓ At least 8 characters
                    </span>
                    <span className={passwordRules.upper ? "ok" : ""}>
                      ✓ One uppercase letter
                    </span>
                    <span className={passwordRules.lower ? "ok" : ""}>
                      ✓ One lowercase letter
                    </span>
                    <span className={passwordRules.number ? "ok" : ""}>
                      ✓ One number
                    </span>
                    <span className={passwordRules.special ? "ok" : ""}>
                      ✓ One special character
                    </span>
                  </div>
                )}
                {passwordError && (
                  <div id="password-error" className="error" role="alert">
                    {passwordError}
                  </div>
                )}
              </div>

              <div className="field">
                <label htmlFor="confirmPassword">
                  Confirm Password <span>*</span>
                </label>
                <div className={`input-wrap ${confirmStatus}`}>
                  <span className="icon">
                    <Lock size={16} />
                  </span>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onBlur={() =>
                      setTouched((t) => ({ ...t, confirmPassword: true }))
                    }
                    aria-invalid={!!confirmError}
                    aria-describedby="confirmPassword-error"
                  />
                  <button
                    type="button"
                    className="eye"
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                    onClick={() => setShowConfirm((v) => !v)}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {confirmPassword && confirmPassword === password ? (
                  <div className="success">Passwords match</div>
                ) : null}
                {confirmError && (
                  <div id="confirmPassword-error" className="error" role="alert">
                    {confirmError}
                  </div>
                )}
              </div>
            </div>

            <div className="terms">
              <label className="remember">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  onBlur={() => setTouched((t) => ({ ...t, terms: true }))}
                  aria-invalid={!!termsError}
                  aria-describedby="terms-error"
                />
                <span className="checkbox" />
                I agree to the{" "}
                <a href="/terms">Terms & Conditions</a> and{" "}
                <a href="/privacy">Privacy Policy</a>
              </label>
              {termsError && (
                <div id="terms-error" className="error" role="alert">
                  {termsError}
                </div>
              )}
            </div>

            <button className="submit" type="submit" disabled={!formValid || loading}>
              {loading ? (
                <span className="spinner with-text">
                  <span />
                  Creating your account...
                </span>
              ) : (
                "Create Account"
              )}
            </button>

            {success && (
              <div className="success-banner" role="status">
                <div className="checkmark" />
                Account created successfully!
                <span>Redirecting to login...</span>
              </div>
            )}

            <div className="divider">
              <span>OR</span>
            </div>

            <div className="signup">
              <span>Already have an account?</span>
              <a href={embedded ? "/login?embedded=1" : "/login"}>Sign In</a>
            </div>
            <div className="signup">
              <span>Prefer a faster flow?</span>
              <a
                href={embedded ? "/quick-register?embedded=1" : "/quick-register"}
              >
                Quick Register
              </a>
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
          --shadow-strong: 0 12px 30px rgba(15, 23, 42, 0.08);
          --nav-bg: #ffffff;
          --nav-border: rgba(15, 23, 42, 0.06);
          --input-bg: #ffffff;
          --input-border: #e2e8f0;
          --input-focus: rgba(20, 184, 166, 0.2);
          --danger: #ef4444;
          --success: #10b981;
          --warning: #f59e0b;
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
          max-width: 640px;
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

        .badge-step {
          position: absolute;
          top: 24px;
          right: 24px;
          font-size: 12px;
          padding: 6px 10px;
          border-radius: 999px;
          background: rgba(20, 184, 166, 0.12);
          color: var(--primary);
          font-weight: 700;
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
          margin-bottom: 12px;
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

        .grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
          min-width: 0;
        }

        .field {
          min-width: 0;
        }

        .field label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          font-size: 14px;
        }

        .field label span {
          color: var(--danger);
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
          position: relative;
          width: 100%;
        }

        .input-wrap.textarea {
          height: auto;
          align-items: flex-start;
          padding: 12px;
        }

        .input-wrap:focus-within {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--input-focus);
        }

        .input-wrap.valid {
          border-color: var(--success);
        }

        .input-wrap.invalid {
          border-color: var(--danger);
        }

        .input-wrap.checking {
          border-color: var(--warning);
        }

        .input-wrap input,
        .input-wrap textarea {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: var(--text);
          font-size: 14px;
          resize: none;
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

        .status {
          color: var(--muted);
          display: grid;
          place-items: center;
          width: 18px;
          height: 18px;
        }

        .status svg {
          color: var(--success);
        }

        .input-wrap.invalid .status svg {
          color: var(--danger);
        }

        .input-wrap.checking .status svg {
          color: var(--warning);
        }

        .error {
          margin-top: 6px;
          font-size: 12px;
          color: var(--danger);
        }

        .success {
          margin-top: 6px;
          font-size: 12px;
          color: var(--success);
        }

        .counter {
          position: absolute;
          bottom: 10px;
          right: 12px;
          font-size: 11px;
          color: var(--muted);
        }

        .strength {
          margin-top: 10px;
          height: 6px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.2);
          position: relative;
          overflow: hidden;
        }

        .strength .bar {
          height: 100%;
          background: var(--danger);
          transition: width 0.3s ease, background 0.3s ease;
        }

        .strength .bar.on {
          background: var(--warning);
        }

        .strength .bar.on + .strength-label {
          color: var(--warning);
        }

        .strength-label {
          display: block;
          margin-top: 6px;
          font-size: 12px;
          color: var(--muted);
        }

        .requirements {
          display: grid;
          gap: 4px;
          margin-top: 8px;
          font-size: 12px;
          color: var(--muted);
        }

        .requirements span.ok {
          color: var(--success);
        }

        .terms {
          margin-top: 4px;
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

        .remember a {
          color: var(--primary);
          font-weight: 600;
        }

        .remember a:hover {
          text-decoration: underline;
        }

        .submit {
          height: 52px;
          border-radius: 8px;
          border: none;
          color: #fff;
          font-weight: 700;
          font-size: 16px;
          background: linear-gradient(135deg, var(--primary), var(--primary-strong));
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          display: grid;
          place-items: center;
        }

        .submit:hover:enabled {
          transform: scale(1.02);
          box-shadow: 0 10px 24px rgba(13, 148, 136, 0.25);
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

        .spinner.sm {
          width: 14px;
          height: 14px;
          border-width: 2px;
          border-color: rgba(100, 116, 139, 0.3);
          border-top-color: var(--primary);
        }

        .spinner.with-text {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
        }

        .spinner.with-text span {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.4);
          border-top-color: #fff;
          border-radius: 999px;
          animation: spin 0.8s linear infinite;
        }

        .success-banner {
          margin-top: 10px;
          padding: 14px 16px;
          border-radius: 10px;
          background: rgba(16, 185, 129, 0.12);
          color: var(--success);
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 600;
        }

        .success-banner span {
          margin-left: auto;
          font-size: 12px;
          color: var(--muted);
          font-weight: 500;
        }

        .checkmark {
          width: 18px;
          height: 18px;
          border-radius: 999px;
          border: 2px solid var(--success);
          position: relative;
        }

        .checkmark::after {
          content: "";
          position: absolute;
          left: 5px;
          top: 2px;
          width: 5px;
          height: 9px;
          border: 2px solid var(--success);
          border-top: 0;
          border-left: 0;
          transform: rotate(45deg);
          animation: draw 0.5s ease forwards;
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

        .shake {
          animation: shake 0.45s ease;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes draw {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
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

        @media (min-width: 768px) {
          .grid {
            grid-template-columns: repeat(2, 1fr);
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
