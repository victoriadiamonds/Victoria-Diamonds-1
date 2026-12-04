/* Victoria Diamonds site shell: language, navigation, mobile drawer, cookie choice.
   The header and footer are static HTML (partials/*.html); this file only adds behaviour. */
(() => {
  'use strict';
  const doc = document;
  const root = doc.documentElement;
  const read = (store, key) => { try { return store.getItem(key); } catch { return null; } };
  const write = (store, key, value) => { try { store.setItem(key, value); } catch { /* storage unavailable */ } };

  /* ---------- Language ---------- */
  const isZh = () => root.lang.toLowerCase().startsWith('zh');
  const attrPairs = [['data-zh-label', 'aria-label', 'data-en-label'], ['data-zh-placeholder', 'placeholder', 'data-en-placeholder']];

  function applyShellText() {
    const zh = isZh();
    doc.querySelectorAll('[data-zh]').forEach(node => {
      if (node.dataset.en === undefined) node.dataset.en = node.textContent;
      const next = zh ? node.dataset.zh : node.dataset.en;
      if (node.textContent !== next) node.textContent = next;
    });
    // Pages that still carry data-i18n keys (translations.js) are translated here as well.
    const dictionary = typeof translations !== 'undefined' ? translations['zh-HK'] : null;
    if (dictionary) {
      doc.querySelectorAll('[data-i18n]').forEach(node => {
        if (node.dataset.i18nEn === undefined) node.dataset.i18nEn = node.innerHTML;
        const key = node.getAttribute('data-i18n');
        const next = zh && dictionary[key] ? dictionary[key] : node.dataset.i18nEn;
        if (node.innerHTML !== next) node.innerHTML = next;
      });
    }
    attrPairs.forEach(([zhAttr, target, enAttr]) => {
      doc.querySelectorAll('[' + zhAttr + ']').forEach(node => {
        if (!node.hasAttribute(enAttr)) node.setAttribute(enAttr, node.getAttribute(target) || '');
        node.setAttribute(target, zh ? node.getAttribute(zhAttr) : node.getAttribute(enAttr));
      });
    });
    doc.querySelectorAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === (zh ? 'zh-HK' : 'en'))));
    const bridge = doc.getElementById('langSelect');
    if (bridge) bridge.value = zh ? 'zh-HK' : 'en';
  }

  function setLanguage(language) {
    const next = language === 'zh-HK' ? 'zh-HK' : 'en';
    write(localStorage, 'victoriaLanguage', next);
    write(localStorage, 'vd-lang', next);
    const bridge = doc.getElementById('langSelect');
    if (root.lang !== next) root.lang = next;
    // Legacy pages translate their own content when this select changes.
    if (bridge && bridge.dataset.legacyBound !== 'false') { bridge.value = next; bridge.dispatchEvent(new Event('change', { bubbles: true })); }
    const url = new URL(location.href);
    if (next === 'zh-HK') url.searchParams.set('lang', 'zh-HK'); else url.searchParams.delete('lang');
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    applyShellText();
  }

  (function initLanguage() {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    const stored = read(localStorage, 'victoriaLanguage') || read(localStorage, 'vd-lang');
    const wanted = (fromUrl || stored || root.lang || 'en').toLowerCase().startsWith('zh') ? 'zh-HK' : 'en';
    if (wanted !== 'en' || root.lang.toLowerCase().startsWith('zh')) root.lang = wanted;
    applyShellText();
    new MutationObserver(applyShellText).observe(root, { attributes: true, attributeFilter: ['lang'] });
  })();

  doc.addEventListener('click', event => {
    const button = event.target.closest('[data-lang]');
    if (button) setLanguage(button.dataset.lang);
  });
  doc.addEventListener('DOMContentLoaded', () => {
    const wanted = isZh() ? 'zh-HK' : 'en';
    const bridge = doc.getElementById('langSelect');
    // Re-assert the stored language once legacy page scripts have run, so their content matches the shell.
    if (bridge && wanted === 'zh-HK') { bridge.value = wanted; bridge.dispatchEvent(new Event('change', { bubbles: true })); }
    applyShellText();
  });

  /* ---------- Pages that render their own language variant on load ---------- */
  doc.addEventListener('DOMContentLoaded', () => {
    if (doc.body.dataset.reloadOnLang === undefined) return;
    const initial = isZh();
    new MutationObserver(() => { if (isZh() !== initial) location.reload(); }).observe(root, { attributes: true, attributeFilter: ['lang'] });
  });

  /* ---------- Skip link target ---------- */
  doc.addEventListener('DOMContentLoaded', () => {
    const main = doc.querySelector('main');
    const skip = doc.querySelector('.skip-link');
    if (main && skip) { if (!main.id) main.id = 'main'; skip.setAttribute('href', '#' + main.id); }
  });

  /* ---------- Current page ---------- */
  doc.addEventListener('DOMContentLoaded', () => {
    const here = location.pathname.split('/').pop() || 'index.html';
    const query = location.search;
    doc.querySelectorAll('.vd-nav a.vd-nav__link').forEach(link => {
      const target = new URL(link.getAttribute('href'), location.href);
      const file = target.pathname.split('/').pop();
      if (file === here && (!target.search || target.search === query)) link.setAttribute('aria-current', 'page');
    });
    doc.querySelectorAll('.vd-menu a').forEach(link => {
      const target = new URL(link.getAttribute('href'), location.href);
      if (target.pathname.split('/').pop() === here && target.search === query && link.closest('.vd-nav__item')) link.setAttribute('aria-current', 'page');
    });
  });

  /* ---------- Mega-menu ---------- */
  doc.addEventListener('DOMContentLoaded', () => {
    const items = [...doc.querySelectorAll('.vd-nav__item')];
    if (!items.length) return;
    let timer = 0;
    const close = except => items.forEach(item => {
      if (item === except) return;
      item.classList.remove('is-open');
      item.querySelector(':scope > button')?.setAttribute('aria-expanded', 'false');
    });
    const open = item => {
      clearTimeout(timer);
      close(item);
      item.classList.add('is-open');
      item.querySelector(':scope > button')?.setAttribute('aria-expanded', 'true');
    };
    const canHover = matchMedia('(hover: hover) and (pointer: fine)');
    items.forEach(item => {
      const button = item.querySelector(':scope > button');
      button.addEventListener('click', () => { item.classList.contains('is-open') ? close() : open(item); });
      item.addEventListener('mouseenter', () => { if (canHover.matches) { clearTimeout(timer); timer = setTimeout(() => open(item), 90); } });
      item.addEventListener('mouseleave', () => { if (canHover.matches) { clearTimeout(timer); timer = setTimeout(() => close(), 160); } });
      item.addEventListener('focusout', event => { if (!item.contains(event.relatedTarget)) { item.classList.remove('is-open'); button.setAttribute('aria-expanded', 'false'); } });
    });
    doc.addEventListener('click', event => { if (!event.target.closest('.vd-nav__item')) close(); });
    doc.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const openItem = items.find(item => item.classList.contains('is-open'));
      if (openItem) { close(); openItem.querySelector(':scope > button').focus(); }
    });
    doc.querySelectorAll('.vd-nav__link:not(button)').forEach(link => link.addEventListener('mouseenter', () => { if (canHover.matches) close(); }));
  });

  /* ---------- Mobile drawer ---------- */
  doc.addEventListener('DOMContentLoaded', () => {
    const drawer = doc.getElementById('vd-drawer');
    const burger = doc.querySelector('.vd-burger');
    if (!drawer || !burger) return;
    const panel = drawer.querySelector('.vd-drawer__panel');
    const setOpen = open => {
      drawer.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      doc.body.classList.toggle('vd-no-scroll', open);
      if (open) panel.querySelector('[data-drawer-close]')?.focus(); else burger.focus();
    };
    burger.addEventListener('click', () => setOpen(drawer.hidden));
    drawer.addEventListener('click', event => {
      if (event.target.closest('[data-drawer-close]') || event.target.closest('a')) setOpen(false);
    });
    doc.addEventListener('keydown', event => {
      if (drawer.hidden) return;
      if (event.key === 'Escape') setOpen(false);
      if (event.key === 'Tab') {
        const focusable = [...panel.querySelectorAll('a[href], button, summary')].filter(el => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    matchMedia('(min-width: 1024px)').addEventListener('change', event => { if (event.matches && !drawer.hidden) setOpen(false); });
  });

  /* ---------- Search entry point ----------
     Pages that load the catalogue browser open its dialog; every other page hands over to the catalogue. */
  doc.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      const buttons = doc.querySelectorAll('[data-search-open]');
      if (!buttons.length) return;
      if (doc.getElementById('catalogueSearch')) {
        if (new URLSearchParams(location.search).get('search') === '1') buttons[0].click();
        return;
      }
      buttons.forEach(button => button.addEventListener('click', () => { location.href = 'view-catalogue.html?search=1'; }));
    }, 0);
  });

  /* ---------- Cookie choice (essential / all) ---------- */
  doc.addEventListener('DOMContentLoaded', () => {
    const card = doc.getElementById('vd-cookie');
    if (!card) return;
    const chosen = ['all', 'essential'].includes(read(localStorage, 'vdCookieConsent'));
    if (chosen) return;
    card.hidden = false;
    doc.body.classList.add('vd-cookie-open');
    card.addEventListener('click', event => {
      const button = event.target.closest('[data-consent]');
      if (!button) return;
      const choice = button.dataset.consent;
      write(localStorage, 'vdCookieConsent', choice);
      write(localStorage, 'vdCookiePreferences', JSON.stringify({ essential: true, analytics: choice === 'all', marketing: choice === 'all' }));
      write(localStorage, 'vdCookieConsentSource', 'banner');
      card.hidden = true;
      doc.body.classList.remove('vd-cookie-open');
    });
  });
})();

// Queue anonymous navigation events for a consented analytics integration.
document.addEventListener('click', event => {
  const link = event.target.closest?.('a[href]');
  if (!link || localStorage.getItem('vdCookieConsent') !== 'all') return;
  const url = new URL(link.href, location.href);
  const item = link.dataset.productId;
  const action = item ? 'select_item' : url.hostname === 'wa.me' ? 'atelier_enquiry_click' : url.hostname === 'calendly.com' ? 'appointment_click' : null;
  if (!action) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(item ? {event: action, ecommerce: {items: [{item_id: item}]}} : {event: action});
});
