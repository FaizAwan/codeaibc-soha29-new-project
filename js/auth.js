/* CyberCraft Academy - guest-first authentication.
   No login wall: visitors start as "Student Explorer" immediately.
   Sign-in is passwordless (nickname only) and never blocks the page.
   Storage calls are wrapped so restricted iframes can't crash the app;
   an in-memory fallback keeps the session alive for the current tab. */

window.CC_AUTH = (function () {
  "use strict";

  const KEY = "cybercraft-auth-v1";
  const GUEST = { name: "Student Explorer", email: "", role: "guest", demo: false };
  const DEMO = { name: "Demo Student", email: "demo@cybercraft.local", role: "student", demo: true };

  // In-memory fallback used whenever localStorage is blocked or throws.
  let memorySession = null;
  let storageOk = true;

  function readStored() {
    try {
      const raw = window.localStorage.getItem(KEY);
      storageOk = true;
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      storageOk = false;
      return memorySession;
    }
  }

  function writeStored(session) {
    memorySession = session; // always keep a copy in memory
    try {
      if (session) {
        window.localStorage.setItem(KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(KEY);
      }
      storageOk = true;
    } catch (e) {
      storageOk = false;
    }
  }

  function current() {
    const stored = readStored();
    if (stored && stored.name) return stored;
    return Object.assign({}, GUEST, { guest: true });
  }

  function isGuest() {
    return !!current().guest;
  }

  function cleanName(raw) {
    const name = String(raw || "").replace(/[<>]/g, "").trim().slice(0, 40);
    return name || "Student";
  }

  function cleanEmail(raw) {
    const email = String(raw || "").trim().slice(0, 80);
    return email;
  }

  function signInDemo() {
    const session = Object.assign({}, DEMO, { signedInAt: Date.now() });
    writeStored(session);
    return session;
  }

  function signInWithName(name, email) {
    const session = {
      name: cleanName(name),
      email: cleanEmail(email),
      role: "student",
      demo: false,
      signedInAt: Date.now(),
    };
    writeStored(session);
    return session;
  }

  function logOut() {
    writeStored(null);
    return Object.assign({}, GUEST, { guest: true });
  }

  function persistenceAvailable() {
    return storageOk;
  }

  return { current, isGuest, signInDemo, signInWithName, logOut, persistenceAvailable, GUEST };
})();