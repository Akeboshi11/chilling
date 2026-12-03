/**
 * STILLNESS® — Master Horror Choreography & Multi-Frame Jumpscare Engine (v2)
 * Implements iconic web-horror fear mechanics:
 *  1. 65ms Subliminal Scroll Flashes (makes the viewer doubt their own eyes)
 *  2. Peripheral Edge-of-Screen Peeker (inches out silently, snaps away when looked at!)
 *  3. Bongcheon-Dong Scroll-Hijack Head-Snap Ambush (locks scroll + 3x neck cracks!)
 *  4. Micro-Jumpscare #1 (Infrared Doorway Flash Trap)
 *  5. 3-Stage Animated Master Jumpscare (Death Rattle -> Neck Snap -> Multi-Frame Banshee Lunge)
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
    this.captionLayer = document.getElementById('jumpscare-caption');
    this.staticLayer = document.getElementById('signal-loss-overlay');
    this.aftermathLayer = document.getElementById('aftermath-overlay');
    this.peekerEl = document.getElementById('edge-peeker');

    // Primary and alternate nightmare frames (populated by asset paths)
    this.frames = {
      scream: 'assets/jumpscare-scream.jpg',
      crooked: 'assets/jumpscare-crooked.jpg',
      fallback: 'assets/jumpscare-face.jpg'
    };

    this._peekerActive = false;
    this._bindPeekerEscape();
  }

  setGentleMode(enabled) {
    this.gentleMode = enabled;
  }

  _setOverlayImages(src) {
    if (this.imgMain) this.imgMain.src = src;
    if (this.imgRed) this.imgRed.src = src;
    if (this.imgCyan) this.imgCyan.src = src;
  }

  triggerFlicker(intensity = 1) {
    document.body.classList.add('screen-flicker');
    setTimeout(() => {
      document.body.classList.remove('screen-flicker');
    }, 240 * intensity);
  }

  /**
   * 65ms Subliminal Frame Flash while scrolling (no scream — pure "did I just see that?!" dread)
   */
  triggerSubliminalFlash() {
    if (this.isPlaying || this.gentleMode) return;
    this._setOverlayImages(this.frames.scream);
    this.overlay.classList.add('active', 'subliminal-mode');
    this.imgMain.style.transform = 'scale(1.12) rotate(-6deg)';
    this.imgMain.style.filter = 'contrast(2.4) brightness(0.85) grayscale(1)';
    this.audio.playBreath(-0.5, 0.28);

    setTimeout(() => {
      this.overlay.classList.remove('active', 'subliminal-mode');
      this.imgMain.style.transform = '';
      this.imgMain.style.filter = '';
    }, 78);
  }

  /**
   * Peripheral Edge-of-Screen Peeker:
   * Silently creeps out from the right edge of the browser while reading;
   * the instant the user moves their mouse toward it, it violently snaps back!
   */
  showEdgePeeker() {
    if (!this.peekerEl || this._peekerActive || this.isPlaying) return;
    this._peekerActive = true;
    this.peekerEl.classList.add('peeking');

    // Auto-retract silently after 6.5s if they never look at it
    this._peekerTimeout = setTimeout(() => {
      this._retractPeeker(false);
    }, 6500);
  }

  _retractPeeker(caughtByUser) {
    if (!this._peekerActive || !this.peekerEl) return;
    clearTimeout(this._peekerTimeout);
    this._peekerActive = false;

    if (caughtByUser) {
      this.peekerEl.classList.add('caught');
      this.audio.playDeathRattle(0.95, 0.92);
      this.triggerFlicker(0.85);
      setTimeout(() => {
        this.peekerEl.classList.remove('peeking', 'caught');
      }, 240);
    } else {
      this.peekerEl.classList.remove('peeking', 'caught');
    }
  }

  _bindPeekerEscape() {
    window.addEventListener('mousemove', (e) => {
      if (!this._peekerActive) return;
      if (e.clientX > window.innerWidth * 0.64) {
        this._retractPeeker(true);
      }
    }, { passive: true });
  }

  /**
   * Micro-Jumpscare (Infrared Doorway Slider Trap & Form Hijack Trap)
   */
  triggerMicroScare(onComplete, customCaption = '') {
    if (this.isPlaying) return;
    this.scareCount++;

    if (this.gentleMode) {
      this.triggerFlicker(1.4);
      this.audio.playDoorCreak();
      if (onComplete) setTimeout(onComplete, 420);
      return;
    }

    this.isPlaying = true;
    this._setOverlayImages(this.frames.crooked);
    this.audio.playMicroScare();

    if (this.captionLayer) {
      this.captionLayer.textContent = customCaption;
      this.captionLayer.style.opacity = customCaption ? '1' : '0';
    }

    this.overlay.classList.add('active', 'micro-mode');
    document.body.classList.add('violent-shake');

    // Frame 1: Harsh white flash + crooked head snap
    this.flashLayer.style.opacity = '0.92';
    this.imgMain.style.transform = 'scale(1.12) rotate(-22deg)';

    setTimeout(() => {
      this.flashLayer.style.opacity = '0';
      this._setOverlayImages(this.frames.scream);
      this.imgMain.style.transform = 'scale(1.36) rotate(4deg)';
      this.imgMain.style.filter = 'contrast(2.25) brightness(1.1) grayscale(0.55)';
      this.imgRed.style.transform = 'scale(1.42) translate(20px, -8px)';
      this.imgCyan.style.transform = 'scale(1.42) translate(-20px, 8px)';
    }, 68);

    setTimeout(() => {
      this.imgMain.style.filter = 'invert(0.95) contrast(2.4) grayscale(1)';
      this.imgMain.style.transform = 'scale(1.48) rotate(-5deg)';
    }, 185);

    setTimeout(() => {
      this.overlay.classList.remove('active', 'micro-mode');
      document.body.classList.remove('violent-shake');
      if (this.captionLayer) this.captionLayer.style.opacity = '0';
      this.imgMain.style.transform = '';
      this.imgMain.style.filter = '';
      this.imgRed.style.transform = '';
      this.imgCyan.style.transform = '';
      this.isPlaying = false;
      if (onComplete) onComplete();
    }, 420);
  }

  /**
   * BONGCHEON-DONG WEAPONIZED SCROLL-HIJACK NECK-SNAP AMBUSH
   * Locks page scroll while forcing 3 rapid neck-crack flipbook frames!
   */
  triggerScrollHijackScare(onComplete) {
    if (this.isPlaying) return;
    this.scareCount++;

    if (this.gentleMode) {
      this.audio.playDeathRattle(1.2, 0);
      this.triggerFlicker(1.5);
      if (onComplete) setTimeout(onComplete, 500);
      return;
    }

    this.isPlaying = true;
    const lockedY = window.scrollY;
    document.body.classList.add('scroll-locked', 'violent-shake');

    const lockScroll = () => window.scrollTo(0, lockedY + 90);
    const lockInterval = setInterval(lockScroll, 45);

    this.audio.playNeckCrack();
    this._setOverlayImages(this.frames.crooked);
    this.overlay.classList.add('active', 'master-mode');

    if (this.captionLayer) {
      this.captionLayer.textContent = '别 走 。 回 头 看 。';
      this.captionLayer.style.opacity = '1';
    }

    // Flipbook Step 1: Crooked head snap (-34deg)
    this.imgMain.style.transform = 'scale(1.06) rotate(-34deg)';
    this.imgMain.style.filter = 'contrast(2.1) brightness(0.92) grayscale(0.85)';

    // Flipbook Step 2: Counter-snap (+28deg) + crack
    setTimeout(() => {
      this.flashLayer.style.opacity = '0.85';
      this.imgMain.style.transform = 'scale(1.22) rotate(28deg)';
    }, 150);

    // Flipbook Step 3: Violent straight-on gaping scream lunge!
    setTimeout(() => {
      this.flashLayer.style.opacity = '0';
      this._setOverlayImages(this.frames.scream);
      this.audio.playMicroScare();
      this.imgMain.style.transform = 'scale(1.56) rotate(-4deg)';
      this.imgMain.style.filter = 'contrast(2.4) brightness(1.18) saturate(0.35)';
      this.imgRed.style.transform = 'scale(1.62) translate(22px, -10px)';
      this.imgCyan.style.transform = 'scale(1.62) translate(-22px, 10px)';
    }, 290);

    // Brief inverted hollow flash
    setTimeout(() => {
      this.imgMain.style.filter = 'invert(0.95) contrast(2.5) grayscale(1)';
      this.imgMain.style.transform = 'scale(1.64) rotate(5deg)';
    }, 520);

    // Release hijack cleanly
    setTimeout(() => {
      clearInterval(lockInterval);
      document.body.classList.remove('scroll-locked', 'violent-shake');
      this.overlay.classList.remove('active', 'master-mode');
      if (this.captionLayer) this.captionLayer.style.opacity = '0';
      this.flashLayer.style.opacity = '0';
      this.imgMain.style.transform = '';
      this.imgMain.style.filter = '';
      this.imgRed.style.transform = '';
      this.imgCyan.style.transform = '';
      this.isPlaying = false;
      if (onComplete) onComplete();
    }, 780);
  }

  /**
   * 3-STAGE ANIMATED MASTER JUMPSCARE CLIMAX
   * Stage A (0–460ms): Dead silence -> Ju-On throat death rattle emerging from pitch black
   * Stage B (460–650ms): Sickening neck crack + sideways crooked apparition flash
   * Stage C (650–2050ms): Violent multi-frame Banshee scream lunge + strobe + RGB tear + shake
   * Stage D (2050–3600ms): VHS NO SIGNAL static blackout -> Aftermath telemetry modal
   */
  triggerMasterJumpscare(stats, onAftermathShown) {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.scareCount++;

    if (this.gentleMode) {
      this.audio.playDeathRattle(1.4, 0);
      this.staticLayer.classList.add('active');
      this.audio.playStaticBurst(1.1);
      setTimeout(() => {
        this.staticLayer.classList.remove('active');
        this.isPlaying = false;
        this.showAftermath(stats);
        if (onAftermathShown) onAftermathShown();
      }, 1450);
      return;
    }

    // Stage A: Drop ALL audio to oppressive dead air, then Ju-On throat rattle in pitch black
    this.audio.dropToDeadSilence(0);
    this.audio.stopHeartbeat();
    this._setOverlayImages(this.frames.crooked);
    this.overlay.classList.add('active', 'master-mode');
    this.imgMain.style.opacity = '0.08';
    this.imgMain.style.transform = 'scale(0.88) rotate(-28deg)';
    this.imgMain.style.filter = 'contrast(2.0) brightness(0.45) grayscale(1)';
    this.imgRed.style.opacity = '0';
    this.imgCyan.style.opacity = '0';

    setTimeout(() => {
      this.audio.playDeathRattle(0.55, 0);
      this.imgMain.style.opacity = '0.26';
    }, 110);

    // Stage B: NECK CRACK + HARSH CAMERA FLASH SNAP
    setTimeout(() => {
      this.audio.playNeckCrack();
      this.flashLayer.style.opacity = '0.96';
      this.imgMain.style.opacity = '1';
      this.imgMain.style.transform = 'scale(1.08) rotate(24deg)';
      setTimeout(() => { this.flashLayer.style.opacity = '0'; }, 65);
    }, 480);

    // Stage C: VIOLENT MULTI-FRAME BANSHEE SCREAM LUNGE
    setTimeout(() => {
      this.audio.playMasterJumpscare();
      document.body.classList.add('violent-shake');
      this._setOverlayImages(this.frames.scream);
      this.imgRed.style.opacity = '0.52';
      this.imgCyan.style.opacity = '0.48';

      if (this.captionLayer) {
        this.captionLayer.textContent = '';
        this.captionLayer.style.opacity = '0';
      }

      let tick = 0;
      const strobeInterval = setInterval(() => {
        tick++;
        const scale = 1.02 + Math.min(0.68, tick * 0.028);
        const rx = (Math.random() - 0.5) * 56;
        const ry = (Math.random() - 0.5) * 42;
        const rot = (Math.random() - 0.5) * 11.5;

        // Rapidly alternate screaming & crooked frames on select hits for nightmarish animation
        if (tick % 7 === 0) {
          this._setOverlayImages(this.frames.crooked);
        } else {
          this._setOverlayImages(this.frames.scream);
        }

        this.imgMain.style.transform = `scale(${scale.toFixed(3)}) translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
        this.imgRed.style.transform = `scale(${(scale + 0.05).toFixed(3)}) translate(${(rx + 24).toFixed(1)}px, ${(ry - 10).toFixed(1)}px)`;
        this.imgCyan.style.transform = `scale(${(scale + 0.05).toFixed(3)}) translate(${(rx - 24).toFixed(1)}px, ${(ry + 10).toFixed(1)}px)`;

        if (tick === 1 || tick === 6 || tick === 15 || tick === 23) {
          this.flashLayer.style.opacity = '0.95';
        } else {
          this.flashLayer.style.opacity = '0';
        }

        if (tick % 5 === 0) {
          this.imgMain.style.filter = 'invert(0.96) contrast(2.5) grayscale(1)';
        } else if (tick % 3 === 0) {
          this.imgMain.style.filter = 'contrast(2.45) brightness(1.18) saturate(0.25)';
        } else {
          this.imgMain.style.filter = 'contrast(1.95) brightness(0.95) saturate(0.45)';
        }
      }, 42);

      // Stage D: Abrupt cut to VHS NO SIGNAL static blackout
      setTimeout(() => {
        clearInterval(strobeInterval);
        this.overlay.classList.remove('active', 'master-mode');
        document.body.classList.remove('violent-shake');
        this.flashLayer.style.opacity = '0';
        this.imgMain.style.opacity = '';
        this.imgMain.style.transform = '';
        this.imgMain.style.filter = '';
        this.imgRed.style.opacity = '';
        this.imgRed.style.transform = '';
        this.imgCyan.style.opacity = '';
        this.imgCyan.style.transform = '';

        this.staticLayer.classList.add('active');
        this.audio.playStaticBurst(1.5);

        setTimeout(() => {
          this.staticLayer.classList.remove('active');
          this.isPlaying = false;
          this.showAftermath(stats);
          if (onAftermathShown) onAftermathShown();
        }, 1600);
      }, 1440);
    }, 660);
  }

  showAftermath(stats) {
    if (!this.aftermathLayer) return;
    const durEl = document.getElementById('aftermath-duration');
    const clicksEl = document.getElementById('aftermath-interactions');
    const timeEl = document.getElementById('aftermath-clock');
    if (durEl && stats) durEl.textContent = stats.duration || '01:12';
    if (clicksEl && stats) clicksEl.textContent = `${stats.interactions || 6} 次深度触发`;
    if (timeEl) {
      timeEl.textContent = new Date().toTimeString().slice(0, 8);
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
