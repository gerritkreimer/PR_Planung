importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBcoYOQDqx9Coj5cbJfhbUMMPd-Qy0T06I",
  authDomain: "fischbroetchen-65239.firebaseapp.com",
  projectId: "fischbroetchen-65239",
  storageBucket: "fischbroetchen-65239.firebasestorage.app",
  messagingSenderId: "179788959848",
  appId: "1:179788959848:web:8ac9f3d25eaaf6e3e82bdd"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notification = payload.notification || {};
  const notificationTitle = notification.title || "PR-Planung";
  const notificationOptions = {
    body: notification.body || "Es gibt eine neue Erinnerung zur PR-Sitzung.",
    icon: './icon.png',
    badge: './icon.png',
    vibrate: [200, 100, 200]
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});