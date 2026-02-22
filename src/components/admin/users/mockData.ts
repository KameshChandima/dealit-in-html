import type { User, UserActivity, UserAuction, UserBid, UserPayment, UserStatus, UserType } from "./types";

const names = [
  ["Kavindu", "Rathnayake"],
  ["Dilani", "Perera"],
  ["Nuwan", "Silva"],
  ["Amara", "Theekshana"],
  ["Roshan", "Mendis"],
  ["Ishara", "Fernando"],
  ["Sachini", "Jayasuriya"],
  ["Vihanga", "Warnakulasuriya"],
  ["Malsha", "Gunasekara"],
  ["Rukshan", "Dissanayake"],
  ["Kasuni", "Hettiarachchi"],
  ["Tharindu", "Ekanayake"],
  ["Nethmi", "Wijesinghe"],
  ["Sahan", "Karunaratne"],
  ["Yashoda", "Liyanage"],
  ["Ahamed", "Faiz"],
  ["Nimali", "Seneviratne"],
  ["Chathura", "Wickramasinghe"],
];

const userTypes: UserType[] = ["buyer", "seller", "both"];
const statuses: UserStatus[] = ["active", "active", "active", "suspended", "banned"];

function makeIsoDate(daysAgo: number, hours = 10): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - daysAgo);
  dt.setHours(hours, 12, 0, 0);
  return dt.toISOString();
}

function makeActivities(index: number): UserActivity[] {
  return [
    {
      id: `act-${index}-1`,
      type: "login",
      action: "Logged in",
      details: "User signed in from Chrome on Android.",
      timestamp: makeIsoDate(index % 6, 8),
    },
    {
      id: `act-${index}-2`,
      type: "bid",
      action: "Placed bid",
      details: `Placed a bid of LKR ${(85000 + index * 4500).toLocaleString()} on Lot #${210 + index}.`,
      timestamp: makeIsoDate(index % 8, 11),
    },
    {
      id: `act-${index}-3`,
      type: "payment",
      action: "Payment completed",
      details: `Payment of LKR ${(25000 + index * 2300).toLocaleString()} succeeded via card.`,
      timestamp: makeIsoDate(index % 10, 14),
    },
    {
      id: `act-${index}-4`,
      type: "profile",
      action: "Updated profile",
      details: "Updated profile bio and contact number.",
      timestamp: makeIsoDate(index % 12, 17),
    },
  ];
}

function makeAuctions(index: number): UserAuction[] {
  const count = (index % 3) + 1;
  return Array.from({ length: count }, (_, i) => ({
    id: `auc-${index}-${i + 1}`,
    title: ["Rolex Oyster", "Omega Speedmaster", "Tag Heuer Carrera", "Panerai Luminor"][(index + i) % 4],
    status: (["active", "pending", "completed", "canceled"] as const)[(index + i) % 4],
    startingPrice: 150000 + index * 5000 + i * 2000,
    currentBid: 180000 + index * 7000 + i * 3500,
    endsAt: makeIsoDate(-(i + 1) * 2, 20),
  }));
}

function makeBids(index: number): UserBid[] {
  return Array.from({ length: 3 }, (_, i) => ({
    id: `bid-${index}-${i + 1}`,
    auctionTitle: ["Patek Philippe Nautilus", "AP Royal Oak", "Seiko Prospex", "Breitling Navitimer"][(index + i) % 4],
    amount: 90000 + index * 3000 + i * 2000,
    placedAt: makeIsoDate((index + i) % 7, 9 + i),
    status: (["winning", "outbid", "won", "lost"] as const)[(index + i) % 4],
  }));
}

function makePayments(index: number): UserPayment[] {
  return Array.from({ length: 3 }, (_, i) => ({
    id: `pay-${index}-${i + 1}`,
    type: (["purchase", "refund", "commission"] as const)[(index + i) % 3],
    amount: 12000 + index * 950 + i * 1300,
    status: (["success", "pending", "failed"] as const)[(index + i) % 3],
    method: ["Visa", "Mastercard", "Bank Transfer"][(index + i) % 3],
    createdAt: makeIsoDate((index + i) % 11, 13),
  }));
}

export const mockUsers: User[] = names.map(([firstName, lastName], index) => {
  const userType = userTypes[index % userTypes.length];
  const status = statuses[index % statuses.length];
  const totalBids = 12 + index * 3;
  const totalAuctions = userType === "buyer" ? index % 3 : 4 + (index % 5);
  const totalItemsWon = Math.max(1, Math.floor(totalBids * 0.28));
  const totalSpent = 145000 + index * 78000;
  const successRate = Number(((totalItemsWon / totalBids) * 100).toFixed(1));

  return {
    id: `USR-${(1001 + index).toString()}`,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@mail.com`,
    phone: `+94 77 ${String(2000000 + index * 4321).slice(0, 7)}`,
    username: `${firstName.toLowerCase()}${index + 11}`,
    avatarUrl: "",
    userType,
    status,
    bio: `${firstName} is an active ${userType} on the Deal It marketplace with strong engagement in premium watch auctions.`,
    address: {
      line1: `${12 + index}, Lake View Road`,
      city: ["Colombo", "Kandy", "Galle", "Negombo", "Kurunegala"][index % 5],
      state: "Western",
      postalCode: `${10100 + index}`,
      country: "Sri Lanka",
    },
    verification: {
      emailVerified: index % 4 !== 0,
      phoneVerified: index % 3 !== 0,
      idVerified: index % 5 !== 0,
    },
    commissionRate: Number((4 + (index % 5) * 0.5).toFixed(1)),
    joinDate: makeIsoDate(20 + index * 5, 10),
    lastLogin: makeIsoDate(index % 9, 16),
    stats: {
      totalAuctions,
      totalBids,
      totalItemsWon,
      totalSpent,
      successRate,
    },
    activities: makeActivities(index),
    auctions: makeAuctions(index),
    bids: makeBids(index),
    payments: makePayments(index),
  };
});
