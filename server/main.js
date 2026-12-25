import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";
import { WebSocketServer } from "ws";
import { randomBytes, randomInt } from "node:crypto";
// src/data/characters.ts
var CREWS = [
	{
		id: "nightshift",
		c1: "#1E4D43",
		c2: "#F2C230",
		court: "depot"
	},
	{
		id: "deadreckoning",
		c1: "#1E3A6E",
		c2: "#F04E37",
		court: "ferry"
	},
	{
		id: "parallax",
		c1: "#4A3A8C",
		c2: "#E8C87A",
		court: "observatory"
	},
	{
		id: "union",
		c1: "#F2B705",
		c2: "#22406B",
		court: "breakwater"
	},
	{
		id: "uphill",
		c1: "#C8352E",
		c2: "#F3E3C0",
		court: "funicular"
	},
	{
		id: "scrapwings",
		c1: "#7E8A4E",
		c2: "#E2702E",
		court: "boneyard"
	},
	{
		id: "thinice",
		c1: "#7FC4DE",
		c2: "#E8455A",
		court: "ice"
	},
	{
		id: "hotwax",
		c1: "#B6E03A",
		c2: "#2A2140",
		court: "carwash"
	},
	{
		id: "colorfast",
		c1: "#C2276B",
		c2: "#22B5A8",
		court: "dyeworks"
	},
	{
		id: "deadair",
		c1: "#1C1D28",
		c2: "#FF4A3D",
		court: "mast"
	}
];
var S$1 = (shooting, deep, dribbling, passing, dunking, speed, defense, blocking, rebounds, strength) => ({
	shooting,
	deep,
	dribbling,
	passing,
	dunking,
	speed,
	defense,
	blocking,
	rebounds,
	strength
});
var P = (shoot, drive, pass, trick, gamble, block, cut) => ({
	shoot,
	drive,
	pass,
	trick,
	gamble,
	block,
	cut
});
var K$1 = (when, mods) => ({
	when,
	mods
});
var C$2 = (id, crew, pos, height, weight, hand, stats, perk, sigTrick, sigDunk, persona) => ({
	id,
	crew,
	pos,
	height,
	weight,
	hand,
	stats,
	perk,
	sigTrick,
	sigDunk,
	persona
});
var CHARS = [
	C$2("twostops", "nightshift", "guard", 1.68, 60, -1, S$1(70, 74, 93, 82, 32, 92, 74, 25, 38, 40), K$1("chain", { ankle: .3 }), "doorsclosing", "onehand", P(.5, .65, .6, .85, .65, .2, .5)),
	C$2("graveyard", "nightshift", "wing", 1.94, 88, 1, S$1(82, 91, 60, 66, 68, 61, 72, 58, 60, 62), K$1("clock", { deep: .18 }), "flashlight", "cradle", P(.85, .35, .5, .3, .4, .5, .45)),
	C$2("buffer", "nightshift", "big", 2.13, 128, 1, S$1(48, 28, 38, 55, 86, 44, 76, 88, 90, 95), K$1("always", { shove: .3 }), "couplinghook", "twohand", P(.35, .5, .45, .15, .45, .85, .6)),
	C$2("swatch", "colorfast", "guard", 1.73, 64, 1, S$1(76, 80, 88, 90, 44, 84, 62, 28, 40, 42), K$1("catch", { window: .35 }), "ribbon", "onehand", P(.6, .5, .85, .7, .45, .2, .55)),
	C$2("mordant", "colorfast", "wing", 1.99, 92, -1, S$1(68, 60, 78, 62, 92, 80, 70, 62, 58, 66), K$1("always", { dunkRange: .15 }), "spincycle", "spin360", P(.4, .9, .35, .65, .6, .55, .85)),
	C$2("vatnine", "colorfast", "big", 2.05, 110, 1, S$1(60, 45, 46, 70, 78, 56, 82, 90, 84, 82), K$1("close", { block: .2 }), "stir", "doublepump", P(.4, .4, .65, .25, .5, .9, .5)),
	C$2("lastcall", "deadreckoning", "guard", 1.71, 61, 1, S$1(79, 82, 84, 95, 36, 85, 73, 28, 44, 42), K$1("always", { passSpeed: .25 }), "gangway", "onehand", P(.5, .45, .95, .5, .4, .2, .5)),
	C$2("seasick", "deadreckoning", "wing", 1.92, 84, -1, S$1(87, 85, 70, 64, 68, 73, 71, 54, 62, 60), K$1("tired", { shot: .15 }), "swell", "scoopback", P(.8, .45, .45, .45, .35, .4, .65)),
	C$2("ballast", "deadreckoning", "big", 2.01, 116, 1, S$1(56, 38, 46, 64, 78, 50, 83, 82, 96, 92), K$1("always", { rebound: .25 }), "bilge", "twohand", P(.35, .45, .55, .2, .4, .7, .55)),
	C$2("lightyear", "parallax", "guard", 1.66, 56, 1, S$1(75, 72, 92, 80, 42, 98, 74, 26, 40, 36), K$1("ownHalf", { speed: .1 }), "redshift", "onehand", P(.45, .85, .5, .7, .6, .15, .75)),
	C$2("secondmoon", "parallax", "wing", 1.97, 83, 1, S$1(82, 78, 74, 80, 72, 67, 72, 66, 62, 54), K$1("always", { layup: .15 }), "eclipse", "cradle", P(.55, .65, .65, .55, .35, .5, .6)),
	C$2("darkmatter", "parallax", "big", 2.17, 104, -1, S$1(60, 44, 50, 60, 84, 56, 87, 95, 86, 72), K$1("always", { contest: .2 }), "horizon", "windmill", P(.4, .5, .45, .3, .3, .95, .6)),
	C$2("foghorn", "union", "guard", 1.64, 66, 1, S$1(80, 90, 76, 84, 24, 66, 72, 22, 44, 56), K$1("always", { charge: .2 }), "allclear", "onehand", P(.8, .3, .75, .55, .55, .15, .35)),
	C$2("netloss", "union", "wing", 1.88, 78, 1, S$1(70, 64, 76, 70, 66, 80, 90, 58, 60, 60), K$1("always", { steal: .2 }), "netcast", "tomahawk", P(.45, .6, .55, .45, .9, .4, .65)),
	C$2("tetrapod", "union", "big", 2.09, 135, 1, S$1(46, 30, 40, 52, 80, 40, 86, 84, 88, 99), K$1("always", { balance: .35 }), "undertow", "twohand", P(.3, .55, .45, .15, .3, .75, .5)),
	C$2("sidestreet", "uphill", "guard", 1.78, 68, -1, S$1(79, 79, 94, 82, 54, 90, 73, 32, 44, 46), K$1("firstTrick", { ankle: .4 }), "shortcut", "spin180", P(.5, .75, .55, .9, .5, .2, .6)),
	C$2("counterweight", "uphill", "wing", 1.9, 80, 1, S$1(89, 84, 73, 74, 66, 71, 79, 58, 62, 60), K$1("behind", { shot: .1 }), "counterroll", "doublepump", P(.75, .45, .6, .4, .45, .4, .5)),
	C$2("nonna", "uphill", "big", 1.96, 108, 1, S$1(72, 62, 56, 93, 68, 46, 86, 82, 91, 90), K$1("always", { refill: .3 }), "rollingpin", "twohand", P(.45, .35, .9, .3, .5, .65, .35)),
	C$2("standby", "scrapwings", "guard", 1.74, 63, 1, S$1(82, 84, 80, 76, 46, 78, 70, 32, 44, 46), K$1("catch", { shot: .12 }), "boarding", "reverse", P(.75, .45, .55, .5, .45, .2, .7)),
	C$2("blackbox", "scrapwings", "wing", 2.02, 94, -1, S$1(76, 70, 66, 64, 80, 66, 76, 70, 66, 68), K$1("late", { shot: .12 }), "playback", "revwindmill", P(.6, .65, .45, .4, .45, .6, .55)),
	C$2("jetlag", "scrapwings", "big", 2.14, 112, 1, S$1(62, 58, 46, 60, 84, 50, 74, 86, 84, 76), K$1("tired", {
		block: .2,
		rebound: .2
	}), "turbulence", "doublepump", P(.5, .45, .45, .25, .35, .8, .5)),
	C$2("blackice", "thinice", "guard", 1.7, 58, -1, S$1(77, 74, 95, 78, 44, 92, 75, 28, 42, 40), K$1("always", { handle: .2 }), "crack", "onehand", P(.5, .7, .5, .85, .6, .2, .55)),
	C$2("cabinfever", "thinice", "wing", 1.89, 91, 1, S$1(80, 93, 60, 62, 58, 64, 72, 54, 68, 71), K$1("corner", { deep: .15 }), "chimney", "tomahawk", P(.92, .3, .4, .3, .5, .4, .45)),
	C$2("snowplow", "thinice", "big", 2.03, 118, 1, S$1(54, 36, 50, 58, 82, 60, 78, 78, 88, 93), K$1("ownHalf", { rebound: .3 }), "plough", "twohand", P(.35, .7, .45, .2, .45, .65, .6)),
	C$2("squeegee", "hotwax", "guard", 1.69, 59, 1, S$1(66, 68, 86, 80, 48, 94, 78, 30, 40, 36), K$1("always", { intercept: .35 }), "wipe", "spin180", P(.45, .65, .65, .7, .9, .25, .65)),
	C$2("twocoats", "hotwax", "wing", 1.86, 77, -1, S$1(86, 92, 70, 68, 54, 72, 64, 44, 50, 52), K$1("always", { deep: .08 }), "secondcoat", "cradle", P(.9, .35, .5, .5, .4, .3, .55)),
	C$2("fullservice", "hotwax", "big", 2.11, 126, 1, S$1(50, 32, 46, 66, 92, 52, 76, 80, 84, 90), K$1("always", { poster: .3 }), "fullrinse", "tomahawk", P(.25, .8, .55, .3, .3, .7, .75)),
	C$2("feedback", "deadair", "guard", 1.76, 65, 1, S$1(73, 75, 89, 76, 42, 79, 62, 26, 38, 38), K$1("chain", { charge: .3 }), "scratch", "reverse", P(.6, .5, .6, .95, .45, .2, .45)),
	C$2("longwave", "deadair", "wing", 2.04, 88, 1, S$1(81, 87, 60, 72, 64, 56, 66, 62, 58, 52), K$1("fresh", { deep: .12 }), "longwave", "spin360", P(.88, .35, .6, .3, .35, .5, .4)),
	C$2("groundwire", "deadair", "big", 2.07, 106, -1, S$1(54, 40, 48, 60, 76, 57, 76, 86, 76, 78), K$1("always", { block: .15 }), "shortcircuit", "windmill", P(.35, .55, .5, .35, .5, .95, .6))
];
var charById = (id) => CHARS.find((c) => c.id === id);
var crewChars = (id) => CHARS.filter((c) => c.crew === id);
// src/sim/types.ts
var B = {
	SHOOT: 1,
	PASS: 2,
	TRICK: 4,
	LOB: 8,
	TURBO: 16,
	STANCE: 32,
	FAKE: 64,
	SPECIAL: 128,
	NEXT: 256,
	EMOTE: 512,
	MATE1: 1024,
	MATE2: 2048,
	/** Only online: nobody is there, the CPU plays this seat until the bit is gone. */ AWAY: 4096
};
var emptyInput = () => ({
	mx: 0,
	mz: 0,
	ax: 0,
	az: 0,
	b: 0
});
var STAT_KEYS = [
	"shooting",
	"deep",
	"dribbling",
	"passing",
	"dunking",
	"speed",
	"defense",
	"blocking",
	"rebounds",
	"strength"
];
// src/data/looks.ts
var LOOKS = {
	twostops: {
		skin: "#C98F6B",
		hair: "h_bob",
		hairC: "#241A2E",
		tipC: "#F2C230",
		face: {
			iris: "#5B7A4A",
			lip: "#A8484A",
			brow: .8,
			lash: 1,
			jaw: -.5,
			nose: -.2,
			paint: "liner",
			paintC: "#1b1426"
		},
		build: [
			.35,
			.1,
			1
		],
		top: "vest",
		topC: ["#1E4D43", "#F2C230"],
		under: ["longsleeve", "#E9E0CC"],
		bottom: "trunks",
		botC: ["#17242B", "#F2C230"],
		shoe: "high",
		shoeC: ["#F2C230", "#F6F0E4"],
		sock: ["#F6F0E4", .17],
		legging: ["#17242B", .2],
		gear: [["g_captain", "#17242B"]],
		print: {
			num: "2",
			word: "NIGHT SHIFT",
			kind: "band",
			c: "#F2C230",
			c2: "#F6F0E4"
		}
	},
	graveyard: {
		skin: "#5A3A2B",
		hair: "h_flat",
		hairC: "#17120F",
		beard: "b_goatee",
		beardC: "#17120F",
		face: {
			iris: "#3A2418",
			lip: "#7A4238",
			brow: 1.1,
			jaw: .3,
			nose: .3,
			age: .5,
			mood: -.3
		},
		build: [
			.55,
			.12,
			0
		],
		top: "tank",
		topC: ["#1E4D43", "#F2C230"],
		bottom: "pants",
		botC: ["#2A3038", "#F2C230"],
		shoe: "boot",
		shoeC: ["#B9793A", "#2A2320"],
		thick: true,
		sleeveR: [
			"#F6F0E4",
			.17,
			.3
		],
		gear: [["x_belt", "#3A2A1E"], ["g_lamp", "#F2C230"]],
		print: {
			num: "03",
			word: "NIGHT SHIFT",
			kind: "number",
			c: "#F2C230",
			c2: "#F6F0E4"
		}
	},
	buffer: {
		skin: "#E0AE8C",
		hair: "h_buzz",
		hairC: "#8A5A34",
		beard: "b_full",
		beardC: "#9A5F33",
		face: {
			iris: "#6E8796",
			lip: "#9A5A50",
			brow: 1.3,
			jaw: .6,
			nose: .6,
			age: .4
		},
		build: [
			.9,
			.62,
			0
		],
		top: "bib",
		topC: ["#1E4D43", "#F2C230"],
		under: ["tee", "#D7552B"],
		bottom: "pants",
		botC: ["#1E4D43", "#F2C230"],
		shoe: "boot",
		shoeC: ["#30343C", "#1A1A20"],
		thick: true,
		gear: [["g_beanie", "#D7552B"], ["x_towel", "#E9E0CC"]],
		print: {
			num: "40",
			word: "NIGHT SHIFT",
			kind: "plain",
			c: "#F2C230"
		},
		glove: "#3A2A1E"
	},
	swatch: {
		skin: "#8A5638",
		hair: "h_puffs",
		hairC: "#22B5A8",
		face: {
			iris: "#4A2C1A",
			lip: "#C2276B",
			brow: .9,
			browC: "#1f1420",
			lash: 1,
			jaw: -.4,
			paint: "dots",
			paintC: "#22B5A8",
			freckles: .5
		},
		build: [
			.35,
			.12,
			1
		],
		top: "tank",
		topC: ["#C2276B", "#22B5A8"],
		bottom: "shorts",
		botC: ["#F6F0E4", "#C2276B"],
		shoe: "high",
		shoeC: ["#22B5A8", "#F6F0E4"],
		sock: ["#C2276B", .2],
		sleeveL: [
			"#22B5A8",
			.02,
			.3
		],
		print: {
			num: "12",
			word: "COLORFAST",
			kind: "splash",
			c: "#F6F0E4",
			c2: "#22B5A8"
		},
		gear: [["x_chain", "#F2C230"]]
	},
	mordant: {
		skin: "#7B4B33",
		hair: "h_locs",
		hairC: "#2A1838",
		tipC: "#C2276B",
		beard: "b_stache",
		beardC: "#1c1118",
		face: {
			iris: "#6B4220",
			lip: "#8A4A44",
			brow: 1,
			jaw: .1,
			nose: .1,
			scar: "brow",
			mood: .4
		},
		build: [
			.62,
			.05,
			0
		],
		top: "tank",
		topC: ["#22B5A8", "#C2276B"],
		bottom: "shorts",
		botC: ["#22B5A8", "#C2276B"],
		shoe: "high",
		shoeC: ["#C2276B", "#F6F0E4"],
		sock: ["#F6F0E4", .15],
		legging: ["#2A1838", .13],
		sleeveR: [
			"#C2276B",
			.11,
			.3
		],
		print: {
			num: "88",
			word: "COLORFAST",
			kind: "splash",
			c: "#F6F0E4",
			c2: "#C2276B"
		},
		gear: [["g_band", "#C2276B"]],
		tattoo: ["#1c1118", "l"]
	},
	vatnine: {
		skin: "#F0C5A5",
		hair: "h_bun",
		hairC: "#C2276B",
		face: {
			iris: "#3E7A78",
			lip: "#B0485A",
			brow: 1,
			browC: "#7A2A44",
			lash: .7,
			jaw: .1,
			age: .2,
			paint: "stripe",
			paintC: "#C2276B"
		},
		build: [
			.75,
			.42,
			.8
		],
		top: "tee",
		topC: ["#F6F0E4", "#C2276B"],
		bottom: "shorts",
		botC: ["#C2276B", "#22B5A8"],
		shoe: "low",
		shoeC: ["#F6F0E4", "#22B5A8"],
		sock: ["#22B5A8", .19],
		glove: "#22B5A8",
		print: {
			num: "9",
			word: "COLORFAST",
			kind: "splash",
			c: "#C2276B",
			c2: "#22B5A8"
		},
		gear: [["x_kneepad", "#2A1838"]]
	},
	lastcall: {
		skin: "#E6B391",
		hair: "h_tail",
		hairC: "#8E3B1F",
		face: {
			iris: "#3F6A5A",
			lip: "#C2453C",
			brow: .8,
			lash: 1,
			jaw: -.5,
			nose: -.1,
			freckles: 1
		},
		build: [
			.3,
			.12,
			1
		],
		top: "tank",
		topC: ["#F6F0E4", "#1E3A6E"],
		bottom: "trunks",
		botC: ["#1E3A6E", "#F04E37"],
		shoe: "low",
		shoeC: ["#F04E37", "#F6F0E4"],
		sock: ["#1E3A6E", .22],
		sleeveL: [
			"#1E3A6E",
			.1,
			.3
		],
		gear: [["x_scarf", "#F04E37"], ["g_band", "#1E3A6E"]],
		print: {
			num: "17",
			word: "PATIENCE",
			kind: "stripes",
			c: "#F04E37",
			c2: "#1E3A6E"
		}
	},
	seasick: {
		skin: "#E9C9A0",
		hair: "h_swoop",
		hairC: "#C99A4B",
		beard: "b_stache",
		beardC: "#A97C38",
		face: {
			iris: "#6A8A5A",
			lip: "#A3705E",
			brow: .9,
			jaw: .1,
			age: .3,
			mood: -.6
		},
		build: [
			.42,
			.05,
			0
		],
		top: "tee",
		topC: ["#1E3A6E", "#F6F0E4"],
		bottom: "pants",
		botC: ["#E9DFC8", "#1E3A6E"],
		shoe: "boot",
		shoeC: ["#F2C230", "#F6F0E4"],
		gear: [["x_life", "#F04E37"]],
		print: {
			num: "4",
			word: "PATIENCE",
			kind: "number",
			c: "#F6F0E4",
			c2: "#F04E37"
		}
	},
	ballast: {
		skin: "#F0C2A4",
		hair: "h_braids",
		hairC: "#C4532B",
		face: {
			iris: "#4F7FA0",
			lip: "#A8504A",
			brow: 1.1,
			browC: "#8E3B1F",
			jaw: .3,
			age: .8,
			lash: .4,
			paint: "soot",
			paintC: "#1d1a26"
		},
		build: [
			.8,
			.45,
			.85
		],
		top: "bib",
		topC: ["#1E3A6E", "#F04E37"],
		under: ["longsleeve", "#D9D2C2"],
		bottom: "pants",
		botC: ["#1E3A6E", "#F04E37"],
		shoe: "high",
		shoeC: ["#2B2A33", "#F04E37"],
		thick: true,
		glove: "#C98A3A",
		print: {
			num: "66",
			word: "PATIENCE",
			kind: "plain",
			c: "#F6F0E4"
		}
	},
	lightyear: {
		skin: "#6E432D",
		hair: "h_afro",
		hairC: "#1B1424",
		face: {
			iris: "#5A3A22",
			lip: "#9A4458",
			brow: .9,
			lash: 1,
			jaw: -.5,
			paint: "star",
			paintC: "#E8C87A"
		},
		build: [
			.3,
			.05,
			1
		],
		top: "tank",
		topC: ["#4A3A8C", "#E8C87A"],
		bottom: "shorts",
		botC: ["#E8C87A", "#4A3A8C"],
		shoe: "low",
		shoeC: ["#F6F0E4", "#4A3A8C"],
		sock: ["#4A3A8C", .12],
		sleeveR: [
			"#E8C87A",
			.02,
			.12
		],
		gear: [["g_glasses", "#E8C87A"]],
		print: {
			num: "8",
			word: "PARALLAX",
			kind: "circle",
			c: "#2A1E5C",
			c2: "#E8C87A"
		}
	},
	secondmoon: {
		skin: "#DDB08F",
		hair: "h_long",
		hairC: "#A9A7B4",
		tipC: "#7A7690",
		beard: "b_goatee",
		beardC: "#8D8A9A",
		face: {
			iris: "#7A8FB0",
			lip: "#9A6A5A",
			brow: .9,
			browC: "#6C6880",
			jaw: -.1,
			nose: .4,
			age: .9
		},
		build: [
			.3,
			.02,
			0
		],
		top: "longsleeve",
		topC: ["#E8C87A", "#4A3A8C"],
		bottom: "trunks",
		botC: ["#4A3A8C", "#E8C87A"],
		shoe: "high",
		shoeC: ["#4A3A8C", "#E8C87A"],
		legging: ["#1F1838", .05],
		gear: [["x_chain", "#F6F0E4"]],
		print: {
			num: "13",
			word: "PARALLAX",
			kind: "circle",
			c: "#4A3A8C",
			c2: "#F6F0E4"
		}
	},
	darkmatter: {
		skin: "#3F2A24",
		hair: "h_buzz",
		hairC: "#120E16",
		face: {
			iris: "#E8C87A",
			lip: "#5E3430",
			brow: 1,
			jaw: .2,
			nose: .2,
			mood: -.4
		},
		build: [
			.45,
			0,
			0
		],
		top: "hoodie",
		topC: ["#241C46", "#4A3A8C"],
		bottom: "pants",
		botC: ["#1A1534", "#4A3A8C"],
		shoe: "boot",
		shoeC: ["#1A1534", "#E8C87A"],
		glove: "#E8C87A",
		gear: [["g_hood", "#241C46"]],
		print: {
			num: "27",
			word: "PARALLAX",
			kind: "number",
			c: "#E8C87A",
			c2: "#4A3A8C"
		}
	},
	foghorn: {
		skin: "#D89A78",
		hair: "h_crop",
		hairC: "#EDE8DC",
		beard: "b_full",
		beardC: "#F3EFE4",
		face: {
			iris: "#4A7FA8",
			lip: "#A85A4A",
			brow: 1.4,
			browC: "#DAD4C6",
			jaw: .1,
			nose: .8,
			age: 1
		},
		build: [
			.45,
			.4,
			0
		],
		top: "longsleeve",
		topC: ["#22406B", "#F2B705"],
		bottom: "shorts",
		botC: ["#F2B705", "#22406B"],
		shoe: "high",
		shoeC: ["#22406B", "#F2B705"],
		sock: ["#F6F0E4", .24],
		gear: [["g_muffs", "#E0452F"]],
		print: {
			num: "1",
			word: "UNION",
			kind: "stripes",
			c: "#F2B705",
			c2: "#F6F0E4"
		}
	},
	netloss: {
		skin: "#A06A48",
		hair: "h_topknot",
		hairC: "#E0C07A",
		tipC: "#F1DFA8",
		face: {
			iris: "#3C6E6A",
			lip: "#A0483E",
			brow: .9,
			browC: "#6A4A2A",
			lash: .9,
			jaw: -.3,
			freckles: .7,
			scar: "cheek"
		},
		build: [
			.55,
			.05,
			1
		],
		top: "bib",
		topC: ["#F2B705", "#22406B"],
		under: ["tank", "#F6F0E4"],
		bottom: "pants",
		botC: ["#F2B705", "#22406B"],
		shoe: "low",
		shoeC: ["#F6F0E4", "#22406B"],
		tattoo: ["#1d3150", "r"],
		gear: [["g_band", "#E0452F"], ["x_belt", "#22406B"]],
		print: {
			num: "7",
			word: "UNION",
			kind: "plain",
			c: "#22406B"
		}
	},
	tetrapod: {
		skin: "#54372A",
		hair: "h_flat",
		hairC: "#15100F",
		beard: "b_full",
		beardC: "#15100F",
		face: {
			iris: "#3A2418",
			lip: "#6E3E36",
			brow: 1.3,
			jaw: .8,
			nose: .5,
			age: .4
		},
		build: [
			1,
			.5,
			0
		],
		top: "jacket",
		topC: ["#F2B705", "#22406B"],
		under: ["tee", "#D9D2C2"],
		bottom: "shorts",
		botC: ["#22406B", "#F2B705"],
		shoe: "boot",
		shoeC: ["#22406B", "#F6F0E4"],
		thick: true,
		legging: ["#141A2A", .03],
		gear: [["g_bucket", "#F2B705"]],
		print: {
			num: "50",
			word: "UNION",
			kind: "plain",
			c: "#22406B"
		}
	},
	sidestreet: {
		skin: "#C68A62",
		hair: "h_waves",
		hairC: "#1E1512",
		face: {
			iris: "#4A3218",
			lip: "#A3524A",
			brow: 1.2,
			jaw: -.1,
			nose: .2,
			mood: .8,
			stubble: .4
		},
		build: [
			.4,
			.05,
			0
		],
		top: "tee",
		topC: ["#F3E3C0", "#C8352E"],
		bottom: "shorts",
		botC: ["#C8352E", "#F3E3C0"],
		shoe: "low",
		shoeC: ["#C8352E", "#F3E3C0"],
		sock: ["#F6F0E4", .14],
		gear: [["g_capback", "#C8352E"], ["x_chain", "#E8C87A"]],
		print: {
			num: "5",
			word: "UPHILL",
			kind: "split",
			c: "#1E2A44",
			c2: "#C8352E"
		}
	},
	counterweight: {
		skin: "#E2AE8A",
		hair: "h_bob",
		hairC: "#2A1C22",
		tipC: "#C8352E",
		face: {
			iris: "#5A4A3A",
			lip: "#B03A3A",
			brow: 1,
			lash: .9,
			jaw: 0,
			nose: .1,
			mood: -.2
		},
		build: [
			.5,
			.12,
			.9
		],
		top: "jacket",
		topC: ["#C8352E", "#F3E3C0"],
		under: ["tank", "#F3E3C0"],
		bottom: "trunks",
		botC: ["#1E2A44", "#F3E3C0"],
		shoe: "high",
		shoeC: ["#F3E3C0", "#C8352E"],
		legging: ["#1E2A44", .1],
		gear: [["g_cap", "#C8352E"]],
		print: {
			num: "45",
			word: "UPHILL",
			kind: "plain",
			c: "#F3E3C0"
		}
	},
	nonna: {
		skin: "#E8B796",
		hair: "h_curls",
		hairC: "#DAD6D2",
		face: {
			iris: "#5E7A6A",
			lip: "#B0485A",
			brow: .9,
			browC: "#A8A09A",
			lash: .6,
			jaw: .1,
			nose: .3,
			age: 1,
			mood: .7
		},
		build: [
			.62,
			.72,
			1
		],
		top: "bib",
		topC: ["#F3E3C0", "#C8352E"],
		under: ["tee", "#C8352E"],
		bottom: "pants",
		botC: ["#2C3A5A", "#F3E3C0"],
		shoe: "boot",
		shoeC: ["#7A4A2E", "#2A1A16"],
		thick: true,
		gear: [["g_glasses", "#2A1A2A"], ["x_towel", "#9FC4B4"]],
		print: {
			num: "71",
			word: "UPHILL",
			kind: "plain",
			c: "#C8352E"
		}
	},
	standby: {
		skin: "#B57A55",
		hair: "h_braids",
		hairC: "#20151A",
		face: {
			iris: "#4A5A2A",
			lip: "#A84A48",
			brow: 1,
			lash: 1,
			jaw: -.4,
			paint: "eyeblack",
			paintC: "#2a1a1e"
		},
		build: [
			.35,
			.08,
			1
		],
		top: "jacket",
		topC: ["#6B4A30", "#E9DCC0"],
		under: ["tee", "#E2702E"],
		bottom: "trunks",
		botC: ["#7E8A4E", "#E9DCC0"],
		shoe: "boot",
		shoeC: ["#3A2A22", "#1E1716"],
		sock: ["#E2702E", .18],
		gear: [["g_aviator", "#6B4A30"], ["g_goggles", "#E2702E"]],
		print: {
			num: "0",
			word: "SCRAP WINGS",
			kind: "plain",
			c: "#E9DCC0"
		}
	},
	blackbox: {
		skin: "#8A5A3E",
		hair: "h_mohawk",
		hairC: "#E2702E",
		face: {
			iris: "#3A2A1A",
			lip: "#7E4A3E",
			brow: 1,
			browC: "#1A1210",
			jaw: .4,
			nose: .2,
			scar: "lip",
			mood: -.3
		},
		build: [
			.68,
			.04,
			0
		],
		top: "tank",
		topC: ["#E2702E", "#2E3324"],
		bottom: "shorts",
		botC: ["#2E3324", "#E2702E"],
		shoe: "high",
		shoeC: ["#7E8A4E", "#E2702E"],
		sleeveL: [
			"#2E3324",
			.02,
			.3
		],
		legging: ["#2E3324", .12],
		gear: [["x_kneepad", "#7E8A4E"]],
		print: {
			num: "01",
			word: "DO NOT OPEN",
			kind: "number",
			c: "#F6F0E4",
			c2: "#2E3324"
		},
		tattoo: ["#1a1210", "r"]
	},
	jetlag: {
		skin: "#E6BC93",
		hair: "h_spikes",
		hairC: "#1C1820",
		face: {
			iris: "#4A3A2A",
			lip: "#A06A5E",
			brow: .9,
			jaw: .1,
			nose: -.1,
			age: .6,
			mood: -.7,
			stubble: .6
		},
		build: [
			.55,
			.3,
			0
		],
		top: "longsleeve",
		topC: ["#7E8A4E", "#E9DCC0"],
		bottom: "pants",
		botC: ["#C9BC98", "#7E8A4E"],
		shoe: "low",
		shoeC: ["#E9DCC0", "#E2702E"],
		thick: true,
		gear: [["x_towel", "#7FB0C8"]],
		print: {
			num: "11",
			word: "SCRAP WINGS",
			kind: "split",
			c: "#F6F0E4",
			c2: "#5B6638"
		}
	},
	blackice: {
		skin: "#F1CDB6",
		hair: "h_long",
		hairC: "#1A2030",
		tipC: "#7FC4DE",
		face: {
			iris: "#6FB4D6",
			lip: "#D0405A",
			brow: .9,
			browC: "#1A2030",
			lash: 1,
			jaw: -.6,
			paint: "liner",
			paintC: "#1b2236"
		},
		build: [
			.32,
			.05,
			1
		],
		top: "hoodie",
		topC: ["#7FC4DE", "#F6F0E4"],
		bottom: "trunks",
		botC: ["#1E2C48", "#E8455A"],
		shoe: "high",
		shoeC: ["#F6F0E4", "#E8455A"],
		legging: ["#1E2C48", .06],
		glove: "#E8455A",
		gear: [["g_beanie", "#E8455A"], ["g_pom", "#F6F0E4"]],
		print: {
			num: "19",
			word: "THIN ICE",
			kind: "number",
			c: "#E8455A",
			c2: "#F6F0E4"
		}
	},
	cabinfever: {
		skin: "#E7B89A",
		hair: "h_curls",
		hairC: "#B5562A",
		beard: "b_full",
		beardC: "#C4622F",
		face: {
			iris: "#5F8F7A",
			lip: "#A65648",
			brow: 1.4,
			browC: "#9A4622",
			jaw: .3,
			nose: .5,
			mood: 1
		},
		build: [
			.6,
			.3,
			0
		],
		top: "vest",
		topC: ["#E8455A", "#F6F0E4"],
		under: ["longsleeve", "#E9DFC8"],
		bottom: "pants",
		botC: ["#3B4A66", "#7FC4DE"],
		shoe: "boot",
		shoeC: ["#8A5A34", "#F6F0E4"],
		thick: true,
		gear: [["g_lamp", "#7FC4DE"]],
		print: {
			num: "90",
			word: "THIN ICE",
			kind: "plain",
			c: "#F6F0E4"
		}
	},
	snowplow: {
		skin: "#EDB99C",
		hair: "h_tail",
		hairC: "#F0D58A",
		face: {
			iris: "#5A8FC0",
			lip: "#C24A54",
			brow: .9,
			browC: "#B89A50",
			lash: .6,
			jaw: .4,
			nose: 0,
			paint: "stripe",
			paintC: "#E8455A"
		},
		build: [
			.95,
			.25,
			.8
		],
		top: "tank",
		topC: ["#E8455A", "#7FC4DE"],
		bottom: "shorts",
		botC: ["#7FC4DE", "#F6F0E4"],
		shoe: "low",
		shoeC: ["#E8455A", "#F6F0E4"],
		thick: true,
		sock: ["#F6F0E4", .22],
		gear: [["g_muffs", "#F6F0E4"], ["x_scarf", "#7FC4DE"]],
		print: {
			num: "33",
			word: "THIN ICE",
			kind: "stripes",
			c: "#F6F0E4",
			c2: "#D2354B"
		}
	},
	squeegee: {
		skin: "#D9A47E",
		hair: "h_spikes",
		hairC: "#B6E03A",
		face: {
			iris: "#4A8A5A",
			lip: "#B0605A",
			brow: 1,
			browC: "#3A4A1A",
			jaw: -.4,
			nose: -.2,
			mood: .9
		},
		build: [
			.25,
			0,
			0
		],
		top: "tee",
		topC: ["#2A2140", "#B6E03A"],
		bottom: "shorts",
		botC: ["#B6E03A", "#2A2140"],
		shoe: "high",
		shoeC: ["#FF5FA8", "#F6F0E4"],
		sock: ["#FF5FA8", .24],
		glove: "#FF5FA8",
		gear: [["g_goggles", "#FF5FA8"]],
		print: {
			num: "6",
			word: "HOT WAX",
			kind: "splash",
			c: "#B6E03A",
			c2: "#4A3A70"
		}
	},
	twocoats: {
		skin: "#7A4A34",
		hair: "h_swoop",
		hairC: "#FF5FA8",
		tipC: "#FFB0D0",
		face: {
			iris: "#3A2416",
			lip: "#E0408A",
			brow: .9,
			browC: "#2A1420",
			lash: 1,
			jaw: -.3,
			paint: "halfmask",
			paintC: "#B6E03A"
		},
		build: [
			.42,
			.1,
			1
		],
		top: "jacket",
		topC: ["#FF5FA8", "#2A2140"],
		under: ["tank", "#B6E03A"],
		bottom: "pants",
		botC: ["#2A2140", "#FF5FA8"],
		shoe: "low",
		shoeC: ["#B6E03A", "#2A2140"],
		gear: [["g_shades", "#2A2140"], ["x_chain", "#B6E03A"]],
		print: {
			num: "22",
			word: "HOT WAX",
			kind: "plain",
			c: "#2A2140"
		}
	},
	fullservice: {
		skin: "#4A2F26",
		hair: "h_waves",
		hairC: "#120D0D",
		beard: "b_stache",
		beardC: "#120D0D",
		face: {
			iris: "#3A2418",
			lip: "#6E3A34",
			brow: 1.1,
			jaw: .6,
			nose: .3,
			age: .5,
			mood: .6
		},
		build: [
			.85,
			.6,
			0
		],
		top: "vest",
		topC: ["#2A2140", "#B6E03A"],
		under: ["tee", "#F6F0E4"],
		bottom: "pants",
		botC: ["#2A2140", "#B6E03A"],
		shoe: "boot",
		shoeC: ["#F6F0E4", "#2A2140"],
		glove: "#F6F0E4",
		gear: [["x_towel", "#FF5FA8"]],
		print: {
			num: "10",
			word: "HOT WAX",
			kind: "band",
			c: "#B6E03A",
			c2: "#2A2140"
		}
	},
	feedback: {
		skin: "#EAC1A6",
		hair: "h_puffs",
		hairC: "#FF4A3D",
		face: {
			iris: "#7A5AA0",
			lip: "#E03A40",
			brow: .9,
			browC: "#5A1A1A",
			lash: 1,
			jaw: -.4,
			paint: "dots",
			paintC: "#FF4A3D"
		},
		build: [
			.35,
			.1,
			1
		],
		top: "hoodie",
		topC: ["#1C1D28", "#FF4A3D"],
		bottom: "shorts",
		botC: ["#F6F0E4", "#1C1D28"],
		shoe: "high",
		shoeC: ["#FF4A3D", "#F6F0E4"],
		sock: ["#1C1D28", .24],
		gear: [["g_headset", "#F6F0E4"]],
		print: {
			num: "98",
			word: "DEAD AIR",
			kind: "number",
			c: "#FF4A3D",
			c2: "#F6F0E4"
		}
	},
	longwave: {
		skin: "#8E5E42",
		hair: "h_crop",
		hairC: "#C9C5C8",
		beard: "b_goatee",
		beardC: "#C9C5C8",
		face: {
			iris: "#4A3424",
			lip: "#7E4C40",
			brow: 1,
			browC: "#8A8488",
			jaw: .1,
			nose: .4,
			age: .8
		},
		build: [
			.38,
			0,
			0
		],
		top: "longsleeve",
		topC: ["#F6F0E4", "#FF4A3D"],
		bottom: "shorts",
		botC: ["#1C1D28", "#FF4A3D"],
		shoe: "low",
		shoeC: ["#1C1D28", "#F6F0E4"],
		legging: ["#1C1D28", .02],
		gear: [["g_shades", "#1C1D28"]],
		print: {
			num: "30",
			word: "DEAD AIR",
			kind: "stripes",
			c: "#1C1D28",
			c2: "#FF4A3D"
		}
	},
	groundwire: {
		skin: "#DBA27C",
		hair: "h_braids",
		hairC: "#3A2A20",
		tipC: "#FF4A3D",
		face: {
			iris: "#4E7A5A",
			lip: "#A84A44",
			brow: 1.1,
			lash: .6,
			jaw: .3,
			nose: .2,
			scar: "brow",
			paint: "eyeblack",
			paintC: "#15151d"
		},
		build: [
			.82,
			.08,
			.85
		],
		top: "tank",
		topC: ["#FF4A3D", "#1C1D28"],
		bottom: "pants",
		botC: ["#262834", "#FF4A3D"],
		shoe: "boot",
		shoeC: ["#C98A3A", "#1C1D28"],
		thick: true,
		tattoo: ["#1c1d28", "both"],
		glove: "#C98A3A",
		gear: [["g_hardhat", "#F6F0E4"], ["x_belt", "#C98A3A"]],
		print: {
			num: "220",
			word: "DEAD AIR",
			kind: "number",
			c: "#F6F0E4",
			c2: "#1C1D28"
		}
	}
}, 
// src/data/custom.ts
H_MIN = 1.55, H_MAX = 2.2;
var BUILT_IN = CHARS.slice();
var PERKS = BUILT_IN.map((c) => c.id), TRICK_IDS = BUILT_IN.map((c) => c.sigTrick), DUNK_IDS = [
	...new Set(BUILT_IN.map((c) => c.sigDunk)),
	"betweenlegs",
	"spin360mill"
];
var PARTS = {
	hair: [
		"",
		"h_buzz",
		"h_crop",
		"h_waves",
		"h_flat",
		"h_swoop",
		"h_curls",
		"h_spikes",
		"h_mohawk",
		"h_topknot",
		"h_bun",
		"h_afro",
		"h_puffs",
		"h_bob",
		"h_tail",
		"h_braids",
		"h_locs",
		"h_long"
	],
	beard: [
		"",
		"b_stache",
		"b_goatee",
		"b_full"
	],
	top: [
		"tank",
		"tee",
		"longsleeve",
		"hoodie",
		"vest",
		"jacket",
		"bib"
	],
	under: [
		"tank",
		"tee",
		"longsleeve"
	],
	bottom: [
		"shorts",
		"trunks",
		"pants"
	],
	shoe: [
		"high",
		"low",
		"boot"
	],
	print: [
		"number",
		"stripes",
		"circle",
		"split",
		"band",
		"splash",
		"plain"
	],
	gear: [
		"",
		"g_cap",
		"g_capback",
		"g_beanie",
		"g_pom",
		"g_band",
		"g_bucket",
		"g_hardhat",
		"g_captain",
		"g_aviator",
		"g_hood",
		"g_goggles",
		"g_shades",
		"g_glasses",
		"g_headset",
		"g_muffs",
		"g_lamp",
		"g_mask",
		"x_scarf",
		"x_chain",
		"x_kneepad",
		"x_belt",
		"x_towel",
		"x_life"
	],
	paint: [
		"none",
		"eyeblack",
		"stripe",
		"dots",
		"soot",
		"liner",
		"star",
		"halfmask"
	],
	scar: [
		"none",
		"brow",
		"cheek",
		"lip"
	]
};
var SKINS = [
	"#F6D9C4",
	"#F1CDB6",
	"#E9C9A0",
	"#E6B391",
	"#DDB08F",
	"#D89A78",
	"#C98F6B",
	"#C68A62",
	"#A06A48",
	"#8A5A3E",
	"#7B4B33",
	"#6E432D",
	"#54372A",
	"#3F2A24"
];
var clamp$1 = (v, a, b) => Math.min(b, Math.max(a, v));
/** A body has a price: tall and heavy is slow, short does not dunk. */
function capOf(k, h, w) {
	const over = Math.max(0, w / (h * h) - 24);
	if (k === "speed") return Math.round(clamp$1(99 - Math.max(0, h - 1.72) * 78 - over * 2.2, 40, 99));
	if (k === "dribbling") return Math.round(clamp$1(99 - Math.max(0, h - 1.86) * 95, 60, 99));
	if (k === "dunking") return Math.round(clamp$1(40 + (h - 1.64) * 175, 26, 99));
	if (k === "blocking" || k === "rebounds") return Math.round(clamp$1(46 + (h - 1.64) * 140, 34, 99));
	if (k === "strength") return Math.round(clamp$1(44 + (w - 55) * 1.1, 36, 99));
	return 99;
}
var spent = (s) => STAT_KEYS.reduce((a, k) => a + s[k], 0);
/** Brings stats under their caps and the budget. */
function fit(s, h, w) {
	const o = { ...s };
	for (const k of STAT_KEYS) o[k] = Math.round(clamp$1(Number(o[k]) || 50, 20, capOf(k, h, w)));
	for (let guard = 0; spent(o) > 670 && guard < 2e3; guard++) {
		const k = STAT_KEYS[guard % STAT_KEYS.length];
		if (o[k] > 20) o[k]--;
	}
	return o;
}
/** Names people type: capitals, digits and a little punctuation, and nothing you would not shout across a court. */
function cleanName(x, max = 13) {
	const t = String(x ?? "").toUpperCase().normalize("NFKD").replace(/[^A-Z0-9 .'-]/g, "").replace(/\s+/g, " ").trim().slice(0, max).trim(), flat = t.replace(/0/g, "O").replace(/1/g, "I").replace(/3/g, "E").replace(/4/g, "A").replace(/5/g, "S").replace(/[^A-Z]/g, "").replace(/(.)\1+/g, "$1");
	return /FUCK|FUK|SHIT|CUNT|NIG(ER|A)|FAG(OT)?|HITLER|NAZI|RAPIST|WHORE|SLUT|BITCH|PENIS|DICK|PORN|KIKE|RETARD|HURENS|FICK|FOTZE/.test(flat) ? "" : t;
}
var hex = (x, d) => typeof x === "string" && /^#[0-9a-fA-F]{6}$/.test(x) ? x : d, num = (x, a, b, d) => typeof x === "number" && Number.isFinite(x) ? clamp$1(x, a, b) : d;
var one = (x, L, d) => L.includes(x) ? x : d, pair = (x, a, b) => {
	const p = Array.isArray(x) ? x : [];
	return [hex(p[0], a), hex(p[1], b)];
};
/** Reads a look from outside (storage, network) and keeps only what the game knows. */
function cleanLook(x) {
	const l = x && typeof x === "object" ? x : {}, f = l.face ?? {}, b = Array.isArray(l.build) ? l.build : [], B = l.body ?? {}, p = l.print ?? {}, top = one(l.top, PARTS.top, "tank"), open = [
		"jacket",
		"vest",
		"bib"
	].includes(top);
	const o = {
		skin: hex(l.skin, SKINS[6]),
		hair: one(l.hair, PARTS.hair, ""),
		hairC: hex(l.hairC, "#241A2E"),
		build: [
			num(b[0], 0, 1, .5),
			num(b[1], 0, 1, .1),
			num(b[2], 0, 1, 0)
		],
		body: {
			sh: num(B.sh, -1, 1, 0),
			ch: num(B.ch, -1, 1, 0),
			be: num(B.be, -1, 1, 0),
			hi: num(B.hi, -1, 1, 0),
			ar: num(B.ar, -1, 1, 0),
			le: num(B.le, -1, 1, 0),
			hd: num(B.hd, -1, 1, 0)
		},
		face: {
			iris: hex(f.iris, "#3A2418"),
			lip: hex(f.lip, "#9A5A50"),
			brow: num(f.brow, .4, 1.6, 1),
			jaw: num(f.jaw, -1, 1, 0),
			chin: num(f.chin, -1, 1, 0),
			nose: num(f.nose, -1, 1, 0),
			age: num(f.age, 0, 1, 0),
			lash: num(f.lash, 0, 1, 0),
			stubble: num(f.stubble, 0, 1, 0),
			freckles: num(f.freckles, 0, 1, 0),
			mood: num(f.mood, -1, 1, 0),
			paint: one(f.paint, PARTS.paint, "none"),
			paintC: hex(f.paintC, "#1C1D28"),
			scar: one(f.scar, PARTS.scar, "none")
		},
		top,
		topC: pair(l.topC, "#1C1D28", "#FF4A3D"),
		bottom: one(l.bottom, PARTS.bottom, "shorts"),
		botC: pair(l.botC, "#1C1D28", "#F6F0E4"),
		shoe: one(l.shoe, PARTS.shoe, "high"),
		shoeC: pair(l.shoeC, "#F6F0E4", "#FF4A3D"),
		thick: !!l.thick,
		print: {
			num: String(p.num ?? "1").replace(/\D/g, "").slice(0, 2) || "0",
			word: cleanName(p.word, 12),
			kind: one(p.kind, PARTS.print, "number"),
			c: hex(p.c, "#F6F0E4"),
			c2: hex(p.c2, "#FF4A3D")
		},
		gear: []
	};
	if (l.tipC) o.tipC = hex(l.tipC, o.hairC);
	const be = one(l.beard, PARTS.beard, "");
	if (be) {
		o.beard = be;
		o.beardC = hex(l.beardC, o.hairC);
	}
	if (f.browC) o.face.browC = hex(f.browC, o.hairC);
	if (open || l.under) o.under = [one(l.under?.[0], PARTS.under, "tee"), hex(l.under?.[1], "#F6F0E4")];
	if (Array.isArray(l.gear)) for (const g of l.gear.slice(0, 3)) {
		const k = one(g?.[0], PARTS.gear, "");
		if (k && !o.gear.some(([q]) => q === k)) o.gear.push([k, hex(g[1], "#F2C230")]);
	}
	if (l.sock) o.sock = [hex(l.sock[0], "#F6F0E4"), num(l.sock[1], .05, .27, .15)];
	if (l.legging) o.legging = [hex(l.legging[0], "#1C1D28"), num(l.legging[1], .02, .3, .12)];
	if (l.glove) o.glove = hex(l.glove, "#1C1D28");
	if (Array.isArray(l.tattoo)) o.tattoo = [hex(l.tattoo[0], "#1c1118"), one(l.tattoo[1], [
		"l",
		"r",
		"both"
	], "l")];
	for (const k of ["sleeveL", "sleeveR"]) {
		const s = l[k];
		if (s) o[k] = [
			hex(s[0], "#F6F0E4"),
			num(s[1], 0, .3, .05),
			num(s[2], 0, .3, .3)
		];
	}
	return o;
}
/** Checks a character from outside. Everything illegal is replaced, so the result is always playable. */
function cleanOwn(x) {
	const o = x && typeof x === "object" ? x : {}, h = Math.round(num(o.height, H_MIN, H_MAX, 1.86) * 100) / 100, w = Math.round(num(o.weight, 45, 150, 82));
	return {
		id: /^own-[a-z0-9]{4,12}$/.test(String(o.id)) ? o.id : "own-" + Math.random().toString(36).slice(2, 10).padEnd(4, "0"),
		name: cleanName(o.name) || "NOBODY",
		pos: one(o.pos, [
			"guard",
			"wing",
			"big"
		], "wing"),
		height: h,
		weight: w,
		hand: o.hand === -1 ? -1 : 1,
		stats: fit(o.stats ?? {}, h, w),
		perk: one(o.perk, PERKS, PERKS[0]),
		trick: one(o.trick, TRICK_IDS, TRICK_IDS[0]),
		dunk: one(o.dunk, DUNK_IDS, "onehand"),
		look: cleanLook(o.look)
	};
}
/** CPU habits that follow from the numbers. */
function personaOf(s) {
	const n = (v) => clamp$1((v - 25) / 72, .12, .95);
	return {
		shoot: n((s.shooting + s.deep) / 2),
		drive: n((s.dunking + s.speed) / 2),
		pass: n(s.passing),
		trick: n(s.dribbling),
		gamble: n(s.defense) * .7,
		block: n(s.blocking),
		cut: n((s.speed + s.dunking) / 2) * .8
	};
}
var toChar = (o) => ({
	id: o.id,
	crew: "own",
	pos: o.pos,
	height: o.height,
	weight: o.weight,
	hand: o.hand,
	stats: o.stats,
	perk: BUILT_IN.find((c) => c.id === o.perk).perk,
	sigTrick: o.trick,
	sigDunk: o.dunk,
	persona: personaOf(o.stats)
});
({ ...LOOKS });
// src/data/tuning.ts
/** Every gameplay number of the game. Meters, seconds, stats 20..99 (n = 0..1 normalised). */
var TUNE = {
	step: 1 / 60,
	court: {
		hx: 12,
		hz: 7,
		rimX: 10.425,
		rimY: 3.05,
		rimR: .23,
		tube: .012,
		boardX: 10.8,
		boardHalfW: .9,
		boardY0: 2.9,
		boardY1: 3.95,
		boardT: .05,
		arc: 6.2,
		fenceX: 13,
		fenceZ: 8,
		keyLen: 5.8,
		keyHalfW: 2.45
	},
	ball: {
		r: .12,
		g: 9.81,
		floorE: .76,
		floorFriction: .93,
		rimE: .52,
		boardE: .66,
		fenceE: .48,
		airDrag: .05,
		roll: .55,
		netDamp: .86,
		netFall: -4.2,
		cineG: 4.6
	},
	move: {
		jog: [3.9, 4.9],
		turbo: [5.7, 7.5],
		ballMul: .94,
		stanceMul: .66,
		shieldMul: .5,
		backMul: .82,
		accel: [19, 27],
		brake: 30,
		turn: 13,
		bodyR: .36,
		plantSpeed: 4.2,
		plantTime: .09,
		fastBreak: 6
	},
	stamina: {
		max: 100,
		burn: 17,
		refill: 15,
		refillIdle: 21,
		min: 12,
		low: 28,
		jump: 3,
		steal: 11,
		shove: 9,
		block: 6,
		dive: 12
	},
	input: {
		buffer: .12,
		dead: .22
	},
	jump: {
		g: 10.4,
		shot: [2.75, 3.35],
		block: [3.5, 4.9],
		rebound: [3.3, 4.6],
		tip: 4.4,
		landT: .12
	},
	shot: {
		gather: .14,
		perfect: .07,
		good: .16,
		windowByStat: [.72, 1.34],
		fakeTap: .1,
		minT: .2,
		lateAuto: .24,
		apexAt: .93,
		perfectCut: .5,
		goodMul: 1,
		slightMul: .8,
		badMul: .42,
		badAt: .2,
		mid: {
			near: [.55, .9],
			far: [.35, .68],
			d0: 2,
			d1: 6.2
		},
		deep: {
			at: [.13, .47],
			perM: .05,
			from: 6.6
		},
		contest: .62,
		contestR: 2.4,
		contestR0: .55,
		behind: .45,
		fade: {
			mul: .86,
			contestMul: .5,
			back: 2.3
		},
		floater: {
			mul: .93,
			contestMul: .72,
			min: 2.9,
			max: 5.2
		},
		hook: {
			mul: .95,
			contestMul: .45,
			max: 3.7
		},
		catchBonus: 1.07,
		catchWindow: .75,
		fatigueMul: .84,
		movingMul: .92,
		min: .02,
		max: .97,
		airball: .1,
		apexBase: .55,
		apexPerM: .115
	},
	layup: {
		range: 3.4,
		near: 1.5,
		towards: 1.1,
		dur: .72,
		release: .44,
		base: [.74, .95],
		contest: .5,
		euroContest: .24,
		step: .2
	},
	dunk: {
		minStat: 54,
		range: [2.8, 4.4],
		specialRange: 7.4,
		runSpeed: 3.4,
		near: .75,
		slamY: 3.24,
		flight: [.46, .66],
		showExtra: .17,
		letGo: .05,
		quickTap: .2,
		hang: .22,
		showHang: .5,
		blockBase: .2,
		blockByStat: .55,
		dunkResist: .42,
		blockR: 1.35,
		timing: [.06, .5],
		poster: 1.05,
		posterStand: .25
	},
	oop: {
		range: 5.2,
		minStat: 40,
		meetY: 3.3,
		meetBack: .55,
		minT: .62,
		maxT: 1.15,
		speed: 8.2,
		interceptR: .62,
		guardR: 1.7
	},
	pass: {
		speed: [11.5, 15.5],
		windup: .11,
		turboWindup: .19,
		dur: .3,
		catchR: .85,
		err: [.42, .06],
		turboErr: 1.8,
		bounceMul: .78,
		lobAngle: 1.5,
		icR: .62,
		icBase: .08,
		icByStat: .36,
		shovel: 2.8,
		overhead: 8,
		aimCone: 2.4
	},
	trick: {
		chain: .25,
		repeat: .5,
		defR: 2.1,
		styleR: 3.2,
		leanV: 1.1,
		lean: .55,
		reach: .75,
		stanceCut: .62,
		statGap: .7,
		chainBreak: .12,
		max: .72,
		stumble: 1.6,
		fallT: 1.55,
		stumbleT: .5,
		burst: 1.2
	},
	steal: {
		r: 1.18,
		dur: .44,
		hitFrom: .07,
		hitTo: .2,
		base: .17,
		byStat: .3,
		resist: .24,
		shieldMul: .3,
		runMul: 1.2,
		standMul: .85,
		trickFall: .42,
		missStun: .3,
		holdMul: .55,
		clean: .6
	},
	block: {
		dur: .75,
		r: [.3, .46],
		base: .1,
		byStat: .42,
		resist: .14,
		age: .34
	},
	shove: {
		r: 1.05,
		dur: .5,
		hitAt: .13,
		down: 1.42,
		fumble: .34,
		missStun: .42,
		stumbleT: .55,
		downT: 1.25,
		push: 3.4
	},
	loose: {
		grabR: .72,
		reachUp: .16,
		fast: 10.5,
		fumble: .35,
		diveR: 3.3,
		diveMin: 1.1,
		dive: .55
	},
	rules: {
		clock: 20,
		red: 8,
		target: 21,
		tipT: 1.1,
		afterScore: .55,
		inboundMax: 4.2,
		violationT: 1.5,
		overT: 3.4,
		maxMinutes: 25,
		checkImmune: 1.4
	},
	style: {
		full: 100,
		trick: 3.4,
		dunk: 11,
		show: 7,
		poster: 12,
		oop: 13,
		block: 9,
		steal: 8,
		deep: 6,
		perfect: 4,
		offPass: 3,
		ankle: 10,
		turboPass: 2,
		behind: .045,
		loseGive: .4,
		startHouse: .5,
		endGift: .25
	},
	special: {
		dur: 10,
		blackout: { bonus: 2 },
		fever: {
			bonus: 1,
			cut: .22,
			add: .1
		},
		lowgrav: {
			g: .46,
			bonus: 2,
			jump: 1.12,
			resist: .6
		},
		cold: {
			speed: .3,
			shot: .4
		},
		tremor: {
			cost: .5,
			down: 2.1,
			bonus: 1,
			r: 30
		}
	},
	/** House rules, one per court. Values are factors, except startCharge, specialDur (both 0..1) and chain (step of the trick chain). */
	courts: {
		ferry: {
			bounce: 1.32,
			deep: 1.05
		},
		depot: { refill: 1.3 },
		observatory: { jump: 1.18 },
		breakwater: {
			deep: .93,
			wind: 1
		},
		funicular: { fast: 1.12 },
		boneyard: {
			burn: 1.15,
			charge: 1.2
		},
		ice: {
			grip: .65,
			ankle: 1.2
		},
		carwash: { steal: 1.2 },
		dyeworks: { chain: .4 },
		mast: {
			startCharge: .5,
			specialDur: 1.2
		}
	},
	ai: {
		react: [.44, .13],
		think: [.34, .13],
		relErr: [.1, .034],
		contest: [.45, .97],
		bite: [.62, .2],
		evNoise: [.22, .05],
		gap: 1.25,
		helpR: 5.2,
		turboUse: [.5, 1]
	}
};
var lerp = (a, b, t) => a + (b - a) * t;
var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
/** Stat 20..99 to 0..1. */
var n01 = (stat) => clamp((stat - 20) / 79, 0, 1);
var rng2 = (r, t) => r[0] + (r[1] - r[0]) * t;
// src/data/moves.ts
var t = (id, dir, turbo, dur, cancel, fwd, side, cost, style, brk, swap) => ({
	id,
	dir,
	turbo,
	dur,
	cancel,
	fwd,
	side,
	cost,
	style,
	brk,
	swap
});
var TRICKS = Object.fromEntries([
	t("cross", "side", false, .38, .24, .35, 1.05, 2, 1, .0546, true),
	t("between", "side", false, .42, .27, .3, .95, 2, 1.1, .0546, true),
	t("behind", "side", false, .44, .28, .45, 1, 2, 1.2, .0588, true),
	t("inout", "fwd", false, .38, .24, 1.15, .25, 2, 1, .0546, false),
	t("stepback", "back", false, .44, .26, -1.6, 0, 4, 1.2, .0672, false),
	t("hesi", "none", false, .42, .24, .2, 0, 1, .8, .0462, false),
	t("spin", "side", true, .56, .4, 1.35, 1, 9, 1.8, .084, true),
	t("dblcross", "side", true, .54, .36, .55, 1.35, 8, 1.8, .0966, false),
	t("nutmeg", "fwd", true, .62, .48, 2.1, .45, 11, 2.6, .101, false),
	t("around", "fwd", true, .62, .46, 1.9, .8, 10, 2.3, .084, false),
	t("snatch", "back", true, .48, .28, -2, .3, 8, 1.8, .0966, true),
	t("sig", "none", true, .78, .58, .9, .5, 12, 3.4, .134, true)
].map((d) => [d.id, d]));
/** Which trick follows which when the same direction is pressed again. */
var TRICK_ROTATION = {
	side: [
		"cross",
		"between",
		"behind"
	],
	fwd: ["inout"],
	back: ["stepback"],
	none: ["hesi"],
	"side+": ["dblcross", "spin"],
	"fwd+": ["around", "nutmeg"],
	"back+": ["snatch"],
	"none+": ["hesi"]
};
var d = (id, fam, show, stat, style, hands, turn = 0) => ({
	id,
	fam,
	show,
	stat,
	style,
	hands,
	turn
});
/** turn = body rotation around the vertical axis during the flight, in half turns. */
var DUNKS = Object.fromEntries([
	d("onehand", "power", false, 54, 1, 1),
	d("twohand", "power", false, 54, 1, 2),
	d("tomahawk", "power", false, 66, 1.2, 1),
	d("cradle", "power", true, 60, 1.6, 1),
	d("windmill", "power", true, 72, 1.9, 1),
	d("doublepump", "power", true, 66, 1.7, 2),
	d("betweenlegs", "power", true, 88, 2.6, 1),
	d("reverse", "reverse", false, 54, 1.3, 2, 1),
	d("revwindmill", "reverse", true, 74, 2.1, 1, 1),
	d("scoopback", "reverse", true, 60, 1.8, 1, 1),
	d("spin180", "spin", false, 58, 1.5, 1, 1),
	d("spin360", "spin", true, 70, 2.1, 1, 2),
	d("spin360mill", "spin", true, 90, 2.8, 1, 2),
	d("comet", "special", true, 0, 3.4, 1, 0),
	d("meteor", "special", true, 0, 3.4, 2, 0),
	d("orbit", "special", true, 0, 3.6, 1, 4),
	d("icebreaker", "special", true, 0, 3.2, 2, 1),
	d("quake", "special", true, 0, 3.2, 2, 2),
	d("oopone", "oop", false, 0, 1.6, 1),
	d("ooptwo", "oop", false, 0, 1.6, 2),
	d("oopreverse", "oop", false, 0, 2, 2, 1),
	d("oopmill", "oop", false, 0, 2.3, 1),
	d("ooptip", "oop", false, 0, 1.4, 1)
].map((x) => [x.id, x]));
var SPECIALS = [
	"blackout",
	"fever",
	"lowgrav",
	"cold",
	"tremor"
];
var SPECIAL_DUNK = {
	blackout: "comet",
	fever: "meteor",
	lowgrav: "orbit",
	cold: "icebreaker",
	tremor: "quake"
};
// src/sim/util.ts
/** Seeded generator (mulberry32). Its whole state is one number inside the match state. */
function rand(s) {
	s.rng = s.rng + 0x6d2b79f5 | 0;
	let t = Math.imul(s.rng ^ s.rng >>> 15, 1 | s.rng);
	t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
	return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
var gauss = (s) => Math.sqrt(-2 * Math.log(1 - rand(s))) * Math.cos(6.283185307 * rand(s));
var pick = (s, a) => a[Math.floor(rand(s) * a.length)];
var hyp = (x, z) => Math.sqrt(x * x + z * z);
var wrap = (a) => {
	while (a > Math.PI) a -= 2 * Math.PI;
	while (a < -Math.PI) a += 2 * Math.PI;
	return a;
};
/** Side the crew attacks: +1 is the hoop at +x. */
var side = (team) => team === 0 ? 1 : -1;
var rimX = (team) => side(team) * TUNE.court.rimX;
var rimDist = (p, team) => hyp(p.x - rimX(team), p.z);
var isDeep = (p, team) => rimDist(p, team) > TUNE.court.arc;
var char = (s, p) => s.setup.chars[p.i];
var rule = (s, k, d = 0) => s.setup.rules.houseRule ? s.setup.court[k] ?? d : d;
/** Height of the hand when the arm is stretched up. */
var isOff = (s, i) => s.setup.sandbox?.[i] === "off";
var reach = (c) => c.height * 1.31;
function emit(s, t, p = -1, q = -1, v = 0, str = "", x = s.ball.x, y = s.ball.y, z = s.ball.z) {
	s.ev.push({
		t,
		p,
		q,
		v,
		s: str,
		x,
		y,
		z
	});
}
/** Perk factor for one key: 1 when the perk is not active. */
function mod(s, p, k) {
	const perk = char(s, p).perk, v = perk.mods[k];
	if (v === void 0) return 1;
	const diff = s.score[p.team] - s.score[1 - p.team];
	let on = false;
	switch (perk.when) {
		case "always":
			on = true;
			break;
		case "behind":
			on = diff < 0;
			break;
		case "ahead":
			on = diff > 0;
			break;
		case "late":
			on = Math.max(s.score[0], s.score[1]) >= s.setup.rules.target - 5;
			break;
		case "catch":
			on = p.catchT < 1.2;
			break;
		case "firstTrick":
			on = p.tricks <= 1;
			break;
		case "chain":
			on = s.chain >= 2;
			break;
		case "fresh":
			on = p.stamina > 70;
			break;
		case "tired":
			on = p.stamina < 40;
			break;
		case "clock":
			on = s.clock < 7;
			break;
		case "ownHalf":
			on = p.x * side(p.team) < 0;
			break;
		case "corner":
			on = Math.abs(p.z) > 4.6;
			break;
		case "close": on = rimDist(p, p.team) < 3.5 || rimDist(p, 1 - p.team) < 3.5;
	}
	return on ? 1 + v : 1;
}
var special = (s, id, team) => s.special !== null && s.special.id === id && (team === void 0 || s.special.team === team);
// src/sim/ball.ts
var C$1 = TUNE.court, K = TUNE.ball;
var HIT = {
	RIM: 1,
	BOARD: 2,
	FLOOR: 4,
	FENCE: 8,
	SCORE: 16
};
function bounce(b, nx, ny, nz, pen, e, fr) {
	b.x += nx * pen;
	b.y += ny * pen;
	b.z += nz * pen;
	const vn = b.vx * nx + b.vy * ny + b.vz * nz;
	if (vn >= 0) return false;
	const tx = b.vx - vn * nx, ty = b.vy - vn * ny, tz = b.vz - vn * nz;
	b.vx = tx * fr - vn * e * nx;
	b.vy = ty * fr - vn * e * ny;
	b.vz = tz * fr - vn * e * nz;
	return true;
}
function box(b, x0, x1, y0, y1, hz, e) {
	const cx = Math.min(Math.max(b.x, x0), x1), cy = Math.min(Math.max(b.y, y0), y1), cz = Math.min(Math.max(b.z, -hz), hz);
	const dx = b.x - cx, dy = b.y - cy, dz = b.z - cz, d2 = dx * dx + dy * dy + dz * dz;
	if (d2 >= K.r * K.r) return false;
	if (d2 < 1e-10) return bounce(b, b.x > 0 ? -1 : 1, 0, 0, K.r, e, .98);
	const d = Math.sqrt(d2);
	return bounce(b, dx / d, dy / d, dz / d, K.r - d, e, .98);
}
/** Advance the ball by h seconds. Exact for constant acceleration, so solved arcs land where they were aimed. */
function flyStep(b, h, floorE) {
	let hit = 0;
	const py = b.y;
	b.x += b.vx * h;
	b.z += b.vz * h + .5 * b.wind * h * h;
	b.y += b.vy * h - .5 * b.g * h * h;
	b.vy -= b.g * h;
	b.vz += b.wind * h;
	if (b.y > C$1.boardY0 - .7 && Math.abs(b.x) > C$1.rimX - .6) {
		const s = b.x > 0 ? 1 : -1, rx = s * C$1.rimX;
		const dx = b.x - rx, dh = Math.sqrt(dx * dx + b.z * b.z);
		if (dh > 1e-6 && !b.scored) {
			const px = rx + dx / dh * C$1.rimR, pz = b.z / dh * C$1.rimR;
			const ex = b.x - px, ey = b.y - C$1.rimY, ez = b.z - pz, d = Math.sqrt(ex * ex + ey * ey + ez * ez), R = K.r + C$1.tube;
			if (d < R && d > 1e-6 && bounce(b, ex / d, ey / d, ez / d, R - d, K.rimE, .97)) hit |= HIT.RIM;
		}
		if (box(b, s > 0 ? C$1.boardX : -C$1.boardX - C$1.boardT, s > 0 ? C$1.boardX + C$1.boardT : -C$1.boardX, C$1.boardY0, C$1.boardY1, C$1.boardHalfW, K.boardE)) hit |= HIT.BOARD;
		if (!b.scored) {
			if (box(b, s > 0 ? C$1.rimX + C$1.rimR : -C$1.boardX, s > 0 ? C$1.boardX : -C$1.rimX - C$1.rimR, C$1.rimY - .03, C$1.rimY, .05, K.rimE)) hit |= HIT.RIM;
		}
		if (!b.scored && py >= C$1.rimY && b.y < C$1.rimY && dh < C$1.rimR && b.vy < 0) {
			b.scored = true;
			hit |= HIT.SCORE;
		}
		if (b.scored && b.y < C$1.rimY && b.y > C$1.rimY - .5 && dh < C$1.rimR + .1) {
			b.vx = b.vx * K.netDamp - dx * .4;
			b.vz = b.vz * K.netDamp - b.z * .4;
			if (b.vy < K.netFall) b.vy = K.netFall;
		}
	}
	if (b.y < K.r) {
		b.y = K.r;
		if (b.vy < 0) {
			const v = -b.vy;
			b.vy = v > .7 ? v * floorE : 0;
			const f = v > .7 ? K.floorFriction : 1 - K.roll * h;
			b.vx *= f;
			b.vz *= f;
			if (v > .7) hit |= HIT.FLOOR;
		}
	}
	const fx = C$1.fenceX - K.r, fz = C$1.fenceZ - K.r;
	if (Math.abs(b.x) > fx) {
		const s = Math.sign(b.x);
		b.x = s * fx;
		if (b.vx * s > 0) {
			b.vx *= -K.fenceE;
			hit |= HIT.FENCE;
		}
	}
	if (Math.abs(b.z) > fz) {
		const s = Math.sign(b.z);
		b.z = s * fz;
		if (b.vz * s > 0) {
			b.vz *= -K.fenceE;
			hit |= HIT.FENCE;
		}
	}
	return hit;
}
var G = {
	x: 0,
	y: 0,
	z: 0,
	vx: 0,
	vy: 0,
	vz: 0,
	g: 9.81,
	wind: 0,
	scored: false
};
function ghost(b) {
	G.x = b.x;
	G.y = b.y;
	G.z = b.z;
	G.vx = b.vx;
	G.vy = b.vy;
	G.vz = b.vz;
	G.g = b.g;
	G.wind = b.wind;
	G.scored = b.scored;
	return G;
}
/** Runs the same physics ahead. Result: contacts until the ball scored, reached the floor or 5 s passed. */
function foresee(b, floorE) {
	const g = ghost(b);
	let hits = 0, first = 0, t = 0;
	while (t < 5) {
		const h = flyStep(g, 1 / 120, floorE);
		if (h) {
			hits |= h;
			if (!first) first = h;
			if (h & (HIT.SCORE | HIT.FLOOR)) break;
		}
		t += 1 / 120;
	}
	return {
		hits,
		first,
		t
	};
}
/** Where a flying ball comes down to height y the next time. */
function landing(b, y, floorE, out) {
	const g = ghost(b);
	let t = 0;
	while (t < 5) {
		flyStep(g, 1 / 60, floorE);
		t += 1 / 60;
		if (g.vy < 0 && g.y <= y) break;
	}
	out.x = g.x;
	out.z = g.z;
	out.t = t;
}
/** Launch velocity for an arc from the ball's position through a target with the given peak height. */
function solveArc(b, tx, ty, tz, peak) {
	const top = Math.max(peak, b.y + .05, ty + .05);
	const vy = Math.sqrt(2 * b.g * (top - b.y)), t = vy / b.g + Math.sqrt(2 * (top - ty) / b.g);
	b.vy = vy;
	b.vx = (tx - b.x) / t;
	b.vz = (tz - b.z - .5 * b.wind * t * t) / t;
	return t;
}
// src/sim/shot.ts
var S = TUNE.shot, C = TUNE.court;
function shotJump(s, p) {
	return rng2(TUNE.jump.shot, n01(char(s, p).stats.shooting)) * jumpMul(s, p);
}
function jumpMul(s, p) {
	return (1 + rule(s, "jump") * .5) * mod(s, p, "jump") * (special(s, "lowgrav", p.team) ? TUNE.special.lowgrav.jump : 1);
}
var playerG = (s, p) => TUNE.jump.g * (special(s, "lowgrav", p.team) ? TUNE.special.lowgrav.g : 1);
/** Second (after the button went down) at which the release is perfect. */
var perfectTime = (s, p) => S.gather + shotJump(s, p) / playerG(s, p) * S.apexAt;
function windows(s, p) {
	const m = rng2(S.windowByStat, n01(char(s, p).stats.shooting)) * mod(s, p, "window") * (special(s, "fever", p.team) ? 1.5 : 1);
	return {
		perfect: S.perfect * m / 2,
		good: S.good * m / 2
	};
}
/** 0 = nobody near, 1 = hand in the face. */
function contestOn(s, p, releaseY) {
	let c = 0, by = -1;
	const rx = rimX(p.team) - p.x, rz = -p.z, rl = hyp(rx, rz) || 1;
	for (const d of s.p) {
		if (d.team === p.team || d.act === "fall" || d.act === "stumble") continue;
		const ex = d.x - p.x, ez = d.z - p.z, l = hyp(ex, ez);
		if (l > S.contestR) continue;
		const near = 1 - clamp((l - S.contestR0) / (S.contestR - S.contestR0), 0, 1);
		const front = l < .01 ? 1 : (ex * rx + ez * rz) / (l * rl);
		const v = near * clamp(((d.act === "block" || d.y > .05 ? reach(char(s, d)) + d.y : char(s, d).height * (d.stance ? 1.12 : 1.02)) - (releaseY - .55)) / .7, .12, 1) * lerp(S.behind, 1, clamp(front * .5 + .5, 0, 1)) * mod(s, d, "contest") * lerp(.8, 1.12, n01(char(s, d).stats.defense));
		if (v > c) {
			c = v;
			by = d.i;
		}
	}
	return {
		c: clamp(c, 0, 1),
		by
	};
}
/** Full breakdown of the chance to score. err = release error in seconds, null for shots without timing. */
function odds(s, p, type, err, releaseY) {
	const c = char(s, p), d = rimDist(p, p.team), deep = isDeep(p, p.team);
	const sh = n01(c.stats.shooting), dp = n01(c.stats.deep);
	let base, kind = 1, cm = 1;
	if (type === "layup" || type === "euro" || type === "revlayup") {
		base = lerp(TUNE.layup.base[0], TUNE.layup.base[1], n01((c.stats.dunking + c.stats.dribbling) / 2)) * mod(s, p, "layup");
		kind = type === "revlayup" ? .97 : 1;
		cm = type === "euro" ? TUNE.layup.euroContest / TUNE.layup.contest : TUNE.layup.contest / S.contest;
	} else if (deep) base = (rng2(S.deep.at, dp) - Math.max(0, d - S.deep.from) * S.deep.perM) * mod(s, p, "deep") * (1 + rule(s, "deep"));
	else {
		const k = clamp((d - S.mid.d0) / (S.mid.d1 - S.mid.d0), 0, 1);
		base = lerp(rng2(S.mid.near, sh), rng2(S.mid.far, sh), k);
	}
	base = Math.max(base, .03) * mod(s, p, "shot");
	if (type === "fade") {
		kind = S.fade.mul;
		cm = S.fade.contestMul;
	} else if (type === "floater") {
		kind = S.floater.mul;
		cm = S.floater.contestMul;
	} else if (type === "hook") {
		kind = S.hook.mul;
		cm = S.hook.contestMul;
	}
	let timing = 1, label = "";
	const w = windows(s, p);
	if (err !== null) {
		const a = Math.abs(err);
		if (a <= w.perfect) {
			timing = 2;
			label = "perfect";
		} else if (a <= w.good) {
			timing = S.goodMul;
			label = "good";
		} else {
			const k = clamp((a - w.good) / S.badAt, 0, 1);
			timing = lerp(S.slightMul, S.badMul, k);
			label = err < 0 ? k > .5 ? "veryEarly" : "early" : k > .5 ? "veryLate" : "late";
		}
	}
	const co = contestOn(s, p, releaseY).c, contest = 1 - S.contest * cm * co;
	const fatigue = p.stamina < TUNE.stamina.low ? lerp(1, S.fatigueMul, clamp((TUNE.stamina.low - p.stamina) / TUNE.stamina.low, 0, 1) * mod(s, p, "fatigue")) : 1;
	const catchB = p.catchT < S.catchWindow && type === "jumper" ? S.catchBonus : 1;
	let q = base * kind * contest * fatigue * catchB;
	if (timing > 1) q = 1 - (1 - q) * S.perfectCut;
	else q *= timing;
	let sp = 1;
	if (special(s, "fever", p.team)) {
		const n = 1 - (1 - q) * TUNE.special.fever.cut + 0;
		sp = n / Math.max(q, .01);
		q = n;
	}
	if (special(s, "cold", 1 - p.team)) {
		sp = TUNE.special.cold.shot;
		q *= sp;
	}
	const prob = clamp(q, S.min, S.max);
	return {
		by: p.i,
		type,
		dist: d,
		base,
		timing,
		contest,
		kind,
		fatigue,
		court: 1 + rule(s, deep ? "deep" : "jump") * (deep ? 1 : 0),
		perk: catchB,
		special: sp,
		p: prob,
		err: err ?? 0,
		label,
		made: false
	};
}
/** Decides the result, then looks for a real arc that produces it. The ball must already sit at the release point. */
function launch(s, p, type, o, val, assist) {
	const b = s.ball, floorE = TUNE.ball.floorE;
	const make = rand(s) < o.p;
	o.made = make;
	const rx = rimX(p.team), sd = side(p.team), d = o.dist, close = type.includes("layup") || type === "euro";
	const deep = isDeep(p, p.team);
	const cine = deep && !close && (special(s, "blackout", p.team) || special(s, "fever", p.team) || couldEnd(s, p.team, val));
	b.st = "shot";
	b.owner = -1;
	b.last = p.i;
	b.lastTeam = p.team;
	b.scored = false;
	b.kind = type;
	b.free = 0;
	b.onlyTeam = -1;
	b.t = 0;
	b.g = cine ? TUNE.ball.cineG : TUNE.ball.g;
	b.wind = deep ? rule(s, "wind") : 0;
	const best = {
		vx: 0,
		vy: 0,
		vz: 0,
		ok: false
	};
	const hyp0 = hyp(rx - b.x, b.z) || 1, ux = (rx - b.x) / hyp0, uz = -b.z / hyp0;
	const peakBase = close ? Math.max(b.y, C.rimY) + .28 : C.rimY + S.apexBase + d * S.apexPerM;
	for (let i = 0; i < 26 && !best.ok; i++) {
		let along = 0, across = 0, peak = peakBase * (1 + (rand(s) - .5) * .05), tx = rx, ty = C.rimY, tz = 0;
		const roll = i / 26, bankable = Math.abs(b.z) > .7 && Math.abs(rx - b.x) > .25 && (close || d < 5 && Math.abs(uz) > .45);
		if (make) {
			const spread = o.label === "perfect" ? .035 : close ? .08 : .13 + roll * .05;
			along = gauss(s) * spread;
			across = gauss(s) * spread * .8;
			if (bankable && rand(s) < (close ? .75 : .35)) {
				tx = sd * (2 * (C.boardX - TUNE.ball.r) - C.rimX) + sd * .06;
				tz = (0 - b.z) * .12 * rand(s);
				peak = Math.max(b.y, C.rimY) + .35 + d * .05;
				ty = C.rimY + .1 + rand(s) * .2;
				along = across = 0;
			}
		} else {
			const bad = clamp(Math.abs(o.err) / .25 + (o.contest < .7 ? .3 : 0), 0, 1);
			if (!close && o.p < .16 && rand(s) < S.airball) along = -(.45 + rand(s) * .4);
			else {
				const a = rand(s) * 6.283, r = .17 + rand(s) * (.1 + bad * .1) + roll * .05;
				along = Math.cos(a) * r + (o.err < -.06 ? -.08 : o.err > .06 ? .1 : 0);
				across = Math.sin(a) * r * .8;
			}
		}
		tx += ux * along - uz * across;
		tz += uz * along + ux * across;
		solveArc(b, tx, ty, tz, peak);
		const f = foresee(b, floorE);
		if ((f.hits & HIT.SCORE) !== 0 === make && (make || o.p < .16 || (f.hits & (HIT.RIM | HIT.BOARD)) !== 0)) {
			best.vx = b.vx;
			best.vy = b.vy;
			best.vz = b.vz;
			best.ok = true;
		}
	}
	if (!best.ok) {
		solveArc(b, rx - (make ? 0 : ux * .27), C.rimY, make ? 0 : -uz * .27, peakBase);
		if (!make && foresee(b, floorE).hits & HIT.SCORE) solveArc(b, rx - ux * .7, C.rimY, -uz * .7, peakBase);
		if (make && !(foresee(b, floorE).hits & HIT.SCORE)) solveArc(b, rx, C.rimY, 0, C.rimY + 1.1);
	}
	b.shot = {
		by: p.i,
		team: p.team,
		val,
		type,
		make,
		perfect: o.label === "perfect",
		deep,
		dist: d,
		assist,
		age: 0,
		touched: false,
		counted: false,
		decided: false,
		cine
	};
	b.landDirty = true;
	b.spin = close ? 4 : 11;
	s.lastShot = o;
}
function couldEnd(s, team, val) {
	const a = s.score[team] + val, o = s.score[1 - team], r = s.setup.rules;
	return a >= r.target && (!r.byTwo || a - o >= 2);
}
/** What a normal jumper from here is worth with typical timing. Used by the AI with public information only. */
function expected(s, p, type) {
	const o = odds(s, p, type, type.includes("layup") ? null : windows(s, p).good * .9, char(s, p).height * 1.28 + .4);
	const bonus = s.special && s.special.team === p.team ? s.special.id === "blackout" ? 2 : s.special.id === "fever" ? 1 : 0 : 0;
	return o.p * ((isDeep(p, p.team) ? 2 : 1) + bonus);
}
// src/sim/actions.ts
var DT$2 = TUNE.step, M = TUNE.move, ST = TUNE.stamina;
function setAct(p, act, dur, v = "") {
	p.act = act;
	p.t = 0;
	p.dur = dur;
	p.var = v;
	p.done = false;
	p.held = true;
	p.a = 0;
	p.b = 0;
	p.other = -1;
}
var owns = (s, p) => s.ball.st === "held" && s.ball.owner === p.i;
var fx = (p) => Math.sin(p.face);
var fz = (p) => Math.cos(p.face);
var airborneAct = (a) => a === "dunk" || a === "hang" || a === "oop";
/** Acts during which the player cannot be knocked over or used as an obstacle. */
var down = (p) => p.act === "fall";
function turnTo(p, ang, rate = M.turn) {
	const d = wrap(ang - p.face), m = rate * DT$2;
	p.face = wrap(p.face + clamp(d, -m, m));
}
var faceAt = (p, x, z, rate) => turnTo(p, Math.atan2(x - p.x, z - p.z), rate);
function topSpeed(s, p, turbo) {
	const c = char(s, p), k = n01(c.stats.speed), ball = owns(s, p);
	let v = rng2(turbo ? M.turbo : M.jog, k) * mod(s, p, "speed");
	if (ball) v *= lerp(M.ballMul, 1, n01(c.stats.dribbling) * .7);
	if (p.stance) v *= ball ? M.shieldMul : lerp(M.stanceMul, .88, n01(c.stats.defense) * .8);
	if (special(s, "cold", 1 - p.team)) v *= TUNE.special.cold.speed;
	if (s.poss === p.team && s.clock > s.setup.rules.clock - M.fastBreak && p.x * side(p.team) < 6) v *= 1 + rule(s, "fast");
	if (p.stamina < ST.low && !turbo) v *= .95;
	return v;
}
function steer(s, p, inp, ctl, mul = 1) {
	let mx = inp.mx, mz = inp.mz;
	const l = hyp(mx, mz);
	if (l < TUNE.input.dead) mx = mz = 0;
	else if (l > 1) {
		mx /= l;
		mz /= l;
	}
	const moving = mx !== 0 || mz !== 0, ball = owns(s, p);
	p.stance = (inp.b & B.STANCE) !== 0 && p.act === "move";
	const free = special(s, "blackout", p.team);
	p.turbo = (inp.b & B.TURBO) !== 0 && moving && !p.stance && !p.tired;
	if (p.stamina <= 0) p.tired = true;
	else if (p.stamina > ST.min) p.tired = false;
	if (p.turbo && ctl > 0) {
		if (!free) p.stamina -= ST.burn * (1 + rule(s, "burn")) * mod(s, p, "burn") * DT$2;
	} else p.stamina += (moving ? ST.refill : ST.refillIdle) * (1 + rule(s, "refill")) * mod(s, p, "refill") * DT$2;
	p.stamina = clamp(p.stamina, 0, ST.max);
	let v = topSpeed(s, p, p.turbo) * mul;
	if (moving) {
		if (Math.abs(wrap(Math.atan2(mx, mz) - p.face)) > 1.9 && !ball) v *= M.backMul;
	}
	const tx = mx * v, tz = mz * v, sp = hyp(p.vx, p.vz);
	const grip = (1 + rule(s, "grip")) * ctl;
	let acc = rng2(M.accel, n01(char(s, p).stats.speed)) * grip;
	if (moving && sp > M.plantSpeed && p.vx * mx + p.vz * mz < -.25 * sp && p.plant <= 0) {
		p.plant = M.plantTime + .09;
		emit(s, "plant", p.i, -1, sp, "", p.x, 0, p.z);
	}
	if (p.plant > 0) {
		p.plant -= DT$2;
		acc = M.brake * grip * 1.25;
	}
	if (!moving) acc = M.brake * grip;
	const dx = tx - p.vx, dz = tz - p.vz, dl = hyp(dx, dz), m = acc * DT$2;
	if (dl <= m || dl === 0) {
		p.vx = tx;
		p.vz = tz;
	} else {
		p.vx += dx / dl * m;
		p.vz += dz / dl * m;
	}
}
function faceMove(s, p) {
	const b = s.ball, sp = hyp(p.vx, p.vz);
	if (owns(s, p)) {
		if (p.stance) {
			const d = nearestFoe(s, p);
			if (d && hyp(d.x - p.x, d.z - p.z) < 3) {
				turnTo(p, Math.atan2(p.x - d.x, p.z - d.z), 9);
				return;
			}
		}
		if (sp > .9) turnTo(p, Math.atan2(p.vx, p.vz));
		else faceAt(p, rimX(p.team), 0, 8);
	} else if (s.poss !== p.team && s.poss >= 0 && b.owner >= 0 && (p.stance || hyp(b.x - p.x, b.z - p.z) < 3.2)) faceAt(p, b.x, b.z, 11);
	else if (sp > 1.2) turnTo(p, Math.atan2(p.vx, p.vz));
	else faceAt(p, b.x, b.z, 7);
}
function nearestFoe(s, p) {
	let best = null, bd = 1e9;
	for (const q of s.p) if (q.team !== p.team && q.act !== "fall") {
		const d = hyp(q.x - p.x, q.z - p.z);
		if (d < bd) {
			bd = d;
			best = q;
		}
	}
	return best;
}
/** Is a defender standing on the straight line to the rim? */
function laneBlocked(s, p, width = .75) {
	const rx = rimX(p.team) - p.x, rz = -p.z, l = hyp(rx, rz) || 1;
	for (const q of s.p) {
		if (q.team === p.team || q.act === "fall") continue;
		const ex = q.x - p.x, ez = q.z - p.z, a = (ex * rx + ez * rz) / l;
		if (a > .15 && a < l + .3 && Math.abs(ex * rz - ez * rx) / l < width) return q;
	}
	return null;
}
/** Knock somebody off balance or down. Returns false when he is still protected from the last time. */
function knock(s, p, how, v, dur, vx = 0, vz = 0) {
	if (p.stunImm > 0 && v !== "dunked" && v !== "tremor") return false;
	if (p.act === "fall" || p.y > .5) return false;
	if (owns(s, p)) {
		loosen(s, p.vx * .5 + gauss(s) * 1.2, 1.6, p.vz * .5 + gauss(s) * 1.2);
		s.p[p.i].st.tov++;
		emit(s, "fumble", p.i);
	}
	setAct(p, how, dur / mod(s, p, "balance"), v);
	p.vx = p.vx * .3 + vx;
	p.vz = p.vz * .3 + vz;
	p.y = 0;
	p.vy = 0;
	p.stunImm = p.dur + (how === "fall" ? 1.6 : .6);
	emit(s, how, p.i, -1, dur, v, p.x, .5, p.z);
	return true;
}
function startShot(s, p, inp) {
	const c = char(s, p), d = rimDist(p, p.team), rx = (rimX(p.team) - p.x) / (d || 1), rz = -p.z / (d || 1);
	const to = p.vx * rx + p.vz * rz, sl = hyp(inp.mx, inp.mz), away = sl > .4 ? (inp.mx * rx + inp.mz * rz) / sl : 0;
	const sp = s.special && s.special.team === p.team ? s.special.id : null;
	const block = laneBlocked(s, p);
	const canDunk = c.stats.dunking >= TUNE.dunk.minStat || sp !== null;
	const far = sp === "blackout" || sp === "lowgrav" ? TUNE.dunk.specialRange : rng2(TUNE.dunk.range, n01(c.stats.dunking)) * mod(s, p, "dunkRange");
	const wantsAway = away < -.4 && d > 2.4;
	if (canDunk && inp.b & B.TURBO && !p.tired && d < far && !wantsAway) {
		const running = to > TUNE.dunk.runSpeed && (d > 1.7 || !block), standing = d < 1.5 && c.height * 1.31 > 2.6 && (!block || c.stats.strength > 75);
		if (running || standing) {
			startDunk(s, p);
			return;
		}
	}
	if (!wantsAway && (d < TUNE.layup.near || d < TUNE.layup.range && to > TUNE.layup.towards)) {
		const v = Math.abs(p.x) > TUNE.court.rimX - .35 && Math.abs(p.z) < 2.4 ? "revlayup" : block && c.stats.dribbling >= 55 && d > 1.8 ? "euro" : "layup";
		setAct(p, "layup", TUNE.layup.dur + (v === "euro" ? .14 : 0), v);
		p.b = v === "euro" ? .14 : 0;
		p.other = block ? block.i : -1;
		if (v === "euro" && block) p.dx = (block.x - p.x) * rz - (block.z - p.z) * rx > 0 ? 1 : -1;
		else p.dx = 0;
		s.ball.dribble = false;
		emit(s, "shotStart", p.i, -1, d, v, p.x, 1, p.z);
		return;
	}
	let v = "jumper";
	if (d < TUNE.shot.hook.max && (p.stance || c.pos === "big" && to < 1 && block && hyp(block.x - p.x, block.z - p.z) < 1.3)) v = "hook";
	else if (away < -.4) v = "fade";
	else if (to > 1.9 && d >= TUNE.shot.floater.min && d < TUNE.shot.floater.max) v = "floater";
	setAct(p, "shot", 2, v);
	p.a = perfectTime(s, p);
	if (v === "fade") {
		p.dx = inp.mx / sl;
		p.dz = inp.mz / sl;
	} else {
		p.dx = p.vx * .25;
		p.dz = p.vz * .25;
	}
	s.ball.dribble = false;
	emit(s, "shotStart", p.i, -1, d, v, p.x, 1, p.z);
}
var releaseY = (s, p) => char(s, p).height * 1.24 + p.y;
function putBallUp(s, p, ahead, y) {
	const b = s.ball;
	b.x = p.x + fx(p) * ahead;
	b.z = p.z + fz(p) * ahead;
	b.y = y;
}
function stepShot(s, p, inp) {
	const S = TUNE.shot, g = playerG(s, p);
	if (!((inp.b & B.SHOOT) !== 0)) p.held = false;
	if (!owns(s, p)) {
		setAct(p, p.y > 0 ? "air" : "move", 0);
		return;
	}
	if (!p.held && p.t < S.fakeTap && p.b === 0 && p.var === "jumper") {
		setAct(p, "fake", .42);
		emit(s, "fake", p.i);
		return;
	}
	faceAt(p, rimX(p.team), 0, 16);
	const back = p.var === "fade" ? S.fade.back : 1;
	if (p.t < S.gather) {
		p.vx *= .86;
		p.vz *= .86;
	} else if (p.b === 0) {
		p.b = 1;
		p.vy = shotJump(s, p) * (p.var === "floater" ? .92 : 1);
		p.vx = p.var === "fade" ? p.dx * back : p.dx;
		p.vz = p.var === "fade" ? p.dz * back : p.dz;
		p.stamina = Math.max(0, p.stamina - ST.jump);
		emit(s, "jump", p.i, -1, p.vy, "shot", p.x, 0, p.z);
	}
	if (p.b === 1) {
		p.vy -= g * DT$2;
		p.y = Math.max(0, p.y + p.vy * DT$2);
	}
	const late = p.t > p.a + S.lateAuto || p.b === 1 && p.y <= 0 && p.t > S.gather + .1;
	if (!p.held && p.t >= S.minT || late) {
		putBallUp(s, p, .22, releaseY(s, p));
		const err = p.t - p.a, type = p.var;
		shoot(s, p, type, odds(s, p, type, err, s.ball.y));
		setAct(p, "follow", .5, type);
	}
}
function shoot(s, p, type, o) {
	const deep = o.dist > TUNE.court.arc, val = deep ? 2 : 1;
	const assist = s.possPasser >= 0 && s.possPasser !== p.i && p.catchT < 3.6 ? s.possPasser : -1;
	p.st.fga++;
	if (deep) p.st.da++;
	launch(s, p, type, o, val, assist);
	emit(s, "release", p.i, -1, o.p, o.label || type);
}
function stepLayup(s, p) {
	const L = TUNE.layup, step = L.step + p.b, rel = L.release + p.b, sd = side(p.team), rx = rimX(p.team);
	if (!p.done && !owns(s, p)) {
		setAct(p, p.y > 0 ? "air" : "move", 0);
		return;
	}
	if (!p.done) {
		let tx, tz;
		if (p.var === "revlayup") {
			tx = rx + sd * .05;
			tz = p.a === 0 ? -(Math.sign(p.z) || 1) * .75 : p.a;
			p.a = tz;
		} else {
			const d = hyp(p.x - rx, p.z) || 1;
			tx = rx + (p.x - rx) / d * .72;
			tz = p.z / d * .72;
		}
		const k = DT$2 / Math.max(rel - p.t, DT$2);
		const cap = 7.5 * DT$2, mx = clamp((tx - p.x) * k, -cap, cap), mz = clamp((tz - p.z) * k, -cap, cap);
		p.x += mx;
		p.z += mz;
		p.vx = mx / DT$2;
		p.vz = mz / DT$2;
		if (p.var === "euro" && p.t < step) {
			const q = Math.sin(p.t / step * Math.PI) * 3.2 * DT$2 * p.dx, l = hyp(rx - p.x, p.z) || 1;
			p.x += -p.z / l * q;
			p.z += -((rx - p.x) / l) * q;
		}
		faceAt(p, rx, 0, 12);
		if (p.t >= step) {
			const u = (p.t - step) / (rel - step);
			p.y = (.55 + .3 * n01(char(s, p).stats.dunking)) * jumpMul(s, p) * Math.sin(Math.min(u, 1) * Math.PI / 2);
			if (p.t - DT$2 < step) emit(s, "jump", p.i, -1, 3, "layup", p.x, 0, p.z);
		}
		if (p.t >= rel) {
			p.done = true;
			const l = hyp(rx - p.x, p.z) || 1;
			s.ball.x = p.x + (rx - p.x) / l * .22;
			s.ball.z = p.z - p.z / l * .22;
			s.ball.y = releaseY(s, p) + .08;
			shoot(s, p, p.var, odds(s, p, p.var, null, s.ball.y));
			p.vy = .3;
			p.vx *= .5;
			p.vz *= .5;
		}
	} else fallDown(s, p, "move");
}
/** Gravity for airborne players. Switches to the next act on landing. */
function fallDown(s, p, next) {
	p.vy -= playerG(s, p) * DT$2;
	p.y += p.vy * DT$2;
	if (p.y > 0) return;
	p.y = 0;
	p.vy = 0;
	p.vx *= .7;
	p.vz *= .7;
	emit(s, "land", p.i, -1, 1, "", p.x, 0, p.z);
	setAct(p, next, 0);
}
function startDunk(s, p) {
	setAct(p, "dunk", 3, "takeoff");
	const d = rimDist(p, p.team);
	p.b = lerp(TUNE.dunk.flight[0], TUNE.dunk.flight[1], clamp((d - 1) / 3, 0, 1.6)) * (d > 4.4 ? 1.35 : 1);
	s.ball.dribble = false;
	emit(s, "dunkTakeoff", p.i, -1, d, "", p.x, 0, p.z);
}
function chooseDunk(s, p, inp, show) {
	const st = char(s, p).stats.dunking, rx = rimX(p.team) - p.x, rz = -p.z, l = hyp(rx, rz) || 1, sl = hyp(inp.mx, inp.mz);
	const f = sl > .4 ? (inp.mx * rx + inp.mz * rz) / (l * sl) : 1, fam = f < -.35 ? "reverse" : f < .45 ? "spin" : "power";
	if (show && s.special && s.special.team === p.team) return SPECIAL_DUNK[s.special.id];
	const sig = char(s, p).sigDunk;
	const list = Object.values(DUNKS).filter((d) => d.fam === fam && d.show === show && d.stat <= Math.max(st, 54));
	const all = list.length ? list : Object.values(DUNKS).filter((d) => d.fam === "power" && d.show === show && d.stat <= Math.max(st, 60));
	if (show && all.some((d) => d.id === sig) && rand(s) < .6) return sig;
	return pick(s, all).id;
}
function stepDunk(s, p, inp) {
	const D = TUNE.dunk, hold = (inp.b & B.SHOOT) !== 0, rx = rimX(p.team);
	if (!hold) p.held = false;
	if (!owns(s, p)) {
		setAct(p, "air", 0);
		return;
	}
	if (p.var === "takeoff" && (p.t >= D.quickTap || !p.held)) {
		p.var = chooseDunk(s, p, inp, p.held);
		if (DUNKS[p.var].show) p.b += D.showExtra;
	}
	const u0 = p.a;
	p.a = Math.min(1, p.a + DT$2 / p.b);
	const d = hyp(p.x - rx, p.z) || 1, tx = rx + (p.x - rx) / d * .5, tz = p.z / d * .5, k = p.a >= 1 ? 1 : (p.a - u0) / (1 - u0);
	const mx = (tx - p.x) * k, mz = (tz - p.z) * k;
	p.x += mx;
	p.z += mz;
	p.vx = mx / DT$2;
	p.vz = mz / DT$2;
	const show = DUNKS[p.var]?.show ?? false;
	p.y = (Math.max(.3, D.slamY - char(s, p).height * 1.24) + (show ? .14 : 0)) * Math.sin(Math.min(1, p.a * 1.06) * Math.PI * .5);
	if (p.a < .8) faceAt(p, rx, 0, 14);
	putBallUp(s, p, .25, p.y + char(s, p).height * lerp(.7, 1.24, p.a));
	if (p.a >= 1) {
		if (show && p.held) {
			emit(s, "dunkFail", p.i);
			p.st.fga++;
			s.ball.x = rx;
			s.ball.z = 0;
			s.ball.y = 3.45;
			loosen(s, -side(p.team) * (2.5 + rand(s) * 2), 4.2, gauss(s) * 2);
			s.ball.last = p.i;
			setAct(p, "air", 0);
			p.vy = 0;
			return;
		}
		slam(s, p, DUNKS[p.var].style, show);
	}
}
/** The moment at the rim: contests are decided here, for dunks and alley-oops. */
function slam(s, p, stylePts, show) {
	const D = TUNE.dunk, c = char(s, p), rx = rimX(p.team);
	let victim = -1;
	for (const q of s.p) {
		if (q.team === p.team || q.act === "fall") continue;
		const l = hyp(q.x - p.x, q.z - p.z);
		if (l > D.blockR) continue;
		const up = q.act === "block" && q.y > .12;
		if (up && !q.done) {
			const qc = char(s, q), good = q.t >= D.timing[0] && q.t <= D.timing[1] ? 1 : .35;
			let ch = (D.blockBase + D.blockByStat * n01(qc.stats.blocking) * mod(s, q, "block") + (qc.height - c.height) * .4 - D.dunkResist * n01(c.stats.dunking) - .12 * n01(c.stats.strength)) * good;
			if (show) ch *= 1.15;
			if (special(s, "lowgrav", p.team)) ch *= 1 - TUNE.special.lowgrav.resist;
			if (rand(s) < clamp(ch, .03, .75)) {
				doBlock(s, q, p, true);
				setAct(p, "air", 0);
				p.vy = -1;
				return;
			}
		}
		if (victim < 0 && (up && l < D.poster || l < .8 && rimDist(q, p.team) < 1.6 && rand(s) < D.posterStand)) victim = q.i;
	}
	p.st.fga++;
	p.st.fgm++;
	p.st.dunks++;
	const b = s.ball;
	b.st = "loose";
	b.owner = -1;
	b.x = rx;
	b.z = 0;
	b.y = TUNE.court.rimY - .05;
	b.vx = 0;
	b.vz = 0;
	b.vy = -6;
	b.g = TUNE.ball.g;
	b.wind = 0;
	b.scored = true;
	b.last = p.i;
	b.lastTeam = p.team;
	b.free = .4;
	emit(s, "slam", p.i, victim, stylePts, p.var, rx, TUNE.court.rimY, 0);
	if (victim >= 0) {
		const q = s.p[victim], l = hyp(q.x - p.x, q.z - p.z) || 1;
		if (knock(s, q, "fall", "dunked", TUNE.trick.fallT + .2, (q.x - p.x) / l * 2.6, (q.z - p.z) / l * 2.6)) {
			emit(s, "poster", p.i, victim, 1);
			addCharge(s, p.team, TUNE.style.poster * mod(s, p, "poster"));
			style(p, 300);
		}
	}
	addCharge(s, p.team, TUNE.style.dunk + (show ? TUNE.style.show : 0));
	style(p, 100 * stylePts);
	const lob = p.act === "oop", assist = s.possPasser >= 0 && s.possPasser !== p.i && (lob || p.catchT < 3.6) ? s.possPasser : -1;
	pendingScore = {
		by: p.i,
		val: 1,
		assist,
		type: lob ? "oop" : "dunk"
	};
	setAct(p, "hang", show ? D.showHang : D.hang, p.var);
	p.vx = p.vz = 0;
}
/** Set by slam and read by the rules in the same tick. */
var pendingScore = null;
var clearPending = () => {
	pendingScore = null;
};
function doBlock(s, q, victim, dunk) {
	const b = s.ball, sd = side(victim.team), l = hyp(q.x - victim.x, q.z - victim.z) || 1;
	q.done = true;
	q.st.blk++;
	victim.st.fga += dunk ? 1 : 0;
	const pow = 3.5 + rand(s) * 4;
	loosen(s, -sd * pow * .8 + (victim.x - q.x) / l * 1.5, 1 + rand(s) * 2.2, gauss(s) * 2.6);
	b.last = q.i;
	b.lastTeam = q.team;
	b.shot = null;
	b.free = .12;
	emit(s, "block", q.i, victim.i, pow, dunk ? "dunk" : "");
	addCharge(s, q.team, TUNE.style.block);
	style(q, 200);
	breakSpecial(s, q.team);
}
function oopSpot(q) {
	const rx = rimX(q.team), d = hyp(q.x - rx, q.z) || 1;
	return {
		x: rx + (q.x - rx) / d * TUNE.oop.meetBack,
		z: q.z / d * TUNE.oop.meetBack
	};
}
function canOop(s, q) {
	const O = TUNE.oop, b = s.ball;
	if (s.poss !== q.team || b.st !== "held" || b.owner === q.i || q.act !== "move" || q.y > 0) return false;
	const d = rimDist(q, q.team);
	if (d > O.range || char(s, q).stats.dunking < O.minStat) return false;
	const o = s.p[b.owner];
	if (hyp(o.x - q.x, o.z - q.z) < 2 || rimDist(o, o.team) > 13) return false;
	const m = oopSpot(q);
	for (const e of s.p) if (e.team !== q.team && e.act !== "fall") {
		const l = hyp(e.x - q.x, e.z - q.z), goal = rimDist(e, q.team) < d - .15;
		if (hyp(e.x - m.x, e.z - m.z) < O.guardR || goal && l < 1.6 || l < .8) return false;
	}
	return true;
}
function stepOop(s, p) {
	const b = s.ball, m = oopSpot(p), T = p.b;
	if (p.done ? !owns(s, p) : b.st !== "lob" || b.to !== p.i) {
		setAct(p, p.y > 0 ? "air" : "move", 0);
		return;
	}
	const rem = T - p.t;
	if (rem > 0) {
		const k = DT$2 / Math.max(rem, DT$2), cap = TUNE.oop.speed * DT$2, mx = clamp((m.x - p.x) * k * 1.12, -cap, cap), mz = clamp((m.z - p.z) * k * 1.12, -cap, cap);
		p.x += mx;
		p.z += mz;
		p.vx = mx / DT$2;
		p.vz = mz / DT$2;
		const lift = Math.max(.35, TUNE.oop.meetY - char(s, p).height * 1.24), up = .42;
		if (rem < up) {
			if (rem + DT$2 >= up) emit(s, "jump", p.i, -1, 4, "oop", p.x, 0, p.z);
			p.y = lift * Math.sin((1 - rem / up) * Math.PI * .5);
		}
		faceAt(p, rimX(p.team), 0, 12);
		return;
	}
	if (!p.done) {
		p.done = true;
		if (hyp(p.x - m.x, p.z - m.z) > 1) {
			b.st = "loose";
			b.free = .1;
			setAct(p, "air", 0);
			return;
		}
		b.st = "held";
		b.owner = p.i;
		b.dribble = false;
		emit(s, "catch", p.i, b.from, 1, "oop");
		const st = char(s, p).stats.dunking;
		p.var = st < TUNE.dunk.minStat ? "ooptip" : pick(s, st > 80 ? [
			"oopone",
			"ooptwo",
			"oopreverse",
			"oopmill"
		] : [
			"oopone",
			"ooptwo",
			"oopreverse"
		]);
	}
	putBallUp(s, p, .2, p.y + char(s, p).height * 1.24);
	if (rem < -.13) {
		addCharge(s, p.team, TUNE.style.oop * mod(s, p, "oop"));
		emit(s, "oop", p.i, b.from, 1, p.var);
		slam(s, p, DUNKS[p.var].style, false);
	}
}
function mates(s, p) {
	return s.p.filter((q) => q.team === p.team && q.i !== p.i);
}
/** The teammate a pass would go to right now. The interface uses it for the marker. */
function passTarget(s, p, inp) {
	let ax = inp.ax, az = inp.az, best = -1, bs = -1e9;
	if (hyp(ax, az) < .1) {
		ax = inp.mx;
		az = inp.mz;
	}
	const l = hyp(ax, az);
	for (const q of s.p) {
		if (q.team !== p.team || q.i === p.i || q.i === s.inbounder || isOff(s, q.i)) continue;
		const dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz) || 1;
		let v = -d * .05 + (q.callT > 0 ? .35 : 0);
		if (l > .1) v += (dx * ax + dz * az) / (d * l) * TUNE.pass.aimCone;
		else {
			const f = nearestFoe(s, q);
			v += f ? Math.min(hyp(f.x - q.x, f.z - q.z), 4) * .3 : 1;
		}
		if (v > bs) {
			bs = v;
			best = q.i;
		}
	}
	return best;
}
function startPass(s, p, to, turbo, lob) {
	if (to < 0) return;
	const q = s.p[to], d = hyp(q.x - p.x, q.z - p.z);
	if (lob && canOop(s, q)) {
		setAct(p, "pass", .42, "lob");
		p.b = TUNE.pass.windup + .05;
	} else {
		const near = nearestFoe(s, p), press = near && hyp(near.x - p.x, near.z - p.z) < 1.3, inLine = laneOf(s, p, q);
		const v = lob ? "over" : turbo ? pick(s, [
			"back",
			"nolook",
			"elbow"
		]) : d < TUNE.pass.shovel ? "shovel" : inLine ? d > TUNE.pass.overhead || press ? "over" : "bounce" : d > TUNE.pass.overhead ? "over" : "chest";
		setAct(p, "pass", TUNE.pass.dur + (turbo ? .1 : 0), v);
		p.b = turbo && !lob ? TUNE.pass.turboWindup : TUNE.pass.windup;
	}
	p.other = to;
	s.ball.dribble = false;
}
function laneOf(s, p, q) {
	const dx = q.x - p.x, dz = q.z - p.z, l = hyp(dx, dz) || 1;
	for (const e of s.p) if (e.team !== p.team && e.act !== "fall") {
		const a = ((e.x - p.x) * dx + (e.z - p.z) * dz) / l;
		if (a > .6 && a < l - .5 && Math.abs((e.x - p.x) * dz - (e.z - p.z) * dx) / l < .7) return true;
	}
	return false;
}
function throwPass(s, p) {
	const P = TUNE.pass, b = s.ball, q = s.p[p.other], c = char(s, p), k = n01(c.stats.passing), kind = p.var;
	b.st = kind === "lob" ? "lob" : "pass";
	b.owner = -1;
	b.last = p.i;
	b.lastTeam = p.team;
	b.from = p.i;
	b.to = q.i;
	b.t = 0;
	b.kind = kind;
	b.tried = 0;
	b.shot = null;
	b.scored = false;
	b.g = TUNE.ball.g;
	b.wind = 0;
	s.possPasser = p.i;
	q.callT = 0;
	const l0 = hyp(q.x - p.x, q.z - p.z) || 1;
	b.x = p.x + (q.x - p.x) / l0 * .35;
	b.z = p.z + (q.z - p.z) / l0 * .35;
	b.y = kind === "over" || kind === "lob" ? c.height * 1.12 : c.height * .68;
	if (kind === "lob") {
		const m = oopSpot(q), need = hyp(q.x - m.x, q.z - m.z) / TUNE.oop.speed + .12, T = clamp(Math.max(need, l0 * .075 + .45), TUNE.oop.minT, TUNE.oop.maxT);
		b.T = T;
		b.tx = m.x;
		b.tz = m.z;
		b.ty = TUNE.oop.meetY;
		b.vx = (m.x - b.x) / T;
		b.vz = (m.z - b.z) / T;
		b.vy = (b.ty - b.y) / T + .5 * b.g * T;
		setAct(q, "oop", 3, "run");
		q.b = T;
		emit(s, "lob", p.i, q.i, T);
		return;
	}
	const sp = rng2(P.speed, k) * mod(s, p, "passSpeed") * (kind === "over" ? .86 : kind === "bounce" ? P.bounceMul : 1);
	let T = l0 / sp, tx = q.x, tz = q.z;
	for (let i = 0; i < 3; i++) {
		tx = clamp(q.x + q.vx * T * .9, -12.4, 12.4);
		tz = clamp(q.z + q.vz * T * .9, -7.4, 7.4);
		T = Math.max(.15, hyp(tx - b.x, tz - b.z) / sp);
	}
	const e = rng2(P.err, k) * ([
		"back",
		"nolook",
		"elbow"
	].includes(kind) ? P.turboErr : 1) * Math.min(1, l0 / 7);
	tx += gauss(s) * e * .6;
	tz += gauss(s) * e * .6;
	b.T = T;
	b.tx = tx;
	b.tz = tz;
	b.ty = 1.2;
	b.vx = (tx - b.x) / T;
	b.vz = (tz - b.z) / T;
	if (kind === "bounce") {
		const t1 = T * .6;
		b.vy = (TUNE.ball.r - b.y) / t1 + .5 * b.g * t1;
		b.vx *= 1.03;
		b.vz *= 1.03;
	} else b.vy = (b.ty - b.y) / T + .5 * b.g * T;
	if ([
		"back",
		"nolook",
		"elbow"
	].includes(kind)) {
		addPending(s, p, TUNE.style.turboPass);
		style(p, 40);
	}
	emit(s, "pass", p.i, q.i, T, kind);
}
function startTrick(s, p, inp) {
	const l = hyp(inp.mx, inp.mz), rx = rimX(p.team) - p.x, rz = -p.z, rl = hyp(rx, rz) || 1;
	let dir = "none", sgn = s.ball.hand === 1 ? -1 : 1;
	if (l > .4) {
		const f = (inp.mx * rx + inp.mz * rz) / (l * rl), cr = (inp.mz * rx - inp.mx * rz) / (l * rl);
		dir = f > .72 ? "fwd" : f < -.62 ? "back" : "side";
		sgn = cr >= 0 ? 1 : -1;
	}
	const turbo = (inp.b & B.TURBO) !== 0 && !p.tired;
	let id;
	if (turbo && dir === "none" && s.chain >= 2) id = "sig";
	else {
		const list = TRICK_ROTATION[dir + (turbo ? "+" : "")];
		id = list[s.rot++ % list.length];
	}
	if (id === "nutmeg") {
		const d = nearestFoe(s, p);
		if (!d || hyp(d.x - p.x, d.z - p.z) > 1.7) id = "around";
	}
	const def = TRICKS[id];
	if (p.stamina < def.cost * .5 && turbo) id = "cross";
	setAct(p, "trick", def.dur, id === "sig" ? "sig:" + char(s, p).sigTrick : id);
	p.dx = rx / rl;
	p.dz = rz / rl;
	p.a = sgn;
	p.stamina = Math.max(0, p.stamina - (special(s, "blackout", p.team) ? 0 : def.cost));
	p.tricks++;
	s.ball.dribble = true;
	const key = p.var, rep = key === s.lastTrick, mult = 1 + s.chain * (rule(s, "chain") || TUNE.trick.chain);
	const near = nearestFoe(s, p), dn = near ? hyp(near.x - p.x, near.z - p.z) : 99;
	const pts = def.style * mult * (rep ? TUNE.trick.repeat : 1);
	if (dn < TUNE.trick.styleR) addPending(s, p, TUNE.style.trick * pts);
	style(p, 25 * pts);
	if (!rep) s.chain++;
	s.lastTrick = key;
	p.b = mult;
	emit(s, "trick", p.i, dn < TUNE.trick.styleR && near ? near.i : -1, s.chain, p.var, p.x, 1, p.z);
	return true;
}
var trickDef = (v) => TRICKS[v.startsWith("sig") ? "sig" : v];
function stepTrick(s, p, inp) {
	if (!owns(s, p)) {
		setAct(p, "move", 0);
		return;
	}
	const d = trickDef(p.var), u = p.t / d.dur, bell = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 1.72;
	const vf = d.fwd / d.dur * bell, vs = d.side / d.dur * bell * p.a, grip = 1 + rule(s, "grip") * .5;
	const tx = p.dx * vf - p.dz * vs, tz = p.dz * vf + p.dx * vs, k = Math.min(1, 14 * DT$2 * grip);
	const keep = d.dir === "back" ? 0 : .25;
	p.vx += (tx + p.vx * keep - p.vx) * k;
	p.vz += (tz + p.vz * keep - p.vz) * k;
	turnTo(p, Math.atan2(p.dx, p.dz), 10);
	if (!p.done && u > .38) {
		p.done = true;
		if (d.swap) s.ball.hand = s.ball.hand === 1 ? -1 : 1;
		if (d.dir === "side" && !d.swap) s.ball.hand = p.a > 0 ? 1 : -1;
		ankles(s, p, d);
	}
	if (p.t >= d.cancel) {
		if (tryBall(s, p, inp, true)) return;
	}
	if (p.t >= d.dur) {
		const sp = topSpeed(s, p, true) * .86, l = hyp(p.vx, p.vz);
		if (l > .5 && d.dir !== "back") {
			p.vx *= Math.min(1.7, sp / l);
			p.vz *= Math.min(1.7, sp / l);
		}
		setAct(p, "move", 0);
	}
}
function ankles(s, p, d) {
	const T = TUNE.trick, q = nearestFoe(s, p);
	if (!q) return;
	const l = hyp(q.x - p.x, q.z - p.z);
	if (l > T.defR || q.y > .05 || q.act === "stumble") return;
	const sx = -p.dz * p.a, sz = p.dx * p.a;
	const against = d.dir === "back" ? -(q.vx * -p.dx + q.vz * -p.dz) : -(q.vx * sx + q.vz * sz);
	let ch = d.brk * (1 - n01(char(s, q).stats.defense) * .35 + n01(char(s, p).stats.dribbling) * T.statGap);
	let lean = clamp(against / 4, 0, 1) * T.lean;
	if (q.act === "steal" || q.act === "shove") lean += T.reach;
	if (q.act === "block") lean += .4;
	ch *= (.35 + lean * 1.9) * (1 + s.chain * T.chainBreak) * (1 + rule(s, "ankle")) * mod(s, p, "ankle") / mod(s, q, "balance");
	if (q.stance) ch *= T.stanceCut;
	const r = rand(s);
	ch = clamp(ch, 0, T.max);
	if (r < ch) {
		if (knock(s, q, "fall", "ankle", T.fallT, sx * -1.2, sz * -1.2)) {
			p.st.ank++;
			emit(s, "ankle", p.i, q.i, l, p.var, q.x, .5, q.z);
			addPending(s, p, TUNE.style.ankle);
			style(p, 250);
		}
	} else if (r < ch * T.stumble + .05) knock(s, q, "stumble", "lean", T.stumbleT, sx * -1, sz * -1);
}
function stepSteal(s, p) {
	const S = TUNE.steal, b = s.ball;
	p.vx *= .93;
	p.vz *= .93;
	if (!p.done && p.t >= S.hitFrom && p.t <= S.hitTo && b.st === "held" && s.p[b.owner].team !== p.team && s.phase === "live") {
		const q = s.p[b.owner], l = hyp(b.x - p.x, b.z - p.z), lp = hyp(q.x - p.x, q.z - p.z);
		if ((l < S.r || lp < S.r) && q.y < .2 && q.stunImm < 1.55) {
			p.done = true;
			const pc = char(s, p), qc = char(s, q);
			if (q.act === "trick" && rand(s) < S.trickFall * mod(s, q, "ankle")) {
				if (knock(s, p, "fall", "ankle", TUNE.trick.fallT)) {
					q.st.ank++;
					emit(s, "ankle", q.i, p.i, lp, q.var, p.x, .5, p.z);
					addPending(s, q, TUNE.style.ankle);
					style(q, 250);
					return;
				}
			}
			let ch = S.base + S.byStat * n01(pc.stats.defense) - S.resist * n01(qc.stats.dribbling);
			ch *= mod(s, p, "steal") / mod(s, q, "handle") * (1 + rule(s, "steal"));
			if (q.stance) ch *= S.shieldMul;
			ch *= hyp(q.vx, q.vz) > 4.5 ? S.runMul : S.standMul;
			if (!b.dribble) ch *= S.holdMul;
			if (lp < l - .25) ch *= .55;
			if (rand(s) < clamp(ch, .02, .6)) {
				q.st.tov++;
				p.st.stl++;
				emit(s, "steal", p.i, q.i, 1);
				addCharge(s, p.team, TUNE.style.steal);
				style(p, 120);
				if (rand(s) < S.clean) {
					gain(s, p, "steal");
					setAct(p, "move", 0);
				} else {
					loosen(s, p.vx * .5 + gauss(s) * 2, 1.4, p.vz * .5 + gauss(s) * 2);
					b.last = p.i;
					b.lastTeam = p.team;
					breakSpecial(s, p.team);
				}
				knock(s, q, "stumble", "robbed", .3);
				return;
			}
			emit(s, "stealMiss", p.i, q.i);
		}
	}
	if (p.t >= p.dur) {
		if (p.done || b.st === "held") {
			setAct(p, "stumble", S.missStun, "reach");
			p.stunImm = Math.max(p.stunImm, 0);
		} else setAct(p, "move", 0);
	}
}
function stepBlock(s, p) {
	const K = TUNE.block, b = s.ball, c = char(s, p);
	if (p.t < .05) {
		p.vx *= .9;
		p.vz *= .9;
	} else if (p.b === 0) {
		p.b = 1;
		const st = p.var === "rebound" ? c.stats.rebounds : c.stats.blocking;
		p.vy = (p.var === "tip" ? TUNE.jump.tip : rng2(p.var === "rebound" ? TUNE.jump.rebound : TUNE.jump.block, n01(st))) * jumpMul(s, p);
		p.stamina = Math.max(0, p.stamina - TUNE.stamina.block);
		emit(s, "blockJump", p.i, -1, p.vy, p.var, p.x, 0, p.z);
	}
	if (p.b === 1) {
		if (p.vy > 0 || p.y > 0) {
			p.vy -= playerG(s, p) * DT$2;
			p.y = Math.max(0, p.y + p.vy * DT$2);
			if (!p.done && s.phase === "live") {
				const hy = reach(c) + p.y, r = rng2(K.r, n01(c.stats.blocking));
				const holder = b.st === "held" ? s.p[b.owner] : null;
				const lively = b.st === "shot" && b.shot && b.shot.team !== p.team && b.shot.age < K.age && b.vy > -.5 && !b.shot.touched;
				const inHand = holder && holder.team !== p.team && (holder.act === "shot" && holder.b === 1 && holder.t > holder.a * .62 || holder.act === "layup" && holder.y > .25);
				if (lively || inHand) {
					const dh = hyp(b.x - p.x - fx(p) * .25, b.z - p.z - fz(p) * .25), dy = b.y - hy;
					if (dh < r + .42 && dy < .16 && dy > -1.1) {
						p.done = true;
						const v = lively ? s.p[b.shot.by] : holder, vt = lively ? b.shot.type : holder.var;
						let ch = K.base + K.byStat * n01(c.stats.blocking) * mod(s, p, "block") - K.resist * n01(char(s, v).stats.shooting) + (c.height - char(s, v).height) * .5;
						ch *= vt === "fade" || vt === "hook" ? .45 : vt === "floater" || vt === "euro" ? .6 : 1;
						if (rand(s) < clamp(ch, .05, .92)) {
							if (!lively) {
								v.st.fga++;
								setAct(v, "air", 0);
							} else if (b.shot.type) b.shot.decided = true;
							doBlock(s, p, v, false);
						}
					}
				}
			}
		}
		if (p.y <= 0 && p.vy < 0) {
			p.vy = 0;
			p.y = 0;
			p.vx *= .6;
			p.vz *= .6;
			emit(s, "land", p.i, -1, 1, "", p.x, 0, p.z);
			setAct(p, "move", 0);
			p.plant = TUNE.jump.landT;
		}
	}
	const h = b.st === "held" ? s.p[b.owner] : null;
	faceAt(p, h ? h.x : b.x, h ? h.z : b.z, 7);
}
function stepShove(s, p) {
	const V = TUNE.shove;
	p.vx *= .9;
	p.vz *= .9;
	if (!p.done && p.t >= V.hitAt) {
		p.done = true;
		let q = null, bd = V.r;
		for (const e of s.p) if (e.team !== p.team && !down(e) && e.y < .15) {
			const dx = e.x - p.x, dz = e.z - p.z, l = hyp(dx, dz);
			if (l < bd && (dx * fx(p) + dz * fz(p)) / (l || 1) > .3) {
				bd = l;
				q = e;
			}
		}
		if (!q || s.phase !== "live") {
			emit(s, "shoveMiss", p.i);
			setAct(p, "stumble", V.missStun, "miss");
			return;
		}
		const a = char(s, p), c = char(s, q), pow = (.5 + n01(a.stats.strength)) * Math.sqrt(a.weight) * mod(s, p, "shove") / ((.5 + n01(c.stats.strength)) * Math.sqrt(c.weight) * (q.stance ? 1.2 : 1));
		const l = hyp(q.x - p.x, q.z - p.z) || 1, vx = (q.x - p.x) / l * V.push * pow, vz = (q.z - p.z) / l * V.push * pow;
		emit(s, "shove", p.i, q.i, pow, "", q.x, 1.2, q.z);
		const had = owns(s, q);
		if (had && rand(s) > clamp(V.fumble * pow, .08, .75) * (1 + rule(s, "steal"))) {
			q.vx += vx * .6;
			q.vz += vz * .6;
			return;
		}
		if (pow > V.down * (.85 + rand(s) * .4)) knock(s, q, "fall", "shoved", V.downT, vx, vz);
		else if (pow > .72 || had) knock(s, q, "stumble", "shoved", V.stumbleT, vx, vz);
		else {
			p.vx -= vx * .5;
			p.vz -= vz * .5;
		}
	}
	if (p.t >= p.dur) setAct(p, "move", 0);
}
function stepDive(s, p) {
	const b = s.ball;
	if (p.t < .28) {
		p.vx = p.dx * 7.2;
		p.vz = p.dz * 7.2;
	} else {
		p.vx *= .9;
		p.vz *= .9;
	}
	p.y = p.t < .28 ? Math.sin(p.t / .28 * Math.PI) * .22 : 0;
	if (!p.done && b.st === "loose" && b.y < .9 && canTake(s, p) && hyp(b.x - p.x - p.dx * .6, b.z - p.z - p.dz * .6) < .8) {
		p.done = true;
		gain(s, p, "dive");
		b.dribble = false;
	}
	if (p.t >= p.dur + .35) setAct(p, "move", 0);
}
var canTake = (s, p) => (s.ball.onlyTeam < 0 || s.ball.onlyTeam === p.team) && (s.inbounder < 0 || s.phase !== "score" || s.inbounder === p.i);
var take = (p, bit) => {
	if (p.bufB === bit && p.bufT > 0) {
		p.bufT = 0;
		p.bufB = 0;
		return true;
	}
	return false;
};
/** Actions with the ball. Returns true when a new act started. */
function tryBall(s, p, inp, fromTrick = false) {
	const inb = s.phase === "inbound" && s.inbounder === p.i;
	if (!inb && take(p, B.SHOOT)) {
		startShot(s, p, inp);
		p.held = (inp.b & B.SHOOT) !== 0;
		return true;
	}
	if (!inb && take(p, B.FAKE)) {
		setAct(p, "fake", .42);
		s.ball.dribble = false;
		emit(s, "fake", p.i);
		return true;
	}
	if (take(p, B.MATE1)) {
		startPass(s, p, mates(s, p)[0].i, p.turbo, false);
		return true;
	}
	if (take(p, B.MATE2)) {
		startPass(s, p, mates(s, p)[1].i, p.turbo, false);
		return true;
	}
	if (take(p, B.PASS)) {
		startPass(s, p, passTarget(s, p, inp), (inp.b & B.TURBO) !== 0, false);
		return true;
	}
	if (inb) return false;
	if (take(p, B.LOB)) {
		const ready = mates(s, p).filter((q) => q.oopReady);
		let to = -1;
		if (ready.length) {
			const aim = passTarget(s, p, inp);
			to = (ready.find((q) => q.i === aim) ?? ready[0]).i;
		}
		startPass(s, p, to >= 0 ? to : passTarget(s, p, inp), false, true);
		return true;
	}
	if (take(p, B.TRICK) && (!fromTrick || p.t >= trickDef(p.var).cancel)) return startTrick(s, p, inp);
	if (!fromTrick && take(p, B.SPECIAL)) {
		if (fireSpecial(s, p)) {
			setAct(p, "fire", .5, s.special?.id ?? "tremor");
			return true;
		}
	}
	if (!fromTrick && take(p, B.EMOTE)) {
		setAct(p, "emote", 1.5, String(Math.floor(rand(s) * 4)));
		emit(s, "emote", p.i);
		return true;
	}
	return false;
}
function tryFree(s, p) {
	const b = s.ball, off = s.poss === p.team && (b.st === "held" || b.st === "pass");
	if (take(p, B.SHOOT)) {
		if (off && b.to === p.i && b.st === "pass") return;
		if (off && s.phase === "live") return;
		const reb = s.phase === "tip" ? "tip" : b.st === "loose" || b.st === "shot" && b.shot && (b.vy < 0 || b.shot.touched) ? "rebound" : "block";
		setAct(p, "block", TUNE.block.dur, reb);
		return;
	}
	if (take(p, B.TRICK)) {
		const dx = b.x - p.x, dz = b.z - p.z, d = hyp(dx, dz);
		if (b.st === "loose" && b.y < 1.2 && d > TUNE.loose.diveMin && d < TUNE.loose.diveR) {
			setAct(p, "dive", TUNE.loose.dive);
			p.dx = dx / d;
			p.dz = dz / d;
			p.face = Math.atan2(dx, dz);
			p.stamina = Math.max(0, p.stamina - ST.dive);
			emit(s, "dive", p.i, -1, d, "", p.x, .3, p.z);
			return;
		}
		if (!off && s.phase === "live") {
			setAct(p, "steal", TUNE.steal.dur);
			p.a = b.hand;
			p.stamina = Math.max(0, p.stamina - ST.steal);
		}
		return;
	}
	if (take(p, B.LOB)) {
		if (off) {
			p.callT = 1.6;
			p.callLob = true;
			emit(s, "call", p.i, -1, 1, "lob");
		} else if (s.phase === "live") {
			setAct(p, "shove", TUNE.shove.dur);
			p.stamina = Math.max(0, p.stamina - ST.shove);
		}
		return;
	}
	if (off && take(p, B.PASS)) {
		p.callT = 1.6;
		p.callLob = false;
		emit(s, "call", p.i, -1, 0);
		return;
	}
	if (take(p, B.EMOTE)) {
		setAct(p, "emote", 1.5, String(Math.floor(rand(s) * 4)));
		emit(s, "emote", p.i);
	}
}
/** One tick for one player. */
function stepPlayer(s, p, inp) {
	const press = inp.b & ~p.prevB;
	p.prevB = inp.b;
	for (let bit = 1; bit <= B.MATE2; bit <<= 1) if (press & bit && bit !== B.TURBO && bit !== B.STANCE && bit !== B.NEXT) {
		p.bufB = bit;
		p.bufT = TUNE.input.buffer;
	}
	if (p.bufT > 0) p.bufT -= DT$2;
	if (p.callT > 0) p.callT -= DT$2;
	if (p.stunImm > 0) p.stunImm -= DT$2;
	p.catchT += DT$2;
	p.t += DT$2;
	const freeze = s.phase === "tip" && s.pt < TUNE.rules.tipT + .5 && p.var !== "tip";
	switch (p.act) {
		case "move":
			steer(s, p, freeze ? NONE : inp, 1);
			faceMove(s, p);
			if (owns(s, p)) tryBall(s, p, inp);
			else tryFree(s, p);
			break;
		case "catch":
		case "pickup":
			steer(s, p, inp, .6, .8);
			faceMove(s, p);
			if (p.t > .08 && owns(s, p) && tryBall(s, p, inp)) break;
			if (p.t >= p.dur) setAct(p, "move", 0);
			break;
		case "shot":
			stepShot(s, p, inp);
			break;
		case "follow":
			if (p.y > 0 || p.vy > 0) {
				p.vy -= playerG(s, p) * DT$2;
				p.y += p.vy * DT$2;
				if (p.y <= 0) {
					p.y = 0;
					p.vy = 0;
					emit(s, "land", p.i, -1, 1, "", p.x, 0, p.z);
					p.vx *= .4;
					p.vz *= .4;
					p.t = Math.max(p.t, p.dur - .12);
				}
			} else {
				p.vx *= .85;
				p.vz *= .85;
				if (p.t >= p.dur || p.t > .2 && hyp(inp.mx, inp.mz) > .3) setAct(p, "move", 0);
			}
			break;
		case "fake":
			steer(s, p, NONE, .8);
			faceAt(p, rimX(p.team), 0, 14);
			if (p.t > .2 && tryBall(s, p, inp)) break;
			if (p.t >= p.dur) {
				setAct(p, "move", 0);
				s.ball.dribble = true;
			}
			break;
		case "layup":
			stepLayup(s, p);
			break;
		case "dunk":
			stepDunk(s, p, inp);
			break;
		case "hang":
			p.vx = p.vz = 0;
			if (p.t >= p.dur) {
				setAct(p, "air", 0, p.var);
				p.vy = -.5;
			}
			break;
		case "air":
			fallDown(s, p, "move");
			break;
		case "oop":
			stepOop(s, p);
			break;
		case "pass": {
			steer(s, p, inp, .5, .55);
			const q = p.other >= 0 ? s.p[p.other] : null;
			if (q && !p.done && ![
				"back",
				"nolook",
				"elbow"
			].includes(p.var)) faceAt(p, q.x, q.z, 18);
			if (!p.done) {
				if (!owns(s, p)) {
					setAct(p, "move", 0);
					break;
				}
				if (p.t >= p.b) {
					p.done = true;
					throwPass(s, p);
				}
			}
			if (p.t >= p.dur) setAct(p, "move", 0);
			break;
		}
		case "trick":
			stepTrick(s, p, inp);
			break;
		case "steal":
			stepSteal(s, p);
			break;
		case "block":
			stepBlock(s, p);
			break;
		case "shove":
			stepShove(s, p);
			break;
		case "dive":
			stepDive(s, p);
			break;
		case "stumble":
			p.vx *= .93;
			p.vz *= .93;
			if (p.t >= p.dur) setAct(p, "move", 0);
			break;
		case "fall":
			p.vx *= .9;
			p.vz *= .9;
			p.y = 0;
			if (p.t >= p.dur) setAct(p, "move", 0);
			break;
		case "emote":
		case "fire":
			p.vx *= .85;
			p.vz *= .85;
			if (p.t >= p.dur || p.act === "emote" && p.t > .3 && inp.b & ~B.EMOTE) setAct(p, "move", 0);
	}
	if (p.act !== "move") p.stance = false;
	if (p.act !== "move" && p.act !== "catch" && p.act !== "pass" && p.act !== "fake") {
		p.turbo = false;
		p.stamina = clamp(p.stamina + ST.refill * .5 * DT$2, 0, ST.max);
	}
	if (!(p.act === "dunk" || p.act === "hang" || p.act === "oop" || p.act === "layup" && !p.done)) {
		p.x += p.vx * DT$2;
		p.z += p.vz * DT$2;
	}
	const mx = TUNE.court.fenceX - .35, mz = TUNE.court.fenceZ - .35;
	if (Math.abs(p.x) > mx) {
		if (Math.abs(p.vx) > 4) emit(s, "fence", p.i, -1, Math.abs(p.vx), "body", p.x, 1, p.z);
		p.x = Math.sign(p.x) * mx;
		p.vx = 0;
	}
	if (Math.abs(p.z) > mz) {
		if (Math.abs(p.vz) > 4) emit(s, "fence", p.i, -1, Math.abs(p.vz), "body", p.x, 1, p.z);
		p.z = Math.sign(p.z) * mz;
		p.vz = 0;
	}
}
var NONE = {
	mx: 0,
	mz: 0,
	ax: 0,
	az: 0,
	b: 0
};
/** Soft circle collisions, weighted by body weight and strength. */
function separate(s) {
	for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
		const a = s.p[i], b = s.p[j];
		if (airborneAct(a.act) || airborneAct(b.act) || down(a) || down(b) || Math.abs(a.y - b.y) > 1.1) continue;
		let dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz);
		const min = M.bodyR * (a.team === b.team ? 1.7 : 2.1);
		if (d >= min) continue;
		if (d < 1e-4) {
			dx = .01;
			dz = .01 * (i - j);
			d = hyp(dx, dz);
		}
		const ca = char(s, a), cb = char(s, b), wa = ca.weight * (.6 + n01(ca.stats.strength)) * (a.stance ? 1.35 : 1), wb = cb.weight * (.6 + n01(cb.stats.strength)) * (b.stance ? 1.35 : 1);
		const nx = dx / d, nz = dz / d, o = (min - d) * .5, ka = wb / (wa + wb), kb = wa / (wa + wb);
		a.x -= nx * o * ka;
		a.z -= nz * o * ka;
		b.x += nx * o * kb;
		b.z += nz * o * kb;
		const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
		if (rv < 0) {
			a.vx += nx * rv * ka * .7;
			a.vz += nz * rv * ka * .7;
			b.vx -= nx * rv * kb * .7;
			b.vz -= nz * rv * kb * .7;
		}
	}
}
// src/sim/ai.ts
/** The CPU writes the same buttons a person would press. It never touches the match state directly, except its own memory and the loaded special. */
var DT$1 = TUNE.step, A = TUNE.ai;
function go(out, p, x, z, turbo = false, stop = .2) {
	const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz);
	if (d < stop) return d;
	const m = Math.min(1, d / .7);
	out.mx = dx / d * m;
	out.mz = dz / d * m;
	if (turbo && d > .8) out.b |= B.TURBO;
	return d;
}
var dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
var skillOf = (s, p, human) => human ? .72 : s.setup.skill[p.team];
function think(s, p, out, human) {
	const a = p.ai, b = s.ball, q = skillOf(s, p, human);
	a.think -= DT$1;
	a.wait -= DT$1;
	a.cutT -= DT$1;
	a.seen = Math.max(0, a.seen);
	a.probe -= DT$1;
	if (!human && p.i % 3 === 0 && s.tremorTeam === p.team && s.tremorT > 0 && s.tremorT <= DT$1 * 1.5) s.loaded[p.team] = Math.floor(rand(s) * SPECIALS.length);
	if (a.hold > 0) {
		a.hold -= DT$1;
		out.b |= a.holdB;
	}
	switch (s.phase) {
		case "over": return;
		case "tip":
			if (p.var === "tip" && p.act === "move") {
				if (a.rel === 0) a.rel = .66 + Math.abs(gauss(s)) * lerp(.14, .05, q);
				if (s.pt > a.rel) {
					out.b |= B.SHOOT;
					a.rel = 9;
				}
			}
			return;
		case "score":
		case "inbound":
			restart(s, p, out);
			return;
		case "violation":
			if (p.team === s.poss) loose(s, p, out, q);
			else defend(s, p, out, q);
			return;
	}
	if (owns(s, p)) handle(s, p, out, q, human);
	else if (b.st === "loose" || b.st === "shot") {
		if (b.st === "loose" && b.onlyTeam === 1 - p.team) defend(s, p, out, q);
		else loose(s, p, out, q);
	} else if (s.poss === p.team) support(s, p, out, q);
	else defend(s, p, out, q);
}
function restart(s, p, out) {
	const b = s.ball, end = Math.sign(s.phase === "inbound" ? s.p[s.inbounder].x : b.x) || 1;
	if (p.i === s.inbounder) {
		if (!owns(s, p)) {
			go(out, p, b.x + b.vx * .25, b.z + b.vz * .25, true, .05);
			return;
		}
		const to = s.p[s.inboundTo];
		if (Math.abs(p.x) < 12.1 && s.pt < 1.3) go(out, p, end * 12.4, clamp(p.z, -2, 2), true, .1);
		else if (s.pt > .35 && (dist(p, to) > 2.6 || s.pt > 2)) {
			const m = s.p.filter((q) => q.team === p.team && q.i !== p.i);
			if (s.tick % 12 === 0) out.b |= m[0].i === to.i ? B.MATE1 : B.MATE2;
		}
		return;
	}
	if (p.team === s.poss) {
		const own = side(p.team) * end < 0;
		if (p.i === s.inboundTo) go(out, p, own ? end * 7.4 : -side(p.team) * 1.5, 1.6 * (p.z >= 0 ? 1 : -1));
		else {
			const t = slotPos(p.team, p.z >= 0 ? 2 : 3);
			go(out, p, t.x * (own ? .35 : 1), t.z);
		}
	} else guard(s, p, out, .6);
}
/** Spots on the floor for the crew that attacks: corners, wings, top, dunker spots. */
var SLOTS = [
	[.2, 6.2],
	[.2, -6.2],
	[4.9, 4.9],
	[4.9, -4.9],
	[7.1, .2],
	[1.1, 2.3],
	[1.1, -2.3],
	[4.4, 1.6],
	[4.4, -1.6]
];
var slotPos = (team, k) => {
	const t = SLOTS[k];
	return {
		x: rimX(team) - side(team) * t[0],
		z: t[1]
	};
};
function support(s, p, out, q) {
	const a = p.ai, b = s.ball, c = char(s, p), h = b.owner >= 0 ? s.p[b.owner] : b.to >= 0 ? s.p[b.to] : p, far = rimDist(h, p.team) > 11;
	if (b.st === "pass" && b.to === p.i) {
		go(out, p, lerp(p.x, b.tx, .6), lerp(p.z, b.tz, .6), false, .3);
		return;
	}
	if (a.cutT > 0) {
		if (a.plan === "cut") {
			go(out, p, rimX(p.team) - side(p.team) * .7, p.z > 0 ? .7 : -.7, true, .7);
			return;
		}
		if (a.plan === "screen") {
			const d = nearestFoe(s, h);
			if (d && dist(d, h) < 2.5) {
				const sg = p.z - h.z >= 0 ? 1 : -1;
				go(out, p, d.x + side(p.team) * .1, d.z + sg * .75, true, .25);
				if (a.cutT < DT$1 * 2) {
					a.plan = "cut";
					a.cutT = 1.1;
				}
				return;
			}
			a.cutT = 0;
		}
	} else if (a.plan === "cut" || a.plan === "screen") {
		a.plan = "";
		a.think = 0;
	}
	if (a.think <= 0) {
		a.think = .9 + rand(s) * 1.1;
		const mate = s.p.find((m) => m.team === p.team && m.i !== p.i && m.i !== h.i);
		let best = 0, bv = -1e9;
		for (let k = 0; k < SLOTS.length; k++) {
			const t = slotPos(p.team, k), f = nearestTo(s, t, 1 - p.team);
			let v = -dist(p, t) * .09 + Math.min(dist(h, t), 6) * .22 + (mate ? Math.min(dist(slotPos(p.team, mate.ai.slot), t), 6) * .3 : 0) + Math.min(f, 3) * .28 + rand(s) * .7;
			if (k < 5) v += (n01(c.stats.deep) - .35) * 2.4;
			else v += (c.pos === "big" ? .9 : 0) + (n01(c.stats.dunking) - .5) * .9;
			if (mate && mate.ai.slot === k) v -= 4;
			if (v > bv) {
				bv = v;
				best = k;
			}
		}
		a.slot = best;
		if (!far && a.probe <= 0) {
			const d = nearestFoe(s, p), open = !d || dist(d, p) > 1.5 || rimDist(d, p.team) > rimDist(p, p.team) - .2;
			if (rimDist(p, p.team) > 2 && !laneBlocked(s, p, open ? .55 : .8) && rand(s) < .35 + c.persona.cut * .5) {
				a.plan = "cut";
				a.cutT = 1.25;
				a.probe = 2.6;
			} else if (c.pos !== "guard" && dist(p, h) < 6 && rimDist(h, p.team) < 9 && rand(s) < .3) {
				a.plan = "screen";
				a.cutT = 1.5;
				a.probe = 4;
			}
		}
	}
	const t = slotPos(p.team, a.slot), wob = Math.sin(s.time * .9 + p.i * 2) * .35;
	go(out, p, t.x + wob, t.z + wob * .6, far || dist(p, t) > 5, .35);
}
function nearestTo(s, t, team) {
	let d = 99;
	for (const q of s.p) if (q.team === team && q.act !== "fall") d = Math.min(d, dist(q, t));
	return d;
}
function shootNow(s, p, out, q) {
	out.b |= B.SHOOT;
	p.ai.rel = gauss(s) * rng2(A.relErr, q) * lerp(1.25, .8, n01(char(s, p).stats.shooting));
	p.ai.plan = "shoot";
}
function handle(s, p, out, q, human) {
	const a = p.ai, c = char(s, p), sd = side(p.team), rx = rimX(p.team), d = rimDist(p, p.team);
	if (p.act === "shot") {
		if (p.t < p.a + a.rel) out.b |= B.SHOOT;
		return;
	}
	if (p.act === "dunk") {
		if (a.plan === "show" && p.a < 1 - lerp(.17, .12, q)) out.b |= B.SHOOT;
		else if (a.plan === "fail") out.b |= B.SHOOT;
		return;
	}
	if (p.act === "layup" || p.act === "pass") return;
	const foe = nearestFoe(s, p), fd = foe ? dist(foe, p) : 99, lane = laneBlocked(s, p, .8);
	if (specialReady(s, p.team) && !human && a.probe <= 0) {
		a.probe = .6;
		if ((SPECIALS[s.loaded[p.team]] === "tremor" ? s.charge[p.team] >= 50 && fd < 3 && d < 9 : d < 13) && rand(s) < .6) {
			out.b |= B.SPECIAL;
			a.think = .55;
			return;
		}
	}
	if (!human && s.charge[p.team] < 8 && rand(s) < .004) s.loaded[p.team] = Math.floor(rand(s) * SPECIALS.length);
	const finish = () => {
		const can = c.stats.dunking >= TUNE.dunk.minStat, range = can ? rng2(TUNE.dunk.range, n01(c.stats.dunking)) * .93 : 2.6, sp = s.special && s.special.team === p.team;
		const to = (p.vx * (rx - p.x) - p.vz * p.z) / (d || 1);
		if (sp && (s.special.id === "blackout" || s.special.id === "lowgrav") && d < 6.6 && d > 3 && to > 4 && !p.tired && rand(s) < .2) {
			out.b |= B.SHOOT | B.TURBO;
			a.plan = "show";
			return true;
		}
		if (d < range && (to > 1.4 || d < 1.5)) {
			if (can && !p.tired && to > TUNE.dunk.runSpeed) {
				out.b |= B.SHOOT | B.TURBO;
				a.plan = rand(s) < .35 + c.persona.trick * .35 && (!lane || dist(lane, p) > 1.2) ? rand(s) < .03 ? "fail" : "show" : "";
				const r = rand(s);
				if (r < .25) {
					out.mx = -p.z * .1;
					out.mz = rand(s) < .5 ? 1 : -1;
				} else if (r < .4 && d < 2.4) {
					out.mx = -sd;
					out.mz = 0;
				}
			} else out.b |= B.SHOOT;
			return true;
		}
		return false;
	};
	if (a.plan === "drive" && a.cutT > 0) {
		let tx = rx, tz = 0;
		if (lane && dist(lane, p) < 2.4) {
			const sg = (lane.x - p.x) * -p.z - (lane.z - p.z) * (rx - p.x) > 0 ? 1 : -1, l = d || 1;
			tx = p.x + (rx - p.x) / l * 2 + -p.z / l * sg * -1.5 * -1;
			tz = p.z + -p.z / l * 2 - (rx - p.x) / l * sg * 1.5;
		}
		go(out, p, tx, tz, p.stamina > 6, .1);
		if (finish()) return;
		if (d < 4.6 && d > 2.8 && lane && dist(lane, p) < 1.5 && a.think <= 0) {
			a.think = .2;
			if (rand(s) < .35) {
				shootNow(s, p, out, q);
				return;
			}
		}
		if (a.think > 0) return;
	}
	if (a.think > 0) {
		if (a.wait > 0) return;
		if (a.plan !== "drive") {
			go(out, p, a.gx, a.gz, a.turbo, .3);
			if (d < 3.2) finish();
		}
		return;
	}
	a.think = rng2(A.think, q) * (.8 + rand(s) * .4);
	if (d > 9.5) {
		let ahead = 0;
		for (const e of s.p) if (e.team !== p.team && rimDist(e, p.team) < d - .5) ahead++;
		let to = null;
		for (const m of s.p) if (m.team === p.team && m.i !== p.i && rimDist(m, p.team) < d - 4 && nearestTo(s, m, 1 - p.team) > 2.4 && dist(m, p) < 13) to = m;
		if (to && rand(s) < .16 + c.persona.pass * .3) {
			aimAt(out, p, to);
			out.b |= B.PASS;
			return;
		}
		a.plan = "up";
		a.turbo = ahead < 2 && p.stamina > 30;
		a.gx = rx - sd * 6.8;
		a.gz = clamp(p.z * .8 + (lane && dist(lane, p) < 3 ? lane.z > p.z ? -2.4 : 2.4 : 0), -5.5, 5.5);
		if (fd < 1.5 && foe && rand(s) < .4) trick(s, p, out, foe);
		return;
	}
	const noise = rng2(A.evNoise, q), t = s.setup.rules.clock > 0 ? clamp(s.clock / s.setup.rules.clock, 0, 1) : .6;
	const need = lerp(.3, .86, Math.sqrt(t)) - (c.persona.shoot - .5) * .16;
	const myShot = expected(s, p, "jumper") + gauss(s) * noise;
	let pb = null, pv = -1;
	for (const m of s.p) {
		if (m.team !== p.team || m.i === p.i) continue;
		const l = dist(m, p);
		if (l < 1.8 || l > 13) continue;
		let safe = .94;
		for (const e of s.p) if (e.team !== p.team && e.act !== "fall") {
			const ax = m.x - p.x, az = m.z - p.z, k = ((e.x - p.x) * ax + (e.z - p.z) * az) / (l * l);
			if (k > .1 && k < .97 && Math.abs((e.x - p.x) * az - (e.z - p.z) * ax) / l < .75) safe -= .26;
		}
		const md = rimDist(m, p.team);
		let v = md < 2.6 && nearestTo(s, m, 1 - p.team) > 1.3 ? .88 : md < 9 ? expected(s, m, "jumper") : .25;
		if (m.callT > 0) v += .4;
		v = v * safe + gauss(s) * noise * .7;
		if (v > pv) {
			pv = v;
			pb = m;
		}
	}
	const oop = a.probe > 0 ? void 0 : s.p.find((m) => m.team === p.team && m.i !== p.i && m.oopReady);
	if (oop) a.probe = .8;
	if (oop && rand(s) < .12 + .3 * n01(c.stats.passing) + (oop.callT > 0 ? .4 : 0)) {
		aimAt(out, p, oop);
		out.b |= B.LOB;
		return;
	}
	if (finish()) return;
	if (s.clock < 1.6 && s.setup.rules.clock > 0) {
		shootNow(s, p, out, q);
		return;
	}
	if (myShot > need && myShot > pv - .06 && d < 9) {
		if (fd < 1.7 && rand(s) < .16) {
			out.b |= B.FAKE;
			a.think = .24;
			return;
		}
		if (rand(s) < .2 && fd < 1.6 && d < 7) {
			out.mx = (p.x - rx) / d;
			out.mz = p.z / d;
		}
		shootNow(s, p, out, q);
		return;
	}
	const canDrive = p.stamina > 22 && (!lane || dist(lane, p) > 2.6 || n01(c.stats.dribbling) * .6 + n01(c.stats.speed) * .5 > .35 + rand(s) * .5);
	const driveV = (lane ? .62 : 1) * lerp(.75, 1.15, c.persona.drive) + gauss(s) * noise;
	if (pb && pv > Math.max(need * .9, driveV, myShot) && rand(s) < .55 + c.persona.pass * .45) {
		aimAt(out, p, pb);
		out.b |= B.PASS;
		if (rand(s) < c.persona.trick * .22) out.b |= B.TURBO;
		return;
	}
	if (foe && fd < 1.9 && p.stamina > 26 && rand(s) < .25 + c.persona.trick * .5) {
		trick(s, p, out, foe);
		a.plan = "drive";
		a.cutT = 1.7;
		a.think = .3;
		return;
	}
	if (canDrive && driveV > .42 + rand(s) * .25) {
		a.plan = "drive";
		a.cutT = 1.5;
		a.think = .4;
		return;
	}
	if (pb && rand(s) < .22 + c.persona.pass * .3 && pv > .2) {
		aimAt(out, p, pb);
		out.b |= B.PASS;
		return;
	}
	a.plan = "probe";
	a.turbo = false;
	const spot = slotPos(p.team, pick(s, isDeep(p, p.team) ? [
		2,
		3,
		4
	] : [
		2,
		3,
		4,
		7,
		8
	]));
	a.gx = spot.x;
	a.gz = spot.z;
	a.think = .35 + rand(s) * .4;
}
function aimAt(out, p, m) {
	const l = dist(m, p) || 1;
	out.ax = (m.x - p.x) / l;
	out.az = (m.z - p.z) / l;
}
function trick(s, p, out, foe) {
	const rx = rimX(p.team) - p.x, rz = -p.z, l = hyp(rx, rz) || 1, vs = foe.vx * (-rz / l) + foe.vz * (rx / l), sg = vs > .3 ? -1 : vs < -.3 ? 1 : rand(s) < .5 ? 1 : -1, r = rand(s);
	if (r < .62) {
		out.mx = -rz / l * sg;
		out.mz = rx / l * sg;
	} else if (r < .8) {
		out.mx = rx / l;
		out.mz = rz / l;
	} else if (r < .9) {
		out.mx = -rx / l;
		out.mz = -rz / l;
	}
	out.b = B.TRICK | (p.stamina > 45 && rand(s) < .45 ? B.TURBO : 0);
}
function loose(s, p, out, q) {
	const b = s.ball, c = char(s, p), a = p.ai;
	if (!canTake(s, p)) {
		defend(s, p, out, q);
		return;
	}
	const live = b.st === "loose", tx = b.y > 1.4 || b.vy > 1 ? b.lx : b.x + b.vx * .2, tz = b.y > 1.4 || b.vy > 1 ? b.lz : b.z + b.vz * .2, d = hyp(tx - p.x, tz - p.z);
	let rank = 0, rival = 99;
	for (const m of s.p) {
		const e = hyp(tx - m.x, tz - m.z);
		if (m.team === p.team) {
			if (m.i !== p.i && e < d - .01) rank++;
		} else rival = Math.min(rival, e);
	}
	if (!live) {
		const sh = b.shot, off = sh && sh.team === p.team, r = b.vx > 0 ? 1 : -1, hoop = r * TUNE.court.rimX;
		if (p.i === sh?.by) return;
		if (off && c.pos === "guard" && c.persona.gamble < .7) {
			go(out, p, 0, p.z * .5, false, .5);
			return;
		}
		const m = off ? null : a.man >= 0 ? s.p[a.man] : null;
		let gx = hoop - r * 1.5, gz = p.z > 0 ? 1.1 : -1.1;
		if (m && hyp(m.x - hoop, m.z) < 5.5) {
			const l = hyp(hoop - m.x, m.z) || 1;
			gx = m.x + (hoop - m.x) / l * .8;
			gz = m.z - m.z / l * .8;
		}
		go(out, p, gx, gz, true, .25);
		return;
	}
	if (rank === 0 || rank === 1 && (c.pos === "big" || d < 2.5)) {
		go(out, p, tx, tz, d > .9, .08);
		const top = reach(c);
		if (hyp(b.x - p.x, b.z - p.z) < 1 && b.vy < .4 && b.y > top * .93 && b.y < top + 1.05 && p.act === "move" && rand(s) < lerp(.12, .4, q)) out.b |= B.SHOOT;
		if (b.y < .8 && d > 1.4 && d < 3 && rival < d && a.probe <= 0) {
			a.probe = 1.2;
			if (rand(s) < .2 + c.persona.gamble * .4) out.b |= B.TRICK;
		}
	} else if (s.poss === p.team || b.lastTeam === p.team) {
		const t = slotPos(p.team, p.ai.slot);
		go(out, p, t.x * .7, t.z);
	} else guard(s, p, out, q);
}
/** Cheapest assignment of three defenders to three attackers. */
var PERM = [
	[
		0,
		1,
		2
	],
	[
		0,
		2,
		1
	],
	[
		1,
		0,
		2
	],
	[
		1,
		2,
		0
	],
	[
		2,
		0,
		1
	],
	[
		2,
		1,
		0
	]
];
function matchups(s, team) {
	const d0 = team === 0 ? 0 : 3, o0 = 3 - d0;
	let best = PERM[0], bc = 1e9;
	for (const m of PERM) {
		let c = 0;
		for (let k = 0; k < 3; k++) {
			const d = s.p[d0 + k], o = s.p[o0 + m[k]];
			c += Math.min(dist(d, o), 9) + Math.abs(char(s, d).height - char(s, o).height) * 9 - (d.ai.man === o.i ? 1.2 : 0);
		}
		if (c < bc) {
			bc = c;
			best = m;
		}
	}
	for (let k = 0; k < 3; k++) s.p[d0 + k].ai.man = o0 + best[k];
}
function guard(s, p, out, q) {
	const a = p.ai, b = s.ball;
	if (a.man < 0 || (s.tick + p.i * 7) % 75 === 0) matchups(s, p.team);
	const m = s.p[a.man], lag = rng2(A.react, q) * .55, k = Math.min(1, DT$1 / lag);
	a.sx += (m.x + m.vx * lag * .6 - a.sx) * k;
	a.sz += (m.z + m.vz * lag * .6 - a.sz) * k;
	if (hyp(a.sx - m.x, a.sz - m.z) > 4) {
		a.sx = m.x;
		a.sz = m.z;
	}
	const rx = rimX(m.team), l = hyp(rx - a.sx, a.sz) || 1, on = b.owner === m.i, md = l;
	let gap = on ? A.gap + (md > 9 ? 1.1 : md > 7.2 ? .55 : 0) - n01(char(s, m).stats.deep) * .25 : lerp(.9, 2.7, clamp(dist(m, b) / 9, 0, 1)) + (md > 9 ? 1.5 : 0);
	gap = Math.min(gap, l * .7);
	let gx = a.sx + (rx - a.sx) / l * gap, gz = a.sz - a.sz / l * gap;
	if (!on) {
		gx = lerp(gx, b.x, .1);
		gz = lerp(gz, b.z, .1);
	}
	const beaten = rimDist(p, m.team) > md + .1, gd = hyp(gx - p.x, gz - p.z);
	go(out, p, gx, gz, beaten && gd > 1 || gd > 3.2, .12);
	if (on && !beaten && gd < 1.3 && md < 9.5) out.b |= B.STANCE;
	return m;
}
function defend(s, p, out, q) {
	const a = p.ai, b = s.ball, c = char(s, p), h = b.owner >= 0 ? s.p[b.owner] : null;
	const m = guard(s, p, out, q);
	if (b.st === "lob" && s.phase === "live") {
		const l = hyp(b.tx - p.x, b.tz - p.z), rem = b.T - b.t;
		if (l < 3.4 && b.t > rng2(A.react, q) * .8) {
			go(out, p, b.tx, b.tz, true, .3);
			if (l < 1.2 && rem < .34 && rem > .1 && p.act === "move" && rand(s) < .3) out.b |= B.SHOOT;
		}
		return;
	}
	if (!h || h.team === p.team || s.phase !== "live") return;
	const hd = dist(h, p), hr = rimDist(h, h.team), pr = rimDist(p, h.team);
	if (m.i !== h.i && hr < A.helpR + 1.4) {
		const his = s.p.find((e) => e.team === p.team && e.ai.man === h.i);
		if (!his || his.act === "fall" || his.act === "stumble" || rimDist(his, h.team) > hr + .15 || dist(his, h) > 2.6) {
			const other = s.p.find((e) => e.team === p.team && e !== p && e !== his);
			if (pr + hd * .4 - (c.pos === "big" ? .8 : 0) <= (other ? rimDist(other, h.team) + dist(other, h) * .4 - (char(s, other).pos === "big" ? .8 : 0) : 99)) {
				const l = hr || 1, g = Math.min(1.2, hr * .5);
				go(out, p, h.x + (rimX(h.team) - h.x) / l * g + h.vx * .15, h.z - h.z / l * g + h.vz * .15, true, .1);
			}
		}
	}
	if (p.act !== "move") return;
	const up = h.act === "shot" || h.act === "fake", rim = h.act === "dunk" || h.act === "layup";
	if (up || rim) {
		const first = a.seen === 0;
		a.seen += DT$1;
		if (first) a.rel = rng2(A.react, q) * (.75 + rand(s) * .5);
		if (hd < 2.6) go(out, p, h.x + (p.x - h.x) * .35, h.z + (p.z - h.z) * .35, true, .5);
		if (a.seen >= a.rel && a.biteT === 0) {
			if (up && hd < 2.3) {
				a.biteT = 1;
				if (rand(s) < (h.act === "fake" ? rng2(A.bite, q) : rng2(A.contest, q))) out.b |= B.SHOOT;
			}
			if (rim && pr < 2.7 && hd < 2.6) {
				if (h.act === "dunk" ? h.a > .4 : h.t > .2) {
					a.biteT = 1;
					if (rand(s) < rng2(A.contest, q) * lerp(.45, .95, c.persona.block)) out.b = B.SHOOT;
				}
			}
		}
		return;
	}
	a.seen = 0;
	a.biteT = 0;
	if (hd < 1.25 && h.act !== "fall") {
		const calm = p.stamina > 30 ? 1 : .2, r = rand(s);
		const st = (.1 + c.persona.gamble * .5 * n01(c.stats.defense)) * (h.stance ? .35 : 1) * (h.act === "trick" ? .75 : 1) * calm * lerp(.7, 1.1, q);
		if (r < st * DT$1 * 1.6) out.b = B.TRICK;
		else if (r < (st * 1.6 + .16 * c.persona.gamble * n01(c.stats.strength) * calm) * DT$1 && hd < 1) out.b = B.LOB;
	}
}
// src/sim/flow.ts
var DT = TUNE.step, R = TUNE.rules, SP = TUNE.special;
var newAi = () => ({
	think: 0,
	plan: "",
	gx: 0,
	gz: 0,
	turbo: false,
	hold: 0,
	holdB: 0,
	wait: 0,
	sx: 0,
	sz: 0,
	svx: 0,
	svz: 0,
	man: -1,
	slot: 0,
	biteT: 0,
	cutT: 0,
	rel: 0,
	seen: 0,
	probe: 0
});
var newBall = () => ({
	st: "loose",
	owner: -1,
	x: 0,
	y: 1.3,
	z: 0,
	vx: 0,
	vy: 0,
	vz: 0,
	g: TUNE.ball.g,
	wind: 0,
	dribble: false,
	phase: 0,
	hand: 1,
	last: -1,
	lastTeam: -1,
	from: -1,
	to: -1,
	t: 0,
	T: 0,
	tx: 0,
	ty: 0,
	tz: 0,
	kind: "",
	tried: 0,
	shot: null,
	scored: false,
	free: 0,
	onlyTeam: -1,
	lx: 0,
	lz: 0,
	lt: 0,
	landDirty: true,
	spin: 0
});
function createMatch(setup) {
	const p = [];
	for (let i = 0; i < 6; i++) {
		const team = i < 3 ? 0 : 1;
		p.push({
			i,
			team,
			x: 0,
			z: 0,
			y: 0,
			vx: 0,
			vz: 0,
			vy: 0,
			face: 0,
			act: "move",
			t: 0,
			dur: 0,
			var: "",
			dx: 0,
			dz: 0,
			a: 0,
			b: 0,
			done: false,
			held: false,
			other: -1,
			stamina: TUNE.stamina.max,
			tired: false,
			plant: 0,
			bufB: 0,
			bufT: 0,
			prevB: 0,
			turbo: false,
			stance: false,
			callT: 0,
			callLob: false,
			catchT: 99,
			tricks: 0,
			airT: 0,
			stunImm: 0,
			oopReady: false,
			ai: newAi(),
			st: {
				pts: 0,
				fgm: 0,
				fga: 0,
				dm: 0,
				da: 0,
				dunks: 0,
				ast: 0,
				reb: 0,
				stl: 0,
				blk: 0,
				ank: 0,
				tov: 0,
				style: 0
			}
		});
	}
	const s = {
		tick: 0,
		time: 0,
		rng: setup.seed | 0,
		phase: "tip",
		pt: 0,
		score: [0, 0],
		poss: -1,
		clock: setup.rules.clock,
		p,
		ball: newBall(),
		seats: setup.seats.map((d) => ({
			team: d.team,
			lock: d.lock,
			active: -1,
			prevB: 0
		})),
		charge: [0, 0],
		pending: [0, 0],
		loaded: [setup.loaded[0], setup.loaded[1]],
		special: null,
		tremorT: 0,
		tremorTeam: -1,
		chain: 0,
		lastTrick: "",
		rot: 0,
		possPasser: -1,
		inbounder: -1,
		inboundTo: -1,
		winner: -1,
		lastShot: null,
		gamePointSaid: -1,
		ev: [],
		setup
	};
	if (rule(s, "startCharge")) s.charge = [TUNE.style.full * rule(s, "startCharge"), TUNE.style.full * rule(s, "startCharge")];
	for (const team of [0, 1]) {
		const sd = side(team), mine = p.filter((q) => q.team === team);
		const c = mine.reduce((a, b) => reach(char(s, a)) + n01(char(s, a).stats.rebounds) >= reach(char(s, b)) + n01(char(s, b).stats.rebounds) ? a : b);
		let k = 0;
		for (const q of mine) {
			if (q === c) {
				q.x = -sd * .55;
				q.z = 0;
				q.var = "tip";
			} else {
				q.x = -sd * (2.6 + k * 1.6);
				q.z = k === 0 ? 2.4 : -2.2;
				k++;
			}
			q.face = Math.atan2(-q.x, -q.z);
		}
		s.seats.filter((e) => e.team === team).forEach((e, n) => {
			e.active = n === 0 ? c.i : mine.filter((q) => q !== c)[n - 1].i;
		});
	}
	s.seats.forEach((e, n) => {
		const at = setup.seats[n].at;
		if (at !== void 0) e.active = at;
	});
	if (setup.sandbox) {
		s.phase = "live";
		for (const q of p) {
			q.var = "";
			if (isOff(s, q.i)) {
				q.act = "fall";
				q.x = q.z = 60 + q.i * 5;
			}
		}
	}
	return s;
}
function addCharge(s, team, v) {
	if (!s.setup.rules.specials || s.special && s.special.team === team) return;
	const behind = Math.max(0, s.score[1 - team] - s.score[team]), was = s.charge[team];
	s.charge[team] = clamp(was + v * (1 + behind * TUNE.style.behind) * (1 + rule(s, "charge")), 0, TUNE.style.full);
	if (was < TUNE.style.full && s.charge[team] >= TUNE.style.full) emit(s, "charged", -1, team);
}
function addPending(s, p, v) {
	if (!s.setup.rules.specials) return;
	s.pending[p.team] = Math.min(60, s.pending[p.team] + v * mod(s, p, "charge"));
}
function style(p, v) {
	p.st.style += Math.round(v);
}
/** A stop by the other crew ends a running special early. */
function breakSpecial(s, byTeam) {
	if (!s.special || s.special.team === byTeam) return;
	emit(s, "specialEnd", -1, s.special.team, 1, s.special.id);
	s.special = null;
	addCharge(s, byTeam, TUNE.style.full * TUNE.style.endGift);
}
var specialReady = (s, team) => s.setup.rules.specials && !s.special && s.phase === "live" && s.charge[team] >= TUNE.style.full * (SPECIALS[s.loaded[team]] === "tremor" ? SP.tremor.cost : 1);
function fireSpecial(s, p) {
	if (!specialReady(s, p.team) || !owns(s, p)) return false;
	const id = SPECIALS[s.loaded[p.team]];
	emit(s, "special", p.i, p.team, 0, id, p.x, 1, p.z);
	if (id === "tremor") {
		s.charge[p.team] -= TUNE.style.full * SP.tremor.cost;
		s.tremorT = SP.tremor.down;
		s.tremorTeam = p.team;
		for (const q of s.p) if (q.team !== p.team) {
			q.y = 0;
			q.stunImm = 0;
			const l = hyp(q.x - p.x, q.z - p.z) || 1;
			knock(s, q, "fall", "tremor", SP.tremor.down * (.75 + rand(s) * .25), (q.x - p.x) / l * 1.5, (q.z - p.z) / l * 1.5);
		}
		return true;
	}
	s.charge[p.team] = 0;
	s.special = {
		id,
		team: p.team,
		t: 0,
		dur: SP.dur * (1 + rule(s, "specialDur"))
	};
	return true;
}
function loosen(s, vx, vy, vz) {
	const b = s.ball;
	if (b.owner >= 0) b.last = b.owner;
	b.st = "loose";
	b.owner = -1;
	b.vx = vx;
	b.vy = vy;
	b.vz = vz;
	b.g = TUNE.ball.g;
	b.wind = 0;
	b.free = .28;
	b.shot = null;
	b.scored = false;
	b.landDirty = true;
	b.t = 0;
}
function gain(s, p, how) {
	const b = s.ball, prev = s.poss;
	if (how === "rebound" && b.shot) {
		p.st.reb++;
		emit(s, "rebound", p.i, b.shot.by, p.team === b.shot.team ? 1 : 0);
		if (p.team === b.shot.team) s.clock = s.setup.rules.clock;
	}
	const deflected = b.lastTeam === p.team && prev !== p.team && b.shot === null && b.last >= 0 && b.last !== p.i;
	b.st = "held";
	b.owner = p.i;
	b.dribble = true;
	b.phase = .1;
	b.last = p.i;
	b.lastTeam = p.team;
	b.shot = null;
	b.scored = false;
	b.vx = b.vy = b.vz = 0;
	b.onlyTeam = -1;
	b.free = 0;
	b.hand = char(s, p).hand;
	p.catchT = how === "pass" ? 0 : 99;
	p.tricks = 0;
	p.callT = 0;
	if (how !== "pass") s.possPasser = -1;
	if (prev !== p.team) {
		if (prev >= 0) {
			const lost = s.pending[prev] * TUNE.style.loseGive;
			s.pending[prev] = 0;
			if (lost > 0) addCharge(s, p.team, lost);
		}
		s.poss = p.team;
		s.clock = s.setup.rules.clock;
		s.chain = 0;
		s.lastTrick = "";
		emit(s, "possession", p.i, p.team, 0, how);
		if (how === "steal" || how === "intercept" || deflected) breakSpecial(s, p.team);
	}
	if (p.act === "move" || p.act === "steal") setAct(p, how === "pass" ? "catch" : "pickup", how === "pass" ? .16 : .2);
}
var land = {
	x: 0,
	z: 0,
	t: 0
};
function handPos(p, h, out) {
	const f = p.stance ? .02 : .26, r = .36;
	out.x = p.x + Math.sin(p.face) * (f + (p.stance ? .3 : 0)) - Math.cos(p.face) * h * r;
	out.z = p.z + Math.cos(p.face) * (f + (p.stance ? .3 : 0)) + Math.sin(p.face) * h * r;
}
var hp = {
	x: 0,
	z: 0
};
function heldBall(s) {
	const b = s.ball, p = s.p[b.owner], c = char(s, p), sp = hyp(p.vx, p.vz);
	if ([
		"shot",
		"layup",
		"dunk",
		"hang",
		"oop",
		"fake",
		"dive"
	].includes(p.act)) {
		if (p.act === "shot" || p.act === "fake" || p.act === "layup") {
			const u = clamp(p.t / .32, 0, 1);
			b.x = p.x + Math.sin(p.face) * .26;
			b.z = p.z + Math.cos(p.face) * .26;
			b.y = p.act === "fake" ? c.height * lerp(.62, .95, Math.sin(clamp(p.t / .4, 0, 1) * Math.PI)) : p.y + c.height * lerp(.6, 1.2, u);
		} else if (p.act === "dive") {
			b.x = p.x + p.dx * .8;
			b.z = p.z + p.dz * .8;
			b.y = .14;
		}
		return;
	}
	handPos(p, b.hand, hp);
	b.x = hp.x;
	b.z = hp.z;
	if (!b.dribble || p.act === "pass" || p.act === "fire" || p.act === "emote" || s.phase === "inbound") {
		b.x = p.x + Math.sin(p.face) * .3;
		b.z = p.z + Math.cos(p.face) * .3;
		b.y = c.height * .6;
		b.phase = 0;
		if (p.act === "move" && s.phase === "live") b.dribble = true;
		return;
	}
	const fr = p.act === "trick" ? 1 / trickDef(p.var).dur * 1.6 : 1.55 + sp * .11, was = b.phase;
	b.phase = (b.phase + fr * DT) % 1;
	if (was < .5 && b.phase >= .5) emit(s, "dribble", p.i, -1, sp, "", b.x, 0, b.z);
	const top = c.height * (p.stance ? .4 : sp > 4.5 ? .56 : .5), k = Math.abs(b.phase * 2 - 1);
	b.y = TUNE.ball.r + (top - TUNE.ball.r) * (1 - (1 - k) ** 1.7);
}
function tryCatch(s) {
	const b = s.ball, q = s.p[b.to];
	if (b.st === "lob") {
		if (b.t > b.T + .12) {
			b.st = "loose";
			b.landDirty = true;
		}
		return;
	}
	const d = hyp(b.x - q.x, b.z - q.z);
	if (b.t > .08 && d < TUNE.pass.catchR && b.y < reach(char(s, q)) + .1 && [
		"move",
		"catch",
		"emote",
		"follow",
		"pass",
		"pickup"
	].includes(q.act)) {
		if (d < .45 || b.t >= b.T * .92) {
			const from = b.from;
			q.act = "move";
			gain(s, q, "pass");
			emit(s, "catch", q.i, from);
			if (s.phase === "inbound") {
				s.phase = "live";
				s.pt = 0;
				s.inbounder = -1;
				s.clock = s.setup.rules.clock;
				s.possPasser = -1;
			}
			if (q.prevB & B.SHOOT) {
				q.bufB = B.SHOOT;
				q.bufT = .2;
				setAct(q, "move", 0);
			}
			return;
		}
	}
	if (b.t > b.T + .3) {
		b.st = "loose";
		b.landDirty = true;
	}
}
function intercepts(s) {
	const b = s.ball, P = TUNE.pass;
	if (b.t < .05 || s.phase !== "live") return;
	const from = s.p[b.from];
	for (const q of s.p) {
		if (q.team === from.team || b.tried & 1 << q.i || [
			"fall",
			"stumble",
			"hang",
			"dunk"
		].includes(q.act)) continue;
		const l = hyp(b.x - q.x, b.z - q.z), lob = b.st === "lob", top = reach(char(s, q)) * (q.act === "block" ? 1 : .93) + q.y;
		if (l > (lob ? TUNE.oop.interceptR : P.icR) || b.y > top) continue;
		b.tried |= 1 << q.i;
		const c = char(s, q), looking = Math.sin(q.face) * (from.x - q.x) + Math.cos(q.face) * (from.z - q.z) > 0 ? 1 : .45;
		let ch = (P.icBase + P.icByStat * n01(c.stats.defense) - .22 * n01(char(s, from).stats.passing)) * looking * mod(s, q, "intercept") * (1 + rule(s, "steal"));
		if (q.act === "steal" || q.act === "block") ch *= 1.7;
		if (b.kind === "bounce") ch *= .55;
		if (b.kind === "over" && q.act !== "block") ch *= .75;
		const r = rand(s);
		if (r < ch) {
			from.st.tov++;
			q.st.stl++;
			const to = b.to;
			q.act = "move";
			gain(s, q, "intercept");
			emit(s, "intercept", q.i, from.i, 1);
			addCharge(s, q.team, TUNE.style.steal);
			style(q, 120);
			if (lob && s.p[to].act === "oop") setAct(s.p[to], "air", 0);
			return;
		}
		if (r < ch * 1.45) {
			loosen(s, b.vx * .25 + gauss(s) * 2, 2, b.vz * .25 + gauss(s) * 2);
			b.last = q.i;
			b.lastTeam = q.team;
			emit(s, "fumble", from.i, q.i);
			return;
		}
	}
}
function pickups(s) {
	const b = s.ball, L = TUNE.loose;
	if (b.free > 0) {
		b.free -= DT;
		return;
	}
	if (s.phase === "tip" || s.phase === "over" || s.phase === "violation") return;
	let best = null, bs = 1e9;
	if (b.y > 2.6 && hyp(Math.abs(b.x) - TUNE.court.rimX, b.z) < .42 && !b.scored) return;
	for (const p of s.p) {
		if (!canTake(s, p) || ![
			"move",
			"block",
			"catch",
			"follow",
			"pickup",
			"steal",
			"shove"
		].includes(p.act)) continue;
		const c = char(s, p), l = hyp(b.x - p.x, b.z - p.z), top = reach(c) * (p.act === "block" ? 1.02 : .9) + p.y + L.reachUp;
		if (l > L.grabR + (p.act === "block" ? .12 : 0) || b.y > top) continue;
		const v = l - .45 * n01(c.stats.rebounds) * mod(s, p, "rebound") - (p.act === "block" ? .35 : 0) - c.height * .15 + rand(s) * .25;
		if (v < bs) {
			bs = v;
			best = p;
		}
	}
	if (!best) return;
	if (Math.sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz) > L.fast && rand(s) < L.fumble * (1 + rule(s, "steal"))) {
		b.vx *= .35;
		b.vz *= .35;
		b.vy = 1.5;
		b.free = .18;
		b.landDirty = true;
		return;
	}
	if (best.act === "block") best.done = true;
	gain(s, best, b.shot ? "rebound" : "loose");
	emit(s, "pickup", best.i);
}
/** A loose ball bounces off everybody who does not catch it. */
function bodies(s) {
	const b = s.ball;
	for (const p of s.p) {
		const h = p.act === "fall" ? .4 : char(s, p).height + p.y, dx = b.x - p.x, dz = b.z - p.z, l = hyp(dx, dz), r = .26 + TUNE.ball.r;
		if (l >= r || l < 1e-4 || b.y > h || b.y < p.y - .1) continue;
		const nx = dx / l, nz = dz / l, vn = (b.vx - p.vx) * nx + (b.vz - p.vz) * nz;
		b.x = p.x + nx * r;
		b.z = p.z + nz * r;
		if (vn < 0) {
			b.vx -= 1.45 * vn * nx;
			b.vz -= 1.45 * vn * nz;
			b.landDirty = true;
		}
	}
}
function stepBall(s) {
	const b = s.ball;
	if (b.st === "held") {
		heldBall(s);
		return;
	}
	if (s.phase === "tip" && s.pt < .45) {
		b.x = b.z = 0;
		b.y = 1.35;
		b.vx = b.vy = b.vz = 0;
		return;
	}
	b.t += DT;
	const sh = b.shot;
	if (sh) sh.age += DT;
	const fe = clamp(TUNE.ball.floorE * (1 + rule(s, "bounce") * .72), 0, .93);
	let hit = 0;
	const sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz);
	hit |= flyStep(b, DT / 2, fe);
	hit |= flyStep(b, DT / 2, fe);
	if (hit & ~HIT.SCORE) b.landDirty = true;
	if (hit & HIT.RIM) {
		emit(s, "rim", b.last, -1, sp);
		if (sh) sh.touched = true;
	}
	if (hit & HIT.BOARD) {
		emit(s, "board", b.last, -1, sp);
		if (sh) sh.touched = true;
	}
	if (hit & HIT.FLOOR) {
		emit(s, "bounce", b.last, -1, sp, "", b.x, 0, b.z);
		if (sh && !sh.counted) {
			if (!sh.decided) emit(s, "miss", sh.by, -1, sh.touched ? 1 : 0);
			sh.decided = true;
		}
	}
	if (hit & HIT.FENCE) emit(s, "fence", -1, -1, sp, "ball");
	if (hit & HIT.SCORE) {
		onScore(s, b.x > 0 ? 0 : 1);
		return;
	}
	if (b.st === "pass" || b.st === "lob") {
		intercepts(s);
		if (b.st === "pass" || b.st === "lob") tryCatch(s);
		return;
	}
	if (b.st === "shot" && sh && (sh.touched || b.y < 2.2 || sh.age > 2.5) && !b.scored) {
		if (!(foresee(b, fe).hits & HIT.SCORE)) {
			if (!sh.decided) {
				sh.decided = true;
				emit(s, "miss", sh.by, -1, sh.touched ? 1 : 0);
			}
			b.st = "loose";
			b.landDirty = true;
		}
	}
	if (b.st === "loose") {
		pickups(s);
		if (b.st === "loose") bodies(s);
	}
	if (b.landDirty && b.st !== "held") {
		b.landDirty = false;
		landing(b, .9, fe, land);
		b.lx = land.x;
		b.lz = land.z;
		b.lt = land.t;
	} else b.lt -= DT;
}
function onScore(s, team) {
	if (s.phase === "over" || s.phase === "score") return;
	const b = s.ball, sh = b.shot, P = pendingScore;
	let val = 1, by = b.last, assist = -1, type = "tipin";
	if (P) {
		val = P.val;
		by = P.by;
		assist = P.assist;
		type = P.type;
	} else if (sh) {
		val = sh.team === team ? sh.val : 1;
		by = sh.by;
		assist = sh.assist;
		type = sh.type;
		sh.counted = true;
	}
	clearPending();
	const p = by >= 0 && s.p[by].team === team ? s.p[by] : null;
	let bonus = 0;
	if (s.special && s.special.team === team) {
		if (s.special.id === "blackout") bonus = SP.blackout.bonus;
		else if (s.special.id === "fever") bonus = SP.fever.bonus;
		else if (s.special.id === "lowgrav" && (type === "dunk" || type === "oop")) bonus = SP.lowgrav.bonus;
	}
	if (s.tremorT > 0 && s.tremorTeam === team && (type === "dunk" || type === "oop")) bonus += SP.tremor.bonus;
	s.score[team] += val + bonus;
	if (p) {
		p.st.pts += val + bonus;
		if (!P && sh) {
			p.st.fgm++;
			if (sh.deep) p.st.dm++;
		}
		if (assist >= 0) {
			s.p[assist].st.ast++;
			addCharge(s, team, TUNE.style.offPass);
		}
		if (sh?.deep) addCharge(s, team, TUNE.style.deep);
		if (sh?.perfect) addCharge(s, team, TUNE.style.perfect);
		style(p, 60 * (val + bonus));
	}
	const bank = s.pending[team];
	s.pending[team] = 0;
	if (bank > 0) addCharge(s, team, bank);
	const swish = sh && !sh.touched ? 1 : 0;
	emit(s, "score", by, assist, val + bonus, type + (swish ? ":swish" : ""));
	s.chain = 0;
	s.lastTrick = "";
	s.possPasser = -1;
	if (s.setup.sandbox) {
		b.st = "loose";
		b.owner = -1;
		b.landDirty = true;
		b.shot = null;
		b.free = .5;
		return;
	}
	const a = s.score[team], o = s.score[1 - team], r = s.setup.rules;
	if (a >= r.target && (!r.byTwo || a - o >= 2)) {
		s.phase = "over";
		s.pt = 0;
		s.winner = team;
		emit(s, "over", by, team);
		return;
	}
	if (a + 1 >= r.target && (!r.byTwo || a + 1 - o >= 2) && s.gamePointSaid !== team) {
		s.gamePointSaid = team;
		emit(s, "gamePoint", -1, team);
	}
	b.st = "loose";
	b.owner = -1;
	b.landDirty = true;
	s.phase = "score";
	s.pt = 0;
	s.poss = r.winnersBall ? team : 1 - team;
	s.clock = r.clock;
	b.onlyTeam = s.poss;
	b.free = TUNE.rules.afterScore;
	b.shot = null;
	b.lastTeam = team;
	let best = -1, bd = 1e9;
	const seated = s.seats.filter((e) => e.team === s.poss && e.lock && e.active >= 0).map((e) => e.active);
	for (const q of s.p) if (q.team === s.poss) {
		const d = hyp(q.x - b.x, q.z - b.z) + (seated.includes(q.i) ? 50 : 0) + (char(s, q).pos === "guard" ? 3 : 0);
		if (d < bd) {
			bd = d;
			best = q.i;
		}
	}
	s.inbounder = best;
	let to = -1, ts = -1;
	for (const q of s.p) if (q.team === s.poss && q.i !== best) {
		const v = n01(char(s, q).stats.dribbling) + (seated.includes(q.i) ? 2 : 0);
		if (v > ts) {
			ts = v;
			to = q.i;
		}
	}
	s.inboundTo = to;
}
function violation(s) {
	const b = s.ball, loser = s.poss;
	emit(s, "violation", b.owner, loser);
	s.pending[loser] = 0;
	if (b.st === "held") {
		const p = s.p[b.owner];
		loosen(s, 0, .5, 0);
		if ([
			"shot",
			"fake",
			"pass",
			"trick"
		].includes(p.act)) setAct(p, p.y > 0 ? "air" : "move", 0);
	} else if (b.st !== "loose") {
		loosen(s, b.vx * .3, .5, b.vz * .3);
		for (const p of s.p) if (p.act === "oop") setAct(p, "air", 0);
	}
	b.lastTeam = -1;
	b.onlyTeam = 1 - loser;
	s.poss = 1 - loser;
	s.clock = s.setup.rules.clock;
	s.chain = 0;
	s.phase = "violation";
	s.pt = 0;
}
function stepPhase(s) {
	s.pt += DT;
	const b = s.ball;
	if (s.special) {
		s.special.t += DT;
		if (s.special.t >= s.special.dur && s.phase !== "score") {
			emit(s, "specialEnd", -1, s.special.team, 0, s.special.id);
			s.special = null;
		}
	}
	if (s.tremorT > 0) s.tremorT -= DT;
	switch (s.phase) {
		case "tip":
			if (s.pt >= .45 && s.pt - DT < .45) {
				b.vy = 6.3;
				b.st = "loose";
				emit(s, "tip", -1, -1, 0);
			}
			if (s.pt > .8) {
				let best = null, bh = 0;
				for (const p of s.p) if (p.act === "block") {
					const h = reach(char(s, p)) + p.y;
					if (h > b.y - .08 && hyp(p.x - b.x, p.z - b.z) < 1.1) {
						const v = h + rand(s) * .16;
						if (v > bh) {
							bh = v;
							best = p;
						}
					}
				}
				const floor = b.y < 1.5 && s.pt > 1.2;
				if (best || floor) {
					s.phase = "live";
					s.pt = 0;
					b.landDirty = true;
					if (best) {
						best.team;
						const g = s.p.filter((q) => q.team === best.team && q !== best)[0];
						const l = hyp(g.x - b.x, g.z - b.z) || 1;
						b.vx = (g.x - b.x) / l * 3.6 + gauss(s) * .6;
						b.vz = (g.z - b.z) / l * 3.6 + gauss(s) * .6;
						b.vy = .8;
						b.last = best.i;
						b.lastTeam = best.team;
						b.free = .15;
						emit(s, "tip", best.i, -1, 1);
					}
				}
			}
			break;
		case "live":
			if (s.poss >= 0 && !(b.st === "shot") && s.setup.rules.clock > 0 && b.onlyTeam < 0) {
				const was = s.clock;
				s.clock -= DT;
				if (was > R.red && s.clock <= R.red) emit(s, "clockLow", -1, s.poss);
				const ending = b.st === "held" && ["dunk", "hang"].includes(s.p[b.owner].act);
				if (s.clock <= 0 && !ending) {
					s.clock = 0;
					violation(s);
				}
			}
			break;
		case "score":
			if (b.st === "held" && b.owner === s.inbounder) {
				s.phase = "inbound";
				s.pt = 0;
				emit(s, "inbound", s.inbounder, s.inboundTo);
			} else if (s.pt > 9) {
				const q = s.p[s.inbounder];
				setAct(q, "move", 0);
				q.y = 0;
				s.phase = "live";
				gain(s, q, "loose");
				s.inbounder = -1;
			}
			break;
		case "inbound":
			if (s.pt > 7) {
				s.phase = "live";
				s.inbounder = -1;
			}
			break;
		case "violation": if (s.pt > R.violationT) {
			s.phase = "live";
			s.pt = 0;
		}
	}
}
var IN = Array.from({ length: 6 }, emptyInput);
function step(s, seatIn) {
	s.ev.length = 0;
	s.tick++;
	s.time += DT;
	clearPending();
	const b = s.ball;
	for (let i = 0; i < 6; i++) {
		const n = IN[i];
		n.mx = n.mz = n.ax = n.az = 0;
		n.b = 0;
		s.p[i].oopReady = canOop(s, s.p[i]);
	}
	let mask = 0;
	for (let k = 0; k < s.seats.length; k++) {
		const e = s.seats[k], pad = seatIn[k];
		if (!pad) continue;
		if (pad.b & B.AWAY) {
			e.active = -1;
			e.prevB = 0;
			continue;
		}
		if (e.active < 0) e.active = s.setup.seats[k].at ?? e.team * 3;
		const press = pad.b & ~e.prevB;
		e.prevB = pad.b;
		if (press & B.NEXT && !s.special) {
			s.loaded[e.team] = (s.loaded[e.team] + 1) % SPECIALS.length;
			emit(s, "loadSpecial", -1, e.team, s.loaded[e.team], SPECIALS[s.loaded[e.team]]);
		}
		if (!e.lock && s.phase !== "over") {
			const own = b.st === "held" ? s.p[b.owner] : null, was = e.active;
			if (s.phase === "score" || s.phase === "inbound") {
				if (s.poss === e.team) e.active = s.inboundTo;
			} else if (own && own.team === e.team) e.active = own.i;
			else if ((b.st === "pass" || b.st === "lob") && s.p[b.to].team === e.team) e.active = b.to;
			else if (press & B.PASS && s.phase === "live") {
				let best = -1, bd = 1e9;
				for (const q of s.p) if (q.team === e.team && q.i !== e.active && q.act !== "fall") {
					const d = hyp(q.x - b.x, q.z - b.z);
					if (d < bd) {
						bd = d;
						best = q.i;
					}
				}
				if (best >= 0) e.active = best;
			}
			if (e.active !== was) {
				emit(s, "switch", e.active, was, k);
				const q = s.p[e.active];
				q.prevB = pad.b & ~(q.prevB & 0);
				q.bufT = 0;
			}
		}
		const n = IN[e.active];
		n.mx = pad.mx;
		n.mz = pad.mz;
		n.ax = pad.ax;
		n.az = pad.az;
		n.b = pad.b & ~B.NEXT;
		mask |= 1 << e.active;
	}
	const box = s.setup.sandbox;
	for (let i = 0; i < 6; i++) if (box ? !(mask & 1 << i) && box[i] === "ai" : !(mask & 1 << i) || (s.phase === "inbound" || s.phase === "score") && i === s.inbounder) think(s, s.p[i], IN[i], (mask & (s.p[i].team === 0 ? 7 : 56)) !== 0);
	const flip = s.tick & 1;
	for (let k = 0; k < 6; k++) {
		const i = flip ? 5 - k : k;
		if (box && box[i] === "off") continue;
		stepPlayer(s, s.p[i], IN[i]);
		if (pendingScore) onScore(s, s.p[pendingScore.by].team);
	}
	separate(s);
	stepBall(s);
	stepPhase(s);
}
// src/sim/index.ts
var DEFAULT_RULES = {
	target: 21,
	byTwo: true,
	clock: 20,
	winnersBall: false,
	specials: true,
	houseRule: true
};
var makeSetup = (seed, chars, over = {}) => ({
	seed,
	chars,
	court: {},
	rules: { ...DEFAULT_RULES },
	seats: [],
	skill: [.7, .7],
	loaded: [seed % 5, (seed >> 3) % 5],
	...over
});
// src/net/protocol.ts
var CODE = "BCDFGHJKLMNPQRSTVWXZ", TARGETS = [
	7,
	11,
	15,
	21
];
var IDLE = [
	0,
	0,
	0,
	0,
	0
], GONE = [
	0,
	0,
	0,
	0,
	B.AWAY
];
var BUTTONS = B.AWAY - 1;
/** Rounds and limits, on both sides, so that client and server calculate with exactly the same numbers. */
function toRow(mx, mz, ax, az, b) {
	const l = Math.sqrt(mx * mx + mz * mz), k = l > 1 ? 1 / l : 1, r = (v) => Math.round(Math.max(-1, Math.min(1, v)) * 100) || 0;
	return [
		r(mx * k),
		r(mz * k),
		r(ax),
		r(az),
		b & BUTTONS
	];
}
var toPad = (r) => ({
	mx: r[0] / 100,
	mz: r[1] / 100,
	ax: r[2] / 100,
	az: r[3] / 100,
	b: r[4]
});
var toWire = (s) => {
	const { setup, ev, ...rest } = s;
	return rest;
};
var setupOf = (d, chars) => makeSetup(d.seed, chars, {
	court: TUNE.courts[d.court] ?? {},
	seats: d.seats,
	rules: {
		...DEFAULT_RULES,
		...d.rules
	},
	skill: d.skill
});
var int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
var text = (x, n) => typeof x === "string" && x.length <= n;
/** Reads one message from a client. Anything that is not exactly as expected gives null. */
function readClient(raw) {
	let m;
	try {
		m = JSON.parse(raw);
	} catch {
		return null;
	}
	if (!m || typeof m !== "object" || Array.isArray(m)) return null;
	const who = () => text(m.char, 24) && (m.own === void 0 || typeof m.own === "object" && m.own !== null);
	switch (m.t) {
		case "hi": return int(m.v, 0, 1e6) && text(m.name, 40) && (m.token === void 0 || text(m.token, 40)) ? m : null;
		case "name": return text(m.name, 40) ? m : null;
		case "quick":
		case "pick": return who() ? m : null;
		case "open": return who() && typeof m.pub === "boolean" ? m : null;
		case "join": return who() && text(m.code, 8) ? m : null;
		case "side": return int(m.slot, 0, 5) ? m : null;
		case "set": return (m.court === void 0 || text(m.court, 24)) && (m.target === void 0 || TARGETS.includes(m.target)) && (m.level === void 0 || int(m.level, 0, 2)) && (m.pub === void 0 || typeof m.pub === "boolean") ? m : null;
		case "list":
		case "start":
		case "leave":
		case "ready":
		case "skip": return m;
		case "ping": return int(m.n, 0, 1e9) ? m : null;
		case "in": {
			if (!int(m.k, 1, 1e8) || !Array.isArray(m.d) || !m.d.length || m.d.length > 16) return null;
			const d = [];
			for (const r of m.d) {
				if (!Array.isArray(r) || r.length !== 5 || !r.every((v) => Number.isFinite(v))) return null;
				const q = r;
				d.push(q.slice(0, 4).every((v) => int(v, -100, 100)) && q[0] * q[0] + q[1] * q[1] < 10300 ? [
					q[0],
					q[1],
					q[2],
					q[3],
					q[4] & BUTTONS
				] : toRow(q[0] / 100, q[1] / 100, q[2] / 100, q[3] / 100, q[4]));
			}
			return {
				t: "in",
				k: m.k,
				d
			};
		}
		default: return null;
	}
}
// server/lobby.ts
var LIMITS = {
	rooms: 300,
	seats: 6,
	perSecond: 90,
	burst: 150,
	joinsPerMinute: 12,
	back: 6e4,
	silent: 1500,
	load: 15e3,
	intro: 6600,
	quick: 15e3,
	quickMore: 6e3,
	idleRoom: 12e5
};
var STEP = 1e3 / 60, SKILL = [
	.3,
	.6,
	.95
], COURTS = CREWS.map((c) => c.court);
/** One person. Lives as long as the connection, or up to a minute longer during a match. */
var Client = class {
	name = "SOMEBODY";
	token = "";
	room = null;
	wire;
	lostAt = 0;
	tokens = LIMITS.burst;
	at = 0;
	joins = [];
	constructor(wire, now) {
		this.wire = wire;
		this.at = now;
	}
	send(m) {
		this.wire?.send(typeof m === "string" ? m : JSON.stringify(m));
	}
	/** False when somebody sends more than any player could. */
	allow(now) {
		this.tokens = Math.min(LIMITS.burst, this.tokens + (now - this.at) / 1e3 * LIMITS.perSecond);
		this.at = now;
		return --this.tokens >= 0;
	}
	mayJoin(now) {
		this.joins = this.joins.filter((t) => now - t < 6e4);
		this.joins.push(now);
		return this.joins.length <= LIMITS.joinsPerMinute;
	}
};
var Room = class {
	lobby;
	code;
	pub;
	quick;
	places = [
		null,
		null,
		null,
		null,
		null,
		null
	];
	host;
	court;
	target = 11;
	level = 1;
	startAt = 0;
	touched;
	s = null;
	id = "";
	deal = null;
	guests = [];
	seated = [];
	rows = [];
	next = 0;
	loadBy = 0;
	overT = 0;
	constructor(lobby, code, pub, quick, host, now) {
		this.lobby = lobby;
		this.code = code;
		this.pub = pub;
		this.quick = quick;
		this.host = host;
		this.court = COURTS[randomInt(COURTS.length)];
		this.touched = now;
		if (quick) this.startAt = now + LIMITS.quick;
	}
	get people() {
		return this.places.filter((p) => !!p);
	}
	of(c) {
		return this.places.find((p) => p?.who === c) ?? null;
	}
	taken = (id, but) => this.people.some((p) => p.who !== but && p.char.id === id && !p.own);
	person(who, char, own) {
		let o, c = charById(char);
		if (own) {
			o = cleanOwn(own);
			o = {
				...o,
				id: "own-" + randomBytes(5).toString("hex")
			};
			c = toChar(o);
		}
		if (!c || !o && (this.taken(char, who) || c.crew === "own")) c = CHARS[randomInt(CHARS.length)];
		while (!o && this.taken(c.id, who)) c = CHARS[randomInt(CHARS.length)];
		return {
			who,
			char: c,
			own: o,
			seat: -1,
			buf: /* @__PURE__ */ new Map(),
			last: IDLE,
			late: 0,
			newest: 0,
			margin: 0,
			heard: 0,
			ready: false,
			skip: false,
			away: false
		};
	}
	/** Sits down on the emptier side. */
	add(who, char, own, now) {
		const n = (t) => this.places.slice(t * 3, t * 3 + 3).filter(Boolean).length, t = n(0) <= n(1) ? 0 : 1, free = [
			0,
			1,
			2
		].map((i) => t * 3 + i).find((i) => !this.places[i]);
		if (free === void 0) return false;
		this.places[free] = this.person(who, char, own);
		who.room = this;
		this.touched = now;
		if (this.quick) this.startAt = Math.max(this.startAt, now + LIMITS.quickMore);
		this.tell(now);
		return true;
	}
	remove(who, now) {
		const i = this.places.findIndex((p) => p?.who === who);
		if (i < 0) return;
		const p = this.places[i];
		this.places[i] = null;
		who.room = null;
		if (this.s && p.seat >= 0) {
			p.away = true;
			this.presence(p.seat, false);
		}
		if (this.host === who) {
			const next = this.people.find((q) => q.who.wire) ?? this.people[0];
			if (next) this.host = next.who;
		}
		this.touched = now;
		if (!this.people.length) this.lobby.drop(this);
		else this.tell(now);
	}
	pick(who, char, own, now) {
		const p = this.of(who);
		if (!p || this.s) return;
		if (!own && this.taken(char, who)) {
			who.send({
				t: "err",
				m: "taken"
			});
			return;
		}
		this.places[this.places.indexOf(p)] = { ...this.person(who, char, own) };
		this.touched = now;
		this.tell(now);
	}
	side(who, slot, now) {
		const p = this.of(who);
		if (!p || this.s || this.places[slot]) return;
		this.places[this.places.indexOf(p)] = null;
		this.places[slot] = p;
		this.touched = now;
		this.tell(now);
	}
	set(who, m, now) {
		if (who !== this.host || this.s || this.quick) return;
		if (m.court && COURTS.includes(m.court)) this.court = m.court;
		if (m.target) this.target = m.target;
		if (m.level !== void 0) this.level = m.level;
		if (m.pub !== void 0) this.pub = m.pub;
		this.touched = now;
		this.tell(now);
	}
	info(you, now) {
		return {
			code: this.code,
			pub: this.pub,
			quick: this.quick,
			court: this.court,
			target: this.target,
			level: this.level,
			host: this.places.findIndex((p) => p?.who === this.host),
			you: this.places.findIndex((p) => p?.who === you),
			playing: !!this.s,
			wait: this.startAt && !this.s ? Math.max(0, Math.round(this.startAt - now)) : 0,
			slots: this.places.map((p) => p && {
				name: p.who.name,
				char: p.char.id,
				own: p.own,
				here: !!p.who.wire
			})
		};
	}
	tell(now) {
		for (const p of this.people) p.who.send({
			t: "room",
			...this.info(p.who, now)
		});
	}
	all(m) {
		const t = JSON.stringify(m);
		for (const p of this.people) if (p.who.wire) p.who.send(t);
	}
	presence(seat, on) {
		this.all({
			t: "who",
			seat,
			on
		});
	}
	start(now) {
		if (this.s || !this.people.length) return;
		const six = this.places.map((p) => p?.char ?? null), used = new Set(six.filter(Boolean).map((c) => c.id)), crews = new Set(six.filter(Boolean).map((c) => c.crew));
		for (const t of [0, 1]) {
			const first = six.slice(t * 3, t * 3 + 3).find((c) => c && c.crew !== "own"), free = CREWS.filter((c) => !crews.has(c.id)), home = CREWS.find((c) => c.court === this.court), crew = first?.crew ?? (t && home && !crews.has(home.id) ? home.id : free[randomInt(free.length)].id);
			crews.add(crew);
			for (let i = t * 3; i < t * 3 + 3; i++) {
				if (six[i]) continue;
				const c = crewChars(crew).find((q) => !used.has(q.id)) ?? CHARS.filter((q) => !used.has(q.id))[randomInt(CHARS.length - used.size)];
				six[i] = c;
				used.add(c.id);
			}
		}
		this.seated = this.people;
		this.guests = this.seated.flatMap((p) => p.own ? [p.own] : []);
		const count = (t) => this.seated.filter((p) => this.places.indexOf(p) < 3 === (t === 0)).length;
		const seats = this.seated.map((p, k) => {
			const at = this.places.indexOf(p), team = at < 3 ? 0 : 1;
			Object.assign(p, {
				seat: k,
				buf: /* @__PURE__ */ new Map(),
				last: IDLE,
				late: 0,
				newest: 0,
				margin: 99,
				heard: now,
				ready: false,
				skip: false,
				away: false
			});
			return {
				team,
				lock: count(team) > 1,
				at
			};
		}), lv = SKILL[this.level];
		this.deal = {
			seed: randomInt(1e9),
			ids: six.map((c) => c.id),
			court: this.court,
			rules: {
				...DEFAULT_RULES,
				target: this.target
			},
			seats,
			skill: [count(0) ? .7 : lv, count(1) ? .7 : lv]
		};
		this.id = randomBytes(6).toString("hex");
		this.s = createMatch(setupOf(this.deal, six));
		this.rows = [];
		this.overT = 0;
		this.next = 0;
		this.loadBy = now + LIMITS.load;
		this.startAt = this.wait = 0;
		for (const p of this.seated) this.go(p);
		this.tell(now);
	}
	go(p) {
		p.who.send({
			t: "go",
			id: this.id,
			deal: this.deal,
			own: this.guests,
			names: this.seated.map((q) => q.who.name),
			me: p.seat,
			mine: p.char.id
		});
		p.who.send({
			t: "sync",
			s: toWire(this.s)
		});
	}
	/** Somebody who lost the connection takes the seat again. */
	back(who, now) {
		const p = this.of(who);
		if (!p) return;
		if (this.s && p.seat >= 0) {
			p.heard = now;
			p.newest = 0;
			p.buf.clear();
			p.last = IDLE;
			if (this.next === 0) p.ready = false;
			this.go(p);
		}
		this.tell(now);
	}
	ready(who, skip, now) {
		const p = this.of(who);
		if (!p || !this.s) return;
		p.ready = true;
		p.heard = now;
		if (skip) p.skip = true;
	}
	input(who, k, d, now) {
		const p = this.of(who), s = this.s;
		if (!p || !s || p.seat < 0) return;
		p.heard = now;
		d.forEach((r, i) => {
			const t = k + i;
			if (t > s.tick + 180) return;
			if (t <= s.tick) {
				p.late |= r[4];
				return;
			}
			p.buf.set(t, r);
			if (t > p.newest) p.newest = t;
		});
	}
	tick(now) {
		for (const p of this.people) if (!p.who.wire && now - p.who.lostAt > LIMITS.back) this.remove(p.who, now);
		if (!this.people.length) return;
		const s = this.s;
		if (!s) {
			if (this.startAt && now >= this.startAt) this.start(now);
			else if (now - this.touched > LIMITS.idleRoom) for (const p of this.people) {
				p.who.send({ t: "out" });
				this.remove(p.who, now);
			}
			else if (!this.people.some((p) => p.who.wire)) for (const p of this.people) this.remove(p.who, now);
			return;
		}
		if (!this.next) {
			const L = this.seated.filter((p) => p.who.room === this && p.who.wire);
			if (L.length && !L.every((p) => p.ready) && now < this.loadBy) return;
			const at = L.length && L.every((p) => p.skip) ? now + 250 : now + LIMITS.intro;
			if (!this.wait || at < this.wait) this.wait = at;
			if (now < this.wait) return;
			this.wait = 0;
			this.next = now;
			for (const p of this.seated) p.heard = now;
		}
		if (now - this.next > 400) this.next = now;
		while (now >= this.next && this.s) {
			this.next += STEP;
			this.once(s, now);
		}
	}
	wait = 0;
	once(s, now) {
		const t = s.tick + 1, row = this.seated.map((p) => {
			const gone = p.who.room !== this || !p.who.wire || now - p.heard > LIMITS.silent;
			if (gone !== p.away) {
				p.away = gone;
				this.presence(p.seat, !gone);
			}
			if (gone) {
				p.buf.clear();
				p.last = IDLE;
				return GONE;
			}
			let r = p.buf.get(t);
			if (r) p.buf.delete(t);
			else r = p.last;
			p.last = r;
			if (p.late) {
				r = [
					r[0],
					r[1],
					r[2],
					r[3],
					r[4] | p.late
				];
				p.late = 0;
			}
			p.margin = Math.min(p.margin, p.newest - t);
			return r;
		});
		step(s, row.map(toPad));
		this.rows.push(row);
		if (s.phase === "over") this.overT++;
		const end = this.overT > 90, sync = s.tick % 60 === 0 || end;
		if (this.rows.length >= 2 || sync) {
			const d = JSON.stringify(this.rows), k = s.tick - this.rows.length + 1;
			for (const p of this.seated) if (p.who.room === this && p.who.wire) {
				p.who.send(`{"t":"k","k":${k},"d":${d},"m":${p.margin}}`);
				p.margin = 99;
			}
			this.rows = [];
		}
		if (sync) this.all({
			t: "sync",
			s: toWire(s)
		});
		if (end) {
			this.s = null;
			this.deal = null;
			this.touched = now;
			if (this.quick) this.startAt = 0;
			for (const p of this.people) p.seat = -1;
			this.tell(now);
		}
	}
	get open() {
		return this.pub && !this.s && this.people.length < LIMITS.seats;
	}
	get waiting() {
		return this.quick && this.startAt > 0;
	}
	again(now) {
		if (this.quick && !this.s && !this.startAt) {
			this.startAt = now + LIMITS.quick;
			this.tell(now);
		}
	}
};
/** All rooms of this server. Knows nothing about sockets. */
var Lobby = class {
	now;
	rooms = /* @__PURE__ */ new Map();
	known = /* @__PURE__ */ new Map();
	constructor(now = () => performance.now()) {
		this.now = now;
	}
	drop(r) {
		this.rooms.delete(r.code);
	}
	connect(wire) {
		return new Client(wire, this.now());
	}
	err(c, m) {
		c.send({
			t: "err",
			m
		});
	}
	make(c, pub, quick) {
		if (this.rooms.size >= LIMITS.rooms) return null;
		let code = "";
		do
			code = Array.from({ length: 4 }, () => CODE[randomInt(CODE.length)]).join("");
		while (this.rooms.has(code));
		const r = new Room(this, code, pub, quick, c, this.now());
		this.rooms.set(code, r);
		return r;
	}
	/** Returns the client that this connection now speaks for, or null when the connection has to be closed. */
	message(c, raw) {
		const now = this.now();
		if (!c.allow(now)) return null;
		const m = readClient(raw);
		if (!m) return null;
		const r = c.room;
		if (m.t === "hi") {
			if (c.token) return null;
			if (m.v !== 1) {
				this.err(c, "version");
				return null;
			}
			const old = m.token ? this.known.get(m.token) : void 0;
			if (old?.room?.s) {
				const w = old.wire;
				old.wire = c.wire;
				w?.close();
				old.name = cleanName(m.name) || old.name;
				old.send({
					t: "hi",
					token: old.token
				});
				old.room?.back(old, now);
				return old;
			}
			c.name = cleanName(m.name) || "SOMEBODY";
			c.token = randomBytes(16).toString("hex");
			this.known.set(c.token, c);
			c.send({
				t: "hi",
				token: c.token
			});
			return c;
		}
		if (!c.token) return null;
		switch (m.t) {
			case "ping":
				c.send({
					t: "pong",
					n: m.n
				});
				break;
			case "in":
				r?.input(c, m.k, m.d, now);
				break;
			case "ready":
				r?.ready(c, false, now);
				break;
			case "skip":
				r?.ready(c, true, now);
				break;
			case "name":
				c.name = cleanName(m.name) || "SOMEBODY";
				r?.tell(now);
				break;
			case "list":
				c.send({
					t: "list",
					L: [...this.rooms.values()].filter((q) => q.open).slice(0, 40).map((q) => ({
						code: q.code,
						court: q.court,
						people: q.people.length,
						by: q.host.name
					}))
				});
				break;
			case "quick":
			case "open":
			case "join": {
				if (r) r.remove(c, now);
				if (!c.mayJoin(now)) {
					this.err(c, "busy");
					break;
				}
				if (m.t === "join") {
					const q = this.rooms.get(m.code.toUpperCase());
					if (!q) this.err(c, "code");
					else if (q.s) this.err(c, "playing");
					else if (!q.add(c, m.char, m.own, now)) this.err(c, "full");
					break;
				}
				const q = m.t === "quick" && [...this.rooms.values()].filter((x) => x.open && x.waiting).sort((a, b) => b.people.length - a.people.length)[0] || this.make(c, m.t === "quick" || m.pub, m.t === "quick");
				if (!q) this.err(c, "busy");
				else q.add(c, m.char, m.own, now);
				break;
			}
			case "pick":
				r?.pick(c, m.char, m.own, now);
				break;
			case "side":
				r?.side(c, m.slot, now);
				break;
			case "set":
				r?.set(c, m, now);
				break;
			case "leave":
				r?.remove(c, now);
				c.send({ t: "out" });
				break;
			case "start": if (r && !r.s) {
				if (r.quick) {
					if (r.waiting) {
						if (r.host === c) r.start(now);
					} else r.again(now);
				} else if (r.host === c) r.start(now);
			}
		}
		return c;
	}
	/** The connection is gone. During a match the seat is kept for a minute, in the lobby it is free at once. */
	disconnect(c, wire) {
		if (c.wire !== wire) return;
		const now = this.now();
		c.wire = null;
		c.lostAt = now;
		if (c.room?.s) {
			c.room.tell(now);
			return;
		}
		c.room?.remove(c, now);
		this.known.delete(c.token);
	}
	tick() {
		const now = this.now();
		for (const r of [...this.rooms.values()]) r.tick(now);
		for (const [k, c] of this.known) if (!c.wire && !c.room) this.known.delete(k);
	}
};
// server/attach.ts
var PER_ADDRESS = Number(process.env.MAX_PER_ADDRESS ?? 24), TOTAL = Number(process.env.MAX_PEOPLE ?? 1500);
/** Pages that may connect. Empty: only pages from the same host. */
var ORIGINS = (process.env.ALLOWED_ORIGINS ?? "").split(",").map((x) => x.trim()).filter(Boolean);
var fromUs = (q) => {
	const o = q.headers.origin;
	if (!o) return false;
	if (ORIGINS.length) return ORIGINS.includes(o);
	try {
		return new URL(o).host === q.headers.host;
	} catch {
		return false;
	}
};
/** Behind a proxy that you run yourself set TRUST_PROXY=1, behind a host that writes the player address into a header of its own set ADDRESS_HEADER. Otherwise anybody could invent an address. */
var HEADER = (process.env.ADDRESS_HEADER ?? "").toLowerCase();
var address = (q) => HEADER && String(q.headers[HEADER] ?? "") || process.env.TRUST_PROXY === "1" && String(q.headers["x-forwarded-for"] ?? "").split(",").pop().trim() || q.socket.remoteAddress || "?";
/** Puts the game server on an existing web server, under /ws. */
function attach(http) {
	const lobby = new Lobby(), wss = new WebSocketServer({
		noServer: true,
		maxPayload: 4096,
		perMessageDeflate: false
	}), count = /* @__PURE__ */ new Map(), alive = /* @__PURE__ */ new WeakMap();
	http.on("upgrade", (q, socket, head) => {
		if ((q.url ?? "").split("?")[0] !== "/ws") return;
		const a = address(q), n = count.get(a) ?? 0;
		if (!fromUs(q) || n >= PER_ADDRESS || wss.clients.size >= TOTAL) {
			socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
			return;
		}
		wss.handleUpgrade(q, socket, head, (ws) => {
			count.set(a, (count.get(a) ?? 0) + 1);
			alive.set(ws, true);
			const wire = {
				send: (d) => {
					if (ws.readyState !== 1) return;
					if (ws.bufferedAmount > 1e6) {
						ws.terminate();
						return;
					}
					ws.send(d);
				},
				close: () => ws.close()
			};
			let c = lobby.connect(wire);
			ws.on("message", (d, binary) => {
				const r = binary ? null : lobby.message(c, String(d));
				if (r) c = r;
				else ws.close(1008);
			});
			ws.on("pong", () => alive.set(ws, true));
			ws.on("error", () => ws.terminate());
			ws.on("close", () => {
				const k = (count.get(a) ?? 1) - 1;
				if (k > 0) count.set(a, k);
				else count.delete(a);
				lobby.disconnect(c, wire);
			});
		});
	});
	const beat = setInterval(() => {
		for (const ws of wss.clients) {
			if (!alive.get(ws)) {
				ws.terminate();
				continue;
			}
			alive.set(ws, false);
			ws.ping();
		}
	}, 5e3), loop = setInterval(() => {
		try {
			lobby.tick();
		} catch (e) {
			console.error(e);
		}
	}, 8);
	return {
		lobby,
		close: () => {
			clearInterval(beat);
			clearInterval(loop);
			for (const ws of wss.clients) ws.terminate();
			wss.close();
		}
	};
}
// server/main.ts
/** Serves the built game and the online rooms from one port. */
var ROOT = resolve(process.env.ROOT ?? "dist"), PORT = Number(process.env.PORT ?? 8080);
var TYPES = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json",
	".svg": "image/svg+xml",
	".webp": "image/webp",
	".png": "image/png",
	".jpg": "image/jpeg",
	".ico": "image/x-icon",
	".woff2": "font/woff2",
	".glb": "model/gltf-binary",
	".bin": "application/octet-stream",
	".ogg": "audio/ogg",
	".mp3": "audio/mpeg",
	".txt": "text/plain; charset=utf-8"
};
var PACK = /* @__PURE__ */ new Set([
	".html",
	".js",
	".css",
	".json",
	".svg",
	".bin",
	".glb",
	".txt"
]), packed = /* @__PURE__ */ new Map();
var HEAD = {
	"X-Content-Type-Options": "nosniff",
	"Referrer-Policy": "no-referrer",
	"X-Frame-Options": "SAMEORIGIN",
	"Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss: data: blob:; worker-src 'self' blob:; script-src 'self'; frame-ancestors 'self'"
};
var http = createServer((q, a) => {
	if (q.url === "/health") {
		a.writeHead(200, { "Content-Type": "application/json" });
		a.end(JSON.stringify({ rooms: game.lobby.rooms.size }));
		return;
	}
	if (q.method !== "GET" && q.method !== "HEAD") {
		a.writeHead(405);
		a.end();
		return;
	}
	let path;
	try {
		path = decodeURIComponent((q.url ?? "/").split("?")[0]);
	} catch {
		a.writeHead(400);
		a.end();
		return;
	}
	let file = resolve(ROOT, "." + path);
	if (file !== ROOT && !file.startsWith(ROOT + sep)) {
		a.writeHead(403);
		a.end();
		return;
	}
	if (file === ROOT) file = resolve(ROOT, "index.html");
	if (path.includes("\0") || !existsSync(file) || !statSync(file).isFile()) {
		a.writeHead(404, HEAD);
		a.end("Not here.");
		return;
	}
	const ext = extname(file), { size, mtimeMs } = statSync(file), head = {
		...HEAD,
		"Content-Type": TYPES[ext] ?? "application/octet-stream",
		"Cache-Control": path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : /^\/(music|fonts)\//.test(path) ? "public, max-age=2592000" : "no-cache",
		ETag: `W/"${size}-${Math.round(mtimeMs)}"`,
		Vary: "Accept-Encoding"
	};
	if (q.headers["if-none-match"] === head.ETag) {
		a.writeHead(304, head);
		a.end();
		return;
	}
	if (PACK.has(ext) && /\bbr\b/.test(String(q.headers["accept-encoding"]))) {
		let b = packed.get(file);
		if (!b) {
			b = brotliCompressSync(readFileSync(file), { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } });
			packed.set(file, b);
		}
		a.writeHead(200, {
			...head,
			"Content-Encoding": "br",
			"Content-Length": b.length
		});
		a.end(q.method === "HEAD" ? void 0 : b);
		return;
	}
	const r = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range ?? "");
	if (r) {
		const from = Number(r[1]), to = Math.min(size - 1, r[2] ? Number(r[2]) : size - 1);
		if (from > to) {
			a.writeHead(416, { "Content-Range": `bytes */${size}` });
			a.end();
			return;
		}
		a.writeHead(206, {
			...head,
			"Accept-Ranges": "bytes",
			"Content-Range": `bytes ${from}-${to}/${size}`,
			"Content-Length": to - from + 1
		});
		if (q.method === "HEAD") a.end();
		else createReadStream(file, {
			start: from,
			end: to
		}).pipe(a);
		return;
	}
	a.writeHead(200, {
		...head,
		"Accept-Ranges": "bytes",
		"Content-Length": size
	});
	if (q.method === "HEAD") a.end();
	else createReadStream(file).pipe(a);
});
var game = attach(http);
http.listen(PORT, () => console.log(`FENCELINE on http://localhost:${PORT}`));
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => {
	game.close();
	http.close(() => process.exit(0));
	setTimeout(() => process.exit(0), 1500).unref();
});
export {};
