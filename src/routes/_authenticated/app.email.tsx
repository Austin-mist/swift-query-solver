import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { ModuleStub } from "@/components/ModuleStub";

export const Route = createFileRoute("/_authenticated/app/email")({
  component: () => (
    <ModuleStub
      icon={Mail}
      title="Smart Email"
      description="Draft replies in your tone, highlight what needs attention, and respond to similar threads using examples you provide."
      prompts={[
        "Draft a polite reply declining a meeting next Tuesday.",
        "Summarize this email thread and tell me what to respond: …",
        "Write a follow-up to a client who hasn't replied in 5 days.",
        "Rewrite this draft to sound more confident but still warm: …",
      ]}
    />
  ),
});
