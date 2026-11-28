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
    document.querySelectorAll('.modal-overlay.active').forEach(function(m) {
      if (m.id) closeModal(m.id);
    });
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

  // Reveal animations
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
        rootMargin: '0px 0px -20px 0px',
        threshold: 0.02
      });

      reveals.forEach(function(el) {
        observer.observe(el);
      });
      document.querySelectorAll('.approach-grid .approach-step').forEach(function(stepEl) {
        observer.observe(stepEl);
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

  // Scroll-Spy for top pill navigation links (#services, #approach, #about, #faq)
  var spyLinks = document.querySelectorAll('.pill-nav a.nav-link[href^="#"]');
  if (spyLinks.length && 'IntersectionObserver' in window) {
    var linkById = {};
    var spySections = [];
    spyLinks.forEach(function(link) {
      var targetId = link.getAttribute('href').slice(1);
      var sec = document.getElementById(targetId);
      if (sec) {
        linkById[targetId] = link;
        spySections.push(sec);
      }
    });

    if (spySections.length) {
      var spyObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            spyLinks.forEach(function(l) { l.classList.remove('is-active'); });
            var activeLink = linkById[entry.target.id];
            if (activeLink) activeLink.classList.add('is-active');
          }
        });
      }, {
        rootMargin: '-32% 0px -52% 0px',
        threshold: 0
      });

      spySections.forEach(function(sec) {
        spyObserver.observe(sec);
      });

      window.addEventListener('scroll', function() {
        if (window.scrollY < 240) {
          spyLinks.forEach(function(l) { l.classList.remove('is-active'); });
        }
      }, { passive: true });
    }
  }

  // FAQ Accordion
  var faqItems = document.querySelectorAll('.faq-item');
  if (faqItems.length) {
    faqItems.forEach(function(item) {
      var btn = item.querySelector('.faq-trigger');
      if (!btn) return;
      btn.addEventListener('click', function() {
        var willOpen = !item.classList.contains('is-open');
        faqItems.forEach(function(other) {
          other.classList.remove('is-open');
          var otherBtn = other.querySelector('.faq-trigger');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }
})();
