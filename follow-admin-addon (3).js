/* إضافة للوحة الأدمن: بعد حفظ منتج جديد بيسألك تبعت إشعار للمتابعين.
   من غير ما نعدّل كود اللوحة. بيتفعّل بسطر واحد في admin.html:
   <script src="follow-admin-addon.js"></script>   (قبل </body>)            */
(function () {
  var R = 'egy-webapps/ELMOSTSHAR-';
  var SITE = 'https://egy-webapps.github.io/ELMOSTSHAR-/';
  // الرابط اللي يفتح لما العميل يضغط على الإشعار. لو عرفت مسار صفحة المنتج بالظبط غيّره هنا.
  function productUrl(p) { return SITE + '#/products'; }

  function b64(s) { return btoa(unescape(encodeURIComponent(s))); }
  function msgFor(p) {
    var t = { men: ['ساعة جديدة وصلت ⌚', 'وصلت ساعة جديدة إلى متجر المستشار، شوفها الآن.'],
              sun: ['نظارة جديدة وصلت 🕶️', 'وصلت نظارة جديدة إلى متجر المستشار، اكتشفها الآن.'],
              acc: ['إكسسوارات جديدة وصلت ✨', 'وصلت إكسسوارات جديدة إلى متجر المستشار، اطلع عليها.'],
              gifts: ['إكسسوارات جديدة وصلت ✨', 'وصلت منتجات جديدة إلى متجر المستشار، اطلع عليها.'] };
    return t[p.cat] || ['وصل جديد المستشار! ✨', 'وصلت منتجات جديدة إلى متجر المستشار، اكتشف أحدث الساعات والنظارات الآن.'];
  }
  async function queue(p) {
    var m = msgFor(p), name = Date.now() + '_' + String(p.id || 'p').replace(/[^\w-]/g, '');
    var body = { title: m[0], body: m[1], url: productUrl(p), type: p.cat || 'product' };
    var r = await fetch('https://api.github.com/repos/' + R + '/contents/notify-queue/' + name + '.json', {
      method: 'PUT',
      headers: { Authorization: 'Bearer ' + localStorage.getItem('tk'), Accept: 'application/vnd.github+json' },
      body: JSON.stringify({ message: 'notify', content: b64(JSON.stringify(body)), branch: 'main' })
    });
    if (!r.ok) throw new Error(r.status);
  }

  var orig = window.sv;
  if (typeof orig === 'function') {
    window.sv = async function () {
      var wasNew = window.isNew, p = window.ed ? JSON.parse(JSON.stringify(window.ed)) : null;
      await orig.apply(this, arguments);
      // لو الحفظ نجح اللوحة بترجع ed = null
      if (wasNew && p && p.name && window.ed === null && p.available !== false) {
        if (confirm('تبعت إشعار للمتابعين بالمنتج الجديد؟\n"' + msgFor(p)[0] + '"')) {
          try { await queue(p); alert('تم تجهيز الإشعار ✅ هيوصل للمتابعين خلال دقيقة أو اتنين.'); }
          catch (e) { alert('المنتج اتحفظ، لكن تعذر تجهيز الإشعار (' + e.message + '). ممكن تبعته من صفحة الإشعارات.'); }
        }
      }
    };
  }

  // رابط إدارة المتابعين والإشعارات
  var a = document.createElement('a');
  a.href = 'notify-admin.html'; a.textContent = '🔔 إدارة المتابعين والإشعارات';
  a.style.cssText = 'display:block;max-width:700px;margin:18px auto;text-align:center;border:1px solid #C6A15B;color:#C6A15B;border-radius:30px;padding:12px;font:800 15px Cairo,Tahoma,sans-serif;text-decoration:none';
  document.body.appendChild(a);
})();
