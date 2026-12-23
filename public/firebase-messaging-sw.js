// Empire Plaza Customers - Firebase Cloud Messaging Service Worker
// Config is passed via URL query parameters at registration time (no hardcoded secrets).
// Handles background web-push notifications and opens the order page on click.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

const getSafeTargetUrl = (rawUrl) => {
  try {
    if (typeof rawUrl === 'string' && rawUrl.startsWith('/')) {
      return new URL(rawUrl, self.location.origin).href;
    }
    const parsed = new URL(rawUrl || '/profile', self.location.origin);
    if (parsed.origin === self.location.origin) {
      return parsed.href;
    }
  } catch (_) {}
  return new URL('/profile', self.location.origin).href;
};

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_) {
    payload = {};
  }

  const notification = payload.notification || {};
  const data = payload.data || {};
  const title = notification.title || data.title || 'Empire Plaza';
  const body = notification.body || data.body || 'You have an order update.';
  const targetUrl = getSafeTargetUrl(
    data.url || (payload.fcmOptions && payload.fcmOptions.link) || '/profile'
  );

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/icon.png',
      badge: '/icon.png',
      tag: data.order_id && data.event ? `ep-${data.event}-${data.order_id}` : 'ep-order-update',
      data: { url: targetUrl },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = getSafeTargetUrl(event.notification.data && event.notification.data.url);

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
