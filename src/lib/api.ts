type ApiFetchOptions = RequestInit & {
    idempotencyKey?: string;
    includeAuth?: boolean;
};

export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export type UserContext = {
    userId: string;
    userEmail: string;
    userName: string;
};

const AUTH_KEY = "dealit_logged_in";

export function getUserContext(): UserContext {
    if (typeof window === "undefined") {
        return {
            userId: "00000000-0000-0000-0000-000000000000",
            userEmail: "guest@example.com",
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

    let userEmail = localStorage.getItem(emailKey);
    if (!userEmail) {
        userEmail = `user-${userId.slice(0, 8)}@dealit.dev`;
        localStorage.setItem(emailKey, userEmail);
    }

    let userName = localStorage.getItem(nameKey);
    if (!userName) {
        userName = `Bidder ${userId.slice(0, 5)}`;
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
        mergedHeaders.set("X-User-Email", userEmail);
        mergedHeaders.set("X-User-Name", userName);
    }

    if (idempotencyKey) {
        mergedHeaders.set("Idempotency-Key", idempotencyKey);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        headers: mergedHeaders,
    });

    if (!response.ok) {
        let detail = "";
        try {
            const data = await response.json();
            detail = data?.detail ? String(data.detail) : JSON.stringify(data);
        } catch {
            detail = await response.text();
        }
        throw new Error(detail || `Request failed: ${response.status}`);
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
