import { mockUsers } from "./mockData";
import type { User, UserFormValues, UserStatus, UsersListResponse, UsersQueryParams } from "./types";

let usersDb: User[] = [...mockUsers];

const STATUS_ORDER: Record<UserStatus, number> = {
  active: 1,
  suspended: 2,
  banned: 3,
};

async function sleep(ms = 350) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function compareValues(a: string | number, b: string | number, direction: "asc" | "desc") {
  if (a === b) return 0;
  const result = a > b ? 1 : -1;
  return direction === "asc" ? result : -result;
}

function fullName(user: User) {
  return `${user.firstName} ${user.lastName}`.trim();
}

export async function fetchUsers(params: UsersQueryParams): Promise<UsersListResponse> {
  await sleep();
  const search = params.search.trim().toLowerCase();

  let filtered = [...usersDb];

  if (search) {
    filtered = filtered.filter((user) => {
      const haystack = `${fullName(user)} ${user.email} ${user.username}`.toLowerCase();
      return haystack.includes(search);
    });
  }

  if (params.status !== "all") {
    filtered = filtered.filter((user) => user.status === params.status);
  }

  if (params.userType !== "all") {
    filtered = filtered.filter((user) => user.userType === params.userType);
  }

  filtered.sort((a, b) => {
    if (params.sortBy === "name") {
      return compareValues(fullName(a).toLowerCase(), fullName(b).toLowerCase(), params.sortDirection);
    }
    if (params.sortBy === "email") {
      return compareValues(a.email.toLowerCase(), b.email.toLowerCase(), params.sortDirection);
    }
    if (params.sortBy === "joinDate") {
      return compareValues(new Date(a.joinDate).getTime(), new Date(b.joinDate).getTime(), params.sortDirection);
    }
    return compareValues(STATUS_ORDER[a.status], STATUS_ORDER[b.status], params.sortDirection);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / params.limit));
  const page = Math.min(Math.max(1, params.page), totalPages);
  const start = (page - 1) * params.limit;
  const users = filtered.slice(start, start + params.limit);

  const summary = usersDb.reduce(
    (acc, user) => {
      acc.totalUsers += 1;
      if (user.status === "active") acc.activeUsers += 1;
      if (user.status === "suspended") acc.suspendedUsers += 1;
      if (user.status === "banned") acc.bannedUsers += 1;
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
      buyers: 0,
      sellers: 0,
      bothTypes: 0,
    },
  );

  return {
    users,
    total,
    page,
    limit: params.limit,
    totalPages,
    summary,
  };
}

export async function fetchUserById(id: string): Promise<User | null> {
  await sleep(250);
  return usersDb.find((user) => user.id === id) ?? null;
}

export async function updateUser(id: string, values: UserFormValues): Promise<User> {
  await sleep(350);
  const index = usersDb.findIndex((user) => user.id === id);
  if (index === -1) {
    throw new Error("User not found");
  }

  if (
    usersDb.some((user) => user.id !== id && user.email.toLowerCase() === values.email.trim().toLowerCase())
  ) {
    throw new Error("Email already exists");
  }

  if (
    usersDb.some((user) => user.id !== id && user.username.toLowerCase() === values.username.trim().toLowerCase())
  ) {
    throw new Error("Username already exists");
  }

  const existing = usersDb[index];
  const updated: User = {
    ...existing,
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim(),
    username: values.username.trim(),
    userType: values.userType,
    status: values.status,
    bio: values.bio.trim(),
    address: {
      line1: values.address.trim(),
      city: values.city.trim(),
      state: values.state.trim(),
      postalCode: values.postalCode.trim(),
      country: values.country.trim(),
    },
    verification: {
      emailVerified: values.emailVerified,
      phoneVerified: values.phoneVerified,
      idVerified: values.idVerified,
    },
    commissionRate: values.commissionRate,
  };

  usersDb[index] = updated;
  return updated;
}

export async function setUserStatus(id: string, status: UserStatus): Promise<User> {
  await sleep(260);
  const index = usersDb.findIndex((user) => user.id === id);
  if (index === -1) throw new Error("User not found");
  usersDb[index] = { ...usersDb[index], status };
  return usersDb[index];
}

export async function deleteUser(id: string): Promise<void> {
  await sleep(260);
  usersDb = usersDb.filter((user) => user.id !== id);
}

export async function resetUserPassword(id: string): Promise<{ password: string }> {
  await sleep(220);
  const user = usersDb.find((entry) => entry.id === id);
  if (!user) throw new Error("User not found");
  const password = `Dealit#${Math.random().toString(36).slice(-8)}`;
  return { password };
}

export async function createUser(values: UserFormValues): Promise<User> {
  await sleep(350);
  if (usersDb.some((user) => user.email.toLowerCase() === values.email.trim().toLowerCase())) {
    throw new Error("Email already exists");
  }
  if (usersDb.some((user) => user.username.toLowerCase() === values.username.trim().toLowerCase())) {
    throw new Error("Username already exists");
  }

  const created: User = {
    id: `USR-${1000 + usersDb.length + 1}`,
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim(),
    username: values.username.trim(),
    userType: values.userType,
    status: values.status,
    bio: values.bio.trim(),
    address: {
      line1: values.address.trim(),
      city: values.city.trim(),
      state: values.state.trim(),
      postalCode: values.postalCode.trim(),
      country: values.country.trim(),
    },
    avatarUrl: "",
    verification: {
      emailVerified: values.emailVerified,
      phoneVerified: values.phoneVerified,
      idVerified: values.idVerified,
    },
    commissionRate: values.commissionRate,
    joinDate: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    stats: {
      totalAuctions: 0,
      totalBids: 0,
      totalItemsWon: 0,
      totalSpent: 0,
      successRate: 0,
    },
    activities: [],
    auctions: [],
    bids: [],
    payments: [],
  };

  usersDb = [created, ...usersDb];
  return created;
}

export async function bulkSetUserStatus(ids: string[], status: UserStatus): Promise<void> {
  await sleep(280);
  const idSet = new Set(ids);
  usersDb = usersDb.map((user) => (idSet.has(user.id) ? { ...user, status } : user));
}

export async function bulkDeleteUsers(ids: string[]): Promise<void> {
  await sleep(280);
  const idSet = new Set(ids);
  usersDb = usersDb.filter((user) => !idSet.has(user.id));
}
