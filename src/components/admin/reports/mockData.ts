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
  MonitoringMetric,
  Report,
  ReportMetric,
  ReportTemplate,
  ScheduledReport,
  ScheduledRun,
  SystemEvent,
  SystemHealth,
  TxRiskScore,
  UserRiskScore,
} from "./types";

const now = Date.now();
const isoHoursAgo = (hours: number) => new Date(now - hours * 60 * 60 * 1000).toISOString();
const isoDaysAgo = (days: number) => new Date(now - days * 24 * 60 * 60 * 1000).toISOString();
const isoDaysFromNow = (days: number) => new Date(now + days * 24 * 60 * 60 * 1000).toISOString();

export const reportMetrics: ReportMetric[] = [
  { name: "Total logins", value: 18450, trend: 8.1, unit: "count" },
  { name: "New users", value: 1260, trend: 3.4, unit: "count" },
  { name: "Active users", value: 9250, trend: 5.8, unit: "count" },
  { name: "Auctions completed", value: 1420, trend: 2.9, unit: "count" },
  { name: "Transaction revenue", value: 985420, trend: 7.3, unit: "currency" },
  { name: "Suspicious activities", value: 78, trend: -2.1, unit: "count" },
];

export const reportsDbSeed: Report[] = Array.from({ length: 14 }, (_, index) => ({
  id: `rep-${index + 1}`,
  name: ["User Activity", "Auction Performance", "Transaction", "Fraud Detection", "Custom KPI"][index % 5] + ` #${index + 1}`,
  type: (["UserActivity", "AuctionPerformance", "Transaction", "Fraud", "Custom"] as const)[index % 5],
  parameters: { range: "Last 30 Days", category: ["All"] },
  generatedDate: isoHoursAgo(index * 7 + 2),
  generatedBy: ["Admin", "Finance Analyst", "Compliance", "Ops"][index % 4],
  status: (index % 5 === 0 ? "Processing" : "Ready") as Report["status"],
  format: (["PDF", "CSV", "Excel", "HTML"] as const)[index % 4],
  data: [{ label: "sample", value: 100 + index }],
}));

export const reportTemplates: ReportTemplate[] = [
  { id: "tpl-1", name: "Weekly User Growth", reportType: "UserActivity", createdDate: isoDaysAgo(90), lastUsed: isoDaysAgo(1), metrics: ["registrations", "DAU", "retention"] },
  { id: "tpl-2", name: "Category Revenue", reportType: "Transaction", createdDate: isoDaysAgo(70), lastUsed: isoDaysAgo(4), metrics: ["revenue", "failedRate", "refund"] },
  { id: "tpl-3", name: "Fraud Heatmap", reportType: "Fraud", createdDate: isoDaysAgo(45), lastUsed: isoDaysAgo(2), metrics: ["alerts", "riskScore", "loss"] },
  { id: "tpl-4", name: "Auction Completion Deep Dive", reportType: "AuctionPerformance", createdDate: isoDaysAgo(52), lastUsed: isoDaysAgo(5), metrics: ["completion", "duration", "bidDensity"] },
];

export const activityLogsSeed: ActivityLog[] = Array.from({ length: 120 }, (_, index) => ({
  id: `act-${index + 1}`,
  timestamp: isoHoursAgo(index * 2 + 1),
  user: ["admin@dealit.io", "ops@dealit.io", "moderator@dealit.io", "system"][index % 4],
  role: (["admin", "admin", "admin", "system"] as const)[index % 4],
  action: ["Create", "Update", "Delete", "Publish", "Login", "Logout", "Suspend User"][index % 7],
  resource: ["Page", "FAQ", "User", "Auction", "Transaction", "Report"][index % 6],
  resourceId: `RES-${1000 + index}`,
  details: "State change captured by activity logging service.",
  ipAddress: `192.168.${index % 20}.${10 + (index % 200)}`,
  userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X)",
  oldValue: index % 3 === 0 ? "draft" : undefined,
  newValue: index % 3 === 0 ? "published" : undefined,
}));

export const errorLogsSeed: ErrorLog[] = Array.from({ length: 60 }, (_, index) => ({
  id: `err-${index + 1}`,
  timestamp: isoHoursAgo(index * 3 + 1),
  severity: (["Critical", "High", "Medium", "Low"] as const)[index % 4],
  type: ["ValidationError", "TimeoutError", "PaymentError", "DatabaseError", "RateLimitError"][index % 5],
  message: `Error message sample ${index + 1}`,
  component: ["API", "Database", "Queue", "Payments", "Auth"][index % 5],
  endpoint: ["/api/bids", "/api/auctions", "/api/payments", "/api/users", "/api/reports"][index % 5],
  user: index % 3 === 0 ? `user${index}@mail.com` : undefined,
  count: 1 + (index % 18),
  lastOccurrence: isoHoursAgo(index),
  stackTrace: "Error: stack trace\n at handler (/app/api/route.ts:43:12)",
  status: (["Acknowledged", "Assigned", "Resolved", "Ignored"] as const)[index % 4],
  assignee: index % 4 === 1 ? "dev1@dealit.io" : undefined,
  note: index % 5 === 0 ? "Investigating potential upstream timeout." : undefined,
}));

export const auditLogsSeed: AuditLog[] = Array.from({ length: 40 }, (_, index) => ({
  id: `audit-${index + 1}`,
  timestamp: isoHoursAgo(index * 5 + 2),
  admin: ["compliance@dealit.io", "admin@dealit.io", "ops@dealit.io"][index % 3],
  action: ["Permission Change", "Bulk Export", "Payout Approval", "Policy Update", "Role Assignment"][index % 5],
  resource: ["User", "Report", "Refund Policy", "Commission Settings", "Admin Role"][index % 5],
  beforeValue: "{\"state\":\"old\"}",
  afterValue: "{\"state\":\"new\"}",
  reason: index % 2 === 0 ? "Quarterly compliance update" : undefined,
  status: (["Approved", "Pending", "Denied"] as const)[index % 3],
  ipAddress: `10.10.${index % 12}.${20 + (index % 120)}`,
  browserInfo: "Chrome 122 / macOS",
}));

export const systemHealthSeed: SystemHealth[] = [
  { id: "sys-1", component: "API Server", status: "Healthy", lastCheck: isoHoursAgo(1), responseTime: 120, details: "All regions operational" },
  { id: "sys-2", component: "Database", status: "Warning", lastCheck: isoHoursAgo(1), responseTime: 340, details: "High query queue on shard-2" },
  { id: "sys-3", component: "Cache Server", status: "Healthy", lastCheck: isoHoursAgo(1), responseTime: 40, details: "Cache hit ratio stable" },
  { id: "sys-4", component: "Queue Service", status: "Healthy", lastCheck: isoHoursAgo(1), responseTime: 80, details: "Background jobs normal" },
  { id: "sys-5", component: "Email Service", status: "Critical", lastCheck: isoHoursAgo(1), responseTime: 1200, details: "3rd-party SMTP degradation" },
  { id: "sys-6", component: "Payment Gateway", status: "Warning", lastCheck: isoHoursAgo(1), responseTime: 680, details: "Elevated timeout rate" },
];

export const fraudAlertsSeed: FraudAlert[] = Array.from({ length: 24 }, (_, index) => ({
  id: `fraud-${index + 1}`,
  type: ["Account Fraud", "Transaction Fraud", "Multiple Bids", "Unusual Activity", "Velocity Check"][index % 5],
  severity: (["Critical", "High", "Medium", "Low"] as const)[index % 4],
  user: `user${index + 10}@mail.com`,
  amount: 250 + index * 130,
  description: "Suspicious pattern detected by rules engine.",
  status: (["New", "Under Review", "False Positive", "Confirmed", "Resolved"] as const)[index % 5],
  detectedDate: isoHoursAgo(index * 4 + 1),
  investigator: index % 3 === 0 ? "investigator@dealit.io" : undefined,
}));

export const alertRulesSeed: AlertRule[] = [
  { id: "rule-1", condition: "CPU Usage", threshold: 85, severity: "High", notificationSettings: ["Email", "Webhook"] },
  { id: "rule-2", condition: "Memory Usage", threshold: 90, severity: "Critical", notificationSettings: ["Email", "SMS"] },
  { id: "rule-3", condition: "Error Rate", threshold: 5, severity: "High", notificationSettings: ["Email"] },
  { id: "rule-4", condition: "Response Time", threshold: 600, severity: "Medium", notificationSettings: ["Email", "Webhook"] },
  { id: "rule-5", condition: "DB Connections", threshold: 80, severity: "Medium", notificationSettings: ["Email"] },
];

export const scheduledReportsSeed: ScheduledReport[] = Array.from({ length: 12 }, (_, index) => ({
  id: `sched-${index + 1}`,
  name: `Scheduled Report ${index + 1}`,
  type: (["UserActivity", "AuctionPerformance", "Transaction", "Fraud", "Custom"] as const)[index % 5],
  frequency: (["Daily", "Weekly", "Monthly", "One-time"] as const)[index % 4],
  nextRun: isoDaysFromNow(index % 7),
  emailRecipients: ["admin@dealit.io", "ops@dealit.io"],
  status: index % 3 === 0 ? "Paused" : "Active",
  lastRunDate: isoDaysAgo(index % 5 + 1),
}));

export const scheduledRunsSeed: ScheduledRun[] = Array.from({ length: 24 }, (_, index) => ({
  id: `run-${index + 1}`,
  reportId: `sched-${(index % 10) + 1}`,
  runAt: isoDaysAgo(index % 15),
  status: (["Completed", "Failed", "In Progress"] as const)[index % 3],
  outputFile: index % 3 === 0 ? `report-${index + 1}.pdf` : undefined,
}));

export const monitoringMetricsSeed: MonitoringMetric[] = [
  { name: "Response Time", value: 212, threshold: 400, status: "Healthy" },
  { name: "Error Rate", value: 2.7, threshold: 5, status: "Healthy" },
  { name: "Active Connections", value: 842, threshold: 1300, status: "Healthy" },
  { name: "CPU Usage", value: 73, threshold: 85, status: "Warning" },
  { name: "Memory Usage", value: 81, threshold: 90, status: "Warning" },
  { name: "Cache Hit Rate", value: 92, threshold: 75, status: "Healthy" },
];

export const systemEventsSeed: SystemEvent[] = Array.from({ length: 40 }, (_, index) => ({
  id: `evt-${index + 1}`,
  time: isoHoursAgo(index),
  eventType: ["Deploy", "Alert", "Auth", "Payment", "Queue", "Database"][index % 6],
  severity: (["Critical", "High", "Medium", "Low"] as const)[index % 4],
  description: "System event generated by monitoring service.",
  details: `Event context id=${1000 + index}`,
}));

export const userRiskScoresSeed: UserRiskScore[] = Array.from({ length: 20 }, (_, index) => ({
  id: `urs-${index + 1}`,
  user: `risk_user_${index + 1}@mail.com`,
  score: 40 + (index % 8) * 7,
  factors: ["IP anomaly", "Bid velocity", "Payment mismatch"].slice(0, 1 + (index % 3)),
}));

export const txRiskScoresSeed: TxRiskScore[] = Array.from({ length: 20 }, (_, index) => ({
  id: `trs-${index + 1}`,
  transaction: `TX-${4500 + index}`,
  score: 45 + (index % 9) * 6,
  amount: 120 + index * 230,
  factors: ["Card mismatch", "Geo mismatch", "Chargeback history"].slice(0, 1 + (index % 3)),
}));

export const ipBlacklistSeed: BlacklistEntry[] = Array.from({ length: 8 }, (_, index) => ({
  id: `ipb-${index + 1}`,
  value: `203.0.113.${index + 5}`,
  reason: "Repeated suspicious activity",
  dateAdded: isoDaysAgo(index + 1),
  status: index % 3 === 0 ? "Inactive" : "Active",
}));

export const domainBlacklistSeed: BlacklistEntry[] = [
  { id: "dom-1", value: "fraudmail.example", reason: "Disposable domain", dateAdded: isoDaysAgo(8), status: "Active" },
  { id: "dom-2", value: "tempbox.example", reason: "Bot registrations", dateAdded: isoDaysAgo(5), status: "Active" },
  { id: "dom-3", value: "fakeinbox.example", reason: "Spam pattern", dateAdded: isoDaysAgo(2), status: "Inactive" },
];

export const paymentBlacklistSeed: BlacklistEntry[] = [
  { id: "pay-1", value: "Card **** 9912", reason: "Chargeback abuse", dateAdded: isoDaysAgo(10), status: "Active" },
  { id: "pay-2", value: "PayPal acct ****883", reason: "Fraud ring link", dateAdded: isoDaysAgo(3), status: "Active" },
];

export const investigationCasesSeed: InvestigationCase[] = Array.from({ length: 10 }, (_, index) => ({
  id: `case-${index + 1}`,
  type: ["Account", "Transaction", "Chargeback", "Collusion"][index % 4],
  user: `suspect${index + 1}@mail.com`,
  amountInvolved: 500 + index * 350,
  status: (["Open", "Investigating", "Resolved"] as const)[index % 3],
  investigator: ["Ana", "Rex", "Nina"][index % 3],
  dateOpened: isoDaysAgo(index + 2),
}));

export const fraudReportsSeed: FraudReportItem[] = Array.from({ length: 12 }, (_, index) => ({
  id: `fr-${index + 1}`,
  reportType: ["Bid Manipulation", "Payment Fraud", "Fake Account", "Non-delivery"][index % 4],
  reporter: `reporter${index + 1}@mail.com`,
  subject: `Fraud report subject ${index + 1}`,
  date: isoDaysAgo(index + 1),
  status: (["New", "Under Review", "Resolved"] as const)[index % 3],
}));

export const registrationTrendSeed: DataPoint[] = Array.from({ length: 30 }, (_, i) => ({ label: `Day ${i + 1}`, value: 20 + (i % 7) * 6 + Math.round(Math.random() * 4) }));
export const dauMauTrendSeed: DataPoint[] = Array.from({ length: 30 }, (_, i) => ({ label: `Day ${i + 1}`, value: 350 + (i % 10) * 22, value2: 2100 + (i % 8) * 65 }));
export const loginDeviceSeed: DataPoint[] = [
  { label: "Desktop", value: 56 },
  { label: "Mobile", value: 34 },
  { label: "Tablet", value: 10 },
];
export const heatmapByHourSeed: DataPoint[] = Array.from({ length: 24 }, (_, i) => ({ label: `${i}:00`, value: 20 + (i % 6) * 9 }));

export const auctionCreationCompletionSeed: DataPoint[] = Array.from({ length: 30 }, (_, i) => ({ label: `Day ${i + 1}`, value: 40 + (i % 8) * 5, value2: 33 + (i % 8) * 4 }));
export const auctionByCategorySeed: DataPoint[] = [
  { label: "Watches", value: 220 },
  { label: "Electronics", value: 180 },
  { label: "Collectibles", value: 140 },
  { label: "Art", value: 90 },
  { label: "Vehicles", value: 70 },
];

export const transactionTrendSeed: DataPoint[] = Array.from({ length: 30 }, (_, i) => ({ label: `Day ${i + 1}`, value: 120 + (i % 9) * 15, value2: 18000 + (i % 9) * 1300 }));
export const paymentMethodSeed: DataPoint[] = [
  { label: "Credit Card", value: 48 },
  { label: "Debit Card", value: 16 },
  { label: "PayPal", value: 21 },
  { label: "Bank Transfer", value: 9 },
  { label: "Apple Pay", value: 6 },
];

export const serverLoadSeed: DataPoint[] = Array.from({ length: 24 }, (_, i) => ({ label: `${i}:00`, value: 35 + (i % 7) * 8 }));
export const responseTimeSeed: DataPoint[] = Array.from({ length: 24 }, (_, i) => ({ label: `${i}:00`, value: 120 + (i % 6) * 30 }));
export const errorRateSeed: DataPoint[] = Array.from({ length: 24 }, (_, i) => ({ label: `${i}:00`, value: 1 + (i % 5) * 0.8 }));
export const dbQuerySeed: DataPoint[] = [
  { label: "SELECT", value: 5500 },
  { label: "INSERT", value: 1240 },
  { label: "UPDATE", value: 820 },
  { label: "DELETE", value: 310 },
];

export const fraudTypeAnalyticsSeed: DataPoint[] = [
  { label: "Account Fraud", value: 38 },
  { label: "Transaction Fraud", value: 22 },
  { label: "Bid Collusion", value: 19 },
  { label: "Chargeback Abuse", value: 21 },
];
