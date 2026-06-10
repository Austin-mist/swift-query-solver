import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { createThread } from "@/lib/threads.functions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";
import { MessageSquare, Sparkles } from "lucide-react";

export function ModuleStub({
  icon: Icon,
  title,
  description,
  prompts,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  prompts: string[];
}) {
  const navigate = useNavigate();
  const createFn = useServerFn(createThread);
  const start = useMutation({
    mutationFn: (firstPrompt?: string) => createFn({ data: { title: firstPrompt?.slice(0, 60) } }),
    onSuccess: (t, vars) => {
      navigate({
        to: "/app/chat/$threadId",
        params: { threadId: t.id },
        search: vars ? { q: vars } : undefined,
      });
    },
  });

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-10">
      <div className="mb-8 flex items-start gap-4">
        <div className="rounded-xl bg-primary/10 p-3 text-primary">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">{description}</p>
        </div>
      </div>

      <Card className="p-6">
        <div className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-primary">
          <Sparkles className="h-4 w-4" /> Try a prompt
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {prompts.map((p) => (
            <button
              key={p}
              onClick={() => start.mutate(p)}
              className="rounded-lg border border-border bg-background p-3 text-left text-sm transition-colors hover:border-primary/40"
            >
              {p}
            </button>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={() => start.mutate(undefined)} disabled={start.isPending} className="gap-2">
            <MessageSquare className="h-4 w-4" /> Open assistant
          </Button>
        </div>
      </Card>

      <p className="mt-6 text-xs text-muted-foreground">
        This module routes your prompts through the Quick assistant. Deeper workflows (live email connections,
        calendar sync, document uploads) are rolling out next. <Link to="/app" className="text-primary hover:underline">Back to workspace</Link>.
      </p>
    </div>
  );
}
