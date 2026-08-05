"use client";

import { Paperclip, Upload } from "lucide-react";
import { useEffect, useState } from "react";

import { JobAISection } from "@/components/jobs/job-ai-section";
import { JobActivityTimeline } from "@/components/jobs/job-activity-timeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addInternalComment,
  addJobNote,
  fetchJobTimeline,
  updateJob,
  uploadJobDocument,
} from "@/lib/api/jobs";
import type { JobDetail, TimelineResponse } from "@/types/jobs";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "description", label: "Description" },
  { id: "activity", label: "Activity" },
  { id: "documents", label: "Documents" },
  { id: "notes", label: "Notes" },
  { id: "ai", label: "AI" },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface JobDetailTabsProps {
  job: JobDetail;
  tab: string;
  onTabChange: (tab: string) => void;
  onJobUpdate: (job: JobDetail) => void;
  onRefresh: () => void;
}

function formatCurrency(amount: string | null): string {
  if (!amount) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(amount));
}

export function JobDetailTabs({ job, tab, onTabChange, onJobUpdate, onRefresh }: JobDetailTabsProps) {
  const [timeline, setTimeline] = useState<TimelineResponse | null>(null);
  const [noteText, setNoteText] = useState("");
  const [commentText, setCommentText] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (tab === "activity") {
      fetchJobTimeline(job.id).then(setTimeline).catch(() => setTimeline(null));
    }
  }, [tab, job.id]);

  async function handleAddNote() {
    if (!noteText.trim()) return;
    const updated = await addJobNote(job.id, noteText);
    onJobUpdate(updated);
    setNoteText("");
    onRefresh();
  }

  async function handleAddComment() {
    if (!commentText.trim()) return;
    const updated = await addInternalComment(job.id, commentText);
    onJobUpdate(updated);
    setCommentText("");
    onRefresh();
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const updated = await uploadJobDocument(job.id, file);
      onJobUpdate(updated);
    } finally {
      setUploading(false);
    }
  }

  async function handleUseAiDescription(description: string) {
    const updated = await updateJob(job.id, { description });
    onJobUpdate(updated);
  }

  const activeTab = (TABS.find((t) => t.id === tab)?.id ?? "overview") as TabId;

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-1 border-b">
        {TABS.map((t) => {
          if (t.id === "ai" && job.status === "draft") {
            // AI available for all statuses per spec
          }
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={cn(
                "border-b-2 px-4 py-2 text-sm font-medium transition-colors",
                activeTab === t.id
                  ? "border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground border-transparent",
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === "overview" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Client</CardTitle></CardHeader>
            <CardContent><p className="font-medium">{job.company_name}</p><p className="text-muted-foreground text-xs">{job.service_agreement_name}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Compensation</CardTitle></CardHeader>
            <CardContent>
              <p className="font-medium">{formatCurrency(job.salary_min)} – {formatCurrency(job.salary_max)}</p>
              <p className="text-muted-foreground text-xs capitalize">{job.salary_period} · {job.salary_currency}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Estimated fee</CardTitle></CardHeader>
            <CardContent><p className="text-lg font-bold">{formatCurrency(job.estimated_fee)}</p><p className="text-muted-foreground text-xs">{job.fee_percentage}% · {job.guarantee_days} day guarantee</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">SLA</CardTitle></CardHeader>
            <CardContent><p className="font-medium">{job.sla_target_days} days target</p><p className="text-muted-foreground text-xs">{job.candidate_count} candidates in pipeline</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Job type</CardTitle></CardHeader>
            <CardContent><p className="font-medium capitalize">{job.job_type}</p><p className="text-muted-foreground text-xs capitalize">{job.seniority_level.replace("_", " ")} · {job.employment_type.replace("_", " ")}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Headcount</CardTitle></CardHeader>
            <CardContent><p className="font-medium">{job.headcount}</p></CardContent>
          </Card>
          {job.internal_notes && (
            <Card className="md:col-span-2 lg:col-span-3">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Internal notes</CardTitle></CardHeader>
              <CardContent><p className="text-sm whitespace-pre-wrap">{job.internal_notes}</p></CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === "description" && (
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Job description</CardTitle></CardHeader>
            <CardContent>
              {job.description ? (
                <pre className="whitespace-pre-wrap text-sm">{job.description}</pre>
              ) : (
                <p className="text-muted-foreground text-sm">No description yet. Use the AI tab to generate a draft.</p>
              )}
            </CardContent>
          </Card>
          {job.requirements.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Requirements</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {job.requirements.map((r) => (
                    <li key={r.id ?? r.requirement_value} className="flex items-start gap-2 text-sm">
                      <span className="bg-muted rounded px-1.5 py-0.5 text-xs capitalize">{r.requirement_type}</span>
                      <span>{r.requirement_value}</span>
                      {r.is_required && <span className="text-muted-foreground text-xs">(required)</span>}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === "activity" && (
        <Card>
          <CardHeader><CardTitle>Activity timeline</CardTitle></CardHeader>
          <CardContent>
            {timeline ? <JobActivityTimeline timeline={timeline} /> : <p className="text-muted-foreground text-sm">Loading...</p>}
          </CardContent>
        </Card>
      )}

      {activeTab === "documents" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Attachments</CardTitle>
            <Label htmlFor="file-upload" className="cursor-pointer">
              <Button variant="outline" size="sm" asChild disabled={uploading}>
                <span>
                  <Upload className="mr-1 h-3 w-3" />
                  {uploading ? "Uploading..." : "Upload file"}
                </span>
              </Button>
              <Input id="file-upload" type="file" className="sr-only" onChange={handleUpload} />
            </Label>
          </CardHeader>
          <CardContent>
            {job.documents.length === 0 ? (
              <p className="text-muted-foreground py-6 text-center text-sm">No attachments uploaded.</p>
            ) : (
              <ul className="divide-y">
                {job.documents.map((doc) => (
                  <li key={doc.id} className="flex items-center gap-3 py-3">
                    <Paperclip className="text-muted-foreground h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">{doc.filename}</p>
                      <p className="text-muted-foreground text-xs">{(doc.size_bytes / 1024).toFixed(1)} KB · {new Date(doc.created_at).toLocaleDateString()}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === "notes" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={3}
                  placeholder="Add a note..."
                  className="border-input flex w-full rounded-md border px-3 py-2 text-sm"
                />
                <Button size="sm" onClick={handleAddNote} disabled={!noteText.trim()}>Add note</Button>
              </div>
              <ul className="space-y-3">
                {job.notes.map((n) => (
                  <li key={n.id} className="rounded-lg border p-3 text-sm">
                    <p>{n.content}</p>
                    <p className="text-muted-foreground mt-1 text-xs">{new Date(n.created_at).toLocaleString()}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Internal comments</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={3}
                  placeholder="Team-only comment..."
                  className="border-input flex w-full rounded-md border px-3 py-2 text-sm"
                />
                <Button size="sm" onClick={handleAddComment} disabled={!commentText.trim()}>Add comment</Button>
              </div>
              <ul className="space-y-3">
                {job.internal_comments.map((c) => (
                  <li key={c.id} className="rounded-lg border border-amber-100 bg-amber-50/50 p-3 text-sm">
                    <p>{c.content}</p>
                    <p className="text-muted-foreground mt-1 text-xs">{new Date(c.created_at).toLocaleString()}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "ai" && (
        <JobAISection
          jobId={job.id}
          currentDescription={job.description}
          onGenerated={handleUseAiDescription}
        />
      )}
    </div>
  );
}
