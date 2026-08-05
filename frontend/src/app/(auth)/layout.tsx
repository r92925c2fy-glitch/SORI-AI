export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="from-background via-muted/30 to-background relative flex min-h-screen items-center justify-center bg-gradient-to-br p-6">
      <div className="bg-primary/5 pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
      <div className="relative z-10 w-full max-w-md">{children}</div>
    </div>
  );
}
