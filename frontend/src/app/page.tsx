import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          {process.env.NEXT_PUBLIC_APP_NAME ?? "SORI AI ERP"}
        </h1>
        <p className="text-muted-foreground max-w-md text-lg">
          Enterprise AI Recruitment ERP — Sprint 0 foundation
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Button asChild>
          <a href={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/docs`}>
            API Documentation
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/api/v1/health`}>
            Health Check
          </a>
        </Button>
      </div>
    </main>
  );
}
