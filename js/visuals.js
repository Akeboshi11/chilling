/**
 * STILLNESS® — Atmospheric Canvas & Biometric Oscilloscope Engine
 * 1. Real-time film grain / analog night-vision noise overlay (scales with dread)
 * 2. Live biometric breathing oscilloscope that quietly reveals a 2nd phantom breather
 * 3. Smooth cursor-tracked flashlight spotlight mask in darkness mode
 */

class StillnessVisuals {
  constructor() {
    this.dread = 0;
    this.sensitivity = 28; // 0..100 slider value
    this.phantomPulse = 0;
    this.flashlightActive = false;

    this.mouseX = window.innerWidth * 0.5;
    this.mouseY = window.innerHeight * 0.5;
    this.smoothX = this.mouseX;
    this.smoothY = this.mouseY;

    this.grainCanvas = document.getElementById('grain-canvas');
    this.grainCtx = this.grainCanvas ? this.grainCanvas.getContext('2d') : null;

    this.waveCanvas = document.getElementById('breath-canvas');
    this.waveCtx = this.waveCanvas ? this.waveCanvas.getContext('2d') : null;

    this.flashlightEl = document.getElementById('flashlight-overlay');

    this._phase = 0;
    this._frameCount = 0;
    this._setupResize();
    this._setupMouse();
    this._loop();
  }

  _setupResize() {
    const resize = () => {
      if (this.grainCanvas) {
        // Quarter-res noise buffer scaled up for authentic analog 35mm / IR grain
        this.grainCanvas.width = Math.max(240, Math.floor(window.innerWidth / 3));
        this.grainCanvas.height = Math.max(160, Math.floor(window.innerHeight / 3));
      }
      if (this.waveCanvas) {
        const rect = this.waveCanvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.waveCanvas.width = Math.max(300, Math.floor(rect.width * dpr));
        this.waveCanvas.height = Math.max(140, Math.floor(170 * dpr));
      }
    };
    window.addEventListener('resize', resize);
    resize();
  }

  _setupMouse() {
    const updatePos = (x, y) => {
      this.mouseX = x;
      this.mouseY = y;
      document.documentElement.style.setProperty('--mx', `${x}px`);
      document.documentElement.style.setProperty('--my', `${y}px`);
    };

    window.addEventListener('mousemove', (e) => {
      updatePos(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        updatePos(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
  }

  setDread(level) {
    this.dread = Math.max(0, Math.min(1, level));
  }

  setSensitivity(val) {
    this.sensitivity = val;
  }

  triggerPhantomWave() {
    this.phantomPulse = 1.0;
  }

  setFlashlight(active) {
    this.flashlightActive = active;
    document.body.classList.toggle('flashlight-mode', active);
    if (this.flashlightEl) {
      this.flashlightEl.setAttribute('aria-hidden', active ? 'false' : 'true');
    }
  }

  _drawGrain() {
    if (!this.grainCtx || !this.grainCanvas) return;
    // Skip grain drawing when totally pristine
    if (this.dread < 0.08 && !this.flashlightActive) {
      this.grainCanvas.style.opacity = '0';
      return;
    }

    const opacity = this.flashlightActive
      ? 0.19
      : Math.min(0.22, (this.dread - 0.08) * 0.24);
    this.grainCanvas.style.opacity = opacity.toFixed(3);

    // Update at ~20fps for authentic cinema/CCTV cadence
    if (this._frameCount % 3 !== 0) return;

    const w = this.grainCanvas.width;
    const h = this.grainCanvas.height;
    const img = this.grainCtx.createImageData(w, h);
    const data = img.data;
    const len = data.length;

    for (let i = 0; i < len; i += 4) {
      const v = (Math.random() * 255) | 0;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    this.grainCtx.putImageData(img, 0, 0);
  }

  _drawBreathOscilloscope() {
    if (!this.waveCtx || !this.waveCanvas) return;
    const ctx = this.waveCtx;
    const w = this.waveCanvas.width;
    const h = this.waveCanvas.height;
    const midY = h * 0.52;

    ctx.clearRect(0, 0, w, h);

    // Subtle clinical grid lines
    const gridAlpha = 0.08 + this.dread * 0.08;
    ctx.strokeStyle = this.dread > 0.45
      ? `rgba(180, 195, 190, ${gridAlpha})`
      : `rgba(42, 38, 34, ${gridAlpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < 4; i++) {
      const y = (h / 4) * i;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Primary sleeper breathing wave (calm, regular)
    const primaryColor = this.dread > 0.55 ? 'rgba(210, 215, 210, 0.72)' : 'rgba(138, 114, 86, 0.85)';
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x < w; x += 2) {
      const t = (x / w) * Math.PI * 4.5 + this._phase;
      const amp = h * 0.16 * (0.75 + this.sensitivity * 0.004);
      const jitter = this.dread > 0.6 ? (Math.random() - 0.5) * this.dread * 4 : 0;
      const y = midY + Math.sin(t) * amp + Math.sin(t * 2.0) * (amp * 0.18) + jitter;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Secondary PHANTOM breathing wave (slower, heavier, unsettling crimson/cold-green)
    // Appears when sensitivity slider > 52 OR dread > 0.35 OR phantomPulse active
    const sensFactor = Math.max(0, (this.sensitivity - 50) / 50);
    const dreadFactor = Math.max(0, (this.dread - 0.32) / 0.68);
    const phantomAlpha = Math.min(0.92, Math.max(sensFactor * 0.88, dreadFactor * 0.85, this.phantomPulse));

    if (phantomAlpha > 0.04) {
      ctx.strokeStyle = `rgba(176, 36, 36, ${phantomAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 0; x < w; x += 2) {
        // Slower, deeper, out-of-phase breathing + slight irregular tremor
        const t = (x / w) * Math.PI * 2.7 - this._phase * 0.62;
        const amp = h * 0.25 * (0.6 + phantomAlpha * 0.5);
        const tremor = Math.sin(x * 0.12 + this._phase * 9) * (2.5 * phantomAlpha);
        const y = midY + Math.sin(t) * amp + tremor;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    if (this.phantomPulse > 0) {
      this.phantomPulse = Math.max(0, this.phantomPulse - 0.006);
    }
  }

  _updateFlashlight() {
    if (!this.flashlightActive || !this.flashlightEl) return;
    // Slight organic hand-held inertia + subtle micro-tremor
    this.smoothX += (this.mouseX - this.smoothX) * 0.16;
    this.smoothY += (this.mouseY - this.smoothY) * 0.16;
    const tremorX = (Math.random() - 0.5) * (1.2 + this.dread * 2.5);
    const tremorY = (Math.random() - 0.5) * (1.2 + this.dread * 2.5);
    this.flashlightEl.style.setProperty('--fx', `${(this.smoothX + tremorX).toFixed(1)}px`);
    this.flashlightEl.style.setProperty('--fy', `${(this.smoothY + tremorY).toFixed(1)}px`);
  }

  _loop() {
    this._frameCount++;
    this._phase += 0.028 + this.dread * 0.014;
    this._drawGrain();
    this._drawBreathOscilloscope();
    this._updateFlashlight();
    requestAnimationFrame(() => this._loop());
  }
}

window.StillnessVisuals = StillnessVisuals;
