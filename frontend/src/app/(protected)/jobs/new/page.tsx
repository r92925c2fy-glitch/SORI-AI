import Link from "next/link";

import { JobWizard } from "@/components/jobs/job-wizard";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export default async function NewJobPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Job</h1>
          <p className="text-muted-foreground mt-1">Multi-step wizard to create a new job order</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/jobs">Cancel</Link>
        </Button>
      </div>
      <JobWizard userId={user?.id ?? "00000000-0000-0000-0000-000000000001"} />
    </div>
  );
}
