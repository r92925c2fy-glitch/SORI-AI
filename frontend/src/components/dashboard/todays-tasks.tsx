import { CheckCircle2, Circle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const tasks = [
  {
    id: 1,
    title: "Review AI shortlist for DevOps Engineer",
    priority: "High",
    completed: false,
  },
  {
    id: 2,
    title: "Confirm interview panel for Finance Analyst",
    priority: "Medium",
    completed: false,
  },
  {
    id: 3,
    title: "Approve offer letter for Marketing Lead",
    priority: "High",
    completed: true,
  },
  {
    id: 4,
    title: "Update pipeline stage for 8 candidates",
    priority: "Low",
    completed: false,
  },
  {
    id: 5,
    title: "Publish 2 new vacancies to job boards",
    priority: "Medium",
    completed: false,
  },
];

function priorityVariant(priority: string): "default" | "secondary" | "outline" {
  if (priority === "High") return "default";
  if (priority === "Medium") return "secondary";
  return "outline";
}

export function TodaysTasks() {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle>Today&apos;s Tasks</CardTitle>
        <CardDescription>Priority actions for your recruitment team</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-slate-100 p-3"
            >
              <div className="flex items-center gap-3">
                {task.completed ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <Circle className="text-muted-foreground h-5 w-5" />
                )}
                <span
                  className={
                    task.completed ? "text-muted-foreground text-sm line-through" : "text-sm font-medium"
                  }
                >
                  {task.title}
                </span>
              </div>
              <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
