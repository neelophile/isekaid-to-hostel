var cv = document.getElementById("c"), cx = cv.getContext("2d");
var W = 640, H = 320, G = 900, LW = 2600;
cv.width = W; cv.height = H;

function fit() { var s = Math.min(innerWidth / W, innerHeight / H); cv.style.width = W * s + "px"; cv.style.height = H * s + "px"; }

addEventListener("resize", fit); fit();

// platforms: o = one-way (jump up through them)
var plats = [
  {x:0,y:280,w:780,h:40},{x:900,y:280,w:600,h:40},{x:1650,y:280,w:950,h:40},
  {x:1520,y:250,w:50,h:10,o:1},{x:1585,y:250,w:50,h:10,o:1},
  {x:300,y:220,w:90,h:10,o:1},{x:520,y:170,w:90,h:10,o:1},{x:760,y:220,w:110,h:10,o:1},
  {x:1100,y:200,w:100,h:10,o:1},{x:1400,y:160,w:100,h:10,o:1},{x:1700,y:220,w:110,h:10,o:1},{x:2000,y:190,w:120,h:10,o:1}
];

var K = {l:0, r:0}, jumpP = 0, swingP = 0, P, M, S, Hs, done = false, T = 0, sp = 0, fin = 0, chg = 0, rel = 0, D = [];
var cps = [{x:40},{x:700},{x:1440}], NX = 0, NY = 0;
var CAM = 0, SH = 0, PT = [], NC = 0, NF = 0, NQT = 0, NQS = "", NQL = 0, NQI = 0, TUTON = false, TM = null, EV = {jump:0, swing:0, smash:0, assist:0, drop:0, slice:0, smashHit:0};

function bind(id, fn, up) {
  var e = document.getElementById(id);
  function dn(ev) { ev.preventDefault(); e.classList.add("on"); fn(); }
  function ou(ev) { ev.preventDefault(); e.classList.remove("on"); if (up) up(); }
  e.addEventListener("pointerdown", dn);
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { e.addEventListener(n, ou); });
}

bind("l", function () { K.l = 1; }, function () { K.l = 0; });
bind("r", function () { K.r = 1; }, function () { K.r = 0; });
bind("j", function () { jumpP = 1; });
bind("s", function () { assist(); });
bind("t", function () { turbo(); });

var km = {ArrowLeft:"l", a:"l", ArrowRight:"r", d:"r"};
addEventListener("keydown", function (e) {
  if (km[e.key]) K[km[e.key]] = 1;
  if (e.repeat) return;
  if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { jumpP = 1; e.preventDefault(); }
  if (e.key === "j" || e.key === "x" || e.key === "z") chg = 1;
  if (e.key === "t") turbo();
});
addEventListener("keyup", function (e) { if (km[e.key]) K[km[e.key]] = 0; if ((e.key === "j" || e.key === "x" || e.key === "z") && chg) rel = 1; });
addEventListener("pointerdown", function (e) { onTap(e); });
var swp = -1;
// tap or click anywhere on the playfield = swing toward that spot (hold to charge a smash)
cv.addEventListener("pointerdown", function (e) {
  if (mode !== "play" || done) return;
  var r = cv.getBoundingClientRect();
  P.ax = (e.clientX - r.left) * W / r.width + CAM; P.ay = (e.clientY - r.top) * H / r.height; P.at = .6;
  chg = 1; swp = e.pointerId; P.gx0 = P.gx1 = e.clientX; P.gy0 = P.gy1 = e.clientY; e.preventDefault();
});
addEventListener("pointerup", function (e) { if (e.pointerId === swp) { swp = -1; if (chg) rel = 1; } });
addEventListener("pointercancel", function (e) { if (e.pointerId === swp) { swp = -1; chg = 0; P.ch = 0; } });
addEventListener("pointermove", function (e) { if (e.pointerId === swp) { P.gx1 = e.clientX; P.gy1 = e.clientY; } });

function mob(x, y, k) { k = k || "c"; var f = k === "f"; return {x:x, y:y, by:y, w:f ? 14 : 16, h:f ? 10 : 26, a:1, t:1 + Math.random() * 1.5, k:k, st:0, f:1, cl:0}; }

function reset() {
  P = {x:40, y:240, w:14, h:26, vx:0, vy:0, g:0, f:1, sw:0, cd:0, hp:3, inv:0, lob:0, msg:0, sid:0, ch:0, sm:false, pw:0, mt:"", ax:0, ay:0, at:0, gx0:0, gy0:0, gx1:0, gy1:0, kind:"shot", sdx:0, sdy:0, cp:cps[0]};
  M = [mob(600,254), mob(950,254,"s"), mob(1250,254), mob(1800,254), mob(2100,254,"s"), mob(555,144), mob(1130,174), mob(1430,134), mob(2030,164,"s"), mob(700,150,"f"), mob(1250,120,"f"), mob(1900,140,"f")];
  Hs = [{x:340,y:200},{x:795,y:200},{x:1730,y:200}].map(function (h) { return {x:h.x, y:h.y, w:10, h:10, a:1}; });
  S = []; D = []; done = false; sp = 0; fin = 0; chg = 0; rel = 0; NX = P.x - 20; NY = P.y; PT = []; NC = 0; SH = 0; TM = null; B = null; ARENA = "";
}

function hit(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

function move(o, dt) {
  o.x += o.vx * dt; if (o.x < 0) o.x = 0;
  plats.forEach(function (p) {
    if (p.o || !hit(o, p)) return;
    if (o.vx > 0) o.x = p.x - o.w; else if (o.vx < 0) o.x = p.x + p.w;
  });
  var pb = o.y + o.h; o.y += o.vy * dt; o.g = 0;
  plats.forEach(function (p) {
    if (!hit(o, p)) return;
    if (o.vy >= 0 && pb <= p.y + 1) { o.y = p.y - o.h; o.vy = 0; o.g = 1; }
    else if (!p.o && o.vy < 0) { o.y = p.y + p.h; o.vy = 0; }
  });
}

// stun, then finish. A shield blocks flat hits from the side it faces; hit it from behind, lob it, or smash it.
function drop(m) {
  var r = Math.random(), k = r < .3 ? "h" : r < .55 ? "p" : "";
  if (k) D.push({x:m.x + 2, y:m.y + m.h - 12, k:k});
}

function strike(m, s, force) {
  var ax = s ? s.x : P.x + P.w / 2, flat = s ? !s.grav : !P.lob;
  if (m.k === "s" && m.st <= 0 && !force && flat && !(s && (s.fire || s.ign)) && (ax < m.x + 8 ? -1 : 1) === m.f) { m.cl = .3; m.sc = (m.sc || 0) + 1; sfx("clink"); if (m.sc < 2) return false; m.sc = 0; }
  if (m.k === "f" || m.st > 0 || (s && s.tb)) { m.a = 0; drop(m); burst(m.x + 8, m.y + 12, "#ffd24b"); sfx("die"); SH = 6; } else { m.st = 5; burst(m.x + 8, m.y + 12, "#8fb0ff"); sfx("hit"); }
  return true;
}

var B = null, ARENA = "", BD = {krishna:{n:"KRISHNA", hp:8, sp:"krishna", sc:1.5, w:24, h:39}, ravindra:{n:"VEER RAVINDRA", hp:18, sp:"ravindra", sc:1.8, w:29, h:47}};

// Boss arena: flat court, fixed camera. Krishna: volley, one summon, then a slow dash at half health.
function startArena(k) {
  plats = [{x:0,y:280,w:640,h:40}]; LW = 640; cps = [{x:40}];
  reset(); M = []; Hs = []; D = []; TUTON = false;
  P.x = 60; P.y = 250; NX = 40; NY = 250;
  var bd = BD[k];
  B = {k:k, x:430, y:280 - bd.h, y0:280 - bd.h, w:bd.w, h:bd.h, hp:bd.hp, max:bd.hp, f:-1, act:"idle", t:1.6, fl:0, ih:0, sum:0, vx:0,
       sayt:0, say:"", ult:0, chain:"", exh:0, sl:0, fu:0, bad:0, ej:0, rn:0};
  Hs = k === "ravindra" ? [{x:190,y:262,w:10,h:10,a:1},{x:450,y:262,w:10,h:10,a:1}] : [];
  ARENA = k;
}

function hitBoss(d) {
  if (B.ih > 0) return;
  B.hp -= d * (B.act === "rest" ? 2 : 1); B.fl = .2; B.ih = .25; burst(B.x + 12, B.y + 18, "#ffd24b"); sfx("hit"); SH = 5;
}

function say2(t) { B.say = t; B.sayt = 1.2; blip("RAVINDRA"); }

// Veer's attack picker: volley, dash, Sawdhaan (stand still), slam; volunteers at 66% and 35%; ultimate at 30%
function pickV() {
  var hp = B.hp / B.max, r = Math.random();
  if (!B.ult && hp <= .3) { B.ult = 1; B.act = "roar"; B.t = 1.4; B.ih = 99; say2("SHER BACCHA, VEER HAI BHAI!"); sfx("smash"); return; }
  if (hp <= .66 && B.sum < 1) { B.sum = 1; B.act = "summon"; B.t = .8; say2("VOLUNTEERS CHAHIYE!"); return; }
  if (hp <= .35 && B.sum < 2) { B.sum = 2; B.act = "summon"; B.t = .8; say2("VOLUNTEERS CHAHIYE!"); return; }
  if (r < .3) { B.act = "volley"; B.t = .5; say2("HAIN JIIII???"); }
  else if (r < .55) { B.act = "tele"; B.t = .55; say2("VEER HAI BHAI!"); }
  else if (r < .78) { B.act = "saw"; B.t = 1.6; B.ej = EV.jump; B.bad = 0; say2("SAWDHAAN!"); }
  else { B.act = "slam"; B.t = .7; say2("AISE NI CHALEGA BHAI!"); }
}

function bossUpd(dt, hb) {
  if (!B) return;
  var kr = B.k === "krishna", hp = B.hp / B.max, i, a, n, xs;
  B.fl -= dt; B.ih -= dt; B.t -= dt; B.sayt -= dt;
  if (B.act !== "dash") B.f = P.x > B.x ? 1 : -1;
  if (B.act === "idle") {
    if (B.t <= 0) {
      if (!kr) pickV();
      else if (!B.sum && hp <= .7) { B.sum = 1; B.act = "summon"; B.t = .8; }
      else if (hp <= .5 && Math.random() < .5) { B.act = "tele"; B.t = .8; }
      else { B.act = "volley"; B.t = .6; }
    }
  } else if (B.act === "volley") {
    if (B.t <= 0) {
      n = kr ? 1 : hp > .66 ? 2 : 3;
      for (i = -n; i <= n; i++) {
        a = Math.atan2(P.y + 12 - (B.y + 14), P.x + 7 - (B.x + B.w / 2)) + i * (kr ? .22 : .17);
        S.push({x:B.x + B.w / 2, y:B.y + 14, w:7, h:7, vx:Math.cos(a) * (kr ? 170 : 215), vy:Math.sin(a) * (kr ? 170 : 215), e:1, life:5, grav:0});
      }
      sfx("swing"); B.act = "idle"; B.t = kr ? 1.7 : hp > .66 ? 1.3 : .9;
    }
  } else if (B.act === "summon") {
    if (B.t <= 0) {
      xs = kr ? [150, 480] : B.sum > 1 ? [150, 310, 480] : [150, 480];
      xs.forEach(function (x) { var m = mob(x, 254); if (!kr) m.z = 1; M.push(m); burst(x + 8, 260, "#b3262e"); });
      B.act = "idle"; B.t = 2;
    }
  } else if (B.act === "tele") {
    if (B.t <= 0) { B.act = "dash"; B.vx = (B.x > 300 ? -1 : 1) * (B.chain ? 520 : kr ? 320 : 380); B.t = 2; }
  } else if (B.act === "dash") {
    B.x += B.vx * dt;
    if (B.x < 150 || B.x > 490 - B.w) {
      B.x = Math.max(150, Math.min(490 - B.w, B.x)); SH = 6; sfx("smash");
      if (B.chain) { B.chain = ""; B.act = "rain"; B.t = 2.4; B.rn = 0; }
      else { B.act = "rest"; B.t = kr ? 1.8 : hp > .5 ? 1.5 : 1.1; }
    }
  } else if (B.act === "roar") {
    SH = Math.max(SH, 3);
    if (B.t <= 0) { B.ih = 0; B.act = "saw"; B.t = 1.6; B.ej = EV.jump; B.bad = 0; B.chain = "rain"; B.fu = 1; }
  } else if (B.act === "saw") {
    if (B.t < .9 && !B.bad && (K.l || K.r || chg || P.sw > 0 || EV.jump !== B.ej)) { B.bad = 1; hurt(); }
    if (B.t <= 0) {
      if (B.fu) { B.fu = 0; B.act = "tele"; B.t = .6; }
      else if (!B.bad) { B.act = "rest"; B.t = 1.5; }
      else { B.act = "idle"; B.t = .8; }
    }
  } else if (B.act === "slam") {
    B.y = B.t > .3 ? B.y0 - 34 * Math.min(1, (.7 - B.t) / .3) : B.y0;
    if (B.t <= .3 && !B.sl) {
      B.sl = 1; SH = 8; sfx("smash");
      [-1, 1].forEach(function (d) { S.push({x:B.x + B.w / 2, y:268, w:12, h:12, vx:d * 230, vy:0, e:1, life:3, grav:0}); });
    }
    if (B.t <= 0) { B.sl = 0; B.y = B.y0; B.act = "idle"; B.t = hp > .66 ? 1.3 : .9; }
  } else if (B.act === "rain") {
    B.rn -= dt;
    if (B.rn <= 0) { B.rn = .2; S.push({x:Math.random() * (LW - 10), y:-10, w:7, h:7, vx:0, vy:210, e:1, life:4, grav:0}); }
    if (B.t <= 0) { B.act = "rest"; B.t = 3.2; B.exh = 1; }
  } else if (B.act === "rest") {
    if (B.t <= 0) { B.act = "idle"; B.t = 1.2; B.exh = 0; }
  }
  if (B.act !== "rest" && P.inv <= 0 && hit(P, B)) hurt();
  if (hb && hit(hb, B) && B.hs !== P.sid) { B.hs = P.sid; hitBoss(P.sm ? 3 : 1); }
  if (B.hp <= 0) { burst(B.x + B.w / 2, B.y + 18, "#ffd24b"); burst(B.x + B.w / 2, B.y + 10, "#fff"); sfx("die"); var k = B.k; B = null; S = []; M = []; onBossDown(k); }
}

// TURBO, the ultimate: press the TURBO button (after picking up a yellow !) to fire a bolt that one-shots every non-boss mob on its line.
function bolt(tb, ang) {
  var a = ang !== undefined ? ang : P.at > 0 ? Math.atan2(P.ay - (P.y + 10), P.ax - (P.x + 7)) : (P.f > 0 ? 0 : Math.PI);
  S.push({x:P.x + 7, y:P.y + 8, w:16, h:10, vx:Math.cos(a) * 640, vy:Math.sin(a) * 640, e:0, life:.8, grav:0, p:1, ign:1, tb:tb});
  sfx("fire");
}

function turbo() {
  if (mode !== "play" || done || !P.pw) return;
  var t = null, bd = 1e9, a;
  M.forEach(function (m) { if (!m.a || (TUTON && !m.tut)) return; var d = Math.hypot(m.x - P.x, m.y - P.y); if (d < bd && d < 460) { bd = d; t = m; } });
  if (B) t = {x:B.x + B.w / 2 - 8, y:B.y + B.h / 2 - 10};
  a = P.at > 0 ? Math.atan2(P.ay - (P.y + 10), P.ax - (P.x + 7)) : t ? Math.atan2(t.y + 10 - (P.y + 10), t.x + 8 - (P.x + 7)) : (P.f > 0 ? 0 : Math.PI);
  P.pw = 0; P.f = Math.cos(a) >= 0 ? 1 : -1; bolt(1, a); P.msg = .8; P.mt = "TURBO!"; SH = 7;
}

function dropBoom(s) {
  burst(s.x, s.y, "#7fd8ff"); sfx("hit");
  M.forEach(function (m) { if (m.a && Math.abs(m.x + 8 - s.x) < 46 && Math.abs(m.y + 13 - s.y) < 50 && !(TUTON && !m.tut)) strike(m, s); });
}

function sfx(k) {
  var d = {swing:[500,200,.08,"triangle"], smash:[300,60,.22,"sawtooth"], clink:[1200,900,.06,"square"], hurt:[220,70,.25,"sawtooth"],
           hit:[400,120,.12,"square"], pick:[600,1100,.15,"square"], fire:[300,900,.3,"sawtooth"], parry:[900,1800,.15,"square"], die:[260,60,.3,"square"]}[k];
  if (!d || !audioCtx) return;
  try {
    var o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime;
    o.type = d[3]; o.frequency.setValueAtTime(d[0], t); o.frequency.exponentialRampToValueAtTime(d[1], t + d[2]);
    g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + d[2]);
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + d[2] + .02);
  } catch (e) {}
}

function burst(x, y, c) { for (var i = 0; i < 9; i++) PT.push({x:x, y:y, vx:(Math.random() - .5) * 220, vy:-Math.random() * 180, l:.5, c:c}); }

// Neel's fire shot: homes on the nearest Chaatu, ignores shields, 6s cooldown
function assist() {
  if (mode !== "play" || done || NC > 0) return;
  var t = null, bd = 1e9;
  M.forEach(function (m) { if (!m.a || (TUTON && !m.tut)) return; var d = Math.abs(m.x - NX); if (d < bd && d < 380 && Math.abs(m.y - NY) < 170) { bd = d; t = m; } });
  if (!t && B) t = {x:B.x + 4, y:B.y + 8};
  if (!t) { P.msg = .8; P.mt = "NO TARGET"; return; }
  var dx = t.x + 8 - NX, dy = t.y + 10 - NY, d2 = Math.hypot(dx, dy) || 1;
  S.push({x:NX + 8, y:NY + 8, w:9, h:9, vx:dx / d2 * 360, vy:dy / d2 * 360, e:0, life:3, grav:0, p:0, fire:1});
  NC = 6; NF = .25; EV.assist++; sfx("fire");
}

function hurt() { P.hp--; P.inv = 1.2; P.vy = -200; sfx("hurt"); SH = 8; burst(P.x + 7, P.y + 12, "#ff5a7a"); }

function fire(m) {
  var sx = m.x + 8, sy = m.y + 8, tx = P.x + P.w / 2, ty = P.y + P.h / 2, d = Math.hypot(tx - sx, ty - sy) || 1;
  S.push({x:sx, y:sy, w:7, h:7, vx:(tx - sx) / d * 150, vy:(ty - sy) / d * 150, e:1, life:5, grav:0});
}

// return a shuttle toward the nearest mob (assisted aim); airborne swing = lob
function ret(s, fast) {
  var t = null, bd = 1e9;
  M.forEach(function (m) {
    if (!m.a) return;
    var d = Math.hypot(m.x - s.x, m.y - s.y);
    if (d < bd && d < 420) { bd = d; t = m; }
  });
  var tx = t ? t.x + 8 : s.x + P.f * 300, ty = t ? t.y + 10 : s.y;
  if (!t && B) { tx = B.x + 12; ty = B.y + 18; }
  if (P.at > 0) { tx = P.ax; ty = P.ay; M.forEach(function (m) { if (m.a && Math.abs(P.ax - m.x - 8) < 26 && Math.abs(P.ay - m.y - 12) < 30) { tx = m.x + 8; ty = m.y + 10; } }); }
  var dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1;
  var sp = fast ? 520 : 330; s.vx = dx / d * sp; s.vy = dy / d * sp; s.grav = 0; s.life = 3; s.p = fast ? 1 : 0;
  if (P.kind === "drop") { var T0 = .6, gg = G * .5; s.vx = (tx - s.x) / T0; s.vy = ((ty - s.y) - .5 * gg * T0 * T0) / T0; s.grav = 1; s.drop = 1; s.life = 4; s.p = 0; }
  else if (P.kind === "slice") { var a1 = Math.atan2(dy, dx) + (P.sdx < 0 ? 1 : -1) * .8; s.vx = Math.cos(a1) * 360; s.vy = Math.sin(a1) * 360; s.sl = 1; s.ign = 1; s.tx = tx; s.ty = ty; s.grav = 0; }
  else if (P.lob) { s.vy -= 160; s.grav = 1; }
}

function upd(dt) {
  if (done) return;
  var dir = K.r - K.l; P.vx = dir * 140; if (dir) P.f = dir;
  if (jumpP) { jumpP = 0; if (P.g) { P.vy = -340; P.g = 0; EV.jump++; } }
  if (chg && swp >= 0) P.at = .6;
  if (chg && P.cd <= 0) P.ch = Math.min(.7, P.ch + dt);
  if (rel) { rel = 0; chg = 0; if (P.cd <= 0) { var sm = P.ch >= .35, dx0 = P.gx1 - P.gx0, dy0 = P.gy1 - P.gy0;
    // the four badminton shots: SMASH (hold), SLICE (swipe), DROP (tap close), SHOT (tap far)
    P.kind = sm ? "smash" : (P.at > 0 && Math.hypot(dx0, dy0) > 36) ? "slice" : (P.at > 0 && P.g && Math.abs(P.ax - P.x) < 90) ? "drop" : "shot";
    P.sdx = dx0; P.sdy = dy0; P.sm = sm; P.sw = sm ? .22 : .18; P.cd = sm ? .7 : .35; P.lob = !P.g; P.sid++; if (P.at > 0) P.f = P.ax > P.x ? 1 : -1; sfx(sm ? "smash" : "swing"); EV.swing++; if (sm) EV.smash++; if (P.kind === "drop") EV.drop++; if (P.kind === "slice") EV.slice++;
      if (P.kind !== "shot") { P.msg = .5; P.mt = P.kind.toUpperCase() + "!"; }
    } P.ch = 0; }
  P.vy += G * dt; move(P, dt); if (TUTON && P.x > 480) P.x = 480; if (P.x > LW - P.w) P.x = LW - P.w;
  P.sw -= dt; P.cd -= dt; P.inv -= dt; P.msg -= dt; T += dt; P.at -= dt; NC -= dt; NF -= dt; NQT -= dt; SH = Math.max(0, SH - 60 * dt);
  if (!TUTON && SCRIPT.quips && T - NQL > 14) { NQL = T; NQS = SCRIPT.quips[NQI++ % SCRIPT.quips.length]; NQT = 3.2; }
  Hs.forEach(function (h) { if (h.a && P.hp < 3 && hit(P, h)) { h.a = 0; P.hp++; } });
  D.forEach(function (d) { if (d.a !== 0 && P.x < d.x + 10 && P.x + P.w > d.x && P.y < d.y + 10 && P.y + P.h > d.y) {
    if (d.k === "h" && P.hp < 3) { P.hp++; d.a = 0; sfx("pick"); } else if (d.k === "p") { P.pw = 1; d.a = 0; sfx("pick"); P.msg = 1.4; P.mt = "TURBO READY!"; if (!window.tipT) { window.tipT = 1; NQS = "Press TURBO! It one-shots anything in its path."; NQT = 4; } } } });
  D = D.filter(function (d) { return d.a !== 0; });
  var bw = P.sm ? 48 : 30, hb = P.sw > 0 ? {x:P.f > 0 ? P.x + P.w : P.x - bw, y:P.y - 6, w:bw, h:P.h + 10} : null;

  M.forEach(function (m) {
    if (!m.a) return;
    if (TUTON && !m.tut) return;
    if (hb && hit(hb, m) && m.hs !== P.sid) { m.hs = P.sid; strike(m, {x:P.x + P.w / 2, grav:P.lob || P.kind === "drop", fire:P.kind === "slice"}, P.sm); if (!m.a) return; }
    if (P.inv <= 0 && m.st <= 0 && hit(P, m)) hurt();
    var dx = P.x - m.x; m.cl -= dt;
    if (m.st > 0) { m.st -= dt; return; }
    m.ft = (m.ft || 0) - dt; if (m.k !== "s" || m.ft <= 0) { m.f = dx > 0 ? 1 : -1; m.ft = 1.1; }
    if (m.k === "f") { if (Math.abs(dx) < 300) { m.x += m.f * 55 * dt; m.by += (P.y - 12 - m.by) * .8 * dt; } m.y = m.by + Math.sin(T * 4 + m.x) * 22; return; }
    if (Math.abs(dx) < 320 && Math.abs(P.y - m.y) < 140) { m.t -= dt; if (m.t <= 0) { m.t = 2 + Math.random(); fire(m); } }
  });

  S.forEach(function (s) {
    s.life -= dt; if (s.grav) s.vy += G * .5 * dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.sl && !s.e) { var ca = Math.atan2(s.vy, s.vx), df = Math.atan2(s.ty - s.y, s.tx - s.x) - ca, spd = Math.hypot(s.vx, s.vy); df = Math.atan2(Math.sin(df), Math.cos(df)); ca += Math.max(-4 * dt, Math.min(4 * dt, df)); s.vx = Math.cos(ca) * spd; s.vy = Math.sin(ca) * spd; }
    if (s.e) {
      if (hb && hit(hb, s)) { var pf = P.sm || P.sw > .11; s.e = 0; ret(s, pf); if (P.sm) { s.sm = 1; s.ign = 1; EV.smashHit++; } if (pf) { P.msg = .6; P.mt = P.sm ? "SMASH!" : "PARRY!"; sfx("parry"); SH = 4; } }
      else if (P.inv <= 0 && hit(P, s)) { s.life = 0; hurt(); }
    } else {
      M.forEach(function (m) { if (m.a && hit(m, s) && m.hs !== s) { m.hs = s; var ok = strike(m, s); if (!s.p || !ok) s.life = 0; } });
      if (B && hit(B, s) && B.hs !== s) { B.hs = s; hitBoss(s.tb ? 4 : s.sm ? 3 : s.fire || s.p ? 2 : 1); if (!s.p) s.life = 0; }
    }
    plats.forEach(function (p) { if (!p.o && hit(p, s)) { if (s.drop && s.life > 0) dropBoom(s); s.life = 0; } });
  });
  S = S.filter(function (s) { return s.life > 0; });
  PT.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.l -= dt; });
  PT = PT.filter(function (p) { return p.l > 0; });
  bossUpd(dt, hb);

  if (!ARENA && P.x > LW - 90 && !done) { done = true; onLevelDone(); }
  cps.forEach(function (c) { if (P.x > c.x) P.cp = c; });
  if (P.y > H + 50) { P.hp--; P.x = P.cp.x; P.y = 250; P.vy = 0; P.inv = 1.2; }
  if (P.hp <= 0) { mode = "over"; OT = 0; showPad(false); sfx("die"); }
}

function draw() {
  cx.fillStyle = "#16222b"; cx.fillRect(0, 0, W, H);
  var cam = Math.max(0, Math.min(LW - W, P.x - W / 2 + 7)); CAM = cam;
  cx.save(); cx.translate(Math.round(-cam + (SH > 0 ? (Math.random() - .5) * SH : 0)), SH > 0 ? Math.round((Math.random() - .5) * SH) : 0);
  cx.fillStyle = "#1d2d38";
  for (var i = 0; i < LW; i += 160) { cx.fillStyle = "#f4a259"; cx.fillRect(i + 10, 60, 60, 80); cx.fillStyle = "#c8553d"; cx.fillRect(i + 10, 140, 60, 70); cx.fillStyle = "#1d2d38"; cx.fillRect(i + 38, 60, 4, 150); cx.fillRect(i + 10, 98, 60, 3); cx.fillStyle = "#e8eee2"; cx.fillRect(i + 90, 24, 44, 4); }
  plats.forEach(function (p) { cx.fillStyle = p.o ? "#6b5a3a" : "#2c3c46"; cx.fillRect(p.x, p.y, p.w, p.h); });
  if (ARENA) { cx.fillStyle = "#e8eee2"; cx.fillRect(0, 281, LW, 2); cx.fillRect(318, 262, 4, 19); }
  cx.fillStyle = "#8a2a2a"; cx.fillRect(LW - 70, 224, 40, 56);
  cx.fillStyle = "#e8eee2"; cx.font = "10px Georgia"; cx.fillText("COURT", LW - 69, 218);
  M.forEach(function (m) {
    if (!m.a) return;
    spr(m.k === "f" ? "machhar" : "chaatu", m.x, m.y, m.f < 0);
    if (m.k === "s") { cx.fillStyle = "rgba(60,0,10,.45)"; cx.fillRect(m.x, m.y, m.w, m.h); }
    if (m.z) { cx.fillStyle = "rgba(70,170,90,.5)"; cx.fillRect(m.x, m.y, m.w, m.h); }
    if (m.st > 0) { cx.fillStyle = "rgba(130,140,150,.6)"; cx.fillRect(m.x, m.y, m.w, m.h); }
    if (m.k === "s" && m.st <= 0) { cx.fillStyle = m.cl > 0 ? "#fff" : "#c9d3da"; cx.fillRect(m.f > 0 ? m.x + m.w : m.x - 4, m.y, 4, m.h); }
    cx.fillStyle = "#fff"; cx.font = "8px Georgia"; cx.fillText(m.st > 0 ? "dizzy..." : m.k === "f" ? "MACHHAR" : "CHAATU", m.x - 5, m.y - 3);
  });
  cx.fillStyle = "#ff5a7a"; cx.font = "14px Georgia";
  Hs.forEach(function (h) { if (h.a) cx.fillText("\u2665", h.x - 2, h.y + 12); });
  D.forEach(function (d) { cx.fillStyle = d.k === "h" ? "#ff5a7a" : "#ffd24b"; cx.fillRect(d.x, d.y, 10, 10); cx.fillStyle = "#16222b"; cx.font = "8px Georgia"; cx.fillText(d.k === "h" ? "+" : "!", d.x + 3, d.y + 8); });
  S.forEach(function (s) { cx.fillStyle = s.tb ? "#ff9a3a" : s.sm ? "#fff2a0" : s.fire ? "#ff7a3a" : s.sl ? "#7fd8ff" : s.drop ? "#d6f1ff" : s.e ? "#ffd24b" : "#7df0a0"; cx.fillRect(s.x, s.y, s.w, s.h); });
  if (B) {
    if (B.act === "tele") { cx.fillStyle = "rgba(255,90,90,.35)"; cx.fillRect(0, 262, LW, 18); cx.fillStyle = "#ff5a5a"; cx.font = "bold 16px monospace"; cx.fillText("!", B.x + 9, B.y - 4); }
    spr(BD[B.k].sp, B.x, B.y, B.f < 0, BD[B.k].sc);
    if (B.fl > 0) { cx.fillStyle = "rgba(255,255,255,.55)"; cx.fillRect(B.x, B.y, B.w, B.h); }
    if (B.act === "rest") { cx.fillStyle = "#ffd24b"; cx.font = "10px monospace"; cx.fillText(B.exh ? "EXHAUSTED" : "* * *", B.x - 2, B.y - 4); }
    if (B.sayt > 0 && B.say) { cx.font = "bold 10px monospace"; var sw = cx.measureText(B.say).width; cx.fillStyle = "rgba(10,14,18,.88)"; cx.fillRect(B.x + B.w / 2 - sw / 2 - 4, B.y - 28, sw + 8, 14); cx.fillStyle = "#ff8a8a"; cx.fillText(B.say, B.x + B.w / 2 - sw / 2, B.y - 18); }
    if (B.act === "saw") { cx.textAlign = "center"; cx.font = "bold 18px monospace"; cx.fillStyle = B.t > .9 ? "#ffd24b" : "#ff5a5a"; cx.fillText(B.t > .9 ? "SAWDHAAN!" : "STAND STILL!", LW / 2, 90); cx.textAlign = "left"; }
    if (B.act === "roar") { cx.fillStyle = "rgba(180,20,30,.25)"; cx.fillRect(0, 0, LW, H); }
  }
  NX += (P.x - P.f * 26 - NX) * .08; NY += (Math.min(P.y, 254) - NY) * .15; spr("neel", NX - 1, NY, P.f < 0);
  if (P.pw) { cx.globalAlpha = .3 + Math.sin(T * 10) * .15; cx.fillStyle = "#ffd24b"; cx.fillRect(P.x - 3, P.y - 3, 20, 32); cx.globalAlpha = 1; }
  if (P.inv <= 0 || ((P.inv * 10) | 0) % 2) spr("adbhut", P.x - 1, P.y, P.f < 0);
  if (P.sw > 0) { var bw = P.sm ? 48 : 30; cx.fillStyle = P.sm ? "#ffd24b" : "#fff"; cx.fillRect(P.f > 0 ? P.x + P.w : P.x - bw, P.y + 4, bw, P.sm ? 8 : 4); }
  if (chg && P.ch > .05) { cx.fillStyle = P.ch >= .35 ? "#ffd24b" : "#fff"; cx.fillRect(P.x - 4, P.y - 8, 22 * P.ch / .7, 3); }
  PT.forEach(function (p) { cx.fillStyle = p.c; cx.fillRect(p.x, p.y, 3, 3); });
  if (NF > 0) { cx.fillStyle = "#ff7a3a"; cx.fillRect(NX + (P.f > 0 ? 14 : -20), NY + 8, 18, 4); }
  if (NQT > 0) { cx.font = "9px Georgia"; var qw = cx.measureText(NQS).width; cx.fillStyle = "rgba(10,14,18,.85)"; cx.fillRect(NX - qw / 2, NY - 28, qw + 8, 14); cx.fillStyle = "#8fe0a8"; cx.fillText(NQS, NX - qw / 2 + 4, NY - 18); }
  if (P.msg > 0) { cx.fillStyle = "#7df0a0"; cx.font = "bold 14px Georgia"; cx.fillText(P.mt, P.x - 12, P.y - 12); }
  cx.restore();

  cx.fillStyle = "#e8eee2"; cx.font = "16px Georgia"; cx.fillText("\u2665 ".repeat(Math.max(P.hp, 0)), 10, 24);
  cx.font = "10px Georgia"; cx.globalAlpha = .6;
  cx.fillText("Tap=shot, near=DROP, swipe=SLICE, hold+hit a shuttle=SMASH. FIRE=Neel. Yellow ! = TURBO.", 10, 40);
  if (P.pw) { cx.globalAlpha = 1; cx.fillStyle = "#ffd24b"; cx.fillText("TURBO READY", 90, 24); }
  cx.globalAlpha = 1; cx.font = "10px Georgia"; cx.fillStyle = NC > 0 ? "#aab6c0" : "#ff9a5a"; cx.fillText(NC > 0 ? "NEEL " + Math.ceil(NC) + "s" : "NEEL READY - FIRE", 250, 24);
  if (B) { cx.fillStyle = "#1a1014"; cx.fillRect(170, 50, 300, 10); cx.fillStyle = "#e0453a"; cx.fillRect(171, 51, 298 * Math.max(0, B.hp) / B.max, 8); cx.fillStyle = "#e8eee2"; cx.font = "9px monospace"; cx.fillText(BD[B.k].n, 478, 59); }
  cx.globalAlpha = 1;
}

