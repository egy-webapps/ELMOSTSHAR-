// السيرفر الآمن: بيقرأ الإشعارات "pending" ويبعتها لكل المتابعين عن طريق FCM
// بيشتغل داخل GitHub Actions، والمفتاح السري محفوظ في GitHub Secrets (مش في الموقع).
const admin = require('firebase-admin');

const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore();
const SITE = process.env.SITE_URL || 'https://egy-webapps.github.io/ELMOSTSHAR-/';

const BAD = new Set(['messaging/registration-token-not-registered', 'messaging/invalid-registration-token']);

async function processOne(ref, n) {
  const url = String(n.url || SITE);
  if (!url.startsWith(SITE)) { await ref.update({ status: 'failed', error: 'invalid url' }); return; }
  const claimed = await db.runTransaction(async (t) => {
    const s = await t.get(ref);
    if (s.data().status !== 'pending') return false;
    t.update(ref, { status: 'sending' });
    return true;
  });
  if (!claimed) return;

  const snap = await db.collection('followers').get();
  const docs = snap.docs.filter(d => d.data().token);
  let sent = 0, failed = 0;

  for (let i = 0; i < docs.length; i += 500) {
    const chunk = docs.slice(i, i + 500);
    const res = await admin.messaging().sendEachForMulticast({
      tokens: chunk.map(d => d.data().token),
      data: { title: String(n.title).slice(0, 60), body: String(n.body).slice(0, 180), url, id: ref.id },
      webpush: { headers: { Urgency: 'high', TTL: '86400' } }
    });
    const dead = [];
    res.responses.forEach((r, idx) => {
      if (r.success) sent++;
      else { failed++; if (r.error && BAD.has(r.error.code)) dead.push(chunk[idx].ref); }
    });
    // حذف رموز الأجهزة غير الصالحة
    await Promise.all(dead.map(r => r.delete()));
  }
  await ref.update({ status: failed && !sent && docs.length ? 'failed' : 'done', sent, failed, total: docs.length, sentAt: admin.firestore.FieldValue.serverTimestamp() });
  console.log(`Notification ${ref.id}: sent=${sent} failed=${failed}`);
}

const fs = require('fs'), path = require('path');
const QDIR = path.join(__dirname, '..', 'notify-queue');

// إشعارات جاية من لوحة الأدمن القديمة (ملفات في notify-queue)
async function fromQueue() {
  if (!fs.existsSync(QDIR)) return;
  for (const f of fs.readdirSync(QDIR).filter(x => x.endsWith('.json'))) {
    let n;
    try { n = JSON.parse(fs.readFileSync(path.join(QDIR, f), 'utf8')); } catch (e) { continue; }
    if (typeof n.title !== 'string' || typeof n.body !== 'string' || !n.title || !n.body) continue;
    const ref = db.collection('notifications').doc('q_' + f.replace(/\.json$/, ''));
    const doc = { title: n.title.slice(0, 60), body: n.body.slice(0, 180), url: String(n.url || SITE), type: String(n.type || 'product'), status: 'pending', sent: 0, failed: 0, createdAt: admin.firestore.FieldValue.serverTimestamp() };
    try { await ref.create(doc); } catch (e) { continue; }   // اتعالج قبل كده
    try { await processOne(ref, doc); } catch (e) { console.error(e); await ref.update({ status: 'failed', error: String(e.message).slice(0, 200) }); }
  }
}

// إحصائيات حقيقية بتتكتب في ملف عام (أرقام فقط) وتقراها لوحة الإشعارات
async function writeStats() {
  const fol = await db.collection('followers').get();
  const since = Date.now() - 30 * 864e5;
  let active = 0;
  fol.forEach(d => { const t = d.data().lastSeen; if (t && t.toMillis() >= since) active++; });
  const done = await db.collection('notifications').where('status', '==', 'done').get();
  const logSnap = await db.collection('notifications').orderBy('createdAt', 'desc').limit(30).get();
  const log = logSnap.docs.map(d => { const x = d.data(); return { title: x.title, status: x.status, sent: x.sent || 0, failed: x.failed || 0, at: x.createdAt ? x.createdAt.toDate().toISOString() : null }; });
  const out = { followers: fol.size, active, notificationsSent: done.size, log };
  const file = path.join(__dirname, '..', 'notify-stats.json');
  let old = null;
  try { old = JSON.parse(fs.readFileSync(file, 'utf8')); delete old.updatedAt; } catch (e) {}
  if (JSON.stringify(old) !== JSON.stringify(out)) {
    fs.writeFileSync(file, JSON.stringify({ ...out, updatedAt: new Date().toISOString() }, null, 1));
    console.log('stats updated');
  }
}

(async () => {
  await fromQueue();
  const q = await db.collection('notifications').where('status', '==', 'pending').orderBy('createdAt').limit(10).get();
  for (const d of q.docs) {
    try { await processOne(d.ref, d.data()); }
    catch (e) { console.error(e); await d.ref.update({ status: 'failed', error: String(e.message).slice(0, 200) }); }
  }
  await writeStats();
})().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
