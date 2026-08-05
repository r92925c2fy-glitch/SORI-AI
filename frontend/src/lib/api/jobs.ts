import { apiFetch, apiUpload } from "@/lib/api/client";
import type {
  AgreementOption,
  CompanyOption,
  JobCreatePayload,
  JobDetail,
  JobListResponse,
  TimelineResponse,
} from "@/types/jobs";

function buildQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.append(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export interface JobListParams {
  page?: number;
  page_size?: number;
  q?: string;
  status?: string[];
  priority?: string[];
  job_type?: string[];
  company_id?: string;
  assignee?: string;
  pending_approval?: boolean;
  archived?: boolean;
}

export async function fetchJobs(params: JobListParams = {}): Promise<JobListResponse> {
  const query = buildQuery({
    page: params.page,
    page_size: params.page_size,
    q: params.q,
    company_id: params.company_id,
    assignee: params.assignee,
    pending_approval: params.pending_approval,
    archived: params.archived,
  });

  let url = `/api/v1/jobs${query}`;
  if (params.status?.length) {
    const extra = params.status.map((s) => `status=${encodeURIComponent(s)}`).join("&");
    url += query ? `&${extra}` : `?${extra}`;
  }
  if (params.priority?.length) {
    const extra = params.priority.map((p) => `priority=${encodeURIComponent(p)}`).join("&");
    url += url.includes("?") ? `&${extra}` : `?${extra}`;
  }
  if (params.job_type?.length) {
    const extra = params.job_type.map((t) => `job_type=${encodeURIComponent(t)}`).join("&");
    url += url.includes("?") ? `&${extra}` : `?${extra}`;
  }

  return apiFetch<JobListResponse>(url);
}

export async function fetchJob(id: string): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/v1/jobs/${id}`);
}

export async function createJob(data: JobCreatePayload): Promise<JobDetail> {
  return apiFetch<JobDetail>("/api/v1/jobs", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateJob(id: string, data: Partial<JobCreatePayload>): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/v1/jobs/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteJob(id: string): Promise<void> {
  await apiFetch(`/api/v1/jobs/${id}`, { method: "DELETE" });
}

export async function submitJobForApproval(id: string): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/v1/jobs/${id}/submit`, { method: "POST" });
}

export async function approveJob(id: string): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/v1/jobs/${id}/approve`, { method: "POST" });
}

export async function changeJobStatus(id: string, target_status: string, notes?: string): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/v1/jobs/${id}/status`, {
    method: "POST",
    body: JSON.stringify({ target_status, notes }),
  });
}

export async function cancelJob(
  id: string,
  cancellation_reason: string,
  cancellation_notes?: string,
): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/v1/jobs/${id}/cancel`, {
    method: "POST",
    body: JSON.stringify({ cancellation_reason, cancellation_notes }),
  });
}

export async function addJobNote(id: string, content: string): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/v1/jobs/${id}/notes`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function addInternalComment(id: string, content: string): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/v1/jobs/${id}/internal-comments`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function fetchJobTimeline(id: string): Promise<TimelineResponse> {
  return apiFetch<TimelineResponse>(`/api/v1/jobs/${id}/timeline`);
}

export async function generateJobDescription(id: string, client_brief?: string): Promise<{ description: string }> {
  return apiFetch(`/api/v1/jobs/${id}/ai/generate-jd`, {
    method: "POST",
    body: JSON.stringify({ client_brief }),
  });
}

export async function uploadJobDocument(id: string, file: File): Promise<JobDetail> {
  return apiUpload<JobDetail>(`/api/v1/jobs/${id}/documents`, file);
}

export async function fetchCompanies(): Promise<CompanyOption[]> {
  return apiFetch<CompanyOption[]>("/api/v1/jobs/companies");
}

export async function fetchAgreements(companyId?: string): Promise<AgreementOption[]> {
  const q = companyId ? `?company_id=${companyId}` : "";
  return apiFetch<AgreementOption[]>(`/api/v1/jobs/agreements${q}`);
}

export async function assignTeam(
  id: string,
  data: {
    primary_recruiter_id: string;
    senior_recruiter_id?: string;
    secondary_recruiter_ids?: string[];
    researcher_id?: string;
  },
): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/v1/jobs/${id}/assign`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
