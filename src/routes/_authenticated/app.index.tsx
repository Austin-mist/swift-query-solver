import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createThread, listThreads } from "@/lib/threads.functions";
import {
  Mail,
  Calendar,
  ListChecks,
  Search,
  FileText,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Mic,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({ meta: [{ title: "Dashboard — Quick" }] }),
  component: AppHome,
});

const tiles = [
  { to: "/app/email", icon: Mail, title: "Smart Email", desc: "Draft replies in your voice, summarize threads, surface what matters.", tint: "from-blue-500/20 to-blue-500/0" },
  { to: "/app/meetings", icon: Calendar, title: "Meetings & Notes", desc: "Capture notes, get summaries and action items in seconds.", tint: "from-violet-500/20 to-violet-500/0" },
  { to: "/app/tasks", icon: ListChecks, title: "Task Planner", desc: "Turn intent into a schedule with realistic dates and reminders.", tint: "from-emerald-500/20 to-emerald-500/0" },
  { to: "/app/research", icon: Search, title: "Research", desc: "Multi-source research with cited links you can click and verify.", tint: "from-amber-500/20 to-amber-500/0" },
  { to: "/app/documents", icon: FileText, title: "Documents", desc: "Upload a PDF or doc, ask anything, and get structured feedback.", tint: "from-rose-500/20 to-rose-500/0" },
] as const;

function AppHome() {
  const navigate = useNavigate();
  const createFn = useServerFn(createThread);
  const listFn = useServerFn(listThreads);
  const threads = useQuery({ queryKey: ["threads"], queryFn: () => listFn({}) });

  const start = useMutation({
    mutationFn: () => createFn({ data: {} }),
    onSuccess: (t) => navigate({ to: "/app/chat/$threadId", params: { threadId: t.id } }),
  });

  const recent = (threads.data ?? []).slice(0, 4);
  const stats = [
    { label: "Saved chats", value: threads.data?.length ?? 0 },
    { label: "Modules", value: tiles.length },
    { label: "Voice ready", value: "✓" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 lg:p-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/15 via-background to-background p-6 sm:p-8">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl" aria-hidden />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Welcome to your workspace
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            What would you like Quick to do today?
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Chat with the assistant for anything, or jump into a focused module below.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button size="lg" className="gap-2" onClick={() => start.mutate()} disabled={start.isPending}>
              <MessageSquare className="h-4 w-4" /> Start a new chat
            </Button>
            <Button size="lg" variant="outline" className="gap-2" onClick={() => start.mutate()} disabled={start.isPending}>
              <Mic className="h-4 w-4" /> Try voice
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
            <p className="mt-1 font-display text-2xl font-bold">{s.value}</p>
          </Card>
        ))}
      </section>

      {/* Modules */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Modules</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((t) => (
            <Link key={t.to} to={t.to}>
              <Card className={`group relative h-full overflow-hidden p-5 transition-all hover:border-primary/40 hover:shadow-lg`}>
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${t.tint}`} aria-hidden />
                <div className="relative">
                  <div className="mb-3 inline-flex rounded-lg bg-background/80 p-2.5 text-primary ring-1 ring-border">
                    <t.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-semibold">{t.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
                  <p className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                    Open <ArrowRight className="h-3 w-3" />
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent chats */}
      {recent.length > 0 && (
        <section>
          <h2 className="mb-3 font-display text-lg font-semibold">Recent chats</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {recent.map((t) => (
              <Link
                key={t.id}
                to="/app/chat/$threadId"
                params={{ threadId: t.id }}
                className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary/40"
              >
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <span className="truncate text-sm font-medium">{t.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Responsible AI */}
      <section className="rounded-xl border border-primary/30 bg-primary/5 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="text-sm">
            <p className="font-semibold text-foreground">Responsible AI</p>
            <p className="mt-1 text-muted-foreground">
              Outputs from Quick are generated by AI and may be inaccurate, biased, or incomplete. Review every draft
              before sending, scheduling, or sharing. Do not paste confidential information unless your organization
              permits it. Manage preferences any time from{" "}
              <Link to="/app/settings" className="font-medium text-primary underline-offset-2 hover:underline">
                Settings
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
