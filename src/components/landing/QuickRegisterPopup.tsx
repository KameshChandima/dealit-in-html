"use client";

import { useClickOutside } from "@/hooks/useClickOutside";
import { checkProfileCompletion, setLoggedIn, quickRegisterUser, setToken, verifyOTPAndRegister } from "@/lib/api";
import { normalizeMobile, normalizeMobileNumber, validateSriLankanMobile9 } from "@/lib/mobile";
import { Phone, X, Sparkles, Zap, ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";

type QuickRegisterPopupProps = {
  onCloseAction: () => void;
  onSuccessAction: () => void;
  onSwitchLoginAction?: () => void;
  onSwitchSignupAction?: () => void;
};

export default function QuickRegisterPopup({
  onCloseAction,
  onSuccessAction,
  onSwitchLoginAction,
  onSwitchSignupAction,
}: QuickRegisterPopupProps) {
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string>("");

  const mobileError = useMemo(() => {
    if (!touched) return "";
    return validateSriLankanMobile9(mobile);
  }, [mobile, touched]);

  const otpError = useMemo(() => {
    if (!touched) return "";
    if (otp.replace(/\D/g, "").length !== 6)
      return "OTP must be 6 digits";
    return "";
  }, [otp, touched]);

  const mobileFormValid = useMemo(
    () => !validateSriLankanMobile9(mobile),
    [mobile],
  );

  const otpFormValid = useMemo(
    () => otp.replace(/\D/g, "").length === 6,
    [otp],
  );

  const handleMobileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!mobileFormValid) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      const response = await quickRegisterUser({
        mobile: String(normalizeMobileNumber(mobile)),
      });
      // Move to OTP step
      setStep("otp");
      setOtp("");
      setTouched(false);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Registration failed. Please try again.";
      const lowerErrorMsg = errorMsg.toLowerCase();
      // Hide backend conflict details and show a fixed message.
      if (
        lowerErrorMsg.includes("already registered") ||
        lowerErrorMsg.includes("registered") ||
        lowerErrorMsg.includes("already exist") ||
        lowerErrorMsg.includes("already exists") ||
        lowerErrorMsg.includes("conflict") ||
        lowerErrorMsg.includes("409")
      ) {
        setError("number already exsist");
      } else {
        setError(errorMsg);
      }
      setShake(true);
      setTimeout(() => setShake(false), 450);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!otpFormValid) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      const response = await verifyOTPAndRegister({
        mobile: String(normalizeMobileNumber(mobile)),
        otp: otp.replace(/\D/g, ""),
      });
      
      // Store the user data
      if (response) {
        const responseAny = response as unknown as {
          userId?: unknown;
          userEmail?: unknown;
          userName?: unknown;
          payload?: { userId?: unknown; userEmail?: unknown; userName?: unknown };
        };
        const userId = responseAny.payload?.userId ?? responseAny.userId;
        const userEmail = responseAny.payload?.userEmail ?? responseAny.userEmail;
        const userName =
          (responseAny.payload?.userName ?? responseAny.userName) ||
          normalizeMobile(mobile);

        if (userId) {
          localStorage.setItem("dealit_user_id", String(userId));
        }
        if (userEmail) {
          localStorage.setItem("dealit_user_email", String(userEmail));
        }
        localStorage.setItem("dealit_user_name", String(userName));
      }
      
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
      setError(err instanceof Error ? err.message : "OTP verification failed. Please try again.");
      setShake(true);
      setTimeout(() => setShake(false), 450);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToMobile = () => {
    setStep("mobile");
    setOtp("");
    setError("");
    setTouched(false);
  };

  const popupRef = useClickOutside<HTMLDivElement>(onCloseAction, true);

  return (
    <div
      ref={popupRef}
      className="qp"
      onClick={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      <div className="qp-border" />
      <div className="qp-glow" />

      <div className="qp-card">
        <div className="qp-top-bar" />

        <div className="qp-bg">
          <div className="qp-blob qp-blob-1" />
          <div className="qp-blob qp-blob-2" />
          <div className="qp-blob qp-blob-3" />
          <div className="qp-grid-overlay" />
        </div>

        <div className="qp-particles">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="qp-dot"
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
        <div className="qp-header">
          <div className="qp-header-top">
            {step === "otp" && (
              <button
                type="button"
                onClick={handleBackToMobile}
                className="qp-back"
                aria-label="Back"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <span className="qp-badge">
              <Zap size={12} className="qp-badge-icon" />
              Quick Start
            </span>
            <button
              type="button"
              onClick={onCloseAction}
              className="qp-close"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
          <p className="qp-kicker">Fast track</p>
          <h2 className="qp-title">
            {step === "mobile" ? "Register in seconds" : "Verify Your Number"}
          </h2>
          <p className="qp-subtitle">
            {step === "mobile"
              ? "Get verified and start bidding instantly"
              : `We sent an OTP to ${mobile.replace(/\D/g, "")}`}
          </p>
        </div>
        <div className="qp-sep" />

        {/* Form */}
        <form
          className={`qp-form ${shake ? "qp-shake" : ""}`}
          onSubmit={step === "mobile" ? handleMobileSubmit : handleOtpSubmit}
        >
          {step === "mobile" ? (
            <>
              <label className="qp-field">
                <span className="qp-field-label">Mobile Number</span>
                <div className={`qp-input-wrap ${mobileError ? "is-error" : ""}`}>
                  <div className="qp-input-glow" />
                  <div className="qp-input-box">
                    <Phone size={16} className="qp-icon" />
                    <input
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      onBlur={() => setTouched(true)}
                      placeholder="eg - 7xxxxxxx"
                      inputMode="numeric"
                      className="qp-input"
                    />
                  </div>
                </div>
                {mobileError && <span className="qp-err">{mobileError}</span>}
              </label>

              {/* Info box */}
              <div className="qp-info">
                <div className="qp-info-icon">
                  <Sparkles size={15} />
                </div>
                <p className="qp-info-text">
                  You&apos;ll receive an OTP to verify your number. Complete your
                  profile later to start bidding.
                </p>
              </div>

              {error && (
                <div className="qp-error-box">
                  <p className="qp-error-text">{error}</p>
                </div>
              )}

              <button
                className="qp-submit"
                type="submit"
                disabled={!mobileFormValid || loading}
              >
                <span className="qp-shimmer" />
                {loading ? (
                  <span className="qp-spinner" />
                ) : (
                  <>
                    <Zap size={17} />
                    Send OTP &amp; Verify
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <label className="qp-field">
                <span className="qp-field-label">Enter OTP</span>
                <div className={`qp-input-wrap ${otpError ? "is-error" : ""}`}>
                  <div className="qp-input-glow" />
                  <div className="qp-input-box">
                    <input
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      onBlur={() => setTouched(true)}
                      placeholder="eg - 123456"
                      inputMode="numeric"
                      maxLength={6}
                      className="qp-input"
                      autoFocus
                    />
                  </div>
                </div>
                {otpError && <span className="qp-err">{otpError}</span>}
              </label>

              {/* Info box for OTP */}
              <div className="qp-info">
                <div className="qp-info-icon">
                  <Sparkles size={15} />
                </div>
                <p className="qp-info-text">
                  Enter the 6-digit code sent to your mobile number. This will be
                  your temporary password.
                </p>
              </div>

              {error && (
                <div className="qp-error-box">
                  <p className="qp-error-text">{error}</p>
                </div>
              )}

              <button
                className="qp-submit"
                type="submit"
                disabled={!otpFormValid || loading}
              >
                <span className="qp-shimmer" />
                {loading ? (
                  <span className="qp-spinner" />
                ) : (
                  <>
                    <Zap size={17} />
                    Verify &amp; Register
                  </>
                )}
              </button>
            </>
          )}

          {step === "mobile" && (
            <>
              <div className="qp-or">
                <span>OR</span>
              </div>

              <div className="qp-alt-row">
                <span>Want the full form?</span>
                <button
                  type="button"
                  onClick={onSwitchSignupAction}
                  className="qp-alt-link"
                >
                  Complete Registration →
                </button>
              </div>
              <div className="qp-alt-row">
                <span>Already have an account?</span>
                <button
                  type="button"
                  onClick={onSwitchLoginAction}
                  className="qp-alt-link"
                >
                  Sign In →
                </button>
              </div>
            </>
          )}
        </form>
      </div>

      <style jsx global>{`
        .qp {
          position: relative;
          width: 100%;
          max-width: 420px;
          margin-left: auto;
          margin-right: auto;
        }

        .qp-border {
          position: absolute;
          inset: -2px;
          border-radius: 28px;
          background: linear-gradient(
            135deg,
            #78b9b5,
            #0f828c,
            #320a6b,
            #78b9b5
          );
          background-size: 300% 300%;
          animation: qpBorder 8s linear infinite;
          opacity: 0.65;
        }

        @keyframes qpBorder {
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

        .qp-glow {
          position: absolute;
          inset: -18px;
          border-radius: 38px;
          background: linear-gradient(
            135deg,
            rgba(120, 185, 181, 0.16),
            rgba(15, 130, 140, 0.1),
            rgba(50, 10, 107, 0.12)
          );
          filter: blur(26px);
        }

        .qp-card {
          position: relative;
          overflow: hidden;
          border-radius: 26px;
          background: #ffffff;
          color: #0f172a;
        }

        .dark .qp-card {
          background: linear-gradient(
            155deg,
            #07101f 0%,
            #050d1a 55%,
            #040910 100%
          );
          color: #eef2ff;
        }

        .qp-top-bar {
          height: 3px;
          width: 100%;
          background: linear-gradient(90deg, #78b9b5, #0f828c, #320a6b);
          background-size: 200% 100%;
          animation: qpBorder 4s linear infinite;
        }

        .qp-bg {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }
        .qp-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(56px);
        }
        .qp-blob-1 {
          left: -20%;
          top: -20%;
          width: 420px;
          height: 420px;
          background: radial-gradient(
            circle,
            rgba(120, 185, 181, 0.13),
            transparent 70%
          );
        }
        .qp-blob-2 {
          right: -20%;
          top: 0;
          width: 360px;
          height: 360px;
          background: radial-gradient(
            circle,
            rgba(15, 130, 140, 0.09),
            transparent 70%
          );
        }
        .qp-blob-3 {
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

        .qp-grid-overlay {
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

        .dark .qp-grid-overlay {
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

        .qp-particles {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }
        .qp-dot {
          position: absolute;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(120, 185, 181, 0.32);
          animation: qpFloat ease-in-out infinite;
        }

        @keyframes qpFloat {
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

        .qp-header {
          position: relative;
          padding: 22px 26px 18px;
        }

        .qp-header-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
        }

        .qp-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 20px;
          border: 1px solid rgba(120, 185, 181, 0.35);
          background: rgba(120, 185, 181, 0.1);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #78b9b5;
        }

        .dark .qp-badge {
          border-color: rgba(120, 185, 181, 0.28);
          background: rgba(120, 185, 181, 0.08);
        }

        .qp-badge-icon {
          animation: qpPulse 2s ease-in-out infinite;
        }
        @keyframes qpPulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.45;
          }
        }

        .qp-close {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 12px;
          border: 1px solid rgba(120, 185, 181, 0.22);
          background: rgba(248, 250, 252, 0.9);
          color: #475569;
          cursor: pointer;
          transition: all 0.2s;
        }

        .dark .qp-close {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(120, 185, 181, 0.18);
          color: rgba(180, 200, 225, 0.75);
        }
        .qp-close:hover {
          background: rgba(120, 185, 181, 0.12);
          border-color: rgba(120, 185, 181, 0.4);
          color: #0f828c;
        }
        .dark .qp-close:hover {
          background: rgba(120, 185, 181, 0.12);
          color: #78b9b5;
        }

        .qp-back {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 12px;
          border: 1px solid rgba(120, 185, 181, 0.22);
          background: rgba(248, 250, 252, 0.9);
          color: #475569;
          cursor: pointer;
          transition: all 0.2s;
          margin-right: auto;
        }

        .dark .qp-back {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(120, 185, 181, 0.18);
          color: rgba(180, 200, 225, 0.75);
        }
        .qp-back:hover {
          background: rgba(120, 185, 181, 0.12);
          border-color: rgba(120, 185, 181, 0.4);
          color: #0f828c;
        }
        .dark .qp-back:hover {
          background: rgba(120, 185, 181, 0.12);
          color: #78b9b5;
        }

        .qp-kicker {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(71, 85, 105, 0.65);
          margin-bottom: 5px;
        }
        .dark .qp-kicker {
          color: rgba(148, 170, 195, 0.65);
        }

        .qp-title {
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1.15;
          color: #0f172a;
          margin-bottom: 6px;
        }
        .dark .qp-title {
          color: #eef2ff;
        }

        .qp-subtitle {
          font-size: 13px;
          color: rgba(71, 85, 105, 0.7);
          font-weight: 400;
        }
        .dark .qp-subtitle {
          color: rgba(148, 170, 200, 0.65);
        }

        .qp-sep {
          height: 1px;
          margin: 0 26px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(120, 185, 181, 0.2),
            rgba(15, 130, 140, 0.15),
            transparent
          );
        }

        .qp-form {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 18px;
          padding: 22px 26px 26px;
        }

        .qp-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .qp-field-label {
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.01em;
          color: rgba(30, 41, 59, 0.88);
        }
        .dark .qp-field-label {
          color: rgba(205, 220, 240, 0.88);
        }

        .qp-input-wrap {
          position: relative;
        }

        .qp-input-glow {
          position: absolute;
          inset: -1px;
          border-radius: 14px;
          background: linear-gradient(135deg, #78b9b5, #0f828c);
          opacity: 0;
          filter: blur(6px);
          transition: opacity 0.3s;
          pointer-events: none;
        }
        .qp-input-wrap:focus-within .qp-input-glow {
          opacity: 0.22;
        }

        .qp-input-box {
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
        .qp-input-box:focus-within {
          background: #ffffff;
          border-color: #0f828c;
          box-shadow: 0 0 0 3px rgba(15, 130, 140, 0.09);
        }
        .dark .qp-input-box {
          background: rgba(6, 14, 28, 0.88);
          border-color: rgba(120, 185, 181, 0.22);
        }
        .dark .qp-input-box:focus-within {
          background: rgba(8, 18, 36, 0.96);
          border-color: rgba(15, 130, 140, 0.55);
          box-shadow: 0 0 0 3px rgba(15, 130, 140, 0.1);
        }
        .qp-input-wrap.is-error .qp-input-box {
          border-color: rgba(239, 68, 68, 0.5);
        }

        .qp-icon {
          color: rgba(120, 185, 181, 0.65);
          flex-shrink: 0;
        }

        .qp-input {
          flex: 1;
          min-width: 0;
          background: transparent;
          border: none;
          outline: none;
          color: #0f172a;
          font-size: 14px;
        }
        .qp-input::placeholder {
          color: rgba(100, 116, 139, 0.5);
        }
        .dark .qp-input {
          color: #e4ecff;
        }
        .dark .qp-input::placeholder {
          color: rgba(148, 170, 200, 0.38);
        }

        .qp-err {
          font-size: 12px;
          font-weight: 500;
          color: #ef4444;
        }

        /* Info box */
        .qp-info {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 13px 15px;
          border-radius: 13px;
          border: 1px solid rgba(16, 185, 129, 0.25);
          background: linear-gradient(
            135deg,
            rgba(16, 185, 129, 0.08),
            rgba(16, 185, 129, 0.04)
          );
        }

        .dark .qp-info {
          background: linear-gradient(
            135deg,
            rgba(6, 78, 59, 0.35),
            rgba(6, 78, 59, 0.15)
          );
          border-color: rgba(16, 185, 129, 0.2);
        }

        .qp-info-icon {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border-radius: 9px;
          background: rgba(16, 185, 129, 0.15);
          color: #10b981;
          flex-shrink: 0;
        }

        .dark .qp-info-icon {
          background: rgba(16, 185, 129, 0.12);
        }

        .qp-info-text {
          font-size: 13px;
          line-height: 1.6;
          color: rgba(30, 41, 59, 0.78);
        }
        .dark .qp-info-text {
          color: rgba(200, 218, 238, 0.78);
        }

        /* Submit */
        .qp-submit {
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

        .qp-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(15, 130, 140, 0.4);
        }
        .qp-submit:active:not(:disabled) {
          transform: translateY(0);
        }
        .qp-submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .qp-shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.26),
            transparent
          );
          transform: translateX(-100%);
          animation: qpShimmer 3s infinite;
        }
        @keyframes qpShimmer {
          to {
            transform: translateX(100%);
          }
        }

        .qp-or {
          position: relative;
          text-align: center;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: rgba(71, 85, 105, 0.55);
        }
        .dark .qp-or {
          color: rgba(148, 170, 200, 0.48);
        }
        .qp-or::before,
        .qp-or::after {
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
        .qp-or::before {
          left: 0;
        }
        .qp-or::after {
          right: 0;
        }

        .qp-alt-row {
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
        .dark .qp-alt-row {
          background: rgba(6, 14, 28, 0.5);
          border-color: rgba(120, 185, 181, 0.1);
          color: rgba(190, 210, 235, 0.68);
        }

        .qp-alt-link {
          background: none;
          border: none;
          font-size: 13px;
          font-weight: 700;
          color: #0f828c;
          cursor: pointer;
          transition: color 0.2s;
        }
        .qp-alt-link:hover {
          color: #0a6b75;
        }
        .dark .qp-alt-link {
          color: #78b9b5;
        }
        .dark .qp-alt-link:hover {
          color: #9ecfcc;
        }

        .qp-spinner {
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: qpSpin 0.7s linear infinite;
        }
        @keyframes qpSpin {
          to {
            transform: rotate(360deg);
          }
        }

        .qp-shake {
          animation: qpShake 0.4s ease;
        }
        @keyframes qpShake {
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

        /* Error box */
        .qp-error-box {
          padding: 12px 14px;
          border-radius: 12px;
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(239, 68, 68, 0.04));
          border: 1px solid rgba(239, 68, 68, 0.25);
          margin: -8px 0 4px 0;
        }

        .qp-error-text {
          font-size: 13px;
          color: #dc2626;
          margin: 0;
        }

        .dark .qp-error-box {
          background: linear-gradient(135deg, rgba(127, 29, 29, 0.3), rgba(127, 29, 29, 0.15));
          border-color: rgba(239, 68, 68, 0.2);
        }

        .dark .qp-error-text {
          color: #fca5a5;
        }

        @media (min-width: 1024px) and (max-width: 1279px) {
          .qp-header {
            padding: 18px 20px 14px;
          }
          .qp-title {
            font-size: 21px;
          }
          .qp-form {
            padding: 18px 20px 22px;
            gap: 14px;
          }
          .qp-input-box {
            padding: 11px 13px;
          }
          .qp-submit {
            height: 46px;
            font-size: 14px;
          }
          .qp-alt-row {
            padding: 9px 12px;
            font-size: 12px;
          }
        }

        @media (min-width: 1920px) {
          .qp-header {
            padding: 26px 30px 20px;
          }
          .qp-form {
            padding: 24px 30px 30px;
          }
        }
      `}</style>
    </div>
  );
}
