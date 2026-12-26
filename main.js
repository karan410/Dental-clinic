/**
 * Marigold Dental — Multi-Page & Tabbed Studio Interactive Engine
 *
 * 1. Distributed Studio Activity Tabs (index.html).
 * 2. Tab 1: Reference-inspired Smile Explorer + Pick Up Mirror Cure Animation.
 * 3. Tab 2: Nervous Patient 60fps Gaze Tracking + Interactive Action Buttons.
 * 4. Tab 3: Dental Anxiety Dial & Comfort Setup Picker.
 * 5. Treatments Hairline Accordion (treatments.html).
 * 6. Booking Form Validation & Direct WhatsApp Redirect (visit.html).
 */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '916280186396';

  /* -------------------------------------------------------------------------- */
  /* 1. Distributed Studio Activity Tabs (index.html)                           */
  /* -------------------------------------------------------------------------- */
  const tabButtons = Array.from(document.querySelectorAll('[data-activity-tab]'));
  const tabPanels = Array.from(document.querySelectorAll('[data-activity-panel]'));
  let activeTabId = 'smile-studio';

  function activateTab(tabId, updateHash) {
    if (!tabButtons.length || !tabPanels.length) return;
    activeTabId = tabId;

    tabButtons.forEach((btn) => {
      const isMatch = btn.dataset.activityTab === tabId;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.dataset.activityPanel === tabId;
      panel.classList.toggle('is-active', isMatch);
      panel.hidden = !isMatch;
    });

    // Clean up custom cursors whenever switching tabs
    document.body.classList.remove('mirror-tool-active', 'dental-tool-active');
    const mirrorCursor = document.getElementById('mirror-cursor');
    const dentalCursor = document.getElementById('dental-cursor');
    if (mirrorCursor) mirrorCursor.classList.remove('is-visible');
    if (dentalCursor) dentalCursor.classList.remove('is-visible');

    if (updateHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#${tabId}`);
    }
  }

  if (tabButtons.length) {
    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activateTab(btn.dataset.activityTab, true);
      });
    });

    const initialHash = window.location.hash.replace('#', '');
    if (['smile-studio', 'nervous-patient', 'comfort-checkin'].includes(initialHash)) {
      activateTab(initialHash, false);
    }
  }

  /* -------------------------------------------------------------------------- */
  /* 3. Tab 1: Interactive Smile Explorer & Dental Mirror Tool                  */
  /* -------------------------------------------------------------------------- */
  const smileStage = document.getElementById('smile-stage');
  if (smileStage) {
    const problemButtons = Array.from(document.querySelectorAll('[data-smile-problem]'));
    const diagnosisCard = document.getElementById('diagnosis-card');
    const diagnosisClose = document.getElementById('diagnosis-close');
    const diagnosisTitle = document.getElementById('diagnosis-title');
    const diagnosisStatus = document.getElementById('diagnosis-status');
    const diagnosisTreatment = document.getElementById('diagnosis-treatment');
    const diagnosisPrice = document.getElementById('diagnosis-price');
    const diagnosisBookLink = document.getElementById('diagnosis-book-link');
    const activeChipText = document.getElementById('active-chip-text');
    const hotspotEl = document.getElementById('tooth-hotspot');
    const sparkleEl = document.getElementById('smile-sparkle');
    const mirrorBtn = document.getElementById('pick-mirror-btn');
    const mirrorBtnLabel = document.getElementById('mirror-btn-label');
    const resetSmileBtn = document.getElementById('reset-smile-btn');
    const mirrorCursor = document.getElementById('mirror-cursor');
    const instructionPill = document.getElementById('smile-instruction-pill');

    const PROBLEMS = {
      'worn-enamel': {
        label: 'Worn Enamel',
        status: 'We can fix this',
        treatment: 'Veneers & Bonding',
        price: 'from ₹6,000',
        concernValue: 'Chipped tooth or smile refresh',
        x: '46%',
        y: '58%'
      },
      'chipped-edge': {
        label: 'Chipped Edge',
        status: 'We can fix this',
        treatment: 'Feather-Light Bonding',
        price: 'from ₹3,500',
        concernValue: 'Chipped tooth or smile refresh',
        x: '43.5%',
        y: '58.5%'
      },
      'chai-stain': {
        label: 'Chai & Coffee Stain',
        status: 'Easy 30-min glow',
        treatment: 'Sensitivity-Safe Whitening',
        price: 'from ₹6,000',
        concernValue: 'Chipped tooth or smile refresh',
        x: '47.5%',
        y: '57.5%'
      },
      'slightly-crooked': {
        label: 'Slightly Crooked',
        status: 'No metal braces needed',
        treatment: '3D Clear Aligners',
        price: 'from ₹38,000',
        concernValue: 'Clear aligners or implants',
        x: '41%',
        y: '58%'
      },
      'tiny-gap': {
        label: 'Tiny Tooth Gap',
        status: 'Seamless & reversible',
        treatment: 'Composite Edge Sculpt',
        price: 'from ₹4,000',
        concernValue: 'Chipped tooth or smile refresh',
        x: '45%',
        y: '57%'
      },
      'sensitive-molar': {
        label: 'Sensitive Molar',
        status: 'Zero-sting soothing care',
        treatment: 'Warm Desensitizing Seal',
        price: 'from ₹1,800',
        concernValue: 'Toothache or sensitivity',
        x: '51.5%',
        y: '57.5%'
      },
      'plaque-buildup': {
        label: 'Plaque Buildup',
        status: 'Zero harsh scraping',
        treatment: 'Warm-Water Mist Polish',
        price: 'from ₹1,500',
        concernValue: 'Routine cleaning & checkup',
        x: '49.5%',
        y: '59%'
      },
      'dull-shade': {
        label: 'Dull Enamel Shade',
        status: 'Natural warm brightness',
        treatment: 'Enamel Polish & Glow',
        price: 'from ₹5,500',
        concernValue: 'Chipped tooth or smile refresh',
        x: '45.5%',
        y: '57.5%'
      }
    };

    let currentProblemKey = 'worn-enamel';
    let mirrorPicked = false;
    const fixedProblems = new Set();

    function saveSelectedConcern(problem) {
      try {
        window.sessionStorage.setItem(
          'marigold_smile_problem',
          JSON.stringify({ label: problem.label, concernValue: problem.concernValue, treatment: problem.treatment })
        );
      } catch (_e) {
        // Ignore storage errors
      }
    }

    function renderProblem(key, shouldPopCard) {
      const data = PROBLEMS[key];
      if (!data) return;
      currentProblemKey = key;
      const isFixed = fixedProblems.has(key);

      problemButtons.forEach((btn) => {
        const match = btn.dataset.smileProblem === key;
        btn.classList.toggle('is-active', match);
        btn.classList.toggle('is-fixed', fixedProblems.has(btn.dataset.smileProblem));
        btn.setAttribute('aria-pressed', String(match));
      });

      if (diagnosisTitle) diagnosisTitle.textContent = data.label;
      if (diagnosisStatus) {
        diagnosisStatus.textContent = isFixed ? 'Fixed & sparkling!' : data.status;
        diagnosisStatus.classList.toggle('text-emerald-700', isFixed);
      }
      if (diagnosisTreatment) diagnosisTreatment.textContent = data.treatment;
      if (diagnosisPrice) diagnosisPrice.textContent = data.price;
      if (activeChipText) activeChipText.textContent = isFixed ? `${data.label} · Fixed` : data.label;

      if (diagnosisBookLink) {
        diagnosisBookLink.href = `visit.html?concern=${encodeURIComponent(data.concernValue)}&problem=${encodeURIComponent(data.label)}`;
      }
      saveSelectedConcern(data);

      if (hotspotEl) {
        hotspotEl.style.left = data.x;
        hotspotEl.style.top = data.y;
        hotspotEl.classList.add('is-visible');
        hotspotEl.classList.toggle('is-fixed', isFixed);
      }

      if (diagnosisCard) {
        diagnosisCard.classList.remove('is-hidden');
        if (shouldPopCard) {
          diagnosisCard.classList.remove('is-popping');
          void diagnosisCard.offsetWidth;
          diagnosisCard.classList.add('is-popping');
        }
      }
    }

    function triggerFixAnimation() {
      const data = PROBLEMS[currentProblemKey];
      if (!data) return;
      fixedProblems.add(currentProblemKey);
      renderProblem(currentProblemKey, true);

      if (sparkleEl) {
        sparkleEl.style.left = data.x;
        sparkleEl.style.top = data.y;
        sparkleEl.classList.remove('is-active');
        void sparkleEl.offsetWidth;
        sparkleEl.classList.add('is-active');
        window.setTimeout(() => sparkleEl.classList.remove('is-active'), 950);
      }

      if (instructionPill) {
        instructionPill.textContent = `Nice! ${data.label} polished — tap another problem or book a visit.`;
      }
    }

    function setMirrorPicked(picked) {
      mirrorPicked = picked;
      if (mirrorBtn) {
        mirrorBtn.classList.toggle('is-picked', picked);
        mirrorBtn.setAttribute('aria-pressed', String(picked));
      }
      if (mirrorBtnLabel) {
        mirrorBtnLabel.textContent = picked ? 'Mirror active — sweep tooth' : 'Pick up mirror';
      }
      if (!picked) {
        document.body.classList.remove('mirror-tool-active');
        if (mirrorCursor) mirrorCursor.classList.remove('is-visible');
      } else if (instructionPill) {
        instructionPill.textContent = 'Move the mirror over the glowing tooth spot (or tap it) to fix it!';
      }
    }

    problemButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        renderProblem(btn.dataset.smileProblem, true);
      });
    });

    if (diagnosisClose && diagnosisCard) {
      diagnosisClose.addEventListener('click', () => {
        diagnosisCard.classList.add('is-hidden');
      });
    }

    if (mirrorBtn) {
      mirrorBtn.addEventListener('click', () => {
        const nextState = !mirrorPicked;
        setMirrorPicked(nextState);
        // Touch-friendly fallback: if coarse pointer, also sweep-fix immediately so mobile tap feels magical
        if (nextState && window.matchMedia('(pointer: coarse)').matches) {
          triggerFixAnimation();
        }
      });
    }

    if (resetSmileBtn) {
      resetSmileBtn.addEventListener('click', () => {
        fixedProblems.clear();
        setMirrorPicked(false);
        if (instructionPill) {
          instructionPill.textContent = 'Tap each problem to see it, then grab the mirror and fix it';
        }
        renderProblem('worn-enamel', true);
      });
    }

    if (hotspotEl) {
      hotspotEl.addEventListener('click', () => {
        if (mirrorPicked) {
          triggerFixAnimation();
        } else {
          setMirrorPicked(true);
          triggerFixAnimation();
        }
      });
    }

    smileStage.addEventListener('mousemove', (e) => {
      if (!mirrorPicked || activeTabId !== 'smile-studio') return;
      document.body.classList.add('mirror-tool-active');
      if (mirrorCursor) {
        mirrorCursor.classList.add('is-visible');
        mirrorCursor.style.transform = `translate3d(${e.clientX - 16}px, ${e.clientY - 16}px, 0)`;
      }

      if (hotspotEl && !fixedProblems.has(currentProblemKey)) {
        const rect = hotspotEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        if (Math.hypot(e.clientX - cx, e.clientY - cy) <= 44) {
          triggerFixAnimation();
        }
      }
    });

    smileStage.addEventListener('mouseleave', () => {
      document.body.classList.remove('mirror-tool-active');
      if (mirrorCursor) mirrorCursor.classList.remove('is-visible');
    });

    renderProblem('worn-enamel', false);
  }

  /* -------------------------------------------------------------------------- */
  /* 4. Tab 2: Interactive Nervous Patient + Action Buttons                     */
  /* -------------------------------------------------------------------------- */
  const heroSvg = document.getElementById('hero-character');
  if (heroSvg) {
    const charHead = document.getElementById('char-head');
    const pupilLeft = document.getElementById('pupil-left');
    const pupilRight = document.getElementById('pupil-right');
    const browLeft = document.getElementById('brow-left');
    const browRight = document.getElementById('brow-right');
    const mouthGroup = document.getElementById('char-mouth-group');
    const dentalCursor = document.getElementById('dental-cursor');
    const speechBubble = document.getElementById('speech-bubble');
    const speechText = document.getElementById('speech-text');

    const btnTease = document.getElementById('char-btn-tease');
    const btnTea = document.getElementById('char-btn-tea');
    const btnCalm = document.getElementById('char-btn-calm');

    const PANIC_RADIUS_PX = 110;
    const SPEECH_LINES = [
      'Wait—I started flossing yesterday!',
      "Okay, okay, I'll book!"
    ];

    const state = {
      hasPointer: false,
      pointerX: window.innerWidth * 0.5,
      pointerY: window.innerHeight * 0.4,
      curEyeLX: 0,
      curEyeLY: 0,
      curEyeRX: 0,
      curEyeRY: 0,
      curHeadX: 0,
      curHeadY: 0,
      curHeadRot: 0,
      curPanic: 0,
      curPupilScale: 1,
      isPanicked: false,
      overrideActive: false,
      overrideTimerId: null,
      speechTimerId: null,
      speechIndex: 0
    };

    const lerp = (current, target, factor) => current + (target - current) * factor;
    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    function clientToSvgPoint(clientX, clientY) {
      const rect = heroSvg.getBoundingClientRect();
      if (!rect.width || !rect.height) return { x: 210, y: 200 };
      const vb = heroSvg.viewBox.baseVal;
      return {
        x: ((clientX - rect.left) / rect.width) * vb.width,
        y: ((clientY - rect.top) / rect.height) * vb.height
      };
    }

    function computeEyeOffset(eyeCx, eyeCy, targetX, targetY, maxRx, maxRy) {
      const dx = targetX - eyeCx;
      const dy = targetY - eyeCy;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.001) return { x: 0, y: 0 };
      const reach = clamp(dist / 120, 0, 1);
      const angle = Math.atan2(dy, dx);
      return {
        x: Math.cos(angle) * maxRx * reach,
        y: Math.sin(angle) * maxRy * reach
      };
    }

    function startSpeechCycle(customLine) {
      if (!speechBubble || !speechText) return;
      clearInterval(state.speechTimerId);
      if (customLine) {
        speechText.textContent = customLine;
        speechBubble.classList.add('is-visible');
        return;
      }
      state.speechIndex = 0;
      speechText.textContent = SPEECH_LINES[state.speechIndex];
      speechBubble.classList.add('is-visible');

      state.speechTimerId = window.setInterval(() => {
        state.speechIndex = (state.speechIndex + 1) % SPEECH_LINES.length;
        speechText.textContent = SPEECH_LINES[state.speechIndex];
      }, 2400);
    }

    function stopSpeechCycle() {
      if (!speechBubble) return;
      speechBubble.classList.remove('is-visible');
      clearInterval(state.speechTimerId);
      state.speechTimerId = null;
    }

    function setPanicMode(active, useCustomCursor) {
      if (state.isPanicked === active) {
        if (active && dentalCursor) {
          document.body.classList.toggle('dental-tool-active', Boolean(useCustomCursor));
          dentalCursor.classList.add('is-visible');
        }
        return;
      }

      state.isPanicked = active;
      if (active) {
        heroSvg.classList.remove('is-calm');
        heroSvg.classList.add('is-panicked');
        if (dentalCursor) dentalCursor.classList.add('is-visible');
        if (useCustomCursor) document.body.classList.add('dental-tool-active');
        startSpeechCycle();
      } else {
        heroSvg.classList.remove('is-panicked');
        document.body.classList.remove('dental-tool-active');
        if (dentalCursor) dentalCursor.classList.remove('is-visible');
        stopSpeechCycle();
      }
    }

    function positionDentalCursor(clientX, clientY, mouthCenterX, mouthCenterY) {
      if (!dentalCursor) return;
      const angleRad = Math.atan2(mouthCenterY - clientY, mouthCenterX - clientX);
      const angleDeg = clamp((angleRad * 180) / Math.PI * 0.16, -24, 24);
      dentalCursor.style.transform = `translate3d(${clientX - 8}px, ${clientY - 8}px, 0) rotate(${angleDeg}deg)`;
    }

    function getMouthScreenCenter() {
      const rect = mouthGroup ? mouthGroup.getBoundingClientRect() : null;
      if (!rect || !rect.width) return null;
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5
      };
    }

    if (btnTease) {
      btnTease.addEventListener('click', () => {
        const mouthCenter = getMouthScreenCenter();
        if (!mouthCenter) return;
        state.overrideActive = true;
        state.hasPointer = true;
        state.pointerX = mouthCenter.x + 28;
        state.pointerY = mouthCenter.y - 10;
        positionDentalCursor(state.pointerX, state.pointerY, mouthCenter.x, mouthCenter.y);
        setPanicMode(true, false);

        clearTimeout(state.overrideTimerId);
        state.overrideTimerId = window.setTimeout(() => {
          state.overrideActive = false;
          setPanicMode(false, false);
        }, 3000);
      });
    }

    if (btnTea) {
      btnTea.addEventListener('click', () => {
        clearTimeout(state.overrideTimerId);
        state.overrideActive = true;
        setPanicMode(false, false);
        heroSvg.classList.add('is-calm');
        startSpeechCycle('Ooh, cardamom tea? Wait—maybe this studio is actually nice!');
        state.overrideTimerId = window.setTimeout(() => {
          state.overrideActive = false;
          heroSvg.classList.remove('is-calm');
          stopSpeechCycle();
        }, 3200);
      });
    }

    if (btnCalm) {
      btnCalm.addEventListener('click', () => {
        clearTimeout(state.overrideTimerId);
        state.overrideActive = false;
        heroSvg.classList.remove('is-calm');
        setPanicMode(false, false);
        startSpeechCycle('Deep breath... Dr. Meera always pauses when I raise my hand.');
        state.overrideTimerId = window.setTimeout(() => stopSpeechCycle(), 2600);
      });
    }

    window.addEventListener(
      'mousemove',
      (e) => {
        if (activeTabId !== 'nervous-patient' || state.overrideActive) return;
        state.hasPointer = true;
        state.pointerX = e.clientX;
        state.pointerY = e.clientY;
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      if (state.overrideActive) return;
      state.hasPointer = false;
      setPanicMode(false, false);
    });

    heroSvg.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType !== 'touch') return;
        const mouthCenter = getMouthScreenCenter();
        if (!mouthCenter) return;
        if (Math.hypot(e.clientX - mouthCenter.x, e.clientY - mouthCenter.y) <= 165) {
          state.overrideActive = true;
          state.hasPointer = true;
          state.pointerX = mouthCenter.x + 26;
          state.pointerY = mouthCenter.y - 10;
          positionDentalCursor(state.pointerX, state.pointerY, mouthCenter.x, mouthCenter.y);
          setPanicMode(true, false);
          clearTimeout(state.overrideTimerId);
          state.overrideTimerId = window.setTimeout(() => {
            state.overrideActive = false;
            setPanicMode(false, false);
          }, 3000);
        }
      },
      { passive: true }
    );

    function tick() {
      if (activeTabId === 'nervous-patient') {
        const mouthCenter = getMouthScreenCenter();
        if (state.hasPointer && mouthCenter && !state.overrideActive) {
          const distToMouth = Math.hypot(
            state.pointerX - mouthCenter.x,
            state.pointerY - mouthCenter.y
          );
          if (distToMouth <= PANIC_RADIUS_PX) {
            setPanicMode(true, true);
            positionDentalCursor(state.pointerX, state.pointerY, mouthCenter.x, mouthCenter.y);
          } else {
            setPanicMode(false, false);
          }
        } else if (state.overrideActive && state.isPanicked && mouthCenter) {
          positionDentalCursor(mouthCenter.x + 28, mouthCenter.y - 10, mouthCenter.x, mouthCenter.y);
        }

        const targetSvg = state.hasPointer
          ? clientToSvgPoint(state.pointerX, state.pointerY)
          : { x: 210, y: 184 };

        const maxRx = state.isPanicked ? 8.2 : 7.6;
        const maxRy = state.isPanicked ? 9.5 : 8.5;

        const targetLeft = state.hasPointer
          ? computeEyeOffset(168, 184, targetSvg.x, targetSvg.y, maxRx, maxRy)
          : { x: 0, y: 0 };
        const targetRight = state.hasPointer
          ? computeEyeOffset(252, 184, targetSvg.x, targetSvg.y, maxRx, maxRy)
          : { x: 0, y: 0 };

        const eyeLerp = state.isPanicked ? 0.28 : 0.16;
        state.curEyeLX = lerp(state.curEyeLX, targetLeft.x, eyeLerp);
        state.curEyeLY = lerp(state.curEyeLY, targetLeft.y, eyeLerp);
        state.curEyeRX = lerp(state.curEyeRX, targetRight.x, eyeLerp);
        state.curEyeRY = lerp(state.curEyeRY, targetRight.y, eyeLerp);

        const headTargetX = state.hasPointer ? clamp((targetSvg.x - 210) * 0.022, -6, 6) : 0;
        const headTargetY = state.hasPointer ? clamp((targetSvg.y - 200) * 0.018, -5, 5) : 0;
        const headTargetRot = state.hasPointer ? clamp((targetSvg.x - 210) * 0.01, -2.5, 2.5) : 0;

        state.curHeadX = lerp(state.curHeadX, headTargetX, 0.1);
        state.curHeadY = lerp(state.curHeadY, headTargetY, 0.1);
        state.curHeadRot = lerp(state.curHeadRot, headTargetRot, 0.1);
        state.curPanic = lerp(state.curPanic, state.isPanicked ? 1 : 0, 0.22);
        state.curPupilScale = lerp(state.curPupilScale, state.isPanicked ? 0.72 : 1, 0.22);

        if (charHead) {
          charHead.setAttribute(
            'transform',
            `translate(${state.curHeadX.toFixed(2)}, ${state.curHeadY.toFixed(2)}) rotate(${state.curHeadRot.toFixed(2)} 210 210)`
          );
        }
        if (pupilLeft) {
          pupilLeft.setAttribute(
            'transform',
            `translate(${(168 + state.curEyeLX).toFixed(2)}, ${(184 + state.curEyeLY).toFixed(2)}) scale(${state.curPupilScale.toFixed(3)}) translate(-168, -184)`
          );
        }
        if (pupilRight) {
          pupilRight.setAttribute(
            'transform',
            `translate(${(252 + state.curEyeRX).toFixed(2)}, ${(184 + state.curEyeRY).toFixed(2)}) scale(${state.curPupilScale.toFixed(3)}) translate(-252, -184)`
          );
        }

        const gazeBrowY = clamp((state.curEyeLY + state.curEyeRY) * 0.18, -2.2, 2.2);
        const panicLift = -10.5 * state.curPanic;
        const panicTilt = 11 * state.curPanic;
        if (browLeft) {
          browLeft.setAttribute(
            'transform',
            `translate(0, ${(gazeBrowY + panicLift).toFixed(2)}) rotate(${(-panicTilt).toFixed(2)} 167 151)`
          );
        }
        if (browRight) {
          browRight.setAttribute(
            'transform',
            `translate(0, ${(gazeBrowY + panicLift).toFixed(2)}) rotate(${panicTilt.toFixed(2)} 253 151)`
          );
        }
      }

      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  /* -------------------------------------------------------------------------- */
  /* 5. Tab 3: Dental Anxiety Dial & Comfort Setup Picker                       */
  /* -------------------------------------------------------------------------- */
  const anxietySlider = document.getElementById('anxiety-slider');
  const comfortPills = Array.from(document.querySelectorAll('.comfort-pill'));
  if (anxietySlider || comfortPills.length) {
    const anxietyScoreLabel = document.getElementById('anxiety-score-label');
    const anxietyMessage = document.getElementById('anxiety-message');
    const comfortSummary = document.getElementById('comfort-summary');
    const comfortWhatsAppBtn = document.getElementById('comfort-whatsapp-btn');

    const selectedComforts = new Set(['Warm Water Rinse']);

    function getAnxietyCopy(level) {
      if (level <= 3) {
        return {
          badge: `${level}/10 · Pretty Chill`,
          text: "Lovely! We'll keep things breezy, warm, and unhurried with zero surprise charges."
        };
      }
      if (level <= 7) {
        return {
          badge: `${level}/10 · Butterflies`,
          text: 'Totally normal. Dr. Meera walks you through every sound first and pauses whenever you raise a hand.'
        };
      }
      return {
        badge: `${level}/10 · Sweaty Palms`,
        text: 'We hear you—honestly. Book a "just talk first" chat with zero instruments on day one.'
      };
    }

    function syncComfortState() {
      const level = anxietySlider ? Number(anxietySlider.value) : 6;
      const copy = getAnxietyCopy(level);
      if (anxietyScoreLabel) anxietyScoreLabel.textContent = copy.badge;
      if (anxietyMessage) anxietyMessage.textContent = copy.text;

      const comfortsList = Array.from(selectedComforts);
      const summaryText = comfortsList.length ? comfortsList.join(', ') : 'Just a calm studio';
      if (comfortSummary) comfortSummary.textContent = summaryText;

      try {
        window.sessionStorage.setItem(
          'marigold_comfort_setup',
          JSON.stringify({ anxietyLevel: level, comforts: comfortsList })
        );
      } catch (_e) {
        // Ignore storage errors
      }

      if (comfortWhatsAppBtn) {
        const msg = `Hi Marigold Dental! My comfort level is ${level}/10 and I'd love: ${summaryText}. Can we plan a gentle visit?`;
        comfortWhatsAppBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
      }
    }

    if (anxietySlider) anxietySlider.addEventListener('input', syncComfortState);

    comfortPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const label = pill.dataset.comfort;
        if (!label) return;
        if (selectedComforts.has(label)) {
          selectedComforts.delete(label);
          pill.classList.remove('is-selected');
          pill.setAttribute('aria-pressed', 'false');
        } else {
          selectedComforts.add(label);
          pill.classList.add('is-selected');
          pill.setAttribute('aria-pressed', 'true');
        }
        syncComfortState();
      });
    });

    syncComfortState();
  }

  /* -------------------------------------------------------------------------- */
  /* 6. Treatments Editorial Hairline Accordion (treatments.html)               */
  /* -------------------------------------------------------------------------- */
  const treatmentRows = Array.from(document.querySelectorAll('[data-treatment]'));
  if (treatmentRows.length) {
    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    function setRowOpen(row, shouldOpen) {
      const btn = row.querySelector('button');
      row.classList.toggle('is-open', shouldOpen);
      if (btn) btn.setAttribute('aria-expanded', String(shouldOpen));
    }

    treatmentRows.forEach((row) => {
      const btn = row.querySelector('button');
      if (!btn) return;

      btn.addEventListener('click', () => {
        const isPinned = row.dataset.pinned === 'true';
        treatmentRows.forEach((other) => {
          if (other !== row) {
            other.dataset.pinned = 'false';
            setRowOpen(other, false);
          }
        });
        if (isPinned) {
          row.dataset.pinned = 'false';
          setRowOpen(row, false);
        } else {
          row.dataset.pinned = 'true';
          setRowOpen(row, true);
        }
      });

      if (supportsHover) {
        row.addEventListener('mouseenter', () => setRowOpen(row, true));
        row.addEventListener('mouseleave', () => {
          if (row.dataset.pinned !== 'true') setRowOpen(row, false);
        });
      }
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 7. Booking Form Validation & Direct WhatsApp Redirect (visit.html)         */
  /* -------------------------------------------------------------------------- */
  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    const formError = document.getElementById('form-error');
    const formConfirmation = document.getElementById('form-confirmation');
    const confirmName = document.getElementById('confirm-name');
    const whatsappFallbackLink = document.getElementById('whatsapp-redirect-link');
    const comfortBanner = document.getElementById('saved-comfort-banner');
    const comfortBannerText = document.getElementById('saved-comfort-text');
    const concernSelect = document.getElementById('patient-concern');

    let savedSetupNote = '';

    // Pre-fill concern from Smile Explorer query params or saved comfort setup
    const params = new URLSearchParams(window.location.search);
    const paramConcern = params.get('concern');
    const paramProblem = params.get('problem');

    if (paramConcern && concernSelect) {
      concernSelect.value = paramConcern;
    }

    try {
      const rawComfort = window.sessionStorage.getItem('marigold_comfort_setup');
      const noteParts = [];
      if (paramProblem) noteParts.push(`Smile focus: ${paramProblem}`);
      if (rawComfort) {
        const parsed = JSON.parse(rawComfort);
        if (parsed && (parsed.anxietyLevel || (parsed.comforts && parsed.comforts.length))) {
          const comforts = parsed.comforts && parsed.comforts.length ? parsed.comforts.join(', ') : 'Gentle pace';
          noteParts.push(`Anxiety ${parsed.anxietyLevel || 6}/10 · Comforts: ${comforts}`);
        }
      }
      if (noteParts.length) {
        savedSetupNote = noteParts.join(' | ');
        if (comfortBanner && comfortBannerText) {
          comfortBannerText.textContent = savedSetupNote;
          comfortBanner.classList.remove('hidden');
        }
      }
    } catch (_e) {
      // Ignore storage access errors
    }

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formError.classList.add('hidden');
      formError.textContent = '';

      const nameVal = document.getElementById('patient-name').value.trim();
      const phoneVal = document.getElementById('patient-phone').value.trim();
      const concernVal = document.getElementById('patient-concern').value;
      const timeVal = document.getElementById('preferred-time').value.trim();
      const phoneDigits = phoneVal.replace(/\D/g, '');

      if (!nameVal || !phoneVal || !concernVal || !timeVal) {
        formError.textContent = 'Please fill in all four lines before sending to WhatsApp.';
        formError.classList.remove('hidden');
        return;
      }

      if (phoneDigits.length < 7) {
        formError.textContent = 'Please enter a valid phone or WhatsApp number.';
        formError.classList.remove('hidden');
        return;
      }

      const lines = [
        "Hi Marigold Dental! I'd like to book a gentle visit:",
        `Name: ${nameVal}`,
        `Phone: ${phoneVal}`,
        `Concern: ${concernVal}`,
        `Preferred Time: ${timeVal}`
      ];
      if (savedSetupNote) {
        lines.push(`Studio Comfort Note: ${savedSetupNote}`);
      }

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

      if (confirmName) confirmName.textContent = nameVal.split(' ')[0];
      if (whatsappFallbackLink) whatsappFallbackLink.href = whatsappUrl;
      bookingForm.dataset.whatsappUrl = whatsappUrl;

      if (formConfirmation) {
        formConfirmation.classList.remove('hidden');
        window.requestAnimationFrame(() => formConfirmation.classList.add('is-visible'));
      }

      // Direct redirect to WhatsApp with the filled form ready to send
      window.location.href = whatsappUrl;
    });
  }
})();
