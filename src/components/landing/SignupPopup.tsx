"use client";

import { setLoggedIn } from "@/lib/api";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
  X,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useClickOutside } from "@/hooks/useClickOutside";

type SignupPopupProps = {
  onCloseAction: () => void;
  onSuccessAction: () => void;
  onSwitchLoginAction?: () => void;
  onSwitchQuickAction?: () => void;
};

export default function SignupPopup({
  onCloseAction,
  onSuccessAction,
  onSwitchLoginAction,
  onSwitchQuickAction,
}: SignupPopupProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [touched, setTouched] = useState({
    firstName: false,
    lastName: false,
    mobile: false,
    email: false,
    password: false,
    confirm: false,
    terms: false,
  });

  const nameError = useMemo(() => {
    if (!touched.firstName && !touched.lastName) return "";
    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      return "Please enter a valid name";
    }
    return "";
  }, [firstName, lastName, touched.firstName, touched.lastName]);

  const mobileError = useMemo(() => {
    if (!touched.mobile) return "";
    const digits = mobile.replace(/\D/g, "");
    if (digits.length !== 10) return "Please enter a valid mobile number";
    return "";
  }, [mobile, touched.mobile]);

  const emailError = useMemo(() => {
    if (!touched.email) return "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Please enter a valid email";
    }
    return "";
  }, [email, touched.email]);

  const passwordError = useMemo(() => {
    if (!touched.password) return "";
    if (password.length < 8) return "Password must be at least 8 characters";
    return "";
  }, [password, touched.password]);

  const confirmError = useMemo(() => {
    if (!touched.confirm) return "";
    if (confirm !== password) return "Passwords do not match";
    return "";
  }, [confirm, password, touched.confirm]);

  const formValid =
    firstName.trim().length >= 2 &&
    lastName.trim().length >= 2 &&
    mobile.replace(/\D/g, "").length === 10 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    password.length >= 8 &&
    confirm === password &&
    terms;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      firstName: true,
      lastName: true,
      mobile: true,
      email: true,
      password: true,
      confirm: true,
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
      setLoggedIn(true);
      onSuccessAction();
    }, 900);
  };

  const popupRef = useClickOutside<HTMLDivElement>(onCloseAction, true);

  return (
    <div
      ref={popupRef}
      className="auth-popup"
      onClick={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      {/* Animated gradient border */}
      <div
        className="auth-gradient-border"
        style={{
          backgroundSize: "300% 100%",
          animation: "gradientShift 8s linear infinite",
        }}
      />

      {/* Outer glow */}
      <div className="auth-outer-glow" />

      {/* Main content */}
      <div className="auth-content">
        {/* Animated top accent */}
        <div
          className="auth-top-accent"
          style={{
            backgroundSize: "200% 100%",
            animation: "gradientShift 4s linear infinite",
          }}
        />

        {/* Background effects */}
        <div className="auth-bg-effects">
          <div className="auth-glow auth-glow-1" />
          <div className="auth-glow auth-glow-2" />
          <div className="auth-glow auth-glow-3" />
          <div className="auth-grid" />
        </div>

        {/* Floating particles */}
        <div className="auth-particles">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${15 + i * 25}%`,
                top: `${20 + (i % 2) * 40}%`,
                animation: `float ${4 + i * 0.5}s ease-in-out infinite`,
                animationDelay: `${i * 0.5}s`,
              }}
            />
          ))}
        </div>

        {/* Header */}
        <div className="auth-header">
          <div>
            <span className="auth-badge">
              <Sparkles className="auth-badge-icon" />
              New Member
            </span>
            <p className="auth-kicker">Create account</p>
            <h2>Join Deal It</h2>
          </div>
          <button
            type="button"
            onClick={onCloseAction}
            className="auth-close"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form
          className={`auth-form ${shake ? "shake" : ""}`}
          onSubmit={handleSubmit}
        >
          <div className="grid-2">
            <label>
              <span className="label-text">First Name</span>
              <div className={`input-wrapper ${nameError ? "error" : ""}`}>
                <div className="input-glow" />
                <div className="input">
                  <User size={18} className="input-icon" />
                  <input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    onBlur={() =>
                      setTouched((p) => ({ ...p, firstName: true }))
                    }
                    placeholder="First name"
                  />
                </div>
              </div>
            </label>
            <label>
              <span className="label-text">Last Name</span>
              <div className={`input-wrapper ${nameError ? "error" : ""}`}>
                <div className="input-glow" />
                <div className="input">
                  <User size={18} className="input-icon" />
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    onBlur={() => setTouched((p) => ({ ...p, lastName: true }))}
                    placeholder="Last name"
                  />
                </div>
              </div>
            </label>
          </div>
          {nameError && <span className="error-text">{nameError}</span>}

          <label>
            <span className="label-text">Mobile Number</span>
            <div className={`input-wrapper ${mobileError ? "error" : ""}`}>
              <div className="input-glow" />
              <div className="input">
                <Phone size={18} className="input-icon" />
                <input
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, mobile: true }))}
                  placeholder="Enter your mobile number"
                  inputMode="numeric"
                />
              </div>
            </div>
            {mobileError && <span className="error-text">{mobileError}</span>}
          </label>

          <label>
            <span className="label-text">Email Address</span>
            <div className={`input-wrapper ${emailError ? "error" : ""}`}>
              <div className="input-glow" />
              <div className="input">
                <Mail size={18} className="input-icon" />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                  placeholder="you@example.com"
                  type="email"
                />
              </div>
            </div>
            {emailError && <span className="error-text">{emailError}</span>}
          </label>

          <label>
            <span className="label-text">Password</span>
            <div className={`input-wrapper ${passwordError ? "error" : ""}`}>
              <div className="input-glow" />
              <div className="input">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {passwordError && (
              <span className="error-text">{passwordError}</span>
            )}
          </label>

          <label>
            <span className="label-text">Confirm Password</span>
            <div className={`input-wrapper ${confirmError ? "error" : ""}`}>
              <div className="input-glow" />
              <div className="input">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, confirm: true }))}
                  placeholder="Re-enter password"
                />
              </div>
            </div>
            {confirmError && <span className="error-text">{confirmError}</span>}
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              onBlur={() => setTouched((p) => ({ ...p, terms: true }))}
            />
            <span className="checkbox" />
            <span className="checkbox-text">
              I agree to Terms & Privacy Policy
            </span>
          </label>
          {!terms && touched.terms && (
            <span className="error-text">Please accept the terms</span>
          )}

          <button
            className="submit-button"
            type="submit"
            disabled={!formValid || loading}
          >
            <div className="button-shimmer" />
            {loading ? <span className="spinner" /> : "Create Account"}
          </button>

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="alt-action">
            <span>Already have an account?</span>
            <button
              type="button"
              onClick={onSwitchLoginAction}
              className="alt-button"
            >
              Sign In
            </button>
          </div>
          <div className="alt-action">
            <span>Need it faster?</span>
            <button
              type="button"
              onClick={onSwitchQuickAction}
              className="alt-button"
            >
              Quick Register
            </button>
          </div>
        </form>
      </div>

      <style jsx global>{`
        .auth-popup {
          position: relative;
          width: 100%;
        }

        .auth-gradient-border {
          position: absolute;
          inset: -2px;
          border-radius: 28px;
          background: linear-gradient(135deg, #0f828c, #78b9b5, #320a6b);
          opacity: 0.6;
        }

        .auth-outer-glow {
          position: absolute;
          inset: -16px;
          border-radius: 36px;
          background: linear-gradient(
            135deg,
            rgba(15, 130, 140, 0.2),
            rgba(120, 185, 181, 0.2),
            rgba(50, 10, 107, 0.2)
          );
          filter: blur(24px);
        }

        .auth-content {
          position: relative;
          overflow: hidden;
          border-radius: 26px;
          background: linear-gradient(
            135deg,
            #ffffff 0%,
            #f8fafc 50%,
            #f1f5f9 100%
          );
          color: #0f172a;
        }

        .dark .auth-content {
          background: linear-gradient(
            135deg,
            #0a0f18 0%,
            #080c14 50%,
            #060910 100%
          );
          color: #f8fafc;
        }

        .auth-top-accent {
          height: 3px;
          width: 100%;
          background: linear-gradient(90deg, #0f828c, #78b9b5, #320a6b);
        }

        .auth-bg-effects {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }

        .auth-glow-1 {
          position: absolute;
          left: -25%;
          top: -25%;
          width: 500px;
          height: 500px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(15, 130, 140, 0.15),
            transparent 70%
          );
          filter: blur(60px);
        }

        .auth-glow-2 {
          position: absolute;
          right: -25%;
          top: 0;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(120, 185, 181, 0.1),
            transparent 70%
          );
          filter: blur(50px);
        }

        .auth-glow-3 {
          position: absolute;
          bottom: -25%;
          left: 33%;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(50, 10, 107, 0.1),
            transparent 70%
          );
          filter: blur(50px);
        }

        .auth-grid {
          position: absolute;
          inset: 0;
          opacity: 0.02;
          background-image: linear-gradient(
              rgba(15, 23, 42, 0.12) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(15, 23, 42, 0.12) 1px,
              transparent 1px
            );
          background-size: 50px 50px;
        }

        .dark .auth-grid {
          opacity: 0.01;
          background-image: linear-gradient(
              rgba(255, 255, 255, 0.5) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(255, 255, 255, 0.5) 1px,
              transparent 1px
            );
        }

        .auth-particles {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }

        .particle {
          position: absolute;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgba(15, 130, 140, 0.4);
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0) scale(1);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-15px) scale(1.2);
            opacity: 0.6;
          }
        }

        @keyframes gradientShift {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        .auth-header {
          position: relative;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          padding: 24px 24px 20px;
          border-bottom: 1px solid rgba(120, 185, 181, 0.15);
        }

        .auth-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          margin-bottom: 12px;
          border-radius: 12px;
          border: 1px solid rgba(15, 130, 140, 0.3);
          background: rgba(15, 130, 140, 0.1);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #0f828c;
        }

        .auth-badge-icon {
          width: 14px;
          height: 14px;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        .auth-kicker {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: rgba(51, 65, 85, 0.8);
          margin-bottom: 6px;
        }

        .dark .auth-kicker {
          color: rgba(226, 232, 240, 0.75);
        }

        .auth-header h2 {
          font-size: 24px;
          font-weight: 800;
          background: linear-gradient(135deg, #0f172a, #1e293b);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .dark .auth-header h2 {
          background: linear-gradient(135deg, #f8fafc, #e2e8f0);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .auth-close {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          border-radius: 14px;
          border: 1px solid rgba(120, 185, 181, 0.2);
          background: rgba(248, 250, 252, 0.9);
          color: #334155;
          transition: all 0.2s ease;
        }

        .dark .auth-close {
          background: rgba(15, 23, 42, 0.6);
          color: #e2e8f0;
        }

        .auth-close:hover {
          background: rgba(15, 130, 140, 0.2);
          border-color: rgba(15, 130, 140, 0.4);
          color: #78b9b5;
        }

        .auth-form {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding: 24px;
        }

        .grid-2 {
          display: grid;
          gap: 16px;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        }

        .auth-form label {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .label-text {
          font-size: 13px;
          font-weight: 600;
          color: rgba(30, 41, 59, 0.9);
          letter-spacing: 0.01em;
        }

        .dark .label-text {
          color: rgba(226, 232, 240, 0.9);
        }

        .input-wrapper {
          position: relative;
        }

        .input-glow {
          position: absolute;
          inset: -1px;
          border-radius: 16px;
          background: linear-gradient(135deg, #0f828c, #78b9b5);
          opacity: 0;
          blur: 8px;
          transition: opacity 0.3s ease;
        }

        .input-wrapper:focus-within .input-glow {
          opacity: 0.3;
        }

        .input {
          position: relative;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(120, 185, 181, 0.45);
          transition: all 0.3s ease;
        }

        .input:focus-within {
          background: rgba(248, 250, 252, 1);
          border-color: rgba(15, 130, 140, 0.5);
        }

        .dark .input {
          background: rgba(2, 6, 23, 0.75);
          border: 1px solid rgba(120, 185, 181, 0.35);
        }

        .dark .input:focus-within {
          background: rgba(15, 23, 42, 0.9);
        }

        .input-wrapper.error .input {
          border-color: rgba(248, 113, 113, 0.6);
        }

        .input-icon {
          color: rgba(120, 185, 181, 0.7);
          flex-shrink: 0;
        }

        .input input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #0f172a;
          font-size: 14px;
        }

        .input input::placeholder {
          color: rgba(100, 116, 139, 0.7);
        }

        .dark .input input {
          color: #f8fafc;
        }

        .dark .input input::placeholder {
          color: rgba(226, 232, 240, 0.45);
        }

        .input-action {
          background: transparent;
          border: none;
          color: rgba(120, 185, 181, 0.7);
          padding: 0;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .input-action:hover {
          color: #78b9b5;
        }

        .error-text {
          font-size: 12px;
          font-weight: 500;
          color: #f87171;
          margin-top: -4px;
        }

        .auth-popup .checkbox-label {
          display: inline-flex;
          flex-direction: row;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          font-weight: 500;
          color: rgba(30, 41, 59, 0.85);
          cursor: pointer;
          margin-top: -4px;
          white-space: nowrap;
          flex-shrink: 0;
          line-height: 1;
        }

        .dark .auth-popup .checkbox-label {
          color: rgba(226, 232, 240, 0.9);
        }

        .auth-popup .checkbox-label input {
          display: none;
        }

        .auth-popup .checkbox {
          width: 18px;
          height: 18px;
          border-radius: 5px;
          border: 1.5px solid rgba(120, 185, 181, 0.4);
          background: rgba(248, 250, 252, 0.9);
          transition: all 0.2s ease;
          position: relative;
          flex-shrink: 0;
        }

        .dark .auth-popup .checkbox {
          background: rgba(15, 23, 42, 0.8);
        }

        .auth-popup .checkbox-label input:checked + .checkbox {
          background: linear-gradient(135deg, #0f828c, #78b9b5);
          border-color: #0f828c;
        }

        .auth-popup .checkbox-label input:checked + .checkbox::after {
          content: "✓";
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          color: white;
          font-size: 12px;
          font-weight: 700;
        }

        .auth-popup .checkbox-text {
          display: inline-flex !important;
          align-items: center;
          white-space: nowrap;
        }

        .submit-button {
          position: relative;
          height: 52px;
          border-radius: 16px;
          border: none;
          background: linear-gradient(135deg, #0f828c, #78b9b5);
          color: white;
          font-size: 15px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-top: 8px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 24px rgba(15, 130, 140, 0.25);
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(15, 130, 140, 0.35);
        }

        .submit-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .submit-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .button-shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.3),
            transparent
          );
          transform: translateX(-100%);
          animation: shimmer 3s infinite;
        }

        @keyframes shimmer {
          to {
            transform: translateX(100%);
          }
        }

        .divider {
          position: relative;
          text-align: center;
          font-size: 11px;
          font-weight: 600;
          color: rgba(71, 85, 105, 0.7);
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin: 8px 0;
        }

        .dark .divider {
          color: rgba(226, 232, 240, 0.65);
        }

        .divider::before,
        .divider::after {
          content: "";
          position: absolute;
          top: 50%;
          width: 42%;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(120, 185, 181, 0.3),
            transparent
          );
        }

        .divider::before {
          left: 0;
        }
        .divider::after {
          right: 0;
        }

        .alt-action {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13px;
          color: rgba(51, 65, 85, 0.85);
          padding: 10px 14px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.75);
          border: 1px solid rgba(120, 185, 181, 0.18);
        }

        .dark .alt-action {
          color: rgba(226, 232, 240, 0.75);
          background: rgba(15, 23, 42, 0.4);
          border: 1px solid rgba(120, 185, 181, 0.1);
        }

        .alt-button {
          border: none;
          background: none;
          color: #78b9b5;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .alt-button:hover {
          color: #0f828c;
        }

        @media (min-width: 1024px) and (max-width: 1279px) {
          .auth-header {
            padding: 20px 20px 16px;
            gap: 12px;
          }

          .auth-header h2 {
            font-size: 22px;
          }

          .auth-form {
            padding: 20px;
            gap: 16px;
          }

          .grid-2 {
            gap: 12px;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .input {
            padding: 12px 14px;
          }

          .submit-button {
            height: 48px;
            font-size: 14px;
          }

          .alt-action {
            padding: 9px 12px;
            font-size: 12px;
          }
        }

        @media (min-width: 1920px) {
          .auth-header {
            padding: 28px 28px 22px;
          }

          .auth-form {
            padding: 28px;
          }
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        .shake {
          animation: shake 0.4s ease;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes shake {
          0% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-8px);
          }
          50% {
            transform: translateX(8px);
          }
          75% {
            transform: translateX(-6px);
          }
          100% {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}
