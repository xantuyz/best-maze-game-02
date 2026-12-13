// Tiny synthesized chimes and a sunny arpeggio. No audio files, ever.
export function createChimeBox() {
  let context = null;
  let muted = false;
  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === "suspended") context.resume();
    return context;
  }
  function tone(freq, delay, length, type, gainValue) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const at = audio.currentTime + delay;
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, at);
    gain.gain.setValueAtTime(gainValue || 0.08, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }
  return {
    unlock() { ensureContext(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    play(eventName) {
      if (eventName === "petal") { tone(880, 0, 0.16); tone(1318, 0.07, 0.2); }
      else if (eventName === "key") { tone(659, 0, 0.14, "triangle"); tone(988, 0.09, 0.22, "triangle"); }
      else if (eventName === "gate") { tone(392, 0, 0.25, "triangle"); tone(587, 0.12, 0.3, "triangle"); tone(784, 0.24, 0.35, "triangle"); }
      else if (eventName === "portal") { tone(523, 0, 0.2); tone(784, 0.08, 0.2); tone(1046, 0.16, 0.28); }
      else if (eventName === "sting") { tone(220, 0, 0.3, "sawtooth", 0.05); tone(185, 0.12, 0.35, "sawtooth", 0.05); }
      else if (eventName === "locked" || eventName === "bump") tone(196, 0, 0.12, "square", 0.03);
      else if (eventName === "clear") [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.4, "triangle", 0.09));
      else if (eventName === "step") tone(440, 0, 0.05, "sine", 0.015);
    },
  };
}
