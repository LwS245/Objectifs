const CACHE = "objectifs-v1";
const ASSETS = ["./", "./index.html", "./manifest.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(clients.claim());
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});

self.addEventListener("message", e => {
  if (e.data && e.data.type === "SCHEDULE_NOTIF") {
    scheduleDaily();
  }
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: "window" }).then(list => {
      if (list.length > 0) return list[0].focus();
      return clients.openWindow("./");
    })
  );
});

function scheduleDaily() {
  const now = new Date();
  let next18h = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0, 0);
  if (now >= next18h) {
    next18h.setDate(next18h.getDate() + 1);
  }
  const delay = next18h.getTime() - now.getTime();

  setTimeout(() => {
    fireNotification();
    setInterval(fireNotification, 24 * 60 * 60 * 1000);
  }, delay);
}

function fireNotification() {
  self.registration.showNotification("Tes objectifs du jour 🎯", {
    body: "18h — as-tu coché ta révision et ta limite réseaux sociaux ?",
    icon: "./icon-192.svg",
    badge: "./icon-192.svg",
    vibrate: [200, 100, 200],
    data: { url: "./" },
    actions: [
      { action: "open", title: "Voir mes objectifs" }
    ]
  });
}

scheduleDaily();
