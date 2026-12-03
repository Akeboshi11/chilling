/**
 * STILLNESS® — Procedural Web Audio Horror & Acoustic Engine
 * Transitions seamlessly from warm Nordic sleep ambience (Dread 0.0)
 * into oppressive binaural sub-bass, spatial knocks, breath formants,
 * electrical flicker, and cinematic horror stingers (Dread 1.0).
 */

class StillnessAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.reverbNode = null;
    this.enabled = false;
    this.muted = false;
    this.dread = 0;

    // Continuous layers
    this.sereneGain = null;
    this.dreadGain = null;
    this.roomToneGain = null;
    this.rainGain = null;
    this.subOsc1 = null;
    this.subOsc2 = null;
    this.dreadFilter = null;
    this.noiseBuffer = null;

    // Active preview sample
    this.activeSampleStop = null;
    this.heartbeatTimer = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return true;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();

    // Master limiter/compressor for punchy yet safe audio dynamics
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -12;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 10;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.2;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.ctx.destination);

    this.noiseBuffer = this._createNoiseBuffer(4);
    this.reverbNode = this._createReverbImpulse(2.4, 2.8);

    this._setupContinuousBeds();

    this.enabled = true;
    this.muted = false;
    this._ramp(this.masterGain.gain, 0.85, 1.4);
    this.updateDread(this.dread);
    return true;
  }

  toggleMute() {
    if (!this.ctx) {
      this.init();
      return true;
    }
    this.muted = !this.muted;
    if (this.muted) {
      this._ramp(this.masterGain.gain, 0.0001, 0.35);
      this.stopHeartbeat();
    } else {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this._ramp(this.masterGain.gain, 0.85, 0.45);
    }
    return !this.muted;
  }

  _ramp(param, target, duration = 0.5) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setValueAtTime(Math.max(param.value, 0.0001), now);
    param.exponentialRampToValueAtTime(Math.max(target, 0.0001), now + duration);
  }

  _createNoiseBuffer(seconds) {
    const length = this.ctx.sampleRate * seconds;
    const buffer = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Pink-ish noise shaping for realistic room air & rain
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  _createReverbImpulse(duration, decay) {
    const convolver = this.ctx.createConvolver();
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    convolver.buffer = impulse;
    return convolver;
  }

  _setupContinuousBeds() {
    // 1. Serene Luxury Spa Ambient Pad (warm open fifths)
    this.sereneGain = this.ctx.createGain();
    this.sereneGain.gain.value = 0.16;

    const sereneFilter = this.ctx.createBiquadFilter();
    sereneFilter.type = 'lowpass';
    sereneFilter.frequency.value = 520;

    const sereneFreqs = [110.0, 164.81, 220.0, 246.94]; // A2, E3, A3, B3
    sereneFreqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.value = idx === 0 ? 0.35 : 0.15;
      osc.connect(g);
      g.connect(sereneFilter);
      osc.start();
    });

    sereneFilter.connect(this.sereneGain);
    this.sereneGain.connect(this.masterGain);

    // 2. Soft Air / Rain Layer
    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = this.noiseBuffer;
    rainSource.loop = true;

    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 900;
    rainFilter.Q.value = 0.5;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.08;

    rainSource.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    rainSource.start();

    // 3. Oppressive Dread Sub-Bass & Binaural Infrasound Drone
    this.dreadGain = this.ctx.createGain();
    this.dreadGain.gain.value = 0.0001;

    this.dreadFilter = this.ctx.createBiquadFilter();
    this.dreadFilter.type = 'lowpass';
    this.dreadFilter.frequency.value = 110;

    this.subOsc1 = this.ctx.createOscillator();
    this.subOsc1.type = 'sawtooth';
    this.subOsc1.frequency.value = 39.0;

    this.subOsc2 = this.ctx.createOscillator();
    this.subOsc2.type = 'sine';
    this.subOsc2.frequency.value = 42.2; // Creates 3.2 Hz uneasy throb

    const subOsc3 = this.ctx.createOscillator();
    subOsc3.type = 'triangle';
    subOsc3.frequency.value = 58.27; // Dissonant low Bb1

    const g1 = this.ctx.createGain(); g1.gain.value = 0.28;
    const g2 = this.ctx.createGain(); g2.gain.value = 0.45;
    const g3 = this.ctx.createGain(); g3.gain.value = 0.14;

    this.subOsc1.connect(g1); g1.connect(this.dreadFilter);
    this.subOsc2.connect(g2); g2.connect(this.dreadFilter);
    subOsc3.connect(g3); g3.connect(this.dreadFilter);

    this.dreadFilter.connect(this.dreadGain);
    this.dreadGain.connect(this.masterGain);

    this.subOsc1.start();
    this.subOsc2.start();
    subOsc3.start();

    // 4. Cold 3AM Apartment Room Tone (eerie hollow hiss)
    const roomSource = this.ctx.createBufferSource();
    roomSource.buffer = this.noiseBuffer;
    roomSource.loop = true;

    const roomFilter = this.ctx.createBiquadFilter();
    roomFilter.type = 'bandpass';
    roomFilter.frequency.value = 260;
    roomFilter.Q.value = 2.4;

    this.roomToneGain = this.ctx.createGain();
    this.roomToneGain.gain.value = 0.0001;

    roomSource.connect(roomFilter);
    roomFilter.connect(this.roomToneGain);
    this.roomToneGain.connect(this.masterGain);
    roomSource.start();
  }

  updateDread(level) {
    this.dread = Math.max(0, Math.min(1, level));
    if (!this.ctx || this.muted) return;

    // Fade out serene pad smoothly as dread rises past 0.18
    const sereneTarget = Math.max(0.0001, 0.16 * (1 - Math.min(1, this.dread * 1.65)));
    const rainTarget = Math.max(0.0001, 0.08 * (1 - Math.min(1, this.dread * 1.4)));
    this._ramp(this.sereneGain.gain, sereneTarget, 1.0);
    this._ramp(this.rainGain.gain, rainTarget, 1.0);

    // Bring up unsettling sub-drone & room tone
    const dreadTarget = this.dread < 0.15 ? 0.0001 : Math.pow(this.dread, 1.35) * 0.42;
    const roomTarget = this.dread < 0.2 ? 0.0001 : this.dread * 0.22;
    this._ramp(this.dreadGain.gain, dreadTarget, 1.2);
    this._ramp(this.roomToneGain.gain, roomTarget, 1.2);

    // Slowly detune sub oscillator downward & open filter for metallic tension
    const now = this.ctx.currentTime;
    this.subOsc1.frequency.setTargetAtTime(39 - this.dread * 6.5, now, 0.8);
    this.dreadFilter.frequency.setTargetAtTime(95 + this.dread * 220, now, 0.8);
  }

  /**
   * Subtle UI click (luxury tactile tick, turns cold/hollow at high dread)
   */
  playSoftTick() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.dread > 0.5 ? 240 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.035);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /**
   * Realistic 3 slow knocks on a hollow wooden bedroom door, stereo-panned
   */
  playKnocks(pan = -0.65) {
    if (!this.ctx || this.muted) return;
    const times = [0, 0.56, 1.18];
    times.forEach((offset, idx) => {
      const start = this.ctx.currentTime + offset;
      const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      const dest = panner || this.masterGain;
      if (panner) {
        panner.pan.value = Math.max(-1, Math.min(1, pan + idx * 0.08));
        panner.connect(this.masterGain);
        panner.connect(this.reverbNode);
      }

      // Woody knock body (short damped sine)
      const body = this.ctx.createOscillator();
      body.type = 'triangle';
      body.frequency.setValueAtTime(165 - idx * 6, start);
      body.frequency.exponentialRampToValueAtTime(62, start + 0.09);

      const bodyGain = this.ctx.createGain();
      bodyGain.gain.setValueAtTime(0.55, start);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

      // Knuckle impact transient (bandpass noise burst)
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const nFilter = this.ctx.createBiquadFilter();
      nFilter.type = 'bandpass';
      nFilter.frequency.value = 540;
      nFilter.Q.value = 3.2;

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.65, start);
      nGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);

      // Connect reverb quietly
      const revSend = this.ctx.createGain();
      revSend.gain.value = 0.28;
      this.reverbNode.connect(revSend);
      revSend.connect(this.masterGain);

      body.connect(bodyGain); bodyGain.connect(dest);
      noise.connect(nFilter); nFilter.connect(nGain); nGain.connect(dest);

      body.start(start); body.stop(start + 0.14);
      noise.start(start, Math.random() * 1.5, 0.06);
    });
  }

  /**
   * Unnervingly realistic close-mic human exhale right next to one ear
   */
  playBreath(pan = 0.78, intensity = 0.55) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const duration = 2.1;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    // Vocal tract dual formants (unvoiced whisper/breath)
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(680, now);
    f1.frequency.linearRampToValueAtTime(480, now + duration);
    f1.Q.value = 4.0;

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1950, now);
    f2.frequency.linearRampToValueAtTime(1400, now + duration);
    f2.Q.value = 5.5;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(intensity, now + 0.38);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    src.connect(f1);
    src.connect(f2);
    f1.connect(env);
    f2.connect(env);

    if (panner) {
      panner.pan.value = pan;
      env.connect(panner);
      panner.connect(this.masterGain);
    } else {
      env.connect(this.masterGain);
    }

    src.start(now, Math.random(), duration + 0.1);
  }

  /**
   * Metallic door latch turn + slow ominous wooden hinge creak
   */
  playDoorCreak() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // 1. Metallic latch click
    const click = this.ctx.createOscillator();
    click.type = 'square';
    click.frequency.setValueAtTime(1400, now);
    click.frequency.exponentialRampToValueAtTime(240, now + 0.03);
    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.18, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    click.connect(clickGain);
    clickGain.connect(this.masterGain);
    click.start(now);
    click.stop(now + 0.05);

    // 2. Slow wooden creak
    const creakStart = now + 0.25;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(295, creakStart);
    osc.frequency.linearRampToValueAtTime(215, creakStart + 0.55);
    osc.frequency.linearRampToValueAtTime(340, creakStart + 1.05);
    osc.frequency.linearRampToValueAtTime(180, creakStart + 1.65);

    const formant = this.ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(780, creakStart);
    formant.frequency.linearRampToValueAtTime(1150, creakStart + 1.2);
    formant.Q.value = 8.5;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, creakStart);
    gain.gain.linearRampToValueAtTime(0.16, creakStart + 0.22);
    gain.gain.linearRampToValueAtTime(0.09, creakStart + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, creakStart + 1.75);

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    osc.connect(formant);
    formant.connect(gain);
    if (panner) {
      panner.pan.value = 0.55;
      gain.connect(panner);
      panner.connect(this.masterGain);
    } else {
      gain.connect(this.masterGain);
    }

    osc.start(creakStart);
    osc.stop(creakStart + 1.8);
  }

  /**
   * Power cut + darkness drop when flashlight mode activates
   */
  playPowerCut() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Heavy breaker clunk + descending transformer whine
    const whine = this.ctx.createOscillator();
    whine.type = 'sawtooth';
    whine.frequency.setValueAtTime(180, now);
    whine.frequency.exponentialRampToValueAtTime(26, now + 0.9);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(70, now + 0.9);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    whine.connect(lp);
    lp.connect(gain);
    gain.connect(this.masterGain);
    whine.start(now);
    whine.stop(now + 1.0);
  }

  /**
   * Physical wall light switch CLACK + failing fluorescent tube buzz
   */
  playLightSwitch(withFlickerBuzz = true) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Crisp plastic switch clack
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2100;
    bp.Q.value = 2.0;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.8, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    src.connect(bp); bp.connect(g); g.connect(this.masterGain);
    src.start(now, 0, 0.04);

    if (!withFlickerBuzz) return;

    // Erratic 100Hz fluorescent ballast buzz
    const buzz = this.ctx.createOscillator();
    buzz.type = 'sawtooth';
    buzz.frequency.value = 100;
    const buzzFilter = this.ctx.createBiquadFilter();
    buzzFilter.type = 'bandpass';
    buzzFilter.frequency.value = 320;
    buzzFilter.Q.value = 3;

    const buzzGain = this.ctx.createGain();
    buzzGain.gain.setValueAtTime(0.0001, now);
    // Flicker pattern
    buzzGain.gain.setValueAtTime(0.18, now + 0.05);
    buzzGain.gain.setValueAtTime(0.0001, now + 0.14);
    buzzGain.gain.setValueAtTime(0.22, now + 0.21);
    buzzGain.gain.setValueAtTime(0.0001, now + 0.28);
    buzzGain.gain.setValueAtTime(0.16, now + 0.36);
    buzzGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.88);

    buzz.connect(buzzFilter);
    buzzFilter.connect(buzzGain);
    buzzGain.connect(this.masterGain);
    buzz.start(now);
    buzz.stop(now + 0.92);
  }

  /**
   * Realistic deep lub-dub heartbeat loop
   */
  startHeartbeat(bpm = 78) {
    this.stopHeartbeat();
    if (!this.ctx || this.muted) return;

    const beat = () => {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const pulse = (offset, freq, vol) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.14);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vol, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.18);
      };
      pulse(0, 62, 0.42);
      pulse(0.22, 50, 0.28);
    };

    beat();
    this.heartbeatTimer = setInterval(beat, Math.round(60000 / bpm));
  }

  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  /**
   * Drop all continuous ambience abruptly to create terrifying dead air before a scare
   */
  dropToDeadSilence(durationSec = 1.1) {
    if (!this.ctx || this.muted) return;
    this._ramp(this.sereneGain.gain, 0.0001, 0.12);
    this._ramp(this.rainGain.gain, 0.0001, 0.12);
    this._ramp(this.dreadGain.gain, 0.0001, 0.12);
    this._ramp(this.roomToneGain.gain, 0.0001, 0.12);
    if (durationSec > 0) {
      setTimeout(() => this.updateDread(this.dread), durationSec * 1000);
    }
  }

  /**
   * Short sharp micro-jumpscare stinger (slider trap / peripheral shock)
   */
  playMicroScare() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // 1. Sub-bass slam
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.45);
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.95, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    sub.connect(subGain); subGain.connect(this.masterGain);
    sub.start(now); sub.stop(now + 0.58);

    // 2. Dissonant metallic screech cluster
    [587.3, 622.25, 1244.5, 1318.5].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.92, now + 0.35);
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 500;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(hp); hp.connect(g); g.connect(this.masterGain);
      osc.start(now); osc.stop(now + 0.45);
    });

    // 3. Harsh camera-flash / static slap
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.95, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    noise.connect(ng); ng.connect(this.masterGain);
    noise.start(now, 0, 0.26);
  }

  /**
   * FULL HORROR GAME MASTER JUMPSCARE STINGER
   * Layered waveshaper screech + brass/string cluster + sub-shockwave + VHS static tail
   */
  playMasterJumpscare() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Waveshaper for brutal analog distortion
    const shaper = this.ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = (i * 2) / 1024 - 1;
      curve[i] = Math.tanh(x * 8.5);
    }
    shaper.curve = curve;

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1.0, now);
    bus.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
    shaper.connect(bus);
    bus.connect(this.masterGain);

    // 1. Violently dissonant horror chord (minor seconds & tritones)
    const freqs = [92.5, 98.0, 277.18, 293.66, 622.25, 659.25, 1396.9, 1479.9];
    freqs.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(f * 1.06, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.82, now + 1.35);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(i < 2 ? 0.42 : 0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.38);

      osc.connect(g);
      g.connect(shaper);
      osc.start(now);
      osc.stop(now + 1.45);
    });

    // 2. Massive sub-bass impact drop
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + 0.9);
    const subG = this.ctx.createGain();
    subG.gain.setValueAtTime(1.2, now);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
    sub.connect(subG);
    subG.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 1.3);

    // 3. Piercing static shriek burst + VHS static tail
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.exponentialRampToValueAtTime(750, now + 1.4);
    bp.Q.value = 1.4;

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(1.1, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(shaper);
    noise.start(now, 0, 1.5);
  }

  /**
   * Static television / VHS signal loss burst
   */
  playStaticBurst(duration = 1.3) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1200;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(hp); hp.connect(g); g.connect(this.masterGain);
    src.start(now, 0, duration + 0.05);
  }

  /**
   * Play individual soundscape preview sample for the interactive sound cards
   */
  playSoundscapeCard(cardId, onHorrorCue) {
    if (!this.ctx) this.init();
    if (this.muted) return;
    if (this.activeSampleStop) {
      this.activeSampleStop();
      this.activeSampleStop = null;
    }

    const now = this.ctx.currentTime;
    const timers = [];
    const nodes = [];

    const cleanup = () => {
      timers.forEach((t) => clearTimeout(t));
      nodes.forEach((n) => {
        try { n.stop(); } catch (_) {}
        try { n.disconnect(); } catch (_) {}
      });
    };
    this.activeSampleStop = cleanup;

    if (cardId === 'rain') {
      // Genuine soothing rain + warm harmonic chime
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.26, now + 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);
      src.connect(lp); lp.connect(g); g.connect(this.masterGain);
      src.start(now); src.stop(now + 4.6);
      nodes.push(src);
    } else if (cardId === 'ocean') {
      // Deep hypnotic ocean swell
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(220, now);
      lp.frequency.linearRampToValueAtTime(640, now + 2.0);
      lp.frequency.linearRampToValueAtTime(180, now + 4.4);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 1.5);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);
      src.connect(lp); lp.connect(g); g.connect(this.masterGain);
      src.start(now); src.stop(now + 4.6);
      nodes.push(src);
    } else if (cardId === 'hearth') {
      // Starts as cozy warmth... then cuts dead and plays 3 realistic knocks on the door!
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 480; bp.Q.value = 0.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.4);
      g.gain.setValueAtTime(0.22, now + 1.6);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.75);
      src.connect(bp); bp.connect(g); g.connect(this.masterGain);
      src.start(now); src.stop(now + 1.85);
      nodes.push(src);

      timers.push(setTimeout(() => {
        this.playKnocks(-0.72);
        if (onHorrorCue) onHorrorCue('knocks');
      }, 2100));
    } else if (cardId === 'silence') {
      // Pressurized silence, then a hyper-realistic whispered breath right behind the right ear!
      this.dropToDeadSilence(3.4);
      timers.push(setTimeout(() => {
        this.playBreath(0.85, 0.72);
        if (onHorrorCue) onHorrorCue('breath');
      }, 1050));
    }
  }
}

window.StillnessAudio = StillnessAudio;
