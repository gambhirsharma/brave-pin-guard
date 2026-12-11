chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "close-or-unload") return;

  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab) return;

  // Normal tab: close as usual.
  if (!tab.pinned) {
    await chrome.tabs.remove(tab.id);
    return;
  }

  // Pinned tab: move focus away, then unload it. The icon stays in the pin
  // area and the page reloads when clicked.
  const others = (await chrome.tabs.query({ windowId: tab.windowId }))
    .filter((t) => !t.pinned)
    .sort((a, b) => (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0));

  if (others.length) {
    await chrome.tabs.update(others[0].id, { active: true });
  } else {
    await chrome.tabs.create({ windowId: tab.windowId, active: true });
  }
  await chrome.tabs.discard(tab.id);
});
