import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileText, Upload, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { createThread } from "@/lib/threads.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/app/documents")({
  component: DocumentsPage,
});

function DocumentsPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [prompt, setPrompt] = useState("Read this document and give me a structured summary, key risks, and 3 follow-up questions.");
  const [parsing, setParsing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const createFn = useServerFn(createThread);

  const start = useMutation({
    mutationFn: async () => {
      const content = text.trim();
      if (!content) throw new Error("Add some document text first.");
      const t = await createFn({ data: { title: file?.name?.slice(0, 60) ?? "Document review" } });
      const full = `${prompt}\n\n---\nDocument: ${file?.name ?? "(pasted text)"}\n\n${content.slice(0, 60000)}`;
      sessionStorage.setItem(`prefill:${t.id}`, full);
      return t;
    },
    onSuccess: (t) => navigate({ to: "/app/chat/$threadId", params: { threadId: t.id } }),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  async function onFile(f: File | null) {
    setFile(f);
    if (!f) return;
    const isText = f.type.startsWith("text/") || /\.(txt|md|csv|json)$/i.test(f.name);
    if (!isText) {
      toast.message("PDF/Office parsing coming soon — paste the text below for now.");
      return;
    }
    setParsing(true);
    try {
      const t = await f.text();
      setText(t);
    } finally {
      setParsing(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-10">
      <div className="mb-8 flex items-start gap-4">
        <div className="rounded-xl bg-primary/10 p-3 text-primary">
          <FileText className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Document Review</h1>
          <p className="mt-1 text-muted-foreground">
            Upload or paste a document, tell Quick what you need, and get structured feedback.
          </p>
        </div>
      </div>

      <Card className="p-6">
        <div
          onClick={() => fileRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-8 text-center transition-colors hover:border-primary/50 hover:bg-accent/30"
        >
          <Upload className="mb-2 h-6 w-6 text-muted-foreground" />
          <p className="text-sm font-medium">{file ? file.name : "Click to upload a document"}</p>
          <p className="text-xs text-muted-foreground">.txt, .md, .csv, .json supported · paste text for PDF/Word</p>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            accept=".txt,.md,.csv,.json,text/*"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div className="mt-4 space-y-2">
          <label className="text-sm font-medium">Or paste content</label>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the document text here…"
            className="min-h-[160px]"
          />
          {parsing && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Reading file…
            </p>
          )}
        </div>

        <div className="mt-4 space-y-2">
          <label className="text-sm font-medium">Your prompt</label>
          <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} className="min-h-[80px]" />
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={() => start.mutate()} disabled={start.isPending || !text.trim()}>
            {start.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Analyze with Quick
          </Button>
        </div>
      </Card>

      <p className="mt-4 text-xs text-muted-foreground">
        Documents are sent to the AI for analysis. Don't upload anything confidential your organization doesn't allow.
      </p>
    </div>
  );
}
