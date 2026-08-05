import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ModulePlaceholderProps {
  title: string;
  description: string;
}

export function ModulePlaceholder({ title, description }: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground max-w-2xl">{description}</p>
      </div>

      <Card className="border-dashed border-slate-300 shadow-none">
        <CardHeader>
          <CardTitle>Module shell ready</CardTitle>
          <CardDescription>
            This section is reserved for Sprint 3+ business functionality. Navigation and layout
            infrastructure are production-ready.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/40 text-muted-foreground flex h-48 items-center justify-center rounded-lg border border-dashed">
            {title} workspace placeholder
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
