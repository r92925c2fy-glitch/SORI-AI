"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { JobDetailTabs } from "@/components/jobs/job-detail-tabs";
import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { Button } from "@/components/ui/button";
import {
  approveJob,
  fetchJob,
  submitJobForApproval,
} from "@/lib/api/jobs";
import type { JobDetail } from "@/types/jobs";

interface JobDetailViewProps {
  jobId: string;
  initialTab?: string;
}

export function JobDetailView({ jobId, initialTab = "overview" }: JobDetailViewProps) {
  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState(initialTab);

  const load = useCallback(async () => {
    try {
      const data = await fetchJob(jobId);
      setJob(data);
      setError(null);
    } catch {
      setError("Failed to load job");
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit() {
    if (!job) return;
    const updated = await submitJobForApproval(job.id);
    setJob(updated);
  }

  async function handleApprove() {
    if (!job) return;
    const updated = await approveJob(job.id);
    setJob(updated);
  }

  if (loading) {
    return <div className="text-muted-foreground py-12 text-center">Loading job...</div>;
  }

  if (error || !job) {
    return (
      <div className="py-12 text-center">
        <p className="text-destructive">{error ?? "Job not found"}</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/jobs">Back to jobs</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground font-mono text-sm">{job.reference_code}</span>
            <JobStatusBadge status={job.status} />
            <span className="text-muted-foreground text-xs capitalize">{job.priority} priority</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{job.title}</h1>
          <p className="text-muted-foreground text-sm">
            {job.company_name} · {job.location_city}, {job.location_country} ({job.location_type})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {job.status === "draft" && !job.pending_approval && (
            <Button onClick={handleSubmit}>Submit for approval</Button>
          )}
          {job.status === "draft" && job.pending_approval && (
            <Button onClick={handleApprove}>Approve</Button>
          )}
          <Button variant="outline" asChild>
            <Link href={`/jobs/${job.id}/edit`}>Edit</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/jobs/${job.id}/timeline`}>Timeline</Link>
          </Button>
        </div>
      </div>

      <JobDetailTabs job={job} tab={tab} onTabChange={setTab} onJobUpdate={setJob} onRefresh={load} />
    </div>
  );
}
