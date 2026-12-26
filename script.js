// ALL dialogue lives here. Edit the text (t:"...") freely; the other fields stage the animation.
// s = speaker ("" = narration), t = text, bg = "room" | "corridor" | "court", anim = which animation plays on that step
// a = actors [sprite, x, y, flip, walkToX, seconds, scale, delay]   rk = glowing racket (1 electric, 2 fire)   eq = rackets held
// loom = Veer looming in the background   shake = screen shake   fade = fade in from black
var SCRIPT = {
  room: [
    {s:"ADBHUT", t:"Where the hell am I? Last I remember I was sleeping... wait...", bg:"room", a:[["adbhut",200,254,0]], rk:0, anim:"wake"},
    {s:"ADBHUT", t:"Something's a bit off...", anim:"flicker"},
    {s:"NEEL", t:"Precisely. We're trapped.", a:[["adbhut",200,254,0],["neel",650,254,1,430,1.3]]},
    {s:"ADBHUT", t:"Neel! What are YOU doing here?"},
    {s:"NEEL", t:"You don't look happy to see me."},
    {s:"ADBHUT", t:"You're just being your cynical self. I'm just really shocked. Are we in-"},
    {s:"NEEL", t:"Gurukul? Yes, we certainly are. But it's just us, so far."},
    {s:"ADBHUT", t:"Room 113..."},
    {s:"NEEL", t:"Our room. This looks like a typical Isekai plot."},
    {s:"ADBHUT", t:"Why couldn't I be reincarnated as a vampire king with hot cuties in my harem instead of... well... as me?"},
    {s:"NEEL", t:"You're one to talk... anyway let's look around."},
    {s:"", t:"They head for the door.", a:[["adbhut",200,254,0,640,1.6],["neel",430,254,0,640,1.9]]}
  ],
  corridor: [
    {s:"", t:"They step out into the corridor.", bg:"corridor", a:[["adbhut",-20,254,0,160,1.3],["neel",-70,254,0,110,1.5]], rk:0},
    {s:"ADBHUT", t:"The corridor is empty. What's that shining light?", rk:1},
    {s:"ADBHUT", t:"Woah, that's the racket Mahi gifted me. Why is it brimming with electricity?", a:[["adbhut",160,254,0,360,1.1],["neel",110,254,0,320,1.3]]},
    {s:"NEEL", t:"(Paste your 440-volt line here.)"},
    {s:"", t:"Adbhut picks up the racket. He feels powered up.", rk:0, eq:1, anim:"powerup"},
    {s:"ADBHUT", t:"Now we're talking."},
    {s:"NEEL", t:"Look, there's another one. It's brimming with fire.", rk:2, a:[["adbhut",360,254,0],["neel",320,254,0,470,1.2]]},
    {s:"", t:"Neel grabs the fire racket.", rk:0, eq:2, anim:"firepick"}
  ],
  mob: [
    {s:"", t:"A mob suddenly shoots at them. Adbhut deflects it.", bg:"corridor", fade:1, a:[["adbhut",360,254,0],["neel",290,254,0]], rk:0, eq:2, anim:"deflect"},
    {s:"ADBHUT", t:"Holy crap, how did I do that?", a:[["adbhut",360,254,0],["neel",290,254,0],["stunned",560,254,1]]},
    {s:"NEEL", t:"Maybe you pressed random buttons."},
    {s:"ADBHUT", t:"This isn't a video game!"},
    {s:"NEEL", t:"Could be. At this point anything is possible."},
    {s:"RAVINDRA", t:"Naa ji naa. Aise ni chalega bhai.", loom:1, shake:1},
    {s:"NEEL", t:"As if the day couldn't get any worse."},
    {s:"ADBHUT", t:"What's this big skull doing here? I'll do well without dealing with this damned place anymore. What say, let's escape?"},
    {s:"NEEL", t:"I mean yea, we aren't bound by rules anymore. I have some odds to even up."}
  ],
  // Neel's step-by-step tutorial. k = what the player must do, t = explanation (game pauses), d = reminder while you try, ok = reaction, b = buttons to highlight.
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
    {s:"ADBHUT", t:"Phew! That was a tough workout!", bg:"corridor", fade:1, a:[["adbhut",160,254,0],["neel",110,254,0]], eq:2},
    {s:"NEEL", t:"(huffing) I'm more out of shape than you are.", anim:"huff"},
    {s:"ADBHUT", t:"Get up, we ain't stopping till we escape."},
    {s:"NEEL", t:"Ohh, gimme a break."},
    {s:"RAVINDRA", t:"Jo bhi baccha.....", loom:1, shake:1},
    {s:"ADBHUT", t:"Oh boy, here it comes..."},
    {s:"RAVINDRA", t:"Tandrust hai, wohi aage bade bhai."},
    {s:"ADBHUT", t:"I wanna beat the crap out of this guy. He made our life miserable."},
    {s:"NEEL", t:"Be my guest."},
    {s:"KRISHNA", t:"We should respect teachers and wardens. This is wrong.", loom:0, a:[["adbhut",160,254,0],["neel",110,254,0],["krishna",660,254,1,430,1.2]]},
    {s:"NEEL", t:"As if the day wasn't bad enough, we have this bastard here."},
    {s:"ADBHUT", t:"How did YOU get here?"},
    {s:"KRISHNA", t:"Even when I'm outside hostel, my soul resides in Gurukul. I won't let you escape, I'll fulfil sir's request, and the best volun-"},
    {s:"", t:"Adbhut shoots Krishna.", anim:"shootK", a:[["adbhut",160,254,0],["neel",110,254,0],["krishna",430,254,1,520,.4,1,.9]]},
    {s:"ADBHUT", t:"Are we done?", a:[["adbhut",160,254,0],["neel",110,254,0],["krishna",520,254,1]]},
    {s:"RAVINDRA", t:"Na ji na, yeh bohut hi buri baat hai.", loom:1, shake:1},
    {s:"", t:"Ravindra bestows Krishna with physical abilities and stops Adbhut.", anim:"aura", a:[["adbhut",160,254,0,110,.5,1,.5],["neel",110,254,0]]}
  ],
  veerIntro: [
    {s:"RAVINDRA", t:"Aap toh bohut hi acche bacche hain.", bg:"court", fade:1, loom:0, anim:"dropin", a:[["adbhut",120,254,0],["neel",70,254,0]]},
    {s:"NEEL", t:"Where is his mute button?", a:[["adbhut",120,254,0],["neel",70,254,0],["ravindra",470,254,1,undefined,undefined,1.8]]},
    {s:"ADBHUT", t:"Guess I'll have to manually mute the phone."},
    {s:"RAVINDRA", t:"Aap yahi rukiye, humein volunteer ki bohut zaroorat hai."},
    {s:"NEEL", t:"I'm assuming Volunteers are the zombie Chaatus.", anim:"zombies"},
    {s:"", t:"The ground shakes.", shake:1, a:[["adbhut",120,254,0],["neel",70,254,0],["ravindra",470,254,1,undefined,undefined,1.8],["zombie",230,254,0],["zombie",320,254,0],["zombie",400,254,1]]},
    {s:"ADBHUT", t:"What have you built, Neel?"},
    {s:"NEEL", t:"Thrilling, right?"},
    {s:"ADBHUT", t:"Just pray you don't meet me outside."}
  ],
  // Veer's defeat.
  veerDown: [
    {s:"", t:"Veer Ravindra bursts into light.", bg:"court", a:[["adbhut",120,254,0],["neel",70,254,0]], anim:"explode"},
    {s:"ADBHUT", t:"Is it over?"},
    {s:"NEEL", t:"That was only the first one."}
  ],
  // Choice after Krishna is beaten: SPARE sets tag spared_krishna, ELIMINATE does not.
  krishnaSpare: [
    {s:"KRISHNA", t:"But... but what will I do if you slay everyone?", bg:"corridor", fade:1, anim:"kneel", a:[["adbhut",300,254,0],["neel",250,254,0],["krishna",430,254,1]]},
    {s:"ADBHUT", t:"When will your pea-sized brain get it? Stop thinking from your tongue and realise that we are trapped souls and need to be exorcised."}
  ],
  // eliminate lines
  krishnaEliminate: [
    {s:"", t:"Krishna falls to his knees.", bg:"corridor", fade:1, anim:"kneel", a:[["adbhut",300,254,0],["neel",250,254,0],["krishna",430,254,1]]},
    {s:"ADBHUT", t:"Sorry, buddy. Nothing personal. Okay, a little personal."},
    {s:"", t:"Krishna fades away.", anim:"dissolve", a:[["adbhut",300,254,0],["neel",250,254,0]]},
    {s:"NEEL", t:"Don't look back. It's bad for the soundtrack."}
  ]
};

