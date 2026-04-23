import type { User, UserFormValues, UserStatus, UserType } from "./types";

export const statusStyles: Record<UserStatus, { label: string; dot: string; badge: string }> = {
  active: { label: "Active", dot: "bg-emerald-500", badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  suspended: { label: "Suspended", dot: "bg-amber-500", badge: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  banned: { label: "Banned", dot: "bg-rose-500", badge: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
  locked: { label: "Locked", dot: "bg-orange-500", badge: "bg-orange-500/15 text-orange-300 border-orange-500/30" },
};

export function formatCurrencyLkr(amount: number) {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value: string) {
  const dt = new Date(value);
  return new Intl.DateTimeFormat("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(dt);
}

export function formatDateTime(value: string) {
  const dt = new Date(value);
  return new Intl.DateTimeFormat("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(dt);
}

export function initialsOf(user: Pick<User, "firstName" | "lastName">) {
  return `${user.firstName.slice(0, 1)}${user.lastName.slice(0, 1)}`.toUpperCase();
}

export function getUserTypeLabel(type: UserType) {
  if (type === "buyer") return "Buyer";
  if (type === "seller") return "Seller";
  return "Both";
}

export function userToFormValues(user: User): UserFormValues {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone ?? "",
    username: user.username,
    userType: user.userType,
    status: user.status,
    bio: user.bio ?? "",
    address: user.address?.line1 ?? "",
    city: user.address?.city ?? "",
    state: user.address?.state ?? "",
    postalCode: user.address?.postalCode ?? "",
    country: user.address?.country ?? "",
    emailVerified: user.verification.emailVerified,
    phoneVerified: user.verification.phoneVerified,
    idVerified: user.verification.idVerified,
    commissionRate: user.commissionRate,
  };
}

export function buildDefaultUserFormValues(): UserFormValues {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    username: "",
    userType: "buyer",
    status: "active",
    bio: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    emailVerified: false,
    phoneVerified: false,
    idVerified: false,
    commissionRate: 5,
  };
}

export function validateUserForm(values: UserFormValues) {
  const errors: Partial<Record<keyof UserFormValues, string>> = {};

  if (!values.firstName.trim()) errors.firstName = "First name is required";
  if (!values.lastName.trim()) errors.lastName = "Last name is required";
  if (!values.email.trim()) errors.email = "Email is required";
  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter a valid email";
  if (!values.username.trim()) errors.username = "Username is required";
  if (values.commissionRate < 0 || values.commissionRate > 100) {
    errors.commissionRate = "Commission must be between 0 and 100";
  }

  return errors;
}

export function generatePassword() {
  return `Dealit#${Math.random().toString(36).slice(-8)}`;
}
