/**
 * HAVEN PROPERTIES — Client-Side Form Validation, Live Property Publishing & Inquiry Handling
 */
(function () {
  'use strict';

  const cfg = window.HAVEN_CONFIG || {};

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone(phone) {
    return phone.replace(/\D/g, '').length >= 7;
  }

  function showFormFeedback(box, type, html) {
    if (!box) return;
    box.className = 'alert alert--' + type;
    box.innerHTML = html;
    box.hidden = false;
  }

  function handleUnconfiguredBackend(box, subject, summaryText) {
    const mailto =
      'mailto:' +
      encodeURIComponent(cfg.email || 'inquiries@havenproperties-example.ng') +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(summaryText);
    const waUrl = window.buildWhatsAppUrl(subject + '\n\n' + summaryText);

    showFormFeedback(
      box,
      'warning',
      '<strong>Inquiry Ready — No Email Backend Configured:</strong> Set <code>HAVEN_CONFIG.formEndpoint</code> in <code>js/config.js</code> to send emails automatically. You can send this inquiry directly right now:<br />' +
        '<div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.75rem;">' +
        '<a class="btn btn--whatsapp btn--sm" href="' +
        waUrl +
        '" target="_blank" rel="noopener noreferrer">Send via WhatsApp</a>' +
        '<a class="btn btn--outline btn--sm" href="' +
        mailto +
        '">Open in Email App</a>' +
        '</div>'
    );
  }

  function readFileAsCompressedDataUrl(file) {
    return new Promise(function (resolve) {
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const maxW = 900;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = function () {
          resolve(ev.target.result);
        };
        img.src = ev.target.result;
      };
      reader.onerror = function () {
        resolve('assets/images/prop-lekki-duplex.jpg');
      };
      reader.readAsDataURL(file);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    // 1. Property Inquiry & Contact Forms
    document.querySelectorAll('[data-haven-inquiry-form]').forEach(function (form) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        const nameEl = form.querySelector('[name="name"]');
        const emailEl = form.querySelector('[name="email"]');
        const phoneEl = form.querySelector('[name="phone"]');
        const msgEl = form.querySelector('[name="message"]');
        const feedbackBox = form.querySelector('[data-form-feedback]');

        let valid = true;
        form.querySelectorAll('.form-error').forEach(function (err) {
          err.textContent = '';
        });

        if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
          form.querySelector('[data-error-for="name"]').textContent = 'Please enter your full name.';
          valid = false;
        }
        if (!validateEmail(emailEl.value.trim())) {
          form.querySelector('[data-error-for="email"]').textContent = 'Please enter a valid email address.';
          valid = false;
        }
        if (!validatePhone(phoneEl.value.trim())) {
          form.querySelector('[data-error-for="phone"]').textContent = 'Please enter a valid phone number.';
          valid = false;
        }
        if (!msgEl.value.trim() || msgEl.value.trim().length < 10) {
          form.querySelector('[data-error-for="message"]').textContent =
            'Please enter a message (at least 10 characters).';
          valid = false;
        }

        if (!valid) return;

        const payload = {
          name: nameEl.value.trim(),
          email: emailEl.value.trim(),
          phone: phoneEl.value.trim(),
          message: msgEl.value.trim(),
          page: window.location.href,
        };

        if (!cfg.formEndpoint) {
          handleUnconfiguredBackend(
            feedbackBox,
            'Haven Properties Inquiry from ' + payload.name,
            'Name: ' +
              payload.name +
              '\nEmail: ' +
              payload.email +
              '\nPhone: ' +
              payload.phone +
              '\n\nMessage:\n' +
              payload.message
          );
          return;
        }

        try {
          const res = await fetch(cfg.formEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error('Request failed with status ' + res.status);
          showFormFeedback(
            feedbackBox,
            'success',
            '<strong>Inquiry Sent:</strong> Thank you, ' +
              window.escapeHtml(payload.name) +
              '. Our team will respond shortly.'
          );
          form.reset();
        } catch (err) {
          showFormFeedback(
            feedbackBox,
            'error',
            '<strong>Submission Failed:</strong> Could not reach the configured form endpoint (' +
              window.escapeHtml(err.message) +
              '). Please try WhatsApp or email.'
          );
        }
      });
    });

    // 2. Owner / Agent Property Submission Form (publishes directly to localStorage catalog)
    const propForm = document.getElementById('propertySubmissionForm');
    if (propForm) {
      const photosInput = document.getElementById('ownerPhotos');
      const previewGrid = document.getElementById('photoPreviewGrid');

      if (photosInput && previewGrid) {
        photosInput.addEventListener('change', function () {
          previewGrid.innerHTML = '';
          const files = Array.from(photosInput.files || []).slice(0, 6);
          files.forEach(function (file) {
            if (!file.type.startsWith('image/')) return;
            const reader = new FileReader();
            reader.onload = function (ev) {
              const div = document.createElement('div');
              div.className = 'upload-preview-item';
              div.innerHTML = '<img src="' + ev.target.result + '" alt="Selected property photo preview" />';
              previewGrid.appendChild(div);
            };
            reader.readAsDataURL(file);
          });
        });
      }

      propForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const feedbackBox = propForm.querySelector('[data-form-feedback]');
        propForm.querySelectorAll('.form-error').forEach(function (err) {
          err.textContent = '';
        });

        const ownerName = propForm.ownerName.value.trim();
        const ownerPhone = propForm.ownerPhone.value.trim();
        const ownerEmail = propForm.ownerEmail.value.trim();
        const propTitle = propForm.propTitle ? propForm.propTitle.value.trim() : '';
        const propLocation = propForm.propLocation.value.trim();
        const propType = propForm.propType.value;
        const propStatus = propForm.propStatus ? propForm.propStatus.value : 'For Sale';
        const propBeds = propForm.propBeds ? Number(propForm.propBeds.value) : 3;
        const propBaths = propForm.propBaths ? Number(propForm.propBaths.value) : 3;
        const askingPrice = propForm.askingPrice.value.trim();
        const propDesc = propForm.propDesc.value.trim();
        const files = Array.from(photosInput && photosInput.files ? photosInput.files : []).slice(0, 4);

        let valid = true;
        if (ownerName.length < 2) {
          propForm.querySelector('[data-error-for="ownerName"]').textContent = 'Enter owner or agent name.';
          valid = false;
        }
        if (!validatePhone(ownerPhone)) {
          propForm.querySelector('[data-error-for="ownerPhone"]').textContent = 'Enter a valid phone number.';
          valid = false;
        }
        if (!validateEmail(ownerEmail)) {
          propForm.querySelector('[data-error-for="ownerEmail"]').textContent = 'Enter a valid email address.';
          valid = false;
        }
        if (propLocation.length < 2) {
          propForm.querySelector('[data-error-for="propLocation"]').textContent = 'Select or enter the property location.';
          valid = false;
        }
        if (!propType) {
          propForm.querySelector('[data-error-for="propType"]').textContent = 'Select a property type.';
          valid = false;
        }
        if (!askingPrice || Number(askingPrice) <= 0) {
          propForm.querySelector('[data-error-for="askingPrice"]').textContent = 'Enter a valid asking price in Naira.';
          valid = false;
        }
        if (propDesc.length < 20) {
          propForm.querySelector('[data-error-for="propDesc"]').textContent =
            'Please provide at least 20 characters describing the property.';
          valid = false;
        }

        if (!valid) return;

        let imageUrls = ['assets/images/prop-lekki-duplex.jpg'];
        if (files.length > 0) {
          imageUrls = await Promise.all(files.map(readFileAsCompressedDataUrl));
        }

        const initials = ownerName
          .split(/\s+/)
          .slice(0, 2)
          .map(function (w) {
            return w[0] ? w[0].toUpperCase() : '';
          })
          .join('') || 'HP';

        const newId = 'listing-' + Date.now();
        const newProperty = {
          id: newId,
          title: propTitle || propLocation + ' ' + propType,
          location: propLocation,
          fullAddress: propLocation + ', Lagos',
          price: Number(askingPrice),
          status: propStatus,
          type: propType,
          bedrooms: propType === 'Commercial' ? 0 : propBeds,
          bathrooms: propBaths,
          sizeSqm: null,
          parking: 'Available',
          featured: true,
          agent: {
            name: ownerName,
            role: 'Property Owner / Partner Agent',
            initials: initials,
          },
          images: imageUrls,
          description: propDesc,
          amenities: ['Submitted via Haven Properties Portal'],
        };

        if (typeof window.addCustomProperty === 'function') {
          window.addCustomProperty(newProperty);
        }

        showFormFeedback(
          feedbackBox,
          'success',
          '<strong>Property Published to Your Browser Catalog:</strong> Your listing is now live in the Properties page on this browser.<br />' +
            '<div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.75rem;">' +
            '<a class="btn btn--primary btn--sm" href="property-details.html?id=' +
            encodeURIComponent(newId) +
            '">View Your Listing</a>' +
            '<a class="btn btn--outline btn--sm" href="properties.html">Browse All Properties</a>' +
            '</div>'
        );

        propForm.reset();
        if (previewGrid) previewGrid.innerHTML = '';
      });
    }
  });
})();
