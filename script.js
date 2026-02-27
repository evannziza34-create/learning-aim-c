/* ============================================
   King David Academy – Web Practical 2025
   script.js | Author: Student
   ============================================ */

/* ── Utility ── */
const $ = id => document.getElementById(id);

/* ════════════════════════════════════════════
   SCROLL-REVEAL  –  IntersectionObserver
   Watches every .reveal, .reveal-left,
   .reveal-right, .reveal-scale element and
   adds the .visible class once it enters
   the viewport, triggering the CSS transition.
════════════════════════════════════════════ */
(function initScrollReveal() {
  const selectors = '.reveal, .reveal-left, .reveal-right, .reveal-scale';
  const targets = document.querySelectorAll(selectors);
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          /* Stop watching once revealed – no re-animation on scroll up */
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,   /* trigger when 12% of element is visible */
      rootMargin: '0px 0px -40px 0px'
    }
  );

  targets.forEach(el => observer.observe(el));
})();

/* ════════════════════════════════════════════
   PARALLAX  –  requestAnimationFrame loop
   Shifts the ::before pseudo-element of
   .hero-banner and each .bg-strip on scroll
   to create a depth effect.
════════════════════════════════════════════ */
(function initParallax() {
  /* Collect all parallax containers */
  const parallaxEls = document.querySelectorAll('.hero-banner, .bg-strip');
  if (!parallaxEls.length) return;

  let ticking = false;

  function applyParallax() {
    const scrollY = window.pageYOffset;

    parallaxEls.forEach(el => {
      const rect   = el.getBoundingClientRect();
      const elTop  = rect.top + scrollY;
      /* How far the element's centre is from viewport centre */
      const offset = (scrollY - elTop) * 0.28;

      /* We can't directly style ::before in JS, so we use a
         CSS custom property that the ::before reads.
         Alternatively we clone the image as a real child div. */
      el.style.setProperty('--parallax-y', `${offset}px`);
    });

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(applyParallax);
      ticking = true;
    }
  }, { passive: true });

  applyParallax(); /* run once on load */
})();

/* ── Update CSS so ::before can read --parallax-y ──
   We inject a small <style> block so the pseudo-element
   actually moves (JS can't style ::before directly).     */
(function injectParallaxStyle() {
  const s = document.createElement('style');
  s.textContent = `
    .hero-banner::before,
    .bg-strip::before {
      transform: translateY(var(--parallax-y, 0px));
    }
  `;
  document.head.appendChild(s);
})();

/* ════════════════════════════════════════════
   1. LIVE CLOCK
════════════════════════════════════════════ */
function updateClock() {
  const el = $('clock');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleString('en-ZA', {
    weekday: 'short', year: 'numeric', month: 'short',
    day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
}
updateClock();
setInterval(updateClock, 1000);

/* ════════════════════════════════════════════
   2. TOGGLE LIGHT / DARK MODE
════════════════════════════════════════════ */
function toggleMode() {
  document.body.classList.toggle('light-mode');
  const btn = $('toggleMode');
  if (btn) btn.textContent = document.body.classList.contains('light-mode')
    ? '🌙 Dark Mode' : '☀️ Light Mode';
}

/* ════════════════════════════════════════════
   3. BUTTON CLICK ALERT
════════════════════════════════════════════ */
function showAlert() {
  alert('🎉 Button clicked! JavaScript is working perfectly.');
}

/* ════════════════════════════════════════════
   4. CHANGE HEADING TEXT
════════════════════════════════════════════ */
let changed = false;
function changeText() {
  const el = $('dynamicText');
  if (!el) return;
  changed = !changed;
  el.textContent = changed
    ? '✅ Text changed by JavaScript!'
    : 'Click the button to change this text.';
  el.style.color = changed ? 'var(--accent)' : 'var(--muted)';
}

/* ════════════════════════════════════════════
   5. CYCLE BACKGROUND COLOUR
════════════════════════════════════════════ */
const bgColors = ['#0d1117', '#0f1923', '#1a0d2e', '#0d1f0d', '#1f1500'];
let bgIndex = 0;
function changeBg() {
  bgIndex = (bgIndex + 1) % bgColors.length;
  document.body.style.setProperty('--bg', bgColors[bgIndex]);
  document.body.style.background = bgColors[bgIndex];
}

/* ════════════════════════════════════════════
   6. SHOW / HIDE SECTION
════════════════════════════════════════════ */
function toggleSection() {
  const sec = $('hiddenSection');
  const btn = $('toggleSection');
  if (!sec) return;
  const isHidden = sec.style.display === 'none' || sec.style.display === '';
  sec.style.display = isHidden ? 'block' : 'none';
  if (btn) btn.textContent = isHidden ? '🙈 Hide Section' : '👁️ Show Section';
}

/* ════════════════════════════════════════════
   FORM VALIDATION  (contact.html – Task 4)
════════════════════════════════════════════ */
function validateForm(e) {
  e.preventDefault();

  const name    = $('fullName');
  const email   = $('email');
  const message = $('message');
  const success = $('successAlert');
  const error   = $('errorAlert');

  success.style.display = 'none';
  error.style.display   = 'none';
  clearErrors();

  let valid = true;

  /* Check: Full Name not empty */
  if (!name.value.trim()) {
    showFieldError('nameError', 'Full name is required.');
    valid = false;
  }

  /* Check: Email not empty AND contains @ */
  if (!email.value.trim()) {
    showFieldError('emailError', 'Email address is required.');
    valid = false;
  } else if (!email.value.includes('@')) {
    showFieldError('emailError', 'Email must contain "@".');
    valid = false;
  }

  /* Check: Message not empty */
  if (!message.value.trim()) {
    showFieldError('messageError', 'Message cannot be empty.');
    valid = false;
  }

  if (valid) {
    success.style.display = 'block';
    success.textContent = `✅ Thank you, ${name.value.trim()}! Your message was sent.`;
    e.target.reset();
  } else {
    error.style.display = 'block';
    error.textContent = '❌ Please fix the errors above and try again.';
  }
}

function showFieldError(id, msg) {
  const el = $(id);
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

function clearErrors() {
  ['nameError', 'emailError', 'messageError'].forEach(id => {
    const el = $(id);
    if (el) el.style.display = 'none';
  });
}

/* Attach form listener if on contact page */
const form = $('contactForm');
if (form) form.addEventListener('submit', validateForm);

/* ── Nav: highlight active link ── */
(function markActive() {
  const path = window.location.pathname;
  document.querySelectorAll('nav ul li a').forEach(a => {
    if (a.getAttribute('href') === 'contact.html' && path.includes('contact')) {
      a.classList.add('active');
    } else if (a.getAttribute('href') === 'index.html' && !path.includes('contact')) {
      a.classList.add('active');
    }
  });
})();
