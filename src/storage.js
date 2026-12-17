// Local persistence for AlgoHub, compatible with DSAlgoLab and CodeNerve storage formats if present.
const KEYS = {
  theme: "algohub:theme",
  layout: "algohub:layout",
  profile: "algohub:profile",
  recent: "algohub:recent",
  doneTopics: "algohub:doneTopics",
  doneUnits: "algohub:doneUnits",
};

function readJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-mode restrictions.
  }
}

export function getTheme() {
  try {
    const saved =
      localStorage.getItem(KEYS.theme) || localStorage.getItem("dsalgolab:theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {}
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {}
}

export function getLayout() {
  try {
    return localStorage.getItem(KEYS.layout) === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
}

export function saveLayout(layout) {
  try {
    localStorage.setItem(KEYS.layout, layout);
  } catch {}
}

export function getProfile() {
  const saved = readJSON(KEYS.profile, null);
  if (saved && typeof saved.name === "string") return saved;

  // Check if CodeNerve profile exists on same origin.
  const cn = readJSON("codenerve_user_storage_v2", null);
  const cnUser = cn?.state?.user;
  if (cnUser && typeof cnUser.name === "string" && cnUser.name !== "Guest Learner") {
    return {
      name: cnUser.name,
      track: cnUser.track === "lpu" ? "lpu" : "global",
      goal: "Build algorithmic intuition",
    };
  }
  return { name: "Guest Learner", track: "global", goal: "Master DSA step by step" };
}

export function saveProfile(profile) {
  writeJSON(KEYS.profile, profile);
}

export function getRecentTopics() {
  const items = readJSON(KEYS.recent, []);
  if (Array.isArray(items) && items.length) return items;

  // Also check DSAlgoLab recent key if present on same origin.
  const dsaRecent = readJSON("dsalgolab:recent", []);
  if (Array.isArray(dsaRecent) && dsaRecent.length) {
    return dsaRecent.map((item) => ({
      id: item.id,
      title: item.id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      platform: "DSAlgoLab",
      url: `https://dsalgolab.vercel.app/#/${item.id}/${(item.step ?? 0) + 1}`,
      stepLabel: `Step ${(item.step ?? 0) + 1}`,
      accessedAt: Date.now(),
    }));
  }
  return [];
}

export function recordTopicAccess(entry) {
  const current = readJSON(KEYS.recent, []);
  const list = Array.isArray(current) ? current : [];
  const next = [
    { ...entry, accessedAt: Date.now() },
    ...list.filter((item) => item.id !== entry.id),
  ].slice(0, 6);
  writeJSON(KEYS.recent, next);
  return next;
}

export function removeRecentTopic(id) {
  const current = readJSON(KEYS.recent, []);
  const next = (Array.isArray(current) ? current : []).filter((i) => i.id !== id);
  writeJSON(KEYS.recent, next);
  return next;
}

export function getDoneTopics() {
  const list = readJSON(KEYS.doneTopics, []);
  return Array.isArray(list) ? list : [];
}

export function toggleDoneTopic(topicId) {
  const set = new Set(getDoneTopics());
  if (set.has(topicId)) set.delete(topicId);
  else set.add(topicId);
  const next = [...set];
  writeJSON(KEYS.doneTopics, next);
  return next;
}

export function getDoneUnits() {
  const list = readJSON(KEYS.doneUnits, []);
  return Array.isArray(list) ? list : [];
}

export function toggleDoneUnit(unitKey) {
  const set = new Set(getDoneUnits());
  if (set.has(unitKey)) set.delete(unitKey);
  else set.add(unitKey);
  const next = [...set];
  writeJSON(KEYS.doneUnits, next);
  return next;
}

export function getExternalProgressSummary() {
  const dsaDone = readJSON("dsalgolab:done", null);
  const cnRaw = readJSON("codenerve_user_storage_v2", null);
  const cnSolved = cnRaw?.state?.problemProgress
    ? Object.values(cnRaw.state.problemProgress).filter((p) => p.status === "SOLVED").length
    : 0;
  return {
    dsaLessonsDone: Array.isArray(dsaDone) ? dsaDone.length : 0,
    codeNerveSolved: cnSolved,
  };
}

export function resetAllProgress() {
  try {
    localStorage.removeItem(KEYS.recent);
    localStorage.removeItem(KEYS.doneTopics);
    localStorage.removeItem(KEYS.doneUnits);
  } catch {}
}
