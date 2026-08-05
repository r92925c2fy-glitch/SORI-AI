import { createClient } from "@/lib/supabase/server";

import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { TodaysTasks } from "@/components/dashboard/todays-tasks";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const fullName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : null;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Executive Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back{fullName ? `, ${fullName}` : ""}. Here is your recruitment command center.
        </p>
      </div>

      <KpiCards />
      <DashboardCharts />

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentActivity />
        <TodaysTasks />
      </div>
    </div>
  );
}
