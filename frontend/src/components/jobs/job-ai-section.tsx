"use client";

import { Brain, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generateJobDescription } from "@/lib/api/jobs";

interface JobAISectionProps {
  jobId: string;
  currentDescription: string | null;
  onGenerated: (description: string) => void;
}

export function JobAISection({ jobId, currentDescription, onGenerated }: JobAISectionProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    try {
      const result = await generateJobDescription(jobId);
      setPreview(result.description);
    } catch {
      setError("AI generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-dashed border-violet-200 bg-violet-50/30">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-violet-600" />
          <CardTitle className="text-base">AI Assistant</CardTitle>
        </div>
        <CardDescription>
          Generate a job description draft from the client brief and requirements. Review and edit before publishing.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {currentDescription && !preview && (
          <p className="text-muted-foreground text-sm">Existing description on file. AI can suggest an improved draft.</p>
        )}

        {preview && (
          <div className="rounded-lg border bg-white p-4">
            <p className="mb-2 text-xs font-medium text-violet-600">AI-generated draft</p>
            <pre className="whitespace-pre-wrap text-sm">{preview}</pre>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={() => onGenerated(preview)}>
                <Sparkles className="mr-1 h-3 w-3" />
                Use this draft
              </Button>
              <Button size="sm" variant="outline" onClick={() => setPreview(null)}>
                Discard
              </Button>
            </div>
          </div>
        )}

        <Button onClick={handleGenerate} disabled={loading} variant="outline">
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate job description
            </>
          )}
        </Button>

        <p className="text-muted-foreground text-xs">
          Feature AI-J01 · All AI outputs are logged in the audit trail · Human review required
        </p>
      </CardContent>
    </Card>
  );
}
