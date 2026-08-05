import { Suspense } from "react";

import { LoadingSpinner } from "@/components/auth/loading-spinner";

import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingSpinner className="py-12" label="Loading sign in..." />}>
      <LoginForm />
    </Suspense>
  );
}
