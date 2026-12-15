/* main.js: Proenergy Africa interactive behaviors (navigation, tabs, lightbox, PostgreSQL forms) */
(() => {
  'use strict';

  /* ---------- Sticky Header Scroll State ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 36);
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* ---------- Accessible Mobile Drawer ---------- */
  const menuBtn = document.querySelector('[data-menu-open]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  const closeBtn = document.querySelector('[data-menu-close]');
  if (menuBtn && drawer && closeBtn) {
    const setOpen = (open) => {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) closeBtn.focus();
      else menuBtn.focus();
    };
    menuBtn.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false);
    });
  }

  /* ---------- Why Choose Us Interactive Pillar Tabs ---------- */
  const tabButtons = [...document.querySelectorAll('[data-why-tab]')];
  const tabPanels = [...document.querySelectorAll('[data-why-panel]')];
  if (tabButtons.length && tabPanels.length) {
    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.whyTab;
        tabButtons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
        tabPanels.forEach((p) => {
          p.hidden = p.dataset.whyPanel !== target;
        });
      });
    });
  }

  /* ---------- Photo Lightbox ---------- */
  const triggers = [...document.querySelectorAll('[data-full-img]')];
  if (triggers.length) {
    const dlg = document.createElement('dialog');
    dlg.className = 'pa-lightbox';
    dlg.innerHTML = `
      <div class="pa-lightbox-box">
        <img alt="" src="">
        <div class="pa-lightbox-cap">
          <span data-lb-title></span>
          <button type="button" class="pa-lightbox-close" aria-label="Close image preview">✕</button>
        </div>
      </div>`;
    document.body.appendChild(dlg);
    const img = dlg.querySelector('img');
    const cap = dlg.querySelector('[data-lb-title]');
    dlg.querySelector('.pa-lightbox-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        img.src = btn.dataset.fullImg;
        img.alt = btn.dataset.lightboxAlt || '';
        cap.textContent = btn.dataset.lightboxAlt || '';
        dlg.showModal();
      });
    });
  }

  /* ---------- PostgreSQL Inquiry / Quote / EoI Forms ---------- */
  const forms = [...document.querySelectorAll('form[data-pa-form]')];
  if (forms.length) {
    let tokenPromise = null;
    const ensureToken = () => {
      if (!tokenPromise) {
        tokenPromise = fetch('/api/form-token')
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => (d && d.ok ? d.token : ''))
          .catch(() => '');
      }
      return tokenPromise;
    };

    forms.forEach((form) => {
      form.addEventListener('focusin', ensureToken, { once: true });
      form.addEventListener('pointerdown', ensureToken, { once: true });
      const sentBox = form.querySelector('[data-form-sent]');
      const errBox = form.querySelector('[data-form-error]');
      const submitBtn = form.querySelector('button[type="submit"]');

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (sentBox) sentBox.hidden = true;
        if (errBox) errBox.hidden = true;

        const origText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.dataset.loading = 'true';
        }

        const fd = new FormData(form);
        const token = await ensureToken();
        const payload = {
          form_type: form.dataset.paForm || 'quote',
          language: document.documentElement.lang || 'en',
          source_page: window.location.pathname,
          form_token: token,
          name: fd.get('name') || '',
          email: fd.get('email') || '',
          phone: fd.get('phone') || '',
          company: fd.get('company') || '',
          service_interest: fd.get('service_interest') || '',
          message: fd.get('message') || '',
          website: fd.get('website') || '',
        };

        try {
          const res = await fetch('/api/inquiries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) {
            throw new Error(data.error || 'Request failed');
          }
          form.reset();
          if (sentBox) {
            sentBox.hidden = false;
            sentBox.focus();
          }
          // Refresh token for potential second submission
          tokenPromise = null;
          ensureToken();
        } catch (err) {
          if (errBox) {
            errBox.textContent = err.message || 'Unable to send right now. Please email info@proenergyafrica.co.za.';
            errBox.hidden = false;
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            delete submitBtn.dataset.loading;
            if (origText) submitBtn.textContent = origText;
          }
        }
      });
    });
  }
})();
