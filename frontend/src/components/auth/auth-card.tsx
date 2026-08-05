import Link from "next/link";
import { type ReactNode } from "react";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="bg-card w-full max-w-md rounded-xl border p-8 shadow-lg">
      <div className="mb-6 space-y-2 text-center">
        <Link href="/" className="text-primary text-xl font-bold tracking-tight">
          {process.env.NEXT_PUBLIC_APP_NAME ?? "SORI AI ERP"}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      {children}
      {footer ? <div className="mt-6 text-center text-sm">{footer}</div> : null}
    </div>
  );
}
