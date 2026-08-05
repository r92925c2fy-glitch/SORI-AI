import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const activities = [
  {
    id: 1,
    title: "New candidate applied",
    detail: "Maria Gonzalez applied for Senior Product Designer",
    time: "12 minutes ago",
    tag: "Candidate",
  },
  {
    id: 2,
    title: "Interview completed",
    detail: "Technical interview finished for Backend Engineer role",
    time: "45 minutes ago",
    tag: "Interview",
  },
  {
    id: 3,
    title: "Vacancy published",
    detail: "Sales Director position published to LinkedIn",
    time: "2 hours ago",
    tag: "Vacancy",
  },
  {
    id: 4,
    title: "AI recommendation",
    detail: "3 high-match candidates identified for Data Analyst",
    time: "4 hours ago",
    tag: "AI",
  },
  {
    id: 5,
    title: "Offer accepted",
    detail: "Candidate accepted offer for Customer Success Manager",
    time: "Yesterday",
    tag: "Pipeline",
  },
];

export function RecentActivity() {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest events across your recruitment workspace</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
            >
              <div className="space-y-1">
                <p className="text-sm font-medium">{activity.title}</p>
                <p className="text-muted-foreground text-sm">{activity.detail}</p>
                <p className="text-muted-foreground text-xs">{activity.time}</p>
              </div>
              <Badge variant="outline">{activity.tag}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
