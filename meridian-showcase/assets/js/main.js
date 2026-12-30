(function () {
  'use strict';

  var scrollContainer = document.getElementById('ms-scroll-container');

  /* ========================================================================
     1. Bilingual Support (zh-CN / en-US)
     ======================================================================== */
  var I18N = {
    'zh-CN': {
      'nav.home': '首页',
      'nav.vision': '愿景',
      'nav.projects': '项目',
      'nav.posts': '文章',
      'nav.about': '关于',
      'nav.search': '搜索',
      'nav.rss': 'RSS',
      'nav.theme_toggle': '切换明暗主题',
      'nav.lang_switch': 'Switch to English',
      'nav.menu_toggle': '打开导航菜单',
      'nav.skip': '跳转到正文',
      'common.back_to_top': '回到顶部',
      'common.close': '关闭',
      'footer.products': '产品矩阵',
      'footer.opensource': '开源与工具',
      'footer.navigation': '站内导航',
      'footer.personal_site': '个人官网',
      'banner.visit': '访问官网',
      'banner.prev': '上一张',
      'banner.next': '下一张',
      'banner.pause': '暂停轮播',
      'banner.play': '继续轮播',
      'banner.explore_all': '浏览全部项目',
      'vision.github': '访问 GitHub',
      'vision.website': '访问个人官网',
      'vision.principles': '核心理念',
      'projects.all': '查看全部项目',
      'projects.visit': '打开官网',
      'projects.repo': '源码仓库',
      'projects.online': '运行正常',
      'projects.offline': '维护中',
      'projects.empty': '暂未录入公开项目，可在 Bubo CMS 后台添加作品集条目。',
      'posts.all': '全部文章',
      'posts.min_read': '分钟阅读',
      'posts.prev': '上一篇',
      'posts.next': '下一篇',
      'posts.prev_page': '上一页',
      'posts.next_page': '下一页',
      'posts.toc': '目录导航',
      'posts.empty': '文章正在酝酿中，发布第一篇博文后将自动展示在这里。',
      'posts.back_home': '返回首页',
      'search.placeholder': '搜索文章标题、摘要或标签…',
      'search.empty': '未找到匹配的内容',
      'search.hint': '按 ESC 关闭 · 支持标题与标签检索',
      'connect.friends': '友情链接',
      'connect.email': '发送邮件',
      'connect.subscribe': '订阅 RSS',
      'not_found.title': '页面未找到',
      'not_found.desc': '你访问的链接可能已迁移或不存在，可以返回首页或浏览最新文章。'
    },
    'en-US': {
      'nav.home': 'Home',
      'nav.vision': 'Vision',
      'nav.projects': 'Projects',
      'nav.posts': 'Blog',
      'nav.about': 'About',
      'nav.search': 'Search',
      'nav.rss': 'RSS',
      'nav.theme_toggle': 'Toggle color theme',
      'nav.lang_switch': '切换为中文',
      'nav.menu_toggle': 'Toggle navigation menu',
      'nav.skip': 'Skip to content',
      'common.back_to_top': 'Back to top',
      'common.close': 'Close',
      'footer.products': 'Products',
      'footer.opensource': 'Open Source & Tools',
      'footer.navigation': 'Navigation',
      'footer.personal_site': 'Personal Site',
      'banner.visit': 'Visit Website',
      'banner.prev': 'Previous slide',
      'banner.next': 'Next slide',
      'banner.pause': 'Pause autoplay',
      'banner.play': 'Resume autoplay',
      'banner.explore_all': 'Explore Projects',
      'vision.github': 'GitHub Profile',
      'vision.website': 'Personal Site',
      'vision.principles': 'Core Principles',
      'projects.all': 'All Projects',
      'projects.visit': 'Open Site',
      'projects.repo': 'Source',
      'projects.online': 'Online',
      'projects.offline': 'Offline',
      'projects.empty': 'No projects published yet. Add project entries in Bubo CMS.',
      'posts.all': 'All Posts',
      'posts.min_read': 'min read',
      'posts.prev': 'Previous',
      'posts.next': 'Next',
      'posts.prev_page': 'Previous Page',
      'posts.next_page': 'Next Page',
      'posts.toc': 'On this page',
      'posts.empty': 'No articles published yet.',
      'posts.back_home': 'Back to Home',
      'search.placeholder': 'Search posts by title, summary, or tag...',
      'search.empty': 'No matching articles found',
      'search.hint': 'Press ESC to close · Search by title or tag',
      'connect.friends': 'Friends',
      'connect.email': 'Send Email',
      'connect.subscribe': 'Subscribe RSS',
      'not_found.title': 'Page Not Found',
      'not_found.desc': 'The page you are looking for may have moved or no longer exists.'
    }
  };

  /* Default theme copy & common nav/footer translations (zh-CN -> en-US) */
  var AUTO_ZH_TO_EN = {
    '首页': 'Home',
    '愿景': 'Vision',
    '项目': 'Projects',
    '文章': 'Blog',
    '关于': 'About',
    '关于我': 'About',
    '个人官网': 'Personal Site',
    '产品矩阵': 'Products',
    '开源与工具': 'Open Source & Tools',
    '站内导航': 'Navigation',
    '白泽 Baize': 'Baize',
    '苍鹭 Heron': 'Heron',
    '翠鸟 Kingfisher': 'Kingfisher',
    '轻推 Nudge': 'Nudge',
    '白泽 · Baize': 'Baize',
    '苍鹭 · Heron': 'Heron',
    '翠鸟 · Kingfisher': 'Kingfisher',
    '轻推 · Nudge': 'Nudge',
    'v5ai-nb · AI 平台': 'v5ai-nb · AI Platform',
    'v5md · 编辑器': 'v5md · Editor',
    'V5notes · 云笔记': 'V5notes · Cloud Notes',
    'v5xs for macOS': 'v5xs for macOS',
    '多语言 Agent 运行时平台': 'Multi-Language Agent Runtime',
    '统一 Java 控制面，通过 NARP v2 gRPC 双向流连接云端、业务系统与多端客户端，让智能体真正稳定融入核心业务。':
      'A unified Java control plane connecting cloud, business systems, and multi-platform clients via NARP v2 gRPC bidirectional streams for production-ready agents.',
    'Agent Skill 资产管理': 'Agent Skill Asset Manager',
    '把散落在各处的 Agent Skill 收拢成一份受版本管理的单一真实源，按需分发，让多工具升级变成一条命令。':
      'Consolidate scattered Agent Skills into a versioned single source of truth and distribute on demand with one command.',
    '跨平台原生桌面套件': 'Cross-Platform Native Desktop Suite',
    '面向 macOS 与 Windows 的原生桌面效率客户端，融合云端同步、AI 网关与流畅交互，专注安静克制的日常工作流。':
      'Native desktop productivity client for macOS and Windows, combining cloud sync, AI gateway, and calm daily workflows.',
    '原生轻量提醒应用': 'Native Lightweight Reminder App',
    '在合适的时间，轻轻推你一下。Android 原生 Java 与 iOS 原生 SwiftUI 打造，离线可靠、零打扰的随身提醒助手。':
      'A gentle nudge at the right moment. Built with native Java on Android and SwiftUI on iOS for reliable, distraction-free offline reminders.',
    '开源 AI 应用平台': 'Open-Source AI Application Platform',
    '基于 JDK 21、Spring Boot 4 与 AgentScope Java 2.0 构建，统一编排模型、Agent、RAG 知识库、MCP 工具与运行观测。':
      'Built on JDK 21, Spring Boot 4, and AgentScope Java 2.0 to orchestrate models, agents, RAG knowledge bases, MCP tools, and observability.',
    '所见即所得 Markdown': 'WYSIWYG Markdown Editor',
    '以纯 Markdown 字符串为唯一数据源的无框架所见即所得编辑器，轻松嵌入 Vue 3、React 与原生 DOM，支持图表与思维导图插件。':
      'Framework-agnostic WYSIWYG editor with plain Markdown strings as the single source of truth, embeddable in Vue 3, React, and vanilla DOM.',
    '私有部署 Markdown 笔记': 'Self-Hosted Markdown Cloud Notes',
    '自主掌控数据的私有化 Markdown 云笔记系统，支持多端实时同步、原生桌面写作客户端与轻量化知识归档。':
      'Self-hosted Markdown cloud notes with full data ownership, multi-device sync, native desktop writing apps, and lightweight archiving.',
    'macOS 菜单栏系统监控': 'macOS Menu Bar System Monitor',
    '用 SwiftUI + AppKit 在菜单栏养一只跑得越快越忙的小动物，实时掌握 CPU/GPU/内存/网络/隐私状态，顺带深度清理应用。':
      'A tiny running companion in your macOS menu bar built with SwiftUI + AppKit, monitoring CPU, GPU, memory, network, privacy, and deep app cleanup.',
    '把想法做成能长期运行的软件': 'Turning Ideas into Long-Lived Software',
    '过去几年，我一直在独立构建一套互相关联的 AI 运行时、开发者基础设施与原生效率工具：从多语言智能体控制面到菜单栏小工具，每一款都源于真实工作流里的痛点。':
      'Over the past few years, I have been independently building an interconnected suite of AI runtimes, developer infrastructure, and native productivity tools—each born from real workflow friction.',
    '我相信好软件应当克制、透明、数据自主可控——从一个单一事实来源推导出配置、运行时与界面，少一层胶水代码，多一份长久打磨的手感。':
      'I believe great software should be restrained, transparent, and user-owned—deriving configuration, runtime, and UI from a single source of truth with less glue code and lasting craft.',
    '我的愿景': 'My Vision',
    '打造一个人人可私有部署、可组合演进的个人与小团队智能软件生态——让 AI 能力像水电一样安静可靠地融入写作、开发与日常决策。':
      'Building a self-hostable, composable intelligent software ecosystem for individuals and small teams—making AI blend quietly and reliably into writing, coding, and daily decisions.',
    '单一事实源': 'Single Source of Truth',
    '配置、Skill、Markdown 内容与站点状态统一沉淀，避免多端漂移与重复运维。':
      'Unify configs, skills, Markdown content, and site state to eliminate drift and repetitive maintenance.',
    '原生与本地优先': 'Native & Local-First',
    '用 Rust、SwiftUI、原生移动与轻量 Web 构建低延迟、可离线、数据归己的软件。':
      'Craft low-latency, offline-capable, data-owned software with Rust, SwiftUI, native mobile, and lightweight web tech.',
    '可观测的智能体': 'Observable Agents',
    'AI 应用真正的门槛不在提示词，而在上线之后的稳定性、权限边界与全链路追踪。':
      'The real bar for AI apps is not prompts, but production reliability, permission boundaries, and end-to-end tracing.',
    '产品与项目矩阵': 'Products & Projects',
    '涵盖 AI 智能体运行时、桌面效率工具、Markdown 生态与多站点运维平台。':
      'Spanning AI agent runtimes, native desktop utilities, Markdown tooling, and multi-site publishing platforms.',
    '最新博客文章': 'Latest Articles',
    '记录架构思考、AI 工程实践、独立开发复盘与系统底层笔记。':
      'Notes on software architecture, AI engineering, indie product retrospectives, and systems fundamentals.',
    '此刻专注与产品生态': 'Current Focus & Ecosystem',
    '正在持续打磨 Bubo 多站点 CMS 生态、白泽 Agent 运行时与跨平台桌面工具矩阵，欢迎通过 GitHub 或博客交流。':
      'Continuously refining the Bubo multi-site CMS ecosystem, Baize agent runtime, and cross-platform desktop suite. Feel free to connect via GitHub or the blog.',
    '8+ 独立产品': '8+ Indie Products',
    '覆盖 AI 运行时、桌面端、移动端与编辑生态': 'Across AI runtimes, desktop, mobile, and editing ecosystems',
    '全栈技术谱系': 'Full-Stack Craft',
    '开放与可私有化': 'Open & Self-Hostable',
    '拒绝厂商锁定，数据与部署完全掌握在自己手中': 'No vendor lock-in—full ownership over your data and deployment',
    '一起交流技术、产品与独立开发': 'Let’s Talk Tech, Products & Indie Building',
    '无论你对上述某款产品有建议、想探讨 AI Agent 架构，还是交换友链，都欢迎随时联系。':
      'Whether you have feedback on a product, want to discuss AI Agent architecture, or exchange blog links, feel free to reach out.',
    '平常心 · 独立开发者 · AI 应用与原生工具创作者':
      'Indie Developer · Creator of AI Applications & Native Utilities'
  };

  function normalizeLang(raw) {
    if (!raw) return 'zh-CN';
    var lower = String(raw).toLowerCase();
    return lower.indexOf('en') === 0 ? 'en-US' : 'zh-CN';
  }

  function getInitialLang() {
    try {
      var saved = localStorage.getItem('ms-lang');
      if (saved === 'zh-CN' || saved === 'en-US') return saved;
    } catch (e) {}
    return normalizeLang(document.documentElement.getAttribute('lang'));
  }

  var currentLang = getInitialLang();

  function t(key) {
    var dict = I18N[currentLang] || I18N['zh-CN'];
    return dict[key] || I18N['zh-CN'][key] || key;
  }

  var carouselSyncLabels = null;

  function applyLanguage(lang) {
    currentLang = normalizeLang(lang);
    document.documentElement.setAttribute('lang', currentLang);
    document.documentElement.setAttribute('data-lang', currentLang);
    try {
      localStorage.setItem('ms-lang', currentLang);
    } catch (e) {}

    var langLabel = document.getElementById('ms-lang-label');
    if (langLabel) {
      langLabel.textContent = currentLang === 'zh-CN' ? 'EN' : '中';
    }

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    });

    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-title');
      if (key) {
        var val = t(key);
        if (el.id === 'ms-search-open') val += ' (⌘K)';
        el.setAttribute('title', val);
      }
    });

    document.querySelectorAll('[data-i18n-auto]').forEach(function (el) {
      if (el.dataset.i18nOrig === undefined) {
        el.dataset.i18nOrig = el.textContent.trim();
      }
      var orig = el.dataset.i18nOrig;
      if (currentLang === 'en-US') {
        if (AUTO_ZH_TO_EN[orig]) {
          el.textContent = AUTO_ZH_TO_EN[orig];
        }
      } else {
        el.textContent = orig;
      }
    });

    if (typeof carouselSyncLabels === 'function') {
      carouselSyncLabels();
    }
  }

  var langToggle = document.getElementById('ms-lang-toggle');
  if (langToggle) {
    langToggle.addEventListener('click', function () {
      applyLanguage(currentLang === 'zh-CN' ? 'en-US' : 'zh-CN');
    });
  }

  /* ========================================================================
     2. Theme Toggle (Light / Dark)
     ======================================================================== */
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

  /* ========================================================================
     3. Mobile Nav Drawer
     ======================================================================== */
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

  /* ========================================================================
     4. Full-Width Hero Banner Carousel
     ======================================================================== */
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

    function getSlideTabLabel(slide, idx) {
      var raw = (slide.getAttribute('data-slide-label') || ('Slide ' + (idx + 1))).trim();
      if (currentLang === 'en-US' && AUTO_ZH_TO_EN[raw]) {
        return AUTO_ZH_TO_EN[raw];
      }
      return raw;
    }

    if (dotsHost && total > 0) {
      slides.forEach(function (slide, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'banner-tab';
        btn.setAttribute('role', 'tab');
        btn.textContent = getSlideTabLabel(slide, idx);
        btn.addEventListener('click', function () {
          goTo(idx);
          resetTimer();
        });
        dotsHost.appendChild(btn);
        tabButtons.push(btn);
      });
    }

    carouselSyncLabels = function () {
      tabButtons.forEach(function (btn, idx) {
        btn.textContent = getSlideTabLabel(slides[idx], idx);
      });
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-label', t(isPaused ? 'banner.play' : 'banner.pause'));
      }
    };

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
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-label', t(isPaused ? 'banner.play' : 'banner.pause'));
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

  /* Apply initial language after carousel tabs exist */
  applyLanguage(currentLang);

  /* ========================================================================
     5. Zero-Backend Static Search (/search.json)
     ======================================================================== */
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
      if (searchResults) {
        searchResults.innerHTML = '<p class="search-modal__hint">' + t('search.hint') + '</p>';
      }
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
        searchResults.innerHTML = '<p class="search-modal__hint">' + t('search.hint') + '</p>';
        return;
      }
      var list = (searchDocs || []).filter(function (doc) {
        var title = (doc.title || '').toLowerCase();
        var summary = (doc.summary || '').toLowerCase();
        var tags = Array.isArray(doc.tags) ? doc.tags.join(' ').toLowerCase() : '';
        return title.indexOf(q) !== -1 || summary.indexOf(q) !== -1 || tags.indexOf(q) !== -1;
      }).slice(0, 12);

      if (list.length === 0) {
        searchResults.innerHTML = '<p class="search-modal__hint">' + t('search.empty') + '</p>';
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

  /* ========================================================================
     6. Lightbox for Zoomable Images
     ======================================================================== */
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

  /* ========================================================================
     7. Global Keyboard Shortcuts (Cmd/Ctrl+K, ESC)
     ======================================================================== */
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      closeSearch();
      closeLightbox();
    }
  });

  /* ========================================================================
     8. Scroll Container: Back to Top & Reading Progress Bar
     ======================================================================== */
  var backToTopBtn = document.getElementById('ms-back-to-top');
  var progressBar = document.getElementById('ms-read-progress');
  var scrollTarget = scrollContainer || window;

  function getScrollTop() {
    return scrollContainer ? scrollContainer.scrollTop : window.scrollY;
  }

  function getMaxScroll() {
    if (scrollContainer) {
      return Math.max(0, scrollContainer.scrollHeight - scrollContainer.clientHeight);
    }
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function onScroll() {
    var top = getScrollTop();
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', top > 320);
    }
    if (progressBar) {
      var maxH = getMaxScroll();
      var pct = maxH > 0 ? Math.min(100, Math.max(0, (top / maxH) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }
  }

  if (backToTopBtn || progressBar) {
    scrollTarget.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      if (scrollContainer) {
        scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  /* ========================================================================
     External link handling for configurable footer links
     ======================================================================== */
  document.querySelectorAll('.site-foot a[href]').forEach(function (a) {
    var href = (a.getAttribute('href') || '').trim();
    if (/^https?:\/\//i.test(href) && !a.getAttribute('target')) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
  });
})();
