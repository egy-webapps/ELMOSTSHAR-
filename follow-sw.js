/* Service Worker للإشعارات - المستشار AL MOSTASHAR */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
importScripts('./follow-config.js');

firebase.initializeApp(self.FOLLOW_CONFIG.firebase);
const messaging = firebase.messaging();

// الرسائل المرسلة data-only فنعرضها إحنا بهوية المتجر
messaging.onBackgroundMessage((payload) => {
  const d = payload.data || {};
  const base = self.FOLLOW_CONFIG.siteUrl;
  self.registration.showNotification(d.title || 'وصل جديد المستشار! ✨', {
    body: d.body || 'اكتشف أحدث الساعات والنظارات الآن.',
    icon: base + 'follow-icon-192.png',
    badge: base + 'follow-icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: d.id || 'almostashar',
    data: { url: d.url || base }
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || self.FOLLOW_CONFIG.siteUrl;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url === url && 'focus' in c) return c.focus();
      }
      return clients.openWindow(url);
    })
  );
});
