/**
 * STILLNESS® 静域 — Master Experience State Machine & Interactive Lure Engine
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
    climaxStep: 0,
    climaxCompleted: false,
    isResetting: false,
    quizStep: 0,
    quizAnswers: []
  };

  // DOM Cache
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

  // --------------------------------------------------------------------------
  // Helper: Format elapsed time mm:ss
  // --------------------------------------------------------------------------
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
    state.interactionDread = Math.min(0.62, state.interactionDread + amount);
    recalcDread();
  }

  // --------------------------------------------------------------------------
  // Core Progressive Dread & Retroactive Corruption Engine
  // --------------------------------------------------------------------------
  function recalcDread() {
    if (state.isResetting) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.scrollDread = Math.min(0.55, (window.scrollY / maxScroll) * 0.55);

    const combined = Math.min(1, state.scrollDread + state.interactionDread);
    // Dread never decreases while exploring downward; only resets explicitly
    state.totalDread = Math.max(state.totalDread, combined);

    const d = state.totalDread;
    document.documentElement.style.setProperty('--dread', d.toFixed(3));
    audio.updateDread(d);
    visuals.setDread(d);

    let nextStage = 0;
    if (d >= 0.80) nextStage = 4;
    else if (d >= 0.56) nextStage = 3;
    else if (d >= 0.32) nextStage = 2;
    else if (d >= 0.14) nextStage = 1;

    if (nextStage !== state.stage) {
      state.stage = nextStage;
      document.body.setAttribute('data-stage', String(nextStage));
      applyStageNarrative(nextStage);
    }

    // Trigger retroactive hero corruption once user goes deep enough
    if (d >= 0.48 && !state.heroCorrupted) {
      corruptHeroRetroactively();
    }
  }

  function applyStageNarrative(stage) {
    if (stage === 0) {
      document.title = 'STILLNESS® 静域 — 重塑夜晚的边界';
      els.brandSub.textContent = '静域深眠实验室';
      els.headerStatusText.textContent = '环境静谧 · 18 dB';
    } else if (stage === 1) {
      document.title = 'STILLNESS® 静域 · 夜间监听中';
      els.brandSub.textContent = '静域夜间感知系统';
      els.headerStatusText.textContent = '微动捕获 · 23 dB';
    } else if (stage === 2) {
      document.title = '静域 · 检测到第二声源';
      els.brandSub.textContent = '房间内检测到 2 名对象';
      els.headerStatusText.textContent = '门隙异常 · 03:17';
    } else if (stage === 3) {
      document.title = '别回头';
      els.brandSub.textContent = '它就在房门外';
      els.headerStatusText.textContent = 'REC ● 门未锁闭';
      els.footerStatus.textContent = 'CH-04 OVERRIDE // DOOR OPEN';
    } else if (stage === 4) {
      document.title = '门已经开了';
      els.brandSub.textContent = '它在看着屏幕的反光';
      els.headerStatusText.textContent = 'ALERT · 距离 0.4m';
    }
  }

  function corruptHeroRetroactively() {
    state.heroCorrupted = true;
    document.body.classList.add('hero-corrupted');

    els.heroEyebrow.textContent = 'CH-01 · 凌晨 03:17 · 房间未上锁';
    els.heroTitle.innerHTML = '它已经站在你床边<br />听了很久。';
    els.heroLead.textContent =
      '你刚才滑回去的时候，以为页面顶部还是明亮的早晨。但 STILLNESS 的镜头里，一直映着你身后的那扇门。';
    els.btnHeroAudio.textContent = '不要再往上滑了';
    els.heroCapLeft.textContent = 'REC ● BEDROOM LENS REFLECTION';
    els.heroCapRight.textContent = '03:17 AM · 检测到视线接触';
    els.metric3.textContent = '2 人';
    els.metric3Label.textContent = '当前房间呼吸源计数';
  }

  // Subtle tab-switch horror message when user leaves and comes back
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.totalDread >= 0.35) {
      const prevTitle = document.title;
      document.title = '你刚才切走的时候，它靠近了一步';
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
      audio.playBreath(-0.6, 0.5);
      jumpscare.triggerFlicker(1.1);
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
      els.oscNote.textContent = '异常读数：在主卧床尾 1.2 米处捕获到另一组较慢的呼吸频率（9 次/分）。';

      if (!state.phantomSeen) {
        state.phantomSeen = true;
        addInteractionDread(0.14);
        visuals.triggerPhantomWave();
        audio.playBreath(0.65, 0.36);

        // Polite "auto-calibration" cover-up after 3.2s to create uncanny doubt
        clearTimeout(phantomTimer);
        phantomTimer = setTimeout(() => {
          if (state.totalDread < 0.55) {
            els.oscAlert.classList.remove('visible');
            els.oscNote.classList.remove('warning');
            els.oscNote.textContent = '系统已自动过滤该异常声源（标注为：墙体气流共振）。';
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
  // LURE #2: Interactive Night Soundscape Cards (Spatial Knocks & Breath)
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
          document.getElementById('hearth-desc').textContent = '音频源已自动切换至您的卧室门外麦克风。刚才敲门的不是风。';
          document.getElementById('hearth-meta').textContent = '左声道 · 距门板 0.3m';
          jumpscare.triggerFlicker(1);
          addInteractionDread(0.16);
        } else if (cue === 'breath') {
          card.classList.add('haunted');
          document.getElementById('silence-idx').textContent = 'PROXIMITY ALERT';
          document.getElementById('silence-title').textContent = '就在你右耳后方';
          document.getElementById('silence-desc').textContent = '降噪已彻底关闭。请确认刚才那一声缓慢呼气不是来自你的房间。';
          document.getElementById('silence-meta').textContent = '右声道 · 极近距离';
          jumpscare.triggerFlicker(1.3);
          addInteractionDread(0.18);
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
        { text: '00:00 – 02:00，习惯在黑暗里看会儿手机', dread: 0.06 },
        { text: '经常清醒到凌晨三点以后', dread: 0.09 }
      ]
    },
    {
      q: '入睡前，您会特意确认卧室门已经反锁吗？',
      opts: [
        { text: '每次都会反锁，否则睡不踏实', dread: 0.06 },
        { text: '通常虚掩着，留一条透气的缝', dread: 0.09 },
        { text: '明明记得锁了，但早上偶尔发现门开着', dread: 0.12, creepy: true }
      ]
    },
    {
      q: '如果凌晨三点醒来，感觉房间门缝外站着人，您会——',
      opts: [
        { text: '立刻打开手机手电筒照向门口', dread: 0.09 },
        { text: '屏住呼吸，假装自己还在熟睡', dread: 0.11 },
        { text: '不敢动——因为我觉得它已经知道我醒了', dread: 0.15, creepy: true }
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
    els.quizStepLabel.textContent = '终端环境采样完成 · 风险等级 HIGH';

    const now = new Date();
    const hour = now.getHours();
    const isNight = hour >= 20 || hour <= 5;

    els.telClock.textContent = now.toTimeString().slice(0, 8);
    els.telElapsed.textContent = getElapsedFormatted();
    els.telDoor.textContent = isNight ? '暗光暴露 · 门隙 18%' : '室内背光 · 门隙 14%';

    els.reportVerdict.textContent =
      `系统在您停留的 ${getElapsedFormatted()} 内记录到微弱的视线偏移。当前分辨率 ${window.innerWidth}×${window.innerHeight} 屏幕反光较强——建议不要立刻回头查看身后，请先向下拖动 940nm 红外夜视对比画面，确认门口是否空无一人。`;

    audio.playBreath(-0.4, 0.35);
    jumpscare.triggerFlicker(0.9);
  }

  renderQuizStep(0);

  // --------------------------------------------------------------------------
  // LURE #4: Day vs. Night-Vision Slider Trap (MICRO-JUMPSCARE #1)
  // --------------------------------------------------------------------------
  let sliderDragging = false;
  let sliderPct = 22;

  function setCompareSlider(pct) {
    sliderPct = Math.max(2, Math.min(98, pct));
    // Day layer covers left side up to (100 - sliderPct)? Wait:
    // Dragging RIGHT reveals MORE night vision from the left? Let's make it super intuitive:
    // Left side = Night Vision revealed as divider moves RIGHT!
    // Wait: let's match clip-path: Day layer sits on the RIGHT (`inset(0 0 0 ${sliderPct}%)`),
    // so dragging the knob RIGHT progressively wipes away daylight and reveals Night Vision!
    els.compareDayLayer.style.clipPath = `inset(0 0 0 ${sliderPct}%)`;
    els.compareDivider.style.left = `${sliderPct}%`;
    els.compareStage.setAttribute('aria-valuenow', String(Math.round(sliderPct)));
    els.comparePct.textContent = `夜视揭露进度：${Math.round(sliderPct)}%`;

    // Target lock appears when doorway crack (around ~56%) is exposed!
    if (!state.sliderScareTriggered) {
      if (sliderPct >= 54) {
        els.irTargetBox.classList.add('locked');
        els.compareHintText.textContent = '⚠ 红外镜头在右侧门缝中锁定到静止人形轮廓，继续向右放大查看…';
        els.compareHintText.style.color = '#d9534f';
      } else {
        els.irTargetBox.classList.remove('locked');
      }

      // MICRO-JUMPSCARE TRIGGER past 76%!
      if (sliderPct >= 76) {
        state.sliderScareTriggered = true;
        sliderDragging = false;
        ensureAudioStarted();
        addInteractionDread(0.22);

        jumpscare.triggerMicroScare(() => {
          // After the shock flash, the hallway is suddenly EMPTY!
          els.compareNightImg.src = 'assets/cctv-corridor.jpg';
          els.irTargetBox.classList.remove('locked');
          els.irStatusRight.textContent = 'TARGET LOST · DOOR OPEN';
          els.compareHintText.textContent = '刚才门缝里的轮廓消失了。它没有退回走廊。';
          els.compareHintText.style.color = '#d9534f';
        });
      }
    }
  }

  // Initialize divider cleanly at 22%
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
      text: '[00:42:11] 主卧灯光关闭。毫米波锁定 1 名住户，心率 61 bpm，呼吸平稳。白噪音渐入。',
      action: () => {
        audio.playSoftTick();
        addInteractionDread(0.05);
      }
    },
    {
      text: '[01:55:04] 客厅红外传感器短促触发（持续 1.8 秒）。住户未醒来。407 号房间床头镜头画面已存档异常噪点。',
      action: () => {
        audio.playSoftTick();
        corruptResidentCard();
        addInteractionDread(0.10);
      }
    },
    {
      text: '[03:14:29] 声学告警：金属门执手被缓慢压下。卧室门向外侧推开 14 厘米。请仔细听——走廊里没有脚步声。',
      action: () => {
        corruptResidentCard();
        audio.playDoorCreak();
        jumpscare.triggerFlicker(1.2);
        addInteractionDread(0.14);
      }
    },
    {
      text: '[03:16:08] 主照明断电。移动鼠标（手电筒光束）扫视网页四周暗处——有些字只有在停电之后才看得见。',
      action: () => {
        corruptResidentCard();
        audio.playPowerCut();
        visuals.setFlashlight(true);
        addInteractionDread(0.18);
      }
    },
    {
      text: '[03:18:02] 极近距离告警：未知对象停在镜头前 0.18 米处。双呼吸频率完全重合。实时通道 CH-04 已在下方强制接通。',
      action: () => {
        corruptResidentCard();
        audio.playBreath(0, 0.72);
        audio.startHeartbeat(86);
        addInteractionDread(0.18);
      }
    }
  ];

  function corruptResidentCard() {
    if (state.residentCorrupted) return;
    state.residentCorrupted = true;
    els.residentCard.classList.add('corrupted');
    els.residentQuote.textContent = '“不是我睡得沉……是我听见床尾站着人，一整夜都不敢睁开眼睛。”';
    els.residentMeta.textContent = '407 号档案已封存 · 住户于次日搬离 · 设备仍在运行';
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
  // LURE #6: Final Live Corridor Monitor & 3-Click Light Switch Ritual Climax
  // --------------------------------------------------------------------------
  els.btnLightSwitch.addEventListener('click', () => {
    ensureAudioStarted();

    if (state.climaxStep === 0) {
      // CLICK 1: Bulb flickers -> Entity steps OUT into the corridor!
      state.climaxStep = 1;
      addInteractionDread(0.22);
      audio.playLightSwitch(true);
      audio.startHeartbeat(106);

      els.cctvBulbFlash.classList.remove('flickering');
      void els.cctvBulbFlash.offsetWidth;
      els.cctvBulbFlash.classList.add('flickering');

      setTimeout(() => {
        els.cctvScreen.classList.add('step-1');
        els.cctvHudDist.textContent = 'MOTION DETECTED · 2.1m';
        els.cctvHudLight.textContent = 'BALLAST FAULT';
        els.cctvCaption.textContent = '灯闪了两下又灭了。……走廊中间刚才是不是没人？';
        els.cctvSub.textContent = '对象面向镜头静止不动。是否再次尝试点亮走廊灯？';
        els.switchLabel.textContent = '再试一次开灯';
        els.switchDot.textContent = '◐';
      }, 210);
    } else if (state.climaxStep === 1) {
      // CLICK 2: Tense slow zoom-in + heavy close breathing right before final strike
      state.climaxStep = 2;
      addInteractionDread(0.25);
      audio.playLightSwitch(false);
      audio.playBreath(0.25, 0.78);
      audio.startHeartbeat(132);

      els.cctvScreen.classList.add('step-2');
      els.cctvHudDist.textContent = 'PROXIMITY CRITICAL · 0.6m';
      els.cctvHudLight.textContent = 'FLASH READY';
      els.cctvCaption.textContent = '它离镜头太近了。不要按最后一次。';
      els.cctvSub.textContent = '警告：强行触发补光灯将立即曝光近距物体。';
      els.switchLabel.textContent = '强行开启补光灯';
      els.switchDot.textContent = '●';
      els.btnLightSwitch.classList.add('danger-pulse');
    } else {
      // CLICK 3: MASTER FULL-SCREEN JUMPSCARE CLIMAX!
      state.climaxStep = 3;
      state.climaxCompleted = true;
      visuals.setFlashlight(false);

      jumpscare.triggerMasterJumpscare(
        {
          duration: getElapsedFormatted(),
          interactions: state.interactions + 1
        },
        () => {
          els.cctvCaption.textContent = '通道 CH-04 已断开。希望你今晚睡个好觉。';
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
    jumpscare.hideAftermath();
    audio.stopHeartbeat();
    visuals.setFlashlight(false);

    // Jump cleanly to top BEFORE re-enabling scroll dread so smooth-scroll
    // events from the bottom of the page never re-corrupt the freshly reset hero.
    window.scrollTo({ top: 0, behavior: 'auto' });

    // Reset full experience cleanly to serene luxury marketing mode
    state.scrollDread = 0;
    state.interactionDread = 0;
    state.totalDread = 0;
    state.stage = 0;
    state.interactions = 0;
    state.heroCorrupted = false;
    state.phantomSeen = false;
    state.sliderScareTriggered = false;
    state.residentCorrupted = false;
    state.climaxStep = 0;
    state.climaxCompleted = false;
    state.quizStep = 0;
    state.quizAnswers = [];
    state.startedAt = Date.now();

    document.body.setAttribute('data-stage', '0');
    document.body.classList.remove('hero-corrupted', 'flashlight-mode');
    document.documentElement.style.setProperty('--dread', '0');
    audio.updateDread(0);
    visuals.setDread(0);
    applyStageNarrative(0);
    els.footerStatus.textContent = 'BUILD 4.07 · ALL NIGHT SENSORS ARMED';

    // Restore Hero text
    els.heroEyebrow.textContent = 'STILLNESS ONE · 第三代居家深眠系统';
    els.heroTitle.innerHTML = '每一晚，都有人<br />静静倾听你的呼吸。';
    els.heroLead.textContent =
      '由哥本哈根声学实验室与苏黎世微动感知团队联合打造。STILLNESS One 静置床畔，以 60GHz 毫米波与自适应白噪音，为你隔绝凌晨三点的一切杂音与不安。';
    els.btnHeroAudio.textContent = '开启沉浸声景体验（建议佩戴耳机）';
    els.heroCapLeft.textContent = 'STILLNESS ONE · SUITE 01';
    els.heroCapRight.textContent = '07:15 AM · 静谧模式';
    els.metric3.textContent = '0.001 Lux';
    els.metric3Label.textContent = '全暗环境无感守望';

    // Restore Biometric Oscilloscope slider
    els.sensitivitySlider.value = '28';
    els.sensitivityVal.textContent = '28%';
    visuals.setSensitivity(28);
    els.oscAlert.classList.remove('visible');
    els.oscNote.classList.remove('warning');
    els.oscNote.textContent = '提示：将灵敏度调高至 60% 以上，可感知卧室门外的细微气流波动。';

    // Restore slider & resident card & archive log & quiz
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

    // Restore soundscape cards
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

    // Restore Live Corridor Monitor console
    els.cctvScreen.classList.remove('step-1', 'step-2');
    els.cctvHudDist.textContent = 'MOTION SENSOR: STANDBY';
    els.cctvHudLight.textContent = 'HALLWAY LIGHT: OFF';
    els.cctvCaption.textContent = '走廊灯光处于关闭状态。尽头的门似乎开着一条缝。';
    els.cctvSub.textContent = '提示：按下开关尝试点亮走廊灯，确认里面没有人。';
    els.switchLabel.textContent = '打开走廊灯';
    els.switchDot.textContent = '○';
    els.btnLightSwitch.classList.remove('danger-pulse');

    setTimeout(() => {
      state.isResetting = false;
      recalcDread();
    }, 120);
  });

  els.btnStayDark.addEventListener('click', () => {
    jumpscare.hideAftermath();
    visuals.setFlashlight(true);
    audio.updateDread(0.85);
  });

  // --------------------------------------------------------------------------
  // Live Clocks (Real local time + CCTV millisecond tick)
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

  // Scroll listener
  window.addEventListener('scroll', recalcDread, { passive: true });
  recalcDread();
})();
