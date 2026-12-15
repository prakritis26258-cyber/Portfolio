// Synthesized 16-bit PCM WAV sound engine with expressive multi-formant cat voices
function encodeWav(samples, sampleRate = 22050) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

// Formant-shaped cat voice synthesizer ("Mee-aa-oww~" / "Mrrp~!")
function synthCatVoice(variant = 'meow', sr = 22050) {
  const dur = variant === 'chirp' ? 0.24 : variant === 'long' ? 0.56 : 0.44;
  const len = Math.floor(dur * sr);
  const out = new Float32Array(len);
  let phase = 0;
  let breath = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const p = i / len;

    // Pitch contour (fundamental F0)
    let f0;
    if (variant === 'chirp') {
      // Cute questioning "Mrrp?!"
      f0 = 420 + Math.pow(p, 0.7) * 440;
    } else if (variant === 'long') {
      // Happy melodic "Mee-aa-oww~"
      f0 = p < 0.28
        ? 440 + (p / 0.28) * 320
        : 760 - ((p - 0.28) / 0.72) * 360;
    } else {
      // Classic sweet kitten "Mee-ow!"
      f0 = p < 0.25
        ? 500 + (p / 0.25) * 340
        : 840 - ((p - 0.25) / 0.75) * 420;
    }

    // Subtle vocal vibrato
    f0 += Math.sin(2 * Math.PI * 6.5 * t) * 12;
    phase += (2 * Math.PI * f0) / sr;

    // Vowel formant sweep ("ee" -> "aa" -> "ow")
    const formantCenter = p < 0.35 ? 1900 : 1900 - ((p - 0.35) / 0.65) * 1050;
    let voice = 0;
    for (let h = 1; h <= 5; h++) {
      const hf = f0 * h;
      const dist = Math.abs(hf - formantCenter) / 700;
      const weight = (1 / h) * (0.45 + 0.9 * Math.exp(-dist * dist));
      voice += Math.sin(phase * h) * weight;
    }

    // Gentle breathy nasal onset ("Mmm-")
    breath = breath * 0.75 + (Math.random() * 2 - 1) * 0.25;
    const nasal = p < 0.14 ? 0.06 * (1 - p / 0.14) : 0.015;

    const attack = Math.min(1, t / 0.04);
    const release = p > 0.72 ? Math.pow(1 - (p - 0.72) / 0.28, 1.3) : 1;
    out[i] = (voice * 0.48 + breath * nasal) * attack * release;
  }
  return encodeWav(out, sr);
}

// Cozy 26Hz rhythmic cat purr
function synthPurr(sr = 22050) {
  const dur = 0.55;
  const len = Math.floor(dur * sr);
  const out = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const p = i / len;
    const flutter = 0.5 + 0.5 * Math.sin(2 * Math.PI * 26 * t);
    phase += (2 * Math.PI * 135) / sr;
    const rumble = Math.sin(phase) * 0.65 + Math.sin(phase * 2) * 0.35;
    const env = Math.sin(Math.PI * p);
    out[i] = rumble * flutter * env * 0.42;
  }
  return encodeWav(out, sr);
}

function synthTone(durSec, freqFn, wave = 'sine', amp = 0.5, sr = 22050) {
  const len = Math.floor(durSec * sr);
  const out = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const p = i / len;
    const freq = freqFn(p, t);
    phase += (2 * Math.PI * freq) / sr;
    let sample = 0;
    if (wave === 'sine') sample = Math.sin(phase);
    else if (wave === 'triangle') sample = (2 / Math.PI) * Math.asin(Math.sin(phase));
    else if (wave === 'square') sample = Math.sin(phase) >= 0 ? 0.6 : -0.6;
    else if (wave === 'sawtooth') sample = 2 * ((phase / (2 * Math.PI)) % 1) - 1;

    const attack = Math.min(1, t / 0.015);
    const decay = Math.pow(1 - p, 1.4);
    out[i] = sample * amp * attack * decay;
  }
  return encodeWav(out, sr);
}

function synthSequence(notes, sr = 22050) {
  const totalSec = notes.reduce((m, n) => Math.max(m, n.start + n.dur), 0);
  const out = new Float32Array(Math.floor(totalSec * sr));
  for (const n of notes) {
    const startIdx = Math.floor(n.start * sr);
    const len = Math.floor(n.dur * sr);
    let phase = 0;
    for (let i = 0; i < len && startIdx + i < out.length; i++) {
      const p = i / len;
      const t = i / sr;
      phase += (2 * Math.PI * n.freq) / sr;
      const w = n.wave === 'square'
        ? (Math.sin(phase) >= 0 ? 0.55 : -0.55)
        : (2 / Math.PI) * Math.asin(Math.sin(phase));
      const env = Math.min(1, t / 0.01) * Math.pow(1 - p, 1.3);
      out[startIdx + i] += w * (n.amp || 0.42) * env;
    }
  }
  return encodeWav(out, sr);
}

class SoundEngine {
  constructor() {
    this.enabled = false;
    this.userMuted = false;
    this.urls = null;
    this.meowIdx = 0;
  }

  buildClips() {
    if (this.urls) return;
    this.urls = {
      meow0: synthCatVoice('meow'),
      meow1: synthCatVoice('chirp'),
      meow2: synthCatVoice('long'),
      purr: synthPurr(),
      ping: synthTone(0.22, (p) => 840 - p * 320, 'sine', 0.48),
      chime: synthTone(0.30, () => 659.25, 'triangle', 0.45),
      tick: synthTone(0.06, (p) => 1150 - p * 500, 'triangle', 0.36),
      buzz: synthTone(0.26, (p) => 190 - p * 85, 'sawtooth', 0.4),
      boop: synthSequence([
        { start: 0, dur: 0.11, freq: 523.25, amp: 0.45 },
        { start: 0.08, dur: 0.16, freq: 783.99, amp: 0.48 },
      ]),
      coin: synthSequence([
        { start: 0, dur: 0.09, freq: 659.25, wave: 'square', amp: 0.32 },
        { start: 0.07, dur: 0.18, freq: 987.77, wave: 'square', amp: 0.32 },
      ]),
      boot: synthSequence([
        { start: 0, dur: 0.15, freq: 523.25, amp: 0.42 },
        { start: 0.08, dur: 0.15, freq: 659.25, amp: 0.42 },
        { start: 0.16, dur: 0.16, freq: 783.99, amp: 0.44 },
        { start: 0.24, dur: 0.26, freq: 1046.5, amp: 0.48 },
      ]),
    };
  }

  playClip(name, vol = 0.8) {
    if (!this.enabled) return;
    this.buildClips();
    const url = this.urls?.[name];
    if (!url) return;
    try {
      const a = new Audio(url);
      a.volume = vol;
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {}
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    if (this.enabled) this.buildClips();
    return this.enabled;
  }

  toggle() {
    const next = this.setEnabled(!this.enabled);
    this.userMuted = !next;
    if (next) this.playChime();
    return next;
  }

  autoUnlock() {
    if (this.userMuted) return false;
    if (!this.enabled) {
      this.setEnabled(true);
      const btn = document.querySelector('.sound-toggle');
      if (btn) btn.setAttribute('aria-pressed', 'true');
    }
    return this.enabled;
  }

  playPing() { this.playClip('ping', 0.65); }
  playChime() { this.playClip('chime', 0.65); }
  playTick() { this.playClip('tick', 0.55); }
  playBoop() { this.playClip('boop', 0.75); }
  playMeow() {
    const clip = `meow${this.meowIdx % 3}`;
    this.meowIdx++;
    this.playClip(clip, 0.92);
  }
  playPurr() { this.playClip('purr', 0.72); }
  playCoin() { this.playClip('coin', 0.65); }
  playBuzz() { this.playClip('buzz', 0.75); }
  playBoot() { this.playClip('boot', 0.8); }
}

export const sound = new SoundEngine();
