// Story flow + main loop.
var mode = "talk", last = 0, tut = {i:0, d:0, p:0}, card = 0, OT = 0, TAG = {}, BC = false, mRestart = false, tOn = false;
var CARD = {h:"STAGE 1", t:"The Corridor", s:"Class 9. Warden: Veer."};

function showPad(on) { document.getElementById("pad").style.display = on ? "block" : "none"; }

function setHl(ids) {
  ["l", "r", "j", "s"].forEach(function (i) { document.getElementById(i).classList[ids.indexOf(i) >= 0 ? "add" : "remove"]("hl"); });
}

function talkOver(steps, cb) { say(steps, cb); mode = "tutsay"; showPad(false); }

function startGame() {
  reset(); cv.style.display = "block"; fit(); initMute(); initSkip();
  say(SCRIPT.room, function () {
    say(SCRIPT.corridor, function () { say(SCRIPT.mob, beginLevel); });
  });
  requestAnimationFrame(loop);
}

function beginLevel() {
  reset(); EV = {jump:0, swing:0, smash:0, assist:0, drop:0, slice:0, smashHit:0}; BC = false; restartMusic(); tut.i = 0; tut.d = 0; tut.p = 0; TUTON = true;
  CARD = {h:"STAGE 1", t:"The Corridor", s:"Class 9. Warden: Veer."};
  mode = "card"; card = 0; showPad(false);
}

function retry() {
  if (ARENA) startArena(ARENA);
  else { P.hp = 3; P.x = P.cp.x; P.y = 250; P.vy = 0; P.inv = 1.5; S = []; PT = []; }
  mode = "play"; showPad(true);
}

function onTap(e) {
  if (mode === "talk" || mode === "tutsay") advance();
  else if (mode === "over" && OT > .6) retry();
  else if (mode === "choice" && e) choiceTap(e);
}

// End of Level 1 -> Krishna scene -> mini-boss arena
function onLevelDone() {
  BC = true;   // boss context: the soundtrack keeps playing through the mini-boss and boss cutscenes
  say(SCRIPT.l1end, function () {
    startArena("krishna");
    CARD = {h:"MINI-BOSS", t:"Krishna", s:"Sir's favourite volunteer"};
    mode = "card"; card = 0; showPad(false);
  });
}

function onBossDown(k) {
  showPad(false);
  if (k === "krishna") mode = "choice"; else say(SCRIPT.veerDown, function () { mode = "end"; });
}

function startVeer() {
  startArena("ravindra");
  CARD = {h:"BOSS", t:"Veer Ravindra", s:"Warden. Coach. Sher baccha.",
          then:function () { say(SCRIPT.veerIntro, function () { mode = "play"; showPad(true); }); }};
  mode = "card"; card = 0; showPad(false);
}

function choiceTap(e) {
  var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (y < 150 || y > 194) return;
  if (x > 110 && x < 300) pick(true); else if (x > 340 && x < 530) pick(false);
}

function pick(spare) {
  TAG.spared_krishna = spare;
  say(spare ? SCRIPT.krishnaSpare : SCRIPT.krishnaEliminate, startVeer);
}

function cardDraw(dt) {
  card += dt;
  cx.fillStyle = "#0e161b"; cx.fillRect(0, 0, W, H);
  cx.globalAlpha = Math.max(0, Math.min(1, card, 2.8 - card));
  cx.textAlign = "center"; cx.fillStyle = "#8fb0ff"; cx.font = '12px "Press Start 2P", monospace'; cx.fillText(CARD.h, W / 2, H / 2 - 18);
  cx.fillStyle = "#e8eee2"; cx.font = '18px "Press Start 2P", monospace'; cx.fillText(CARD.t, W / 2, H / 2 + 14);
  cx.fillStyle = "#aab6c0"; cx.font = '9px "Press Start 2P", monospace'; cx.fillText(CARD.s, W / 2, H / 2 + 42);
  cx.textAlign = "left"; cx.globalAlpha = 1;
  if (card > 2.8) {
    if (CARD.then) { var f = CARD.then; CARD.then = null; f(); } else { mode = "play"; showPad(true); skipShow(TUTON); }
  }
}

// Tutorial: Neel explains (game paused, tap to continue), you try it, he reacts, next step.
function ensureDummy() { if (!TM || !TM.a) { TM = mob(Math.min(P.x + 230, 700), 254); TM.tut = 1; M.push(TM); } }

function skipShow(on) { document.getElementById("skip").style.display = on ? "grid" : "none"; }

function initSkip() {
  document.getElementById("skip").addEventListener("pointerdown", function (e) { e.stopPropagation(); e.preventDefault(); skipTutorial(); });
}

function skipTutorial() {
  if (!TUTON) return;
  tut.i = SCRIPT.tutorial.length; tut.p = 0; setHl([]);
  if (mode === "tutsay") { talk.steps = []; mode = "play"; showPad(true); }
}

function tutUpd(dt) {
  var st = SCRIPT.tutorial[tut.i];
  if (!st) {
    TUTON = false; setHl([]); skipShow(false);
    talkOver(SCRIPT.postTut, function () { mode = "play"; showPad(true); });
    return;
  }
  // players tinker: a dead dummy must never block a lesson, so lessons that need a target get a fresh one
  if (tut.p !== 2 && (st.k === "drop" || st.k === "slice" || st.k === "smash" || st.k === "fire" || (st.k === "kill" && !TM))) ensureDummy();
  if (TM && TM.a && st.k !== "kill" && st.k !== "smash") TM.t = 999;
  if (tut.p === 0) {
    tut.p = 9; setHl(st.b || []);
    say([{s:"NEEL", t:st.t}], function () { mode = "play"; showPad(true); tut.p = 1; });
    mode = "tutsay"; showPad(true);
  } else if (tut.p === 1) {
    var ok = st.k === "move" ? P.x > 150 : st.k === "jump" ? EV.jump > 0 : st.k === "swing" ? EV.swing > 0 :
             st.k === "kill" ? (TM && (!TM.a || TM.st > 0)) : st.k === "drop" ? EV.drop > 0 : st.k === "slice" ? EV.slice > 0 :
             st.k === "smash" ? (EV.smashHit > 0 || EV.smash > 2) : EV.assist > 0;
    if (ok) { tut.p = 2; tut.d = 0; setHl([]); }
  } else if (tut.p === 2) {
    tut.d += dt; if (tut.d > 1.5) { tut.i++; tut.p = 0; }
  }
}

function tutDraw() {
  var st = SCRIPT.tutorial[tut.i];
  if (!st || tut.p === 0 || tut.p === 9) return;
  cx.fillStyle = "rgba(10,14,18,.85)"; cx.fillRect(150, 6, W - 300, 26);
  face("neel", 154, 9, 3);
  cx.font = '9px "Press Start 2P", monospace'; cx.fillStyle = tut.p === 2 ? "#ffd24b" : "#e8eee2";
  cx.fillText(tut.p === 2 ? st.ok : st.d, 184, 24);
}

function overDraw() {
  cx.fillStyle = "rgba(60,0,10,.72)"; cx.fillRect(0, 0, W, H);
  cx.textAlign = "center"; cx.fillStyle = "#ff5a7a"; cx.font = '24px "Press Start 2P", monospace'; cx.fillText("GAME OVER", W / 2, H / 2 - 6);
  cx.fillStyle = "#e8eee2"; cx.font = '9px "Press Start 2P", monospace';
  if (OT > .6) cx.fillText(ARENA ? "Tap to retry the fight" : "Tap to retry from your last checkpoint", W / 2, H / 2 + 26);
  cx.textAlign = "left";
}

function choiceDraw() {
  draw(); cx.fillStyle = "rgba(0,0,0,.55)"; cx.fillRect(0, 0, W, H);
  cx.textAlign = "center"; cx.fillStyle = "#e8eee2"; cx.font = '14px "Press Start 2P", monospace'; cx.fillText("KRISHNA IS DOWN", W / 2, 100);
  cx.font = '9px "Press Start 2P", monospace'; cx.fillStyle = "#aab6c0"; cx.fillText("What do you do?", W / 2, 128);
  [[110, "SPARE", "#7df0a0"], [340, "ELIMINATE", "#ff7a7a"]].forEach(function (b) {
    cx.strokeStyle = b[2]; cx.lineWidth = 2; cx.strokeRect(b[0], 150, 190, 44);
    cx.fillStyle = b[2]; cx.font = '12px "Press Start 2P", monospace'; cx.fillText(b[1], b[0] + 95, 178);
  });
  cx.textAlign = "left";
}

function endDraw() {
  cx.fillStyle = "#0e161b"; cx.fillRect(0, 0, W, H);
  cx.textAlign = "center"; cx.fillStyle = "#e8eee2"; cx.font = '14px "Press Start 2P", monospace'; cx.fillText("STAGE 1 COMPLETE", W / 2, H / 2 - 10);
  cx.fillStyle = "#aab6c0"; cx.font = '9px "Press Start 2P", monospace'; cx.fillText("Next: the time skip.", W / 2, H / 2 + 20);
  cx.textAlign = "left";
}

function loop(t) {
  var dt = Math.min(.033, (t - last) / 1000 || 0); last = t; musicTick(dt); padSync();
  if (mode === "play") { if (TUTON) tutUpd(dt); if (mode === "play") { upd(dt); draw(); if (TUTON) tutDraw(); if (window.musicErr) { cx.fillStyle = "#ff5a5a"; cx.font = "9px monospace"; cx.fillText("MUSIC FILE NOT FOUND: audio/soundtrack.mp3", 10, 76); } } }
  else if (mode === "card") cardDraw(dt);
  else if (mode === "tutsay") { SH = Math.max(0, SH - 30 * dt); draw(); cx.fillStyle = "rgba(0,0,0,.4)"; cx.fillRect(0, 0, W, H); talkUpd(dt); boxDraw(); }
  else if (mode === "over") { OT += dt; draw(); overDraw(); }
  else if (mode === "choice") choiceDraw();
  else if (mode === "end") endDraw();
  else { talkUpd(dt); talkDraw(); }
  requestAnimationFrame(loop);
}

// One soundtrack for the whole game (started by the tap on the slip). Top-right button mutes it.
function initMute() {
  var b = document.getElementById("mute");
  b.style.display = "grid";
  b.addEventListener("pointerdown", function (e) {
    e.stopPropagation(); e.preventDefault();
    mutedM = !mutedM; b.textContent = mutedM ? "x" : "\u266A";
  });
  if (document.addEventListener) document.addEventListener("visibilitychange", function () {
    if (!window.music) return;
    if (document.hidden) music.pause();
  });
}

// Music plays only during gameplay (and the tutorial's explain pauses), never in cutscenes. Fades in and out.
var mv = 0, mutedM = false, mT = 0;
function musicTick(dt) {
  var m = window.music;
  if (!m) return;
  var want = mode === "play" || (mode === "tutsay" && tut.p === 9) || (BC && mode !== "end"), g;
  mv = want ? Math.min(.5, mv + dt * .6) : Math.max(0, mv - dt * 1.6);
  g = mutedM ? 0 : mv;
  if (window.musicGain) musicGain.gain.value = g; else m.volume = g;
  if (want) window.musicStarted = true;
  if (want && mRestart) { mRestart = false; try { m.currentTime = 0; } catch (e) {} }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  mT -= dt;
  if (want && m.paused) { if (mT <= 0) { mT = .5; m.play().catch(function () {}); } }
  else if (!want && mv === 0 && window.musicStarted && !m.paused) m.pause();
}

// Call restartMusic() at the start of every new stage: the soundtrack starts again from the beginning when gameplay begins.
function restartMusic() { mRestart = true; }

// The TURBO button only exists while Turbo is armed.
function padSync() {
  var on = !!(window.P && P.pw) && mode === "play";
  if (on !== tOn) { tOn = on; document.getElementById("t").style.display = on ? "grid" : "none"; }
}

