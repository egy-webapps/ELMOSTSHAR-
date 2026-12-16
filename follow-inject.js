/* إضافة قسم المتابعة أعلى الصفحة الرئيسية - بدون تعديل أي ملف آخر.
   يتفعّل بسطر واحد في index.html:  <script src="follow-inject.js" defer></script> */
(function () {
  var BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^\/]*$/, '');
  function loadScript(src, cb) { var s = document.createElement('script'); s.src = src; s.onload = cb; document.head.appendChild(s); }

  var css = '#fl-bar{background:linear-gradient(135deg,#0b0b0b,#1c1608);border-bottom:1px solid #C6A15B;padding:14px 16px;text-align:center;font-family:Cairo,sans-serif;direction:rtl;color:#F7F4ED}' +
    '#fl-bar h3{font-size:17px;color:#C6A15B;margin:0 0 6px;font-weight:800}#fl-bar p{font-size:14px;line-height:1.8;margin:0 0 10px;color:#d8d2c3}' +
    '.fl-btn{display:inline-block;border:0;border-radius:12px;padding:12px 26px;font:800 16px Cairo,sans-serif;background:linear-gradient(135deg,#e6c98a,#C6A15B,#a8803c);color:#080808;cursor:pointer}' +
    '.fl-btn.off{background:transparent;color:#C6A15B;border:1px solid #C6A15B;font-size:14px;padding:8px 18px}' +
    '#fl-bar small{display:block;color:#8a8a8a;font-size:12px;margin-top:8px}#fl-msg{font-size:13px;margin-top:8px;line-height:1.7}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var bar = document.createElement('section'); bar.id = 'fl-bar'; bar.style.display = 'none';
  bar.innerHTML = '<h3>خليك دايمًا أول واحد يعرف جديدنا ✨</h3>' +
    '<p>تابع متجر المستشار واستقبل إشعارات فورية عند وصول أحدث الساعات والنظارات والعروض الحصرية.</p>' +
    '<button class="fl-btn" id="fl-follow">🔔 تابعنا الآن</button>' +
    '<button class="fl-btn off" id="fl-unfollow" style="display:none">إلغاء المتابعة</button>' +
    '<small>متابعة مجانية بدون تسجيل أو إدخال رقم هاتف.</small><div id="fl-msg"></div>';
  document.body.insertBefore(bar, document.body.firstChild);

  var $ = function (i) { return document.getElementById(i); };
  function msg(t, c) { var m = $('fl-msg'); m.textContent = t; m.style.color = c; }
  function isHome() { var h = location.hash; return h === '' || h === '#' || h === '#/' ; }
  var cfgOk = false, justDone = false;
  function following() { return localStorage.getItem('almostashar_following') === '1'; }
  function denied() { return 'Notification' in window && Notification.permission === 'denied'; }
  function refresh() { bar.style.display = (isHome() && cfgOk && !denied() && (!following() || justDone)) ? 'block' : 'none'; }
  window.addEventListener('hashchange', refresh);
  // مش بنظهر البانر إلا لما إعدادات Firebase تكون جاهزة
  function checkCfg() { var c = window.FOLLOW_CONFIG; cfgOk = !!(c && c.firebase && c.firebase.apiKey && !/ضع_/.test(c.firebase.apiKey)); refresh(); }
  if (window.FOLLOW_CONFIG) checkCfg(); else loadScript(BASE + 'follow-config.js', checkCfg);

  var api = null;
  function btn_reset() { var b = document.getElementById('fl-follow'); if (b) b.disabled = false; }
  function ready(cb) {
    if (api) return cb(api);
    var go = function () {
      var cfg = window.FOLLOW_CONFIG;
      if (!cfg || /ضع_/.test(cfg.firebase.apiKey)) { msg('', '#9a968c'); return; }
      Promise.all([
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js')
      ]).then(function (m) {
        var app = m[0].initializeApp(cfg.firebase);
        api = { cfg: cfg, fs: m[1], msg: m[2], db: m[1].getFirestore(app), messaging: m[2].getMessaging(app) };
        return navigator.serviceWorker.register(BASE + 'follow-sw.js');
      }).then(function (reg) { api.reg = reg; cb(api); }).catch(function (e) { console.error(e); msg('خطأ تحميل: ' + (e && (e.code || e.name) || '') + ' | ' + (e && e.message || e), '#ff8a8a'); btn_reset(); });
    };
    if (window.FOLLOW_CONFIG) go(); else loadScript(BASE + 'follow-config.js', go);
  }
  function sha(s) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  function token(a) { return a.msg.getToken(a.messaging, { vapidKey: a.cfg.vapidKey, serviceWorkerRegistration: a.reg }); }
  function setState(f) { $('fl-follow').style.display = f ? 'none' : 'inline-block'; $('fl-unfollow').style.display = f ? 'inline-block' : 'none'; }

  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (following()) { setState(true); }

  $('fl-follow').onclick = function () {
    if (!('serviceWorker' in navigator) || !('Notification' in window)) { msg(ios && !standalone ? 'في iPhone: ثبّت الموقع على الشاشة الرئيسية من زر المشاركة ثم افتحه من الأيقونة وجرب تاني.' : 'المتصفح ده مش بيدعم الإشعارات. جرب Chrome.', '#9a968c'); return; }
    var btn = this; btn.disabled = true;
    Notification.requestPermission().then(function (p) {
      if (p !== 'granted') { msg(p === 'denied' ? 'تمام، تقدر تفعّلها أي وقت من إعدادات المتصفح للموقع.' : '', '#9a968c'); btn.disabled = false; refresh(); return; }
      ready(function (a) {
        token(a).then(function (t) {
          if (!t) throw new Error('no token');
          return sha(t).then(function (id) {
            return a.fs.setDoc(a.fs.doc(a.db, 'followers', id), { token: t, platform: ios ? 'ios' : (/android/i.test(navigator.userAgent) ? 'android' : 'web'), createdAt: a.fs.serverTimestamp(), lastSeen: a.fs.serverTimestamp() });
          });
        }).then(function () { localStorage.setItem('almostashar_following', '1'); setState(true); msg('تم تفعيل المتابعة بنجاح ✅', '#6fd08c'); justDone = true; setTimeout(function () { justDone = false; refresh(); }, 3000); })
          .catch(function (e) { console.error(e); msg('تعذر التفعيل: ' + (e && (e.code || e.name) || '') + ' | ' + (e && e.message || e), '#ff8a8a'); })
          .then(function () { btn.disabled = false; });
      });
    });
  };
  $('fl-unfollow').onclick = function () {
    ready(function (a) {
      token(a).then(function (t) { return t ? sha(t).then(function (id) { return a.fs.deleteDoc(a.fs.doc(a.db, 'followers', id)); }) : 0; })
        .then(function () { return a.msg.deleteToken(a.messaging).catch(function () {}); })
        .then(function () { localStorage.removeItem('almostashar_following'); setState(false); msg('تم إلغاء المتابعة.', '#C6A15B'); })
        .catch(function () { msg('تعذر إلغاء المتابعة الآن.', '#9a968c'); });
    });
  };
})();
