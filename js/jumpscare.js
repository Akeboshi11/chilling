/**
 * STILLNESS® — Horror Jumpscare & Glitch Choreography Controller
 * Delivers genuine horror-game impact:
 *  1. Subliminal 120-180ms Micro-Jumpscares (camera flash + entity close-up + screen jolt)
 *  2. Peripheral Shadow Darting across screen edges
 *  3. Full-Screen Master Jumpscare (rapid strobe frames, chromatic split, lunge zoom, violent shake, signal loss)
 * Respects "gentleMode" (仅氛围/减弱突脸) toggle when enabled by the user.
 */

class StillnessJumpscare {
  constructor(audio) {
    this.audio = audio;
    this.gentleMode = false;
    this.isPlaying = false;
    this.scareCount = 0;

    this.overlay = document.getElementById('jumpscare-overlay');
    this.imgMain = document.getElementById('jumpscare-img-main');
    this.imgRed = document.getElementById('jumpscare-img-red');
    this.imgCyan = document.getElementById('jumpscare-img-cyan');
    this.flashLayer = document.getElementById('jumpscare-flash');
    this.staticLayer = document.getElementById('signal-loss-overlay');
    this.aftermathLayer = document.getElementById('aftermath-overlay');
  }

  setGentleMode(enabled) {
    this.gentleMode = enabled;
  }

  /**
   * Subtle peripheral shadow/flicker across the viewport (unsettling, non-loud)
   */
  triggerFlicker(intensity = 1) {
    document.body.classList.add('screen-flicker');
    setTimeout(() => {
      document.body.classList.remove('screen-flicker');
    }, 240 * intensity);
  }

  /**
   * Micro-Jumpscare #1 (e.g., Night-Vision Slider Trap)
   * Quick 220ms flash of the entity + harsh shutter slap + violent micro-shake
   */
  triggerMicroScare(onComplete) {
    if (this.isPlaying) return;
    this.scareCount++;

    if (this.gentleMode) {
      this.triggerFlicker(1.4);
      this.audio.playDoorCreak();
      if (onComplete) setTimeout(onComplete, 420);
      return;
    }

    this.isPlaying = true;
    this.audio.playMicroScare();

    this.overlay.classList.add('active', 'micro-mode');
    document.body.classList.add('violent-shake');

    // Quick harsh camera flash frame then entity close-up
    this.flashLayer.style.opacity = '0.85';
    setTimeout(() => {
      this.flashLayer.style.opacity = '0';
      this.imgMain.style.transform = 'scale(1.18) translate(-1%, -3%)';
    }, 45);

    setTimeout(() => {
      this.imgMain.style.filter = 'contrast(1.9) brightness(1.15) grayscale(0.45)';
      this.imgRed.style.transform = 'scale(1.22) translate(14px, -6px)';
      this.imgCyan.style.transform = 'scale(1.22) translate(-14px, 6px)';
    }, 105);

    setTimeout(() => {
      this.overlay.classList.remove('active', 'micro-mode');
      document.body.classList.remove('violent-shake');
      this.imgMain.style.transform = '';
      this.imgMain.style.filter = '';
      this.imgRed.style.transform = '';
      this.imgCyan.style.transform = '';
      this.isPlaying = false;
      if (onComplete) onComplete();
    }, 290);
  }

  /**
   * FULL-SCREEN HORROR GAME CLIMAX JUMPSCARE
   * Sequence:
   *  - 340ms terrifying dead silence freeze
   *  - 1380ms violent full-screen entity lunge with 45ms strobe frames, negative inversion pulses, RGB split, shake
   *  - 1550ms analog NO SIGNAL VHS static blackout
   *  - Calm chilling aftermath telemetry modal
   */
  triggerMasterJumpscare(stats, onAftermathShown) {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.scareCount++;

    if (this.gentleMode) {
      // Atmospheric non-strobe climax for reduced-scare mode
      this.audio.playBreath(0, 0.85);
      this.staticLayer.classList.add('active');
      this.audio.playStaticBurst(1.1);
      setTimeout(() => {
        this.staticLayer.classList.remove('active');
        this.isPlaying = false;
        this.showAftermath(stats);
        if (onAftermathShown) onAftermathShown();
      }, 1300);
      return;
    }

    // Step 1: Drop to chilling dead silence for 340ms (the classic horror game beat)
    this.audio.dropToDeadSilence(0);
    this.audio.stopHeartbeat();

    setTimeout(() => {
      // Step 2: VIOLENT LUNGE + STROBE + SCREECH
      this.audio.playMasterJumpscare();
      this.overlay.classList.add('active', 'master-mode');
      document.body.classList.add('violent-shake');

      let tick = 0;
      const strobeInterval = setInterval(() => {
        tick++;
        const scale = 0.94 + Math.min(0.46, tick * 0.022);
        const rx = (Math.random() - 0.5) * 44;
        const ry = (Math.random() - 0.5) * 34;
        const rot = (Math.random() - 0.5) * 7.5;

        this.imgMain.style.transform = `scale(${scale.toFixed(3)}) translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
        this.imgRed.style.transform = `scale(${(scale + 0.03).toFixed(3)}) translate(${(rx + 18).toFixed(1)}px, ${(ry - 8).toFixed(1)}px)`;
        this.imgCyan.style.transform = `scale(${(scale + 0.03).toFixed(3)}) translate(${(rx - 18).toFixed(1)}px, ${(ry + 8).toFixed(1)}px)`;

        // Harsh photographic flash / brief inverted flash frames
        if (tick === 1 || tick === 7 || tick === 16) {
          this.flashLayer.style.opacity = '0.92';
        } else {
          this.flashLayer.style.opacity = '0';
        }

        if (tick % 6 === 0) {
          this.imgMain.style.filter = 'invert(0.92) contrast(2.2) grayscale(0.8)';
        } else if (tick % 3 === 0) {
          this.imgMain.style.filter = 'contrast(2.15) brightness(1.18) saturate(0.4)';
        } else {
          this.imgMain.style.filter = 'contrast(1.65) brightness(0.96) saturate(0.55)';
        }
      }, 44);

      // Step 3: Abrupt cut to VHS NO SIGNAL static blackout
      setTimeout(() => {
        clearInterval(strobeInterval);
        this.overlay.classList.remove('active', 'master-mode');
        document.body.classList.remove('violent-shake');
        this.flashLayer.style.opacity = '0';
        this.imgMain.style.transform = '';
        this.imgMain.style.filter = '';
        this.imgRed.style.transform = '';
        this.imgCyan.style.transform = '';

        this.staticLayer.classList.add('active');
        this.audio.playStaticBurst(1.45);

        // Step 4: Fade into calm, chilling recovery / aftermath summary
        setTimeout(() => {
          this.staticLayer.classList.remove('active');
          this.isPlaying = false;
          this.showAftermath(stats);
          if (onAftermathShown) onAftermathShown();
        }, 1600);
      }, 1340);
    }, 340);
  }

  showAftermath(stats) {
    if (!this.aftermathLayer) return;
    const durEl = document.getElementById('aftermath-duration');
    const clicksEl = document.getElementById('aftermath-interactions');
    const timeEl = document.getElementById('aftermath-clock');
    if (durEl && stats) durEl.textContent = stats.duration || '01:12';
    if (clicksEl && stats) clicksEl.textContent = `${stats.interactions || 6} 次深度触发`;
    if (timeEl) {
      const now = new Date();
      timeEl.textContent = now.toTimeString().slice(0, 8);
    }
    this.aftermathLayer.classList.add('active');
  }

  hideAftermath() {
    if (this.aftermathLayer) {
      this.aftermathLayer.classList.remove('active');
    }
  }
}

window.StillnessJumpscare = StillnessJumpscare;
