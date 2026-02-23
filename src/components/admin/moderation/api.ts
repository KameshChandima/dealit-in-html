import {
  appealsSeed,
  bannedItemsSeed,
  bannedUsersSeed,
  complianceStatusesSeed,
  complianceTrendSeed,
  contentFiltersSeed,
  dataRequestsSeed,
  flagsSeed,
  gdprChecklistSeed,
  guidelineSeed,
  guidelineVersionsSeed,
  legalHoldsSeed,
  moderationActionsSeed,
  moderationTrendSeed,
  reportsSeed,
  violationsSeed,
} from "./mockData";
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
  ListResponse,
  ModerationAction,
  ModerationFilters,
  PaginationParams,
  Report,
  UserViolation,
} from "./types";
import { applyDateRange, applySearch, paginate, sortRows } from "./utils";

let reportsDb: Report[] = structuredClone(reportsSeed);
let flagsDb: ContentFlag[] = structuredClone(flagsSeed);
let violationsDb: UserViolation[] = structuredClone(violationsSeed);
let appealsDb: Appeal[] = structuredClone(appealsSeed);
let bannedUsersDb: BannedUser[] = structuredClone(bannedUsersSeed);
let bannedItemsDb: BannedItem[] = structuredClone(bannedItemsSeed);
let filtersDb: ContentFilter[] = structuredClone(contentFiltersSeed);
let guidelineDb: CommunityGuideline = structuredClone(guidelineSeed);
let guidelineVersionsDb: CommunityGuideline[] = structuredClone(guidelineVersionsSeed);
let dataRequestsDb: DataRequest[] = structuredClone(dataRequestsSeed);
let legalHoldsDb: LegalHold[] = structuredClone(legalHoldsSeed);
const moderationActionsDb: ModerationAction[] = structuredClone(moderationActionsSeed);
const complianceStatusDb: ComplianceStatus[] = structuredClone(complianceStatusesSeed);
const moderators = ["Alex Johnson", "Mia Patel", "Noah Kim", "Priya Singh", "Owen Lee"];

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));
const users = Array.from({ length: 80 }, (_, i) => `user${i + 1}@dealit.io`);

function list<T>(rows: T[], pagination: PaginationParams): ListResponse<T> {
  const sorted = sortRows(rows, pagination.sortBy, pagination.sortDirection);
  return paginate(sorted, pagination);
}

export async function fetchModerationDashboard() {
  await delay();
  const pendingReports = reportsDb.filter((r) => r.status === "New" || r.status === "UnderReview").length;
  const activeViolations = violationsDb.filter((v) => v.status === "Active").length;
  const pendingAppeals = appealsDb.filter((a) => a.status === "New" || a.status === "UnderReview").length;
  const bannedUsers = bannedUsersDb.filter((b) => b.status === "Active").length;
  const flaggedCount = flagsDb.length;
  const resolvedFlags = flagsDb.filter((f) => f.status === "Resolved").length;

  const queue = [
    ...reportsDb.slice(0, 8).map((r) => ({ id: r.id, type: "Report", item: r.contentSummary, status: r.status, submittedDate: r.reportDate, priority: r.priority })),
    ...appealsDb.slice(0, 6).map((a) => ({ id: a.id, type: "Appeal", item: a.user, status: a.status, submittedDate: a.appealDate, priority: a.priority })),
    ...flagsDb.slice(0, 6).map((f) => ({ id: f.id, type: "Flag", item: f.content, status: f.status, submittedDate: f.flagDate, priority: "Medium" as const })),
  ]
    .sort((a, b) => {
      const score = (p: string) => (p === "High" ? 3 : p === "Medium" ? 2 : 1);
      return score(b.priority) - score(a.priority);
    })
    .slice(0, 20);

  return {
    pendingReports,
    activeViolations,
    pendingAppeals,
    bannedUsers,
    flaggedCount,
    actionRate: flaggedCount ? (resolvedFlags / flaggedCount) * 100 : 0,
    compliance: complianceStatusDb,
    queue,
    recentActions: moderationActionsDb.slice(0, 15),
    trends: moderationTrendSeed,
  };
}

export async function fetchReportedContent(filters: ModerationFilters, pagination: PaginationParams): Promise<ListResponse<Report>> {
  await delay();
  let rows = [...reportsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.contentSummary} ${x.reporter}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.type && filters.type !== "All") rows = rows.filter((x) => x.contentType === filters.type);
  if (filters.reason && filters.reason !== "All") rows = rows.filter((x) => x.reason === filters.reason);
  if (filters.priority && filters.priority !== "All") rows = rows.filter((x) => x.priority === filters.priority);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.reportDate);
  return list(rows, pagination);
}

export async function fetchReportedContentById(id: string) {
  await delay();
  const report = reportsDb.find((r) => r.id === id);
  if (!report) return null;
  return {
    report,
    creatorInfo: {
      name: report.creator,
      accountAgeDays: 250,
      previousViolations: violationsDb.filter((v) => v.user === report.creator).length,
      previousReports: reportsDb.filter((r) => r.creator === report.creator).length,
      trustScore: 62,
    },
    moderationHistory: moderationActionsDb.filter((a) => a.targetId === id).slice(0, 8),
    similarReports: reportsDb.filter((r) => r.reason === report.reason && r.id !== report.id).slice(0, 6),
    timeline: moderationActionsDb.filter((a) => a.targetId === id).slice(0, 12),
  };
}

export async function updateReportedContent(id: string, payload: Partial<Report>) {
  await delay();
  reportsDb = reportsDb.map((row) => (row.id === id ? { ...row, ...payload } : row));
}

export async function bulkUpdateReportedContent(ids: string[], payload: Partial<Report>) {
  await delay();
  reportsDb = reportsDb.map((row) => (ids.includes(row.id) ? { ...row, ...payload } : row));
}

export async function fetchFlags(filters: ModerationFilters, pagination: PaginationParams): Promise<ListResponse<ContentFlag>> {
  await delay();
  let rows = [...flagsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.content} ${x.reason}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.type && filters.type !== "All") rows = rows.filter((x) => x.flagType === filters.type);
  if (filters.reason && filters.reason !== "All") rows = rows.filter((x) => x.reason === filters.reason);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.flagDate);
  return list(rows, pagination);
}

export async function updateFlag(id: string, payload: Partial<ContentFlag>) {
  await delay();
  flagsDb = flagsDb.map((row) => (row.id === id ? { ...row, ...payload } : row));
}

export async function fetchViolations(filters: ModerationFilters, pagination: PaginationParams): Promise<ListResponse<UserViolation>> {
  await delay();
  let rows = [...violationsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.user} ${x.reason}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.type && filters.type !== "All") rows = rows.filter((x) => x.type === filters.type);
  if (filters.reason && filters.reason !== "All") rows = rows.filter((x) => x.reason === filters.reason);
  if (filters.priority && filters.priority !== "All") rows = rows.filter((x) => x.severity === filters.priority);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.issueDate);
  return list(rows, pagination);
}

export async function createViolation(payload: Omit<UserViolation, "id">) {
  await delay();
  violationsDb = [{ ...payload, id: `VIO-${Date.now()}` }, ...violationsDb];
}

export async function updateViolation(id: string, payload: Partial<UserViolation>) {
  await delay();
  violationsDb = violationsDb.map((row) => (row.id === id ? { ...row, ...payload } : row));
}

export async function fetchAppeals(filters: ModerationFilters, pagination: PaginationParams): Promise<ListResponse<Appeal>> {
  await delay();
  let rows = [...appealsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.user} ${x.reason}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.type && filters.type !== "All") rows = rows.filter((x) => x.originalViolation.includes(filters.type ?? ""));
  if (filters.priority && filters.priority !== "All") rows = rows.filter((x) => x.priority === filters.priority);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.appealDate);
  return list(rows, pagination);
}

export async function fetchAppealById(id: string) {
  await delay();
  const appeal = appealsDb.find((a) => a.id === id);
  if (!appeal) return null;
  const violation = violationsDb.find((v) => v.id === appeal.originalViolation);
  return {
    appeal,
    violation,
    userContext: {
      accountAgeDays: 450,
      totalViolations: violationsDb.filter((v) => v.user === appeal.user).length,
      previousAppeals: appealsDb.filter((a) => a.user === appeal.user).length,
      successRate: 38,
      responseTimeHours: 14,
    },
    timeline: moderationActionsDb.filter((a) => a.targetId === id).slice(0, 12),
    similarAppeals: appealsDb.filter((a) => a.reason === appeal.reason && a.id !== appeal.id).slice(0, 6),
  };
}

export async function updateAppeal(id: string, payload: Partial<Appeal>) {
  await delay();
  appealsDb = appealsDb.map((row) => (row.id === id ? { ...row, ...payload } : row));
}

export async function fetchBannedUsers(filters: ModerationFilters, pagination: PaginationParams): Promise<ListResponse<BannedUser>> {
  await delay();
  let rows = [...bannedUsersDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.user} ${x.reason}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.type && filters.type !== "All") rows = rows.filter((x) => x.type === filters.type);
  if (filters.reason && filters.reason !== "All") rows = rows.filter((x) => x.reason === filters.reason);
  if (filters.priority && filters.priority !== "All") rows = rows.filter((x) => x.severity === filters.priority);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.banDate);
  return list(rows, pagination);
}

export async function updateBannedUser(id: string, payload: Partial<BannedUser>) {
  await delay();
  bannedUsersDb = bannedUsersDb.map((row) => (row.id === id ? { ...row, ...payload } : row));
}

export async function fetchBannedItems(filters: ModerationFilters, pagination: PaginationParams): Promise<ListResponse<BannedItem>> {
  await delay();
  let rows = [...bannedItemsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.itemName}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.type && filters.type !== "All") rows = rows.filter((x) => x.category === filters.type);
  if (filters.reason && filters.reason !== "All") rows = rows.filter((x) => x.reason === filters.reason);
  return list(rows, pagination);
}

export async function createBannedItem(payload: Omit<BannedItem, "id" | "dateBanned">) {
  await delay();
  bannedItemsDb = [{ ...payload, id: `BIT-${Date.now()}`, dateBanned: new Date().toISOString() }, ...bannedItemsDb];
}

export async function updateBannedItem(id: string, payload: Partial<BannedItem>) {
  await delay();
  bannedItemsDb = bannedItemsDb.map((row) => (row.id === id ? { ...row, ...payload } : row));
}

export async function deleteBannedItem(id: string) {
  await delay();
  bannedItemsDb = bannedItemsDb.filter((row) => row.id !== id);
}

export async function fetchContentFilters(filters: ModerationFilters, pagination: PaginationParams): Promise<ListResponse<ContentFilter>> {
  await delay();
  let rows = [...filtersDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.filterText}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.type && filters.type !== "All") rows = rows.filter((x) => x.type === filters.type);
  if (filters.reason && filters.reason !== "All") rows = rows.filter((x) => x.action === filters.reason);
  return list(rows, pagination);
}

export async function createContentFilter(payload: Omit<ContentFilter, "id" | "lastUpdated">) {
  await delay();
  filtersDb = [{ ...payload, id: `FIL-${Date.now()}`, lastUpdated: new Date().toISOString() }, ...filtersDb];
}

export async function updateContentFilter(id: string, payload: Partial<ContentFilter>) {
  await delay();
  filtersDb = filtersDb.map((row) => (row.id === id ? { ...row, ...payload, lastUpdated: new Date().toISOString() } : row));
}

export async function deleteContentFilter(id: string) {
  await delay();
  filtersDb = filtersDb.filter((row) => row.id !== id);
}

export async function bulkUpdateContentFilters(ids: string[], payload: Partial<ContentFilter>) {
  await delay();
  filtersDb = filtersDb.map((row) => (ids.includes(row.id) ? { ...row, ...payload, lastUpdated: new Date().toISOString() } : row));
}

export async function fetchPolicies() {
  await delay();
  return {
    guideline: guidelineDb,
    versions: guidelineVersionsDb,
    enforcement: [
      { violation: "Spam", first: "Warning", second: "3-day suspension", third: "Permanent ban", notes: "Automated escalation" },
      { violation: "Fraud", first: "7-day suspension", second: "Permanent ban", third: "Permanent ban", notes: "Escalate legal" },
      { violation: "Counterfeit", first: "Item removal", second: "14-day suspension", third: "Permanent ban", notes: "Notify buyers" },
    ],
    acknowledgments: Array.from({ length: 12 }, (_, i) => ({ user: `user${i + 1}@dealit.io`, version: `v2.${(i % 4) + 1}`, acknowledgedAt: new Date(Date.now() - i * 86400000).toISOString() })),
  };
}

export async function updatePolicy(content: string, summary: string, changedBy: string) {
  await delay();
  const newVersion = `v${(Number(guidelineDb.version.replace(/[^0-9.]/g, "")) + 0.1).toFixed(1)}`;
  const newEntry: CommunityGuideline = {
    version: newVersion,
    content,
    effectiveDate: new Date().toISOString(),
    changedBy,
    summary,
  };
  guidelineDb = newEntry;
  guidelineVersionsDb = [newEntry, ...guidelineVersionsDb];
}

export async function fetchComplianceDashboard() {
  await delay();
  return {
    statuses: complianceStatusDb,
    trend: complianceTrendSeed,
    calendar: [
      { date: new Date(Date.now() + 3 * 86400000).toISOString(), event: "Quarterly GDPR checklist review" },
      { date: new Date(Date.now() + 8 * 86400000).toISOString(), event: "Data retention audit" },
      { date: new Date(Date.now() + 16 * 86400000).toISOString(), event: "Cookie consent policy refresh" },
    ],
    checklist: [
      { label: "Update privacy policy", done: false, overdue: true },
      { label: "Close overdue SAR request", done: false, overdue: true },
      { label: "Review legal holds", done: true, overdue: false },
      { label: "Revalidate age-verification provider", done: false, overdue: false },
    ],
    activities: moderationActionsDb.slice(0, 14),
  };
}

export async function fetchGdprData() {
  await delay();
  return {
    checklist: gdprChecklistSeed,
    processors: [
      { name: "Stripe", purpose: "Payments", dataShared: "Billing and transaction", dpaStatus: "Signed" },
      { name: "SendGrid", purpose: "Email delivery", dataShared: "Email and notifications", dpaStatus: "Signed" },
      { name: "Cloudflare", purpose: "Security/CDN", dataShared: "IP and request metadata", dpaStatus: "Pending" },
    ],
    consentBannerEnabled: true,
    cookieCategories: ["Essential", "Analytics", "Marketing", "Functional", "Preferences"],
    consentLog: Array.from({ length: 16 }, (_, i) => ({ date: new Date(Date.now() - i * 3600000 * 4).toISOString(), user: `user${i + 1}@dealit.io`, choice: ["All", "Essential Only", "Custom"][i % 3], ip: `10.0.0.${i + 1}`, device: ["Desktop", "Mobile", "Tablet"][i % 3] })),
    privacyPolicyVersion: guidelineDb.version,
    privacyLastUpdated: guidelineDb.effectiveDate,
    dataRetention: [
      { type: "Account Data", period: "5 years", method: "Anonymize", lastReview: new Date(Date.now() - 32 * 86400000).toISOString() },
      { type: "Transaction Data", period: "7 years", method: "Archive + purge", lastReview: new Date(Date.now() - 21 * 86400000).toISOString() },
      { type: "Logs", period: "12 months", method: "Delete", lastReview: new Date(Date.now() - 12 * 86400000).toISOString() },
    ],
    breachHistory: Array.from({ length: 5 }, (_, i) => ({ date: new Date(Date.now() - i * 40 * 86400000).toISOString(), description: "Unauthorized access attempt", usersAffected: 4 + i * 3, status: ["Reported", "Under Investigation", "Resolved"][i % 3] })),
    audit: { last: new Date(Date.now() - 70 * 86400000).toISOString(), next: new Date(Date.now() + 25 * 86400000).toISOString(), result: "Minor remediation items pending" },
  };
}

export async function fetchDataRequests(filters: ModerationFilters, pagination: PaginationParams): Promise<ListResponse<DataRequest>> {
  await delay();
  let rows = [...dataRequestsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.requester}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.type && filters.type !== "All") rows = rows.filter((x) => x.requestType === filters.type);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.requestDate);
  return list(rows, pagination);
}

export async function fetchDataRequestById(id: string) {
  await delay();
  const request = dataRequestsDb.find((x) => x.id === id);
  if (!request) return null;
  return {
    request,
    requesterInfo: {
      email: request.requester,
      userId: request.requesterId,
      verification: request.verificationStatus,
      contact: "+1-555-0145",
    },
    processing: {
      categories: [
        "Account Information",
        "Transaction History",
        "Communication Records",
        "Activity Logs",
        "Payment Information",
        "Preference Settings",
      ] as const,
      collected: ["Account Information", "Transaction History", "Activity Logs"],
      status: request.status === "Completed" ? "Complete" : request.status === "In Progress" ? "In Progress" : "Not Started",
      progress: request.status === "Completed" ? 100 : request.status === "In Progress" ? 58 : 12,
    },
    messages: Array.from({ length: 6 }, (_, i) => ({
      at: new Date(Date.now() - i * 86000000).toISOString(),
      by: i % 2 ? "Requester" : "Compliance",
      text: i % 2 ? "Can you confirm expected completion date?" : "Verification is in progress.",
    })),
    timeline: moderationActionsDb.slice(0, 10),
    extensions: [{ by: "compliance@dealit.io", reason: "Complex multi-system export", days: 7, at: new Date(Date.now() - 4 * 86400000).toISOString() }],
  };
}

export async function updateDataRequest(id: string, payload: Partial<DataRequest>) {
  await delay();
  dataRequestsDb = dataRequestsDb.map((row) => (row.id === id ? { ...row, ...payload } : row));
}

export async function fetchAuditComplianceData() {
  await delay();
  return {
    templates: [
      "GDPR Compliance Report",
      "Data Processing Report",
      "Breach Notification Report",
      "SAR Fulfillment Report",
      "Privacy Policy Review Report",
      "Cookie Consent Report",
    ],
    schedule: [
      { date: new Date(Date.now() + 5 * 86400000).toISOString(), audit: "GDPR Internal Audit" },
      { date: new Date(Date.now() + 18 * 86400000).toISOString(), audit: "Data Processing Vendor Audit" },
    ],
    findings: Array.from({ length: 16 }, (_, i) => ({
      id: `FND-${3400 + i}`,
      findingDate: new Date(Date.now() - i * 18 * 86400000).toISOString(),
      findingType: ["Policy Gap", "Process Delay", "Logging Issue", "Consent Gap"][i % 4],
      severity: ["High", "Medium", "Low"][i % 3],
      status: i % 3 === 0 ? "Resolved" : "Open",
      resolutionDate: i % 3 === 0 ? new Date(Date.now() - i * 17 * 86400000).toISOString() : "-",
      auditor: moderators[i % moderators.length],
    })),
    checklist: [
      { id: "c1", label: "SAR response under deadline", done: false, overdue: true },
      { id: "c2", label: "Breach drill completed", done: true, overdue: false },
      { id: "c3", label: "Retention mapping approved", done: false, overdue: false },
    ],
    nonCompliance: [
      { issue: "Overdue data deletion ticket", severity: "High", action: "Complete purge and attach proof", deadline: new Date(Date.now() + 2 * 86400000).toISOString(), owner: "Ops", status: "Open" },
      { issue: "Cookie consent category mismatch", severity: "Medium", action: "Update frontend categories", deadline: new Date(Date.now() + 5 * 86400000).toISOString(), owner: "Engineering", status: "In Progress" },
    ],
    scoreBreakdown: [
      { label: "GDPR", value: 91 },
      { label: "DSR", value: 78 },
      { label: "Age Verification", value: 88 },
      { label: "Legal Holds", value: 81 },
      { label: "Audit", value: 64 },
    ],
    trend: complianceTrendSeed,
  };
}

export async function fetchAgeVerificationData() {
  await delay();
  return {
    minimumAge: 18,
    requireAllUsers: false,
    requireSellers: true,
    methods: ["Self-declaration", "ID verification", "Credit card verification", "Phone verification", "Third-party service"],
    requiredMethods: ["ID verification", "Third-party service"],
    provider: "AgeCheckPro",
    serviceStatus: "Connected",
    failedHandling: { autoSuspend: false, manualReview: true },
    reverificationYears: 3,
    reverificationOnChanges: true,
    ageRestrictedCategories: [
      { category: "Wine & Spirits", ageRequirement: 21, status: "Active" },
      { category: "Vape Products", ageRequirement: 21, status: "Active" },
      { category: "Collectible Knives", ageRequirement: 18, status: "Active" },
    ],
    records: Array.from({ length: 20 }, (_, i) => ({ user: users[i], method: ["ID", "Card", "Phone", "Third-party"][i % 4], date: new Date(Date.now() - i * 5 * 86400000).toISOString(), status: ["Verified", "Expired", "Failed"][i % 3] })),
    metrics: { verifiedPercent: 82, successRate: 91, avgTimeHours: 4.2 },
  };
}

export async function fetchLegalHolds(filters: ModerationFilters, pagination: PaginationParams): Promise<ListResponse<LegalHold>> {
  await delay();
  let rows = [...legalHoldsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.dataSubject} ${x.reason}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.effectiveDate);
  return list(rows, pagination);
}

export async function createLegalHold(payload: Omit<LegalHold, "id" | "status">) {
  await delay();
  legalHoldsDb = [{ ...payload, id: `LHD-${Date.now()}`, status: "Active" }, ...legalHoldsDb];
}

export async function releaseLegalHold(id: string) {
  await delay();
  legalHoldsDb = legalHoldsDb.map((row) => (row.id === id ? { ...row, status: "Released" } : row));
}

export async function updateLegalHold(id: string, payload: Partial<LegalHold>) {
  await delay();
  legalHoldsDb = legalHoldsDb.map((row) => (row.id === id ? { ...row, ...payload } : row));
}
