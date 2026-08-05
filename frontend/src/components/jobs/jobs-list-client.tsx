"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";

import { JobFilters, resolveStatusFilter } from "@/components/jobs/job-filters";
import { JobListTable } from "@/components/jobs/job-list-table";
import { Button } from "@/components/ui/button";
import { fetchJobs } from "@/lib/api/jobs";
import type { JobListItem } from "@/types/jobs";

interface JobsListClientProps {
  archived?: boolean;
}

export function JobsListClient({ archived = false }: JobsListClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [jobs, setJobs] = useState<JobListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const page = Number(searchParams.get("page") ?? "1");
  const q = searchParams.get("q") ?? undefined;
  const statusParam = searchParams.get("status");
  const priorityParam = searchParams.get("priority");
  const assignee = searchParams.get("assignee") ?? undefined;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const statusFilter = resolveStatusFilter(statusParam);
      const priorityFilter = priorityParam ? [priorityParam] : undefined;

      const data = await fetchJobs({
        page,
        page_size: 20,
        q,
        status: statusFilter,
        priority: priorityFilter,
        assignee,
        archived,
      });
      setJobs(data.items);
      setTotal(data.total);
      setPages(data.pages);
    } catch {
      setJobs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, q, statusParam, priorityParam, assignee, archived]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{archived ? "Job Archive" : "Jobs"}</h1>
          <p className="text-muted-foreground mt-1">
            {archived
              ? "Filled, closed, and cancelled job orders"
              : "Manage job orders, searches, and recruitment delivery"}
          </p>
        </div>
        {!archived && (
          <Button asChild>
            <Link href="/jobs/new">
              <Plus className="mr-2 h-4 w-4" />
              New Job
            </Link>
          </Button>
        )}
      </div>

      {!archived && <JobFilters />}

      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">{total} job{total !== 1 ? "s" : ""} found</p>
        {!archived && (
          <Button variant="link" size="sm" asChild>
            <Link href="/jobs/archive">View archive</Link>
          </Button>
        )}
      </div>

      <JobListTable jobs={jobs} loading={loading} />

      {pages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString());
              params.set("page", String(page - 1));
              router.push(`?${params.toString()}`);
            }}
          >
            Previous
          </Button>
          <span className="text-muted-foreground flex items-center text-sm">
            Page {page} of {pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pages}
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString());
              params.set("page", String(page + 1));
              router.push(`?${params.toString()}`);
            }}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
