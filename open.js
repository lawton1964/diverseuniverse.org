/* "Open in the app", for anyone who already has Diverse Universe. Facebook, Messenger, Instagram and others open links in
   their own browser and never hand them to an app, so people need a button. Used by /e, /l and /c */
(function () {
  var UA = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(UA);
  var solo = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  if (window.top !== window.self || solo || (!ios && !android)) return;
  var page = (/^\/([elc])(?:\.html)?$/.exec(location.pathname) || [])[1], hash = location.hash;
  var tok = (/^#([A-Za-z0-9_-]{20,64})(?=$|[~&])/.exec(hash) || [])[1] || (page === 'l' && (/[?&]list=([A-Za-z0-9_-]{20,64})(?=$|&)/.exec(location.search) || [])[1]);
  if (!page || !tok || /~stop$/.test(hash)) return;
  if (page === 'c' && ios) return; // the iPhone app can't open these until its next update
  // Only what was in the link they were sent: the page makes up its own guest id, and the app shouldn't use that one
  var gid = page !== 'l' ? (/~([A-Za-z0-9_-]{12,64})(?=$|[&~])/.exec(hash) || [])[1] : '', key = page === 'l' ? (/[#&]k=([A-Za-z0-9_-]{30,80})(?=$|&)/.exec(hash) || [])[1] : '';
  var path = '/' + page + '#' + tok + (gid ? '~' + gid : '') + (key ? '&k=' + key : ''), here = 'https://diverseuniverse.org' + path;
  var KEY = 'du_open_tried', tried = 0; try { tried = Number(sessionStorage.getItem(KEY)) || 0; sessionStorage.removeItem(KEY); } catch (e) {}
  var bar = document.createElement('div'); bar.id = 'open-app';
  bar.style.cssText = 'max-width:560px;margin:12px auto 0;padding:12px 14px;box-sizing:border-box;width:calc(100% - 24px);border-radius:16px;background:#fff;color:#33211E;display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-family:inherit';
  bar.innerHTML = '<span style="flex:1 1 130px;font-size:1rem;line-height:1.35"><b>Already have the app?</b></span><a style="flex:0 0 auto;min-height:44px;padding:0 18px;border-radius:12px;background:#33211E;color:#fff;font-weight:800;display:grid;place-items:center;text-decoration:none">Open it there</a><span role="status" style="flex:1 1 100%;font-size:.95rem;line-height:1.4;display:none"></span>';
  var a = bar.querySelector('a'), note = bar.querySelector('[role=status]');
  function missed() { note.textContent = 'Couldn’t find the app on this phone, or it needs an update. You can carry on right here.'; note.style.display = 'block'; }
  // Android opens the app, or comes straight back here if it isn't on the phone. iPhone can't tell us, so give it a moment
  a.href = android ? 'intent://app.diverseuniverse.org/?invite=' + encodeURIComponent(here) + '#Intent;scheme=https;package=io.github.lawton1964.diverseuniverse;S.browser_fallback_url=' + encodeURIComponent(here) + ';end' : 'diverseuniverse://open' + path;
  a.addEventListener('click', function () {
    if (android) { try { sessionStorage.setItem(KEY, String(Date.now())); } catch (e) {} return; }
    setTimeout(function () { if (!document.hidden) missed(); }, 2500);
  });
  if (tried && Date.now() - tried < 15000) missed();
  function put() { document.body.insertBefore(bar, document.body.firstChild); }
  if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
})();
