var SCRIPT = {
  room: [
    {s:"ADBHUT", t:"Where the hell am I? Last I remember I was sleeping... wait...", bg:"room", a:[["adbhut",200,254]], rk:0},
    {s:"ADBHUT", t:"Something's a bit off..."},
    {s:"NEEL", t:"Precisely. We're trapped.", a:[["adbhut",200,254],["neel",430,254,1]]},
    {s:"ADBHUT", t:"Neel! What are YOU doing here?"},
    {s:"NEEL", t:"You don't look happy to see me."},
    {s:"ADBHUT", t:"You're just being your cynical self. I'm just really shocked. Are we in-"},
    {s:"NEEL", t:"Gurukul? Yes, we certainly are. But it's just us, so far."},
    {s:"ADBHUT", t:"Room 113..."},
    {s:"NEEL", t:"Our room. This looks like a typical Isekai plot."},
    {s:"ADBHUT", t:"Why couldn't I be reincarnated as a vampire king with hot cuties in my harem instead of... well... as me?"},
    {s:"NEEL", t:"You're one to talk... anyway let's look around."}
  ],
  corridor: [
    {s:"", t:"They walk out the door.", bg:"corridor", a:[["adbhut",160,254],["neel",110,254]], rk:0},
    {s:"ADBHUT", t:"The corridor is empty. What's that shining light?", rk:1},
    {s:"ADBHUT", t:"Woah, that's the racket Mahi gifted me. Why is it brimming with electricity?"},
    {s:"NEEL", t:"(Paste your 440-volt line here.)"},
    {s:"", t:"Adbhut picks up the racket. He feels powered up.", rk:0},
    {s:"ADBHUT", t:"Now we're talking."},
    {s:"NEEL", t:"Look, there's another one. It's brimming with fire.", rk:2}
  ],
  mob: [
    {s:"", t:"A mob suddenly shoots at them. Adbhut deflects it.", bg:"corridor", rk:0},
    {s:"ADBHUT", t:"Holy crap, how did I do that?"},
    {s:"NEEL", t:"Maybe you pressed random buttons."},
    {s:"ADBHUT", t:"This isn't a video game!"},
    {s:"NEEL", t:"Could be. At this point anything is possible."},
    {s:"RAVINDRA", t:"Naa ji naa. Aise ni chalega bhai."},
    {s:"NEEL", t:"As if the day couldn't get any worse."},
    {s:"ADBHUT", t:"What's this big skull doing here? I'll do well without dealing with this damned place anymore. What say, let's escape?"},
    {s:"NEEL", t:"I mean yea, we aren't bound by rules anymore. I have some odds to even up."}
  ],
  krishnaSpare: [
    {s:"KRISHNA", t:"But... but what will I do if you slay everyone?", bg:"corridor", a:[["adbhut",160,254],["neel",110,254],["chaatu",300,254,1]], rk:0},
    {s:"ADBHUT", t:"When will your pea-sized brain get it? Stop thinking from your tongue and realise that we are trapped souls and need to be exorcised."}
  ],
  krishnaEliminate: [
    {s:"", t:"(Eliminate dialogue goes here.)", bg:"corridor", rk:0}
  ]
};
