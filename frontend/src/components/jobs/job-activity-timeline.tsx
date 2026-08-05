"use client";

import { Clock, FileText, MessageSquare, User } from "lucide-react";

import type { TimelineResponse } from "@/types/jobs";

interface JobActivityTimelineProps {
  timeline: TimelineResponse;
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function JobActivityTimeline({ timeline }: JobActivityTimelineProps) {
  const events = [
    ...timeline.status_history.map((h) => ({
      id: h.id,
      type: "status" as const,
      time: h.created_at,
      title: `Status changed to ${h.to_status.replace("_", " ")}`,
      detail: h.notes,
      from: h.from_status,
    })),
    ...timeline.audit_logs.map((a) => ({
      id: a.id,
      type: "audit" as const,
      time: a.created_at,
      title: a.event_type.replace("job.", "").replace("_", " "),
      detail: a.metadata_json ? JSON.stringify(a.metadata_json) : null,
      from: null,
    })),
    ...timeline.notes.map((n) => ({
      id: n.id,
      type: "note" as const,
      time: n.created_at,
      title: "Note added",
      detail: n.content,
      from: null,
    })),
    ...timeline.internal_comments.map((c) => ({
      id: c.id,
      type: "comment" as const,
      time: c.created_at,
      title: "Internal comment",
      detail: c.content,
      from: null,
    })),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  if (events.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center text-sm">No activity recorded yet.</p>
    );
  }

  return (
    <ol className="relative space-y-0 border-l pl-6">
      {events.map((event) => (
        <li key={event.id} className="relative pb-8 last:pb-0">
          <span className="bg-background absolute -left-[9px] top-1 flex h-4 w-4 items-center justify-center rounded-full border">
            {event.type === "status" && <Clock className="h-2.5 w-2.5" />}
            {event.type === "audit" && <FileText className="h-2.5 w-2.5" />}
            {event.type === "note" && <MessageSquare className="h-2.5 w-2.5" />}
            {event.type === "comment" && <User className="h-2.5 w-2.5" />}
          </span>
          <div className="space-y-1">
            <p className="text-sm font-medium capitalize">{event.title}</p>
            <p className="text-muted-foreground text-xs">{formatTime(event.time)}</p>
            {event.detail && (
              <p className="text-muted-foreground mt-1 text-sm">{event.detail}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
