import type {
  Appeal,
  BannedItem,
  BannedUser,
  CommunityGuideline,
  ComplianceStatus,
  ContentFilter,
  ContentFlag,
  DataRequest,
  LegalHold,
  ModerationAction,
  Report,
  UserViolation,
} from "./types";

const now = Date.now();
const daysAgo = (days: number) => new Date(now - days * 86400000).toISOString();
const daysFromNow = (days: number) => new Date(now + days * 86400000).toISOString();

const reasons = ["Offensive Language", "Prohibited Items", "Fraud", "Spam", "Copyright", "Other"];
const contentTypes: Report["contentType"][] = ["Auction", "User", "Message", "Image", "Description"];
const moderators = ["Alex Johnson", "Mia Patel", "Noah Kim", "Priya Singh", "Owen Lee"];
const users = Array.from({ length: 70 }, (_, i) => `user${i + 1}@dealit.io`);

export const reportsSeed: Report[] = Array.from({ length: 90 }, (_, i) => {
  const priority: Report["priority"] = i % 7 === 0 ? "High" : i % 3 === 0 ? "Medium" : "Low";
  const status: Report["status"] = i % 5 === 0 ? "Resolved" : i % 4 === 0 ? "UnderReview" : i % 9 === 0 ? "Dismissed" : "New";
  return {
    id: `RPT-${1200 + i}`,
    contentType: contentTypes[i % contentTypes.length],
    contentSummary: `Reported ${contentTypes[i % contentTypes.length]} content summary #${i + 1}`,
    contentId: `CNT-${4000 + i}`,
    reason: reasons[i % reasons.length],
    reporter: users[i % users.length],
    reporterType: i % 6 === 0 ? "System Automated" : i % 5 === 0 ? "Admin" : "User",
    description: "Reporter noted suspicious content behavior and possible policy violation.",
    status,
    priority,
    reportDate: daysAgo(i % 45),
    assignedModerator: i % 2 === 0 ? moderators[i % moderators.length] : undefined,
    automated: i % 6 === 0,
    creator: users[(i + 9) % users.length],
  };
});

export const flagsSeed: ContentFlag[] = Array.from({ length: 52 }, (_, i) => ({
  id: `FLG-${900 + i}`,
  contentId: `CNT-${3000 + i}`,
  content: `Flagged listing #${i + 1}`,
  reason: reasons[i % reasons.length],
  flagType: i % 3 === 0 ? "Auto" : "Manual",
  status: i % 4 === 0 ? "Resolved" : i % 2 === 0 ? "Reviewed" : "Flagged",
  flagDate: daysAgo(i % 30),
  actionTaken: i % 4 === 0 ? "Content removed" : i % 3 === 0 ? "Warning sent" : "Pending",
}));

export const violationsSeed: UserViolation[] = Array.from({ length: 44 }, (_, i) => {
  const type: UserViolation["type"] = i % 5 === 0 ? "Ban" : i % 2 === 0 ? "Suspension" : "Warning";
  const status: UserViolation["status"] = i % 7 === 0 ? "Appealed" : i % 5 === 0 ? "Active" : i % 4 === 0 ? "Overturned" : "Expired";
  return {
    id: `VIO-${1600 + i}`,
    userId: `USR-${700 + i}`,
    user: users[i % users.length],
    type,
    reason: reasons[i % reasons.length],
    issueDate: daysAgo(i % 90),
    expiryDate: type === "Warning" || type === "Ban" ? undefined : daysFromNow((i % 20) + 1),
    severity: type === "Ban" ? "High" : type === "Suspension" ? "Medium" : "Low",
    status,
  };
});

export const appealsSeed: Appeal[] = Array.from({ length: 28 }, (_, i) => ({
  id: `APL-${2100 + i}`,
  userId: `USR-${500 + i}`,
  user: users[(i + 10) % users.length],
  originalViolation: violationsSeed[i % violationsSeed.length].id,
  reason: ["I did not violate policy", "Context misunderstood", "Account compromised", "First offense leniency"][i % 4],
  message: "User submitted additional context and asks for violation reconsideration.",
  status: i % 6 === 0 ? "Approved" : i % 4 === 0 ? "Denied" : i % 3 === 0 ? "Overturned" : i % 2 === 0 ? "UnderReview" : "New",
  appealDate: daysAgo(i % 26),
  assignedReviewer: i % 2 ? moderators[i % moderators.length] : undefined,
  priority: i % 5 === 0 ? "High" : i % 2 === 0 ? "Medium" : "Low",
}));

export const bannedUsersSeed: BannedUser[] = Array.from({ length: 24 }, (_, i) => {
  const type: BannedUser["type"] = i % 3 === 0 ? "Permanent" : "Temporary";
  const status: BannedUser["status"] = type === "Permanent" ? "Active" : i % 4 === 0 ? "Expired" : i % 5 === 0 ? "Appealed" : "Active";
  return {
    id: `BAN-${600 + i}`,
    userId: `USR-${800 + i}`,
    user: users[(i + 15) % users.length],
    type,
    reason: reasons[i % reasons.length],
    banDate: daysAgo(i % 120),
    liftDate: type === "Temporary" ? daysFromNow((i % 35) + 2) : undefined,
    status,
    severity: type === "Permanent" ? "High" : "Medium",
  };
});

export const bannedItemsSeed: BannedItem[] = Array.from({ length: 32 }, (_, i) => ({
  id: `BIT-${1400 + i}`,
  itemName: ["Replica Watch", "Unlicensed Software Key", "Hazardous Chemical", "Counterfeit Bag", "Restricted Device"][i % 5] + ` ${i + 1}`,
  reason: ["Counterfeit", "Copyright/IP", "Dangerous/Hazardous", "Prohibited Item", "Stolen Goods"][i % 5],
  category: ["Luxury", "Electronics", "Chemicals", "Fashion", "Collectibles"][i % 5],
  status: i % 4 === 0 ? "Removed" : "Active",
  dateBanned: daysAgo(i % 80),
  addedBy: moderators[i % moderators.length],
}));

export const contentFiltersSeed: ContentFilter[] = Array.from({ length: 40 }, (_, i) => ({
  id: `FIL-${2500 + i}`,
  filterText: ["scam", "counterfeit", "wire transfer only", "free crypto", "adult only"][i % 5] + (i % 4 === 0 ? `-${i}` : ""),
  type: i % 4 === 0 ? "Regex" : i % 3 === 0 ? "URL" : i % 5 === 0 ? "Hash" : "Keyword",
  matchType: i % 4 === 0 ? "Regex" : i % 2 === 0 ? "Contains" : "Exact",
  action: i % 5 === 0 ? "Auto-Remove" : i % 4 === 0 ? "Auto-Restrict" : i % 3 === 0 ? "Warn User" : i % 2 === 0 ? "Flag" : "None",
  status: i % 6 === 0 ? "Inactive" : "Active",
  lastUpdated: daysAgo(i % 60),
  caseSensitive: i % 3 === 0,
  categories: [["Auction"], ["Message"], ["Profile"], ["Image"]][i % 4],
}));

export const guidelineSeed: CommunityGuideline = {
  version: "v2.4",
  content: `# Community Guidelines\n\n## Prohibited Conduct\n- Fraudulent activity\n- Harassment and hate speech\n\n## Prohibited Items\n- Weapons and illegal substances\n- Counterfeit products\n\n## Content Standards\n- Accurate descriptions\n- No deceptive visuals\n\n## User Safety\n- Report suspicious behavior immediately\n`,
  effectiveDate: daysAgo(14),
  changedBy: "compliance@dealit.io",
  summary: "Expanded prohibited items and added stricter fraud language.",
};

export const guidelineVersionsSeed: CommunityGuideline[] = Array.from({ length: 8 }, (_, i) => ({
  version: `v2.${7 - i}`,
  content: guidelineSeed.content,
  effectiveDate: daysAgo(30 * (i + 1)),
  changedBy: moderators[i % moderators.length],
  summary: `Policy revision ${i + 1}`,
}));

export const dataRequestsSeed: DataRequest[] = Array.from({ length: 18 }, (_, i) => ({
  id: `DSR-${5000 + i}`,
  requesterId: `USR-${300 + i}`,
  requester: users[(i + 20) % users.length],
  requestType: ["Access", "Deletion", "Portability", "Rectification", "Objection"][i % 5] as DataRequest["requestType"],
  status: i % 5 === 0 ? "Completed" : i % 4 === 0 ? "Denied" : i % 2 === 0 ? "In Progress" : "New",
  requestDate: daysAgo(i % 25),
  deadline: daysFromNow(30 - (i % 25)),
  description: "Requester asks for processing of personal data rights under GDPR.",
  verificationStatus: i % 5 === 0 ? "Verified" : i % 3 === 0 ? "Awaiting Verification" : "Unverified",
  assignedTo: i % 2 === 0 ? moderators[i % moderators.length] : undefined,
}));

export const legalHoldsSeed: LegalHold[] = Array.from({ length: 12 }, (_, i) => ({
  id: `LHD-${8000 + i}`,
  dataSubject: users[(i + 5) % users.length],
  reason: ["Regulatory inquiry", "Litigation hold", "Law enforcement request", "Fraud investigation"][i % 4],
  effectiveDate: daysAgo(i * 3),
  expiryDate: i % 3 === 0 ? undefined : daysFromNow(40 + i),
  status: i % 4 === 0 ? "Released" : i % 5 === 0 ? "Expired" : "Active",
  issuedBy: moderators[i % moderators.length],
  details: "Preserve account and transaction data until hold release criteria are met.",
}));

export const moderationActionsSeed: ModerationAction[] = Array.from({ length: 70 }, (_, i) => ({
  type: ["Report Reviewed", "Content Removed", "Warning Issued", "User Suspended", "Appeal Decision"][i % 5],
  targetId: i % 2 === 0 ? reportsSeed[i % reportsSeed.length].id : violationsSeed[i % violationsSeed.length].id,
  actionDate: daysAgo(i % 20),
  moderator: moderators[i % moderators.length],
  result: ["Success", "Escalated", "Pending", "Completed"][i % 4],
  details: "Action logged with moderator notes.",
}));

export const complianceStatusesSeed: ComplianceStatus[] = [
  { area: "GDPR", status: "Green", score: 91, lastReview: daysAgo(3) },
  { area: "Data Requests", status: "Yellow", score: 78, lastReview: daysAgo(2) },
  { area: "Age Verification", status: "Green", score: 88, lastReview: daysAgo(6) },
  { area: "Legal Holds", status: "Yellow", score: 81, lastReview: daysAgo(8) },
  { area: "Audit Compliance", status: "Red", score: 64, lastReview: daysAgo(12) },
  { area: "Policy Updates", status: "Yellow", score: 73, lastReview: daysAgo(10) },
];

export const moderationTrendSeed = Array.from({ length: 30 }, (_, i) => ({
  label: `D${i + 1}`,
  reports: 8 + (i % 7) * 2,
  resolvedRate: 58 + (i % 6) * 5,
  overturnRate: 9 + (i % 4) * 3,
}));

export const complianceTrendSeed = Array.from({ length: 12 }, (_, i) => ({
  label: `M${i + 1}`,
  score: 62 + i * 2 + (i % 2 ? 3 : 0),
}));

export const gdprChecklistSeed = [
  { id: "gdpr-1", label: "DPA signed with processors", done: true },
  { id: "gdpr-2", label: "Consent logs retained", done: true },
  { id: "gdpr-3", label: "SAR workflow under 30 days", done: false },
  { id: "gdpr-4", label: "Breach response process documented", done: true },
  { id: "gdpr-5", label: "Retention policies reviewed quarterly", done: false },
];
