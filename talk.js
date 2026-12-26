// Dialogue + cutscene engine. Tap anywhere to advance. Each speaker has their own 8-bit voice pitch.
// New update includes cutscenes which are staged SHIFT px higher than gameplay so the dialogue box never covers the action.
// Step props: s speaker, t text, bg room|corridor|court, a actors, anim, rk, eq, loom, shake, fade.
// Actor: [sprite, x, y, flip, toX, seconds, scale, delay]  (toX..delay optional: the actor walks during the step)
var talk = {steps:[], i:0, c:0, lb:0, cb:null, a:[], rk:0, eq:0, at:0, s1:0, s2:0, fd:0, loom:0, bg:"room"};
var VOICE = {ADBHUT:300, NEEL:210, RAVINDRA:100, KRISHNA:360, PATTNAYAK:430};
var COL = {ADBHUT:"#8fb0ff", NEEL:"#8fe0a8", RAVINDRA:"#ff8a8a", KRISHNA:"#ffd27a", PATTNAYAK:"#d9a6ff"};
var SHIFT = 56;

function say(steps, cb) {
  talk.steps = steps; talk.i = 0; talk.c = 0; talk.lb = 0; talk.cb = cb; talk.at = 0; talk.s1 = talk.s2 = 0; talk.loom = 0;
  mode = "talk"; showPad(false); cur();
}

function cur() {
  var st = talk.steps[talk.i];
  if (st.a) talk.a = st.a;
  if (st.bg) { if (st.bg !== talk.bg) talk.fd = .7; talk.bg = st.bg; }
  if (st.fade && !st.fdd) { st.fdd = 1; talk.fd = .7; }
  if ("rk" in st) talk.rk = st.rk;
  if ("eq" in st) talk.eq = st.eq;
  if ("loom" in st) talk.loom = st.loom;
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
  // actors that were walking stay where they ended up
  talk.a = talk.a.map(function (a) { return a[4] !== undefined ? [a[0], a[4], a[2], a[3], undefined, undefined, a[6]] : a; });
  talk.i++; talk.c = 0; talk.lb = 0; talk.at = 0; talk.s1 = talk.s2 = 0;
  if (talk.i >= talk.steps.length) { var cb = talk.cb; talk.steps = []; talk.cb = null; if (cb) cb(); }
  else cur();
}

function talkUpd(dt) {
  if (!talk.steps.length) return;
  var st = cur(), n;
  talk.at += dt; talk.fd = Math.max(0, talk.fd - dt); SH = Math.max(0, SH - 40 * dt);
  talk.c = Math.min(st.t.length, talk.c + dt * 38); n = talk.c | 0;
  if (n > talk.lb) { if (st.t[n - 1] !== " ") blip(st.s); talk.lb = n; }
  PT.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.l -= dt; });
  PT = PT.filter(function (p) { return p.l > 0; });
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

function actorX(name) {
  var r = 0;
  talk.a.forEach(function (a) { if (a[0] === name) r = a[4] !== undefined ? a[4] : a[1]; });
  return r;
}

function flashScreen(al, col) { cx.globalAlpha = Math.max(0, Math.min(1, al)); cx.fillStyle = col; cx.fillRect(0, 0, W, H + SHIFT); cx.globalAlpha = 1; }

function bolts(x, yb, n, col) {
  cx.fillStyle = col;
  for (var i = 0; i < n; i++) {
    var px = x + (Math.random() - .5) * 50, py = yb - 70, k, nx;
    for (k = 0; k < 6; k++) { nx = px + (Math.random() - .5) * 20; cx.fillRect(Math.min(px, nx), py, Math.abs(nx - px) + 2, 12); px = nx; py += 12; }
  }
}

function flames(x, yb, t) {
  for (var i = 0; i < 16; i++) {
    var f = (t * 90 + i * 17) % 50;
    cx.fillStyle = i % 2 ? "#ff7a3a" : "#ffd24b";
    cx.fillRect(x - 14 + (i * 7) % 28 + Math.sin(f / 6 + i) * 4, yb - 6 - f, 4, 5);
  }
}

function dust(x, n) { for (var i = 0; i < n; i++) PT.push({x:x + (Math.random() - .5) * 60, y:278, vx:(Math.random() - .5) * 160, vy:-Math.random() * 60, l:.5, c:"#8a949c"}); }


function drawActor(a, st) {
  var k = a[0], x = a[1], y = a[2] || 254, fl = a[3], sc = a[6] || 1, dl = a[7] || 0, at = talk.at, mv = false, p;
  if (a[4] !== undefined) { p = Math.max(0, Math.min(1, (at - dl) / (a[5] || 1))); x = a[1] + (a[4] - a[1]) * p; mv = p > 0 && p < 1; }
  if (mv) y -= Math.abs(Math.sin(at * 14)) * 3;
  if (st.anim === "huff" && k === "neel") y -= Math.abs(Math.sin(at * 9)) * 2;
  if (st.anim === "flicker" && k === "adbhut") fl = ((at * 2) | 0) % 2;
  if (st.anim === "wake" && k === "adbhut" && at < 2.6) { wakeDraw(at); return; }
  if (st.anim === "kneel" && k === "krishna") { y += 7; cx.fillStyle = "#ffd27a"; cx.font = "bold 10px monospace"; cx.fillText("* *", x + 1 + Math.sin(at * 6) * 3, y - 6); }
  if (k === "zombie" || k === "stunned") {
    spr("chaatu", x, y, fl);
    cx.fillStyle = k === "zombie" ? "rgba(70,170,90,.5)" : "rgba(130,140,150,.6)"; cx.fillRect(x, y, 16, 26);
    return;
  }
  spr(k, x, y - 26 * (sc - 1), fl, sc);
  if (talk.eq && k === "adbhut") heldRacket([k, x, y, fl], "#ffe15a", 1);
  if (talk.eq > 1 && k === "neel") heldRacket([k, x, y, fl], "#ff7a3a", 0);
}

function wakeDraw(a) {
  var p = Math.max(0, Math.min(1, (a - 1.2) / .6)), w = Math.max(0, Math.min(1, (a - 1.9) / .7)), x = 340 - 140 * w, i;
  if (a < 1.2) { cx.fillStyle = "#aab6c0"; cx.font = "bold 12px monospace"; for (i = 0; i < 3; i++) cx.fillText("z", 300 + i * 10, 240 - i * 9 - ((a * 10) % 6)); }
  cx.save(); cx.translate(x + 8, 254 + 26 * p); cx.rotate(-Math.PI / 2 * (1 - p)); spr("adbhut", -8, -26, 0); cx.restore();
}

function heldRacket(a, col, spark) {
  var x = a[1] + (a[3] ? -6 : 14), y = a[2] + 8, i;
  cx.fillStyle = col; cx.fillRect(x, y + 8, 2, 12); cx.fillRect(x - 3, y, 8, 9);
  if (spark) { cx.fillStyle = "#fff"; for (i = 0; i < 3; i++) cx.fillRect(x - 6 + Math.random() * 16, y - 4 + Math.random() * 22, 2, 2); }
}
// A Chaatu fires, Adbhut swats it back with the lightning racket and zaps him.
function deflectDraw(a) {
  var ax = actorX("adbhut"), kx = 560, x = -9, i, tA = .5 + (kx - 12 - (ax + 14)) / 350, tR = tA + (kx - (ax + 14)) / 640;
  spr("chaatu", kx, 254, 1);
  if (a > .3 && a < .6) { cx.fillStyle = "#ffd24b"; cx.font = "bold 16px monospace"; cx.fillText("!", kx + 6, 246); }
  if (a >= .5 && a < tA) x = kx - 6 - (a - .5) * 350; else if (a >= tA && a < tR) x = ax + 14 + (a - tA) * 640;
  if (x > 0) { cx.fillStyle = a < tA ? "#ffd24b" : "#7df0a0"; cx.fillRect(x, 262, 7, 7); }
  if (a >= tA && a < tA + .3) {
    cx.fillStyle = "#ffe15a"; cx.fillRect(ax + 18, 242, 30, 6); cx.fillRect(ax + 36, 232, 6, 24);
    cx.fillStyle = "#fff"; for (i = 0; i < 8; i++) cx.fillRect(ax + 16 + Math.random() * 44, 230 + Math.random() * 36, 2, 2);
    flashScreen(a < tA + .12 ? .5 : 0, "#fff");
  }
  if (a >= tR && a < tR + .8) {
    cx.fillStyle = "rgba(130,140,150,.6)"; cx.fillRect(kx, 254, 16, 26);
    cx.fillStyle = "#8fb0ff"; for (i = 0; i < 8; i++) cx.fillRect(kx - 6 + Math.random() * 28, 248 + Math.random() * 34, 2, 2);
    cx.font = "bold 12px monospace"; cx.fillText("BZZT!", kx - 14, 244);
  }
  if (a >= tA && !talk.s1) { talk.s1 = 1; sfx("parry"); SH = 8; }
  if (a >= tR && !talk.s2) { talk.s2 = 1; sfx("hit"); }
}

function fxDraw(st) {
  var at = talk.at, i, x, y, g, p;
  switch (st.anim) {
  case "deflect": deflectDraw(at); break;
  case "flash": if (at < .5) flashScreen(.6 * (1 - at / .5), "#ffe15a"); break;
  case "flicker": flashScreen(Math.sin(at * 30) > .2 ? .55 : .08, "#05080c"); break;
  case "powerup":
    x = actorX("adbhut");
    if (at < .35) { p = at / .35; cx.fillStyle = "#ffe15a"; cx.fillRect(400 + (x + 16 - 400) * p, 236 + 26 * p, 4, 36 - 20 * p); cx.fillRect(394 + (x + 12 - 394) * p, 226 + 30 * p, 16, 12); }
    if (at > .3 && at < 1.5) bolts(x + 8, 280, 3, "#fff6a0");
    if (at > .3 && at < .5) flashScreen(.7 * (1 - (at - .3) / .2), "#fff6a0");
    if (at >= .3 && !talk.s1) { talk.s1 = 1; sfx("parry"); SH = 9; }
    break;
  case "firepick":
    x = actorX("neel");
    if (at < .4) { p = at / .4; cx.fillStyle = "#ff7a3a"; cx.fillRect(500 + (x + 16 - 500) * p, 236 + 26 * p, 4, 36 - 20 * p); cx.fillRect(494 + (x + 12 - 494) * p, 226 + 30 * p, 16, 12); }
    if (at > .35 && at < 2.2) flames(x + 8, 280, at);
    if (at >= .35 && !talk.s1) { talk.s1 = 1; sfx("fire"); SH = 5; }
    break;
  case "shootK":
    x = actorX("adbhut");
    if (at > .2 && at < .5) { cx.fillStyle = "#ffe15a"; cx.fillRect(x + 16, 242, 30, 6); cx.fillRect(x + 36, 232, 6, 24); }
    if (at > .3 && at < .9) { p = (at - .3) / .6; cx.fillStyle = "#ffd24b"; cx.fillRect(x + 30 + (424 - x - 30) * p, 262, 8, 8); }
    if (at >= .9 && at < 1.6) { cx.fillStyle = "#8fb0ff"; for (i = 0; i < 10; i++) cx.fillRect(430 + Math.random() * 90, 246 + Math.random() * 36, 2, 2); }
    if (at >= .3 && !talk.s2) { talk.s2 = 1; sfx("swing"); }
    if (at >= .9 && !talk.s1) { talk.s1 = 1; sfx("hit"); SH = 6; }
    break;
  case "aura":
    g = Math.min(1, at / 1.2); p = 1 + .5 * g;
    cx.globalAlpha = .5 * (.6 + Math.sin(at * 12) * .4); cx.fillStyle = "#ff3030";
    cx.fillRect(514 - 24 * g, 224 - 20 * g, 28 + 48 * g, 60 + 20 * g); cx.globalAlpha = 1;
    for (i = 0; i < 6; i++) { cx.fillStyle = "#ffb0a0"; cx.fillRect(528 + (i - 3) * 9, 280 - ((at * 120 + i * 23) % 80), 3, 12); }
    spr("krishna", 520 - 8 * (p - 1), 280 - 26 * p, 1, p);
    if (at < .15) flashScreen(.6, "#ff5050");
    if (!talk.s1) { talk.s1 = 1; sfx("smash"); SH = 10; }
    break;
  case "dissolve":
    p = Math.min(1, at / 1.5);
    cx.globalAlpha = 1 - p; spr("krishna", 430, 261 - 14 * p, 1); cx.globalAlpha = 1;
    for (i = 0; i < 12; i++) { cx.fillStyle = i % 2 ? "#ffd27a" : "#fff"; cx.fillRect(430 + (i * 7) % 18 + Math.sin(at * 6 + i) * 3, 276 - ((at * 70 + i * 19) % 70), 2, 2); }
    if (!talk.s1) { talk.s1 = 1; sfx("die"); }
    break;
  case "dropin":
    if (at < .55) y = -90 + 323 * (at / .55) * (at / .55); else if (at < .85) y = 233 - 16 * Math.sin(Math.PI * (at - .55) / .3); else y = 233;
    spr("ravindra", 470, y, 1, 1.8);
    if (at >= .55 && !talk.s1) { talk.s1 = 1; sfx("smash"); SH = 14; dust(486, 18); }
    break;
  case "zombies":
    cx.save(); cx.beginPath(); cx.rect(0, 0, W, 280); cx.clip();
    [230, 320, 400].forEach(function (zx, k) {
      var q = Math.max(0, Math.min(1, (at - k * .3) / .5)), zy = 280 - 26 * q;
      spr("chaatu", zx, zy, k > 1 ? 1 : 0); cx.fillStyle = "rgba(70,170,90,.5)"; cx.fillRect(zx, zy, 16, 26);
      if (q > 0 && q < .2) dust(zx + 8, 2);
    });
    cx.restore();
    if (!talk.s1 && at > .05) { talk.s1 = 1; sfx("hit"); SH = 6; }
    break;
  case "explode":
    if (at < 1.4) { spr("ravindra", 470 + (Math.random() - .5) * 8 * at, 233, 1, 1.8); if (((at * 12) | 0) % 2) flashScreen(.18, "#fff"); }
    if (at >= 1.4 && at < 1.7) flashScreen(1 - (at - 1.4) / .3, "#fff");
    if (at >= 1.4 && !talk.s1) {
      talk.s1 = 1; sfx("die"); SH = 16;
      for (i = 0; i < 40; i++) PT.push({x:486, y:256, vx:(Math.random() - .5) * 420, vy:-Math.random() * 380, l:1, c:i % 3 ? "#ffd24b" : "#ff5a5a"});
    }
    break;
  }
}

function talkDraw() {
  if (!talk.steps.length) return;
  var st = talk.steps[talk.i], i, bx;
  cx.fillStyle = "#1b2630"; cx.fillRect(0, 0, W, H);
  cx.save(); cx.translate(SH > 0 ? (Math.random() - .5) * SH : 0, -SHIFT + (SH > 0 ? (Math.random() - .5) * SH : 0));
  cx.fillStyle = "#2c3c46"; cx.fillRect(0, 280, W, 100);
  if (talk.bg === "room") {
    for (i = 0; i < 5; i++) {
      bx = 30 + i * 118;
      cx.fillStyle = "#5a4630"; cx.fillRect(bx, 226, 92, 54);
      cx.fillStyle = "#3d5a80"; cx.fillRect(bx + 4, 236, 84, 22);
      cx.fillStyle = "#e8eee2"; cx.fillRect(bx + 4, 228, 22, 10);
    }
    cx.fillStyle = "#8a2a2a"; cx.fillRect(594, 190, 36, 90);
    cx.fillStyle = "#e8eee2"; cx.font = "8px monospace"; cx.fillText("113", 600, 184);
  } else if (talk.bg === "court") {
    cx.fillStyle = "#16222b"; cx.fillRect(0, 40, W, 140);
    for (i = 0; i < 5; i++) { cx.fillStyle = i % 2 ? "#8a2a2a" : "#2a4a8a"; cx.fillRect(40 + i * 130, 20, 50, 70); }
    cx.fillStyle = "#e8eee2"; cx.fillRect(0, 281, W, 2); cx.fillRect(318, 262, 4, 19);
  } else {
    for (i = 0; i < 4; i++) {
      bx = 40 + i * 160;
      cx.fillStyle = "#f4a259"; cx.fillRect(bx, 50, 70, 80); cx.fillStyle = "#c8553d"; cx.fillRect(bx, 130, 70, 50);
      cx.fillStyle = "#1d2d38"; cx.fillRect(bx + 28, 50, 4, 130); cx.fillRect(bx, 88, 70, 3);
    }
  }
  if (talk.loom) {   // Veer looming over the corridor
    var pl = 1 + Math.sin(Date.now() / 300) * .03;
    cx.globalAlpha = .85; spr("ravindra", 470 - (pl - 1) * 100, -20, 1, 9 * pl); cx.globalAlpha = 1;
    cx.fillStyle = "rgba(5,8,12,.4)"; cx.fillRect(380, -40, 260, 340);
    cx.fillStyle = "#ffeb70"; cx.fillRect(470 + 2 * 18 + 4, -20 + 2 * 18 + 4, 10, 10); cx.fillRect(470 + 5 * 18 + 4, -20 + 2 * 18 + 4, 10, 10);
  }
  if (talk.rk) {
    cx.globalAlpha = .65 + Math.sin(Date.now() / 150) * .3;
    cx.fillStyle = talk.rk === 2 ? "#ff7a3a" : "#ffe15a"; bx = talk.rk === 2 ? 500 : 400;
    cx.fillRect(bx, 232, 4, 40); cx.fillRect(bx - 6, 222, 16, 14);
    cx.globalAlpha = 1;
  }
  talk.a.forEach(function (a) { drawActor(a, st); });
  fxDraw(st);
  PT.forEach(function (p) { cx.fillStyle = p.c; cx.fillRect(p.x, p.y, 3, 3); });
  cx.restore();
  boxDraw();
  if (talk.fd > 0) { cx.globalAlpha = Math.min(1, talk.fd / .7); cx.fillStyle = "#000"; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
}

function boxDraw() {
  if (!talk.steps.length) return;
  var st = talk.steps[talk.i], fk = FACE[st.s], tx = fk ? 70 : 22;
  cx.fillStyle = "rgba(10,14,18,.88)"; cx.fillRect(10, H - 86, W - 20, 78);
  cx.strokeStyle = "#e8eee2"; cx.strokeRect(10.5, H - 85.5, W - 21, 77);
  cx.font = '10px "Press Start 2P", monospace';
  if (fk) face(fk, 20, H - 80, 5);
  if (st.s) { cx.fillStyle = COL[st.s] || "#fff"; cx.fillText(st.s, tx, H - 68); }
  cx.fillStyle = st.s ? "#e8eee2" : "#aab6c0"; wrapDraw(st.t, talk.c | 0, tx, H - 50, W - tx - 22, 16);
  if (talk.c >= st.t.length && ((Date.now() / 400) | 0) % 2) cx.fillText("\u25BC", W - 34, H - 16);
}

