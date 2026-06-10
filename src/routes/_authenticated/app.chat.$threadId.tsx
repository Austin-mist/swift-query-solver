import { createFileRoute, useParams } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getThreadMessages } from "@/lib/threads.functions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2, Sparkles, Pencil, Check, X, Copy, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useSpeechRecognition, speak, cancelSpeech, isSpeechSynthesisSupported } from "@/hooks/use-voice";

export const Route = createFileRoute("/_authenticated/app/chat/$threadId")({
  component: ChatPage,
});

function ChatPage() {
  const { threadId } = useParams({ from: "/_authenticated/app/chat/$threadId" });
  const getMessages = useServerFn(getThreadMessages);
  const history = useQuery({
    queryKey: ["messages", threadId],
    queryFn: () => getMessages({ data: { threadId } }),
  });

  if (history.isLoading) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  const initial: UIMessage[] = (history.data ?? []).map((m) => ({
    id: m.id,
    role: m.role,
    parts: m.parts as UIMessage["parts"],
  }));

  return <ChatWindow key={threadId} threadId={threadId} initial={initial} />;
}

function ChatWindow({ threadId, initial }: { threadId: string; initial: UIMessage[] }) {
  const [input, setInput] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const lastSpokenRef = useRef<string>("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const key = `prefill:${threadId}`;
    const v = sessionStorage.getItem(key);
    if (v) {
      setInput(v);
      sessionStorage.removeItem(key);
    }
  }, [threadId]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { threadId },
        fetch: async (url, init) => {
          const { data } = await supabase.auth.getSession();
          const headers = new Headers(init?.headers);
          if (data.session) headers.set("Authorization", `Bearer ${data.session.access_token}`);
          return fetch(url, { ...init, headers });
        },
      }),
    [threadId],
  );

  const { messages, sendMessage, status, setMessages, error } = useChat({
    id: threadId,
    messages: initial,
    transport,
    onError: (e) => toast.error(e.message || "Something went wrong"),
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [threadId, status]);

  const loading = status === "submitted" || status === "streaming";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    await sendMessage({ text });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  }

  const mic = useSpeechRecognition({
    onFinal: async (text) => {
      if (!text.trim() || loading) return;
      await sendMessage({ text: text.trim() });
    },
    onInterim: (text) => setInput(text),
  });

  // Auto-speak the latest assistant reply when voice mode is on
  useEffect(() => {
    if (!voiceMode) return;
    if (status === "streaming" || status === "submitted") return;
    const last = messages[messages.length - 1];
    if (!last || last.role !== "assistant") return;
    const text = last.parts.map((p) => (p.type === "text" ? (p as { text: string }).text : "")).join("");
    if (!text || text === lastSpokenRef.current) return;
    lastSpokenRef.current = text;
    setSpeaking(true);
    speak(text.replace(/[#*_`>\[\]()]/g, ""));
    const id = setInterval(() => {
      if (typeof window !== "undefined" && !window.speechSynthesis.speaking) {
        setSpeaking(false);
        clearInterval(id);
      }
    }, 300);
    return () => clearInterval(id);
  }, [messages, status, voiceMode]);

  useEffect(() => () => cancelSpeech(), []);

  function toggleVoiceMode() {
    if (voiceMode) {
      cancelSpeech();
      setSpeaking(false);
      if (mic.listening) mic.stop();
    }
    setVoiceMode((v) => !v);
  }

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
          {messages.length === 0 && <EmptyState onPick={(p) => setInput(p)} />}
          <div className="space-y-6">
            {messages.map((m, idx) => (
              <MessageBubble
                key={m.id}
                message={m}
                editable={m.role === "user"}
                onEdit={(text) => {
                  const next = messages.slice(0, idx);
                  setMessages(next);
                  sendMessage({ text });
                }}
              />
            ))}
            {status === "submitted" && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Thinking…
              </div>
            )}
            {error && <p className="text-sm text-destructive">{error.message}</p>}
          </div>
        </div>
      </div>
      <div className="border-t border-border bg-card/40">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {isSpeechSynthesisSupported() && (
                <Button
                  type="button"
                  size="sm"
                  variant={voiceMode ? "default" : "outline"}
                  onClick={toggleVoiceMode}
                  className="h-7 gap-1.5 rounded-full px-3 text-xs"
                  aria-pressed={voiceMode}
                  aria-label="Toggle voice mode"
                >
                  {voiceMode ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  Voice mode {voiceMode ? "on" : "off"}
                </Button>
              )}
              {voiceMode && speaking && (
                <button
                  type="button"
                  onClick={() => { cancelSpeech(); setSpeaking(false); }}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Stop speaking
                </button>
              )}
            </div>
            {mic.listening && (
              <span className="flex items-center gap-1.5 text-xs text-primary">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                Listening…
              </span>
            )}
          </div>
          <div className="relative rounded-2xl border border-input bg-background shadow-sm focus-within:ring-1 focus-within:ring-ring">
            <Textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={mic.listening ? "Listening… speak now" : "Ask Quick, or tap the mic to speak…"}
              className="min-h-[56px] resize-none border-0 bg-transparent pr-24 shadow-none focus-visible:ring-0"
              rows={2}
            />
            {mic.supported && (
              <Button
                type="button"
                size="icon"
                variant={mic.listening ? "default" : "ghost"}
                onClick={() => {
                  if (mic.listening) mic.stop();
                  else {
                    cancelSpeech();
                    setSpeaking(false);
                    mic.start();
                  }
                }}
                disabled={loading}
                className="absolute bottom-2 right-12 h-9 w-9 rounded-lg"
                aria-label={mic.listening ? "Stop recording" : "Start voice input"}
              >
                {mic.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
            )}
            <Button
              type="submit"
              size="icon"
              className="absolute bottom-2 right-2 h-9 w-9 rounded-lg"
              disabled={!input.trim() || loading}
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            {mic.supported
              ? "Tap the mic to speak. Voice mode reads replies aloud. Review AI outputs before relying on them."
              : "Voice input isn't supported in this browser. Try Chrome or Edge."}
          </p>
        </form>
      </div>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (s: string) => void }) {
  const prompts = [
    "Draft a polite follow-up email asking for an update on our proposal.",
    "Plan my week: write a launch announcement, prep slides, and review analytics.",
    "Summarize these meeting notes and pull out action items: …",
    "Research the top 3 alternatives to Notion with citations.",
  ];
  return (
    <div className="py-10 text-center">
      <div className="mb-3 inline-flex rounded-full bg-primary/10 p-3 text-primary">
        <Sparkles className="h-5 w-5" />
      </div>
      <h2 className="font-display text-2xl font-semibold">How can I help?</h2>
      <p className="mt-1 text-sm text-muted-foreground">Pick a prompt or type your own.</p>
      <div className="mx-auto mt-6 grid max-w-2xl gap-2 sm:grid-cols-2">
        {prompts.map((p) => (
          <button
            key={p}
            onClick={() => onPick(p)}
            className="rounded-lg border border-border bg-card p-3 text-left text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  editable,
  onEdit,
}: {
  message: UIMessage;
  editable: boolean;
  onEdit: (text: string) => void;
}) {
  const text = message.parts
    .map((p) => (p.type === "text" ? (p as { text: string }).text : ""))
    .join("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text);
  const isUser = message.role === "user";

  function copy() {
    navigator.clipboard.writeText(text);
    toast.success("Copied");
  }

  if (editing) {
    return (
      <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
        <div className="w-full max-w-2xl">
          <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} className="min-h-[100px]" />
          <div className="mt-2 flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => { setEditing(false); setDraft(text); }}>
              <X className="mr-1 h-3.5 w-3.5" /> Cancel
            </Button>
            <Button size="sm" onClick={() => { setEditing(false); onEdit(draft.trim()); }}>
              <Check className="mr-1 h-3.5 w-3.5" /> Send edit
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("group flex", isUser ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-2xl", isUser && "max-w-xl")}>
        {isUser ? (
          <div className="rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 text-primary-foreground">
            <p className="whitespace-pre-wrap text-sm">{text}</p>
          </div>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none text-foreground prose-headings:font-display prose-headings:font-semibold prose-pre:bg-muted prose-pre:text-foreground prose-code:text-foreground">
            <ReactMarkdown>{text || "…"}</ReactMarkdown>
          </div>
        )}
        <div className={cn("mt-1 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100", isUser ? "justify-end" : "justify-start")}>
          <button
            onClick={copy}
            className="rounded p-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label="Copy"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          {editable && (
            <button
              onClick={() => { setDraft(text); setEditing(true); }}
              className="rounded p-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label="Edit"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
