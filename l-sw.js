/* Shared page: only shows a notification when there's a message, and opens the page when it's tapped.
   It doesn't store or change anything else. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) {}
  event.waitUntil(self.registration.showNotification(d.title || 'New on your shared list', {
    body: d.body || 'Tap to see it', icon: '/icons/rabbit-icon-192.png', badge: '/icons/rabbit-icon-192.png',
    tag: d.tag || 'list', renotify: !!d.renotify, silent: !!d.silent, data: { url: d.url || '/l' }
  }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const to = new URL((event.notification.data || {}).url || '/l', self.location.origin);
  // Only ever this page, whatever the message says
  const url = to.origin === self.location.origin && to.pathname === '/l' ? to.href : new URL('/l', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
    const c = all.find((x) => new URL(x.url).pathname === '/l');
    return c && 'navigate' in c ? c.focus().then(() => c.navigate(url)).catch(() => self.clients.openWindow(url)) : self.clients.openWindow(url);
  }));
});
