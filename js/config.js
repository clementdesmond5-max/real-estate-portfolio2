/**
 * HAVEN PROPERTIES — Site Configuration
 *
 * Update these values to connect your real business contact details,
 * WhatsApp number, social links, and backend form submission endpoint.
 */
window.HAVEN_CONFIG = {
  companyName: 'Haven Properties',
  tagline: 'Luxury Lagos & Nigerian Real Estate',

  // Contact placeholders — replace with real business details before launch
  phoneDisplay: '+234 (0) 800 HAVEN NG [Placeholder]',
  phoneHref: '+2348000000000',
  email: 'inquiries@havenproperties-example.ng',
  officeAddress: 'Plot 14, Admiralty Way, Lekki Phase 1, Lagos, Nigeria (Placeholder Address)',

  // WhatsApp integration — use international format without '+' or spaces (e.g. 2348012345678)
  whatsappNumber: '2348000000000',
  whatsappConfigured: false, // Set to true once you replace whatsappNumber with your live business line

  // Social media placeholders
  socials: {
    instagram: '#instagram-placeholder',
    linkedin: '#linkedin-placeholder',
    x: '#x-placeholder',
    facebook: '#facebook-placeholder',
  },

  /**
   * Form submission backend endpoint.
   * Leave as null until you configure a real service such as Formspree,
   * Netlify Forms, Getform, or your own backend API.
   * Example: 'https://formspree.io/f/your-form-id'
   */
  formEndpoint: null,
};
