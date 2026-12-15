/* i18n.js: Multilingual engine for Proenergy Africa (Default: English 'en') */
(() => {
  'use strict';

  const SUPPORTED = ['en', 'pt', 'fr', 'es', 'de', 'nl', 'zh-CN'];
  const STORAGE_KEY = 'pa_lang';
  const cache = new Map();

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q && SUPPORTED.includes(q)) return q;
    const htmlLang = document.documentElement.getAttribute('lang');
    if (window.location.pathname.startsWith('/pt/') || htmlLang === 'pt') return 'pt';
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
    return 'en';
  }

  function snapshotOriginals() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (el.dataset.i18nOrig === undefined) {
        const sr = el.querySelector('.fx-sr');
        el.dataset.i18nOrig = sr ? sr.textContent : el.textContent;
      }
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      if (el.dataset.i18nOrigHtml === undefined) el.dataset.i18nOrigHtml = el.innerHTML;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      if (el.dataset.i18nOrigPh === undefined) el.dataset.i18nOrigPh = el.getAttribute('placeholder') || '';
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      if (el.dataset.i18nOrigAria === undefined) el.dataset.i18nOrigAria = el.getAttribute('aria-label') || '';
    });
    if (document.documentElement.dataset.origTitle === undefined) {
      document.documentElement.dataset.origTitle = document.title;
    }
  }

  async function loadDict(lang) {
    if (lang === 'en') return null;
    if (cache.has(lang)) return cache.get(lang);
    const res = await fetch(`/i18n/${lang}.json`);
    if (!res.ok) throw new Error(`Missing locale ${lang}`);
    const data = await res.json();
    cache.set(lang, data);
    return data;
  }

  function setTranslatedText(el, val) {
    if (el.dataset.fxDone === '1') {
      const sr = el.querySelector('.fx-sr');
      const frag = document.createDocumentFragment();
      const srEl = sr || document.createElement('span');
      srEl.className = 'fx-sr';
      srEl.textContent = val;
      frag.appendChild(srEl);
      let idx = 0;
      for (const token of String(val).split(/(\s+)/)) {
        if (!token) continue;
        if (/^\s+$/.test(token)) {
          frag.appendChild(document.createTextNode(token));
          continue;
        }
        const word = document.createElement('span');
        word.className = 'fx-w';
        word.setAttribute('aria-hidden', 'true');
        word.style.setProperty('--i', idx++);
        const inner = document.createElement('span');
        inner.className = 'fx-wi';
        inner.textContent = token;
        word.appendChild(inner);
        frag.appendChild(word);
      }
      el.replaceChildren(frag);
      el.classList.add('is-in');
    } else {
      el.textContent = val;
    }
  }

  const SHORT_CODE = { en: 'EN', pt: 'PT', fr: 'FR', es: 'ES', de: 'DE', nl: 'NL', 'zh-CN': 'ZH' };

  function syncLangControls(lang) {
    document.querySelectorAll('[data-lang-select]').forEach((sel) => {
      if (sel.value !== lang) sel.value = lang;
    });
    document.querySelectorAll('[data-lang-code]').forEach((badge) => {
      badge.textContent = SHORT_CODE[lang] || 'EN';
    });
  }

  function applyDict(lang, dict) {
    snapshotOriginals();
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      const val = dict ? dict[key] : el.dataset.i18nOrig;
      if (val !== undefined) setTranslatedText(el, val);
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.dataset.i18nHtml;
      const val = dict ? dict[key] : el.dataset.i18nOrigHtml;
      if (val !== undefined) el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      const val = dict ? dict[key] : el.dataset.i18nOrigPh;
      if (val !== undefined) el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.dataset.i18nAria;
      const val = dict ? dict[key] : el.dataset.i18nOrigAria;
      if (val !== undefined) el.setAttribute('aria-label', val);
    });

    const titleKey = document.documentElement.dataset.i18nTitle;
    if (titleKey) {
      document.title = dict && dict[titleKey] ? dict[titleKey] : document.documentElement.dataset.origTitle;
    }

    syncLangControls(lang);
  }

  async function setLanguage(lang, persist = true) {
    if (!SUPPORTED.includes(lang)) lang = 'en';
    if (persist) localStorage.setItem(STORAGE_KEY, lang);
    try {
      const dict = await loadDict(lang);
      applyDict(lang, dict);
    } catch (err) {
      console.warn('[i18n]', err.message);
    }
  }

  function init() {
    snapshotOriginals();
    document.querySelectorAll('[data-lang-select]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const next = e.target.value;
        setLanguage(next, true);
      });
    });

    const initial = detectInitialLang();
    if (initial !== 'en' && document.documentElement.getAttribute('lang') !== initial) {
      setLanguage(initial, false);
    } else {
      syncLangControls(initial);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
