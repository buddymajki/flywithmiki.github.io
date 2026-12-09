/*
 * FLYwithMIKI contact signals for Google Tag Manager: WhatsApp, e-mail and phone clicks.
 * One shared file for every page (it replaces the identical inline script that was on 30 pages).
 *
 * Event names are unchanged (whatsapp_click, email_click, phone_click), so nothing is counted twice.
 * Each event now also says which product the page is about, which page the visitor first landed on in
 * this visit, and where on the page the link was. GA4 only receives these through GTM, and only under the
 * visitor's CookieYes consent. No message text, phone number or e-mail address is sent.
 *
 * A click is not an enquiry: it shows that someone opened WhatsApp or their mail program, not that a
 * message was sent. Real enquiries are counted in lead management.
 */
(function () {
  var LANDING_KEY = 'fwm_landing';
  var path = location.pathname || '/';

  // The first page of this visit (tab session only, path without query; deleted when the tab closes).
  var landing = '';
  try {
    landing = sessionStorage.getItem(LANDING_KEY) || '';
    if (!landing) { landing = path; sessionStorage.setItem(LANDING_KEY, landing); }
  } catch (e) { landing = ''; }

  function productOf(p) {
    if (/\/(academy|de\/weiterbildung)(\.html)?$/.test(p)) return 'academy';
    if (/\/(de\/)?intensive(\.html)?$/.test(p)) return 'intensive';
    if (/\/(de\/)?tandem(\.html)?$/.test(p)) return 'tandem';
    if (/\/(de\/)?checkcenter(\.html)?$/.test(p)) return 'checkcenter';
    if (/\/(de\/)?(prices|preise|school|compare|vergleich)(\.html)?$/.test(p)) return 'beginner_general';
    return 'general';
  }

  // Tandem WhatsApp links carry the package name at the start of the message; keep only the package.
  var PACKAGES = ['GIFT VOUCHER', 'DELUXE', 'STANDARD', 'SPECIAL', 'BASIC'];
  function packageOf(href) {
    var m = /[?&]text=([^&]*)/.exec(href);
    if (!m) return '';
    var t;
    try { t = decodeURIComponent(m[1]).toUpperCase(); } catch (e) { return ''; }
    for (var i = 0; i < PACKAGES.length; i++) if (t.indexOf(PACKAGES[i]) !== -1) return PACKAGES[i].toLowerCase().replace(' ', '_');
    return '';
  }

  function locationOf(a) {
    var own = a.getAttribute('data-cta');
    if (own) return own;
    if (a.closest('footer')) return 'footer';
    if (a.closest('nav, .w3-top')) return 'menu';
    var sec = a.closest('[id]');
    return sec ? sec.id : '';
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    var ev = h.indexOf('wa.me/') !== -1 ? 'whatsapp_click' : h.indexOf('tel:') === 0 ? 'phone_click' : h.indexOf('mailto:') === 0 ? 'email_click' : null;
    if (!ev) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: ev,
      link_url: h.split('?')[0],
      page_lang: document.documentElement.lang,
      contact_product: a.getAttribute('data-product') || productOf(path),
      contact_page: path,
      landing_page: landing,
      cta_location: locationOf(a),
      tandem_package: ev === 'whatsapp_click' ? packageOf(h) : ''
    });
  });

  // General contact forms (home, contact page): one contact_form_submit per sent form. The Academy booking
  // form and the Intensive early list keep their own events (academy_form_submit, early_list_submit).
  // No form content is sent, only where the form was.
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.getAttribute || (f.getAttribute('action') || '').indexOf('formsubmit.co') === -1) return;
    if (f.id === 'academy-form' || (f.classList && f.classList.contains('int-form'))) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'contact_form_submit',
      page_lang: document.documentElement.lang,
      contact_product: productOf(path),
      contact_page: path,
      landing_page: landing,
      cta_location: locationOf(f)
    });
  });
})();
