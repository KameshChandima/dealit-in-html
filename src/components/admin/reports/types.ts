export type ReportType =
  | "UserActivity"
  | "AuctionPerformance"
  | "Transaction"
  | "Fraud"
  | "Custom";

export interface ReportMetric {
  name: string;
  value: number;
  trend: number;
  unit: "count" | "currency" | "percent" | "ms";
}

export interface Report {
  id: string;
  name: string;
  type: ReportType;
  parameters: Record<string, string | number | boolean | string[]>;
  generatedDate: string;
  generatedBy: string;
  status: "Ready" | "Processing" | "Failed";
  format: "PDF" | "CSV" | "Excel" | "HTML";
  data: Array<Record<string, string | number>>;
}

export interface ReportFilters {
  search: string;
  status: string;
  from?: string;
  to?: string;
  category?: string;
  userType?: string;
  severity?: string;
  component?: string;
  location?: string;
  paymentMethod?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy: string;
  sortDirection: "asc" | "desc";
}

export interface ListResponse<T> {
  rows: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  role: "admin" | "system" | "user";
  action: string;
  resource: string;
  resourceId: string;
  details: string;
  ipAddress: string;
  userAgent: string;
  oldValue?: string;
  newValue?: string;
}

export interface ErrorLog {
  id: string;
  timestamp: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  type: string;
  message: string;
  component: string;
  endpoint: string;
  user?: string;
  count: number;
  lastOccurrence: string;
  stackTrace: string;
  status: "Acknowledged" | "Assigned" | "Resolved" | "Ignored";
  assignee?: string;
  note?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  admin: string;
  action: string;
  resource: string;
  beforeValue: string;
  afterValue: string;
  reason?: string;
  status: "Approved" | "Pending" | "Denied";
  ipAddress: string;
  browserInfo: string;
}

export interface SystemHealth {
  id: string;
  component: string;
  status: "Healthy" | "Warning" | "Critical";
  lastCheck: string;
  responseTime: number;
  details: string;
}

export interface FraudAlert {
  id: string;
  type: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  user: string;
  amount: number;
  description: string;
  status: "New" | "Under Review" | "False Positive" | "Confirmed" | "Resolved";
  detectedDate: string;
  investigator?: string;
}

export interface AlertRule {
  id: string;
  condition: string;
  threshold: number;
  severity: "Critical" | "High" | "Medium" | "Low";
  notificationSettings: string[];
}

export interface ScheduledReport {
  id: string;
  name: string;
  type: ReportType;
  frequency: "One-time" | "Daily" | "Weekly" | "Monthly";
  nextRun: string;
  emailRecipients: string[];
  status: "Active" | "Paused";
  lastRunDate?: string;
}

export interface ScheduledRun {
  id: string;
  reportId: string;
  runAt: string;
  status: "Completed" | "Failed" | "In Progress";
  outputFile?: string;
}

export interface MonitoringMetric {
  name: string;
  value: number;
  threshold: number;
  status: "Healthy" | "Warning" | "Critical";
}

export interface SystemEvent {
  id: string;
  time: string;
  eventType: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  description: string;
  details: string;
}

export interface UserRiskScore {
  id: string;
  user: string;
  score: number;
  factors: string[];
}

export interface TxRiskScore {
  id: string;
  transaction: string;
  score: number;
  amount: number;
  factors: string[];
}

export interface BlacklistEntry {
  id: string;
  value: string;
  reason: string;
  dateAdded: string;
  status: "Active" | "Inactive";
}

export interface InvestigationCase {
  id: string;
  type: string;
  user: string;
  amountInvolved: number;
  status: "Open" | "Investigating" | "Resolved";
  investigator: string;
  dateOpened: string;
}

export interface FraudReportItem {
  id: string;
  reportType: string;
  reporter: string;
  subject: string;
  date: string;
  status: "New" | "Under Review" | "Resolved";
}

export interface DataPoint {
  label: string;
  value: number;
  value2?: number;
  category?: string;
}

export interface ReportTemplate {
  id: string;
  name: string;
  reportType: ReportType;
  createdDate: string;
  lastUsed: string;
  metrics: string[];
}

export interface ReportsOverview {
  period: string;
  metrics: ReportMetric[];
  recentReports: Report[];
  templates: ReportTemplate[];
}
