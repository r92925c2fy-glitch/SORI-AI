import { JobDetailView } from "@/components/jobs/job-detail-view";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export default async function JobDetailPage({ params, searchParams }: JobDetailPageProps) {
  const { id } = await params;
  const { tab } = await searchParams;

  return <JobDetailView jobId={id} initialTab={tab ?? "overview"} />;
}
