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

/* Optional visitor identification is loaded only after an affirmative choice. */
(function (root, doc) {
  'use strict';
  if (root.__TCT_VISITOR_PRIVACY_INITIALIZED__) return;
  root.__TCT_VISITOR_PRIVACY_INITIALIZED__ = true;
  var key = 'tct_visitor_id_consent_v1';
  var path = root.location.pathname.toLowerCase();
  var excluded = /(^|\/)(checkout|card-checkout|pay|paid|signup|setup|setup-confirmation|onboarding|confirmation)(\.html|\/|$)/.test(path);
  function read() { try { return root.localStorage.getItem(key); } catch (_) { return null; } }
  function store(v) { try { root.localStorage.setItem(key, v); return true; } catch (_) { return false; } }
  function load() {
    if (excluded || root.navigator.globalPrivacyControl === true || read() !== 'yes' || doc.getElementById('tct-wholayer-tag')) return;
    root.wholayer = root.wholayer || function () { (root.wholayer.q = root.wholayer.q || []).push(arguments); };
    root.wholayer('consent', true);
    var s = doc.createElement('script');
    s.id = 'tct-wholayer-tag'; s.async = true;
    s.src = 'https://cdn.wholayer.com/t.js';
    s.setAttribute('data-site', 'site_4j17ysIFiOSY');
    (doc.head || doc.documentElement).appendChild(s);
  }
  function ready() {
    var footer = doc.querySelector('footer');
    if (footer) {
      var choice = doc.createElement('a');
      choice.href = '/privacy.html#visitor-privacy'; choice.textContent = 'Your privacy choices';
      choice.style.cssText = 'display:inline-block;margin:12px;color:inherit;text-decoration:underline';
      footer.appendChild(choice);
    }
    if (excluded || root.navigator.globalPrivacyControl === true) return;
    if (read() === 'yes') { load(); return; }
    if (read() === 'no') return;
    var box = doc.createElement('div'); box.id = 'tct-visitor-privacy'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Visitor identification choices');
    box.style.cssText = 'position:fixed;z-index:2147483640;bottom:12px;left:12px;right:12px;max-width:650px;padding:16px;background:#fff;color:#111;border:1px solid #777;border-radius:10px;box-shadow:0 3px 18px #0004;font:15px/1.5 system-ui,sans-serif';
    box.innerHTML = '<p style="margin:0 0 12px">May we use WhoLayer to identify business visitors and understand pages viewed? WhoLayer may match U.S. visitors to business contact information. <a href="/privacy.html#visitor-privacy">Privacy details and choices</a>.</p><button type="button" data-choice="yes" style="padding:10px;margin-right:8px">Allow</button><button type="button" data-choice="no" style="padding:10px">Decline</button>';
    box.addEventListener('click', function (event) {
      var v = event.target && event.target.getAttribute('data-choice');
      if (v !== 'yes' && v !== 'no') return;
      if (!store(v)) return;
      box.remove(); if (v === 'yes') load();
    });
    doc.body.appendChild(box);
  }
  root.TCTVisitorPrivacy = { reset: function () { try { root.localStorage.removeItem(key); } catch (_) {} root.location.reload(); }, decline: function () { store('no'); root.location.reload(); } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ready); else ready();
}(window, document));
