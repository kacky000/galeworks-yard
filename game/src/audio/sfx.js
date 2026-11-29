// All sounds are synthesised: knocks, cracks, blasts, splashes and a winning chime.

export function createSound() {
  let audio = null;
  let last = 0;

  const context = () => audio;

  function tone(freq, duration, type, volume, slide = 1, delay = 0) {
    const a = context();
    if (!a) return;
    const t = a.currentTime + delay;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain).connect(a.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  function noise(duration, cutoff, volume) {
    const a = context();
    if (!a) return;
    const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * duration), a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = a.createBufferSource();
    const filter = a.createBiquadFilter();
    const gain = a.createGain();
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(a.destination);
    source.start();
  }

  return {
    // Browsers allow audio only after a user gesture.
    unlock() {
      if (!audio && window.AudioContext) audio = new AudioContext();
    },
    place() { tone(320, 0.09, 'triangle', 0.12, 1.6); },
    knock(speed) {
      if (!audio || audio.currentTime - last < 0.05) return;
      last = audio.currentTime;
      tone(90 + speed * 8, 0.11, 'sine', Math.min(0.25, speed * 0.025), 0.5);
      noise(0.07, 900, Math.min(0.2, speed * 0.02));
    },
    crack() { noise(0.2, 3200, 0.3); tone(210, 0.15, 'square', 0.08, 0.35); },
    boom() { noise(1.1, 420, 0.8); tone(80, 0.7, 'sine', 0.4, 0.4); },
    splash() { noise(0.5, 1700, 0.18); },
    cheer() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.16, 1, i * 0.11)); },
  };
}
