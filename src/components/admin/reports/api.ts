import {
  activityLogsSeed,
  alertRulesSeed,
  auditLogsSeed,
  auctionByCategorySeed,
  auctionCreationCompletionSeed,
  dbQuerySeed,
  domainBlacklistSeed,
  errorLogsSeed,
  fraudAlertsSeed,
  fraudReportsSeed,
  fraudTypeAnalyticsSeed,
  heatmapByHourSeed,
  investigationCasesSeed,
  ipBlacklistSeed,
  loginDeviceSeed,
  monitoringMetricsSeed,
  paymentBlacklistSeed,
  paymentMethodSeed,
  registrationTrendSeed,
  reportsDbSeed,
  reportMetrics,
  reportTemplates,
  responseTimeSeed,
  scheduledReportsSeed,
  scheduledRunsSeed,
  serverLoadSeed,
  systemEventsSeed,
  systemHealthSeed,
  transactionTrendSeed,
  txRiskScoresSeed,
  userRiskScoresSeed,
  dauMauTrendSeed,
  errorRateSeed,
} from "./mockData";
import type {
  ActivityLog,
  AlertRule,
  AuditLog,
  BlacklistEntry,
  DataPoint,
  ErrorLog,
  FraudAlert,
  FraudReportItem,
  InvestigationCase,
  ListResponse,
  PaginationParams,
  Report,
  ReportFilters,
  ReportTemplate,
  ScheduledReport,
  ScheduledRun,
  SystemEvent,
} from "./types";
import { applyDateRange, applySearch, paginate, sortRows } from "./utils";

let reportsDb: Report[] = structuredClone(reportsDbSeed);
const activityLogsDb: ActivityLog[] = structuredClone(activityLogsSeed);
const errorLogsDb: ErrorLog[] = structuredClone(errorLogsSeed);
const auditLogsDb: AuditLog[] = structuredClone(auditLogsSeed);
const fraudAlertsDb: FraudAlert[] = structuredClone(fraudAlertsSeed);
let alertRulesDb: AlertRule[] = structuredClone(alertRulesSeed);
let scheduledReportsDb: ScheduledReport[] = structuredClone(scheduledReportsSeed);
let scheduledRunsDb: ScheduledRun[] = structuredClone(scheduledRunsSeed);
let ipBlacklistDb: BlacklistEntry[] = structuredClone(ipBlacklistSeed);
let domainBlacklistDb: BlacklistEntry[] = structuredClone(domainBlacklistSeed);
let paymentBlacklistDb: BlacklistEntry[] = structuredClone(paymentBlacklistSeed);
let investigationCasesDb: InvestigationCase[] = structuredClone(investigationCasesSeed);
const fraudReportsDb: FraudReportItem[] = structuredClone(fraudReportsSeed);

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

function list<T>(rows: T[], pagination: PaginationParams): ListResponse<T> {
  const sorted = sortRows(rows, pagination.sortBy, pagination.sortDirection);
  return paginate(sorted, pagination);
}

export async function fetchReportsOverview() {
  await delay();
  return {
    period: "Last 30 Days",
    metrics: reportMetrics,
    recentReports: reportsDb.slice(0, 15),
    templates: reportTemplates,
  };
}

export async function fetchRecentReports() {
  await delay();
  return reportsDb.slice(0, 15);
}

export async function generateReport(payload: Report) {
  await delay(420);
  reportsDb = [{ ...payload, status: "Ready" }, ...reportsDb];
  return reportsDb[0];
}

export async function deleteReport(id: string) {
  await delay();
  reportsDb = reportsDb.filter((row) => row.id !== id);
}

export async function fetchUserActivityReportData() {
  await delay();
  return {
    registrationTrend: registrationTrendSeed,
    dauMauTrend: dauMauTrendSeed,
    loginDevice: loginDeviceSeed,
    heatmapByHour: heatmapByHourSeed,
    topUsers: activityLogsDb.slice(0, 20).map((log, index) => ({
      user: log.user,
      totalActions: 120 - index,
      auctions: 16 + (index % 6),
      bids: 38 + (index % 12),
      lastActivity: log.timestamp,
    })),
    statusChanges: activityLogsDb.slice(0, 20).map((log, index) => ({
      user: log.user,
      action: index % 2 ? "Suspended" : "Banned",
      reason: "Policy violation",
      date: log.timestamp,
      status: index % 2 ? "Open" : "Resolved",
    })),
  };
}

export async function fetchAuctionPerformanceReportData() {
  await delay();
  return {
    creationCompletionTrend: auctionCreationCompletionSeed,
    byCategory: auctionByCategorySeed,
    durationRanges: [
      { range: "0-1 days", count: 120, avgBids: 4, avgFinalPrice: 220 },
      { range: "1-3 days", count: 260, avgBids: 7, avgFinalPrice: 540 },
      { range: "3-7 days", count: 310, avgBids: 12, avgFinalPrice: 980 },
      { range: "7+ days", count: 180, avgBids: 18, avgFinalPrice: 1450 },
    ],
    topAuctions: Array.from({ length: 10 }, (_, index) => ({
      auctionTitle: `Top Auction ${index + 1}`,
      category: ["Watches", "Electronics", "Collectibles"][index % 3],
      bids: 20 + index * 4,
      finalPrice: 1400 + index * 420,
      views: 350 + index * 55,
    })),
    issues: Array.from({ length: 12 }, (_, index) => ({
      auction: `AUC-${500 + index}`,
      reason: ["Canceled by seller", "Reserve not met", "Data mismatch"][index % 3],
      date: new Date(Date.now() - index * 86400000).toISOString(),
      impact: ["Low", "Medium", "High"][index % 3],
    })),
  };
}

export async function fetchTransactionReportData() {
  await delay();
  return {
    trends: transactionTrendSeed,
    paymentMethods: paymentMethodSeed,
    refunds: Array.from({ length: 15 }, (_, index) => ({
      refundId: `RF-${3000 + index}`,
      reason: ["Item not received", "Changed mind", "Damaged item"][index % 3],
      amount: 45 + index * 20,
      date: new Date(Date.now() - index * 86400000).toISOString(),
      status: ["Completed", "Pending", "Rejected"][index % 3],
    })),
    highValueTransactions: Array.from({ length: 20 }, (_, index) => ({
      transactionId: `TX-${9000 + index}`,
      buyer: `buyer${index + 1}@mail.com`,
      seller: `seller${index + 1}@mail.com`,
      amount: 2200 + index * 380,
      date: new Date(Date.now() - index * 43200000).toISOString(),
      status: ["Completed", "Pending", "Failed"][index % 3],
    })),
    issues: Array.from({ length: 18 }, (_, index) => ({
      transaction: `TX-${9800 + index}`,
      status: ["Failed", "Disputed", "Chargeback", "Pending"][index % 4],
      issue: "Requires manual review",
      date: new Date(Date.now() - index * 43200000).toISOString(),
      resolution: ["Open", "Investigating", "Resolved"][index % 3],
    })),
  };
}

export async function fetchFraudDashboardData() {
  await delay();
  return {
    kpis: {
      suspiciousAccountsToday: fraudAlertsDb.filter((x) => x.status === "New").length,
      suspiciousTransactions: fraudAlertsDb.filter((x) => x.type.includes("Transaction")).length,
      fraudReportsReceived: fraudReportsDb.length,
      resolvedCases: investigationCasesDb.filter((x) => x.status === "Resolved").length,
    },
    fraudTypeAnalytics: fraudTypeAnalyticsSeed,
    riskFactors: [
      { label: "IP anomaly", value: 34 },
      { label: "Velocity spikes", value: 28 },
      { label: "Payment mismatch", value: 22 },
      { label: "Geo inconsistency", value: 16 },
    ],
  };
}

export async function fetchFraudAlerts(filters: ReportFilters, pagination: PaginationParams): Promise<ListResponse<FraudAlert>> {
  await delay();
  let rows = [...fraudAlertsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.id} ${x.type} ${x.user} ${x.description}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.severity && filters.severity !== "All") rows = rows.filter((x) => x.severity === filters.severity);
  if (filters.category && filters.category !== "All") rows = rows.filter((x) => x.type === filters.category);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.detectedDate);
  return list(rows, pagination);
}

export async function updateFraudAlert(id: string, payload: Partial<FraudAlert>) {
  await delay();
  const index = fraudAlertsDb.findIndex((row) => row.id === id);
  if (index < 0) throw new Error("Fraud alert not found");
  fraudAlertsDb[index] = { ...fraudAlertsDb[index], ...payload };
  return fraudAlertsDb[index];
}

export async function fetchUserRiskScores() {
  await delay();
  return userRiskScoresSeed;
}

export async function fetchTxRiskScores() {
  await delay();
  return txRiskScoresSeed;
}

export async function fetchBlacklists() {
  await delay();
  return {
    ip: ipBlacklistDb,
    domain: domainBlacklistDb,
    payment: paymentBlacklistDb,
  };
}

export async function addToBlacklist(kind: "ip" | "domain" | "payment", entry: BlacklistEntry) {
  await delay();
  if (kind === "ip") ipBlacklistDb = [{ ...entry, id: `ipb-${Date.now()}` }, ...ipBlacklistDb];
  if (kind === "domain") domainBlacklistDb = [{ ...entry, id: `dom-${Date.now()}` }, ...domainBlacklistDb];
  if (kind === "payment") paymentBlacklistDb = [{ ...entry, id: `pay-${Date.now()}` }, ...paymentBlacklistDb];
}

export async function fetchInvestigationCases() {
  await delay();
  return investigationCasesDb;
}

export async function createInvestigationCase(entry: InvestigationCase) {
  await delay();
  investigationCasesDb = [{ ...entry, id: `case-${Date.now()}` }, ...investigationCasesDb];
}

export async function fetchFraudReports() {
  await delay();
  return fraudReportsDb;
}

export async function fetchCustomReportTemplates() {
  await delay();
  return reportTemplates;
}

export async function saveCustomReportTemplate(template: ReportTemplate) {
  await delay();
  reportTemplates.unshift({ ...template, id: `tpl-${Date.now()}` });
}

export async function fetchScheduledReports(filters: ReportFilters, pagination: PaginationParams): Promise<ListResponse<ScheduledReport>> {
  await delay();
  let rows = [...scheduledReportsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.name} ${x.type}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.category && filters.category !== "All") rows = rows.filter((x) => x.type === filters.category);
  return list(rows, pagination);
}

export async function updateScheduledReport(id: string, payload: Partial<ScheduledReport>) {
  await delay();
  const index = scheduledReportsDb.findIndex((row) => row.id === id);
  if (index < 0) throw new Error("Scheduled report not found");
  scheduledReportsDb[index] = { ...scheduledReportsDb[index], ...payload };
  return scheduledReportsDb[index];
}

export async function runScheduledReportNow(id: string) {
  await delay(320);
  const report = scheduledReportsDb.find((row) => row.id === id);
  if (!report) throw new Error("Scheduled report not found");
  scheduledRunsDb = [
    {
      id: `run-${Date.now()}`,
      reportId: id,
      runAt: new Date().toISOString(),
      status: "Completed",
      outputFile: `${report.name.replace(/\s+/g, "-").toLowerCase()}-${Date.now()}.pdf`,
    },
    ...scheduledRunsDb,
  ];
  return scheduledRunsDb[0];
}

export async function deleteScheduledReport(id: string) {
  await delay();
  scheduledReportsDb = scheduledReportsDb.filter((x) => x.id !== id);
}

export async function fetchScheduledRuns(reportId: string) {
  await delay();
  return scheduledRunsDb.filter((x) => x.reportId === reportId);
}

export async function fetchMonitoringOverview() {
  await delay();
  return {
    uptimePercent: 99.94,
    avgResponseTime: 212,
    errorRate: 2.7,
    activeConnections: 842,
    peakConnections: 1320,
    metrics: monitoringMetricsSeed,
    serverLoad: serverLoadSeed,
    responseTime: responseTimeSeed,
    errorRateTrend: errorRateSeed,
    dbQueries: dbQuerySeed,
    events: systemEventsSeed,
    apiEndpoints: [
      { endpoint: "/api/bids", avgResponse: 214, errorRate: 1.9, calls: 42000 },
      { endpoint: "/api/auctions", avgResponse: 180, errorRate: 1.2, calls: 33800 },
      { endpoint: "/api/payments", avgResponse: 440, errorRate: 4.8, calls: 11800 },
      { endpoint: "/api/reports", avgResponse: 510, errorRate: 2.1, calls: 6400 },
    ],
  };
}

export async function fetchSystemHealth() {
  await delay();
  return {
    components: systemHealthSeed,
    cpuTrend: serverLoadSeed,
    memoryTrend: responseTimeSeed,
    currentCpu: 73,
    currentMemory: 81,
    peakCpu: 92,
    peakMemory: 88,
    database: {
      connectionPool: "73/120",
      avgQueryMs: 128,
      sizeGb: 412,
      backupAt: new Date(Date.now() - 3600 * 1000 * 14).toISOString(),
      replication: "Lag 2.1s",
      slowQueries: [
        { query: "SELECT * FROM bids WHERE ...", executionTime: 840, count: 14, suggestion: "Add index on auction_id" },
        { query: "UPDATE transactions SET ...", executionTime: 620, count: 22, suggestion: "Batch writes" },
      ],
    },
    disk: {
      totalGb: 1024,
      usedGb: 824,
      breakdown: [
        { label: "Database", value: 412 },
        { label: "Uploads", value: 235 },
        { label: "Logs", value: 145 },
        { label: "System", value: 32 },
      ],
    },
    network: {
      bandwidthTrend: transactionTrendSeed,
      latencyTrend: responseTimeSeed,
      packetLoss: 0.8,
    },
    dependencies: [
      { name: "API -> Database", status: "Healthy", impact: "High" },
      { name: "API -> Queue", status: "Healthy", impact: "Medium" },
      { name: "API -> Email", status: "Warning", impact: "Medium" },
      { name: "Payments -> Gateway", status: "Warning", impact: "Critical" },
    ],
    alertRules: alertRulesDb,
  };
}

export async function saveAlertRule(rule: AlertRule) {
  await delay();
  const idx = alertRulesDb.findIndex((x) => x.id === rule.id);
  if (idx >= 0) alertRulesDb[idx] = rule;
  else alertRulesDb = [{ ...rule, id: `rule-${Date.now()}` }, ...alertRulesDb];
}

export async function fetchActivityLogs(filters: ReportFilters, pagination: PaginationParams): Promise<ListResponse<ActivityLog>> {
  await delay();
  let rows = [...activityLogsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.user} ${x.action} ${x.resource} ${x.resourceId} ${x.ipAddress}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.action === filters.status);
  if (filters.category && filters.category !== "All") rows = rows.filter((x) => x.resource === filters.category);
  if (filters.userType && filters.userType !== "All") rows = rows.filter((x) => x.user === filters.userType);
  if (filters.component) rows = rows.filter((x) => x.ipAddress.includes(filters.component ?? ""));
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.timestamp);
  return list(rows, pagination);
}

export async function fetchActivityAnalytics() {
  await delay();
  return {
    mostActiveAdmins: [
      { admin: "admin@dealit.io", actions: 320 },
      { admin: "ops@dealit.io", actions: 286 },
      { admin: "compliance@dealit.io", actions: 244 },
    ],
    actionsChart: [
      { label: "Create", value: 210 },
      { label: "Update", value: 410 },
      { label: "Delete", value: 92 },
      { label: "Publish", value: 165 },
      { label: "Login", value: 520 },
    ],
    rolesBreakdown: [
      { label: "Super Admin", value: 42 },
      { label: "Ops", value: 35 },
      { label: "Compliance", value: 23 },
    ],
    heatmap: heatmapByHourSeed,
  };
}

export async function fetchErrorLogs(filters: ReportFilters, pagination: PaginationParams): Promise<ListResponse<ErrorLog>> {
  await delay();
  let rows = [...errorLogsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.message} ${x.type} ${x.endpoint} ${x.component}`);
  if (filters.severity && filters.severity !== "All") rows = rows.filter((x) => x.severity === filters.severity);
  if (filters.category && filters.category !== "All") rows = rows.filter((x) => x.type === filters.category);
  if (filters.component && filters.component !== "All") rows = rows.filter((x) => x.component === filters.component || x.endpoint === filters.component);
  if (filters.userType) rows = rows.filter((x) => (x.user ?? "").includes(filters.userType ?? ""));
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.timestamp);
  return list(rows, pagination);
}

export async function updateErrorLog(id: string, payload: Partial<ErrorLog>) {
  await delay();
  const index = errorLogsDb.findIndex((row) => row.id === id);
  if (index < 0) throw new Error("Error log not found");
  errorLogsDb[index] = { ...errorLogsDb[index], ...payload };
  return errorLogsDb[index];
}

export async function fetchErrorAnalytics() {
  await delay();
  return {
    commonErrors: [
      { label: "TimeoutError", value: 35 },
      { label: "PaymentError", value: 24 },
      { label: "ValidationError", value: 18 },
      { label: "DatabaseError", value: 14 },
      { label: "RateLimitError", value: 9 },
    ],
    errorsOverTime: errorRateSeed,
    bySeverity: [
      { label: "Critical", value: 16 },
      { label: "High", value: 26 },
      { label: "Medium", value: 34 },
      { label: "Low", value: 24 },
    ],
    byComponent: [
      { label: "API", value: 40 },
      { label: "Database", value: 22 },
      { label: "Payments", value: 18 },
      { label: "Auth", value: 12 },
      { label: "Queue", value: 8 },
    ],
    resolution: [
      { label: "Acknowledged", value: 28 },
      { label: "Assigned", value: 22 },
      { label: "Resolved", value: 36 },
      { label: "Ignored", value: 14 },
    ],
  };
}

export async function fetchAuditLogs(filters: ReportFilters, pagination: PaginationParams): Promise<ListResponse<AuditLog>> {
  await delay();
  let rows = [...auditLogsDb];
  rows = applySearch(rows, filters.search, (x) => `${x.admin} ${x.action} ${x.resource} ${x.ipAddress}`);
  if (filters.status && filters.status !== "All") rows = rows.filter((x) => x.status === filters.status);
  if (filters.userType && filters.userType !== "All") rows = rows.filter((x) => x.admin === filters.userType);
  if (filters.category && filters.category !== "All") rows = rows.filter((x) => x.action === filters.category);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.timestamp);
  return list(rows, pagination);
}

export async function fetchAuditSupportData() {
  await delay();
  return {
    userAccessHistory: activityLogsDb.slice(0, 30).map((log, index) => ({
      admin: log.user,
      loginAt: log.timestamp,
      logoutAt: new Date(new Date(log.timestamp).getTime() + 1000 * 60 * (10 + index)).toISOString(),
      success: index % 4 !== 0,
      ip: log.ipAddress,
      sessionDuration: `${10 + index}m`,
    })),
    exportRequests: Array.from({ length: 12 }, (_, index) => ({
      requester: ["admin", "compliance", "ops"][index % 3],
      dataType: ["User Data", "Transaction Data", "Audit Logs"][index % 3],
      dateRequested: new Date(Date.now() - index * 86400000).toISOString(),
      dateExported: index % 2 === 0 ? new Date(Date.now() - index * 86400000 + 3600000).toISOString() : "-",
      recipient: "compliance@dealit.io",
      status: index % 2 === 0 ? "Completed" : "Pending",
    })),
    complianceAlerts: Array.from({ length: 14 }, (_, index) => ({
      alertDate: new Date(Date.now() - index * 86400000).toISOString(),
      alertType: ["Sensitive action", "Bulk edit", "Permission change", "Data access"][index % 4],
      admin: ["admin@dealit.io", "ops@dealit.io", "compliance@dealit.io"][index % 3],
      details: "Potential compliance-sensitive event",
      actionTaken: ["Reviewed", "Escalated", "Closed"][index % 3],
    })),
  };
}

export async function fetchMonitoringCharts() {
  await delay();
  return {
    serverLoad: serverLoadSeed,
    responseTime: responseTimeSeed,
    errorRate: errorRateSeed,
    dbQueries: dbQuerySeed,
    registrations: registrationTrendSeed,
    loginDevices: loginDeviceSeed,
    transactions: transactionTrendSeed,
    paymentMethods: paymentMethodSeed,
    fraudTypes: fraudTypeAnalyticsSeed,
  } as Record<string, DataPoint[]>;
}

export async function fetchSystemEvents(filters: ReportFilters, pagination: PaginationParams): Promise<ListResponse<SystemEvent>> {
  await delay();
  let rows = [...systemEventsSeed];
  rows = applySearch(rows, filters.search, (x) => `${x.eventType} ${x.description} ${x.details}`);
  if (filters.severity && filters.severity !== "All") rows = rows.filter((x) => x.severity === filters.severity);
  if (filters.category && filters.category !== "All") rows = rows.filter((x) => x.eventType === filters.category);
  rows = applyDateRange(rows, filters.from, filters.to, (x) => x.time);
  return list(rows, pagination);
}
