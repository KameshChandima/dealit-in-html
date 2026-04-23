"use client";

import { useClickOutside } from "@/hooks/useClickOutside";
import { checkProfileCompletion, registerUser, setLoggedIn } from "@/lib/api";
import { normalizeMobileNumber, validateSriLankanMobile9 } from "@/lib/mobile";
import { Eye, EyeOff, Lock, Phone, X } from "lucide-react";
import { useMemo, useState } from "react";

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
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState({
    firstName: false,
    lastName: false,
    mobile: false,
    addressLine1: false,
    city: false,
    district: false,
    postalCode: false,
    password: false,
    confirm: false,
  });

  const nameError = useMemo(() => {
    if (!touched.firstName && !touched.lastName) return "";
    if (firstName.trim().length < 2 || lastName.trim().length < 2)
      return "Please enter a valid first and last name";
    return "";
  }, [firstName, lastName, touched.firstName, touched.lastName]);

  const mobileError = useMemo(() => {
    if (!touched.mobile) return "";
    return validateSriLankanMobile9(mobile);
  }, [mobile, touched.mobile]);

  const passwordError = useMemo(() => {
    if (!touched.password) return "";
    if (password.length < 8) return "Password must be at least 8 characters";
    return "";
  }, [password, touched.password]);

  const confirmError = useMemo(() => {
    if (!touched.confirm) return "";
    if (password !== confirmPassword) return "Passwords do not match";
    return "";
  }, [password, confirmPassword, touched.confirm]);

  const formValid =
    firstName.trim().length >= 2 &&
    lastName.trim().length >= 2 &&
    !validateSriLankanMobile9(mobile) &&
    addressLine1.trim().length >= 3 &&
    city.trim().length >= 2 &&
    district.trim().length >= 2 &&
    postalCode.trim().length >= 3 &&
    password.length >= 8 &&
    password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setTouched({
      firstName: true,
      lastName: true,
      mobile: true,
      addressLine1: true,
      city: true,
      district: true,
      postalCode: true,
      password: true,
      confirm: true,
    });
    if (!formValid) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }
    setLoading(true);
    try {
      await registerUser({
        mobile: String(normalizeMobileNumber(mobile)),
        password: password.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim() || undefined,
        city: city.trim(),
        district: district.trim(),
        postalCode: postalCode.trim(),
      });
      setLoading(false);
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
      setLoading(false);
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
      setShake(true);
      setTimeout(() => setShake(false), 450);
    }
  };

  const popupRef = useClickOutside<HTMLDivElement>(onCloseAction, true);

  return (
    <div
      ref={popupRef}
      className="ca-popup"
      onClick={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      {/* Animated gradient border */}
      <div className="ca-border" />
      <div className="ca-outer-glow" />

      {/* Card */}
      <div className="ca-card">
        <div className="ca-top-bar" />

        {/* Atmospheric bg */}
        <div className="ca-bg" aria-hidden="true">
          <div className="ca-blob ca-blob-1" />
          <div className="ca-blob ca-blob-2" />
          <div className="ca-blob ca-blob-3" />
          <div className="ca-grid" />
        </div>

        {/* Floating particles */}
        <div className="ca-particles" aria-hidden="true">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="ca-particle"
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
        <div className="ca-header">
          <div>
            <p className="ca-kicker">GETTING STARTED</p>
            <h2 className="ca-title">Create Your Account</h2>
          </div>
          <button
            type="button"
            onClick={onCloseAction}
            className="ca-close"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="ca-sep" />

        {/* Form */}
        <form
          className={`ca-form ${shake ? "ca-shake" : ""}`}
          onSubmit={handleSubmit}
        >
          {/* First Name */}
          <label className="ca-field">
            <span className="ca-label">First Name</span>
            <div className={`ca-input-wrap ${nameError ? "is-error" : ""}`}>
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, firstName: true }))}
                  placeholder="Enter your first name"
                  className="ca-input"
                />
              </div>
            </div>
          </label>

          {/* Last Name */}
          <label className="ca-field">
            <span className="ca-label">Last Name</span>
            <div className={`ca-input-wrap ${nameError ? "is-error" : ""}`}>
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, lastName: true }))}
                  placeholder="Enter your last name"
                  className="ca-input"
                />
              </div>
            </div>
          </label>
          {nameError && <span className="ca-err">{nameError}</span>}

          {/* Mobile */}
          <label className="ca-field">
            <span className="ca-label">Mobile Number</span>
            <div className={`ca-input-wrap ${mobileError ? "is-error" : ""}`}>
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <Phone size={16} className="ca-icon" />
                <input
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, mobile: true }))}
                  placeholder="eg - 7xxxxxxx"
                  inputMode="numeric"
                  type="tel"
                  className="ca-input"
                />
              </div>
            </div>
            {mobileError && <span className="ca-err">{mobileError}</span>}
          </label>

          {/* Address Line 1 */}
          <label className="ca-field">
            <span className="ca-label">Address Line 1</span>
            <div className={`ca-input-wrap ${touched.addressLine1 && addressLine1.trim().length < 3 ? "is-error" : ""}`}>
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <input
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, addressLine1: true }))}
                  placeholder="eg - No 123, Galle Road"
                  className="ca-input"
                />
              </div>
            </div>
            {touched.addressLine1 && addressLine1.trim().length < 3 && (
              <span className="ca-err">Please enter your address</span>
            )}
          </label>

          {/* Address Line 2 (optional) */}
          <label className="ca-field">
            <span className="ca-label">Address Line 2 (optional)</span>
            <div className="ca-input-wrap">
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <input
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="eg - Apartment 4B"
                  className="ca-input"
                />
              </div>
            </div>
          </label>

          {/* City */}
          <label className="ca-field">
            <span className="ca-label">City</span>
            <div className={`ca-input-wrap ${touched.city && city.trim().length < 2 ? "is-error" : ""}`}>
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, city: true }))}
                  placeholder="eg - Colombo"
                  className="ca-input"
                />
              </div>
            </div>
            {touched.city && city.trim().length < 2 && (
              <span className="ca-err">Please enter your city</span>
            )}
          </label>

          {/* District */}
          <label className="ca-field">
            <span className="ca-label">District</span>
            <div className={`ca-input-wrap ${touched.district && district.trim().length < 2 ? "is-error" : ""}`}>
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <input
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, district: true }))}
                  placeholder="eg - Colombo"
                  className="ca-input"
                />
              </div>
            </div>
            {touched.district && district.trim().length < 2 && (
              <span className="ca-err">Please enter your district</span>
            )}
          </label>

          {/* Postal Code */}
          <label className="ca-field">
            <span className="ca-label">Postal Code</span>
            <div className={`ca-input-wrap ${touched.postalCode && postalCode.trim().length < 3 ? "is-error" : ""}`}>
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <input
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, postalCode: true }))}
                  placeholder="eg - 10100"
                  inputMode="numeric"
                  className="ca-input"
                />
              </div>
            </div>
            {touched.postalCode && postalCode.trim().length < 3 && (
              <span className="ca-err">Please enter your postal code</span>
            )}
          </label>

          {/* Password */}
          <label className="ca-field">
            <span className="ca-label">Password</span>
            <div className={`ca-input-wrap ${passwordError ? "is-error" : ""}`}>
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <Lock size={16} className="ca-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                  placeholder="Enter your password"
                  className="ca-input"
                />
                <button
                  type="button"
                  className="ca-eye"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {passwordError && <span className="ca-err">{passwordError}</span>}
          </label>

          {/* Confirm Password */}
          <label className="ca-field">
            <span className="ca-label">Confirm Password</span>
            <div className={`ca-input-wrap ${confirmError ? "is-error" : ""}`}>
              <div className="ca-input-glow" />
              <div className="ca-input-box">
                <Lock size={16} className="ca-icon" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, confirm: true }))}
                  placeholder="Re enter the password to confirm"
                  className="ca-input"
                />
                <button
                  type="button"
                  className="ca-eye"
                  onClick={() => setShowConfirmPassword((p) => !p)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {confirmError && <span className="ca-err">{confirmError}</span>}
          </label>

          {/* Submit */}
          <button
            className="ca-submit"
            type="submit"
            disabled={!formValid || loading}
          >
            <span className="ca-shimmer" />
            {loading ? <span className="ca-spinner" /> : "Create Account"}
          </button>
          {error && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="ca-or">
            <span>OR</span>
          </div>

          <div className="ca-alt-row">
            <span>Already have an account?</span>
            <button
              type="button"
              onClick={onSwitchLoginAction}
              className="ca-alt-btn"
            >
              Sign In
            </button>
          </div>

          <div className="ca-alt-row">
            <span>Need it faster?</span>
            <button
              type="button"
              onClick={onSwitchQuickAction}
              className="ca-alt-btn"
            >
              Quick Register
            </button>
          </div>
        </form>
      </div>

      <style jsx global>{`
        /* ── Create Account Popup ── */

        .ca-popup {
          position: relative;
          width: 100%;
          max-width: 420px;
          margin-left: auto;
          margin-right: auto;
        }

        /* Animated gradient border */
        .ca-border {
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
          animation: caBorder 8s linear infinite;
          opacity: 0.65;
        }

        @keyframes caBorder {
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
        .ca-outer-glow {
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
        .ca-card {
          position: relative;
          overflow: hidden;
          border-radius: 26px;
          /* Light mode */
          background: #ffffff;
          color: #0f172a;
        }

        .dark .ca-card {
          background: linear-gradient(
            155deg,
            #07101f 0%,
            #050d1a 55%,
            #040910 100%
          );
          color: #eef2ff;
        }

        /* Top colour accent bar */
        .ca-top-bar {
          height: 3px;
          width: 100%;
          background: linear-gradient(90deg, #0f828c, #78b9b5, #320a6b);
          background-size: 200% 100%;
          animation: caBorder 4s linear infinite;
        }

        /* Background atmosphere */
        .ca-bg {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }

        .ca-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(56px);
        }

        .ca-blob-1 {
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

        .ca-blob-2 {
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

        .ca-blob-3 {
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

        .ca-grid {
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

        .dark .ca-grid {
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

        /* Floating particles */
        .ca-particles {
          pointer-events: none;
          position: absolute;
          inset: 0;
        }

        .ca-particle {
          position: absolute;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(15, 130, 140, 0.32);
          animation: caFloat ease-in-out infinite;
        }

        @keyframes caFloat {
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

        /* ── Header ── */
        .ca-header {
          position: relative;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          padding: 26px 26px 20px;
        }

        .ca-kicker {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(71, 85, 105, 0.65);
          margin-bottom: 6px;
        }

        .dark .ca-kicker {
          color: rgba(148, 170, 195, 0.65);
        }

        .ca-title {
          font-size: 26px;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1.15;
          color: #0f172a;
        }

        .dark .ca-title {
          color: #eef2ff;
        }

        .ca-close {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          border-radius: 13px;
          border: 1px solid rgba(15, 130, 140, 0.2);
          background: rgba(248, 250, 252, 0.9);
          color: #475569;
          cursor: pointer;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .dark .ca-close {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(120, 185, 181, 0.18);
          color: rgba(180, 200, 225, 0.75);
        }

        .ca-close:hover {
          background: rgba(15, 130, 140, 0.1);
          border-color: rgba(15, 130, 140, 0.4);
          color: #0f828c;
        }

        .dark .ca-close:hover {
          background: rgba(15, 130, 140, 0.15);
          color: #78b9b5;
        }

        /* Separator */
        .ca-sep {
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

        /* ── Form ── */
        .ca-form {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 22px 26px 26px;
        }

        .ca-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .ca-label {
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.01em;
          color: rgba(30, 41, 59, 0.88);
        }

        .dark .ca-label {
          color: rgba(205, 220, 240, 0.88);
        }

        /* Input wrapper */
        .ca-input-wrap {
          position: relative;
        }

        .ca-input-glow {
          position: absolute;
          inset: -1px;
          border-radius: 14px;
          background: linear-gradient(135deg, #0f828c, #78b9b5);
          opacity: 0;
          filter: blur(6px);
          transition: opacity 0.3s;
          pointer-events: none;
        }

        .ca-input-wrap:focus-within .ca-input-glow {
          opacity: 0.22;
        }

        .ca-input-box {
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

        .ca-input-box:focus-within {
          background: #ffffff;
          border-color: #0f828c;
          box-shadow: 0 0 0 3px rgba(15, 130, 140, 0.09);
        }

        .dark .ca-input-box {
          background: rgba(6, 14, 28, 0.88);
          border-color: rgba(120, 185, 181, 0.22);
        }

        .dark .ca-input-box:focus-within {
          background: rgba(8, 18, 36, 0.96);
          border-color: rgba(15, 130, 140, 0.55);
          box-shadow: 0 0 0 3px rgba(15, 130, 140, 0.1);
        }

        .ca-input-wrap.is-error .ca-input-box {
          border-color: rgba(239, 68, 68, 0.5);
        }

        .ca-icon {
          color: rgba(15, 130, 140, 0.55);
          flex-shrink: 0;
        }

        .ca-input {
          flex: 1;
          min-width: 0;
          background: transparent;
          border: none;
          outline: none;
          color: #0f172a;
          font-size: 14px;
        }

        .ca-input::placeholder {
          color: rgba(100, 116, 139, 0.5);
        }

        .dark .ca-input {
          color: #e4ecff;
        }

        .dark .ca-input::placeholder {
          color: rgba(148, 170, 200, 0.38);
        }

        .ca-eye {
          background: none;
          border: none;
          color: rgba(15, 130, 140, 0.5);
          cursor: pointer;
          padding: 0;
          transition: color 0.2s;
          flex-shrink: 0;
        }

        .ca-eye:hover {
          color: #0f828c;
        }

        .dark .ca-eye:hover {
          color: #78b9b5;
        }

        .ca-err {
          font-size: 12px;
          font-weight: 500;
          color: #ef4444;
        }

        .ca-err-inline {
          margin-left: 8px;
        }

        /* Confirm password checkbox row */
        .ca-confirm-row {
          display: flex;
          align-items: center;
          gap: 0;
          flex-wrap: wrap;
        }

        .ca-confirm-label {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }

        .ca-check-native {
          display: none;
        }

        .ca-check-box {
          width: 18px;
          height: 18px;
          border-radius: 6px;
          border: 1.5px solid rgba(120, 185, 181, 0.45);
          background: rgba(255, 255, 255, 0.9);
          transition: all 0.2s;
          position: relative;
          flex-shrink: 0;
        }

        .dark .ca-check-box {
          background: rgba(6, 14, 28, 0.85);
          border-color: rgba(120, 185, 181, 0.3);
        }

        .ca-check-native:checked + .ca-check-box {
          background: linear-gradient(135deg, #0f828c, #78b9b5);
          border-color: #0f828c;
        }

        .ca-check-native:checked + .ca-check-box::after {
          content: "✓";
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          color: white;
          font-size: 12px;
          font-weight: 800;
        }

        .ca-confirm-text {
          font-size: 14px;
          font-weight: 600;
          color: rgba(30, 41, 59, 0.85);
        }

        .dark .ca-confirm-text {
          color: rgba(205, 220, 240, 0.88);
        }

        /* Submit button */
        .ca-submit {
          position: relative;
          height: 52px;
          border-radius: 14px;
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
          margin-top: 4px;
        }

        .ca-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(15, 130, 140, 0.42);
        }

        .ca-submit:active:not(:disabled) {
          transform: translateY(0);
        }

        .ca-submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .ca-shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.26),
            transparent
          );
          transform: translateX(-100%);
          animation: caShimmer 3s infinite;
        }

        @keyframes caShimmer {
          to {
            transform: translateX(100%);
          }
        }

        /* OR divider */
        .ca-or {
          position: relative;
          text-align: center;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: rgba(71, 85, 105, 0.55);
        }

        .dark .ca-or {
          color: rgba(148, 170, 200, 0.48);
        }

        .ca-or::before,
        .ca-or::after {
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

        .ca-or::before {
          left: 0;
        }

        .ca-or::after {
          right: 0;
        }

        /* Alt action rows */
        .ca-alt-row {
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

        .dark .ca-alt-row {
          background: rgba(6, 14, 28, 0.5);
          border-color: rgba(120, 185, 181, 0.1);
          color: rgba(190, 210, 235, 0.68);
        }

        .ca-alt-btn {
          background: none;
          border: none;
          font-size: 13px;
          font-weight: 700;
          color: #0f828c;
          cursor: pointer;
          transition: color 0.2s;
        }

        .ca-alt-btn:hover {
          color: #0a6b75;
        }

        .dark .ca-alt-btn {
          color: #78b9b5;
        }

        .dark .ca-alt-btn:hover {
          color: #9ecfcc;
        }

        /* Spinner */
        .ca-spinner {
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: caSpin 0.7s linear infinite;
        }

        @keyframes caSpin {
          to {
            transform: rotate(360deg);
          }
        }

        /* Shake */
        .ca-shake {
          animation: caShake 0.4s ease;
        }

        @keyframes caShake {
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
          .ca-header {
            padding: 20px 20px 16px;
          }
          .ca-title {
            font-size: 22px;
          }
          .ca-form {
            padding: 18px 20px 22px;
            gap: 13px;
          }
          .ca-input-box {
            padding: 11px 13px;
          }
          .ca-submit {
            height: 47px;
            font-size: 14px;
          }
          .ca-alt-row {
            padding: 9px 12px;
            font-size: 12px;
          }
        }

        @media (min-width: 1920px) {
          .ca-header {
            padding: 30px 30px 22px;
          }
          .ca-form {
            padding: 24px 30px 30px;
          }
        }
      `}</style>
    </div>
  );
}
