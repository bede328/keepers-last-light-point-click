// The Keeper's Last Light — procedural WebAudio sounds.
// One job: every sound the game makes, synthesized, no audio files.

const KeeperAudio = (() => {
  let ctx = null;
  let muted = false;
  let beaconNodes = null;

  function ensureContext() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function unlockOnGesture() {
    const c = ensureContext();
    if (c && c.state === 'suspended') c.resume();
  }

  function tone(freq, dur, type, gainValue, when = 0) {
    const c = ensureContext();
    if (!c || muted) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainValue || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function blip() {
    tone(660, 0.09, 'sine', 0.1);
    tone(990, 0.12, 'sine', 0.08, 0.06);
  }

  function pickupChime() {
    tone(523, 0.12, 'triangle', 0.12);
    tone(659, 0.12, 'triangle', 0.12, 0.09);
    tone(784, 0.22, 'triangle', 0.12, 0.18);
  }

  function keyClick() {
    tone(1800, 0.05, 'square', 0.06);
    tone(1200, 0.08, 'square', 0.05, 0.05);
    tone(2400, 0.06, 'sine', 0.05, 0.12);
  }

  function chestCreak() {
    const c = ensureContext();
    if (!c || muted) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90, t0);
    osc.frequency.linearRampToValueAtTime(160, t0 + 0.35);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.05, t0 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + 0.45);
  }

  function beaconHumStart() {
    const c = ensureContext();
    if (!c) return;
    stopBeaconHum();
    const osc = c.createOscillator();
    const osc2 = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = 110;
    osc2.type = 'sine';
    osc2.frequency.value = 165;
    gain.gain.value = muted ? 0 : 0.05;
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc2.start();
    beaconNodes = { osc, osc2, gain };
  }

  function stopBeaconHum() {
    if (!beaconNodes) return;
    try {
      beaconNodes.osc.stop();
      beaconNodes.osc2.stop();
    } catch (e) {}
    beaconNodes = null;
  }

  function setMuted(value) {
    muted = !!value;
    if (beaconNodes) beaconNodes.gain.gain.value = muted ? 0 : 0.05;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return {
    unlockOnGesture,
    blip,
    pickupChime,
    keyClick,
    chestCreak,
    beaconHumStart,
    stopBeaconHum,
    setMuted,
    isMuted,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KeeperAudio };
}
