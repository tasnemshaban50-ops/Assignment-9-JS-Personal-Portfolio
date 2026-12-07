/*!
 * main.js — Personal Portfolio
 * كل المطلوب في التاسك متطبق هنا بـ JavaScript عادي (Vanilla JS).
 * مفيش Bootstrap ولا jQuery ولا أي مكتبة تانية.
 *
 * ترتيب الملف:
 *   0) قائمة الموبايل (مساعدة، مش من الستة)
 *   1) Active link في الـ Navbar حسب الـ scroll
 *   2) Dark / Light Theme Switch
 *   3) Portfolio Navs & Tabs (بدون Bootstrap)
 *   4) Testimonials Carousel
 *   5) Settings Sidebar (الألوان والخطوط)
 *   6) Scroll To Top Button
 *   7) بونص: فورم التواصل (Custom Select + Validation)
 */
(function () {
  'use strict';

  /* =========================================================
     Helpers — دوال صغيرة بنستخدمها في كل حتة
     ========================================================= */

  // اختصار querySelector / querySelectorAll
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }
  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }
  // اختصار addEventListener مع حماية لو العنصر مش موجود
  function on(element, event, handler, options) {
    if (element) element.addEventListener(event, handler, options);
  }
  // debounce: تنفيذ الدالة بعد ما المستخدم يبطّل حركة/كتابة لمدة معينة
  function debounce(fn, wait) {
    var timer;
    return function () {
      var context = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(context, args);
      }, wait);
    };
  }
  // rAF throttle: ننفذ الدالة مرة واحدة في كل إطار رسم (أخف على الأداء من الـ scroll المباشر)
  function rafThrottle(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        fn();
      });
    };
  }

  // مفاتيح التخزين في localStorage (عشان الإعدادات تفضل بعد الـ refresh)
  var STORAGE = {
    theme: 'theme',
    font: 'selectedFont',
    palette: 'selectedTheme'
  };

  /* =========================================================
     0) قائمة الموبايل — الزرار بيتكريت بالـ JS
     (مش من الستة، بس الـ Navbar لازم تشتغل على الموبايل)
     ========================================================= */
  function initMobileMenu() {
    var header = $('#header');
    if (!header) return;
    var links = $('.nav-links', header);
    var container = $('.container', header);
    if (!links || !container) return;

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'mobile-menu-btn text-slate-900 dark:text-white text-2xl focus:outline-none';
    button.setAttribute('aria-label', 'فتح القائمة');
    button.setAttribute('aria-expanded', 'false');
    container.appendChild(button);

    // بنعيد كتابة الأيقونة نفسها لأن Font Awesome بيحوّل <i> لـ <svg>،
    // فتغيير الـ class لوحده مش بيغيّر الشكل
    function setIcon(isOpen) {
      button.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
    }
    setIcon(false);

    function setOpen(isOpen) {
      links.classList.toggle('active', isOpen);
      button.setAttribute('aria-expanded', String(isOpen));
      button.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
      setIcon(isOpen);
    }

    on(button, 'click', function () {
      setOpen(!links.classList.contains('active'));
    });
    // أي لينك في القائمة يقفلها
    $$('a', links).forEach(function (link) {
      on(link, 'click', function () {
        setOpen(false);
      });
    });
  }

  /* =========================================================
     1) Active link في الـ Navbar حسب الـ scroll  (Scroll Spy)
     الفكرة: نشوف إحنا واقفين في أنهي section ونفعّل اللينك بتاعها
     ========================================================= */
  function initScrollSpy() {
    var sections = $$('section[id]');
    var navLinks = $$('.nav-links a[href^="#"]');
    if (!sections.length || !navLinks.length) return;

    var OFFSET = 120; // ارتفاع الـ Navbar + مسافة صغيرة

    function updateActiveLink() {
      var scrollPosition = window.scrollY + OFFSET;
      var currentId = sections[0].id;

      // آخر section بدايتها فوق مكان الوقوف = الـ section الحالية
      sections.forEach(function (section) {
        if (section.offsetTop <= scrollPosition) currentId = section.id;
      });

      // لو وصلنا لآخر الصفحة، فعّل آخر لينك
      var atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) currentId = sections[sections.length - 1].id;

      navLinks.forEach(function (link) {
        var isActive = link.getAttribute('href') === '#' + currentId;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }

    on(window, 'scroll', rafThrottle(updateActiveLink));
    on(window, 'resize', debounce(updateActiveLink, 150));
    on(window, 'load', updateActiveLink);
    updateActiveLink();
  }

  /* =========================================================
     2) Dark / Light Theme Switch
     الطريقة المطلوبة: نضيف class="dark" على الـ <html> للوضع الداكن،
     ونشيله للوضع الفاتح. كل ألوان الـ dark: في الـ CSS مربوطة بالـ class ده.
     ========================================================= */
  function initThemeToggle() {
    var root = document.documentElement; // <html>
    var button = $('#theme-toggle-button');

    function applyTheme(theme) {
      var isDark = theme === 'dark';
      root.classList.toggle('dark', isDark); // زرار واحد: يضيف أو يشيل
      if (button) {
        button.setAttribute('aria-pressed', String(isDark));
        button.setAttribute('aria-label', isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن');
      }
      localStorage.setItem(STORAGE.theme, isDark ? 'dark' : 'light');
    }

    // نقرأ الاختيار المحفوظ، والافتراضي داكن زي التصميم
    applyTheme(localStorage.getItem(STORAGE.theme) || 'dark');

    on(button, 'click', function () {
      applyTheme(root.classList.contains('dark') ? 'light' : 'dark');
    });
  }

  /* =========================================================
     3) Portfolio — Navs & Tabs بـ JavaScript بدون Bootstrap
     الفكرة: كل تاب عنده data-filter، وكل كارت عنده data-category.
     بنقارن الاتنين ونخفي/نظهر الكروت، وبنغيّر شكل التاب المختار.
     ========================================================= */
  function initPortfolioTabs() {
    var tablist = $('#portfolio-filters');
    var grid = $('#portfolio-grid');
    if (!tablist || !grid) return;

    var tabs = $$('.portfolio-filter', tablist);
    var items = $$('.portfolio-item', grid);
    if (!tabs.length || !items.length) return;

    // كلاسات التصميم القديمة اللي كانت متحطة في الـ HTML على التاب الأول
    var LEGACY_ACTIVE = [
      'active',
      'bg-linear-to-r',
      'from-primary',
      'to-secondary',
      'text-white',
      'shadow-lg',
      'shadow-primary/50'
    ];

    // إعدادات الوصول (Accessibility): التابات تتعامل كـ tablist حقيقي
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', 'تصفية الأعمال');
    tabs.forEach(function (tab, index) {
      tab.setAttribute('role', 'tab');
      tab.id = 'portfolio-tab-' + index;
      tab.setAttribute('aria-controls', 'portfolio-grid');
      tab.setAttribute('aria-selected', 'false');
      tab.tabIndex = -1;
    });

    function activateTab(tab, shouldFocus) {
      var filter = tab.getAttribute('data-filter');

      tabs.forEach(function (item) {
        item.classList.remove.apply(item.classList, LEGACY_ACTIVE);
        var isActive = item === tab;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-selected', String(isActive));
        item.tabIndex = isActive ? 0 : -1;
      });

      if (shouldFocus) tab.focus();

      // 1) نخفي الكروت بسلاسة  2) نفلتر  3) نظهر تاني
      items.forEach(function (item) {
        item.classList.add('is-fading');
      });

      setTimeout(function () {
        items.forEach(function (item) {
          var category = item.getAttribute('data-category');
          var matches = filter === 'all' || category === filter;
          item.classList.toggle('is-hidden', !matches);
        });
        requestAnimationFrame(function () {
          items.forEach(function (item) {
            item.classList.remove('is-fading');
          });
        });
      }, 200);
    }

    tabs.forEach(function (tab) {
      on(tab, 'click', function () {
        activateTab(tab);
      });
    });

    // كيبورد: يمين/شمال + Home/End
    on(tablist, 'keydown', function (event) {
      var currentIndex = tabs.indexOf(document.activeElement);
      if (currentIndex === -1) return;
      var nextIndex = null;

      if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      }
    });

    // التاب المفعّل في البداية
    var initialTab = tabs.filter(function (tab) {
      return tab.classList.contains('active');
    })[0] || tabs[0];
    activateTab(initialTab);
  }

  /* =========================================================
     4) Testimonials Carousel
     الفكرة: كل الكروت مرصوصة في صف واحد جوه track.
     بنحرك الـ track بـ transform: translateX ونحسب الخطوة على حسب
     عدد الكروت الظاهرة (1 موبايل / 2 تابلت / 3 ديسكتوب).
     ========================================================= */
  function initTestimonialsCarousel() {
    var track = $('#testimonials-carousel');
    if (!track) return;

    var prevButton = $('#prev-testimonial');
    var nextButton = $('#next-testimonial');
    var indicators = $$('.carousel-indicator');
    var cards = $$('.testimonial-card', track);
    if (!cards.length) return;

    var index = 0;

    // كام كارت بيظهر في نفس الوقت؟
    function perView() {
      if (window.innerWidth < 640) return 1;
      if (window.innerWidth < 1024) return 2;
      return 3;
    }
    function maxIndex() {
      return Math.max(0, cards.length - perView());
    }

    function render() {
      if (index > maxIndex()) index = maxIndex();
      if (index < 0) index = 0;

      var step = 100 / perView(); // نسبة إزاحة الكارت الواحد
      track.style.transform = 'translateX(' + index * step + '%)';

      indicators.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    on(nextButton, 'click', function () {
      index = index < maxIndex() ? index + 1 : 0; // يلف من الأول
      render();
    });
    on(prevButton, 'click', function () {
      index = index > 0 ? index - 1 : maxIndex(); // يلف من الآخر
      render();
    });
    indicators.forEach(function (dot, dotIndex) {
      on(dot, 'click', function () {
        if (dotIndex <= maxIndex()) {
          index = dotIndex;
          render();
        }
      });
    });
    on(window, 'resize', debounce(render, 150));

    // بونص: سحب بالإصبع على الموبايل (السهمين مخفيين على الشاشات الصغيرة في التصميم)
    var startX = null;
    on(track, 'pointerdown', function (event) {
      startX = event.clientX;
    });
    on(track, 'pointercancel', function () {
      startX = null;
    });
    on(track, 'pointerup', function (event) {
      if (startX === null) return;
      var distance = event.clientX - startX;
      startX = null;
      if (Math.abs(distance) < 40) return; // ضغطة عادية مش سحب
      if (distance < 0) index = index < maxIndex() ? index + 1 : 0;
      else index = index > 0 ? index - 1 : maxIndex();
      render();
    });

    render();
  }

  /* =========================================================
     5) Settings Sidebar — تخصيص الألوان والخطوط
     الفكرة: ألوان الموقع كلها متخزنة في متغيرات CSS على :root
     (--color-primary و --color-secondary و --color-accent)،
     فبدل ما نغيّر كل عنصر لوحده، بنغيّر المتغيرات دي بس.
     ========================================================= */
  function initSettingsSidebar() {
    var sidebar = $('#settings-sidebar');
    var toggleButton = $('#settings-toggle');
    var closeButton = $('#close-settings');
    var resetButton = $('#reset-settings');
    var colorsGrid = $('#theme-colors-grid');
    var fontButtons = $$('.font-option');
    if (!sidebar || !toggleButton) return;

    var root = document.documentElement;

    // الثيمات الجاهزة
    var PALETTES = [
      { name: 'Purple Blue', primary: '#6366f1', secondary: '#8b5cf6', accent: '#a855f7' },
      { name: 'Pink Orange', primary: '#ec4899', secondary: '#f97316', accent: '#fb923c' },
      { name: 'Green Emerald', primary: '#10b981', secondary: '#059669', accent: '#34d399' },
      { name: 'Blue Cyan', primary: '#3b82f6', secondary: '#06b6d4', accent: '#22d3ee' },
      { name: 'Red Rose', primary: '#ef4444', secondary: '#f43f5e', accent: '#fb7185' },
      { name: 'Amber Orange', primary: '#f59e0b', secondary: '#ea580c', accent: '#fbbf24' }
    ];

    function openSidebar() {
      sidebar.classList.remove('translate-x-full');
      sidebar.setAttribute('aria-hidden', 'false');
      toggleButton.style.right = '20rem'; // الزرار يتحرك مع الـ sidebar
      toggleButton.setAttribute('aria-expanded', 'true');
    }
    function closeSidebar() {
      sidebar.classList.add('translate-x-full');
      sidebar.setAttribute('aria-hidden', 'true');
      toggleButton.style.right = '0';
      toggleButton.setAttribute('aria-expanded', 'false');
    }

    // تغيير الألوان: بنغيّر 3 متغيرات CSS وبس
    function applyPalette(palette, save) {
      root.style.setProperty('--color-primary', palette.primary);
      root.style.setProperty('--color-secondary', palette.secondary);
      root.style.setProperty('--color-accent', palette.accent);

      $$('button', colorsGrid).forEach(function (swatch) {
        swatch.classList.toggle(
          'is-active',
          swatch.getAttribute('data-primary') === palette.primary &&
            swatch.getAttribute('data-secondary') === palette.secondary
        );
      });

      if (save !== false) {
        localStorage.setItem(
          STORAGE.palette,
          JSON.stringify({
            primary: palette.primary,
            secondary: palette.secondary,
            accent: palette.accent
          })
        );
      }
    }

    // تغيير الخط: بنبدّل class الخط على الـ <body>
    function applyFont(fontName, save) {
      document.body.classList.remove('font-alexandria', 'font-tajawal', 'font-cairo');
      document.body.classList.add('font-' + fontName);

      fontButtons.forEach(function (button) {
        button.classList.toggle('is-active', button.getAttribute('data-font') === fontName);
      });

      if (save !== false) localStorage.setItem(STORAGE.font, fontName);
    }

    // بناء مربعات الألوان بالـ JS
    if (colorsGrid) {
      colorsGrid.innerHTML = '';
      PALETTES.forEach(function (palette) {
        var swatch = document.createElement('button');
        swatch.type = 'button';
        swatch.className = 'theme-swatch w-12 h-12 rounded-full cursor-pointer';
        swatch.style.background =
          'linear-gradient(135deg, ' + palette.primary + ', ' + palette.secondary + ')';
        swatch.setAttribute('data-primary', palette.primary);
        swatch.setAttribute('data-secondary', palette.secondary);
        swatch.setAttribute('data-accent', palette.accent);
        swatch.setAttribute('title', palette.name);
        swatch.setAttribute('aria-label', 'تغيير الألوان إلى ' + palette.name);
        on(swatch, 'click', function () {
          applyPalette(palette);
        });
        colorsGrid.appendChild(swatch);
      });
    }

    on(toggleButton, 'click', openSidebar);
    on(closeButton, 'click', closeSidebar);

    // قفل الـ sidebar لو ضغطنا بره، أو ضغطنا Escape
    on(document, 'click', function (event) {
      var isOpen = !sidebar.classList.contains('translate-x-full');
      if (!isOpen) return;
      if (!sidebar.contains(event.target) && !toggleButton.contains(event.target)) closeSidebar();
    });
    on(document, 'keydown', function (event) {
      if (event.key === 'Escape' && !sidebar.classList.contains('translate-x-full')) closeSidebar();
    });

    fontButtons.forEach(function (button) {
      on(button, 'click', function () {
        applyFont(button.getAttribute('data-font'));
      });
    });

    // إعادة الضبط
    on(resetButton, 'click', function () {
      localStorage.removeItem(STORAGE.font);
      localStorage.removeItem(STORAGE.palette);
      applyFont('tajawal', false);
      applyPalette(PALETTES[0], false);
      closeSidebar();
    });

    // استرجاع الإعدادات المحفوظة
    var savedPalette = null;
    try {
      savedPalette = JSON.parse(localStorage.getItem(STORAGE.palette) || 'null');
    } catch (error) {
      savedPalette = null;
    }
    if (savedPalette && savedPalette.primary && savedPalette.secondary) {
      applyPalette(
        {
          primary: savedPalette.primary,
          secondary: savedPalette.secondary,
          accent: savedPalette.accent || savedPalette.primary
        },
        false
      );
    } else {
      applyPalette(PALETTES[0], false);
    }
    applyFont(localStorage.getItem(STORAGE.font) || 'tajawal', false);

    sidebar.setAttribute('aria-hidden', 'true');
    toggleButton.setAttribute('aria-expanded', 'false');
  }

  /* =========================================================
     6) Scroll To Top Button
     يظهر بعد 300 بكسل من الـ scroll، ولما تدوس عليه يرجعك لفوق بسلاسة
     ========================================================= */
  function initScrollToTop() {
    var button = $('#scroll-to-top');
    if (!button) return;

    function updateVisibility() {
      var shouldShow = window.scrollY > 300;
      button.classList.toggle('opacity-0', !shouldShow);
      button.classList.toggle('invisible', !shouldShow);
      button.classList.toggle('opacity-100', shouldShow);
      button.classList.toggle('visible', shouldShow);
      button.setAttribute('aria-hidden', String(!shouldShow));
      button.tabIndex = shouldShow ? 0 : -1;
    }

    on(window, 'scroll', rafThrottle(updateVisibility));
    on(button, 'click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    updateVisibility();
  }

  /* =========================================================
     7) بونص: فورم التواصل
     - Custom Select (القائمة المنسدلة معمولة بـ div/JS)
     - Validation بسيط قبل الإرسال
     ========================================================= */
  function initContactForm() {
    // --- Custom Select ---
    var selects = $$('.custom-select');

    selects.forEach(function (select) {
      var selectedText = $('.selected-text', select);
      var arrow = $('.fa-chevron-down', select);
      var optionsBox = select.nextElementSibling;
      if (!optionsBox) return;
      var options = $$('.custom-option', optionsBox);

      on(select, 'click', function (event) {
        event.stopPropagation();
        // اقفل أي قائمة تانية مفتوحة
        $$('.custom-options').forEach(function (other) {
          if (other === optionsBox) return;
          other.classList.add('hidden');
          var otherArrow = other.previousElementSibling
            ? $('.fa-chevron-down', other.previousElementSibling)
            : null;
          if (otherArrow) otherArrow.style.transform = 'rotate(0deg)';
        });
        optionsBox.classList.toggle('hidden');
        if (arrow) arrow.style.transform = optionsBox.classList.contains('hidden') ? 'rotate(0deg)' : 'rotate(180deg)';
      });

      options.forEach(function (option) {
        on(option, 'click', function (event) {
          event.stopPropagation();
          var value = option.getAttribute('data-value');
          if (selectedText) {
            selectedText.textContent = value;
            selectedText.classList.remove('text-slate-400', 'text-slate-500', 'dark:text-slate-400');
            selectedText.classList.add('text-slate-800', 'dark:text-white');
          }
          options.forEach(function (item) {
            item.classList.remove('bg-primary/10');
          });
          option.classList.add('bg-primary/10');
          optionsBox.classList.add('hidden');
          if (arrow) arrow.style.transform = 'rotate(0deg)';
        });
      });
    });

    on(document, 'click', function () {
      $$('.custom-options').forEach(function (box) {
        box.classList.add('hidden');
        var arrow = box.previousElementSibling
          ? $('.fa-chevron-down', box.previousElementSibling)
          : null;
        if (arrow) arrow.style.transform = 'rotate(0deg)';
      });
    });

    // --- Validation ---
    var form = $('#contact form');
    if (!form) return;

    var fields = $$('input, textarea', form);
    var names = ['name', 'email', 'phone', 'message'];
    fields.forEach(function (field, index) {
      if (!names[index]) return;
      field.id = 'contact-' + names[index];
      var label = field.previousElementSibling;
      if (label && label.tagName === 'LABEL') label.setAttribute('for', field.id);
    });

    function showError(field, message) {
      var error = document.createElement('p');
      error.className = 'error-message text-red-400 text-sm mt-1';
      error.textContent = message;
      if (field.classList.contains('custom-select-wrapper')) {
        field.appendChild(error);
      } else {
        field.classList.add('border-red-500');
        field.parentElement.appendChild(error);
      }
    }

    function showSuccessPopup() {
      var overlay = document.createElement('div');
      overlay.className = 'fixed inset-0 flex items-center justify-center z-50 bg-slate-950/80 backdrop-blur-sm';
      overlay.innerHTML =
        '<div class="bg-slate-800 rounded-2xl p-8 max-w-md mx-4 text-center border border-slate-700 shadow-2xl animate-fade-in">' +
        '<div class="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">' +
        '<i class="fa-solid fa-check text-4xl text-white"></i></div>' +
        '<h3 class="text-2xl font-bold mb-3">تم إرسال رسالتك بنجاح!</h3>' +
        '<p class="text-slate-400 mb-6">شكراً لتواصلك. سأرد عليك في أقرب وقت ممكن.</p>' +
        '<button type="button" class="success-popup-close bg-gradient-to-r from-primary to-secondary px-8 py-3 rounded-xl font-bold transition-all duration-300">حسناً</button>' +
        '</div>';
      document.body.appendChild(overlay);

      var closePopup = overlay.querySelector('.success-popup-close');
      on(closePopup, 'click', function () {
        overlay.remove();
      });
      setTimeout(function () {
        if (overlay.parentNode) overlay.remove();
      }, 5000);
    }

    on(form, 'submit', function (event) {
      event.preventDefault();
      var isValid = true;

      // نشيل أخطاء المحاولة السابقة
      $$('.error-message', form).forEach(function (error) {
        error.remove();
      });
      $$('.border-red-500', form).forEach(function (field) {
        field.classList.remove('border-red-500');
      });

      var nameInput = form.querySelector('input[type="text"]');
      var emailInput = form.querySelector('input[type="email"]');
      var phoneInput = form.querySelector('input[type="tel"]');
      var messageInput = form.querySelector('textarea');
      var projectType = form.querySelector('.custom-select[data-name="project-type"] .selected-text');

      if (!nameInput.value.trim()) {
        showError(nameInput, 'يرجى إدخال الاسم الكامل');
        isValid = false;
      }

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailInput.value.trim()) {
        showError(emailInput, 'يرجى إدخال البريد الإلكتروني');
        isValid = false;
      } else if (!emailPattern.test(emailInput.value.trim())) {
        showError(emailInput, 'يرجى إدخال بريد إلكتروني صحيح');
        isValid = false;
      }

      if (phoneInput.value.trim()) {
        var phonePattern = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
        if (!phonePattern.test(phoneInput.value.replace(/\s/g, ''))) {
          showError(phoneInput, 'يرجى إدخال رقم هاتف صحيح');
          isValid = false;
        }
      }

      if (projectType && projectType.classList.contains('text-slate-500')) {
        var wrapper = projectType.closest('.custom-select-wrapper');
        if (wrapper) {
          wrapper.querySelector('.custom-select').classList.add('border-red-500');
          showError(wrapper, 'يرجى اختيار نوع المشروع');
        }
        isValid = false;
      }

      if (!messageInput.value.trim()) {
        showError(messageInput, 'يرجى إدخال تفاصيل المشروع');
        isValid = false;
      } else if (messageInput.value.trim().length < 10) {
        showError(messageInput, 'يرجى إدخال المزيد من التفاصيل');
        isValid = false;
      }

      if (!isValid) return;

      showSuccessPopup();
      form.reset();
      $$('.selected-text', form).forEach(function (text) {
        text.classList.add('text-slate-500', 'dark:text-slate-400');
        text.classList.remove('text-slate-800', 'dark:text-white');
      });
      var projectLabel = form.querySelector('.custom-select[data-name="project-type"] .selected-text');
      if (projectLabel) projectLabel.textContent = 'اختر نوع المشروع';
      var budgetLabel = form.querySelector('.custom-select[data-name="budget"] .selected-text');
      if (budgetLabel) budgetLabel.textContent = 'اختر الميزانية';
    });

    // أي كتابة في الحقل تشيل رسالة الخطأ
    fields.forEach(function (field) {
      on(field, 'input', function () {
        field.classList.remove('border-red-500');
        var error = field.parentElement ? field.parentElement.querySelector('.error-message') : null;
        if (error) error.remove();
      });
    });
  }

  /* =========================================================
     التشغيل
     ========================================================= */
  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initScrollSpy();
    initThemeToggle();
    initPortfolioTabs();
    initTestimonialsCarousel();
    initSettingsSidebar();
    initScrollToTop();
    initContactForm();
  });
})();
