import { cn } from "@/lib/utils";
import { JOB_STATUS_LABELS, type JobStatus } from "@/types/jobs";

const STATUS_STYLES: Record<JobStatus, string> = {
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  approved: "bg-blue-50 text-blue-700 border-blue-200",
  open: "bg-emerald-50 text-emerald-700 border-emerald-200",
  published: "bg-teal-50 text-teal-700 border-teal-200",
  recruiting: "bg-green-50 text-green-700 border-green-200",
  interview: "bg-purple-50 text-purple-700 border-purple-200",
  offer: "bg-orange-50 text-orange-700 border-orange-200",
  filled: "bg-emerald-100 text-emerald-800 border-emerald-300",
  guaranteed: "bg-emerald-100 text-emerald-800 border-emerald-300",
  closed: "bg-slate-100 text-slate-600 border-slate-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

interface JobStatusBadgeProps {
  status: JobStatus;
  className?: string;
}

export function JobStatusBadge({ status, className }: JobStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize",
        STATUS_STYLES[status],
        className,
      )}
    >
      {JOB_STATUS_LABELS[status]}
    </span>
  );
}
