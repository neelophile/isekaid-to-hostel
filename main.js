var mode = "talk", last = 0;

function showPad(on) { document.getElementById("pad").style.display = on ? "block" : "none"; }

function startGame() {
  reset(); cv.style.display = "block"; fit();
  say(SCRIPT.room, function () {
    say(SCRIPT.corridor, function () {
      say(SCRIPT.mob, function () { reset(); mode = "play"; showPad(true); });
    });
  });
  requestAnimationFrame(loop);
}
function onTap() {
  if (mode === "talk") advance();
  else if (mode === "play" && done) reset();
}
function onLevelDone() { /* next build: Krishna scene goes here */ }

function loop(t) {
  var dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
  if (mode === "play") { upd(dt); draw(); } else { talkUpd(dt); talkDraw(); }
  requestAnimationFrame(loop);
}

