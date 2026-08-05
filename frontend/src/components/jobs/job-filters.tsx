"use client";

import { Filter, Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ACTIVE_STATUSES, JOB_STATUS_LABELS, type JobStatus } from "@/types/jobs";

interface JobFiltersProps {
  showArchivedToggle?: boolean;
}

export function JobFilters({ showArchivedToggle = false }: JobFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }
      params.delete("page");
      router.push(`?${params.toString()}`);
    },
    [router, searchParams],
  );

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ q: q || null });
  }

  const currentStatus = searchParams.get("status");
  const currentPriority = searchParams.get("priority");

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title or reference..."
            className="pl-9"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="text-muted-foreground hidden h-4 w-4 sm:block" />

          <Select
            value={currentStatus ?? "all"}
            onValueChange={(v) => updateParams({ status: v === "all" ? null : v })}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active searches</SelectItem>
              {(Object.keys(JOB_STATUS_LABELS) as JobStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  {JOB_STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={currentPriority ?? "all"}
            onValueChange={(v) => updateParams({ priority: v === "all" ? null : v })}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priority</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={searchParams.get("assignee") ?? "all"}
            onValueChange={(v) => updateParams({ assignee: v === "all" ? null : v })}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Everyone</SelectItem>
              <SelectItem value="me">My jobs</SelectItem>
            </SelectContent>
          </Select>

          {(searchParams.get("q") || currentStatus || currentPriority || searchParams.get("assignee")) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setQ("");
                router.push(window.location.pathname);
              }}
            >
              <X className="mr-1 h-3 w-3" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {!showArchivedToggle && (
        <div className="flex flex-wrap gap-2">
          {[
            { label: "All", params: {} },
            { label: "My Jobs", params: { assignee: "me" } },
            { label: "Drafts", params: { status: "draft" } },
            {
              label: "Active",
              params: { status: "active" },
            },
          ].map((view) => (
            <Button
              key={view.label}
              variant="outline"
              size="sm"
              onClick={() => {
                const params = new URLSearchParams();
                if (view.params.assignee) params.set("assignee", view.params.assignee);
                if (view.params.status) params.set("status", view.params.status);
                router.push(`?${params.toString()}`);
              }}
            >
              {view.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

export function resolveStatusFilter(statusParam: string | null): string[] | undefined {
  if (!statusParam) return undefined;
  if (statusParam === "active") return [...ACTIVE_STATUSES];
  return [statusParam];
}
