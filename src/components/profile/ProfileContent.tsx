"use client";

import {
  Camera,
  Check,
  Eye,
  EyeOff,
  Save,
  Trash2,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import useSWR from "swr";
import { useCallback, useMemo, useRef, useState } from "react";

// ============================================================================
// TYPES
// ============================================================================

type Profile = {
  fullName: string;
  username: string;
  email: string;
  bio: string;
  phone: string;
  location: string;
  address: string;
  dob: string;
};

type Password = {
  current: string;
  next: string;
  confirm: string;
};

type Status = "idle" | "saving" | "success" | "error";

type Offset = {
  x: number;
  y: number;
};

type Dimensions = {
  w: number;
  h: number;
};

type ProfilePayload = {
  profile: Profile;
  createdAt: string;
  avatar: string | null;
};

export type ProfileContentProps = {
  embedded?: boolean;
};

// ============================================================================
// CONSTANTS
// ============================================================================

const STORAGE_KEYS = {
  CREATED_AT: "dealit_user_created_at",
  AVATAR: "dealit_user_avatar",
  NAME: "dealit_user_name",
  EMAIL: "dealit_user_email",
} as const;

const INITIAL_PROFILE: Profile = {
  fullName: "",
  username: "",
  email: "",
  bio: "",
  phone: "",
  location: "",
  address: "",
  dob: "",
};

const INITIAL_PASSWORD: Password = {
  current: "",
  next: "",
  confirm: "",
};

const CROP_SIZE = 240;
const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.05;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function isValidEmail(email: string): boolean {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidImageType(type: string): boolean {
  return /image\/(png|jpeg|jpg|webp)/.test(type);
}

const fetchProfile = async (): Promise<ProfilePayload> => {
  if (typeof window === "undefined") {
    return {
      profile: INITIAL_PROFILE,
      createdAt: new Date().toISOString(),
      avatar: null,
    };
  }

  await new Promise((resolve) => setTimeout(resolve, 160));

  let created = localStorage.getItem(STORAGE_KEYS.CREATED_AT);
  if (!created) {
    created = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.CREATED_AT, created);
  }

  const storedAvatar = localStorage.getItem(STORAGE_KEYS.AVATAR);
  const savedName = localStorage.getItem(STORAGE_KEYS.NAME) ?? "";
  const savedEmail = localStorage.getItem(STORAGE_KEYS.EMAIL) ?? "";
  const baseUsername = savedEmail ? savedEmail.split("@")[0] : "";

  return {
    profile: {
      ...INITIAL_PROFILE,
      fullName: savedName,
      email: savedEmail,
      username: baseUsername,
    },
    createdAt: created,
    avatar: storedAvatar,
  };
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ProfileContent({ embedded = false }: ProfileContentProps) {
  // --------------------------------------------------------------------------
  // Data
  // --------------------------------------------------------------------------
  const { data, error: loadError, isLoading, mutate } = useSWR(
    "profile-data",
    fetchProfile,
  );

  // --------------------------------------------------------------------------
  // State - Profile & Account
  // --------------------------------------------------------------------------
  const [profileDraft, setProfileDraft] = useState<Partial<Profile>>({});
  const [avatarDraft, setAvatarDraft] = useState<string | null | undefined>(
    undefined,
  );
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  // --------------------------------------------------------------------------
  // State - Password & Settings
  // --------------------------------------------------------------------------
  const [password, setPassword] = useState<Password>(INITIAL_PASSWORD);
  const [showPw, setShowPw] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [profileVisibility, setProfileVisibility] = useState("public");
  const [deleteConfirm, setDeleteConfirm] = useState("");

  // --------------------------------------------------------------------------
  // State - Image Cropping
  // --------------------------------------------------------------------------
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [imgDims, setImgDims] = useState<Dimensions>({ w: 0, h: 0 });
  const [dragging, setDragging] = useState(false);

  // --------------------------------------------------------------------------
  // Refs
  // --------------------------------------------------------------------------
  const dragStart = useRef<Offset>({ x: 0, y: 0 });
  const offsetStart = useRef<Offset>({ x: 0, y: 0 });
  const imgRef = useRef<HTMLImageElement>(null);

  const profile = useMemo(
    () => ({ ...INITIAL_PROFILE, ...(data?.profile ?? {}), ...profileDraft }),
    [data?.profile, profileDraft],
  );

  const createdAt = data?.createdAt ?? "";

  const avatar = avatarDraft !== undefined ? avatarDraft : (data?.avatar ?? null);

  const setProfile = useCallback((next: React.SetStateAction<Profile>) => {
    setProfileDraft((prevDraft) => {
      const current = { ...INITIAL_PROFILE, ...(data?.profile ?? {}), ...prevDraft };
      return typeof next === "function" ? next(current) : next;
    });
  }, [data?.profile]);

  // --------------------------------------------------------------------------
  // Computed Values
  // --------------------------------------------------------------------------

  const validEmail = useMemo(
    () => isValidEmail(profile.email),
    [profile.email],
  );

  const canSave = useMemo(() => {
    return (
      profile.fullName.trim().length >= 2 &&
      profile.username.trim().length >= 3 &&
      validEmail
    );
  }, [profile.fullName, profile.username, validEmail]);

  const passwordValid = useMemo(() => {
    const { current, next, confirm } = password;

    if (!current && !next && !confirm) return true;

    return current.length >= 8 && next.length >= 8 && next == confirm;
  }, [password]);

  // --------------------------------------------------------------------------
  // Event Handlers - Profile
  // --------------------------------------------------------------------------

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!canSave) {
      setStatus("error");
      setError("Please complete required fields.");
      return;
    }

    if (!passwordValid) {
      setStatus("error");
      setError("Please update your password fields.");
      return;
    }

    setStatus("saving");

    const timer = window.setTimeout(() => {
      setStatus("success");

      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.NAME, profile.fullName);
        localStorage.setItem(STORAGE_KEYS.EMAIL, profile.email);
        if (avatar) localStorage.setItem(STORAGE_KEYS.AVATAR, avatar);
      }

      mutate();
    }, 800);

    return () => window.clearTimeout(timer);
  };

  const handleCancel = () => {
    if (!data) return;
    setProfileDraft({});
    setAvatarDraft(undefined);
    setPassword(INITIAL_PASSWORD);
    setStatus("idle");
    setError("");
  };

  const handleFile = (file?: File | null) => {
    if (!file) return;
    if (!isValidImageType(file.type)) {
      setError("Please upload a JPG, PNG, or WEBP image.");
      setStatus("error");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setRawImage(reader.result as string);
      setCropOpen(true);
      setZoom(MIN_ZOOM);
      setOffset({ x: 0, y: 0 });
    };
    reader.readAsDataURL(file);
  };

  const handleCropApply = () => {
    if (!imgRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = CROP_SIZE;
    canvas.height = CROP_SIZE;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = imgRef.current;
    const baseScale = Math.max(CROP_SIZE / imgDims.w, CROP_SIZE / imgDims.h);
    const scale = baseScale * zoom;

    const sx = (imgDims.w / 2 - offset.x / scale) - CROP_SIZE / (2 * scale);
    const sy = (imgDims.h / 2 - offset.y / scale) - CROP_SIZE / (2 * scale);

    ctx.drawImage(
      img,
      sx,
      sy,
      CROP_SIZE / scale,
      CROP_SIZE / scale,
      0,
      0,
      CROP_SIZE,
      CROP_SIZE,
    );

    const dataUrl = canvas.toDataURL("image/png");
    setAvatarDraft(dataUrl);
    setCropOpen(false);
    setRawImage(null);
  };

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
    offsetStart.current = { ...offset };
  };

  const onDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;

    const baseScale = Math.max(CROP_SIZE / imgDims.w, CROP_SIZE / imgDims.h);
    const scale = baseScale * zoom;

    const maxX = Math.max(0, (imgDims.w * scale - CROP_SIZE) / 2);
    const maxY = Math.max(0, (imgDims.h * scale - CROP_SIZE) / 2);

    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    setOffset({
      x: clamp(offsetStart.current.x + dx, -maxX, maxX),
      y: clamp(offsetStart.current.y + dy, -maxY, maxY),
    });
  };

  const endDrag = () => {
    setDragging(false);
  };

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------

  return (
    <div className={embedded ? "profile-embedded" : "profile-page"}>
      <main className={embedded ? "profile-shell embedded" : "profile-shell"}>
        {isLoading && (
          <div className="profile-card skeleton">
            <div className="skeleton-line wide" />
            <div className="skeleton-grid">
              <div className="skeleton-block" />
              <div className="skeleton-block" />
              <div className="skeleton-block" />
            </div>
            <div className="skeleton-line" />
            <div className="skeleton-line" />
          </div>
        )}

        {!isLoading && loadError && (
          <div className="profile-card">
            <StatusBanner type="error" message="Failed to load profile." />
          </div>
        )}

        {!isLoading && !loadError && (
          <form className="profile-card" onSubmit={handleSave}>
            <ProfileHeader
              avatar={avatar}
              createdAt={createdAt}
              onFileChange={handleFile}
            />

            {status === "success" && (
              <StatusBanner
                type="success"
                message="Profile updated successfully."
              />
            )}
            {status === "error" && error && (
              <StatusBanner type="error" message={error} />
            )}

            <ProfileInformationSection
              profile={profile}
              validEmail={validEmail}
              onProfileChange={setProfile}
            />

            <AccountSettingsSection
              password={password}
              showPw={showPw}
              passwordValid={passwordValid}
              emailNotifications={emailNotifications}
              profileVisibility={profileVisibility}
              onPasswordChange={setPassword}
              onTogglePassword={() => setShowPw((s) => !s)}
              onEmailNotificationsChange={setEmailNotifications}
              onProfileVisibilityChange={setProfileVisibility}
            />

            <DangerZoneSection
              deleteConfirm={deleteConfirm}
              onDeleteConfirmChange={setDeleteConfirm}
            />

            <FormActions
              canSave={canSave}
              status={status}
              onCancel={handleCancel}
            />
          </form>
        )}
      </main>

      {cropOpen && rawImage && (
        <CropModal
          rawImage={rawImage}
          zoom={zoom}
          offset={offset}
          imgRef={imgRef}
          onClose={() => setCropOpen(false)}
          onZoomChange={setZoom}
          onDragStart={startDrag}
          onDrag={onDrag}
          onDragEnd={endDrag}
          onImageLoad={(w, h) => setImgDims({ w, h })}
          onApply={handleCropApply}
        />
      )}

      <Styles />
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTS
// ============================================================================

type ProfileHeaderProps = {
  avatar: string | null;
  createdAt: string;
  onFileChange: (file?: File | null) => void;
};

function ProfileHeader({
  avatar,
  createdAt,
  onFileChange,
}: ProfileHeaderProps) {
  return (
    <div className="profile-header">
      <div className="avatar-wrap">
        <div className="avatar">
          {avatar ? (
            <Image src={avatar} alt="Profile" fill sizes="96px" />
          ) : (
            <User className="h-8 w-8" />
          )}
        </div>
        <label className="upload-btn">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => onFileChange(e.target.files?.[0])}
          />
          <Camera className="h-4 w-4" />
          Change Photo
        </label>
      </div>
      <div>
        <h1>Profile Settings</h1>
        <p>Manage your personal info and preferences.</p>
        <div className="meta">
          <span>
            Member since: {createdAt ? new Date(createdAt).toDateString() : "--"}
          </span>
        </div>
      </div>
    </div>
  );
}

type StatusBannerProps = {
  type: "success" | "error";
  message: string;
};

function StatusBanner({ type, message }: StatusBannerProps) {
  const Icon = type === "success" ? Check : X;

  return (
    <div className={`banner ${type}`}>
      <Icon className="h-4 w-4" />
      {message}
    </div>
  );
}

type ProfileInformationSectionProps = {
  profile: Profile;
  validEmail: boolean;
  onProfileChange: React.Dispatch<React.SetStateAction<Profile>>;
};

function ProfileInformationSection({
  profile,
  validEmail,
  onProfileChange,
}: ProfileInformationSectionProps) {
  const updateField = (field: keyof Profile) => (value: string) => {
    onProfileChange((p) => ({ ...p, [field]: value }));
  };

  return (
    <section className="section">
      <h2>Profile Information</h2>
      <div className="grid">
        <FormField
          label="Full Name *"
          value={profile.fullName}
          onChange={updateField("fullName")}
          placeholder="Your full name"
        />

        <FormField
          label="Username *"
          value={profile.username}
          onChange={updateField("username")}
          placeholder="Username"
        />

        <div className="field">
          <label>Email *</label>
          <input
            type="email"
            value={profile.email}
            onChange={(e) => updateField("email")(e.target.value)}
            placeholder="you@example.com"
          />
          {!validEmail && (
            <span className="error-text">Please enter a valid email.</span>
          )}
        </div>

        <FormField
          label="Phone (optional)"
          value={profile.phone}
          onChange={updateField("phone")}
          placeholder="+94 71 234 5678"
        />

        <FormField
          label="Location"
          value={profile.location}
          onChange={updateField("location")}
          placeholder="Colombo, Sri Lanka"
        />

        <div className="field">
          <label>Date of Birth</label>
          <input
            type="date"
            value={profile.dob}
            onChange={(e) => updateField("dob")(e.target.value)}
          />
        </div>

        <div className="field full">
          <label>Address</label>
          <textarea
            rows={3}
            value={profile.address}
            onChange={(e) => updateField("address")(e.target.value)}
            placeholder="Delivery address"
          />
        </div>

        <div className="field full">
          <label>Bio</label>
          <textarea
            rows={3}
            value={profile.bio}
            onChange={(e) => updateField("bio")(e.target.value)}
            placeholder="Tell bidders about yourself"
          />
        </div>
      </div>
    </section>
  );
}

type AccountSettingsSectionProps = {
  password: Password;
  showPw: boolean;
  passwordValid: boolean;
  emailNotifications: boolean;
  profileVisibility: string;
  onPasswordChange: React.Dispatch<React.SetStateAction<Password>>;
  onTogglePassword: () => void;
  onEmailNotificationsChange: React.Dispatch<React.SetStateAction<boolean>>;
  onProfileVisibilityChange: React.Dispatch<React.SetStateAction<string>>;
};

function AccountSettingsSection({
  password,
  showPw,
  passwordValid,
  emailNotifications,
  profileVisibility,
  onPasswordChange,
  onTogglePassword,
  onEmailNotificationsChange,
  onProfileVisibilityChange,
}: AccountSettingsSectionProps) {
  return (
    <section className="section">
      <h2>Account Settings</h2>

      <div className="grid">
        <div className="field">
          <label>Current Password</label>
          <div className="password">
            <input
              type={showPw ? "text" : "password"}
              value={password.current}
              onChange={(e) =>
                onPasswordChange((prev) => ({
                  ...prev,
                  current: e.target.value,
                }))
              }
              placeholder="Enter current password"
            />
            <button type="button" onClick={onTogglePassword}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="field">
          <label>New Password</label>
          <div className="password">
            <input
              type={showPw ? "text" : "password"}
              value={password.next}
              onChange={(e) =>
                onPasswordChange((prev) => ({
                  ...prev,
                  next: e.target.value,
                }))
              }
              placeholder="Enter new password"
            />
            <button type="button" onClick={onTogglePassword}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="field">
          <label>Confirm Password</label>
          <div className="password">
            <input
              type={showPw ? "text" : "password"}
              value={password.confirm}
              onChange={(e) =>
                onPasswordChange((prev) => ({
                  ...prev,
                  confirm: e.target.value,
                }))
              }
              placeholder="Re-enter new password"
            />
            <button type="button" onClick={onTogglePassword}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {!passwordValid && (
            <span className="error-text">
              Passwords must be at least 8 characters and match.
            </span>
          )}
        </div>

        <div className="field">
          <label>Email Notifications</label>
          <div className="toggle-row">
            <input
              id="emailNotifications"
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => onEmailNotificationsChange(e.target.checked)}
            />
            <label htmlFor="emailNotifications">Enable updates</label>
          </div>
        </div>

        <div className="field">
          <label>Profile Visibility</label>
          <select
            value={profileVisibility}
            onChange={(e) => onProfileVisibilityChange(e.target.value)}
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
            <option value="friends">Bidders Only</option>
          </select>
        </div>
      </div>
    </section>
  );
}

type DangerZoneSectionProps = {
  deleteConfirm: string;
  onDeleteConfirmChange: (value: string) => void;
};

function DangerZoneSection({
  deleteConfirm,
  onDeleteConfirmChange,
}: DangerZoneSectionProps) {
  return (
    <section className="section danger">
      <h2>Account Deactivation</h2>
      <p>
        Type DELETE to deactivate your account. This action can be undone within
        30 days.
      </p>
      <div className="delete-row">
        <input
          value={deleteConfirm}
          onChange={(e) => onDeleteConfirmChange(e.target.value)}
          placeholder="Type DELETE to confirm"
        />
        <button
          type="button"
          className="delete"
          disabled={deleteConfirm !== "DELETE"}
        >
          <Trash2 size={16} />
          Deactivate
        </button>
      </div>
    </section>
  );
}

type FormActionsProps = {
  canSave: boolean;
  status: Status;
  onCancel: () => void;
};

function FormActions({ canSave, status, onCancel }: FormActionsProps) {
  return (
    <div className="actions">
      <button type="button" className="ghost" onClick={onCancel}>
        Cancel
      </button>
      <button
        type="submit"
        className="primary"
        disabled={!canSave || status === "saving"}
      >
        {status === "saving" ? (
          <span className="spinner" />
        ) : (
          <>
            <Save size={16} />
            Save Changes
          </>
        )}
      </button>
    </div>
  );
}

type FormFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
};

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: FormFieldProps) {
  return (
    <div className="field">
      <label>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

type CropModalProps = {
  rawImage: string;
  zoom: number;
  offset: Offset;
  imgRef: React.RefObject<HTMLImageElement>;
  onClose: () => void;
  onZoomChange: (zoom: number) => void;
  onDragStart: (e: React.PointerEvent<HTMLDivElement>) => void;
  onDrag: (e: React.PointerEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onImageLoad: (width: number, height: number) => void;
  onApply: () => void;
};

function CropModal({
  rawImage,
  zoom,
  offset,
  imgRef,
  onClose,
  onZoomChange,
  onDragStart,
  onDrag,
  onDragEnd,
  onImageLoad,
  onApply,
}: CropModalProps) {
  return (
    <div className="crop-overlay" role="dialog" aria-modal="true">
      <div className="crop-card">
        <div className="crop-header">
          <h3>Crop your photo</h3>
          <button type="button" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div
          className="crop-area"
          onPointerDown={onDragStart}
          onPointerMove={onDrag}
          onPointerUp={onDragEnd}
          onPointerLeave={onDragEnd}
        >
          <Image
            ref={imgRef}
            src={rawImage}
            alt="Crop preview"
            width={640}
            height={480}
            unoptimized
            onLoad={(e) => {
              const img = e.currentTarget;
              onImageLoad(img.naturalWidth, img.naturalHeight);
            }}
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            }}
          />
        </div>

        <div className="crop-controls">
          <span>Zoom</span>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={ZOOM_STEP}
            value={zoom}
            onChange={(e) => onZoomChange(Number(e.target.value))}
          />
          <button type="button" className="primary" onClick={onApply}>
            <Check size={16} />
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}

function Styles() {
  return (
    <style jsx global>{`
      :root {
        --bg: #f8fafc;
        --card: #ffffff;
        --border: #e2e8f0;
        --text: #0f172a;
        --muted: #64748b;
        --primary: #14b8a6;
        --primary-strong: #0d9488;
        --success: #10b981;
        --danger: #ef4444;
        --shadow: 0 16px 50px rgba(15, 23, 42, 0.1);
      }

      .dark {
        --bg: #0b1220;
        --card: #121826;
        --border: #243049;
        --text: #f8fafc;
        --muted: #94a3b8;
        --primary: #14b8a6;
        --primary-strong: #0d9488;
        --shadow: 0 30px 70px rgba(0, 0, 0, 0.5);
      }

      body {
        background: var(--bg);
        color: var(--text);
      }

      .profile-page,
      .profile-embedded {
        min-height: 100vh;
        background: var(--bg);
      }

      .profile-embedded {
        min-height: 100%;
        height: 100%;
        overflow-y: auto;
      }

      .profile-shell {
        max-width: 1200px;
        margin: 0 auto;
        padding: 120px 24px 80px;
      }

      .profile-shell.embedded {
        max-width: 1100px;
        padding: 24px 20px 40px;
      }

      .profile-embedded::-webkit-scrollbar {
        width: 8px;
      }

      .profile-embedded::-webkit-scrollbar-track {
        background: rgba(15, 23, 42, 0.35);
      }

      .profile-embedded::-webkit-scrollbar-thumb {
        background: rgba(148, 163, 184, 0.4);
        border-radius: 999px;
      }

      .profile-card {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 24px;
        padding: 32px;
        box-shadow: var(--shadow);
        display: flex;
        flex-direction: column;
        gap: 28px;
        position: relative;
        overflow: hidden;
      }

      .profile-card.skeleton {
        gap: 16px;
      }

      .skeleton-line {
        height: 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #1f2937 0%, #334155 50%, #1f2937 100%);
        background-size: 200% 100%;
        animation: shimmer 1.6s infinite;
      }

      .skeleton-line.wide {
        height: 28px;
      }

      .skeleton-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 12px;
      }

      .skeleton-block {
        height: 100px;
        border-radius: 16px;
        background: linear-gradient(90deg, #1f2937 0%, #334155 50%, #1f2937 100%);
        background-size: 200% 100%;
        animation: shimmer 1.6s infinite;
      }

      @keyframes shimmer {
        0% {
          background-position: 0% 50%;
        }
        100% {
          background-position: 100% 50%;
        }
      }

      .profile-card::before {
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

      .profile-card > * {
        position: relative;
        z-index: 1;
      }

      .profile-header {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 24px;
        align-items: center;
      }

      .avatar-wrap {
        display: flex;
        flex-direction: column;
        gap: 12px;
        align-items: center;
      }

      .avatar {
        width: 96px;
        height: 96px;
        border-radius: 24px;
        background: rgba(20, 184, 166, 0.15);
        display: grid;
        place-items: center;
        overflow: hidden;
        position: relative;
        border: 2px solid rgba(20, 184, 166, 0.4);
      }

      .avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .upload-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        font-weight: 600;
        color: var(--primary);
        cursor: pointer;
      }

      .upload-btn input {
        display: none;
      }

      .meta {
        margin-top: 8px;
        font-size: 12px;
        color: var(--muted);
      }

      .section {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .section h2 {
        font-size: 18px;
        font-weight: 700;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
      }

      .field {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .field.full {
        grid-column: 1 / -1;
      }

      .field input,
      .field textarea,
      .field select {
        background: transparent;
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 10px 12px;
        color: var(--text);
        outline: none;
      }

      .field label {
        font-size: 13px;
        color: var(--muted);
        font-weight: 600;
      }

      .password {
        display: flex;
        align-items: center;
        gap: 8px;
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 8px 12px;
      }

      .password input {
        border: none;
        flex: 1;
        background: transparent;
        color: var(--text);
      }

      .password button {
        background: transparent;
        border: none;
        color: var(--muted);
        cursor: pointer;
      }

      .toggle-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .error-text {
        color: var(--danger);
        font-size: 12px;
      }

      .banner {
        padding: 12px 16px;
        border-radius: 12px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 600;
      }

      .banner.success {
        background: rgba(16, 185, 129, 0.12);
        color: var(--success);
      }

      .banner.error {
        background: rgba(239, 68, 68, 0.12);
        color: var(--danger);
      }

      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
      }

      .actions .ghost {
        border: 1px solid var(--border);
        background: transparent;
        padding: 10px 16px;
        border-radius: 10px;
        color: var(--text);
      }

      .actions .primary {
        background: var(--primary);
        color: white;
        border-radius: 10px;
        padding: 10px 18px;
        border: none;
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .spinner {
        width: 18px;
        height: 18px;
        border: 2px solid rgba(255, 255, 255, 0.4);
        border-top-color: white;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }

      .danger {
        border: 1px solid rgba(239, 68, 68, 0.3);
        background: rgba(239, 68, 68, 0.06);
        padding: 16px;
        border-radius: 16px;
      }

      .delete-row {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }

      .delete {
        background: rgba(239, 68, 68, 0.15);
        color: var(--danger);
        border: 1px solid rgba(239, 68, 68, 0.3);
        padding: 10px 16px;
        border-radius: 10px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .crop-overlay {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.7);
        display: grid;
        place-items: center;
        z-index: 10000;
      }

      .crop-card {
        width: min(90vw, 520px);
        background: var(--card);
        border-radius: 20px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .crop-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .crop-area {
        width: 100%;
        height: 280px;
        overflow: hidden;
        border-radius: 18px;
        background: rgba(15, 23, 42, 0.1);
        display: grid;
        place-items: center;
        cursor: grab;
      }

      .crop-area img {
        max-width: none;
        max-height: none;
        user-select: none;
        pointer-events: none;
      }

      .crop-controls {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .crop-controls input {
        flex: 1;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (max-width: 768px) {
        .profile-header {
          grid-template-columns: 1fr;
          text-align: center;
        }

        .actions {
          flex-direction: column;
          align-items: stretch;
        }
      }
    `}</style>
  );
}
