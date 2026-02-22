"use client";

export const ADMIN_EMAIL = "admin@syntaurix.com";
export const ADMIN_PASSWORD = "admin";
export const ADMIN_AUTH_KEY = "dealit_admin_auth";
const ADMIN_AUTH_EVENT = "admin-auth-changed";

export function isAdminLoggedIn() {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(ADMIN_AUTH_KEY) === "1";
}

export function loginAdmin(email: string, password: string) {
  const ok = email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD;
  if (!ok || typeof window === "undefined") return false;
  localStorage.setItem(ADMIN_AUTH_KEY, "1");
  window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
  return true;
}

export function logoutAdmin() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ADMIN_AUTH_KEY);
  window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
}

export function subscribeAdminAuth(handler: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(ADMIN_AUTH_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(ADMIN_AUTH_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
