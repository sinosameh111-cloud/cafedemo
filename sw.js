/* CAFÉ Push Notifications Service Worker */

self.addEventListener("push", event => {
  let data = {};

  if (event.data) {
    try {
      data = event.data.json();
    } catch (_) {
      data = { body: event.data.text() };
    }
  }

  const title = String(data.title || "CAFÉ order update");

  const options = {
    body: String(data.body || "Your order has been updated."),
    tag: String(data.tag || "cafe-order-update"),
    renotify: true,
    data: {
      url: data.url || self.registration.scope
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  const destination = new URL(
    event.notification.data?.url || self.registration.scope,
    self.location.origin
  ).href;

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    for (const client of windows) {
      if ("focus" in client) {
        if (client.url !== destination && "navigate" in client) {
          await client.navigate(destination);
        }
        return client.focus();
      }
    }

    if (self.clients.openWindow) {
      return self.clients.openWindow(destination);
    }
  })());
});
