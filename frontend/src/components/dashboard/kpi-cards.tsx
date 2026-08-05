import {
  Brain,
  Briefcase,
  Calendar,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const kpis = [
  {
    title: "Active Vacancies",
    value: "48",
    change: "+12%",
    trend: "up" as const,
    icon: Briefcase,
    description: "Open roles across all departments",
  },
  {
    title: "Candidates",
    value: "1,284",
    change: "+8.4%",
    trend: "up" as const,
    icon: Users,
    description: "Profiles in active pipeline",
  },
  {
    title: "Interviews",
    value: "36",
    change: "-3.2%",
    trend: "down" as const,
    icon: Calendar,
    description: "Scheduled this week",
  },
  {
    title: "Revenue",
    value: "$842K",
    change: "+18.7%",
    trend: "up" as const,
    icon: DollarSign,
    description: "Placement revenue MTD",
  },
  {
    title: "AI Recommendations",
    value: "127",
    change: "+24%",
    trend: "up" as const,
    icon: Brain,
    description: "Actionable insights generated",
  },
];

export function KpiCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {kpis.map((kpi) => (
        <Card key={kpi.title} className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">{kpi.title}</CardTitle>
            <div className="bg-primary/5 text-primary rounded-lg p-2">
              <kpi.icon className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight">{kpi.value}</div>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant={kpi.trend === "up" ? "success" : "secondary"} className="gap-1">
                {kpi.trend === "up" ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {kpi.change}
              </Badge>
              <span className="text-muted-foreground text-xs">vs last month</span>
            </div>
            <p className="text-muted-foreground mt-3 text-xs">{kpi.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
