/**
 * HAVEN PROPERTIES — Property Details View, Gallery, Save & Inquiry Form
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const container = document.getElementById('propertyDetailsRoot');
    if (!container || typeof window.getAllProperties !== 'function') return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const prop = window.getAllProperties().find(function (p) {
      return p.id === id;
    });

    if (!prop) {
      container.innerHTML =
        '<div class="empty-state">' +
        '<h2>Property Not Found</h2>' +
        '<p class="section-subtitle" style="margin: 0.75rem 0 1.5rem;">The requested property listing could not be found.</p>' +
        '<a href="properties.html" class="btn btn--primary">Back to All Listings</a>' +
        '</div>';
      return;
    }

    document.title = prop.title + ' | Haven Properties';

    const mainImg = document.getElementById('detailMainImg');
    const thumbsWrap = document.getElementById('detailThumbs');
    const titleEl = document.getElementById('detailTitle');
    const addressEl = document.getElementById('detailAddress');
    const priceEl = document.getElementById('detailPrice');
    const statusEl = document.getElementById('detailStatus');
    const typeBadgeEl = document.getElementById('detailTypeBadge');
    const descEl = document.getElementById('detailDescription');
    const bedsEl = document.getElementById('detailBeds');
    const bathsEl = document.getElementById('detailBaths');
    const sizeEl = document.getElementById('detailSize');
    const parkingEl = document.getElementById('detailParking');
    const amenitiesEl = document.getElementById('detailAmenities');
    const agentInitialsEl = document.getElementById('agentInitials');
    const agentNameEl = document.getElementById('agentName');
    const agentRoleEl = document.getElementById('agentRole');
    const whatsappBtn = document.getElementById('detailWhatsappBtn');
    const contactAgentBtn = document.getElementById('contactAgentBtn');
    const saveDetailBtn = document.getElementById('detailSaveBtn');
    const inquiryMsgInput = document.getElementById('inquiryMessage');

    if (mainImg) {
      mainImg.src = prop.images[0];
      mainImg.alt = prop.title + ' — ' + prop.fullAddress;
    }

    if (thumbsWrap) {
      thumbsWrap.innerHTML = prop.images
        .map(function (src, idx) {
          return (
            '<button type="button" class="gallery-thumb' +
            (idx === 0 ? ' is-active' : '') +
            '" data-img="' +
            window.escapeHtml(src) +
            '" aria-label="View image ' +
            (idx + 1) +
            '">' +
            '<img src="' +
            window.escapeHtml(src) +
            '" alt="' +
            window.escapeHtml(prop.title + ' view ' + (idx + 1)) +
            '" loading="lazy" />' +
            '</button>'
          );
        })
        .join('');

      thumbsWrap.querySelectorAll('.gallery-thumb').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (mainImg) mainImg.src = btn.getAttribute('data-img');
          thumbsWrap.querySelectorAll('.gallery-thumb').forEach(function (b) {
            b.classList.remove('is-active');
          });
          btn.classList.add('is-active');
        });
      });
    }

    if (titleEl) titleEl.textContent = prop.title;
    if (addressEl) addressEl.textContent = '📍 ' + prop.fullAddress;
    if (priceEl) priceEl.textContent = window.formatNaira(prop.price, prop.status);
    if (statusEl) {
      statusEl.textContent = prop.status;
      statusEl.className = 'badge ' + (prop.status === 'For Rent' ? 'badge--rent' : 'badge--status');
    }
    if (typeBadgeEl) typeBadgeEl.textContent = prop.type;
    if (descEl) descEl.textContent = prop.description;
    if (bedsEl) bedsEl.textContent = prop.bedrooms > 0 ? prop.bedrooms + ' Bedrooms' : 'Commercial';
    if (bathsEl) bathsEl.textContent = prop.bathrooms + ' Bathrooms';
    if (sizeEl) sizeEl.textContent = prop.sizeSqm ? prop.sizeSqm + ' sqm' : 'Available on Request';
    if (parkingEl) parkingEl.textContent = prop.parking || 'Available';

    if (amenitiesEl) {
      amenitiesEl.innerHTML = (prop.amenities || [])
        .map(function (item) {
          return '<li>' + window.escapeHtml(item) + '</li>';
        })
        .join('');
    }

    if (agentInitialsEl) agentInitialsEl.textContent = prop.agent.initials;
    if (agentNameEl) agentNameEl.textContent = prop.agent.name;
    if (agentRoleEl) agentRoleEl.textContent = prop.agent.role;

    if (saveDetailBtn) {
      const updateSaveState = function () {
        const saved = window.isPropertySaved(prop.id);
        saveDetailBtn.textContent = saved ? '♥ Saved to Shortlist' : '♡ Save Property';
        saveDetailBtn.setAttribute('aria-pressed', String(saved));
      };
      updateSaveState();
      saveDetailBtn.addEventListener('click', function () {
        window.toggleSavedProperty(prop.id);
        updateSaveState();
      });
    }

    const prefilledMsg =
      'Hello Haven Properties, I am interested in "' +
      prop.title +
      '" (' +
      prop.location +
      ', ' +
      window.formatNaira(prop.price, prop.status) +
      '). Please share viewing availability.';

    if (whatsappBtn) {
      whatsappBtn.href = window.buildWhatsAppUrl(prefilledMsg);
    }

    if (inquiryMsgInput && !inquiryMsgInput.value) {
      inquiryMsgInput.value = prefilledMsg;
    }

    if (contactAgentBtn) {
      contactAgentBtn.addEventListener('click', function () {
        const nameInput = document.getElementById('inquiryName');
        if (nameInput) {
          nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(function () {
            nameInput.focus();
          }, 300);
        }
      });
    }
  });
})();
