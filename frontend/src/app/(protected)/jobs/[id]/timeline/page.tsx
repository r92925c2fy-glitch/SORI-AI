"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { JobActivityTimeline } from "@/components/jobs/job-activity-timeline";
import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchJob, fetchJobTimeline } from "@/lib/api/jobs";
import type { JobDetail, TimelineResponse } from "@/types/jobs";

export default function JobTimelinePage() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [timeline, setTimeline] = useState<TimelineResponse | null>(null);

  useEffect(() => {
    Promise.all([fetchJob(params.id), fetchJobTimeline(params.id)])
      .then(([j, t]) => {
        setJob(j);
        setTimeline(t);
      })
      .catch(() => {});
  }, [params.id]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {job && (
            <div className="mb-2 flex items-center gap-2">
              <span className="text-muted-foreground font-mono text-sm">{job.reference_code}</span>
              <JobStatusBadge status={job.status} />
            </div>
          )}
          <h1 className="text-2xl font-bold tracking-tight">Activity Timeline</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Status changes, audit events, notes, and internal comments
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/jobs/${params.id}`}>Back to job</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Full timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {timeline ? (
            <JobActivityTimeline timeline={timeline} />
          ) : (
            <p className="text-muted-foreground py-8 text-center text-sm">Loading timeline...</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
