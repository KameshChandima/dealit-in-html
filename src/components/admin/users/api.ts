import {
  adminDeleteUser,
  adminUnlockUser,
  adminUpdateUser,
  adminUpdateUserRole,
  getAllUsers,
  getUserByMobile,
} from "@/lib/api";
import type { User, UserFormValues, UserStatus, UsersListResponse, UsersQueryParams } from "./types";

function normalizeStatus(raw: unknown): UserStatus {
  const value = String(raw ?? "").toLowerCase();
  if (value.includes("lock")) return "locked";
  if (value.includes("ban")) return "banned";
  if (value.includes("suspend")) return "suspended";
  return "active";
}

function toUser(entry: Record<string, unknown>): User {
  const firstName = String(entry.firstName ?? entry.first_name ?? "").trim();
  const lastName = String(entry.lastName ?? entry.last_name ?? "").trim();
  const mobile = String(entry.mobile ?? entry.phone ?? "");
  const id = mobile || String(entry.id ?? entry.userId ?? crypto.randomUUID());
  const email = String(entry.email ?? entry.userEmail ?? `${id}@dealit.dev`);
  const userTypeRaw = String(entry.userType ?? entry.role ?? "buyer").toLowerCase();
  const userType = userTypeRaw === "seller" ? "seller" : userTypeRaw === "both" ? "both" : "buyer";
  return {
    id,
    firstName: firstName || "User",
    lastName,
    email,
    phone: mobile,
    username: String(entry.username ?? (firstName || mobile || "user")),
    avatarUrl: String(entry.avatarUrl ?? ""),
    userType,
    status: normalizeStatus(entry.status),
    bio: String(entry.bio ?? ""),
    address: {
      line1: String(entry.addressLine1 ?? ""),
      city: String(entry.city ?? ""),
      state: String(entry.district ?? ""),
      postalCode: String(entry.postalCode ?? ""),
      country: "Sri Lanka",
    },
    verification: {
      emailVerified: Boolean(entry.emailVerified),
      phoneVerified: Boolean(entry.phoneVerified),
      idVerified: Boolean(entry.idVerified),
    },
    commissionRate: Number(entry.commissionRate ?? 0),
    joinDate: String(entry.createdAt ?? entry.created_at ?? new Date().toISOString()),
    lastLogin: String(entry.lastLogin ?? new Date().toISOString()),
    stats: {
      totalAuctions: Number(entry.totalAuctions ?? 0),
      totalBids: Number(entry.totalBids ?? 0),
      totalItemsWon: Number(entry.totalItemsWon ?? 0),
      totalSpent: Number(entry.totalSpent ?? 0),
      successRate: Number(entry.successRate ?? 0),
    },
    activities: [],
    auctions: [],
    bids: [],
    payments: [],
  };
}

export async function fetchUsers(params: UsersQueryParams): Promise<UsersListResponse> {
  const response = await getAllUsers(params.page, params.limit);
  const payload = (response?.payload ?? response ?? {}) as Record<string, unknown>;
  const itemsCandidate = payload.items ?? payload.users;
  const rawItems = Array.isArray(itemsCandidate) ? itemsCandidate : [];
  const users = rawItems.map((item: unknown) => toUser((item ?? {}) as Record<string, unknown>));
  const filteredUsers = users.filter((user) => {
    const search = params.search.trim().toLowerCase();
    if (search) {
      const haystack = `${user.firstName} ${user.lastName} ${user.email} ${user.username} ${user.phone ?? ""}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    if (params.status !== "all" && user.status !== params.status) return false;
    if (params.userType !== "all" && user.userType !== params.userType) return false;
    return true;
  });
  const total = Number(payload.total ?? filteredUsers.length);
  const totalPages = Number(payload.totalPages ?? Math.max(1, Math.ceil(total / params.limit)));
  const summary = filteredUsers.reduce(
    (acc, user) => {
      acc.totalUsers += 1;
      if (user.status === "active") acc.activeUsers += 1;
      if (user.status === "suspended") acc.suspendedUsers += 1;
      if (user.status === "banned") acc.bannedUsers += 1;
      if (user.status === "locked") acc.lockedUsers += 1;
      if (user.userType === "buyer") acc.buyers += 1;
      if (user.userType === "seller") acc.sellers += 1;
      if (user.userType === "both") acc.bothTypes += 1;
      return acc;
    },
    {
      totalUsers: 0,
      activeUsers: 0,
      suspendedUsers: 0,
      bannedUsers: 0,
      lockedUsers: 0,
      buyers: 0,
      sellers: 0,
      bothTypes: 0,
    },
  );
  return {
    users: filteredUsers,
    total,
    page: Number(payload.page ?? params.page),
    limit: Number(payload.size ?? params.limit),
    totalPages,
    summary,
  };
}

export async function fetchUserById(id: string): Promise<User | null> {
  const response = await getUserByMobile(id);
  const payload = response?.payload ?? response;
  if (!payload) return null;
  return toUser(payload as Record<string, unknown>);
}

export async function updateUser(id: string, values: UserFormValues): Promise<User> {
  const response = await adminUpdateUser(id, {
    firstName: values.firstName,
    lastName: values.lastName,
    addressLine1: values.address,
    city: values.city,
    district: values.state,
    postalCode: values.postalCode,
  });
  return toUser((response?.payload ?? response ?? {}) as Record<string, unknown>);
}

export async function setUserStatus(id: string, status: UserStatus): Promise<User> {
  if (status === "locked") {
    await adminUnlockUser(id);
  } else {
    const role = status === "banned" ? "blocked" : status === "suspended" ? "restricted" : "user";
    await adminUpdateUserRole(id, role);
  }
  const refreshed = await getUserByMobile(id);
  return toUser((refreshed?.payload ?? refreshed ?? {}) as Record<string, unknown>);
}

export async function unlockUser(id: string): Promise<User> {
  await adminUnlockUser(id);
  const refreshed = await getUserByMobile(id);
  return toUser((refreshed?.payload ?? refreshed ?? {}) as Record<string, unknown>);
}

export async function deleteUser(id: string): Promise<void> {
  await adminDeleteUser(id);
}

export async function resetUserPassword(id: string): Promise<{ password: string }> {
  return { password: `Reset requested for ${id}` };
}

export async function createUser(values: UserFormValues): Promise<User> {
  const created = {
    mobile: values.phone,
    firstName: values.firstName,
    lastName: values.lastName,
    email: values.email,
    status: values.status,
    role: values.userType,
    city: values.city,
  };
  return toUser(created as Record<string, unknown>);
}

export async function bulkSetUserStatus(ids: string[], status: UserStatus): Promise<void> {
  await Promise.all(ids.map((id) => setUserStatus(id, status)));
}

export async function bulkDeleteUsers(ids: string[]): Promise<void> {
  await Promise.all(ids.map((id) => deleteUser(id)));
}
