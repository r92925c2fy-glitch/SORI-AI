"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createJob, fetchAgreements, fetchCompanies } from "@/lib/api/jobs";
import { ApiError } from "@/lib/api/client";
import type { AgreementOption, CompanyOption, JobRequirement } from "@/types/jobs";
import { cn } from "@/lib/utils";

const STEPS = ["Client & Agreement", "Job Details", "Requirements", "Team & Review"];

interface JobWizardProps {
  userId: string;
}

export function JobWizard({ userId }: JobWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [agreements, setAgreements] = useState<AgreementOption[]>([]);

  const [companyId, setCompanyId] = useState("");
  const [agreementId, setAgreementId] = useState("");
  const [title, setTitle] = useState("");
  const [jobType, setJobType] = useState("professional");
  const [seniority, setSeniority] = useState("mid");
  const [employmentType, setEmploymentType] = useState("full_time");
  const [department, setDepartment] = useState("");
  const [locationType, setLocationType] = useState("hybrid");
  const [locationCity, setLocationCity] = useState("");
  const [locationCountry, setLocationCountry] = useState("US");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [priority, setPriority] = useState("medium");
  const [headcount, setHeadcount] = useState("1");
  const [description, setDescription] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [isConfidential, setIsConfidential] = useState(false);
  const [requirements, setRequirements] = useState<JobRequirement[]>([
    { requirement_type: "skill", requirement_value: "", is_required: true, sort_order: 0 },
  ]);

  useEffect(() => {
    fetchCompanies()
      .then(setCompanies)
      .catch(() => setError("Failed to load companies"));
  }, []);

  useEffect(() => {
    if (companyId) {
      fetchAgreements(companyId)
        .then(setAgreements)
        .catch(() => setAgreements([]));
      setAgreementId("");
    }
  }, [companyId]);

  function addRequirement() {
    setRequirements((prev) => [
      ...prev,
      { requirement_type: "skill", requirement_value: "", is_required: true, sort_order: prev.length },
    ]);
  }

  async function handleSaveDraft() {
    setError(null);
    setIsLoading(true);
    try {
      const job = await createJob(buildPayload(userId));
      router.push(`/jobs/${job.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create job");
      setIsLoading(false);
    }
  }

  function buildPayload(recruiterId: string) {
    return {
      title,
      company_id: companyId,
      service_agreement_id: agreementId,
      job_type: jobType,
      seniority_level: seniority,
      employment_type: employmentType,
      department: department || undefined,
      location_type: locationType,
      location_city: locationCity,
      location_country: locationCountry,
      salary_min: salaryMin ? Number(salaryMin) : 0,
      salary_max: salaryMax ? Number(salaryMax) : 0,
      headcount: Number(headcount) || 1,
      priority,
      is_confidential: isConfidential,
      description: description || undefined,
      internal_notes: internalNotes || undefined,
      primary_recruiter_id: recruiterId,
      requirements: requirements.filter((r) => r.requirement_value.trim()),
    };
  }

  function canProceed(): boolean {
    if (step === 0) return Boolean(companyId && agreementId);
    if (step === 1) return title.length >= 3 && locationCity.length > 0;
    return true;
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Wizard progress" className="flex flex-wrap gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => idx < step && setStep(idx)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              idx === step
                ? "bg-primary text-primary-foreground"
                : idx < step
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {idx + 1}. {label}
          </button>
        ))}
      </nav>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Client & Agreement</CardTitle>
            <CardDescription>Link this job order to a client and active service agreement.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Client company</Label>
              <Select value={companyId} onValueChange={setCompanyId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Service agreement</Label>
              <Select value={agreementId} onValueChange={setAgreementId} disabled={!companyId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select agreement" />
                </SelectTrigger>
                <SelectContent>
                  {agreements.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name} ({a.fee_percentage}% fee)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Job Details</CardTitle>
            <CardDescription>Define the role, location, and compensation.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="title">Job title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Chief Financial Officer" />
            </div>
            <div className="space-y-2">
              <Label>Job type</Label>
              <Select value={jobType} onValueChange={setJobType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="executive">Executive</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="mass">Mass</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Seniority</Label>
              <Select value={seniority} onValueChange={setSeniority}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="entry">Entry</SelectItem>
                  <SelectItem value="mid">Mid</SelectItem>
                  <SelectItem value="senior">Senior</SelectItem>
                  <SelectItem value="director">Director</SelectItem>
                  <SelectItem value="c_suite">C-Suite</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Employment type</Label>
              <Select value={employmentType} onValueChange={setEmploymentType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="full_time">Full time</SelectItem>
                  <SelectItem value="part_time">Part time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                </SelectContent>
              </Select>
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
              <Label htmlFor="department">Department</Label>
              <Input id="department" value={department} onChange={(e) => setDepartment(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Location type</Label>
              <Select value={locationType} onValueChange={setLocationType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="onsite">Onsite</SelectItem>
                  <SelectItem value="remote">Remote</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={locationCity} onChange={(e) => setLocationCity(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country (ISO)</Label>
              <Input id="country" value={locationCountry} onChange={(e) => setLocationCountry(e.target.value)} maxLength={2} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salaryMin">Salary min</Label>
              <Input id="salaryMin" type="number" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salaryMax">Salary max</Label>
              <Input id="salaryMax" type="number" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="headcount">Headcount</Label>
              <Input id="headcount" type="number" min={1} value={headcount} onChange={(e) => setHeadcount(e.target.value)} />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <input
                id="confidential"
                type="checkbox"
                checked={isConfidential}
                onChange={(e) => setIsConfidential(e.target.checked)}
                className="h-4 w-4 rounded border"
              />
              <Label htmlFor="confidential">Confidential search (hide client name externally)</Label>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[80px] w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Requirements</CardTitle>
            <CardDescription>Add skills, education, and experience requirements.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {requirements.map((req, idx) => (
              <div key={idx} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="space-y-2 sm:w-40">
                  <Label>Type</Label>
                  <Select
                    value={req.requirement_type}
                    onValueChange={(v) =>
                      setRequirements((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, requirement_type: v } : r)),
                      )
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="skill">Skill</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="certification">Certification</SelectItem>
                      <SelectItem value="language">Language</SelectItem>
                      <SelectItem value="experience">Experience</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 space-y-2">
                  <Label>Value</Label>
                  <Input
                    value={req.requirement_value}
                    onChange={(e) =>
                      setRequirements((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, requirement_value: e.target.value } : r)),
                      )
                    }
                    placeholder="e.g. 10+ years in finance leadership"
                  />
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={addRequirement}>
              Add requirement
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Team & Review</CardTitle>
            <CardDescription>Review details before saving as draft.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notes">Internal notes</Label>
              <textarea
                id="notes"
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                rows={3}
                className="border-input bg-background flex w-full rounded-md border px-3 py-2 text-sm"
                placeholder="Client brief, special instructions..."
              />
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Title</dt><dd className="font-medium">{title || "—"}</dd></div>
              <div><dt className="text-muted-foreground">Type</dt><dd className="font-medium capitalize">{jobType}</dd></div>
              <div><dt className="text-muted-foreground">Location</dt><dd className="font-medium">{locationCity}, {locationCountry}</dd></div>
              <div><dt className="text-muted-foreground">Requirements</dt><dd className="font-medium">{requirements.filter((r) => r.requirement_value).length} items</dd></div>
            </dl>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap justify-between gap-3">
        <Button type="button" variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          Back
        </Button>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={handleSaveDraft} disabled={isLoading || !title || !companyId}>
            Save as draft
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={() => setStep((s) => s + 1)} disabled={!canProceed()}>
              Continue
            </Button>
          ) : (
            <Button type="button" onClick={handleSaveDraft} disabled={isLoading || !canProceed()}>
              {isLoading ? "Creating..." : "Create job"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
