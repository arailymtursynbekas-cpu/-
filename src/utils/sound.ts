let sharedAudioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playTickSound(isNegative = false): void {
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(isNegative ? 520 : 740, now);
  osc.frequency.exponentialRampToValueAtTime(isNegative ? 310 : 460, now + 0.045);

  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.055);
}

export function playResultSound(isCorrect: boolean): void {
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = isCorrect ? [523.25, 659.25, 783.99] : [311.13, 261.63];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + idx * 0.07;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.11, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.17);
  });
}

export function playTrophyFanfare(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Triumphant brass-style ceremonial fanfare melody: G4 - C5 - E5 - G5 - E5 - G5 - C6
  const melody: Array<{ freq: number; start: number; dur: number; vol: number }> = [
    { freq: 392.0, start: 0.0, dur: 0.18, vol: 0.13 },
    { freq: 523.25, start: 0.17, dur: 0.18, vol: 0.14 },
    { freq: 659.25, start: 0.34, dur: 0.18, vol: 0.14 },
    { freq: 783.99, start: 0.52, dur: 0.34, vol: 0.16 },
    { freq: 659.25, start: 0.88, dur: 0.18, vol: 0.13 },
    { freq: 783.99, start: 1.07, dur: 0.22, vol: 0.15 },
    { freq: 1046.5, start: 1.32, dur: 1.25, vol: 0.18 },
  ];

  melody.forEach((note) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(note.freq, now + note.start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now + note.start);

    gain.gain.setValueAtTime(0.001, now + note.start);
    gain.gain.linearRampToValueAtTime(note.vol, now + note.start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + note.start);
    osc.stop(now + note.start + note.dur + 0.03);
  });

  // Warm sustaining C major ceremonial chord pad underneath final note
  const chordFreqs = [261.63, 329.63, 392.0, 523.25];
  chordFreqs.forEach((freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + 1.32);

    gain.gain.setValueAtTime(0.001, now + 1.32);
    gain.gain.linearRampToValueAtTime(0.06, now + 1.42);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.75);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + 1.32);
    osc.stop(now + 2.8);
  });

  // Shimmering bell overtones at climax
  [1318.5, 1567.98, 2093.0].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = now + 1.36 + i * 0.09;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.95);
  });
}

export function speakNumberRu(num: number, isFirst: boolean): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const prefix = isFirst ? '' : num >= 0 ? 'плюс ' : 'минус ';
    const utter = new SpeechSynthesisUtterance(`${prefix}${Math.abs(num)}`);
    utter.lang = 'ru-RU';
    utter.rate = 1.25;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}
