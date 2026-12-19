// Speech → text for VEGA's input box, on Gemini Transcribe Live 1.
//
// The browser streams its microphone over a WebSocket straight to Google's
// Live API, authenticated with a single-use token from /api/transcribe-token
// (the API key never leaves the server). Text comes back two ways: interim
// captions while the visitor is still speaking, and a finalised transcript
// per stretch of speech. Both are handed to the caller, which decides what to
// show — nothing here sends anything to the chat.
//
// Kept out of the HoloChat bundle on purpose: the panel imports this module
// lazily, on the first press of the mic, so a visitor who never talks to VEGA
// downloads none of it.

export type TranscribeCallbacks = {
  /** Speculative text for the stretch of speech in progress. Replaces the previous interim. */
  onInterim: (text: string) => void;
  /** Finalised text for a stretch of speech. Append it. */
  onFinal: (text: string) => void;
  /** Microphone level, 0..1, roughly every 100 ms. */
  onLevel?: (level: number) => void;
  /** Recording has started: the mic is open and the session is live. */
  onListening?: () => void;
  /** The session is over, cleanly or not. `error` is a message fit to show. */
  onEnd: (error?: string) => void;
};

export type TranscribeSession = {
  /** Stop listening and wait briefly for the last words to be finalised. */
  stop: () => void;
  /** Drop everything now. */
  cancel: () => void;
};

const SAMPLE_RATE = 16000;
const MAX_SESSION_MS = 90_000; // a question, not a dictation
const SILENCE_STOP_MS = 2600; // after speech, this much quiet ends the turn
const SPEECH_LEVEL = 0.02;
const FINAL_GRACE_MS = 1500;

export function liveTranscriptionSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof WebSocket !== 'undefined' &&
    typeof AudioWorkletNode !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function micError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Microphone access was blocked. Allow it in your browser to talk to VEGA.';
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No microphone was found.';
  return 'The microphone could not be started.';
}

export function startLiveTranscription(cb: TranscribeCallbacks): TranscribeSession {
  let ended = false;
  let stopping = false;
  let ws: WebSocket | null = null;
  let stream: MediaStream | null = null;
  let ctx: AudioContext | null = null;
  let ready = false; // setupComplete received
  const pending: string[] = []; // audio captured before the session was ready
  const timers: number[] = [];
  let heardSpeech = false;
  let lastSpeechAt = 0;

  const finish = (error?: string) => {
    if (ended) return;
    ended = true;
    timers.forEach(t => window.clearTimeout(t));
    stream?.getTracks().forEach(track => track.stop());
    void ctx?.close().catch(() => {});
    if (ws && ws.readyState <= WebSocket.OPEN) ws.close(1000);
    cb.onEnd(error);
  };

  const send = (payload: unknown) => {
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
  };

  const sendAudio = (data: string) => {
    if (!ready) {
      pending.push(data);
      return;
    }
    send({ realtimeInput: { audio: { data, mimeType: `audio/pcm;rate=${SAMPLE_RATE}` } } });
  };

  const stop = () => {
    if (ended || stopping) return;
    stopping = true;
    // Mic off at once, so the indicator tells the truth; the socket stays up
    // a moment longer for the transcript of the last words.
    stream?.getTracks().forEach(track => track.stop());
    if (ready) send({ realtimeInput: { audioStreamEnd: true } });
    timers.push(window.setTimeout(() => finish(), ready ? FINAL_GRACE_MS : 0));
  };

  const handleMessage = (raw: string) => {
    let message: Record<string, unknown>;
    try {
      message = JSON.parse(raw);
    } catch {
      return;
    }
    if ('setupComplete' in message) {
      ready = true;
      cb.onListening?.();
      for (const chunk of pending.splice(0)) sendAudio(chunk);
      if (stopping) send({ realtimeInput: { audioStreamEnd: true } });
      return;
    }
    const content = message.serverContent as
      | { interimInputTranscription?: { text?: string }; inputTranscription?: { text?: string } }
      | undefined;
    const interim = content?.interimInputTranscription?.text;
    const final = content?.inputTranscription?.text;
    if (typeof final === 'string' && final.trim()) {
      cb.onInterim('');
      cb.onFinal(final);
    } else if (typeof interim === 'string') {
      cb.onInterim(interim);
    }
  };

  void (async () => {
    const micPromise = navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    const tokenPromise = fetch('/api/transcribe-token', { method: 'POST' }).then(async res => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.token !== 'string') {
        throw new Error(typeof data.error === 'string' ? data.error : 'Voice input is unavailable right now.');
      }
      return data as { token: string; apiVersion: string; setup: unknown };
    });

    try {
      stream = await micPromise;
    } catch (error) {
      tokenPromise.catch(() => {});
      return finish(micError(error));
    }
    if (ended) return finish();

    let session: { token: string; apiVersion: string; setup: unknown };
    try {
      session = await tokenPromise;
    } catch (error) {
      return finish(error instanceof Error ? error.message : 'Voice input is unavailable right now.');
    }
    if (ended) return finish();

    ws = new WebSocket(
      `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.${session.apiVersion}` +
        `.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(session.token)}`,
    );
    ws.onopen = () => send({ setup: session.setup });
    ws.onmessage = event => {
      if (typeof event.data === 'string') handleMessage(event.data);
      else if (event.data instanceof Blob) void event.data.text().then(handleMessage);
    };
    ws.onerror = () => finish('Lost the connection to the transcription service.');
    ws.onclose = event => {
      if (ended) return;
      // 1000 after a stop is the normal end; anything else mid-sentence is not.
      if (stopping || event.code === 1000) finish();
      else {
        console.warn(`Transcribe: socket closed ${event.code} ${event.reason.slice(0, 200)}`);
        finish('Voice input stopped unexpectedly. Try again, or type your question.');
      }
    };

    try {
      ctx = new AudioContext();
      await ctx.audioWorklet.addModule('/audio/pcm16-worklet.js');
      if (ended) return;
      const source = ctx.createMediaStreamSource(stream);
      const node = new AudioWorkletNode(ctx, 'pcm16-downsampler');
      node.port.onmessage = ({ data }: MessageEvent<{ pcm: ArrayBuffer; level: number }>) => {
        if (stopping || ended) return;
        sendAudio(toBase64(data.pcm));
        const level = Math.min(1, data.level * 6);
        cb.onLevel?.(level);
        const now = performance.now();
        if (data.level > SPEECH_LEVEL) {
          heardSpeech = true;
          lastSpeechAt = now;
        } else if (heardSpeech && now - lastSpeechAt > SILENCE_STOP_MS) {
          stop();
        }
      };
      source.connect(node);
      // The node writes silence; connecting it keeps the graph pulling it.
      node.connect(ctx.destination);
      if (ctx.state === 'suspended') await ctx.resume();
    } catch {
      return finish('The microphone could not be started.');
    }

    timers.push(window.setTimeout(stop, MAX_SESSION_MS));
  })();

  return { stop, cancel: () => finish() };
}
