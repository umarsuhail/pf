import { NextResponse } from 'next/server';
import { geminiKey } from '../../lib/chat-providers';

// Voice input for VEGA: a short-lived, single-use pass to Gemini's live
// transcription model, so the browser can stream the microphone straight to
// Google without this deployment ever handing out GEMINI_API_KEY.
//
// Why a token and not a proxy: transcription is a WebSocket held open while
// someone talks, and a serverless function cannot hold one. Google's answer
// for browser clients is an ephemeral token minted server-side with the
// session's setup locked into it — the token only opens a transcription
// session on this model with this config, once, for a few minutes.
//
// The model is Gemini Transcribe Live 1 (`gemini-transcribe-live-1`, released
// 10 Dec 2026, stable). It transcribes; it does not answer. The text it
// returns lands in the chat box for the visitor to read and send, and
// /api/chat remains the only thing that decides what VEGA says.

export const maxDuration = 15;

const MODEL = process.env.GEMINI_TRANSCRIBE_MODEL?.trim() || 'gemini-transcribe-live-1';

// Terms a general speech model is likely to mishear in a question about
// Umar. Biasing toward them is what `customVocabulary` is for.
const VOCABULARY = [
  'Umar', 'Suhail', 'Umar Suhail', 'VEGA', 'Next.js', 'React', 'TypeScript',
  'Tailwind', 'Redux', 'Node.js', 'Material-UI', 'Uvionics', 'Abu Dhabi', 'UAE',
  'frontend', 'dashboard',
];

// The setup the token is locked to. The browser sends the same setup when it
// connects; anything it changed would be refused by Google, not by us.
const TRANSCRIBE_SETUP = {
  model: `models/${MODEL}`,
  generationConfig: { responseModalities: ['TEXT'] },
  inputAudioTranscription: { mode: 'SMART', customVocabulary: VOCABULARY },
};

// Budget guard. The route is public, and every token can open a session that
// is billed per minute of audio. Per-instance memory is not a real rate
// limiter, but it stops one tab hammering the button, which is the realistic
// abuse on a portfolio.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 6;
const recent = new Map<string, number[]>();

function allow(ip: string): boolean {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter(t => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) return false;
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 500) recent.delete(recent.keys().next().value as string);
  return true;
}

// Only the site's own pages may ask. A missing Origin (curl) is refused too.
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// Ephemeral tokens are documented on v1beta, while @google/genai still mints
// them on v1alpha. Try the documented one first and tell the browser which
// version issued the token, because it must connect on the same one.
const API_VERSIONS = ['v1beta', 'v1alpha'] as const;

export async function POST(req: Request) {
  const key = geminiKey();
  // 503: voice input is absent, not broken. The panel hides the microphone.
  if (!key) return NextResponse.json({ error: 'Voice input is not configured.' }, { status: 503 });
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!allow(ip)) {
    return NextResponse.json({ error: 'Too many voice requests. Try again in a minute.' }, { status: 429 });
  }

  const now = Date.now();
  const body = JSON.stringify({
    uses: 1,
    // A Live session is capped at 10 minutes by Google; a question is
    // seconds. Five minutes of token life is plenty, and the session has to
    // start within the first minute.
    expireTime: new Date(now + 5 * 60_000).toISOString(),
    newSessionExpireTime: new Date(now + 60_000).toISOString(),
    // The REST field takes the setup itself, not wrapped in `{ setup }` as the
    // WebSocket message is (the SDK unwraps it the same way).
    bidiGenerateContentSetup: TRANSCRIBE_SETUP,
  });

  for (const version of API_VERSIONS) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/${version}/auth_tokens`, {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        // Status only: the body can echo the request.
        console.warn(`Transcribe token: HTTP ${response.status} on ${version}`);
        continue;
      }
      const data = await response.json();
      const token: unknown = data?.name;
      if (typeof token !== 'string' || !token) {
        console.warn(`Transcribe token: no token name on ${version}`);
        continue;
      }
      return NextResponse.json(
        { token, apiVersion: version, setup: TRANSCRIBE_SETUP },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    } catch (error) {
      console.warn(`Transcribe token: ${error instanceof Error ? error.name : 'error'} on ${version}`);
    }
  }
  return NextResponse.json({ error: 'Voice input is unavailable right now.' }, { status: 502 });
}
