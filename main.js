// Story flow + main loop.
var mode = "talk", last = 0, tut = {i:0, d:0}, card = 0;

function showPad(on) { document.getElementById("pad").style.display = on ? "block" : "none"; }

function startGame() {
  reset(); cv.style.display = "block"; fit();
  say(SCRIPT.room, function () {
    say(SCRIPT.corridor, function () { say(SCRIPT.mob, beginLevel); });
  });
  requestAnimationFrame(loop);
}

function beginLevel() {
  reset(); EV = {jump:0, swing:0, smash:0, assist:0}; tut.i = 0; tut.d = 0; TUTON = true;
  mode = "card"; card = 0; showPad(false);
}

function onTap() {
  if (mode === "talk") advance();
  else if (mode === "play" && done) reset();
}

function onLevelDone() { /* next build: Krishna scene goes here */ }

function cardDraw(dt) {
  card += dt;
  cx.fillStyle = "#0e161b"; cx.fillRect(0, 0, W, H);
  cx.globalAlpha = Math.max(0, Math.min(1, card, 2.8 - card));
  cx.textAlign = "center"; cx.fillStyle = "#8fb0ff"; cx.font = '12px "Press Start 2P", monospace'; cx.fillText("STAGE 1", W / 2, H / 2 - 18);
  cx.fillStyle = "#e8eee2"; cx.font = '18px "Press Start 2P", monospace'; cx.fillText("The Corridor", W / 2, H / 2 + 14);
  cx.fillStyle = "#aab6c0"; cx.font = '9px "Press Start 2P", monospace'; cx.fillText("Rank: Class 9. Warden: Veer.", W / 2, H / 2 + 42);
  cx.textAlign = "left"; cx.globalAlpha = 1;
  if (card > 2.8) { mode = "play"; showPad(true); }
}

function tutUpd(dt) {
  var st = SCRIPT.tutorial[tut.i];
  if (!st) { TUTON = false; return; }
  if (st.k === "kill" && !TM) { TM = mob(P.x + 230, 254); TM.tut = 1; M.push(TM); }
  var ok = st.k === "move" ? P.x > 150 : st.k === "jump" ? EV.jump > 0 : st.k === "swing" ? EV.swing > 0 :
           st.k === "kill" ? (TM && (!TM.a || TM.st > 0)) : st.k === "smash" ? EV.smash > 0 : EV.assist > 0;
  if (ok) { tut.d += dt; if (tut.d > 1.6) { tut.i++; tut.d = 0; } }
}

function tutDraw() {
  var st = SCRIPT.tutorial[tut.i];
  if (!st) return;
  cx.fillStyle = "rgba(10,14,18,.88)"; cx.fillRect(90, 6, W - 180, 54);
  face("neel", 96, 12, 5);
  cx.font = '9px "Press Start 2P", monospace'; cx.fillStyle = "#8fe0a8"; cx.fillText("NEEL", 144, 22);
  cx.fillStyle = tut.d > 0 ? "#ffd24b" : "#e8eee2";
  wrapDraw(tut.d > 0 ? st.ok : st.t, 1000, 144, 36, W - 250, 13);
}

function loop(t) {
  var dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
  if (mode === "play") { if (TUTON) tutUpd(dt); upd(dt); draw(); if (TUTON) tutDraw(); }
  else if (mode === "card") cardDraw(dt);
  else { talkUpd(dt); talkDraw(); }
  requestAnimationFrame(loop);
}

