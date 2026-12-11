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
      return raw ? JSON.parse(raw) : memorySession;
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
    if (stored && stored.name) return Object.assign({}, stored, { guest: false });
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
    return String(raw || "").trim().slice(0, 80);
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

  // ---------- UI controller (profile pill + dialog) ----------
  // Runs only when the profile elements exist, so the rest of the app
  // (quests, glossary, progress) is never affected.
  function initAuthUi() {
    const pill = document.getElementById("authPill");
    const dialog = document.getElementById("authDialog");
    if (!pill || !dialog) return;

    const label = document.getElementById("authLabel");
    const nameEl = document.getElementById("authName");
    const form = document.getElementById("authForm");
    const nameInput = document.getElementById("authNameInput");
    const emailInput = document.getElementById("authEmailInput");
    const closeBtn = document.getElementById("authClose");
    const demoBtn = document.getElementById("authDemo");
    const logoutBtn = document.getElementById("authLogout");
    const note = document.getElementById("authNote");

    function refreshIcons() {
      if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
      }
    }

    function render() {
      const user = current();
      if (label) label.textContent = user.name;
      if (nameEl) nameEl.textContent = user.name;
      if (logoutBtn) logoutBtn.classList.toggle("opacity-50", user.guest);
      if (note) note.classList.toggle("hidden", persistenceAvailable());
      if (nameInput && !user.guest && !nameInput.value) nameInput.value = user.name;
      if (emailInput && !user.guest && !emailInput.value) emailInput.value = user.email || "";
    }

    function openDialog() {
      dialog.classList.remove("modal-hidden");
      render();
      if (nameInput) nameInput.focus();
    }

    function closeDialog() {
      dialog.classList.add("modal-hidden");
      pill.focus();
    }

    pill.addEventListener("click", openDialog);
    if (closeBtn) closeBtn.addEventListener("click", closeDialog);

    // Clicking the dark backdrop (outside the card) closes the dialog
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) closeDialog();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !dialog.classList.contains("modal-hidden")) closeDialog();
    });

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = nameInput ? nameInput.value : "";
        if (!name.trim()) {
          if (nameInput) nameInput.focus();
          return;
        }
        signInWithName(name, emailInput ? emailInput.value : "");
        render();
        closeDialog();
      });
    }

    if (demoBtn) {
      demoBtn.addEventListener("click", () => {
        signInDemo();
        if (nameInput) nameInput.value = "";
        if (emailInput) emailInput.value = "";
        render();
        closeDialog();
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        logOut();
        if (nameInput) nameInput.value = "";
        if (emailInput) emailInput.value = "";
        render();
      });
    }

    render();
    refreshIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAuthUi);
  } else {
    initAuthUi();
  }

  return { current, isGuest, signInDemo, signInWithName, logOut, persistenceAvailable, initAuthUi, GUEST };
})();