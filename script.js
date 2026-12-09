const ROWS = 18;
const COLS = 30;

const gridEl = document.getElementById("grid");
const algorithmSelect = document.getElementById("algorithmSelect");
const brushSelect = document.getElementById("brushSelect");
const speedSelect = document.getElementById("speedSelect");
const visualizeBtn = document.getElementById("visualizeBtn");
const clearPathBtn = document.getElementById("clearPathBtn");
const clearBoardBtn = document.getElementById("clearBoardBtn");
const visitedCountEl = document.getElementById("visitedCount");
const pathCountEl = document.getElementById("pathCount");
const statusTextEl = document.getElementById("statusText");

gridEl.style.setProperty("--cols", COLS);

let isMouseDown = false;
let isRunning = false;
let startPos = { r: 8, c: 5 };
let targetPos = { r: 8, c: 24 };
let cells = [];

function createGrid() {
  gridEl.innerHTML = "";
  cells = [];

  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      const div = document.createElement("div");
      div.className = "cell";
      div.dataset.r = r;
      div.dataset.c = c;

      div.addEventListener("mousedown", () => {
        if (isRunning) return;
        isMouseDown = true;
        applyBrush(r, c);
      });

      div.addEventListener("mouseenter", () => {
        if (isRunning || !isMouseDown) return;
        const mode = brushSelect.value;
        if (
          mode === "wall" ||
          mode === "erase" ||
          mode === "start" ||
          mode === "target"
        ) {
          applyBrush(r, c);
        }
      });

      gridEl.appendChild(div);
      row.push({ r, c, isWall: false, el: div });
    }
    cells.push(row);
  }

  renderSpecialNodes();
}

window.addEventListener("mouseup", () => {
  isMouseDown = false;
});

function renderSpecialNodes() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = cells[r][c];
      cell.el.classList.remove("start", "target", "wall");
      if (cell.isWall) cell.el.classList.add("wall");
    }
  }
  cells[startPos.r][startPos.c].isWall = false;
  cells[targetPos.r][targetPos.c].isWall = false;
  cells[startPos.r][startPos.c].el.classList.add("start");
  cells[targetPos.r][targetPos.c].el.classList.add("target");
}

function applyBrush(r, c) {
  const mode = brushSelect.value;
  const isStart = r === startPos.r && c === startPos.c;
  const isTarget = r === targetPos.r && c === targetPos.c;

  if (mode === "start" && !isTarget) {
    if (isStart) return;
    startPos = { r, c };
    cells[r][c].isWall = false;
    clearPathOnly();
    renderSpecialNodes();
    return;
  }

  if (mode === "target" && !isStart) {
    if (isTarget) return;
    targetPos = { r, c };
    cells[r][c].isWall = false;
    clearPathOnly();
    renderSpecialNodes();
    return;
  }

  if (isStart || isTarget) return;

  if (mode === "wall") {
    cells[r][c].isWall = true;
    cells[r][c].el.classList.remove("visited", "path");
    cells[r][c].el.classList.add("wall");
  } else if (mode === "erase") {
    cells[r][c].isWall = false;
    cells[r][c].el.classList.remove("wall");
  }
}

function clearPathOnly() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      cells[r][c].el.classList.remove("visited", "path");
    }
  }
  visitedCountEl.textContent = "0";
  pathCountEl.textContent = "0";
  statusTextEl.textContent = "Path cleared. Walls and start/target positions kept.";
}

function clearBoard() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      cells[r][c].isWall = false;
      cells[r][c].el.classList.remove("visited", "path", "wall");
    }
  }
  visitedCountEl.textContent = "0";
  pathCountEl.textContent = "0";
  renderSpecialNodes();
  statusTextEl.textContent = "Board reset.";
}

function getNeighbors(r, c) {
  const dirs = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ];
  const result = [];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !cells[nr][nc].isWall) {
      result.push({ r: nr, c: nc });
    }
  }
  return result;
}

function key(r, c) {
  return `${r},${c}`;
}

function reconstructPath(parentMap) {
  const path = [];
  let curr = key(targetPos.r, targetPos.c);
  const startKey = key(startPos.r, startPos.c);

  if (!parentMap.has(curr) && curr !== startKey) return path;

  while (curr && curr !== startKey) {
    const [r, c] = curr.split(",").map(Number);
    path.push({ r, c });
    curr = parentMap.get(curr);
  }
  return path.reverse();
}

function runBFS() {
  const queue = [{ r: startPos.r, c: startPos.c }];
  const visited = new Set([key(startPos.r, startPos.c)]);
  const parent = new Map();
  const order = [];

  while (queue.length > 0) {
    const curr = queue.shift();
    const currKey = key(curr.r, curr.c);
    if (!(curr.r === startPos.r && curr.c === startPos.c)) {
      order.push(curr);
    }
    if (curr.r === targetPos.r && curr.c === targetPos.c) {
      return { order, path: reconstructPath(parent) };
    }

    for (const next of getNeighbors(curr.r, curr.c)) {
      const nextKey = key(next.r, next.c);
      if (!visited.has(nextKey)) {
        visited.add(nextKey);
        parent.set(nextKey, currKey);
        queue.push(next);
      }
    }
  }

  return { order, path: [] };
}

function runDFS() {
  const stack = [{ r: startPos.r, c: startPos.c }];
  const visited = new Set();
  const parent = new Map();
  const order = [];

  while (stack.length > 0) {
    const curr = stack.pop();
    const currKey = key(curr.r, curr.c);
    if (visited.has(currKey)) continue;
    visited.add(currKey);

    if (!(curr.r === startPos.r && curr.c === startPos.c)) {
      order.push(curr);
    }
    if (curr.r === targetPos.r && curr.c === targetPos.c) {
      return { order, path: reconstructPath(parent) };
    }

    for (const next of getNeighbors(curr.r, curr.c)) {
      const nextKey = key(next.r, next.c);
      if (!visited.has(nextKey)) {
        if (!parent.has(nextKey)) parent.set(nextKey, currKey);
        stack.push(next);
      }
    }
  }

  return { order, path: [] };
}

function runDijkstra() {
  const dist = new Map();
  const parent = new Map();
  const visited = new Set();
  const order = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      dist.set(key(r, c), Infinity);
    }
  }

  const startKey = key(startPos.r, startPos.c);
  dist.set(startKey, 0);

  while (true) {
    let best = null;
    let bestDist = Infinity;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const k = key(r, c);
        if (!visited.has(k) && dist.get(k) < bestDist) {
          bestDist = dist.get(k);
          best = { r, c };
        }
      }
    }

    if (!best || bestDist === Infinity) break;

    const currKey = key(best.r, best.c);
    visited.add(currKey);

    if (!(best.r === startPos.r && best.c === startPos.c)) {
      order.push(best);
    }
    if (best.r === targetPos.r && best.c === targetPos.c) {
      return { order, path: reconstructPath(parent) };
    }

    for (const next of getNeighbors(best.r, best.c)) {
      const nextKey = key(next.r, next.c);
      if (visited.has(nextKey)) continue;
      const alt = bestDist + 1;
      if (alt < dist.get(nextKey)) {
        dist.set(nextKey, alt);
        parent.set(nextKey, currKey);
      }
    }
  }

  return { order, path: [] };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setControlsDisabled(disabled) {
  isRunning = disabled;
  visualizeBtn.disabled = disabled;
  clearPathBtn.disabled = disabled;
  clearBoardBtn.disabled = disabled;
  algorithmSelect.disabled = disabled;
  brushSelect.disabled = disabled;
}

async function handleVisualize() {
  clearPathOnly();
  setControlsDisabled(true);
  statusTextEl.textContent = "Running search...";

  const algo = algorithmSelect.value;
  let result;
  if (algo === "dfs") result = runDFS();
  else if (algo === "dijkstra") result = runDijkstra();
  else result = runBFS();

  const delay = Number(speedSelect.value);
  let visitedTotal = 0;

  for (const node of result.order) {
    if (
      (node.r === startPos.r && node.c === startPos.c) ||
      (node.r === targetPos.r && node.c === targetPos.c)
    ) {
      continue;
    }
    cells[node.r][node.c].el.classList.add("visited");
    visitedTotal++;
    visitedCountEl.textContent = String(visitedTotal);
    await sleep(delay);
  }

  if (result.path.length > 0) {
    for (const node of result.path) {
      if (node.r === targetPos.r && node.c === targetPos.c) continue;
      cells[node.r][node.c].el.classList.remove("visited");
      cells[node.r][node.c].el.classList.add("path");
      await sleep(Math.max(15, delay + 10));
    }
    pathCountEl.textContent = String(result.path.length);
    statusTextEl.textContent = `Path found! Visited ${visitedTotal} nodes with path length ${result.path.length}.`;
  } else {
    statusTextEl.textContent = `No path found after visiting ${visitedTotal} nodes.`;
  }

  setControlsDisabled(false);
}

visualizeBtn.addEventListener("click", handleVisualize);
clearPathBtn.addEventListener("click", clearPathOnly);
clearBoardBtn.addEventListener("click", clearBoard);

createGrid();