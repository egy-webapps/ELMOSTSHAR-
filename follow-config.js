// ======================================================
//  إعدادات Firebase لنظام المتابعة والإشعارات
//  املا القيم دي من Firebase Console (الخطوات في README-FOLLOW.md)
//  دي إعدادات عامة (مش أسرار) ومسموح تظهر في الموقع.
// ======================================================
window.FOLLOW_CONFIG = {
  firebase: {
    apiKey: "ضع_apiKey_هنا",
    authDomain: "ضع_authDomain_هنا",
    projectId: "ضع_projectId_هنا",
    storageBucket: "ضع_storageBucket_هنا",
    messagingSenderId: "ضع_messagingSenderId_هنا",
    appId: "ضع_appId_هنا"
  },
  // مفتاح Web Push (VAPID) من: Project settings > Cloud Messaging > Web Push certificates
  vapidKey: "ضع_VAPID_KEY_هنا",
  // رابط الموقع الأساسي (لازم ينتهي بـ /)
  siteUrl: "https://egy-webapps.github.io/ELMOSTSHAR-/"
};
