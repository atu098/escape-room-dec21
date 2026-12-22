// audio.js — every sound is made here with WebAudio: no files, no network.
// Rain and a low sea-hush run underneath; clicks, keys and locks answer
// at once so a click always feels like it landed on something solid.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let ambienceStarted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain || 0.12, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, gain, filterFreq, delay, type) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type || 'lowpass';
    filter.frequency.value = filterFreq || 800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain || 0.08, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(master);
    src.start(t0);
  }

  function startAmbience() {
    if (ambienceStarted || !ensure()) return;
    ambienceStarted = true;
    // Rain: filtered noise, breathing slowly. Sea: a slower swell below it.
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * 1.6;
    }
    const rain = ctx.createBufferSource();
    rain.buffer = buffer;
    rain.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1900;
    rainFilter.Q.value = 0.45;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.028;
    rain.connect(rainFilter).connect(rainGain).connect(master);
    rain.start();

    const sea = ctx.createBufferSource();
    sea.buffer = buffer;
    sea.loop = true;
    sea.playbackRate.value = 0.32;
    const seaFilter = ctx.createBiquadFilter();
    seaFilter.type = 'lowpass';
    seaFilter.frequency.value = 320;
    const seaGain = ctx.createGain();
    seaGain.gain.value = 0.05;
    const swell = ctx.createOscillator();
    swell.frequency.value = 0.09;
    const swellDepth = ctx.createGain();
    swellDepth.gain.value = 0.022;
    swell.connect(swellDepth).connect(seaGain.gain);
    sea.connect(seaFilter).connect(seaGain).connect(master);
    sea.start();
    swell.start();
  }

  return {
    wake() {
      if (ensure()) startAmbience();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.9;
      return muted;
    },
    isMuted() {
      return muted;
    },
    click() {
      tone(620, 0.06, 'triangle', 0.05, 420);
      noise(0.04, 0.03, 2600);
    },
    hoverTick() {
      tone(980, 0.03, 'sine', 0.012);
    },
    pickup() {
      tone(880, 0.14, 'sine', 0.09);
      tone(1318, 0.2, 'sine', 0.08, null, 0.07);
    },
    paper() {
      noise(0.22, 0.05, 3400, 0, 'highpass');
    },
    drawer() {
      noise(0.32, 0.09, 500);
      tone(140, 0.3, 'triangle', 0.05, 90);
    },
    screw() {
      for (let i = 0; i < 4; i++) tone(1500 + i * 160, 0.05, 'square', 0.016, null, i * 0.09);
      noise(0.4, 0.025, 3000);
    },
    keyTurn() {
      tone(340, 0.08, 'square', 0.04, 220);
      noise(0.07, 0.06, 1800, 0.05);
      tone(190, 0.16, 'triangle', 0.1, 120, 0.1);
    },
    beep(digit) {
      tone(660 + (digit || 0) * 40, 0.09, 'sine', 0.07);
    },
    dialTick() {
      tone(1150, 0.04, 'square', 0.03, 900);
    },
    unlock() {
      tone(523, 0.16, 'triangle', 0.1);
      tone(784, 0.22, 'triangle', 0.1, null, 0.1);
      noise(0.12, 0.07, 1400, 0.04);
    },
    denied() {
      tone(196, 0.22, 'sawtooth', 0.055, 147);
      tone(185, 0.26, 'sawtooth', 0.05, 139, 0.05);
    },
    chain() {
      for (let i = 0; i < 6; i++) noise(0.05, 0.05, 3200, i * 0.055, 'highpass');
      tone(220, 0.3, 'triangle', 0.07, 110, 0.3);
    },
    creak() {
      tone(96, 0.9, 'sawtooth', 0.045, 164);
      noise(0.8, 0.03, 700);
    },
    dawn() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'sine', 0.07, null, i * 0.16));
      for (let i = 0; i < 5; i++) {
        tone(2400 + Math.random() * 700, 0.09, 'sine', 0.02, 2900, 0.5 + i * 0.22);
      }
    },
  };
}
