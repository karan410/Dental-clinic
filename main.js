/**
 * Marigold Dental — Interactive Character & Editorial UI Logic
 *
 * 1. Smooth 60fps requestAnimationFrame eye/gaze tracking & head lean.
 * 2. Teeth proximity trigger (<= 110px from #char-mouth-group center):
 *    - Swaps browser cursor to custom SVG dental explorer angled toward teeth
 *    - Triggers worried eyebrows, shrunk pupils locked on tool, trembling mouth/teeth,
 *      glistening streaming tears, and witty cycling speech bubble.
 * 3. Touch fallback (3-second panicked animation on tap near mouth).
 * 4. Expandable hairline treatment rows (hover + click/tap).
 * 5. Minimalist client-side booking form validation with smooth confirmation.
 */

(function () {
  'use strict';

  /* -------------------------------------------------------------------------- */
  /* 1. Interactive Hero Character (60fps rAF Loop)                             */
  /* -------------------------------------------------------------------------- */
  const heroSvg = document.getElementById('hero-character');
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

  // Pointer & animation state
  const state = {
    hasPointer: false,
    pointerX: window.innerWidth * 0.5,
    pointerY: window.innerHeight * 0.4,
    // Interpolated eye offsets in SVG viewBox units
    curEyeLX: 0,
    curEyeLY: 0,
    curEyeRX: 0,
    curEyeRY: 0,
    // Interpolated head & brow motion
    curHeadX: 0,
    curHeadY: 0,
    curHeadRot: 0,
    curPanic: 0, // 0 (awkward grin) -> 1 (full panic)
    curPupilScale: 1,
    // Discrete panic state
    isPanicked: false,
    touchActive: false,
    touchTimerId: null,
    speechTimerId: null,
    speechIndex: 0
  };

  function lerp(current, target, factor) {
    return current + (target - current) * factor;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // Convert screen (clientX, clientY) coordinates into SVG viewBox coordinates
  function clientToSvgPoint(clientX, clientY) {
    if (!heroSvg) return { x: 210, y: 200 };
    const rect = heroSvg.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 210, y: 200 };
    const vb = heroSvg.viewBox.baseVal;
    return {
      x: ((clientX - rect.left) / rect.width) * vb.width,
      y: ((clientY - rect.top) / rect.height) * vb.height
    };
  }

  // Calculate elliptical pupil offset toward a target SVG coordinate
  function computeEyeOffset(eyeCx, eyeCy, targetX, targetY, maxRx, maxRy) {
    const dx = targetX - eyeCx;
    const dy = targetY - eyeCy;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.001) return { x: 0, y: 0 };

    // Smooth saturation so small movements register clearly while distant cursors hit rim gently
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
      // Even if already panicked, ensure cursor visibility matches pointer vs touch
      if (active && dentalCursor) {
        if (useCustomCursor) {
          document.body.classList.add('dental-tool-active');
          dentalCursor.classList.add('is-visible');
        } else {
          document.body.classList.remove('dental-tool-active');
          dentalCursor.classList.add('is-visible');
        }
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
    // Angle the explorer gently toward the mouth center so the sharp hook faces the teeth
    const angleRad = Math.atan2(mouthCenterY - clientY, mouthCenterX - clientX);
    const angleDeg = clamp((angleRad * 180) / Math.PI * 0.16, -24, 24);
    // Offset by (-8, -8) so the SVG explorer tip at (8,8) sits right under the pointer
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

  // Pointer listeners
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

  // Mobile / Touch fallback: tapping near the character's mouth triggers 3s panic
  if (heroSvg) {
    heroSvg.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType !== 'touch') return;
        const mouthCenter = getMouthScreenCenter();
        if (!mouthCenter) return;

        const dist = Math.hypot(e.clientX - mouthCenter.x, e.clientY - mouthCenter.y);
        // Generous tap radius on small touchscreens (~150px around mouth or character lower face)
        if (dist <= 165) {
          state.touchActive = true;
          state.hasPointer = true;
          // Position virtual dental tool just beside the mouth so user sees it on mobile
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
  }

  // Continuous 60fps animation loop
  function tick() {
    const mouthCenter = getMouthScreenCenter();

    // Check 110px proximity to mouth when pointer is active (desktop mouse)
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
      // Keep virtual mobile dental tool anchored nicely to mouth even if scrolled slightly
      positionDentalCursor(mouthCenter.x + 26, mouthCenter.y - 10, mouthCenter.x, mouthCenter.y);
    }

    // Gaze targets in SVG viewBox space
    let targetSvg = { x: 210, y: 184 };
    if (state.hasPointer) {
      targetSvg = clientToSvgPoint(state.pointerX, state.pointerY);
    }

    // Pupils lock tighter onto the dental instrument when panicked
    const maxRx = state.isPanicked ? 8.2 : 7.6;
    const maxRy = state.isPanicked ? 9.5 : 8.5;

    const targetLeft = state.hasPointer
      ? computeEyeOffset(168, 184, targetSvg.x, targetSvg.y, maxRx, maxRy)
      : { x: 0, y: 0 };
    const targetRight = state.hasPointer
      ? computeEyeOffset(252, 184, targetSvg.x, targetSvg.y, maxRx, maxRy)
      : { x: 0, y: 0 };

    // Smooth interpolation (snappier when panicked & tracking tool)
    const eyeLerp = state.isPanicked ? 0.28 : 0.16;
    state.curEyeLX = lerp(state.curEyeLX, targetLeft.x, eyeLerp);
    state.curEyeLY = lerp(state.curEyeLY, targetLeft.y, eyeLerp);
    state.curEyeRX = lerp(state.curEyeRX, targetRight.x, eyeLerp);
    state.curEyeRY = lerp(state.curEyeRY, targetRight.y, eyeLerp);

    // Subtle head shift toward cursor
    const headTargetX = state.hasPointer ? clamp((targetSvg.x - 210) * 0.022, -6, 6) : 0;
    const headTargetY = state.hasPointer ? clamp((targetSvg.y - 200) * 0.018, -5, 5) : 0;
    const headTargetRot = state.hasPointer ? clamp((targetSvg.x - 210) * 0.01, -2.5, 2.5) : 0;

    state.curHeadX = lerp(state.curHeadX, headTargetX, 0.1);
    state.curHeadY = lerp(state.curHeadY, headTargetY, 0.1);
    state.curHeadRot = lerp(state.curHeadRot, headTargetRot, 0.1);

    // Panic factor (0 -> 1) for eyebrows & pupil dilation/shrink
    state.curPanic = lerp(state.curPanic, state.isPanicked ? 1 : 0, 0.22);
    state.curPupilScale = lerp(state.curPupilScale, state.isPanicked ? 0.72 : 1, 0.22);

    // Apply transforms to SVG groups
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

    // Eyebrows: subtly follow vertical gaze, and shoot upward + tilt in worry when panicked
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

  /* -------------------------------------------------------------------------- */
  /* 2. Mobile Navigation Toggle                                                */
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
  /* 3. Treatments Editorial Hairline Accordion (Hover + Click)                 */
  /* -------------------------------------------------------------------------- */
  const treatmentRows = Array.from(document.querySelectorAll('[data-treatment]'));
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function setRowOpen(row, shouldOpen) {
    const btn = row.querySelector('button');
    row.classList.toggle('is-open', shouldOpen);
    if (btn) btn.setAttribute('aria-expanded', String(shouldOpen));
  }

  treatmentRows.forEach((row) => {
    const btn = row.querySelector('button');
    if (!btn) return;

    // Click pins open if hovered/closed, or unpins & closes if already pinned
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

    // Smooth hover preview on desktop pointers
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

  /* -------------------------------------------------------------------------- */
  /* 4. Minimalist Client-Side Booking Form                                     */
  /* -------------------------------------------------------------------------- */
  const bookingForm = document.getElementById('booking-form');
  const formError = document.getElementById('form-error');
  const formConfirmation = document.getElementById('form-confirmation');
  const confirmName = document.getElementById('confirm-name');
  const confirmTime = document.getElementById('confirm-time');
  const resetFormBtn = document.getElementById('reset-form-btn');

  if (bookingForm && formConfirmation) {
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
        formError.textContent = 'Please fill in all four lines so our team knows how to reach you.';
        formError.classList.remove('hidden');
        return;
      }

      if (phoneDigits.length < 7) {
        formError.textContent = 'Please enter a valid phone or WhatsApp number.';
        formError.classList.remove('hidden');
        return;
      }

      // Smoothly transition from form to local confirmation without reloading or external API calls
      confirmName.textContent = nameVal.split(' ')[0];
      confirmTime.textContent = timeVal;
      bookingForm.classList.add('opacity-0');

      window.setTimeout(() => {
        bookingForm.classList.add('hidden');
        bookingForm.classList.remove('opacity-0');
        formConfirmation.classList.remove('hidden');
        window.requestAnimationFrame(() => {
          formConfirmation.classList.add('is-visible');
        });
      }, 180);
    });

    if (resetFormBtn) {
      resetFormBtn.addEventListener('click', () => {
        bookingForm.reset();
        formError.classList.add('hidden');
        formConfirmation.classList.remove('is-visible');
        formConfirmation.classList.add('hidden');
        bookingForm.classList.remove('hidden');
      });
    }
  }
})();
