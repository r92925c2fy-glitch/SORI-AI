export type JobStatus =
  | "draft"
  | "approved"
  | "open"
  | "published"
  | "recruiting"
  | "interview"
  | "offer"
  | "filled"
  | "guaranteed"
  | "closed"
  | "cancelled";

export type JobType = "executive" | "professional" | "mass";
export type SeniorityLevel = "entry" | "mid" | "senior" | "director" | "c_suite";
export type Priority = "low" | "medium" | "high" | "urgent";

export interface JobRequirement {
  id?: string;
  requirement_type: string;
  requirement_value: string;
  is_required: boolean;
  weight?: number | null;
  sort_order: number;
}

export interface JobListItem {
  id: string;
  reference_code: string;
  title: string;
  company_id: string;
  company_name: string | null;
  status: JobStatus;
  priority: Priority;
  job_type: JobType;
  primary_recruiter_id: string | null;
  candidate_count: number;
  estimated_fee: string | null;
  opened_at: string | null;
  updated_at: string;
  is_confidential: boolean;
  pending_approval: boolean;
}

export interface JobDocument {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  uploaded_by: string;
  created_at: string;
}

export interface JobNote {
  id: string;
  content: string;
  created_by: string;
  created_at: string;
}

export interface JobInternalComment {
  id: string;
  content: string;
  created_by: string;
  created_at: string;
}

export interface JobDetail {
  id: string;
  tenant_id: string;
  reference_code: string;
  title: string;
  company_id: string;
  company_name: string | null;
  service_agreement_id: string;
  service_agreement_name: string | null;
  status: JobStatus;
  job_type: JobType;
  seniority_level: SeniorityLevel;
  employment_type: string;
  department: string | null;
  location_type: string;
  location_city: string;
  location_country: string;
  salary_min: string;
  salary_max: string;
  salary_currency: string;
  salary_period: string;
  headcount: number;
  priority: Priority;
  is_confidential: boolean;
  description: string | null;
  internal_notes: string | null;
  target_start_date: string | null;
  fee_type: string;
  fee_percentage: string | null;
  flat_fee_amount: string | null;
  guarantee_days: number;
  estimated_fee: string | null;
  primary_recruiter_id: string | null;
  senior_recruiter_id: string | null;
  psychologist_required: boolean;
  presentation_target: number;
  pending_approval: boolean;
  cancellation_reason: string | null;
  cancellation_notes: string | null;
  sla_target_days: number;
  candidate_count: number;
  tags: string[] | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  draft_at: string | null;
  approved_at: string | null;
  opened_at: string | null;
  published_at: string | null;
  recruiting_at: string | null;
  first_interview_at: string | null;
  offer_at: string | null;
  filled_at: string | null;
  guaranteed_at: string | null;
  closed_at: string | null;
  cancelled_at: string | null;
  requirements: JobRequirement[];
  team_members: { user_id: string; role: string }[];
  documents: JobDocument[];
  notes: JobNote[];
  internal_comments: JobInternalComment[];
}

export interface JobListResponse {
  items: JobListItem[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface CompanyOption {
  id: string;
  name: string;
}

export interface AgreementOption {
  id: string;
  name: string;
  company_id: string;
  fee_type: string;
  fee_percentage: string | null;
  guarantee_days: number;
}

export interface JobCreatePayload {
  title: string;
  company_id: string;
  service_agreement_id: string;
  job_type?: string;
  seniority_level?: string;
  employment_type?: string;
  department?: string;
  location_type?: string;
  location_city?: string;
  location_country?: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
  salary_period?: string;
  headcount?: number;
  priority?: string;
  is_confidential?: boolean;
  description?: string;
  internal_notes?: string;
  target_start_date?: string;
  primary_recruiter_id?: string;
  senior_recruiter_id?: string;
  psychologist_required?: boolean;
  presentation_target?: number;
  requirements?: JobRequirement[];
  tags?: string[];
}

export interface AuditLogEntry {
  id: string;
  event_type: string;
  actor_id: string;
  metadata_json: Record<string, unknown> | null;
  created_at: string;
}

export interface StatusHistoryEntry {
  id: string;
  from_status: string | null;
  to_status: string;
  changed_by: string;
  notes: string | null;
  created_at: string;
}

export interface TimelineResponse {
  status_history: StatusHistoryEntry[];
  audit_logs: AuditLogEntry[];
  notes: JobNote[];
  internal_comments: JobInternalComment[];
}

export const DEFAULT_TENANT_ID = "11111111-1111-1111-1111-111111111111";

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  draft: "Draft",
  approved: "Approved",
  open: "Open",
  published: "Published",
  recruiting: "Recruiting",
  interview: "Interview",
  offer: "Offer",
  filled: "Filled",
  guaranteed: "Guaranteed",
  closed: "Closed",
  cancelled: "Cancelled",
};

export const ACTIVE_STATUSES: JobStatus[] = [
  "open",
  "published",
  "recruiting",
  "interview",
  "offer",
];
