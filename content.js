// Everything the page says and shows. To add a project: put its pictures in img/,
// add a line to THINGS (where it lies on the tape) and an entry in PAGES (its page).

const INTRO = "I'm a high-school senior in Ho Chi Minh City, going into mechanical engineering. This is what I've been building, at true size, roughly smallest to largest.";

// x = where the object's left edge lies on the tape, in mm. w = its width in mm.
// hold = mm of tape it rests for longer (optional). page = which project page it opens. size and line are what the caption says.
const THINGS = [
  { id: "code", x: 480, w: 190, hold: 120, page: "code", name: "Code",
    size: "70 mm from brace to brace", line: "Over 2 m, my robot's code was off by the gap between them. That was after the first fix." },
  { id: "scrimyard", x: 835, w: 160, page: "scrimyard", name: "Scrimyard",
    size: "The phone: 160 x 75 mm", line: "The driving sim my team made, playing on a phone. The phone is a render, the game isn't." },
  { id: "pollen", x: 1120, w: 71, page: "chilicola", name: "Pollen",
    size: "71 mm (2.8 in) across", line: "The game ball our FTC robot shoots." },
  { id: "fuel", x: 1316, w: 150, page: "frc", name: "Fuel",
    size: "150 mm (5.91 in) across", line: "The game ball our 2026 FRC robot shoots. A render from FIRST's CAD." },
  { id: "photos", x: 1600, w: 239, page: "photos", name: "Photographs",
    size: "Prints, 152 x 102 mm", line: "Two of mine. More on Instagram, @4p3rture." },
  { id: "links", x: 1970, w: 193, page: "arm", name: "Broken links",
    size: "About 160 mm long", line: "Two arm links, cracked at the servo mount." },
  { id: "keyboard", x: 2300, w: 326, page: "keyboard", name: "Split keyboard",
    size: "Two halves, about 133 x 90 mm each", line: "Wireless Corne. A render from the open files. Mine isn't photographed yet." },
  { id: "thinkpad", x: 2765, w: 336.6, page: "thinkpad", name: "ThinkPads",
    size: "Outline: the T480, 336.6 x 232.5 mm", line: "Three old ones, rebuilt. This X230 isn't mine, but mine has that keyboard too." },
  { id: "arm", x: 3245, w: 429, page: "arm", name: "Robot arm",
    size: "About 430 mm across, as posed", line: "An SO-101 with one added joint. This render is the standard SO-101." },
  { id: "vest", x: 3820, w: 450, page: "vest", name: "Haptic navigation vest",
    size: "Outline: about 450 x 500 mm, not measured yet", line: "Vibration motors that warn about obstacles. This vest isn't mine. Mine isn't photographed yet." },
  { id: "chilicola", x: 4420, w: 457, page: "chilicola", name: "Chilicola v2",
    size: "Taped square, 457 mm (18 in) a side", line: "The whole robot, in the 18 in square it has to fit." },
  { id: "frc", x: 5030, w: 1180, page: "frc", name: "FRC 10951 robot",
    size: "Bumpers about 855 mm a side", line: "Our 2026 robot, built for REBUILT." },
  { id: "concept", x: 6365, w: 902, page: "concept", name: "Concept robot",
    size: "902 x 1,031 mm, 551 mm tall", line: "The one we didn't build. It never got past CAD." }
];
const TAPE_END = 7405;

// Project pages, in the order they lie along the tape. "Next" follows this order.
// photos: rows of [picture, caption]; the first row is the opening picture.
// patch: shown instead of a photo, a piece of the floor with the object or its outline on it.
// centre: puts it in the middle of that piece of floor.
const PAGES = {
  code: { title: "Code", size: "70 mm from brace to brace", text: [], photos: [] },   // pages/code.js has it all
  scrimyard: { title: "Scrimyard", size: "The phone: 160 x 75 mm", text: [], photos: [] },   // pages/scrimyard.js has it all
  photos: {
    title: "Photographs", size: "Prints, 152 x 102 mm",
    text: ["I shoot on a Canon EOS 6D Mark II.", "I also do camera modification."],
    photos: [
      [["photography-basalt-coast", "Basalt columns at the edge of the sea."]],
      [["photography-dogs", "Two dogs."]]
    ]
  },
  keyboard: {
    title: "Split keyboard", size: "Two halves, about 133 x 90 mm each",
    text: ["A wireless split keyboard on the Corne v4 PCB: 3x6 layout, low-profile Choc switches, an OLED, ZMK firmware.",
           "Before this one I built 15 keyboards and sold 12."],
    patch: "A render from the open Corne files, in an outline at about its real size. Mine isn't photographed yet.", photos: []
  },
  thinkpad: {
    title: "ThinkPads", size: "The outline is the T480, 336.6 x 232.5 mm",
    text: ["The X230 got a new keyboard and a faster motherboard.",
           "The T480 arrived broken. I replaced the screen, the keyboard and the chassis.",
           "The T420 got a new display and coreboot. All three run Linux."],
    patch: "The outline is the T480. The laptop in it is an X230, and not mine. Photograph: Raimond Spekking, CC BY-SA 4.0, edited.", photos: []
  },
  arm: {
    title: "Robot arm", size: "About 430 mm across, as posed on the tape",
    text: ["An SO-101 with one added joint near the wrist, printed at home. I built it to learn ROS and machine learning. The servo order went from twelve to seven to fit the budget: six in the arm, one spare.",
           "It knows it has touched something by how fast the servo current changes, so I didn't add a sensor. I recorded twenty episodes of it moving a roll of tape between two bowls. I also designed a parallel gripper with a 1.5 module pinion and two racks.",
           "Two printed links cracked at the servo mounts. They are on the tape too. The arm on the tape is a render of the standard SO-101, without the added joint."],
    journal: ["Worst day of the project. I wanted straight line motion.",
              "It found my hand every time and nothing else, no tape rolls and no bowls, which are the exact things I want it to pick up.",
              "The notes column shows how little I knew at that point."],
    photos: [
      [["arm-stretched", "Stretched out over the table."]],
      [["arm-print-plate", "White PETG parts on the printer."], ["arm-first-power", "Taped to the table the first time it had power."]],
      [["arm-desk-bowls", "The two bowls and the roll of tape."]],
      [["arm-broken-links", "The two links that broke at the servo mounts."], ["arm-link-macro", "A printed link, close up."]],
      [["arm-inventor-cad", "The assembly in Inventor."]]
    ]
  },
  vest: {
    title: "Haptic navigation vest", size: "About 450 x 500 mm, not measured yet",
    text: ["A phone on the chest detects obstacles and vibration motors warn the wearer. Six of us built it in about three weeks.",
           "A friend tested it blindfolded and it missed a pole. No blind person ever tried it. It is in a drawer."],
    patch: "The outline is about the size of mine. The vest in it is a plain one, not mine. Mine isn't photographed yet.", photos: []
  },
  chilicola: { title: "Chilicola v2", size: "406 x 428 mm, 404 mm tall", text: [], photos: [] },   // pages/chilicola.js has it all
  frc: {
    title: "FRC Team 10951", size: "Bumpers about 855 mm a side",
    text: ["We are the Saigon South Dragons, from Saigon South International School: about 64 people in 7 subteams. I was mechanical lead in grade 11 and I'm captain in grade 12.",
           "The 2026 robot is a modified AM14U6 kitbot, built for the game REBUILT, with a floor intake and a flywheel launcher. I worked on the shooter gear ratios, the water-jet-cut aluminium plates and the CAD-to-fab pipeline, and trained more than 25 people on the shop tools.",
           "In Vancouver we ranked 19 of 44. In Istanbul we ranked 16 of 40. At both, an alliance captain picked us first."],
    photos: [
      [["frc-robot-on-carpet", "The 2026 robot in the workshop."]],
      [["frc-intake-pit", "In the pit."]],
      [["frc-shafts-in-hand", "Cut shafts."], ["frc-swerve-chassis", "A swerve chassis on the workshop floor."]]
    ]
  },
  concept: { title: "Concept robot", size: "902 x 1,031 mm, 551 mm tall", text: ["A concept robot for FRC Team 10951. It never got past CAD."], photos: [] },
  // Not on the tape: reached from the list.
  robokids: {
    title: "RoboKids", size: "VEX IQ",
    text: ["I coach younger students in VEX IQ. Coaches may not touch the robot."],
    photos: [
      [["robokids-geartrain", "A RoboKids build, up close."], ["robokids-field", "The VEX IQ practice field."]]
    ]
  }
};

// The plain list at #projects. href is left out for things with no page yet.
const LIST = [
  ["Code", "70 mm from brace to brace", "A kitbot that works out where it is and drives itself. With a film.", "code"],
  ["Scrimyard", "On a phone, 160 x 75 mm", "A free driving sim for FTC teams, made by my team, Lambda Robotics.", "scrimyard"],
  ["Photographs", "152 x 102 mm prints", "A camera obscura you can adjust, and eleven of my pictures.", "photos"],
  ["Split keyboard", "Two halves, about 133 x 90 mm", "Corne v4, Choc switches, wireless, ZMK.", "keyboard"],
  ["ThinkPads", "336.6 x 232.5 mm (T480)", "X230, T480 and T420, repaired. Linux on all three.", "thinkpad"],
  ["Robot arm", "About 430 mm across, as posed", "SO-101 with an added joint, for learning ROS and machine learning.", "arm"],
  ["Haptic navigation vest", "About 450 x 500 mm", "A chest-mounted phone and vibration motors. In a drawer.", "vest"],
  ["Chilicola v2", "406 x 428 mm", "Turret shooter for Lambda Robotics, FTC #36789.", "chilicola"],
  ["FRC Team 10951", "Bumpers about 855 mm a side", "2026 robot, Saigon South Dragons.", "frc"],
  ["The one we didn't build", "902 x 1,031 mm", "A concept robot for FRC Team 10951. It never got past CAD.", "concept"],
  ["SLS printing", "No object yet", "I'm the only student operator of the school's SLS printer."],
  ["RoboKids", "VEX IQ kit", "I coach younger students in VEX IQ. Coaches may not touch the robot.", "robokids"]
];

const ABOUT = ["I'm Bond Pham, a senior at Saigon South International School in Ho Chi Minh City, going into mechanical engineering.",
  "I'm captain of FRC Team 10951 and technical lead of Lambda Robotics, FTC #36789. I'm the only student operator of the school's SLS printer, and I coach younger students in VEX IQ."];

// The things in the menu, smallest first. Pictures are img/ui/m-<id>.webp (work/look/assets.py makes them).
// mm = true width. x, y, tw, th = where the thing itself sits in its picture, in px, without the shadow.
const MENU = [
  { id: "code", words: "A kitbot that drives itself", mm: 190, w: 1600, h: 900, x: 0, y: 0, tw: 1600, th: 900 },
  { id: "scrimyard", words: "Our driving sim for FTC", mm: 160, w: 1600, h: 900, x: 0, y: 0, tw: 1600, th: 900 },
  { id: "photos", words: "Eleven of my pictures", mm: 237.2, w: 472, h: 235, x: 3.6, y: 1.8, tw: 460.0, th: 218.8 },
  { id: "robokids", words: "I coach VEX IQ", mm: 273.6, w: 471, h: 215, x: 1.8, y: 1.8, tw: 460.0, th: 204.2 },
  { id: "keyboard", words: "Corne, 42 keys, wireless", mm: 352.8, w: 484, h: 130, x: 2.4, y: 0.0, tw: 460.0, th: 114.9 },
  { id: "thinkpad", words: "X230, T480 and T420", mm: 378.4, w: 478, h: 475, x: 2.3, y: 0.4, tw: 460.0, th: 466.5 },
  { id: "arm", words: "SO-101, one added joint", mm: 452.5, w: 545, h: 285, x: 1.9, y: 0.3, tw: 460.0, th: 246.5 },
  { id: "vest", words: "Warns about obstacles", mm: 493.4, w: 471, h: 364, x: 2.0, y: 0.9, tw: 460.0, th: 360.1 },
  { id: "chilicola", words: "Turret robot for FTC", mm: 496.6, w: 474, h: 332, x: 4.6, y: 0.6, tw: 460.0, th: 327.1 },
  { id: "concept", words: "The one we didn't build", mm: 901.6, w: 1245, h: 801, x: 0, y: 0, tw: 1245, th: 801 },
  { id: "frc", words: "Our 2026 robot", mm: 1171.0, w: 1242, h: 1076, x: 108.9, y: 0.9, tw: 1100.0, th: 919.4 },
];
const PHOTO_INSTAGRAM = { handle: "@4p3rture", url: "https://www.instagram.com/4p3rture/" };

const INSTAGRAM = { handle: "@n0tbond", url: "https://www.instagram.com/n0tbond/" };

// Image sizes and positions, copied from the .json files beside the images
// (work/page/sync.py writes this part).
/* images:start */
const SPRITES = {
  fuel: {"src": "img/fuel.webp", "w": 992, "h": 801, "ppm": 3.2, "left": 128, "ground": 642, "alt": "Plain yellow foam ball with a mould line, 150 mm across. Render from the Fuel in FIRST's field CAD."},
  pollen: {"src": "img/pollen.webp", "w": 509, "h": 413, "ppm": 3.2, "left": 83, "ground": 316, "alt": "Hollow yellow plastic ball with round holes, 71 mm across. Render from the team's model of the BIOBUZZ Pollen."},
  concept: {"src": "img/concept.webp", "w": 1341, "h": 1384, "ppm": 1.3, "left": 52, "ground": 1340, "alt": "Concept robot of FRC Team 10951 from above: red bumpers, black truss side plates, a drum shooter. Render from the CAD."},
  code: {"src": "img/outline-code.webp", "w": 838, "h": 530, "ppm": 3.2, "left": 115.2, "ground": 444, "alt": "A pair of curly braces in white masking tape on the carpet, 70 mm apart."},
  scrimyard: {"src": "img/scrimyard.webp", "w": 813, "h": 558, "ppm": 3.2, "left": 77, "ground": 425, "alt": "A phone leaning on a roll of white masking tape. On its screen robots play a match in Scrimyard. The phone and the tape are a render, the match is the game's own replay.",
    "play": {"src": "img/scrimyard-screen.mp4", "poster": "img/scrimyard-screen.webp", "w": 640, "h": 286, "css": "left:10.62%;top:33.47%;width:60.63%;height:39.58%"}},
  photos: {"src": "img/photos.webp", "w": 823, "h": 413, "ppm": 3.2, "left": 14, "ground": 370, "alt": "Two printed photographs: a basalt rock coast, and two dogs running on grass, one carrying a throwing toy."},
  links: {"src": "img/links.webp", "w": 747, "h": 481, "ppm": 3.2, "left": 41, "ground": 409, "alt": "Two black 3D printed arm links, both cracked at the servo mount."},
  keyboard: {"src": "img/outline-keyboard.webp", "w": 1274, "h": 378, "ppm": 3.2, "left": 115.2, "ground": 291, "alt": "White tape on the carpet marking the two halves of a split keyboard", "on": {"src": "img/keyboard.webp", "w": 1175, "h": 324, "alt": "Wireless Corne split keyboard, both halves, with low black keycaps and a small display on each half. Render from the open Corne files, not a photograph of Bond's.", "css": "left:6.672%;top:11.111%;width:92.229%;height:85.714%"}},
  thinkpad: {"src": "img/outline-thinkpad.webp", "w": 1308, "h": 700, "ppm": 3.2, "left": 115.2, "ground": 613, "alt": "White tape on the carpet marking the size of a ThinkPad T480", "on": {"src": "img/thinkpad.webp", "w": 1265, "h": 1253, "alt": "An open ThinkPad X230 with the seven-row X220 keyboard. Photograph by Raimond Spekking, edited. It is not Bond's laptop.", "high": 367.8, "css": "left:2.905%;top:-80.714%;width:96.713%;height:179.000%"}},
  arm: {"src": "img/arm.webp", "w": 1868, "h": 981, "ppm": 3.2, "left": 144, "ground": 741, "alt": "White and black 3D-printed robot arm reaching down toward the carpet, with black servos and red, black and white leads. Render from the open SO-101 files, coloured like the real one. It shows the standard SO-101 joint layout, without the added joint."},
  vest: {"src": "img/outline-vest.webp", "w": 1670, "h": 1304, "ppm": 3.2, "left": 115.2, "ground": 1218, "alt": "White tape on the carpet marking a vest, about 450 by 500 mm", "on": {"src": "img/vest.webp", "w": 1400, "h": 1170, "alt": "A plain dark cloth vest with buttons and a chest pocket, laid flat. A photograph from the Clothing dataset. It is not Bond's haptic vest.", "css": "left:9.162%;top:6.288%;width:83.832%;height:89.724%"}},
  chilicola: {"src": "img/outline-chilicola.webp", "w": 1692, "h": 1208, "ppm": 3.2, "left": 115.2, "ground": 1121, "alt": "White tape square on the carpet, 18 by 18 inches", "on": {"src":"img/chilicola.webp","w":1287,"h":1300,"alt":"Chilicola v2 from above: yellow honeycomb ramp, black turret with a yellow collar, two black gears. Render from the CAD.","high":510.9,"css":"left:4.066%;top:-48.063%;width:101.418%;height:143.488%"}},
  frc: {"src": "img/frc.webp", "w": 1500, "h": 1295, "ppm": 1.035, "left": 134, "ground": 1045, "alt": "FRC Team 10951 robot, 2026, with blue bumpers numbered 10951, a clear plastic hopper and an orange signal light."}
};
const FLOOR = {
  carpet: {"src": "img/carpet.avif", "plain": "img/carpet.webp", "w": 2048, "h": 1400},
  light: {"src": "img/light.webp"},
  blade: [
    {"src": "img/blade-0.webp", "w": 3200, "h": 120, "x": 0, "left": 0, "axis": 59.0},
    {"src": "img/blade-1.webp", "w": 3200, "h": 120, "x": 1000, "left": 0, "axis": 59.0},
    {"src": "img/blade-2.webp", "w": 3200, "h": 120, "x": 2000, "left": 0, "axis": 59.0},
    {"src": "img/blade-3.webp", "w": 3200, "h": 120, "x": 3000, "left": 0, "axis": 59.0},
    {"src": "img/blade-4.webp", "w": 3200, "h": 120, "x": 4000, "left": 0, "axis": 59.0},
    {"src": "img/blade-5.webp", "w": 3200, "h": 120, "x": 5000, "left": 0, "axis": 59.0},
    {"src": "img/blade-6.webp", "w": 3200, "h": 120, "x": 6000, "left": 0, "axis": 59.0},
    {"src": "img/blade-7.webp", "w": 3200, "h": 120, "x": 7000, "left": 0, "axis": 59.0},
    {"src": "img/tape-hook.webp", "w": 112, "h": 120, "x": 0, "left": 25.6, "axis": 59.0}
  ],
  bladeBlur: {"src": "img/blade-blur.webp", "w": 3200, "h": 120, "axis": 59.0},
  case: {"src": "img/tape-case.webp", "w": 470, "h": 440, "mouthX": 26, "bladeEndX": 72, "axis": 299},
  gap: 28,
  caseFront: 16.6,
  stripMm: 30,
  name: {"src": "img/outline-name.webp", "w": 2214, "h": 626, "left": 115.2, "ground": 540}
};
const PHOTOS = {
  "arm-print-plate": {"src": "img/p-arm-print-plate.webp", "w": 1679, "h": 1800, "small": "img/p-arm-print-plate-s.webp", "smallW": 840, "alt": "White translucent PETG robot arm parts on the build plate of an Elegoo 3D printer."},
  "arm-first-power": {"src": "img/p-arm-first-power.webp", "w": 1352, "h": 1800, "small": "img/p-arm-first-power-s.webp", "smallW": 676, "alt": "The white 3D printed arm taped to a black table in front of a ThinkPad."},
  "arm-desk-bowls": {"src": "img/p-arm-desk-bowls.webp", "w": 1800, "h": 1428, "small": "img/p-arm-desk-bowls-s.webp", "smallW": 900, "alt": "The robot arm clamped to a table with two white bowls, a roll of tape, its red controller board and a webcam."},
  "arm-stretched": {"src": "img/p-arm-stretched.webp", "w": 1800, "h": 1198, "small": "img/p-arm-stretched-s.webp", "smallW": 900, "alt": "The arm stretched out over a table marked with green tape, beside a tape roll and a bowl."},
  "arm-broken-links": {"src": "img/p-arm-broken-links.webp", "w": 1800, "h": 1534, "small": "img/p-arm-broken-links-s.webp", "smallW": 900, "alt": "Two black 3D printed arm links lying on a wooden table, both broken at the servo mounts."},
  "arm-link-macro": {"src": "img/p-arm-link-macro.webp", "w": 1415, "h": 1800, "small": "img/p-arm-link-macro-s.webp", "smallW": 708, "alt": "Close view of a black printed link held in one hand, with four screws and cracks in the plastic around them."},
  "arm-inventor-cad": {"src": "img/p-arm-inventor-cad.webp", "w": 1800, "h": 1140, "small": "img/p-arm-inventor-cad-s.webp", "smallW": 900, "alt": "The arm assembly open in Autodesk Inventor on a computer screen."},
  "frc-robot-on-carpet": {"src": "img/p-frc-robot-on-carpet.webp", "w": 1600, "h": 1600, "small": "img/p-frc-robot-on-carpet-s.webp", "smallW": 900, "alt": "FRC Team 10951 robot with blue bumpers and a clear hopper on a grey carpet, with part of a second robot, a cart of yellow balls and a wooden practice structure around it."},
  "frc-intake-pit": {"src": "img/p-frc-intake-pit.webp", "w": 1800, "h": 1520, "small": "img/p-frc-intake-pit-s.webp", "smallW": 900, "alt": "Hands working on the robot in the pit: a yellow ball in the clear hopper, a black motor and gear on the side plate, and a lit orange signal light."},
  "frc-shafts-in-hand": {"src": "img/p-frc-shafts-in-hand.webp", "w": 954, "h": 1268, "small": "img/p-frc-shafts-in-hand-s.webp", "smallW": 677, "alt": "A hand holding a bundle of cut aluminium shafts over a clear drilled side plate."},
  "frc-swerve-chassis": {"src": "img/p-frc-swerve-chassis.webp", "w": 1063, "h": 744, "small": "img/p-frc-swerve-chassis-s.webp", "smallW": 900, "alt": "A swerve drive chassis on the floor with its battery, wiring and wheel modules visible."},
  "robokids-geartrain": {"src": "img/p-robokids-geartrain.webp", "w": 565, "h": 730, "small": "img/p-robokids-geartrain-s.webp", "smallW": 565, "alt": "A VEX IQ mechanism with blue gears and three omni wheels, next to its battery and loose parts."},
  "robokids-field": {"src": "img/p-robokids-field.webp", "w": 543, "h": 305, "small": "img/p-robokids-field-s.webp", "smallW": 543, "alt": "A VEX IQ practice field with yellow posts and beams on white tiles."},
  "photography-dogs": {"src": "img/p-photography-dogs.webp", "w": 1350, "h": 1800, "small": "img/p-photography-dogs-s.webp", "smallW": 675, "alt": "Two dogs running on grass, the front one carrying a yellow and blue three-armed flying toy."},
  "photography-basalt-coast": {"src": "img/p-photography-basalt-coast.webp", "w": 1800, "h": 1011, "small": "img/p-photography-basalt-coast-s.webp", "smallW": 900, "alt": "Columns of dark basalt rock running down into the sea."}
};
/* images:end */
