import { createFileRoute } from "@tanstack/react-router";
import { ListChecks } from "lucide-react";
import { ModuleStub } from "@/components/ModuleStub";

export const Route = createFileRoute("/_authenticated/app/tasks")({
  component: () => (
    <ModuleStub
      icon={ListChecks}
      title="Task Planner"
      description="Turn intent into a plan. Get a structured task list with realistic dates, dependencies, and estimates."
      prompts={[
        "Plan a 2-week sprint to launch a marketing site with realistic dates.",
        "Break this goal into tasks with owners and due dates: …",
        "Rebalance these tasks across the next 5 working days.",
        "What should I do today? Here's my list and deadlines: …",
      ]}
    />
  ),
});
