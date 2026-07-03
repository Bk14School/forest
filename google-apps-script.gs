const SHEET_NAMES = {
  config: "Config",
  confix: "confix",
  groups: "Groups",
  teachers: "Teachers",
  stations: "Stations",
  stationTeachers: "StationTeachers",
  logs: "ScoreLogs",
  photos: "Photos",
  behaviors: "Behaviors",
  scoreContexts: "ScoreContexts"
};

function doPost(e) {
  const body = JSON.parse(e.postData.contents || "{}");
  const action = body.action;
  const payload = body.payload || {};
  setup();
  if (action === "loadState") return json({ ok: true, action: action, state: loadState() });
  if (action === "saveState") saveState(payload);
  if (action === "saveScore") saveScore(payload.log, payload.settings || {}, payload.photo || null);
  if (action === "saveScores") saveScores(payload.logs || [], payload.settings || {});
  if (action === "savePhoto") savePhoto(payload.photo, payload.settings || {});
  return json({ ok: true, action: action, state: loadState() });
}

function doGet() {
  setup();
  return json(loadState());
}

function safeStars(value) {
  const num = Number(value);
  if (!isFinite(num) || Math.abs(num) > 100000) return 0;
  return Math.round(num);
}

function safeDelta(value) {
  const num = Number(value);
  if (!isFinite(num) || Math.abs(num) > 1000) return 0;
  return Math.round(num);
}

function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(SHEET_NAMES).forEach(key => {
    const name = SHEET_NAMES[key];
    if (!ss.getSheetByName(name)) ss.insertSheet(name);
  });
  sheet(SHEET_NAMES.config).getRange("A1:B1").setValues([["key", "value"]]);
  sheet(SHEET_NAMES.confix).getRange("A1:B1").setValues([["key", "value"]]);
  sheet(SHEET_NAMES.groups).getRange("A1:D1").setValues([["id", "name", "color", "stars"]]);
  sheet(SHEET_NAMES.teachers).getRange("A1:C1").setValues([["id", "name", "pin"]]);
  sheet(SHEET_NAMES.stations).getRange("A1:B1").setValues([["id", "name"]]);
  sheet(SHEET_NAMES.stationTeachers).getRange("A1:B1").setValues([["stationId", "teacherId"]]);
  sheet(SHEET_NAMES.logs).getRange("A1:M1").setValues([["id", "time", "groupId", "groupName", "authStationName", "contextName", "teacherName", "delta", "reason", "contextId", "action", "canceledLogId", "canceledReason"]]);
  sheet(SHEET_NAMES.photos).getRange("A1:G1").setValues([["id", "time", "groupId", "groupName", "caption", "url", "fileName"]]);
  sheet(SHEET_NAMES.behaviors).getRange("A1:D1").setValues([["id", "kind", "label", "delta"]]);
  sheet(SHEET_NAMES.scoreContexts).getRange("A1:B1").setValues([["id", "label"]]);
}

function saveState(state) {
  saveSettings(state.settings || {});
  upsertGroupDefinitions(state.groups || []);
  replaceRows(SHEET_NAMES.teachers, (state.teachers || []).map(t => [t.id, t.name, String(t.pin)]));
  replaceRows(SHEET_NAMES.stations, (state.stations || []).map(s => [s.id, s.name]));
  const links = [];
  (state.stations || []).forEach(s => (s.teacherIds || []).forEach(tid => links.push([s.id, tid])));
  replaceRows(SHEET_NAMES.stationTeachers, links);
  saveBehaviors(state.behaviors || {});
  saveScoreContexts(state.scoreContexts || []);
}

function saveBehaviors(behaviors) {
  const rows = [];
  ["good", "bad"].forEach(kind => {
    (behaviors[kind] || []).forEach(item => {
      if (!item) return;
      const label = String(item.label || item.name || "").trim();
      if (!label) return;
      const delta = kind === "bad" ? -Math.max(1, Math.abs(safeDelta(item.delta || -1))) : Math.max(1, Math.abs(safeDelta(item.delta || 1)));
      rows.push([item.id || Utilities.getUuid(), kind, label, delta]);
    });
  });
  replaceRows(SHEET_NAMES.behaviors, rows);
}

function loadBehaviors() {
  const rows = readRows(SHEET_NAMES.behaviors);
  const obj = { good: [], bad: [] };
  rows.forEach(r => {
    const kind = r[1] === "bad" ? "bad" : "good";
    const label = String(r[2] || "").trim();
    if (!label) return;
    const delta = kind === "bad" ? -Math.max(1, Math.abs(safeDelta(r[3] || -1))) : Math.max(1, Math.abs(safeDelta(r[3] || 1)));
    obj[kind].push({ id: r[0] || Utilities.getUuid(), label: label, delta: delta });
  });
  if (!obj.good.length) obj.good = defaultBehaviorRows("good");
  if (!obj.bad.length) obj.bad = defaultBehaviorRows("bad");
  return obj;
}

function defaultBehaviorRows(kind) {
  const good = ["ช่วยเหลือเพื่อน", "ตั้งใจทำกิจกรรม", "ทำงานเป็นทีม", "ตอบคำถามได้ดี", "กล้าแสดงความคิดเห็น", "รักษาความสะอาด", "ตรงต่อเวลา", "มีน้ำใจแบ่งปัน", "ฟังครูและเพื่อน", "ช่วยเก็บอุปกรณ์", "ดูแลธรรมชาติ", "สร้างกำลังใจให้ทีม"];
  const bad = ["ไม่ทำตามกติกา", "รบกวนกิจกรรม", "ไม่รักษาความสะอาด", "มาสาย", "ไม่ร่วมมือกับทีม", "ใช้อุปกรณ์ไม่ระวัง", "ส่งเสียงดังเกินไป", "ไม่ฟังคำแนะนำ", "ทิ้งขยะไม่ถูกที่", "แกล้งเพื่อน", "ออกจากฐานโดยไม่แจ้ง", "ทำลายธรรมชาติ"];
  return (kind === "bad" ? bad : good).map((label, index) => ({ id: kind + "-" + (index + 1), label: label, delta: kind === "bad" ? -1 : 1 }));
}

function defaultScoreContexts() {
  const rows = [
    ["outside", "นอกฐาน/ระหว่างทาง"],
    ["camp", "กิจกรรมรวม"],
    ["meal", "เวลาอาหาร"],
    ["lineup", "รวมแถว"],
    ["break", "ช่วงพัก"],
    ["travel", "ระหว่างเดินทาง"],
    ["before", "ก่อนเริ่มฐาน"],
    ["after", "หลังจบฐาน"]
  ];
  return rows.map(r => ({ id: r[0], label: r[1] }));
}

function saveScoreContexts(contexts) {
  const rows = [];
  (contexts || []).forEach((item, index) => {
    const label = String((item && (item.label || item.name)) || "").trim();
    if (!label) return;
    const id = String((item && item.id) || ("context-" + (index + 1))).replace(/[^a-zA-Z0-9_-]/g, "") || ("context-" + (index + 1));
    if (id === "station") return;
    rows.push([id, label]);
  });
  replaceRows(SHEET_NAMES.scoreContexts, rows);
}

function loadScoreContexts() {
  const rows = readRows(SHEET_NAMES.scoreContexts).map((r, index) => {
    const label = String(r[1] || "").trim();
    if (!label) return null;
    const id = String(r[0] || ("context-" + (index + 1))).replace(/[^a-zA-Z0-9_-]/g, "") || ("context-" + (index + 1));
    if (id === "station") return null;
    return { id: id, label: label };
  }).filter(Boolean);
  return rows.length ? rows : defaultScoreContexts();
}

function scoreLogRow(log) {
  const contextName = log.contextName || log.stationName || "";
  return [
    log.id,
    log.time,
    log.groupId,
    log.groupName,
    log.authStationName || log.stationName || "",
    contextName,
    log.teacherName || "",
    safeDelta(log.delta),
    log.reason || "",
    log.contextId || "station",
    log.action || "score",
    log.canceledLogId || "",
    log.canceledReason || ""
  ];
}

function logFromRow(r) {
  if (r[8] || r[9]) {
    const contextName = r[5] || r[4] || "";
    return {
      id: r[0],
      time: r[1],
      groupId: r[2],
      groupName: r[3],
      authStationName: r[4] || "",
      contextName: contextName,
      stationName: contextName,
      teacherName: r[6] || "",
      delta: Number(r[7] || 0),
      reason: r[8] || "",
      contextId: r[9] || "station",
      action: r[10] || "score",
      canceledLogId: r[11] || "",
      canceledReason: r[12] || ""
    };
  }
  return {
    id: r[0],
    time: r[1],
    groupId: r[2],
    groupName: r[3],
    stationName: r[4] || "",
    authStationName: r[4] || "",
    contextName: r[4] || "",
    teacherName: r[5] || "",
    delta: Number(r[6] || 0),
    reason: r[7] || "",
    contextId: "station",
    action: "score",
    canceledLogId: "",
    canceledReason: ""
  };
}

function upsertGroupDefinitions(groups) {
  const sh = sheet(SHEET_NAMES.groups);
  const existing = readRows(SHEET_NAMES.groups);
  const byId = {};
  existing.forEach((r, idx) => byId[r[0]] = { row: idx + 2, values: r });
  (groups || []).forEach(g => {
    if (!g || !g.id) return;
    if (byId[g.id]) {
      sh.getRange(byId[g.id].row, 2, 1, 2).setValues([[g.name, g.color]]);
    } else {
      sh.appendRow([g.id, g.name, g.color, safeStars(g.stars)]);
    }
  });
}

function logExists(logId) {
  if (!logId) return false;
  const rows = readRows(SHEET_NAMES.logs);
  return rows.some(r => r[0] === logId);
}

function saveScore(log, settings, photo) {
  if (!log) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (logExists(log.id)) return;
    if (settings && Object.keys(settings).length) saveSettings(settings);
    incrementGroupStars(log.groupId, safeDelta(log.delta));
    sheet(SHEET_NAMES.logs).appendRow(scoreLogRow(log));
    if (photo) appendPhoto(photo, settings || {});
  } finally {
    lock.releaseLock();
  }
}

function saveScores(logs, settings) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (settings && Object.keys(settings).length) saveSettings(settings);
    (logs || []).forEach(log => {
      if (!log || logExists(log.id)) return;
      incrementGroupStars(log.groupId, safeDelta(log.delta));
      sheet(SHEET_NAMES.logs).appendRow(scoreLogRow(log));
    });
  } finally {
    lock.releaseLock();
  }
}

function incrementGroupStars(groupId, delta) {
  if (!groupId || !delta) return;
  const sh = sheet(SHEET_NAMES.groups);
  const last = sh.getLastRow();
  if (last < 2) return;
  const values = sh.getRange(2, 1, last - 1, 4).getValues();
  for (let i = 0; i < values.length; i++) {
    if (values[i][0] === groupId) {
      const next = safeStars(values[i][3]) + safeDelta(delta);
      sh.getRange(i + 2, 4).setValue(next);
      return;
    }
  }
}

function savePhoto(photo, settings) {
  if (!photo) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (settings && Object.keys(settings).length) saveSettings(settings);
    appendPhoto(photo, settings || {});
  } finally {
    lock.releaseLock();
  }
}

function appendPhoto(photo, settings) {
  if (photoExists(photo.id)) return;
  const url = savePhotoIfNeeded(photo, settings || {});
  if (!url) return;
  sheet(SHEET_NAMES.photos).appendRow([photo.id, photo.time, photo.groupId, photo.groupName, photo.caption, url, photo.fileName || ""]);
}

function photoExists(photoId) {
  if (!photoId) return false;
  const rows = readRows(SHEET_NAMES.photos);
  return rows.some(r => r[0] === photoId);
}

function saveSettings(settings) {
  const rows = [["campName", settings.campName || "ค่ายเยาวชนรักพงไพร"], ["driveFolderId", settings.driveFolderId || ""], ["musicUrl", settings.musicUrl || ""]];
  replaceRows(SHEET_NAMES.config, rows);
  replaceRows(SHEET_NAMES.confix, rows);
}

function loadState() {
  const stationLinks = readRows(SHEET_NAMES.stationTeachers);
  const stations = readRows(SHEET_NAMES.stations).map(r => ({ id: r[0], name: r[1], teacherIds: stationLinks.filter(link => link[0] === r[0]).map(link => link[1]) }));
  return {
    settings: loadSettings(),
    groups: readRows(SHEET_NAMES.groups).map(r => ({ id: r[0], name: r[1], color: r[2], stars: safeStars(r[3]) })),
    teachers: readRows(SHEET_NAMES.teachers).map(r => ({ id: r[0], name: r[1], pin: String(r[2]) })),
    stations: stations,
    logs: readRows(SHEET_NAMES.logs).map(logFromRow),
    photos: readRows(SHEET_NAMES.photos).map(r => ({ id: r[0], time: r[1], groupId: r[2], groupName: r[3], caption: r[4], src: normalizeImageUrl(r[5]), fileName: r[6] })).filter(p => p.src),
    behaviors: loadBehaviors(),
    scoreContexts: loadScoreContexts()
  };
}

function loadSettings() {
  const rows = readRows(SHEET_NAMES.config);
  const obj = { campName: "ค่ายเยาวชนรักพงไพร", driveFolderId: "", musicUrl: "" };
  rows.forEach(r => { if (r[0]) obj[r[0]] = r[1] || ""; });
  return obj;
}

function driveImageUrl(file) {
  return "https://lh3.googleusercontent.com/d/" + file.getId();
}

function normalizeImageUrl(url) {
  if (!url) return "";
  const text = String(url);
  if (text.indexOf("lh3.googleusercontent.com") > -1 || text.indexOf("data:") === 0) return text;
  const match = text.match(/\/d\/([^/]+)\//) || text.match(/[?&]id=([^&]+)/);
  if (match && match[1]) return "https://lh3.googleusercontent.com/d/" + match[1];
  return text;
}

function savePhotoIfNeeded(photo, settings) {
  if (!photo || !photo.src) return "";
  if (!String(photo.src).startsWith("data:")) return photo.src;
  if (!settings.driveFolderId) return "";
  const match = String(photo.src).match(/^data:(.+);base64,(.+)$/);
  if (!match) return photo.src;
  const bytes = Utilities.base64Decode(match[2]);
  const name = photo.fileName || (photo.id + ".jpg");
  const blob = Utilities.newBlob(bytes, match[1], name);
  const file = DriveApp.getFolderById(settings.driveFolderId).createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return driveImageUrl(file);
}

function replaceRows(name, rows) {
  const sh = sheet(name);
  const last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, Math.max(1, sh.getLastColumn())).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
}

function readRows(name) {
  const sh = sheet(name);
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, sh.getLastColumn()).getValues();
}

function sheet(name) { return SpreadsheetApp.getActive().getSheetByName(name); }
function json(data) { return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON); }
