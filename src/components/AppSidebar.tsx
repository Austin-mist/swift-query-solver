import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Zap,
  MessageSquare,
  Mail,
  Calendar,
  ListChecks,
  Search,
  FileText,
  Plus,
  LogOut,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listThreads, createThread, deleteThread } from "@/lib/threads.functions";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const modules = [
  { to: "/app/email", label: "Smart Email", icon: Mail },
  { to: "/app/meetings", label: "Meetings & Notes", icon: Calendar },
  { to: "/app/tasks", label: "Task Planner", icon: ListChecks },
  { to: "/app/research", label: "Research", icon: Search },
  { to: "/app/documents", label: "Documents", icon: FileText },
] as const;

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);

  const listFn = useServerFn(listThreads);
  const createFn = useServerFn(createThread);
  const deleteFn = useServerFn(deleteThread);

  const threadsQ = useQuery({
    queryKey: ["threads"],
    queryFn: () => listFn({}),
  });

  const newThread = useMutation({
    mutationFn: () => createFn({ data: {} }),
    onSuccess: (t) => {
      qc.invalidateQueries({ queryKey: ["threads"] });
      navigate({ to: "/app/chat/$threadId", params: { threadId: t.id } });
      onNavigate?.();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to create chat"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: (_d, id) => {
      qc.invalidateQueries({ queryKey: ["threads"] });
      if (pathname.includes(id)) navigate({ to: "/app" });
    },
  });

  async function handleSignOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <aside className="flex h-full w-72 flex-col border-r border-border bg-card/40">
      <div className="flex h-16 items-center gap-2 border-b border-border px-5">
        <Zap className="h-5 w-5 text-primary" />
        <span className="font-display text-lg font-bold tracking-tight">Quick</span>
      </div>

      <div className="p-3">
        <Button className="w-full justify-start gap-2" onClick={() => newThread.mutate()} disabled={newThread.isPending}>
          <Plus className="h-4 w-4" /> New chat
        </Button>
      </div>

      <nav className="px-3 pb-2">
        <p className="px-2 pb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Workspace</p>
        <ul className="space-y-0.5">
          {modules.map((m) => {
            const active = pathname.startsWith(m.to);
            return (
              <li key={m.to}>
                <Link
                  to={m.to}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <m.icon className="h-4 w-4" />
                  {m.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex-1 overflow-y-auto px-3 pb-3">
        <p className="px-2 pb-1 pt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Recent chats</p>
        {threadsQ.isLoading && <p className="px-2 py-1 text-xs text-muted-foreground">Loading…</p>}
        {threadsQ.data?.length === 0 && (
          <p className="px-2 py-1 text-xs text-muted-foreground">No chats yet. Start one above.</p>
        )}
        <ul className="space-y-0.5">
          {threadsQ.data?.map((t) => {
            const active = pathname.endsWith(t.id);
            return (
              <li key={t.id} className="group relative">
                <Link
                  to="/app/chat/$threadId"
                  params={{ threadId: t.id }}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.title}</span>
                </Link>
                <button
                  type="button"
                  aria-label="Delete chat"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (confirm("Delete this chat?")) remove.mutate(t.id);
                  }}
                  className="absolute right-1.5 top-1/2 hidden -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-background hover:text-destructive group-hover:block"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t border-border p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">{email || "Signed in"}</p>
            <p className="text-[10px] text-muted-foreground">AI outputs may be inaccurate</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
