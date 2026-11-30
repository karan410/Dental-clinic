/**
 * Marigold Dental — Multi-Page Interactive Engine
 *
 * 1. Mobile Navigation Toggle (all pages).
 * 2. Hero Character 60fps Gaze Tracking & Proximity Dental Explorer (index.html).
 * 3. Activity 2: Gentle Polish Mini-Game (index.html).
 * 4. Activity 3: Dental Anxiety Check-In Dial & Comfort Setup Picker (index.html).
 * 5. Expandable Hairline Treatment Rows (treatments.html).
 * 6. Booking Form Validation & Direct WhatsApp Redirect (visit.html).
 */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '916280186396';

  /* -------------------------------------------------------------------------- */
  /* 1. Mobile Navigation Toggle (Shared across all pages)                      */
  /* -------------------------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = !mobileNav.classList.contains('hidden');
      mobileNav.classList.toggle('hidden', isOpen);
      mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileNav.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 2. Interactive Hero Character (60fps rAF Loop on index.html)               */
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
      touchActive: false,
      touchTimerId: null,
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

    function startSpeechCycle() {
      if (!speechBubble || !speechText) return;
      state.speechIndex = 0;
      speechText.textContent = SPEECH_LINES[state.speechIndex];
      speechBubble.classList.add('is-visible');

      clearInterval(state.speechTimerId);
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
          if (useCustomCursor) {
            document.body.classList.add('dental-tool-active');
          } else {
            document.body.classList.remove('dental-tool-active');
          }
          dentalCursor.classList.add('is-visible');
        }
        return;
      }

      state.isPanicked = active;
      if (active) {
        heroSvg.classList.add('is-panicked');
        if (dentalCursor) dentalCursor.classList.add('is-visible');
        if (useCustomCursor) {
          document.body.classList.add('dental-tool-active');
        }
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
      if (!mouthGroup) return null;
      const rect = mouthGroup.getBoundingClientRect();
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5
      };
    }

    window.addEventListener(
      'mousemove',
      (e) => {
        if (state.touchActive) return;
        state.hasPointer = true;
        state.pointerX = e.clientX;
        state.pointerY = e.clientY;
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      if (state.touchActive) return;
      state.hasPointer = false;
      setPanicMode(false, false);
    });

    heroSvg.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType !== 'touch') return;
        const mouthCenter = getMouthScreenCenter();
        if (!mouthCenter) return;
        const dist = Math.hypot(e.clientX - mouthCenter.x, e.clientY - mouthCenter.y);
        if (dist <= 165) {
          state.touchActive = true;
          state.hasPointer = true;
          const toolX = mouthCenter.x + 26;
          const toolY = mouthCenter.y - 10;
          state.pointerX = toolX;
          state.pointerY = toolY;

          positionDentalCursor(toolX, toolY, mouthCenter.x, mouthCenter.y);
          setPanicMode(true, false);

          clearTimeout(state.touchTimerId);
          state.touchTimerId = window.setTimeout(() => {
            state.touchActive = false;
            setPanicMode(false, false);
          }, 3000);
        }
      },
      { passive: true }
    );

    function tick() {
      const mouthCenter = getMouthScreenCenter();

      if (state.hasPointer && mouthCenter && !state.touchActive) {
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
      } else if (state.touchActive && mouthCenter) {
        positionDentalCursor(mouthCenter.x + 26, mouthCenter.y - 10, mouthCenter.x, mouthCenter.y);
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

      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  /* -------------------------------------------------------------------------- */
  /* 3. Activity 2: Gentle Polish Mini-Activity (index.html)                    */
  /* -------------------------------------------------------------------------- */
  const polishStage = document.getElementById('polish-activity');
  if (polishStage) {
    const spots = Array.from(polishStage.querySelectorAll('.polish-spot'));
    const sparkles = Array.from(polishStage.querySelectorAll('.tooth-sparkle'));
    const polishCount = document.getElementById('polish-count');
    const polishNote = document.getElementById('polish-note');
    const polishReset = document.getElementById('polish-reset');

    const SPOT_NOTES = {
      stain: 'Warm-water ultrasonic mist lifts chai and coffee tint gently—zero harsh scraping.',
      crumb: 'Soft air-polishing brushes away trapped snacks in seconds without poking sensitive gums.',
      plaque: 'Smooth pearl polishing seals tiny rough spots so teeth feel glassy and calm.'
    };

    let cleanedSet = new Set();

    function updatePolishUI(lastKey) {
      const count = cleanedSet.size;
      if (polishCount) polishCount.textContent = `${count} of ${spots.length} gently polished`;

      if (count === spots.length) {
        if (polishNote) {
          polishNote.textContent =
            'All clean! That took zero scary drills—just warm mist and soft polish. Ready for the real thing?';
        }
        sparkles.forEach((s) => s.classList.add('is-visible'));
        if (polishReset) polishReset.classList.remove('hidden');
      } else if (lastKey && SPOT_NOTES[lastKey]) {
        if (polishNote) polishNote.textContent = SPOT_NOTES[lastKey];
      }
    }

    spots.forEach((spot) => {
      const cleanSpot = () => {
        const key = spot.dataset.spot;
        if (cleanedSet.has(key)) return;
        cleanedSet.add(key);
        spot.classList.add('is-cleaned');
        spot.setAttribute('aria-pressed', 'true');
        updatePolishUI(key);
      };

      spot.addEventListener('click', cleanSpot);
      spot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          cleanSpot();
        }
      });
    });

    if (polishReset) {
      polishReset.addEventListener('click', () => {
        cleanedSet = new Set();
        spots.forEach((s) => {
          s.classList.remove('is-cleaned');
          s.setAttribute('aria-pressed', 'false');
        });
        sparkles.forEach((s) => s.classList.remove('is-visible'));
        if (polishCount) polishCount.textContent = `0 of ${spots.length} gently polished`;
        if (polishNote) {
          polishNote.textContent =
            'Tap any of the 3 spots on our 3D tooth to see how gentle warm-water mist handles them.';
        }
        polishReset.classList.add('hidden');
      });
    }
  }

  /* -------------------------------------------------------------------------- */
  /* 4. Activity 3: Dental Anxiety Dial & Comfort Setup Picker (index.html)     */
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
        // Ignore storage errors in private contexts
      }

      if (comfortWhatsAppBtn) {
        const msg = `Hi Marigold Dental! My comfort level is ${level}/10 and I'd love: ${summaryText}. Can we plan a gentle visit?`;
        comfortWhatsAppBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
      }
    }

    if (anxietySlider) {
      anxietySlider.addEventListener('input', syncComfortState);
    }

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
  /* 5. Treatments Editorial Hairline Accordion (treatments.html)               */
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
        row.addEventListener('mouseenter', () => {
          setRowOpen(row, true);
        });
        row.addEventListener('mouseleave', () => {
          if (row.dataset.pinned !== 'true') {
            setRowOpen(row, false);
          }
        });
      }
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 6. Booking Form Validation & Direct WhatsApp Redirect (visit.html)         */
  /* -------------------------------------------------------------------------- */
  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    const formError = document.getElementById('form-error');
    const formConfirmation = document.getElementById('form-confirmation');
    const confirmName = document.getElementById('confirm-name');
    const whatsappFallbackLink = document.getElementById('whatsapp-redirect-link');
    const comfortBanner = document.getElementById('saved-comfort-banner');
    const comfortBannerText = document.getElementById('saved-comfort-text');

    let savedSetupNote = '';
    try {
      const raw = window.sessionStorage.getItem('marigold_comfort_setup');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.anxietyLevel || (parsed.comforts && parsed.comforts.length))) {
          const comforts = parsed.comforts && parsed.comforts.length ? parsed.comforts.join(', ') : 'Gentle pace';
          savedSetupNote = `Anxiety ${parsed.anxietyLevel || 5}/10 · Comforts: ${comforts}`;
          if (comfortBanner && comfortBannerText) {
            comfortBannerText.textContent = savedSetupNote;
            comfortBanner.classList.remove('hidden');
          }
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
        window.requestAnimationFrame(() => {
          formConfirmation.classList.add('is-visible');
        });
      }

      // Redirect directly to WhatsApp with the filled form pre-populated
      window.location.href = whatsappUrl;
    });
  }
})();
