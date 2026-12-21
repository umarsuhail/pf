"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { ELASTIC_OUT_SPRING, POWER3_IN } from "../lib/easings";
import { SendIcon } from "./icons/send";
import { BotMessageSquareIcon } from "./icons/bot-message-square";
import { XIcon } from "./icons/x";
import { HistoryIcon } from "./icons/history";
import type { AnimatedIconHandle } from "./icons/card-icon";
import type { TranscribeSession } from "../lib/live-transcribe";
import { contact } from "../data/profile";

// VEGA — the portfolio's assistant, and for a recruiter usually the quickest
// way to an answer. The panel takes its colours from the flight's theme
// tokens (--flight-*) rather than a fixed cyan, so it reads as part of
// whichever sky it opens over: sky blue in flight, amber in NIGHT, ink on
// paper in DAY.

type Source = { id: string; title: string; url: string };
type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  sources?: Source[];
  /** The reply came from résumé excerpts, not the language model. */
  offline?: boolean;
  /** A transport failure, not an answer. */
  error?: boolean;
};

type Capabilities = { ai: boolean; voiceInput: boolean };

const GREETING: ChatMessage = {
  role: "assistant",
  text: "Hi, I'm VEGA. I can tell you about Umar's experience, projects and skills, and how to reach him. Type a question or tap the mic and ask out loud.",
};

// Phrased the way someone hiring asks, and each one answerable from what the
// RAG index holds (profile.ts, sections.ts, the about copy and resume.tex).
const SUGGESTIONS = [
  "Summarise his experience",
  "Is he open to new roles?",
  "What has he built with Next.js?",
  "How do I contact him?",
] as const;

const RESUME_URL = "/umar-suhail-resume-2026.pdf";

const MAX_INPUT = 500; // matches /api/chat

function voiceInputSupported() {
  return (
    typeof window !== "undefined" &&
    typeof WebSocket !== "undefined" &&
    typeof AudioWorkletNode !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

function MicGlyph({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
      <line x1="12" y1="18" x2="12" y2="22" />
    </svg>
  );
}

function StopGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" />
    </svg>
  );
}

function SpeakerGlyph({ on, speaking }: { on: boolean; speaking: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H2v6h4l5 4z" />
      {on ? (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" className={speaking ? "vega-voice-wave" : ""} />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" className={speaking ? "vega-voice-wave" : ""} />
        </>
      ) : (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      )}
    </svg>
  );
}

const iconButton =
  "flex h-9 w-9 items-center justify-center rounded-full text-(--flight-muted) transition-colors hover:bg-(--flight-control-hover) hover:text-(--flight-ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--flight-accent)";

export default function HoloChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [caps, setCaps] = useState<Capabilities | null>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sendRef = useRef<AnimatedIconHandle>(null);
  const closeRef = useRef<AnimatedIconHandle>(null);
  const resetRef = useRef<AnimatedIconHandle>(null);

  // VEGA's voice (text → speech). Off by default: a panel that starts
  // talking the moment it opens is a worse first impression than a silent
  // one, and the audio costs a request per reply.
  const [voiceOn, setVoiceOn] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speakAbortRef = useRef<AbortController | null>(null);

  // Voice input (speech → text), on Gemini Transcribe Live 1.
  const [listening, setListening] = useState<"off" | "connecting" | "on" | "finishing">("off");
  const [interim, setInterim] = useState("");
  const [level, setLevel] = useState(0);
  const [voiceError, setVoiceError] = useState("");
  const sessionRef = useRef<TranscribeSession | null>(null);
  const [micSupported, setMicSupported] = useState(false);

  useEffect(() => {
    // Read after mount: the server render cannot know, and guessing would
    // flash a mic the browser can't use.
    const id = requestAnimationFrame(() => setMicSupported(voiceInputSupported()));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("holochat-state", { detail: { open: isOpen } }));
  }, [isOpen]);

  // Ask once, on first open, what is switched on. Before that the panel has
  // never been seen, so nothing loads for visitors who never open it.
  useEffect(() => {
    if (!isOpen || caps) return;
    let cancelled = false;
    fetch("/api/chat", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setCaps({ ai: !!data.ai, voiceInput: !!data.voiceInput });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, caps]);

  // The textarea grows with what is typed or dictated, up to a few lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [input, interim]);

  const toggleChat = () => {
    if (!isOpen) {
      setIsOpen(true);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    const onToggle = () => toggleChat();
    window.addEventListener("toggle-holochat", onToggle);
    return () => window.removeEventListener("toggle-holochat", onToggle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);

  // ── Speech → text ────────────────────────────────────────────────────────

  const stopListening = useCallback(() => {
    if (!sessionRef.current) return;
    setListening("finishing");
    sessionRef.current.stop();
  }, []);

  const startListening = useCallback(async () => {
    if (sessionRef.current) return;
    setVoiceError("");
    setInterim("");
    setListening("connecting");
    // Loaded on first use, so the chat bundle carries none of it.
    const { startLiveTranscription } = await import("../lib/live-transcribe");
    sessionRef.current = startLiveTranscription({
      onListening: () => setListening("on"),
      onInterim: (text) => setInterim(text),
      onFinal: (text) =>
        setInput((prev) => {
          const joined = prev && !/\s$/.test(prev) ? `${prev} ${text.trim()}` : `${prev}${text.trim()}`;
          return joined.slice(0, MAX_INPUT);
        }),
      onLevel: (value) => setLevel(value),
      onEnd: (error) => {
        sessionRef.current = null;
        setListening("off");
        setInterim("");
        setLevel(0);
        if (error) setVoiceError(error);
        requestAnimationFrame(() => {
          const el = inputRef.current;
          if (!el) return;
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        });
      },
    });
  }, []);

  // Closing the panel ends a dictation with it.
  useEffect(() => {
    if (!isOpen) sessionRef.current?.cancel();
  }, [isOpen]);

  useEffect(() => () => sessionRef.current?.cancel(), []);

  // ── Text → speech ────────────────────────────────────────────────────────

  // Imperative teardown only — no state. Effects call this directly, because
  // setState inside an effect body cascades renders; the handlers that *are*
  // events pair it with setSpeaking below.
  const tearDownAudio = useCallback(() => {
    speakAbortRef.current?.abort();
    speakAbortRef.current = null;
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    if (audio.src.startsWith("blob:")) URL.revokeObjectURL(audio.src);
    audioRef.current = null;
  }, []);

  const stopSpeaking = useCallback(() => {
    tearDownAudio();
    setSpeaking(false);
  }, [tearDownAudio]);

  const speak = useCallback(
    async (text: string) => {
      tearDownAudio();
      const controller = new AbortController();
      speakAbortRef.current = controller;
      setSpeaking(true);
      try {
        const res = await fetch("/api/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        if (controller.signal.aborted) return;
        const audio = new Audio(URL.createObjectURL(blob));
        audio.onended = () => setSpeaking(false);
        audioRef.current = audio;
        await audio.play();
      } catch {
        // No voice is not worth interrupting the conversation for: the reply
        // is already on screen and readable.
        setSpeaking(false);
      }
    },
    [tearDownAudio],
  );

  useEffect(() => {
    if (!isOpen) tearDownAudio();
  }, [isOpen, tearDownAudio]);

  useEffect(() => () => tearDownAudio(), [tearDownAudio]);

  // ── Conversation ─────────────────────────────────────────────────────────

  const resetConversation = () => {
    sessionRef.current?.cancel();
    stopSpeaking();
    setMessages([GREETING]);
    setInput("");
    setVoiceError("");
    inputRef.current?.focus();
  };

  const sendMessage = async (override?: string) => {
    const text = (override ?? input).trim().slice(0, MAX_INPUT);
    if (!text || isSending) return;
    sessionRef.current?.cancel();

    const history = messages
      .filter((m) => !m.error && m !== GREETING)
      .slice(-8)
      .map((m) => ({ role: m.role, message: m.text.slice(0, 700) }));
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setVoiceError("");
    setIsSending(true);
    sendRef.current?.startAnimation();
    setTimeout(() => sendRef.current?.stopAnimation(), 650);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });
      const data = await res.json().catch(() => ({}));
      const reply: string = typeof data.message === "string" && data.message ? data.message : "";
      if (!reply) throw new Error(String(res.status));
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: reply,
          sources: Array.isArray(data.sources) ? data.sources : [],
          offline: data.provider === "local" && data.fallback === true,
        },
      ]);
      // After the text is on screen, never before: speech is a slow
      // round-trip and the reply should not wait on it.
      if (voiceOn) void speak(reply);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          error: true,
          text: `That message didn't go through. Check your connection and try again, or email Umar at ${contact.email}.`,
        },
      ]);
    } finally {
      setIsSending(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  const showSuggestions = messages.length === 1 && !isSending;
  const micAvailable = micSupported && caps?.voiceInput === true;
  const isListening = listening !== "off";
  const status = caps === null ? "Connecting" : caps.ai ? "Online" : "Résumé mode";

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex flex-col items-end sm:left-auto sm:right-6 sm:bottom-6">
      <motion.div
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0, scale: isOpen ? 1 : 0.9, y: isOpen ? 0 : 28 }}
        transition={isOpen ? ELASTIC_OUT_SPRING : { duration: 0.32, ease: POWER3_IN }}
        style={{ transformOrigin: "bottom right", pointerEvents: isOpen ? "auto" : "none" }}
        role="dialog"
        aria-label="VEGA, Umar's portfolio assistant"
        aria-modal="false"
        inert={!isOpen}
        className="vega-panel relative isolate mb-3 flex h-[min(600px,80dvh)] w-full flex-col overflow-hidden rounded-[1.5rem] sm:mb-5 sm:h-[min(660px,82dvh)] sm:w-[420px]"
      >
        <div aria-hidden="true" className="vega-panel-glow pointer-events-none absolute inset-0" />

        {/* ── Header ─────────────────────────────────────────────── */}
        <header className="relative z-10 flex shrink-0 items-center gap-3 px-4 pb-3 pt-4 sm:px-5">
          <span className="vega-orb relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
            <BotMessageSquareIcon size={18} />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="flex items-center gap-2">
              <p className="text-[15px] font-semibold tracking-[0.14em] text-(--flight-ink)">VEGA</p>
              <span
                className="flex items-center gap-1.5 rounded-full border border-(--flight-line) px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-(--flight-muted)"
                title={caps && !caps.ai ? "Live answers are off. VEGA is quoting Umar's résumé directly." : undefined}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${caps?.ai ? "bg-(--flight-positive)" : caps ? "bg-(--flight-accent)" : "bg-(--flight-muted)"}`}
                />
                {status}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-(--flight-muted)">Ask about Umar&apos;s work, skills and availability</p>
          </div>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => {
                setVoiceOn((prev) => {
                  if (prev) stopSpeaking();
                  return !prev;
                });
              }}
              aria-pressed={voiceOn}
              aria-label={voiceOn ? "Stop reading replies aloud" : "Read replies aloud"}
              title={voiceOn ? "Replies are read aloud" : "Read replies aloud"}
              className={`${iconButton} ${voiceOn ? "text-(--flight-accent)" : ""}`}
            >
              <SpeakerGlyph on={voiceOn} speaking={speaking} />
            </button>
            <button
              type="button"
              onClick={resetConversation}
              onMouseEnter={() => resetRef.current?.startAnimation()}
              onMouseLeave={() => resetRef.current?.stopAnimation()}
              aria-label="Start a new conversation"
              title="New conversation"
              className={iconButton}
            >
              <HistoryIcon ref={resetRef} size={15} />
            </button>
            <button
              type="button"
              onClick={toggleChat}
              onMouseEnter={() => closeRef.current?.startAnimation()}
              onMouseLeave={() => closeRef.current?.stopAnimation()}
              aria-label="Close VEGA"
              className={iconButton}
            >
              <XIcon ref={closeRef} size={15} />
            </button>
          </div>
        </header>
        <div aria-hidden="true" className="relative z-10 mx-4 h-px shrink-0 bg-(--flight-line) sm:mx-5" />

        {/* ── Transcript ─────────────────────────────────────────── */}
        <div
          ref={messagesRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          // Lenis takes the wheel on `window` at `passive: false` and
          // preventDefaults it to drive the document, so a nested scroller
          // never sees the gesture. `data-lenis-prevent` is the library's own
          // opt-out. `overscroll-contain` stops a flick at either end from
          // chaining on and flying the corridor.
          data-lenis-prevent
          className="vega-scrollbar relative z-10 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5"
        >
          {messages.map((message, index) =>
            message.role === "assistant" ? (
              <div key={index} className="flex max-w-[92%] gap-2.5 self-start">
                <span aria-hidden="true" className="vega-dot mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" />
                <div className="min-w-0">
                  <p
                    className={`whitespace-pre-wrap text-[15px] leading-relaxed sm:text-[14px] ${
                      message.error ? "text-(--flight-muted)" : "text-(--flight-ink)"
                    }`}
                  >
                    {message.text}
                  </p>
                  {message.offline && (
                    <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-(--flight-muted)">
                      Quoted from the résumé
                    </p>
                  )}
                  {!!message.sources?.length && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {message.sources
                        .filter((source, i, all) => all.findIndex((other) => other.url === source.url) === i)
                        .slice(0, 3)
                        .map((source) => (
                          <a
                            key={source.id}
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full border border-(--flight-line) px-2.5 py-1 text-[11px] text-(--flight-dim) transition-colors hover:border-(--flight-accent) hover:text-(--flight-ink)"
                          >
                            {source.url === "/resume.tex" ? "Résumé" : source.title}
                          </a>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div key={index} className="max-w-[85%] self-end">
                <p className="vega-user-bubble whitespace-pre-wrap rounded-2xl rounded-br-md px-3.5 py-2.5 text-[15px] leading-relaxed sm:text-[14px]">
                  {message.text}
                </p>
              </div>
            ),
          )}

          {isSending && (
            <div className="flex items-center gap-2.5 self-start" role="status" aria-label="VEGA is answering">
              <span aria-hidden="true" className="vega-dot h-1.5 w-1.5 rounded-full" />
              <span className="flex gap-1" aria-hidden="true">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-(--flight-muted)"
                    style={{ animationDelay: `${dot * 0.12}s` }}
                  />
                ))}
              </span>
            </div>
          )}

          {showSuggestions && (
            <section className="mt-1 flex flex-col gap-3" aria-label="Suggested questions">
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendMessage(suggestion)}
                    className="rounded-full border border-(--flight-line) bg-(--flight-control) px-3 py-1.5 text-left text-[13px] text-(--flight-dim) transition-colors hover:border-(--flight-accent) hover:bg-(--flight-control-hover) hover:text-(--flight-ink)"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              {/* The two things someone hiring actually needs, one tap away
                  without having to ask for them. */}
              <div className="flex gap-2 text-[13px]">
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-(--flight-line) px-3 py-2 text-(--flight-ink) transition-colors hover:bg-(--flight-control-hover)"
                >
                  Résumé (PDF)
                </a>
                <a
                  href={`mailto:${contact.email}?subject=${encodeURIComponent("Opportunity for Umar Suhail")}`}
                  className="vega-cta flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-medium"
                >
                  Email Umar
                </a>
              </div>
            </section>
          )}
        </div>

        {/* ── Composer ───────────────────────────────────────────── */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void sendMessage();
          }}
          className="relative z-10 shrink-0 px-3 pb-3 pt-2 sm:px-4 sm:pb-4"
        >
          {voiceError && (
            <p role="alert" className="mb-2 px-1 text-xs text-(--flight-accent)">
              {voiceError}
            </p>
          )}
          <div
            className={`vega-composer flex items-end gap-1.5 rounded-[1.25rem] p-1.5 pl-3.5 ${isListening ? "vega-composer-listening" : ""}`}
          >
            <div className="relative min-w-0 flex-1 self-center">
              <textarea
                ref={inputRef}
                rows={1}
                value={interim ? `${input}${input && !/\s$/.test(input) ? " " : ""}${interim}` : input}
                readOnly={isListening}
                onChange={(event) => setInput(event.target.value.slice(0, MAX_INPUT))}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder={
                  listening === "connecting"
                    ? "Starting the mic…"
                    : isListening
                      ? "Listening… ask your question"
                      : "Ask about Umar…"
                }
                aria-label="Message VEGA"
                autoComplete="off"
                enterKeyHint="send"
                maxLength={MAX_INPUT}
                className={`block max-h-[132px] w-full resize-none bg-transparent py-2 text-base leading-snug placeholder:text-(--flight-muted) focus:outline-none sm:text-[14px] ${
                  interim ? "text-(--flight-dim)" : "text-(--flight-ink)"
                }`}
              />
            </div>

            {micAvailable && (
              <button
                type="button"
                onClick={() => (isListening ? stopListening() : void startListening())}
                aria-pressed={isListening}
                aria-label={isListening ? "Stop voice input" : "Ask with your voice"}
                title={isListening ? "Stop" : "Ask with your voice"}
                disabled={isSending || listening === "finishing"}
                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-40 ${
                  isListening
                    ? "vega-mic-live text-(--flight-on-accent)"
                    : "text-(--flight-muted) hover:bg-(--flight-control-hover) hover:text-(--flight-ink)"
                }`}
                style={isListening ? ({ "--vega-level": level.toFixed(2) } as CSSProperties) : undefined}
              >
                {isListening && <span aria-hidden="true" className="vega-mic-ring absolute inset-0 rounded-full" />}
                {listening === "on" ? <StopGlyph /> : <MicGlyph />}
              </button>
            )}

            <button
              type="submit"
              aria-label="Send message"
              disabled={isSending || isListening || !input.trim()}
              onMouseEnter={() => sendRef.current?.startAnimation()}
              onMouseLeave={() => sendRef.current?.stopAnimation()}
              className="vega-cta flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-[transform,opacity] hover:scale-[1.04] disabled:pointer-events-none disabled:opacity-30"
            >
              <SendIcon ref={sendRef} size={16} />
            </button>
          </div>
          <p className="mt-2 px-1 text-center text-[10.5px] leading-snug text-(--flight-muted)">
            Answers come from Umar&apos;s portfolio and résumé.{micAvailable ? " Voice is transcribed by Google Gemini." : ""}
          </p>
        </form>
      </motion.div>
    </div>
  );
}
