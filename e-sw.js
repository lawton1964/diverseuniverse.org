/* Invite page: shows a notification when the host or a guest posts, or the plan changes, and opens the invite when tapped.
   It doesn't store or change anything else. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) {}
  event.waitUntil(self.registration.showNotification(d.title || 'Your invite', {
    body: d.body || 'Tap to see what’s new', icon: '/icons/maxi-192.png', badge: '/icons/maxi-badge-96.png',
    tag: d.tag || 'invite', renotify: true, data: { url: d.url || '/e' }
  }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const to = new URL((event.notification.data || {}).url || '/e', self.location.origin);
  // Only ever the invite page, whatever the message says
  const url = to.origin === self.location.origin && /^\/e(\.html)?$/.test(to.pathname) ? to.href : new URL('/e', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
    const c = all.find((x) => /^\/e(\.html)?$/.test(new URL(x.url).pathname));
    return c && 'navigate' in c ? c.focus().then(() => c.navigate(url)).catch(() => self.clients.openWindow(url)) : self.clients.openWindow(url);
  }));
});
