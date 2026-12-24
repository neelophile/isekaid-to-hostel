// Pixel art drawn in code. Each row is a string; each letter is a colour from PAL ("." = transparent).
var PAL = {h:"#2b2118", j:"#6b4a2b", s:"#e0b48a", k:"#14141c", b:"#4f7cff", g:"#3fa66a", n:"#2a3552",
           r:"#b3262e", d:"#3a1418", w:"#e8eee2", p:"#8d4fd1", y:"#ffd24b"};
var SPR = {
  adbhut: ["..hhhh..", ".hhhhhh.", ".hssssh.", ".skssks.", "..ssss..", "..bbbb..", ".bbbbbb.",
           "sbbbbbbs", "sbbbbbbs", "..bbbb..", "..nnnn..", "..n..n..", ".kk..kk."],
  chaatu: ["..kkkk..", ".kkkkkk.", ".kssssk.", ".skssks.", "..ssss..", "..rrrr..", ".rrwwrr.",
           "srrrrrrs", "ssrrrrss", "..rrrr..", "..dddd..", "..d..d..", ".kk..kk."],
  machhar: ["ww.p.ww", ".wpppw.", "..pkp..", "...p...", "...p..."]
};
SPR.ravindra = [".hhhhhh.", "hssssssh", "ssksskss", "ssssssss", "sshhhhss", ".ssssss.", "..wwww..", ".wwwwww.", "swwwwwws", "swwwwwws", "..nnnn..", "..n..n..", ".kk..kk."];
SPR.krishna = SPR.chaatu.map(function (r) { return r.replace(/r/g, "y"); });
SPR.neel = SPR.adbhut.map(function (r) { return r.replace(/b/g, "g").replace(/h/g, "j"); });

var SC = {};

function spr(k, x, y, flip, sc) {
  var key = k + (flip ? "f" : ""), rows = SPR[k];
  if (!SC[key]) {
    var w = rows[0].length, c = document.createElement("canvas"), g;
    c.width = w * 2; c.height = rows.length * 2; g = c.getContext("2d");
    rows.forEach(function (r, j) {
      for (var i = 0; i < w; i++) {
        var col = PAL[r[flip ? w - 1 - i : i]];
        if (col) { g.fillStyle = col; g.fillRect(i * 2, j * 2, 2, 2); }
      }
    });
    SC[key] = c;
  }
  cx.drawImage(SC[key], Math.round(x), Math.round(y), SC[key].width * (sc || 1), SC[key].height * (sc || 1));
}

var FACE = {ADBHUT:"adbhut", NEEL:"neel", KRISHNA:"krishna", RAVINDRA:"ravindra"};

function face(k, x, y, sc) {
  var rows = SPR[k], i, j;
  cx.fillStyle = "#0d1318"; cx.fillRect(x - 2, y - 2, 8 * sc + 4, 6 * sc + 4);
  for (j = 0; j < 6; j++) for (i = 0; i < 8; i++) { var c = PAL[rows[j][i]]; if (c) { cx.fillStyle = c; cx.fillRect(x + i * sc, y + j * sc, sc, sc); } }
}

