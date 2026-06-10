import { createFileRoute } from "@tanstack/react-router";
import { Calendar } from "lucide-react";
import { ModuleStub } from "@/components/ModuleStub";

export const Route = createFileRoute("/_authenticated/app/meetings")({
  component: () => (
    <ModuleStub
      icon={Calendar}
      title="Meetings & Notes"
      description="Capture raw notes, get a clean summary, decisions, and action items with owners and dates."
      prompts={[
        "Summarize these notes and pull out action items with owners: …",
        "Suggest three good 30-minute meeting slots next week for a team in EST and CET.",
        "Turn this rambling transcript into bullet decisions: …",
        "Write a recap email I can send to attendees: …",
      ]}
    />
  ),
});
