/**
 * WINSTONE PRIME — CRM Email System · Shared JavaScript
 * Version 1.0 | Professional Forex/CFD Broker CRM
 *
 * Handles: copy-to-clipboard, OTP countdown, tooltips,
 * template preview mode, print helpers, animation on scroll
 */

(function () {
  'use strict';

  /* ── 1. Copy to Clipboard ── */
  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-copy');
        var el = document.getElementById(target) || btn.closest('[data-copy-parent]');
        var text = el ? (el.getAttribute('data-copy-value') || el.textContent.trim()) : target;

        if (text === target && !document.getElementById(target)) {
          text = btn.getAttribute('data-copy');
        }

        if (el && el.hasAttribute('data-copy-value')) {
          text = el.getAttribute('data-copy-value');
        } else if (document.getElementById(target)) {
          text = document.getElementById(target).textContent.trim();
        }

        navigator.clipboard.writeText(text).then(function () {
          var original = btn.textContent;
          btn.textContent = '✓ Copied';
          btn.style.color = 'var(--wp-success)';
          btn.style.borderColor = 'var(--wp-success)';
          setTimeout(function () {
            btn.textContent = original;
            btn.style.color = '';
            btn.style.borderColor = '';
          }, 1800);
        }).catch(function () {
          // Fallback for older browsers
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          var original = btn.textContent;
          btn.textContent = '✓ Copied';
          setTimeout(function () { btn.textContent = original; }, 1800);
        });
      });
    });
  }

  /* ── 2. OTP Countdown Timer ── */
  function initOtpCountdown() {
    var timers = document.querySelectorAll('[data-otp-expires]');
    timers.forEach(function (el) {
      var expiresIn = parseInt(el.getAttribute('data-otp-expires'), 10) || 300; // seconds
      var remaining = expiresIn;

      function formatTime(s) {
        var m = Math.floor(s / 60);
        var sec = s % 60;
        return m + ':' + (sec < 10 ? '0' : '') + sec;
      }

      function tick() {
        if (remaining <= 0) {
          el.textContent = 'Code expired — please request a new one';
          el.style.color = 'var(--wp-danger)';
          return;
        }
        el.textContent = 'Expires in ' + formatTime(remaining);
        remaining--;
        setTimeout(tick, 1000);
      }

      tick();
    });
  }

  /* ── 3. Animated Number Counters ── */
  function animateNumbers() {
    var els = document.querySelectorAll('[data-count-to]');
    els.forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count-to'));
      var prefix = el.getAttribute('data-prefix') || '';
      var suffix = el.getAttribute('data-suffix') || '';
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var duration = 1200;
      var start = performance.now();

      function step(now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = (target * eased).toFixed(decimals);
        el.textContent = prefix + Number(current).toLocaleString('en-US', { minimumFractionDigits: decimals }) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ── 4. Margin Bar Animation ── */
  function animateMarginBars() {
    document.querySelectorAll('.margin-fill[data-width]').forEach(function (bar) {
      var w = bar.getAttribute('data-width') || '0';
      bar.style.width = '0%';
      setTimeout(function () {
        bar.style.width = w + '%';
      }, 200);
    });
  }

  /* ── 5. Tooltip System ── */
  function initTooltips() {
    var tooltip = document.createElement('div');
    tooltip.className = 'wp-tooltip';
    tooltip.style.cssText = [
      'position:fixed;z-index:9999;padding:6px 12px;',
      'background:#111827;border:1px solid rgba(200,169,110,0.3);',
      'border-radius:6px;font-size:12px;color:#E2C99A;',
      'pointer-events:none;opacity:0;transition:opacity 0.15s;',
      'font-family:"DM Sans",sans-serif;max-width:220px;line-height:1.4;'
    ].join('');
    document.body.appendChild(tooltip);

    document.querySelectorAll('[data-tooltip]').forEach(function (el) {
      el.addEventListener('mouseenter', function (e) {
        tooltip.textContent = el.getAttribute('data-tooltip');
        tooltip.style.opacity = '1';
        position(e);
      });
      el.addEventListener('mousemove', position);
      el.addEventListener('mouseleave', function () {
        tooltip.style.opacity = '0';
      });
    });

    function position(e) {
      var x = e.clientX + 12;
      var y = e.clientY - 30;
      if (x + 220 > window.innerWidth) x = e.clientX - 230;
      tooltip.style.left = x + 'px';
      tooltip.style.top  = y + 'px';
    }
  }

  /* ── 6. Scroll Reveal Animation ── */
  function initScrollReveal() {
    if (!('IntersectionObserver' in window)) return;

    var items = document.querySelectorAll('.email-card, .detail-card, .alert-box, .btn-wrap');
    items.forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(16px)';
      el.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          setTimeout(function () {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          }, i * 60);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ── 7. Print Helper ── */
  window.wpPrint = function () {
    window.print();
  };

  /* ── 8. Template Preview Mode (browser only) ── */
  function initPreviewBadge() {
    if (document.querySelector('[data-preview-mode]')) {
      var badge = document.createElement('div');
      badge.style.cssText = [
        'position:fixed;top:16px;right:16px;z-index:10000;',
        'background:rgba(200,169,110,0.15);border:1px solid rgba(200,169,110,0.4);',
        'color:#E2C99A;padding:6px 14px;border-radius:100px;',
        'font-family:"DM Mono",monospace;font-size:11px;letter-spacing:0.1em;',
        'text-transform:uppercase;backdrop-filter:blur(8px);'
      ].join('');
      badge.textContent = '⚙ Preview Mode';
      document.body.appendChild(badge);
    }
  }

  /* ── 9. Security Alert — shake animation ── */
  function initSecurityShake() {
    document.querySelectorAll('.alert-box.danger[data-animate-shake]').forEach(function (el) {
      setTimeout(function () {
        el.style.animation = 'wp-shake 0.5s ease';
      }, 600);
    });

    // Inject keyframe if needed
    if (!document.getElementById('wp-shake-style')) {
      var s = document.createElement('style');
      s.id = 'wp-shake-style';
      s.textContent = '@keyframes wp-shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-4px)}40%,80%{transform:translateX(4px)}}';
      document.head.appendChild(s);
    }
  }

  /* ── 10. Auto-populate dynamic placeholders for preview ── */
  function fillPreviewData() {
    var now = new Date();
    var dateStr = now.toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });
    var timeStr = now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', timeZoneName:'short' });

    document.querySelectorAll('[data-fill="date"]').forEach(function (el) { el.textContent = dateStr; });
    document.querySelectorAll('[data-fill="time"]').forEach(function (el) { el.textContent = timeStr; });
    document.querySelectorAll('[data-fill="datetime"]').forEach(function (el) { el.textContent = dateStr + ' · ' + timeStr; });
    document.querySelectorAll('[data-fill="year"]').forEach(function (el) { el.textContent = now.getFullYear(); });
  }

  /* ── Boot ── */
  function boot() {
    initCopyButtons();
    initOtpCountdown();
    animateNumbers();
    animateMarginBars();
    initTooltips();
    initScrollReveal();
    initPreviewBadge();
    initSecurityShake();
    fillPreviewData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
