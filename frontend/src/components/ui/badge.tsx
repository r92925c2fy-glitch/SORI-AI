import { cn } from "@/lib/utils";

export type BadgeProps = React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "secondary" | "outline" | "success";
};

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors",
        {
          default: "bg-primary text-primary-foreground border-transparent",
          secondary: "bg-secondary text-secondary-foreground border-transparent",
          outline: "text-foreground",
          success: "border-emerald-200 bg-emerald-50 text-emerald-700",
        }[variant],
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
