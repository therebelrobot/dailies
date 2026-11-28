/**
 * Who Dies? scene database.
 * 24 hand-written horror scenarios; they rotate deterministically by day.
 * Each scene: exactly 5 characters, a death order (4 victims, 1 survivor),
 * and an epilogue revealed after the game ends.
 */

export interface SceneChar {
  name: string;
  role: string;
}

export interface Scene {
  title: string;
  setting: string;
  chars: SceneChar[]; // exactly 5
  /** indices into chars, in the order they die (4 entries); the remaining index survives */
  order: number[];
  epilogue: string;
}

export const SCENES: Scene[] = [
  {
    title: "The Storm Cabin",
    setting: "Five friends hole up in a mountain cabin as a cell-lifting storm takes the phone lines. The generator coughs twice and dies. Something is moving on the porch.",
    chars: [
      { name: "Dana", role: "wilderness photographer" },
      { name: "Marcus", role: "med student" },
      { name: "Priya", role: "Dana's sister" },
      { name: "Jesse", role: "local guide" },
      { name: "Erin", role: "Marcus's fiancée" },
    ],
    order: [1, 3, 0, 4],
    epilogue: "Marcus went to check the generator and never came back. Jesse knew the woods — but the woods knew the axe. Dana ran for the tree line and the porch stairs had other plans. Erin held out in the loft until the walls stopped mattering. Priya walked out alone at dawn, carrying every photo except the last one.",
  },
  {
    title: "Last Transmission",
    setting: "A remote radio station, whiteout blizzard, four days of powder and no relief crew. The playlist keeps playing. The back door keeps unlocking itself.",
    chars: [
      { name: "Mabel", role: "night DJ" },
      { name: "Cole", role: "station tech" },
      { name: "Ivy", role: "intern" },
      { name: "Hank", role: "maintenance" },
      { name: "Rosa", role: "dispatcher" },
    ],
    order: [0, 2, 1, 4],
    epilogue: "Mabel's final sign-off was never aired. Ivy was found with her headphones still on. Cole went to fix the antenna and became part of the static. Rosa's last dispatch was a scream in a calm voice. Hank, who had been reading the breaker box the whole time, simply never opened the door it wanted.",
  },
  {
    title: "The Red Ferry",
    setting: "An overnight ferry in fog. The passengers have all disembarked at a port that isn't on the schedule. The crew of five wake to find the engine room flooded and the doors all wet.",
    chars: [
      { name: "Captain Ames", role: "the captain" },
      { name: "Louie", role: "chef" },
      { name: "Ada", role: "nurse" },
      { name: "Theo", role: "passenger who missed the port" },
      { name: "Skip", role: "deckhand" },
    ],
    order: [3, 1, 0, 4],
    epilogue: "Theo never made it back to the cabin. Louie drowned in the galley scupper, still holding his knives. Captain Ames went down fighting the wheel, which had stopped obeying him hours ago. Skip was pulled into the bilge by something patient. Ada, the only one who'd been reading the tide tables, survived by being useful.",
  },
  {
    title: "Cabin 9",
    setting: "A summer camp in the off-season: closed, drained, and yet someone keeps the mess hall light on. Five people arrive separately. Four leave something behind.",
    chars: [
      { name: "Dell", role: "park ranger" },
      { name: "Bev", role: "counselor" },
      { name: "Sam", role: "camper, 15" },
      { name: "Maggie", role: "cook" },
      { name: "Frank", role: "uninvited visitor" },
    ],
    order: [4, 2, 1, 0],
    epilogue: "Frank was the one who lit the mess hall light, and the one it had been waiting for. Sam hid in the canoe rack until the water stopped being safe. Bev made it to the flagpole. Dell made it to the gate. Maggie, who had been feeding the thing all week without knowing it, was the only one it let leave.",
  },
  {
    title: "The Silent Ward",
    setting: "A hospital night shift with the intercom down. The east wing has been closed for renovations, but the lights keep coming on, room by room.",
    chars: [
      { name: "Dr. Okafor", role: "attending physician" },
      { name: "Lena", role: "night nurse" },
      { name: "Pete", role: "orderly" },
      { name: "Ruth", role: "long-term patient" },
      { name: "Tom", role: "resident" },
    ],
    order: [2, 3, 4, 1],
    epilogue: "Pete was the first to go — he'd been opening the east wing doors all night, believing he was closing them. Ruth heard everything from her bed and could not move fast enough. Tom charted his own symptoms. Lena died calling a code on a phone that had been unplugged for years. Dr. Okafor never went east, and so survived.",
  },
  {
    title: "Dock 13",
    setting: "A commercial fishing boat, five days out, hold full and the weather turning. The radar shows a contact that keeps pace with them no matter the heading.",
    chars: [
      { name: "Ruiz", role: "skipper" },
      { name: "Milo", role: "deckhand" },
      { name: "Fern", role: "cook" },
      { name: "Kate", role: "marine biologist" },
      { name: "Ollie", role: "new hand" },
    ],
    order: [4, 1, 0, 2],
    epilogue: "Ollie went over the side during his first night watch. Milo followed the sound of him. Ruiz turned the boat toward the contact and the contact turned first. Fern held the wheelhouse until the glass came in. Kate, who had been measuring the thing's speed all week, set the autopilot and lived.",
  },
  {
    title: "The Bunker",
    setting: "A family fallout shelter, stocked for a decade, door welded shut from the outside by someone who was very calm about it. The air scrubber makes a sound like breathing.",
    chars: [
      { name: "Victor", role: "father" },
      { name: "Helene", role: "mother" },
      { name: "Cass", role: "teenage son" },
      { name: "Roy", role: "grandfather" },
      { name: "Luanne", role: "neighbor who came down too" },
    ],
    order: [4, 1, 3, 0],
    epilogue: "Luanne was the one who'd welded the door, and the one it finished first. Helene kept the calendar up until the month stopped being real. Roy lasted longest of the adults, whittling. Victor died trying to cut through the door he'd installed. Cass, who had learned to hold his breath and count, was the one still breathing when the scrubber stopped.",
  },
  {
    title: "Night Shift at the Veldt Motel",
    setting: "A desert motel with a full lot and no guests anyone remembers checking in. The ice machine hums in room 4. The clerk has never seen room 4.",
    chars: [
      { name: "Nia", role: "night clerk" },
      { name: "Walt", role: "truck driver" },
      { name: "Gil", role: "salesman" },
      { name: "Dot", role: "waitress" },
      { name: "Ray", role: "drifter" },
    ],
    order: [3, 2, 0, 4],
    epilogue: "Dot went to the ice machine and was found with her apron folded, neatly, in the freezer. Gil's sample case was never opened. Nia was behind the desk at 6 a.m. and not behind it at 6:01. Ray knocked on room 4 and was invited in. Walt, who had been sleeping in his cab all along, drove out at dawn and never looked back.",
  },
  {
    title: "The Observatory",
    setting: "A hilltop observatory, closed for the season, with two tourists who won't leave. The telescope has been tracking something that is not a satellite.",
    chars: [
      { name: "Vance", role: "astronomer" },
      { name: "Petra", role: "grad student" },
      { name: "Hobbs", role: "caretaker" },
      { name: "Felix", role: "tourist" },
      { name: "June", role: "tourist" },
    ],
    order: [2, 3, 0, 4],
    epilogue: "Hobbs had been feeding the thing's schedule into the maintenance log for a decade. Felix climbed the catwalk to get a better look. Vance made it to the eyepiece and then no further. June stayed in the gift shop, which was the last place it looked. Petra, who had already emailed herself the coordinates, closed the dome and walked down the hill.",
  },
  {
    title: "Blackout on the 4:12",
    setting: "A subway train stalls in the tunnel between stations. The lights die car by car, front to back. Nobody remembers the last stop.",
    chars: [
      { name: "Reyes", role: "conductor" },
      { name: "Doris", role: "commuter" },
      { name: "Basil", role: "street musician" },
      { name: "Hale", role: "off-duty cop" },
      { name: "Kim", role: "student" },
    ],
    order: [2, 1, 4, 3],
    epilogue: "Basil's accordion was the only sound in the dark, and then it wasn't. Doris was two seats away and never moved again. Kim followed the emergency strip lights to a door that wasn't on the map. Hale, who'd been braced for trouble all his life, was braced for the wrong kind. Reyes, who knew the tunnel, walked the rails out.",
  },
  {
    title: "The Harvest",
    setting: "An isolated farm on the last night of harvest. The scarecrows have been rearranged. Nobody admits to it, and nobody looks directly at the field.",
    chars: [
      { name: "Albie", role: "farmer" },
      { name: "Sera", role: "his wife" },
      { name: "Joss", role: "farmhand" },
      { name: "Tilde", role: "cousin" },
      { name: "Wells", role: "veterinarian" },
    ],
    order: [1, 3, 0, 4],
    epilogue: "Sera went out to bring in the lanterns and the lanterns came back without her. Tilde was found in the corn crib with her hands full of field. Albie shot at the field and the field shot back. Wells, who had come out for a lame horse, hitched up and left before it was explained. Joss, who had been born in the farmhouse, was the one it spared.",
  },
  {
    title: "Ski Chalet Six",
    setting: "A snowbound chalet, six guests, one road out and it's gone. The hot tub is running though the power is out. The trails have been groomed — by something with its own schedule.",
    chars: [
      { name: "Bo", role: "ski instructor" },
      { name: "Cami", role: "influencer" },
      { name: "Hal", role: "banker" },
      { name: "Ursula", role: "chef" },
      { name: "Solveig", role: "nanny" },
    ],
    order: [2, 1, 0, 4],
    epilogue: "Hal went out to move his car and the valet that took it was not a valet. Cami's last story was a nine-second video of the tree line. Bo skied the back bowl and the bowl was not empty. Solveig, who had checked the children's window latches, was not checking her own. Ursula, who kept the kitchen door locked out of habit, outlasted the season.",
  },
  {
    title: "The Lighthouse",
    setting: "A lighthouse with the lamp lit and nobody on the roster. Two keepers, a relief crew, and a coast guard lieutenant row out to investigate. The fog horn sounds on its own.",
    chars: [
      { name: "Maren", role: "head keeper" },
      { name: "Tobin", role: "assistant" },
      { name: "Dodds", role: "relief keeper" },
      { name: "Petty", role: "coast guard lieutenant" },
      { name: "Rain", role: "ecologist" },
    ],
    order: [1, 4, 2, 0],
    epilogue: "Tobin climbed the stairs and the stairs had grown by two flights. Rain, who had come to count the seabirds, stopped counting. Dodds had been drinking on the roster for years and it finally noticed. Maren held the lamp room until the light went out. Petty, who had called in the position before going up, was the reason anyone came back.",
  },
  {
    title: "Class of '99",
    setting: "A twenty-fifth reunion held in the closed school. The gym banner is still up. The trophy case has been rearranged, and one trophy is missing.",
    chars: [
      { name: "Vicky", role: "prom queen" },
      { name: "Duke", role: "quarterback" },
      { name: "Omar", role: "valedictorian" },
      { name: "Mr. Kell", role: "janitor, still" },
      { name: "Miss Frahm", role: "teacher, retired" },
    ],
    order: [3, 0, 1, 4],
    epilogue: "Mr. Kell had keys to every room, and the school had keys to him. Vicky was found by the trophy case, looking for the one that had been hers. Duke ran the drill he'd been running since '99 and the field was not the field. Miss Frahm graded one last essay. Omar, who had never once skipped study hall, knew the bell schedule by heart.",
  },
  {
    title: "The Ghost Deer Ranch",
    setting: "A wildlife sanctuary famous for its white deer. The herd has started standing in a circle at night, facing inward. The night camera keeps recording an extra figure.",
    chars: [
      { name: "Tracey", role: "ranch owner" },
      { name: "Cody", role: "ranch hand" },
      { name: "Amara", role: "vet tech" },
      { name: "Bram", role: "cryptozoologist" },
      { name: "Duncan", role: "county sheriff" },
    ],
    order: [3, 1, 2, 4],
    epilogue: "Bram got exactly the footage he wanted and it got him. Cody had been feeding the herd at dusk for years and dusk finally collected. Amara was the one who drew the blood work that explained nothing. Duncan went out to the circle with his flashlight and became part of it. Tracey, who had stopped going out after dark in March, locked the gate and kept the ranch.",
  },
  {
    title: "Housewarming",
    setting: "A young couple's first party in a house with a finished basement the previous owner never showed them. The guest list is five. The staircase counts six.",
    chars: [
      { name: "Elena", role: "host" },
      { name: "Miguel", role: "host" },
      { name: "Tasha", role: "best friend" },
      { name: "Gus", role: "contractor" },
      { name: "Mrs. Beaumont", role: "neighbor" },
    ],
    order: [3, 4, 1, 0],
    epilogue: "Gus knew the basement's real dimensions and went down to prove it. Mrs. Beaumont had lived next door through the previous owners and had been trying to warn them, in her way. Tasha took the spare room, the way she always did. Miguel went looking for her and found the staircase instead. Elena, who had noticed the house was cold in the wrong places, slept in the car.",
  },
  {
    title: "The Dive Boat",
    setting: "A liveaboard dive boat, night dive, bioluminescent water. Four divers go down; the divemaster stays on deck. The light stick drifts up without the diver it belonged to.",
    chars: [
      { name: "Sun", role: "dive master" },
      { name: "Kip", role: "instructor" },
      { name: "Pat", role: "honeymooner" },
      { name: "Alex", role: "honeymooner" },
      { name: "Lark", role: "marine photographer" },
    ],
    order: [3, 1, 2, 0],
    epilogue: "Alex went down first and the light went with him. Kip went after, protocol be damned. Pat followed the tether and the tether went slack. Sun made her safety stop and her safety stop was interrupted. Lark, who had been shooting the bioluminescence from the surface, never put a regulator in her mouth.",
  },
  {
    title: "Babysitter's Night",
    setting: "A babysitter, one kid, a big quiet house. The parents call at nine to say they're running late. The line clicks twice. From upstairs, the baby monitor breathes.",
    chars: [
      { name: "Fran", role: "sitter" },
      { name: "Theo", role: "the kid, 7" },
      { name: "Rob", role: "father" },
      { name: "Cate", role: "mother" },
      { name: "Iris", role: "grandmother, upstairs" },
    ],
    order: [2, 1, 4, 0],
    epilogue: "Rob came back through the garage and the garage had been expecting him. Cate called from the road twice; the second call was not from the road. Iris had been upstairs the whole time, though not the way anyone thought. Fran went up the stairs three times and the third was the wrong one. Theo, who had been hiding under the kitchen table playing a game he made up, was found at dawn, still playing.",
  },
  {
    title: "The Vineyard",
    setting: "A wine harvest weekend at a family vineyard. The cellar has a door that appears in the inventory but not on the floor plan. The reserve barrel keeps getting smaller.",
    chars: [
      { name: "Celeste", role: "vintner" },
      { name: "Rogan", role: "sommelier" },
      { name: "Teddy", role: "intern" },
      { name: "Hume", role: "cellar master" },
      { name: "Danica", role: "investor" },
    ],
    order: [2, 3, 0, 4],
    epilogue: "Teddy tapped the reserve barrel and whatever the reserve had become tapped back. Hume had been minding that barrel for thirty years and it finally called in the debt. Celeste went down to the cellar door that wasn't on the floor plan. Danica followed the numbers, which were the last thing she followed. Rogan, who had always spit, never swallowed, and always carried a candle, walked out with the vintage.",
  },
  {
    title: "Cell Block D",
    setting: "A prison riot locks down the block. The guards' keys are found in the infirmary, in a neat row, in the wrong order. The count keeps coming up one short.",
    chars: [
      { name: "Hux", role: "warden" },
      { name: "Tally", role: "guard" },
      { name: "Marrow", role: "inmate, lifer" },
      { name: "Boone", role: "chaplain" },
      { name: "Sook", role: "inmate, trustee" },
    ],
    order: [3, 2, 0, 1],
    epilogue: "Boone had been hearing confessions from cell D for eleven years and one of them had been waiting for him. Marrow knew the block's blind spots and it knew better ones. Hux went to restore order and was counted among the missing. Tally held the sally port until the keys came back around. Sook, who had been trusted with everything, was the one the block let walk out.",
  },
  {
    title: "The Puppet Theater",
    setting: "A traveling puppet theater sets up in a town square at night. The troupe of five performs for an audience that no one in the troupe can quite see. The marionettes have been moved.",
    chars: [
      { name: "Fen", role: "maestro" },
      { name: "Odile", role: "seamstress" },
      { name: "Pip", role: "apprentice" },
      { name: "Crag", role: "stagehand" },
      { name: "Lorna", role: "critic" },
    ],
    order: [4, 1, 3, 0],
    epilogue: "Lorna came to review the show and was given a role. Odile had sewn the marionettes' hands too well and they remembered her. Crag went up into the flies and the flies went up with him. Fen took his final bow and the audience finally applauded. Pip, who had been sweeping the stage, was the only one who'd noticed the sixth pair of feet.",
  },
  {
    title: "Elevator Nine",
    setting: "A high-rise, 2 a.m., the elevator stuck between nine and ten. The panel shows nine floors the building doesn't have. There are five passengers. The camera shows six.",
    chars: [
      { name: "Brandt", role: "CEO" },
      { name: "Zip", role: "courier" },
      { name: "Alma", role: "cleaner" },
      { name: "Ochoa", role: "fire marshal" },
      { name: "Quinn", role: "therapist" },
    ],
    order: [1, 2, 4, 0],
    epilogue: "Zip went up through the hatch and the shaft was not the shaft. Alma had cleaned every floor of that building, including the ones it doesn't have. Quinn talked them all through it until the talking stopped working. Brandt held the button for the lobby and the lobby held him. Ochoa, who had evacuated that building twice in drills, popped the doors at the right floor.",
  },
  {
    title: "The Corn Maze",
    setting: "A harvest festival corn maze, last night of the season, one group left inside after close. The owner says the maze has never been the same shape twice. Tonight it's smaller.",
    chars: [
      { name: "Gigi", role: "attraction owner" },
      { name: "Caleb", role: "teen" },
      { name: "Sandra", role: "mother" },
      { name: "Vern", role: "uncle" },
      { name: "Jax", role: "employee" },
    ],
    order: [4, 3, 1, 0],
    epilogue: "Jax went back in for the lost group and the maze had been waiting for staff. Vern took the left at every fork and the forks moved with him. Caleb ran the straightaway that the map said was there. Gigi knew the maze better than anyone, which was the problem. Sandra, who had counted the turns out loud the whole way, walked out at the gate.",
  },
  {
    title: "The Last Campfire",
    setting: "A scout troop's final campout of the season. The ember bed stays warm all night, which it shouldn't. The skits keep being performed by someone after everyone's asleep.",
    chars: [
      { name: "Dill", role: "scoutmaster" },
      { name: "Huck", role: "scout" },
      { name: "Pia", role: "scout" },
      { name: "Wren", role: "scout" },
      { name: "Otter", role: "parent chaperone" },
    ],
    order: [0, 1, 2, 3],
    epilogue: "Dill told the last story and the audience gave him a standing ovation, in the dark, by moving. Huck went to get the marshmallows and became part of the roster. Pia heard the skit being performed and went to check. Wren followed Pia, which was the rule. Otter, who had never camped a night in her life, stayed in the tent with the zipper closed and lived to file the report.",
  },
];
