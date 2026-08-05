"use client";

import Link from "next/link";
import { MoreHorizontal } from "lucide-react";

import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type { JobListItem } from "@/types/jobs";

interface JobListTableProps {
  jobs: JobListItem[];
  loading?: boolean;
}

function formatFee(fee: string | null): string {
  if (!fee) return "—";
  const num = Number(fee);
  if (Number.isNaN(num)) return fee;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num);
}

function formatDate(date: string | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(date),
  );
}

export function JobListTable({ jobs, loading }: JobListTableProps) {
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
        <p className="text-lg font-medium">No jobs found</p>
        <p className="text-muted-foreground mt-1 text-sm">Try adjusting filters or create a new job order.</p>
        <Button asChild className="mt-4">
          <Link href="/jobs/new">Create your first job</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[900px] text-sm">
        <thead>
          <tr className="bg-muted/50 border-b text-left">
            <th className="px-4 py-3 font-medium">Reference</th>
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Client</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Priority</th>
            <th className="px-4 py-3 font-medium">Candidates</th>
            <th className="px-4 py-3 font-medium">Est. fee</th>
            <th className="px-4 py-3 font-medium">Opened</th>
            <th className="px-4 py-3 font-medium w-10" />
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className="hover:bg-muted/30 border-b transition-colors">
              <td className="px-4 py-3">
                <Link href={`/jobs/${job.id}`} className="text-primary font-mono text-xs font-medium hover:underline">
                  {job.reference_code}
                </Link>
              </td>
              <td className="px-4 py-3">
                <Link href={`/jobs/${job.id}`} className="font-medium hover:underline">
                  {job.title}
                </Link>
                {job.pending_approval && (
                  <Badge variant="outline" className="ml-2 text-[10px]">
                    Pending approval
                  </Badge>
                )}
              </td>
              <td className="text-muted-foreground px-4 py-3">{job.company_name ?? "—"}</td>
              <td className="px-4 py-3">
                <JobStatusBadge status={job.status} />
              </td>
              <td className="px-4 py-3 capitalize">{job.priority}</td>
              <td className="px-4 py-3">{job.candidate_count}</td>
              <td className="px-4 py-3">{formatFee(job.estimated_fee)}</td>
              <td className="text-muted-foreground px-4 py-3">{formatDate(job.opened_at)}</td>
              <td className="px-4 py-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/jobs/${job.id}`}>View</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/jobs/${job.id}/edit`}>Edit</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/jobs/${job.id}/timeline`}>Timeline</Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
