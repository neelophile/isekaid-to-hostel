// s = speaker ("" = narration), t = text, bg = "room" | "corridor"
// a = actors on screen: [sprite, x, y, flip]   rk = glowing racket: 0 none, 1 electric, 2 fire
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
    {s:"NEEL", t:"Lage 440-volt choone se tere."},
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
  // Choice after Krishna is beaten: SPARE sets tag spared_krishna, ELIMINATE does not.
  krishnaSpare: [
    {s:"KRISHNA", t:"But... but what will I do if you slay everyone?", bg:"corridor", a:[["adbhut",160,254],["neel",110,254],["chaatu",300,254,1]], rk:0},
    {s:"ADBHUT", t:"When will your pea-sized brain get it? Stop thinking from your tongue and realise that we are trapped souls and need to be exorcised."}
  ],
  // step-by-step tutorial. t = explanation (game pauses), d = reminder while you try, ok = reaction, b = buttons to highlight.
  tutorial: [
    {k:"move", b:["l","r"], t:"First, walking. The two arrows on the left move you. Try not to trip.", d:"Walk right with the arrows.", ok:"Wow. He walks."},
    {k:"jump", b:["j"], t:"JUMP gets you over pits and onto platforms. Hold an arrow while you jump to go further.", d:"Press JUMP.", ok:"Gravity: defeated."},
    {k:"swing", b:[], t:"Now the racket. Tap anywhere on the screen and you swing toward that spot. That's your SHOT.", d:"Tap the screen.", ok:"Great, you can hit air."},
    {k:"kill", b:[], t:"Chaatu ahead. It shoots shuttles. Tap as one reaches you to send it back where you tapped. One hit stuns it, another finishes it.", d:"Stun the Chaatu.", ok:"One less sycophant."},
    {k:"drop", b:[], t:"Trick one: the DROP. Tap right next to yourself. The shuttle lobs softly, lands there and stuns anything nearby. Shields can't block it.", d:"Tap right next to you.", ok:"Soft hands."},
    {k:"slice", b:[], t:"Trick two: the SLICE. Swipe across the screen instead of tapping. The shuttle curves around and slips past shields.", d:"Swipe across the screen.", ok:"Clean cut."},
    {k:"smash", b:[], t:"Trick three: the SMASH. Hold your tap until the bar turns yellow, then let go. It kills anything in one hit.", d:"Hold, then release.", ok:"Gym membership paid off."},
    {k:"fire", b:["s"], t:"Last one: FIRE calls me. I throw a fireball at the nearest Chaatu. It melts shields. 6 second cooldown.", d:"Press FIRE.", ok:"You're welcome. Now go."}
  ],
  // idle remarks while you play, one every ~14s.
  quips: ["I still say we should've escaped.", "This corridor looked shorter in class 9.", "Mind the pits. They're real.", "Chaatus: now with 20% more sycophancy.", "I'm not out of shape. The game is just hard.", "Somewhere a warden is feeling proud."],
  krishnaEliminate: [
    {s:"", t:"(Eliminate dialogue goes here.)", bg:"corridor", rk:0}
  ]
};

