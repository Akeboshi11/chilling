/**
 * STILLNESS® 静域 — Master Experience State Machine & Psychological Horror Engine (v2)
 * Integrates:
 *  - Progressive scroll + interaction dread metamorphosis
 *  - Fake OS System Intrusion Toasts (fourth-wall breach)
 *  - Subliminal 78ms Scroll Flashes
 *  - Peripheral Edge-of-Screen Peeker (vanishes with death rattle when looked at)
 *  - Bongcheon-Dong Weaponized Scroll-Up Hijack & Neck-Snap Ambush
 *  - Possessed Booking Form Typing Hijack + Optional Live Local Webcam Mirror Ghost
 *  - Retroactive Hero Corruption & Final 3-Stage Animated Climax Jumpscare
 */

(function () {
  'use strict';

  const audio = new window.StillnessAudio();
  const visuals = new window.StillnessVisuals();
  const jumpscare = new window.StillnessJumpscare(audio);

  const state = {
    startedAt: Date.now(),
    scrollDread: 0,
    interactionDread: 0,
    totalDread: 0,
    stage: 0,
    interactions: 0,
    heroCorrupted: false,
    phantomSeen: false,
    sliderScareTriggered: false,
    residentCorrupted: false,
    bookingHijacked: false,
    peekerTriggered: false,
    subliminal1Done: false,
    subliminal2Done: false,
    toast1Done: false,
    toast2Done: false,
    scrollHijackDone: false,
    maxScrollSeen: 0,
    climaxStep: 0,
    climaxCompleted: false,
    isResetting: false,
    quizStep: 0,
    quizAnswers: [],
    mirrorStream: null
  };

  const els = {
    brandSub: document.getElementById('brand-sub'),
    headerStatusText: document.getElementById('header-status-text'),
    btnAudioToggle: document.getElementById('btn-audio-toggle'),
    audioLabel: document.getElementById('audio-label'),
    audioIcon: document.getElementById('audio-icon'),
    btnGentleToggle: document.getElementById('btn-gentle-toggle'),
    btnHeroAudio: document.getElementById('btn-hero-audio'),
    heroEyebrow: document.getElementById('hero-eyebrow'),
    heroTitle: document.getElementById('hero-title'),
    heroLead: document.getElementById('hero-lead'),
    heroCapLeft: document.getElementById('hero-cap-left'),
    heroCapRight: document.getElementById('hero-cap-right'),
    metric3: document.getElementById('metric-3'),
    metric3Label: document.getElementById('metric-3-label'),
    sensitivitySlider: document.getElementById('sensitivity-slider'),
    sensitivityVal: document.getElementById('sensitivity-val'),
    oscStatus: document.getElementById('osc-status'),
    oscAlert: document.getElementById('osc-alert'),
    oscNote: document.getElementById('osc-note'),
    soundCards: document.querySelectorAll('.sound-card'),
    quizStepLabel: document.getElementById('quiz-step-label'),
    quizDots: document.getElementById('quiz-dots'),
    quizBody: document.getElementById('quiz-body'),
    quizQuestion: document.getElementById('quiz-question'),
    quizOptions: document.getElementById('quiz-options'),
    quizReport: document.getElementById('quiz-report'),
    telClock: document.getElementById('tel-clock'),
    telElapsed: document.getElementById('tel-elapsed'),
    telDoor: document.getElementById('tel-door'),
    reportVerdict: document.getElementById('report-verdict'),
    compareStage: document.getElementById('compare-stage'),
    compareDayLayer: document.getElementById('compare-day-layer'),
    compareDivider: document.getElementById('compare-divider'),
    compareNightImg: document.getElementById('compare-night-img'),
    comparePct: document.getElementById('compare-pct'),
    compareHintText: document.getElementById('compare-hint-text'),
    irTargetBox: document.getElementById('ir-target-box'),
    irTargetLabel: document.getElementById('ir-target-label'),
    irStatusRight: document.getElementById('ir-status-right'),
    irClock: document.getElementById('ir-clock'),
    residentCard: document.getElementById('resident-card'),
    residentQuote: document.getElementById('resident-quote'),
    residentMeta: document.getElementById('resident-meta'),
    timelineItems: document.querySelectorAll('.timeline-item'),
    logTranscript: document.getElementById('log-transcript'),
    bookingForm: document.getElementById('booking-form'),
    inputName: document.getElementById('input-name'),
    inputRoom: document.getElementById('input-room'),
    bookingHint: document.getElementById('booking-hint'),
    btnBookingSubmit: document.getElementById('btn-booking-submit'),
    btnEnableMirror: document.getElementById('btn-enable-mirror'),
    mirrorVideo: document.getElementById('mirror-video'),
    mirrorGhost: document.getElementById('mirror-ghost'),
    mirrorPlaceholder: document.getElementById('mirror-placeholder'),
    mirrorStatus: document.getElementById('mirror-status'),
    mirrorRes: document.getElementById('mirror-res'),
    toastEl: document.getElementById('fake-os-toast'),
    toastApp: document.getElementById('toast-app'),
    toastTime: document.getElementById('toast-time'),
    toastBody: document.getElementById('toast-body'),
    cctvScreen: document.getElementById('cctv-screen'),
    cctvBulbFlash: document.getElementById('cctv-bulb-flash'),
    cctvLiveClock: document.getElementById('cctv-live-clock'),
    cctvHudDist: document.getElementById('cctv-hud-dist'),
    cctvHudLight: document.getElementById('cctv-hud-light'),
    cctvCaption: document.getElementById('cctv-caption'),
    cctvSub: document.getElementById('cctv-sub'),
    btnLightSwitch: document.getElementById('btn-light-switch'),
    switchLabel: document.getElementById('switch-label'),
    switchDot: document.getElementById('switch-dot'),
    btnResetSite: document.getElementById('btn-reset-site'),
    btnStayDark: document.getElementById('btn-stay-dark'),
    footerStatus: document.getElementById('footer-status')
  };

  function getElapsedFormatted() {
    const sec = Math.floor((Date.now() - state.startedAt) / 1000);
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function ensureAudioStarted() {
    if (!audio.enabled) {
      audio.init();
      updateAudioUI(true);
    }
  }

  function updateAudioUI(active) {
    els.btnAudioToggle.classList.toggle('active', active);
    els.btnAudioToggle.setAttribute('aria-pressed', active ? 'true' : 'false');
    els.audioLabel.textContent = active ? '声景已开启' : '开启声景';
    els.audioIcon.textContent = active ? '◉' : '♪';
  }

  function addInteractionDread(amount) {
    state.interactions++;
    state.interactionDread = Math.min(0.65, state.interactionDread + amount);
    recalcDread();
  }

  // --------------------------------------------------------------------------
  // Fourth-Wall Breach: Fake OS System Intrusion Toast
  // --------------------------------------------------------------------------
  let toastHideTimer = null;
  function showOsToast(appName, message, timeLabel = '刚刚') {
    if (!els.toastEl) return;
    clearTimeout(toastHideTimer);
    els.toastApp.textContent = appName;
    els.toastTime.textContent = timeLabel;
    els.toastBody.textContent = message;
    els.toastEl.classList.add('visible');
    audio.playSoftTick();

    toastHideTimer = setTimeout(() => {
      els.toastEl.classList.remove('visible');
    }, 5200);
  }

  // --------------------------------------------------------------------------
  // Core Progressive Dread, Subliminal Flashes, Peeker & Scroll-Up Trap
  // --------------------------------------------------------------------------
  function recalcDread() {
    if (state.isResetting) return;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    state.scrollDread = scrollRatio * 0.56;

    const combined = Math.min(1, state.scrollDread + state.interactionDread);
    state.totalDread = Math.max(state.totalDread, combined);

    const d = state.totalDread;
    document.documentElement.style.setProperty('--dread', d.toFixed(3));
    audio.updateDread(d);
    visuals.setDread(d);

    let nextStage = 0;
    if (d >= 0.78) nextStage = 4;
    else if (d >= 0.54) nextStage = 3;
    else if (d >= 0.30) nextStage = 2;
    else if (d >= 0.14) nextStage = 1;

    if (nextStage !== state.stage) {
      state.stage = nextStage;
      document.body.setAttribute('data-stage', String(nextStage));
      applyStageNarrative(nextStage);
    }

    // Retroactive Hero Corruption once deep enough
    if (d >= 0.45 && !state.heroCorrupted) {
      corruptHeroRetroactively();
    }

    // Fake OS Toast #1 around dread 0.34
    if (d >= 0.34 && !state.toast1Done) {
      state.toast1Done = true;
      showOsToast(
        'STILLNESS 守护进程',
        '检测到当前麦克风环境底噪异常：你身后似乎有极轻微的衣物摩擦声。',
        new Date().toTimeString().slice(0, 5)
      );
    }

    // Peripheral Right-Edge Peeker silently creeps out when reading middle sections!
    if (scrollRatio >= 0.38 && scrollRatio <= 0.68 && d >= 0.32 && !state.peekerTriggered) {
      state.peekerTriggered = true;
      setTimeout(() => jumpscare.showEdgePeeker(), 900);
    }

    // Subliminal 78ms face flash #1 while scrolling mid-page
    if (scrollRatio >= 0.48 && d >= 0.40 && !state.subliminal1Done) {
      state.subliminal1Done = true;
      jumpscare.triggerSubliminalFlash();
    }

    // Fake OS Toast #2 around dread 0.64
    if (d >= 0.64 && !state.toast2Done) {
      state.toast2Done = true;
      showOsToast(
        '门锁状态异常 · CH-01',
        '卧室门锁已于 03:17 从外侧开启。不要立刻回头确认。',
        '03:17'
      );
    }

    // Subliminal 78ms face flash #2 deeper down
    if (scrollRatio >= 0.74 && d >= 0.62 && !state.subliminal2Done) {
      state.subliminal2Done = true;
      jumpscare.triggerSubliminalFlash();
    }

    // BONGCHEON-DONG WEAPONIZED SCROLL-UP TRAP:
    // If user goes deep (past 62% of page) and then panics and scrolls back UP by > 420px,
    // lock scroll briefly and fire the 3-frame neck-snap head ambush!
    if (window.scrollY > state.maxScrollSeen) {
      state.maxScrollSeen = window.scrollY;
    } else if (
      !state.scrollHijackDone &&
      state.totalDread >= 0.60 &&
      state.maxScrollSeen > maxScroll * 0.60 &&
      state.maxScrollSeen - window.scrollY > 420
    ) {
      state.scrollHijackDone = true;
      ensureAudioStarted();
      jumpscare.triggerScrollHijackScare(() => {
        showOsToast('STILLNESS · 异常拦截', '它注意到你刚才想往回逃了。', '刚刚');
      });
    }
  }

  function applyStageNarrative(stage) {
    if (stage === 0) {
      document.title = 'STILLNESS® 静域 — 重塑夜晚的边界';
      els.brandSub.textContent = '静域深眠实验室';
      els.headerStatusText.textContent = '环境静谧 · 18 dB';
    } else if (stage === 1) {
      document.title = 'STILLNESS® 静域 · 正在倾听你的房间';
      els.brandSub.textContent = '静域夜间感知系统';
      els.headerStatusText.textContent = '微动捕获 · 23 dB';
    } else if (stage === 2) {
      document.title = '静域 · 检测到第二呼吸源';
      els.brandSub.textContent = '房间内检测到 2 名对象';
      els.headerStatusText.textContent = '门隙异常 · 03:17';
    } else if (stage === 3) {
      document.title = '别回头';
      els.brandSub.textContent = '她就在门后面';
      els.headerStatusText.textContent = 'REC ● 门未锁闭';
      els.footerStatus.textContent = 'CH-04 OVERRIDE // DOOR OPEN';
    } else if (stage === 4) {
      document.title = '她看见你了';
      els.brandSub.textContent = '不要看屏幕反光';
      els.headerStatusText.textContent = 'ALERT · 距离 0.2m';
    }
  }

  function corruptHeroRetroactively() {
    state.heroCorrupted = true;
    document.body.classList.add('hero-corrupted');

    els.heroEyebrow.textContent = 'CH-01 · 凌晨 03:17 · 房间未上锁';
    els.heroTitle.innerHTML = '她已经站在你床边<br />看了你很久。';
    els.heroLead.textContent =
      '你滑回顶部的时候，以为这里还是明亮的早晨。但 STILLNESS 的镜头玻璃里，一直映着你身后的那扇门。';
    els.btnHeroAudio.textContent = '不要再往上滑了';
    els.heroCapLeft.textContent = 'REC ● BEDROOM LENS REFLECTION';
    els.heroCapRight.textContent = '03:17 AM · 检测到视线接触';
    els.metric3.textContent = '2 人';
    els.metric3Label.textContent = '当前房间呼吸源计数';
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.totalDread >= 0.32) {
      const prevTitle = document.title;
      document.title = '你刚才切走的时候，她又近了一步';
      audio.playDeathRattle(1.0, -0.7);
      setTimeout(() => {
        if (!document.hidden) document.title = prevTitle;
      }, 4200);
    }
  });

  // --------------------------------------------------------------------------
  // Top Controls (Audio + Gentle Mode)
  // --------------------------------------------------------------------------
  els.btnAudioToggle.addEventListener('click', () => {
    const isNowOn = audio.toggleMute();
    updateAudioUI(isNowOn);
    if (isNowOn) audio.playSoftTick();
  });

  els.btnHeroAudio.addEventListener('click', () => {
    ensureAudioStarted();
    audio.playSoftTick();
    if (!state.heroCorrupted) {
      els.btnHeroAudio.textContent = '声景已启动 · 向下滑动继续体验 ↓';
      document.getElementById('hardware').scrollIntoView({ behavior: 'smooth' });
    } else {
      audio.playDeathRattle(1.2, -0.6);
      jumpscare.triggerFlicker(1.2);
    }
  });

  els.btnGentleToggle.addEventListener('click', () => {
    const next = !jumpscare.gentleMode;
    jumpscare.setGentleMode(next);
    els.btnGentleToggle.setAttribute('aria-pressed', next ? 'true' : 'false');
    els.btnGentleToggle.textContent = next ? '减弱突脸：开' : '完整惊吓';
    els.btnGentleToggle.classList.toggle('active', next);
  });

  // --------------------------------------------------------------------------
  // LURE #1: Biometric Oscilloscope Sensitivity Slider
  // --------------------------------------------------------------------------
  let phantomTimer = null;

  els.sensitivitySlider.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    els.sensitivityVal.textContent = `${val}%`;
    visuals.setSensitivity(val);

    if (val >= 58) {
      ensureAudioStarted();
      els.oscAlert.classList.add('visible');
      els.oscNote.classList.add('warning');
      els.oscNote.textContent = '异常读数：在主卧床尾 1.2 米处捕获到另一组嘶哑缓慢的呼吸（9 次/分）。';

      if (!state.phantomSeen) {
        state.phantomSeen = true;
        addInteractionDread(0.15);
        visuals.triggerPhantomWave();
        audio.playDeathRattle(1.1, 0.72);

        clearTimeout(phantomTimer);
        phantomTimer = setTimeout(() => {
          if (state.totalDread < 0.55) {
            els.oscAlert.classList.remove('visible');
            els.oscNote.classList.remove('warning');
            els.oscNote.textContent = '系统已自动隐藏该声源（伪标注为：墙体气流共振）。';
          }
        }, 3200);
      }
    } else {
      els.oscAlert.classList.remove('visible');
      els.oscNote.classList.remove('warning');
      els.oscNote.textContent = '提示：将灵敏度调高至 60% 以上，可感知卧室门外的细微气流波动。';
    }
  });

  // --------------------------------------------------------------------------
  // LURE #2: Interactive Night Soundscape Cards (Knocks + Ju-On Death Rattle)
  // --------------------------------------------------------------------------
  els.soundCards.forEach((card) => {
    card.addEventListener('click', () => {
      ensureAudioStarted();
      const soundId = card.getAttribute('data-sound');

      els.soundCards.forEach((c) => {
        c.classList.remove('playing');
        const st = c.querySelector('.play-state');
        if (st) st.textContent = '点击试听';
      });

      card.classList.add('playing');
      const playLabel = card.querySelector('.play-state');
      if (playLabel) playLabel.textContent = '正在播放…';

      audio.playSoundscapeCard(soundId, (cue) => {
        if (cue === 'knocks') {
          card.classList.add('haunted');
          document.getElementById('hearth-idx').textContent = 'LIVE CAPTURE · 03:14';
          document.getElementById('hearth-title').textContent = '门外轻叩（3 声）';
          document.getElementById('hearth-desc').textContent = '音频源已强制切至卧室门外麦克风。刚才敲门的不是风。';
          document.getElementById('hearth-meta').textContent = '左声道 · 距门板 0.3m';
          jumpscare.triggerFlicker(1.1);
          addInteractionDread(0.16);
        } else if (cue === 'breath') {
          card.classList.add('haunted');
          document.getElementById('silence-idx').textContent = 'PROXIMITY ALERT';
          document.getElementById('silence-title').textContent = '右耳后方 · 喉音';
          document.getElementById('silence-desc').textContent = '降噪已彻底关闭。请确认刚才贴着右耳的咯咯喉音不是从身后传来的。';
          document.getElementById('silence-meta').textContent = '右声道 · 0.15m';
          jumpscare.triggerFlicker(1.4);
          addInteractionDread(0.19);
        }
      });

      if (soundId === 'rain' || soundId === 'ocean') {
        addInteractionDread(0.04);
      }

      setTimeout(() => {
        card.classList.remove('playing');
        if (playLabel) playLabel.textContent = '再次试听';
      }, 4600);
    });
  });

  // --------------------------------------------------------------------------
  // LURE #3: 3-Step Interactive Sleep Diagnostic Funnel
  // --------------------------------------------------------------------------
  const quizData = [
    {
      q: '您通常在几点熄灯准备入睡？',
      opts: [
        { text: '23:00 之前，作息相对规律', dread: 0.04 },
        { text: '00:00 – 02:00，习惯在黑暗里看会儿手机', dread: 0.07 },
        { text: '经常清醒到凌晨三点以后', dread: 0.10 }
      ]
    },
    {
      q: '入睡前，您会特意确认卧室门已经反锁吗？',
      opts: [
        { text: '每次都会反锁，否则睡不踏实', dread: 0.06 },
        { text: '通常虚掩着，留一条透气的缝', dread: 0.10 },
        { text: '明明记得锁了，但早上偶尔发现门开着', dread: 0.13, creepy: true }
      ]
    },
    {
      q: '如果凌晨三点醒来，听见卧室门缝外传来微弱的喉咙咯咯声，您会——',
      opts: [
        { text: '立刻打开手机手电筒照向门口', dread: 0.10 },
        { text: '屏住呼吸，死死闭紧眼睛装睡', dread: 0.12 },
        { text: '不敢动——因为我觉得她正歪着头看我有没有醒', dread: 0.16, creepy: true }
      ]
    }
  ];

  function renderQuizStep(stepIdx) {
    const item = quizData[stepIdx];
    els.quizStepLabel.textContent = `居家深眠评估 · 0${stepIdx + 1} / 03`;

    Array.from(els.quizDots.children).forEach((dot, i) => {
      dot.classList.toggle('active', i <= stepIdx);
    });

    els.quizQuestion.textContent = item.q;
    els.quizOptions.innerHTML = '';

    item.opts.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = opt.creepy ? 'quiz-opt creepy-opt' : 'quiz-opt';
      btn.innerHTML = `<span>${opt.text}</span><span style="opacity:0.5">→</span>`;
      btn.addEventListener('click', () => {
        ensureAudioStarted();
        audio.playSoftTick();
        state.quizAnswers.push(opt.text);
        addInteractionDread(opt.dread);

        if (stepIdx < quizData.length - 1) {
          state.quizStep = stepIdx + 1;
          renderQuizStep(state.quizStep);
        } else {
          showQuizReport();
        }
      });
      els.quizOptions.appendChild(btn);
    });
  }

  function showQuizReport() {
    els.quizBody.style.display = 'none';
    els.quizReport.classList.add('visible');
    els.quizStepLabel.textContent = '终端环境采样完成 · 风险等级 CRITICAL';

    const now = new Date();
    const hour = now.getHours();
    const isNight = hour >= 20 || hour <= 5;

    els.telClock.textContent = now.toTimeString().slice(0, 8);
    els.telElapsed.textContent = getElapsedFormatted();
    els.telDoor.textContent = isNight ? '暗光暴露 · 门隙 18%' : '室内背光 · 门隙 14%';

    els.reportVerdict.textContent =
      `系统在您停留的 ${getElapsedFormatted()} 内记录到多次瞳孔偏移。当前屏幕 ${window.innerWidth}×${window.innerHeight} 的玻璃反光较强——切勿立刻猛回头，请先向下拖动 940nm 红外夜视对比画面，核实门缝后面到底有没有人。`;

    audio.playDeathRattle(1.3, -0.5);
    jumpscare.triggerFlicker(1.0);
  }

  renderQuizStep(0);

  // --------------------------------------------------------------------------
  // LURE #4: Day vs. Night-Vision Slider Trap (MICRO-JUMPSCARE #1)
  // --------------------------------------------------------------------------
  let sliderDragging = false;
  let sliderPct = 22;

  function setCompareSlider(pct) {
    sliderPct = Math.max(2, Math.min(98, pct));
    els.compareDayLayer.style.clipPath = `inset(0 0 0 ${sliderPct}%)`;
    els.compareDivider.style.left = `${sliderPct}%`;
    els.compareStage.setAttribute('aria-valuenow', String(Math.round(sliderPct)));
    els.comparePct.textContent = `夜视揭露进度：${Math.round(sliderPct)}%`;

    if (!state.sliderScareTriggered) {
      if (sliderPct >= 54) {
        els.irTargetBox.classList.add('locked');
        els.compareHintText.textContent = '⚠ 红外镜头在右侧门缝里锁定到一只充血的眼睛，继续向右放大查看…';
        els.compareHintText.style.color = '#d9534f';
      } else {
        els.irTargetBox.classList.remove('locked');
      }

      if (sliderPct >= 76) {
        state.sliderScareTriggered = true;
        sliderDragging = false;
        ensureAudioStarted();
        addInteractionDread(0.24);

        jumpscare.triggerMicroScare(() => {
          els.compareNightImg.src = 'assets/cctv-corridor.jpg';
          els.irTargetBox.classList.remove('locked');
          els.irStatusRight.textContent = 'TARGET LOST · INSIDE ROOM';
          els.compareHintText.textContent = '刚才门缝里的东西不见了。门板没有向外动——她进来了。';
          els.compareHintText.style.color = '#d9534f';
        }, '你 看 见 我 了');
      }
    }
  }

  setCompareSlider(22);

  function updateSliderFromClientX(clientX) {
    const rect = els.compareStage.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setCompareSlider(pct);
  }

  els.compareStage.addEventListener('pointerdown', (e) => {
    ensureAudioStarted();
    sliderDragging = true;
    els.compareStage.setPointerCapture(e.pointerId);
    updateSliderFromClientX(e.clientX);
  });

  els.compareStage.addEventListener('pointermove', (e) => {
    if (!sliderDragging) return;
    updateSliderFromClientX(e.clientX);
  });

  els.compareStage.addEventListener('pointerup', () => {
    sliderDragging = false;
  });

  els.compareStage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') setCompareSlider(sliderPct + 6);
    if (e.key === 'ArrowLeft') setCompareSlider(sliderPct - 6);
  });

  // --------------------------------------------------------------------------
  // LURE #5: Case #407 Resident Archive + Darkness Flashlight Mode Trigger
  // --------------------------------------------------------------------------
  const logScripts = [
    {
      text: '[00:42:11] 主卧灯光关闭。毫米波锁定 1 名住户，心率 61 bpm，呼吸平稳。',
      action: () => {
        audio.playSoftTick();
        addInteractionDread(0.05);
      }
    },
    {
      text: '[01:55:04] 客厅红外传感器触发（持续 1.8 秒）。407 号房间床头画面捕捉到长发黑影掠过门缝。',
      action: () => {
        audio.playSoftTick();
        corruptResidentCard();
        addInteractionDread(0.11);
      }
    },
    {
      text: '[03:14:29] 声学告警：金属门执手被缓慢压下。卧室门向外推开 14 厘米——紧接着录到一声极近的喉音。',
      action: () => {
        corruptResidentCard();
        audio.playDoorCreak();
        setTimeout(() => audio.playDeathRattle(1.2, 0.55), 1100);
        jumpscare.triggerFlicker(1.3);
        addInteractionDread(0.15);
      }
    },
    {
      text: '[03:16:08] 主照明断电。移动鼠标（手电筒光束）扫视网页四周暗处——有些警告只有停电后才看得见。',
      action: () => {
        corruptResidentCard();
        audio.playPowerCut();
        visuals.setFlashlight(true);
        addInteractionDread(0.19);
      }
    },
    {
      text: '[03:18:02] 极近距离告警：对象歪着头贴在镜头前 0.14 米处。呼吸频率与住户完全重合。',
      action: () => {
        corruptResidentCard();
        audio.playDeathRattle(1.5, 0);
        audio.startHeartbeat(94);
        addInteractionDread(0.19);
      }
    }
  ];

  function corruptResidentCard() {
    if (state.residentCorrupted) return;
    state.residentCorrupted = true;
    els.residentCard.classList.add('corrupted');
    els.residentQuote.textContent = '“不是我睡得沉……是我听见她歪着头趴在床尾咯咯作响，一整夜都不敢睁眼。”';
    els.residentMeta.textContent = '407 号档案已封存 · 住户连夜搬离 · 监控至今未离线';
  }

  els.timelineItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureAudioStarted();
      const idx = Number(btn.getAttribute('data-log'));
      els.timelineItems.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const entry = logScripts[idx];
      if (entry) {
        els.logTranscript.textContent = entry.text;
        entry.action();
      }
    });
  });

  // --------------------------------------------------------------------------
  // LURE #5.5: Possessed Booking Form Hijack & Live Local Webcam Mirror Ghost
  // --------------------------------------------------------------------------
  let hijackTimers = [];

  function triggerBookingHijack() {
    if (state.bookingHijacked) return;
    state.bookingHijacked = true;
    ensureAudioStarted();
    addInteractionDread(0.22);

    els.bookingForm.classList.add('possessed');
    els.inputName.readOnly = true;
    els.inputRoom.readOnly = true;
    els.inputName.classList.add('hijacked');
    els.inputRoom.classList.add('hijacked');
    els.inputName.value = '';
    els.inputRoom.value = '';
    els.bookingHint.style.color = '#d9534f';
    els.bookingHint.textContent = '⚠ 键盘输入已被远程接管…';

    const msg1 = '不 用 预 约 了 。 我 已 经 在 门 后 了 。';
    const msg2 = '现 在 不 要 回 头 看 身 后';

    let i = 0;
    const typeFirst = () => {
      if (i < msg1.length) {
        els.inputName.value += msg1[i];
        audio.playKeyClack();
        i++;
        hijackTimers.push(setTimeout(typeFirst, 68 + Math.random() * 55));
      } else {
        let j = 0;
        const typeSecond = () => {
          if (j < msg2.length) {
            els.inputRoom.value += msg2[j];
            audio.playKeyClack();
            j++;
            hijackTimers.push(setTimeout(typeSecond, 65 + Math.random() * 50));
          } else {
            els.btnBookingSubmit.textContent = '确认让 她 进 来';
            audio.playDeathRattle(1.3, 0);
            hijackTimers.push(setTimeout(() => {
              jumpscare.triggerMicroScare(null, '别 回 头');
            }, 650));
          }
        };
        hijackTimers.push(setTimeout(typeSecond, 260));
      }
    };
    typeFirst();
  }

  if (els.inputName) {
    els.inputName.addEventListener('input', () => {
      if (!state.bookingHijacked && els.inputName.value.trim().length >= 2) {
        triggerBookingHijack();
      }
    });
  }

  if (els.bookingForm) {
    els.bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      ensureAudioStarted();
      if (!state.bookingHijacked) {
        triggerBookingHijack();
      } else {
        jumpscare.triggerMicroScare(null, '门 已 经 开 了');
      }
    });
  }

  // Optional Hotel-626-style Local Webcam Mirror Calibration
  function stopMirrorCamera() {
    if (state.mirrorStream) {
      state.mirrorStream.getTracks().forEach((t) => t.stop());
      state.mirrorStream = null;
    }
    if (els.mirrorVideo) {
      els.mirrorVideo.srcObject = null;
      els.mirrorVideo.classList.remove('active');
    }
    if (els.mirrorGhost) els.mirrorGhost.classList.remove('manifest');
    if (els.mirrorPlaceholder) els.mirrorPlaceholder.style.display = '';
    if (els.mirrorStatus) els.mirrorStatus.textContent = 'OPTICAL MIRROR: STANDBY';
  }

  if (els.btnEnableMirror) {
    els.btnEnableMirror.addEventListener('click', async () => {
      ensureAudioStarted();
      addInteractionDread(0.16);
      els.mirrorStatus.textContent = 'CONNECTING OPTICS...';

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
          state.mirrorStream = stream;
          els.mirrorVideo.srcObject = stream;
          els.mirrorVideo.classList.add('active');
          els.mirrorPlaceholder.style.display = 'none';
          els.mirrorStatus.textContent = 'LIVE MIRROR · 检测到 1 张人脸';
          els.mirrorRes.textContent = 'REC ●';

          // 2.6 seconds later: silently manifest the pale apparition standing behind their own shoulder!
          setTimeout(() => {
            if (!state.mirrorStream) return;
            els.mirrorGhost.classList.add('manifest');
            els.mirrorStatus.textContent = 'ALERT · 检测到 2 张人脸（右肩后方）';
            els.mirrorStatus.style.color = '#ef5350';
            audio.playDeathRattle(1.6, 0.85);
            jumpscare.triggerFlicker(1.1);
          }, 2600);
          return;
        } catch (_) {
          // Graceful fallback if user declines camera or no camera exists
        }
      }

      // Fallback atmospheric mirror illusion when camera unavailable
      els.mirrorPlaceholder.innerHTML =
        '<div style="font-family:var(--font-mono);color:#d9534f;font-size:0.75rem;margin-bottom:8px;">CAMERA UNAVAILABLE · GLASS REFLECTION MODE</div><p style="color:#c8c4bc;">即使未开启摄像头，漆黑的屏幕玻璃依然能映出你身后门口的轮廓。</p>';
      els.mirrorGhost.classList.add('manifest');
      els.mirrorStatus.textContent = 'REFLECTION ANOMALY DETECTED';
      audio.playDeathRattle(1.4, 0.7);
    });
  }

  // --------------------------------------------------------------------------
  // LURE #6: Final Live Corridor Monitor & 3-Click Light Switch Ritual Climax
  // --------------------------------------------------------------------------
  els.btnLightSwitch.addEventListener('click', () => {
    ensureAudioStarted();

    if (state.climaxStep === 0) {
      state.climaxStep = 1;
      addInteractionDread(0.24);
      audio.playLightSwitch(true);
      audio.playDeathRattle(1.5, 0.45);
      audio.startHeartbeat(112);

      els.cctvBulbFlash.classList.remove('flickering');
      void els.cctvBulbFlash.offsetWidth;
      els.cctvBulbFlash.classList.add('flickering');

      setTimeout(() => {
        els.cctvScreen.classList.add('step-1');
        els.cctvHudDist.textContent = 'MOTION DETECTED · 0.9m';
        els.cctvHudLight.textContent = 'BALLAST FAULT';
        els.cctvCaption.textContent = '灯闪灭的瞬间……她已经贴到镜头右边了。';
        els.cctvSub.textContent = '她歪着头一动不动，直视镜头。是否再次尝试点亮走廊灯？';
        els.switchLabel.textContent = '再试一次开灯';
        els.switchDot.textContent = '◐';
      }, 210);
    } else if (state.climaxStep === 1) {
      state.climaxStep = 2;
      addInteractionDread(0.28);
      audio.playLightSwitch(false);
      audio.playDeathRattle(1.6, 0);
      audio.playBreath(0, 0.85);
      audio.startHeartbeat(144);

      els.cctvScreen.classList.add('step-2');
      els.cctvHudDist.textContent = 'PROXIMITY CRITICAL · 0.12m';
      els.cctvHudLight.textContent = 'FLASH ARMED';
      els.cctvCaption.textContent = '她的脸几乎贴在玻璃上了。不要按最后一次。';
      els.cctvSub.textContent = '警告：强行触发补光灯将立即正面照亮 12 厘米处的物体。';
      els.switchLabel.textContent = '强行开启补光灯';
      els.switchDot.textContent = '●';
      els.btnLightSwitch.classList.add('danger-pulse');
    } else {
      state.climaxStep = 3;
      state.climaxCompleted = true;
      visuals.setFlashlight(false);
      stopMirrorCamera();

      jumpscare.triggerMasterJumpscare(
        {
          duration: getElapsedFormatted(),
          interactions: state.interactions + 1
        },
        () => {
          els.cctvCaption.textContent = '通道 CH-04 已断开。今晚睡觉前，记得反锁门。';
          els.switchLabel.textContent = '重新连接 CH-04';
          els.btnLightSwitch.classList.remove('danger-pulse');
          state.climaxStep = 0;
          els.cctvScreen.classList.remove('step-1', 'step-2');
        }
      );
    }
  });

  // --------------------------------------------------------------------------
  // Aftermath Buttons (Clean Reset vs Stay in Darkness)
  // --------------------------------------------------------------------------
  els.btnResetSite.addEventListener('click', () => {
    state.isResetting = true;
    hijackTimers.forEach((t) => clearTimeout(t));
    hijackTimers = [];
    clearTimeout(toastHideTimer);
    if (els.toastEl) els.toastEl.classList.remove('visible');

    jumpscare.hideAftermath();
    audio.stopHeartbeat();
    visuals.setFlashlight(false);
    stopMirrorCamera();

    // Bypass CSS `html { scroll-behavior: smooth }` so the jump to y=0 is truly instant
    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    state.scrollDread = 0;
    state.interactionDread = 0;
    state.totalDread = 0;
    state.stage = 0;
    state.interactions = 0;
    state.heroCorrupted = false;
    state.phantomSeen = false;
    state.sliderScareTriggered = false;
    state.residentCorrupted = false;
    state.bookingHijacked = false;
    state.peekerTriggered = false;
    state.subliminal1Done = false;
    state.subliminal2Done = false;
    state.toast1Done = false;
    state.toast2Done = false;
    state.scrollHijackDone = false;
    state.maxScrollSeen = 0;
    state.climaxStep = 0;
    state.climaxCompleted = false;
    state.quizStep = 0;
    state.quizAnswers = [];
    state.startedAt = Date.now();

    document.body.setAttribute('data-stage', '0');
    document.body.classList.remove('hero-corrupted', 'flashlight-mode', 'scroll-locked');
    document.documentElement.style.setProperty('--dread', '0');
    audio.updateDread(0);
    visuals.setDread(0);
    applyStageNarrative(0);
    els.footerStatus.textContent = 'BUILD 4.07 · ALL NIGHT SENSORS ARMED';

    // Restore Hero
    els.heroEyebrow.textContent = 'STILLNESS ONE · 第三代居家深眠系统';
    els.heroTitle.innerHTML = '每一晚，都有人<br />静静倾听你的呼吸。';
    els.heroLead.textContent =
      '由哥本哈根声学实验室与苏黎世微动感知团队联合打造。STILLNESS One 静置床畔，以 60GHz 毫米波与自适应白噪音，为你隔绝凌晨三点的一切杂音与不安。';
    els.btnHeroAudio.textContent = '开启沉浸声景体验（建议佩戴耳机）';
    els.heroCapLeft.textContent = 'STILLNESS ONE · SUITE 01';
    els.heroCapRight.textContent = '07:15 AM · 静谧模式';
    els.metric3.textContent = '0.001 Lux';
    els.metric3Label.textContent = '全暗环境无感守望';

    // Restore Oscilloscope
    els.sensitivitySlider.value = '28';
    els.sensitivityVal.textContent = '28%';
    visuals.setSensitivity(28);
    els.oscAlert.classList.remove('visible');
    els.oscNote.classList.remove('warning');
    els.oscNote.textContent = '提示：将灵敏度调高至 60% 以上，可感知卧室门外的细微气流波动。';

    // Restore Slider, Resident Archive, Quiz, Booking Form, Sound Cards, CCTV
    els.compareNightImg.src = 'assets/compare-night-entity.jpg';
    els.irTargetBox.classList.remove('locked');
    els.irStatusRight.textContent = 'DOOR STATE: AJAR';
    els.compareHintText.textContent = '← 按住画面左右拖动，仔细检查暗处门缝细节 →';
    els.compareHintText.style.color = '';
    setCompareSlider(22);

    els.residentCard.classList.remove('corrupted');
    els.residentQuote.textContent =
      '“自从床头放了 STILLNESS，我整晚都没有再起过夜。房间安静得不可思议，就像整个世界只剩下我一个人。”';
    els.residentMeta.textContent = '林女士 · 上海静安区 · 使用第 19 天 · 已验证住户';
    els.timelineItems.forEach((b) => b.classList.remove('active'));
    els.logTranscript.textContent = '[ARCHIVE READY] 请按时间顺序点击上方夜间节点，调取 407 号房间传感器记录。';

    els.quizBody.style.display = '';
    els.quizReport.classList.remove('visible');
    renderQuizStep(0);

    if (els.bookingForm) {
      els.bookingForm.classList.remove('possessed');
      els.inputName.readOnly = false;
      els.inputRoom.readOnly = false;
      els.inputName.classList.remove('hijacked');
      els.inputRoom.classList.remove('hijacked');
      els.inputName.value = '';
      els.inputRoom.value = '';
      els.bookingHint.style.color = '';
      els.bookingHint.textContent = '所有信息仅用于本次页面交互体验，不会上传任何服务器。';
      els.btnBookingSubmit.textContent = '提交夜间勘测预约';
    }

    document.getElementById('card-hearth').classList.remove('haunted', 'playing');
    document.getElementById('hearth-idx').textContent = 'PRESET 03';
    document.getElementById('hearth-title').textContent = '木屋壁炉';
    document.getElementById('hearth-desc').textContent = '干燥松木燃烧的微弱噼啪声，营造温暖安心的居家包围感。';
    document.getElementById('hearth-meta').textContent = '空间采集 · 室内';

    document.getElementById('card-silence').classList.remove('haunted', 'playing');
    document.getElementById('silence-idx').textContent = 'PRESET 04';
    document.getElementById('silence-title').textContent = '绝对静默';
    document.getElementById('silence-desc').textContent = '反向相位抵消全部环境底噪，让你独自置身真空般的宁静。';
    document.getElementById('silence-meta').textContent = 'ANC 深度隔绝';

    els.cctvScreen.classList.remove('step-1', 'step-2');
    els.cctvHudDist.textContent = 'MOTION SENSOR: STANDBY';
    els.cctvHudLight.textContent = 'HALLWAY LIGHT: OFF';
    els.cctvCaption.textContent = '走廊灯光处于关闭状态。尽头的门似乎开着一条缝。';
    els.cctvSub.textContent = '提示：按下开关尝试点亮走廊灯，确认里面没有人。';
    els.switchLabel.textContent = '打开走廊灯';
    els.switchDot.textContent = '○';
    els.btnLightSwitch.classList.remove('danger-pulse');

    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
      state.isResetting = false;
      recalcDread();
    });
  });

  els.btnStayDark.addEventListener('click', () => {
    jumpscare.hideAftermath();
    visuals.setFlashlight(true);
    audio.updateDread(0.88);
  });

  // --------------------------------------------------------------------------
  // Live Clocks
  // --------------------------------------------------------------------------
  setInterval(() => {
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 8);
    const ms = String(Math.floor(now.getMilliseconds() / 10)).padStart(2, '0');

    if (els.telClock) els.telClock.textContent = timeStr;
    if (els.telElapsed) els.telElapsed.textContent = getElapsedFormatted();
    if (els.irClock) els.irClock.textContent = `03:17:${String(now.getSeconds()).padStart(2, '0')}.${ms}`;
    if (els.cctvLiveClock) els.cctvLiveClock.textContent = `${timeStr}.${ms}`;
  }, 90);

  window.addEventListener('scroll', recalcDread, { passive: true });
  recalcDread();
})();
