/* Diverse Universe: report a message or person on shared pages (event invites, shared lists).
   Sends to the content_reports table. We look at every report within 24 hours. */
(function () {
  var RPC = 'https://rhozzzyfucjcswpienpb.supabase.co/rest/v1/rpc/report_content';
  var KEY = 'sb_publishable_7dUKGv8MFs8Tc0PHEzz3YA_MGIvw10K';
  var css = '.rp-wrap{position:fixed;inset:0;z-index:9999;background:rgba(51,33,30,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px}' +
    '.rp-box{width:min(460px,100%);max-height:88vh;overflow:auto;background:#fff;color:#33211E;border-radius:22px;padding:22px;font:16px/1.45 inherit;box-shadow:0 20px 60px rgba(0,0,0,.2)}' +
    '.rp-box h3{margin:0 0 8px;font-size:1.2rem}.rp-q{margin:6px 0 0;padding:10px 12px;border-radius:12px;background:#FFF3EF;font-style:italic}' +
    '.rp-box label{display:flex;align-items:center;gap:10px;min-height:40px;font-weight:600}.rp-box textarea{width:100%;margin-top:8px;padding:10px 12px;border-radius:12px;border:1.5px solid #E8D6D2;font:inherit;box-sizing:border-box}' +
    '.rp-sub{margin:10px 0 0;font-size:.9rem;color:#6B5551}.rp-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}' +
    '.rp-btns button{min-height:46px;padding:0 18px;border-radius:12px;border:0;font:inherit;font-weight:800;cursor:pointer}.rp-no{background:#F6EFEA;color:#33211E}.rp-go{background:#33211E;color:#fff}' +
    '@media(min-width:600px){.rp-wrap{align-items:center}}';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  window.duReport = function (r) {
    if (!document.getElementById('rp-css')) { var st = document.createElement('style'); st.id = 'rp-css'; st.textContent = css; document.head.appendChild(st); }
    var why = ['Abusive or harassing', 'Spam or a scam', 'Inappropriate content', 'Something else'];
    var w = document.createElement('div'); w.className = 'rp-wrap'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.innerHTML = '<div class="rp-box"><h3>Report ' + (r.about ? esc(r.about) : 'a problem') + '</h3>' + (r.excerpt ? '<p class="rp-q">\u201c' + esc(r.excerpt) + '\u201d</p>' : '') +
      '<div role="radiogroup" aria-label="What\u2019s wrong" style="margin-top:10px">' + why.map(function (x, i) { return '<label><input type="radio" name="rp-why" value="' + x + '"' + (i ? '' : ' checked') + '> ' + x + '</label>'; }).join('') + '</div>' +
      '<textarea rows="3" maxlength="300" placeholder="Anything else we should know (optional)"></textarea>' +
      '<p class="rp-sub">We look at every report within 24 hours. ' + esc(r.block || '') + '</p>' +
      '<div class="rp-btns"><button type="button" class="rp-no">Cancel</button><button type="button" class="rp-go">Send report</button></div></div>';
    document.body.appendChild(w);
    var close = function () { w.remove(); };
    w.addEventListener('click', function (e) {
      if (e.target === w || e.target.closest('.rp-no')) return close();
      var b = e.target.closest('.rp-go'); if (!b) return;
      b.disabled = true; b.textContent = 'Sending\u2026';
      var pick = w.querySelector('input[name="rp-why"]:checked'), note = w.querySelector('textarea').value.trim();
      fetch(RPC, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_kind: r.kind, p_ref: r.ref || '', p_about: r.about || '', p_excerpt: r.excerpt || '', p_reason: (pick ? pick.value : '') + (note ? ': ' + note : '') }) })
        .then(function (res) { if (!res.ok) throw new Error(res.status); close(); if (r.done) r.done('Thanks. We\u2019ll look at it within 24 hours'); })
        .catch(function () { b.disabled = false; b.textContent = 'Send report'; if (r.done) r.done('Couldn\u2019t send it. Email diverseuniverse.app@gmail.com'); });
    });
  };
})();
