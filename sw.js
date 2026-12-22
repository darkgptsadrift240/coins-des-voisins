/* Le Coin des Voisins : reçoit les notifications quand le site est fermé.
   Il ne garde aucune page en mémoire : le site est toujours chargé normalement. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
 let d = {};
 try { d = (e.data && e.data.json()) || {} } catch (x) { d = {} }
 const tag = String(d.tag || "coin").slice(0, 80);
 const fait = (async () => {
  // iPhone retire la permission si rien ne s'affiche : on montre toujours quelque chose
  await self.registration.showNotification(String(d.titre || "Le Coin des Voisins").slice(0, 80), {
   body: String(d.corps || "Il y a du nouveau dans le quartier.").slice(0, 320),
   icon: "icone-192.png", badge: "icone-badge.png", lang: "fr", tag, renotify: true,
   vibrate: d.n === "alerte" ? [200, 100, 200, 100, 200] : [120, 60, 120], data: { n: String(d.n || "") }
  });
  try { if (self.navigator.setAppBadge) await self.navigator.setAppBadge((await self.registration.getNotifications()).length || 1) } catch (x) { /* pas partout */ }
  for (const c of await self.clients.matchAll({ type: "window", includeUncontrolled: true })) c.postMessage({ rm: "push", n: d.n || "" });
 })();
 e.waitUntil(fait);
});

self.addEventListener("notificationclick", e => {
 e.notification.close();
 const n = (e.notification.data && e.notification.data.n) || "", base = self.registration.scope;
 e.waitUntil((async () => {
  const l = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(c => c.url.startsWith(base) && !c.url.startsWith(base + "jeu-essai"));
  const c = l.find(x => x.focused) || l.find(x => x.visibilityState === "visible") || l[0];
  if (c) { c.postMessage({ rm: "aller", n }); try { await c.focus(); return } catch (x) { /* on ouvre plutôt */ } }
  await self.clients.openWindow(base + (n ? "?n=" + encodeURIComponent(n) : ""));
 })());
});
