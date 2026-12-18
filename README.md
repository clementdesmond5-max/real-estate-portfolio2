# Haven Properties — Nigerian Real Estate Website

A responsive, static HTML5, CSS3, and Vanilla JavaScript website for **Haven Properties**, a fictional Nigerian luxury real estate brand focused on Lagos (Ikoyi, Victoria Island, Lekki, Ikeja, Ajah, and Surulere).

## Project Structure

- `index.html` — Homepage with hero search, featured demonstration listings, categories, Lagos locations, value propositions, how it works, illustrative testimonials, CTA, and footer.
- `properties.html` — Full property listings with multi-criteria filtering (location, type, sale/rent status, min/max price in ₦, minimum bedrooms, sorting, and reset).
- `property-details.html` — Dedicated property view with image gallery, specs, amenities, agent profile, WhatsApp inquiry button, and validated inquiry form.
- `list-property.html` — Property owner & agent submission form with client-side validation and local photo preview.
- `about.html` — About Haven Properties, mission, vision, commitment, and trust pillars.
- `contact.html` — Contact form and configurable business contact placeholders.
- `css/styles.css` — Luxury white, deep navy, and subtle gold design system.
- `js/config.js` — Central configuration for phone, email, office address, WhatsApp number, social links, and form endpoint.
- `js/data.js` — Fictional demonstration listings with Naira (`₦`) pricing.
- `js/main.js`, `js/properties.js`, `js/property-details.js`, `js/forms.js` — Modular Vanilla JS.

## Setup & Configuration

1. **Business Contact & WhatsApp**: Edit `js/config.js` and replace the placeholder `phoneDisplay`, `phoneHref`, `email`, `officeAddress`, and `whatsappNumber` (use international format without `+`, e.g., `2348012345678`).
2. **Connecting Real Form Submissions**:
   - Currently, `HAVEN_CONFIG.formEndpoint` in `js/config.js` is `null`. Forms validate on the client and honestly inform the visitor that no backend is configured, offering WhatsApp or `mailto:` fallbacks.
   - To enable real submissions, create a form endpoint (e.g., Formspree, Netlify Forms, Getform, or a custom REST API) and set `formEndpoint` in `js/config.js`.
3. **Property Photo Uploads (`list-property.html`)**:
   - In static mode, selected photos are previewed locally in the browser. Production use requires a backend API + object storage (such as Cloudinary, AWS S3, or Supabase Storage) to securely upload and store images.
