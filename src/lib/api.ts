type ApiFetchOptions = RequestInit & {
    idempotencyKey?: string;
    includeAuth?: boolean;
};
type ApiErrorShape = {
    status?: number;
    detail?: string;
    errorCode?: string;
    message?: string;
    [key: string]: unknown;
};
type ApiEnvelope = {
    payload?: {
        token?: string;
        firstName?: string;
        lastName?: string;
        addressLine1?: string;
        [key: string]: unknown;
    };
    [key: string]: unknown;
};

export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export type UserContext = {
    userId: string;
    userEmail: string;
    userName: string;
};

const AUTH_KEY = "dealit_logged_in";
const TOKEN_KEY = "dealit_auth_token";
const MOBILE_KEY = "dealit_mobile";
const ACCOUNT_LOCKED_KEY = "dealit_account_locked";
const LOGIN_ATTEMPTS_KEY = "dealit_login_attempts";

export class ApiError extends Error {
    status?: number;
    errorCode?: string;
    payload?: ApiErrorShape;
    constructor(message: string, options?: { status?: number; errorCode?: string; payload?: ApiErrorShape }) {
        super(message);
        this.name = "ApiError";
        this.status = options?.status;
        this.errorCode = options?.errorCode;
        this.payload = options?.payload;
    }
}

// ============ TOKEN MANAGEMENT ============
export function setToken(token: string, mobile?: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(TOKEN_KEY, token);
    if (mobile) {
        localStorage.setItem(MOBILE_KEY, mobile);
    }
}

export function getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
}

export function removeToken() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(MOBILE_KEY);
}

export function getMobileNumber(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(MOBILE_KEY);
}

export function setAccountLocked(mobile: string, locked: boolean) {
    if (typeof window === "undefined") return;
    if (locked) {
        localStorage.setItem(`${ACCOUNT_LOCKED_KEY}_${mobile}`, "true");
    } else {
        localStorage.removeItem(`${ACCOUNT_LOCKED_KEY}_${mobile}`);
    }
}

function normalizeMobile(mobile: string) {
    return mobile.replace(/\D/g, "");
}

function readFailedAttempts(mobile: string) {
    if (typeof window === "undefined") return 0;
    const raw = localStorage.getItem(`${LOGIN_ATTEMPTS_KEY}_${normalizeMobile(mobile)}`);
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : 0;
}

function writeFailedAttempts(mobile: string, count: number) {
    if (typeof window === "undefined") return;
    localStorage.setItem(`${LOGIN_ATTEMPTS_KEY}_${normalizeMobile(mobile)}`, String(Math.max(0, count)));
}

function resetFailedAttempts(mobile: string) {
    if (typeof window === "undefined") return;
    localStorage.removeItem(`${LOGIN_ATTEMPTS_KEY}_${normalizeMobile(mobile)}`);
}

export function isAccountLocked(mobile: string): boolean {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(`${ACCOUNT_LOCKED_KEY}_${mobile}`) === "true";
}

export function getUserContext(): UserContext {
    if (typeof window === "undefined") {
        return {
            userId: "00000000-0000-0000-0000-000000000000",
            userEmail: "",
            userName: "Guest",
        };
    }

    const idKey = "dealit_user_id";
    const emailKey = "dealit_user_email";
    const nameKey = "dealit_user_name";

    let userId = localStorage.getItem(idKey);
    if (!userId) {
        userId = crypto.randomUUID();
        localStorage.setItem(idKey, userId);
    }

    const userEmail = localStorage.getItem(emailKey)?.trim() ?? "";

    const mobile = localStorage.getItem(MOBILE_KEY) ?? "";
    let userName = localStorage.getItem(nameKey)?.trim() ?? "";
    if (!userName) {
        userName = mobile || `Bidder ${userId.slice(0, 5)}`;
        localStorage.setItem(nameKey, userName);
    }

    return { userId, userEmail, userName };
}

export function clearUserContext() {
    if (typeof window === "undefined") return;
    localStorage.removeItem("dealit_user_id");
    localStorage.removeItem("dealit_user_email");
    localStorage.removeItem("dealit_user_name");
    localStorage.removeItem(AUTH_KEY);
    window.dispatchEvent(new Event("auth-changed"));
}

export function setLoggedIn(value: boolean) {
    if (typeof window === "undefined") return;
    localStorage.setItem(AUTH_KEY, value ? "1" : "0");
    window.dispatchEvent(new Event("auth-changed"));
}

export function isLoggedIn() {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(AUTH_KEY) === "1";
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}) {
    const { idempotencyKey, includeAuth = true, headers, ...rest } = options;
    const mergedHeaders = new Headers(headers);

    if (!mergedHeaders.has("Content-Type") && !(rest.body instanceof FormData)) {
        mergedHeaders.set("Content-Type", "application/json");
    }

    if (includeAuth && typeof window !== "undefined") {
        const { userId, userEmail, userName } = getUserContext();
        mergedHeaders.set("X-User-Id", userId);
        if (userEmail) mergedHeaders.set("X-User-Email", userEmail);
        if (userName) mergedHeaders.set("X-User-Name", userName);
    }

    if (idempotencyKey) {
        mergedHeaders.set("Idempotency-Key", idempotencyKey);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        headers: mergedHeaders,
    });

    if (!response.ok) {
        let parsedData: ApiErrorShape | null = null;
        let detail = "";
        try {
            const data = (await response.json()) as ApiErrorShape;
            parsedData = data;
            detail = data?.detail ? String(data.detail) : JSON.stringify(data);
        } catch {
            detail = await response.text();
        }
        throw new ApiError(detail || `Request failed: ${response.status}`, {
            status: response.status,
            errorCode: parsedData?.errorCode ? String(parsedData.errorCode) : undefined,
            payload: parsedData ?? undefined,
        });
    }

    return (await response.json()) as T;
}

export async function apiFetchWithAuth<T>(path: string, options: ApiFetchOptions = {}) {
    const { idempotencyKey, headers, ...rest } = options;
    const mergedHeaders = new Headers(headers);

    if (!mergedHeaders.has("Content-Type") && !(rest.body instanceof FormData)) {
        mergedHeaders.set("Content-Type", "application/json");
    }

    const token = getToken();
    if (token) {
        mergedHeaders.set("Authorization", `Bearer ${token}`);
    }

    if (idempotencyKey) {
        mergedHeaders.set("Idempotency-Key", idempotencyKey);
    }

    const normalizedPath = path.replace(/^\/admin\/v1\/users\/admin\/v1\/users\//, "/admin/v1/users/");
    const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
        ...rest,
        headers: mergedHeaders,
    });

    if (!response.ok) {
        let parsedData: ApiErrorShape | null = null;
        let detail = "";
        try {
            const data = (await response.json()) as ApiErrorShape;
            parsedData = data;
            detail = data?.detail ? String(data.detail) : JSON.stringify(data);
        } catch {
            detail = await response.text();
        }
        throw new ApiError(detail || `Request failed: ${response.status}`, {
            status: response.status,
            errorCode: parsedData?.errorCode ? String(parsedData.errorCode) : undefined,
            payload: parsedData ?? undefined,
        });
    }

    return (await response.json()) as T;
}

export function resolveMediaUrl(path: string) {
    if (!path) return path;
    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }
    if (path.startsWith("/")) {
        return `${API_BASE_URL}${path}`;
    }
    return `${API_BASE_URL}/${path}`;
}

// ============ AUTHENTICATION APIs ============

// Full Registration with all details
export async function registerUser(data: {
    mobile: string;
    password: string;
    firstName: string;
    lastName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    district: string;
    postalCode: string;
}) {
    try {
        const response = await apiFetch<ApiEnvelope>("/auth/v1/user/register", {
            method: "POST",
            includeAuth: false,
            body: JSON.stringify(data),
        });
        if (response.payload?.token) {
            setToken(response.payload.token, data.mobile);
        }
        return response;
    } catch (error) {
        throw error;
    }
}

// Quick Register with just mobile
export async function quickRegisterUser(data: {
    mobile: string;
}) {
    try {
        const response = await apiFetch<ApiEnvelope>("/auth/v1/user/quick-register", {
            method: "POST",
            includeAuth: false,
            body: JSON.stringify(data),
        });
        // Some environments return a token directly on quick-register (no OTP).
        if (response.payload?.token) {
            setToken(response.payload.token, data.mobile);
        }
        return response;
    } catch (error) {
        throw error;
    }
}

// Verify OTP and Register
export async function verifyOTPAndRegister(data: {
    mobile: string;
    otp: string;
}) {
    try {
        const response = await apiFetch<ApiEnvelope>("/auth/v1/user/verify-otp", {
            method: "POST",
            includeAuth: false,
            body: JSON.stringify(data),
        });
        if (response.payload?.token) {
            setToken(response.payload.token, data.mobile);
        }
        return response;
    } catch (error) {
        throw error;
    }
}

// Request password reset OTP
export async function requestPasswordResetOtp(data: { mobile: number }) {
    const response = await apiFetch<Record<string, unknown>>("/auth/v1/user/forgot-password", {
        method: "POST",
        includeAuth: false,
        body: JSON.stringify({ mobile: data.mobile }),
    });
    return response;
}

// Reset password using OTP
export async function resetPasswordWithOtp(data: {
    mobile: number;
    otp: string;
    newPassword: string;
    confirmPassword: string;
}) {
    const response = await apiFetch<Record<string, unknown>>("/auth/v1/user/reset-password", {
        method: "POST",
        includeAuth: false,
        body: JSON.stringify({
            mobile: data.mobile,
            otp: data.otp,
            newPassword: data.newPassword,
            confirmPassword: data.confirmPassword,
        }),
    });
    return response;
}

// Login User with account lock detection
export async function loginUser(data: {
    mobile: string;
    password: string;
}) {
    try {
        const response = await apiFetch<ApiEnvelope>("/auth/v1/user/login", {
            method: "POST",
            includeAuth: false,
            body: JSON.stringify(data),
        });
        
        if (response.payload?.token) {
            setToken(response.payload.token, data.mobile);
            // Clear account locked status on successful login
            setAccountLocked(data.mobile, false);
            resetFailedAttempts(data.mobile);
        }
        
        return response;
    } catch (error) {
        const errorMsg = error instanceof Error ? error.message : "";
        const apiError = error instanceof ApiError ? error : null;
        const hasLockedCode = apiError?.errorCode === "ACCOUNT_LOCKED";
        const isUnauthorized = apiError?.status === 401;
        const nextAttempts = isUnauthorized ? readFailedAttempts(data.mobile) + 1 : readFailedAttempts(data.mobile);
        if (isUnauthorized) {
            writeFailedAttempts(data.mobile, nextAttempts);
        }
        const lockByAttempts = isUnauthorized && nextAttempts >= 5;
        // Check if account is locked
        if (
            hasLockedCode ||
            lockByAttempts ||
            errorMsg.includes("locked") ||
            errorMsg.includes("account blocked") ||
            errorMsg.includes("5 attempts")
        ) {
            setAccountLocked(data.mobile, true);
            throw new Error("Account locked due to too many failed login attempts. Click 'Raise Support Ticket' to unlock.");
        }
        throw error;
    }
}

// ============ USER APIs ============

// Complete User Profile (for quick-registered users)
export async function completeUserProfile(data: {
    firstName: string;
    lastName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    district: string;
    postalCode: string;
}) {
    try {
        const response = await apiFetchWithAuth<Record<string, unknown>>("/user/v1/user/complete-profile", {
            method: "POST",
            body: JSON.stringify(data),
        });
        return response;
    } catch (error) {
        throw error;
    }
}

// Update User Profile
export async function updateUserProfile(data: {
    firstName?: string;
    lastName?: string;
    mobile?: string;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    district?: string;
    postalCode?: string;
}) {
    try {
        const response = await apiFetchWithAuth<Record<string, unknown>>("/user/v1/update-user", {
            method: "PATCH",
            body: JSON.stringify(data),
        });
        return response;
    } catch (error) {
        throw error;
    }
}

// Change Password
export async function changeUserPassword(data: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}) {
    try {
        const response = await apiFetchWithAuth<Record<string, unknown>>("/user/v1/change-password", {
            method: "PATCH",
            body: JSON.stringify(data),
        });
        return response;
    } catch (error) {
        throw error;
    }
}

// Get Current User Details
export async function getCurrentUser() {
    try {
        const response = await apiFetchWithAuth<ApiEnvelope>("/user/v1/current-user", {
            method: "GET",
        });
        return response;
    } catch (error) {
        throw error;
    }
}

// ============ ADMIN APIs ============

// Get All Users (paginated)
export async function getAllUsers(page: number, size: number) {
    try {
        const response = await apiFetchWithAuth<Record<string, unknown>>(
            `/admin/v1/users?page=${page}&size=${size}`,
            {
                method: "GET",
            }
        );
        return response;
    } catch (error) {
        throw error;
    }
}

// Get User by Mobile
export async function getUserByMobile(mobile: string) {
    try {
        const response = await apiFetchWithAuth<Record<string, unknown>>(
            `/admin/v1/users/${mobile}`,
            {
                method: "GET",
            }
        );
        return response;
    } catch (error) {
        throw error;
    }
}

// Update User Details (Admin)
export async function adminUpdateUser(mobile: string, data: {
    firstName?: string;
    lastName?: string;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    district?: string;
    postalCode?: string;
}) {
    try {
        const response = await apiFetchWithAuth<Record<string, unknown>>(
            `/admin/v1/users/${mobile}`,
            {
                method: "PATCH",
                body: JSON.stringify(data),
            }
        );
        return response;
    } catch (error) {
        throw error;
    }
}

// Delete User (Admin)
export async function adminDeleteUser(mobile: string) {
    try {
        const response = await apiFetchWithAuth<Record<string, unknown>>(
            `/admin/v1/users/${mobile}`,
            {
                method: "DELETE",
            }
        );
        return response;
    } catch (error) {
        throw error;
    }
}

// Unlock User Account (Admin)
export async function adminUnlockUser(mobile: string) {
    try {
        const response = await apiFetchWithAuth<Record<string, unknown>>(
            `/admin/v1/users/${mobile}/unlock`,
            {
                method: "PATCH",
            }
        );
        return response;
    } catch (error) {
        throw error;
    }
}

// Update User Role (Admin)
export async function adminUpdateUserRole(mobile: string, role: string) {
    try {
        const response = await apiFetchWithAuth<Record<string, unknown>>(
            `/admin/v1/users/${mobile}/role`,
            {
                method: "PATCH",
                body: JSON.stringify({ role }),
            }
        );
        return response;
    } catch (error) {
        throw error;
    }
}

// ============ UTILITY: Check Profile Completion ============

export async function checkProfileCompletion() {
    try {
        const user = await getCurrentUser();
        
        // Check if profile is incomplete (missing required fields)
        const isProfileComplete = user?.payload?.firstName && 
                                 user?.payload?.lastName && 
                                 user?.payload?.addressLine1;
        
        return {
            isComplete: isProfileComplete,
            user: user?.payload,
        };
    } catch (error) {
        return {
            isComplete: false,
            user: null,
            error,
        };
    }
}

// ============ SUPPORT TICKET SYSTEM ============

export async function createAccountUnlockTicket(
    mobile: string,
    data?: {
        ticketType?: string;
        description?: string;
        category?: string;
    }
) {
    try {
        // Call the support ticket API endpoint
        const response = await apiFetchWithAuth<Record<string, unknown>>(
            `/support/v1/ticket`,
            {
                method: "POST",
                body: JSON.stringify({
                    mobile,
                    ticketType: data?.ticketType || "ACCOUNT_UNLOCK",
                    description: data?.description || "Account unlock request",
                    category: data?.category || "Account Security",
                    priority: "HIGH",
                }),
            }
        );

        return response;
    } catch (err) {
        throw err;
    }
}