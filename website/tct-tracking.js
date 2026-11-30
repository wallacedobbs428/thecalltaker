/*
 * Canonical public attribution entrypoint.
 *
 * This file deliberately owns no second event vocabulary or persistence path:
 * it loads the single PII-free CTOS producer in tct-funnel-events.js.  Keeping
 * this stable URL means legacy templates cannot silently fall back to a
 * retired/no-op tracker while the actual producer remains one implementation.
 */
(function (root, document) {
  "use strict";
  root.TCT_ATTRIBUTION_ENTRYPOINT_VERSION = "tct-tracking-entrypoint-v1";
  if (root.__TCT_ATTRIBUTION_ENTRYPOINT_LOADED__) return;
  root.__TCT_ATTRIBUTION_ENTRYPOINT_LOADED__ = true;
  root.TCTLeadCapture = { open: function () { return false; } };

  if (root.__TCT_FUNNEL_EVENTS_INITIALIZED__ || document.querySelector('script[data-tct-funnel-producer]')) return;
  var script = document.createElement('script');
  script.src = '/tct-funnel-events.js';
  script.defer = true;
  script.setAttribute('data-tct-funnel-producer', 'true');
  (document.head || document.documentElement).appendChild(script);
}(window, document));


/* WhoLayer identification; respect browser privacy signals and local opt-outs. */
(function (root, doc) {
  'use strict';
  if (root.__TCT_WHO_PRIVACY_INITIALIZED__) return;
  root.__TCT_WHO_PRIVACY_INITIALIZED__ = true;
  var choiceKey = 'tct_visitor_id_consent_v1';
  var path = root.location.pathname.toLowerCase();
  var excluded = /(^|\/)(checkout|card-checkout|pay|paid|signup|setup|setup-confirmation|onboarding|confirmation)(\.html|\/|$)/.test(path);
  function readChoice() { try { return root.localStorage.getItem(choiceKey); } catch (_) { return 'no'; } }
  function stop() {
    try { root.localStorage.setItem(choiceKey, 'no'); } catch (_) { return; }
    if (typeof root.wholayer === 'function') root.wholayer('optout');
    root.location.reload();
  }
  root.TCTVisitorPrivacy = { decline: stop };
  function run() {
    var footer = doc.querySelector('footer');
    if (footer && !doc.getElementById('tct-privacy-choices')) {
      var link = doc.createElement('a'); link.id = 'tct-privacy-choices';
      link.href = '/privacy.html#visitor-privacy'; link.textContent = 'Your privacy choices';
      link.style.cssText = 'display:inline-block;margin:12px;color:inherit;text-decoration:underline';
      footer.appendChild(link);
    }
    if (excluded || root.navigator.globalPrivacyControl === true || readChoice() === 'no') return;
    var script = doc.createElement('script'); script.id = 'tct-wholayer-tag'; script.async = true;
    script.src = 'https://cdn.wholayer.com/t.js'; script.setAttribute('data-site', 'site_4j17ysIFiOSY');
    (doc.head || doc.documentElement).appendChild(script);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', run); else run();
}(window, document));
