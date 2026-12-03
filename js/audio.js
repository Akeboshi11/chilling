/**
 * STILLNESS® — Master-Grade Procedural Web Audio Horror Engine (v2)
 * Adds iconic Asian & Psychological Horror sound design:
 *  - Ju-On / Grudge guttural throat death-rattle ("krrr-krrr-krrr")
 *  - Wet sickening neck/bone snap ("CRK-CRK") for Bongcheon-Dong head-snap scares
 *  - Close-mic binaural stereo whispering & frantic breathing
 *  - Autonomous ghost keyboard typing clicks
 *  - Realistic wooden door knocks, metallic latch + creaking wood, breaker cut
 *  - Multi-stage Banshee / Distorted Vocal Formant Shriek + Infrasound Shockwave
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

    this.sereneGain = null;
    this.dreadGain = null;
    this.roomToneGain = null;
    this.rainGain = null;
    this.tinnitusGain = null;
    this.subOsc1 = null;
    this.subOsc2 = null;
    this.dreadFilter = null;
    this.noiseBuffer = null;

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

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -10;
    this.compressor.knee.value = 14;
    this.compressor.ratio.value = 12;
    this.compressor.attack.value = 0.002;
    this.compressor.release.value = 0.18;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.ctx.destination);

    this.noiseBuffer = this._createNoiseBuffer(4);
    this.reverbNode = this._createReverbImpulse(2.8, 2.5);

    const revSend = this.ctx.createGain();
    revSend.gain.value = 0.32;
    this.reverbNode.connect(revSend);
    revSend.connect(this.masterGain);

    this._setupContinuousBeds();

    this.enabled = true;
    this.muted = false;
    this._ramp(this.masterGain.gain, 0.92, 1.2);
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
      this._ramp(this.masterGain.gain, 0.0001, 0.3);
      this.stopHeartbeat();
    } else {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this._ramp(this.masterGain.gain, 0.92, 0.4);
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
    // 1. Warm Serene Luxury Pad (fades out as dread rises)
    this.sereneGain = this.ctx.createGain();
    this.sereneGain.gain.value = 0.16;

    const sereneFilter = this.ctx.createBiquadFilter();
    sereneFilter.type = 'lowpass';
    sereneFilter.frequency.value = 500;

    [110.0, 164.81, 220.0, 246.94].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.value = idx === 0 ? 0.34 : 0.14;
      osc.connect(g); g.connect(sereneFilter);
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
    rainFilter.frequency.value = 920;
    rainFilter.Q.value = 0.5;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.075;
    rainSource.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    rainSource.start();

    // 3. Oppressive Infrasound Dread Drone (binaural beating sub-oscillators)
    this.dreadGain = this.ctx.createGain();
    this.dreadGain.gain.value = 0.0001;
    this.dreadFilter = this.ctx.createBiquadFilter();
    this.dreadFilter.type = 'lowpass';
    this.dreadFilter.frequency.value = 105;

    this.subOsc1 = this.ctx.createOscillator();
    this.subOsc1.type = 'sawtooth';
    this.subOsc1.frequency.value = 37.5;

    this.subOsc2 = this.ctx.createOscillator();
    this.subOsc2.type = 'sine';
    this.subOsc2.frequency.value = 41.2; // 3.7Hz physical unease beat

    const subOsc3 = this.ctx.createOscillator();
    subOsc3.type = 'triangle';
    subOsc3.frequency.value = 55.0; // Low dissonant A1

    const g1 = this.ctx.createGain(); g1.gain.value = 0.32;
    const g2 = this.ctx.createGain(); g2.gain.value = 0.48;
    const g3 = this.ctx.createGain(); g3.gain.value = 0.16;

    this.subOsc1.connect(g1); g1.connect(this.dreadFilter);
    this.subOsc2.connect(g2); g2.connect(this.dreadFilter);
    subOsc3.connect(g3); g3.connect(this.dreadFilter);
    this.dreadFilter.connect(this.dreadGain);
    this.dreadGain.connect(this.masterGain);

    this.subOsc1.start();
    this.subOsc2.start();
    subOsc3.start();

    // 4. Cold 3AM Apartment Room Tone
    const roomSource = this.ctx.createBufferSource();
    roomSource.buffer = this.noiseBuffer;
    roomSource.loop = true;
    const roomFilter = this.ctx.createBiquadFilter();
    roomFilter.type = 'bandpass';
    roomFilter.frequency.value = 250;
    roomFilter.Q.value = 2.6;
    this.roomToneGain = this.ctx.createGain();
    this.roomToneGain.gain.value = 0.0001;
    roomSource.connect(roomFilter);
    roomFilter.connect(this.roomToneGain);
    this.roomToneGain.connect(this.masterGain);
    roomSource.start();

    // 5. Barely audible high-pitched dread tinnitus ring (starts past dread 0.65)
    const tinOsc = this.ctx.createOscillator();
    tinOsc.type = 'sine';
    tinOsc.frequency.value = 6420;
    this.tinnitusGain = this.ctx.createGain();
    this.tinnitusGain.gain.value = 0.0001;
    tinOsc.connect(this.tinnitusGain);
    this.tinnitusGain.connect(this.masterGain);
    tinOsc.start();
  }

  updateDread(level) {
    this.dread = Math.max(0, Math.min(1, level));
    if (!this.ctx || this.muted) return;

    const sereneTarget = Math.max(0.0001, 0.16 * (1 - Math.min(1, this.dread * 1.7)));
    const rainTarget = Math.max(0.0001, 0.075 * (1 - Math.min(1, this.dread * 1.5)));
    this._ramp(this.sereneGain.gain, sereneTarget, 1.0);
    this._ramp(this.rainGain.gain, rainTarget, 1.0);

    const dreadTarget = this.dread < 0.14 ? 0.0001 : Math.pow(this.dread, 1.3) * 0.48;
    const roomTarget = this.dread < 0.18 ? 0.0001 : this.dread * 0.26;
    const tinTarget = this.dread < 0.68 ? 0.0001 : (this.dread - 0.68) * 0.032;

    this._ramp(this.dreadGain.gain, dreadTarget, 1.1);
    this._ramp(this.roomToneGain.gain, roomTarget, 1.1);
    this._ramp(this.tinnitusGain.gain, tinTarget, 1.6);

    const now = this.ctx.currentTime;
    this.subOsc1.frequency.setTargetAtTime(37.5 - this.dread * 7.5, now, 0.7);
    this.dreadFilter.frequency.setTargetAtTime(95 + this.dread * 260, now, 0.7);
  }

  playSoftTick() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.dread > 0.45 ? 210 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.035);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(gain); gain.connect(this.masterGain);
    osc.start(now); osc.stop(now + 0.05);
  }

  /**
   * Autonomous ghost keystroke click (for Form Hijack terror!)
   */
  playKeyClack() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800 + Math.random() * 900;
    bp.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    src.connect(bp); bp.connect(g); g.connect(this.masterGain);
    src.start(now, Math.random(), 0.03);
  }

  /**
   * JU-ON / THE GRUDGE GUTTURAL THROAT DEATH RATTLE ("krrrr-krrrr-krrrr")
   * Synthesized via irregular 14-21Hz vocal-cord pulse train through dark throat formants
   */
  playDeathRattle(durationSec = 1.6, pan = 0.45) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const pulseOsc = this.ctx.createOscillator();
    pulseOsc.type = 'sawtooth';
    pulseOsc.frequency.setValueAtTime(16.5, now);
    pulseOsc.frequency.linearRampToValueAtTime(21.0, now + durationSec * 0.45);
    pulseOsc.frequency.linearRampToValueAtTime(13.0, now + durationSec);

    // Dual human throat-cavity resonant formants (low guttural 'aah' rattle)
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 430;
    f1.Q.value = 6.5;

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 1080;
    f2.Q.value = 8.0;

    // Slight rasp noise blended into throat pulse
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const nGain = this.ctx.createGain();
    nGain.gain.value = 0.22;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.75, now + 0.16);
    env.gain.setValueAtTime(0.68, now + durationSec * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    pulseOsc.connect(f1);
    pulseOsc.connect(f2);
    noise.connect(nGain);
    nGain.connect(f1);
    f1.connect(env);
    f2.connect(env);

    if (panner) {
      panner.pan.value = pan;
      env.connect(panner);
      panner.connect(this.masterGain);
      panner.connect(this.reverbNode);
    } else {
      env.connect(this.masterGain);
      env.connect(this.reverbNode);
    }

    pulseOsc.start(now);
    pulseOsc.stop(now + durationSec + 0.05);
    noise.start(now, Math.random(), durationSec + 0.05);
  }

  /**
   * BONGCHEON-DONG SICKENING NECK / BONE SNAP ("CRK-CRK-CRK!")
   */
  playNeckCrack() {
    if (!this.ctx || this.muted) return;
    const offsets = [0, 0.075, 0.145];
    offsets.forEach((off, idx) => {
      const t = this.ctx.currentTime + off;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450 - idx * 240, t);
      bp.Q.value = 4.5;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(1.1, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);

      // Dry bone thud underneath
      const thud = this.ctx.createOscillator();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(240 - idx * 35, t);
      thud.frequency.exponentialRampToValueAtTime(55, t + 0.055);
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0.65, t);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

      src.connect(bp); bp.connect(g); g.connect(this.masterGain);
      thud.connect(tg); tg.connect(this.masterGain);

      src.start(t, Math.random(), 0.06);
      thud.start(t); thud.stop(t + 0.07);
    });
  }

  /**
   * Realistic 3 slow knocks on a hollow wooden door, stereo-panned
   */
  playKnocks(pan = -0.68) {
    if (!this.ctx || this.muted) return;
    [0, 0.56, 1.18].forEach((offset, idx) => {
      const start = this.ctx.currentTime + offset;
      const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      const dest = panner || this.masterGain;
      if (panner) {
        panner.pan.value = Math.max(-1, Math.min(1, pan + idx * 0.08));
        panner.connect(this.masterGain);
        panner.connect(this.reverbNode);
      }

      const body = this.ctx.createOscillator();
      body.type = 'triangle';
      body.frequency.setValueAtTime(165 - idx * 6, start);
      body.frequency.exponentialRampToValueAtTime(62, start + 0.09);
      const bodyGain = this.ctx.createGain();
      bodyGain.gain.setValueAtTime(0.62, start);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const nFilter = this.ctx.createBiquadFilter();
      nFilter.type = 'bandpass';
      nFilter.frequency.value = 540;
      nFilter.Q.value = 3.2;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.72, start);
      nGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);

      body.connect(bodyGain); bodyGain.connect(dest);
      noise.connect(nFilter); nFilter.connect(nGain); nGain.connect(dest);
      body.start(start); body.stop(start + 0.14);
      noise.start(start, Math.random() * 1.5, 0.06);
    });
  }

  playBreath(pan = 0.78, intensity = 0.65) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const duration = 2.0;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(700, now);
    f1.frequency.linearRampToValueAtTime(460, now + duration);
    f1.Q.value = 4.2;

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(2050, now);
    f2.frequency.linearRampToValueAtTime(1350, now + duration);
    f2.Q.value = 5.5;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(intensity, now + 0.34);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    src.connect(f1); src.connect(f2);
    f1.connect(env); f2.connect(env);

    if (panner) {
      panner.pan.value = pan;
      env.connect(panner);
      panner.connect(this.masterGain);
    } else {
      env.connect(this.masterGain);
    }

    src.start(now, Math.random(), duration + 0.1);
  }

  playDoorCreak() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const click = this.ctx.createOscillator();
    click.type = 'square';
    click.frequency.setValueAtTime(1400, now);
    click.frequency.exponentialRampToValueAtTime(240, now + 0.03);
    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.22, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    click.connect(clickGain); clickGain.connect(this.masterGain);
    click.start(now); click.stop(now + 0.05);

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
    gain.gain.linearRampToValueAtTime(0.18, creakStart + 0.22);
    gain.gain.linearRampToValueAtTime(0.10, creakStart + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, creakStart + 1.75);

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    osc.connect(formant); formant.connect(gain);
    if (panner) {
      panner.pan.value = 0.55;
      gain.connect(panner); panner.connect(this.masterGain);
    } else {
      gain.connect(this.masterGain);
    }
    osc.start(creakStart); osc.stop(creakStart + 1.8);
  }

  playPowerCut() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const whine = this.ctx.createOscillator();
    whine.type = 'sawtooth';
    whine.frequency.setValueAtTime(190, now);
    whine.frequency.exponentialRampToValueAtTime(24, now + 0.95);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(540, now);
    lp.frequency.exponentialRampToValueAtTime(65, now + 0.95);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
    whine.connect(lp); lp.connect(gain); gain.connect(this.masterGain);
    whine.start(now); whine.stop(now + 1.05);
  }

  playLightSwitch(withFlickerBuzz = true) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 2100; bp.Q.value = 2.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.85, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    src.connect(bp); bp.connect(g); g.connect(this.masterGain);
    src.start(now, 0, 0.04);

    if (!withFlickerBuzz) return;

    const buzz = this.ctx.createOscillator();
    buzz.type = 'sawtooth';
    buzz.frequency.value = 100;
    const buzzFilter = this.ctx.createBiquadFilter();
    buzzFilter.type = 'bandpass'; buzzFilter.frequency.value = 320; buzzFilter.Q.value = 3;
    const buzzGain = this.ctx.createGain();
    buzzGain.gain.setValueAtTime(0.0001, now);
    buzzGain.gain.setValueAtTime(0.22, now + 0.05);
    buzzGain.gain.setValueAtTime(0.0001, now + 0.14);
    buzzGain.gain.setValueAtTime(0.26, now + 0.21);
    buzzGain.gain.setValueAtTime(0.0001, now + 0.28);
    buzzGain.gain.setValueAtTime(0.18, now + 0.36);
    buzzGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.88);

    buzz.connect(buzzFilter); buzzFilter.connect(buzzGain); buzzGain.connect(this.masterGain);
    buzz.start(now); buzz.stop(now + 0.92);
  }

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
        osc.frequency.exponentialRampToValueAtTime(26, now + offset + 0.14);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vol, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);
        osc.connect(g); g.connect(this.masterGain);
        osc.start(now + offset); osc.stop(now + offset + 0.18);
      };
      pulse(0, 64, 0.48);
      pulse(0.21, 50, 0.32);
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

  dropToDeadSilence(durationSec = 1.1) {
    if (!this.ctx || this.muted) return;
    this._ramp(this.sereneGain.gain, 0.0001, 0.08);
    this._ramp(this.rainGain.gain, 0.0001, 0.08);
    this._ramp(this.dreadGain.gain, 0.0001, 0.08);
    this._ramp(this.roomToneGain.gain, 0.0001, 0.08);
    this._ramp(this.tinnitusGain.gain, 0.0001, 0.08);
    if (durationSec > 0) {
      setTimeout(() => this.updateDread(this.dread), durationSec * 1000);
    }
  }

  /**
   * Sharp micro-jumpscare stinger with sudden metallic violin scrape + neck crack
   */
  playMicroScare() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    this.playNeckCrack();

    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + 0.5);
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(1.05, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    sub.connect(subGain); subGain.connect(this.masterGain);
    sub.start(now); sub.stop(now + 0.65);

    [622.25, 659.25, 1318.5, 1396.9, 2637.0].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.90, now + 0.38);
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 600;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      osc.connect(hp); hp.connect(g); g.connect(this.masterGain);
      osc.start(now); osc.stop(now + 0.52);
    });

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(1.05, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    noise.connect(ng); ng.connect(this.masterGain);
    noise.start(now, 0, 0.3);
  }

  /**
   * FULL HORROR GAME MASTER JUMPSCARE — BANSHEE VOCAL SHRIEK + WATERPHONE + SUB-BASS SLAM
   */
  playMasterJumpscare() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const shaper = this.ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = (i * 2) / 1024 - 1;
      curve[i] = Math.tanh(x * 11.0);
    }
    shaper.curve = curve;

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1.15, now);
    bus.gain.exponentialRampToValueAtTime(0.0001, now + 1.75);
    shaper.connect(bus);
    bus.connect(this.masterGain);
    bus.connect(this.reverbNode);

    // 1. Human screaming banshee vocal-formant shriek (sweeping F1/F2 scream formants!)
    const screamOsc1 = this.ctx.createOscillator();
    screamOsc1.type = 'sawtooth';
    screamOsc1.frequency.setValueAtTime(740, now);
    screamOsc1.frequency.exponentialRampToValueAtTime(1180, now + 0.22);
    screamOsc1.frequency.exponentialRampToValueAtTime(520, now + 1.55);

    const screamOsc2 = this.ctx.createOscillator();
    screamOsc2.type = 'sawtooth';
    screamOsc2.frequency.setValueAtTime(784, now); // harsh minor second clash
    screamOsc2.frequency.exponentialRampToValueAtTime(1245, now + 0.25);
    screamOsc2.frequency.exponentialRampToValueAtTime(495, now + 1.55);

    // Vibrato LFO for raw animalistic terror wobble
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 34;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain);
    lfoGain.connect(screamOsc1.frequency);
    lfoGain.connect(screamOsc2.frequency);
    lfo.start(now); lfo.stop(now + 1.65);

    const vocalFormant = this.ctx.createBiquadFilter();
    vocalFormant.type = 'bandpass';
    vocalFormant.frequency.setValueAtTime(1650, now);
    vocalFormant.frequency.linearRampToValueAtTime(2550, now + 0.3);
    vocalFormant.frequency.linearRampToValueAtTime(1100, now + 1.5);
    vocalFormant.Q.value = 3.2;

    const screamGain = this.ctx.createGain();
    screamGain.gain.setValueAtTime(0.55, now);
    screamGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    screamOsc1.connect(vocalFormant);
    screamOsc2.connect(vocalFormant);
    vocalFormant.connect(screamGain);
    screamGain.connect(shaper);
    screamOsc1.start(now); screamOsc1.stop(now + 1.65);
    screamOsc2.start(now); screamOsc2.stop(now + 1.65);

    // 2. Dissonant brass/waterphone horror cluster
    [92.5, 98.0, 277.18, 293.66, 1396.9, 1479.9, 2793.8].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(f * 1.08, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.78, now + 1.48);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(i < 2 ? 0.44 : 0.22, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
      osc.connect(g); g.connect(shaper);
      osc.start(now); osc.stop(now + 1.55);
    });

    // 3. Chest-rattling sub-bass slam
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(155, now);
    sub.frequency.exponentialRampToValueAtTime(20, now + 1.0);
    const subG = this.ctx.createGain();
    subG.gain.setValueAtTime(1.3, now);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
    sub.connect(subG); subG.connect(this.masterGain);
    sub.start(now); sub.stop(now + 1.4);

    // 4. Harsh white-noise transient explosion
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, now);
    bp.frequency.exponentialRampToValueAtTime(680, now + 1.5);
    bp.Q.value = 1.2;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(1.2, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
    noise.connect(bp); bp.connect(ng); ng.connect(shaper);
    noise.start(now, 0, 1.6);
  }

  playStaticBurst(duration = 1.3) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 1150;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(hp); hp.connect(g); g.connect(this.masterGain);
    src.start(now, 0, duration + 0.05);
  }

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
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer; src.loop = true;
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.26, now + 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);
      src.connect(lp); lp.connect(g); g.connect(this.masterGain);
      src.start(now); src.stop(now + 4.6);
      nodes.push(src);
    } else if (cardId === 'ocean') {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer; src.loop = true;
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass';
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
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer; src.loop = true;
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 480; bp.Q.value = 0.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.4);
      g.gain.setValueAtTime(0.22, now + 1.5);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
      src.connect(bp); bp.connect(g); g.connect(this.masterGain);
      src.start(now); src.stop(now + 1.75);
      nodes.push(src);

      timers.push(setTimeout(() => {
        this.playKnocks(-0.76);
        if (onHorrorCue) onHorrorCue('knocks');
      }, 1950));
    } else if (cardId === 'silence') {
      this.dropToDeadSilence(3.8);
      timers.push(setTimeout(() => {
        this.playDeathRattle(1.65, 0.82);
        setTimeout(() => this.playBreath(0.88, 0.78), 750);
        if (onHorrorCue) onHorrorCue('breath');
      }, 950));
    }
  }
}

window.StillnessAudio = StillnessAudio;
