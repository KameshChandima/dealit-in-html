"use client";

import { useClickOutside } from "@/hooks/useClickOutside";
import SupportTicketModal from "@/components/SupportTicketModal";
import { checkProfileCompletion, isAccountLocked, loginUser, setLoggedIn } from "@/lib/api";
import { normalizeMobile, validateSriLankanMobile9 } from "@/lib/mobile";
import { Eye, EyeOff, Lock, Phone, X } from "lucide-react";
import { useMemo, useState } from "react";

type LoginPopupProps = {
  onCloseAction: () => void;
  onSuccessAction: () => void;
  onSwitchSignupAction?: () => void;
  onSwitchQuickAction?: () => void;
  onForgotPasswordAction?: () => void;
};

export default function LoginPopup({
  onCloseAction,
  onSuccessAction,
  onSwitchSignupAction,
  onSwitchQuickAction,
  onForgotPasswordAction,
}: LoginPopupProps) {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [error, setError] = useState("");
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [touched, setTouched] = useState({ mobile: false, password: false });

  const mobileError = useMemo(() => {
    if (!touched.mobile) return "";
    return validateSriLankanMobile9(mobile);
  }, [mobile, touched.mobile]);

  const passwordError = useMemo(() => {
    if (!touched.password) return "";
    if (password.length < 8) return "Password must be at least 8 characters";
    return "";
  }, [password, touched.password]);

  const formValid = useMemo(() => {
    return !validateSriLankanMobile9(mobile) && password.length >= 8;
  }, [mobile, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ mobile: true, password: true });
    setError("");
    setIsLocked(false);
    if (!formValid) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }
    const normalizedMobile = normalizeMobile(mobile);
    setLoading(true);
    try {
      await loginUser({
        mobile: normalizedMobile,
        password: password.trim(),
      });
      setLoggedIn(true);
      const completion = await checkProfileCompletion();
      if (!completion.isComplete && typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("open-profile-completion", {
            detail: { reason: "first-login" },
          }),
        );
      }
      onSuccessAction();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Login failed. Please try again.";
      const accountLocked = isAccountLocked(normalizedMobile) || errorMsg.toLowerCase().includes("locked");
      setIsLocked(accountLocked);
      setError(
        accountLocked
          ? "Your account is locked. Please raise a ticket to unblock."
          : errorMsg,
      );
      setShake(true);
      setTimeout(() => setShake(false), 450);
    } finally {
      setLoading(false);
    }
  };

  const popupRef = useClickOutside<HTMLDivElement>(onCloseAction, true);

  return (
    <div
      ref={popupRef}
      className="ap"
      onClick={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      <div className="ap-border" />
      <div className="ap-glow" />

      <div className="ap-card">
        <div className="ap-top-bar" />

        <div className="ap-bg">
          <div className="ap-blob ap-blob-1" />
          <div className="ap-blob ap-blob-2" />
          <div className="ap-blob ap-blob-3" />
          <div className="ap-grid-overlay" />
        </div>

        <div className="ap-particles">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="ap-dot"
              style={{
                left: `${15 + i * 25}%`,
                top: `${20 + (i % 2) * 40}%`,
                animationDuration: `${4 + i * 0.5}s`,
                animationDelay: `${i * 0.5}s`,
              }}
            />
          ))}
        </div>

        {/* Header */}
        <div className="ap-header">
          <div>
            <p className="ap-kicker">WELCOME BACK</p>
            <h2 className="ap-title">Sign in to continue</h2>
          </div>
          <button
            type="button"
            onClick={onCloseAction}
            className="ap-close"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="ap-sep" />

        {/* Form */}
        <form
          className={`ap-form ${shake ? "ap-shake" : ""}`}
          onSubmit={handleSubmit}
        >
          <label className="ap-field">
            <span className="ap-field-label">Mobile Number</span>
            <div className={`ap-input-wrap ${mobileError ? "is-error" : ""}`}>
              <div className="ap-input-glow" />
              <div className="ap-input-box">
                <Phone size={16} className="ap-icon" />
                <input
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, mobile: true }))}
                  placeholder="eg - 7xxxxxxx"
                  inputMode="numeric"
                  className="ap-input"
                />
              </div>
            </div>
            {mobileError && <span className="ap-err">{mobileError}</span>}
          </label>

          <label className="ap-field">
            <span className="ap-field-label">Password</span>
            <div className={`ap-input-wrap ${passwordError ? "is-error" : ""}`}>
              <div className="ap-input-glow" />
              <div className="ap-input-box">
                <Lock size={16} className="ap-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                  placeholder="Enter your password"
                  className="ap-input"
                />
                <button
                  type="button"
                  className="ap-eye"
                  onClick={() => setShowPassword((p) => !p)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {passwordError && <span className="ap-err">{passwordError}</span>}
          </label>

          <div className="ap-row">
            <label className="ap-check-label">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="ap-check-native"
              />
              <span className="ap-check-box" />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              className="ap-link"
              onClick={onForgotPasswordAction}
            >
              Forgot password?
            </button>
          </div>

          <button
            className="ap-submit"
            type="submit"
            disabled={!formValid || loading}
          >
            <span className="ap-shimmer" />
            {loading ? <span className="ap-spinner" /> : "Sign In"}
          </button>
          {error && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {error}
            </div>
          )}
          {isLocked && (
            <button
              type="button"
              onClick={() => setShowTicketModal(true)}
              className="w-full rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              Raise a Ticket
            </button>
          )}

          <div className="ap-or">
            <span>OR</span>
          </div>

          <div className="ap-alt-row">
            <span>Don&apos;t have an account?</span>
            <button
              type="button"
              onClick={onSwitchSignupAction}
              className="ap-alt-link"
            >
              Sign Up →
            </button>
          </div>
          <div className="ap-alt-row">
            <span>Need it faster?</span>
            <button
              type="button"
              onClick={onSwitchQuickAction}
              className="ap-alt-link"
            >
              Quick Register →
            </button>
          </div>
        </form>
      </div>

      <style jsx global>{`
        /* ─────────────────────────────────────────
           Shared auth system — prefix: ap-
           Used by: Login, Signup, QuickRegister, ForgotPassword
           Light + Dark theme aware
        ───────────────────────────────────────── */

        .ap {
          position: relative;
          width: 100%;
          max-width: 420px;
          margin-left: auto;
          margin-right: auto;
        }

        /* Animated gradient border */
        .ap-border {
          position: absolute;
          inset: -2px;
          border-radius: 28px;
          background: linear-gradient(
            135deg,
            #0f828c,
            #78b9b5,
            #320a6b,
            #0f828c
          );
          background-size: 300% 300%;
          animation: apBorder 8s linear infinite;
          opacity: 0.65;
        }

        @keyframes apBorder {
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

        /* Outer ambient glow */
        .ap-glow {
          position: absolute;
          inset: -18px;
          border-radius: 38px;
          background: linear-gradient(
            135deg,
            rgba(15, 130, 140, 0.16),
            rgba(120, 185, 181, 0.1),
            rgba(50, 10, 107, 0.12)
          );
          filter: blur(26px);
        }

        /* Card */
        .ap-card {
          position: relative;
          overflow: hidden;
          border-radius: 26px;
          /* Light mode */
          background: #ffffff;
          color: #0f172a;
        }

        .dark .ap-card {
          background: linear-gradient(
            155deg,
            #07101f 0%,
            #050d1a 55%,
            #040910 100%
          );
          color: #eef2ff;
        }

        /* Top colour accent bar */
        .ap-top-bar {
          height: 3px;
          width: 100%;
          background: linear-gradient(90deg, #0f828c, #78b9b5, #320a6b);
          background-size: 200% 100%;
          animation: apBorder 4s linear infinite;
        }

        /* Background atmosphere */
        .ap-bg {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }

        .ap-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(56px);
        }

        .ap-blob-1 {
          left: -20%;
          top: -20%;
          width: 420px;
          height: 420px;
          background: radial-gradient(
            circle,
            rgba(15, 130, 140, 0.13),
            transparent 70%
          );
        }

        .ap-blob-2 {
          right: -20%;
          top: 0;
          width: 360px;
          height: 360px;
          background: radial-gradient(
            circle,
            rgba(120, 185, 181, 0.09),
            transparent 70%
          );
        }

        .ap-blob-3 {
          bottom: -20%;
          left: 35%;
          width: 320px;
          height: 320px;
          background: radial-gradient(
            circle,
            rgba(50, 10, 107, 0.09),
            transparent 70%
          );
        }

        .ap-grid-overlay {
          position: absolute;
          inset: 0;
          opacity: 0.022;
          background-image: linear-gradient(
              rgba(15, 23, 42, 0.15) 1px,
              transparent 1px
            ),
            linear-gradient(90deg, rgba(15, 23, 42, 0.15) 1px, transparent 1px);
          background-size: 50px 50px;
        }

        .dark .ap-grid-overlay {
          opacity: 0.012;
          background-image: linear-gradient(
              rgba(255, 255, 255, 0.35) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(255, 255, 255, 0.35) 1px,
              transparent 1px
            );
        }

        /* Floating dots */
        .ap-particles {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }

        .ap-dot {
          position: absolute;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(15, 130, 140, 0.32);
          animation: apFloat ease-in-out infinite;
        }

        @keyframes apFloat {
          0%,
          100% {
            transform: translateY(0) scale(1);
            opacity: 0.22;
          }
          50% {
            transform: translateY(-13px) scale(1.2);
            opacity: 0.5;
          }
        }

        /* Header */
        .ap-header {
          position: relative;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          padding: 26px 26px 20px;
        }

        .ap-kicker {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(71, 85, 105, 0.65);
          margin-bottom: 6px;
        }

        .dark .ap-kicker {
          color: rgba(148, 170, 195, 0.65);
        }

        .ap-title {
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1.15;
          color: #0f172a;
        }

        .dark .ap-title {
          color: #eef2ff;
        }

        .ap-close {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 12px;
          border: 1px solid rgba(15, 130, 140, 0.2);
          background: rgba(248, 250, 252, 0.9);
          color: #475569;
          cursor: pointer;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .dark .ap-close {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(120, 185, 181, 0.18);
          color: rgba(180, 200, 225, 0.75);
        }

        .ap-close:hover {
          background: rgba(15, 130, 140, 0.1);
          border-color: rgba(15, 130, 140, 0.4);
          color: #0f828c;
        }

        .dark .ap-close:hover {
          background: rgba(15, 130, 140, 0.15);
          color: #78b9b5;
        }

        /* Separator */
        .ap-sep {
          height: 1px;
          margin: 0 26px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(15, 130, 140, 0.18),
            rgba(120, 185, 181, 0.14),
            transparent
          );
        }

        /* Form */
        .ap-form {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 18px;
          padding: 22px 26px 26px;
        }

        .ap-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .ap-field-label {
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.01em;
          color: rgba(30, 41, 59, 0.88);
        }

        .dark .ap-field-label {
          color: rgba(205, 220, 240, 0.88);
        }

        /* Input */
        .ap-input-wrap {
          position: relative;
        }

        .ap-input-glow {
          position: absolute;
          inset: -1px;
          border-radius: 14px;
          background: linear-gradient(135deg, #0f828c, #78b9b5);
          opacity: 0;
          filter: blur(6px);
          transition: opacity 0.3s;
          pointer-events: none;
        }

        .ap-input-wrap:focus-within .ap-input-glow {
          opacity: 0.22;
        }

        .ap-input-box {
          position: relative;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 15px;
          border-radius: 13px;
          background: rgba(255, 255, 255, 0.92);
          border: 1.5px solid rgba(120, 185, 181, 0.38);
          transition: all 0.25s;
        }

        .ap-input-box:focus-within {
          background: #ffffff;
          border-color: #0f828c;
          box-shadow: 0 0 0 3px rgba(15, 130, 140, 0.09);
        }

        .dark .ap-input-box {
          background: rgba(6, 14, 28, 0.88);
          border-color: rgba(120, 185, 181, 0.22);
        }

        .dark .ap-input-box:focus-within {
          background: rgba(8, 18, 36, 0.96);
          border-color: rgba(15, 130, 140, 0.55);
          box-shadow: 0 0 0 3px rgba(15, 130, 140, 0.1);
        }

        .ap-input-wrap.is-error .ap-input-box {
          border-color: rgba(239, 68, 68, 0.5);
        }

        .ap-icon {
          color: rgba(15, 130, 140, 0.55);
          flex-shrink: 0;
        }

        .ap-input {
          flex: 1;
          min-width: 0;
          background: transparent;
          border: none;
          outline: none;
          color: #0f172a;
          font-size: 14px;
        }

        .ap-input::placeholder {
          color: rgba(100, 116, 139, 0.5);
        }
        .dark .ap-input {
          color: #e4ecff;
        }
        .dark .ap-input::placeholder {
          color: rgba(148, 170, 200, 0.38);
        }

        .ap-eye {
          background: none;
          border: none;
          color: rgba(15, 130, 140, 0.5);
          cursor: pointer;
          padding: 0;
          transition: color 0.2s;
          flex-shrink: 0;
        }

        .ap-eye:hover {
          color: #0f828c;
        }
        .dark .ap-eye:hover {
          color: #78b9b5;
        }

        .ap-err {
          font-size: 12px;
          font-weight: 500;
          color: #ef4444;
        }

        /* Row */
        .ap-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .ap-check-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          color: rgba(30, 41, 59, 0.78);
          cursor: pointer;
          white-space: nowrap;
        }

        .dark .ap-check-label {
          color: rgba(195, 215, 235, 0.78);
        }

        .ap-check-native {
          display: none;
        }

        .ap-check-box {
          width: 17px;
          height: 17px;
          border-radius: 5px;
          border: 1.5px solid rgba(120, 185, 181, 0.4);
          background: rgba(255, 255, 255, 0.9);
          transition: all 0.2s;
          position: relative;
          flex-shrink: 0;
        }

        .dark .ap-check-box {
          background: rgba(6, 14, 28, 0.8);
          border-color: rgba(120, 185, 181, 0.28);
        }

        .ap-check-native:checked + .ap-check-box {
          background: linear-gradient(135deg, #0f828c, #78b9b5);
          border-color: #0f828c;
        }

        .ap-check-native:checked + .ap-check-box::after {
          content: "✓";
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          color: white;
          font-size: 11px;
          font-weight: 800;
        }

        .ap-link {
          background: none;
          border: none;
          font-size: 13px;
          font-weight: 600;
          color: rgba(15, 130, 140, 0.78);
          cursor: pointer;
          transition: color 0.2s;
        }

        .ap-link:hover {
          color: #0f828c;
        }
        .dark .ap-link {
          color: rgba(120, 185, 181, 0.78);
        }
        .dark .ap-link:hover {
          color: #78b9b5;
        }

        /* Submit */
        .ap-submit {
          position: relative;
          height: 50px;
          border-radius: 13px;
          border: none;
          background: linear-gradient(135deg, #0f828c 0%, #78b9b5 100%);
          color: white;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          overflow: hidden;
          transition: all 0.3s;
          box-shadow: 0 6px 20px rgba(15, 130, 140, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 2px;
        }

        .ap-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(15, 130, 140, 0.4);
        }

        .ap-submit:active:not(:disabled) {
          transform: translateY(0);
        }
        .ap-submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .ap-shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.26),
            transparent
          );
          transform: translateX(-100%);
          animation: apShimmer 3s infinite;
        }

        @keyframes apShimmer {
          to {
            transform: translateX(100%);
          }
        }

        /* OR */
        .ap-or {
          position: relative;
          text-align: center;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: rgba(71, 85, 105, 0.55);
        }

        .dark .ap-or {
          color: rgba(148, 170, 200, 0.48);
        }

        .ap-or::before,
        .ap-or::after {
          content: "";
          position: absolute;
          top: 50%;
          width: 42%;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(120, 185, 181, 0.22),
            transparent
          );
        }

        .ap-or::before {
          left: 0;
        }
        .ap-or::after {
          right: 0;
        }

        /* Alt action rows */
        .ap-alt-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 11px 14px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.72);
          border: 1px solid rgba(120, 185, 181, 0.16);
          font-size: 13px;
          color: rgba(51, 65, 85, 0.78);
        }

        .dark .ap-alt-row {
          background: rgba(6, 14, 28, 0.5);
          border-color: rgba(120, 185, 181, 0.1);
          color: rgba(190, 210, 235, 0.68);
        }

        .ap-alt-link {
          background: none;
          border: none;
          font-size: 13px;
          font-weight: 700;
          color: #0f828c;
          cursor: pointer;
          transition: color 0.2s;
        }

        .ap-alt-link:hover {
          color: #0a6b75;
        }
        .dark .ap-alt-link {
          color: #78b9b5;
        }
        .dark .ap-alt-link:hover {
          color: #9ecfcc;
        }

        /* Spinner */
        .ap-spinner {
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: apSpin 0.7s linear infinite;
        }

        @keyframes apSpin {
          to {
            transform: rotate(360deg);
          }
        }

        /* Shake */
        .ap-shake {
          animation: apShake 0.4s ease;
        }

        @keyframes apShake {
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

        /* Responsive */
        @media (min-width: 1024px) and (max-width: 1279px) {
          .ap-header {
            padding: 20px 20px 16px;
          }
          .ap-title {
            font-size: 21px;
          }
          .ap-form {
            padding: 18px 20px 22px;
            gap: 14px;
          }
          .ap-input-box {
            padding: 11px 13px;
          }
          .ap-submit {
            height: 46px;
            font-size: 14px;
          }
          .ap-alt-row {
            padding: 9px 12px;
            font-size: 12px;
          }
        }

        @media (min-width: 1920px) {
          .ap-header {
            padding: 30px 30px 22px;
          }
          .ap-form {
            padding: 24px 30px 30px;
          }
        }
      `}</style>
      <SupportTicketModal
        isOpen={showTicketModal}
        mobile={normalizeMobile(mobile)}
        initialReason="account-unlock"
        onClose={() => setShowTicketModal(false)}
      />
    </div>
  );
}
