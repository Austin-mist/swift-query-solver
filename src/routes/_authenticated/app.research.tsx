import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { ModuleStub } from "@/components/ModuleStub";

export const Route = createFileRoute("/_authenticated/app/research")({
  component: () => (
    <ModuleStub
      icon={Search}
      title="Research Assistant"
      description="Ask a question and get an organized brief with the key points and citations to sources you can verify."
      prompts={[
        "Compare the top 3 open-source vector databases. Include citations.",
        "Give me a 1-page brief on the EU AI Act with links.",
        "What are the leading frameworks for AI agents in 2026? Cite sources.",
        "Find recent studies on remote-work productivity. Summarize and link.",
      ]}
    />
  ),
});
