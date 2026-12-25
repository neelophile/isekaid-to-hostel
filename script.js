// ALL dialogue lives here.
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
    {s:"NEEL", t:"(Paste your 440-volt line here.)"},
    {s:"", t:"Adbhut picks up the racket. He feels powered up.", rk:0, eq:1, anim:"flash"},
    {s:"ADBHUT", t:"Now we're talking."},
    {s:"NEEL", t:"Look, there's another one. It's brimming with fire.", rk:2}
  ],
  mob: [
    {s:"", t:"A mob suddenly shoots at them. Adbhut deflects it.", bg:"corridor", rk:0, eq:2, anim:"deflect"},
    {s:"ADBHUT", t:"Holy crap, how did I do that?"},
    {s:"NEEL", t:"Maybe you pressed random buttons."},
    {s:"ADBHUT", t:"This isn't a video game!"},
    {s:"NEEL", t:"Could be. At this point anything is possible."},
    {s:"RAVINDRA", t:"Naa ji naa. Aise ni chalega bhai."},
    {s:"NEEL", t:"As if the day couldn't get any worse."},
    {s:"ADBHUT", t:"What's this big skull doing here? I'll do well without dealing with this damned place anymore. What say, let's escape?"},
    {s:"NEEL", t:"I mean yea, we aren't bound by rules anymore. I have some odds to even up."}
  ],
  postTut: [
    {s:"ADBHUT", t:"How the hell do you know so much?"},
    {s:"NEEL", t:"There's a possible chance I created this game."},
    {s:"ADBHUT", t:"Then manipulate the codes and get us out of here."},
    {s:"NEEL", t:"I guess I'm trapped here too. All we can do is explore."},
    {s:"ADBHUT", t:"Ugh, what's gonna happen next?"},
    {s:"NEEL", t:"I don't wanna spoil you."},
    {s:"ADBHUT", t:"You've already spoilt my day enough, homeboy."}
  ],
  l1end: [
    {s:"ADBHUT", t:"Phew! That was a tough workout!"},
    {s:"NEEL", t:"(huffing) I'm more out of shape than you are."},
    {s:"ADBHUT", t:"Get up, we ain't stopping till we escape."},
    {s:"NEEL", t:"Ohh, gimme a break."},
    {s:"RAVINDRA", t:"Jo bhi baccha....."},
    {s:"ADBHUT", t:"Oh boy, here it comes..."},
    {s:"RAVINDRA", t:"Tandrust hai, wohi aage bade bhai."},
    {s:"ADBHUT", t:"I wanna beat the crap out of this guy. He made our life miserable."},
    {s:"NEEL", t:"Be my guest."},
    {s:"KRISHNA", t:"We should respect teachers and wardens. This is wrong."},
    {s:"NEEL", t:"As if the day wasn't bad enough, we have this bastard here."},
    {s:"ADBHUT", t:"How did YOU get here?"},
    {s:"KRISHNA", t:"Even when I'm outside hostel, my soul resides in Gurukul. I won't let you escape, I'll fulfil sir's request, and the best volun-"},
    {s:"", t:"Adbhut shoots Krishna."},
    {s:"ADBHUT", t:"Are we done?"},
    {s:"RAVINDRA", t:"Na ji na, yeh bohut hi buri baat hai."},
    {s:"", t:"Ravindra bestows Krishna with physical abilities and stops Adbhut."}
  ],
  veerIntro: [
    {s:"RAVINDRA", t:"Aap toh bohut hi acche bacche hain."},
    {s:"NEEL", t:"Where is his mute button?"},
    {s:"ADBHUT", t:"Guess I'll have to manually mute the phone."},
    {s:"RAVINDRA", t:"Aap yahi rukiye, humein volunteer ki bohut zaroorat hai."},
    {s:"NEEL", t:"I'm assuming Volunteers are the zombie Chaatus."},
    {s:"", t:"The ground shakes.", shake:1},
    {s:"ADBHUT", t:"What have you built, Neel?"},
    {s:"NEEL", t:"Thrilling, right?"},
    {s:"ADBHUT", t:"Just pray you don't meet me outside."}
  ],
  // Choice after Krishna is beaten: SPARE sets tag spared_krishna, ELIMINATE does not.
  krishnaSpare: [
    {s:"KRISHNA", t:"But... but what will I do if you slay everyone?", bg:"corridor", a:[["adbhut",160,254],["neel",110,254],["chaatu",300,254,1]], rk:0},
    {s:"ADBHUT", t:"When will your pea-sized brain get it? Stop thinking from your tongue and realise that we are trapped souls and need to be exorcised."}
  ],
  // Neel's step-by-step tutorial. t = explanation (game pauses), d = reminder while you try, ok = reaction, b = buttons to highlight.
  tutorial: [
    {k:"move", b:["l","r"], t:"First, walking. The two arrows on the left move you. Try not to trip.", d:"Walk right with the arrows.", ok:"Wow. He walks."},
    {k:"jump", b:["j"], t:"JUMP gets you over pits and onto platforms. Hold an arrow while you jump to go further.", d:"Press JUMP.", ok:"Gravity: defeated."},
    {k:"swing", b:[], t:"Now the racket. Tap anywhere on the screen and you swing toward that spot. That's your SHOT.", d:"Tap the screen.", ok:"Great, you can hit air."},
    {k:"kill", b:[], t:"Chaatu ahead. It shoots shuttles. Tap as one reaches you to send it back where you tapped. One hit stuns it, another finishes it.", d:"Stun the Chaatu.", ok:"One less sycophant."},
    {k:"drop", b:[], t:"Trick one: the DROP. Tap right next to yourself. The shuttle lobs softly, lands there and stuns anything nearby. Shields can't block it.", d:"Tap right next to you.", ok:"Soft hands."},
    {k:"slice", b:[], t:"Trick two: the SLICE. Swipe across the screen instead of tapping. The shuttle curves around and slips past shields.", d:"Swipe across the screen.", ok:"Clean cut."},
    {k:"smash", b:[], t:"Trick three: the SMASH. Hold your tap until the bar turns yellow, then let go. A bolt pierces everything in its path, shields too, and stuns it all.", d:"Hold, then release.", ok:"Gym membership paid off."},
    {k:"fire", b:["s"], t:"Last one: FIRE calls me. I throw a fireball at the nearest Chaatu. It melts shields. 6 second cooldown.", d:"Press FIRE.", ok:"You're welcome. Now go."}
  ],
  // Neel's idle remarks while you play, one every ~14s. Rewrite freely.
  quips: ["I still say we should've escaped.", "This corridor looked shorter in class 9.", "Mind the pits. They're real.", "Chaatus: now with 20% more sycophancy.", "I'm not out of shape. The game is just hard.", "Somewhere a warden is feeling proud."],
  // eliminate lines: rewrite in your voice.
  krishnaEliminate: [
    {s:"ADBHUT", t:"Sorry, buddy. Nothing personal. Okay, a little personal."},
    {s:"NEEL", t:"Don't look back. It's bad for the soundtrack."}
  ]
};

