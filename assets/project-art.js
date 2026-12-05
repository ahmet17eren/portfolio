const width = 480;
const height = 176;
const ink = "#172d47";
const outline = "#507498";
const muted = "#a9c0d9";
const pale = "#e5effa";
const blue = "#91c1fc";
const gold = "#f2cd89";
const mint = "#95dfd4";
const copper = "#efae8f";

function line(ctx, points, color, weight = 1.5, dashed = false) {
  ctx.beginPath();
  ctx.setLineDash(dashed ? [4, 5] : []);
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.stroke();
  ctx.setLineDash([]);
}

function circle(ctx, x, y, radius, fill, border) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function box(ctx, x, y, w, h, fill, border) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function label(ctx, text, x, y, color = muted, align = "left") {
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function pathPoint(points, progress) {
  const step = progress * (points.length - 1);
  const index = Math.min(Math.floor(step), points.length - 2);
  const fraction = step - index;
  const [x1, y1] = points[index];
  const [x2, y2] = points[index + 1];
  return [x1 + (x2 - x1) * fraction, y1 + (y2 - y1) * fraction];
}

function node(ctx, point, text, color = blue, radius = 17) {
  circle(ctx, ...point, radius, ink, color);
  label(ctx, text, ...point, pale, "center");
}

function pulse(ctx, point, color) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  circle(ctx, ...point, 11, color);
  ctx.restore();
  circle(ctx, ...point, 4.5, color);
}

function netradar(ctx, time) {
  const center = [120, 90];
  const angle = (time % 4) / 4 * 2 * Math.PI - Math.PI / 2;
  for (const radius of [21, 40, 61]) circle(ctx, ...center, radius, null, outline);
  line(ctx, [[53, 90], [187, 90]], outline, 1);
  line(ctx, [[120, 23], [120, 157]], outline, 1);
  ctx.beginPath();
  ctx.moveTo(...center);
  ctx.arc(...center, 61, angle - 0.65, angle);
  ctx.closePath();
  ctx.fillStyle = "#95dfd42e";
  ctx.fill();
  line(ctx, [center, [center[0] + Math.cos(angle) * 61, center[1] + Math.sin(angle) * 61]], mint, 2);
  for (const point of [[100, 51], [151, 77], [99, 122], [158, 112]]) {
    circle(ctx, ...point, 3.5, mint);
  }

  label(ctx, "EVENT QUEUE", 260, 41, pale);
  line(ctx, [[191, 90], [260, 90]], outline, 1.5, true);
  const slot = Math.floor(time * 1.5) % 4;
  for (let i = 0; i < 4; i++) {
    const x = 260 + 43 * i;
    box(ctx, x, 68, 32, 44, i === slot ? "#31546c" : ink, i === slot ? mint : outline);
    if (i <= slot) circle(ctx, x + 16, 90, 4, i === slot ? mint : blue);
  }
  pulse(ctx, pathPoint([[198, 90], [254, 90]], (time * 1.5) % 1), mint);
}

function chatlab(ctx, time) {
  label(ctx, "HISTORY", 80, 34, muted, "center");
  label(ctx, "RETRIEVAL", 240, 34, muted, "center");
  label(ctx, "LOCAL MODEL", 399, 34, muted, "center");
  line(ctx, [[118, 93], [363, 93]], outline, 2);
  for (const y of [69, 88, 107]) {
    box(ctx, 42, y, 75, 14, ink, y === 88 ? blue : outline);
    line(ctx, [[51, y + 7], [89, y + 7]], y === 88 ? blue : outline, 1);
  }
  box(ctx, 214, 67, 52, 52, "#284361", blue);
  circle(ctx, 236, 89, 8, null, pale);
  line(ctx, [[242, 95], [251, 104]], pale, 2);
  box(ctx, 367, 65, 64, 56, "#2c405c", gold);
  for (const [x, y] of [[385, 83], [412, 92], [389, 107]]) circle(ctx, x, y, 3, gold);
  line(ctx, [[385, 83], [412, 92], [389, 107]], gold, 1);
  const progress = (time % 3) / 3;
  const track = progress < 0.5 ? [[118, 93], [208, 93]] : [[271, 93], [362, 93]];
  pulse(ctx, pathPoint(track, (progress * 2) % 1), progress < 0.5 ? blue : gold);
}

function matrixnet(ctx, time) {
  const a = [61, 94], b = [171, 44], c = [171, 137], d = [289, 79], e = [410, 105];
  for (const edge of [[a, c], [c, d], [b, c], [b, e], [c, e]]) line(ctx, edge, outline);
  const route = [a, b, d, e];
  line(ctx, route, blue, 3);
  for (const [index, point] of [a, b, c, d, e].entries()) {
    node(ctx, point, "ABCDE"[index], index === 2 ? outline : blue, 15);
  }
  pulse(ctx, pathPoint(route, (time % 3.8) / 3.8), gold);
  line(ctx, [[297, 144], [319, 144]], blue, 2);
  label(ctx, "SELECTED ROUTE", 327, 144, pale);
}

function gigmatch(ctx, time) {
  const destination = [354, 89];
  for (const [index, y] of [41, 89, 137].entries()) {
    const first = index === 0;
    box(ctx, 40, y - 14, 164, 28, first ? "#2c4969" : ink, first ? blue : outline);
    label(ctx, String(index + 1), 53, y, first ? pale : muted);
    line(ctx, [[79, y], [176 - index * 20, y]], first ? blue : outline, 4);
  }
  const route = [[208, 41], [268, 41], [268, 89], destination];
  line(ctx, route, gold, 1.8);
  box(ctx, 355, 65, 91, 48, "#293d55", gold);
  label(ctx, "MATCH", 400, 89, gold, "center");
  pulse(ctx, pathPoint(route, (time % 2.8) / 2.8), gold);
}

function avl(ctx, time) {
  const skewed = [[74, 55], [113, 89], [149, 125]];
  const balanced = [[309, 116], [359, 61], [410, 116]];
  const progress = (time % 3.6) / 3.6;
  label(ctx, "BEFORE", 106, 23, muted, "center");
  label(ctx, "AFTER", 359, 23, muted, "center");
  line(ctx, skewed, outline, 2);
  line(ctx, [balanced[0], balanced[1], balanced[2]], blue, 2);
  line(ctx, [[178, 92], [279, 92]], outline, 1, true);
  line(ctx, [[269, 86], [279, 92], [269, 98]], outline, 1.5);
  for (const [index, text] of ["10", "20", "30"].entries()) {
    node(ctx, skewed[index], text, index === 1 ? gold : outline, 15);
    node(ctx, balanced[index], text, index === 1 ? gold : blue, 15);
  }
  pulse(ctx, pathPoint([[187, 92], [271, 92]], progress), gold);
}

function goldTrail(ctx, time) {
  const grid = { x: 34, y: 18, size: 28, gap: 2 };
  const sand = new Set(["1,3", "2,3", "3,3", "2,4", "3,4", "4,4", "5,1"]);
  const blocked = new Set(["3,0", "4,0", "4,1", "3,2", "6,4"]);
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 7; column++) {
      const cell = column + "," + row;
      const color = blocked.has(cell) ? "#314459" : sand.has(cell) ? "#705c4e" : "#2f535c";
      box(ctx, grid.x + column * grid.size, grid.y + row * grid.size, grid.size - grid.gap, grid.size - grid.gap, color);
    }
  }
  const jumps = [[0, 4], [2, 3], [4, 4], [6, 3], [5, 1]];
  const route = jumps.map(([x, y]) => [grid.x + x * grid.size + 13, grid.y + y * grid.size + 13]);
  line(ctx, route, gold, 1.7, true);
  for (const point of route) circle(ctx, ...point, 3.5, gold);
  pulse(ctx, pathPoint(route, (time % 4.6) / 4.6), gold);
  label(ctx, "TERRAIN", 280, 40, pale);
  for (const [index, [name, color]] of [["Grass", "#2f535c"], ["Sand", "#705c4e"], ["Blocked", "#314459"]].entries()) {
    const y = 61 + 24 * index;
    box(ctx, 280, y, 15, 13, color, outline);
    label(ctx, name, 306, y + 7);
  }
}

function brickBreaker(ctx, time) {
  const route = [[86, 75], [33, 111], [78, 141], [207, 54], [336, 141], [447, 67], [414, 44]];
  const ball = pathPoint(route, (time % 4.2) / 4.2);
  box(ctx, 27, 15, 426, 142, "#1a304b", outline);
  for (let row = 0; row < 2; row++) {
    for (let column = 0; column < 8; column++) {
      const x = 46 + column * 49;
      box(ctx, x, 26 + row * 15, 43, 10, row === 0 ? "#486a91" : "#766244");
    }
  }
  line(ctx, route, "#bbd1e8", 1.4, true);
  const paddle = Math.min(394, Math.max(34, ball[0] - 25));
  box(ctx, paddle, 147, 49, 6, blue);
  pulse(ctx, ball, gold);
}

function platformer(ctx, time) {
  const start = [65, 137];
  const end = [403, 137];
  const controlHeights = [16, 78];
  line(ctx, [[32, 145], [452, 145]], outline, 2);
  box(ctx, 46, 146, 91, 12, "#456282");
  box(ctx, 356, 146, 83, 12, "#456282");
  for (const [index, controlHeight] of controlHeights.entries()) {
    ctx.beginPath();
    ctx.moveTo(...start);
    ctx.quadraticCurveTo(234, controlHeight, ...end);
    ctx.strokeStyle = index === 0 ? gold : blue;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const pass = (time % 6) / 6;
  const stage = pass >= 0.5 ? 1 : 0;
  const step = (pass * 2) % 1;
  const y = start[1] + 2 * (1 - step) * step * (controlHeights[stage] - start[1]);
  pulse(ctx, [start[0] + (end[0] - start[0]) * step, y], stage === 0 ? gold : blue);
  label(ctx, "STAGE A", 57, 38, gold);
  label(ctx, "STAGE B", 355, 38, blue);
}

function knightsTour(ctx, time) {
  const moves = [[0, 0], [2, 1], [4, 0], [3, 2], [4, 4], [2, 3], [0, 4], [2, 3], [4, 4], [3, 2], [1, 3]];
  const points = moves.map(([x, y]) => [60 + x * 28, 33 + y * 28]);
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 5; column++) {
      box(ctx, 46 + column * 28, 19 + row * 28, 27, 27, (row + column) % 2 ? "#294967" : "#365a78");
    }
  }
  const progress = (time % 7) / 7;
  const position = progress * (points.length - 1);
  const step = Math.floor(position);
  const branch = [];
  for (const point of points.slice(0, step + 1)) {
    const last = branch.at(-2);
    if (last && last[0] === point[0] && last[1] === point[1]) branch.pop();
    else branch.push(point);
  }
  const backtracking = position >= 6 && position < 9;
  const color = backtracking ? copper : blue;
  line(ctx, branch, blue, 2, true);
  for (const point of branch) circle(ctx, ...point, 3.5, blue);
  pulse(ctx, pathPoint(points, progress), color);
  box(ctx, 226, 48, 179, 32, backtracking ? ink : "#2e4a69", backtracking ? outline : blue);
  box(ctx, 226, 95, 179, 32, backtracking ? "#574b4d" : ink, backtracking ? copper : outline);
  label(ctx, "VISIT SQUARE", 245, 64, backtracking ? muted : pale);
  label(ctx, "BACKTRACK", 245, 111, backtracking ? pale : muted);
}

const diagrams = {
  netradar, chatlab, matrixnet, gigmatch, avl, "gold-trail": goldTrail,
  "brick-breaker": brickBreaker, platformer, "knights-tour": knightsTour,
};
const initialTime = {
  netradar: 0.7, chatlab: 0.8, matrixnet: 1.6, gigmatch: 1.4, avl: 1.6,
  "gold-trail": 2.1, "brick-breaker": 1.1, platformer: 1.3, "knights-tour": 3.6,
};
const scenes = new Map();
const visible = new Set();
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let frameId;

for (const canvas of document.querySelectorAll("[data-project-art]")) {
  const ctx = canvas.getContext("2d");
  const project = canvas.dataset.projectArt;
  if (!ctx || !diagrams[project]) continue;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  scenes.set(canvas, (time) => {
    ctx.clearRect(0, 0, width, height);
    diagrams[project](ctx, time + initialTime[project]);
  });
  scenes.get(canvas)(0);
  canvas.closest(".project-art").classList.add("has-art");
}

function animate(time) {
  for (const canvas of visible) scenes.get(canvas)(time / 1000);
  frameId = window.requestAnimationFrame(animate);
}

function updatePlayback() {
  if (visible.size > 0 && !motion.matches) {
    if (frameId === undefined) frameId = window.requestAnimationFrame(animate);
  } else if (frameId !== undefined) {
    window.cancelAnimationFrame(frameId);
    frameId = undefined;
  }
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    updatePlayback();
  });
  for (const canvas of scenes.keys()) observer.observe(canvas);
  motion.addEventListener("change", updatePlayback);
}
