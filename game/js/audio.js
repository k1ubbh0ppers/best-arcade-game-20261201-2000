// Starlight Skiff — the synth: every sound is a small WebAudio oscillator
// phrase made at run time. No audio files, no network, and M toggles mute.
export function createSynth() {
  let audio = null;
  let muted = false;

  function context() {
    if (!audio) {
      try {
        audio = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        audio = null;
      }
    }
    if (audio && audio.state === 'suspended') audio.resume();
    return audio;
  }

  function tone(freqFrom, freqTo, seconds, kind, loudness) {
    if (muted) return;
    const ac = context();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const now = ac.currentTime;
    osc.type = kind;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), now + seconds);
    gain.gain.setValueAtTime(loudness, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  return {
    pickup(combo) {
      // The blip climbs with the combo, so a hot streak sounds hot.
      const base = 520 + Math.min(combo, 16) * 34;
      tone(base, base * 1.6, 0.12, 'sine', 0.16);
    },
    nearMiss() {
      tone(1800, 700, 0.18, 'triangle', 0.12);
    },
    crash() {
      tone(220, 38, 0.5, 'sawtooth', 0.22);
      tone(110, 30, 0.6, 'square', 0.12);
    },
    waveUp() {
      tone(440, 440, 0.1, 'square', 0.1);
      setTimeout(() => tone(660, 660, 0.1, 'square', 0.1), 110);
      setTimeout(() => tone(880, 880, 0.16, 'square', 0.12), 220);
    },
    toggleMute() {
      muted = !muted;
    },
  };
}
