import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, X, Send, Loader2, Mic, MicOff, Sparkles, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { useSpeechRecognition } from "@/hooks/use-voice";

export function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => mounted && setAuthed(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => mounted && setAuthed(!!s));
    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Quick assistant" : "Open Quick assistant"}
        aria-expanded={open}
        className={cn(
          "fixed bottom-5 right-5 z-[60] inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/30 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        )}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Quick assistant"
          className="fixed bottom-24 right-3 z-[60] flex h-[min(620px,80vh)] w-[min(380px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl"
        >
          {authed === null ? (
            <div className="flex flex-1 items-center justify-center text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : authed ? (
            <ChatBody onClose={() => setOpen(false)} />
          ) : (
            <SignedOutPanel />
          )}
        </div>
      )}
    </>
  );
}

function SignedOutPanel() {
  return (
    <div className="flex h-full flex-col">
      <Header title="Quick Assistant" subtitle="Always-on AI help" />
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="inline-flex rounded-full bg-primary/10 p-3 text-primary">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Sign in to chat</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a free account to access the assistant, voice mode, and your saved chats.
          </p>
        </div>
        <Link
          to="/auth"
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Sign in <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
      <Disclaimer />
    </div>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="border-b border-border bg-card/60 px-4 py-3">
      <div className="flex items-center gap-2">
        <div className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

function Disclaimer() {
  return (
    <p className="border-t border-border bg-muted/30 px-3 py-2 text-center text-[10px] text-muted-foreground">
      AI responses may be inaccurate. Verify important details.
    </p>
  );
}

function ChatBody({ onClose }: { onClose: () => void }) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: {},
        fetch: async (url, init) => {
          const { data } = await supabase.auth.getSession();
          const headers = new Headers(init?.headers);
          if (data.session) headers.set("Authorization", `Bearer ${data.session.access_token}`);
          return fetch(url, { ...init, headers });
        },
      }),
    [],
  );

  const { messages, sendMessage, status } = useChat({ transport });
  const loading = status === "submitted" || status === "streaming";

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const mic = useSpeechRecognition({
    onFinal: async (text) => {
      if (!text.trim() || loading) return;
      await sendMessage({ text: text.trim() });
      setInput("");
    },
    onInterim: (t) => setInput(t),
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    await sendMessage({ text });
  }

  return (
    <div className="flex h-full flex-col">
      <Header title="Quick Assistant" subtitle="Ask anything · voice supported" />
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3">
        {messages.length === 0 && (
          <div className="py-6 text-center">
            <p className="text-sm font-medium">Hi! How can I help?</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try “summarise my day” or tap the mic to speak.
            </p>
          </div>
        )}
        <div className="space-y-3">
          {messages.map((m) => {
            const text = m.parts.map((p) => (p.type === "text" ? (p as { text: string }).text : "")).join("");
            const isUser = m.role === "user";
            return (
              <div key={m.id} className={cn("flex", isUser ? "justify-end" : "justify-start")}>
                {isUser ? (
                  <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-primary px-3 py-2 text-sm text-primary-foreground">
                    <p className="whitespace-pre-wrap">{text}</p>
                  </div>
                ) : (
                  <div className="prose prose-sm dark:prose-invert max-w-[90%] text-sm text-foreground">
                    <ReactMarkdown>{text || "…"}</ReactMarkdown>
                  </div>
                )}
              </div>
            );
          })}
          {status === "submitted" && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking…
            </div>
          )}
        </div>
      </div>
      <form onSubmit={submit} className="border-t border-border p-2">
        <div className="relative rounded-xl border border-input bg-background focus-within:ring-1 focus-within:ring-ring">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e as any); }
            }}
            placeholder={mic.listening ? "Listening…" : "Ask or speak…"}
            rows={2}
            className="min-h-[48px] resize-none border-0 bg-transparent pr-20 text-sm shadow-none focus-visible:ring-0"
          />
          {mic.supported && (
            <Button
              type="button"
              size="icon"
              variant={mic.listening ? "default" : "ghost"}
              onClick={() => (mic.listening ? mic.stop() : mic.start())}
              className="absolute bottom-1.5 right-11 h-8 w-8"
              aria-label={mic.listening ? "Stop voice input" : "Start voice input"}
            >
              {mic.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
          )}
          <Button
            type="submit"
            size="icon"
            className="absolute bottom-1.5 right-1.5 h-8 w-8"
            disabled={!input.trim() || loading}
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-1 flex items-center justify-between px-1">
          <Link to="/app" onClick={onClose} className="text-[11px] text-muted-foreground hover:text-foreground">
            Open full workspace →
          </Link>
          <span className="text-[10px] text-muted-foreground">AI may be inaccurate</span>
        </div>
      </form>
    </div>
  );
}
