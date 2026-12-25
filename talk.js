// Dialogue + cutscene engine. Tap anywhere to advance. Each speaker has their own 8-bit voice pitch.
var talk = {steps:[], i:0, c:0, lb:0, cb:null, a:[], rk:0, eq:0, at:0, s1:0, s2:0, bg:"room"};
var VOICE = {ADBHUT:300, NEEL:210, RAVINDRA:100, KRISHNA:360, PATTNAYAK:430};
var COL = {ADBHUT:"#8fb0ff", NEEL:"#8fe0a8", RAVINDRA:"#ff8a8a", KRISHNA:"#ffd27a", PATTNAYAK:"#d9a6ff"};

function say(steps, cb) {
  talk.steps = steps; talk.i = 0; talk.c = 0; talk.lb = 0; talk.cb = cb; talk.at = 0; talk.s1 = talk.s2 = 0;
  mode = "talk"; showPad(false); cur();
}

function cur() {
  var st = talk.steps[talk.i];
  if (st.a) talk.a = st.a;
  if (st.bg) talk.bg = st.bg;
  if ("rk" in st) talk.rk = st.rk;
  if ("eq" in st) talk.eq = st.eq;
  if (st.shake && !st.shk) { st.shk = 1; SH = 10; }
  return st;
}

function blip(sp) {
  if (!audioCtx || !VOICE[sp]) return;
  try {
    var o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime;
    o.type = "square"; o.frequency.value = VOICE[sp] * (1 + Math.random() * .12);
    g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .05);
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + .06);
  } catch (e) {}
}

function advance() {
  if (!talk.steps.length) return;
  var st = talk.steps[talk.i];
  if (talk.c < st.t.length) { talk.c = st.t.length; return; }
  talk.i++; talk.c = 0; talk.lb = 0; talk.at = 0; talk.s1 = talk.s2 = 0;
  if (talk.i >= talk.steps.length) { var cb = talk.cb; talk.steps = []; talk.cb = null; if (cb) cb(); }
  else cur();
}

function talkUpd(dt) {
  if (!talk.steps.length) return;
  var st = cur(), n; talk.at += dt;
  talk.c = Math.min(st.t.length, talk.c + dt * 38); n = talk.c | 0;
  if (n > talk.lb) { if (st.t[n - 1] !== " ") blip(st.s); talk.lb = n; }
}

function wrapDraw(t, n, x, y, mw, lh) {
  var line = "", lines = [];
  t.split(" ").forEach(function (w) {
    var test = line ? line + " " + w : w;
    if (cx.measureText(test).width > mw && line) { lines.push(line); line = w; } else line = test;
  });
  lines.push(line);
  lines.forEach(function (l, i) { cx.fillText(l.slice(0, Math.max(0, n)), x, y + i * lh); n -= l.length + 1; });
}

function talkDraw() {
  if (!talk.steps.length) return;
  var st = talk.steps[talk.i], i;
  cx.fillStyle = "#1b2630"; cx.fillRect(0, 0, W, H);
  cx.fillStyle = "#2c3c46"; cx.fillRect(0, 280, W, 40);
  if (talk.bg === "room") {
    for (i = 0; i < 5; i++) {
      var bx = 30 + i * 118;
      cx.fillStyle = "#5a4630"; cx.fillRect(bx, 226, 92, 54);
      cx.fillStyle = "#3d5a80"; cx.fillRect(bx + 4, 236, 84, 22);
      cx.fillStyle = "#e8eee2"; cx.fillRect(bx + 4, 228, 22, 10);
    }
    cx.fillStyle = "#8a2a2a"; cx.fillRect(594, 190, 36, 90);
    cx.fillStyle = "#e8eee2"; cx.font = "8px monospace"; cx.fillText("113", 600, 184);
  } else {
    cx.fillStyle = "#1d2d38";
    for (i = 0; i < 4; i++) cx.fillRect(40 + i * 160, 50, 70, 130);
  }
  if (talk.rk) {
    cx.globalAlpha = .65 + Math.sin(Date.now() / 150) * .3;
    cx.fillStyle = talk.rk === 2 ? "#ff7a3a" : "#ffe15a";
    cx.fillRect(400, 232, 4, 40); cx.fillRect(394, 222, 16, 14);
    cx.globalAlpha = 1;
  }
  talk.a.forEach(function (a) {
    spr(a[0], a[1], a[2] || 254, a[3]);
    if (talk.eq && a[0] === "adbhut") heldRacket(a, "#ffe15a", 1);
    if (talk.eq > 1 && a[0] === "neel") heldRacket(a, "#ff7a3a", 0);
  });
  if (st.anim === "deflect") deflectDraw(talk.at);
  if (st.anim === "flash" && talk.at < .5) { cx.globalAlpha = .6 * (1 - talk.at / .5); cx.fillStyle = "#ffe15a"; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
  cx.fillStyle = "rgba(10,14,18,.88)"; cx.fillRect(10, H - 86, W - 20, 78);
  cx.strokeStyle = "#e8eee2"; cx.strokeRect(10.5, H - 85.5, W - 21, 77);
  cx.font = '10px "Press Start 2P", monospace';
  var fk = FACE[st.s], tx = fk ? 70 : 22;
  if (fk) face(fk, 20, H - 80, 5);
  if (st.s) { cx.fillStyle = COL[st.s] || "#fff"; cx.fillText(st.s, tx, H - 68); }
  cx.fillStyle = st.s ? "#e8eee2" : "#aab6c0";
  wrapDraw(st.t, talk.c | 0, tx, H - 50, W - tx - 22, 16);
  if (talk.c >= st.t.length && ((Date.now() / 400) | 0) % 2) cx.fillText("\u25BC", W - 34, H - 16);
}

function boxDraw() {
  if (!talk.steps.length) return;
  var st = talk.steps[talk.i], fk = FACE[st.s], tx = fk ? 70 : 22;
  cx.fillStyle = "rgba(10,14,18,.88)"; cx.fillRect(10, H - 86, W - 20, 78);
  cx.strokeStyle = "#e8eee2"; cx.strokeRect(10.5, H - 85.5, W - 21, 77);
  cx.font = '10px "Press Start 2P", monospace';
  if (fk) face(fk, 20, H - 80, 5);
  if (st.s) { cx.fillStyle = COL[st.s] || "#fff"; cx.fillText(st.s, tx, H - 68); }
  cx.fillStyle = "#e8eee2"; wrapDraw(st.t, talk.c | 0, tx, H - 50, W - tx - 22, 16);
  if (talk.c >= st.t.length && ((Date.now() / 400) | 0) % 2) cx.fillText("\u25BC", W - 34, H - 16);
}

function heldRacket(a, col, spark) {
  var x = a[1] + (a[3] ? -6 : 14), y = a[2] + 8, i;
  cx.fillStyle = col; cx.fillRect(x, y + 8, 2, 12); cx.fillRect(x - 3, y, 8, 9);
  if (spark) { cx.fillStyle = "#fff"; for (i = 0; i < 3; i++) cx.fillRect(x - 6 + Math.random() * 16, y - 4 + Math.random() * 22, 2, 2); }
}
// A Chaatu fires, Adbhut swats it back with the lightning racket and zaps him.
function deflectDraw(a) {
  var x = -9, i;
  spr("chaatu", 540, 254, 1);
  if (a > .3 && a < .6) { cx.fillStyle = "#ffd24b"; cx.font = "bold 16px monospace"; cx.fillText("!", 546, 246); }
  if (a >= .5 && a < 1.55) x = 535 - (a - .5) * 350; else if (a >= 1.55 && a < 2.15) x = 172 + (a - 1.55) * 620;
  if (x > 0) { cx.fillStyle = a < 1.55 ? "#ffd24b" : "#7df0a0"; cx.fillRect(x, 262, 7, 7); }
  if (a >= 1.5 && a < 1.8) {
    cx.fillStyle = "#ffe15a"; cx.fillRect(178, 242, 30, 6); cx.fillRect(196, 232, 6, 24);
    cx.fillStyle = "#fff"; for (i = 0; i < 8; i++) cx.fillRect(176 + Math.random() * 44, 230 + Math.random() * 36, 2, 2);
  }
  if (a >= 1.5 && a < 1.62) { cx.globalAlpha = .5; cx.fillStyle = "#fff"; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
  if (a >= 2.1 && a < 2.8) {
    cx.fillStyle = "rgba(130,140,150,.6)"; cx.fillRect(540, 254, 16, 26);
    cx.fillStyle = "#8fb0ff"; for (i = 0; i < 8; i++) cx.fillRect(534 + Math.random() * 28, 248 + Math.random() * 34, 2, 2);
    cx.font = "bold 12px monospace"; cx.fillText("BZZT!", 528, 244);
  }
  if (a >= 1.5 && !talk.s1) { talk.s1 = 1; sfx("parry"); }
  if (a >= 2.1 && !talk.s2) { talk.s2 = 1; sfx("hit"); }
}

