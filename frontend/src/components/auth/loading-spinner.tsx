import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  className?: string;
  label?: string;
}

export function LoadingSpinner({ className, label = "Loading..." }: LoadingSpinnerProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
      <Loader2 className="text-primary h-8 w-8 animate-spin" aria-hidden="true" />
      <p className="text-muted-foreground text-sm">{label}</p>
    </div>
  );
}
