import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Moon, Sun, Volume2, ShieldCheck, LogOut } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/app/settings")({
  head: () => ({ meta: [{ title: "Settings — Quick" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [voiceAutoSpeak, setVoiceAutoSpeak] = useState<boolean>(() =>
    typeof window === "undefined" ? true : localStorage.getItem("quick-voice-autospeak") !== "false",
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window === "undefined" ? false : localStorage.getItem("quick-reduced-motion") === "true",
  );

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);

  useEffect(() => {
    localStorage.setItem("quick-voice-autospeak", String(voiceAutoSpeak));
  }, [voiceAutoSpeak]);

  useEffect(() => {
    localStorage.setItem("quick-reduced-motion", String(reducedMotion));
    document.documentElement.dataset.reducedMotion = reducedMotion ? "true" : "false";
  }, [reducedMotion]);

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6 lg:p-10">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your appearance, accessibility, and account.</p>
      </div>

      <Card className="p-6">
        <h2 className="font-display text-lg font-semibold">Appearance</h2>
        <p className="text-sm text-muted-foreground">Choose how Quick looks to you.</p>
        <div className="mt-4 flex gap-2">
          <Button
            variant={theme === "light" ? "default" : "outline"}
            onClick={() => setTheme("light")}
            className="gap-2"
            aria-pressed={theme === "light"}
          >
            <Sun className="h-4 w-4" /> Light
          </Button>
          <Button
            variant={theme === "dark" ? "default" : "outline"}
            onClick={() => setTheme("dark")}
            className="gap-2"
            aria-pressed={theme === "dark"}
          >
            <Moon className="h-4 w-4" /> Dark
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-lg font-semibold">Accessibility & voice</h2>
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="autospeak" className="text-sm font-medium">
                <Volume2 className="mr-1.5 inline h-4 w-4" /> Read replies aloud
              </Label>
              <p className="text-xs text-muted-foreground">Speak assistant responses when voice mode is on.</p>
            </div>
            <Switch id="autospeak" checked={voiceAutoSpeak} onCheckedChange={setVoiceAutoSpeak} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="reduced-motion" className="text-sm font-medium">Reduce motion</Label>
              <p className="text-xs text-muted-foreground">Minimise animations across the app.</p>
            </div>
            <Switch id="reduced-motion" checked={reducedMotion} onCheckedChange={setReducedMotion} />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-lg font-semibold">Account</h2>
        <p className="mt-1 text-sm text-muted-foreground">{email || "Loading…"}</p>
        <Button variant="outline" className="mt-4 gap-2" onClick={signOut}>
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </Card>

      <Card className="border-primary/30 bg-primary/5 p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
          <ShieldCheck className="h-5 w-5 text-primary" /> Responsible AI
        </h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>AI outputs may be inaccurate, biased, or incomplete — always review before acting.</li>
          <li>Do not paste confidential, regulated, or personal data unless your organisation permits it.</li>
          <li>Cited research links should be verified; the model can hallucinate sources.</li>
          <li>Voice transcription accuracy depends on your microphone, accent, and background noise.</li>
          <li>You can edit, regenerate, or delete every AI output. You stay in control.</li>
        </ul>
      </Card>
    </div>
  );
}
