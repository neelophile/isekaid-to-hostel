// Story flow + main loop
var mode = "talk", last = 0, tut = {i:0, d:0, p:0}, card = 0, OT = 0, TAG = {};
var CARD = {h:"STAGE 1", t:"The Corridor", s:"Class 9. Warden: Veer."};

function showPad(on) { document.getElementById("pad").style.display = on ? "block" : "none"; }
function setHl(ids) {
  ["l", "r", "j", "s"].forEach(function (i) { document.getElementById(i).classList[ids.indexOf(i) >= 0 ? "add" : "remove"]("hl"); });
}

function talkOver(steps, cb) { say(steps, cb); mode = "tutsay"; showPad(false); } // dialogue over the frozen game view

function startGame() {
  reset(); cv.style.display = "block"; fit();
  say(SCRIPT.room, function () {
    say(SCRIPT.corridor, function () { say(SCRIPT.mob, beginLevel); });
  });
  requestAnimationFrame(loop);
}

function beginLevel() {
  reset(); EV = {jump:0, swing:0, smash:0, assist:0, drop:0, slice:0}; tut.i = 0; tut.d = 0; tut.p = 0; TUTON = true;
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
  talkOver(SCRIPT.l1end, function () {
    startArena("krishna");
    CARD = {h:"MINI-BOSS", t:"Krishna", s:"Sir's favourite volunteer"};
    mode = "card"; card = 0; showPad(false);
  });
}

function onBossDown(k) { mode = "choice"; showPad(false); }

function choiceTap(e) {
  var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (y < 150 || y > 194) return;
  if (x > 110 && x < 300) pick(true); else if (x > 340 && x < 530) pick(false);
}

function pick(spare) {
  TAG.spared_krishna = spare;
  talkOver(spare ? SCRIPT.krishnaSpare : SCRIPT.krishnaEliminate, function () { mode = "end"; });
}

function cardDraw(dt) {
  card += dt;
  cx.fillStyle = "#0e161b"; cx.fillRect(0, 0, W, H);
  cx.globalAlpha = Math.max(0, Math.min(1, card, 2.8 - card));
  cx.textAlign = "center"; cx.fillStyle = "#8fb0ff"; cx.font = '12px "Press Start 2P", monospace'; cx.fillText(CARD.h, W / 2, H / 2 - 18);
  cx.fillStyle = "#e8eee2"; cx.font = '18px "Press Start 2P", monospace'; cx.fillText(CARD.t, W / 2, H / 2 + 14);
  cx.fillStyle = "#aab6c0"; cx.font = '9px "Press Start 2P", monospace'; cx.fillText(CARD.s, W / 2, H / 2 + 42);
  cx.textAlign = "left"; cx.globalAlpha = 1;
  if (card > 2.8) { mode = "play"; showPad(true); }
}

// Tutorial: Neel explains (game paused, tap to continue), you try it, he reacts, next step.
function tutUpd(dt) {
  var st = SCRIPT.tutorial[tut.i];
  if (!st) {
    TUTON = false; setHl([]);
    talkOver(SCRIPT.postTut, function () { mode = "play"; showPad(true); });
    return;
  }
  if (tut.p === 0) {
    tut.p = 9; setHl(st.b || []);
    if (st.k === "kill" && !TM) { TM = mob(P.x + 230, 254); TM.tut = 1; M.push(TM); }
    say([{s:"NEEL", t:st.t}], function () { mode = "play"; showPad(true); tut.p = 1; });
    mode = "tutsay"; showPad(true);
  } else if (tut.p === 1) {
    var ok = st.k === "move" ? P.x > 150 : st.k === "jump" ? EV.jump > 0 : st.k === "swing" ? EV.swing > 0 :
             st.k === "kill" ? (TM && (!TM.a || TM.st > 0)) : st.k === "drop" ? EV.drop > 0 : st.k === "slice" ? EV.slice > 0 :
             st.k === "smash" ? EV.smash > 0 : EV.assist > 0;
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
  cx.textAlign = "center"; cx.fillStyle = "#e8eee2"; cx.font = '14px "Press Start 2P", monospace'; cx.fillText("END OF THIS BUILD", W / 2, H / 2 - 10);
  cx.fillStyle = "#aab6c0"; cx.font = '9px "Press Start 2P", monospace'; cx.fillText("Next: Veer Ravindra's court.", W / 2, H / 2 + 20);
  cx.textAlign = "left";
}

function loop(t) {
  var dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
  if (mode === "play") { if (TUTON) tutUpd(dt); if (mode === "play") { upd(dt); draw(); if (TUTON) tutDraw(); } }
  else if (mode === "card") cardDraw(dt);
  else if (mode === "tutsay") { draw(); cx.fillStyle = "rgba(0,0,0,.4)"; cx.fillRect(0, 0, W, H); talkUpd(dt); boxDraw(); }
  else if (mode === "over") { OT += dt; draw(); overDraw(); }
  else if (mode === "choice") choiceDraw();
  else if (mode === "end") endDraw();
  else { talkUpd(dt); talkDraw(); }
  requestAnimationFrame(loop);
}

