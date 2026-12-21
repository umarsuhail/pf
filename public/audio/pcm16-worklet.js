// Microphone → 16 kHz, 16-bit, mono PCM in ~100 ms chunks: the format Gemini's
// live transcription model takes. Loaded only when someone presses the mic in
// VEGA, so it costs nothing on page load.
//
// The context runs at the device's own rate (Firefox refuses to connect a mic
// to a context at any other), so the downsampling happens here: a box filter
// over each output sample's span of input, which is enough for speech.

const TARGET_RATE = 16000;
const CHUNK = 1600; // 100 ms at 16 kHz

class Pcm16Downsampler extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / TARGET_RATE;
    this.carry = 0; // fractional input position carried between blocks
    this.acc = 0;
    this.accCount = 0;
    this.out = new Int16Array(CHUNK);
    this.outIndex = 0;
    this.energy = 0;
  }

  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (!channel) return true;

    for (let i = 0; i < channel.length; i++) {
      this.acc += channel[i];
      this.accCount++;
      this.carry += 1;
      if (this.carry >= this.ratio) {
        this.carry -= this.ratio;
        const sample = Math.max(-1, Math.min(1, this.acc / this.accCount));
        this.acc = 0;
        this.accCount = 0;
        this.energy += sample * sample;
        this.out[this.outIndex++] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        if (this.outIndex === CHUNK) {
          const level = Math.sqrt(this.energy / CHUNK);
          this.port.postMessage({ pcm: this.out.buffer, level }, [this.out.buffer]);
          this.out = new Int16Array(CHUNK);
          this.outIndex = 0;
          this.energy = 0;
        }
      }
    }
    return true;
  }
}

registerProcessor('pcm16-downsampler', Pcm16Downsampler);
