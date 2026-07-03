const levels = [
  {
    title: "ท่อนที่ ๑",
    lines: ["คงต้องถึงเวลา", "ที่เราต้องมาช่วยกัน", "ป่าโดนทำร้ายทุกวัน", "ตัดฟันจนป่าวอดวาย"]
  },
  {
    title: "ท่อนที่ ๒",
    lines: ["เยาวชนอย่างเรา", "ยังรวมพลังหัวใจ", "เรียนรู้เรื่องราว", "ความเป็นไป", "เพื่อนำไปใช้", "ปกป้องป่า"]
  },
  {
    title: "ท่อนที่ ๓",
    lines: ["เรียนรู้พรรณไม้", "จะได้ช่วยกันรักษา", "เรียนรู้สัตว์ป่า", "ควบคุมสมดุลโลกเรา", "โลกสวยสดใส", "ด้วยความใส่ใจของเรา", "สัตว์ป่า ควรอยู่คู่ป่าเขา", "ไม่ควรเอามาขัง ในกรง"]
  },
  {
    title: "ท่อนที่ ๔",
    lines: ["คงไม่สายเกินไป", "หากเรามีใจให้กัน", "จับมือก้าวไปด้วยใจ", "ฝ่าฟันปัญหาที่มี"]
  },
  {
    title: "ท่อนที่ ๕",
    lines: ["พลังเหล่าเยาวชน", "ท่วมท้นมากมาย มากมี", "นำมาสรรค์สร้าง สิ่งดี ดี", "มีเรา มีเขา มีป่า"]
  }
];

const state = {
  level: 0,
  pool: [],
  answer: [],
  scores: Array(levels.length).fill(null),
  unlocked: 0,
  checked: false
};

const $ = (id) => document.getElementById(id);
const thaiDigits = ["๐", "๑", "๒", "๓", "๔", "๕", "๖", "๗", "๘", "๙"];

function toThaiNumber(value) {
  return String(value).replace(/\d/g, (digit) => thaiDigits[Number(digit)]);
}

function makeItems(lines) {
  return lines.map((text, index) => ({ id: state.level + "-" + index + "-" + Math.random().toString(36).slice(2), text, order: index }));
}

function shuffle(items) {
  const next = items.slice();
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  if (next.every((item, index) => item.order === index) && next.length > 1) {
    [next[0], next[1]] = [next[1], next[0]];
  }
  return next;
}

function startLevel(levelIndex, keepScore) {
  state.level = Math.max(0, Math.min(levels.length - 1, levelIndex));
  state.pool = shuffle(makeItems(levels[state.level].lines));
  state.answer = [];
  state.checked = false;
  if (!keepScore) hideResult();
  render();
}

function render() {
  const level = levels[state.level];
  $("levelEyebrow").textContent = "Level " + (state.level + 1);
  $("levelTitle").textContent = level.title;
  $("levelProgress").textContent = state.answer.length + "/" + level.lines.length;
  $("totalStars").textContent = state.scores.reduce((sum, score) => sum + (score || 0), 0);
  renderLevelTabs();
  renderPool();
  renderAnswer();
  renderGrowth();
}

function completedLevels() {
  return levels.reduce((count, level, index) => count + (state.scores[index] === level.lines.length ? 1 : 0), 0);
}

function renderGrowth(celebrate) {
  const stage = completedLevels();
  const titles = [
    "เมล็ดพันธุ์พร้อมงอก",
    "ต้นกล้าเริ่มโผล่",
    "แตกใบรับแสง",
    "ต้นไม้เริ่มแข็งแรง",
    "มีเพื่อนต้นไม้เพิ่ม",
    "เติบโตเป็นผืนป่า"
  ];
  const texts = [
    "ผ่านแต่ละเลเวลเพื่อช่วยให้ต้นไม้เติบโต",
    "ดีมาก ผ่านเลเวลแรกแล้ว ต้นกล้าเริ่มงอก",
    "ต้นไม้เริ่มมีใบมากขึ้นจากพลังความจำเพลง",
    "ลำต้นแข็งแรงขึ้น พร้อมรับเลเวลต่อไป",
    "ป่าของเราเริ่มมีชีวิตชีวาแล้ว",
    "ยอดเยี่ยม ผ่านครบทุกเลเวล กลายเป็นผืนป่าแล้ว"
  ];
  const forest = $("growthForest");
  if (!forest) return;
  forest.dataset.stage = String(stage);
  forest.className = "growth-forest stage-" + stage + (celebrate ? " growth-celebrate" : "");
  $("growthTitle").textContent = titles[stage];
  $("growthText").textContent = texts[stage];
  if (celebrate) {
    setTimeout(() => forest.classList.remove("growth-celebrate"), 1200);
  }
}

function renderLevelTabs() {
  $("levelTabs").innerHTML = levels.map((level, index) => {
    const active = index === state.level ? " active" : "";
    const locked = index > state.unlocked ? " locked" : "";
    const score = state.scores[index];
    const label = score === null ? "" : '<span>' + score + '/' + level.lines.length + '</span>';
    return '<button class="level-tab' + active + locked + '" type="button" data-level="' + index + '" ' + (index > state.unlocked ? 'disabled' : '') + '><strong>' + toThaiNumber(index + 1) + '</strong>' + label + '</button>';
  }).join("");
}

function sentenceButton(item, source) {
  return '<button class="sentence-chip" type="button" data-source="' + source + '" data-id="' + item.id + '">' + escapeHtml(item.text) + '</button>';
}

function renderPool() {
  $("sentencePool").innerHTML = state.pool.map((item) => sentenceButton(item, "pool")).join("") || '<p class="game-empty">ครบแล้ว</p>';
}

function renderAnswer() {
  $("answerList").innerHTML = state.answer.map((item, index) => {
    return '<article class="answer-chip" data-id="' + item.id + '"><span>' + toThaiNumber(index + 1) + '</span><p>' + escapeHtml(item.text) + '</p><div><button type="button" data-move="up" data-id="' + item.id + '" aria-label="เลื่อนขึ้น">↑</button><button type="button" data-move="down" data-id="' + item.id + '" aria-label="เลื่อนลง">↓</button><button type="button" data-remove-answer="' + item.id + '" aria-label="นำออก">×</button></div></article>';
  }).join("") || '<p class="game-empty">รอเรียงประโยค</p>';
}

function moveToAnswer(id) {
  const index = state.pool.findIndex((item) => item.id === id);
  if (index < 0) return;
  state.answer.push(state.pool.splice(index, 1)[0]);
  hideResult();
  render();
}

function removeFromAnswer(id) {
  const index = state.answer.findIndex((item) => item.id === id);
  if (index < 0) return;
  state.pool.push(state.answer.splice(index, 1)[0]);
  hideResult();
  render();
}

function moveAnswer(id, direction) {
  const index = state.answer.findIndex((item) => item.id === id);
  if (index < 0) return;
  const nextIndex = direction === "up" ? index - 1 : index + 1;
  if (nextIndex < 0 || nextIndex >= state.answer.length) return;
  [state.answer[index], state.answer[nextIndex]] = [state.answer[nextIndex], state.answer[index]];
  hideResult();
  render();
}

function checkAnswer() {
  const level = levels[state.level];
  if (state.answer.length !== level.lines.length) {
    showGameToast("ยังเรียงประโยคไม่ครบ");
    return;
  }
  let correct = 0;
  state.answer.forEach((item, index) => {
    if (item.text === level.lines[index]) correct += 1;
  });
  const perfect = correct === level.lines.length;
  state.scores[state.level] = correct;
  if (perfect) state.unlocked = Math.max(state.unlocked, Math.min(levels.length - 1, state.level + 1));
  state.checked = true;
  showResult(correct, level.lines.length, perfect);
  playBurst(perfect);
  render();
  if (perfect) renderGrowth(true);
}

function showResult(correct, total, perfect) {
  const percent = Math.round((correct / total) * 100);
  $("resultPercent").textContent = percent + "%";
  $("resultText").textContent = perfect ? "ผ่านแล้ว ถูกครบทุกประโยค" : "ยังไม่ผ่าน ถูกต้อง " + correct + " จาก " + total + " ประโยค";
  const passMessage = state.level >= levels.length - 1 ? "จบครบทุกเลเวลแล้ว" : "ปลดล็อกเลเวลถัดไปแล้ว";
  $("resultLines").innerHTML = perfect
    ? '<div class="result-message ok"><strong>ยอดเยี่ยม!</strong><p>' + passMessage + '</p></div>'
    : '<div class="result-message wrong"><strong>ลองอีกครั้ง</strong><p>ลองสลับลำดับแล้วกดยืนยันใหม่</p></div>';
  $("nextLevel").disabled = !perfect || state.level >= levels.length - 1;
  $("resultPanel").classList.remove("hidden");
  $("resultPanel").classList.remove("result-pop");
  void $("resultPanel").offsetWidth;
  $("resultPanel").classList.add("result-pop");
}

function hideResult() {
  $("resultPanel").classList.add("hidden");
}

function resetCurrentLevel() {
  startLevel(state.level, true);
}

function clearAnswer() {
  state.pool = shuffle(state.pool.concat(state.answer));
  state.answer = [];
  hideResult();
  render();
}

function playBurst(perfect) {
  const burst = $("gameBurst");
  burst.innerHTML = "";
  burst.classList.remove("show");
  const total = perfect ? 34 : 20;
  for (let i = 0; i < total; i += 1) {
    const piece = document.createElement("i");
    piece.style.setProperty("--x", (Math.random() * 260 - 130) + "px");
    piece.style.setProperty("--y", (Math.random() * -210 - 40) + "px");
    piece.style.setProperty("--r", (Math.random() * 360) + "deg");
    piece.style.setProperty("--delay", (Math.random() * .16) + "s");
    burst.appendChild(piece);
  }
  burst.classList.add("show");
  setTimeout(() => burst.classList.remove("show"), 1100);
}

function showGameToast(message) {
  const toast = $("gameToast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  toast.classList.remove("leaving");
  clearTimeout(showGameToast.timer);
  showGameToast.timer = setTimeout(() => {
    toast.classList.add("leaving");
    setTimeout(() => toast.classList.add("hidden"), 260);
  }, 2200);
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[ch]));
}

function bind() {
  $("levelTabs").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-level]");
    if (!button || button.disabled) return;
    startLevel(Number(button.dataset.level));
  });
  $("sentencePool").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;
    moveToAnswer(button.dataset.id);
  });
  $("answerList").addEventListener("click", (event) => {
    const remove = event.target.closest("button[data-remove-answer]");
    if (remove) {
      removeFromAnswer(remove.dataset.removeAnswer);
      return;
    }
    const move = event.target.closest("button[data-move]");
    if (move) moveAnswer(move.dataset.id, move.dataset.move);
  });
  $("shuffleLevel").addEventListener("click", resetCurrentLevel);
  $("clearAnswer").addEventListener("click", clearAnswer);
  $("checkAnswer").addEventListener("click", checkAnswer);
  $("tryAgain").addEventListener("click", resetCurrentLevel);
  $("nextLevel").addEventListener("click", () => {
    if (state.level < levels.length - 1) startLevel(state.level + 1);
  });
}

bind();
startLevel(0);


const arMotionPrompts = [
  "ยืดแขนแตะการ์ดใบแรก",
  "ก้าวหนึ่งก้าวแล้วหยิบการ์ดถัดไป",
  "ชูมือสูงก่อนวางลงช่อง",
  "เอียงตัวนิดหนึ่งแล้วลากให้ตรงลำดับ",
  "จับคู่กับเพื่อนแล้วช่วยกันเรียง"
];

const arState = {
  level: 0,
  items: [],
  slots: [],
  scores: Array(levels.length).fill(null),
  unlocked: 0,
  stream: null,
  drag: null,
  justDragged: false,
  picked: false,
  autoCheckTimer: 0,
  autoAdvanceTimer: 0
};

const arHand = {
  enabled: false,
  raf: 0,
  previousFrame: null,
  cursor: { x: 50, y: 50, seen: false },
  targetKey: "",
  targetStarted: 0,
  targetElement: null,
  selectedId: null,
  holdMs: 760,
  lastFrame: 0,
  landmarker: null,
  modelPromise: null,
  mode: "idle",
  pinchDown: false,
  pinchWasDown: false,
  pinchDistance: 1,
  lastLandmarks: null
};

function arCompletedLevels() {
  return levels.reduce((count, level, index) => count + (arState.scores[index] === level.lines.length ? 1 : 0), 0);
}

function arMakeItems(lines) {
  return lines.map((text, index) => ({
    id: "ar-" + arState.level + "-" + index + "-" + Math.random().toString(36).slice(2),
    text,
    order: index,
    x: 50,
    y: 42,
    tilt: 0,
    placed: false
  }));
}

function arScatterItems(items) {
  const spots = [
    [18, 28], [45, 24], [72, 30], [27, 45], [58, 44], [82, 48], [18, 62], [48, 62], [74, 64]
  ];
  const shuffledSpots = shuffle(spots.map((spot) => ({ x: spot[0], y: spot[1] })));
  items.forEach((item, index) => {
    const spot = shuffledSpots[index % shuffledSpots.length];
    item.x = Math.max(10, Math.min(90, spot.x + (Math.random() * 8 - 4)));
    item.y = Math.max(16, Math.min(70, spot.y + (Math.random() * 7 - 3.5)));
    item.tilt = Math.round(Math.random() * 12 - 6);
    item.placed = false;
  });
}

function startArLevel(levelIndex, keepScore) {
  arState.level = Math.max(0, Math.min(levels.length - 1, levelIndex));
  arState.items = shuffle(arMakeItems(levels[arState.level].lines));
  arScatterItems(arState.items);
  arState.slots = Array(levels[arState.level].lines.length).fill(null);
  arState.picked = false;
  arHand.selectedId = null;
  clearArAutoFlow();
  resetArHandTarget();
  if (!keepScore) hideArResult();
  renderAr();
}

function renderAr() {
  const level = levels[arState.level];
  const answerCount = arState.slots.filter(Boolean).length;
  $("arLevelEyebrow").textContent = "Level " + (arState.level + 1);
  $("arLevelTitle").textContent = level.title;
  $("arLevelProgress").textContent = answerCount + "/" + level.lines.length;
  $("arTotalStars").textContent = arState.scores.reduce((sum, score) => sum + (score || 0), 0);
  $("arMotionPrompt").textContent = arMotionPrompts[(answerCount + arState.level) % arMotionPrompts.length];
  renderArLevelTabs();
  renderArCards();
  renderArSlots();
  $("arArena").classList.toggle("has-picked", arState.picked || answerCount > 0);
}

function renderArLevelTabs() {
  $("arLevelTabs").innerHTML = levels.map((level, index) => {
    const active = index === arState.level ? " active" : "";
    const locked = index > arState.unlocked ? " locked" : "";
    const score = arState.scores[index];
    const label = score === null ? "" : '<span>' + score + '/' + level.lines.length + '</span>';
    return '<button class="level-tab' + active + locked + '" type="button" data-ar-level="' + index + '" ' + (index > arState.unlocked ? 'disabled' : '') + '><strong>' + toThaiNumber(index + 1) + '</strong>' + label + '</button>';
  }).join("");
}

function renderArCards() {
  $("arCardLayer").innerHTML = arState.items.filter((item) => !item.placed).map((item) => {
    const selected = arHand.selectedId === item.id ? " hand-selected" : "";
    return '<button class="ar-card fly-in' + selected + '" type="button" data-ar-id="' + item.id + '" style="--x:' + item.x + '%; --y:' + item.y + '%; --tilt:' + item.tilt + 'deg">' + escapeHtml(item.text) + '</button>';
  }).join("");
}

function renderArSlots() {
  $("arDropSlots").innerHTML = arState.slots.map((itemId, index) => {
    const item = arState.items.find((entry) => entry.id === itemId);
    if (!item) {
      return '<div class="ar-slot" data-ar-slot="' + index + '"><span class="ar-slot-number">' + toThaiNumber(index + 1) + '</span><p class="ar-slot-empty">วางตรงนี้</p></div>';
    }
    return '<div class="ar-slot filled" data-ar-slot="' + index + '"><span class="ar-slot-number">' + toThaiNumber(index + 1) + '</span><div class="ar-slot-card">' + escapeHtml(item.text) + '</div><button class="ar-slot-remove" type="button" data-ar-remove="' + index + '" aria-label="นำออก">×</button></div>';
  }).join("");
}

function arItemById(id) {
  return arState.items.find((item) => item.id === id);
}

function arRandomFreePosition(item) {
  item.x = 16 + Math.random() * 68;
  item.y = 22 + Math.random() * 44;
  item.tilt = Math.round(Math.random() * 12 - 6);
}

function placeArCard(id, slotIndex) {
  const item = arItemById(id);
  if (!item || slotIndex < 0 || slotIndex >= arState.slots.length) return;
  const currentSlot = arState.slots.indexOf(id);
  if (currentSlot >= 0) arState.slots[currentSlot] = null;
  const existingId = arState.slots[slotIndex];
  if (existingId && existingId !== id) {
    const existing = arItemById(existingId);
    if (existing) {
      existing.placed = false;
      arRandomFreePosition(existing);
    }
  }
  arState.slots[slotIndex] = id;
  item.placed = true;
  arState.picked = true;
  if (arHand.selectedId === id) arHand.selectedId = null;
  resetArHandTarget();
  hideArResult();
  renderAr();
  scheduleArAutoCheck();
}

function placeArCardInFirstSlot(id) {
  const slotIndex = arState.slots.findIndex((slot) => !slot);
  if (slotIndex >= 0) placeArCard(id, slotIndex);
}

function removeArCardFromSlot(slotIndex) {
  const itemId = arState.slots[slotIndex];
  const item = arItemById(itemId);
  arState.slots[slotIndex] = null;
  clearArAutoFlow();
  if (item) {
    item.placed = false;
    arRandomFreePosition(item);
  }
  hideArResult();
  renderAr();
}

function clearArAnswer() {
  clearArAutoFlow();
  arState.slots = Array(levels[arState.level].lines.length).fill(null);
  arState.items.forEach((item) => {
    item.placed = false;
  });
  arHand.selectedId = null;
  resetArHandTarget();
  hideArResult();
  renderAr();
}

function shuffleArLevel() {
  clearArAutoFlow();
  arState.slots = Array(levels[arState.level].lines.length).fill(null);
  arHand.selectedId = null;
  resetArHandTarget();
  arScatterItems(arState.items);
  hideArResult();
  renderAr();
}

function resetArCurrentLevel() {
  startArLevel(arState.level, true);
}

function clearArAutoFlow() {
  clearTimeout(arState.autoCheckTimer);
  clearTimeout(arState.autoAdvanceTimer);
  arState.autoCheckTimer = 0;
  arState.autoAdvanceTimer = 0;
}

function arAnswerIsComplete() {
  return arState.slots.length > 0 && arState.slots.every(Boolean);
}

function scheduleArAutoCheck() {
  clearTimeout(arState.autoCheckTimer);
  if (!arAnswerIsComplete()) return;
  arState.autoCheckTimer = setTimeout(() => {
    arState.autoCheckTimer = 0;
    if (arAnswerIsComplete()) checkArAnswer({ auto: true });
  }, 520);
}

function scheduleArAutoAdvance() {
  clearTimeout(arState.autoAdvanceTimer);
  if (arState.level >= levels.length - 1) return;
  arState.autoAdvanceTimer = setTimeout(() => {
    arState.autoAdvanceTimer = 0;
    const level = levels[arState.level];
    if (arState.scores[arState.level] === level.lines.length) startArLevel(arState.level + 1);
  }, 1350);
}

function arSlotIndexFromPoint(clientX, clientY) {
  let found = -1;
  document.querySelectorAll(".ar-slot").forEach((slot) => {
    const rect = slot.getBoundingClientRect();
    const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    slot.classList.toggle("is-hover", inside);
    if (inside) found = Number(slot.dataset.arSlot);
  });
  return found;
}

function clearArSlotHover() {
  document.querySelectorAll(".ar-slot.is-hover").forEach((slot) => slot.classList.remove("is-hover"));
}

function updateArDragPosition(event) {
  const item = arItemById(arState.drag.id);
  const card = arState.drag.card;
  const arena = $("arArena");
  const rect = arena.getBoundingClientRect();
  item.x = Math.max(7, Math.min(93, ((event.clientX - rect.left) / rect.width) * 100));
  item.y = Math.max(11, Math.min(88, ((event.clientY - rect.top) / rect.height) * 100));
  card.style.setProperty("--x", item.x + "%");
  card.style.setProperty("--y", item.y + "%");
}

function startArDrag(event) {
  const card = event.target.closest(".ar-card[data-ar-id]");
  if (!card) return;
  event.preventDefault();
  const item = arItemById(card.dataset.arId);
  if (!item) return;
  arState.drag = {
    id: item.id,
    card,
    startX: event.clientX,
    startY: event.clientY,
    moved: false
  };
  card.classList.add("dragging");
  card.setPointerCapture?.(event.pointerId);
}

function moveArDrag(event) {
  if (!arState.drag) return;
  const distance = Math.hypot(event.clientX - arState.drag.startX, event.clientY - arState.drag.startY);
  if (distance > 5) arState.drag.moved = true;
  updateArDragPosition(event);
  arSlotIndexFromPoint(event.clientX, event.clientY);
}

function finishArDrag(event) {
  if (!arState.drag) return;
  updateArDragPosition(event);
  const slotIndex = arSlotIndexFromPoint(event.clientX, event.clientY);
  const drag = arState.drag;
  drag.card.classList.remove("dragging");
  clearArSlotHover();
  arState.drag = null;
  arState.justDragged = drag.moved;
  setTimeout(() => {
    arState.justDragged = false;
  }, 0);
  if (slotIndex >= 0) {
    placeArCard(drag.id, slotIndex);
    return;
  }
  if (drag.moved) {
    hideArResult();
    renderAr();
  }
}

function checkArAnswer(options = {}) {
  clearTimeout(arState.autoCheckTimer);
  arState.autoCheckTimer = 0;
  const level = levels[arState.level];
  if (arState.slots.filter(Boolean).length !== level.lines.length) {
    showGameToast("ยังเรียงประโยคไม่ครบ");
    return;
  }
  let correct = 0;
  arState.slots.forEach((itemId, index) => {
    const item = arItemById(itemId);
    if (item && item.text === level.lines[index]) correct += 1;
  });
  const perfect = correct === level.lines.length;
  arState.scores[arState.level] = correct;
  if (perfect) arState.unlocked = Math.max(arState.unlocked, Math.min(levels.length - 1, arState.level + 1));
  showArResult(correct, level.lines.length, perfect);
  playArBurst(perfect);
  renderAr();
  if (perfect) {
    const arena = $("arArena");
    arena.classList.remove("ar-success");
    void arena.offsetWidth;
    arena.classList.add("ar-success");
    setTimeout(() => arena.classList.remove("ar-success"), 1100);
    if (options.auto) scheduleArAutoAdvance();
  }
}

function showArResult(correct, total, perfect) {
  const percent = Math.round((correct / total) * 100);
  $("arResultPercent").textContent = percent + "%";
  $("arResultText").textContent = perfect ? "ผ่านแล้ว ถูกครบทุกประโยค" : "ยังไม่ผ่าน ถูกต้อง " + correct + " จาก " + total + " ประโยค";
  const passMessage = arState.level >= levels.length - 1 ? "จบครบทุกเลเวลแล้ว" : "ปลดล็อกเลเวลถัดไปแล้ว";
  $("arResultLines").innerHTML = perfect
    ? '<div class="result-message ok"><strong>สุดยอด!</strong><p>' + passMessage + '</p></div>'
    : '<div class="result-message wrong"><strong>ลองขยับใหม่อีกครั้ง</strong><p>สลับการ์ดในช่องลำดับ แล้วกดยืนยันใหม่</p></div>';
  $("arNextLevel").disabled = !perfect || arState.level >= levels.length - 1;
  $("arResultPanel").classList.remove("hidden");
  $("arResultPanel").classList.remove("result-pop");
  void $("arResultPanel").offsetWidth;
  $("arResultPanel").classList.add("result-pop");
}

function hideArResult() {
  $("arResultPanel").classList.add("hidden");
}

function playArBurst(perfect) {
  const burst = $("arBurst");
  burst.innerHTML = "";
  burst.classList.remove("show");
  const total = perfect ? 38 : 18;
  for (let i = 0; i < total; i += 1) {
    const piece = document.createElement("i");
    piece.style.setProperty("--x", (Math.random() * 300 - 150) + "px");
    piece.style.setProperty("--y", (Math.random() * -230 - 40) + "px");
    piece.style.setProperty("--r", (Math.random() * 360) + "deg");
    piece.style.setProperty("--delay", (Math.random() * .18) + "s");
    burst.appendChild(piece);
  }
  burst.classList.add("show");
  setTimeout(() => burst.classList.remove("show"), 1120);
}

async function ensureArCamera() {
  if (arState.stream) return true;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    $("arCameraStatus").textContent = "\u0e40\u0e1b\u0e34\u0e14\u0e01\u0e25\u0e49\u0e2d\u0e07\u0e44\u0e21\u0e48\u0e44\u0e14\u0e49";
    showGameToast("\u0e40\u0e1b\u0e34\u0e14\u0e01\u0e25\u0e49\u0e2d\u0e07\u0e44\u0e21\u0e48\u0e44\u0e14\u0e49");
    return false;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    arState.stream = stream;
    $("arVideo").srcObject = stream;
    await $("arVideo").play().catch(() => {});
    $("arArena").classList.add("camera-on");
    $("arStartCamera").textContent = "\u0e1b\u0e34\u0e14\u0e01\u0e25\u0e49\u0e2d\u0e07";
    $("arCameraStatus").textContent = "\u0e01\u0e25\u0e49\u0e2d\u0e07\u0e1e\u0e23\u0e49\u0e2d\u0e21\u0e41\u0e25\u0e49\u0e27";
    return true;
  } catch (error) {
    $("arCameraStatus").textContent = "\u0e40\u0e1b\u0e34\u0e14\u0e01\u0e25\u0e49\u0e2d\u0e07\u0e44\u0e21\u0e48\u0e44\u0e14\u0e49";
    showGameToast("\u0e40\u0e1b\u0e34\u0e14\u0e01\u0e25\u0e49\u0e2d\u0e07\u0e44\u0e21\u0e48\u0e44\u0e14\u0e49");
    return false;
  }
}

async function loadArHandLandmarker() {
  if (arHand.landmarker) return arHand.landmarker;
  if (!arHand.modelPromise) {
    arHand.modelPromise = (async () => {
      const vision = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18");
      const fileset = await vision.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm");
      const baseOptions = {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        delegate: "GPU"
      };
      try {
        return await vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions,
          runningMode: "VIDEO",
          numHands: 1
        });
      } catch (error) {
        return vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: baseOptions.modelAssetPath },
          runningMode: "VIDEO",
          numHands: 1
        });
      }
    })().catch((error) => {
      arHand.modelPromise = null;
      throw error;
    });
  }
  arHand.landmarker = await arHand.modelPromise;
  return arHand.landmarker;
}

async function toggleArCamera() {
  if (arState.stream) {
    stopArCamera();
    return;
  }
  const ready = await ensureArCamera();
  if (ready) showGameToast("\u0e40\u0e1b\u0e34\u0e14\u0e01\u0e25\u0e49\u0e2d\u0e07");
}

function stopArCamera() {
  stopArHandTracking(false);
  if (arState.stream) {
    arState.stream.getTracks().forEach((track) => track.stop());
  }
  arState.stream = null;
  $("arVideo").srcObject = null;
  $("arArena").classList.remove("camera-on");
  $("arStartCamera").textContent = "\u0e40\u0e1b\u0e34\u0e14\u0e01\u0e25\u0e49\u0e2d\u0e07";
  $("arCameraStatus").textContent = "\u0e1e\u0e23\u0e49\u0e2d\u0e21\u0e40\u0e25\u0e48\u0e19\u0e41\u0e1a\u0e1a AR";
}

function resetArHandTarget() {
  if (arHand.targetElement) arHand.targetElement.classList.remove("hand-target");
  arHand.targetKey = "";
  arHand.targetStarted = 0;
  arHand.targetElement = null;
  const meter = $("arHoldMeter");
  if (meter) meter.style.setProperty("--hold", "0deg");
}

function setArHandTarget(target) {
  const key = target ? (target.dataset.arSlot !== undefined ? "slot:" + target.dataset.arSlot : "card:" + target.dataset.arId) : "";
  if (key === arHand.targetKey) return;
  resetArHandTarget();
  arHand.targetKey = key;
  arHand.targetElement = target || null;
  if (target) target.classList.add("hand-target");
}

function setArHandStatus(text) {
  const status = $("arHandStatus");
  if (status) status.textContent = text;
}

function setArHandButton(active, loading) {
  const button = $("arStartHandTracking");
  if (!button) return;
  button.textContent = loading ? "\u0e01\u0e33\u0e25\u0e31\u0e07\u0e42\u0e2b\u0e25\u0e14\u0e21\u0e37\u0e2d" : (active ? "\u0e2b\u0e22\u0e38\u0e14\u0e08\u0e31\u0e1a\u0e21\u0e37\u0e2d" : "\u0e08\u0e31\u0e1a\u0e21\u0e37\u0e2d\u0e08\u0e32\u0e01\u0e01\u0e25\u0e49\u0e2d\u0e07");
  button.classList.toggle("active", active);
  button.classList.toggle("loading", !!loading);
}

async function toggleArHandTracking() {
  if (arHand.enabled) {
    stopArHandTracking(true);
    return;
  }
  const ready = await ensureArCamera();
  if (!ready) return;
  setArHandButton(false, true);
  setArHandStatus("\u0e01\u0e33\u0e25\u0e31\u0e07\u0e42\u0e2b\u0e25\u0e14\u0e42\u0e04\u0e23\u0e07\u0e01\u0e23\u0e30\u0e14\u0e39\u0e01\u0e21\u0e37\u0e2d...");
  try {
    await loadArHandLandmarker();
    arHand.mode = "skeleton";
    setArHandStatus("\u0e08\u0e35\u0e1a\u0e19\u0e34\u0e49\u0e27\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e2b\u0e22\u0e34\u0e1a \u0e1b\u0e25\u0e48\u0e2d\u0e22\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e27\u0e32\u0e07");
  } catch (error) {
    arHand.mode = "fallback";
    setArHandStatus("\u0e43\u0e0a\u0e49\u0e42\u0e2b\u0e21\u0e14\u0e2a\u0e33\u0e23\u0e2d\u0e07");
    showGameToast("\u0e43\u0e0a\u0e49\u0e42\u0e2b\u0e21\u0e14\u0e2a\u0e33\u0e23\u0e2d\u0e07");
  }
  arHand.enabled = true;
  arHand.previousFrame = null;
  arHand.lastFrame = 0;
  arHand.cursor = { x: 50, y: 50, seen: false };
  arHand.selectedId = null;
  arHand.pinchDown = false;
  arHand.pinchWasDown = false;
  resetArHandTarget();
  clearArSkeleton();
  $("arArena").classList.add("hand-tracking");
  $("arHandCursor").classList.remove("lost");
  setArHandButton(true, false);
  showGameToast(arHand.mode === "skeleton" ? "\u0e40\u0e23\u0e34\u0e48\u0e21\u0e08\u0e31\u0e1a\u0e42\u0e04\u0e23\u0e07\u0e01\u0e23\u0e30\u0e14\u0e39\u0e01\u0e21\u0e37\u0e2d\u0e41\u0e25\u0e49\u0e27" : "\u0e40\u0e23\u0e34\u0e48\u0e21\u0e08\u0e31\u0e1a\u0e21\u0e37\u0e2d\u0e41\u0e25\u0e49\u0e27");
  arHand.raf = requestAnimationFrame(trackArHand);
}

function stopArHandTracking(showToast) {
  if (arHand.raf) cancelAnimationFrame(arHand.raf);
  arHand.raf = 0;
  arHand.enabled = false;
  arHand.previousFrame = null;
  arHand.selectedId = null;
  arHand.pinchDown = false;
  arHand.pinchWasDown = false;
  resetArHandTarget();
  clearArSkeleton();
  const cursor = $("arHandCursor");
  if (cursor) cursor.className = "ar-hand-cursor lost";
  const arena = $("arArena");
  if (arena) arena.classList.remove("hand-tracking");
  setArHandButton(false, false);
  setArHandStatus("\u0e08\u0e35\u0e1a\u0e19\u0e34\u0e49\u0e27\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e2b\u0e22\u0e34\u0e1a \u0e1b\u0e25\u0e48\u0e2d\u0e22\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e27\u0e32\u0e07");
  renderAr();
  if (showToast) showGameToast("\u0e2b\u0e22\u0e38\u0e14\u0e08\u0e31\u0e1a\u0e21\u0e37\u0e2d\u0e41\u0e25\u0e49\u0e27");
}

function arPointFromCursor() {
  const arena = $("arArena");
  const rect = arena.getBoundingClientRect();
  return {
    clientX: rect.left + rect.width * (arHand.cursor.x / 100),
    clientY: rect.top + rect.height * (arHand.cursor.y / 100),
    rect
  };
}

function arSlotUnderHand() {
  const point = arPointFromCursor();
  let found = null;
  document.querySelectorAll(".ar-slot").forEach((slot) => {
    const rect = slot.getBoundingClientRect();
    const inside = point.clientX >= rect.left && point.clientX <= rect.right && point.clientY >= rect.top && point.clientY <= rect.bottom;
    if (inside) found = slot;
  });
  return found;
}

function arCardUnderHand() {
  const point = arPointFromCursor();
  const element = document.elementFromPoint(point.clientX, point.clientY);
  return element ? element.closest(".ar-card[data-ar-id]") : null;
}

function arElementUnderHand() {
  if (arHand.selectedId) return arSlotUnderHand();
  return arCardUnderHand();
}

function detectArHandFromFrame(context, width, height) {
  const frame = context.getImageData(0, 0, width, height);
  const data = frame.data;
  const previous = arHand.previousFrame;
  let weightSum = 0;
  let xSum = 0;
  let ySum = 0;
  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const index = (y * width + x) * 4;
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const max = Math.max(red, green, blue);
      const min = Math.min(red, green, blue);
      const brightness = (red + green + blue) / 3;
      const saturation = max === 0 ? 0 : (max - min) / max;
      const skinLike = red > 88 && green > 34 && blue > 18 && red > green * 1.06 && red > blue * 1.18 && saturation > .16 && brightness > 48 && brightness < 238;
      let motion = 0;
      if (previous) {
        motion = Math.abs(red - previous[index]) + Math.abs(green - previous[index + 1]) + Math.abs(blue - previous[index + 2]);
      }
      const moving = previous && motion > 58 && brightness > 42;
      if (!skinLike && !moving) continue;
      const weight = (skinLike ? 2.4 : 1) + Math.min(motion / 90, 2.2);
      weightSum += weight;
      xSum += x * weight;
      ySum += y * weight;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }
  arHand.previousFrame = new Uint8ClampedArray(data);
  const boxArea = Math.max(1, (maxX - minX) * (maxY - minY));
  const confident = weightSum > 170 && boxArea > 120;
  if (!confident) return { seen: false };
  return {
    seen: true,
    x: xSum / weightSum / width,
    y: ySum / weightSum / height,
    confidence: Math.min(1, weightSum / 900)
  };
}

function updateArHandCursor(sample) {
  const cursor = $("arHandCursor");
  if (!sample.seen) {
    arHand.cursor.seen = false;
    cursor.classList.add("lost");
    cursor.classList.remove("holding", "pinching");
    resetArHandTarget();
    setArHandStatus(arHand.mode === "skeleton" ? "\u0e22\u0e31\u0e07\u0e44\u0e21\u0e48\u0e40\u0e2b\u0e47\u0e19\u0e21\u0e37\u0e2d" : (arHand.selectedId ? "\u0e04\u0e49\u0e32\u0e07\u0e21\u0e37\u0e2d\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e27\u0e32\u0e07" : "\u0e22\u0e31\u0e07\u0e44\u0e21\u0e48\u0e40\u0e2b\u0e47\u0e19\u0e21\u0e37\u0e2d"));
    return false;
  }
  const nextX = Math.max(4, Math.min(96, (1 - sample.x) * 100));
  const nextY = Math.max(7, Math.min(88, sample.y * 100));
  const smooth = arHand.cursor.seen ? .34 : 1;
  arHand.cursor.x += (nextX - arHand.cursor.x) * smooth;
  arHand.cursor.y += (nextY - arHand.cursor.y) * smooth;
  arHand.cursor.seen = true;
  cursor.style.setProperty("--hand-x", arHand.cursor.x + "%");
  cursor.style.setProperty("--hand-y", arHand.cursor.y + "%");
  cursor.classList.remove("lost");
  cursor.classList.toggle("skeleton", arHand.mode === "skeleton");
  cursor.classList.toggle("fallback", arHand.mode !== "skeleton");
  cursor.classList.toggle("pinching", !!sample.pinching);
  return true;
}

function updateArSelectedCard() {
  if (!arHand.selectedId) return;
  const item = arItemById(arHand.selectedId);
  if (!item || item.placed) return;
  item.x = arHand.cursor.x;
  item.y = arHand.cursor.y;
  const card = document.querySelector('[data-ar-id="' + arHand.selectedId + '"]');
  if (!card) return;
  card.style.setProperty("--x", item.x + "%");
  card.style.setProperty("--y", item.y + "%");
  card.classList.add("hand-selected");
}

function selectArCardByHand(id) {
  const item = arItemById(id);
  if (!item || item.placed) return;
  arHand.selectedId = id;
  arState.picked = true;
  resetArHandTarget();
  setArHandStatus(arHand.mode === "skeleton" ? "\u0e2b\u0e22\u0e34\u0e1a\u0e41\u0e25\u0e49\u0e27" : "\u0e2b\u0e22\u0e34\u0e1a\u0e41\u0e25\u0e49\u0e27");
  renderAr();
}

function releaseArSelectedCard() {
  const item = arItemById(arHand.selectedId);
  if (item && !item.placed) {
    item.x = arHand.cursor.x;
    item.y = arHand.cursor.y;
  }
  arHand.selectedId = null;
  resetArHandTarget();
  setArHandStatus("\u0e08\u0e35\u0e1a\u0e19\u0e34\u0e49\u0e27\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e2b\u0e22\u0e34\u0e1a \u0e1b\u0e25\u0e48\u0e2d\u0e22\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e27\u0e32\u0e07");
  renderAr();
}

function updateArPinchGesture(pinching) {
  const target = arElementUnderHand();
  setArHandTarget(target);
  if (pinching && !arHand.pinchWasDown) {
    if (!arHand.selectedId && target?.dataset?.arId) {
      selectArCardByHand(target.dataset.arId);
    }
  }
  if (!pinching && arHand.pinchWasDown) {
    if (arHand.selectedId) {
      const slot = arSlotUnderHand();
      if (slot) {
        placeArCard(arHand.selectedId, Number(slot.dataset.arSlot));
        setArHandStatus("\u0e27\u0e32\u0e07\u0e41\u0e25\u0e49\u0e27");
      } else {
        releaseArSelectedCard();
      }
    }
  }
  arHand.pinchWasDown = pinching;
  if (!arHand.selectedId && !pinching) {
    setArHandStatus(target ? "\u0e08\u0e35\u0e1a\u0e19\u0e34\u0e49\u0e27\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e2b\u0e22\u0e34\u0e1a\u0e01\u0e32\u0e23\u0e4c\u0e14\u0e19\u0e35\u0e49" : "\u0e08\u0e35\u0e1a\u0e19\u0e34\u0e49\u0e27\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e2b\u0e22\u0e34\u0e1a \u0e1b\u0e25\u0e48\u0e2d\u0e22\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e27\u0e32\u0e07");
  }
}

function updateArHandHold(now) {
  const target = arElementUnderHand();
  const targetKey = target ? (arHand.selectedId ? "slot:" + target.dataset.arSlot : "card:" + target.dataset.arId) : "";
  if (targetKey !== arHand.targetKey) {
    resetArHandTarget();
    arHand.targetKey = targetKey;
    arHand.targetStarted = targetKey ? now : 0;
    arHand.targetElement = target;
    if (target) target.classList.add("hand-target");
  }
  const cursor = $("arHandCursor");
  const meter = $("arHoldMeter");
  if (!targetKey) {
    cursor.classList.remove("holding");
    if (meter) meter.style.setProperty("--hold", "0deg");
    setArHandStatus(arHand.selectedId ? "\u0e04\u0e49\u0e32\u0e07\u0e21\u0e37\u0e2d\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e27\u0e32\u0e07" : "\u0e04\u0e49\u0e32\u0e07\u0e21\u0e37\u0e2d\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e2b\u0e22\u0e34\u0e1a");
    return;
  }
  const progress = Math.min(1, (now - arHand.targetStarted) / arHand.holdMs);
  cursor.classList.add("holding");
  if (meter) meter.style.setProperty("--hold", Math.round(progress * 360) + "deg");
  setArHandStatus(arHand.selectedId ? "\u0e04\u0e49\u0e32\u0e07\u0e21\u0e37\u0e2d\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e27\u0e32\u0e07" : "\u0e04\u0e49\u0e32\u0e07\u0e21\u0e37\u0e2d\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e2b\u0e22\u0e34\u0e1a");
  if (progress < 1) return;
  if (arHand.selectedId) {
    placeArCard(arHand.selectedId, Number(target.dataset.arSlot));
    setArHandStatus("\u0e27\u0e32\u0e07\u0e41\u0e25\u0e49\u0e27");
  } else {
    selectArCardByHand(target.dataset.arId);
  }
}

function resizeArSkeletonCanvas() {
  const canvas = $("arSkeletonCanvas");
  const arena = $("arArena");
  if (!canvas || !arena) return null;
  const rect = arena.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * ratio));
  const height = Math.max(1, Math.round(rect.height * ratio));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  return { canvas, context: canvas.getContext("2d"), width, height, ratio };
}

function clearArSkeleton() {
  const canvas = $("arSkeletonCanvas");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
}

function drawArSkeleton(landmarks, pinching) {
  const surface = resizeArSkeletonCanvas();
  if (!surface) return;
  const { context, width, height, ratio } = surface;
  const connections = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
  const point = (index) => ({ x: (1 - landmarks[index].x) * width, y: landmarks[index].y * height });
  context.clearRect(0, 0, width, height);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = 5 * ratio;
  context.strokeStyle = pinching ? "rgba(255, 211, 95, .96)" : "rgba(80, 201, 145, .86)";
  connections.forEach(([a, b]) => {
    const start = point(a);
    const end = point(b);
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
  });
  landmarks.forEach((_, index) => {
    const p = point(index);
    const isControl = index === 4 || index === 8;
    context.beginPath();
    context.fillStyle = isControl ? (pinching ? "#ffd35f" : "#ffffff") : "rgba(255,255,255,.86)";
    context.strokeStyle = isControl ? "rgba(34, 111, 85, .95)" : "rgba(34, 111, 85, .62)";
    context.lineWidth = isControl ? 3 * ratio : 2 * ratio;
    context.arc(p.x, p.y, (isControl ? 8 : 5) * ratio, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  });
}

function trackArHandSkeleton(now) {
  const video = $("arVideo");
  if (!video.videoWidth || !video.videoHeight || !arHand.landmarker) return;
  const result = arHand.landmarker.detectForVideo(video, now);
  const landmarks = result.landmarks && result.landmarks[0];
  if (!landmarks) {
    clearArSkeleton();
    updateArHandCursor({ seen: false });
    arHand.pinchWasDown = false;
    return;
  }
  const indexTip = landmarks[8];
  const thumbTip = landmarks[4];
  const pinchDistance = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
  const pinching = arHand.pinchWasDown ? pinchDistance < .086 : pinchDistance < .058;
  arHand.pinchDown = pinching;
  arHand.pinchDistance = pinchDistance;
  arHand.lastLandmarks = landmarks;
  drawArSkeleton(landmarks, pinching);
  if (!updateArHandCursor({ seen: true, x: indexTip.x, y: indexTip.y, pinching })) return;
  updateArSelectedCard();
  updateArPinchGesture(pinching);
}

function trackArHandFallback(now) {
  if (now - arHand.lastFrame < 54) return;
  arHand.lastFrame = now;
  const video = $("arVideo");
  if (!video.videoWidth || !video.videoHeight) return;
  const canvas = $("arVisionCanvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  const sample = detectArHandFromFrame(context, canvas.width, canvas.height);
  if (!updateArHandCursor(sample)) return;
  updateArSelectedCard();
  updateArHandHold(now);
}

function trackArHand(now) {
  if (!arHand.enabled || !arState.stream) return;
  arHand.raf = requestAnimationFrame(trackArHand);
  if (arHand.mode === "skeleton") {
    trackArHandSkeleton(now);
  } else {
    trackArHandFallback(now);
  }
}

function switchGame(gameName) {
  const isAr = gameName === "ar";
  if (!isAr && arHand.enabled) stopArHandTracking(false);
  $("songSequenceGame").classList.toggle("hidden", isAr);
  $("songSequenceGame").setAttribute("aria-hidden", String(isAr));
  $("arSequenceGame").classList.toggle("hidden", !isAr);
  $("arSequenceGame").setAttribute("aria-hidden", String(!isAr));
  document.querySelectorAll(".game-list-item[data-game]").forEach((button) => {
    const active = button.dataset.game === gameName;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
}

function bindGameSwitcher() {
  document.querySelectorAll(".game-list-item[data-game]").forEach((button) => {
    button.addEventListener("click", () => switchGame(button.dataset.game));
  });
}

function bindArGame() {
  $("arLevelTabs").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-ar-level]");
    if (!button || button.disabled) return;
    startArLevel(Number(button.dataset.arLevel));
  });
  $("arCardLayer").addEventListener("pointerdown", startArDrag);
  $("arCardLayer").addEventListener("click", (event) => {
    if (arState.justDragged) return;
    const card = event.target.closest(".ar-card[data-ar-id]");
    if (card) placeArCardInFirstSlot(card.dataset.arId);
  });
  window.addEventListener("pointermove", moveArDrag);
  window.addEventListener("pointerup", finishArDrag);
  $("arDropSlots").addEventListener("click", (event) => {
    const remove = event.target.closest("button[data-ar-remove]");
    if (remove) removeArCardFromSlot(Number(remove.dataset.arRemove));
  });
  $("arStartHandTracking").addEventListener("click", toggleArHandTracking);
  $("arStartCamera").addEventListener("click", toggleArCamera);
  $("arShuffleLevel").addEventListener("click", shuffleArLevel);
  $("arClearAnswer").addEventListener("click", clearArAnswer);
  $("arCheckAnswer").addEventListener("click", checkArAnswer);
  $("arTryAgain").addEventListener("click", resetArCurrentLevel);
  $("arNextLevel").addEventListener("click", () => {
    if (arState.level < levels.length - 1) startArLevel(arState.level + 1);
  });
  window.addEventListener("beforeunload", stopArCamera);
}

bindGameSwitcher();
bindArGame();
startArLevel(0);
