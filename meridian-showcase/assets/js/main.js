(function () {
  'use strict';

  /* 1. Theme Toggle (Light / Dark) */
  var themeToggle = document.getElementById('ms-theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme');
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      var isDark = cur === 'dark' || (cur === 'auto' && prefersDark);
      var next = isDark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('ms-theme', next);
      } catch (e) {}
    });
  }

  /* 2. Mobile Nav Drawer */
  var navToggle = document.getElementById('ms-nav-toggle');
  var siteNav = document.getElementById('site-nav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var open = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 3. Full-Width Hero Banner Carousel */
  var carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    var track = carousel.querySelector('[data-carousel-track]');
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.banner-slide'));
    var dotsHost = carousel.querySelector('[data-carousel-dots]');
    var counterEl = carousel.querySelector('[data-carousel-counter]');
    var prevBtn = carousel.querySelector('[data-carousel-prev]');
    var nextBtn = carousel.querySelector('[data-carousel-next]');
    var toggleBtn = carousel.querySelector('[data-carousel-toggle]');
    var toggleLabel = carousel.querySelector('[data-carousel-toggle-label]');

    var total = slides.length;
    var index = 0;
    var autoplayEnabled = carousel.getAttribute('data-autoplay') !== 'false';
    var intervalMs = Math.max(2500, parseInt(carousel.getAttribute('data-interval') || '5500', 10) || 5500);
    var timer = null;
    var isPaused = !autoplayEnabled;
    var tabButtons = [];

    function pad2(n) {
      return n < 10 ? '0' + n : String(n);
    }

    if (dotsHost && total > 0) {
      slides.forEach(function (slide, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'banner-tab';
        btn.setAttribute('role', 'tab');
        btn.textContent = slide.getAttribute('data-slide-label') || ('Slide ' + (idx + 1));
        btn.addEventListener('click', function () {
          goTo(idx);
          resetTimer();
        });
        dotsHost.appendChild(btn);
        tabButtons.push(btn);
      });
    }

    function updateUI() {
      if (!track || total === 0) return;
      track.style.transform = 'translate3d(-' + (index * 100) + '%, 0, 0)';
      slides.forEach(function (slide, i) {
        var active = i === index;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      tabButtons.forEach(function (btn, i) {
        var active = i === index;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active && dotsHost && dotsHost.scrollWidth > dotsHost.clientWidth) {
          var hostRect = dotsHost.getBoundingClientRect();
          var btnRect = btn.getBoundingClientRect();
          var nextLeft = dotsHost.scrollLeft + (btnRect.left - hostRect.left) - (hostRect.width - btnRect.width) / 2;
          dotsHost.scrollTo({ left: Math.max(0, nextLeft), behavior: 'smooth' });
        }
      });
      if (counterEl) {
        counterEl.textContent = pad2(index + 1) + ' / ' + pad2(total);
      }
      if (toggleLabel) {
        toggleLabel.textContent = isPaused ? '▶' : '❚❚';
      }
    }

    function goTo(nextIdx) {
      if (total <= 0) return;
      index = ((nextIdx % total) + total) % total;
      updateUI();
    }

    function stopTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function startTimer() {
      stopTimer();
      if (isPaused || total <= 1) return;
      timer = setInterval(function () {
        goTo(index + 1);
      }, intervalMs);
    }

    function resetTimer() {
      if (!isPaused) startTimer();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(index - 1);
        resetTimer();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(index + 1);
        resetTimer();
      });
    }
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        isPaused = !isPaused;
        if (isPaused) stopTimer();
        else startTimer();
        updateUI();
      });
    }

    carousel.addEventListener('mouseenter', stopTimer);
    carousel.addEventListener('mouseleave', function () {
      if (!isPaused) startTimer();
    });

    /* Touch swipe support */
    var touchStartX = 0;
    carousel.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
      }
    }, { passive: true });
    carousel.addEventListener('touchend', function (e) {
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        goTo(dx > 0 ? index - 1 : index + 1);
        resetTimer();
      }
    }, { passive: true });

    /* Keyboard navigation when banner is focused or visible */
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        goTo(index - 1);
        resetTimer();
      } else if (e.key === 'ArrowRight') {
        goTo(index + 1);
        resetTimer();
      }
    });

    updateUI();
    startTimer();
  }

  /* 4. Zero-Backend Static Search (/search.json) */
  var searchModal = document.getElementById('ms-search-modal');
  var searchOpenBtn = document.getElementById('ms-search-open');
  var searchInput = document.getElementById('ms-search-input');
  var searchResults = document.getElementById('ms-search-results');
  var searchDocs = null;

  function openSearch() {
    if (!searchModal) return;
    searchModal.hidden = false;
    searchModal.setAttribute('aria-hidden', 'false');
    if (searchInput) {
      searchInput.value = '';
      setTimeout(function () { searchInput.focus(); }, 30);
    }
    if (!searchDocs) {
      fetch('/search.json')
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (data) { searchDocs = Array.isArray(data) ? data : []; })
        .catch(function () { searchDocs = []; });
    }
  }

  function closeSearch() {
    if (!searchModal) return;
    searchModal.hidden = true;
    searchModal.setAttribute('aria-hidden', 'true');
  }

  if (searchOpenBtn) {
    searchOpenBtn.addEventListener('click', openSearch);
  }
  document.querySelectorAll('[data-search-close]').forEach(function (el) {
    el.addEventListener('click', closeSearch);
  });

  if (searchInput && searchResults) {
    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim().toLowerCase();
      if (!q) {
        searchResults.innerHTML = '<p class="search-modal__hint">按 ESC 关闭 · 支持标题与标签检索</p>';
        return;
      }
      var list = (searchDocs || []).filter(function (doc) {
        var title = (doc.title || '').toLowerCase();
        var summary = (doc.summary || '').toLowerCase();
        var tags = Array.isArray(doc.tags) ? doc.tags.join(' ').toLowerCase() : '';
        return title.indexOf(q) !== -1 || summary.indexOf(q) !== -1 || tags.indexOf(q) !== -1;
      }).slice(0, 12);

      if (list.length === 0) {
        searchResults.innerHTML = '<p class="search-modal__hint">未找到匹配的内容</p>';
        return;
      }
      searchResults.innerHTML = list.map(function (doc) {
        var safeTitle = String(doc.title || '').replace(/</g, '&lt;');
        var safeSummary = String(doc.summary || '').replace(/</g, '&lt;');
        return '<a class="search-result-item" href="' + encodeURI(doc.url || '#') + '">' +
          '<div class="search-result-item__title">' + safeTitle + '</div>' +
          (safeSummary ? '<div class="search-result-item__summary">' + safeSummary + '</div>' : '') +
          '</a>';
      }).join('');
    });
  }

  /* 5. Lightbox for Zoomable Images */
  var lightbox = document.getElementById('ms-lightbox');
  var lightboxImg = document.getElementById('ms-lightbox-img');
  var lightboxCap = document.getElementById('ms-lightbox-caption');
  var lightboxClose = document.getElementById('ms-lightbox-close');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-zoomable]').forEach(function (img) {
    img.addEventListener('click', function () {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = img.getAttribute('src') || '';
      lightboxImg.alt = img.getAttribute('alt') || '';
      if (lightboxCap) {
        lightboxCap.textContent = img.getAttribute('data-caption') || img.getAttribute('alt') || '';
      }
      lightbox.hidden = false;
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* 6. Global Keyboard Shortcuts (Cmd/Ctrl+K, ESC) */
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      closeSearch();
      closeLightbox();
    }
  });

  /* 7. Reading Progress Bar (Post Page) */
  var progressBar = document.getElementById('ms-read-progress');
  if (progressBar) {
    window.addEventListener('scroll', function () {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }, { passive: true });
  }
})();
