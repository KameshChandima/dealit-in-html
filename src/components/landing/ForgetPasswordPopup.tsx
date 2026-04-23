"use client";

import { useClickOutside } from "@/hooks/useClickOutside";
import { Phone, X, ArrowRight, KeyRound, Lock, Eye, EyeOff } from "lucide-react";
import { normalizeMobile, normalizeMobileNumber, validateSriLankanMobile9 } from "@/lib/mobile";
import { requestPasswordResetOtp, resetPasswordWithOtp } from "@/lib/api";
import { useMemo, useState } from "react";

type ForgotPasswordPopupProps = {
  onCloseAction: () => void;
  onSuccessAction?: (mobile: string) => void;
  onSwitchLoginAction?: () => void;
};

export default function ForgotPasswordPopup({
  onCloseAction,
  onSuccessAction,
  onSwitchLoginAction,
}: ForgotPasswordPopupProps) {
  const [step, setStep] = useState<"mobile" | "otp" | "reset">("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState("");

  const mobileError = useMemo(() => {
    if (!touched) return "";
    return validateSriLankanMobile9(mobile);
  }, [mobile, touched]);

  const otpError = useMemo(() => {
    if (!touched) return "";
    if (otp.replace(/\D/g, "").length !== 6) return "OTP must be 6 digits";
    return "";
  }, [otp, touched]);

  const passwordError = useMemo(() => {
    if (!touched) return "";
    if (newPassword.length < 8) return "Password must be at least 8 characters";
    if (newPassword !== confirmPassword) return "Passwords do not match";
    return "";
  }, [newPassword, confirmPassword, touched]);

  const formValid = useMemo(() => {
    if (step === "mobile") return !validateSriLankanMobile9(mobile);
    if (step === "otp") return otp.replace(/\D/g, "").length === 6;
    return newPassword.length >= 8 && newPassword === confirmPassword;
  }, [step, mobile, otp, newPassword, confirmPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError("");
    if (!formValid) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }
    setLoading(true);
    try {
      const normalized = normalizeMobile(mobile);
      if (step === "mobile") {
        await requestPasswordResetOtp({ mobile: normalizeMobileNumber(normalized) });
        setStep("otp");
        setOtp("");
        setTouched(false);
        return;
      }
      if (step === "otp") {
        setStep("reset");
        setNewPassword("");
        setConfirmPassword("");
        setTouched(false);
        return;
      }
      await resetPasswordWithOtp({
        mobile: normalizeMobileNumber(normalized),
        otp: otp.replace(/\D/g, ""),
        newPassword,
        confirmPassword,
      });
      onSuccessAction?.(normalized);
      onCloseAction();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed. Please try again.");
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
      className="fp"
      onClick={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      <div className="fp-border" />
      <div className="fp-glow" />

      <div className="fp-card">
        <div className="fp-top-bar" />

        <div className="fp-bg">
          <div className="fp-blob fp-blob-1" />
          <div className="fp-blob fp-blob-2" />
          <div className="fp-blob fp-blob-3" />
          <div className="fp-grid-overlay" />
        </div>

        <div className="fp-particles">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="fp-dot"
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
        <div className="fp-header">
          <div className="fp-header-row">
            <div className="fp-icon-wrap">
              <KeyRound size={20} className="fp-key-icon" />
            </div>
            <button
              type="button"
              onClick={onCloseAction}
              className="fp-close"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
          <h2 className="fp-title">Forgot Password?</h2>
          <p className="fp-subtitle">
            {step === "mobile"
              ? "Enter your mobile number and we'll send you an OTP to reset your password."
              : step === "otp"
              ? `Enter the 6-digit OTP sent to ${normalizeMobile(mobile)}`
              : "Set a new password for your account."}
          </p>
        </div>
        <div className="fp-sep" />

        {/* Form */}
        <form
          className={`fp-form ${shake ? "fp-shake" : ""}`}
          onSubmit={handleSubmit}
        >
          {step === "mobile" ? (
            <label className="fp-field">
              <span className="fp-field-label">Mobile Number</span>
              <div className={`fp-input-wrap ${mobileError ? "is-error" : ""}`}>
                <div className="fp-input-glow" />
                <div className="fp-input-box">
                  <Phone size={16} className="fp-icon" />
                  <input
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder="eg - 7xxxxxxx"
                    inputMode="numeric"
                    className="fp-input"
                    autoFocus
                  />
                </div>
              </div>
              {mobileError && <span className="fp-err">{mobileError}</span>}
            </label>
          ) : step === "otp" ? (
            <label className="fp-field">
              <span className="fp-field-label">Enter OTP</span>
              <div className={`fp-input-wrap ${otpError ? "is-error" : ""}`}>
                <div className="fp-input-glow" />
                <div className="fp-input-box">
                  <input
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder="eg - 123456"
                    inputMode="numeric"
                    maxLength={6}
                    className="fp-input"
                    autoFocus
                  />
                </div>
              </div>
              {otpError && <span className="fp-err">{otpError}</span>}
            </label>
          ) : (
            <>
              <label className="fp-field">
                <span className="fp-field-label">New Password</span>
                <div className={`fp-input-wrap ${passwordError ? "is-error" : ""}`}>
                  <div className="fp-input-glow" />
                  <div className="fp-input-box">
                    <Lock size={16} className="fp-icon" />
                    <input
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      onBlur={() => setTouched(true)}
                      placeholder="Enter new password"
                      className="fp-input"
                      autoFocus
                    />
                    <button
                      type="button"
                      className="fp-eye"
                      onClick={() => setShowNew((p) => !p)}
                    >
                      {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </label>
              <label className="fp-field">
                <span className="fp-field-label">Confirm New Password</span>
                <div className={`fp-input-wrap ${passwordError ? "is-error" : ""}`}>
                  <div className="fp-input-glow" />
                  <div className="fp-input-box">
                    <Lock size={16} className="fp-icon" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      onBlur={() => setTouched(true)}
                      placeholder="Confirm new password"
                      className="fp-input"
                    />
                    <button
                      type="button"
                      className="fp-eye"
                      onClick={() => setShowConfirm((p) => !p)}
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                {passwordError && <span className="fp-err">{passwordError}</span>}
              </label>
            </>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {error}
            </div>
          )}

          <button
            className="fp-submit"
            type="submit"
            disabled={!formValid || loading}
          >
            <span className="fp-shimmer" />
            {loading ? (
              <span className="fp-spinner" />
            ) : (
              <>
                {step === "mobile" ? "Next" : step === "otp" ? "Verify OTP" : "Reset Password"}
                <ArrowRight size={18} />
              </>
            )}
          </button>

          <div className="fp-or">
            <span>OR</span>
          </div>

          <div className="fp-alt-row">
            <span>Remember your password?</span>
            <button
              type="button"
              onClick={onSwitchLoginAction}
              className="fp-alt-link"
            >
              Sign In →
            </button>
          </div>

          <div className="fp-alt-row">
            <span>Need help?</span>
            <button type="button" className="fp-alt-link">
              Contact Support →
            </button>
          </div>
        </form>
      </div>

      <style jsx global>{`
        .fp {
          position: relative;
          width: 100%;
          max-width: 420px;
          margin-left: auto;
          margin-right: auto;
        }

        .fp-border {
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
          animation: fpBorder 8s linear infinite;
          opacity: 0.65;
        }

        @keyframes fpBorder {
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

        .fp-glow {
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

        .fp-card {
          position: relative;
          overflow: hidden;
          border-radius: 26px;
          background: #ffffff;
          color: #0f172a;
        }

        .dark .fp-card {
          background: linear-gradient(
            155deg,
            #07101f 0%,
            #050d1a 55%,
            #040910 100%
          );
          color: #eef2ff;
        }

        .fp-top-bar {
          height: 3px;
          width: 100%;
          background: linear-gradient(90deg, #0f828c, #78b9b5, #320a6b);
          background-size: 200% 100%;
          animation: fpBorder 4s linear infinite;
        }

        .fp-bg {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }
        .fp-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(56px);
        }
        .fp-blob-1 {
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
        .fp-blob-2 {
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
        .fp-blob-3 {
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

        .fp-grid-overlay {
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

        .dark .fp-grid-overlay {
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

        .fp-particles {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }
        .fp-dot {
          position: absolute;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(15, 130, 140, 0.32);
          animation: fpFloat ease-in-out infinite;
        }

        @keyframes fpFloat {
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
        .fp-header {
          position: relative;
          padding: 24px 26px 20px;
        }

        .fp-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }

        .fp-icon-wrap {
          display: grid;
          place-items: center;
          width: 46px;
          height: 46px;
          border-radius: 14px;
          background: linear-gradient(
            135deg,
            rgba(15, 130, 140, 0.12),
            rgba(120, 185, 181, 0.08)
          );
          border: 1px solid rgba(15, 130, 140, 0.2);
        }

        .dark .fp-icon-wrap {
          background: linear-gradient(
            135deg,
            rgba(15, 130, 140, 0.18),
            rgba(120, 185, 181, 0.1)
          );
          border-color: rgba(15, 130, 140, 0.28);
        }

        .fp-key-icon {
          color: #0f828c;
        }
        .dark .fp-key-icon {
          color: #78b9b5;
        }

        .fp-close {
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
        }

        .dark .fp-close {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(120, 185, 181, 0.18);
          color: rgba(180, 200, 225, 0.75);
        }
        .fp-close:hover {
          background: rgba(15, 130, 140, 0.1);
          border-color: rgba(15, 130, 140, 0.4);
          color: #0f828c;
        }
        .dark .fp-close:hover {
          background: rgba(15, 130, 140, 0.15);
          color: #78b9b5;
        }

        .fp-title {
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1.15;
          color: #0f172a;
          margin-bottom: 10px;
        }
        .dark .fp-title {
          color: #eef2ff;
        }

        .fp-subtitle {
          font-size: 14px;
          line-height: 1.65;
          color: rgba(71, 85, 105, 0.75);
          max-width: 340px;
        }
        .dark .fp-subtitle {
          color: rgba(148, 170, 200, 0.7);
        }

        .fp-sep {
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
        .fp-form {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 18px;
          padding: 22px 26px 26px;
        }

        .fp-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .fp-field-label {
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.01em;
          color: rgba(30, 41, 59, 0.88);
        }
        .dark .fp-field-label {
          color: rgba(205, 220, 240, 0.88);
        }

        .fp-input-wrap {
          position: relative;
        }

        .fp-input-glow {
          position: absolute;
          inset: -1px;
          border-radius: 14px;
          background: linear-gradient(135deg, #0f828c, #78b9b5);
          opacity: 0;
          filter: blur(6px);
          transition: opacity 0.3s;
          pointer-events: none;
        }
        .fp-input-wrap:focus-within .fp-input-glow {
          opacity: 0.22;
        }

        .fp-input-box {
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
        .fp-input-box:focus-within {
          background: #ffffff;
          border-color: #0f828c;
          box-shadow: 0 0 0 3px rgba(15, 130, 140, 0.09);
        }
        .dark .fp-input-box {
          background: rgba(6, 14, 28, 0.88);
          border-color: rgba(120, 185, 181, 0.22);
        }
        .dark .fp-input-box:focus-within {
          background: rgba(8, 18, 36, 0.96);
          border-color: rgba(15, 130, 140, 0.55);
          box-shadow: 0 0 0 3px rgba(15, 130, 140, 0.1);
        }
        .fp-input-wrap.is-error .fp-input-box {
          border-color: rgba(239, 68, 68, 0.5);
        }

        .fp-icon {
          color: rgba(15, 130, 140, 0.55);
          flex-shrink: 0;
        }

        .fp-input {
          flex: 1;
          min-width: 0;
          background: transparent;
          border: none;
          outline: none;
          color: #0f172a;
          font-size: 14px;
        }
        .fp-input::placeholder {
          color: rgba(100, 116, 139, 0.5);
        }

        .fp-eye {
          background: none;
          border: none;
          color: rgba(15, 130, 140, 0.5);
          cursor: pointer;
          padding: 0;
          transition: color 0.2s;
          flex-shrink: 0;
        }

        .fp-eye:hover {
          color: #0f828c;
        }
        .dark .fp-eye:hover {
          color: #78b9b5;
        }
        .dark .fp-input {
          color: #e4ecff;
        }
        .dark .fp-input::placeholder {
          color: rgba(148, 170, 200, 0.38);
        }

        .fp-err {
          font-size: 12px;
          font-weight: 500;
          color: #ef4444;
        }

        /* Submit */
        .fp-submit {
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
        }

        .fp-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(15, 130, 140, 0.4);
        }
        .fp-submit:active:not(:disabled) {
          transform: translateY(0);
        }
        .fp-submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .fp-shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.26),
            transparent
          );
          transform: translateX(-100%);
          animation: fpShimmer 3s infinite;
        }
        @keyframes fpShimmer {
          to {
            transform: translateX(100%);
          }
        }

        .fp-or {
          position: relative;
          text-align: center;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: rgba(71, 85, 105, 0.55);
        }
        .dark .fp-or {
          color: rgba(148, 170, 200, 0.48);
        }
        .fp-or::before,
        .fp-or::after {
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
        .fp-or::before {
          left: 0;
        }
        .fp-or::after {
          right: 0;
        }

        .fp-alt-row {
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
        .dark .fp-alt-row {
          background: rgba(6, 14, 28, 0.5);
          border-color: rgba(120, 185, 181, 0.1);
          color: rgba(190, 210, 235, 0.68);
        }

        .fp-alt-link {
          background: none;
          border: none;
          font-size: 13px;
          font-weight: 700;
          color: #0f828c;
          cursor: pointer;
          transition: color 0.2s;
        }
        .fp-alt-link:hover {
          color: #0a6b75;
        }
        .dark .fp-alt-link {
          color: #78b9b5;
        }
        .dark .fp-alt-link:hover {
          color: #9ecfcc;
        }

        .fp-spinner {
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: fpSpin 0.7s linear infinite;
        }
        @keyframes fpSpin {
          to {
            transform: rotate(360deg);
          }
        }

        .fp-shake {
          animation: fpShake 0.4s ease;
        }
        @keyframes fpShake {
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

        @media (min-width: 1024px) and (max-width: 1279px) {
          .fp-header {
            padding: 20px 20px 16px;
          }
          .fp-title {
            font-size: 21px;
          }
          .fp-form {
            padding: 18px 20px 22px;
            gap: 14px;
          }
          .fp-input-box {
            padding: 11px 13px;
          }
          .fp-submit {
            height: 46px;
            font-size: 14px;
          }
          .fp-alt-row {
            padding: 9px 12px;
            font-size: 12px;
          }
        }

        @media (min-width: 1920px) {
          .fp-header {
            padding: 28px 30px 22px;
          }
          .fp-form {
            padding: 24px 30px 30px;
          }
        }
      `}</style>
    </div>
  );
}
