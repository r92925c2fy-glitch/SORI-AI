"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fetchJob, updateJob } from "@/lib/api/jobs";
import type { JobDetail } from "@/types/jobs";

export default function EditJobPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [description, setDescription] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [locationCity, setLocationCity] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");

  useEffect(() => {
    fetchJob(params.id)
      .then((j) => {
        setJob(j);
        setTitle(j.title);
        setPriority(j.priority);
        setDescription(j.description ?? "");
        setInternalNotes(j.internal_notes ?? "");
        setLocationCity(j.location_city);
        setSalaryMin(String(j.salary_min));
        setSalaryMax(String(j.salary_max));
      })
      .catch(() => setError("Failed to load job"));
  }, [params.id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateJob(params.id, {
        title,
        priority,
        description,
        internal_notes: internalNotes,
        location_city: locationCity,
        salary_min: Number(salaryMin),
        salary_max: Number(salaryMax),
      });
      router.push(`/jobs/${params.id}`);
      router.refresh();
    } catch {
      setError("Failed to save changes");
      setSaving(false);
    }
  }

  if (!job && !error) {
    return <p className="text-muted-foreground py-12 text-center">Loading...</p>;
  }

  if (error && !job) {
    return (
      <div className="py-12 text-center">
        <p className="text-destructive">{error}</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/jobs">Back</Link>
        </Button>
      </div>
    );
  }

  const isLocked = job && !["draft", "open", "recruiting", "interview", "offer", "published"].includes(job.status);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground font-mono text-sm">{job?.reference_code}</span>
          {job && <JobStatusBadge status={job.status} />}
        </div>
        <h1 className="mt-2 text-2xl font-bold">Edit Job</h1>
        {isLocked && (
          <p className="text-muted-foreground mt-1 text-sm">Some fields may be locked after approval.</p>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSave}>
        <Card>
          <CardHeader>
            <CardTitle>Job details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={locationCity} onChange={(e) => setLocationCity(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="salaryMin">Salary min</Label>
                <Input id="salaryMin" type="number" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salaryMax">Salary max</Label>
                <Input id="salaryMax" type="number" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                className="border-input flex w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Internal notes</Label>
              <textarea
                id="notes"
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                rows={3}
                className="border-input flex w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <div className="mt-4 flex gap-2">
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
          <Button type="button" variant="outline" asChild>
            <Link href={`/jobs/${params.id}`}>Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
