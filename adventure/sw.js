// The game's service worker: it only shows notifications and opens the game when one is tapped. It caches nothing, so a new version of the
// game is served as soon as it is published. A notification carries only its kind (see src/game/notices.ts) and whether a new pack is
// waiting; the words are all here, and none of them names the child.

const LINES = {
  postcard: ["A postcard has arrived!", "Your adventurer is asking for advice."],
  decided: ["News from the road!", "Your adventurer made a choice. Come and see what's next."],
  book: ["Your storybook is here!", "Read it together."],
  morning: ["Time for an adventure!", "Your adventurer is ready to set off."],
  pack: ["A new pack is waiting!", "Open it, then set off on an adventure."],
  test: ["Notifications work!", "This is how news from your adventurer will arrive."],
};

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data.json();
  } catch {
    // (Unreadable: a plain one still has to be shown.)
  }
  const kind = data.kind === "morning" && data.pack ? "pack" : data.kind;
  const [title, body] = LINES[kind] ?? LINES.morning;
  const extra = data.pack && kind !== "pack" && kind !== "test" ? " A new pack is waiting too." : "";
  event.waitUntil(self.registration.showNotification(title, { body: body + extra, icon: "icons/icon-192.png", tag: "little-adventurers" }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const home = self.registration.scope;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => w.url.startsWith(home));
      return open ? open.focus() : self.clients.openWindow(home);
    }),
  );
});
