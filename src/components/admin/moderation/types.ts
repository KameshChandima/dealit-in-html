export type ViolationType = "Warning" | "Suspension" | "Ban";
export type DataRequestType = "Access" | "Deletion" | "Portability" | "Rectification" | "Objection";
export type ReportStatus = "New" | "UnderReview" | "Resolved" | "Dismissed";
export type AppealStatus = "New" | "UnderReview" | "Approved" | "Denied" | "Overturned";

export interface Report {
  id: string;
  contentType: "Auction" | "User" | "Message" | "Image" | "Description";
  contentSummary: string;
  contentId: string;
  reason: string;
  reporter: string;
  reporterType: "User" | "Admin" | "System Automated";
  description: string;
  status: ReportStatus;
  priority: "High" | "Medium" | "Low";
  reportDate: string;
  assignedModerator?: string;
  automated?: boolean;
  creator: string;
}

export interface ContentFlag {
  id: string;
  contentId: string;
  content: string;
  reason: string;
  flagType: "Auto" | "Manual";
  status: "Flagged" | "Reviewed" | "Resolved";
  flagDate: string;
  actionTaken: string;
}

export interface UserViolation {
  id: string;
  userId: string;
  user: string;
  type: ViolationType;
  reason: string;
  issueDate: string;
  expiryDate?: string;
  severity: "High" | "Medium" | "Low";
  status: "Active" | "Expired" | "Appealed" | "Overturned";
}

export interface Appeal {
  id: string;
  userId: string;
  user: string;
  originalViolation: string;
  reason: string;
  message: string;
  status: AppealStatus;
  appealDate: string;
  assignedReviewer?: string;
  priority: "High" | "Medium" | "Low";
}

export interface BannedUser {
  id: string;
  userId: string;
  user: string;
  type: "Temporary" | "Permanent";
  reason: string;
  banDate: string;
  liftDate?: string;
  status: "Active" | "Expired" | "Appealed";
  severity: "High" | "Medium" | "Low";
}

export interface BannedItem {
  id: string;
  itemName: string;
  reason: string;
  category: string;
  status: "Active" | "Removed";
  dateBanned: string;
  addedBy: string;
}

export interface ContentFilter {
  id: string;
  filterText: string;
  type: "Keyword" | "Pattern" | "Regex" | "URL" | "Hash";
  matchType: "Exact" | "Contains" | "Regex";
  action: "Flag" | "Auto-Remove" | "Auto-Restrict" | "Warn User" | "None";
  status: "Active" | "Inactive";
  lastUpdated: string;
  caseSensitive: boolean;
  categories: string[];
}

export interface CommunityGuideline {
  version: string;
  content: string;
  effectiveDate: string;
  changedBy: string;
  summary: string;
}

export interface DataRequest {
  id: string;
  requesterId: string;
  requester: string;
  requestType: DataRequestType;
  status: "New" | "In Progress" | "Completed" | "Denied";
  requestDate: string;
  deadline: string;
  description: string;
  verificationStatus: "Verified" | "Unverified" | "Awaiting Verification";
  assignedTo?: string;
}

export interface LegalHold {
  id: string;
  dataSubject: string;
  reason: string;
  effectiveDate: string;
  expiryDate?: string;
  status: "Active" | "Expired" | "Released";
  issuedBy: string;
  details: string;
}

export interface ModerationAction {
  type: string;
  targetId: string;
  actionDate: string;
  moderator: string;
  result: string;
  details: string;
}

export interface ComplianceStatus {
  area: string;
  status: "Green" | "Yellow" | "Red";
  score: number;
  lastReview: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy: string;
  sortDirection: "asc" | "desc";
}

export interface ModerationFilters {
  search: string;
  status: string;
  type?: string;
  reason?: string;
  priority?: string;
  from?: string;
  to?: string;
}

export interface ListResponse<T> {
  rows: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
