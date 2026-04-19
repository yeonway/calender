const monthLabel = document.getElementById("month");
const datesGrid = document.getElementById("dates");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const memoInput = document.getElementById("memoInput");
const selectedDateLabel = document.getElementById("selectedDateLabel");
const clearMemoBtn = document.getElementById("clearMemo");
const todayBtn = document.getElementById("todayBtn");
const memoStatus = document.getElementById("memoStatus");
const saveMemoBtn = document.getElementById("saveMemo");
const exportMemosBtn = document.getElementById("exportMemos");
const importMemosBtn = document.getElementById("importMemosBtn");
const importMemosInput = document.getElementById("importMemos");
const memoModal = document.getElementById("memoModal");
const closeMemoModalBtn = document.getElementById("closeMemoModal");

const storageKey = "memo-calendar-v1";
let memos = loadMemos();
let current = new Date();
let selectedDateKey = toDateKey(current);
let lastFocusedElement = null;

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fromDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatMonthLabel(date) {
  return `${date.getFullYear()}\uB144 ${date.getMonth() + 1}\uC6D4`;
}

function formatFullDate(date) {
  return `${date.getFullYear()}\uB144 ${date.getMonth() + 1}\uC6D4 ${date.getDate()}\uC77C`;
}

function loadMemos() {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    return {};
  }
}

function saveMemos() {
  localStorage.setItem(storageKey, JSON.stringify(memos));
}

function getPreviewText(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return "";
  }
  const firstLine = trimmed.split("\n")[0];
  return firstLine.length > 20 ? `${firstLine.slice(0, 20)}...` : firstLine;
}

function isToday(date) {
  const today = new Date();
  return (
    today.getFullYear() === date.getFullYear() &&
    today.getMonth() === date.getMonth() &&
    today.getDate() === date.getDate()
  );
}

function updateSelectedPreview() {
  const selectedButton = datesGrid.querySelector(
    `[data-date="${selectedDateKey}"]`
  );
  if (!selectedButton) {
    return;
  }

  const memoText = memos[selectedDateKey] || "";
  const preview = selectedButton.querySelector(".memo-preview");
  preview.textContent = getPreviewText(memoText);
  selectedButton.classList.toggle("has-memo", memoText.trim().length > 0);
  selectedButton.setAttribute(
    "aria-label",
    memoText.trim()
      ? `${formatFullDate(fromDateKey(selectedDateKey))}, 메모 있음`
      : formatFullDate(fromDateKey(selectedDateKey))
  );
}

function renderCalendar() {
  datesGrid.innerHTML = "";

  const year = current.getFullYear();
  const month = current.getMonth();

  monthLabel.textContent = formatMonthLabel(current);

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  let cellIndex = 0;

  for (let i = 0; i < firstDay; i += 1) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "date-cell empty";
    datesGrid.appendChild(emptyCell);
    cellIndex += 1;
  }

  for (let day = 1; day <= lastDate; day += 1) {
    const date = new Date(year, month, day);
    const dateKey = toDateKey(date);
    const memoText = memos[dateKey] || "";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "date-cell";
    button.dataset.date = dateKey;
    button.style.setProperty("--delay", `${cellIndex * 18}ms`);
    button.setAttribute(
      "aria-label",
      memoText.trim()
        ? `${formatFullDate(date)}, 메모 있음`
        : formatFullDate(date)
    );

    if (isToday(date)) {
      button.classList.add("today");
    }
    if (memoText.trim()) {
      button.classList.add("has-memo");
    }
    if (dateKey === selectedDateKey) {
      button.classList.add("selected");
    }

    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = day;

    const preview = document.createElement("span");
    preview.className = "memo-preview";
    preview.textContent = getPreviewText(memoText);

    button.append(number, preview);
    button.addEventListener("click", () => {
      selectDate(dateKey, false);
      openMemoModal();
    });

    datesGrid.appendChild(button);
    cellIndex += 1;
  }

  const totalCells = Math.ceil(cellIndex / 7) * 7;
  for (let i = cellIndex; i < totalCells; i += 1) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "date-cell empty";
    datesGrid.appendChild(emptyCell);
  }
}

function selectDate(dateKey, focusMemo) {
  selectedDateKey = dateKey;
  const date = fromDateKey(dateKey);
  selectedDateLabel.textContent = formatFullDate(date);
  memoInput.value = memos[dateKey] || "";

  datesGrid
    .querySelectorAll(".date-cell.selected")
    .forEach((cell) => cell.classList.remove("selected"));

  const selectedButton = datesGrid.querySelector(
    `[data-date="${selectedDateKey}"]`
  );
  if (selectedButton) {
    selectedButton.classList.add("selected");
  }

  if (focusMemo && memoModal.classList.contains("open")) {
    memoInput.focus();
  }
}

function setStatus(message) {
  memoStatus.textContent = message;
}

function openMemoModal() {
  lastFocusedElement = document.activeElement;
  memoModal.classList.add("open");
  memoModal.removeAttribute("aria-hidden");
  document.body.classList.add("modal-open");
  requestAnimationFrame(() => memoInput.focus());
}

function closeMemoModal() {
  memoModal.classList.remove("open");
  memoModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

function storeMemo(value) {
  if (value.trim()) {
    memos[selectedDateKey] = value;
  } else {
    delete memos[selectedDateKey];
  }

  saveMemos();
  updateSelectedPreview();
}

memoInput.addEventListener("input", () => {
  const value = memoInput.value;
  storeMemo(value);
  setStatus("자동 저장됨");
});

clearMemoBtn.addEventListener("click", () => {
  memoInput.value = "";
  storeMemo("");
  setStatus("메모가 지워졌어요");
});

todayBtn.addEventListener("click", () => {
  current = new Date();
  selectedDateKey = toDateKey(current);
  renderCalendar();
  selectDate(selectedDateKey, true);
});

function changeMonth(offset) {
  current = new Date(current.getFullYear(), current.getMonth() + offset, 1);
  selectedDateKey = toDateKey(current);
  renderCalendar();
  selectDate(selectedDateKey, false);
}

prevBtn.addEventListener("click", () => changeMonth(-1));
nextBtn.addEventListener("click", () => changeMonth(1));

closeMemoModalBtn.addEventListener("click", () => {
  closeMemoModal();
});

memoModal.addEventListener("click", (event) => {
  if (event.target === memoModal) {
    closeMemoModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && memoModal.classList.contains("open")) {
    closeMemoModal();
  }
});

saveMemoBtn.addEventListener("click", () => {
  storeMemo(memoInput.value);
  setStatus("수동 저장 완료");
});

exportMemosBtn.addEventListener("click", () => {
  const json = JSON.stringify(memos, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const a = document.createElement("a");
  a.href = url;
  a.download = `memo-calendar-backup-${timestamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
  setStatus("백업 파일을 내보냈어요");
});

importMemosBtn.addEventListener("click", () => {
  importMemosInput.click();
});

importMemosInput.addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Invalid format");
      }
      memos = parsed;
      saveMemos();
      renderCalendar();
      if (memos[selectedDateKey]) {
        memoInput.value = memos[selectedDateKey];
      } else {
        memoInput.value = "";
      }
      setStatus("백업을 불러왔어요");
    } catch (error) {
      setStatus("백업 파일을 읽을 수 없어요");
    } finally {
      importMemosInput.value = "";
    }
  };
  reader.readAsText(file, "utf-8");
});

renderCalendar();
selectDate(selectedDateKey, false);
