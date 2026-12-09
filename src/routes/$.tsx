import { createFileRoute, redirect } from "@tanstack/react-router";

// Preserve the original application's unknown-path fallback.
export const Route = createFileRoute("/$")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
