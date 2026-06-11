import { useCallback, useEffect, useRef, useState } from "react";

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

/**
 * Improved speech recognition:
 *  - continuous + interim for natural dictation
 *  - auto-submits a final phrase when the user pauses (~1s)
 *  - keeps listening until `stop()` is called
 */
export function useSpeechRecognition({
  onFinal,
  onInterim,
  pauseMs = 1000,
}: {
  onFinal: (text: string) => void;
  onInterim?: (text: string) => void;
  pauseMs?: number;
}) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const bufferRef = useRef<string>("");
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stoppedRef = useRef<boolean>(false);

  useEffect(() => {
    setSupported(!!getRecognitionCtor());
  }, []);

  const flush = useCallback(() => {
    const text = bufferRef.current.trim();
    bufferRef.current = "";
    if (text) onFinal(text);
  }, [onFinal]);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    stoppedRef.current = false;
    bufferRef.current = "";
    const rec = new Ctor();
    rec.lang = navigator.language || "en-US";
    rec.continuous = true;
    rec.interimResults = true;

    rec.onstart = () => setListening(true);
    rec.onresult = (e: any) => {
      let interim = "";
      let final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (final) bufferRef.current = (bufferRef.current + " " + final).trim();
      onInterim?.((bufferRef.current + " " + interim).trim());
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = setTimeout(() => {
        flush();
      }, pauseMs);
    };
    rec.onerror = (e: any) => {
      if (e?.error === "no-speech" || e?.error === "aborted") return;
      setListening(false);
    };
    rec.onend = () => {
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      flush();
      // Auto-restart for continuous mode unless user stopped
      if (!stoppedRef.current) {
        try { rec.start(); return; } catch {}
      }
      setListening(false);
    };
    recRef.current = rec;
    try { rec.start(); } catch {}
  }, [onInterim, flush, pauseMs]);

  const stop = useCallback(() => {
    stoppedRef.current = true;
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    try { recRef.current?.stop(); } catch {}
    setListening(false);
  }, []);

  useEffect(() => () => { stoppedRef.current = true; try { recRef.current?.abort(); } catch {} }, []);

  return { listening, supported, start, stop };
}

export function speak(text: string, opts?: { rate?: number; voice?: SpeechSynthesisVoice }) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = opts?.rate ?? 1.05;
  if (opts?.voice) u.voice = opts.voice;
  synth.speak(u);
}

export function cancelSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeechSynthesisSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
