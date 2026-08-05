import { Suspense } from "react";

import { JobsListClient } from "@/components/jobs/jobs-list-client";
import { Skeleton } from "@/components/ui/skeleton";

export default function JobsArchivePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <JobsListClient archived />
    </Suspense>
  );
}
