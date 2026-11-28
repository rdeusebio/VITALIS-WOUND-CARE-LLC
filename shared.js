// Shared UI helpers for Vitalis Wound Care LLC pages
var lastFocusedEl = null;

function getFocusableElements(container) {
  return container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
}

function getActiveOverlayContainer() {
  var openModalEl = document.querySelector('.modal-overlay.active .modal-card');
  if (openModalEl) return openModalEl;
  var openDrawerEl = document.getElementById('mobileDrawer');
  if (openDrawerEl && openDrawerEl.classList.contains('active')) return openDrawerEl;
  return null;
}

function restoreFocus() {
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }
  lastFocusedEl = null;
}

function setMobileTriggerExpanded(expanded) {
  var btn = document.querySelector('.nav-mobile-btn');
  if (btn) {
    btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }
}

function openModal(id) {
  var el = document.getElementById(id);
  if (el) {
    if (!lastFocusedEl) {
      lastFocusedEl = document.activeElement;
    }
    el.classList.add('active');
    document.body.style.overflow = 'hidden';
    var focusables = getFocusableElements(el);
    if (focusables.length) {
      setTimeout(function() { focusables[0].focus(); }, 20);
    }
  }
}

function closeModal(id) {
  var el = document.getElementById(id);
  if (el && el.classList.contains('active')) {
    el.classList.remove('active');
    document.body.style.overflow = '';
    restoreFocus();
  }
}

function handleBackdropClick(event, id) {
  if (event.target.id === id) {
    closeModal(id);
  }
}

function toggleMobileMenu() {
  var drawer = document.getElementById('mobileDrawer');
  var overlay = document.getElementById('mobileDrawerOverlay');
  if (drawer && overlay) {
    var isOpen = drawer.classList.contains('active');
    if (isOpen) {
      drawer.classList.remove('active');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
      setMobileTriggerExpanded(false);
      restoreFocus();
    } else {
      lastFocusedEl = document.activeElement;
      drawer.classList.add('active');
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
      setMobileTriggerExpanded(true);
      var focusables = getFocusableElements(drawer);
      if (focusables.length) {
        setTimeout(function() { focusables[0].focus(); }, 20);
      }
    }
  }
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    ['approachModal'].forEach(closeModal);
    var drawer = document.getElementById('mobileDrawer');
    if (drawer && drawer.classList.contains('active')) {
      toggleMobileMenu();
    }
    return;
  }

  if (e.key === 'Tab') {
    var container = getActiveOverlayContainer();
    if (!container) return;
    var focusables = getFocusableElements(container);
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

(function() {
  var header = document.querySelector('header');
  if (header) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  // Open ?modal=approach when linked from subpages
  if (window.location && window.location.search) {
    var params = new URLSearchParams(window.location.search);
    var modalParam = params.get('modal');
    if (modalParam === 'approach') {
      openModal('approachModal');
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      }
    }
  }

  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function(entries, obs) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      }, {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.12
      });

      reveals.forEach(function(el) {
        observer.observe(el);
      });
    } else {
      reveals.forEach(function(el) {
        el.classList.add('is-revealed');
      });
    }

    function revealHero() {
      document.querySelectorAll('.hero .reveal').forEach(function(el) {
        el.classList.add('is-revealed');
      });
    }

    window.addEventListener('DOMContentLoaded', function() {
      setTimeout(revealHero, 100);
    });
    setTimeout(revealHero, 300);
  }
})();
