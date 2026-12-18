/**
 * HAVEN PROPERTIES — Shared Utilities, Store Helpers, Navigation & Animations
 */
(function () {
  'use strict';

  const cfg = window.HAVEN_CONFIG || {};
  const SAVED_KEY = 'haven_saved_properties_v1';
  const CUSTOM_PROPS_KEY = 'haven_custom_properties_v1';

  /**
   * Return all properties (built-in + owner-submitted listings stored in localStorage).
   */
  window.getAllProperties = function () {
    const base = Array.isArray(window.HAVEN_PROPERTIES) ? window.HAVEN_PROPERTIES : [];
    let custom = [];
    try {
      const raw = localStorage.getItem(CUSTOM_PROPS_KEY);
      if (raw) custom = JSON.parse(raw);
    } catch (e) {
      custom = [];
    }
    return custom.concat(base);
  };

  window.addCustomProperty = function (prop) {
    let custom = [];
    try {
      const raw = localStorage.getItem(CUSTOM_PROPS_KEY);
      if (raw) custom = JSON.parse(raw);
    } catch (e) {
      custom = [];
    }
    custom.unshift(prop);
    localStorage.setItem(CUSTOM_PROPS_KEY, JSON.stringify(custom));
  };

  /**
   * Favorites / Shortlist helpers
   */
  window.getSavedPropertyIds = function () {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  };

  window.isPropertySaved = function (id) {
    return window.getSavedPropertyIds().includes(id);
  };

  window.toggleSavedProperty = function (id) {
    const saved = window.getSavedPropertyIds();
    const idx = saved.indexOf(id);
    if (idx === -1) {
      saved.push(id);
    } else {
      saved.splice(idx, 1);
    }
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    window.dispatchEvent(new CustomEvent('haven:saved-updated', { detail: { saved: saved } }));
    return idx === -1;
  };

  /**
   * Format Nigerian Naira currency cleanly.
   */
  window.formatNaira = function (amount, status) {
    if (typeof amount !== 'number' || Number.isNaN(amount)) return 'Price on request';
    const formatted = '₦' + amount.toLocaleString('en-NG');
    return status === 'For Rent' ? formatted + ' / yr' : formatted;
  };

  /**
   * Build a WhatsApp click-to-chat URL using the configured business number.
   */
  window.buildWhatsAppUrl = function (message) {
    const number = (cfg.whatsappNumber || '2348000000000').replace(/\D/g, '');
    const text = encodeURIComponent(
      message || 'Hello Haven Properties, I would like to make an inquiry.'
    );
    return 'https://wa.me/' + number + '?text=' + text;
  };

  /**
   * Escape HTML to prevent XSS when rendering dynamic content.
   */
  window.escapeHtml = function (str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  /**
   * Render a reusable property card HTML string with interactive Save button.
   */
  window.renderPropertyCard = function (prop) {
    const badgeClass = prop.status === 'For Rent' ? 'badge--rent' : 'badge--status';
    const bedsText =
      prop.bedrooms > 0
        ? prop.bedrooms + (prop.bedrooms === 1 ? ' Bed' : ' Beds')
        : 'Commercial';
    const bathsText = prop.bathrooms + (prop.bathrooms === 1 ? ' Bath' : ' Baths');
    const saved = window.isPropertySaved(prop.id);

    return (
      '<article class="property-card reveal">' +
      '<div class="property-card__media">' +
      '<a href="property-details.html?id=' +
      encodeURIComponent(prop.id) +
      '" aria-label="View ' +
      window.escapeHtml(prop.title) +
      '" style="display:block;width:100%;height:100%;">' +
      '<img src="' +
      window.escapeHtml(prop.images[0]) +
      '" alt="' +
      window.escapeHtml(prop.title + ' in ' + prop.location + ', Lagos') +
      '" class="property-card__img" loading="lazy" />' +
      '</a>' +
      '<div class="property-card__badges">' +
      '<span class="badge ' +
      badgeClass +
      '">' +
      window.escapeHtml(prop.status) +
      '</span>' +
      '<button type="button" class="save-btn' +
      (saved ? ' is-saved' : '') +
      '" data-save-id="' +
      window.escapeHtml(prop.id) +
      '" aria-label="' +
      (saved ? 'Remove from saved properties' : 'Save property') +
      '" aria-pressed="' +
      String(saved) +
      '">' +
      (saved ? '♥' : '♡') +
      '</button>' +
      '</div>' +
      '</div>' +
      '<div class="property-card__body">' +
      '<div class="property-card__type">' +
      window.escapeHtml(prop.type) +
      '</div>' +
      '<h3 class="property-card__title">' +
      '<a href="property-details.html?id=' +
      encodeURIComponent(prop.id) +
      '">' +
      window.escapeHtml(prop.title) +
      '</a>' +
      '</h3>' +
      '<p class="property-card__location">📍 ' +
      window.escapeHtml(prop.location) +
      ', Lagos</p>' +
      '<div class="property-card__price">' +
      window.formatNaira(prop.price, prop.status) +
      '</div>' +
      '<div class="property-card__meta">' +
      '<span>🛏️ ' +
      window.escapeHtml(bedsText) +
      '</span>' +
      '<span>🛁 ' +
      window.escapeHtml(bathsText) +
      '</span>' +
      '<span>📐 ' +
      window.escapeHtml(prop.sizeSqm || '—') +
      ' sqm</span>' +
      '</div>' +
      '<div class="property-card__footer">' +
      '<a href="property-details.html?id=' +
      encodeURIComponent(prop.id) +
      '" class="btn btn--outline btn--sm btn--block">View Property Details</a>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  };

  /**
   * Delegate click handler for Save buttons across all pages.
   */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-save-id]');
    if (!btn) return;
    e.preventDefault();
    const id = btn.getAttribute('data-save-id');
    const nowSaved = window.toggleSavedProperty(id);
    btn.classList.toggle('is-saved', nowSaved);
    btn.setAttribute('aria-pressed', String(nowSaved));
    btn.setAttribute('aria-label', nowSaved ? 'Remove from saved properties' : 'Save property');
    btn.textContent = nowSaved ? '♥' : '♡';
  });

  /**
   * Initialize sticky header shadow, mobile menu toggle, config bindings, and scroll reveal.
   */
  document.addEventListener('DOMContentLoaded', function () {
    const header = document.querySelector('.site-header');
    if (header) {
      window.addEventListener(
        'scroll',
        function () {
          header.classList.toggle('is-scrolled', window.scrollY > 12);
        },
        { passive: true }
      );
    }

    const navToggle = document.getElementById('navToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    if (navToggle && mobileMenu) {
      navToggle.addEventListener('click', function () {
        const isOpen = mobileMenu.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
      });
    }

    document.querySelectorAll('[data-config-phone]').forEach(function (el) {
      el.textContent = cfg.phoneDisplay || '+234 (0) 800 HAVEN NG';
      if (el.tagName === 'A') el.href = 'tel:' + (cfg.phoneHref || '+2348000000000');
    });
    document.querySelectorAll('[data-config-email]').forEach(function (el) {
      el.textContent = cfg.email || 'inquiries@havenproperties-example.ng';
      if (el.tagName === 'A') el.href = 'mailto:' + (cfg.email || 'inquiries@havenproperties-example.ng');
    });
    document.querySelectorAll('[data-config-address]').forEach(function (el) {
      el.textContent = cfg.officeAddress || 'Plot 14, Admiralty Way, Lekki Phase 1, Lagos, Nigeria';
    });
    document.querySelectorAll('[data-whatsapp-link]').forEach(function (el) {
      const msg = el.getAttribute('data-whatsapp-message');
      el.href = window.buildWhatsAppUrl(msg);
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    });

    // Homepage Featured Properties
    const featuredContainer = document.getElementById('featuredPropertiesGrid');
    if (featuredContainer) {
      const all = window.getAllProperties();
      const featured = all.filter(function (p) {
        return p.featured;
      }).slice(0, 6);
      featuredContainer.innerHTML = featured.map(window.renderPropertyCard).join('');
    }

    // Homepage Hero Search Form -> redirects to properties.html with query parameters
    const heroSearchForm = document.getElementById('heroSearchForm');
    if (heroSearchForm) {
      heroSearchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const params = new URLSearchParams();
        const loc = document.getElementById('heroLocation').value;
        const type = document.getElementById('heroType').value;
        const status = document.getElementById('heroStatus').value;
        const maxPrice = document.getElementById('heroMaxPrice').value;

        if (loc) params.set('location', loc);
        if (type) params.set('type', type);
        if (status) params.set('status', status);
        if (maxPrice) params.set('maxPrice', maxPrice);

        const qs = params.toString();
        window.location.href = 'properties.html' + (qs ? '?' + qs : '');
      });
    }

    // Scroll reveal observer
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      revealEls.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
    }
  });
})();
