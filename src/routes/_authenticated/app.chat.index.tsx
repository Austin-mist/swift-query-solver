import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/app/chat/")({
  component: () => <Navigate to="/app" />,
});
