// Turkey Run — sound, synthesized with WebAudio. No audio files, no network.
// The context is created lazily on the first user gesture (browsers block audio
// before one); every call is guarded, so the game is silent — never broken —
// when audio is unavailable or the page is driven by a screenshot query.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac || ac.state === 'suspended') return;
    try {
      const t0 = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + duration);
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      osc.connect(gain).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    } catch { /* sound is decoration; never let it break the game */ }
  }

  function noiseBurst(duration, volume, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac || ac.state === 'suspended') return;
    try {
      const t0 = ac.currentTime + delay;
      const len = Math.floor(ac.sampleRate * duration);
      const buffer = ac.createBuffer(1, len, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      const gain = ac.createGain();
      src.buffer = buffer;
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      src.connect(gain).connect(ac.destination);
      src.start(t0);
    } catch { /* ignore */ }
  }

  return {
    unlock() { const ac = ensure(); if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    jump() { tone(280, 620, 0.16, 'sine', 0.22); },
    slide() { noiseBurst(0.12, 0.10); },
    pickup() { tone(880, 1320, 0.10, 'triangle', 0.20); tone(1320, 1760, 0.08, 'triangle', 0.14, 0.07); },
    heart() { tone(520, 780, 0.14, 'sine', 0.20); tone(780, 1040, 0.14, 'sine', 0.16, 0.10); },
    hit() { noiseBurst(0.22, 0.30); tone(160, 60, 0.25, 'sawtooth', 0.22); },
    spotted() { tone(220, 440, 0.12, 'square', 0.14); tone(220, 440, 0.12, 'square', 0.14, 0.14); },
    stage() { [523, 659, 784].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.18, i * 0.11)); },
    caught() { [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.94, 0.22, 'sawtooth', 0.16, i * 0.20)); },
    escaped() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.20, i * 0.12)); },
    click() { tone(660, 660, 0.06, 'square', 0.10); },
  };
}
