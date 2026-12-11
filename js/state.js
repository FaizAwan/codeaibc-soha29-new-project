/* CyberCraft Academy - local state (profile, XP, completed rooms, active track).
   Everything is stored in localStorage; no account or server is needed. */

window.CC_STATE = (function () {
  "use strict";

  const KEY = "cybercraft-state-v2";

  function defaults() {
    return {
      profile: { name: "Alex", role: "Student (Guest)", preset: null },
      track: "beginner",
      xp: 0,
      completed: {},   // roomId -> true when the room's task is done
      tasksDone: {},   // roomId -> true when the mini-check was answered correctly
      clues: [],       // "emailId:clueId" strings found in the phishing room
      sandbox: {},     // roomId -> last sandbox summary (for the takeaway card)
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const p = JSON.parse(raw);
      const d = defaults();
      return Object.assign(d, p, {
        profile: Object.assign(d.profile, p.profile || {}),
      });
    } catch (e) {
      return defaults();
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* storage may be blocked; state just won't persist */
    }
  }

  function get() {
    return state;
  }

  function addXp(amount) {
    state.xp += amount;
    save();
  }

  function markCompleted(roomId, xp) {
    if (state.completed[roomId]) return false;
    state.completed[roomId] = true;
    addXp(xp);
    return true;
  }

  function setProfile(profile) {
    state.profile = Object.assign(state.profile, profile);
    save();
  }

  function setTrack(trackId) {
    state.track = trackId;
    save();
  }

  function reset() {
    const keepProfile = state.profile;
    state = defaults();
    state.profile = keepProfile;
    save();
  }

  function clueKey(emailId, clueId) {
    return emailId + ":" + clueId;
  }

  function addClue(key) {
    if (state.clues.includes(key)) return false;
    state.clues.push(key);
    save();
    return true;
  }

  return {
    get,
    save,
    addXp,
    markCompleted,
    setProfile,
    setTrack,
    reset,
    addClue,
    clueKey,
  };
})();