// src/openworld/noise.ts
function e(e) {
	let t = e | 0 || 1;
	return () => {
		t = t + 1831565813 | 0;
		let e = Math.imul(t ^ t >>> 15, 1 | t);
		return e = e + Math.imul(e ^ e >>> 7, 61 | e) ^ e, ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
var t = class t {
	perm;
	constructor(t) {
		let n = e(t), r = /* @__PURE__ */ new Uint8Array(256);
		for (let e = 0; e < 256; e++) r[e] = e;
		for (let e = 255; e > 0; e--) {
			let t = Math.floor(n() * (e + 1)), i = r[e];
			r[e] = r[t], r[t] = i;
		}
		this.perm = /* @__PURE__ */ new Uint8Array(512);
		for (let e = 0; e < 512; e++) this.perm[e] = r[e & 255];
	}
	static fade(e) {
		return e * e * e * (e * (e * 6 - 15) + 10);
	}
	static lerp(e, t, n) {
		return e + n * (t - e);
	}
	static grad(e, t, n) {
		switch (e & 7) {
			case 0: return t + n;
			case 1: return -t + n;
			case 2: return t - n;
			case 3: return -t - n;
			case 4: return t;
			case 5: return -t;
			case 6: return n;
			default: return -n;
		}
	}
	sample(e, n) {
		let r = Math.floor(e) & 255, i = Math.floor(n) & 255, a = e - Math.floor(e), o = n - Math.floor(n), s = t.fade(a), c = t.fade(o), l = this.perm[this.perm[r] + i], u = this.perm[this.perm[r] + i + 1], d = this.perm[this.perm[r + 1] + i], f = this.perm[this.perm[r + 1] + i + 1], p = t.lerp(t.grad(l, a, o), t.grad(d, a - 1, o), s), m = t.lerp(t.grad(u, a, o - 1), t.grad(f, a - 1, o - 1), s);
		return t.lerp(p, m, c);
	}
	fbm(e, t, n = 4, r = 2, i = .5) {
		let a = 0, o = 1, s = 1, c = 0;
		for (let l = 0; l < n; l++) a += this.sample(e * s, t * s) * o, c += o, o *= i, s *= r;
		return a / c;
	}
	ridge(e, t, n = 3) {
		let r = 0, i = .5, a = 1, o = 0;
		for (let s = 0; s < n; s++) {
			let n = 1 - Math.abs(this.sample(e * a, t * a));
			r += n * n * i, o += i, i *= .5, a *= 2.1;
		}
		return r / o;
	}
};
function n(e, t, n) {
	let r = Math.max(0, Math.min(1, (n - e) / (t - e)));
	return r * r * (3 - 2 * r);
}
// src/openworld/ruin-ground.ts
var r = [
	{
		code: "L07",
		x: -268,
		z: -260,
		rx: 24,
		rz: 22
	},
	{
		code: "L12",
		x: 380,
		z: -360,
		rx: 18,
		rz: 16
	},
	{
		code: "L09",
		x: 142,
		z: -19,
		rx: 9,
		rz: 23
	},
	{
		code: "L21",
		x: -200,
		z: -420,
		rx: 28,
		rz: 25
	}
];
function i(e, t) {
	let i = 0;
	for (let a of r) {
		let r = Math.hypot((e - a.x) / a.rx, (t - a.z) / a.rz);
		i = Math.max(i, 1 - n(.78, 1.12, r));
	}
	return i;
}
var a = (e) => e - Math.floor(e), o = (e, t) => e - t * Math.floor(e / t), s = "mod(mod(stoneCell.x,251.)*37.+mod(stoneCell.y,251.)*101.+mod(stoneCell.x*stoneCell.y,251.)*13.,251.)/251.";
function c(e, t) {
	let n = r[0], i = Infinity;
	for (let a of r) {
		let r = Math.hypot((e - a.x) / a.rx, (t - a.z) / a.rz);
		r < i && (i = r, n = a);
	}
	if (i >= 1.12) return {
		inside: !1,
		stone: !1,
		portion: 0
	};
	let s = (e - n.x) / 4.2, c = (t - n.z) / 4.2, l = Math.floor(s), u = Math.floor(c), d = o(o(l, 251) * 37 + o(u, 251) * 101 + o(l * u, 251) * 13, 251) / 251, f = Math.floor(d * 13), p = a(s), m = a(c);
	f % 2 > .5 && ([p, m] = [m, p]), f % 4 > 1.5 && (p = 1 - p), i >= .65 && (p += Math.sin(d * 43) * .075, m += Math.cos(d * 31) * .075), p = Math.floor(p * 64) / 64, m = Math.floor(m * 64) / 64;
	let h = d < .57 ? 1 : d < .81 ? .5 : d < .97 ? 1 / 3 : 0;
	i < .36 && (h = d < .86 ? 1 : .5);
	let g = Math.sin(Math.floor(m * 13) * 2.17 + d * 19) * .024;
	return {
		inside: !0,
		stone: Math.min(p - .035, m - .035, h - .035 - p - g, .965 - m) >= 0,
		portion: h
	};
}
function l(e, t, n, r = !1) {
	let i = c(e, t);
	if (i.inside && (!r || i.portion === 1)) return !1;
	for (let [i, a] of [
		[0, 0],
		[n, 0],
		[-n, 0],
		[0, n],
		[0, -n],
		[n * .7, n * .7],
		[-n * .7, -n * .7],
		[n * .7, -n * .7],
		[-n * .7, n * .7]
	]) {
		let n = c(e + i, t + a);
		if (n.inside && (!r || n.stone || n.portion === 1)) return !1;
	}
	return !0;
}
// src/openworld/moon-gate-garden-plan.ts
var u = {
	x: -200,
	z: -420,
	radiusX: 38,
	radiusZ: 31
};
function d(e, t, n = 1) {
	let r = u;
	return Math.hypot((e - r.x) / r.radiusX, (t - r.z) / r.radiusZ) <= n;
}
function f() {
	let e = u, t = [], n = (n, r, i, a, o = 0, s = !1) => {
		Math.abs(r) < 4 && i > -3 || t.push({
			kind: n,
			x: e.x + r,
			z: e.z + i,
			size: a,
			phase: o,
			flip: s
		});
	};
	for (let e = 0; e < 20; e++) {
		let t = e * Math.PI * 2 / 20, r = Math.cos(t) * 26, i = Math.sin(t) * 23;
		Math.abs(r) < 6 && i > 0 || e === 12 || e === 18 || n("moon-wall", r, i, 8.2 + e % 3 * .45, e, e % 4 > 1);
	}
	for (let [e, [t, r]] of [
		[-10, 7],
		[10, 7],
		[-14, -10],
		[14, -10]
	].entries()) n("moon-beast", t, r, 5.6 + e % 2 * .3, e, t > 0);
	for (let e = 0; e < 8; e++) {
		let t = e * Math.PI / 4 + .2;
		n("moon-lamp", Math.cos(t) * 18, Math.sin(t) * 17, 4, e);
	}
	for (let [e, [t, r]] of [
		[-20, 1],
		[20, -2],
		[-17, -17],
		[17, 17]
	].entries()) n("moon-stone", t, r, 3.6, e);
	let r = [...t], i = (n, i, a, o, s) => {
		for (let c = 0; c < i; c++) {
			let i = c * 2.399963 + n.length * .19, u = a + (o - a) * (c % 7 / 6), d = e.x + Math.cos(i) * e.radiusX * u, f = e.z + Math.sin(i) * e.radiusZ * u;
			if (Math.abs(d - e.x) < 4 && f > e.z - 3) continue;
			let p = n === "white-pear" || n === "moon-willow", m = n === "moon-grass" || n === "moonflower";
			(p || m) && !l(d, f, p ? 1.1 : .35, m) || r.some((e) => Math.hypot(d - e.x, f - e.z) < (e.kind === "moon-wall" ? 2.8 : 2.1)) || t.push({
				x: d,
				z: f,
				size: s * (.9 + c % 3 * .1),
				kind: n,
				phase: c
			});
		}
	};
	return i("white-pear", 20, .85, 1.1, 7.8), i("moon-willow", 8, .97, 1.13, 10), i("moon-grass", 220, .32, 1.1, 1.7), i("moonflower", 150, .3, 1.05, 1.6), i("silver-lake-ruin", 3, 1, 1.1, 6.5), t;
}
// src/openworld/chapter-crossings.ts
var p = {
	x: 142,
	z: -19,
	halfWidth: 2,
	halfLength: 9,
	deck: 1.7
};
function m(e, t) {
	let n = Math.max(Math.abs(e - p.x) - (p.halfWidth + .55), Math.abs(t - p.z) - (p.halfLength + 3)), r = Math.max(0, Math.min(1, n / 1.8));
	return r * r * (3 - 2 * r);
}
function h(e, t, n, r, i) {
	let a = t - p.z, o = Math.abs(a);
	if (Math.abs(e - p.x) > p.halfWidth || !r && o < 4.5) return;
	if (o <= p.halfLength) {
		let r = Math.max(n, p.deck);
		if (i) {
			let n = Math.floor(t) - 2;
			for (let a = n; a <= n + 5; a++) r = Math.max(r, i(e, a) - .42 * Math.abs(t - a));
		}
		return r;
	}
	if (!i || o > p.halfLength + 3) return;
	let s = p.z + Math.sign(a) * p.halfLength, c = Math.max(p.deck, i(e, s)), l = i(e, s + Math.sign(a) * 3), u = (o - p.halfLength) / 3;
	return Math.max(n, c + (l - c) * u);
}
function g(e, t) {
	return Math.abs(e - p.x) <= p.halfWidth && Math.abs(t - p.z) <= p.halfLength + 3;
}
function _(e, t) {
	return Math.hypot(e - p.x, Math.abs(t - p.z) - p.halfLength) <= 5;
}
// src/openworld/site-visual-designs.ts
var v = {
	L01: {
		visualRadius: 14,
		heroRadius: 40,
		fadeRadius: 64,
		visualTier: "S",
		palette: [
			"#EACB82",
			"#7FE7E0",
			"#9FB89B",
			"#F4EFD9"
		]
	},
	L02: {
		visualRadius: 6,
		heroRadius: 18,
		fadeRadius: 28,
		visualTier: "B",
		palette: [
			"#5B4630",
			"#8CBF7A",
			"#7FE7E0",
			"#E8DFC4"
		]
	},
	L03: {
		visualRadius: 42,
		heroRadius: 76,
		fadeRadius: 104,
		visualTier: "A",
		palette: [
			"#A8644A",
			"#D8B574",
			"#6B8F5E",
			"#7FB3D9"
		]
	},
	L04: {
		visualRadius: 30,
		heroRadius: 70,
		fadeRadius: 100,
		visualTier: "A",
		palette: [
			"#C9D98A",
			"#8FC36B",
			"#E8C46A",
			"#7FE7E0"
		]
	},
	L05: {
		visualRadius: 22,
		heroRadius: 70,
		fadeRadius: 100,
		visualTier: "A",
		palette: [
			"#2F6FB8",
			"#6FC3FF",
			"#BFE9FF",
			"#F4EFD9",
			"#E86FA0"
		]
	},
	L06: {
		visualRadius: 16,
		heroRadius: 38,
		fadeRadius: 58,
		visualTier: "S",
		palette: [
			"#5E7F78",
			"#8CA89C",
			"#79E8DD",
			"#2E4B44"
		]
	},
	L07: {
		visualRadius: 12,
		heroRadius: 34,
		fadeRadius: 52,
		visualTier: "S",
		palette: [
			"#6E7280",
			"#9FF3EC",
			"#C9B58A",
			"#496A52"
		]
	},
	L08: {
		visualRadius: 40,
		heroRadius: 64,
		fadeRadius: 90,
		visualTier: "S",
		palette: [
			"#1F4D5B",
			"#9FF3EC",
			"#E9F4FF",
			"#3B6B63"
		]
	},
	L09: {
		visualRadius: 12,
		heroRadius: 28,
		fadeRadius: 44,
		visualTier: "B",
		palette: [
			"#7C8B7F",
			"#A9C4B0",
			"#5E7C58"
		]
	},
	L10: {
		visualRadius: 22,
		heroRadius: 44,
		fadeRadius: 64,
		visualTier: "A",
		palette: [
			"#4A3B34",
			"#A89B83",
			"#C65C3C"
		]
	},
	L11: {
		visualRadius: 18,
		heroRadius: 44,
		fadeRadius: 70,
		visualTier: "S",
		palette: [
			"#BFE9FF",
			"#E9F4FF",
			"#3C5E5A",
			"#F4EFD9"
		]
	},
	L12: {
		visualRadius: 70,
		heroRadius: 110,
		fadeRadius: 150,
		visualTier: "A",
		palette: [
			"#8D8678",
			"#E9F4FF",
			"#5C6A64"
		]
	},
	L12b: {
		visualRadius: 8,
		heroRadius: 24,
		fadeRadius: 36,
		visualTier: "S",
		palette: [
			"#6FE3F0",
			"#B7F3FF",
			"#2B4A6B",
			"#E8DFC4"
		]
	},
	L13: {
		visualRadius: 90,
		heroRadius: 115,
		fadeRadius: 145,
		visualTier: "A",
		palette: [
			"#3A2E4A",
			"#7A5C9C",
			"#9FD07A",
			"#1C1822"
		]
	},
	L13b: {
		visualRadius: 18,
		heroRadius: 42,
		fadeRadius: 62,
		visualTier: "S",
		palette: [
			"#47316A",
			"#B6E37E",
			"#D9C58A"
		]
	},
	L14: {
		visualRadius: 28,
		heroRadius: 50,
		fadeRadius: 72,
		visualTier: "A",
		palette: [
			"#8A8161",
			"#C8BE9C",
			"#5F6F52"
		]
	},
	L15: {
		visualRadius: 55,
		heroRadius: 90,
		fadeRadius: 125,
		visualTier: "S",
		palette: [
			"#6D4B2F",
			"#9FF3B0",
			"#D9FFB0",
			"#2E5B3A"
		]
	},
	L16N: {
		visualRadius: 12,
		heroRadius: 30,
		fadeRadius: 48,
		visualTier: "B",
		palette: [
			"#7B589D",
			"#C9B5E8",
			"#5C4A6B"
		]
	},
	L16E: {
		visualRadius: 12,
		heroRadius: 30,
		fadeRadius: 48,
		visualTier: "B",
		palette: [
			"#7B589D",
			"#C9B5E8",
			"#5C4A6B"
		]
	},
	L16S: {
		visualRadius: 12,
		heroRadius: 30,
		fadeRadius: 48,
		visualTier: "B",
		palette: [
			"#7B589D",
			"#C9B5E8",
			"#5C4A6B"
		]
	},
	L16W: {
		visualRadius: 12,
		heroRadius: 30,
		fadeRadius: 48,
		visualTier: "B",
		palette: [
			"#7B589D",
			"#C9B5E8",
			"#5C4A6B"
		]
	},
	L17: {
		visualRadius: 20,
		heroRadius: 42,
		fadeRadius: 62,
		visualTier: "S",
		palette: [
			"#7A5C3A",
			"#CA9E54",
			"#79A79F",
			"#9D96B5"
		]
	},
	L18: {
		visualRadius: 12,
		heroRadius: 30,
		fadeRadius: 46,
		visualTier: "S",
		palette: [
			"#5B7C75",
			"#9FF3EC",
			"#C9D9C2"
		]
	},
	L19: {
		visualRadius: 24,
		heroRadius: 50,
		fadeRadius: 74,
		visualTier: "S",
		palette: [
			"#3E4F44",
			"#C9D9C2",
			"#9FF3B0",
			"#8A6B4E"
		]
	},
	L20: {
		visualRadius: 28,
		heroRadius: 58,
		fadeRadius: 84,
		visualTier: "S",
		palette: [
			"#3B3D55",
			"#6FC3FF",
			"#BFE9FF",
			"#4F6B52"
		]
	},
	L21: {
		visualRadius: 18,
		heroRadius: 48,
		fadeRadius: 72,
		visualTier: "S",
		palette: [
			"#BFD3EC",
			"#E9F4FF",
			"#6C7FA8",
			"#2A3350"
		]
	}
};
// src/openworld/village-layout.ts
function y([e, t, n, r]) {
	return {
		x: e + n + 1,
		z: t + r + 1
	};
}
function b([e, t, n, r]) {
	return {
		width: (n - e + 1) * 2,
		depth: (r - t + 1) * 2
	};
}
var x = (e, t, n, r) => ({
	kind: e,
	tiles: t,
	rotation: n,
	...y(t),
	door: {
		x: r[0],
		z: r[1]
	}
}), S = [
	x("town_hall", [
		-3,
		-15,
		2,
		-11
	], 0, [0, -19]),
	x("herbal_clinic", [
		-13,
		-14,
		-9,
		-10
	], 0, [-21, -17]),
	x("dining_hall", [
		8,
		-14,
		13,
		-10
	], 0, [22, -17]),
	x("weapon_shop", [
		9,
		-7,
		11,
		-4
	], 3, [17, -10]),
	x("tool_shop", [
		9,
		3,
		11,
		6
	], 3, [17, 10]),
	x("general_shop", [
		9,
		9,
		12,
		11
	], 2, [22, 17]),
	x("central_warehouse", [
		-12,
		-7,
		-10,
		-4
	], 1, [-17, -10]),
	x("seed_shop", [
		-12,
		3,
		-10,
		6
	], 1, [-17, 10]),
	x("forge", [
		-12,
		9,
		-10,
		10
	], 1, [-19, 20]),
	x("church", [
		-9,
		9,
		-4,
		14
	], 2, [-12, 17]),
	x("adventurer_guild", [
		3,
		9,
		8,
		13
	], 2, [12, 17]),
	x("village_market", [
		20,
		18,
		27,
		27
	], 3, [39, 46]),
	x("barracks", [
		21,
		-27,
		27,
		-22
	], 0, [49, -41]),
	x("watchtower", [
		-27,
		-27,
		-25,
		-25
	], 0, [-51, -47])
];
function C(e) {
	let t = S.find((t) => t.kind === e);
	if (!t) throw Error("Unknown village building: " + e);
	let { kind: n, ...r } = t;
	return r;
}
var w = [
	[
		-20,
		-27,
		-13,
		-21,
		0,
		2
	],
	[
		-12,
		-27,
		-5,
		-21,
		0,
		2
	],
	[
		3,
		-28,
		12,
		-21,
		0,
		3
	],
	[
		13,
		-26,
		19,
		-21,
		0,
		1
	],
	[
		20,
		-20,
		26,
		-13,
		3,
		2
	],
	[
		20,
		-12,
		26,
		-5,
		3,
		2
	],
	[
		20,
		3,
		27,
		12,
		3,
		3
	],
	[
		-20,
		20,
		-11,
		27,
		2,
		3
	],
	[
		-10,
		20,
		-4,
		25,
		2,
		1
	],
	[
		3,
		20,
		10,
		26,
		2,
		2
	],
	[
		-27,
		-20,
		-21,
		-13,
		1,
		2
	],
	[
		-27,
		-12,
		-21,
		-5,
		1,
		2
	],
	[
		-28,
		3,
		-21,
		12,
		1,
		3
	],
	[
		-26,
		13,
		-21,
		19,
		1,
		1
	]
].map(([e, t, n, r, i, a], o) => ({
	index: o,
	tiles: [
		e,
		t,
		n,
		r
	],
	rotation: i,
	tier: a,
	...y([
		e,
		t,
		n,
		r
	])
})), T = {
	x: 0,
	z: 0
}, E = [
	{
		x: 0,
		z: -57,
		rotation: 2
	},
	{
		x: 57,
		z: 0,
		rotation: 1
	},
	{
		x: 0,
		z: 57,
		rotation: 0
	},
	{
		x: -57,
		z: 0,
		rotation: 3
	}
], D = [
	-8,
	-8,
	7,
	7
], O = [
	{
		x: -45,
		z: -51
	},
	{
		x: -54,
		z: 42
	},
	{
		x: 36,
		z: 51
	}
], k = [
	{
		x: -48,
		z: 47,
		rotation: 0
	},
	{
		x: -43,
		z: 52,
		rotation: 1
	},
	{
		x: -50,
		z: 55,
		rotation: 2
	}
], A = [
	{
		kind: "deer",
		x: -4,
		z: -4,
		rotation: 1
	},
	{
		kind: "deer",
		x: 4,
		z: -4,
		rotation: 3
	},
	{
		kind: "deer",
		x: -4,
		z: 4,
		rotation: 1
	},
	{
		kind: "deer",
		x: 4,
		z: 4,
		rotation: 3
	},
	{
		kind: "seeder",
		x: -5,
		z: -19,
		rotation: 0
	},
	{
		kind: "seeder",
		x: 5,
		z: -19,
		rotation: 0
	},
	{
		kind: "child",
		x: -49,
		z: 51,
		rotation: 0
	},
	{
		kind: "elder",
		x: -47,
		z: 51,
		rotation: 0
	}
], ee = [
	{
		x: -14,
		z: -14,
		size: 4
	},
	{
		x: 14,
		z: -14,
		size: 4
	},
	{
		x: -14,
		z: 14,
		size: 4
	},
	{
		x: 14,
		z: 14,
		size: 4
	},
	{
		x: -54,
		z: 50,
		size: 4
	},
	{
		x: -48,
		z: 42,
		size: 4
	},
	{
		x: -7,
		z: -19,
		size: 2
	},
	{
		x: 7,
		z: -19,
		size: 2
	}
];
function j() {
	let e = /* @__PURE__ */ new Map(), t = (t, n, r, i) => {
		for (let a = t; a <= r; a++) for (let t = n; t <= i; t++) e.set(a + "," + t, {
			x: a,
			z: t
		});
	};
	return t(...D), t(-2, -28, 1, -19), t(-2, 8, 1, 27), t(8, -2, 27, 1), t(-28, -2, -9, 1), t(-20, -20, 19, -19), t(-20, 18, 19, 19), t(-20, -18, -19, 17), t(18, -18, 19, 17), t(-8, -18, -6, -9), t(5, -18, 7, -9), t(-8, -18, 7, -18), t(17, 17, 19, 27), [...e.values()];
}
var M = [
	{
		x: -5,
		z: -51,
		label: "Rừng Bắc · Gia súc"
	},
	{
		x: 51,
		z: -5,
		label: "Gia cầm · Vườn cây"
	},
	{
		x: 5,
		z: 51,
		label: "Ruộng rau · Thỏ sóc"
	},
	{
		x: -51,
		z: 5,
		label: "Cối xay · Ruộng lúa"
	},
	{
		x: -5,
		z: -35,
		label: "Tòa thị chính"
	},
	{
		x: 35,
		z: -5,
		label: "Quảng trường"
	},
	{
		x: 5,
		z: 35,
		label: "Chợ"
	},
	{
		x: -35,
		z: 5,
		label: "Quảng trường"
	},
	{
		x: -17,
		z: -17,
		label: "Tòa thị chính"
	},
	{
		x: 17,
		z: -17,
		label: "Quảng trường"
	},
	{
		x: 17,
		z: 17,
		label: "Chợ"
	},
	{
		x: -17,
		z: 17,
		label: "Quảng trường"
	},
	{
		x: 5,
		z: -63,
		label: "Rừng Bắc · Gia súc"
	},
	{
		x: 63,
		z: 5,
		label: "Gia cầm · Vườn cây"
	},
	{
		x: -5,
		z: 63,
		label: "Ruộng rau · Thỏ sóc"
	},
	{
		x: -63,
		z: -5,
		label: "Cối xay · Ruộng lúa"
	}
], te = [
	[-12, 3],
	[12, 3],
	[-6, 12],
	[6, 12],
	[-9, -15],
	[9, -15],
	[-15, -9],
	[15, -9],
	[-15, 9],
	[15, 9],
	[-9, 15],
	[9, 15],
	[-7, -23],
	[7, -23],
	[39, 37],
	[39, 43],
	[39, 53],
	[-35, -35],
	[-23, -35],
	[17, -35],
	[29, -35],
	[35, -23],
	[35, -11],
	[35, 13],
	[35, 25],
	[29, 35],
	[17, 35],
	[-13, 35],
	[-25, 35],
	[-35, 23],
	[-35, -13],
	[-5, -53],
	[5, -47],
	[-5, -41],
	[-5, 23],
	[5, 29],
	[-5, 47],
	[5, 53],
	[-53, -5],
	[-47, 5],
	[-41, -5],
	[-29, 5],
	[-23, -5],
	[23, -5],
	[29, 5],
	[41, -5],
	[47, 5],
	[53, -5]
].map(([e, t]) => ({
	x: e,
	z: t
})), N = [
	{
		id: "moon_church",
		kind: "church",
		name: "Nhà thờ Mặt Trăng",
		...C("church"),
		radius: 9
	},
	{
		id: "garrison",
		kind: "barracks",
		name: "Đồn quân Bến Lau",
		...C("barracks"),
		radius: 9
	},
	{
		id: "explorers",
		kind: "adventurer_guild",
		name: "Hội thám hiểm Bến Lau",
		...C("adventurer_guild"),
		radius: 9
	}
], ne = [
	{
		id: "grain_west",
		name: "Cánh đồng lúa phía Tây",
		x: -90,
		z: -22,
		radius: 8,
		kind: "farm"
	},
	{
		id: "carrot_south",
		name: "Ruộng rau củ phía Nam",
		x: -30,
		z: 90,
		radius: 8,
		kind: "farm"
	},
	{
		id: "mint_south",
		name: "Vườn dược liệu ngoài thành",
		x: -8,
		z: 68,
		radius: 8,
		kind: "farm"
	},
	{
		id: "cotton_south",
		name: "Ruộng bông ngoài thành",
		x: -8,
		z: 90,
		radius: 8,
		kind: "farm"
	},
	{
		id: "poultry_east",
		name: "Trại gia cầm phía Đông",
		x: 88,
		z: 60,
		radius: 7,
		kind: "pen"
	},
	{
		id: "small_south",
		name: "Trại thỏ sóc phía Nam",
		x: 70,
		z: 90,
		radius: 7,
		kind: "pen"
	},
	{
		id: "livestock_north",
		name: "Trại gia súc phía Bắc",
		x: 35,
		z: -72,
		radius: 8,
		kind: "pen"
	}
], re = [
	[
		-68,
		-11,
		-100,
		-11
	],
	[
		-30,
		79,
		-30,
		101
	],
	[
		-8,
		79,
		-8,
		101
	],
	[
		-30,
		101,
		-8,
		101
	],
	[
		68,
		69,
		98,
		69
	],
	[
		48,
		98,
		80,
		98
	],
	[
		0,
		-62,
		0,
		-61
	],
	[
		0,
		-61,
		35,
		-61
	]
];
function ie(e) {
	return e.startsWith("grain") ? "wheat_seed" : e === "flax" ? "flax_seed" : e.startsWith("carrot") ? "carrot_seed" : e.startsWith("mint") ? "mint_seed" : e.startsWith("cotton") ? "cotton_seed" : "berry_seed";
}
function ae(e) {
	return e.startsWith("poultry") ? "poultry_coop" : e.startsWith("small") ? "small_hutch" : "large_barn";
}
function oe(e) {
	let t = [];
	for (let n = -e + 1; n < e; n += 2) for (let r = -e + 1; r < e - 2; r += 2) t.push({
		x: n,
		z: r
	});
	return t;
}
// src/openworld/village-districts.ts
var se = [
	...ne,
	...N.map((e) => ({
		...e,
		kind: "civic"
	})),
	{
		id: "plaza",
		name: "Quảng trường trước tòa thị chính",
		x: 0,
		z: 0,
		radius: 7,
		kind: "plaza"
	},
	{
		id: "market",
		name: "Chợ Bến Lau",
		...C("village_market"),
		radius: 12,
		kind: "trade"
	},
	{
		id: "forge",
		name: "Xưởng rèn · mộc",
		...C("forge"),
		radius: 5,
		kind: "craft"
	},
	{
		id: "grain",
		name: "Ruộng lúa và kho chung",
		x: -68,
		z: -20,
		radius: 8,
		kind: "farm"
	},
	{
		id: "flax",
		name: "Vườn rau · sợi",
		x: -30,
		z: 68,
		radius: 8,
		kind: "farm"
	},
	{
		id: "orchard",
		name: "Vườn cây ăn quả",
		x: 22,
		z: 68,
		radius: 8,
		kind: "orchard"
	},
	{
		id: "poultry",
		name: "Chuồng gia cầm",
		x: 68,
		z: 60,
		radius: 7,
		kind: "pen"
	},
	{
		id: "small_animals",
		name: "Vườn thỏ và sóc đỏ",
		x: 48,
		z: 90,
		radius: 7,
		kind: "pen"
	},
	{
		id: "livestock",
		name: "Chuồng gia súc",
		x: 68,
		z: -60,
		radius: 8,
		kind: "pen"
	},
	{
		id: "livestock_trade",
		name: "Quầy con giống cạnh khu chăn nuôi",
		x: 68,
		z: -49,
		radius: 4,
		kind: "trade"
	},
	{
		id: "yard",
		name: "Nhà hàng · sân sinh hoạt cộng đồng",
		...C("dining_hall"),
		radius: 8,
		kind: "public"
	},
	{
		id: "medicine",
		name: "Bệnh viện thảo dược",
		...C("herbal_clinic"),
		radius: 8,
		kind: "medicine"
	},
	{
		id: "mill",
		name: "Cối xay và kho lúa",
		x: -68,
		z: -5,
		radius: 9,
		kind: "craft"
	},
	{
		id: "warehouse",
		name: "Kho gửi đồ",
		...C("central_warehouse"),
		radius: 7,
		kind: "warehouse"
	}
];
// src/openworld/village-foundations.ts
function ce(e) {
	let t = e.preset.stepHeight, n = Math.round(Math.max(e.heightAt(-80, 0), e.preset.waterLevel + .8) / t) * t, r = [];
	for (let e of se) {
		let t = Math.hypot(e.x, e.z);
		if (!(t <= 42)) {
			r.push({
				x: e.x - 80,
				z: e.z,
				y: n,
				radius: e.id === "market" ? 22 : e.radius + 1,
				blend: 6
			});
			for (let i = 40; i < t - 3; i += 6) {
				let a = -80 + e.x / t * i, o = e.z / t * i;
				Math.hypot(a, o) < 50 || r.push({
					x: a,
					z: o,
					y: n,
					radius: 3,
					blend: 5
				});
			}
		}
	}
	return r;
}
// src/openworld/chapter-waterworks.ts
function le(e) {
	return e >= 18 && e < 18.5;
}
var P = {
	x: 348,
	z: -232,
	pocketZ: -236,
	waystoneId: "waystone:silver-falls",
	lipX: 346,
	headX: 190,
	outletX: 428,
	halfWidth: 8
}, F = {
	name: "Hồ Bạc",
	x: 224,
	z: -236,
	radiusX: 34,
	radiusZ: 26
};
function ue(e, t, n = 1) {
	return ((e - F.x) / F.radiusX) ** 2 + ((t - F.z) / F.radiusZ) ** 2 <= n * n;
}
function de(e) {
	return e < 260 ? 9 : e < 292 ? 6 : e < 320 ? 3 : 0;
}
var I = (e, t, n) => {
	let r = Math.max(0, Math.min(1, (n - e) / (t - e)));
	return r * r * (3 - 2 * r);
};
function fe(e) {
	let t = P;
	if (e < t.headX || e >= t.outletX) return;
	if (e < t.lipX) {
		let n = t.lipX - e, r = (e - F.x) / F.radiusX, i = Math.abs(r) < 1 ? F.radiusZ * Math.sqrt(1 - r * r) : 0, a = 3.8 + 4.2 * (1 - I(0, 24, n)) + .35 * Math.sin(n * .09) * I(14, 34, n), o = F.x + F.radiusX - 4, s = Math.max(0, Math.min(1, (e - o) / (t.lipX - o)));
		return {
			z: F.z + (t.z - F.z) * I(o, t.lipX, e) + 4 * Math.sin(s * Math.PI * 2) * I(o, o + 18, e) * (1 - I(t.lipX - 20, t.lipX, e)),
			halfWidth: Math.max(a, i),
			high: !0
		};
	}
	let n = e - t.lipX;
	return {
		z: t.z + Math.sin(n * .045) * 9 * I(0, 14, n),
		halfWidth: 8 + 10 * Math.sin(Math.min(1, n / 32) * Math.PI) * (1 - I(24, 52, n)) - 4 * I(30, 64, n),
		high: !1
	};
}
function pe(e, t, n, r) {
	let i = fe(e);
	if (!i || Math.abs(t - i.z) >= i.halfWidth) return;
	let a = i.high && ue(e, t, .66) ? 3 : i.high && ue(e, t, .96) ? 1 : 0;
	return Math.floor(n / r) + (i.high ? 17 + de(e) - a : -1);
}
function me(e, t, n, r) {
	let i = fe(e);
	if (!(!i?.high || Math.abs(t - i.z) >= i.halfWidth)) return (Math.floor(n / r) + 17 + de(e) + .62) * r;
}
function he(e) {
	let t = e - P.z;
	return P.lipX + Math.sin(t * .13) * 4.5 * I(9, 19, Math.abs(t));
}
function ge(e, t) {
	let n = Math.abs(t - P.z);
	return n >= 14 && n < 24 && [
		260,
		292,
		320
	].some((t) => e >= t - 7 && e < t + 7);
}
function _e(e, t, n, r, i) {
	if (Math.abs(n - 2) > .001) return;
	let a = (e + .5) * n, o = (t + .5) * n, s = Math.abs(o - P.z);
	if (!(s < 14 || s >= 24)) for (let [n, o] of [
		[260, 9],
		[292, 6],
		[320, 3]
	]) {
		let s = n - 6;
		if (a < s || a >= s + 12) continue;
		let c = Math.floor((a - s) / 2);
		if (c % 2 != 0) return;
		let l = Math.floor(r / i) + 19 + o - Math.floor(c / 2);
		return {
			gx: e,
			gz: t,
			dir: "nx",
			baseY: (l - 1) * i,
			topY: l * i
		};
	}
}
function ve(e, t, n, r, i) {
	let a = pe(e, t, r, i);
	if (a !== void 0) return a;
	let o = Math.abs(t - P.z);
	if (o >= 14 && o < 24) for (let [t, n] of [
		[260, 9],
		[292, 6],
		[320, 3]
	]) {
		let a = t - 6;
		if (e >= a && e < a + 12) return Math.floor(r / i) + 19 + n - Math.ceil((e - a) / 4);
	}
	let s = P, c = Math.abs(t - s.z), l = he(t), u = e < l, d = u ? s.headX - 22 : l, f = u ? l : s.outletX + 18;
	if (e < d || e >= f || c >= 56) return;
	let p = (u ? I(d, d + 22, e) : 1) * (u ? 1 : 1 - I(f - 18, f, e)) * (1 - I(34, 56, c)), m = Math.floor(r / i) + (u ? 19 + de(e) : 2);
	return Math.round(n * (1 - p) + m * p);
}
function ye(e, t) {
	if (ge(e, t)) return 0;
	let n = fe(e);
	return n ? I(n.halfWidth + 1, n.halfWidth + 5, Math.abs(t - n.z)) : 1;
}
function be(e, t) {
	return Math.abs(e - P.x) < 1.8 && t >= P.z - 1.5 && t <= P.z + 1;
}
function xe(e, t) {
	return Math.abs(e - P.x) < 2.1 && t >= P.pocketZ - 1.4 && t < P.z - 2;
}
function Se(e, t, n, r, i) {
	if (!(!le(i) || Math.abs(e - P.x) >= 2.1 || t < P.pocketZ - 1.4 || t > P.z + 2)) return Math.max(n, r + .15);
}
var Ce = {
	x: 176,
	z: 28
};
function we(e = 2) {
	return e === 1 ? {
		x: -60,
		z: -59
	} : Ce;
}
function Te(e) {
	return e.x === 176 && (e.z === 18 || e.z === 38) || e.z === -59 && (e.x === -70 || e.x === -50);
}
function Ee(e, t) {
	if (t < -24 || t > 66) return null;
	let n = Math.min(1, (t + 24) / 6, (66 - t) / 6), r = 176 + Math.sin((t - 28) * .035) * 5;
	return {
		distance: Math.abs(e - r),
		width: Math.max(0, 2.2 * n),
		kind: "stream"
	};
}
function De(e, t = 2) {
	return e && t === 1 ? {
		x: e === "keep" ? -70 : -50,
		z: -59,
		halfX: 8,
		halfZ: 6,
		drop: .7
	} : e ? {
		x: 176,
		z: e === "keep" ? 18 : 38,
		halfX: 6,
		halfZ: 8,
		drop: .7
	} : null;
}
function Oe(e, t, n, r, i = 2) {
	let a = De(r, i);
	return a && Math.abs(e - a.x) <= a.halfX && Math.abs(t - a.z) <= a.halfZ ? n - a.drop : n;
}
function ke(e, t = 2) {
	let n = De(e, t);
	return n ? {
		x: n.x,
		z: n.z
	} : null;
}
// src/openworld/handcrafted-sites.ts
var Ae = (e) => Math.sin(e * 6), je = (e) => e >= 19 || e < 5, Me = [
	{
		code: "L01",
		name: "Đèn Hiệu Khởi Nguyên",
		x: 0,
		z: 0,
		flatRadius: 0,
		areaRadius: 18,
		kind: "beacon",
		reuse: "origin",
		quest: "main:01_ember"
	},
	{
		code: "L02",
		name: "Hang Rễ Cổ",
		x: 16,
		z: -8,
		flatRadius: 0,
		areaRadius: 6,
		kind: "cave",
		reuse: "cave:16:-8"
	},
	{
		code: "L03",
		name: "Làng Bến Lau",
		x: -80,
		z: 0,
		flatRadius: 0,
		areaRadius: 36,
		kind: "village",
		reuse: "town:origin",
		quest: "main:02_village"
	},
	{
		code: "L04",
		name: "Thung Lũng Bình Minh",
		x: 70,
		z: 50,
		y: 0,
		flatRadius: 26,
		blend: 10,
		areaRadius: 35,
		kind: "meadow",
		quest: "main:03_roof"
	},
	{
		code: "L05",
		name: "Đồng Hoa Lam Tinh",
		x: 116,
		z: 80,
		flatRadius: 10,
		areaRadius: 24,
		kind: "meadow"
	},
	{
		code: "L06",
		name: "Vòng Đá Khởi Nguyên",
		x: -18,
		z: -172,
		flatRadius: 16,
		biome: "temperate",
		biomeRadius: 30,
		kind: "circle",
		quest: "main:05_circle"
	},
	{
		code: "L07",
		name: "Tháp Canh Đổ",
		x: -268,
		z: -260,
		flatRadius: 10,
		kind: "tower"
	},
	{
		code: "L08",
		name: "Hồ Gương Trăng",
		x: -220,
		z: 80,
		flatRadius: 0,
		areaRadius: 40,
		blend: 12,
		waterBias: -3,
		kind: "lake"
	},
	{
		code: "L09",
		name: "Cầu Đá Cổ",
		x: 142,
		z: -24,
		flatRadius: 0,
		areaRadius: 12,
		kind: "bridge"
	},
	{
		code: "L10",
		name: "Trại Thợ Săn",
		x: 200,
		z: -160,
		flatRadius: 14,
		blend: 18,
		areaRadius: 22,
		kind: "camp"
	},
	{
		code: "L11",
		name: "Thác Tơ Bạc",
		x: 348,
		z: -232,
		flatRadius: 0,
		areaRadius: 64,
		visualRadius: 14,
		heroRadius: 64,
		fadeRadius: 92,
		biome: "temperate",
		biomeRadius: 145,
		kind: "waterfall"
	},
	{
		code: "L12",
		name: "Núi Vọng Phong",
		x: 380,
		z: -360,
		flatRadius: 60,
		areaRadius: 70,
		blend: 20,
		heightBias: 8,
		biome: "highland",
		biomeRadius: 80,
		kind: "mountain"
	},
	{
		code: "L12b",
		name: "Hang Tinh Thạch",
		x: 420,
		z: -380,
		flatRadius: 4,
		areaRadius: 8,
		kind: "cave"
	},
	{
		code: "L13",
		name: "Đầm Lầy Sương Mục",
		x: -470,
		z: 450,
		flatRadius: 0,
		areaRadius: 90,
		biome: "wetland",
		biomeRadius: 110,
		danger: 4,
		kind: "swamp"
	},
	{
		code: "L13b",
		name: "Đền Chìm",
		x: -458,
		z: 474,
		flatRadius: 18,
		biome: "wetland",
		biomeRadius: 110,
		danger: 4,
		kind: "temple",
		quest: "main:08_rot"
	},
	{
		code: "L14",
		name: "Đồi Sói",
		x: 260,
		z: 300,
		flatRadius: 8,
		areaRadius: 28,
		kind: "hill"
	},
	{
		code: "L15",
		name: "Cây Mẹ",
		x: 0,
		z: -566,
		flatRadius: 45,
		blend: 18,
		areaRadius: 55,
		danger: 4,
		biome: "temperate",
		biomeRadius: 80,
		kind: "mother",
		quest: "main:10_heart"
	},
	{
		code: "L16N",
		name: "Cổng Bắc · Rừng Thông Tuyết",
		x: 80,
		z: -630,
		flatRadius: 8,
		biome: "taiga",
		biomeRadius: 95,
		kind: "gate"
	},
	{
		code: "L16E",
		name: "Cổng Đông",
		x: 595,
		z: -22,
		flatRadius: 8,
		kind: "gate",
		quest: "main:11_second_light"
	},
	{
		code: "L16S",
		name: "Cổng Nam",
		x: 0,
		z: 630,
		flatRadius: 8,
		kind: "gate"
	},
	{
		code: "L16W",
		name: "Cổng Tây",
		x: -619,
		z: 26,
		flatRadius: 8,
		kind: "gate"
	},
	{
		code: "L17",
		name: "Hốc Mộc Linh",
		x: 40,
		z: -90,
		flatRadius: 12,
		areaRadius: 20,
		kind: "hollow",
		quest: "main:04_spirits"
	},
	{
		code: "L18",
		name: "Giếng Thì Thầm",
		x: -150,
		z: -60,
		flatRadius: 6,
		kind: "well"
	},
	{
		code: "L19",
		name: "Vườn Người Hóa Mộc",
		x: -284,
		z: 168,
		flatRadius: 12,
		areaRadius: 24,
		kind: "garden"
	},
	{
		code: "L20",
		name: "Rừng Đá Lơ Lửng",
		x: 232,
		z: -314,
		flatRadius: 12,
		areaRadius: 28,
		kind: "floating"
	},
	{
		code: "L21",
		name: "Cổng Nguyệt",
		x: -200,
		z: -420,
		flatRadius: 29,
		blend: 12,
		areaRadius: 42,
		danger: 4,
		kind: "moon"
	},
	{
		code: "L22",
		name: "Hồ Bạc",
		x: 224,
		z: -236,
		flatRadius: 0,
		areaRadius: 46,
		visualRadius: 46,
		heroRadius: 46,
		fadeRadius: 90,
		kind: "lake"
	}
].map((e, t) => ({
	...e,
	...v[e.code],
	id: "lm:" + e.code.toLowerCase(),
	areaRadius: e.areaRadius ?? Math.max(12, e.flatRadius),
	blend: e.blend ?? 10,
	mapIcon: t
})), Ne = [
	["L01", "L03"],
	["L01", "L04"],
	["L04", "L05"],
	["L03", "L18"],
	["L18", "L06"],
	["L06", "L07"],
	["L01", "L09"],
	["L09", "L10"],
	["L10", "L11"],
	["L03", "L08"],
	["L08", "L19"],
	["L19", "L13"]
], Pe = [
	"L01",
	"L17",
	"L06",
	"L15"
], Fe = (e) => Me.find((t) => t.code === e), Ie = (e) => e === "L08" ? {
	x: -172,
	z: 80
} : e === "L11" ? {
	x: P.x - 3,
	z: P.z + P.halfWidth + 5
} : Fe(e), Le = /* @__PURE__ */ new Map();
for (let e of Me) {
	let t = Math.max(e.areaRadius + 24, e.biomeRadius ?? 0);
	for (let n = Math.floor((e.x - t) / 64); n <= Math.floor((e.x + t) / 64); n++) for (let r = Math.floor((e.z - t) / 64); r <= Math.floor((e.z + t) / 64); r++) {
		let t = n + "," + r, i = Le.get(t) ?? [];
		i.push(e), Le.set(t, i);
	}
}
function Re(e, t) {
	return Le.get(Math.floor(e / 64) + "," + Math.floor(t / 64)) ?? [];
}
function ze(e, t) {
	if (i(e, t) > 0 || ue(e, t, 1.65) || d(e, t, 1.2)) return 0;
	let r = Math.min(ye(e, t), m(e, t));
	for (let i of Re(e, t)) i.flatRadius && !i.reuse && (r = Math.min(r, n(i.flatRadius + 4, i.flatRadius + 16, Math.hypot(e - i.x, t - i.z))));
	return r;
}
function Be(e, t) {
	return Re(e, t).some((n) => Math.hypot(e - n.x, t - n.z) < n.areaRadius + 20);
}
function Ve(e) {
	let t = [], n = (t) => Math.round(t / e.preset.stepHeight) * e.preset.stepHeight;
	for (let r of Me) {
		if (r.waterBias !== void 0) {
			t.push({
				x: r.x,
				z: r.z,
				y: n(e.preset.waterLevel + r.waterBias),
				radius: r.areaRadius,
				blend: r.blend
			});
			continue;
		}
		if (!r.flatRadius || r.reuse) continue;
		let i = r.code === "L12b" ? Fe("L12") : r, a = r.y ?? Math.max(e.preset.waterLevel + .6, e.heightAt(i.x, i.z) + (i.heightBias ?? 0));
		t.push({
			x: r.x,
			z: r.z,
			y: n(a),
			radius: r.flatRadius,
			blend: r.blend
		});
	}
	let r = Fe("L08");
	return t.push({
		x: r.x,
		z: r.z,
		y: n(e.preset.waterLevel + .8),
		radius: 5,
		blend: 3
	}), t.push(...ce(e)), t;
}
// src/openworld/site-sampler.ts
function He(e, t, n, r = 0) {
	let i = (e ^ Math.imul(r | 0, 2654435761)) >>> 0;
	return i = Math.imul(i ^ Math.imul(t | 0, 2246822507), 3266489909), i ^= i >>> 15, i = Math.imul(i ^ Math.imul(n | 0, 668265263), 374761393), i ^= i >>> 13, i = Math.imul(i, 2654435761), (i ^ i >>> 16) >>> 0;
}
var Ue = {
	town: {
		sector: 512,
		chance: .5,
		deadZone: .2,
		tries: 12,
		minOrigin: 240,
		salt: 1
	},
	cave: {
		sector: 160,
		chance: .4,
		deadZone: .15,
		tries: 8,
		minOrigin: 150,
		salt: 2
	},
	ruin: {
		sector: 160,
		chance: .35,
		deadZone: .15,
		tries: 12,
		minOrigin: 90,
		salt: 3
	},
	camp: {
		sector: 160,
		chance: .25,
		deadZone: .2,
		tries: 12,
		minOrigin: 140,
		salt: 4
	},
	waystone: {
		sector: 256,
		chance: .6,
		deadZone: .25,
		tries: 8,
		minOrigin: 120,
		salt: 5
	},
	well: {
		sector: 192,
		chance: .5,
		deadZone: .2,
		tries: 6,
		minOrigin: 60,
		salt: 6
	}
};
function We(t, n, r, i, a) {
	let o = He(t, n, r, i.salt), s = e(o);
	if (s() > i.chance) return null;
	for (let e = 0; e < i.tries; e++) {
		let e = Math.round((n + i.deadZone + s() * (1 - 2 * i.deadZone)) * i.sector / 2) * 2, t = Math.round((r + i.deadZone + s() * (1 - 2 * i.deadZone)) * i.sector / 2) * 2, c = {
			x: e,
			z: t,
			seed: o
		};
		if (Math.hypot(e, t) >= i.minOrigin && a(c)) return c;
	}
	return null;
}
// src/openworld/flower-density.ts
var Ge = (e, t, n) => ({
	id: "nature_blue_bell",
	weight: e,
	edgeWeight: t,
	size: [1.1, 1.6],
	sparkle: .22,
	tint: n
}), Ke = [
	{
		id: "nature_blue_bell_carpet",
		weight: 70,
		edgeWeight: 38,
		size: [2.8, 3.4],
		sparkle: .12
	},
	{
		id: "lam_star",
		weight: 10,
		edgeWeight: 4,
		size: [1, 1.5],
		sparkle: .18
	},
	{
		id: "nature_flax",
		weight: 10,
		edgeWeight: 22,
		size: [1.3, 1.8],
		sparkle: .05
	},
	{
		id: "nature_rose",
		weight: 8,
		edgeWeight: 14,
		size: [1.2, 1.7],
		sparkle: .1
	},
	{
		id: "nature_mint",
		weight: 6,
		edgeWeight: 16,
		size: [1.2, 1.5],
		sparkle: 0
	},
	{
		id: "nature_cotton",
		weight: 4,
		edgeWeight: 14,
		size: [1.3, 1.8],
		sparkle: .1
	}
], qe = (e, t, n, r) => {
	let i = Fe(e);
	return {
		code: e,
		cx: i.x,
		cz: i.z,
		core: r?.[0] ?? i.visualRadius ?? i.flatRadius,
		hero: r?.[1] ?? i.heroRadius ?? i.areaRadius,
		edge: r?.[2] ?? i.fadeRadius ?? i.areaRadius + 12,
		corePerTile: t[0],
		heroPerTile: t[1],
		edgePerTile: t[2],
		clusterScale: 9,
		clusterContrast: .45,
		species: n
	};
}, Je = [
	qe("L05", [
		.95,
		.7,
		.2
	], Ke, [
		22,
		50,
		75
	]),
	qe("L04", [
		1.4,
		.9,
		.25
	], [
		{
			id: "nature_flax",
			weight: 50,
			edgeWeight: 40,
			size: [1.3, 1.8],
			sparkle: .08
		},
		{
			id: "nature_cotton",
			weight: 30,
			edgeWeight: 30,
			size: [1.3, 1.8],
			sparkle: .05
		},
		{
			id: "nature_rose",
			weight: 20,
			edgeWeight: 30,
			size: [1.2, 1.6],
			sparkle: .04
		}
	]),
	qe("L01", [
		.9,
		.5,
		.15
	], [Ge(80, 55, "#d4eee6"), {
		id: "nature_fern",
		weight: 20,
		edgeWeight: 45,
		size: [1.2, 1.7],
		sparkle: 0
	}]),
	qe("L06", [
		.6,
		.4,
		.1
	], [
		{
			id: "nature_moss",
			weight: 55,
			edgeWeight: 35,
			size: [1.2, 1.7],
			sparkle: .03
		},
		Ge(30, 30),
		{
			id: "nature_fern",
			weight: 15,
			edgeWeight: 35,
			size: [1.1, 1.6],
			sparkle: 0
		}
	]),
	qe("L15", [
		.7,
		.4,
		.1
	], [Ge(55, 45, "#c8ffcf"), {
		id: "nature_cap_mushroom",
		weight: 45,
		edgeWeight: 55,
		size: [1.2, 1.7],
		sparkle: .18
	}]),
	qe("L17", [
		.9,
		.5,
		.1
	], [
		Ge(55, 40),
		{
			id: "nature_cap_mushroom",
			weight: 30,
			edgeWeight: 40,
			size: [1.2, 1.7],
			sparkle: .1
		},
		{
			id: "nature_fern",
			weight: 15,
			edgeWeight: 20,
			size: [1.1, 1.6],
			sparkle: 0
		}
	]),
	qe("L18", [
		.5,
		.4,
		.1
	], [Ge(50, 40), {
		id: "nature_fern",
		weight: 50,
		edgeWeight: 60,
		size: [1.1, 1.6],
		sparkle: .03
	}]),
	qe("L19", [
		1,
		.6,
		.1
	], [Ge(65, 45, "#d3ded0"), {
		id: "nature_fern",
		weight: 35,
		edgeWeight: 55,
		size: [1.2, 1.7],
		sparkle: .15,
		tint: "#c9d9c2"
	}]),
	qe("L21", [
		.6,
		.3,
		.05
	], [Ge(70, 40, "#e9f4ff"), {
		id: "nature_fern",
		weight: 30,
		edgeWeight: 60,
		size: [1.1, 1.6],
		sparkle: .05,
		tint: "#bfcfda"
	}])
], L = (e, t, n = 1.2, r) => ({
	id: e,
	weight: t,
	edgeWeight: t,
	size: [n * .8, n * 1.2],
	sparkle: e.includes("glow") ? .2 : 0,
	tint: r
}), R = (e, t, n, r = "understory") => ({
	...qe(e, t, n),
	code: e + ":" + r,
	category: r
}), Ye = [
	...Je,
	qe("L03", [
		.6,
		.35,
		.1
	], [L("nature_rose", 50), L("nature_mint", 50)]),
	R("L01", [
		.25,
		1,
		.2
	], [L("nature_fern", 65, 1.3), L("nature_moss", 35)]),
	R("L02", [
		1.2,
		.6,
		.2
	], [L("nature_black_root", 70, 1.5), L("nature_cap_mushroom", 30)]),
	R("L04", [
		.4,
		.5,
		.12
	], [L("nature_grass", 65), L("nature_flax", 35)]),
	R("L05", [
		.15,
		.2,
		.08
	], [L("nature_grass", 75), L("nature_mint", 25)]),
	R("L06", [
		2,
		.8,
		.4
	], [L("nature_moss", 75, 1), L("nature_fern", 25, 1.3)]),
	R("L07", [
		.5,
		.4,
		.15
	], [L("nature_grass", 75, 1.1, "#b9b196"), L("nature_moss", 25)]),
	R("L08", [
		1.2,
		.8,
		.25
	], [
		L("nature_moon_lotus", 40, 1.7),
		L("nature_reed", 40, 1.7),
		L("nature_water_grass", 20)
	], "aquatic"),
	R("L08", [
		.18,
		.12,
		.04
	], [L("nature_moon_kelp", 100, 2.6)], "submerged"),
	R("L09", [
		1,
		.6,
		.15
	], [L("nature_reed", 40, 1.6), L("nature_moss", 60)]),
	R("L10", [
		.4,
		.3,
		.1
	], [L("nature_grass", 70, 1.1, "#9d977a"), L("nature_moss", 30, 1, "#a19a83")]),
	{
		...R("L11", [
			.65,
			.3,
			.06
		], [
			L("nature_moss", 55, 1.4),
			L("nature_fern", 40, 1.7),
			L("nature_mint", 5, 1.2)
		]),
		cx: 306,
		hero: 104,
		edge: 130
	},
	{
		...R("L11", [
			.4,
			.25,
			.06
		], [L("nature_reed", 65, 1.9), L("nature_water_grass", 35, 1.5)], "aquatic"),
		cx: 306,
		hero: 110,
		edge: 136
	},
	R("L12", [
		.8,
		.45,
		.15
	], [L("nature_moss", 70, 1, "#c8cdbb"), L("nature_snow_berry", 30)]),
	R("L12b", [
		.5,
		.35,
		.1
	], [L("nature_moss", 70, 1, "#93cad0"), L("nature_lam_crystal_s", 30)]),
	R("L13", [
		.8,
		.6,
		.2
	], [L("nature_rot_mushroom", 62), L("nature_black_root", 38, 1.6)]),
	R("L13b", [
		1.5,
		.7,
		.2
	], [L("nature_moss", 80, 1.1, "#acc795"), L("nature_rot_mushroom", 20)]),
	R("L14", [
		.8,
		.5,
		.15
	], [L("nature_grass", 70, 1.6, "#b8b794"), L("nature_berry", 30)]),
	R("L15", [
		.9,
		.7,
		.2
	], [L("nature_black_root", 33, 1.6, "#a7ba87"), L("nature_glow_mushroom", 67, 1.4)]),
	...[
		"L16N",
		"L16E",
		"L16S",
		"L16W"
	].map((e) => R(e, [
		.4,
		.3,
		.1
	], [L(e === "L16N" ? "nature_snow_berry" : e === "L16S" ? "nature_fern" : e === "L16W" ? "nature_grass" : "nature_moss", 100)])),
	R("L17", [
		.5,
		.4,
		.1
	], [L("nature_glow_mushroom", 65, 1.3), L("nature_fern", 35)]),
	R("L18", [
		.6,
		.4,
		.1
	], [L("nature_fern", 60), L("nature_mint", 40)]),
	R("L19", [
		.7,
		.4,
		.1
	], [L("nature_moss", 60, 1.1, "#c8cfc2"), L("nature_fern", 40, 1.3, "#b2c2b5")]),
	R("L20", [
		.4,
		.25,
		.1
	], [L("nature_moss", 75), L("nature_grass", 25)]),
	R("L21", [
		.6,
		.3,
		.1
	], [L("nature_moss", 65, 1, "#bdc7cf"), L("nature_fern", 35, 1.2, "#a1b7c6")])
];
function Xe(e, t, r, i) {
	let a = Math.hypot(t - e.cx, r - e.cz);
	if (a >= e.edge) return 0;
	let o = a <= e.core ? e.corePerTile : a <= e.hero ? e.corePerTile + (e.heroPerTile - e.corePerTile) * n(e.core, e.hero, a) : e.heroPerTile + (e.edgePerTile - e.heroPerTile) * n(e.hero, e.edge, a), s = n(.3, .7, i(t / e.clusterScale, r / e.clusterScale));
	return Math.max(0, o * (1 - e.clusterContrast + e.clusterContrast * s * 2.4) * (1 - n(e.edge * .82, e.edge, a)));
}
function Ze(e, t, r) {
	let i = n(e.core, e.edge, t), a = e.species.map((e) => e.weight * (1 - i) + e.edgeWeight * i), o = a.reduce((e, t) => e + t, 0), s = Math.min(1, Math.max(0, (r - .25) / .5)) * o;
	for (let e = 0; e < a.length; e++) if (s -= a[e], s <= 0) return e;
	return a.length - 1;
}
function Qe(e) {
	let n = new t(e ^ 28583);
	return (e, t) => Math.max(0, Math.min(1, .5 + n.sample(e, t) * .68));
}
function* $e(e, t, n) {
	let r = Qe(t), i = (e, n, r) => He(t, e, n, r + 197) / 4294967296, a = Math.floor((e.cx - e.edge) / 2), o = Math.floor((e.cz - e.edge) / 2), s = Math.ceil((e.cx + e.edge) / 2), c = Math.ceil((e.cz + e.edge) / 2);
	for (let l = Math.floor(o / 14); l < Math.ceil(c / 14); l++) for (let u = Math.floor(a / 14); u < Math.ceil(s / 14); u++) {
		let d = [];
		for (let f = Math.max(o, l * 14); f < Math.min(c, (l + 1) * 14); f++) for (let o = Math.max(a, u * 14); o < Math.min(s, (u + 1) * 14); o++) {
			let a = Xe(e, o * 2 + 1, f * 2 + 1, r);
			if (a <= 0) continue;
			let s = Math.floor(a) + +(i(o, f, 0) < a % 1);
			for (let a = 0; a < s; a++) {
				let s = (o + i(o, f, 1 + a * 6)) * 2, c = (f + i(o, f, 2 + a * 6)) * 2, l = Math.hypot(s - e.cx, c - e.cz);
				if (l >= e.edge || n && !n(s, c)) continue;
				let u = Ze(e, l, r(s / (e.clusterScale * 1.7) + 91, c / (e.clusterScale * 1.7) - 37)), p = e.species[u];
				d.push({
					x: s,
					z: c,
					species: u,
					scale: p.size[0] + (p.size[1] - p.size[0]) * i(o, f, 3 + a * 6),
					sparkle: i(o, f, 4 + a * 6) < p.sparkle,
					phase: i(o, f, 5 + a * 6) * Math.PI * 2,
					key: He(t, o, f, a + 791)
				});
			}
		}
		yield d;
	}
}
function et(e) {
	return e.length > 6e3 ? e.sort((e, t) => e.key - t.key).slice(0, 6e3) : e;
}
// src/openworld/lru.ts
var tt = class extends Map {
	capacity;
	links = /* @__PURE__ */ new Map();
	oldest;
	newest;
	constructor(e) {
		super(), this.capacity = Math.max(1, e);
	}
	detach(e) {
		e.previous ? e.previous.next = e.next : this.oldest = e.next, e.next ? e.next.previous = e.previous : this.newest = e.previous;
	}
	touch(e) {
		this.newest !== e && (this.detach(e), e.previous = this.newest, e.next = void 0, this.newest ? this.newest.next = e : this.oldest = e, this.newest = e);
	}
	get(e) {
		let t = this.links.get(e);
		return t && this.touch(t), super.get(e);
	}
	set(e, t) {
		let n = this.links.get(e);
		if (n) this.touch(n);
		else {
			let t = {
				key: e,
				previous: this.newest
			};
			this.newest ? this.newest.next = t : this.oldest = t, this.newest = t, this.links.set(e, t);
		}
		return super.set(e, t), this.size > this.capacity && this.delete(this.oldest.key), this;
	}
	delete(e) {
		let t = this.links.get(e);
		return t && (this.detach(t), this.links.delete(e)), super.delete(e);
	}
	clear() {
		super.clear(), this.links.clear(), this.oldest = this.newest = void 0;
	}
}, nt = [
	[
		-74,
		0,
		60,
		0
	],
	[
		0,
		-62,
		0,
		79
	],
	[
		-62,
		0,
		-62,
		-11
	],
	[
		-62,
		-11,
		-68,
		-11
	],
	[
		-30,
		79,
		22,
		79
	],
	[
		62,
		0,
		62,
		69
	],
	[
		62,
		69,
		68,
		69
	],
	[
		62,
		0,
		62,
		-51
	],
	[
		62,
		-51,
		68,
		-51
	],
	[
		22,
		79,
		48,
		79
	],
	[
		48,
		79,
		48,
		98
	],
	...re
];
function rt(e, t, n, r = {
	x: 0,
	z: 8
}) {
	let i = [r, ...t], a = Math.floor(Math.min(-68, ...i.map((e) => e.x)) - 8), o = Math.ceil(Math.max(68, ...i.map((e) => e.x)) + 8), s = Math.floor(Math.min(-68, ...i.map((e) => e.z)) - 8), c = Math.ceil(Math.max(102, ...i.map((e) => e.z)) + 8), l = o - a + 1, u = c - s + 1, d = (e, t) => (t - s) * l + e - a, f = (e) => ({
		x: e % l + a,
		z: Math.floor(e / l) + s
	}), p = (e, t) => e >= a && e <= o && t >= s && t <= c && !n(e, t), m = (e) => {
		let t = Math.round(e.x), n = Math.round(e.z);
		for (let e = 0; e <= 6; e++) for (let r = -e; r <= e; r++) for (let i = -e; i <= e; i++) if (Math.max(Math.abs(r), Math.abs(i)) === e && p(t + r, n + i)) return {
			x: t + r,
			z: n + i
		};
		return null;
	}, h = m(r), g = new Int32Array(l * u).fill(-2), _ = [], v = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = Math.round(t.x), n = Math.round(t.z);
		if (p(e, n)) {
			let t = d(e, n);
			v.set(t, {
				x: e,
				z: n
			}), g[t] === -2 && (g[t] = -1, _.push(t));
		}
	}
	if (!_.length && h) {
		let e = d(h.x, h.z);
		g[e] = -1, _.push(e), v.set(e, h);
	}
	if (h) {
		let e = d(h.x, h.z);
		for (v.set(e, h);;) {
			let t = /* @__PURE__ */ new Set([e]), n = [e];
			for (let e = 0; e < n.length; e++) {
				let r = f(n[e]);
				for (let [e, i] of [
					[1, 0],
					[-1, 0],
					[0, 1],
					[0, -1]
				]) {
					let a = r.x + e, o = r.z + i;
					if (!p(a, o)) continue;
					let s = d(a, o);
					v.has(s) && !t.has(s) && (t.add(s), n.push(s));
				}
			}
			if (t.size === v.size) break;
			let r = new Int32Array(l * u).fill(-2), i = [...n];
			for (let e of i) r[e] = -1;
			let a = -1;
			for (let e = 0; e < i.length && a < 0; e++) {
				let n = i[e], o = f(n);
				for (let [e, s] of [
					[1, 0],
					[-1, 0],
					[0, 1],
					[0, -1]
				]) {
					let c = o.x + e, l = o.z + s;
					if (!p(c, l)) continue;
					let u = d(c, l);
					if (r[u] === -2 && (r[u] = n, i.push(u), v.has(u) && !t.has(u))) {
						a = u;
						break;
					}
				}
			}
			if (a < 0) break;
			for (let e = a; e >= 0; e = r[e]) {
				let t = f(e);
				for (let e = -1; e <= 1; e++) for (let n = -1; n <= 1; n++) {
					let r = t.x + e, i = t.z + n;
					p(r, i) && v.set(d(r, i), {
						x: r,
						z: i
					});
				}
			}
		}
		g.fill(-2), _.length = 0;
		for (let [e] of v) g[e] = -1, _.push(e);
	}
	for (let e = 0; e < _.length; e++) {
		let t = _[e], n = f(t);
		for (let [e, r] of [
			[1, 0],
			[0, 1],
			[-1, 0],
			[0, -1]
		]) {
			let i = n.x + e, a = n.z + r;
			if (!p(i, a)) continue;
			let o = d(i, a);
			g[o] === -2 && (g[o] = t, _.push(o));
		}
	}
	let y = [], b = [];
	for (let e of t) {
		let t = m(e);
		if (!t || g[d(t.x, t.z)] === -2) {
			y.push(e);
			continue;
		}
		b.push(t);
		let n = d(t.x, t.z);
		for (; n >= 0;) {
			let e = f(n);
			for (let t = -1; t <= 1; t++) for (let n = -1; n <= 1; n++) {
				let r = e.x + t, i = e.z + n;
				p(r, i) && v.set(d(r, i), {
					x: r,
					z: i
				});
			}
			n = g[n];
		}
	}
	return {
		cells: [...v.values()],
		connected: b,
		unreachable: y,
		root: h
	};
}
function it(e, t, n, r) {
	if (!n) return t.length;
	let i = (e, t) => e + "," + t, a = new Set(e.filter((e) => !r(e.x, e.z)).map((e) => i(e.x, e.z))), o = /* @__PURE__ */ new Set(), s = [];
	a.has(i(n.x, n.z)) && (s.push(n), o.add(i(n.x, n.z)));
	for (let e = 0; e < s.length; e++) for (let [t, n] of [
		[1, 0],
		[-1, 0],
		[0, 1],
		[0, -1]
	]) {
		let r = s[e].x + t, c = s[e].z + n, l = i(r, c);
		a.has(l) && !o.has(l) && (o.add(l), s.push({
			x: r,
			z: c
		}));
	}
	return t.filter((e) => !o.has(i(e.x, e.z))).length;
}
function at() {
	let e = /* @__PURE__ */ new Map(), t = (t, n) => e.set(t + "," + n, {
		x: t,
		z: n
	}), n = (e, n, r, i, a = 1) => {
		let o = Math.max(Math.abs(r - e), Math.abs(i - n));
		for (let s = 0; s <= o; s++) {
			let c = Math.round(e + (r - e) * s / Math.max(1, o)), l = Math.round(n + (i - n) * s / Math.max(1, o));
			for (let e = -a; e <= a; e++) for (let n = -a; n <= a; n++) t(c + e, l + n);
		}
	};
	for (let e of j()) for (let n = 0; n < 2; n++) for (let r = 0; r < 2; r++) t(e.x * 2 + n, e.z * 2 + r);
	for (let [e, [t, r, i, a]] of nt.entries()) e < 2 ? e === 0 ? (n(t, r, -56, r, 3), n(56, r, i, a, 3)) : (n(t, r, t, -56, 3), n(t, 56, i, a, 3)) : n(t, r, i, a, 1);
	return [...e.values()];
}
// src/openworld/village-ground.ts
var ot = [...S, ...w].map(({ tiles: [e, t, n, r] }) => ({
	x: e * 2,
	z: t * 2,
	X: (n + 1) * 2,
	Z: (r + 1) * 2
}));
function st(e, t, n, r) {
	let i = Math.max(10, 2 * Math.ceil(n / r));
	if (!(Math.abs(t) > 4 || e < -24 - i || e > -24)) return n * (-24 - e) / i;
}
function ct(e, t) {
	let r = Math.hypot(e, t);
	if (r <= 24) return 0;
	e += 80;
	let i = Math.max(1 - n(62, 72, Math.hypot(e, t)), 1 - n(58, 66, Math.max(Math.abs(e), Math.abs(t))));
	for (let r of se) {
		if (Math.hypot(r.x, r.z) < 42) continue;
		let a = r.id === "market" ? 25 : r.radius + 4;
		i = Math.max(i, 1 - n(a, a + 8, Math.hypot(e - r.x, t - r.z)));
		let o = Math.hypot(r.x, r.z), s = (e * r.x + t * r.z) / o, c = Math.abs(e * r.z - t * r.x) / o;
		s >= 0 && s <= o && (i = Math.max(i, 1 - n(5, 10, c)));
	}
	for (let [r, a, o, s] of nt) {
		let c = o - r, l = s - a, u = Math.max(0, Math.min(1, ((e - r) * c + (t - a) * l) / (c * c + l * l))), d = Math.hypot(e - r - u * c, t - a - u * l);
		i = Math.max(i, 1 - n(3, 7, d));
	}
	let a = n(24, 34, r), o = 0;
	for (let r of ot) {
		let i = Math.hypot(Math.max(r.x - e, 0, e - r.X), Math.max(r.z - t, 0, t - r.Z));
		o = Math.max(o, i === 0 ? 1 : (1 - n(0, 4, i)) * a);
	}
	return Math.max(i * a, o);
}
// src/openworld/falls-river-links.ts
function lt(e, t = 13) {
	if (e.length < 3) return e.map((e) => ({ ...e }));
	let n = [{ ...e[0] }];
	for (let r = 1; r < e.length - 1; r++) {
		let i = e[r - 1], a = e[r], o = e[r + 1], s = Math.hypot(a.x - i.x, a.z - i.z), c = Math.hypot(o.x - a.x, o.z - a.z);
		if (s < .01 || c < .01) continue;
		let l = Math.min(t, s * .35, c * .35), u = {
			x: a.x + (i.x - a.x) * l / s,
			z: a.z + (i.z - a.z) * l / s
		}, d = {
			x: a.x + (o.x - a.x) * l / c,
			z: a.z + (o.z - a.z) * l / c
		};
		n.push(u);
		for (let e = 1; e <= 8; e++) {
			let t = e / 8, r = 1 - t;
			n.push({
				x: r * r * u.x + 2 * r * t * a.x + t * t * d.x,
				z: r * r * u.z + 2 * r * t * a.z + t * t * d.z
			});
		}
	}
	return n.push({ ...e[e.length - 1] }), n;
}
var ut = (e) => {
	let t = Math.max(0, Math.min(1, e));
	return t * t * (3 - 2 * t);
}, dt = class {
	paths = null;
	segments = /* @__PURE__ */ new Map();
	natural;
	constructor(e) {
		this.natural = e;
	}
	riverPoint(e, t, n) {
		let r, i = Infinity;
		for (let a = 48; a <= 144 && !r; a += 48) for (let o = e - a; o <= e + a; o += 4) for (let s = t - a; s <= t + a; s += 4) {
			if (n && (o > P.lipX - 32 || s < P.z + 52) || !n && o < P.outletX - 8) continue;
			let a = this.natural.sample(o, s);
			if (a.width <= 0 || a.distance > a.width * .45) continue;
			let c = Math.hypot(o - e, s - t);
			c < i && (r = {
				x: o,
				z: s
			}, i = c);
		}
		if (!r) throw Error("No natural Silver Falls confluence in the local river network");
		return r;
	}
	get routes() {
		if (!this.paths) {
			let e = P, t = this.riverPoint(e.lipX - 78, e.z + 76, !0), n = this.riverPoint(e.outletX + 30, e.z + 38, !1);
			this.paths = [[
				{
					x: e.lipX + 18,
					z: e.z + 8
				},
				{
					x: e.lipX + 18,
					z: e.z + 29
				},
				{
					x: e.lipX - 7,
					z: e.z + 49
				},
				{
					x: (e.lipX - 7 + t.x) / 2,
					z: t.z - 3
				},
				t
			], [
				{
					x: e.outletX - 12,
					z: e.z + Math.sin((e.outletX - 12 - e.lipX) * .045) * 9
				},
				{
					x: e.outletX + 8,
					z: e.z + 16
				},
				{
					x: (e.outletX + 8 + n.x) / 2,
					z: n.z
				},
				n
			]].map((e) => lt(e));
			for (let e of this.paths) for (let t = 1; t < e.length; t++) {
				let n = e[t - 1], r = e[t];
				for (let e = Math.floor((Math.min(n.x, r.x) - 15) / 32); e <= Math.floor((Math.max(n.x, r.x) + 15) / 32); e++) for (let t = Math.floor((Math.min(n.z, r.z) - 15) / 32); t <= Math.floor((Math.max(n.z, r.z) + 15) / 32); t++) {
					let i = e + "," + t, a = this.segments.get(i) ?? [];
					a.push({
						a: n,
						b: r
					}), this.segments.set(i, a);
				}
			}
		}
		return this.paths;
	}
	sample(e, t) {
		let n = P;
		if (e < n.lipX - 260 || e > n.outletX + 230 || t < n.z - 130 || t > n.z + 260) return null;
		let r = Infinity;
		this.paths || this.routes;
		for (let { a: n, b: i } of this.segments.get(Math.floor(e / 32) + "," + Math.floor(t / 32)) ?? []) {
			let a = i.x - n.x, o = i.z - n.z, s = Math.max(0, Math.min(1, ((e - n.x) * a + (t - n.z) * o) / (a * a + o * o || 1)));
			r = Math.min(r, Math.hypot(e - n.x - s * a, t - n.z - s * o));
		}
		return r < 15 ? {
			distance: r,
			width: 4.8,
			kind: "stream"
		} : null;
	}
	terrainLevel(e, t, n, r, i) {
		let a = this.sample(e, t);
		if (!a) return n;
		let o = Math.floor(r / i) - 1;
		return Math.min(n, Math.round(o + (n - o) * ut((a.distance - a.width) / 7)));
	}
}, ft = /* @__PURE__ */ new Map();
for (let e of Me) {
	let t = e.fadeRadius ?? e.areaRadius;
	for (let n = Math.floor((e.x - t) / 64); n <= Math.floor((e.x + t) / 64); n++) for (let r = Math.floor((e.z - t) / 64); r <= Math.floor((e.z + t) / 64); r++) {
		let t = n + "," + r, i = ft.get(t) ?? [];
		i.push(e), ft.set(t, i);
	}
}
function pt(e, t) {
	return ft.get(Math.floor(e / 64) + "," + Math.floor(t / 64)) ?? [];
}
function mt(e, t, r) {
	let i = Math.hypot(t - e.x, r - e.z);
	return 1 - n(e.heroRadius ?? e.areaRadius, e.fadeRadius ?? e.areaRadius + 12, i);
}
function ht(e, t) {
	let r, i = 0, a = 0;
	for (let o of pt(e, t)) {
		let s = mt(o, e, t);
		if (s <= 0) continue;
		let c = o.visualRadius ?? o.flatRadius, l = o.heroRadius ?? o.areaRadius, u = Math.hypot(e - o.x, t - o.z), d = s * (o.visualTier === "S" ? 1.3 : o.visualTier === "A" ? 1.12 : 1) * (.65 + .35 * (1 - n(c, l, u)));
		i = Math.max(i, s), d > a && (a = d, r = o);
	}
	return {
		site: r,
		weight: i
	};
}
// src/openworld/chapter-ground.ts
var gt = {
	L01: {
		family: 4,
		tint: [
			1.08,
			1.06,
			.85
		]
	},
	L02: {
		family: 4,
		tint: [
			.75,
			.68,
			.54
		]
	},
	L04: {
		family: 1,
		tint: [
			1,
			1.02,
			.79
		]
	},
	L07: {
		family: 2,
		tint: [
			.84,
			.87,
			.95
		]
	},
	L08: {
		family: 2,
		tint: [
			.84,
			1,
			1.02
		]
	},
	L09: {
		family: 2,
		tint: [
			.92,
			1,
			.88
		]
	},
	L10: {
		family: 4,
		tint: [
			.73,
			.63,
			.59
		]
	},
	L11: {
		family: 2,
		tint: [
			.78,
			.92,
			.98
		]
	},
	L12: {
		family: 2,
		tint: [
			.95,
			.96,
			1.02
		]
	},
	L12b: {
		family: 2,
		tint: [
			.75,
			1.09,
			1.17
		]
	},
	L14: {
		family: 4,
		tint: [
			.93,
			.9,
			.69
		]
	},
	L15: {
		family: 4,
		tint: [
			.72,
			.67,
			.43
		]
	},
	L16E: {
		family: 2,
		tint: [
			1.05,
			.98,
			.71
		]
	},
	L16S: {
		family: 2,
		tint: [
			.78,
			1,
			.88
		]
	},
	L16W: {
		family: 2,
		tint: [
			1.05,
			.85,
			.7
		]
	},
	L17: {
		family: 4,
		tint: [
			.95,
			.8,
			.64
		]
	},
	L18: {
		family: 2,
		tint: [
			.86,
			1.04,
			.98
		]
	},
	L19: {
		family: 4,
		tint: [
			.72,
			.87,
			.72
		]
	},
	L20: {
		family: 2,
		tint: [
			.67,
			.76,
			.94
		]
	},
	L21: {
		family: 2,
		tint: [
			.82,
			.91,
			1.16
		]
	}
};
function _t(e, t) {
	return 1 - n(1.5, 1.85, Math.hypot((e - F.x) / F.radiusX, (t - F.z) / F.radiusZ));
}
function vt(e, t, r, a, o) {
	if (a < o - .08) return {
		family: 0,
		blend: 0
	};
	if (e.preset.chapterOne) {
		let e = i(t, r);
		if (e > 0) return {
			family: 9,
			blend: e
		};
	}
	if (e.preset.chapterOne) {
		let e = _t(t, r);
		if (e > 0) return {
			family: 8,
			blend: e
		};
	}
	if (e.biomeAt(t, r, a).id === "taiga") return {
		family: 5,
		blend: 1
	};
	if (e.preset.chapterOne) {
		let e = 0, i = 0, a = 0, o = pt(t, r);
		for (let [s, c, l] of [
			[
				"L06",
				2,
				58
			],
			[
				"L05",
				6,
				75
			],
			[
				"L03",
				7,
				58
			],
			[
				"L13",
				3,
				145
			],
			[
				"L13b",
				2,
				38
			],
			[
				"L16N",
				5,
				48
			]
		]) {
			let u = o.find((e) => e.code === s);
			if (!u) continue;
			let d = Math.hypot(t - u.x, r - u.z), f = 1 - n(l - 10, l, d), p = f * (u.visualTier === "S" ? 1.3 : 1) / (1 + d / l * .1);
			p > a && (a = p, e = c, i = f);
		}
		if (e) return {
			family: e,
			blend: i
		};
		let s, c = 0;
		for (let e of o) {
			let i = gt[e.code];
			if (!i) continue;
			let a = e.code === "L03" ? 104 : e.heroRadius ?? e.areaRadius, o = 1 - n(a - 10, a, Math.hypot(t - e.x, r - e.z)), l = o * (e.visualTier === "S" ? 1.3 : 1);
			l > c && (c = l, s = {
				family: i.family,
				blend: o,
				tint: i.tint
			});
		}
		if (s) return s;
	}
	return e.biomeAt(t, r, a).id === "taiga" ? {
		family: 5,
		blend: 1
	} : {
		family: +!!e.roads.at(t, r),
		blend: 1
	};
}
var yt = {
	1: [
		178,
		151,
		104
	],
	2: [
		147,
		159,
		145
	],
	3: [
		109,
		106,
		126
	],
	4: [
		127,
		151,
		159
	],
	5: [
		188,
		206,
		204
	],
	6: [
		110,
		157,
		161
	],
	7: [
		216,
		181,
		116
	],
	8: [
		214,
		224,
		237
	],
	9: [
		150,
		159,
		169
	]
}, bt = /* @__PURE__ */ new WeakMap(), xt = /* @__PURE__ */ new WeakMap(), St = /* @__PURE__ */ new WeakMap(), Ct = (e, t) => (e + 1048576) * 2097152 + t + 1048576;
function wt(e) {
	let t = bt.get(e);
	return t || (t = new tt(2e5), bt.set(e, t)), (n, r) => {
		let i = Ct(n, r), a = t.get(i);
		if (a !== void 0) return a;
		let o = e.heightAt(n, r);
		return t.set(i, o), o;
	};
}
function Tt(e, t, n, r = 4e3) {
	let i = Math.round((e.x - 1) / 4), a = Math.round((e.z - 1) / 4), o = Math.round((t.x - 1) / 4), s = Math.round((t.z - 1) / 4), c = wt(n), l = xt.get(n);
	l || (l = new tt(65536), xt.set(n, l));
	let u = (e, t) => {
		let r = Ct(e, t), i = l.get(r);
		if (i) return i;
		let a = e * 4 + 1, o = t * 4 + 1, s = c(a, o), u = [];
		if (s >= n.waterLevel - 1 && Number.isFinite(s)) for (let [e, t] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
			[1, 1],
			[-1, 1],
			[1, -1],
			[-1, -1]
		]) {
			let r = c(a + e * 4, o + t * 4);
			if (!Number.isFinite(r) || r < n.waterLevel - 1) continue;
			let i = s, l = !0;
			for (let s = 1; s <= 2; s++) {
				let u = s === 2 ? r : c(a + e * 2, o + t * 2);
				if (!Number.isFinite(u) || u < n.waterLevel - 1 || Math.abs(u - i) > .86) {
					l = !1;
					break;
				}
				if (e && t) {
					let r = c(a + e * s * 2, o + t * (s - 1) * 2), u = c(a + e * (s - 1) * 2, o + t * s * 2);
					if (r < n.waterLevel - 1 || u < n.waterLevel - 1 || Math.abs(r - i) > .86 || Math.abs(u - i) > .86) {
						l = !1;
						break;
					}
				}
				i = u;
			}
			l && u.push({
				dx: e,
				dz: t,
				cost: (e && t ? Math.SQRT2 : 1) * (1 + (r < n.waterLevel ? .8 : 0)) + Math.abs(r - s) * .15
			});
		}
		return l.set(r, u), u;
	};
	if (c(i * 4 + 1, a * 4 + 1) < n.waterLevel - 1 || c(o * 4 + 1, s * 4 + 1) < n.waterLevel - 1) return null;
	let d = Math.min(i, o) - 64, f = Math.min(a, s) - 64, p = Math.abs(o - i) + 129, m = Math.abs(s - a) + 129, h = p * m, g = St.get(n);
	St.delete(n), !g || g.state.length < h ? g = {
		best: new Float64Array(h),
		parent: new Int32Array(h),
		state: new Uint8Array(h)
	} : g.state.fill(0, 0, h);
	let { best: _, parent: v, state: y } = g, b = [], x = (e, t) => (t - f) * p + e - d, S = (e, t) => {
		let n = Math.abs(o - e), r = Math.abs(s - t);
		return Math.max(n, r) + .41421356237 * Math.min(n, r);
	}, C = (e, t) => {
		let n = {
			k: e,
			f: t
		};
		b.push(n);
		let r = b.length - 1;
		for (; r;) {
			let e = r - 1 >> 1;
			if (b[e].f <= n.f) break;
			b[r] = b[e], r = e;
		}
		b[r] = n;
	}, w = () => {
		let e = b[0], t = b.pop();
		if (b.length) {
			let e = 0;
			for (; e * 2 + 1 < b.length;) {
				let n = e * 2 + 1;
				if (n + 1 < b.length && b[n + 1].f < b[n].f && n++, b[n].f >= t.f) break;
				b[e] = b[n], e = n;
			}
			b[e] = t;
		}
		return e.k;
	}, T = x(i, a), E = x(o, s);
	y[T] = 1, _[T] = 0, v[T] = -1, C(T, S(i, a));
	let D = 0;
	for (; b.length && D < r;) {
		let e = w();
		if (y[e] === 2) continue;
		y[e] = 2, D++;
		let t = e % p + d, r = Math.floor(e / p) + f;
		if (e === E) {
			let t = [];
			for (let n = e; n >= 0; n = v[n]) t.push({
				x: (n % p + d) * 4 + 1,
				z: (Math.floor(n / p) + f) * 4 + 1
			});
			return St.set(n, g), t.reverse();
		}
		for (let n of u(t, r)) {
			let i = t + n.dx, a = r + n.dz;
			if (i < d || a < f || i >= d + p || a >= f + m) continue;
			let o = x(i, a);
			if (y[o] === 2) continue;
			let s = _[e] + n.cost;
			y[o] === 1 && s >= _[o] || (y[o] = 1, _[o] = s, v[o] = e, C(o, s + S(i, a) * 1.65));
		}
	}
	return St.set(n, g), null;
}
var Et = (e) => {
	let t = 2166136261;
	for (let n of e) t = Math.imul(t ^ n.charCodeAt(0), 16777619);
	return t >>> 0;
}, Dt = new tt(24), Ot = new tt(128), kt = class {
	regionX = NaN;
	regionZ = NaN;
	regionTiles = /* @__PURE__ */ new Set();
	prefix = null;
	field;
	world;
	constructor(e) {
		this.field = e, this.world = {
			heightAt: (t, n) => e.roadHeightAt?.(t, n) ?? e.heightAt(t, n),
			get waterLevel() {
				return e.preset.waterLevel;
			}
		};
	}
	around(e, t) {
		let n = this.field, r = this.prefix + ":" + Math.floor(e / 512) + ":" + Math.floor(t / 512), i = Dt.get(r);
		if (i) return i;
		let a = /* @__PURE__ */ new Map(), o = (e) => {
			let t = a.get(e.id);
			if (t !== void 0) return t;
			let r = n.townEligible(e);
			return a.set(e.id, r), r;
		}, s = [], c = /* @__PURE__ */ new Set();
		for (let r of n.towns.around(e, t).filter(o)) {
			let i = n.towns.around(r.x, r.z).filter((e) => e.id !== r.id && Math.hypot(r.x - e.x, r.z - e.z) <= 700 && o(e)).sort((e, t) => Math.hypot(r.x - e.x, r.z - e.z) - Math.hypot(r.x - t.x, r.z - t.z) || e.id.localeCompare(t.id));
			for (let n of i) {
				let i = Math.floor(e / 512) * 512, a = Math.floor(t / 512) * 512;
				if (Math.max(r.x, n.x) < i - 80 || Math.min(r.x, n.x) > i + 592 || Math.max(r.z, n.z) < a - 80 || Math.min(r.z, n.z) > a + 592) continue;
				let [o, l] = [r, n].sort((e, t) => e.id.localeCompare(t.id)), u = this.prefix + ":" + o.id + ":" + o.x + ":" + o.z + ":" + l.id + ":" + l.x + ":" + l.z;
				if (c.has(u)) continue;
				c.add(u);
				let d = Ot.get(u);
				d === void 0 && (d = Tt(o, l, this.world), Ot.set(u, d)), d && s.push(d);
			}
		}
		if (n.preset.chapterOne) for (let [n, r] of Ne) {
			let i = Ie(n), a = Ie(r), o = Math.floor(e / 512) * 512, c = Math.floor(t / 512) * 512;
			if (Math.max(i.x, a.x) < o - 80 || Math.min(i.x, a.x) > o + 592 || Math.max(i.z, a.z) < c - 80 || Math.min(i.z, a.z) > c + 592) continue;
			let l = this.prefix + ":story:" + n + ":" + r, u = Ot.get(l);
			u === void 0 && (u = Tt(i, a, this.world), Ot.set(l, u)), u && s.push(u);
		}
		let l = /* @__PURE__ */ new Set(), u = Math.floor(e / 512) * 512 - 8, d = u + 528, f = Math.floor(t / 512) * 512 - 8, p = f + 528, m = wt(this.world);
		for (let e of s) for (let t = 1; t < e.length; t++) {
			let r = e[t - 1], i = e[t], a = Math.max(1, Math.ceil(Math.hypot(i.x - r.x, i.z - r.z) / 2));
			for (let e = 0; e <= a; e++) {
				let t = r.x + (i.x - r.x) * e / a, o = r.z + (i.z - r.z) * e / a;
				if (!(t < u || t > d || o < f || o > p)) for (let [e, r] of [
					[0, 0],
					[1, 0],
					[-1, 0],
					[0, 1],
					[0, -1]
				]) {
					let i = Math.floor(t / 2) + e, a = Math.floor(o / 2) + r, s = (a - (f + 8) / 2) * 512 + i - (u + 8) / 2;
					!l.has(s) && m(i * 2 + 1, a * 2 + 1) >= n.preset.waterLevel - 1 && l.add(s);
				}
			}
		}
		return Dt.set(r, l), l;
	}
	at(e, t) {
		if (!this.field.preset.forestLandscape || this.field.preset.generationVersion !== 2 || Math.hypot(e, t) < 60) return !1;
		this.prefix ??= this.field.seed + ":" + He(this.field.seed, Et(JSON.stringify(this.field.preset)), Et(JSON.stringify(this.field.foundations ?? [])));
		let n = Math.floor(e / 512), r = Math.floor(t / 512);
		return (this.regionX !== n || this.regionZ !== r) && (this.regionTiles = this.around(e, t), this.regionX = n, this.regionZ = r), this.regionTiles.has((Math.floor(t / 2) - r * 256) * 512 + Math.floor(e / 2) - n * 256);
	}
}, At = [
	[0, -4],
	[.22, -2],
	[.3, 0],
	[.55, 3],
	[.62, 5],
	[.7, 11],
	[1, 14]
];
function jt(e) {
	for (let t = 1; t < At.length; t++) {
		let [r, i] = At[t - 1], [a, o] = At[t];
		if (e <= a) return i + (o - i) * n(r, a, e);
	}
	return 14;
}
function Mt(e, t, r, i = .85) {
	let a = t + e.sample(t * .006 + 51, r * .006) * 23, o = r + e.sample(t * .006, r * .006 - 39) * 23, s = e.fbm(a * .0035 + 31, o * .0035 - 17, 3) * .5 + .5, c = n(.3, .22, e.fbm(t * .0012 + 91, r * .0012 - 63, 3) * .5 + .5) * n(240, 420, Math.hypot(t, r));
	return s = Math.max(0, s - c * .35), (jt(s) + e.fbm(t * .035, r * .035, 3) * 1.2 + (s > .6 ? e.ridge(a * .012, o * .012, 3) * 2 : 0)) * i;
}
// src/openworld/settlement-layout.ts
var Nt = [
	[1, 0],
	[-1, 0],
	[0, 1],
	[0, -1]
];
function Pt(t) {
	let n = e(t), r = Array(144).fill("empty"), i = Array.from({ length: 144 }, () => /* @__PURE__ */ new Set([
		"house",
		"market",
		"garden",
		"empty"
	])), a = (e, t) => {
		r[t * 12 + e] = "road", i[t * 12 + e] = /* @__PURE__ */ new Set(["road"]);
	};
	for (let e = 1; e < 11; e++) a(e, 6), a(6, e);
	for (let e of [3, 9]) for (let t = 2; t < 10; t++) a(t, e);
	let o = (e, t) => Nt.filter(([n, i]) => r[(t + i) * 12 + e + n] === "road");
	for (let e = 0; e < 12; e++) for (let t = 0; t < 12; t++) {
		let n = i[e * 12 + t];
		r[e * 12 + t] !== "road" && (t && e && t !== 11 && e !== 11 && o(t, e).length || (n.delete("house"), n.delete("market")));
	}
	for (; i.some((e) => e.size > 1);) {
		let e = -1, t = 99;
		for (let r = 0; r < i.length; r++) {
			let a = i[r].size;
			a > 1 && (a < t || a === t && n() < .25) && (e = r, t = a);
		}
		let a = [...i[e]], o = a.map((e) => e === "house" ? 3 : e === "market" ? .3 : e === "garden" ? 2 : 3), s = o.reduce((e, t) => e + t, 0), c = n() * s, l = a[0];
		for (let e = 0; e < a.length; e++) if (c -= o[e], c <= 0) {
			l = a[e];
			break;
		}
		if (r[e] = l, i[e] = /* @__PURE__ */ new Set([l]), l === "house" || l === "market") {
			let t = e % 12, n = Math.floor(e / 12);
			for (let [e, r] of Nt) {
				let a = i[(n + r) * 12 + t + e];
				a?.size > 1 && (a.delete("house"), a.delete("market"));
			}
		}
	}
	for (let e = 0; e < i.length; e++) r[e] = [...i[e]][0];
	let s = [];
	for (let e = 1; e < 11; e++) for (let t = 1; t < 11; t++) r[e * 12 + t] !== "road" && o(t, e).length && s.push(e * 12 + t);
	r.includes("market") || (r[s.find((e) => r[e] !== "house") ?? s[0]] = "market");
	for (let e of s) r.filter((e) => e === "house").length < 4 && r[e] === "empty" && Nt.every(([t, n]) => r[e + n * 12 + t] !== "house") && (r[e] = "house");
	let c = [];
	for (let e = 0; e < r.length; e++) if (r[e] === "house") {
		let t = e % 12, r = Math.floor(e / 12), i = o(t, r)[0];
		c.push({
			id: "house:" + t + ":" + r,
			gx: t,
			gz: r,
			facing: [...i],
			tier: n() < .65 ? 1 : 2,
			role: c.length ? "home" : "hall"
		});
	}
	c[0] && (c[0].tier = 3);
	let l = r.indexOf("market");
	return {
		size: 12,
		cells: r,
		buildings: c,
		market: {
			gx: l % 12,
			gz: Math.floor(l / 12)
		}
	};
}
var Ft = /* @__PURE__ */ new Map();
function It(t) {
	let n = Ft.get(t);
	if (n) return Ft.delete(t), Ft.set(t, n), n;
	let r;
	for (let n = 0; n < 12 && !r; n++) {
		let i = e(t ^ Math.imul(n, 91771)), a = Array(144).fill("empty"), o = [];
		a[78] = "road";
		let s = (e) => {
			let t = e % 12, n = Math.floor(e / 12);
			for (let [e, r] of Nt) t + e > 0 && t + e < 11 && n + r > 0 && n + r < 11 && o.push((n + r) * 12 + t + e);
		};
		s(78);
		let c = 24 + Math.floor(i() * 12);
		for (; o.length && c > 0;) {
			let e = o.splice(Math.floor(i() * o.length), 1)[0];
			a[e] === "empty" && Nt.filter(([t, n]) => a[e + n * 12 + t] === "road").length === 1 && (a[e] = "road", c--, s(e));
		}
		let l = (e, t) => Nt.filter(([n, r]) => a[(t + r) * 12 + e + n] === "road"), u = [];
		for (let e = 1; e < 11; e++) for (let t = 1; t < 11; t++) a[e * 12 + t] === "empty" && l(t, e).length && u.push(e * 12 + t);
		if (u.length < 5) continue;
		let d = u.splice(Math.floor(i() * u.length), 1)[0];
		a[d] = "market";
		let f = [];
		for (; u.length;) {
			let e = u.splice(Math.floor(i() * u.length), 1)[0], t = e % 12, n = Math.floor(e / 12), r = Nt.some(([t, n]) => a[e + n * 12 + t] === "house");
			f.length < 14 && !r && i() < .7 ? (a[e] = "house", f.push({
				id: "house:" + t + ":" + n,
				gx: t,
				gz: n,
				facing: [...l(t, n)[0]],
				tier: f.length ? i() < .7 ? 1 : 2 : 3,
				role: f.length ? "home" : "hall"
			})) : a[e] = i() < .7 ? "garden" : "empty";
		}
		f.length >= 4 && (r = {
			size: 12,
			cells: a,
			buildings: f,
			market: {
				gx: d % 12,
				gz: Math.floor(d / 12)
			}
		});
	}
	return r ??= Pt(t), Ft.size >= 128 && Ft.delete(Ft.keys().next().value), Ft.set(t, r), r;
}
var Lt = class {
	seed;
	cache = /* @__PURE__ */ new Map();
	accept;
	legacy;
	pinned;
	constructor(e, t = () => !0, n = !1, r = []) {
		this.seed = e, this.accept = t, this.legacy = n, this.pinned = r;
	}
	around(t, n) {
		let r = Math.floor(t / 512), i = Math.floor(n / 512), a = r + ":" + i, o = this.cache.get(a);
		if (o) return this.cache.delete(a), this.cache.set(a, o), o;
		let s = [this.pinned.find((e) => e.id === "town:origin") ?? {
			id: "town:origin",
			x: -80,
			z: 0,
			seed: this.seed ^ 37235,
			radius: 35
		}, ...this.pinned.filter((e) => e.id !== "town:origin" && Math.abs(Math.floor(e.x / 512) - r) <= 2 && Math.abs(Math.floor(e.z / 512) - i) <= 2)];
		for (let t = r - 1; t <= r + 1; t++) for (let n = i - 1; n <= i + 1; n++) {
			let r = "town:" + t + ":" + n;
			if (this.pinned.some((e) => e.id === r)) continue;
			if (this.legacy) {
				let i = (this.seed ^ Math.imul(t, 73939) ^ Math.imul(n, 19391) ^ 27324) >>> 0, a = e(i);
				if (a() > .32) continue;
				let o = Math.round((t + .2 + a() * .6) * 512 / 2) * 2, c = Math.round((n + .2 + a() * .6) * 512 / 2) * 2;
				Math.hypot(o, c) >= 240 && s.push({
					id: r,
					x: o,
					z: c,
					seed: i,
					radius: 35
				});
				continue;
			}
			let i = We(this.seed, t, n, Ue.town, (e) => this.accept({
				...e,
				id: r,
				radius: 35
			}));
			i && s.push({
				...i,
				id: r,
				radius: 35
			});
		}
		return this.cache.size >= 128 && this.cache.delete(this.cache.keys().next().value), this.cache.set(a, s), s;
	}
	near(e, t) {
		return this.around(e, t).find((n) => Math.hypot(e - n.x, t - n.z) < n.radius + 10);
	}
};
function Rt(e, t, n = {}) {
	let r = /* @__PURE__ */ new Map();
	n["town:origin"] === 3 && r.set("town:origin", {
		id: "town:origin",
		x: -80,
		z: 0,
		seed: e ^ 37235,
		radius: 35
	});
	for (let i of t) {
		let t = /^(town:(?:origin|-?\d+:-?\d+)):house:(\d+):(\d+)$/.exec(i.id);
		if (!t || ![
			i.x,
			i.y,
			i.z
		].every(Number.isFinite)) continue;
		let a = t[1];
		if (r.has(a)) continue;
		let o = Number(t[2]), s = Number(t[3]);
		if (o >= 12 || s >= 12) continue;
		let c = a.split(":").slice(1).map(Number), l = a === "town:origin" ? e ^ 37235 : n[a] === 2 ? He(e, c[0], c[1], Ue.town.salt) : (e ^ Math.imul(c[0], 73939) ^ Math.imul(c[1], 19391) ^ 27324) >>> 0;
		r.set(a, {
			id: a,
			x: Math.round(i.x - (o - 5.5) * 4),
			z: Math.round(i.z - (s - 5.5) * 4),
			y: i.y - .03,
			seed: l,
			radius: 35
		});
	}
	return [...r.values()];
}
// src/openworld/ruin-ground-glow.ts
var zt = { value: 0 }, Bt = { value: 0 }, Vt = 1e3, Ht = 1001, Ut = 1002, Wt = 1003, Gt = 1004, Kt = 1005, qt = 1006, Jt = 1007, Yt = 1008, Xt = 1009, Zt = 1010, Qt = 1011, $t = 1012, en = 1013, tn = 1014, nn = 1015, rn = 1016, an = 1017, on = 1018, sn = 1020, cn = 35902, ln = 35899, un = 1021, dn = 1022, fn = 1023, pn = 1026, mn = 1027, hn = 1028, gn = 1029, _n = 1030, vn = 1031, yn = 1033, bn = 33776, xn = 33777, Sn = 33778, Cn = 33779, wn = 35840, Tn = 35841, En = 35842, Dn = 35843, On = 36196, kn = 37492, An = 37496, jn = 37488, Mn = 37489, Nn = 37490, Pn = 37491, Fn = 37808, In = 37809, Ln = 37810, Rn = 37811, zn = 37812, Bn = 37813, Vn = 37814, Hn = 37815, Un = 37816, Wn = 37817, Gn = 37818, Kn = 37819, qn = 37820, Jn = 37821, Yn = 36492, Xn = 36494, Zn = 36495, Qn = 36283, $n = 36284, er = 36285, tr = 36286, nr = 2300, rr = 2301, ir = 2302, ar = 2303, or = 2400, sr = 2401, cr = 2402, lr = 3200, ur = "srgb", dr = "srgb-linear", fr = "linear", pr = "srgb", mr = 7680, hr = 35044, gr = 35048, _r = "300 es", vr = 2e3;
function yr(e) {
	for (let t = e.length - 1; t >= 0; --t) if (e[t] >= 65535) return !0;
	return !1;
}
function br(e) {
	return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function xr(e) {
	return document.createElementNS("http://www.w3.org/1999/xhtml", e);
}
function Sr() {
	let e = xr("canvas");
	return e.style.display = "block", e;
}
var Cr = {};
function wr(...e) {
	let t = "THREE." + e.shift();
	console.log(t, ...e);
}
function Tr(e) {
	let t = e[0];
	if (typeof t == "string" && t.startsWith("TSL:")) {
		let t = e[1];
		t && t.isStackTrace ? e[0] += " " + t.getLocation() : e[1] = "Stack trace not available. Enable \"THREE.Node.captureStackTrace\" to capture stack traces.";
	}
	return e;
}
function z(...e) {
	e = Tr(e);
	let t = "THREE." + e.shift();
	{
		let n = e[0];
		n && n.isStackTrace ? console.warn(n.getError(t)) : console.warn(t, ...e);
	}
}
function B(...e) {
	e = Tr(e);
	let t = "THREE." + e.shift();
	{
		let n = e[0];
		n && n.isStackTrace ? console.error(n.getError(t)) : console.error(t, ...e);
	}
}
function Er(...e) {
	let t = e.join(" ");
	t in Cr || (Cr[t] = !0, z(...e));
}
function Dr(e, t, n) {
	return new Promise(function(r, i) {
		function a() {
			switch (e.clientWaitSync(t, e.SYNC_FLUSH_COMMANDS_BIT, 0)) {
				case e.WAIT_FAILED:
					i();
					break;
				case e.TIMEOUT_EXPIRED:
					setTimeout(a, n);
					break;
				default: r();
			}
		}
		setTimeout(a, n);
	});
}
var Or = {
	0: 0,
	2: 6,
	4: 4,
	3: 5,
	1: 1,
	6: 2,
	7: 7,
	5: 3
}, kr = class {
	addEventListener(e, t) {
		this._listeners === void 0 && (this._listeners = {});
		let n = this._listeners;
		n[e] === void 0 && (n[e] = []), n[e].indexOf(t) === -1 && n[e].push(t);
	}
	hasEventListener(e, t) {
		let n = this._listeners;
		return n !== void 0 && n[e] !== void 0 && n[e].indexOf(t) !== -1;
	}
	removeEventListener(e, t) {
		let n = this._listeners;
		if (n === void 0) return;
		let r = n[e];
		if (r !== void 0) {
			let e = r.indexOf(t);
			e !== -1 && r.splice(e, 1);
		}
	}
	dispatchEvent(e) {
		let t = this._listeners;
		if (t === void 0) return;
		let n = t[e.type];
		if (n !== void 0) {
			e.target = this;
			let t = n.slice(0);
			for (let n = 0, r = t.length; n < r; n++) t[n].call(this, e);
			e.target = null;
		}
	}
}, Ar = /* @__PURE__ */ "00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff".split("."), jr = 1234567, Mr = Math.PI / 180, Nr = 180 / Math.PI;
function Pr() {
	let e = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, n = Math.random() * 4294967295 | 0, r = Math.random() * 4294967295 | 0;
	return (Ar[e & 255] + Ar[e >> 8 & 255] + Ar[e >> 16 & 255] + Ar[e >> 24 & 255] + "-" + Ar[t & 255] + Ar[t >> 8 & 255] + "-" + Ar[t >> 16 & 15 | 64] + Ar[t >> 24 & 255] + "-" + Ar[n & 63 | 128] + Ar[n >> 8 & 255] + "-" + Ar[n >> 16 & 255] + Ar[n >> 24 & 255] + Ar[r & 255] + Ar[r >> 8 & 255] + Ar[r >> 16 & 255] + Ar[r >> 24 & 255]).toLowerCase();
}
function V(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function Fr(e, t) {
	return (e % t + t) % t;
}
function Ir(e, t, n, r, i) {
	return r + (e - t) * (i - r) / (n - t);
}
function Lr(e, t, n) {
	return e === t ? 0 : (n - e) / (t - e);
}
function Rr(e, t, n) {
	return (1 - n) * e + n * t;
}
function zr(e, t, n, r) {
	return Rr(e, t, 1 - Math.exp(-n * r));
}
function Br(e, t = 1) {
	return t - Math.abs(Fr(e, t * 2) - t);
}
function Vr(e, t, n) {
	return e <= t ? 0 : e >= n ? 1 : (e = (e - t) / (n - t), e * e * (3 - 2 * e));
}
function Hr(e, t, n) {
	return e <= t ? 0 : e >= n ? 1 : (e = (e - t) / (n - t), e * e * e * (e * (e * 6 - 15) + 10));
}
function Ur(e, t) {
	return e + Math.floor(Math.random() * (t - e + 1));
}
function Wr(e, t) {
	return e + Math.random() * (t - e);
}
function Gr(e) {
	return e * (.5 - Math.random());
}
function Kr(e) {
	e !== void 0 && (jr = e);
	let t = jr += 1831565813;
	return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
}
function qr(e) {
	return e * Mr;
}
function Jr(e) {
	return e * Nr;
}
function Yr(e) {
	return e > 0 && Number.isInteger(e) && 2 ** Math.round(Math.log2(e)) === e;
}
function Xr(e) {
	return 2 ** Math.ceil(Math.log(e) / Math.LN2);
}
function Zr(e) {
	return 2 ** Math.floor(Math.log(e) / Math.LN2);
}
function Qr(e, t, n, r, i) {
	let a = Math.cos, o = Math.sin, s = a(n / 2), c = o(n / 2), l = a((t + r) / 2), u = o((t + r) / 2), d = a((t - r) / 2), f = o((t - r) / 2), p = a((r - t) / 2), m = o((r - t) / 2);
	switch (i) {
		case "XYX":
			e.set(s * u, c * d, c * f, s * l);
			break;
		case "YZY":
			e.set(c * f, s * u, c * d, s * l);
			break;
		case "ZXZ":
			e.set(c * d, c * f, s * u, s * l);
			break;
		case "XZX":
			e.set(s * u, c * m, c * p, s * l);
			break;
		case "YXY":
			e.set(c * p, s * u, c * m, s * l);
			break;
		case "ZYZ":
			e.set(c * m, c * p, s * u, s * l);
			break;
		default: z("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: " + i);
	}
}
function $r(e) {
	switch (e.constructor) {
		case Uint32Array: return 4294967295;
		case Uint16Array: return 65535;
		case Uint8Array:
		case Uint8ClampedArray: return 255;
		case Int32Array: return 2147483647;
		case Int16Array: return 32767;
		case Int8Array: return 127;
		default: return;
	}
}
function ei(e, t) {
	if (t.constructor === Float32Array) return e;
	let n = $r(t);
	if (n === void 0) throw Error("THREE.MathUtils: Invalid component type.");
	return Math.max(e / n, -1);
}
function ti(e, t) {
	if (t.constructor === Float32Array) return e;
	let n = $r(t);
	if (n === void 0) throw Error("THREE.MathUtils: Invalid component type.");
	return Math.round(e * n);
}
var H = {
	DEG2RAD: Mr,
	RAD2DEG: Nr,
	generateUUID: Pr,
	clamp: V,
	euclideanModulo: Fr,
	mapLinear: Ir,
	inverseLerp: Lr,
	lerp: Rr,
	damp: zr,
	pingpong: Br,
	smoothstep: Vr,
	smootherstep: Hr,
	randInt: Ur,
	randFloat: Wr,
	randFloatSpread: Gr,
	seededRandom: Kr,
	degToRad: qr,
	radToDeg: Jr,
	isPowerOfTwo: Yr,
	ceilPowerOfTwo: Xr,
	floorPowerOfTwo: Zr,
	setQuaternionFromProperEuler: Qr,
	normalize: ti,
	denormalize: ei
}, U = class {
	static {
		this.prototype.isVector2 = !0;
	}
	constructor(e = 0, t = 0) {
		this.x = e, this.y = t;
	}
	get width() {
		return this.x;
	}
	set width(e) {
		this.x = e;
	}
	get height() {
		return this.y;
	}
	set height(e) {
		this.y = e;
	}
	set(e, t) {
		return this.x = e, this.y = t, this;
	}
	setScalar(e) {
		return this.x = e, this.y = e, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setComponent(e, t) {
		switch (e) {
			case 0:
				this.x = t;
				break;
			case 1:
				this.y = t;
				break;
			default: throw Error("THREE.Vector2: index is out of range: " + e);
		}
		return this;
	}
	getComponent(e) {
		switch (e) {
			case 0: return this.x;
			case 1: return this.y;
			default: throw Error("THREE.Vector2: index is out of range: " + e);
		}
	}
	clone() {
		return new this.constructor(this.x, this.y);
	}
	copy(e) {
		return this.x = e.x, this.y = e.y, this;
	}
	add(e) {
		return this.x += e.x, this.y += e.y, this;
	}
	addScalar(e) {
		return this.x += e, this.y += e, this;
	}
	addVectors(e, t) {
		return this.x = e.x + t.x, this.y = e.y + t.y, this;
	}
	addScaledVector(e, t) {
		return this.x += e.x * t, this.y += e.y * t, this;
	}
	sub(e) {
		return this.x -= e.x, this.y -= e.y, this;
	}
	subScalar(e) {
		return this.x -= e, this.y -= e, this;
	}
	subVectors(e, t) {
		return this.x = e.x - t.x, this.y = e.y - t.y, this;
	}
	multiply(e) {
		return this.x *= e.x, this.y *= e.y, this;
	}
	multiplyScalar(e) {
		return this.x *= e, this.y *= e, this;
	}
	divide(e) {
		return this.x /= e.x, this.y /= e.y, this;
	}
	divideScalar(e) {
		return this.multiplyScalar(1 / e);
	}
	applyMatrix3(e) {
		let t = this.x, n = this.y, r = e.elements;
		return this.x = r[0] * t + r[3] * n + r[6], this.y = r[1] * t + r[4] * n + r[7], this;
	}
	min(e) {
		return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this;
	}
	max(e) {
		return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this;
	}
	clamp(e, t) {
		return this.x = V(this.x, e.x, t.x), this.y = V(this.y, e.y, t.y), this;
	}
	clampScalar(e, t) {
		return this.x = V(this.x, e, t), this.y = V(this.y, e, t), this;
	}
	clampLength(e, t) {
		let n = this.length();
		return this.divideScalar(n || 1).multiplyScalar(V(n, e, t));
	}
	floor() {
		return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
	}
	ceil() {
		return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
	}
	round() {
		return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
	}
	roundToZero() {
		return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
	}
	negate() {
		return this.x = -this.x, this.y = -this.y, this;
	}
	dot(e) {
		return this.x * e.x + this.y * e.y;
	}
	cross(e) {
		return this.x * e.y - this.y * e.x;
	}
	lengthSq() {
		return this.x * this.x + this.y * this.y;
	}
	length() {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}
	manhattanLength() {
		return Math.abs(this.x) + Math.abs(this.y);
	}
	normalize() {
		return this.divideScalar(this.length() || 1);
	}
	angle() {
		return Math.atan2(-this.y, -this.x) + Math.PI;
	}
	angleTo(e) {
		let t = Math.sqrt(this.lengthSq() * e.lengthSq());
		if (t === 0) return Math.PI / 2;
		let n = this.dot(e) / t;
		return Math.acos(V(n, -1, 1));
	}
	distanceTo(e) {
		return Math.sqrt(this.distanceToSquared(e));
	}
	distanceToSquared(e) {
		let t = this.x - e.x, n = this.y - e.y;
		return t * t + n * n;
	}
	manhattanDistanceTo(e) {
		return Math.abs(this.x - e.x) + Math.abs(this.y - e.y);
	}
	setLength(e) {
		return this.normalize().multiplyScalar(e);
	}
	lerp(e, t) {
		return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this;
	}
	lerpVectors(e, t, n) {
		return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this;
	}
	equals(e) {
		return e.x === this.x && e.y === this.y;
	}
	fromArray(e, t = 0) {
		return this.x = e[t], this.y = e[t + 1], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.x, e[t + 1] = this.y, e;
	}
	fromBufferAttribute(e, t) {
		return this.x = e.getX(t), this.y = e.getY(t), this;
	}
	rotateAround(e, t) {
		let n = Math.cos(t), r = Math.sin(t), i = this.x - e.x, a = this.y - e.y;
		return this.x = i * n - a * r + e.x, this.y = i * r + a * n + e.y, this;
	}
	random() {
		return this.x = Math.random(), this.y = Math.random(), this;
	}
	*[Symbol.iterator]() {
		yield this.x, yield this.y;
	}
}, ni = class {
	constructor(e = 0, t = 0, n = 0, r = 1) {
		this.isQuaternion = !0, this._x = e, this._y = t, this._z = n, this._w = r;
	}
	static slerpFlat(e, t, n, r, i, a, o) {
		let s = n[r + 0], c = n[r + 1], l = n[r + 2], u = n[r + 3], d = i[a + 0], f = i[a + 1], p = i[a + 2], m = i[a + 3];
		if (u !== m || s !== d || c !== f || l !== p) {
			let e = s * d + c * f + l * p + u * m;
			e < 0 && (d = -d, f = -f, p = -p, m = -m, e = -e);
			let t = 1 - o;
			if (e < .9995) {
				let n = Math.acos(e), r = Math.sin(n);
				t = Math.sin(t * n) / r, o = Math.sin(o * n) / r, s = s * t + d * o, c = c * t + f * o, l = l * t + p * o, u = u * t + m * o;
			} else {
				s = s * t + d * o, c = c * t + f * o, l = l * t + p * o, u = u * t + m * o;
				let e = 1 / Math.sqrt(s * s + c * c + l * l + u * u);
				s *= e, c *= e, l *= e, u *= e;
			}
		}
		e[t] = s, e[t + 1] = c, e[t + 2] = l, e[t + 3] = u;
	}
	static multiplyQuaternionsFlat(e, t, n, r, i, a) {
		let o = n[r], s = n[r + 1], c = n[r + 2], l = n[r + 3], u = i[a], d = i[a + 1], f = i[a + 2], p = i[a + 3];
		return e[t] = o * p + l * u + s * f - c * d, e[t + 1] = s * p + l * d + c * u - o * f, e[t + 2] = c * p + l * f + o * d - s * u, e[t + 3] = l * p - o * u - s * d - c * f, e;
	}
	get x() {
		return this._x;
	}
	set x(e) {
		this._x = e, this._onChangeCallback();
	}
	get y() {
		return this._y;
	}
	set y(e) {
		this._y = e, this._onChangeCallback();
	}
	get z() {
		return this._z;
	}
	set z(e) {
		this._z = e, this._onChangeCallback();
	}
	get w() {
		return this._w;
	}
	set w(e) {
		this._w = e, this._onChangeCallback();
	}
	set(e, t, n, r) {
		return this._x = e, this._y = t, this._z = n, this._w = r, this._onChangeCallback(), this;
	}
	clone() {
		return new this.constructor(this._x, this._y, this._z, this._w);
	}
	copy(e) {
		return this._x = e.x, this._y = e.y, this._z = e.z, this._w = e.w, this._onChangeCallback(), this;
	}
	setFromEuler(e, t = !0) {
		let n = e._x, r = e._y, i = e._z, a = e._order, o = Math.cos, s = Math.sin, c = o(n / 2), l = o(r / 2), u = o(i / 2), d = s(n / 2), f = s(r / 2), p = s(i / 2);
		switch (a) {
			case "XYZ":
				this._x = d * l * u + c * f * p, this._y = c * f * u - d * l * p, this._z = c * l * p + d * f * u, this._w = c * l * u - d * f * p;
				break;
			case "YXZ":
				this._x = d * l * u + c * f * p, this._y = c * f * u - d * l * p, this._z = c * l * p - d * f * u, this._w = c * l * u + d * f * p;
				break;
			case "ZXY":
				this._x = d * l * u - c * f * p, this._y = c * f * u + d * l * p, this._z = c * l * p + d * f * u, this._w = c * l * u - d * f * p;
				break;
			case "ZYX":
				this._x = d * l * u - c * f * p, this._y = c * f * u + d * l * p, this._z = c * l * p - d * f * u, this._w = c * l * u + d * f * p;
				break;
			case "YZX":
				this._x = d * l * u + c * f * p, this._y = c * f * u + d * l * p, this._z = c * l * p - d * f * u, this._w = c * l * u - d * f * p;
				break;
			case "XZY":
				this._x = d * l * u - c * f * p, this._y = c * f * u - d * l * p, this._z = c * l * p + d * f * u, this._w = c * l * u + d * f * p;
				break;
			default: z("Quaternion: .setFromEuler() encountered an unknown order: " + a);
		}
		return t === !0 && this._onChangeCallback(), this;
	}
	setFromAxisAngle(e, t) {
		let n = t / 2, r = Math.sin(n);
		return this._x = e.x * r, this._y = e.y * r, this._z = e.z * r, this._w = Math.cos(n), this._onChangeCallback(), this;
	}
	setFromRotationMatrix(e) {
		let t = e.elements, n = t[0], r = t[4], i = t[8], a = t[1], o = t[5], s = t[9], c = t[2], l = t[6], u = t[10], d = n + o + u;
		if (d > 0) {
			let e = .5 / Math.sqrt(d + 1);
			this._w = .25 / e, this._x = (l - s) * e, this._y = (i - c) * e, this._z = (a - r) * e;
		} else if (n > o && n > u) {
			let e = 2 * Math.sqrt(1 + n - o - u);
			this._w = (l - s) / e, this._x = .25 * e, this._y = (r + a) / e, this._z = (i + c) / e;
		} else if (o > u) {
			let e = 2 * Math.sqrt(1 + o - n - u);
			this._w = (i - c) / e, this._x = (r + a) / e, this._y = .25 * e, this._z = (s + l) / e;
		} else {
			let e = 2 * Math.sqrt(1 + u - n - o);
			this._w = (a - r) / e, this._x = (i + c) / e, this._y = (s + l) / e, this._z = .25 * e;
		}
		return this._onChangeCallback(), this;
	}
	setFromUnitVectors(e, t) {
		let n = e.dot(t) + 1;
		return n < 1e-8 ? (n = 0, Math.abs(e.x) > Math.abs(e.z) ? (this._x = -e.y, this._y = e.x, this._z = 0, this._w = n) : (this._x = 0, this._y = -e.z, this._z = e.y, this._w = n)) : (this._x = e.y * t.z - e.z * t.y, this._y = e.z * t.x - e.x * t.z, this._z = e.x * t.y - e.y * t.x, this._w = n), this.normalize();
	}
	angleTo(e) {
		return 2 * Math.acos(Math.abs(V(this.dot(e), -1, 1)));
	}
	rotateTowards(e, t) {
		let n = this.angleTo(e);
		if (n === 0) return this;
		let r = Math.min(1, t / n);
		return this.slerp(e, r), this;
	}
	identity() {
		return this.set(0, 0, 0, 1);
	}
	invert() {
		return this.conjugate();
	}
	conjugate() {
		return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
	}
	dot(e) {
		return this._x * e._x + this._y * e._y + this._z * e._z + this._w * e._w;
	}
	lengthSq() {
		return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
	}
	length() {
		return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
	}
	normalize() {
		let e = this.length();
		return e === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (e = 1 / e, this._x *= e, this._y *= e, this._z *= e, this._w *= e), this._onChangeCallback(), this;
	}
	multiply(e) {
		return this.multiplyQuaternions(this, e);
	}
	premultiply(e) {
		return this.multiplyQuaternions(e, this);
	}
	multiplyQuaternions(e, t) {
		let n = e._x, r = e._y, i = e._z, a = e._w, o = t._x, s = t._y, c = t._z, l = t._w;
		return this._x = n * l + a * o + r * c - i * s, this._y = r * l + a * s + i * o - n * c, this._z = i * l + a * c + n * s - r * o, this._w = a * l - n * o - r * s - i * c, this._onChangeCallback(), this;
	}
	slerp(e, t) {
		let n = e._x, r = e._y, i = e._z, a = e._w, o = this.dot(e);
		o < 0 && (n = -n, r = -r, i = -i, a = -a, o = -o);
		let s = 1 - t;
		if (o < .9995) {
			let e = Math.acos(o), c = Math.sin(e);
			s = Math.sin(s * e) / c, t = Math.sin(t * e) / c, this._x = this._x * s + n * t, this._y = this._y * s + r * t, this._z = this._z * s + i * t, this._w = this._w * s + a * t, this._onChangeCallback();
		} else this._x = this._x * s + n * t, this._y = this._y * s + r * t, this._z = this._z * s + i * t, this._w = this._w * s + a * t, this.normalize();
		return this;
	}
	slerpQuaternions(e, t, n) {
		return this.copy(e).slerp(t, n);
	}
	random() {
		let e = 2 * Math.PI * Math.random(), t = 2 * Math.PI * Math.random(), n = Math.random(), r = Math.sqrt(1 - n), i = Math.sqrt(n);
		return this.set(r * Math.sin(e), r * Math.cos(e), i * Math.sin(t), i * Math.cos(t));
	}
	equals(e) {
		return e._x === this._x && e._y === this._y && e._z === this._z && e._w === this._w;
	}
	fromArray(e, t = 0) {
		return this._x = e[t], this._y = e[t + 1], this._z = e[t + 2], this._w = e[t + 3], this._onChangeCallback(), this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this._x, e[t + 1] = this._y, e[t + 2] = this._z, e[t + 3] = this._w, e;
	}
	fromBufferAttribute(e, t) {
		return this._x = e.getX(t), this._y = e.getY(t), this._z = e.getZ(t), this._w = e.getW(t), this._onChangeCallback(), this;
	}
	toJSON() {
		return this.toArray();
	}
	_onChange(e) {
		return this._onChangeCallback = e, this;
	}
	_onChangeCallback() {}
	*[Symbol.iterator]() {
		yield this._x, yield this._y, yield this._z, yield this._w;
	}
}, W = class {
	static {
		this.prototype.isVector3 = !0;
	}
	constructor(e = 0, t = 0, n = 0) {
		this.x = e, this.y = t, this.z = n;
	}
	set(e, t, n) {
		return n === void 0 && (n = this.z), this.x = e, this.y = t, this.z = n, this;
	}
	setScalar(e) {
		return this.x = e, this.y = e, this.z = e, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setZ(e) {
		return this.z = e, this;
	}
	setComponent(e, t) {
		switch (e) {
			case 0:
				this.x = t;
				break;
			case 1:
				this.y = t;
				break;
			case 2:
				this.z = t;
				break;
			default: throw Error("THREE.Vector3: index is out of range: " + e);
		}
		return this;
	}
	getComponent(e) {
		switch (e) {
			case 0: return this.x;
			case 1: return this.y;
			case 2: return this.z;
			default: throw Error("THREE.Vector3: index is out of range: " + e);
		}
	}
	clone() {
		return new this.constructor(this.x, this.y, this.z);
	}
	copy(e) {
		return this.x = e.x, this.y = e.y, this.z = e.z, this;
	}
	add(e) {
		return this.x += e.x, this.y += e.y, this.z += e.z, this;
	}
	addScalar(e) {
		return this.x += e, this.y += e, this.z += e, this;
	}
	addVectors(e, t) {
		return this.x = e.x + t.x, this.y = e.y + t.y, this.z = e.z + t.z, this;
	}
	addScaledVector(e, t) {
		return this.x += e.x * t, this.y += e.y * t, this.z += e.z * t, this;
	}
	sub(e) {
		return this.x -= e.x, this.y -= e.y, this.z -= e.z, this;
	}
	subScalar(e) {
		return this.x -= e, this.y -= e, this.z -= e, this;
	}
	subVectors(e, t) {
		return this.x = e.x - t.x, this.y = e.y - t.y, this.z = e.z - t.z, this;
	}
	multiply(e) {
		return this.x *= e.x, this.y *= e.y, this.z *= e.z, this;
	}
	multiplyScalar(e) {
		return this.x *= e, this.y *= e, this.z *= e, this;
	}
	multiplyVectors(e, t) {
		return this.x = e.x * t.x, this.y = e.y * t.y, this.z = e.z * t.z, this;
	}
	applyEuler(e) {
		return this.applyQuaternion(ii.setFromEuler(e));
	}
	applyAxisAngle(e, t) {
		return this.applyQuaternion(ii.setFromAxisAngle(e, t));
	}
	applyMatrix3(e) {
		let t = this.x, n = this.y, r = this.z, i = e.elements;
		return this.x = i[0] * t + i[3] * n + i[6] * r, this.y = i[1] * t + i[4] * n + i[7] * r, this.z = i[2] * t + i[5] * n + i[8] * r, this;
	}
	applyNormalMatrix(e) {
		return this.applyMatrix3(e).normalize();
	}
	applyMatrix4(e) {
		let t = this.x, n = this.y, r = this.z, i = e.elements, a = 1 / (i[3] * t + i[7] * n + i[11] * r + i[15]);
		return this.x = (i[0] * t + i[4] * n + i[8] * r + i[12]) * a, this.y = (i[1] * t + i[5] * n + i[9] * r + i[13]) * a, this.z = (i[2] * t + i[6] * n + i[10] * r + i[14]) * a, this;
	}
	applyQuaternion(e) {
		let t = this.x, n = this.y, r = this.z, i = e.x, a = e.y, o = e.z, s = e.w, c = 2 * (a * r - o * n), l = 2 * (o * t - i * r), u = 2 * (i * n - a * t);
		return this.x = t + s * c + a * u - o * l, this.y = n + s * l + o * c - i * u, this.z = r + s * u + i * l - a * c, this;
	}
	project(e) {
		return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix);
	}
	unproject(e) {
		return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld);
	}
	transformDirection(e) {
		let t = this.x, n = this.y, r = this.z, i = e.elements;
		return this.x = i[0] * t + i[4] * n + i[8] * r, this.y = i[1] * t + i[5] * n + i[9] * r, this.z = i[2] * t + i[6] * n + i[10] * r, this.normalize();
	}
	divide(e) {
		return this.x /= e.x, this.y /= e.y, this.z /= e.z, this;
	}
	divideScalar(e) {
		return this.multiplyScalar(1 / e);
	}
	min(e) {
		return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this;
	}
	max(e) {
		return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this;
	}
	clamp(e, t) {
		return this.x = V(this.x, e.x, t.x), this.y = V(this.y, e.y, t.y), this.z = V(this.z, e.z, t.z), this;
	}
	clampScalar(e, t) {
		return this.x = V(this.x, e, t), this.y = V(this.y, e, t), this.z = V(this.z, e, t), this;
	}
	clampLength(e, t) {
		let n = this.length();
		return this.divideScalar(n || 1).multiplyScalar(V(n, e, t));
	}
	floor() {
		return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
	}
	ceil() {
		return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
	}
	round() {
		return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
	}
	roundToZero() {
		return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
	}
	negate() {
		return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
	}
	dot(e) {
		return this.x * e.x + this.y * e.y + this.z * e.z;
	}
	lengthSq() {
		return this.x * this.x + this.y * this.y + this.z * this.z;
	}
	length() {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
	}
	manhattanLength() {
		return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
	}
	normalize() {
		return this.divideScalar(this.length() || 1);
	}
	setLength(e) {
		return this.normalize().multiplyScalar(e);
	}
	lerp(e, t) {
		return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this.z += (e.z - this.z) * t, this;
	}
	lerpVectors(e, t, n) {
		return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this.z = e.z + (t.z - e.z) * n, this;
	}
	cross(e) {
		return this.crossVectors(this, e);
	}
	crossVectors(e, t) {
		let n = e.x, r = e.y, i = e.z, a = t.x, o = t.y, s = t.z;
		return this.x = r * s - i * o, this.y = i * a - n * s, this.z = n * o - r * a, this;
	}
	projectOnVector(e) {
		let t = e.lengthSq();
		if (t === 0) return this.set(0, 0, 0);
		let n = e.dot(this) / t;
		return this.copy(e).multiplyScalar(n);
	}
	projectOnPlane(e) {
		return ri.copy(this).projectOnVector(e), this.sub(ri);
	}
	reflect(e) {
		return this.sub(ri.copy(e).multiplyScalar(2 * this.dot(e)));
	}
	angleTo(e) {
		let t = Math.sqrt(this.lengthSq() * e.lengthSq());
		if (t === 0) return Math.PI / 2;
		let n = this.dot(e) / t;
		return Math.acos(V(n, -1, 1));
	}
	distanceTo(e) {
		return Math.sqrt(this.distanceToSquared(e));
	}
	distanceToSquared(e) {
		let t = this.x - e.x, n = this.y - e.y, r = this.z - e.z;
		return t * t + n * n + r * r;
	}
	manhattanDistanceTo(e) {
		return Math.abs(this.x - e.x) + Math.abs(this.y - e.y) + Math.abs(this.z - e.z);
	}
	setFromSpherical(e) {
		return this.setFromSphericalCoords(e.radius, e.phi, e.theta);
	}
	setFromSphericalCoords(e, t, n) {
		let r = Math.sin(t) * e;
		return this.x = r * Math.sin(n), this.y = Math.cos(t) * e, this.z = r * Math.cos(n), this;
	}
	setFromCylindrical(e) {
		return this.setFromCylindricalCoords(e.radius, e.theta, e.y);
	}
	setFromCylindricalCoords(e, t, n) {
		return this.x = e * Math.sin(t), this.y = n, this.z = e * Math.cos(t), this;
	}
	setFromMatrixPosition(e) {
		let t = e.elements;
		return this.x = t[12], this.y = t[13], this.z = t[14], this;
	}
	setFromMatrixScale(e) {
		let t = this.setFromMatrixColumn(e, 0).length(), n = this.setFromMatrixColumn(e, 1).length(), r = this.setFromMatrixColumn(e, 2).length();
		return this.x = t, this.y = n, this.z = r, this;
	}
	setFromMatrixColumn(e, t) {
		return this.fromArray(e.elements, t * 4);
	}
	setFromMatrix3Column(e, t) {
		return this.fromArray(e.elements, t * 3);
	}
	setFromEuler(e) {
		return this.x = e._x, this.y = e._y, this.z = e._z, this;
	}
	setFromColor(e) {
		return this.x = e.r, this.y = e.g, this.z = e.b, this;
	}
	equals(e) {
		return e.x === this.x && e.y === this.y && e.z === this.z;
	}
	fromArray(e, t = 0) {
		return this.x = e[t], this.y = e[t + 1], this.z = e[t + 2], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.x, e[t + 1] = this.y, e[t + 2] = this.z, e;
	}
	fromBufferAttribute(e, t) {
		return this.x = e.getX(t), this.y = e.getY(t), this.z = e.getZ(t), this;
	}
	random() {
		return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
	}
	randomDirection() {
		let e = Math.random() * Math.PI * 2, t = Math.random() * 2 - 1, n = Math.sqrt(1 - t * t);
		return this.x = n * Math.cos(e), this.y = t, this.z = n * Math.sin(e), this;
	}
	*[Symbol.iterator]() {
		yield this.x, yield this.y, yield this.z;
	}
}, ri = /*@__PURE__*/ new W(), ii = /*@__PURE__*/ new ni(), ai = class {
	static {
		this.prototype.isMatrix3 = !0;
	}
	constructor(e, t, n, r, i, a, o, s, c) {
		this.elements = [
			1,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			1
		], e !== void 0 && this.set(e, t, n, r, i, a, o, s, c);
	}
	set(e, t, n, r, i, a, o, s, c) {
		let l = this.elements;
		return l[0] = e, l[1] = r, l[2] = o, l[3] = t, l[4] = i, l[5] = s, l[6] = n, l[7] = a, l[8] = c, this;
	}
	identity() {
		return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
	}
	copy(e) {
		let t = this.elements, n = e.elements;
		return t[0] = n[0], t[1] = n[1], t[2] = n[2], t[3] = n[3], t[4] = n[4], t[5] = n[5], t[6] = n[6], t[7] = n[7], t[8] = n[8], this;
	}
	extractBasis(e, t, n) {
		return e.setFromMatrix3Column(this, 0), t.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this;
	}
	setFromMatrix4(e) {
		let t = e.elements;
		return this.set(t[0], t[4], t[8], t[1], t[5], t[9], t[2], t[6], t[10]), this;
	}
	multiply(e) {
		return this.multiplyMatrices(this, e);
	}
	premultiply(e) {
		return this.multiplyMatrices(e, this);
	}
	multiplyMatrices(e, t) {
		let n = e.elements, r = t.elements, i = this.elements, a = n[0], o = n[3], s = n[6], c = n[1], l = n[4], u = n[7], d = n[2], f = n[5], p = n[8], m = r[0], h = r[3], g = r[6], _ = r[1], v = r[4], y = r[7], b = r[2], x = r[5], S = r[8];
		return i[0] = a * m + o * _ + s * b, i[3] = a * h + o * v + s * x, i[6] = a * g + o * y + s * S, i[1] = c * m + l * _ + u * b, i[4] = c * h + l * v + u * x, i[7] = c * g + l * y + u * S, i[2] = d * m + f * _ + p * b, i[5] = d * h + f * v + p * x, i[8] = d * g + f * y + p * S, this;
	}
	multiplyScalar(e) {
		let t = this.elements;
		return t[0] *= e, t[3] *= e, t[6] *= e, t[1] *= e, t[4] *= e, t[7] *= e, t[2] *= e, t[5] *= e, t[8] *= e, this;
	}
	determinant() {
		let e = this.elements, t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8];
		return t * a * l - t * o * c - n * i * l + n * o * s + r * i * c - r * a * s;
	}
	invert() {
		let e = this.elements, t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8], u = l * a - o * c, d = o * s - l * i, f = c * i - a * s, p = t * u + n * d + r * f;
		if (p === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
		let m = 1 / p;
		return e[0] = u * m, e[1] = (r * c - l * n) * m, e[2] = (o * n - r * a) * m, e[3] = d * m, e[4] = (l * t - r * s) * m, e[5] = (r * i - o * t) * m, e[6] = f * m, e[7] = (n * s - c * t) * m, e[8] = (a * t - n * i) * m, this;
	}
	transpose() {
		let e, t = this.elements;
		return e = t[1], t[1] = t[3], t[3] = e, e = t[2], t[2] = t[6], t[6] = e, e = t[5], t[5] = t[7], t[7] = e, this;
	}
	getNormalMatrix(e) {
		return this.setFromMatrix4(e).invert().transpose();
	}
	transposeIntoArray(e) {
		let t = this.elements;
		return e[0] = t[0], e[1] = t[3], e[2] = t[6], e[3] = t[1], e[4] = t[4], e[5] = t[7], e[6] = t[2], e[7] = t[5], e[8] = t[8], this;
	}
	setUvTransform(e, t, n, r, i, a, o) {
		let s = Math.cos(i), c = Math.sin(i);
		return this.set(n * s, n * c, -n * (s * a + c * o) + a + e, -r * c, r * s, -r * (-c * a + s * o) + o + t, 0, 0, 1), this;
	}
	scale(e, t) {
		return Er("Matrix3: .scale() is deprecated. Use .makeScale() instead."), this.premultiply(oi.makeScale(e, t)), this;
	}
	rotate(e) {
		return Er("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."), this.premultiply(oi.makeRotation(-e)), this;
	}
	translate(e, t) {
		return Er("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."), this.premultiply(oi.makeTranslation(e, t)), this;
	}
	makeTranslation(e, t) {
		return e.isVector2 ? this.set(1, 0, e.x, 0, 1, e.y, 0, 0, 1) : this.set(1, 0, e, 0, 1, t, 0, 0, 1), this;
	}
	makeRotation(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(t, -n, 0, n, t, 0, 0, 0, 1), this;
	}
	makeScale(e, t) {
		return this.set(e, 0, 0, 0, t, 0, 0, 0, 1), this;
	}
	equals(e) {
		let t = this.elements, n = e.elements;
		for (let e = 0; e < 9; e++) if (t[e] !== n[e]) return !1;
		return !0;
	}
	fromArray(e, t = 0) {
		for (let n = 0; n < 9; n++) this.elements[n] = e[n + t];
		return this;
	}
	toArray(e = [], t = 0) {
		let n = this.elements;
		return e[t] = n[0], e[t + 1] = n[1], e[t + 2] = n[2], e[t + 3] = n[3], e[t + 4] = n[4], e[t + 5] = n[5], e[t + 6] = n[6], e[t + 7] = n[7], e[t + 8] = n[8], e;
	}
	clone() {
		return new this.constructor().fromArray(this.elements);
	}
}, oi = /*@__PURE__*/ new ai(), si = /*@__PURE__*/ new ai().set(.4123908, .3575843, .1804808, .212639, .7151687, .0721923, .0193308, .1191948, .9505322), ci = /*@__PURE__*/ new ai().set(3.2409699, -1.5373832, -.4986108, -.9692436, 1.8759675, .0415551, .0556301, -.203977, 1.0569715);
function li() {
	let e = {
		enabled: !0,
		workingColorSpace: dr,
		spaces: {},
		convert: function(e, t, n) {
			return this.enabled === !1 || t === n || !t || !n || (this.spaces[t].transfer === "srgb" && (e.r = di(e.r), e.g = di(e.g), e.b = di(e.b)), this.spaces[t].primaries !== this.spaces[n].primaries && (e.applyMatrix3(this.spaces[t].toXYZ), e.applyMatrix3(this.spaces[n].fromXYZ)), this.spaces[n].transfer === "srgb" && (e.r = fi(e.r), e.g = fi(e.g), e.b = fi(e.b))), e;
		},
		workingToColorSpace: function(e, t) {
			return this.convert(e, this.workingColorSpace, t);
		},
		colorSpaceToWorking: function(e, t) {
			return this.convert(e, t, this.workingColorSpace);
		},
		getPrimaries: function(e) {
			return this.spaces[e].primaries;
		},
		getTransfer: function(e) {
			return e === "" ? fr : this.spaces[e].transfer;
		},
		getToneMappingMode: function(e) {
			return this.spaces[e].outputColorSpaceConfig.toneMappingMode || "standard";
		},
		getLuminanceCoefficients: function(e, t = this.workingColorSpace) {
			return e.fromArray(this.spaces[t].luminanceCoefficients);
		},
		define: function(e) {
			Object.assign(this.spaces, e);
		},
		_getMatrix: function(e, t, n) {
			return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ);
		},
		_getDrawingBufferColorSpace: function(e) {
			return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace;
		},
		_getUnpackColorSpace: function(e = this.workingColorSpace) {
			return this.spaces[e].workingColorSpaceConfig.unpackColorSpace;
		}
	}, t = [
		.64,
		.33,
		.3,
		.6,
		.15,
		.06
	], n = [
		.2126,
		.7152,
		.0722
	], r = [.3127, .329];
	return e.define({
		[dr]: {
			primaries: t,
			whitePoint: r,
			transfer: fr,
			toXYZ: si,
			fromXYZ: ci,
			luminanceCoefficients: n,
			workingColorSpaceConfig: { unpackColorSpace: ur },
			outputColorSpaceConfig: { drawingBufferColorSpace: ur }
		},
		[ur]: {
			primaries: t,
			whitePoint: r,
			transfer: pr,
			toXYZ: si,
			fromXYZ: ci,
			luminanceCoefficients: n,
			outputColorSpaceConfig: { drawingBufferColorSpace: ur }
		}
	}), e;
}
var ui = /*@__PURE__*/ li();
function di(e) {
	return e < .04045 ? e * .0773993808 : (e * .9478672986 + .0521327014) ** 2.4;
}
function fi(e) {
	return e < .0031308 ? e * 12.92 : 1.055 * e ** .41666 - .055;
}
var pi, mi = class {
	static getDataURL(e, t = "image/png") {
		if (/^data:/i.test(e.src) || typeof HTMLCanvasElement > "u") return e.src;
		let n;
		if (e instanceof HTMLCanvasElement) n = e;
		else {
			pi === void 0 && (pi = xr("canvas")), pi.width = e.width, pi.height = e.height;
			let t = pi.getContext("2d");
			e instanceof ImageData ? t.putImageData(e, 0, 0) : t.drawImage(e, 0, 0, e.width, e.height), n = pi;
		}
		return n.toDataURL(t);
	}
	static sRGBToLinear(e) {
		if (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap) {
			let t = xr("canvas");
			t.width = e.width, t.height = e.height;
			let n = t.getContext("2d");
			n.drawImage(e, 0, 0, e.width, e.height);
			let r = n.getImageData(0, 0, e.width, e.height), i = r.data;
			for (let e = 0; e < i.length; e++) i[e] = di(i[e] / 255) * 255;
			return n.putImageData(r, 0, 0), t;
		}
		if (e.data) {
			let t = e.data.slice(0);
			for (let e = 0; e < t.length; e++) t instanceof Uint8Array || t instanceof Uint8ClampedArray ? t[e] = Math.floor(di(t[e] / 255) * 255) : t[e] = di(t[e]);
			return {
				data: t,
				width: e.width,
				height: e.height
			};
		}
		return z("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), e;
	}
}, hi = 0, gi = class {
	constructor(e = null) {
		this.isTextureSource = !0, Object.defineProperty(this, "id", { value: hi++ }), this.uuid = Pr(), this.data = e, this.dataReady = !0, this.version = 0;
	}
	getSize(e) {
		let t = this.data;
		return typeof HTMLVideoElement < "u" && t instanceof HTMLVideoElement ? e.set(t.videoWidth, t.videoHeight, 0) : typeof VideoFrame < "u" && t instanceof VideoFrame ? e.set(t.displayWidth, t.displayHeight, 0) : t === null ? e.set(0, 0, 0) : e.set(t.width || 0, t.height || 0, t.depth || 0), e;
	}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string";
		if (!t && e.images[this.uuid] !== void 0) return e.images[this.uuid];
		let n = {
			uuid: this.uuid,
			url: ""
		}, r = this.data;
		if (r !== null) {
			let e;
			if (Array.isArray(r)) {
				e = [];
				for (let t = 0, n = r.length; t < n; t++) r[t].isDataTexture ? e.push(_i(r[t].image)) : e.push(_i(r[t]));
			} else e = _i(r);
			n.url = e;
		}
		return t || (e.images[this.uuid] = n), n;
	}
};
function _i(e) {
	return typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap ? mi.getDataURL(e) : e.data ? {
		data: Array.from(e.data),
		width: e.width,
		height: e.height,
		type: e.data.constructor.name
	} : (z("Texture: Unable to serialize Texture."), {});
}
var vi = 0, yi = /*@__PURE__*/ new W(), bi = class e extends kr {
	constructor(t = e.DEFAULT_IMAGE, n = e.DEFAULT_MAPPING, r = Ht, i = Ht, a = qt, o = Yt, s = fn, c = Xt, l = e.DEFAULT_ANISOTROPY, u = "") {
		super(), this.isTexture = !0, Object.defineProperty(this, "id", { value: vi++ }), this.uuid = Pr(), this.name = "", this.source = new gi(t), this.mipmaps = [], this.mapping = n, this.channel = 0, this.wrapS = r, this.wrapT = i, this.magFilter = a, this.minFilter = o, this.anisotropy = l, this.format = s, this.internalFormat = null, this.type = c, this.offset = new U(0, 0), this.repeat = new U(1, 1), this.center = new U(0, 0), this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new ai(), this.generateMipmaps = !0, this.mipmapsAutoUpdate = !0, this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = u, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = !1, this.isArrayTexture = !!(t && t.depth && t.depth > 1), this.pmremVersion = 0, this.isPMREMTexture = !1, this.normalized = !1;
	}
	get width() {
		return this.source.getSize(yi).x;
	}
	get height() {
		return this.source.getSize(yi).y;
	}
	get depth() {
		return this.source.getSize(yi).z;
	}
	get image() {
		return this.source.data;
	}
	set image(e) {
		this.source.data = e;
	}
	updateMatrix() {
		this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
	}
	addUpdateRange(e, t) {
		this.updateRanges.push({
			start: e,
			count: t
		});
	}
	clearUpdateRanges() {
		this.updateRanges.length = 0;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.name = e.name, this.source = e.source, this.mipmaps = e.mipmaps.slice(0), this.mapping = e.mapping, this.channel = e.channel, this.wrapS = e.wrapS, this.wrapT = e.wrapT, this.magFilter = e.magFilter, this.minFilter = e.minFilter, this.anisotropy = e.anisotropy, this.format = e.format, this.internalFormat = e.internalFormat, this.type = e.type, this.normalized = e.normalized, this.offset.copy(e.offset), this.repeat.copy(e.repeat), this.center.copy(e.center), this.rotation = e.rotation, this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrix.copy(e.matrix), this.generateMipmaps = e.generateMipmaps, this.mipmapsAutoUpdate = e.mipmapsAutoUpdate, this.premultiplyAlpha = e.premultiplyAlpha, this.flipY = e.flipY, this.unpackAlignment = e.unpackAlignment, this.colorSpace = e.colorSpace, this.renderTarget = e.renderTarget, this.isRenderTargetTexture = e.isRenderTargetTexture, this.isPMREMTexture = e.isPMREMTexture, this.isArrayTexture = e.isArrayTexture, this.userData = JSON.parse(JSON.stringify(e.userData)), this.needsUpdate = !0, this;
	}
	setValues(e) {
		for (let t in e) {
			let n = e[t];
			if (n === void 0) {
				z(`Texture.setValues(): parameter '${t}' has value of undefined.`);
				continue;
			}
			let r = this[t];
			r === void 0 ? z(`Texture.setValues(): property '${t}' does not exist.`) : r && n && r.isVector2 && n.isVector2 || r && n && r.isVector3 && n.isVector3 || r && n && r.isMatrix3 && n.isMatrix3 ? r.copy(n) : this[t] = n;
		}
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string";
		if (!t && e.textures[this.uuid] !== void 0) return e.textures[this.uuid];
		let n = {
			metadata: {
				version: 4.7,
				type: "Texture",
				generator: "Texture.toJSON"
			},
			uuid: this.uuid,
			name: this.name,
			image: this.source.toJSON(e).uuid,
			mapping: this.mapping,
			channel: this.channel,
			repeat: [this.repeat.x, this.repeat.y],
			offset: [this.offset.x, this.offset.y],
			center: [this.center.x, this.center.y],
			rotation: this.rotation,
			wrap: [this.wrapS, this.wrapT],
			format: this.format,
			internalFormat: this.internalFormat,
			type: this.type,
			normalized: this.normalized,
			colorSpace: this.colorSpace,
			minFilter: this.minFilter,
			magFilter: this.magFilter,
			anisotropy: this.anisotropy,
			flipY: this.flipY,
			generateMipmaps: this.generateMipmaps,
			mipmapsAutoUpdate: this.mipmapsAutoUpdate,
			premultiplyAlpha: this.premultiplyAlpha,
			unpackAlignment: this.unpackAlignment
		};
		return Object.keys(this.userData).length > 0 && (n.userData = this.userData), t || (e.textures[this.uuid] = n), n;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
	transformUv(e) {
		if (this.mapping !== 300) return e;
		if (e.applyMatrix3(this.matrix), e.x < 0 || e.x > 1) switch (this.wrapS) {
			case Vt:
				e.x -= Math.floor(e.x);
				break;
			case Ht:
				e.x = e.x < 0 ? 0 : 1;
				break;
			case Ut: Math.abs(Math.floor(e.x) % 2) === 1 ? e.x = Math.ceil(e.x) - e.x : e.x -= Math.floor(e.x);
		}
		if (e.y < 0 || e.y > 1) switch (this.wrapT) {
			case Vt:
				e.y -= Math.floor(e.y);
				break;
			case Ht:
				e.y = e.y < 0 ? 0 : 1;
				break;
			case Ut: Math.abs(Math.floor(e.y) % 2) === 1 ? e.y = Math.ceil(e.y) - e.y : e.y -= Math.floor(e.y);
		}
		return this.flipY && (e.y = 1 - e.y), e;
	}
	set needsUpdate(e) {
		e === !0 && (this.version++, this.source.needsUpdate = !0);
	}
	set needsPMREMUpdate(e) {
		e === !0 && this.pmremVersion++;
	}
};
bi.DEFAULT_IMAGE = null, bi.DEFAULT_MAPPING = 300, bi.DEFAULT_ANISOTROPY = 1;
var xi = class {
	static {
		this.prototype.isVector4 = !0;
	}
	constructor(e = 0, t = 0, n = 0, r = 1) {
		this.x = e, this.y = t, this.z = n, this.w = r;
	}
	get width() {
		return this.z;
	}
	set width(e) {
		this.z = e;
	}
	get height() {
		return this.w;
	}
	set height(e) {
		this.w = e;
	}
	set(e, t, n, r) {
		return this.x = e, this.y = t, this.z = n, this.w = r, this;
	}
	setScalar(e) {
		return this.x = e, this.y = e, this.z = e, this.w = e, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setZ(e) {
		return this.z = e, this;
	}
	setW(e) {
		return this.w = e, this;
	}
	setComponent(e, t) {
		switch (e) {
			case 0:
				this.x = t;
				break;
			case 1:
				this.y = t;
				break;
			case 2:
				this.z = t;
				break;
			case 3:
				this.w = t;
				break;
			default: throw Error("THREE.Vector4: index is out of range: " + e);
		}
		return this;
	}
	getComponent(e) {
		switch (e) {
			case 0: return this.x;
			case 1: return this.y;
			case 2: return this.z;
			case 3: return this.w;
			default: throw Error("THREE.Vector4: index is out of range: " + e);
		}
	}
	clone() {
		return new this.constructor(this.x, this.y, this.z, this.w);
	}
	copy(e) {
		return this.x = e.x, this.y = e.y, this.z = e.z, this.w = e.w === void 0 ? 1 : e.w, this;
	}
	add(e) {
		return this.x += e.x, this.y += e.y, this.z += e.z, this.w += e.w, this;
	}
	addScalar(e) {
		return this.x += e, this.y += e, this.z += e, this.w += e, this;
	}
	addVectors(e, t) {
		return this.x = e.x + t.x, this.y = e.y + t.y, this.z = e.z + t.z, this.w = e.w + t.w, this;
	}
	addScaledVector(e, t) {
		return this.x += e.x * t, this.y += e.y * t, this.z += e.z * t, this.w += e.w * t, this;
	}
	sub(e) {
		return this.x -= e.x, this.y -= e.y, this.z -= e.z, this.w -= e.w, this;
	}
	subScalar(e) {
		return this.x -= e, this.y -= e, this.z -= e, this.w -= e, this;
	}
	subVectors(e, t) {
		return this.x = e.x - t.x, this.y = e.y - t.y, this.z = e.z - t.z, this.w = e.w - t.w, this;
	}
	multiply(e) {
		return this.x *= e.x, this.y *= e.y, this.z *= e.z, this.w *= e.w, this;
	}
	multiplyScalar(e) {
		return this.x *= e, this.y *= e, this.z *= e, this.w *= e, this;
	}
	applyMatrix4(e) {
		let t = this.x, n = this.y, r = this.z, i = this.w, a = e.elements;
		return this.x = a[0] * t + a[4] * n + a[8] * r + a[12] * i, this.y = a[1] * t + a[5] * n + a[9] * r + a[13] * i, this.z = a[2] * t + a[6] * n + a[10] * r + a[14] * i, this.w = a[3] * t + a[7] * n + a[11] * r + a[15] * i, this;
	}
	divide(e) {
		return this.x /= e.x, this.y /= e.y, this.z /= e.z, this.w /= e.w, this;
	}
	divideScalar(e) {
		return this.multiplyScalar(1 / e);
	}
	setAxisAngleFromQuaternion(e) {
		this.w = 2 * Math.acos(e.w);
		let t = Math.sqrt(1 - e.w * e.w);
		return t < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = e.x / t, this.y = e.y / t, this.z = e.z / t), this;
	}
	setAxisAngleFromRotationMatrix(e) {
		let t, n, r, i, a = .01, o = .1, s = e.elements, c = s[0], l = s[4], u = s[8], d = s[1], f = s[5], p = s[9], m = s[2], h = s[6], g = s[10];
		if (Math.abs(l - d) < a && Math.abs(u - m) < a && Math.abs(p - h) < a) {
			if (Math.abs(l + d) < o && Math.abs(u + m) < o && Math.abs(p + h) < o && Math.abs(c + f + g - 3) < o) return this.set(1, 0, 0, 0), this;
			t = Math.PI;
			let e = (c + 1) / 2, s = (f + 1) / 2, _ = (g + 1) / 2, v = (l + d) / 4, y = (u + m) / 4, b = (p + h) / 4;
			return e > s && e > _ ? e < a ? (n = 0, r = .707106781, i = .707106781) : (n = Math.sqrt(e), r = v / n, i = y / n) : s > _ ? s < a ? (n = .707106781, r = 0, i = .707106781) : (r = Math.sqrt(s), n = v / r, i = b / r) : _ < a ? (n = .707106781, r = .707106781, i = 0) : (i = Math.sqrt(_), n = y / i, r = b / i), this.set(n, r, i, t), this;
		}
		let _ = Math.sqrt((h - p) * (h - p) + (u - m) * (u - m) + (d - l) * (d - l));
		return Math.abs(_) < .001 && (_ = 1), this.x = (h - p) / _, this.y = (u - m) / _, this.z = (d - l) / _, this.w = Math.acos((c + f + g - 1) / 2), this;
	}
	setFromMatrixPosition(e) {
		let t = e.elements;
		return this.x = t[12], this.y = t[13], this.z = t[14], this.w = t[15], this;
	}
	min(e) {
		return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this.w = Math.min(this.w, e.w), this;
	}
	max(e) {
		return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this.w = Math.max(this.w, e.w), this;
	}
	clamp(e, t) {
		return this.x = V(this.x, e.x, t.x), this.y = V(this.y, e.y, t.y), this.z = V(this.z, e.z, t.z), this.w = V(this.w, e.w, t.w), this;
	}
	clampScalar(e, t) {
		return this.x = V(this.x, e, t), this.y = V(this.y, e, t), this.z = V(this.z, e, t), this.w = V(this.w, e, t), this;
	}
	clampLength(e, t) {
		let n = this.length();
		return this.divideScalar(n || 1).multiplyScalar(V(n, e, t));
	}
	floor() {
		return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
	}
	ceil() {
		return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
	}
	round() {
		return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
	}
	roundToZero() {
		return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
	}
	negate() {
		return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
	}
	dot(e) {
		return this.x * e.x + this.y * e.y + this.z * e.z + this.w * e.w;
	}
	lengthSq() {
		return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
	}
	length() {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
	}
	manhattanLength() {
		return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
	}
	normalize() {
		return this.divideScalar(this.length() || 1);
	}
	setLength(e) {
		return this.normalize().multiplyScalar(e);
	}
	lerp(e, t) {
		return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this.z += (e.z - this.z) * t, this.w += (e.w - this.w) * t, this;
	}
	lerpVectors(e, t, n) {
		return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this.z = e.z + (t.z - e.z) * n, this.w = e.w + (t.w - e.w) * n, this;
	}
	equals(e) {
		return e.x === this.x && e.y === this.y && e.z === this.z && e.w === this.w;
	}
	fromArray(e, t = 0) {
		return this.x = e[t], this.y = e[t + 1], this.z = e[t + 2], this.w = e[t + 3], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.x, e[t + 1] = this.y, e[t + 2] = this.z, e[t + 3] = this.w, e;
	}
	fromBufferAttribute(e, t) {
		return this.x = e.getX(t), this.y = e.getY(t), this.z = e.getZ(t), this.w = e.getW(t), this;
	}
	random() {
		return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
	}
	*[Symbol.iterator]() {
		yield this.x, yield this.y, yield this.z, yield this.w;
	}
}, Si = class extends kr {
	constructor(e = 1, t = 1, n = {}) {
		super(), n = Object.assign({
			generateMipmaps: !1,
			internalFormat: null,
			minFilter: qt,
			depthBuffer: !0,
			stencilBuffer: !1,
			resolveColorBuffer: !0,
			resolveDepthBuffer: !0,
			resolveStencilBuffer: !0,
			storeMultisampledColorBuffer: !0,
			storeMultisampledDepthBuffer: !0,
			storeMultisampledStencilBuffer: !0,
			depthTexture: null,
			samples: 0,
			count: 1,
			depth: 1,
			multiview: !1,
			useArrayDepthTexture: !1
		}, n), this.isRenderTarget = !0, this.width = e, this.height = t, this.depth = n.depth, this.scissor = new xi(0, 0, e, t), this.scissorTest = !1, this.viewport = new xi(0, 0, e, t), this.textures = [];
		let r = n.count;
		for (let i = 0; i < r; i++) this.textures[i] = new bi({
			width: e,
			height: t,
			depth: n.depth
		}), this.textures[i].isRenderTargetTexture = !0, this.textures[i].renderTarget = this;
		this._setTextureOptions(n), this.depthBuffer = n.depthBuffer, this.stencilBuffer = n.stencilBuffer, this.resolveColorBuffer = n.resolveColorBuffer, this.resolveDepthBuffer = n.resolveDepthBuffer, this.resolveStencilBuffer = n.resolveStencilBuffer, this.storeMultisampledColorBuffer = n.storeMultisampledColorBuffer, this.storeMultisampledDepthBuffer = n.storeMultisampledDepthBuffer, this.storeMultisampledStencilBuffer = n.storeMultisampledStencilBuffer, this._depthTexture = null, this.depthTexture = n.depthTexture, this.samples = n.samples, this.multiview = n.multiview, this.useArrayDepthTexture = n.useArrayDepthTexture;
	}
	_setTextureOptions(e = {}) {
		let t = {
			minFilter: qt,
			generateMipmaps: !1,
			flipY: !1,
			internalFormat: null
		};
		e.mapping !== void 0 && (t.mapping = e.mapping), e.wrapS !== void 0 && (t.wrapS = e.wrapS), e.wrapT !== void 0 && (t.wrapT = e.wrapT), e.wrapR !== void 0 && (t.wrapR = e.wrapR), e.magFilter !== void 0 && (t.magFilter = e.magFilter), e.minFilter !== void 0 && (t.minFilter = e.minFilter), e.format !== void 0 && (t.format = e.format), e.type !== void 0 && (t.type = e.type), e.anisotropy !== void 0 && (t.anisotropy = e.anisotropy), e.colorSpace !== void 0 && (t.colorSpace = e.colorSpace), e.flipY !== void 0 && (t.flipY = e.flipY), e.generateMipmaps !== void 0 && (t.generateMipmaps = e.generateMipmaps), e.mipmapsAutoUpdate !== void 0 && (t.mipmapsAutoUpdate = e.mipmapsAutoUpdate), e.internalFormat !== void 0 && (t.internalFormat = e.internalFormat);
		for (let e = 0; e < this.textures.length; e++) this.textures[e].setValues(t);
	}
	get texture() {
		return this.textures[0];
	}
	set texture(e) {
		this.textures[0] = e;
	}
	set depthTexture(e) {
		this._depthTexture !== null && this._depthTexture.renderTarget === this && (this._depthTexture.renderTarget = null), e !== null && e.renderTarget === null && (e.renderTarget = this), this._depthTexture = e;
	}
	get depthTexture() {
		return this._depthTexture;
	}
	setSize(e, t, n = 1) {
		if (this.width !== e || this.height !== t || this.depth !== n) {
			this.width = e, this.height = t, this.depth = n;
			for (let r = 0, i = this.textures.length; r < i; r++) this.textures[r].image.width = e, this.textures[r].image.height = t, this.textures[r].image.depth = n, this.textures[r].isData3DTexture !== !0 && (this.textures[r].isArrayTexture = this.textures[r].image.depth > 1);
			this.dispose();
		}
		this.viewport.set(0, 0, e, t), this.scissor.set(0, 0, e, t);
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		this.width = e.width, this.height = e.height, this.depth = e.depth, this.scissor.copy(e.scissor), this.scissorTest = e.scissorTest, this.viewport.copy(e.viewport), this.textures.length = 0;
		for (let t = 0, n = e.textures.length; t < n; t++) {
			this.textures[t] = e.textures[t].clone(), this.textures[t].isRenderTargetTexture = !0, this.textures[t].renderTarget = this;
			let n = Object.assign({}, e.textures[t].image);
			this.textures[t].source = new gi(n);
		}
		if (this.depthBuffer = e.depthBuffer, this.stencilBuffer = e.stencilBuffer, this.resolveColorBuffer = e.resolveColorBuffer, this.resolveDepthBuffer = e.resolveDepthBuffer, this.resolveStencilBuffer = e.resolveStencilBuffer, this.storeMultisampledColorBuffer = e.storeMultisampledColorBuffer, this.storeMultisampledDepthBuffer = e.storeMultisampledDepthBuffer, this.storeMultisampledStencilBuffer = e.storeMultisampledStencilBuffer, e.depthTexture !== null) {
			if (e.depthTexture.renderTarget === e) {
				let t = e.depthTexture.clone();
				t.renderTarget = null, this.depthTexture = t;
			} else this.depthTexture = e.depthTexture;
		} else this.depthTexture = null;
		return this.samples = e.samples, this.multiview = e.multiview, this.useArrayDepthTexture = e.useArrayDepthTexture, this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
}, Ci = class extends Si {
	constructor(e = 1, t = 1, n = {}) {
		super(e, t, n), this.isWebGLRenderTarget = !0;
	}
}, wi = class extends bi {
	constructor(e = null, t = 1, n = 1, r = 1) {
		super(null), this.isDataArrayTexture = !0, this.image = {
			data: e,
			width: t,
			height: n,
			depth: r
		}, this.magFilter = Wt, this.minFilter = Wt, this.wrapR = Ht, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1, this.layerUpdates = /* @__PURE__ */ new Set();
	}
	copy(e) {
		return super.copy(e), this.wrapR = e.wrapR, this;
	}
	addLayerUpdate(e) {
		this.layerUpdates.add(e);
	}
	clearLayerUpdates() {
		this.layerUpdates.clear();
	}
}, Ti = class extends bi {
	constructor(e = null, t = 1, n = 1, r = 1) {
		super(null), this.isData3DTexture = !0, this.image = {
			data: e,
			width: t,
			height: n,
			depth: r
		}, this.magFilter = Wt, this.minFilter = Wt, this.wrapR = Ht, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
	}
	copy(e) {
		return super.copy(e), this.wrapR = e.wrapR, this;
	}
}, G = class e {
	static {
		this.prototype.isMatrix4 = !0;
	}
	constructor(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
		this.elements = [
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1
		], e !== void 0 && this.set(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
	}
	set(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
		let g = this.elements;
		return g[0] = e, g[4] = t, g[8] = n, g[12] = r, g[1] = i, g[5] = a, g[9] = o, g[13] = s, g[2] = c, g[6] = l, g[10] = u, g[14] = d, g[3] = f, g[7] = p, g[11] = m, g[15] = h, this;
	}
	identity() {
		return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
	}
	clone() {
		return new e().fromArray(this.elements);
	}
	copy(e) {
		let t = this.elements, n = e.elements;
		return t[0] = n[0], t[1] = n[1], t[2] = n[2], t[3] = n[3], t[4] = n[4], t[5] = n[5], t[6] = n[6], t[7] = n[7], t[8] = n[8], t[9] = n[9], t[10] = n[10], t[11] = n[11], t[12] = n[12], t[13] = n[13], t[14] = n[14], t[15] = n[15], this;
	}
	copyPosition(e) {
		let t = this.elements, n = e.elements;
		return t[12] = n[12], t[13] = n[13], t[14] = n[14], this;
	}
	setFromMatrix3(e) {
		let t = e.elements;
		return this.set(t[0], t[3], t[6], 0, t[1], t[4], t[7], 0, t[2], t[5], t[8], 0, 0, 0, 0, 1), this;
	}
	extractBasis(e, t, n) {
		return this.determinantAffine() === 0 ? (e.set(1, 0, 0), t.set(0, 1, 0), n.set(0, 0, 1), this) : (e.setFromMatrixColumn(this, 0), t.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this);
	}
	makeBasis(e, t, n) {
		return this.set(e.x, t.x, n.x, 0, e.y, t.y, n.y, 0, e.z, t.z, n.z, 0, 0, 0, 0, 1), this;
	}
	extractRotation(e) {
		if (e.determinantAffine() === 0) return this.identity();
		let t = this.elements, n = e.elements, r = 1 / Ei.setFromMatrixColumn(e, 0).length(), i = 1 / Ei.setFromMatrixColumn(e, 1).length(), a = 1 / Ei.setFromMatrixColumn(e, 2).length();
		return t[0] = n[0] * r, t[1] = n[1] * r, t[2] = n[2] * r, t[3] = 0, t[4] = n[4] * i, t[5] = n[5] * i, t[6] = n[6] * i, t[7] = 0, t[8] = n[8] * a, t[9] = n[9] * a, t[10] = n[10] * a, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
	}
	makeRotationFromEuler(e) {
		let t = this.elements, n = e.x, r = e.y, i = e.z, a = Math.cos(n), o = Math.sin(n), s = Math.cos(r), c = Math.sin(r), l = Math.cos(i), u = Math.sin(i);
		if (e.order === "XYZ") {
			let e = a * l, n = a * u, r = o * l, i = o * u;
			t[0] = s * l, t[4] = -s * u, t[8] = c, t[1] = n + r * c, t[5] = e - i * c, t[9] = -o * s, t[2] = i - e * c, t[6] = r + n * c, t[10] = a * s;
		} else if (e.order === "YXZ") {
			let e = s * l, n = s * u, r = c * l, i = c * u;
			t[0] = e + i * o, t[4] = r * o - n, t[8] = a * c, t[1] = a * u, t[5] = a * l, t[9] = -o, t[2] = n * o - r, t[6] = i + e * o, t[10] = a * s;
		} else if (e.order === "ZXY") {
			let e = s * l, n = s * u, r = c * l, i = c * u;
			t[0] = e - i * o, t[4] = -a * u, t[8] = r + n * o, t[1] = n + r * o, t[5] = a * l, t[9] = i - e * o, t[2] = -a * c, t[6] = o, t[10] = a * s;
		} else if (e.order === "ZYX") {
			let e = a * l, n = a * u, r = o * l, i = o * u;
			t[0] = s * l, t[4] = r * c - n, t[8] = e * c + i, t[1] = s * u, t[5] = i * c + e, t[9] = n * c - r, t[2] = -c, t[6] = o * s, t[10] = a * s;
		} else if (e.order === "YZX") {
			let e = a * s, n = a * c, r = o * s, i = o * c;
			t[0] = s * l, t[4] = i - e * u, t[8] = r * u + n, t[1] = u, t[5] = a * l, t[9] = -o * l, t[2] = -c * l, t[6] = n * u + r, t[10] = e - i * u;
		} else if (e.order === "XZY") {
			let e = a * s, n = a * c, r = o * s, i = o * c;
			t[0] = s * l, t[4] = -u, t[8] = c * l, t[1] = e * u + i, t[5] = a * l, t[9] = n * u - r, t[2] = r * u - n, t[6] = o * l, t[10] = i * u + e;
		}
		return t[3] = 0, t[7] = 0, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
	}
	makeRotationFromQuaternion(e) {
		return this.compose(Oi, e, ki);
	}
	lookAt(e, t, n) {
		let r = this.elements;
		return Mi.subVectors(e, t), Mi.lengthSq() === 0 && (Mi.z = 1), Mi.normalize(), Ai.crossVectors(n, Mi), Ai.lengthSq() === 0 && (Math.abs(n.z) === 1 ? Mi.x += 1e-4 : Mi.z += 1e-4, Mi.normalize(), Ai.crossVectors(n, Mi)), Ai.normalize(), ji.crossVectors(Mi, Ai), r[0] = Ai.x, r[4] = ji.x, r[8] = Mi.x, r[1] = Ai.y, r[5] = ji.y, r[9] = Mi.y, r[2] = Ai.z, r[6] = ji.z, r[10] = Mi.z, this;
	}
	multiply(e) {
		return this.multiplyMatrices(this, e);
	}
	premultiply(e) {
		return this.multiplyMatrices(e, this);
	}
	multiplyMatrices(e, t) {
		let n = e.elements, r = t.elements, i = this.elements, a = n[0], o = n[4], s = n[8], c = n[12], l = n[1], u = n[5], d = n[9], f = n[13], p = n[2], m = n[6], h = n[10], g = n[14], _ = n[3], v = n[7], y = n[11], b = n[15], x = r[0], S = r[4], C = r[8], w = r[12], T = r[1], E = r[5], D = r[9], O = r[13], k = r[2], A = r[6], ee = r[10], j = r[14], M = r[3], te = r[7], N = r[11], ne = r[15];
		return i[0] = a * x + o * T + s * k + c * M, i[4] = a * S + o * E + s * A + c * te, i[8] = a * C + o * D + s * ee + c * N, i[12] = a * w + o * O + s * j + c * ne, i[1] = l * x + u * T + d * k + f * M, i[5] = l * S + u * E + d * A + f * te, i[9] = l * C + u * D + d * ee + f * N, i[13] = l * w + u * O + d * j + f * ne, i[2] = p * x + m * T + h * k + g * M, i[6] = p * S + m * E + h * A + g * te, i[10] = p * C + m * D + h * ee + g * N, i[14] = p * w + m * O + h * j + g * ne, i[3] = _ * x + v * T + y * k + b * M, i[7] = _ * S + v * E + y * A + b * te, i[11] = _ * C + v * D + y * ee + b * N, i[15] = _ * w + v * O + y * j + b * ne, this;
	}
	multiplyScalar(e) {
		let t = this.elements;
		return t[0] *= e, t[4] *= e, t[8] *= e, t[12] *= e, t[1] *= e, t[5] *= e, t[9] *= e, t[13] *= e, t[2] *= e, t[6] *= e, t[10] *= e, t[14] *= e, t[3] *= e, t[7] *= e, t[11] *= e, t[15] *= e, this;
	}
	determinant() {
		let e = this.elements, t = e[0], n = e[4], r = e[8], i = e[12], a = e[1], o = e[5], s = e[9], c = e[13], l = e[2], u = e[6], d = e[10], f = e[14], p = e[3], m = e[7], h = e[11], g = e[15], _ = s * f - c * d, v = o * f - c * u, y = o * d - s * u, b = a * f - c * l, x = a * d - s * l, S = a * u - o * l;
		return t * (m * _ - h * v + g * y) - n * (p * _ - h * b + g * x) + r * (p * v - m * b + g * S) - i * (p * y - m * x + h * S);
	}
	determinantAffine() {
		let e = this.elements, t = e[0], n = e[4], r = e[8], i = e[1], a = e[5], o = e[9], s = e[2], c = e[6], l = e[10];
		return t * (a * l - o * c) - n * (i * l - o * s) + r * (i * c - a * s);
	}
	transpose() {
		let e = this.elements, t;
		return t = e[1], e[1] = e[4], e[4] = t, t = e[2], e[2] = e[8], e[8] = t, t = e[6], e[6] = e[9], e[9] = t, t = e[3], e[3] = e[12], e[12] = t, t = e[7], e[7] = e[13], e[13] = t, t = e[11], e[11] = e[14], e[14] = t, this;
	}
	setPosition(e, t, n) {
		let r = this.elements;
		return e.isVector3 ? (r[12] = e.x, r[13] = e.y, r[14] = e.z) : (r[12] = e, r[13] = t, r[14] = n), this;
	}
	invert() {
		let e = this.elements, t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8], u = e[9], d = e[10], f = e[11], p = e[12], m = e[13], h = e[14], g = e[15], _ = t * o - n * a, v = t * s - r * a, y = t * c - i * a, b = n * s - r * o, x = n * c - i * o, S = r * c - i * s, C = l * m - u * p, w = l * h - d * p, T = l * g - f * p, E = u * h - d * m, D = u * g - f * m, O = d * g - f * h, k = _ * O - v * D + y * E + b * T - x * w + S * C;
		if (k === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
		let A = 1 / k;
		return e[0] = (o * O - s * D + c * E) * A, e[1] = (r * D - n * O - i * E) * A, e[2] = (m * S - h * x + g * b) * A, e[3] = (d * x - u * S - f * b) * A, e[4] = (s * T - a * O - c * w) * A, e[5] = (t * O - r * T + i * w) * A, e[6] = (h * y - p * S - g * v) * A, e[7] = (l * S - d * y + f * v) * A, e[8] = (a * D - o * T + c * C) * A, e[9] = (n * T - t * D - i * C) * A, e[10] = (p * x - m * y + g * _) * A, e[11] = (u * y - l * x - f * _) * A, e[12] = (o * w - a * E - s * C) * A, e[13] = (t * E - n * w + r * C) * A, e[14] = (m * v - p * b - h * _) * A, e[15] = (l * b - u * v + d * _) * A, this;
	}
	scale(e) {
		let t = this.elements, n = e.x, r = e.y, i = e.z;
		return t[0] *= n, t[4] *= r, t[8] *= i, t[1] *= n, t[5] *= r, t[9] *= i, t[2] *= n, t[6] *= r, t[10] *= i, t[3] *= n, t[7] *= r, t[11] *= i, this;
	}
	getMaxScaleOnAxis() {
		let e = this.elements, t = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], n = e[4] * e[4] + e[5] * e[5] + e[6] * e[6], r = e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
		return Math.sqrt(Math.max(t, n, r));
	}
	makeTranslation(e, t, n) {
		return e.isVector3 ? this.set(1, 0, 0, e.x, 0, 1, 0, e.y, 0, 0, 1, e.z, 0, 0, 0, 1) : this.set(1, 0, 0, e, 0, 1, 0, t, 0, 0, 1, n, 0, 0, 0, 1), this;
	}
	makeRotationX(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(1, 0, 0, 0, 0, t, -n, 0, 0, n, t, 0, 0, 0, 0, 1), this;
	}
	makeRotationY(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(t, 0, n, 0, 0, 1, 0, 0, -n, 0, t, 0, 0, 0, 0, 1), this;
	}
	makeRotationZ(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(t, -n, 0, 0, n, t, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
	}
	makeRotationAxis(e, t) {
		let n = Math.cos(t), r = Math.sin(t), i = 1 - n, a = e.x, o = e.y, s = e.z, c = i * a, l = i * o;
		return this.set(c * a + n, c * o - r * s, c * s + r * o, 0, c * o + r * s, l * o + n, l * s - r * a, 0, c * s - r * o, l * s + r * a, i * s * s + n, 0, 0, 0, 0, 1), this;
	}
	makeScale(e, t, n) {
		return this.set(e, 0, 0, 0, 0, t, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this;
	}
	makeShear(e, t, n, r, i, a) {
		return this.set(1, n, i, 0, e, 1, a, 0, t, r, 1, 0, 0, 0, 0, 1), this;
	}
	compose(e, t, n) {
		let r = this.elements, i = t._x, a = t._y, o = t._z, s = t._w, c = i + i, l = a + a, u = o + o, d = i * c, f = i * l, p = i * u, m = a * l, h = a * u, g = o * u, _ = s * c, v = s * l, y = s * u, b = n.x, x = n.y, S = n.z;
		return r[0] = (1 - (m + g)) * b, r[1] = (f + y) * b, r[2] = (p - v) * b, r[3] = 0, r[4] = (f - y) * x, r[5] = (1 - (d + g)) * x, r[6] = (h + _) * x, r[7] = 0, r[8] = (p + v) * S, r[9] = (h - _) * S, r[10] = (1 - (d + m)) * S, r[11] = 0, r[12] = e.x, r[13] = e.y, r[14] = e.z, r[15] = 1, this;
	}
	decompose(e, t, n) {
		let r = this.elements;
		e.x = r[12], e.y = r[13], e.z = r[14];
		let i = this.determinantAffine();
		if (i === 0) return n.set(1, 1, 1), t.identity(), this;
		let a = Ei.set(r[0], r[1], r[2]).length(), o = Ei.set(r[4], r[5], r[6]).length(), s = Ei.set(r[8], r[9], r[10]).length();
		i < 0 && (a = -a), Di.copy(this);
		let c = 1 / a, l = 1 / o, u = 1 / s;
		return Di.elements[0] *= c, Di.elements[1] *= c, Di.elements[2] *= c, Di.elements[4] *= l, Di.elements[5] *= l, Di.elements[6] *= l, Di.elements[8] *= u, Di.elements[9] *= u, Di.elements[10] *= u, t.setFromRotationMatrix(Di), n.x = a, n.y = o, n.z = s, this;
	}
	makePerspective(e, t, n, r, i, a, o = vr, s = !1) {
		let c = this.elements, l = 2 * i / (t - e), u = 2 * i / (n - r), d = (t + e) / (t - e), f = (n + r) / (n - r), p, m;
		if (s) p = i / (a - i), m = a * i / (a - i);
		else if (o === 2e3) p = -(a + i) / (a - i), m = -2 * a * i / (a - i);
		else if (o === 2001) p = -a / (a - i), m = -a * i / (a - i);
		else throw Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + o);
		return c[0] = l, c[4] = 0, c[8] = d, c[12] = 0, c[1] = 0, c[5] = u, c[9] = f, c[13] = 0, c[2] = 0, c[6] = 0, c[10] = p, c[14] = m, c[3] = 0, c[7] = 0, c[11] = -1, c[15] = 0, this;
	}
	makeOrthographic(e, t, n, r, i, a, o = vr, s = !1) {
		let c = this.elements, l = 2 / (t - e), u = 2 / (n - r), d = -(t + e) / (t - e), f = -(n + r) / (n - r), p, m;
		if (s) p = 1 / (a - i), m = a / (a - i);
		else if (o === 2e3) p = -2 / (a - i), m = -(a + i) / (a - i);
		else if (o === 2001) p = -1 / (a - i), m = -i / (a - i);
		else throw Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + o);
		return c[0] = l, c[4] = 0, c[8] = 0, c[12] = d, c[1] = 0, c[5] = u, c[9] = 0, c[13] = f, c[2] = 0, c[6] = 0, c[10] = p, c[14] = m, c[3] = 0, c[7] = 0, c[11] = 0, c[15] = 1, this;
	}
	equals(e) {
		let t = this.elements, n = e.elements;
		for (let e = 0; e < 16; e++) if (t[e] !== n[e]) return !1;
		return !0;
	}
	fromArray(e, t = 0) {
		for (let n = 0; n < 16; n++) this.elements[n] = e[n + t];
		return this;
	}
	toArray(e = [], t = 0) {
		let n = this.elements;
		return e[t] = n[0], e[t + 1] = n[1], e[t + 2] = n[2], e[t + 3] = n[3], e[t + 4] = n[4], e[t + 5] = n[5], e[t + 6] = n[6], e[t + 7] = n[7], e[t + 8] = n[8], e[t + 9] = n[9], e[t + 10] = n[10], e[t + 11] = n[11], e[t + 12] = n[12], e[t + 13] = n[13], e[t + 14] = n[14], e[t + 15] = n[15], e;
	}
}, Ei = /*@__PURE__*/ new W(), Di = /*@__PURE__*/ new G(), Oi = /*@__PURE__*/ new W(0, 0, 0), ki = /*@__PURE__*/ new W(1, 1, 1), Ai = /*@__PURE__*/ new W(), ji = /*@__PURE__*/ new W(), Mi = /*@__PURE__*/ new W(), Ni = /*@__PURE__*/ new G(), Pi = /*@__PURE__*/ new ni(), Fi = class e {
	constructor(t = 0, n = 0, r = 0, i = e.DEFAULT_ORDER) {
		this.isEuler = !0, this._x = t, this._y = n, this._z = r, this._order = i;
	}
	get x() {
		return this._x;
	}
	set x(e) {
		this._x = e, this._onChangeCallback();
	}
	get y() {
		return this._y;
	}
	set y(e) {
		this._y = e, this._onChangeCallback();
	}
	get z() {
		return this._z;
	}
	set z(e) {
		this._z = e, this._onChangeCallback();
	}
	get order() {
		return this._order;
	}
	set order(e) {
		this._order = e, this._onChangeCallback();
	}
	set(e, t, n, r = this._order) {
		return this._x = e, this._y = t, this._z = n, this._order = r, this._onChangeCallback(), this;
	}
	clone() {
		return new this.constructor(this._x, this._y, this._z, this._order);
	}
	copy(e) {
		return this._x = e._x, this._y = e._y, this._z = e._z, this._order = e._order, this._onChangeCallback(), this;
	}
	setFromRotationMatrix(e, t = this._order, n = !0) {
		let r = e.elements, i = r[0], a = r[4], o = r[8], s = r[1], c = r[5], l = r[9], u = r[2], d = r[6], f = r[10];
		switch (t) {
			case "XYZ":
				this._y = Math.asin(V(o, -1, 1)), Math.abs(o) < .9999999 ? (this._x = Math.atan2(-l, f), this._z = Math.atan2(-a, i)) : (this._x = Math.atan2(d, c), this._z = 0);
				break;
			case "YXZ":
				this._x = Math.asin(-V(l, -1, 1)), Math.abs(l) < .9999999 ? (this._y = Math.atan2(o, f), this._z = Math.atan2(s, c)) : (this._y = Math.atan2(-u, i), this._z = 0);
				break;
			case "ZXY":
				this._x = Math.asin(V(d, -1, 1)), Math.abs(d) < .9999999 ? (this._y = Math.atan2(-u, f), this._z = Math.atan2(-a, c)) : (this._y = 0, this._z = Math.atan2(s, i));
				break;
			case "ZYX":
				this._y = Math.asin(-V(u, -1, 1)), Math.abs(u) < .9999999 ? (this._x = Math.atan2(d, f), this._z = Math.atan2(s, i)) : (this._x = 0, this._z = Math.atan2(-a, c));
				break;
			case "YZX":
				this._z = Math.asin(V(s, -1, 1)), Math.abs(s) < .9999999 ? (this._x = Math.atan2(-l, c), this._y = Math.atan2(-u, i)) : (this._x = 0, this._y = Math.atan2(o, f));
				break;
			case "XZY":
				this._z = Math.asin(-V(a, -1, 1)), Math.abs(a) < .9999999 ? (this._x = Math.atan2(d, c), this._y = Math.atan2(o, i)) : (this._x = Math.atan2(-l, f), this._y = 0);
				break;
			default: z("Euler: .setFromRotationMatrix() encountered an unknown order: " + t);
		}
		return this._order = t, n === !0 && this._onChangeCallback(), this;
	}
	setFromQuaternion(e, t, n) {
		return Ni.makeRotationFromQuaternion(e), this.setFromRotationMatrix(Ni, t, n);
	}
	setFromVector3(e, t = this._order) {
		return this.set(e.x, e.y, e.z, t);
	}
	reorder(e) {
		return Pi.setFromEuler(this), this.setFromQuaternion(Pi, e);
	}
	equals(e) {
		return e._x === this._x && e._y === this._y && e._z === this._z && e._order === this._order;
	}
	fromArray(e) {
		return this._x = e[0], this._y = e[1], this._z = e[2], e[3] !== void 0 && (this._order = e[3]), this._onChangeCallback(), this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this._x, e[t + 1] = this._y, e[t + 2] = this._z, e[t + 3] = this._order, e;
	}
	_onChange(e) {
		return this._onChangeCallback = e, this;
	}
	_onChangeCallback() {}
	*[Symbol.iterator]() {
		yield this._x, yield this._y, yield this._z, yield this._order;
	}
};
Fi.DEFAULT_ORDER = "XYZ";
var Ii = class {
	constructor() {
		this.mask = 1;
	}
	set(e) {
		this.mask = 1 << e >>> 0;
	}
	enable(e) {
		this.mask |= 1 << e;
	}
	enableAll() {
		this.mask = -1;
	}
	toggle(e) {
		this.mask ^= 1 << e;
	}
	disable(e) {
		this.mask &= ~(1 << e);
	}
	disableAll() {
		this.mask = 0;
	}
	test(e) {
		return (this.mask & e.mask) !== 0;
	}
	isEnabled(e) {
		return !!(this.mask & 1 << e);
	}
}, Li = 0, Ri = /*@__PURE__*/ new W(), zi = /*@__PURE__*/ new ni(), Bi = /*@__PURE__*/ new G(), Vi = /*@__PURE__*/ new W(), Hi = /*@__PURE__*/ new W(), Ui = /*@__PURE__*/ new W(), Wi = /*@__PURE__*/ new ni(), Gi = /*@__PURE__*/ new W(1, 0, 0), Ki = /*@__PURE__*/ new W(0, 1, 0), qi = /*@__PURE__*/ new W(0, 0, 1), Ji = { type: "added" }, Yi = { type: "removed" }, Xi = {
	type: "childadded",
	child: null
}, Zi = {
	type: "childremoved",
	child: null
}, K = class e extends kr {
	constructor() {
		super(), this.isObject3D = !0, Object.defineProperty(this, "id", { value: Li++ }), this.uuid = Pr(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = e.DEFAULT_UP.clone();
		let t = new W(), n = new Fi(), r = new ni(), i = new W(1, 1, 1);
		function a() {
			r.setFromEuler(n, !1);
		}
		function o() {
			n.setFromQuaternion(r, void 0, !1);
		}
		n._onChange(a), r._onChange(o), Object.defineProperties(this, {
			position: {
				configurable: !0,
				enumerable: !0,
				value: t
			},
			rotation: {
				configurable: !0,
				enumerable: !0,
				value: n
			},
			quaternion: {
				configurable: !0,
				enumerable: !0,
				value: r
			},
			scale: {
				configurable: !0,
				enumerable: !0,
				value: i
			},
			modelViewMatrix: { value: new G() },
			normalMatrix: { value: new ai() }
		}), this.matrix = new G(), this.matrixWorld = new G(), this.matrixAutoUpdate = e.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, this.layers = new Ii(), this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.static = !1, this.userData = {}, this.pivot = null;
	}
	onBeforeShadow() {}
	onAfterShadow() {}
	onBeforeRender() {}
	onAfterRender() {}
	applyMatrix4(e) {
		this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(e), this.matrix.decompose(this.position, this.quaternion, this.scale), this.pivot !== null && this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot);
	}
	applyQuaternion(e) {
		return this.quaternion.premultiply(e), this;
	}
	setRotationFromAxisAngle(e, t) {
		this.quaternion.setFromAxisAngle(e, t);
	}
	setRotationFromEuler(e) {
		this.quaternion.setFromEuler(e, !0);
	}
	setRotationFromMatrix(e) {
		this.quaternion.setFromRotationMatrix(e);
	}
	setRotationFromQuaternion(e) {
		this.quaternion.copy(e);
	}
	rotateOnAxis(e, t) {
		return zi.setFromAxisAngle(e, t), this.quaternion.multiply(zi), this;
	}
	rotateOnWorldAxis(e, t) {
		return zi.setFromAxisAngle(e, t), this.quaternion.premultiply(zi), this;
	}
	rotateX(e) {
		return this.rotateOnAxis(Gi, e);
	}
	rotateY(e) {
		return this.rotateOnAxis(Ki, e);
	}
	rotateZ(e) {
		return this.rotateOnAxis(qi, e);
	}
	translateOnAxis(e, t) {
		return Ri.copy(e).applyQuaternion(this.quaternion), this.position.add(Ri.multiplyScalar(t)), this;
	}
	translateX(e) {
		return this.translateOnAxis(Gi, e);
	}
	translateY(e) {
		return this.translateOnAxis(Ki, e);
	}
	translateZ(e) {
		return this.translateOnAxis(qi, e);
	}
	localToWorld(e) {
		return this.updateWorldMatrix(!0, !1), e.applyMatrix4(this.matrixWorld);
	}
	worldToLocal(e) {
		return this.updateWorldMatrix(!0, !1), e.applyMatrix4(Bi.copy(this.matrixWorld).invert());
	}
	lookAt(e, t, n) {
		e.isVector3 ? Vi.copy(e) : Vi.set(e, t, n);
		let r = this.parent;
		this.updateWorldMatrix(!0, !1), Hi.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? Bi.lookAt(Hi, Vi, this.up) : Bi.lookAt(Vi, Hi, this.up), this.quaternion.setFromRotationMatrix(Bi), r && (Bi.extractRotation(r.matrixWorld), zi.setFromRotationMatrix(Bi), this.quaternion.premultiply(zi.invert()));
	}
	add(e) {
		if (arguments.length > 1) {
			for (let e = 0; e < arguments.length; e++) this.add(arguments[e]);
			return this;
		}
		return e === this ? (B("Object3D.add: object can't be added as a child of itself.", e), this) : (e && e.isObject3D ? (e.removeFromParent(), e.parent = this, this.children.push(e), e.dispatchEvent(Ji), Xi.child = e, this.dispatchEvent(Xi), Xi.child = null) : B("Object3D.add: object not an instance of THREE.Object3D.", e), this);
	}
	remove(e) {
		if (arguments.length > 1) {
			for (let e = 0; e < arguments.length; e++) this.remove(arguments[e]);
			return this;
		}
		let t = this.children.indexOf(e);
		return t !== -1 && (e.parent = null, this.children.splice(t, 1), e.dispatchEvent(Yi), Zi.child = e, this.dispatchEvent(Zi), Zi.child = null), this;
	}
	removeFromParent() {
		let e = this.parent;
		return e !== null && e.remove(this), this;
	}
	clear() {
		return this.remove(...this.children);
	}
	attach(e) {
		return this.updateWorldMatrix(!0, !1), Bi.copy(this.matrixWorld).invert(), e.parent !== null && (e.parent.updateWorldMatrix(!0, !1), Bi.multiply(e.parent.matrixWorld)), e.applyMatrix4(Bi), e.removeFromParent(), e.parent = this, this.children.push(e), e.updateWorldMatrix(!1, !0), e.dispatchEvent(Ji), Xi.child = e, this.dispatchEvent(Xi), Xi.child = null, this;
	}
	getObjectById(e) {
		return this.getObjectByProperty("id", e);
	}
	getObjectByName(e) {
		return this.getObjectByProperty("name", e);
	}
	getObjectByProperty(e, t) {
		if (this[e] === t) return this;
		for (let n = 0, r = this.children.length; n < r; n++) {
			let r = this.children[n].getObjectByProperty(e, t);
			if (r !== void 0) return r;
		}
	}
	getObjectsByProperty(e, t, n = []) {
		this[e] === t && n.push(this);
		let r = this.children;
		for (let i = 0, a = r.length; i < a; i++) r[i].getObjectsByProperty(e, t, n);
		return n;
	}
	getWorldPosition(e) {
		return this.updateWorldMatrix(!0, !1), e.setFromMatrixPosition(this.matrixWorld);
	}
	getWorldQuaternion(e) {
		return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Hi, e, Ui), e;
	}
	getWorldScale(e) {
		return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Hi, Wi, e), e;
	}
	getWorldDirection(e) {
		this.updateWorldMatrix(!0, !1);
		let t = this.matrixWorld.elements;
		return e.set(t[8], t[9], t[10]).normalize();
	}
	raycast() {}
	intersectsFrustum() {
		return !0;
	}
	traverse(e) {
		e(this);
		let t = this.children;
		for (let n = 0, r = t.length; n < r; n++) t[n].traverse(e);
	}
	traverseVisible(e) {
		if (this.visible === !1) return;
		e(this);
		let t = this.children;
		for (let n = 0, r = t.length; n < r; n++) t[n].traverseVisible(e);
	}
	traverseAncestors(e) {
		let t = this.parent;
		t !== null && (e(t), t.traverseAncestors(e));
	}
	updateMatrix() {
		this.matrix.compose(this.position, this.quaternion, this.scale);
		let e = this.pivot;
		if (e !== null) {
			let t = e.x, n = e.y, r = e.z, i = this.matrix.elements;
			i[12] += t - i[0] * t - i[4] * n - i[8] * r, i[13] += n - i[1] * t - i[5] * n - i[9] * r, i[14] += r - i[2] * t - i[6] * n - i[10] * r;
		}
		this.matrixWorldNeedsUpdate = !0;
	}
	updateMatrixWorld(e) {
		this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || e) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, e = !0);
		let t = this.children;
		for (let n = 0, r = t.length; n < r; n++) t[n].updateMatrixWorld(e);
	}
	updateWorldMatrix(e, t, n = !1) {
		let r = this.parent;
		if (e === !0 && r !== null && r.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || n) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, n = !0), t === !0) {
			let e = this.children;
			for (let t = 0, r = e.length; t < r; t++) e[t].updateWorldMatrix(!1, !0, n);
		}
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string", n = {};
		t && (e = {
			geometries: {},
			materials: {},
			textures: {},
			images: {},
			shapes: {},
			skeletons: {},
			animations: {},
			nodes: {}
		}, n.metadata = {
			version: 4.7,
			type: "Object",
			generator: "Object3D.toJSON"
		});
		let r = {};
		r.uuid = this.uuid, r.type = this.type, r.name = this.name, r.castShadow = this.castShadow, r.receiveShadow = this.receiveShadow, r.visible = this.visible, r.frustumCulled = this.frustumCulled, r.renderOrder = this.renderOrder, r.static = this.static, r.matrixAutoUpdate = this.matrixAutoUpdate, Object.keys(this.userData).length > 0 && (r.userData = this.userData), r.layers = this.layers.mask, r.matrix = this.matrix.toArray(), r.up = this.up.toArray(), this.pivot !== null && (r.pivot = this.pivot.toArray()), this.morphTargetDictionary !== void 0 && (r.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)), this.morphTargetInfluences !== void 0 && (r.morphTargetInfluences = this.morphTargetInfluences.slice()), this.isInstancedMesh && (r.type = "InstancedMesh", r.count = this.count, r.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (r.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (r.type = "BatchedMesh", r.perObjectFrustumCulled = this.perObjectFrustumCulled, r.sortObjects = this.sortObjects, r.drawRanges = this._drawRanges, r.reservedRanges = this._reservedRanges, r.geometryInfo = this._geometryInfo.map((e) => ({
			...e,
			boundingBox: e.boundingBox ? e.boundingBox.toJSON() : void 0,
			boundingSphere: e.boundingSphere ? e.boundingSphere.toJSON() : void 0
		})), r.instanceInfo = this._instanceInfo.map((e) => ({ ...e })), r.availableInstanceIds = this._availableInstanceIds.slice(), r.availableGeometryIds = this._availableGeometryIds.slice(), r.nextIndexStart = this._nextIndexStart, r.nextVertexStart = this._nextVertexStart, r.geometryCount = this._geometryCount, r.maxInstanceCount = this._maxInstanceCount, r.maxVertexCount = this._maxVertexCount, r.maxIndexCount = this._maxIndexCount, r.geometryInitialized = this._geometryInitialized, r.matricesTexture = this._matricesTexture.toJSON(e), r.indirectTexture = this._indirectTexture.toJSON(e), this._colorsTexture !== null && (r.colorsTexture = this._colorsTexture.toJSON(e)), this.boundingSphere !== null && (r.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (r.boundingBox = this.boundingBox.toJSON()));
		function i(t, n) {
			return t[n.uuid] === void 0 && (t[n.uuid] = n.toJSON(e)), n.uuid;
		}
		if (this.isScene) this.background && (this.background.isColor ? r.background = this.background.toJSON() : this.background.isTexture && (r.background = this.background.toJSON(e).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== !0 && (r.environment = this.environment.toJSON(e).uuid);
		else if (this.isMesh || this.isLine || this.isPoints) {
			r.geometry = i(e.geometries, this.geometry);
			let t = this.geometry.parameters;
			if (t !== void 0 && t.shapes !== void 0) {
				let n = t.shapes;
				if (Array.isArray(n)) for (let t = 0, r = n.length; t < r; t++) {
					let r = n[t];
					i(e.shapes, r);
				}
				else i(e.shapes, n);
			}
		}
		if (this.isSkinnedMesh && (r.bindMode = this.bindMode, r.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (i(e.skeletons, this.skeleton), r.skeleton = this.skeleton.uuid)), this.material !== void 0) {
			if (Array.isArray(this.material)) {
				let t = [];
				for (let n = 0, r = this.material.length; n < r; n++) t.push(i(e.materials, this.material[n]));
				r.material = t;
			} else r.material = i(e.materials, this.material);
		}
		if (this.children.length > 0) {
			r.children = [];
			for (let t = 0; t < this.children.length; t++) r.children.push(this.children[t].toJSON(e).object);
		}
		if (this.animations.length > 0) {
			r.animations = [];
			for (let t = 0; t < this.animations.length; t++) {
				let n = this.animations[t];
				r.animations.push(i(e.animations, n));
			}
		}
		if (t) {
			let t = a(e.geometries), r = a(e.materials), i = a(e.textures), o = a(e.images), s = a(e.shapes), c = a(e.skeletons), l = a(e.animations), u = a(e.nodes);
			t.length > 0 && (n.geometries = t), r.length > 0 && (n.materials = r), i.length > 0 && (n.textures = i), o.length > 0 && (n.images = o), s.length > 0 && (n.shapes = s), c.length > 0 && (n.skeletons = c), l.length > 0 && (n.animations = l), u.length > 0 && (n.nodes = u);
		}
		return n.object = r, n;
		function a(e) {
			let t = [];
			for (let n in e) {
				let r = e[n];
				delete r.metadata, t.push(r);
			}
			return t;
		}
	}
	clone(e) {
		return new this.constructor().copy(this, e);
	}
	copy(e, t = !0) {
		if (this.name = e.name, this.up.copy(e.up), this.position.copy(e.position), this.rotation.order = e.rotation.order, this.quaternion.copy(e.quaternion), this.scale.copy(e.scale), this.pivot = e.pivot === null ? null : e.pivot.clone(), this.matrix.copy(e.matrix), this.matrixWorld.copy(e.matrixWorld), this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrixWorldAutoUpdate = e.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = e.matrixWorldNeedsUpdate, this.layers.mask = e.layers.mask, this.visible = e.visible, this.castShadow = e.castShadow, this.receiveShadow = e.receiveShadow, this.frustumCulled = e.frustumCulled, this.renderOrder = e.renderOrder, this.static = e.static, this.animations = e.animations.slice(), this.userData = JSON.parse(JSON.stringify(e.userData)), t === !0) for (let t = 0; t < e.children.length; t++) {
			let n = e.children[t];
			this.add(n.clone());
		}
		return this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
};
K.DEFAULT_UP = /*@__PURE__*/ new W(0, 1, 0), K.DEFAULT_MATRIX_AUTO_UPDATE = !0, K.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
var Qi = class extends K {
	constructor() {
		super(), this.isGroup = !0, this.type = "Group";
	}
}, $i = { type: "move" }, ea = class {
	constructor() {
		this._targetRay = null, this._grip = null, this._hand = null;
	}
	getHandSpace() {
		return this._hand === null && (this._hand = new Qi(), this._hand.matrixAutoUpdate = !1, this._hand.visible = !1, this._hand.joints = {}, this._hand.inputState = { pinching: !1 }), this._hand;
	}
	getTargetRaySpace() {
		return this._targetRay === null && (this._targetRay = new Qi(), this._targetRay.matrixAutoUpdate = !1, this._targetRay.visible = !1, this._targetRay.hasLinearVelocity = !1, this._targetRay.linearVelocity = new W(), this._targetRay.hasAngularVelocity = !1, this._targetRay.angularVelocity = new W()), this._targetRay;
	}
	getGripSpace() {
		return this._grip === null && (this._grip = new Qi(), this._grip.matrixAutoUpdate = !1, this._grip.visible = !1, this._grip.hasLinearVelocity = !1, this._grip.linearVelocity = new W(), this._grip.hasAngularVelocity = !1, this._grip.angularVelocity = new W(), this._grip.eventsEnabled = !1), this._grip;
	}
	dispatchEvent(e) {
		return this._targetRay !== null && this._targetRay.dispatchEvent(e), this._grip !== null && this._grip.dispatchEvent(e), this._hand !== null && this._hand.dispatchEvent(e), this;
	}
	connect(e) {
		if (e && e.hand) {
			let t = this._hand;
			if (t) for (let n of e.hand.values()) this._getHandJoint(t, n);
		}
		return this.dispatchEvent({
			type: "connected",
			data: e
		}), this;
	}
	disconnect(e) {
		return this.dispatchEvent({
			type: "disconnected",
			data: e
		}), this._targetRay !== null && (this._targetRay.visible = !1), this._grip !== null && (this._grip.visible = !1), this._hand !== null && (this._hand.visible = !1), this;
	}
	update(e, t, n) {
		let r = null, i = null, a = null, o = this._targetRay, s = this._grip, c = this._hand;
		if (e && t.session.visibilityState !== "visible-blurred") {
			if (c && e.hand) {
				a = !0;
				for (let r of e.hand.values()) {
					let e = t.getJointPose(r, n), i = this._getHandJoint(c, r);
					e !== null && (i.matrix.fromArray(e.transform.matrix), i.matrix.decompose(i.position, i.quaternion, i.scale), i.matrixWorldNeedsUpdate = !0, i.jointRadius = e.radius), i.visible = e !== null;
				}
				let r = c.joints["index-finger-tip"], i = c.joints["thumb-tip"], o = r.position.distanceTo(i.position);
				c.inputState.pinching && o > .025 ? (c.inputState.pinching = !1, this.dispatchEvent({
					type: "pinchend",
					handedness: e.handedness,
					target: this
				})) : !c.inputState.pinching && o <= .015 && (c.inputState.pinching = !0, this.dispatchEvent({
					type: "pinchstart",
					handedness: e.handedness,
					target: this
				}));
			} else s !== null && e.gripSpace && (i = t.getPose(e.gripSpace, n), i !== null && (s.matrix.fromArray(i.transform.matrix), s.matrix.decompose(s.position, s.quaternion, s.scale), s.matrixWorldNeedsUpdate = !0, i.linearVelocity ? (s.hasLinearVelocity = !0, s.linearVelocity.copy(i.linearVelocity)) : s.hasLinearVelocity = !1, i.angularVelocity ? (s.hasAngularVelocity = !0, s.angularVelocity.copy(i.angularVelocity)) : s.hasAngularVelocity = !1, s.eventsEnabled && s.dispatchEvent({
				type: "gripUpdated",
				data: e,
				target: this
			})));
			o !== null && (r = t.getPose(e.targetRaySpace, n), r === null && i !== null && (r = i), r !== null && (o.matrix.fromArray(r.transform.matrix), o.matrix.decompose(o.position, o.quaternion, o.scale), o.matrixWorldNeedsUpdate = !0, r.linearVelocity ? (o.hasLinearVelocity = !0, o.linearVelocity.copy(r.linearVelocity)) : o.hasLinearVelocity = !1, r.angularVelocity ? (o.hasAngularVelocity = !0, o.angularVelocity.copy(r.angularVelocity)) : o.hasAngularVelocity = !1, this.dispatchEvent($i)));
		}
		return o !== null && (o.visible = r !== null), s !== null && (s.visible = i !== null), c !== null && (c.visible = a !== null), this;
	}
	_getHandJoint(e, t) {
		if (e.joints[t.jointName] === void 0) {
			let n = new Qi();
			n.matrixAutoUpdate = !1, n.visible = !1, e.joints[t.jointName] = n, e.add(n);
		}
		return e.joints[t.jointName];
	}
}, ta = {
	aliceblue: 15792383,
	antiquewhite: 16444375,
	aqua: 65535,
	aquamarine: 8388564,
	azure: 15794175,
	beige: 16119260,
	bisque: 16770244,
	black: 0,
	blanchedalmond: 16772045,
	blue: 255,
	blueviolet: 9055202,
	brown: 10824234,
	burlywood: 14596231,
	cadetblue: 6266528,
	chartreuse: 8388352,
	chocolate: 13789470,
	coral: 16744272,
	cornflowerblue: 6591981,
	cornsilk: 16775388,
	crimson: 14423100,
	cyan: 65535,
	darkblue: 139,
	darkcyan: 35723,
	darkgoldenrod: 12092939,
	darkgray: 11119017,
	darkgreen: 25600,
	darkgrey: 11119017,
	darkkhaki: 12433259,
	darkmagenta: 9109643,
	darkolivegreen: 5597999,
	darkorange: 16747520,
	darkorchid: 10040012,
	darkred: 9109504,
	darksalmon: 15308410,
	darkseagreen: 9419919,
	darkslateblue: 4734347,
	darkslategray: 3100495,
	darkslategrey: 3100495,
	darkturquoise: 52945,
	darkviolet: 9699539,
	deeppink: 16716947,
	deepskyblue: 49151,
	dimgray: 6908265,
	dimgrey: 6908265,
	dodgerblue: 2003199,
	firebrick: 11674146,
	floralwhite: 16775920,
	forestgreen: 2263842,
	fuchsia: 16711935,
	gainsboro: 14474460,
	ghostwhite: 16316671,
	gold: 16766720,
	goldenrod: 14329120,
	gray: 8421504,
	green: 32768,
	greenyellow: 11403055,
	grey: 8421504,
	honeydew: 15794160,
	hotpink: 16738740,
	indianred: 13458524,
	indigo: 4915330,
	ivory: 16777200,
	khaki: 15787660,
	lavender: 15132410,
	lavenderblush: 16773365,
	lawngreen: 8190976,
	lemonchiffon: 16775885,
	lightblue: 11393254,
	lightcoral: 15761536,
	lightcyan: 14745599,
	lightgoldenrodyellow: 16448210,
	lightgray: 13882323,
	lightgreen: 9498256,
	lightgrey: 13882323,
	lightpink: 16758465,
	lightsalmon: 16752762,
	lightseagreen: 2142890,
	lightskyblue: 8900346,
	lightslategray: 7833753,
	lightslategrey: 7833753,
	lightsteelblue: 11584734,
	lightyellow: 16777184,
	lime: 65280,
	limegreen: 3329330,
	linen: 16445670,
	magenta: 16711935,
	maroon: 8388608,
	mediumaquamarine: 6737322,
	mediumblue: 205,
	mediumorchid: 12211667,
	mediumpurple: 9662683,
	mediumseagreen: 3978097,
	mediumslateblue: 8087790,
	mediumspringgreen: 64154,
	mediumturquoise: 4772300,
	mediumvioletred: 13047173,
	midnightblue: 1644912,
	mintcream: 16121850,
	mistyrose: 16770273,
	moccasin: 16770229,
	navajowhite: 16768685,
	navy: 128,
	oldlace: 16643558,
	olive: 8421376,
	olivedrab: 7048739,
	orange: 16753920,
	orangered: 16729344,
	orchid: 14315734,
	palegoldenrod: 15657130,
	palegreen: 10025880,
	paleturquoise: 11529966,
	palevioletred: 14381203,
	papayawhip: 16773077,
	peachpuff: 16767673,
	peru: 13468991,
	pink: 16761035,
	plum: 14524637,
	powderblue: 11591910,
	purple: 8388736,
	rebeccapurple: 6697881,
	red: 16711680,
	rosybrown: 12357519,
	royalblue: 4286945,
	saddlebrown: 9127187,
	salmon: 16416882,
	sandybrown: 16032864,
	seagreen: 3050327,
	seashell: 16774638,
	sienna: 10506797,
	silver: 12632256,
	skyblue: 8900331,
	slateblue: 6970061,
	slategray: 7372944,
	slategrey: 7372944,
	snow: 16775930,
	springgreen: 65407,
	steelblue: 4620980,
	tan: 13808780,
	teal: 32896,
	thistle: 14204888,
	tomato: 16737095,
	turquoise: 4251856,
	violet: 15631086,
	wheat: 16113331,
	white: 16777215,
	whitesmoke: 16119285,
	yellow: 16776960,
	yellowgreen: 10145074
}, na = {
	h: 0,
	s: 0,
	l: 0
}, ra = {
	h: 0,
	s: 0,
	l: 0
};
function ia(e, t, n) {
	return n < 0 && (n += 1), n > 1 && --n, n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * 6 * (2 / 3 - n) : e;
}
var q = class {
	constructor(e, t, n) {
		return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(e, t, n);
	}
	set(e, t, n) {
		if (t === void 0 && n === void 0) {
			let t = e;
			t && t.isColor ? this.copy(t) : typeof t == "number" ? this.setHex(t) : typeof t == "string" && this.setStyle(t);
		} else this.setRGB(e, t, n);
		return this;
	}
	setScalar(e) {
		return this.r = e, this.g = e, this.b = e, this;
	}
	setHex(e, t = ur) {
		return e = Math.floor(e), this.r = (e >> 16 & 255) / 255, this.g = (e >> 8 & 255) / 255, this.b = (e & 255) / 255, ui.colorSpaceToWorking(this, t), this;
	}
	setRGB(e, t, n, r = ui.workingColorSpace) {
		return this.r = e, this.g = t, this.b = n, ui.colorSpaceToWorking(this, r), this;
	}
	setHSL(e, t, n, r = ui.workingColorSpace) {
		if (e = Fr(e, 1), t = V(t, 0, 1), n = V(n, 0, 1), t === 0) this.r = this.g = this.b = n;
		else {
			let r = n <= .5 ? n * (1 + t) : n + t - n * t, i = 2 * n - r;
			this.r = ia(i, r, e + 1 / 3), this.g = ia(i, r, e), this.b = ia(i, r, e - 1 / 3);
		}
		return ui.colorSpaceToWorking(this, r), this;
	}
	setStyle(e, t = ur) {
		function n(t) {
			t !== void 0 && parseFloat(t) < 1 && z("Color: Alpha component of " + e + " will be ignored.");
		}
		let r;
		if (r = /^(\w+)\(([^\)]*)\)/.exec(e)) {
			let i, a = r[1], o = r[2];
			switch (a) {
				case "rgb":
				case "rgba":
					if (i = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)) return n(i[4]), this.setRGB(Math.min(255, parseInt(i[1], 10)) / 255, Math.min(255, parseInt(i[2], 10)) / 255, Math.min(255, parseInt(i[3], 10)) / 255, t);
					if (i = /^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)) return n(i[4]), this.setRGB(Math.min(100, parseFloat(i[1])) / 100, Math.min(100, parseFloat(i[2])) / 100, Math.min(100, parseFloat(i[3])) / 100, t);
					break;
				case "hsl":
				case "hsla":
					if (i = /^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)) return n(i[4]), this.setHSL(parseFloat(i[1]) / 360, parseFloat(i[2]) / 100, parseFloat(i[3]) / 100, t);
					break;
				default: z("Color: Unknown color model " + e);
			}
		} else if (r = /^\#([A-Fa-f\d]+)$/.exec(e)) {
			let n = r[1], i = n.length;
			if (i === 3) return this.setRGB(parseInt(n.charAt(0), 16) / 15, parseInt(n.charAt(1), 16) / 15, parseInt(n.charAt(2), 16) / 15, t);
			if (i === 6) return this.setHex(parseInt(n, 16), t);
			z("Color: Invalid hex color " + e);
		} else if (e && e.length > 0) return this.setColorName(e, t);
		return this;
	}
	setColorName(e, t = ur) {
		let n = ta[e.toLowerCase()];
		return n === void 0 ? z("Color: Unknown color " + e) : this.setHex(n, t), this;
	}
	clone() {
		return new this.constructor(this.r, this.g, this.b);
	}
	copy(e) {
		return this.r = e.r, this.g = e.g, this.b = e.b, this;
	}
	copySRGBToLinear(e) {
		return this.r = di(e.r), this.g = di(e.g), this.b = di(e.b), this;
	}
	copyLinearToSRGB(e) {
		return this.r = fi(e.r), this.g = fi(e.g), this.b = fi(e.b), this;
	}
	convertSRGBToLinear() {
		return this.copySRGBToLinear(this), this;
	}
	convertLinearToSRGB() {
		return this.copyLinearToSRGB(this), this;
	}
	getHex(e = ur) {
		return ui.workingToColorSpace(aa.copy(this), e), Math.round(V(aa.r * 255, 0, 255)) * 65536 + Math.round(V(aa.g * 255, 0, 255)) * 256 + Math.round(V(aa.b * 255, 0, 255));
	}
	getHexString(e = ur) {
		return ("000000" + this.getHex(e).toString(16)).slice(-6);
	}
	getHSL(e, t = ui.workingColorSpace) {
		ui.workingToColorSpace(aa.copy(this), t);
		let n = aa.r, r = aa.g, i = aa.b, a = Math.max(n, r, i), o = Math.min(n, r, i), s, c, l = (o + a) / 2;
		if (o === a) s = 0, c = 0;
		else {
			let e = a - o;
			switch (c = l <= .5 ? e / (a + o) : e / (2 - a - o), a) {
				case n:
					s = (r - i) / e + (r < i ? 6 : 0);
					break;
				case r:
					s = (i - n) / e + 2;
					break;
				case i: s = (n - r) / e + 4;
			}
			s /= 6;
		}
		return e.h = s, e.s = c, e.l = l, e;
	}
	getRGB(e, t = ui.workingColorSpace) {
		return ui.workingToColorSpace(aa.copy(this), t), e.r = aa.r, e.g = aa.g, e.b = aa.b, e;
	}
	getStyle(e = ur) {
		ui.workingToColorSpace(aa.copy(this), e);
		let t = aa.r, n = aa.g, r = aa.b;
		return e === "srgb" ? `rgb(${Math.round(t * 255)},${Math.round(n * 255)},${Math.round(r * 255)})` : `color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`;
	}
	offsetHSL(e, t, n) {
		return this.getHSL(na), this.setHSL(na.h + e, na.s + t, na.l + n);
	}
	add(e) {
		return this.r += e.r, this.g += e.g, this.b += e.b, this;
	}
	addColors(e, t) {
		return this.r = e.r + t.r, this.g = e.g + t.g, this.b = e.b + t.b, this;
	}
	addScalar(e) {
		return this.r += e, this.g += e, this.b += e, this;
	}
	sub(e) {
		return this.r = Math.max(0, this.r - e.r), this.g = Math.max(0, this.g - e.g), this.b = Math.max(0, this.b - e.b), this;
	}
	multiply(e) {
		return this.r *= e.r, this.g *= e.g, this.b *= e.b, this;
	}
	multiplyScalar(e) {
		return this.r *= e, this.g *= e, this.b *= e, this;
	}
	lerp(e, t) {
		return this.r += (e.r - this.r) * t, this.g += (e.g - this.g) * t, this.b += (e.b - this.b) * t, this;
	}
	lerpColors(e, t, n) {
		return this.r = e.r + (t.r - e.r) * n, this.g = e.g + (t.g - e.g) * n, this.b = e.b + (t.b - e.b) * n, this;
	}
	lerpHSL(e, t) {
		this.getHSL(na), e.getHSL(ra);
		let n = Rr(na.h, ra.h, t), r = Rr(na.s, ra.s, t), i = Rr(na.l, ra.l, t);
		return this.setHSL(n, r, i), this;
	}
	setFromVector3(e) {
		return this.r = e.x, this.g = e.y, this.b = e.z, this;
	}
	applyMatrix3(e) {
		let t = this.r, n = this.g, r = this.b, i = e.elements;
		return this.r = i[0] * t + i[3] * n + i[6] * r, this.g = i[1] * t + i[4] * n + i[7] * r, this.b = i[2] * t + i[5] * n + i[8] * r, this;
	}
	equals(e) {
		return e.r === this.r && e.g === this.g && e.b === this.b;
	}
	fromArray(e, t = 0) {
		return this.r = e[t], this.g = e[t + 1], this.b = e[t + 2], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.r, e[t + 1] = this.g, e[t + 2] = this.b, e;
	}
	fromBufferAttribute(e, t) {
		return this.r = e.getX(t), this.g = e.getY(t), this.b = e.getZ(t), this;
	}
	toJSON() {
		return this.getHex();
	}
	*[Symbol.iterator]() {
		yield this.r, yield this.g, yield this.b;
	}
}, aa = /*@__PURE__*/ new q();
q.NAMES = ta;
var oa = class e {
	constructor(e, t = 1, n = 1e3) {
		this.isFog = !0, this.name = "", this.color = new q(e), this.near = t, this.far = n;
	}
	clone() {
		return new e(this.color, this.near, this.far);
	}
	toJSON() {
		return {
			type: "Fog",
			name: this.name,
			color: this.color.getHex(),
			near: this.near,
			far: this.far
		};
	}
}, sa = class extends K {
	constructor() {
		super(), this.isScene = !0, this.type = "Scene", this.background = null, this.environment = null, this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new Fi(), this.environmentIntensity = 1, this.environmentRotation = new Fi(), this.overrideMaterial = null, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
	}
	copy(e, t) {
		return super.copy(e, t), this.background = e.background === null ? null : e.background.clone(), this.environment = e.environment === null ? null : e.environment.clone(), this.fog = e.fog === null ? null : e.fog.clone(), this.backgroundBlurriness = e.backgroundBlurriness, this.backgroundIntensity = e.backgroundIntensity, this.backgroundRotation.copy(e.backgroundRotation), this.environmentIntensity = e.environmentIntensity, this.environmentRotation.copy(e.environmentRotation), this.overrideMaterial = e.overrideMaterial === null ? null : e.overrideMaterial.clone(), this.matrixAutoUpdate = e.matrixAutoUpdate, this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return this.fog !== null && (t.object.fog = this.fog.toJSON()), t.object.backgroundBlurriness = this.backgroundBlurriness, t.object.backgroundIntensity = this.backgroundIntensity, t.object.backgroundRotation = this.backgroundRotation.toArray(), t.object.environmentIntensity = this.environmentIntensity, t.object.environmentRotation = this.environmentRotation.toArray(), t;
	}
}, ca = /*@__PURE__*/ new W(), la = /*@__PURE__*/ new W(), ua = /*@__PURE__*/ new W(), da = /*@__PURE__*/ new W(), fa = /*@__PURE__*/ new W(), pa = /*@__PURE__*/ new W(), ma = /*@__PURE__*/ new W(), ha = /*@__PURE__*/ new W(), ga = /*@__PURE__*/ new W(), _a = /*@__PURE__*/ new W(), va = /*@__PURE__*/ new xi(), ya = /*@__PURE__*/ new xi(), ba = /*@__PURE__*/ new xi(), xa = class e {
	constructor(e = new W(), t = new W(), n = new W()) {
		this.a = e, this.b = t, this.c = n;
	}
	static getNormal(e, t, n, r) {
		r.subVectors(n, t), ca.subVectors(e, t), r.cross(ca);
		let i = r.lengthSq();
		return i > 0 ? r.multiplyScalar(1 / Math.sqrt(i)) : r.set(0, 0, 0);
	}
	static getBarycoord(e, t, n, r, i) {
		ca.subVectors(r, t), la.subVectors(n, t), ua.subVectors(e, t);
		let a = ca.dot(ca), o = ca.dot(la), s = ca.dot(ua), c = la.dot(la), l = la.dot(ua), u = a * c - o * o;
		if (u === 0) return i.set(0, 0, 0), null;
		let d = 1 / u, f = (c * s - o * l) * d, p = (a * l - o * s) * d;
		return i.set(1 - f - p, p, f);
	}
	static containsPoint(e, t, n, r) {
		return this.getBarycoord(e, t, n, r, da) !== null && da.x >= 0 && da.y >= 0 && da.x + da.y <= 1;
	}
	static getInterpolation(e, t, n, r, i, a, o, s) {
		return this.getBarycoord(e, t, n, r, da) === null ? (s.x = 0, s.y = 0, "z" in s && (s.z = 0), "w" in s && (s.w = 0), null) : (s.setScalar(0), s.addScaledVector(i, da.x), s.addScaledVector(a, da.y), s.addScaledVector(o, da.z), s);
	}
	static getInterpolatedAttribute(e, t, n, r, i, a) {
		return va.setScalar(0), ya.setScalar(0), ba.setScalar(0), va.fromBufferAttribute(e, t), ya.fromBufferAttribute(e, n), ba.fromBufferAttribute(e, r), a.setScalar(0), a.addScaledVector(va, i.x), a.addScaledVector(ya, i.y), a.addScaledVector(ba, i.z), a;
	}
	static isFrontFacing(e, t, n, r) {
		return ca.subVectors(n, t), la.subVectors(e, t), ca.cross(la).dot(r) < 0;
	}
	set(e, t, n) {
		return this.a.copy(e), this.b.copy(t), this.c.copy(n), this;
	}
	setFromPointsAndIndices(e, t, n, r) {
		return this.a.copy(e[t]), this.b.copy(e[n]), this.c.copy(e[r]), this;
	}
	setFromAttributeAndIndices(e, t, n, r) {
		return this.a.fromBufferAttribute(e, t), this.b.fromBufferAttribute(e, n), this.c.fromBufferAttribute(e, r), this;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.a.copy(e.a), this.b.copy(e.b), this.c.copy(e.c), this;
	}
	getArea() {
		return ca.subVectors(this.c, this.b), la.subVectors(this.a, this.b), ca.cross(la).length() * .5;
	}
	getMidpoint(e) {
		return e.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
	}
	getNormal(t) {
		return e.getNormal(this.a, this.b, this.c, t);
	}
	getPlane(e) {
		return e.setFromCoplanarPoints(this.a, this.b, this.c);
	}
	getBarycoord(t, n) {
		return e.getBarycoord(t, this.a, this.b, this.c, n);
	}
	getInterpolation(t, n, r, i, a) {
		return e.getInterpolation(t, this.a, this.b, this.c, n, r, i, a);
	}
	containsPoint(t) {
		return e.containsPoint(t, this.a, this.b, this.c);
	}
	isFrontFacing(t) {
		return e.isFrontFacing(this.a, this.b, this.c, t);
	}
	intersectsBox(e) {
		return e.intersectsTriangle(this);
	}
	closestPointToPoint(e, t) {
		let n = this.a, r = this.b, i = this.c, a, o;
		fa.subVectors(r, n), pa.subVectors(i, n), ha.subVectors(e, n);
		let s = fa.dot(ha), c = pa.dot(ha);
		if (s <= 0 && c <= 0) return t.copy(n);
		ga.subVectors(e, r);
		let l = fa.dot(ga), u = pa.dot(ga);
		if (l >= 0 && u <= l) return t.copy(r);
		let d = s * u - l * c;
		if (d <= 0 && s >= 0 && l <= 0 && s - l > 0) return a = s / (s - l), t.copy(n).addScaledVector(fa, a);
		_a.subVectors(e, i);
		let f = fa.dot(_a), p = pa.dot(_a);
		if (p >= 0 && f <= p) return t.copy(i);
		let m = f * c - s * p;
		if (m <= 0 && c >= 0 && p <= 0) return o = c / (c - p), t.copy(n).addScaledVector(pa, o);
		let h = l * p - f * u;
		if (h <= 0 && u - l >= 0 && f - p >= 0) return ma.subVectors(i, r), o = (u - l) / (u - l + (f - p)), t.copy(r).addScaledVector(ma, o);
		let g = 1 / (h + m + d);
		return a = m * g, o = d * g, t.copy(n).addScaledVector(fa, a).addScaledVector(pa, o);
	}
	equals(e) {
		return e.a.equals(this.a) && e.b.equals(this.b) && e.c.equals(this.c);
	}
}, Sa = class {
	constructor(e = new W(Infinity, Infinity, Infinity), t = new W(-Infinity, -Infinity, -Infinity)) {
		this.isBox3 = !0, this.min = e, this.max = t;
	}
	set(e, t) {
		return this.min.copy(e), this.max.copy(t), this;
	}
	setFromArray(e) {
		this.makeEmpty();
		for (let t = 0, n = e.length; t < n; t += 3) this.expandByPoint(wa.fromArray(e, t));
		return this;
	}
	setFromBufferAttribute(e) {
		this.makeEmpty();
		for (let t = 0, n = e.count; t < n; t++) this.expandByPoint(wa.fromBufferAttribute(e, t));
		return this;
	}
	setFromPoints(e) {
		this.makeEmpty();
		for (let t = 0, n = e.length; t < n; t++) this.expandByPoint(e[t]);
		return this;
	}
	setFromCenterAndSize(e, t) {
		let n = wa.copy(t).multiplyScalar(.5);
		return this.min.copy(e).sub(n), this.max.copy(e).add(n), this;
	}
	setFromObject(e, t = !1) {
		return this.makeEmpty(), this.expandByObject(e, t);
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.min.copy(e.min), this.max.copy(e.max), this;
	}
	makeEmpty() {
		return this.min.x = this.min.y = this.min.z = Infinity, this.max.x = this.max.y = this.max.z = -Infinity, this;
	}
	isEmpty() {
		return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
	}
	getCenter(e) {
		return this.isEmpty() ? e.set(0, 0, 0) : e.addVectors(this.min, this.max).multiplyScalar(.5);
	}
	getSize(e) {
		return this.isEmpty() ? e.set(0, 0, 0) : e.subVectors(this.max, this.min);
	}
	expandByPoint(e) {
		return this.min.min(e), this.max.max(e), this;
	}
	expandByVector(e) {
		return this.min.sub(e), this.max.add(e), this;
	}
	expandByScalar(e) {
		return this.min.addScalar(-e), this.max.addScalar(e), this;
	}
	expandByObject(e, t = !1) {
		e.updateWorldMatrix(!1, !1);
		let n = e.geometry;
		if (n !== void 0) {
			let r = n.getAttribute("position");
			if (t === !0 && r !== void 0 && e.isInstancedMesh !== !0 && e.isBatchedMesh !== !0) for (let t = 0, n = r.count; t < n; t++) e.isMesh === !0 ? e.getVertexPosition(t, wa) : wa.fromBufferAttribute(r, t), wa.applyMatrix4(e.matrixWorld), this.expandByPoint(wa);
			else e.boundingBox === void 0 ? (n.boundingBox === null && n.computeBoundingBox(), Ta.copy(n.boundingBox)) : (e.boundingBox === null && e.computeBoundingBox(), Ta.copy(e.boundingBox)), Ta.applyMatrix4(e.matrixWorld), this.union(Ta);
		}
		let r = e.children;
		for (let e = 0, n = r.length; e < n; e++) this.expandByObject(r[e], t);
		return this;
	}
	containsPoint(e) {
		return e.x >= this.min.x && e.x <= this.max.x && e.y >= this.min.y && e.y <= this.max.y && e.z >= this.min.z && e.z <= this.max.z;
	}
	containsBox(e) {
		return this.min.x <= e.min.x && e.max.x <= this.max.x && this.min.y <= e.min.y && e.max.y <= this.max.y && this.min.z <= e.min.z && e.max.z <= this.max.z;
	}
	getParameter(e, t) {
		return t.set((e.x - this.min.x) / (this.max.x - this.min.x), (e.y - this.min.y) / (this.max.y - this.min.y), (e.z - this.min.z) / (this.max.z - this.min.z));
	}
	intersectsBox(e) {
		return e.max.x >= this.min.x && e.min.x <= this.max.x && e.max.y >= this.min.y && e.min.y <= this.max.y && e.max.z >= this.min.z && e.min.z <= this.max.z;
	}
	intersectsSphere(e) {
		return this.clampPoint(e.center, wa), wa.distanceToSquared(e.center) <= e.radius * e.radius;
	}
	intersectsPlane(e) {
		let t, n;
		return e.normal.x > 0 ? (t = e.normal.x * this.min.x, n = e.normal.x * this.max.x) : (t = e.normal.x * this.max.x, n = e.normal.x * this.min.x), e.normal.y > 0 ? (t += e.normal.y * this.min.y, n += e.normal.y * this.max.y) : (t += e.normal.y * this.max.y, n += e.normal.y * this.min.y), e.normal.z > 0 ? (t += e.normal.z * this.min.z, n += e.normal.z * this.max.z) : (t += e.normal.z * this.max.z, n += e.normal.z * this.min.z), t <= -e.constant && n >= -e.constant;
	}
	intersectsTriangle(e) {
		if (this.isEmpty()) return !1;
		this.getCenter(Ma), Na.subVectors(this.max, Ma), Ea.subVectors(e.a, Ma), Da.subVectors(e.b, Ma), Oa.subVectors(e.c, Ma), ka.subVectors(Da, Ea), Aa.subVectors(Oa, Da), ja.subVectors(Ea, Oa);
		let t = [
			0,
			-ka.z,
			ka.y,
			0,
			-Aa.z,
			Aa.y,
			0,
			-ja.z,
			ja.y,
			ka.z,
			0,
			-ka.x,
			Aa.z,
			0,
			-Aa.x,
			ja.z,
			0,
			-ja.x,
			-ka.y,
			ka.x,
			0,
			-Aa.y,
			Aa.x,
			0,
			-ja.y,
			ja.x,
			0
		];
		return !Ia(t, Ea, Da, Oa, Na) || (t = [
			1,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			1
		], !Ia(t, Ea, Da, Oa, Na)) ? !1 : (Pa.crossVectors(ka, Aa), t = [
			Pa.x,
			Pa.y,
			Pa.z
		], Ia(t, Ea, Da, Oa, Na));
	}
	clampPoint(e, t) {
		return t.copy(e).clamp(this.min, this.max);
	}
	distanceToPoint(e) {
		return this.clampPoint(e, wa).distanceTo(e);
	}
	getBoundingSphere(e) {
		return this.isEmpty() ? e.makeEmpty() : (this.getCenter(e.center), e.radius = this.getSize(wa).length() * .5), e;
	}
	intersect(e) {
		return this.min.max(e.min), this.max.min(e.max), this.isEmpty() && this.makeEmpty(), this;
	}
	union(e) {
		return this.min.min(e.min), this.max.max(e.max), this;
	}
	applyMatrix4(e) {
		return this.isEmpty() || (Ca[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(e), Ca[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(e), Ca[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(e), Ca[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(e), Ca[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(e), Ca[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(e), Ca[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(e), Ca[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(e), this.setFromPoints(Ca)), this;
	}
	translate(e) {
		return this.min.add(e), this.max.add(e), this;
	}
	equals(e) {
		return e.min.equals(this.min) && e.max.equals(this.max);
	}
	toJSON() {
		return {
			min: this.min.toArray(),
			max: this.max.toArray()
		};
	}
	fromJSON(e) {
		return this.min.fromArray(e.min), this.max.fromArray(e.max), this;
	}
}, Ca = [
	/*@__PURE__*/ new W(),
	/*@__PURE__*/ new W(),
	/*@__PURE__*/ new W(),
	/*@__PURE__*/ new W(),
	/*@__PURE__*/ new W(),
	/*@__PURE__*/ new W(),
	/*@__PURE__*/ new W(),
	/*@__PURE__*/ new W()
], wa = /*@__PURE__*/ new W(), Ta = /*@__PURE__*/ new Sa(), Ea = /*@__PURE__*/ new W(), Da = /*@__PURE__*/ new W(), Oa = /*@__PURE__*/ new W(), ka = /*@__PURE__*/ new W(), Aa = /*@__PURE__*/ new W(), ja = /*@__PURE__*/ new W(), Ma = /*@__PURE__*/ new W(), Na = /*@__PURE__*/ new W(), Pa = /*@__PURE__*/ new W(), Fa = /*@__PURE__*/ new W();
function Ia(e, t, n, r, i) {
	for (let a = 0, o = e.length - 3; a <= o; a += 3) {
		Fa.fromArray(e, a);
		let o = i.x * Math.abs(Fa.x) + i.y * Math.abs(Fa.y) + i.z * Math.abs(Fa.z), s = t.dot(Fa), c = n.dot(Fa), l = r.dot(Fa);
		if (Math.max(-Math.max(s, c, l), Math.min(s, c, l)) > o) return !1;
	}
	return !0;
}
var J = /*@__PURE__*/ new W(), La = /*@__PURE__*/ new U(), Ra = 0, za = class extends kr {
	constructor(e, t, n = !1) {
		if (super(), Array.isArray(e)) throw TypeError("THREE.BufferAttribute: array should be a Typed Array.");
		this.isBufferAttribute = !0, Object.defineProperty(this, "id", { value: Ra++ }), this.name = "", this.array = e, this.itemSize = t, this.count = e === void 0 ? 0 : e.length / t, this.normalized = n, this.usage = hr, this.updateRanges = [], this.gpuType = nn, this.version = 0, this._normalizationScale = e === void 0 ? void 0 : $r(e);
	}
	onUploadCallback() {}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
	setUsage(e) {
		return this.usage = e, this;
	}
	addUpdateRange(e, t) {
		this.updateRanges.push({
			start: e,
			count: t
		});
	}
	clearUpdateRanges() {
		this.updateRanges.length = 0;
	}
	copy(e) {
		return this.name = e.name, this.array = new e.array.constructor(e.array), this.itemSize = e.itemSize, this.count = e.count, this.normalized = e.normalized, this.usage = e.usage, this.gpuType = e.gpuType, this._normalizationScale = e._normalizationScale, this;
	}
	copyAt(e, t, n) {
		e *= this.itemSize, n *= t.itemSize;
		for (let r = 0, i = this.itemSize; r < i; r++) this.array[e + r] = t.array[n + r];
		return this;
	}
	copyArray(e) {
		return this.array.set(e), this;
	}
	applyMatrix3(e) {
		if (this.itemSize === 2) for (let t = 0, n = this.count; t < n; t++) La.fromBufferAttribute(this, t), La.applyMatrix3(e), this.setXY(t, La.x, La.y);
		else if (this.itemSize === 3) for (let t = 0, n = this.count; t < n; t++) J.fromBufferAttribute(this, t), J.applyMatrix3(e), this.setXYZ(t, J.x, J.y, J.z);
		return this;
	}
	applyMatrix4(e) {
		for (let t = 0, n = this.count; t < n; t++) J.fromBufferAttribute(this, t), J.applyMatrix4(e), this.setXYZ(t, J.x, J.y, J.z);
		return this;
	}
	applyNormalMatrix(e) {
		for (let t = 0, n = this.count; t < n; t++) J.fromBufferAttribute(this, t), J.applyNormalMatrix(e), this.setXYZ(t, J.x, J.y, J.z);
		return this;
	}
	transformDirection(e) {
		for (let t = 0, n = this.count; t < n; t++) J.fromBufferAttribute(this, t), J.transformDirection(e), this.setXYZ(t, J.x, J.y, J.z);
		return this;
	}
	set(e, t = 0) {
		return this.array.set(e, t), this;
	}
	getComponent(e, t) {
		let n = this.array[e * this.itemSize + t];
		return this.normalized && (n = this._denormalize(n)), n;
	}
	setComponent(e, t, n) {
		return this.normalized && (n = this._normalize(n)), this.array[e * this.itemSize + t] = n, this;
	}
	getX(e) {
		let t = this.array[e * this.itemSize];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setX(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize] = t, this;
	}
	getY(e) {
		let t = this.array[e * this.itemSize + 1];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setY(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize + 1] = t, this;
	}
	getZ(e) {
		let t = this.array[e * this.itemSize + 2];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setZ(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize + 2] = t, this;
	}
	getW(e) {
		let t = this.array[e * this.itemSize + 3];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setW(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize + 3] = t, this;
	}
	setXY(e, t, n) {
		return e *= this.itemSize, this.normalized && (t = this._normalize(t), n = this._normalize(n)), this.array[e + 0] = t, this.array[e + 1] = n, this;
	}
	setXYZ(e, t, n, r) {
		return e *= this.itemSize, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r)), this.array[e + 0] = t, this.array[e + 1] = n, this.array[e + 2] = r, this;
	}
	setXYZW(e, t, n, r, i) {
		return e *= this.itemSize, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r), i = this._normalize(i)), this.array[e + 0] = t, this.array[e + 1] = n, this.array[e + 2] = r, this.array[e + 3] = i, this;
	}
	onUpload(e) {
		return this.onUploadCallback = e, this;
	}
	clone() {
		return new this.constructor(this.array, this.itemSize).copy(this);
	}
	toJSON() {
		let e = {
			itemSize: this.itemSize,
			type: this.array.constructor.name,
			array: Array.from(this.array),
			normalized: this.normalized
		};
		return e.name = this.name, e.usage = this.usage, e.gpuType = this.gpuType, e;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
	_denormalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? ei(e, this.array) : Math.max(e / t, -1);
	}
	_normalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? ti(e, this.array) : Math.round(e * t);
	}
}, Ba = class extends za {
	constructor(e, t, n) {
		super(new Uint16Array(e), t, n);
	}
}, Va = class extends za {
	constructor(e, t, n) {
		super(new Uint32Array(e), t, n);
	}
}, Y = class extends za {
	constructor(e, t, n) {
		super(new Float32Array(e), t, n);
	}
}, Ha = /*@__PURE__*/ new Sa(), Ua = /*@__PURE__*/ new W(), Wa = /*@__PURE__*/ new W(), Ga = class {
	constructor(e = new W(), t = -1) {
		this.isSphere = !0, this.center = e, this.radius = t;
	}
	set(e, t) {
		return this.center.copy(e), this.radius = t, this;
	}
	setFromPoints(e, t) {
		let n = this.center;
		t === void 0 ? Ha.setFromPoints(e).getCenter(n) : n.copy(t);
		let r = 0;
		for (let t = 0, i = e.length; t < i; t++) r = Math.max(r, n.distanceToSquared(e[t]));
		return this.radius = Math.sqrt(r), this;
	}
	copy(e) {
		return this.center.copy(e.center), this.radius = e.radius, this;
	}
	isEmpty() {
		return this.radius < 0;
	}
	makeEmpty() {
		return this.center.set(0, 0, 0), this.radius = -1, this;
	}
	containsPoint(e) {
		return e.distanceToSquared(this.center) <= this.radius * this.radius;
	}
	distanceToPoint(e) {
		return e.distanceTo(this.center) - this.radius;
	}
	intersectsSphere(e) {
		let t = this.radius + e.radius;
		return e.center.distanceToSquared(this.center) <= t * t;
	}
	intersectsBox(e) {
		return e.intersectsSphere(this);
	}
	intersectsPlane(e) {
		return Math.abs(e.distanceToPoint(this.center)) <= this.radius;
	}
	clampPoint(e, t) {
		let n = this.center.distanceToSquared(e);
		return t.copy(e), n > this.radius * this.radius && (t.sub(this.center).normalize(), t.multiplyScalar(this.radius).add(this.center)), t;
	}
	getBoundingBox(e) {
		return this.isEmpty() ? (e.makeEmpty(), e) : (e.set(this.center, this.center), e.expandByScalar(this.radius), e);
	}
	applyMatrix4(e) {
		return this.center.applyMatrix4(e), this.radius *= e.getMaxScaleOnAxis(), this;
	}
	translate(e) {
		return this.center.add(e), this;
	}
	expandByPoint(e) {
		if (this.isEmpty()) return this.center.copy(e), this.radius = 0, this;
		Ua.subVectors(e, this.center);
		let t = Ua.lengthSq();
		if (t > this.radius * this.radius) {
			let e = Math.sqrt(t), n = (e - this.radius) * .5;
			this.center.addScaledVector(Ua, n / e), this.radius += n;
		}
		return this;
	}
	union(e) {
		return e.isEmpty() ? this : this.isEmpty() ? (this.copy(e), this) : (this.center.equals(e.center) === !0 ? this.radius = Math.max(this.radius, e.radius) : (Wa.subVectors(e.center, this.center).setLength(e.radius), this.expandByPoint(Ua.copy(e.center).add(Wa)), this.expandByPoint(Ua.copy(e.center).sub(Wa))), this);
	}
	equals(e) {
		return e.center.equals(this.center) && e.radius === this.radius;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	toJSON() {
		return {
			radius: this.radius,
			center: this.center.toArray()
		};
	}
	fromJSON(e) {
		return this.radius = e.radius, this.center.fromArray(e.center), this;
	}
}, Ka = 0, qa = /*@__PURE__*/ new G(), Ja = /*@__PURE__*/ new K(), Ya = /*@__PURE__*/ new W(), Xa = /*@__PURE__*/ new Sa(), Za = /*@__PURE__*/ new Sa(), X = /*@__PURE__*/ new W(), Z = class e extends kr {
	constructor() {
		super(), this.isBufferGeometry = !0, Object.defineProperty(this, "id", { value: Ka++ }), this.uuid = Pr(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.indirectOffset = 0, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = !1, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = {
			start: 0,
			count: Infinity
		}, this.userData = {}, this._transformed = !1;
	}
	getIndex() {
		return this.index;
	}
	setIndex(e) {
		return this.index = Array.isArray(e) ? new (yr(e) ? Va : Ba)(e, 1) : e, this;
	}
	setIndirect(e, t = 0) {
		return this.indirect = e, this.indirectOffset = t, this;
	}
	getIndirect() {
		return this.indirect;
	}
	getAttribute(e) {
		return this.attributes[e];
	}
	setAttribute(e, t) {
		return this.attributes[e] = t, this;
	}
	deleteAttribute(e) {
		return delete this.attributes[e], this;
	}
	hasAttribute(e) {
		return this.attributes[e] !== void 0;
	}
	addGroup(e, t, n = 0) {
		this.groups.push({
			start: e,
			count: t,
			materialIndex: n
		});
	}
	clearGroups() {
		this.groups = [];
	}
	setDrawRange(e, t) {
		this.drawRange.start = e, this.drawRange.count = t;
	}
	applyMatrix4(e) {
		let t = this.attributes.position;
		t !== void 0 && (t.applyMatrix4(e), t.needsUpdate = !0);
		let n = this.attributes.normal;
		if (n !== void 0) {
			let t = new ai().getNormalMatrix(e);
			n.applyNormalMatrix(t), n.needsUpdate = !0;
		}
		let r = this.attributes.tangent;
		return r !== void 0 && (r.transformDirection(e), r.needsUpdate = !0), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this._transformed = !0, this;
	}
	applyQuaternion(e) {
		return qa.makeRotationFromQuaternion(e), this.applyMatrix4(qa), this;
	}
	rotateX(e) {
		return qa.makeRotationX(e), this.applyMatrix4(qa), this;
	}
	rotateY(e) {
		return qa.makeRotationY(e), this.applyMatrix4(qa), this;
	}
	rotateZ(e) {
		return qa.makeRotationZ(e), this.applyMatrix4(qa), this;
	}
	translate(e, t, n) {
		return qa.makeTranslation(e, t, n), this.applyMatrix4(qa), this;
	}
	scale(e, t, n) {
		return qa.makeScale(e, t, n), this.applyMatrix4(qa), this;
	}
	lookAt(e) {
		return Ja.lookAt(e), Ja.updateMatrix(), this.applyMatrix4(Ja.matrix), this;
	}
	center() {
		return this.computeBoundingBox(), this.boundingBox.getCenter(Ya).negate(), this.translate(Ya.x, Ya.y, Ya.z), this;
	}
	setFromPoints(e) {
		let t = this.getAttribute("position");
		if (t === void 0) {
			let t = [];
			for (let n = 0, r = e.length; n < r; n++) {
				let r = e[n];
				t.push(r.x, r.y, r.z || 0);
			}
			this.setAttribute("position", new Y(t, 3));
		} else {
			let n = Math.min(e.length, t.count);
			for (let r = 0; r < n; r++) {
				let n = e[r];
				t.setXYZ(r, n.x, n.y, n.z || 0);
			}
			e.length > t.count && z("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), t.needsUpdate = !0;
		}
		return this;
	}
	computeBoundingBox() {
		this.boundingBox === null && (this.boundingBox = new Sa());
		let e = this.attributes.position, t = this.morphAttributes.position;
		if (e && e.isGLBufferAttribute) B("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(new W(-Infinity, -Infinity, -Infinity), new W(Infinity, Infinity, Infinity));
		else {
			if (e !== void 0) {
				if (this.boundingBox.setFromBufferAttribute(e), t) for (let e = 0, n = t.length; e < n; e++) {
					let n = t[e];
					Xa.setFromBufferAttribute(n), this.morphTargetsRelative ? (X.addVectors(this.boundingBox.min, Xa.min), this.boundingBox.expandByPoint(X), X.addVectors(this.boundingBox.max, Xa.max), this.boundingBox.expandByPoint(X)) : (this.boundingBox.expandByPoint(Xa.min), this.boundingBox.expandByPoint(Xa.max));
				}
			} else this.boundingBox.makeEmpty();
			(isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && B("BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The \"position\" attribute is likely to have NaN values.", this);
		}
	}
	computeBoundingSphere() {
		this.boundingSphere === null && (this.boundingSphere = new Ga());
		let e = this.attributes.position, t = this.morphAttributes.position;
		if (e && e.isGLBufferAttribute) B("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new W(), Infinity);
		else if (e) {
			let n = this.boundingSphere.center;
			if (Xa.setFromBufferAttribute(e), t) for (let e = 0, n = t.length; e < n; e++) {
				let n = t[e];
				Za.setFromBufferAttribute(n), this.morphTargetsRelative ? (X.addVectors(Xa.min, Za.min), Xa.expandByPoint(X), X.addVectors(Xa.max, Za.max), Xa.expandByPoint(X)) : (Xa.expandByPoint(Za.min), Xa.expandByPoint(Za.max));
			}
			Xa.getCenter(n);
			let r = 0;
			for (let t = 0, i = e.count; t < i; t++) X.fromBufferAttribute(e, t), r = Math.max(r, n.distanceToSquared(X));
			if (t) for (let i = 0, a = t.length; i < a; i++) {
				let a = t[i], o = this.morphTargetsRelative;
				for (let t = 0, i = a.count; t < i; t++) X.fromBufferAttribute(a, t), o && (Ya.fromBufferAttribute(e, t), X.add(Ya)), r = Math.max(r, n.distanceToSquared(X));
			}
			this.boundingSphere.radius = Math.sqrt(r), isNaN(this.boundingSphere.radius) && B("BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The \"position\" attribute is likely to have NaN values.", this);
		}
	}
	computeTangents() {
		let e = this.index, t = this.attributes;
		if (e === null || t.position === void 0 || t.normal === void 0 || t.uv === void 0) {
			B("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
			return;
		}
		let n = t.position, r = t.normal, i = t.uv, a = this.getAttribute("tangent");
		(a === void 0 || a.count !== n.count) && (a = new za(new Float32Array(4 * n.count), 4), this.setAttribute("tangent", a));
		let o = [], s = [], c = new Uint8Array(n.count);
		for (let e = 0; e < n.count; e++) o[e] = new W(), s[e] = new W();
		let l = new W(), u = new W(), d = new W(), f = new U(), p = new U(), m = new U(), h = new W(), g = new W();
		function _(e, t, r) {
			c[e] = c[t] = c[r] = 1, l.fromBufferAttribute(n, e), u.fromBufferAttribute(n, t), d.fromBufferAttribute(n, r), f.fromBufferAttribute(i, e), p.fromBufferAttribute(i, t), m.fromBufferAttribute(i, r), u.sub(l), d.sub(l), p.sub(f), m.sub(f);
			let a = 1 / (p.x * m.y - m.x * p.y);
			isFinite(a) && (h.copy(u).multiplyScalar(m.y).addScaledVector(d, -p.y).multiplyScalar(a), g.copy(d).multiplyScalar(p.x).addScaledVector(u, -m.x).multiplyScalar(a), o[e].add(h), o[t].add(h), o[r].add(h), s[e].add(g), s[t].add(g), s[r].add(g));
		}
		let v = this.groups;
		v.length === 0 && (v = [{
			start: 0,
			count: e.count
		}]);
		for (let t = 0, n = v.length; t < n; ++t) {
			let n = v[t], r = n.start, i = n.count;
			for (let t = r, n = r + i; t < n; t += 3) _(e.getX(t + 0), e.getX(t + 1), e.getX(t + 2));
		}
		let y = new W(), b = new W(), x = new W(), S = new W();
		function C(e) {
			x.fromBufferAttribute(r, e), S.copy(x);
			let t = o[e];
			y.copy(t), y.sub(x.multiplyScalar(x.dot(t))).normalize(), b.crossVectors(S, t);
			let n = b.dot(s[e]) < 0 ? -1 : 1;
			a.setXYZW(e, y.x, y.y, y.z, n);
		}
		for (let e = 0, t = n.count; e < t; ++e) c[e] && C(e);
		this._transformed = !0;
	}
	computeVertexNormals() {
		let e = this.index, t = this.getAttribute("position");
		if (t !== void 0) {
			let n = this.getAttribute("normal");
			if (n === void 0 || n.count !== t.count) n = new za(new Float32Array(t.count * 3), 3), this.setAttribute("normal", n);
			else for (let e = 0, t = n.count; e < t; e++) n.setXYZ(e, 0, 0, 0);
			let r = new W(), i = new W(), a = new W(), o = new W(), s = new W(), c = new W(), l = new W(), u = new W();
			if (e) for (let d = 0, f = e.count; d < f; d += 3) {
				let f = e.getX(d + 0), p = e.getX(d + 1), m = e.getX(d + 2);
				r.fromBufferAttribute(t, f), i.fromBufferAttribute(t, p), a.fromBufferAttribute(t, m), l.subVectors(a, i), u.subVectors(r, i), l.cross(u), o.fromBufferAttribute(n, f), s.fromBufferAttribute(n, p), c.fromBufferAttribute(n, m), o.add(l), s.add(l), c.add(l), n.setXYZ(f, o.x, o.y, o.z), n.setXYZ(p, s.x, s.y, s.z), n.setXYZ(m, c.x, c.y, c.z);
			}
			else for (let e = 0, o = t.count; e < o; e += 3) r.fromBufferAttribute(t, e + 0), i.fromBufferAttribute(t, e + 1), a.fromBufferAttribute(t, e + 2), l.subVectors(a, i), u.subVectors(r, i), l.cross(u), n.setXYZ(e + 0, l.x, l.y, l.z), n.setXYZ(e + 1, l.x, l.y, l.z), n.setXYZ(e + 2, l.x, l.y, l.z);
			this.normalizeNormals(), n.needsUpdate = !0;
		}
	}
	normalizeNormals() {
		let e = this.attributes.normal;
		for (let t = 0, n = e.count; t < n; t++) X.fromBufferAttribute(e, t), X.normalize(), e.setXYZ(t, X.x, X.y, X.z);
	}
	toNonIndexed() {
		function t(e, t) {
			let n = e.array, r = e.itemSize, i = e.normalized, a = new n.constructor(t.length * r), o = 0, s = 0;
			for (let i = 0, c = t.length; i < c; i++) {
				o = e.isInterleavedBufferAttribute ? t[i] * e.data.stride + e.offset : t[i] * r;
				for (let e = 0; e < r; e++) a[s++] = n[o++];
			}
			return new za(a, r, i);
		}
		if (this.index === null) return z("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
		let n = new e(), r = this.index.array, i = this.attributes;
		for (let e in i) {
			let a = i[e], o = t(a, r);
			n.setAttribute(e, o);
		}
		let a = this.morphAttributes;
		for (let e in a) {
			let i = [], o = a[e];
			for (let e = 0, n = o.length; e < n; e++) {
				let n = o[e], a = t(n, r);
				i.push(a);
			}
			n.morphAttributes[e] = i;
		}
		n.morphTargetsRelative = this.morphTargetsRelative;
		let o = this.groups;
		for (let e = 0, t = o.length; e < t; e++) {
			let t = o[e];
			n.addGroup(t.start, t.count, t.materialIndex);
		}
		return n;
	}
	toJSON() {
		let e = { metadata: {
			version: 4.7,
			type: "BufferGeometry",
			generator: "BufferGeometry.toJSON"
		} };
		if (e.uuid = this.uuid, e.type = this.parameters !== void 0 && this._transformed === !0 ? "BufferGeometry" : this.type, e.name = this.name, Object.keys(this.userData).length > 0 && (e.userData = this.userData), this.parameters !== void 0 && this._transformed !== !0) {
			let t = this.parameters;
			for (let n in t) t[n] !== void 0 && (e[n] = t[n]);
			return e;
		}
		e.data = { attributes: {} };
		let t = this.index;
		t !== null && (e.data.index = {
			type: t.array.constructor.name,
			array: Array.prototype.slice.call(t.array)
		});
		let n = this.attributes;
		for (let t in n) {
			let r = n[t];
			e.data.attributes[t] = r.toJSON(e.data);
		}
		let r = {}, i = !1;
		for (let t in this.morphAttributes) {
			let n = this.morphAttributes[t], a = [];
			for (let t = 0, r = n.length; t < r; t++) {
				let r = n[t];
				a.push(r.toJSON(e.data));
			}
			a.length > 0 && (r[t] = a, i = !0);
		}
		i && (e.data.morphAttributes = r, e.data.morphTargetsRelative = this.morphTargetsRelative);
		let a = this.groups;
		a.length > 0 && (e.data.groups = JSON.parse(JSON.stringify(a)));
		let o = this.boundingSphere;
		return o !== null && (e.data.boundingSphere = o.toJSON()), e;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
		let t = {};
		this.name = e.name;
		let n = e.index;
		n !== null && this.setIndex(n.clone());
		let r = e.attributes;
		for (let e in r) {
			let n = r[e];
			this.setAttribute(e, n.clone(t));
		}
		let i = e.morphAttributes;
		for (let e in i) {
			let n = [], r = i[e];
			for (let e = 0, i = r.length; e < i; e++) n.push(r[e].clone(t));
			this.morphAttributes[e] = n;
		}
		this.morphTargetsRelative = e.morphTargetsRelative;
		let a = e.groups;
		for (let e = 0, t = a.length; e < t; e++) {
			let t = a[e];
			this.addGroup(t.start, t.count, t.materialIndex);
		}
		let o = e.boundingBox;
		o !== null && (this.boundingBox = o.clone());
		let s = e.boundingSphere;
		return s !== null && (this.boundingSphere = s.clone()), this.drawRange.start = e.drawRange.start, this.drawRange.count = e.drawRange.count, this.userData = e.userData, this._transformed = e._transformed, this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
}, Qa = class {
	constructor(e, t) {
		this.isInterleavedBuffer = !0, this.array = e, this.stride = t, this.count = e === void 0 ? 0 : e.length / t, this.usage = hr, this.updateRanges = [], this.version = 0, this.uuid = Pr();
	}
	onUploadCallback() {}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
	setUsage(e) {
		return this.usage = e, this;
	}
	addUpdateRange(e, t) {
		this.updateRanges.push({
			start: e,
			count: t
		});
	}
	clearUpdateRanges() {
		this.updateRanges.length = 0;
	}
	copy(e) {
		return this.array = new e.array.constructor(e.array), this.count = e.count, this.stride = e.stride, this.usage = e.usage, this;
	}
	copyAt(e, t, n) {
		e *= this.stride, n *= t.stride;
		for (let r = 0, i = this.stride; r < i; r++) this.array[e + r] = t.array[n + r];
		return this;
	}
	set(e, t = 0) {
		return this.array.set(e, t), this;
	}
	clone(e) {
		e.arrayBuffers === void 0 && (e.arrayBuffers = {});
		let t = $a(this.array);
		e.arrayBuffers[t] === void 0 && (e.arrayBuffers[t] = this.array.slice(0).buffer);
		let n = new this.array.constructor(e.arrayBuffers[t]), r = new this.constructor(n, this.stride);
		return r.setUsage(this.usage), r;
	}
	onUpload(e) {
		return this.onUploadCallback = e, this;
	}
	toJSON(e) {
		e.arrayBuffers === void 0 && (e.arrayBuffers = {});
		let t = $a(this.array);
		e.arrayBuffers[t] === void 0 && (e.arrayBuffers[t] = Array.from(new Uint32Array(this.array.slice(0).buffer)));
		let n = {
			uuid: this.uuid,
			buffer: t,
			type: this.array.constructor.name,
			stride: this.stride
		};
		return n.usage = this.usage, n;
	}
};
function $a(e) {
	return e.buffer._uuid === void 0 && (e.buffer._uuid = Pr()), e.byteOffset === 0 && e.byteLength === e.buffer.byteLength ? e.buffer._uuid : e.buffer._uuid + ":" + e.byteOffset + ":" + e.byteLength;
}
var eo = /*@__PURE__*/ new W(), to = class e {
	constructor(e, t, n, r = !1) {
		this.isInterleavedBufferAttribute = !0, this.name = "", this.data = e, this.itemSize = t, this.offset = n, this.normalized = r, this._normalizationScale = e === void 0 ? void 0 : $r(e.array);
	}
	get count() {
		return this.data.count;
	}
	get array() {
		return this.data.array;
	}
	set needsUpdate(e) {
		this.data.needsUpdate = e;
	}
	applyMatrix4(e) {
		for (let t = 0, n = this.data.count; t < n; t++) eo.fromBufferAttribute(this, t), eo.applyMatrix4(e), this.setXYZ(t, eo.x, eo.y, eo.z);
		return this;
	}
	applyNormalMatrix(e) {
		for (let t = 0, n = this.count; t < n; t++) eo.fromBufferAttribute(this, t), eo.applyNormalMatrix(e), this.setXYZ(t, eo.x, eo.y, eo.z);
		return this;
	}
	transformDirection(e) {
		for (let t = 0, n = this.count; t < n; t++) eo.fromBufferAttribute(this, t), eo.transformDirection(e), this.setXYZ(t, eo.x, eo.y, eo.z);
		return this;
	}
	getComponent(e, t) {
		let n = this.array[e * this.data.stride + this.offset + t];
		return this.normalized && (n = this._denormalize(n)), n;
	}
	setComponent(e, t, n) {
		return this.normalized && (n = this._normalize(n)), this.data.array[e * this.data.stride + this.offset + t] = n, this;
	}
	setX(e, t) {
		return this.normalized && (t = this._normalize(t)), this.data.array[e * this.data.stride + this.offset] = t, this;
	}
	setY(e, t) {
		return this.normalized && (t = this._normalize(t)), this.data.array[e * this.data.stride + this.offset + 1] = t, this;
	}
	setZ(e, t) {
		return this.normalized && (t = this._normalize(t)), this.data.array[e * this.data.stride + this.offset + 2] = t, this;
	}
	setW(e, t) {
		return this.normalized && (t = this._normalize(t)), this.data.array[e * this.data.stride + this.offset + 3] = t, this;
	}
	getX(e) {
		let t = this.data.array[e * this.data.stride + this.offset];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	getY(e) {
		let t = this.data.array[e * this.data.stride + this.offset + 1];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	getZ(e) {
		let t = this.data.array[e * this.data.stride + this.offset + 2];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	getW(e) {
		let t = this.data.array[e * this.data.stride + this.offset + 3];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setXY(e, t, n) {
		return e = e * this.data.stride + this.offset, this.normalized && (t = this._normalize(t), n = this._normalize(n)), this.data.array[e + 0] = t, this.data.array[e + 1] = n, this;
	}
	setXYZ(e, t, n, r) {
		return e = e * this.data.stride + this.offset, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r)), this.data.array[e + 0] = t, this.data.array[e + 1] = n, this.data.array[e + 2] = r, this;
	}
	setXYZW(e, t, n, r, i) {
		return e = e * this.data.stride + this.offset, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r), i = this._normalize(i)), this.data.array[e + 0] = t, this.data.array[e + 1] = n, this.data.array[e + 2] = r, this.data.array[e + 3] = i, this;
	}
	clone(t) {
		if (t === void 0) {
			wr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");
			let e = [];
			for (let t = 0; t < this.count; t++) {
				let n = t * this.data.stride + this.offset;
				for (let t = 0; t < this.itemSize; t++) e.push(this.data.array[n + t]);
			}
			return new za(new this.array.constructor(e), this.itemSize, this.normalized);
		}
		return t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}), t.interleavedBuffers[this.data.uuid] === void 0 && (t.interleavedBuffers[this.data.uuid] = this.data.clone(t)), new e(t.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized);
	}
	toJSON(e) {
		if (e === void 0) {
			wr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");
			let e = [];
			for (let t = 0; t < this.count; t++) {
				let n = t * this.data.stride + this.offset;
				for (let t = 0; t < this.itemSize; t++) e.push(this.data.array[n + t]);
			}
			return {
				itemSize: this.itemSize,
				type: this.array.constructor.name,
				array: e,
				normalized: this.normalized
			};
		}
		return e.interleavedBuffers === void 0 && (e.interleavedBuffers = {}), e.interleavedBuffers[this.data.uuid] === void 0 && (e.interleavedBuffers[this.data.uuid] = this.data.toJSON(e)), {
			isInterleavedBufferAttribute: !0,
			itemSize: this.itemSize,
			data: this.data.uuid,
			offset: this.offset,
			normalized: this.normalized
		};
	}
	_denormalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? ei(e, this.data.array) : Math.max(e / t, -1);
	}
	_normalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? ti(e, this.data.array) : Math.round(e * t);
	}
}, no = /*@__PURE__*/ new W(), ro = /*@__PURE__*/ new W(), io = /*@__PURE__*/ new ai(), ao = class {
	constructor(e = new W(1, 0, 0), t = 0) {
		this.isPlane = !0, this.normal = e, this.constant = t;
	}
	set(e, t) {
		return this.normal.copy(e), this.constant = t, this;
	}
	setComponents(e, t, n, r) {
		return this.normal.set(e, t, n), this.constant = r, this;
	}
	setFromNormalAndCoplanarPoint(e, t) {
		return this.normal.copy(e), this.constant = -t.dot(this.normal), this;
	}
	setFromCoplanarPoints(e, t, n) {
		let r = no.subVectors(n, t).cross(ro.subVectors(e, t)).normalize();
		return this.setFromNormalAndCoplanarPoint(r, e), this;
	}
	copy(e) {
		return this.normal.copy(e.normal), this.constant = e.constant, this;
	}
	normalize() {
		let e = 1 / this.normal.length();
		return this.normal.multiplyScalar(e), this.constant *= e, this;
	}
	negate() {
		return this.constant *= -1, this.normal.negate(), this;
	}
	distanceToPoint(e) {
		return this.normal.dot(e) + this.constant;
	}
	distanceToSphere(e) {
		return this.distanceToPoint(e.center) - e.radius;
	}
	projectPoint(e, t) {
		return t.copy(e).addScaledVector(this.normal, -this.distanceToPoint(e));
	}
	intersectLine(e, t, n = !0) {
		let r = e.delta(no), i = this.normal.dot(r);
		if (i === 0) return this.distanceToPoint(e.start) === 0 ? t.copy(e.start) : null;
		let a = -(e.start.dot(this.normal) + this.constant) / i;
		return n === !0 && (a < 0 || a > 1) ? null : t.copy(e.start).addScaledVector(r, a);
	}
	intersectsLine(e) {
		let t = this.distanceToPoint(e.start), n = this.distanceToPoint(e.end);
		return t < 0 && n > 0 || n < 0 && t > 0;
	}
	intersectsBox(e) {
		return e.intersectsPlane(this);
	}
	intersectsSphere(e) {
		return e.intersectsPlane(this);
	}
	coplanarPoint(e) {
		return e.copy(this.normal).multiplyScalar(-this.constant);
	}
	applyMatrix4(e, t) {
		let n = t || io.getNormalMatrix(e), r = this.coplanarPoint(no).applyMatrix4(e), i = this.normal.applyMatrix3(n).normalize();
		return this.constant = -r.dot(i), this;
	}
	translate(e) {
		return this.constant -= e.dot(this.normal), this;
	}
	equals(e) {
		return e.normal.equals(this.normal) && e.constant === this.constant;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	toJSON() {
		return {
			normal: this.normal.toArray(),
			constant: this.constant
		};
	}
	fromJSON(e) {
		return this.normal.fromArray(e.normal), this.constant = e.constant, this;
	}
}, oo = 0, so = class extends kr {
	constructor() {
		super(), this.isMaterial = !0, Object.defineProperty(this, "id", { value: oo++ }), this.uuid = Pr(), this.name = "", this.type = "Material", this.blending = 1, this.side = 0, this.vertexColors = !1, this.opacity = 1, this.transparent = !1, this.alphaHash = !1, this.blendSrc = 204, this.blendDst = 205, this.blendEquation = 100, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new q(0, 0, 0), this.blendAlpha = 0, this.depthFunc = 3, this.depthTest = !0, this.depthWrite = !0, this.stencilWriteMask = 255, this.stencilFunc = 519, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = mr, this.stencilZFail = mr, this.stencilZPass = mr, this.stencilWrite = !1, this.clippingPlanes = null, this.clipIntersection = !1, this.clipShadows = !1, this.shadowSide = null, this.colorWrite = !0, this.precision = null, this.polygonOffset = !1, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = !1, this.alphaToCoverage = !1, this.premultipliedAlpha = !1, this.forceSinglePass = !1, this.allowOverride = !0, this.visible = !0, this.toneMapped = !0, this.userData = {}, this.version = 0, this._alphaTest = 0;
	}
	get alphaTest() {
		return this._alphaTest;
	}
	set alphaTest(e) {
		this._alphaTest > 0 != e > 0 && this.version++, this._alphaTest = e;
	}
	onBeforeRender() {}
	onBeforeCompile() {}
	customProgramCacheKey() {
		return this.onBeforeCompile.toString();
	}
	setValues(e) {
		if (e !== void 0) for (let t in e) {
			let n = e[t];
			if (n === void 0) {
				z(`Material: parameter '${t}' has value of undefined.`);
				continue;
			}
			let r = this[t];
			r === void 0 ? z(`Material: '${t}' is not a property of THREE.${this.type}.`) : r && r.isColor ? r.set(n) : r && r.isVector2 && n && n.isVector2 || r && r.isEuler && n && n.isEuler || r && r.isVector3 && n && n.isVector3 ? r.copy(n) : this[t] = n;
		}
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string";
		t && (e = {
			textures: {},
			images: {}
		});
		let n = { metadata: {
			version: 4.7,
			type: "Material",
			generator: "Material.toJSON"
		} };
		n.uuid = this.uuid, n.type = this.type, n.blending = this.blending, n.side = this.side, n.shadowSide = this.shadowSide, n.vertexColors = this.vertexColors, n.opacity = this.opacity, n.transparent = this.transparent, n.blendSrc = this.blendSrc, n.blendDst = this.blendDst, n.blendEquation = this.blendEquation, n.blendSrcAlpha = this.blendSrcAlpha, n.blendDstAlpha = this.blendDstAlpha, n.blendEquationAlpha = this.blendEquationAlpha, n.blendColor = this.blendColor.getHex(), n.blendAlpha = this.blendAlpha, n.depthFunc = this.depthFunc, n.depthTest = this.depthTest, n.depthWrite = this.depthWrite, n.colorWrite = this.colorWrite, n.clipIntersection = this.clipIntersection, n.clipShadows = this.clipShadows, n.stencilWriteMask = this.stencilWriteMask, n.stencilFunc = this.stencilFunc, n.stencilRef = this.stencilRef, n.stencilFuncMask = this.stencilFuncMask, n.stencilFail = this.stencilFail, n.stencilZFail = this.stencilZFail, n.stencilZPass = this.stencilZPass, n.stencilWrite = this.stencilWrite, n.polygonOffset = this.polygonOffset, n.polygonOffsetFactor = this.polygonOffsetFactor, n.polygonOffsetUnits = this.polygonOffsetUnits, n.dithering = this.dithering, n.alphaTest = this.alphaTest, n.alphaHash = this.alphaHash, n.alphaToCoverage = this.alphaToCoverage, n.premultipliedAlpha = this.premultipliedAlpha, n.forceSinglePass = this.forceSinglePass, n.allowOverride = this.allowOverride, n.visible = this.visible, n.toneMapped = this.toneMapped, n.name = this.name, this.color && this.color.isColor && (n.color = this.color.getHex()), this.roughness !== void 0 && (n.roughness = this.roughness), this.metalness !== void 0 && (n.metalness = this.metalness), this.sheen !== void 0 && (n.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (n.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && (n.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (n.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (n.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (n.shininess = this.shininess), this.clearcoat !== void 0 && (n.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (n.clearcoatRoughness = this.clearcoatRoughness), this.diffuseRoughness !== void 0 && (n.diffuseRoughness = this.diffuseRoughness), this.diffuseRoughnessMap && this.diffuseRoughnessMap.isTexture && (n.diffuseRoughnessMap = this.diffuseRoughnessMap.toJSON(e).uuid), this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(e).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(e).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(e).uuid, n.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (n.sheenColorMap = this.sheenColorMap.toJSON(e).uuid), this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (n.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(e).uuid), this.dispersion !== void 0 && (n.dispersion = this.dispersion), this.retroreflectivity !== void 0 && (n.retroreflectivity = this.retroreflectivity), this.iridescence !== void 0 && (n.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (n.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessMinimum !== void 0 && (n.iridescenceThicknessMinimum = this.iridescenceThicknessMinimum), this.iridescenceThicknessMaximum !== void 0 && (n.iridescenceThicknessMaximum = this.iridescenceThicknessMaximum), this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(e).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(e).uuid), this.anisotropy !== void 0 && (n.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (n.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(e).uuid), this.map && this.map.isTexture && (n.map = this.map.toJSON(e).uuid), this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(e).uuid), this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(e).uuid), this.lightMap && this.lightMap.isTexture && (n.lightMap = this.lightMap.toJSON(e).uuid, n.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (n.aoMap = this.aoMap.toJSON(e).uuid, n.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (n.bumpMap = this.bumpMap.toJSON(e).uuid, n.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (n.normalMap = this.normalMap.toJSON(e).uuid, n.normalMapType = this.normalMapType, n.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (n.displacementMap = this.displacementMap.toJSON(e).uuid, n.displacementScale = this.displacementScale, n.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(e).uuid), this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(e).uuid), this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(e).uuid), this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(e).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (n.specularIntensityMap = this.specularIntensityMap.toJSON(e).uuid), this.specularColorMap && this.specularColorMap.isTexture && (n.specularColorMap = this.specularColorMap.toJSON(e).uuid), this.envMap && this.envMap.isTexture && (n.envMap = this.envMap.toJSON(e).uuid, this.combine !== void 0 && (n.combine = this.combine)), this.envMapRotation !== void 0 && (n.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (n.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (n.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (n.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(e).uuid), this.transmission !== void 0 && (n.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (n.transmissionMap = this.transmissionMap.toJSON(e).uuid), this.thickness !== void 0 && (n.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(e).uuid), this.attenuationDistance !== void 0 && (n.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (n.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (n.size = this.size), this.sizeAttenuation !== void 0 && (n.sizeAttenuation = this.sizeAttenuation), Array.isArray(this.clippingPlanes) && this.clippingPlanes.length > 0 && (n.clippingPlanes = this.clippingPlanes.map((e) => e.toJSON())), this.rotation !== void 0 && (n.rotation = this.rotation), this.depthPacking !== void 0 && (n.depthPacking = this.depthPacking), this.linewidth !== void 0 && (n.linewidth = this.linewidth), this.linecap !== void 0 && (n.linecap = this.linecap), this.linejoin !== void 0 && (n.linejoin = this.linejoin), this.dashSize !== void 0 && (n.dashSize = this.dashSize), this.gapSize !== void 0 && (n.gapSize = this.gapSize), this.scale !== void 0 && (n.scale = this.scale), this.wireframe !== void 0 && (n.wireframe = this.wireframe), this.wireframeLinewidth !== void 0 && (n.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== void 0 && (n.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== void 0 && (n.wireframeLinejoin = this.wireframeLinejoin), this.flatShading !== void 0 && (n.flatShading = this.flatShading), this.fog !== void 0 && (n.fog = this.fog), Object.keys(this.userData).length > 0 && (n.userData = this.userData);
		function r(e) {
			let t = [];
			for (let n in e) {
				let r = e[n];
				delete r.metadata, t.push(r);
			}
			return t;
		}
		if (t) {
			let t = r(e.textures), i = r(e.images);
			t.length > 0 && (n.textures = t), i.length > 0 && (n.images = i);
		}
		return n;
	}
	fromJSON(e, t) {
		if (e.uuid !== void 0 && (this.uuid = e.uuid), e.name !== void 0 && (this.name = e.name), e.color !== void 0 && this.color !== void 0 && this.color.setHex(e.color), e.roughness !== void 0 && (this.roughness = e.roughness), e.metalness !== void 0 && (this.metalness = e.metalness), e.sheen !== void 0 && (this.sheen = e.sheen), e.sheenColor !== void 0 && (this.sheenColor = new q().setHex(e.sheenColor)), e.sheenRoughness !== void 0 && (this.sheenRoughness = e.sheenRoughness), e.emissive !== void 0 && this.emissive !== void 0 && this.emissive.setHex(e.emissive), e.specular !== void 0 && this.specular !== void 0 && this.specular.setHex(e.specular), e.specularIntensity !== void 0 && (this.specularIntensity = e.specularIntensity), e.specularColor !== void 0 && this.specularColor !== void 0 && this.specularColor.setHex(e.specularColor), e.shininess !== void 0 && (this.shininess = e.shininess), e.clearcoat !== void 0 && (this.clearcoat = e.clearcoat), e.clearcoatRoughness !== void 0 && (this.clearcoatRoughness = e.clearcoatRoughness), e.diffuseRoughness !== void 0 && (this.diffuseRoughness = e.diffuseRoughness), e.dispersion !== void 0 && (this.dispersion = e.dispersion), e.retroreflectivity !== void 0 && (this.retroreflectivity = e.retroreflectivity), e.iridescence !== void 0 && (this.iridescence = e.iridescence), e.iridescenceIOR !== void 0 && (this.iridescenceIOR = e.iridescenceIOR), e.iridescenceThicknessMinimum !== void 0 && (this.iridescenceThicknessMinimum = e.iridescenceThicknessMinimum), e.iridescenceThicknessMaximum !== void 0 && (this.iridescenceThicknessMaximum = e.iridescenceThicknessMaximum), e.iridescenceThicknessRange !== void 0 && (this.iridescenceThicknessMinimum = e.iridescenceThicknessRange[0], this.iridescenceThicknessMaximum = e.iridescenceThicknessRange[1]), e.transmission !== void 0 && (this.transmission = e.transmission), e.thickness !== void 0 && (this.thickness = e.thickness), e.attenuationDistance !== void 0 && (this.attenuationDistance = e.attenuationDistance), e.attenuationColor !== void 0 && this.attenuationColor !== void 0 && this.attenuationColor.setHex(e.attenuationColor), e.anisotropy !== void 0 && (this.anisotropy = e.anisotropy), e.anisotropyRotation !== void 0 && (this.anisotropyRotation = e.anisotropyRotation), e.fog !== void 0 && (this.fog = e.fog), e.flatShading !== void 0 && (this.flatShading = e.flatShading), e.blending !== void 0 && (this.blending = e.blending), e.combine !== void 0 && (this.combine = e.combine), e.side !== void 0 && (this.side = e.side), e.shadowSide !== void 0 && (this.shadowSide = e.shadowSide), e.opacity !== void 0 && (this.opacity = e.opacity), e.transparent !== void 0 && (this.transparent = e.transparent), e.alphaTest !== void 0 && (this.alphaTest = e.alphaTest), e.alphaHash !== void 0 && (this.alphaHash = e.alphaHash), e.depthFunc !== void 0 && (this.depthFunc = e.depthFunc), e.depthTest !== void 0 && (this.depthTest = e.depthTest), e.depthWrite !== void 0 && (this.depthWrite = e.depthWrite), e.colorWrite !== void 0 && (this.colorWrite = e.colorWrite), e.clippingPlanes !== void 0 && (this.clippingPlanes = e.clippingPlanes.map((e) => new ao().fromJSON(e))), e.clipIntersection !== void 0 && (this.clipIntersection = e.clipIntersection), e.clipShadows !== void 0 && (this.clipShadows = e.clipShadows), e.depthPacking !== void 0 && (this.depthPacking = e.depthPacking), e.blendSrc !== void 0 && (this.blendSrc = e.blendSrc), e.blendDst !== void 0 && (this.blendDst = e.blendDst), e.blendEquation !== void 0 && (this.blendEquation = e.blendEquation), e.blendSrcAlpha !== void 0 && (this.blendSrcAlpha = e.blendSrcAlpha), e.blendDstAlpha !== void 0 && (this.blendDstAlpha = e.blendDstAlpha), e.blendEquationAlpha !== void 0 && (this.blendEquationAlpha = e.blendEquationAlpha), e.blendColor !== void 0 && this.blendColor !== void 0 && this.blendColor.setHex(e.blendColor), e.blendAlpha !== void 0 && (this.blendAlpha = e.blendAlpha), e.stencilWriteMask !== void 0 && (this.stencilWriteMask = e.stencilWriteMask), e.stencilFunc !== void 0 && (this.stencilFunc = e.stencilFunc), e.stencilRef !== void 0 && (this.stencilRef = e.stencilRef), e.stencilFuncMask !== void 0 && (this.stencilFuncMask = e.stencilFuncMask), e.stencilFail !== void 0 && (this.stencilFail = e.stencilFail), e.stencilZFail !== void 0 && (this.stencilZFail = e.stencilZFail), e.stencilZPass !== void 0 && (this.stencilZPass = e.stencilZPass), e.stencilWrite !== void 0 && (this.stencilWrite = e.stencilWrite), e.wireframe !== void 0 && (this.wireframe = e.wireframe), e.wireframeLinewidth !== void 0 && (this.wireframeLinewidth = e.wireframeLinewidth), e.wireframeLinecap !== void 0 && (this.wireframeLinecap = e.wireframeLinecap), e.wireframeLinejoin !== void 0 && (this.wireframeLinejoin = e.wireframeLinejoin), e.rotation !== void 0 && (this.rotation = e.rotation), e.linewidth !== void 0 && (this.linewidth = e.linewidth), e.linecap !== void 0 && (this.linecap = e.linecap), e.linejoin !== void 0 && (this.linejoin = e.linejoin), e.dashSize !== void 0 && (this.dashSize = e.dashSize), e.gapSize !== void 0 && (this.gapSize = e.gapSize), e.scale !== void 0 && (this.scale = e.scale), e.polygonOffset !== void 0 && (this.polygonOffset = e.polygonOffset), e.polygonOffsetFactor !== void 0 && (this.polygonOffsetFactor = e.polygonOffsetFactor), e.polygonOffsetUnits !== void 0 && (this.polygonOffsetUnits = e.polygonOffsetUnits), e.dithering !== void 0 && (this.dithering = e.dithering), e.alphaToCoverage !== void 0 && (this.alphaToCoverage = e.alphaToCoverage), e.premultipliedAlpha !== void 0 && (this.premultipliedAlpha = e.premultipliedAlpha), e.forceSinglePass !== void 0 && (this.forceSinglePass = e.forceSinglePass), e.allowOverride !== void 0 && (this.allowOverride = e.allowOverride), e.visible !== void 0 && (this.visible = e.visible), e.toneMapped !== void 0 && (this.toneMapped = e.toneMapped), e.userData !== void 0 && (this.userData = e.userData), e.vertexColors !== void 0 && (this.vertexColors = typeof e.vertexColors == "number" ? e.vertexColors > 0 : e.vertexColors), e.size !== void 0 && (this.size = e.size), e.sizeAttenuation !== void 0 && (this.sizeAttenuation = e.sizeAttenuation), e.map !== void 0 && (this.map = t[e.map] || null), e.matcap !== void 0 && (this.matcap = t[e.matcap] || null), e.alphaMap !== void 0 && (this.alphaMap = t[e.alphaMap] || null), e.bumpMap !== void 0 && (this.bumpMap = t[e.bumpMap] || null), e.bumpScale !== void 0 && (this.bumpScale = e.bumpScale), e.normalMap !== void 0 && (this.normalMap = t[e.normalMap] || null), e.normalMapType !== void 0 && (this.normalMapType = e.normalMapType), e.normalScale !== void 0) {
			let t = e.normalScale;
			Array.isArray(t) === !1 && (t = [t, t]), this.normalScale = new U().fromArray(t);
		}
		return e.displacementMap !== void 0 && (this.displacementMap = t[e.displacementMap] || null), e.displacementScale !== void 0 && (this.displacementScale = e.displacementScale), e.displacementBias !== void 0 && (this.displacementBias = e.displacementBias), e.roughnessMap !== void 0 && (this.roughnessMap = t[e.roughnessMap] || null), e.metalnessMap !== void 0 && (this.metalnessMap = t[e.metalnessMap] || null), e.emissiveMap !== void 0 && (this.emissiveMap = t[e.emissiveMap] || null), e.emissiveIntensity !== void 0 && (this.emissiveIntensity = e.emissiveIntensity), e.specularMap !== void 0 && (this.specularMap = t[e.specularMap] || null), e.specularIntensityMap !== void 0 && (this.specularIntensityMap = t[e.specularIntensityMap] || null), e.specularColorMap !== void 0 && (this.specularColorMap = t[e.specularColorMap] || null), e.envMap !== void 0 && (this.envMap = t[e.envMap] || null), e.envMapRotation !== void 0 && this.envMapRotation.fromArray(e.envMapRotation), e.envMapIntensity !== void 0 && (this.envMapIntensity = e.envMapIntensity), e.reflectivity !== void 0 && (this.reflectivity = e.reflectivity), e.refractionRatio !== void 0 && (this.refractionRatio = e.refractionRatio), e.lightMap !== void 0 && (this.lightMap = t[e.lightMap] || null), e.lightMapIntensity !== void 0 && (this.lightMapIntensity = e.lightMapIntensity), e.aoMap !== void 0 && (this.aoMap = t[e.aoMap] || null), e.aoMapIntensity !== void 0 && (this.aoMapIntensity = e.aoMapIntensity), e.gradientMap !== void 0 && (this.gradientMap = t[e.gradientMap] || null), e.clearcoatMap !== void 0 && (this.clearcoatMap = t[e.clearcoatMap] || null), e.clearcoatRoughnessMap !== void 0 && (this.clearcoatRoughnessMap = t[e.clearcoatRoughnessMap] || null), e.clearcoatNormalMap !== void 0 && (this.clearcoatNormalMap = t[e.clearcoatNormalMap] || null), e.clearcoatNormalScale !== void 0 && (this.clearcoatNormalScale = new U().fromArray(e.clearcoatNormalScale)), e.diffuseRoughnessMap !== void 0 && (this.diffuseRoughnessMap = t[e.diffuseRoughnessMap] || null), e.iridescenceMap !== void 0 && (this.iridescenceMap = t[e.iridescenceMap] || null), e.iridescenceThicknessMap !== void 0 && (this.iridescenceThicknessMap = t[e.iridescenceThicknessMap] || null), e.transmissionMap !== void 0 && (this.transmissionMap = t[e.transmissionMap] || null), e.thicknessMap !== void 0 && (this.thicknessMap = t[e.thicknessMap] || null), e.anisotropyMap !== void 0 && (this.anisotropyMap = t[e.anisotropyMap] || null), e.sheenColorMap !== void 0 && (this.sheenColorMap = t[e.sheenColorMap] || null), e.sheenRoughnessMap !== void 0 && (this.sheenRoughnessMap = t[e.sheenRoughnessMap] || null), this;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		this.name = e.name, this.blending = e.blending, this.side = e.side, this.vertexColors = e.vertexColors, this.opacity = e.opacity, this.transparent = e.transparent, this.blendSrc = e.blendSrc, this.blendDst = e.blendDst, this.blendEquation = e.blendEquation, this.blendSrcAlpha = e.blendSrcAlpha, this.blendDstAlpha = e.blendDstAlpha, this.blendEquationAlpha = e.blendEquationAlpha, this.blendColor.copy(e.blendColor), this.blendAlpha = e.blendAlpha, this.depthFunc = e.depthFunc, this.depthTest = e.depthTest, this.depthWrite = e.depthWrite, this.stencilWriteMask = e.stencilWriteMask, this.stencilFunc = e.stencilFunc, this.stencilRef = e.stencilRef, this.stencilFuncMask = e.stencilFuncMask, this.stencilFail = e.stencilFail, this.stencilZFail = e.stencilZFail, this.stencilZPass = e.stencilZPass, this.stencilWrite = e.stencilWrite;
		let t = e.clippingPlanes, n = null;
		if (t !== null) {
			let e = t.length;
			n = Array(e);
			for (let r = 0; r !== e; ++r) n[r] = t[r].clone();
		}
		return this.clippingPlanes = n, this.clipIntersection = e.clipIntersection, this.clipShadows = e.clipShadows, this.shadowSide = e.shadowSide, this.colorWrite = e.colorWrite, this.precision = e.precision, this.polygonOffset = e.polygonOffset, this.polygonOffsetFactor = e.polygonOffsetFactor, this.polygonOffsetUnits = e.polygonOffsetUnits, this.dithering = e.dithering, this.alphaTest = e.alphaTest, this.alphaHash = e.alphaHash, this.alphaToCoverage = e.alphaToCoverage, this.premultipliedAlpha = e.premultipliedAlpha, this.forceSinglePass = e.forceSinglePass, this.allowOverride = e.allowOverride, this.visible = e.visible, this.toneMapped = e.toneMapped, this.userData = JSON.parse(JSON.stringify(e.userData)), this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
}, co = class extends so {
	constructor(e) {
		super(), this.isSpriteMaterial = !0, this.type = "SpriteMaterial", this.color = new q(16777215), this.map = null, this.alphaMap = null, this.rotation = 0, this.sizeAttenuation = !0, this.transparent = !0, this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.color.copy(e.color), this.map = e.map, this.alphaMap = e.alphaMap, this.rotation = e.rotation, this.sizeAttenuation = e.sizeAttenuation, this.fog = e.fog, this;
	}
}, lo, uo = /*@__PURE__*/ new W(), fo = /*@__PURE__*/ new W(), po = /*@__PURE__*/ new W(), mo = /*@__PURE__*/ new U(), ho = /*@__PURE__*/ new U(), go = /*@__PURE__*/ new G(), _o = /*@__PURE__*/ new W(), vo = /*@__PURE__*/ new W(), yo = /*@__PURE__*/ new W(), bo = /*@__PURE__*/ new U(), xo = /*@__PURE__*/ new U(), So = /*@__PURE__*/ new U(), Co = class extends K {
	constructor(e = new co()) {
		if (super(), this.isSprite = !0, this.type = "Sprite", lo === void 0) {
			lo = new Z();
			let e = new Qa(new Float32Array([
				-.5,
				-.5,
				0,
				0,
				0,
				.5,
				-.5,
				0,
				1,
				0,
				.5,
				.5,
				0,
				1,
				1,
				-.5,
				.5,
				0,
				0,
				1
			]), 5);
			lo.setIndex([
				0,
				1,
				2,
				0,
				2,
				3
			]), lo.setAttribute("position", new to(e, 3, 0, !1)), lo.setAttribute("uv", new to(e, 2, 3, !1));
		}
		this.geometry = lo, this.material = e, this.center = new U(.5, .5), this.count = 1;
	}
	intersectsFrustum(e) {
		return e.intersectsSprite(this);
	}
	raycast(e, t) {
		e.camera === null && B("Sprite: \"Raycaster.camera\" needs to be set in order to raycast against sprites."), fo.setFromMatrixScale(this.matrixWorld), go.copy(e.camera.matrixWorld), this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse, this.matrixWorld), po.setFromMatrixPosition(this.modelViewMatrix), e.camera.isPerspectiveCamera && this.material.sizeAttenuation === !1 && fo.multiplyScalar(-po.z);
		let n = this.material.rotation, r, i;
		n !== 0 && (i = Math.cos(n), r = Math.sin(n));
		let a = this.center;
		wo(_o.set(-.5, -.5, 0), po, a, fo, r, i), wo(vo.set(.5, -.5, 0), po, a, fo, r, i), wo(yo.set(.5, .5, 0), po, a, fo, r, i), bo.set(0, 0), xo.set(1, 0), So.set(1, 1);
		let o = e.ray.intersectTriangle(_o, vo, yo, !1, uo);
		if (o === null && (wo(vo.set(-.5, .5, 0), po, a, fo, r, i), xo.set(0, 1), o = e.ray.intersectTriangle(_o, yo, vo, !1, uo), o === null)) return;
		let s = e.ray.origin.distanceTo(uo);
		s < e.near || s > e.far || t.push({
			distance: s,
			point: uo.clone(),
			uv: xa.getInterpolation(uo, _o, vo, yo, bo, xo, So, new U()),
			face: null,
			object: this
		});
	}
	copy(e, t) {
		return super.copy(e, t), e.center !== void 0 && this.center.copy(e.center), this.material = e.material, this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.center = this.center.toArray(), t;
	}
};
function wo(e, t, n, r, i, a) {
	mo.subVectors(e, n).addScalar(.5).multiply(r), i === void 0 ? ho.copy(mo) : (ho.x = a * mo.x - i * mo.y, ho.y = i * mo.x + a * mo.y), e.copy(t), e.x += ho.x, e.y += ho.y, e.applyMatrix4(go);
}
var To = /*@__PURE__*/ new W(), Eo = /*@__PURE__*/ new W(), Do = /*@__PURE__*/ new W(), Oo = /*@__PURE__*/ new W(), ko = class {
	constructor(e = new W(), t = new W(0, 0, -1)) {
		this.origin = e, this.direction = t;
	}
	set(e, t) {
		return this.origin.copy(e), this.direction.copy(t), this;
	}
	copy(e) {
		return this.origin.copy(e.origin), this.direction.copy(e.direction), this;
	}
	at(e, t) {
		return t.copy(this.origin).addScaledVector(this.direction, e);
	}
	lookAt(e) {
		return this.direction.copy(e).sub(this.origin).normalize(), this;
	}
	recast(e) {
		return this.origin.copy(this.at(e, To)), this;
	}
	closestPointToPoint(e, t) {
		t.subVectors(e, this.origin);
		let n = t.dot(this.direction);
		return n < 0 ? t.copy(this.origin) : t.copy(this.origin).addScaledVector(this.direction, n);
	}
	distanceToPoint(e) {
		return Math.sqrt(this.distanceSqToPoint(e));
	}
	distanceSqToPoint(e) {
		let t = To.subVectors(e, this.origin).dot(this.direction);
		return t < 0 ? this.origin.distanceToSquared(e) : (To.copy(this.origin).addScaledVector(this.direction, t), To.distanceToSquared(e));
	}
	distanceSqToSegment(e, t, n, r) {
		Eo.copy(e).add(t).multiplyScalar(.5), Do.copy(t).sub(e).normalize(), Oo.copy(this.origin).sub(Eo);
		let i = e.distanceTo(t) * .5, a = -this.direction.dot(Do), o = Oo.dot(this.direction), s = -Oo.dot(Do), c = Oo.lengthSq(), l = Math.abs(1 - a * a), u, d, f, p;
		if (l > 0) {
			if (u = a * s - o, d = a * o - s, p = i * l, u >= 0) {
				if (d >= -p) {
					if (d <= p) {
						let e = 1 / l;
						u *= e, d *= e, f = u * (u + a * d + 2 * o) + d * (a * u + d + 2 * s) + c;
					} else d = i, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * s) + c;
				} else d = -i, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * s) + c;
			} else d <= -p ? (u = Math.max(0, -(-a * i + o)), d = u > 0 ? -i : Math.min(Math.max(-i, -s), i), f = -u * u + d * (d + 2 * s) + c) : d <= p ? (u = 0, d = Math.min(Math.max(-i, -s), i), f = d * (d + 2 * s) + c) : (u = Math.max(0, -(a * i + o)), d = u > 0 ? i : Math.min(Math.max(-i, -s), i), f = -u * u + d * (d + 2 * s) + c);
		} else d = a > 0 ? -i : i, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * s) + c;
		return n && n.copy(this.origin).addScaledVector(this.direction, u), r && r.copy(Eo).addScaledVector(Do, d), f;
	}
	intersectSphere(e, t) {
		if (e.radius < 0) return null;
		To.subVectors(e.center, this.origin);
		let n = To.dot(this.direction), r = To.dot(To) - n * n, i = e.radius * e.radius;
		if (r > i) return null;
		let a = Math.sqrt(i - r), o = n - a, s = n + a;
		return s < 0 ? null : o < 0 ? this.at(s, t) : this.at(o, t);
	}
	intersectsSphere(e) {
		return e.radius < 0 ? !1 : this.distanceSqToPoint(e.center) <= e.radius * e.radius;
	}
	distanceToPlane(e) {
		let t = e.normal.dot(this.direction);
		if (t === 0) return e.distanceToPoint(this.origin) === 0 ? 0 : null;
		let n = -(this.origin.dot(e.normal) + e.constant) / t;
		return n >= 0 ? n : null;
	}
	intersectPlane(e, t) {
		let n = this.distanceToPlane(e);
		return n === null ? null : this.at(n, t);
	}
	intersectsPlane(e) {
		let t = e.distanceToPoint(this.origin);
		return t === 0 || e.normal.dot(this.direction) * t < 0;
	}
	intersectBox(e, t) {
		let n, r, i, a, o, s, c = 1 / this.direction.x, l = 1 / this.direction.y, u = 1 / this.direction.z, d = this.origin;
		return c >= 0 ? (n = (e.min.x - d.x) * c, r = (e.max.x - d.x) * c) : (n = (e.max.x - d.x) * c, r = (e.min.x - d.x) * c), l >= 0 ? (i = (e.min.y - d.y) * l, a = (e.max.y - d.y) * l) : (i = (e.max.y - d.y) * l, a = (e.min.y - d.y) * l), n > a || i > r || ((i > n || isNaN(n)) && (n = i), (a < r || isNaN(r)) && (r = a), u >= 0 ? (o = (e.min.z - d.z) * u, s = (e.max.z - d.z) * u) : (o = (e.max.z - d.z) * u, s = (e.min.z - d.z) * u), n > s || o > r) || ((o > n || n !== n) && (n = o), (s < r || r !== r) && (r = s), r < 0) ? null : this.at(n >= 0 ? n : r, t);
	}
	intersectsBox(e) {
		return this.intersectBox(e, To) !== null;
	}
	intersectTriangle(e, t, n, r, i) {
		let a = this.origin, o = this.direction, s = o.x, c = o.y, l = o.z, u = e.x - a.x, d = e.y - a.y, f = e.z - a.z, p = t.x - a.x, m = t.y - a.y, h = t.z - a.z, g = n.x - a.x, _ = n.y - a.y, v = n.z - a.z, y = Math.abs(s), b = Math.abs(c), x = Math.abs(l), S, C, w, T, E, D, O, k, A, ee, j, M;
		if (y >= b && y >= x ? (w = s, D = u, A = p, M = g, s >= 0 ? (S = c, C = l, T = d, E = f, O = m, k = h, ee = _, j = v) : (S = l, C = c, T = f, E = d, O = h, k = m, ee = v, j = _)) : b >= x ? (w = c, D = d, A = m, M = _, c >= 0 ? (S = l, C = s, T = f, E = u, O = h, k = p, ee = v, j = g) : (S = s, C = l, T = u, E = f, O = p, k = h, ee = g, j = v)) : (w = l, D = f, A = h, M = v, l >= 0 ? (S = s, C = c, T = u, E = d, O = p, k = m, ee = g, j = _) : (S = c, C = s, T = d, E = u, O = m, k = p, ee = _, j = g)), w === 0) return null;
		let te = S / w, N = C / w, ne = 1 / w, re = T - te * D, ie = E - N * D, ae = O - te * A, oe = k - N * A, se = ee - te * M, ce = j - N * M, le = se * oe - ce * ae, P = re * ce - ie * se, F = ae * ie - oe * re;
		if (r) {
			if (le < 0 || P < 0 || F < 0) return null;
		} else if ((le < 0 || P < 0 || F < 0) && (le > 0 || P > 0 || F > 0)) return null;
		let ue = le + P + F;
		if (ue === 0) return null;
		let de = ne * (le * D + P * A + F * M);
		return (ue > 0 ? de < 0 : de > 0) ? null : this.at(de / ue, i);
	}
	applyMatrix4(e) {
		return this.origin.applyMatrix4(e), this.direction.transformDirection(e), this;
	}
	equals(e) {
		return e.origin.equals(this.origin) && e.direction.equals(this.direction);
	}
	clone() {
		return new this.constructor().copy(this);
	}
}, Ao = class extends so {
	constructor(e) {
		super(), this.isMeshBasicMaterial = !0, this.type = "MeshBasicMaterial", this.color = new q(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Fi(), this.combine = 0, this.reflectivity = 1, this.refractionRatio = .98, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.color.copy(e.color), this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.specularMap = e.specularMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.combine = e.combine, this.reflectivity = e.reflectivity, this.refractionRatio = e.refractionRatio, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.fog = e.fog, this;
	}
}, jo = /*@__PURE__*/ new G(), Mo = /*@__PURE__*/ new ko(), No = /*@__PURE__*/ new Ga(), Po = /*@__PURE__*/ new W(), Fo = /*@__PURE__*/ new W(), Io = /*@__PURE__*/ new W(), Lo = /*@__PURE__*/ new W(), Ro = /*@__PURE__*/ new W(), zo = /*@__PURE__*/ new W(), Bo = /*@__PURE__*/ new W(), Vo = /*@__PURE__*/ new W(), Ho = class extends K {
	constructor(e = new Z(), t = new Ao()) {
		super(), this.isMesh = !0, this.type = "Mesh", this.geometry = e, this.material = t, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
	}
	copy(e, t) {
		return super.copy(e, t), this.morphTargetInfluences = e.morphTargetInfluences === void 0 ? void 0 : e.morphTargetInfluences.slice(), this.morphTargetDictionary = e.morphTargetDictionary === void 0 ? void 0 : Object.assign({}, e.morphTargetDictionary), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
	}
	updateMorphTargets() {
		let e = this.geometry.morphAttributes, t = Object.keys(e);
		if (t.length > 0) {
			let n = e[t[0]];
			if (n !== void 0) {
				this.morphTargetInfluences = [], this.morphTargetDictionary = {};
				for (let e = 0, t = n.length; e < t; e++) {
					let t = n[e].name || String(e);
					this.morphTargetInfluences.push(0), this.morphTargetDictionary[t] = e;
				}
			}
		}
	}
	getVertexPosition(e, t) {
		let n = this.geometry, r = n.attributes.position, i = n.morphAttributes.position, a = n.morphTargetsRelative;
		t.fromBufferAttribute(r, e);
		let o = this.morphTargetInfluences;
		if (i && o) {
			zo.set(0, 0, 0);
			for (let n = 0, r = i.length; n < r; n++) {
				let r = o[n], s = i[n];
				r !== 0 && (Ro.fromBufferAttribute(s, e), a ? zo.addScaledVector(Ro, r) : zo.addScaledVector(Ro.sub(t), r));
			}
			t.add(zo);
		}
		return t;
	}
	intersectsFrustum(e) {
		return e.intersectsObject(this);
	}
	raycast(e, t) {
		let n = this.geometry, r = this.material, i = this.matrixWorld;
		r !== void 0 && (n.boundingSphere === null && n.computeBoundingSphere(), No.copy(n.boundingSphere), No.applyMatrix4(i), Mo.copy(e.ray).recast(e.near), !(No.containsPoint(Mo.origin) === !1 && (Mo.intersectSphere(No, Po) === null || Mo.origin.distanceToSquared(Po) > (e.far - e.near) ** 2)) && (jo.copy(i).invert(), Mo.copy(e.ray).applyMatrix4(jo), (n.boundingBox === null || Mo.intersectsBox(n.boundingBox) !== !1) && this._computeIntersections(e, t, Mo)));
	}
	_computeIntersections(e, t, n) {
		let r, i = this.geometry, a = this.material, o = i.index, s = i.attributes.position, c = i.attributes.uv, l = i.attributes.uv1, u = i.attributes.normal, d = i.groups, f = i.drawRange;
		if (o !== null) {
			if (Array.isArray(a)) for (let i = 0, s = d.length; i < s; i++) {
				let s = d[i], p = a[s.materialIndex], m = Math.max(s.start, f.start), h = Math.min(o.count, Math.min(s.start + s.count, f.start + f.count));
				for (let i = m, a = h; i < a; i += 3) {
					let a = o.getX(i), d = o.getX(i + 1), f = o.getX(i + 2);
					r = Wo(this, p, e, n, c, l, u, a, d, f), r && (r.faceIndex = Math.floor(i / 3), r.face.materialIndex = s.materialIndex, t.push(r));
				}
			}
			else {
				let i = Math.max(0, f.start), s = Math.min(o.count, f.start + f.count);
				for (let d = i, f = s; d < f; d += 3) {
					let i = o.getX(d), s = o.getX(d + 1), f = o.getX(d + 2);
					r = Wo(this, a, e, n, c, l, u, i, s, f), r && (r.faceIndex = Math.floor(d / 3), t.push(r));
				}
			}
		} else if (s !== void 0) {
			if (Array.isArray(a)) for (let i = 0, o = d.length; i < o; i++) {
				let o = d[i], p = a[o.materialIndex], m = Math.max(o.start, f.start), h = Math.min(s.count, Math.min(o.start + o.count, f.start + f.count));
				for (let i = m, a = h; i < a; i += 3) {
					let a = i, s = i + 1, d = i + 2;
					r = Wo(this, p, e, n, c, l, u, a, s, d), r && (r.faceIndex = Math.floor(i / 3), r.face.materialIndex = o.materialIndex, t.push(r));
				}
			}
			else {
				let i = Math.max(0, f.start), o = Math.min(s.count, f.start + f.count);
				for (let s = i, d = o; s < d; s += 3) {
					let i = s, o = s + 1, d = s + 2;
					r = Wo(this, a, e, n, c, l, u, i, o, d), r && (r.faceIndex = Math.floor(s / 3), t.push(r));
				}
			}
		}
	}
};
function Uo(e, t, n, r, i, a, o, s) {
	let c;
	if (c = t.side === 1 ? r.intersectTriangle(o, a, i, !0, s) : r.intersectTriangle(i, a, o, t.side === 0, s), c === null) return null;
	Vo.copy(s), Vo.applyMatrix4(e.matrixWorld);
	let l = n.ray.origin.distanceTo(Vo);
	return l < n.near || l > n.far ? null : {
		distance: l,
		point: Vo.clone(),
		object: e
	};
}
function Wo(e, t, n, r, i, a, o, s, c, l) {
	e.getVertexPosition(s, Fo), e.getVertexPosition(c, Io), e.getVertexPosition(l, Lo);
	let u = Uo(e, t, n, r, Fo, Io, Lo, Bo);
	if (u) {
		let e = new W();
		xa.getBarycoord(Bo, Fo, Io, Lo, e), i && (u.uv = xa.getInterpolatedAttribute(i, s, c, l, e, new U())), a && (u.uv1 = xa.getInterpolatedAttribute(a, s, c, l, e, new U())), o && (u.normal = xa.getInterpolatedAttribute(o, s, c, l, e, new W()), u.normal.dot(r.direction) > 0 && u.normal.multiplyScalar(-1));
		let t = {
			a: s,
			b: c,
			c: l,
			normal: new W(),
			materialIndex: 0
		};
		xa.getNormal(Fo, Io, Lo, t.normal), u.face = t, u.barycoord = e;
	}
	return u;
}
var Go = class extends bi {
	constructor(e = null, t = 1, n = 1, r, i, a, o, s, c = Wt, l = Wt, u, d) {
		super(null, a, o, s, c, l, r, i, u, d), this.isDataTexture = !0, this.image = {
			data: e,
			width: t,
			height: n
		}, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
	}
}, Ko = class extends za {
	constructor(e, t, n, r = 1) {
		super(e, t, n), this.isInstancedBufferAttribute = !0, this.meshPerAttribute = r;
	}
	copy(e) {
		return super.copy(e), this.meshPerAttribute = e.meshPerAttribute, this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.meshPerAttribute = this.meshPerAttribute, e.isInstancedBufferAttribute = !0, e;
	}
}, qo = /*@__PURE__*/ new G(), Jo = /*@__PURE__*/ new G(), Yo = [], Xo = /*@__PURE__*/ new Sa(), Zo = /*@__PURE__*/ new G(), Qo = /*@__PURE__*/ new Ho(), $o = /*@__PURE__*/ new Ga(), es = class extends Ho {
	constructor(e, t, n) {
		super(e, t), this.isInstancedMesh = !0, this.instanceMatrix = new Ko(new Float32Array(n * 16), 16), this.instanceColor = null, this.morphTexture = null, this.count = n, this.boundingBox = null, this.boundingSphere = null;
		for (let e = 0; e < n; e++) this.setMatrixAt(e, Zo);
	}
	computeBoundingBox() {
		let e = this.geometry, t = this.count;
		this.boundingBox === null && (this.boundingBox = new Sa()), e.boundingBox === null && e.computeBoundingBox(), this.boundingBox.makeEmpty();
		for (let n = 0; n < t; n++) this.getMatrixAt(n, qo), Xo.copy(e.boundingBox).applyMatrix4(qo), this.boundingBox.union(Xo);
	}
	computeBoundingSphere() {
		let e = this.geometry, t = this.count;
		this.boundingSphere === null && (this.boundingSphere = new Ga()), e.boundingSphere === null && e.computeBoundingSphere(), this.boundingSphere.makeEmpty();
		for (let n = 0; n < t; n++) this.getMatrixAt(n, qo), $o.copy(e.boundingSphere).applyMatrix4(qo), this.boundingSphere.union($o);
	}
	copy(e, t) {
		return super.copy(e, t), this.instanceMatrix.copy(e.instanceMatrix), this.morphTexture = e.morphTexture === null ? null : e.morphTexture.clone(), this.instanceColor = e.instanceColor === null ? null : e.instanceColor.clone(), this.count = e.count, this.boundingBox = e.boundingBox === null ? null : e.boundingBox.clone(), this.boundingSphere = e.boundingSphere === null ? null : e.boundingSphere.clone(), this;
	}
	getColorAt(e, t) {
		return this.instanceColor === null ? t.setRGB(1, 1, 1) : t.fromArray(this.instanceColor.array, e * 3);
	}
	getMatrixAt(e, t) {
		return t.fromArray(this.instanceMatrix.array, e * 16);
	}
	getMorphAt(e, t) {
		let n = t.morphTargetInfluences, r = this.morphTexture.source.data.data, i = e * (n.length + 1) + 1;
		for (let e = 0; e < n.length; e++) n[e] = r[i + e];
	}
	raycast(e, t) {
		let n = this.matrixWorld, r = this.count;
		if (Qo.geometry = this.geometry, Qo.material = this.material, Qo.material !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), $o.copy(this.boundingSphere), $o.applyMatrix4(n), e.ray.intersectsSphere($o) !== !1)) for (let i = 0; i < r; i++) {
			this.getMatrixAt(i, qo), Jo.multiplyMatrices(n, qo), Qo.matrixWorld = Jo, Qo.raycast(e, Yo);
			for (let e = 0, n = Yo.length; e < n; e++) {
				let n = Yo[e];
				n.instanceId = i, n.object = this, t.push(n);
			}
			Yo.length = 0;
		}
	}
	setColorAt(e, t) {
		return this.instanceColor === null && (this.instanceColor = new Ko(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3)), t.toArray(this.instanceColor.array, e * 3), this;
	}
	setMatrixAt(e, t) {
		return t.toArray(this.instanceMatrix.array, e * 16), this;
	}
	setMorphAt(e, t) {
		let n = t.morphTargetInfluences, r = n.length + 1;
		this.morphTexture === null && (this.morphTexture = new Go(new Float32Array(r * this.count), r, this.count, hn, nn));
		let i = this.morphTexture.source.data.data, a = 0;
		for (let e = 0; e < n.length; e++) a += n[e];
		let o = this.geometry.morphTargetsRelative ? 1 : 1 - a, s = r * e;
		return i[s] = o, i.set(n, s + 1), this;
	}
	updateMorphTargets() {}
	dispose() {
		super.dispose(), this.instanceMatrix.dispose(), this.instanceColor !== null && this.instanceColor.dispose(), this.morphTexture !== null && (this.morphTexture.dispose(), this.morphTexture = null);
	}
}, ts = /*@__PURE__*/ new Ga(), ns = /*@__PURE__*/ new U(.5, .5), rs = /*@__PURE__*/ new W(), is = class {
	constructor(e = new ao(), t = new ao(), n = new ao(), r = new ao(), i = new ao(), a = new ao()) {
		this.planes = [
			e,
			t,
			n,
			r,
			i,
			a
		];
	}
	set(e, t, n, r, i, a) {
		let o = this.planes;
		return o[0].copy(e), o[1].copy(t), o[2].copy(n), o[3].copy(r), o[4].copy(i), o[5].copy(a), this;
	}
	copy(e) {
		let t = this.planes;
		for (let n = 0; n < 6; n++) t[n].copy(e.planes[n]);
		return this;
	}
	setFromProjectionMatrix(e, t = vr, n = !1) {
		let r = this.planes, i = e.elements, a = i[0], o = i[1], s = i[2], c = i[3], l = i[4], u = i[5], d = i[6], f = i[7], p = i[8], m = i[9], h = i[10], g = i[11], _ = i[12], v = i[13], y = i[14], b = i[15];
		if (r[0].setComponents(c - a, f - l, g - p, b - _).normalize(), r[1].setComponents(c + a, f + l, g + p, b + _).normalize(), r[2].setComponents(c + o, f + u, g + m, b + v).normalize(), r[3].setComponents(c - o, f - u, g - m, b - v).normalize(), n) r[4].setComponents(s, d, h, y).normalize(), r[5].setComponents(c - s, f - d, g - h, b - y).normalize();
		else if (r[4].setComponents(c - s, f - d, g - h, b - y).normalize(), t === 2e3) r[5].setComponents(c + s, f + d, g + h, b + y).normalize();
		else if (t === 2001) r[5].setComponents(s, d, h, y).normalize();
		else throw Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + t);
		return this;
	}
	intersectsObject(e) {
		if (e.boundingSphere !== void 0) e.boundingSphere === null && e.computeBoundingSphere(), ts.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);
		else {
			let t = e.geometry;
			t.boundingSphere === null && t.computeBoundingSphere(), ts.copy(t.boundingSphere).applyMatrix4(e.matrixWorld);
		}
		return this.intersectsSphere(ts);
	}
	intersectsSprite(e) {
		return ts.center.set(0, 0, 0), ts.radius = .7071067811865476 + ns.distanceTo(e.center), ts.applyMatrix4(e.matrixWorld), this.intersectsSphere(ts);
	}
	intersectsSphere(e) {
		let t = this.planes, n = e.center, r = -e.radius;
		for (let e = 0; e < 6; e++) if (t[e].distanceToPoint(n) < r) return !1;
		return !0;
	}
	intersectsBox(e) {
		let t = this.planes;
		for (let n = 0; n < 6; n++) {
			let r = t[n];
			if (rs.x = r.normal.x > 0 ? e.max.x : e.min.x, rs.y = r.normal.y > 0 ? e.max.y : e.min.y, rs.z = r.normal.z > 0 ? e.max.z : e.min.z, r.distanceToPoint(rs) < 0) return !1;
		}
		return !0;
	}
	containsPoint(e) {
		let t = this.planes;
		for (let n = 0; n < 6; n++) if (t[n].distanceToPoint(e) < 0) return !1;
		return !0;
	}
	clone() {
		return new this.constructor().copy(this);
	}
}, as = /*@__PURE__*/ new G(), os = class e {
	constructor() {
		this.coordinateSystem = vr, this._frustums = [], this._count = 0;
	}
	setFromArrayCamera(e) {
		let t = e.cameras, n = this._frustums;
		for (let e = 0; e < t.length; e++) {
			let r = t[e];
			as.multiplyMatrices(r.projectionMatrix, r.matrixWorldInverse), n[e] === void 0 && (n[e] = new is()), n[e].setFromProjectionMatrix(as, r.coordinateSystem, r.reversedDepth);
		}
		return this._count = t.length, this;
	}
	getFrustum(e) {
		return this._frustums[e];
	}
	intersectsObject(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].intersectsObject(e)) return !0;
		return !1;
	}
	intersectsSprite(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].intersectsSprite(e)) return !0;
		return !1;
	}
	intersectsSphere(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].intersectsSphere(e)) return !0;
		return !1;
	}
	intersectsBox(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].intersectsBox(e)) return !0;
		return !1;
	}
	containsPoint(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].containsPoint(e)) return !0;
		return !1;
	}
	copy(e) {
		this.coordinateSystem = e.coordinateSystem;
		let t = this._frustums, n = e._frustums;
		for (let r = 0; r < e._count; r++) t[r] === void 0 && (t[r] = new is()), t[r].copy(n[r]);
		return this._count = e._count, this;
	}
	clone() {
		return new e().copy(this);
	}
}, ss = class extends so {
	constructor(e) {
		super(), this.isLineBasicMaterial = !0, this.type = "LineBasicMaterial", this.color = new q(16777215), this.map = null, this.linewidth = 1, this.linecap = "round", this.linejoin = "round", this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.color.copy(e.color), this.map = e.map, this.linewidth = e.linewidth, this.linecap = e.linecap, this.linejoin = e.linejoin, this.fog = e.fog, this;
	}
}, cs = /*@__PURE__*/ new W(), ls = /*@__PURE__*/ new W(), us = /*@__PURE__*/ new G(), ds = /*@__PURE__*/ new ko(), fs = /*@__PURE__*/ new Ga(), ps = /*@__PURE__*/ new W(), ms = /*@__PURE__*/ new W(), hs = class extends K {
	constructor(e = new Z(), t = new ss()) {
		super(), this.isLine = !0, this.type = "Line", this.geometry = e, this.material = t, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.updateMorphTargets();
	}
	copy(e, t) {
		return super.copy(e, t), this.morphTargetInfluences = e.morphTargetInfluences === void 0 ? void 0 : e.morphTargetInfluences.slice(), this.morphTargetDictionary = e.morphTargetDictionary === void 0 ? void 0 : Object.assign({}, e.morphTargetDictionary), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
	}
	computeLineDistances() {
		let e = this.geometry;
		if (e.index === null) {
			let t = e.attributes.position, n = [0];
			for (let e = 1, r = t.count; e < r; e++) cs.fromBufferAttribute(t, e - 1), ls.fromBufferAttribute(t, e), n[e] = n[e - 1], n[e] += cs.distanceTo(ls);
			e.setAttribute("lineDistance", new Y(n, 1));
		} else z("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
		return this;
	}
	intersectsFrustum(e) {
		return e.intersectsObject(this);
	}
	raycast(e, t) {
		let n = this.geometry, r = this.matrixWorld, i = e.params.Line.threshold, a = n.drawRange;
		if (n.boundingSphere === null && n.computeBoundingSphere(), fs.copy(n.boundingSphere), fs.applyMatrix4(r), fs.radius += i, e.ray.intersectsSphere(fs) === !1) return;
		us.copy(r).invert(), ds.copy(e.ray).applyMatrix4(us);
		let o = i / ((this.scale.x + this.scale.y + this.scale.z) / 3), s = o * o, c = this.isLineSegments ? 2 : 1, l = n.index, u = n.attributes.position;
		if (l !== null) {
			let n = Math.max(0, a.start), r = Math.min(l.count, a.start + a.count);
			for (let i = n, a = r - 1; i < a; i += c) {
				let n = l.getX(i), r = l.getX(i + 1), a = gs(this, e, ds, s, n, r, i);
				a && t.push(a);
			}
			if (this.isLineLoop) {
				let i = l.getX(r - 1), a = l.getX(n), o = gs(this, e, ds, s, i, a, r - 1);
				o && t.push(o);
			}
		} else {
			let n = Math.max(0, a.start), r = Math.min(u.count, a.start + a.count);
			for (let i = n, a = r - 1; i < a; i += c) {
				let n = gs(this, e, ds, s, i, i + 1, i);
				n && t.push(n);
			}
			if (this.isLineLoop) {
				let i = gs(this, e, ds, s, r - 1, n, r - 1);
				i && t.push(i);
			}
		}
	}
	updateMorphTargets() {
		let e = this.geometry.morphAttributes, t = Object.keys(e);
		if (t.length > 0) {
			let n = e[t[0]];
			if (n !== void 0) {
				this.morphTargetInfluences = [], this.morphTargetDictionary = {};
				for (let e = 0, t = n.length; e < t; e++) {
					let t = n[e].name || String(e);
					this.morphTargetInfluences.push(0), this.morphTargetDictionary[t] = e;
				}
			}
		}
	}
};
function gs(e, t, n, r, i, a, o) {
	let s = e.geometry.attributes.position;
	if (cs.fromBufferAttribute(s, i), ls.fromBufferAttribute(s, a), n.distanceSqToSegment(cs, ls, ps, ms) > r) return;
	ps.applyMatrix4(e.matrixWorld);
	let c = t.ray.origin.distanceTo(ps);
	if (!(c < t.near || c > t.far)) return {
		distance: c,
		point: ms.clone().applyMatrix4(e.matrixWorld),
		index: o,
		face: null,
		faceIndex: null,
		barycoord: null,
		object: e
	};
}
var _s = /*@__PURE__*/ new W(), vs = /*@__PURE__*/ new W(), ys = class extends hs {
	constructor(e, t) {
		super(e, t), this.isLineSegments = !0, this.type = "LineSegments";
	}
	computeLineDistances() {
		let e = this.geometry;
		if (e.index === null) {
			let t = e.attributes.position, n = [];
			for (let e = 0, r = t.count; e < r; e += 2) _s.fromBufferAttribute(t, e), vs.fromBufferAttribute(t, e + 1), n[e] = e === 0 ? 0 : n[e - 1], n[e + 1] = n[e] + _s.distanceTo(vs);
			e.setAttribute("lineDistance", new Y(n, 1));
		} else z("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
		return this;
	}
}, bs = class extends so {
	constructor(e) {
		super(), this.isPointsMaterial = !0, this.type = "PointsMaterial", this.color = new q(16777215), this.map = null, this.alphaMap = null, this.size = 1, this.sizeAttenuation = !0, this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.color.copy(e.color), this.map = e.map, this.alphaMap = e.alphaMap, this.size = e.size, this.sizeAttenuation = e.sizeAttenuation, this.fog = e.fog, this;
	}
}, xs = /*@__PURE__*/ new G(), Ss = /*@__PURE__*/ new ko(), Cs = /*@__PURE__*/ new Ga(), ws = /*@__PURE__*/ new W(), Ts = class extends K {
	constructor(e = new Z(), t = new bs()) {
		super(), this.isPoints = !0, this.type = "Points", this.geometry = e, this.material = t, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.updateMorphTargets();
	}
	copy(e, t) {
		return super.copy(e, t), this.morphTargetInfluences = e.morphTargetInfluences === void 0 ? void 0 : e.morphTargetInfluences.slice(), this.morphTargetDictionary = e.morphTargetDictionary === void 0 ? void 0 : Object.assign({}, e.morphTargetDictionary), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
	}
	intersectsFrustum(e) {
		return e.intersectsObject(this);
	}
	raycast(e, t) {
		let n = this.geometry, r = this.matrixWorld, i = e.params.Points.threshold, a = n.drawRange;
		if (n.boundingSphere === null && n.computeBoundingSphere(), Cs.copy(n.boundingSphere), Cs.applyMatrix4(r), Cs.radius += i, e.ray.intersectsSphere(Cs) === !1) return;
		xs.copy(r).invert(), Ss.copy(e.ray).applyMatrix4(xs);
		let o = i / ((this.scale.x + this.scale.y + this.scale.z) / 3), s = o * o, c = n.index, l = n.attributes.position;
		if (c !== null) {
			let n = Math.max(0, a.start), i = Math.min(c.count, a.start + a.count);
			for (let a = n, o = i; a < o; a++) {
				let n = c.getX(a);
				ws.fromBufferAttribute(l, n), Es(ws, n, s, r, e, t, this);
			}
		} else {
			let n = Math.max(0, a.start), i = Math.min(l.count, a.start + a.count);
			for (let a = n, o = i; a < o; a++) ws.fromBufferAttribute(l, a), Es(ws, a, s, r, e, t, this);
		}
	}
	updateMorphTargets() {
		let e = this.geometry.morphAttributes, t = Object.keys(e);
		if (t.length > 0) {
			let n = e[t[0]];
			if (n !== void 0) {
				this.morphTargetInfluences = [], this.morphTargetDictionary = {};
				for (let e = 0, t = n.length; e < t; e++) {
					let t = n[e].name || String(e);
					this.morphTargetInfluences.push(0), this.morphTargetDictionary[t] = e;
				}
			}
		}
	}
};
function Es(e, t, n, r, i, a, o) {
	let s = Ss.distanceSqToPoint(e);
	if (s < n) {
		let n = new W();
		Ss.closestPointToPoint(e, n), n.applyMatrix4(r);
		let c = i.ray.origin.distanceTo(n);
		if (c < i.near || c > i.far) return;
		a.push({
			distance: c,
			distanceToRay: Math.sqrt(s),
			point: n,
			index: t,
			face: null,
			faceIndex: null,
			barycoord: null,
			object: o
		});
	}
}
var Ds = class extends bi {
	constructor(e = [], t = 301, n, r, i, a, o, s, c, l) {
		super(e, t, n, r, i, a, o, s, c, l), this.isCubeTexture = !0, this.flipY = !1;
	}
	get images() {
		return this.image;
	}
	set images(e) {
		this.image = e;
	}
}, Os = class extends bi {
	constructor(e, t, n, r, i, a, o, s, c) {
		super(e, t, n, r, i, a, o, s, c), this.isCanvasTexture = !0, this.needsUpdate = !0;
	}
}, ks = class extends bi {
	constructor(e, t, n = tn, r, i, a, o = Wt, s = Wt, c, l = pn, u = 1) {
		if (l !== 1026 && l !== 1027) throw Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
		super({
			width: e,
			height: t,
			depth: u
		}, r, i, a, o, s, l, n, c), this.isDepthTexture = !0, this.flipY = !1, this.generateMipmaps = !1, this.compareFunction = null;
	}
	copy(e) {
		return super.copy(e), this.source = new gi(Object.assign({}, e.image)), this.compareFunction = e.compareFunction, this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.compareFunction = this.compareFunction, t;
	}
}, As = class extends ks {
	constructor(e, t = tn, n = 301, r, i, a = Wt, o = Wt, s, c = pn) {
		let l = {
			width: e,
			height: e,
			depth: 1
		}, u = [
			l,
			l,
			l,
			l,
			l,
			l
		];
		super(e, e, t, n, r, i, a, o, s, c), this.image = u, this.isCubeDepthTexture = !0, this.isCubeTexture = !0;
	}
	get images() {
		return this.image;
	}
	set images(e) {
		this.image = e;
	}
}, js = class extends bi {
	constructor(e = null) {
		super(), this.sourceTexture = e, this.isExternalTexture = !0;
	}
	copy(e) {
		return super.copy(e), this.sourceTexture = e.sourceTexture, this;
	}
}, Ms = class e extends Z {
	constructor(e = 1, t = 1, n = 1, r = 1, i = 1, a = 1) {
		super(), this.type = "BoxGeometry", this.parameters = {
			width: e,
			height: t,
			depth: n,
			widthSegments: r,
			heightSegments: i,
			depthSegments: a
		};
		let o = this;
		r = Math.floor(r), i = Math.floor(i), a = Math.floor(a);
		let s = [], c = [], l = [], u = [], d = 0, f = 0;
		p("z", "y", "x", -1, -1, n, t, e, a, i, 0), p("z", "y", "x", 1, -1, n, t, -e, a, i, 1), p("x", "z", "y", 1, 1, e, n, t, r, a, 2), p("x", "z", "y", 1, -1, e, n, -t, r, a, 3), p("x", "y", "z", 1, -1, e, t, n, r, i, 4), p("x", "y", "z", -1, -1, e, t, -n, r, i, 5), this.setIndex(s), this.setAttribute("position", new Y(c, 3)), this.setAttribute("normal", new Y(l, 3)), this.setAttribute("uv", new Y(u, 2));
		function p(e, t, n, r, i, a, p, m, h, g, _) {
			let v = a / h, y = p / g, b = a / 2, x = p / 2, S = m / 2, C = h + 1, w = g + 1, T = 0, E = 0, D = new W();
			for (let a = 0; a < w; a++) {
				let o = a * y - x;
				for (let s = 0; s < C; s++) D[e] = (s * v - b) * r, D[t] = o * i, D[n] = S, c.push(D.x, D.y, D.z), D[e] = 0, D[t] = 0, D[n] = m > 0 ? 1 : -1, l.push(D.x, D.y, D.z), u.push(s / h), u.push(1 - a / g), T += 1;
			}
			for (let e = 0; e < g; e++) for (let t = 0; t < h; t++) {
				let n = d + t + C * e, r = d + t + C * (e + 1), i = d + (t + 1) + C * (e + 1), a = d + (t + 1) + C * e;
				s.push(n, r, a), s.push(r, i, a), E += 6;
			}
			o.addGroup(f, E, _), f += E, d += T;
		}
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.width, t.height, t.depth, t.widthSegments, t.heightSegments, t.depthSegments);
	}
}, Ns = class e extends Z {
	constructor(e = 1, t = 32, n = 0, r = Math.PI * 2) {
		super(), this.type = "CircleGeometry", this.parameters = {
			radius: e,
			segments: t,
			thetaStart: n,
			thetaLength: r
		}, t = Math.max(3, t);
		let i = [], a = [], o = [], s = [], c = new W(), l = new U();
		a.push(0, 0, 0), o.push(0, 0, 1), s.push(.5, .5);
		for (let i = 0, u = 3; i <= t; i++, u += 3) {
			let d = n + i / t * r;
			c.x = e * Math.cos(d), c.y = e * Math.sin(d), a.push(c.x, c.y, c.z), o.push(0, 0, 1), l.x = (a[u] / e + 1) / 2, l.y = (a[u + 1] / e + 1) / 2, s.push(l.x, l.y);
		}
		for (let e = 1; e <= t; e++) i.push(e, e + 1, 0);
		this.setIndex(i), this.setAttribute("position", new Y(a, 3)), this.setAttribute("normal", new Y(o, 3)), this.setAttribute("uv", new Y(s, 2));
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.radius, t.segments, t.thetaStart, t.thetaLength);
	}
}, Ps = class e extends Z {
	constructor(e = 1, t = 1, n = 1, r = 32, i = 1, a = !1, o = 0, s = Math.PI * 2) {
		super(), this.type = "CylinderGeometry", this.parameters = {
			radiusTop: e,
			radiusBottom: t,
			height: n,
			radialSegments: r,
			heightSegments: i,
			openEnded: a,
			thetaStart: o,
			thetaLength: s
		};
		let c = this;
		r = Math.floor(r), i = Math.floor(i);
		let l = [], u = [], d = [], f = [], p = 0, m = [], h = n / 2, g = 0;
		_(), a === !1 && (e > 0 && v(!0), t > 0 && v(!1)), this.setIndex(l), this.setAttribute("position", new Y(u, 3)), this.setAttribute("normal", new Y(d, 3)), this.setAttribute("uv", new Y(f, 2));
		function _() {
			let a = new W(), _ = new W(), v = 0, y = (t - e) / n;
			for (let c = 0; c <= i; c++) {
				let l = [], g = c / i, v = g * (t - e) + e;
				for (let e = 0; e <= r; e++) {
					let t = e / r, i = t * s + o, c = Math.sin(i), m = Math.cos(i);
					_.x = v * c, _.y = -g * n + h, _.z = v * m, u.push(_.x, _.y, _.z), a.set(c, y, m).normalize(), d.push(a.x, a.y, a.z), f.push(t, 1 - g), l.push(p++);
				}
				m.push(l);
			}
			for (let n = 0; n < r; n++) for (let r = 0; r < i; r++) {
				let a = m[r][n], o = m[r + 1][n], s = m[r + 1][n + 1], c = m[r][n + 1];
				(e > 0 || r !== 0) && (l.push(a, o, c), v += 3), (t > 0 || r !== i - 1) && (l.push(o, s, c), v += 3);
			}
			c.addGroup(g, v, 0), g += v;
		}
		function v(n) {
			let i = p, a = new U(), m = new W(), _ = 0, v = n === !0 ? e : t, y = n === !0 ? 1 : -1;
			for (let e = 1; e <= r; e++) u.push(0, h * y, 0), d.push(0, y, 0), f.push(.5, .5), p++;
			let b = p;
			for (let e = 0; e <= r; e++) {
				let t = e / r * s + o, n = Math.cos(t), i = Math.sin(t);
				m.x = v * i, m.y = h * y, m.z = v * n, u.push(m.x, m.y, m.z), d.push(0, y, 0), a.x = n * .5 + .5, a.y = i * .5 * y + .5, f.push(a.x, a.y), p++;
			}
			for (let e = 0; e < r; e++) {
				let t = i + e, r = b + e;
				n === !0 ? l.push(r, r + 1, t) : l.push(r + 1, r, t), _ += 3;
			}
			c.addGroup(g, _, n === !0 ? 1 : 2), g += _;
		}
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.radiusTop, t.radiusBottom, t.height, t.radialSegments, t.heightSegments, t.openEnded, t.thetaStart, t.thetaLength);
	}
}, Fs = class e extends Ps {
	constructor(e = 1, t = 1, n = 32, r = 1, i = !1, a = 0, o = Math.PI * 2) {
		super(0, e, t, n, r, i, a, o), this.type = "ConeGeometry", this.parameters = {
			radius: e,
			height: t,
			radialSegments: n,
			heightSegments: r,
			openEnded: i,
			thetaStart: a,
			thetaLength: o
		};
	}
	static fromJSON(t) {
		return new e(t.radius, t.height, t.radialSegments, t.heightSegments, t.openEnded, t.thetaStart, t.thetaLength);
	}
}, Is = class e extends Z {
	constructor(e = [], t = [], n = 1, r = 0) {
		super(), this.type = "PolyhedronGeometry", this.parameters = {
			vertices: e,
			indices: t,
			radius: n,
			detail: r
		};
		let i = [], a = [];
		o(r), c(n), l(), this.setAttribute("position", new Y(i, 3)), this.setAttribute("normal", new Y(i.slice(), 3)), this.setAttribute("uv", new Y(a, 2)), r === 0 ? this.computeVertexNormals() : this.normalizeNormals();
		function o(e) {
			let n = new W(), r = new W(), i = new W();
			for (let a = 0; a < t.length; a += 3) f(t[a + 0], n), f(t[a + 1], r), f(t[a + 2], i), s(n, r, i, e);
		}
		function s(e, t, n, r) {
			let i = r + 1, a = [];
			for (let r = 0; r <= i; r++) {
				a[r] = [];
				let o = e.clone().lerp(n, r / i), s = t.clone().lerp(n, r / i), c = i - r;
				for (let e = 0; e <= c; e++) e === 0 && r === i ? a[r][e] = o : a[r][e] = o.clone().lerp(s, e / c);
			}
			for (let e = 0; e < i; e++) for (let t = 0; t < 2 * (i - e) - 1; t++) {
				let n = Math.floor(t / 2);
				t % 2 == 0 ? (d(a[e][n + 1]), d(a[e + 1][n]), d(a[e][n])) : (d(a[e][n + 1]), d(a[e + 1][n + 1]), d(a[e + 1][n]));
			}
		}
		function c(e) {
			let t = new W();
			for (let n = 0; n < i.length; n += 3) t.x = i[n + 0], t.y = i[n + 1], t.z = i[n + 2], t.normalize().multiplyScalar(e), i[n + 0] = t.x, i[n + 1] = t.y, i[n + 2] = t.z;
		}
		function l() {
			let e = new W();
			for (let t = 0; t < i.length; t += 3) {
				e.x = i[t + 0], e.y = i[t + 1], e.z = i[t + 2];
				let n = h(e) / 2 / Math.PI + .5, r = g(e) / Math.PI + .5;
				a.push(n, 1 - r);
			}
			p(), u();
		}
		function u() {
			for (let e = 0; e < a.length; e += 6) {
				let t = a[e + 0], n = a[e + 2], r = a[e + 4];
				Math.max(t, n, r) > .9 && Math.min(t, n, r) < .1 && (t < .2 && (a[e + 0] += 1), n < .2 && (a[e + 2] += 1), r < .2 && (a[e + 4] += 1));
			}
		}
		function d(e) {
			i.push(e.x, e.y, e.z);
		}
		function f(t, n) {
			let r = t * 3;
			n.x = e[r + 0], n.y = e[r + 1], n.z = e[r + 2];
		}
		function p() {
			let e = new W(), t = new W(), n = new W(), r = new W(), o = new U(), s = new U(), c = new U();
			for (let l = 0, u = 0; l < i.length; l += 9, u += 6) {
				e.set(i[l + 0], i[l + 1], i[l + 2]), t.set(i[l + 3], i[l + 4], i[l + 5]), n.set(i[l + 6], i[l + 7], i[l + 8]), o.set(a[u + 0], a[u + 1]), s.set(a[u + 2], a[u + 3]), c.set(a[u + 4], a[u + 5]), r.copy(e).add(t).add(n).divideScalar(3);
				let d = h(r);
				m(o, u + 0, e, d), m(s, u + 2, t, d), m(c, u + 4, n, d);
			}
		}
		function m(e, t, n, r) {
			r < 0 && e.x === 1 && (a[t] = e.x - 1), n.x === 0 && n.z === 0 && (a[t] = r / 2 / Math.PI + .5);
		}
		function h(e) {
			return Math.atan2(e.z, -e.x);
		}
		function g(e) {
			return Math.atan2(-e.y, Math.sqrt(e.x * e.x + e.z * e.z));
		}
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.vertices, t.indices, t.radius, t.detail);
	}
}, Ls = class e extends Is {
	constructor(e = 1, t = 0) {
		let n = (1 + Math.sqrt(5)) / 2, r = 1 / n, i = [
			-1,
			-1,
			-1,
			-1,
			-1,
			1,
			-1,
			1,
			-1,
			-1,
			1,
			1,
			1,
			-1,
			-1,
			1,
			-1,
			1,
			1,
			1,
			-1,
			1,
			1,
			1,
			0,
			-r,
			-n,
			0,
			-r,
			n,
			0,
			r,
			-n,
			0,
			r,
			n,
			-r,
			-n,
			0,
			-r,
			n,
			0,
			r,
			-n,
			0,
			r,
			n,
			0,
			-n,
			0,
			-r,
			n,
			0,
			-r,
			-n,
			0,
			r,
			n,
			0,
			r
		];
		super(i, [
			3,
			11,
			7,
			3,
			7,
			15,
			3,
			15,
			13,
			7,
			19,
			17,
			7,
			17,
			6,
			7,
			6,
			15,
			17,
			4,
			8,
			17,
			8,
			10,
			17,
			10,
			6,
			8,
			0,
			16,
			8,
			16,
			2,
			8,
			2,
			10,
			0,
			12,
			1,
			0,
			1,
			18,
			0,
			18,
			16,
			6,
			10,
			2,
			6,
			2,
			13,
			6,
			13,
			15,
			2,
			16,
			18,
			2,
			18,
			3,
			2,
			3,
			13,
			18,
			1,
			9,
			18,
			9,
			11,
			18,
			11,
			3,
			4,
			14,
			12,
			4,
			12,
			0,
			4,
			0,
			8,
			11,
			9,
			5,
			11,
			5,
			19,
			11,
			19,
			7,
			19,
			5,
			14,
			19,
			14,
			4,
			19,
			4,
			17,
			1,
			12,
			14,
			1,
			14,
			5,
			1,
			5,
			9
		], e, t), this.type = "DodecahedronGeometry", this.parameters = {
			radius: e,
			detail: t
		};
	}
	static fromJSON(t) {
		return new e(t.radius, t.detail);
	}
}, Rs = class {
	constructor() {
		this.type = "Curve", this.arcLengthDivisions = 200, this.needsUpdate = !1, this.cacheArcLengths = null;
	}
	getPoint() {
		z("Curve: .getPoint() not implemented.");
	}
	getPointAt(e, t) {
		let n = this.getUtoTmapping(e);
		return this.getPoint(n, t);
	}
	getPoints(e = 5) {
		let t = [];
		for (let n = 0; n <= e; n++) t.push(this.getPoint(n / e));
		return t;
	}
	getSpacedPoints(e = 5) {
		let t = [];
		for (let n = 0; n <= e; n++) t.push(this.getPointAt(n / e));
		return t;
	}
	getLength() {
		let e = this.getLengths();
		return e[e.length - 1];
	}
	getLengths(e = this.arcLengthDivisions) {
		if (this.cacheArcLengths && this.cacheArcLengths.length === e + 1 && !this.needsUpdate) return this.cacheArcLengths;
		this.needsUpdate = !1;
		let t = [], n, r = this.getPoint(0), i = 0;
		t.push(0);
		for (let a = 1; a <= e; a++) n = this.getPoint(a / e), i += n.distanceTo(r), t.push(i), r = n;
		return this.cacheArcLengths = t, t;
	}
	updateArcLengths() {
		this.needsUpdate = !0, this.getLengths();
	}
	getUtoTmapping(e, t = null) {
		let n = this.getLengths(), r = 0, i = n.length, a;
		a = t || e * n[i - 1];
		let o = 0, s = i - 1, c;
		for (; o <= s;) if (r = Math.floor(o + (s - o) / 2), c = n[r] - a, c < 0) o = r + 1;
		else if (c > 0) s = r - 1;
		else {
			s = r;
			break;
		}
		if (r = s, n[r] === a) return r / (i - 1);
		let l = n[r], u = n[r + 1] - l, d = (a - l) / u;
		return (r + d) / (i - 1);
	}
	getTangent(e, t) {
		let n = 1e-4, r = e - n, i = e + n;
		r < 0 && (r = 0), i > 1 && (i = 1);
		let a = this.getPoint(r), o = this.getPoint(i), s = t || (a.isVector2 ? new U() : new W());
		return s.copy(o).sub(a).normalize(), s;
	}
	getTangentAt(e, t) {
		let n = this.getUtoTmapping(e);
		return this.getTangent(n, t);
	}
	computeFrenetFrames(e, t = !1) {
		let n = new W(), r = [], i = [], a = [], o = new W(), s = new G();
		for (let t = 0; t <= e; t++) {
			let n = t / e;
			r[t] = this.getTangentAt(n, new W());
		}
		i[0] = new W(), a[0] = new W();
		let c = Number.MAX_VALUE, l = Math.abs(r[0].x), u = Math.abs(r[0].y), d = Math.abs(r[0].z);
		l <= c && (c = l, n.set(1, 0, 0)), u <= c && (c = u, n.set(0, 1, 0)), d <= c && n.set(0, 0, 1), o.crossVectors(r[0], n).normalize(), i[0].crossVectors(r[0], o), a[0].crossVectors(r[0], i[0]);
		for (let t = 1; t <= e; t++) {
			if (i[t] = i[t - 1].clone(), a[t] = a[t - 1].clone(), o.crossVectors(r[t - 1], r[t]), o.length() > 2 ** -52) {
				o.normalize();
				let e = Math.acos(V(r[t - 1].dot(r[t]), -1, 1));
				i[t].applyMatrix4(s.makeRotationAxis(o, e));
			}
			a[t].crossVectors(r[t], i[t]);
		}
		if (t === !0) {
			let t = Math.acos(V(i[0].dot(i[e]), -1, 1));
			t /= e, r[0].dot(o.crossVectors(i[0], i[e])) > 0 && (t = -t);
			for (let n = 1; n <= e; n++) i[n].applyMatrix4(s.makeRotationAxis(r[n], t * n)), a[n].crossVectors(r[n], i[n]);
		}
		return {
			tangents: r,
			normals: i,
			binormals: a
		};
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.arcLengthDivisions = e.arcLengthDivisions, this.cacheArcLengths = null, this;
	}
	toJSON() {
		let e = { metadata: {
			version: 4.7,
			type: "Curve",
			generator: "Curve.toJSON"
		} };
		return e.arcLengthDivisions = this.arcLengthDivisions, e.type = this.type, e;
	}
	fromJSON(e) {
		return this.arcLengthDivisions = e.arcLengthDivisions, this.cacheArcLengths = null, this;
	}
}, zs = class extends Rs {
	constructor(e = 0, t = 0, n = 1, r = 1, i = 0, a = Math.PI * 2, o = !1, s = 0) {
		super(), this.isEllipseCurve = !0, this.type = "EllipseCurve", this.aX = e, this.aY = t, this.xRadius = n, this.yRadius = r, this.aStartAngle = i, this.aEndAngle = a, this.aClockwise = o, this.aRotation = s;
	}
	getPoint(e, t = new U()) {
		let n = t, r = Math.PI * 2, i = this.aEndAngle - this.aStartAngle, a = Math.abs(i) < 2 ** -52;
		for (; i < 0;) i += r;
		for (; i > r;) i -= r;
		i < 2 ** -52 && (i = a ? 0 : r), this.aClockwise === !0 && !a && (i === r ? i = -r : i -= r);
		let o = this.aStartAngle + e * i, s = this.aX + this.xRadius * Math.cos(o), c = this.aY + this.yRadius * Math.sin(o);
		if (this.aRotation !== 0) {
			let e = Math.cos(this.aRotation), t = Math.sin(this.aRotation), n = s - this.aX, r = c - this.aY;
			s = n * e - r * t + this.aX, c = n * t + r * e + this.aY;
		}
		return n.set(s, c);
	}
	copy(e) {
		return super.copy(e), this.aX = e.aX, this.aY = e.aY, this.xRadius = e.xRadius, this.yRadius = e.yRadius, this.aStartAngle = e.aStartAngle, this.aEndAngle = e.aEndAngle, this.aClockwise = e.aClockwise, this.aRotation = e.aRotation, this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.aX = this.aX, e.aY = this.aY, e.xRadius = this.xRadius, e.yRadius = this.yRadius, e.aStartAngle = this.aStartAngle, e.aEndAngle = this.aEndAngle, e.aClockwise = this.aClockwise, e.aRotation = this.aRotation, e;
	}
	fromJSON(e) {
		return super.fromJSON(e), this.aX = e.aX, this.aY = e.aY, this.xRadius = e.xRadius, this.yRadius = e.yRadius, this.aStartAngle = e.aStartAngle, this.aEndAngle = e.aEndAngle, this.aClockwise = e.aClockwise, this.aRotation = e.aRotation, this;
	}
}, Bs = class extends zs {
	constructor(e, t, n, r, i, a) {
		super(e, t, n, n, r, i, a), this.isArcCurve = !0, this.type = "ArcCurve";
	}
};
function Vs() {
	let e = 0, t = 0, n = 0, r = 0;
	function i(i, a, o, s) {
		e = i, t = o, n = -3 * i + 3 * a - 2 * o - s, r = 2 * i - 2 * a + o + s;
	}
	return {
		initCatmullRom: function(e, t, n, r, a) {
			i(t, n, a * (n - e), a * (r - t));
		},
		initNonuniformCatmullRom: function(e, t, n, r, a, o, s) {
			let c = (t - e) / a - (n - e) / (a + o) + (n - t) / o, l = (n - t) / o - (r - t) / (o + s) + (r - n) / s;
			c *= o, l *= o, i(t, n, c, l);
		},
		calc: function(i) {
			let a = i * i, o = a * i;
			return e + t * i + n * a + r * o;
		}
	};
}
var Hs = /*@__PURE__*/ new W(), Us = /*@__PURE__*/ new W(), Ws = /*@__PURE__*/ new Vs(), Gs = /*@__PURE__*/ new Vs(), Ks = /*@__PURE__*/ new Vs(), qs = class extends Rs {
	constructor(e = [], t = !1, n = "centripetal", r = .5) {
		super(), this.isCatmullRomCurve3 = !0, this.type = "CatmullRomCurve3", this.points = e, this.closed = t, this.curveType = n, this.tension = r;
	}
	getPoint(e, t = new W()) {
		let n = t, r = this.points, i = r.length, a = (i - +!this.closed) * e, o = Math.floor(a), s = a - o;
		this.closed ? o += o > 0 ? 0 : (Math.floor(Math.abs(o) / i) + 1) * i : s === 0 && o === i - 1 && (o = i - 2, s = 1);
		let c, l;
		this.closed || o > 0 ? c = r[(o - 1) % i] : (Us.subVectors(r[0], r[1]).add(r[0]), c = Us);
		let u = r[o % i], d = r[(o + 1) % i];
		if (this.closed || o + 2 < i ? l = r[(o + 2) % i] : (Hs.subVectors(r[i - 1], r[i - 2]).add(r[i - 1]), l = Hs), this.curveType === "centripetal" || this.curveType === "chordal") {
			let e = this.curveType === "chordal" ? .5 : .25, t = c.distanceToSquared(u) ** +e, n = u.distanceToSquared(d) ** +e, r = d.distanceToSquared(l) ** +e;
			n < 1e-4 && (n = 1), t < 1e-4 && (t = n), r < 1e-4 && (r = n), Ws.initNonuniformCatmullRom(c.x, u.x, d.x, l.x, t, n, r), Gs.initNonuniformCatmullRom(c.y, u.y, d.y, l.y, t, n, r), Ks.initNonuniformCatmullRom(c.z, u.z, d.z, l.z, t, n, r);
		} else this.curveType === "catmullrom" && (Ws.initCatmullRom(c.x, u.x, d.x, l.x, this.tension), Gs.initCatmullRom(c.y, u.y, d.y, l.y, this.tension), Ks.initCatmullRom(c.z, u.z, d.z, l.z, this.tension));
		return n.set(Ws.calc(s), Gs.calc(s), Ks.calc(s)), n;
	}
	copy(e) {
		super.copy(e), this.points = [];
		for (let t = 0, n = e.points.length; t < n; t++) {
			let n = e.points[t];
			this.points.push(n.clone());
		}
		return this.closed = e.closed, this.curveType = e.curveType, this.tension = e.tension, this;
	}
	toJSON() {
		let e = super.toJSON();
		e.points = [];
		for (let t = 0, n = this.points.length; t < n; t++) {
			let n = this.points[t];
			e.points.push(n.toArray());
		}
		return e.closed = this.closed, e.curveType = this.curveType, e.tension = this.tension, e;
	}
	fromJSON(e) {
		super.fromJSON(e), this.points = [];
		for (let t = 0, n = e.points.length; t < n; t++) {
			let n = e.points[t];
			this.points.push(new W().fromArray(n));
		}
		return this.closed = e.closed, this.curveType = e.curveType, this.tension = e.tension, this;
	}
};
function Js(e, t, n, r, i) {
	let a = (r - t) * .5, o = (i - n) * .5, s = e * e, c = e * s;
	return (2 * n - 2 * r + a + o) * c + (-3 * n + 3 * r - 2 * a - o) * s + a * e + n;
}
function Ys(e, t) {
	let n = 1 - e;
	return n * n * t;
}
function Xs(e, t) {
	return 2 * (1 - e) * e * t;
}
function Zs(e, t) {
	return e * e * t;
}
function Qs(e, t, n, r) {
	return Ys(e, t) + Xs(e, n) + Zs(e, r);
}
function $s(e, t) {
	let n = 1 - e;
	return n * n * n * t;
}
function ec(e, t) {
	let n = 1 - e;
	return 3 * n * n * e * t;
}
function tc(e, t) {
	return 3 * (1 - e) * e * e * t;
}
function nc(e, t) {
	return e * e * e * t;
}
function rc(e, t, n, r, i) {
	return $s(e, t) + ec(e, n) + tc(e, r) + nc(e, i);
}
var ic = class extends Rs {
	constructor(e = new U(), t = new U(), n = new U(), r = new U()) {
		super(), this.isCubicBezierCurve = !0, this.type = "CubicBezierCurve", this.v0 = e, this.v1 = t, this.v2 = n, this.v3 = r;
	}
	getPoint(e, t = new U()) {
		let n = t, r = this.v0, i = this.v1, a = this.v2, o = this.v3;
		return n.set(rc(e, r.x, i.x, a.x, o.x), rc(e, r.y, i.y, a.y, o.y)), n;
	}
	copy(e) {
		return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this.v3.copy(e.v3), this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.v0 = this.v0.toArray(), e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e.v3 = this.v3.toArray(), e;
	}
	fromJSON(e) {
		return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this.v3.fromArray(e.v3), this;
	}
}, ac = class extends Rs {
	constructor(e = new W(), t = new W(), n = new W(), r = new W()) {
		super(), this.isCubicBezierCurve3 = !0, this.type = "CubicBezierCurve3", this.v0 = e, this.v1 = t, this.v2 = n, this.v3 = r;
	}
	getPoint(e, t = new W()) {
		let n = t, r = this.v0, i = this.v1, a = this.v2, o = this.v3;
		return n.set(rc(e, r.x, i.x, a.x, o.x), rc(e, r.y, i.y, a.y, o.y), rc(e, r.z, i.z, a.z, o.z)), n;
	}
	copy(e) {
		return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this.v3.copy(e.v3), this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.v0 = this.v0.toArray(), e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e.v3 = this.v3.toArray(), e;
	}
	fromJSON(e) {
		return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this.v3.fromArray(e.v3), this;
	}
}, oc = class extends Rs {
	constructor(e = new U(), t = new U()) {
		super(), this.isLineCurve = !0, this.type = "LineCurve", this.v1 = e, this.v2 = t;
	}
	getPoint(e, t = new U()) {
		let n = t;
		return e === 1 ? n.copy(this.v2) : (n.copy(this.v2).sub(this.v1), n.multiplyScalar(e).add(this.v1)), n;
	}
	getPointAt(e, t) {
		return this.getPoint(e, t);
	}
	getTangent(e, t = new U()) {
		return t.subVectors(this.v2, this.v1).normalize();
	}
	getTangentAt(e, t) {
		return this.getTangent(e, t);
	}
	copy(e) {
		return super.copy(e), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e;
	}
	fromJSON(e) {
		return super.fromJSON(e), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
	}
}, sc = class extends Rs {
	constructor(e = new W(), t = new W()) {
		super(), this.isLineCurve3 = !0, this.type = "LineCurve3", this.v1 = e, this.v2 = t;
	}
	getPoint(e, t = new W()) {
		let n = t;
		return e === 1 ? n.copy(this.v2) : (n.copy(this.v2).sub(this.v1), n.multiplyScalar(e).add(this.v1)), n;
	}
	getPointAt(e, t) {
		return this.getPoint(e, t);
	}
	getTangent(e, t = new W()) {
		return t.subVectors(this.v2, this.v1).normalize();
	}
	getTangentAt(e, t) {
		return this.getTangent(e, t);
	}
	copy(e) {
		return super.copy(e), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e;
	}
	fromJSON(e) {
		return super.fromJSON(e), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
	}
}, cc = class extends Rs {
	constructor(e = new U(), t = new U(), n = new U()) {
		super(), this.isQuadraticBezierCurve = !0, this.type = "QuadraticBezierCurve", this.v0 = e, this.v1 = t, this.v2 = n;
	}
	getPoint(e, t = new U()) {
		let n = t, r = this.v0, i = this.v1, a = this.v2;
		return n.set(Qs(e, r.x, i.x, a.x), Qs(e, r.y, i.y, a.y)), n;
	}
	copy(e) {
		return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.v0 = this.v0.toArray(), e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e;
	}
	fromJSON(e) {
		return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
	}
}, lc = class extends Rs {
	constructor(e = new W(), t = new W(), n = new W()) {
		super(), this.isQuadraticBezierCurve3 = !0, this.type = "QuadraticBezierCurve3", this.v0 = e, this.v1 = t, this.v2 = n;
	}
	getPoint(e, t = new W()) {
		let n = t, r = this.v0, i = this.v1, a = this.v2;
		return n.set(Qs(e, r.x, i.x, a.x), Qs(e, r.y, i.y, a.y), Qs(e, r.z, i.z, a.z)), n;
	}
	copy(e) {
		return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.v0 = this.v0.toArray(), e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e;
	}
	fromJSON(e) {
		return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
	}
}, uc = class extends Rs {
	constructor(e = []) {
		super(), this.isSplineCurve = !0, this.type = "SplineCurve", this.points = e;
	}
	getPoint(e, t = new U()) {
		let n = t, r = this.points, i = (r.length - 1) * e, a = Math.floor(i), o = i - a, s = r[a === 0 ? a : a - 1], c = r[a], l = r[a > r.length - 2 ? r.length - 1 : a + 1], u = r[a > r.length - 3 ? r.length - 1 : a + 2];
		return n.set(Js(o, s.x, c.x, l.x, u.x), Js(o, s.y, c.y, l.y, u.y)), n;
	}
	copy(e) {
		super.copy(e), this.points = [];
		for (let t = 0, n = e.points.length; t < n; t++) {
			let n = e.points[t];
			this.points.push(n.clone());
		}
		return this;
	}
	toJSON() {
		let e = super.toJSON();
		e.points = [];
		for (let t = 0, n = this.points.length; t < n; t++) {
			let n = this.points[t];
			e.points.push(n.toArray());
		}
		return e;
	}
	fromJSON(e) {
		super.fromJSON(e), this.points = [];
		for (let t = 0, n = e.points.length; t < n; t++) {
			let n = e.points[t];
			this.points.push(new U().fromArray(n));
		}
		return this;
	}
}, dc = /*#__PURE__*/ Object.freeze({
	__proto__: null,
	ArcCurve: Bs,
	CatmullRomCurve3: qs,
	CubicBezierCurve: ic,
	CubicBezierCurve3: ac,
	EllipseCurve: zs,
	LineCurve: oc,
	LineCurve3: sc,
	QuadraticBezierCurve: cc,
	QuadraticBezierCurve3: lc,
	SplineCurve: uc
}), fc = class extends Rs {
	constructor() {
		super(), this.type = "CurvePath", this.curves = [], this.autoClose = !1, this.cacheLengths = null;
	}
	add(e) {
		this.curves.push(e);
	}
	closePath() {
		let e = this.curves[0].getPoint(0), t = this.curves[this.curves.length - 1].getPoint(1);
		if (!e.equals(t)) {
			let n = e.isVector2 === !0 ? "LineCurve" : "LineCurve3";
			this.curves.push(new dc[n](t, e));
		}
		return this;
	}
	getPoint(e, t) {
		let n = e * this.getLength(), r = this.getCurveLengths(), i = 0;
		for (; i < r.length;) {
			if (r[i] >= n) {
				let e = r[i] - n, a = this.curves[i], o = a.getLength(), s = o === 0 ? 0 : 1 - e / o;
				return a.getPointAt(s, t);
			}
			i++;
		}
		return null;
	}
	getLength() {
		let e = this.getCurveLengths();
		return e[e.length - 1];
	}
	updateArcLengths() {
		this.needsUpdate = !0, this.cacheLengths = null, this.getCurveLengths();
	}
	getCurveLengths() {
		if (this.cacheLengths && this.cacheLengths.length === this.curves.length) return this.cacheLengths;
		let e = [], t = 0;
		for (let n = 0, r = this.curves.length; n < r; n++) t += this.curves[n].getLength(), e.push(t);
		return this.cacheLengths = e, e;
	}
	getSpacedPoints(e = 40) {
		let t = [];
		for (let n = 0; n <= e; n++) t.push(this.getPoint(n / e));
		return this.autoClose && t.push(t[0]), t;
	}
	getPoints(e = 12) {
		let t = [], n;
		for (let r = 0, i = this.curves; r < i.length; r++) {
			let a = i[r], o = a.isEllipseCurve ? e * 2 : a.isLineCurve || a.isLineCurve3 ? 1 : a.isSplineCurve ? e * a.points.length : e, s = a.getPoints(o);
			for (let e = 0; e < s.length; e++) {
				let r = s[e];
				n && n.equals(r) || (t.push(r), n = r);
			}
		}
		return this.autoClose && t.length > 1 && !t[t.length - 1].equals(t[0]) && t.push(t[0]), t;
	}
	copy(e) {
		super.copy(e), this.curves = [];
		for (let t = 0, n = e.curves.length; t < n; t++) {
			let n = e.curves[t];
			this.curves.push(n.clone());
		}
		return this.autoClose = e.autoClose, this.cacheLengths = null, this;
	}
	toJSON() {
		let e = super.toJSON();
		e.autoClose = this.autoClose, e.curves = [];
		for (let t = 0, n = this.curves.length; t < n; t++) {
			let n = this.curves[t];
			e.curves.push(n.toJSON());
		}
		return e;
	}
	fromJSON(e) {
		super.fromJSON(e), this.autoClose = e.autoClose, this.curves = [];
		for (let t = 0, n = e.curves.length; t < n; t++) {
			let n = e.curves[t];
			this.curves.push(new dc[n.type]().fromJSON(n));
		}
		return this.cacheLengths = null, this;
	}
}, pc = class extends fc {
	constructor(e) {
		super(), this.type = "Path", this.currentPoint = new U(), e && this.setFromPoints(e);
	}
	setFromPoints(e) {
		this.moveTo(e[0].x, e[0].y);
		for (let t = 1, n = e.length; t < n; t++) this.lineTo(e[t].x, e[t].y);
		return this;
	}
	moveTo(e, t) {
		return this.currentPoint.set(e, t), this;
	}
	lineTo(e, t) {
		let n = new oc(this.currentPoint.clone(), new U(e, t));
		return this.curves.push(n), this.currentPoint.set(e, t), this;
	}
	quadraticCurveTo(e, t, n, r) {
		let i = new cc(this.currentPoint.clone(), new U(e, t), new U(n, r));
		return this.curves.push(i), this.currentPoint.set(n, r), this;
	}
	bezierCurveTo(e, t, n, r, i, a) {
		let o = new ic(this.currentPoint.clone(), new U(e, t), new U(n, r), new U(i, a));
		return this.curves.push(o), this.currentPoint.set(i, a), this;
	}
	splineThru(e) {
		let t = new uc([this.currentPoint.clone()].concat(e));
		return this.curves.push(t), this.currentPoint.copy(e[e.length - 1]), this;
	}
	arc(e, t, n, r, i, a) {
		let o = this.currentPoint.x, s = this.currentPoint.y;
		return this.absarc(e + o, t + s, n, r, i, a), this;
	}
	absarc(e, t, n, r, i, a) {
		return this.absellipse(e, t, n, n, r, i, a), this;
	}
	ellipse(e, t, n, r, i, a, o, s) {
		let c = this.currentPoint.x, l = this.currentPoint.y;
		return this.absellipse(e + c, t + l, n, r, i, a, o, s), this;
	}
	absellipse(e, t, n, r, i, a, o, s) {
		let c = new zs(e, t, n, r, i, a, o, s);
		if (this.curves.length > 0) {
			let e = c.getPoint(0);
			e.equals(this.currentPoint) || this.lineTo(e.x, e.y);
		}
		this.curves.push(c);
		let l = c.getPoint(1);
		return this.currentPoint.copy(l), this;
	}
	copy(e) {
		return super.copy(e), this.currentPoint.copy(e.currentPoint), this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.currentPoint = this.currentPoint.toArray(), e;
	}
	fromJSON(e) {
		return super.fromJSON(e), this.currentPoint.fromArray(e.currentPoint), this;
	}
}, mc = class extends pc {
	constructor(e) {
		super(e), this.uuid = Pr(), this.type = "Shape", this.holes = [];
	}
	getPointsHoles(e) {
		let t = [];
		for (let n = 0, r = this.holes.length; n < r; n++) t[n] = this.holes[n].getPoints(e);
		return t;
	}
	extractPoints(e) {
		return {
			shape: this.getPoints(e),
			holes: this.getPointsHoles(e)
		};
	}
	copy(e) {
		super.copy(e), this.holes = [];
		for (let t = 0, n = e.holes.length; t < n; t++) {
			let n = e.holes[t];
			this.holes.push(n.clone());
		}
		return this;
	}
	toJSON() {
		let e = super.toJSON();
		e.uuid = this.uuid, e.holes = [];
		for (let t = 0, n = this.holes.length; t < n; t++) {
			let n = this.holes[t];
			e.holes.push(n.toJSON());
		}
		return e;
	}
	fromJSON(e) {
		super.fromJSON(e), this.uuid = e.uuid, this.holes = [];
		for (let t = 0, n = e.holes.length; t < n; t++) {
			let n = e.holes[t];
			this.holes.push(new pc().fromJSON(n));
		}
		return this;
	}
};
function hc(e, t, n = 2) {
	let r = t && t.length, i = r ? t[0] * n : e.length, a = gc(e, 0, i, n, !0), o = [];
	if (!a || a.next === a.prev) return o;
	let s, c, l;
	if (r && (a = Cc(e, t, a, n)), e.length > 80 * n) {
		s = e[0], c = e[1];
		let t = s, r = c;
		for (let a = n; a < i; a += n) {
			let n = e[a], i = e[a + 1];
			n < s && (s = n), i < c && (c = i), n > t && (t = n), i > r && (r = i);
		}
		l = Math.max(t - s, r - c), l = l === 0 ? 0 : 32767 / l;
	}
	return vc(a, o, n, s, c, l, 0), o;
}
function gc(e, t, n, r, i) {
	let a;
	if (i === Kc(e, t, n, r) > 0) for (let i = t; i < n; i += r) a = Uc(i / r | 0, e[i], e[i + 1], a);
	else for (let i = n - r; i >= t; i -= r) a = Uc(i / r | 0, e[i], e[i + 1], a);
	return a && Fc(a, a.next) && (Wc(a), a = a.next), a;
}
function _c(e, t) {
	if (!e) return e;
	t ||= e;
	let n = e, r;
	do
		if (r = !1, !n.steiner && (Fc(n, n.next) || Q(n.prev, n, n.next) === 0)) {
			if (Wc(n), n = t = n.prev, n === n.next) break;
			r = !0;
		} else n = n.next;
	while (r || n !== t);
	return t;
}
function vc(e, t, n, r, i, a, o) {
	if (!e) return;
	!o && a && Oc(e, r, i, a);
	let s = e;
	for (; e.prev !== e.next;) {
		let c = e.prev, l = e.next;
		if (a ? bc(e, r, i, a) : yc(e)) t.push(c.i, e.i, l.i), Wc(e), e = l.next, s = l.next;
		else if (e = l, e === s) {
			o ? o === 1 ? (e = xc(_c(e), t), vc(e, t, n, r, i, a, 2)) : o === 2 && Sc(e, t, n, r, i, a) : vc(_c(e), t, n, r, i, a, 1);
			break;
		}
	}
}
function yc(e) {
	let t = e.prev, n = e, r = e.next;
	if (Q(t, n, r) >= 0) return !1;
	let i = t.x, a = n.x, o = r.x, s = t.y, c = n.y, l = r.y, u = Math.min(i, a, o), d = Math.min(s, c, l), f = Math.max(i, a, o), p = Math.max(s, c, l), m = r.next;
	for (; m !== t;) {
		if (m.x >= u && m.x <= f && m.y >= d && m.y <= p && Nc(i, s, a, c, o, l, m.x, m.y) && Q(m.prev, m, m.next) >= 0) return !1;
		m = m.next;
	}
	return !0;
}
function bc(e, t, n, r) {
	let i = e.prev, a = e, o = e.next;
	if (Q(i, a, o) >= 0) return !1;
	let s = i.x, c = a.x, l = o.x, u = i.y, d = a.y, f = o.y, p = Math.min(s, c, l), m = Math.min(u, d, f), h = Math.max(s, c, l), g = Math.max(u, d, f), _ = Ac(p, m, t, n, r), v = Ac(h, g, t, n, r), y = e.prevZ, b = e.nextZ;
	for (; y && y.z >= _ && b && b.z <= v;) {
		if (y.x >= p && y.x <= h && y.y >= m && y.y <= g && y !== i && y !== o && Nc(s, u, c, d, l, f, y.x, y.y) && Q(y.prev, y, y.next) >= 0 || (y = y.prevZ, b.x >= p && b.x <= h && b.y >= m && b.y <= g && b !== i && b !== o && Nc(s, u, c, d, l, f, b.x, b.y) && Q(b.prev, b, b.next) >= 0)) return !1;
		b = b.nextZ;
	}
	for (; y && y.z >= _;) {
		if (y.x >= p && y.x <= h && y.y >= m && y.y <= g && y !== i && y !== o && Nc(s, u, c, d, l, f, y.x, y.y) && Q(y.prev, y, y.next) >= 0) return !1;
		y = y.prevZ;
	}
	for (; b && b.z <= v;) {
		if (b.x >= p && b.x <= h && b.y >= m && b.y <= g && b !== i && b !== o && Nc(s, u, c, d, l, f, b.x, b.y) && Q(b.prev, b, b.next) >= 0) return !1;
		b = b.nextZ;
	}
	return !0;
}
function xc(e, t) {
	let n = e;
	do {
		let r = n.prev, i = n.next.next;
		!Fc(r, i) && Ic(r, n, n.next, i) && Bc(r, i) && Bc(i, r) && (t.push(r.i, n.i, i.i), Wc(n), Wc(n.next), n = e = i), n = n.next;
	} while (n !== e);
	return _c(n);
}
function Sc(e, t, n, r, i, a) {
	let o = e;
	do {
		let e = o.next.next;
		for (; e !== o.prev;) {
			if (o.i !== e.i && Pc(o, e)) {
				let s = Hc(o, e);
				o = _c(o, o.next), s = _c(s, s.next), vc(o, t, n, r, i, a, 0), vc(s, t, n, r, i, a, 0);
				return;
			}
			e = e.next;
		}
		o = o.next;
	} while (o !== e);
}
function Cc(e, t, n, r) {
	let i = [];
	for (let n = 0, a = t.length; n < a; n++) {
		let o = gc(e, t[n] * r, n < a - 1 ? t[n + 1] * r : e.length, r, !1);
		o === o.next && (o.steiner = !0), i.push(jc(o));
	}
	i.sort(wc);
	for (let e = 0; e < i.length; e++) n = Tc(i[e], n);
	return n;
}
function wc(e, t) {
	let n = e.x - t.x;
	return n === 0 && (n = e.y - t.y, n === 0 && (n = (e.next.y - e.y) / (e.next.x - e.x) - (t.next.y - t.y) / (t.next.x - t.x))), n;
}
function Tc(e, t) {
	let n = Ec(e, t);
	if (!n) return t;
	let r = Hc(n, e);
	return _c(r, r.next), _c(n, n.next);
}
function Ec(e, t) {
	let n = t, r = e.x, i = e.y, a = -Infinity, o;
	if (Fc(e, n)) return n;
	do {
		if (Fc(e, n.next)) return n.next;
		if (i <= n.y && i >= n.next.y && n.next.y !== n.y) {
			let e = n.x + (i - n.y) * (n.next.x - n.x) / (n.next.y - n.y);
			if (e <= r && e > a && (a = e, o = n.x < n.next.x ? n : n.next, e === r)) return o;
		}
		n = n.next;
	} while (n !== t);
	if (!o) return null;
	let s = o, c = o.x, l = o.y, u = Infinity;
	n = o;
	do {
		if (r >= n.x && n.x >= c && r !== n.x && Mc(i < l ? r : a, i, c, l, i < l ? a : r, i, n.x, n.y)) {
			let t = Math.abs(i - n.y) / (r - n.x);
			Bc(n, e) && (t < u || t === u && (n.x > o.x || n.x === o.x && Dc(o, n))) && (o = n, u = t);
		}
		n = n.next;
	} while (n !== s);
	return o;
}
function Dc(e, t) {
	return Q(e.prev, e, t.prev) < 0 && Q(t.next, e, e.next) < 0;
}
function Oc(e, t, n, r) {
	let i = e;
	do
		i.z === 0 && (i.z = Ac(i.x, i.y, t, n, r)), i.prevZ = i.prev, i.nextZ = i.next, i = i.next;
	while (i !== e);
	i.prevZ.nextZ = null, i.prevZ = null, kc(i);
}
function kc(e) {
	let t, n = 1;
	do {
		let r = e, i;
		e = null;
		let a = null;
		for (t = 0; r;) {
			t++;
			let o = r, s = 0;
			for (let e = 0; e < n && (s++, o = o.nextZ, o); e++);
			let c = n;
			for (; s > 0 || c > 0 && o;) s !== 0 && (c === 0 || !o || r.z <= o.z) ? (i = r, r = r.nextZ, s--) : (i = o, o = o.nextZ, c--), a ? a.nextZ = i : e = i, i.prevZ = a, a = i;
			r = o;
		}
		a.nextZ = null, n *= 2;
	} while (t > 1);
	return e;
}
function Ac(e, t, n, r, i) {
	return e = (e - n) * i | 0, t = (t - r) * i | 0, e = (e | e << 8) & 16711935, e = (e | e << 4) & 252645135, e = (e | e << 2) & 858993459, e = (e | e << 1) & 1431655765, t = (t | t << 8) & 16711935, t = (t | t << 4) & 252645135, t = (t | t << 2) & 858993459, t = (t | t << 1) & 1431655765, e | t << 1;
}
function jc(e) {
	let t = e, n = e;
	do
		(t.x < n.x || t.x === n.x && t.y < n.y) && (n = t), t = t.next;
	while (t !== e);
	return n;
}
function Mc(e, t, n, r, i, a, o, s) {
	return (i - o) * (t - s) >= (e - o) * (a - s) && (e - o) * (r - s) >= (n - o) * (t - s) && (n - o) * (a - s) >= (i - o) * (r - s);
}
function Nc(e, t, n, r, i, a, o, s) {
	return (e !== o || t !== s) && Mc(e, t, n, r, i, a, o, s);
}
function Pc(e, t) {
	return e.next.i !== t.i && e.prev.i !== t.i && !zc(e, t) && (Bc(e, t) && Bc(t, e) && Vc(e, t) && (Q(e.prev, e, t.prev) || Q(e, t.prev, t)) || Fc(e, t) && Q(e.prev, e, e.next) > 0 && Q(t.prev, t, t.next) > 0);
}
function Q(e, t, n) {
	return (t.y - e.y) * (n.x - t.x) - (t.x - e.x) * (n.y - t.y);
}
function Fc(e, t) {
	return e.x === t.x && e.y === t.y;
}
function Ic(e, t, n, r) {
	let i = Rc(Q(e, t, n)), a = Rc(Q(e, t, r)), o = Rc(Q(n, r, e)), s = Rc(Q(n, r, t));
	return !!(i !== a && o !== s || i === 0 && Lc(e, n, t) || a === 0 && Lc(e, r, t) || o === 0 && Lc(n, e, r) || s === 0 && Lc(n, t, r));
}
function Lc(e, t, n) {
	return t.x <= Math.max(e.x, n.x) && t.x >= Math.min(e.x, n.x) && t.y <= Math.max(e.y, n.y) && t.y >= Math.min(e.y, n.y);
}
function Rc(e) {
	return e > 0 ? 1 : e < 0 ? -1 : 0;
}
function zc(e, t) {
	let n = e;
	do {
		if (n.i !== e.i && n.next.i !== e.i && n.i !== t.i && n.next.i !== t.i && Ic(n, n.next, e, t)) return !0;
		n = n.next;
	} while (n !== e);
	return !1;
}
function Bc(e, t) {
	return Q(e.prev, e, e.next) < 0 ? Q(e, t, e.next) >= 0 && Q(e, e.prev, t) >= 0 : Q(e, t, e.prev) < 0 || Q(e, e.next, t) < 0;
}
function Vc(e, t) {
	let n = e, r = !1, i = (e.x + t.x) / 2, a = (e.y + t.y) / 2;
	do
		n.y > a != n.next.y > a && n.next.y !== n.y && i < (n.next.x - n.x) * (a - n.y) / (n.next.y - n.y) + n.x && (r = !r), n = n.next;
	while (n !== e);
	return r;
}
function Hc(e, t) {
	let n = Gc(e.i, e.x, e.y), r = Gc(t.i, t.x, t.y), i = e.next, a = t.prev;
	return e.next = t, t.prev = e, n.next = i, i.prev = n, r.next = n, n.prev = r, a.next = r, r.prev = a, r;
}
function Uc(e, t, n, r) {
	let i = Gc(e, t, n);
	return r ? (i.next = r.next, i.prev = r, r.next.prev = i, r.next = i) : (i.prev = i, i.next = i), i;
}
function Wc(e) {
	e.next.prev = e.prev, e.prev.next = e.next, e.prevZ && (e.prevZ.nextZ = e.nextZ), e.nextZ && (e.nextZ.prevZ = e.prevZ);
}
function Gc(e, t, n) {
	return {
		i: e,
		x: t,
		y: n,
		prev: null,
		next: null,
		z: 0,
		prevZ: null,
		nextZ: null,
		steiner: !1
	};
}
function Kc(e, t, n, r) {
	let i = 0;
	for (let a = t, o = n - r; a < n; a += r) i += (e[o] - e[a]) * (e[a + 1] + e[o + 1]), o = a;
	return i;
}
var qc = class {
	static triangulate(e, t, n = 2) {
		return hc(e, t, n);
	}
}, Jc = class e {
	static area(e) {
		let t = e.length, n = 0;
		for (let r = t - 1, i = 0; i < t; r = i++) n += e[r].x * e[i].y - e[i].x * e[r].y;
		return n * .5;
	}
	static isClockWise(t) {
		return e.area(t) < 0;
	}
	static triangulateShape(e, t) {
		let n = [], r = [], i = [];
		Yc(e), Xc(n, e);
		let a = e.length;
		t.forEach(Yc);
		for (let e = 0; e < t.length; e++) r.push(a), a += t[e].length, Xc(n, t[e]);
		let o = qc.triangulate(n, r);
		for (let e = 0; e < o.length; e += 3) i.push(o.slice(e, e + 3));
		return i;
	}
};
function Yc(e) {
	let t = e.length;
	t > 2 && e[t - 1].equals(e[0]) && e.pop();
}
function Xc(e, t) {
	for (let n = 0; n < t.length; n++) e.push(t[n].x), e.push(t[n].y);
}
var Zc = class e extends Z {
	constructor(e = new mc([
		new U(.5, .5),
		new U(-.5, .5),
		new U(-.5, -.5),
		new U(.5, -.5)
	]), t = {}) {
		super(), this.type = "ExtrudeGeometry", this.parameters = {
			shapes: e,
			options: t
		}, e = Array.isArray(e) ? e : [e];
		let n = this, r = [], i = [];
		for (let t = 0, n = e.length; t < n; t++) {
			let n = e[t];
			a(n);
		}
		this.setAttribute("position", new Y(r, 3)), this.setAttribute("uv", new Y(i, 2)), this.computeVertexNormals();
		function a(e) {
			let a = [], o = t.curveSegments === void 0 ? 12 : t.curveSegments, s = t.steps === void 0 ? 1 : t.steps, c = t.depth === void 0 ? 1 : t.depth, l = t.bevelEnabled === void 0 || t.bevelEnabled, u = t.bevelThickness === void 0 ? .2 : t.bevelThickness, d = t.bevelSize === void 0 ? u - .1 : t.bevelSize, f = t.bevelOffset === void 0 ? 0 : t.bevelOffset, p = t.bevelSegments === void 0 ? 3 : t.bevelSegments, m = t.extrudePath, h = t.UVGenerator === void 0 ? Qc : t.UVGenerator, g, _ = !1, v, y, b, x;
			if (m) {
				g = m.getSpacedPoints(s), _ = !0, l = !1;
				let e = m.isCatmullRomCurve3 ? m.closed : !1;
				v = m.computeFrenetFrames(s, e), y = new W(), b = new W(), x = new W();
			}
			l || (p = 0, u = 0, d = 0, f = 0);
			let S = e.extractPoints(o), C = S.shape, w = S.holes;
			if (!Jc.isClockWise(C)) {
				C = C.reverse();
				for (let e = 0, t = w.length; e < t; e++) {
					let t = w[e];
					Jc.isClockWise(t) && (w[e] = t.reverse());
				}
			}
			function T(e) {
				let t = e[0];
				for (let n = 1; n <= e.length; n++) {
					let r = n % e.length, i = e[r], a = i.x - t.x, o = i.y - t.y, s = a * a + o * o, c = Math.max(Math.abs(i.x), Math.abs(i.y), Math.abs(t.x), Math.abs(t.y));
					s <= 10000000000000001e-36 * c * c ? (e.splice(r, 1), n--) : t = i;
				}
			}
			T(C), w.forEach(T);
			let E = w.length, D = C;
			for (let e = 0; e < E; e++) {
				let t = w[e];
				C = C.concat(t);
			}
			function O(e, t, n) {
				return t || B("ExtrudeGeometry: vec does not exist"), e.clone().addScaledVector(t, n);
			}
			let k = C.length;
			function A(e, t, n) {
				let r, i, a, o = e.x - t.x, s = e.y - t.y, c = n.x - e.x, l = n.y - e.y, u = o * o + s * s, d = o * l - s * c;
				if (Math.abs(d) > 2 ** -52) {
					let d = Math.sqrt(u), f = Math.sqrt(c * c + l * l), p = t.x - s / d, m = t.y + o / d, h = n.x - l / f, g = n.y + c / f, _ = ((h - p) * l - (g - m) * c) / (o * l - s * c);
					r = p + o * _ - e.x, i = m + s * _ - e.y;
					let v = r * r + i * i;
					if (v <= 2) return new U(r, i);
					a = Math.sqrt(v / 2);
				} else {
					let e = !1;
					o > 2 ** -52 ? c > 2 ** -52 && (e = !0) : o < -(2 ** -52) ? c < -(2 ** -52) && (e = !0) : Math.sign(s) === Math.sign(l) && (e = !0), e ? (r = -s, i = o, a = Math.sqrt(u)) : (r = o, i = s, a = Math.sqrt(u / 2));
				}
				return new U(r / a, i / a);
			}
			let ee = [];
			for (let e = 0, t = D.length, n = t - 1, r = e + 1; e < t; e++, n++, r++) n === t && (n = 0), r === t && (r = 0), ee[e] = A(D[e], D[n], D[r]);
			let j = [], M, te = ee.concat();
			for (let e = 0, t = E; e < t; e++) {
				let t = w[e];
				M = [];
				for (let e = 0, n = t.length, r = n - 1, i = e + 1; e < n; e++, r++, i++) r === n && (r = 0), i === n && (i = 0), M[e] = A(t[e], t[r], t[i]);
				j.push(M), te = te.concat(M);
			}
			let N;
			if (p === 0) N = Jc.triangulateShape(D, w);
			else {
				let e = [], t = [];
				for (let n = 0; n < p; n++) {
					let r = n / p, i = u * Math.cos(r * Math.PI / 2), a = d * Math.sin(r * Math.PI / 2) + f;
					for (let t = 0, n = D.length; t < n; t++) {
						let n = O(D[t], ee[t], a);
						se(n.x, n.y, -i), r === 0 && e.push(n);
					}
					for (let e = 0, n = E; e < n; e++) {
						let n = w[e];
						M = j[e];
						let o = [];
						for (let e = 0, t = n.length; e < t; e++) {
							let t = O(n[e], M[e], a);
							se(t.x, t.y, -i), r === 0 && o.push(t);
						}
						r === 0 && t.push(o);
					}
				}
				N = Jc.triangulateShape(e, t);
			}
			let ne = N.length, re = d + f;
			for (let e = 0; e < k; e++) {
				let t = l ? O(C[e], te[e], re) : C[e];
				_ ? (b.copy(v.normals[0]).multiplyScalar(t.x), y.copy(v.binormals[0]).multiplyScalar(t.y), x.copy(g[0]).add(b).add(y), se(x.x, x.y, x.z)) : se(t.x, t.y, 0);
			}
			for (let e = 1; e <= s; e++) for (let t = 0; t < k; t++) {
				let n = l ? O(C[t], te[t], re) : C[t];
				_ ? (b.copy(v.normals[e]).multiplyScalar(n.x), y.copy(v.binormals[e]).multiplyScalar(n.y), x.copy(g[e]).add(b).add(y), se(x.x, x.y, x.z)) : se(n.x, n.y, c / s * e);
			}
			for (let e = p - 1; e >= 0; e--) {
				let t = e / p, n = u * Math.cos(t * Math.PI / 2), r = d * Math.sin(t * Math.PI / 2) + f;
				for (let e = 0, t = D.length; e < t; e++) {
					let t = O(D[e], ee[e], r);
					se(t.x, t.y, c + n);
				}
				for (let e = 0, t = w.length; e < t; e++) {
					let t = w[e];
					M = j[e];
					for (let e = 0, i = t.length; e < i; e++) {
						let i = O(t[e], M[e], r);
						_ ? se(i.x, i.y + g[s - 1].y, g[s - 1].x + n) : se(i.x, i.y, c + n);
					}
				}
			}
			ie(), ae();
			function ie() {
				let e = r.length / 3;
				if (l) {
					let e = 0, t = k * e;
					for (let e = 0; e < ne; e++) {
						let n = N[e];
						ce(n[2] + t, n[1] + t, n[0] + t);
					}
					e = s + p * 2, t = k * e;
					for (let e = 0; e < ne; e++) {
						let n = N[e];
						ce(n[0] + t, n[1] + t, n[2] + t);
					}
				} else {
					for (let e = 0; e < ne; e++) {
						let t = N[e];
						ce(t[2], t[1], t[0]);
					}
					for (let e = 0; e < ne; e++) {
						let t = N[e];
						ce(t[0] + k * s, t[1] + k * s, t[2] + k * s);
					}
				}
				n.addGroup(e, r.length / 3 - e, 0);
			}
			function ae() {
				let e = r.length / 3, t = 0;
				oe(D, t), t += D.length;
				for (let e = 0, n = w.length; e < n; e++) {
					let n = w[e];
					oe(n, t), t += n.length;
				}
				n.addGroup(e, r.length / 3 - e, 1);
			}
			function oe(e, t) {
				let n = e.length;
				for (; --n >= 0;) {
					let r = n, i = n - 1;
					i < 0 && (i = e.length - 1);
					for (let e = 0, n = s + p * 2; e < n; e++) {
						let n = k * e, a = k * (e + 1);
						le(t + r + n, t + i + n, t + i + a, t + r + a);
					}
				}
			}
			function se(e, t, n) {
				a.push(e), a.push(t), a.push(n);
			}
			function ce(e, t, i) {
				P(e), P(t), P(i);
				let a = r.length / 3, o = h.generateTopUV(n, r, a - 3, a - 2, a - 1);
				F(o[0]), F(o[1]), F(o[2]);
			}
			function le(e, t, i, a) {
				P(e), P(t), P(a), P(t), P(i), P(a);
				let o = r.length / 3, s = h.generateSideWallUV(n, r, o - 6, o - 3, o - 2, o - 1);
				F(s[0]), F(s[1]), F(s[3]), F(s[1]), F(s[2]), F(s[3]);
			}
			function P(e) {
				r.push(a[e * 3 + 0]), r.push(a[e * 3 + 1]), r.push(a[e * 3 + 2]);
			}
			function F(e) {
				i.push(e.x), i.push(e.y);
			}
		}
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	toJSON() {
		let e = super.toJSON(), t = this.parameters.shapes, n = this.parameters.options;
		return $c(t, n, e);
	}
	static fromJSON(t, n) {
		let r = [];
		for (let e = 0, i = t.shapes.length; e < i; e++) {
			let i = n[t.shapes[e]];
			r.push(i);
		}
		let i = t.options.extrudePath;
		return i !== void 0 && (t.options.extrudePath = new dc[i.type]().fromJSON(i)), new e(r, t.options);
	}
}, Qc = {
	generateTopUV: function(e, t, n, r, i) {
		let a = t[n * 3], o = t[n * 3 + 1], s = t[r * 3], c = t[r * 3 + 1], l = t[i * 3], u = t[i * 3 + 1];
		return [
			new U(a, o),
			new U(s, c),
			new U(l, u)
		];
	},
	generateSideWallUV: function(e, t, n, r, i, a) {
		let o = t[n * 3], s = t[n * 3 + 1], c = t[n * 3 + 2], l = t[r * 3], u = t[r * 3 + 1], d = t[r * 3 + 2], f = t[i * 3], p = t[i * 3 + 1], m = t[i * 3 + 2], h = t[a * 3], g = t[a * 3 + 1], _ = t[a * 3 + 2];
		return Math.abs(s - u) < Math.abs(o - l) ? [
			new U(o, 1 - c),
			new U(l, 1 - d),
			new U(f, 1 - m),
			new U(h, 1 - _)
		] : [
			new U(s, 1 - c),
			new U(u, 1 - d),
			new U(p, 1 - m),
			new U(g, 1 - _)
		];
	}
};
function $c(e, t, n) {
	if (n.shapes = [], Array.isArray(e)) for (let t = 0, r = e.length; t < r; t++) {
		let r = e[t];
		n.shapes.push(r.uuid);
	}
	else n.shapes.push(e.uuid);
	return n.options = Object.assign({}, t), t.extrudePath !== void 0 && (n.options.extrudePath = t.extrudePath.toJSON()), n;
}
var el = class e extends Is {
	constructor(e = 1, t = 0) {
		let n = (1 + Math.sqrt(5)) / 2, r = [
			-1,
			n,
			0,
			1,
			n,
			0,
			-1,
			-n,
			0,
			1,
			-n,
			0,
			0,
			-1,
			n,
			0,
			1,
			n,
			0,
			-1,
			-n,
			0,
			1,
			-n,
			n,
			0,
			-1,
			n,
			0,
			1,
			-n,
			0,
			-1,
			-n,
			0,
			1
		];
		super(r, [
			0,
			11,
			5,
			0,
			5,
			1,
			0,
			1,
			7,
			0,
			7,
			10,
			0,
			10,
			11,
			1,
			5,
			9,
			5,
			11,
			4,
			11,
			10,
			2,
			10,
			7,
			6,
			7,
			1,
			8,
			3,
			9,
			4,
			3,
			4,
			2,
			3,
			2,
			6,
			3,
			6,
			8,
			3,
			8,
			9,
			4,
			9,
			5,
			2,
			4,
			11,
			6,
			2,
			10,
			8,
			6,
			7,
			9,
			8,
			1
		], e, t), this.type = "IcosahedronGeometry", this.parameters = {
			radius: e,
			detail: t
		};
	}
	static fromJSON(t) {
		return new e(t.radius, t.detail);
	}
}, tl = class e extends Z {
	constructor(e = [
		new U(0, -.5),
		new U(.5, 0),
		new U(0, .5)
	], t = 12, n = 0, r = Math.PI * 2) {
		super(), this.type = "LatheGeometry", this.parameters = {
			points: e,
			segments: t,
			phiStart: n,
			phiLength: r
		}, t = Math.floor(t), r = V(r, 0, Math.PI * 2);
		let i = [], a = [], o = [], s = [], c = [], l = 1 / t, u = new W(), d = new U(), f = new W(), p = new W(), m = new W(), h = 0, g = 0;
		for (let t = 0; t <= e.length - 1; t++) switch (t) {
			case 0:
				h = e[t + 1].x - e[t].x, g = e[t + 1].y - e[t].y, f.x = g * 1, f.y = -h, f.z = g * 0, m.copy(f), f.normalize(), s.push(f.x, f.y, f.z);
				break;
			case e.length - 1:
				m.normalize(), s.push(m.x, m.y, m.z);
				break;
			default: h = e[t + 1].x - e[t].x, g = e[t + 1].y - e[t].y, f.x = g * 1, f.y = -h, f.z = g * 0, p.copy(f), f.x += m.x, f.y += m.y, f.z += m.z, f.normalize(), s.push(f.x, f.y, f.z), m.copy(p);
		}
		for (let i = 0; i <= t; i++) {
			let f = n + i * l * r, p = Math.sin(f), m = Math.cos(f);
			for (let n = 0; n <= e.length - 1; n++) {
				u.x = e[n].x * p, u.y = e[n].y, u.z = e[n].x * m, a.push(u.x, u.y, u.z), d.x = i / t, d.y = n / (e.length - 1), o.push(d.x, d.y);
				let r = s[3 * n + 0] * p, l = s[3 * n + 1], f = s[3 * n + 0] * m;
				c.push(r, l, f);
			}
		}
		for (let n = 0; n < t; n++) for (let t = 0; t < e.length - 1; t++) {
			let r = t + n * e.length, a = r, o = r + e.length, s = r + e.length + 1, c = r + 1;
			i.push(a, o, c), i.push(s, c, o);
		}
		this.setIndex(i), this.setAttribute("position", new Y(a, 3)), this.setAttribute("uv", new Y(o, 2)), this.setAttribute("normal", new Y(c, 3));
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.points, t.segments, t.phiStart, t.phiLength);
	}
}, nl = class e extends Is {
	constructor(e = 1, t = 0) {
		super([
			1,
			0,
			0,
			-1,
			0,
			0,
			0,
			1,
			0,
			0,
			-1,
			0,
			0,
			0,
			1,
			0,
			0,
			-1
		], [
			0,
			2,
			4,
			0,
			4,
			3,
			0,
			3,
			5,
			0,
			5,
			2,
			1,
			2,
			5,
			1,
			5,
			3,
			1,
			3,
			4,
			1,
			4,
			2
		], e, t), this.type = "OctahedronGeometry", this.parameters = {
			radius: e,
			detail: t
		};
	}
	static fromJSON(t) {
		return new e(t.radius, t.detail);
	}
}, rl = class e extends Z {
	constructor(e = 1, t = 1, n = 1, r = 1) {
		super(), this.type = "PlaneGeometry", this.parameters = {
			width: e,
			height: t,
			widthSegments: n,
			heightSegments: r
		};
		let i = e / 2, a = t / 2, o = Math.floor(n), s = Math.floor(r), c = o + 1, l = s + 1, u = e / o, d = t / s, f = [], p = [], m = [], h = [];
		for (let e = 0; e < l; e++) {
			let t = e * d - a;
			for (let n = 0; n < c; n++) {
				let r = n * u - i;
				p.push(r, -t, 0), m.push(0, 0, 1), h.push(n / o), h.push(1 - e / s);
			}
		}
		for (let e = 0; e < s; e++) for (let t = 0; t < o; t++) {
			let n = t + c * e, r = t + c * (e + 1), i = t + 1 + c * (e + 1), a = t + 1 + c * e;
			f.push(n, r, a), f.push(r, i, a);
		}
		this.setIndex(f), this.setAttribute("position", new Y(p, 3)), this.setAttribute("normal", new Y(m, 3)), this.setAttribute("uv", new Y(h, 2));
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.width, t.height, t.widthSegments, t.heightSegments);
	}
}, il = class e extends Z {
	constructor(e = .5, t = 1, n = 32, r = 1, i = 0, a = Math.PI * 2) {
		super(), this.type = "RingGeometry", this.parameters = {
			innerRadius: e,
			outerRadius: t,
			thetaSegments: n,
			phiSegments: r,
			thetaStart: i,
			thetaLength: a
		}, n = Math.max(3, n), r = Math.max(1, r);
		let o = [], s = [], c = [], l = [], u = e, d = (t - e) / r, f = new W(), p = new U();
		for (let e = 0; e <= r; e++) {
			for (let e = 0; e <= n; e++) {
				let r = i + e / n * a;
				f.x = u * Math.cos(r), f.y = u * Math.sin(r), s.push(f.x, f.y, f.z), c.push(0, 0, 1), p.x = (f.x / t + 1) / 2, p.y = (f.y / t + 1) / 2, l.push(p.x, p.y);
			}
			u += d;
		}
		for (let e = 0; e < r; e++) {
			let t = e * (n + 1);
			for (let e = 0; e < n; e++) {
				let r = e + t, i = r, a = r + n + 1, s = r + n + 2, c = r + 1;
				o.push(i, a, c), o.push(a, s, c);
			}
		}
		this.setIndex(o), this.setAttribute("position", new Y(s, 3)), this.setAttribute("normal", new Y(c, 3)), this.setAttribute("uv", new Y(l, 2));
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.innerRadius, t.outerRadius, t.thetaSegments, t.phiSegments, t.thetaStart, t.thetaLength);
	}
}, al = class e extends Z {
	constructor(e = new mc([
		new U(0, .5),
		new U(-.5, -.5),
		new U(.5, -.5)
	]), t = 12) {
		super(), this.type = "ShapeGeometry", this.parameters = {
			shapes: e,
			curveSegments: t
		};
		let n = [], r = [], i = [], a = [], o = 0, s = 0;
		if (Array.isArray(e) === !1) c(e);
		else for (let t = 0; t < e.length; t++) c(e[t]), this.addGroup(o, s, t), o += s, s = 0;
		this.setIndex(n), this.setAttribute("position", new Y(r, 3)), this.setAttribute("normal", new Y(i, 3)), this.setAttribute("uv", new Y(a, 2));
		function c(e) {
			let o = r.length / 3, c = e.extractPoints(t), l = c.shape, u = c.holes;
			Jc.isClockWise(l) === !1 && (l = l.reverse());
			for (let e = 0, t = u.length; e < t; e++) {
				let t = u[e];
				Jc.isClockWise(t) === !0 && (u[e] = t.reverse());
			}
			let d = Jc.triangulateShape(l, u);
			for (let e = 0, t = u.length; e < t; e++) {
				let t = u[e];
				l = l.concat(t);
			}
			for (let e = 0, t = l.length; e < t; e++) {
				let t = l[e];
				r.push(t.x, t.y, 0), i.push(0, 0, 1), a.push(t.x, t.y);
			}
			for (let e = 0, t = d.length; e < t; e++) {
				let t = d[e], r = t[0] + o, i = t[1] + o, a = t[2] + o;
				n.push(r, i, a), s += 3;
			}
		}
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	toJSON() {
		let e = super.toJSON(), t = this.parameters.shapes;
		return ol(t, e);
	}
	static fromJSON(t, n) {
		let r = [];
		for (let e = 0, i = t.shapes.length; e < i; e++) {
			let i = n[t.shapes[e]];
			r.push(i);
		}
		return new e(r, t.curveSegments);
	}
};
function ol(e, t) {
	if (t.shapes = [], Array.isArray(e)) for (let n = 0, r = e.length; n < r; n++) {
		let r = e[n];
		t.shapes.push(r.uuid);
	}
	else t.shapes.push(e.uuid);
	return t;
}
var sl = class e extends Z {
	constructor(e = 1, t = 32, n = 16, r = 0, i = Math.PI * 2, a = 0, o = Math.PI) {
		super(), this.type = "SphereGeometry", this.parameters = {
			radius: e,
			widthSegments: t,
			heightSegments: n,
			phiStart: r,
			phiLength: i,
			thetaStart: a,
			thetaLength: o
		}, t = Math.max(3, Math.floor(t)), n = Math.max(2, Math.floor(n));
		let s = Math.min(a + o, Math.PI), c = 0, l = [], u = new W(), d = new W(), f = [], p = [], m = [], h = [];
		for (let f = 0; f <= n; f++) {
			let g = [], _ = f / n, v = a + _ * o, y = e * Math.cos(v), b = Math.sqrt(e * e - y * y), x = 0;
			f === 0 && a === 0 ? x = .5 / t : f === n && s === Math.PI && (x = -.5 / t);
			for (let e = 0; e <= t; e++) {
				let n = e / t, a = r + n * i;
				u.x = -b * Math.cos(a), u.y = y, u.z = b * Math.sin(a), p.push(u.x, u.y, u.z), d.copy(u).normalize(), m.push(d.x, d.y, d.z), h.push(n + x, 1 - _), g.push(c++);
			}
			l.push(g);
		}
		for (let e = 0; e < n; e++) for (let r = 0; r < t; r++) {
			let t = l[e][r + 1], i = l[e][r], o = l[e + 1][r], c = l[e + 1][r + 1];
			(e !== 0 || a > 0) && f.push(t, i, c), (e !== n - 1 || s < Math.PI) && f.push(i, o, c);
		}
		this.setIndex(f), this.setAttribute("position", new Y(p, 3)), this.setAttribute("normal", new Y(m, 3)), this.setAttribute("uv", new Y(h, 2));
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.radius, t.widthSegments, t.heightSegments, t.phiStart, t.phiLength, t.thetaStart, t.thetaLength);
	}
}, cl = class e extends Z {
	constructor(e = 1, t = .4, n = 12, r = 48, i = Math.PI * 2, a = 0, o = Math.PI * 2) {
		super(), this.type = "TorusGeometry", this.parameters = {
			radius: e,
			tube: t,
			radialSegments: n,
			tubularSegments: r,
			arc: i,
			thetaStart: a,
			thetaLength: o
		}, n = Math.floor(n), r = Math.floor(r);
		let s = [], c = [], l = [], u = [], d = new W(), f = new W(), p = new W();
		for (let s = 0; s <= n; s++) {
			let m = a + s / n * o;
			for (let a = 0; a <= r; a++) {
				let o = a / r * i;
				f.x = (e + t * Math.cos(m)) * Math.cos(o), f.y = (e + t * Math.cos(m)) * Math.sin(o), f.z = t * Math.sin(m), c.push(f.x, f.y, f.z), d.x = e * Math.cos(o), d.y = e * Math.sin(o), p.subVectors(f, d).normalize(), l.push(p.x, p.y, p.z), u.push(a / r), u.push(s / n);
			}
		}
		for (let e = 1; e <= n; e++) for (let t = 1; t <= r; t++) {
			let n = (r + 1) * e + t - 1, i = (r + 1) * (e - 1) + t - 1, a = (r + 1) * (e - 1) + t, o = (r + 1) * e + t;
			s.push(n, i, o), s.push(i, a, o);
		}
		this.setIndex(s), this.setAttribute("position", new Y(c, 3)), this.setAttribute("normal", new Y(l, 3)), this.setAttribute("uv", new Y(u, 2));
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.radius, t.tube, t.radialSegments, t.tubularSegments, t.arc, t.thetaStart, t.thetaLength);
	}
}, ll = class e extends Z {
	constructor(e = new lc(new W(-1, -1, 0), new W(-1, 1, 0), new W(1, 1, 0)), t = 64, n = 1, r = 8, i = !1) {
		super(), this.type = "TubeGeometry", this.parameters = {
			path: e,
			tubularSegments: t,
			radius: n,
			radialSegments: r,
			closed: i
		};
		let a = e.computeFrenetFrames(t, i);
		this.tangents = a.tangents, this.normals = a.normals, this.binormals = a.binormals;
		let o = new W(), s = new W(), c = new U(), l = new W(), u = [], d = [], f = [], p = [];
		m(), this.setIndex(p), this.setAttribute("position", new Y(u, 3)), this.setAttribute("normal", new Y(d, 3)), this.setAttribute("uv", new Y(f, 2));
		function m() {
			for (let e = 0; e < t; e++) h(e);
			h(i === !1 ? t : 0), _(), g();
		}
		function h(i) {
			l = e.getPointAt(i / t, l);
			let c = a.normals[i], f = a.binormals[i];
			for (let e = 0; e <= r; e++) {
				let t = e / r * Math.PI * 2, i = Math.sin(t), a = -Math.cos(t);
				s.x = a * c.x + i * f.x, s.y = a * c.y + i * f.y, s.z = a * c.z + i * f.z, s.normalize(), d.push(s.x, s.y, s.z), o.x = l.x + n * s.x, o.y = l.y + n * s.y, o.z = l.z + n * s.z, u.push(o.x, o.y, o.z);
			}
		}
		function g() {
			for (let e = 1; e <= t; e++) for (let t = 1; t <= r; t++) {
				let n = (r + 1) * (e - 1) + (t - 1), i = (r + 1) * e + (t - 1), a = (r + 1) * e + t, o = (r + 1) * (e - 1) + t;
				p.push(n, i, o), p.push(i, a, o);
			}
		}
		function _() {
			for (let e = 0; e <= t; e++) for (let n = 0; n <= r; n++) c.x = e / t, c.y = n / r, f.push(c.x, c.y);
		}
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.path = this.parameters.path.toJSON(), e;
	}
	static fromJSON(t) {
		return new e(new dc[t.path.type]().fromJSON(t.path), t.tubularSegments, t.radius, t.radialSegments, t.closed);
	}
};
function ul(e) {
	let t = {};
	for (let n in e) {
		t[n] = {};
		for (let r in e[n]) {
			let i = e[n][r];
			if (fl(i)) i.isRenderTargetTexture ? (z("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), t[n][r] = null) : t[n][r] = i.clone();
			else if (Array.isArray(i)) {
				if (fl(i[0])) {
					let e = [];
					for (let t = 0, n = i.length; t < n; t++) e[t] = i[t].clone();
					t[n][r] = e;
				} else t[n][r] = i.slice();
			} else t[n][r] = i;
		}
	}
	return t;
}
function dl(e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = ul(e[n]);
		for (let e in r) t[e] = r[e];
	}
	return t;
}
function fl(e) {
	return e && (e.isColor || e.isMatrix3 || e.isMatrix4 || e.isVector2 || e.isVector3 || e.isVector4 || e.isTexture || e.isQuaternion);
}
function pl(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) t.push(e[n].clone());
	return t;
}
function ml(e) {
	let t = e.getRenderTarget();
	return t === null ? e.outputColorSpace : t.isXRRenderTarget === !0 ? t.texture.colorSpace : ui.workingColorSpace;
}
var hl = {
	clone: ul,
	merge: dl
}, gl = "void main() {\n	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n}", _l = "void main() {\n	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );\n}", vl = class extends so {
	constructor(e) {
		super(), this.isShaderMaterial = !0, this.type = "ShaderMaterial", this.defines = {}, this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = gl, this.fragmentShader = _l, this.linewidth = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.fog = !1, this.lights = !1, this.clipping = !1, this.forceSinglePass = !0, this.extensions = {
			clipCullDistance: !1,
			multiDraw: !1
		}, this.defaultAttributeValues = {
			color: [
				1,
				1,
				1
			],
			uv: [0, 0],
			uv1: [0, 0]
		}, this.index0AttributeName = void 0, this.uniformsNeedUpdate = !1, this.glslVersion = null, e !== void 0 && this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.fragmentShader = e.fragmentShader, this.vertexShader = e.vertexShader, this.uniforms = ul(e.uniforms), this.uniformsGroups = pl(e.uniformsGroups), this.defines = Object.assign({}, e.defines), this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.fog = e.fog, this.lights = e.lights, this.clipping = e.clipping, this.extensions = Object.assign({}, e.extensions), this.glslVersion = e.glslVersion, this.defaultAttributeValues = Object.assign({}, e.defaultAttributeValues), this.index0AttributeName = e.index0AttributeName, this.uniformsNeedUpdate = e.uniformsNeedUpdate, this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		t.glslVersion = this.glslVersion, t.uniforms = {};
		for (let n in this.uniforms) {
			let r = this.uniforms[n].value;
			r && r.isTexture ? t.uniforms[n] = {
				type: "t",
				value: r.toJSON(e).uuid
			} : r && r.isColor ? t.uniforms[n] = {
				type: "c",
				value: r.getHex()
			} : r && r.isVector2 ? t.uniforms[n] = {
				type: "v2",
				value: r.toArray()
			} : r && r.isVector3 ? t.uniforms[n] = {
				type: "v3",
				value: r.toArray()
			} : r && r.isVector4 ? t.uniforms[n] = {
				type: "v4",
				value: r.toArray()
			} : r && r.isMatrix3 ? t.uniforms[n] = {
				type: "m3",
				value: r.toArray()
			} : r && r.isMatrix4 ? t.uniforms[n] = {
				type: "m4",
				value: r.toArray()
			} : t.uniforms[n] = { value: r };
		}
		Object.keys(this.defines).length > 0 && (t.defines = this.defines), t.vertexShader = this.vertexShader, t.fragmentShader = this.fragmentShader, t.lights = this.lights, t.clipping = this.clipping;
		let n = {};
		for (let e in this.extensions) this.extensions[e] === !0 && (n[e] = !0);
		return Object.keys(n).length > 0 && (t.extensions = n), t;
	}
	fromJSON(e, t) {
		if (super.fromJSON(e, t), e.uniforms !== void 0) for (let n in e.uniforms) {
			let r = e.uniforms[n];
			switch (this.uniforms[n] = {}, r.type) {
				case "t":
					this.uniforms[n].value = t[r.value] || null;
					break;
				case "c":
					this.uniforms[n].value = new q().setHex(r.value);
					break;
				case "v2":
					this.uniforms[n].value = new U().fromArray(r.value);
					break;
				case "v3":
					this.uniforms[n].value = new W().fromArray(r.value);
					break;
				case "v4":
					this.uniforms[n].value = new xi().fromArray(r.value);
					break;
				case "m3":
					this.uniforms[n].value = new ai().fromArray(r.value);
					break;
				case "m4":
					this.uniforms[n].value = new G().fromArray(r.value);
					break;
				default: this.uniforms[n].value = r.value;
			}
		}
		if (e.defines !== void 0 && (this.defines = e.defines), e.vertexShader !== void 0 && (this.vertexShader = e.vertexShader), e.fragmentShader !== void 0 && (this.fragmentShader = e.fragmentShader), e.glslVersion !== void 0 && (this.glslVersion = e.glslVersion), e.extensions !== void 0) for (let t in e.extensions) this.extensions[t] = e.extensions[t];
		return e.lights !== void 0 && (this.lights = e.lights), e.clipping !== void 0 && (this.clipping = e.clipping), this;
	}
}, yl = class extends vl {
	constructor(e) {
		super(e), this.isRawShaderMaterial = !0, this.type = "RawShaderMaterial";
	}
}, bl = class extends so {
	constructor(e) {
		super(), this.isMeshStandardMaterial = !0, this.type = "MeshStandardMaterial", this.defines = { STANDARD: "" }, this.color = new q(16777215), this.roughness = 1, this.metalness = 0, this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new q(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = 0, this.normalScale = new U(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.roughnessMap = null, this.metalnessMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Fi(), this.envMapIntensity = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = !1, this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.defines = { STANDARD: "" }, this.color.copy(e.color), this.roughness = e.roughness, this.metalness = e.metalness, this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.emissive.copy(e.emissive), this.emissiveMap = e.emissiveMap, this.emissiveIntensity = e.emissiveIntensity, this.bumpMap = e.bumpMap, this.bumpScale = e.bumpScale, this.normalMap = e.normalMap, this.normalMapType = e.normalMapType, this.normalScale.copy(e.normalScale), this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.roughnessMap = e.roughnessMap, this.metalnessMap = e.metalnessMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.envMapIntensity = e.envMapIntensity, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.flatShading = e.flatShading, this.fog = e.fog, this;
	}
}, xl = class extends so {
	constructor(e) {
		super(), this.isMeshToonMaterial = !0, this.defines = { TOON: "" }, this.type = "MeshToonMaterial", this.color = new q(16777215), this.map = null, this.gradientMap = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new q(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = 0, this.normalScale = new U(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.alphaMap = null, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.color.copy(e.color), this.map = e.map, this.gradientMap = e.gradientMap, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.emissive.copy(e.emissive), this.emissiveMap = e.emissiveMap, this.emissiveIntensity = e.emissiveIntensity, this.bumpMap = e.bumpMap, this.bumpScale = e.bumpScale, this.normalMap = e.normalMap, this.normalMapType = e.normalMapType, this.normalScale.copy(e.normalScale), this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.alphaMap = e.alphaMap, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.fog = e.fog, this;
	}
}, Sl = class extends so {
	constructor(e) {
		super(), this.isMeshLambertMaterial = !0, this.type = "MeshLambertMaterial", this.color = new q(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new q(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = 0, this.normalScale = new U(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Fi(), this.combine = 0, this.reflectivity = 1, this.envMapIntensity = 1, this.refractionRatio = .98, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = !1, this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.color.copy(e.color), this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.emissive.copy(e.emissive), this.emissiveMap = e.emissiveMap, this.emissiveIntensity = e.emissiveIntensity, this.bumpMap = e.bumpMap, this.bumpScale = e.bumpScale, this.normalMap = e.normalMap, this.normalMapType = e.normalMapType, this.normalScale.copy(e.normalScale), this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.specularMap = e.specularMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.combine = e.combine, this.reflectivity = e.reflectivity, this.envMapIntensity = e.envMapIntensity, this.refractionRatio = e.refractionRatio, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.flatShading = e.flatShading, this.fog = e.fog, this;
	}
}, Cl = class extends so {
	constructor(e) {
		super(), this.isMeshDepthMaterial = !0, this.type = "MeshDepthMaterial", this.depthPacking = lr, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.wireframe = !1, this.wireframeLinewidth = 1, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.depthPacking = e.depthPacking, this.map = e.map, this.alphaMap = e.alphaMap, this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this;
	}
}, wl = class extends so {
	constructor(e) {
		super(), this.isMeshDistanceMaterial = !0, this.type = "MeshDistanceMaterial", this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.map = e.map, this.alphaMap = e.alphaMap, this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this;
	}
};
function Tl(e, t) {
	return !e || e.constructor === t ? e : typeof t.BYTES_PER_ELEMENT == "number" ? new t(e) : Array.prototype.slice.call(e);
}
function El(e) {
	return e !== void 0 && e.inTangents !== void 0 && e.outTangents !== void 0;
}
var Dl = class {
	constructor(e, t, n, r) {
		this.parameterPositions = e, this._cachedIndex = 0, this.resultBuffer = r === void 0 ? new t.constructor(n) : r, this.sampleValues = t, this.valueSize = n, this.settings = null, this.DefaultSettings_ = {};
	}
	evaluate(e) {
		let t = this.parameterPositions, n = this._cachedIndex, r = t[n], i = t[n - 1];
		validate_interval: {
			seek: {
				let a;
				linear_scan: {
					forward_scan: if (!(e < r)) {
						for (let a = n + 2;;) {
							if (r === void 0) {
								if (e < i) break forward_scan;
								return n = t.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
							}
							if (n === a) break;
							if (i = r, r = t[++n], e < r) break seek;
						}
						a = t.length;
						break linear_scan;
					}
					if (!(e >= i)) {
						let o = t[1];
						e < o && (n = 2, i = o);
						for (let a = n - 2;;) {
							if (i === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
							if (n === a) break;
							if (r = i, i = t[--n - 1], e >= i) break seek;
						}
						a = n, n = 0;
						break linear_scan;
					}
					break validate_interval;
				}
				for (; n < a;) {
					let r = n + a >>> 1;
					e < t[r] ? a = r : n = r + 1;
				}
				if (r = t[n], i = t[n - 1], i === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
				if (r === void 0) return n = t.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
			}
			this._cachedIndex = n, this.intervalChanged_(n, i, r);
		}
		return this.interpolate_(n, i, e, r);
	}
	getSettings_() {
		return this.settings || this.DefaultSettings_;
	}
	copySampleValue_(e) {
		let t = this.resultBuffer, n = this.sampleValues, r = this.valueSize, i = e * r;
		for (let e = 0; e !== r; ++e) t[e] = n[i + e];
		return t;
	}
	interpolate_() {
		throw Error("THREE.Interpolant: Call to abstract method.");
	}
	intervalChanged_() {}
}, Ol = class extends Dl {
	constructor(e, t, n, r) {
		super(e, t, n, r), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = {
			endingStart: or,
			endingEnd: or
		};
	}
	intervalChanged_(e, t, n) {
		let r = this.parameterPositions, i = e - 2, a = e + 1, o = r[i], s = r[a];
		if (o === void 0) switch (this.getSettings_().endingStart) {
			case sr:
				i = e, o = 2 * t - n;
				break;
			case cr:
				i = r.length - 2, o = t + r[i] - r[i + 1];
				break;
			default: i = e, o = n;
		}
		if (s === void 0) switch (this.getSettings_().endingEnd) {
			case sr:
				a = e, s = 2 * n - t;
				break;
			case cr:
				a = 1, s = n + r[1] - r[0];
				break;
			default: a = e - 1, s = t;
		}
		let c = (n - t) * .5, l = this.valueSize;
		this._weightPrev = c / (t - o), this._weightNext = c / (s - n), this._offsetPrev = i * l, this._offsetNext = a * l;
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = e * o, c = s - o, l = this._offsetPrev, u = this._offsetNext, d = this._weightPrev, f = this._weightNext, p = (n - t) / (r - t), m = p * p, h = m * p, g = -d * h + 2 * d * m - d * p, _ = (1 + d) * h + (-1.5 - 2 * d) * m + (-.5 + d) * p + 1, v = (-1 - f) * h + (1.5 + f) * m + .5 * p, y = f * h - f * m;
		for (let e = 0; e !== o; ++e) i[e] = g * a[l + e] + _ * a[c + e] + v * a[s + e] + y * a[u + e];
		return i;
	}
}, kl = class extends Dl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = e * o, c = s - o, l = (n - t) / (r - t), u = 1 - l;
		for (let e = 0; e !== o; ++e) i[e] = a[c + e] * u + a[s + e] * l;
		return i;
	}
}, Al = class extends Dl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	interpolate_(e) {
		return this.copySampleValue_(e - 1);
	}
}, jl = class extends Dl {
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = e * o, c = s - o, l = this.inTangents, u = this.outTangents;
		if (!l || !u) {
			let e = (n - t) / (r - t), l = 1 - e;
			for (let t = 0; t !== o; ++t) i[t] = a[c + t] * l + a[s + t] * e;
			return i;
		}
		let d = o * 2, f = e - 1;
		for (let p = 0; p !== o; ++p) {
			let o = a[c + p], m = a[s + p], h = f * d + p * 2, g = u[h], _ = u[h + 1], v = e * d + p * 2, y = l[v], b = l[v + 1], x = Pl(n, t, g, y, r);
			i[p] = Ml(x, o, _, b, m);
		}
		return i;
	}
};
function Ml(e, t, n, r, i) {
	let a = 1 - e;
	return a * a * a * t + 3 * a * a * e * n + 3 * a * e * e * r + e * e * e * i;
}
function Nl(e, t, n, r, i) {
	let a = 1 - e;
	return 3 * a * a * (n - t) + 6 * a * e * (r - n) + 3 * e * e * (i - r);
}
function Pl(e, t, n, r, i) {
	let a = (e - t) / (i - t);
	for (let o = 0; o < 8; o++) {
		let o = Ml(a, t, n, r, i) - e;
		if (Math.abs(o) < 1e-10) break;
		let s = Nl(a, t, n, r, i);
		if (Math.abs(s) < 1e-10) break;
		a = Math.max(0, Math.min(1, a - o / s));
	}
	return a;
}
var Fl = class {
	constructor(e, t, n, r) {
		if (e === void 0) throw Error("THREE.KeyframeTrack: track name is undefined");
		if (t === void 0 || t.length === 0) throw Error("THREE.KeyframeTrack: no keyframes in track named " + e);
		this.name = e, this.times = Tl(t, this.TimeBufferType), this.values = Tl(n, this.ValueBufferType), this.setInterpolation(r || this.DefaultInterpolation);
	}
	static toJSON(e) {
		let t = e.constructor, n;
		if (t.toJSON !== this.toJSON) n = t.toJSON(e);
		else {
			n = {
				name: e.name,
				times: Tl(e.times, Array),
				values: Tl(e.values, Array)
			};
			let t = e.getInterpolation();
			t !== e.DefaultInterpolation && (n.interpolation = t), El(e.settings) && (n.settings = {
				inTangents: Tl(e.settings.inTangents, Array),
				outTangents: Tl(e.settings.outTangents, Array)
			});
		}
		return n.type = e.ValueTypeName, n;
	}
	InterpolantFactoryMethodDiscrete(e) {
		return new Al(this.times, this.values, this.getValueSize(), e);
	}
	InterpolantFactoryMethodLinear(e) {
		return new kl(this.times, this.values, this.getValueSize(), e);
	}
	InterpolantFactoryMethodSmooth(e) {
		return new Ol(this.times, this.values, this.getValueSize(), e);
	}
	InterpolantFactoryMethodBezier(e) {
		let t = new jl(this.times, this.values, this.getValueSize(), e);
		return this.settings && (t.inTangents = this.settings.inTangents, t.outTangents = this.settings.outTangents), t;
	}
	setInterpolation(e) {
		let t;
		switch (e) {
			case nr:
				t = this.InterpolantFactoryMethodDiscrete;
				break;
			case rr:
				t = this.InterpolantFactoryMethodLinear;
				break;
			case ir:
				t = this.InterpolantFactoryMethodSmooth;
				break;
			case ar: t = this.InterpolantFactoryMethodBezier;
		}
		if (t === void 0) {
			let t = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
			if (this.createInterpolant === void 0) {
				if (e !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
				else throw Error(t);
			}
			return z("KeyframeTrack:", t), this;
		}
		return this.createInterpolant = t, this;
	}
	getInterpolation() {
		switch (this.createInterpolant) {
			case this.InterpolantFactoryMethodDiscrete: return nr;
			case this.InterpolantFactoryMethodLinear: return rr;
			case this.InterpolantFactoryMethodSmooth: return ir;
			case this.InterpolantFactoryMethodBezier: return ar;
		}
	}
	getValueSize() {
		return this.values.length / this.times.length;
	}
	shift(e) {
		if (e !== 0) {
			let t = this.times;
			for (let n = 0, r = t.length; n !== r; ++n) t[n] += e;
			El(this.settings) && (Il(this.settings.inTangents, e), Il(this.settings.outTangents, e));
		}
		return this;
	}
	scale(e) {
		if (e !== 1) {
			let t = this.times;
			for (let n = 0, r = t.length; n !== r; ++n) t[n] *= e;
			El(this.settings) && (Ll(this.settings.inTangents, e), Ll(this.settings.outTangents, e));
		}
		return this;
	}
	trim(e, t) {
		let n = this.times, r = n.length, i = 0, a = r - 1;
		for (; i !== r && n[i] < e;) ++i;
		for (; a !== -1 && n[a] > t;) --a;
		if (++a, i !== 0 || a !== r) {
			i >= a && (a = Math.max(a, 1), i = a - 1);
			let e = this.getValueSize();
			this.times = n.slice(i, a), this.values = this.values.slice(i * e, a * e);
		}
		return this;
	}
	validate() {
		let e = !0, t = this.getValueSize();
		t - Math.floor(t) !== 0 && (B("KeyframeTrack: Invalid value size in track.", this), e = !1);
		let n = this.times, r = this.values, i = n.length;
		i === 0 && (B("KeyframeTrack: Track is empty.", this), e = !1);
		let a = null;
		for (let t = 0; t !== i; t++) {
			let r = n[t];
			if (typeof r == "number" && isNaN(r)) {
				B("KeyframeTrack: Time is not a valid number.", this, t, r), e = !1;
				break;
			}
			if (a !== null && a > r) {
				B("KeyframeTrack: Out of order keys.", this, t, r, a), e = !1;
				break;
			}
			a = r;
		}
		if (r !== void 0 && br(r)) for (let t = 0, n = r.length; t !== n; ++t) {
			let n = r[t];
			if (isNaN(n)) {
				B("KeyframeTrack: Value is not a valid number.", this, t, n), e = !1;
				break;
			}
		}
		return e;
	}
	optimize() {
		let e = this.times.slice(), t = this.values.slice(), n = this.getValueSize(), r = this.getInterpolation() === ir, i = e.length - 1, a = 1;
		for (let o = 1; o < i; ++o) {
			let i = !1, s = e[o];
			if (s !== e[o + 1] && (o !== 1 || s !== e[0])) {
				if (r) i = !0;
				else {
					let e = o * n, r = e - n, a = e + n;
					for (let o = 0; o !== n; ++o) {
						let n = t[e + o];
						if (n !== t[r + o] || n !== t[a + o]) {
							i = !0;
							break;
						}
					}
				}
			}
			if (i) {
				if (o !== a) {
					e[a] = e[o];
					let r = o * n, i = a * n;
					for (let e = 0; e !== n; ++e) t[i + e] = t[r + e];
				}
				++a;
			}
		}
		if (i > 0) {
			e[a] = e[i];
			for (let e = i * n, r = a * n, o = 0; o !== n; ++o) t[r + o] = t[e + o];
			++a;
		}
		return a === e.length ? (this.times = e, this.values = t) : (this.times = e.slice(0, a), this.values = t.slice(0, a * n)), this;
	}
	clone() {
		let e = this.times.slice(), t = this.values.slice(), n = this.constructor, r = new n(this.name, e, t);
		return r.createInterpolant = this.createInterpolant, El(this.settings) && (r.settings = {
			inTangents: this.settings.inTangents.slice(),
			outTangents: this.settings.outTangents.slice()
		}), r;
	}
};
function Il(e, t) {
	for (let n = 0, r = e.length; n !== r; n += 2) e[n] += t;
}
function Ll(e, t) {
	for (let n = 0, r = e.length; n !== r; n += 2) e[n] *= t;
}
Fl.prototype.ValueTypeName = "", Fl.prototype.TimeBufferType = Float32Array, Fl.prototype.ValueBufferType = Float32Array, Fl.prototype.DefaultInterpolation = rr;
var Rl = class extends Fl {
	constructor(e, t, n) {
		super(e, t, n);
	}
};
Rl.prototype.ValueTypeName = "bool", Rl.prototype.ValueBufferType = Array, Rl.prototype.DefaultInterpolation = nr, Rl.prototype.InterpolantFactoryMethodLinear = void 0, Rl.prototype.InterpolantFactoryMethodSmooth = void 0;
var zl = class extends Fl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
};
zl.prototype.ValueTypeName = "color";
var Bl = class extends Fl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
};
Bl.prototype.ValueTypeName = "number";
var Vl = class extends Dl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = (n - t) / (r - t), c = e * o;
		for (let e = c + o; c !== e; c += 4) ni.slerpFlat(i, 0, a, c - o, a, c, s);
		return i;
	}
}, Hl = class extends Fl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	InterpolantFactoryMethodLinear(e) {
		return new Vl(this.times, this.values, this.getValueSize(), e);
	}
};
Hl.prototype.ValueTypeName = "quaternion", Hl.prototype.InterpolantFactoryMethodSmooth = void 0;
var Ul = class extends Fl {
	constructor(e, t, n) {
		super(e, t, n);
	}
};
Ul.prototype.ValueTypeName = "string", Ul.prototype.ValueBufferType = Array, Ul.prototype.DefaultInterpolation = nr, Ul.prototype.InterpolantFactoryMethodLinear = void 0, Ul.prototype.InterpolantFactoryMethodSmooth = void 0;
var Wl = class extends Fl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
};
Wl.prototype.ValueTypeName = "vector";
var Gl = {
	enabled: !1,
	files: {},
	add: function(e, t) {
		this.enabled !== !1 && (Kl(e) || (this.files[e] = t));
	},
	get: function(e) {
		if (this.enabled !== !1 && !Kl(e)) return this.files[e];
	},
	remove: function(e) {
		delete this.files[e];
	},
	clear: function() {
		this.files = {};
	}
};
function Kl(e) {
	try {
		let t = e.slice(e.indexOf(":") + 1);
		return new URL(t).protocol === "blob:";
	} catch {
		return !1;
	}
}
var ql = /*@__PURE__*/ new class {
	constructor(e, t, n) {
		let r = this, i = !1, a = 0, o = 0, s, c = [];
		this.onStart = void 0, this.onLoad = e, this.onProgress = t, this.onError = n, this._abortController = null, this.itemStart = function(e) {
			o++, i === !1 && r.onStart !== void 0 && r.onStart(e, a, o), i = !0;
		}, this.itemEnd = function(e) {
			a++, r.onProgress !== void 0 && r.onProgress(e, a, o), a === o && (i = !1, r.onLoad !== void 0 && r.onLoad());
		}, this.itemError = function(e) {
			r.onError !== void 0 && r.onError(e);
		}, this.resolveURL = function(e) {
			return e = e.normalize("NFC"), s ? s(e) : e;
		}, this.setURLModifier = function(e) {
			return s = e, this;
		}, this.addHandler = function(e, t) {
			return c.push(e, t), this;
		}, this.removeHandler = function(e) {
			let t = c.indexOf(e);
			return t !== -1 && c.splice(t, 2), this;
		}, this.getHandler = function(e) {
			for (let t = 0, n = c.length; t < n; t += 2) {
				let n = c[t], r = c[t + 1];
				if (n.global && (n.lastIndex = 0), n.test(e)) return r;
			}
			return null;
		}, this.abort = function() {
			return this.abortController.abort(), this._abortController = null, this;
		};
	}
	get abortController() {
		return this._abortController ||= new AbortController(), this._abortController;
	}
}(), Jl = class {
	constructor(e) {
		this.manager = e === void 0 ? ql : e, this.crossOrigin = "anonymous", this.withCredentials = !1, this.path = "", this.resourcePath = "", this.requestHeader = {}, this.priority = "auto", this.cache = "default", typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
	}
	load() {}
	loadAsync(e, t) {
		let n = this;
		return new Promise(function(r, i) {
			n.load(e, r, t, i);
		});
	}
	parse() {}
	setCrossOrigin(e) {
		return this.crossOrigin = e, this;
	}
	setWithCredentials(e) {
		return this.withCredentials = e, this;
	}
	setPath(e) {
		return this.path = e, this;
	}
	setResourcePath(e) {
		return this.resourcePath = e, this;
	}
	setRequestHeader(e) {
		return this.requestHeader = e, this;
	}
	setPriority(e) {
		return this.priority = e, this;
	}
	setCache(e) {
		return this.cache = e, this;
	}
	abort() {
		return this;
	}
};
Jl.DEFAULT_MATERIAL_NAME = "__DEFAULT";
var Yl = /* @__PURE__ */ new WeakMap(), Xl = class extends Jl {
	constructor(e) {
		super(e);
	}
	load(e, t, n, r) {
		this.path !== void 0 && (e = this.path + e), e = this.manager.resolveURL(e);
		let i = this, a = Gl.get(`image:${e}`);
		if (a !== void 0) {
			if (a.complete === !0) i.manager.itemStart(e), setTimeout(function() {
				t && t(a), i.manager.itemEnd(e);
			}, 0);
			else {
				let e = Yl.get(a);
				e === void 0 && (e = [], Yl.set(a, e)), e.push({
					onLoad: t,
					onError: r
				});
			}
			return a;
		}
		let o = xr("img");
		function s() {
			l(), t && t(this);
			let n = Yl.get(this) || [];
			for (let e = 0; e < n.length; e++) {
				let t = n[e];
				t.onLoad && t.onLoad(this);
			}
			Yl.delete(this), i.manager.itemEnd(e);
		}
		function c(t) {
			l(), r && r(t), Gl.remove(`image:${e}`);
			let n = Yl.get(this) || [];
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				r.onError && r.onError(t);
			}
			Yl.delete(this), i.manager.itemError(e), i.manager.itemEnd(e);
		}
		function l() {
			o.removeEventListener("load", s, !1), o.removeEventListener("error", c, !1);
		}
		return o.addEventListener("load", s, !1), o.addEventListener("error", c, !1), e.slice(0, 5) !== "data:" && this.crossOrigin !== void 0 && (o.crossOrigin = this.crossOrigin), Gl.add(`image:${e}`, o), i.manager.itemStart(e), o.fetchPriority = this.priority, o.src = e, o;
	}
}, Zl = class extends Jl {
	constructor(e) {
		super(e);
	}
	load(e, t, n, r) {
		let i = new bi(), a = new Xl(this.manager);
		return a.setPriority(this.priority), a.setCache(this.cache), a.setCrossOrigin(this.crossOrigin), a.setPath(this.path), a.load(e, function(e) {
			i.image = e, i.needsUpdate = !0, t !== void 0 && t(i);
		}, n, r), i;
	}
}, Ql = class extends K {
	static registerNode(e) {
		this.prototype._lightNode = e;
	}
	constructor(e, t = 1) {
		super(), this.isLight = !0, this.type = "Light", this.color = new q(e), this.intensity = t;
	}
	copy(e, t) {
		return super.copy(e, t), this.color.copy(e.color), this.intensity = e.intensity, this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.color = this.color.getHex(), t.object.intensity = this.intensity, t;
	}
}, $l = class extends Ql {
	constructor(e, t, n) {
		super(e, n), this.isHemisphereLight = !0, this.type = "HemisphereLight", this.position.copy(K.DEFAULT_UP), this.updateMatrix(), this.groundColor = new q(t);
	}
	copy(e, t) {
		return super.copy(e, t), this.groundColor.copy(e.groundColor), this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.groundColor = this.groundColor.getHex(), t;
	}
}, eu = /*@__PURE__*/ new G(), tu = /*@__PURE__*/ new W(), nu = /*@__PURE__*/ new W(), ru = class {
	constructor(e) {
		this.camera = e, this.intensity = 1, this.bias = 0, this.biasNode = null, this.normalBias = 0, this.radius = 1, this.blurSamples = 8, this.mapSize = new U(512, 512), this.mapType = Xt, this.map = null, this.mapPass = null, this.matrix = new G(), this.autoUpdate = !0, this.needsUpdate = !1, this._frustum = new is(), this._frameExtents = new U(1, 1), this._viewportCount = 1, this._viewports = [new xi(0, 0, 1, 1)];
	}
	getViewportCount() {
		return this._viewportCount;
	}
	getCamera() {
		return this.camera;
	}
	getFrustum() {
		return this._frustum;
	}
	updateMatrices(e) {
		let t = this.camera;
		tu.setFromMatrixPosition(e.matrixWorld), t.position.copy(tu), nu.setFromMatrixPosition(e.target.matrixWorld), t.lookAt(nu), t.updateMatrixWorld(), this._updateMatrix(t, this.matrix, this._frustum);
	}
	_updateMatrix(e, t, n, r) {
		eu.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse), n.setFromProjectionMatrix(eu, e.coordinateSystem, e.reversedDepth);
		let i = this._frameExtents, a = r ? r.z / i.x : 1, o = r ? r.w / i.y : 1, s = r ? r.x / i.x : 0, c = r ? r.y / i.y : 0;
		e.coordinateSystem === 2001 || e.reversedDepth ? t.set(.5 * a, 0, 0, .5 * a + s, 0, .5 * o, 0, .5 * o + c, 0, 0, 1, 0, 0, 0, 0, 1) : t.set(.5 * a, 0, 0, .5 * a + s, 0, .5 * o, 0, .5 * o + c, 0, 0, .5, .5, 0, 0, 0, 1), t.multiply(eu);
	}
	getViewport(e) {
		return this._viewports[e];
	}
	getFrameExtents() {
		return this._frameExtents;
	}
	dispose() {
		this.map && this.map.dispose(), this.mapPass && this.mapPass.dispose();
	}
	copy(e) {
		return this.camera = e.camera.clone(), this.intensity = e.intensity, this.bias = e.bias, this.radius = e.radius, this.autoUpdate = e.autoUpdate, this.needsUpdate = e.needsUpdate, this.normalBias = e.normalBias, this.blurSamples = e.blurSamples, this.mapSize.copy(e.mapSize), this.mapType = e.mapType, this.biasNode = e.biasNode, this;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	toJSON() {
		let e = {};
		return e.intensity = this.intensity, e.bias = this.bias, e.normalBias = this.normalBias, e.radius = this.radius, e.blurSamples = this.blurSamples, e.mapSize = this.mapSize.toArray(), e.mapType = this.mapType, e.camera = this.camera.toJSON(!1).object, delete e.camera.matrix, e;
	}
}, iu = /*@__PURE__*/ new W(), au = /*@__PURE__*/ new ni(), ou = /*@__PURE__*/ new W(), su = class extends K {
	constructor() {
		super(), this.isCamera = !0, this.type = "Camera", this.matrixWorldInverse = new G(), this.projectionMatrix = new G(), this.projectionMatrixInverse = new G(), this.coordinateSystem = vr, this._reversedDepth = !1;
	}
	get reversedDepth() {
		return this._reversedDepth;
	}
	copy(e, t) {
		return super.copy(e, t), this.matrixWorldInverse.copy(e.matrixWorldInverse), this.projectionMatrix.copy(e.projectionMatrix), this.projectionMatrixInverse.copy(e.projectionMatrixInverse), this.coordinateSystem = e.coordinateSystem, this;
	}
	getWorldDirection(e) {
		return super.getWorldDirection(e).negate();
	}
	updateMatrixWorld(e) {
		super.updateMatrixWorld(e), this.matrixWorld.decompose(iu, au, ou), ou.x === 1 && ou.y === 1 && ou.z === 1 ? this.matrixWorldInverse.copy(this.matrixWorld).invert() : this.matrixWorldInverse.compose(iu, au, ou.set(1, 1, 1)).invert();
	}
	updateWorldMatrix(e, t, n = !1) {
		super.updateWorldMatrix(e, t, n), this.matrixWorld.decompose(iu, au, ou), ou.x === 1 && ou.y === 1 && ou.z === 1 ? this.matrixWorldInverse.copy(this.matrixWorld).invert() : this.matrixWorldInverse.compose(iu, au, ou.set(1, 1, 1)).invert();
	}
	clone() {
		return new this.constructor().copy(this);
	}
}, cu = /*@__PURE__*/ new W(), lu = /*@__PURE__*/ new U(), uu = /*@__PURE__*/ new U(), du = class extends su {
	constructor(e = 50, t = 1, n = .1, r = 2e3) {
		super(), this.isPerspectiveCamera = !0, this.type = "PerspectiveCamera", this.fov = e, this.zoom = 1, this.near = n, this.far = r, this.focus = 10, this.aspect = t, this.view = null, this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
	}
	copy(e, t) {
		return super.copy(e, t), this.fov = e.fov, this.zoom = e.zoom, this.near = e.near, this.far = e.far, this.focus = e.focus, this.aspect = e.aspect, this.view = e.view === null ? null : Object.assign({}, e.view), this.filmGauge = e.filmGauge, this.filmOffset = e.filmOffset, this;
	}
	setFocalLength(e) {
		let t = .5 * this.getFilmHeight() / e;
		this.fov = Nr * 2 * Math.atan(t), this.updateProjectionMatrix();
	}
	getFocalLength() {
		let e = Math.tan(Mr * .5 * this.fov);
		return .5 * this.getFilmHeight() / e;
	}
	getEffectiveFOV() {
		return Nr * 2 * Math.atan(Math.tan(Mr * .5 * this.fov) / this.zoom);
	}
	getFilmWidth() {
		return this.filmGauge * Math.min(this.aspect, 1);
	}
	getFilmHeight() {
		return this.filmGauge / Math.max(this.aspect, 1);
	}
	getViewBounds(e, t, n) {
		cu.set(-1, -1, .5).applyMatrix4(this.projectionMatrixInverse), t.set(cu.x, cu.y).multiplyScalar(-e / cu.z), cu.set(1, 1, .5).applyMatrix4(this.projectionMatrixInverse), n.set(cu.x, cu.y).multiplyScalar(-e / cu.z);
	}
	getViewSize(e, t) {
		return this.getViewBounds(e, lu, uu), t.subVectors(uu, lu);
	}
	setViewOffset(e, t, n, r, i, a) {
		this.aspect = e / t, this.view === null && (this.view = {
			enabled: !0,
			fullWidth: 1,
			fullHeight: 1,
			offsetX: 0,
			offsetY: 0,
			width: 1,
			height: 1
		}), this.view.enabled = !0, this.view.fullWidth = e, this.view.fullHeight = t, this.view.offsetX = n, this.view.offsetY = r, this.view.width = i, this.view.height = a, this.updateProjectionMatrix();
	}
	clearViewOffset() {
		this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
	}
	updateProjectionMatrix() {
		let e = this.near, t = e * Math.tan(Mr * .5 * this.fov) / this.zoom, n = 2 * t, r = this.aspect * n, i = -.5 * r, a = this.view;
		if (this.view !== null && this.view.enabled) {
			let e = a.fullWidth, o = a.fullHeight;
			i += a.offsetX * r / e, t -= a.offsetY * n / o, r *= a.width / e, n *= a.height / o;
		}
		let o = this.filmOffset;
		o !== 0 && (i += e * o / this.getFilmWidth()), this.projectionMatrix.makePerspective(i, i + r, t, t - n, e, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.fov = this.fov, t.object.zoom = this.zoom, t.object.near = this.near, t.object.far = this.far, t.object.focus = this.focus, t.object.aspect = this.aspect, this.view !== null && (t.object.view = Object.assign({}, this.view)), t.object.filmGauge = this.filmGauge, t.object.filmOffset = this.filmOffset, t;
	}
}, fu = class extends ru {
	constructor() {
		super(new du(90, 1, .5, 500)), this.isPointLightShadow = !0;
	}
}, pu = class extends Ql {
	constructor(e, t, n = 0, r = 2) {
		super(e, t), this.isPointLight = !0, this.type = "PointLight", this.distance = n, this.decay = r, this.shadow = new fu();
	}
	get power() {
		return this.intensity * 4 * Math.PI;
	}
	set power(e) {
		this.intensity = e / (4 * Math.PI);
	}
	dispose() {
		super.dispose(), this.shadow.dispose();
	}
	copy(e, t) {
		return super.copy(e, t), this.distance = e.distance, this.decay = e.decay, this.shadow = e.shadow.clone(), this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.distance = this.distance, t.object.decay = this.decay, t.object.shadow = this.shadow.toJSON(), t;
	}
}, mu = class extends su {
	constructor(e = -1, t = 1, n = 1, r = -1, i = .1, a = 2e3) {
		super(), this.isOrthographicCamera = !0, this.type = "OrthographicCamera", this.zoom = 1, this.view = null, this.left = e, this.right = t, this.top = n, this.bottom = r, this.near = i, this.far = a, this.updateProjectionMatrix();
	}
	copy(e, t) {
		return super.copy(e, t), this.left = e.left, this.right = e.right, this.top = e.top, this.bottom = e.bottom, this.near = e.near, this.far = e.far, this.zoom = e.zoom, this.view = e.view === null ? null : Object.assign({}, e.view), this;
	}
	setViewOffset(e, t, n, r, i, a) {
		this.view === null && (this.view = {
			enabled: !0,
			fullWidth: 1,
			fullHeight: 1,
			offsetX: 0,
			offsetY: 0,
			width: 1,
			height: 1
		}), this.view.enabled = !0, this.view.fullWidth = e, this.view.fullHeight = t, this.view.offsetX = n, this.view.offsetY = r, this.view.width = i, this.view.height = a, this.updateProjectionMatrix();
	}
	clearViewOffset() {
		this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
	}
	updateProjectionMatrix() {
		let e = (this.right - this.left) / (2 * this.zoom), t = (this.top - this.bottom) / (2 * this.zoom), n = (this.right + this.left) / 2, r = (this.top + this.bottom) / 2, i = n - e, a = n + e, o = r + t, s = r - t;
		if (this.view !== null && this.view.enabled) {
			let e = (this.right - this.left) / this.view.fullWidth / this.zoom, t = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
			i += e * this.view.offsetX, a = i + e * this.view.width, o -= t * this.view.offsetY, s = o - t * this.view.height;
		}
		this.projectionMatrix.makeOrthographic(i, a, o, s, this.near, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.zoom = this.zoom, t.object.left = this.left, t.object.right = this.right, t.object.top = this.top, t.object.bottom = this.bottom, t.object.near = this.near, t.object.far = this.far, this.view !== null && (t.object.view = Object.assign({}, this.view)), t;
	}
}, hu = class extends ru {
	constructor() {
		super(new mu(-5, 5, 5, -5, .5, 500)), this.isDirectionalLightShadow = !0;
	}
}, gu = class extends Ql {
	constructor(e, t) {
		super(e, t), this.isDirectionalLight = !0, this.type = "DirectionalLight", this.position.copy(K.DEFAULT_UP), this.updateMatrix(), this.target = new K(), this.shadow = new hu();
	}
	dispose() {
		super.dispose(), this.shadow.dispose();
	}
	copy(e) {
		return super.copy(e), this.target = e.target.clone(), this.shadow = e.shadow.clone(), this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.shadow = this.shadow.toJSON(), t.object.target = this.target.uuid, t;
	}
}, _u = class extends Z {
	constructor() {
		super(), this.isInstancedBufferGeometry = !0, this.type = "InstancedBufferGeometry", this.instanceCount = Infinity;
	}
	copy(e) {
		return super.copy(e), this.instanceCount = e.instanceCount, this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.instanceCount = this.instanceCount, e.isInstancedBufferGeometry = !0, e;
	}
}, vu = -90, yu = 1, bu = class extends K {
	constructor(e, t, n) {
		super(), this.type = "CubeCamera", this.renderTarget = n, this.coordinateSystem = null, this.activeMipmapLevel = 0;
		let r = new du(vu, yu, e, t);
		r.layers = this.layers, this.add(r);
		let i = new du(vu, yu, e, t);
		i.layers = this.layers, this.add(i);
		let a = new du(vu, yu, e, t);
		a.layers = this.layers, this.add(a);
		let o = new du(vu, yu, e, t);
		o.layers = this.layers, this.add(o);
		let s = new du(vu, yu, e, t);
		s.layers = this.layers, this.add(s);
		let c = new du(vu, yu, e, t);
		c.layers = this.layers, this.add(c);
	}
	updateCoordinateSystem() {
		let e = this.coordinateSystem, t = this.children.concat(), [n, r, i, a, o, s] = t;
		for (let e of t) this.remove(e);
		if (e === 2e3) n.up.set(0, 1, 0), n.lookAt(1, 0, 0), r.up.set(0, 1, 0), r.lookAt(-1, 0, 0), i.up.set(0, 0, -1), i.lookAt(0, 1, 0), a.up.set(0, 0, 1), a.lookAt(0, -1, 0), o.up.set(0, 1, 0), o.lookAt(0, 0, 1), s.up.set(0, 1, 0), s.lookAt(0, 0, -1);
		else if (e === 2001) n.up.set(0, -1, 0), n.lookAt(-1, 0, 0), r.up.set(0, -1, 0), r.lookAt(1, 0, 0), i.up.set(0, 0, 1), i.lookAt(0, 1, 0), a.up.set(0, 0, -1), a.lookAt(0, -1, 0), o.up.set(0, -1, 0), o.lookAt(0, 0, 1), s.up.set(0, -1, 0), s.lookAt(0, 0, -1);
		else throw Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + e);
		for (let e of t) this.add(e), e.updateMatrixWorld();
	}
	update(e, t) {
		this.parent === null && this.updateMatrixWorld();
		let { renderTarget: n, activeMipmapLevel: r } = this;
		this.coordinateSystem !== e.coordinateSystem && (this.coordinateSystem = e.coordinateSystem, this.updateCoordinateSystem());
		let [i, a, o, s, c, l] = this.children, u = e.getRenderTarget(), d = e.getActiveCubeFace(), f = e.getActiveMipmapLevel(), p = e.xr.enabled;
		e.xr.enabled = !1;
		let m = n.texture.mipmapsAutoUpdate;
		n.texture.mipmapsAutoUpdate = !1;
		let h = !1;
		h = e.isWebGLRenderer === !0 ? e.state.buffers.depth.getReversed() : e.reversedDepthBuffer, e.setRenderTarget(n, 0, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, i), e.setRenderTarget(n, 1, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, a), e.setRenderTarget(n, 2, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, o), e.setRenderTarget(n, 3, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, s), e.setRenderTarget(n, 4, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, c), n.texture.mipmapsAutoUpdate = m, e.setRenderTarget(n, 5, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, l), e.setRenderTarget(u, d, f), e.xr.enabled = p, n.texture.needsPMREMUpdate = !0;
	}
}, xu = class extends du {
	constructor(e = []) {
		super(), this.isArrayCamera = !0, this.isMultiViewCamera = !1, this.cameras = e, this.perCameraFrustumCulled = !1;
	}
}, Su = "\\[\\]\\.:\\/", Cu = /* @__PURE__ */ RegExp("[\\[\\]\\.:\\/]", "g"), wu = "[^\\[\\]\\.:\\/]", Tu = "[^" + Su.replace("\\.", "") + "]", Eu = /*@__PURE__*/ "((?:WC+[\\/:])*)".replace("WC", wu), Du = /*@__PURE__*/ "(WCOD+)?".replace("WCOD", Tu), Ou = /*@__PURE__*/ "(?:\\.(WC+)(?:\\[(.+)\\])?)?".replace("WC", wu), ku = /*@__PURE__*/ "\\.(WC+)(?:\\[(.+)\\])?".replace("WC", wu), Au = RegExp("^" + Eu + Du + Ou + ku + "$"), ju = [
	"material",
	"materials",
	"bones",
	"map"
], Mu = class {
	constructor(e, t, n) {
		let r = n || $.parseTrackName(t);
		this._targetGroup = e, this._bindings = e.subscribe_(t, r);
	}
	getValue(e, t) {
		this.bind();
		let n = this._targetGroup.nCachedObjects_, r = this._bindings[n];
		r !== void 0 && r.getValue(e, t);
	}
	setValue(e, t) {
		let n = this._bindings;
		for (let r = this._targetGroup.nCachedObjects_, i = n.length; r !== i; ++r) n[r].setValue(e, t);
	}
	bind() {
		let e = this._bindings;
		for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t) e[t].bind();
	}
	unbind() {
		let e = this._bindings;
		for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t) e[t].unbind();
	}
}, $ = class e {
	constructor(t, n, r) {
		this.path = n, this.parsedPath = r || e.parseTrackName(n), this.node = e.findNode(t, this.parsedPath.nodeName), this.rootNode = t, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
	}
	static create(t, n, r) {
		return t && t.isAnimationObjectGroup ? new e.Composite(t, n, r) : new e(t, n, r);
	}
	static sanitizeNodeName(e) {
		return e.replace(/\s/g, "_").replace(Cu, "");
	}
	static parseTrackName(e) {
		let t = Au.exec(e);
		if (t === null) throw Error("THREE.PropertyBinding: Cannot parse trackName: " + e);
		let n = {
			nodeName: t[2],
			objectName: t[3],
			objectIndex: t[4],
			propertyName: t[5],
			propertyIndex: t[6]
		}, r = n.nodeName && n.nodeName.lastIndexOf(".");
		if (r !== void 0 && r !== -1) {
			let e = n.nodeName.substring(r + 1);
			ju.indexOf(e) !== -1 && (n.nodeName = n.nodeName.substring(0, r), n.objectName = e);
		}
		if (n.propertyName === null || n.propertyName.length === 0) throw Error("THREE.PropertyBinding: can not parse propertyName from trackName: " + e);
		return n;
	}
	static findNode(e, t) {
		if (t === void 0 || t === "" || t === "." || t === -1 || t === e.name || t === e.uuid) return e;
		if (e.skeleton) {
			let n = e.skeleton.getBoneByName(t);
			if (n !== void 0) return n;
		}
		if (e.children) {
			let n = function(e) {
				for (let r = 0; r < e.length; r++) {
					let i = e[r];
					if (i.name === t || i.uuid === t) return i;
					let a = n(i.children);
					if (a) return a;
				}
				return null;
			}, r = n(e.children);
			if (r) return r;
		}
		return null;
	}
	_getValue_unavailable() {}
	_setValue_unavailable() {}
	_getValue_direct(e, t) {
		e[t] = this.targetObject[this.propertyName];
	}
	_getValue_array(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) e[t++] = n[r];
	}
	_getValue_arrayElement(e, t) {
		e[t] = this.resolvedProperty[this.propertyIndex];
	}
	_getValue_toArray(e, t) {
		this.resolvedProperty.toArray(e, t);
	}
	_setValue_direct(e, t) {
		this.targetObject[this.propertyName] = e[t];
	}
	_setValue_direct_setNeedsUpdate(e, t) {
		this.targetObject[this.propertyName] = e[t], this.targetObject.needsUpdate = !0;
	}
	_setValue_direct_setMatrixWorldNeedsUpdate(e, t) {
		this.targetObject[this.propertyName] = e[t], this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_setValue_array(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) n[r] = e[t++];
	}
	_setValue_array_setNeedsUpdate(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) n[r] = e[t++];
		this.targetObject.needsUpdate = !0;
	}
	_setValue_array_setMatrixWorldNeedsUpdate(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) n[r] = e[t++];
		this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_setValue_arrayElement(e, t) {
		this.resolvedProperty[this.propertyIndex] = e[t];
	}
	_setValue_arrayElement_setNeedsUpdate(e, t) {
		this.resolvedProperty[this.propertyIndex] = e[t], this.targetObject.needsUpdate = !0;
	}
	_setValue_arrayElement_setMatrixWorldNeedsUpdate(e, t) {
		this.resolvedProperty[this.propertyIndex] = e[t], this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_setValue_fromArray(e, t) {
		this.resolvedProperty.fromArray(e, t);
	}
	_setValue_fromArray_setNeedsUpdate(e, t) {
		this.resolvedProperty.fromArray(e, t), this.targetObject.needsUpdate = !0;
	}
	_setValue_fromArray_setMatrixWorldNeedsUpdate(e, t) {
		this.resolvedProperty.fromArray(e, t), this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_getValue_unbound(e, t) {
		this.bind(), this.getValue(e, t);
	}
	_setValue_unbound(e, t) {
		this.bind(), this.setValue(e, t);
	}
	bind() {
		let t = this.node, n = this.parsedPath, r = n.objectName, i = n.propertyName, a = n.propertyIndex;
		if (t || (t = e.findNode(this.rootNode, n.nodeName), this.node = t), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !t) {
			z("PropertyBinding: No target node found for track: " + this.path + ".");
			return;
		}
		if (r) {
			let e = n.objectIndex;
			switch (r) {
				case "materials":
					if (!t.material) {
						B("PropertyBinding: Can not bind to material as node does not have a material.", this);
						return;
					}
					if (!t.material.materials) {
						B("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
						return;
					}
					t = t.material.materials;
					break;
				case "bones":
					if (!t.skeleton) {
						B("PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
						return;
					}
					t = t.skeleton.bones;
					for (let n = 0; n < t.length; n++) if (t[n].name === e) {
						e = n;
						break;
					}
					break;
				case "map":
					if ("map" in t) {
						t = t.map;
						break;
					}
					if (!t.material) {
						B("PropertyBinding: Can not bind to material as node does not have a material.", this);
						return;
					}
					if (!t.material.map) {
						B("PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
						return;
					}
					t = t.material.map;
					break;
				default:
					if (t[r] === void 0) {
						B("PropertyBinding: Can not bind to objectName of node undefined.", this);
						return;
					}
					t = t[r];
			}
			if (e !== void 0) {
				if (t[e] === void 0) {
					B("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, t);
					return;
				}
				t = t[e];
			}
		}
		let o = t[i];
		if (o === void 0) {
			let e = n.nodeName;
			B("PropertyBinding: Trying to update property for track: " + e + "." + i + " but it wasn't found.", t);
			return;
		}
		let s = this.Versioning.None;
		this.targetObject = t, t.isMaterial === !0 ? s = this.Versioning.NeedsUpdate : t.isObject3D === !0 && (s = this.Versioning.MatrixWorldNeedsUpdate);
		let c = this.BindingType.Direct;
		if (a !== void 0) {
			if (i === "morphTargetInfluences") {
				if (!t.geometry) {
					B("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
					return;
				}
				if (!t.geometry.morphAttributes) {
					B("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
					return;
				}
				t.morphTargetDictionary[a] !== void 0 && (a = t.morphTargetDictionary[a]);
			}
			c = this.BindingType.ArrayElement, this.resolvedProperty = o, this.propertyIndex = a;
		} else o.fromArray !== void 0 && o.toArray !== void 0 ? (c = this.BindingType.HasFromToArray, this.resolvedProperty = o) : Array.isArray(o) ? (c = this.BindingType.EntireArray, this.resolvedProperty = o) : this.propertyName = i;
		this.getValue = this.GetterByBindingType[c], this.setValue = this.SetterByBindingTypeAndVersioning[c][s];
	}
	unbind() {
		this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
	}
};
$.Composite = Mu, $.prototype.BindingType = {
	Direct: 0,
	EntireArray: 1,
	ArrayElement: 2,
	HasFromToArray: 3
}, $.prototype.Versioning = {
	None: 0,
	NeedsUpdate: 1,
	MatrixWorldNeedsUpdate: 2
}, $.prototype.GetterByBindingType = [
	$.prototype._getValue_direct,
	$.prototype._getValue_array,
	$.prototype._getValue_arrayElement,
	$.prototype._getValue_toArray
], $.prototype.SetterByBindingTypeAndVersioning = [
	[
		$.prototype._setValue_direct,
		$.prototype._setValue_direct_setNeedsUpdate,
		$.prototype._setValue_direct_setMatrixWorldNeedsUpdate
	],
	[
		$.prototype._setValue_array,
		$.prototype._setValue_array_setNeedsUpdate,
		$.prototype._setValue_array_setMatrixWorldNeedsUpdate
	],
	[
		$.prototype._setValue_arrayElement,
		$.prototype._setValue_arrayElement_setNeedsUpdate,
		$.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate
	],
	[
		$.prototype._setValue_fromArray,
		$.prototype._setValue_fromArray_setNeedsUpdate,
		$.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate
	]
];
var Nu = /*@__PURE__*/ new G(), Pu = class {
	constructor(e, t, n = 0, r = Infinity) {
		this.ray = new ko(e, t), this.near = n, this.far = r, this.camera = null, this.layers = new Ii(), this.params = {
			Mesh: {},
			Line: { threshold: 1 },
			LOD: {},
			Points: { threshold: 1 },
			Sprite: {}
		};
	}
	set(e, t) {
		this.ray.set(e, t);
	}
	setFromCamera(e, t) {
		t.isPerspectiveCamera ? (this.ray.origin.setFromMatrixPosition(t.matrixWorld), this.ray.direction.set(e.x, e.y, .5).unproject(t).sub(this.ray.origin).normalize(), this.camera = t) : t.isOrthographicCamera ? (this.ray.origin.set(e.x, e.y, t.projectionMatrix.elements[14]).unproject(t), this.ray.direction.set(0, 0, -1).transformDirection(t.matrixWorld), this.camera = t) : B("Raycaster: Unsupported camera type: " + t.type);
	}
	setFromXRController(e) {
		return Nu.identity().extractRotation(e.matrixWorld), this.ray.origin.setFromMatrixPosition(e.matrixWorld), this.ray.direction.set(0, 0, -1).applyMatrix4(Nu), this;
	}
	intersectObject(e, t = !0, n = []) {
		return Iu(e, this, n, t), n.sort(Fu), n;
	}
	intersectObjects(e, t = !0, n = []) {
		for (let r = 0, i = e.length; r < i; r++) Iu(e[r], this, n, t);
		return n.sort(Fu), n;
	}
};
function Fu(e, t) {
	return e.distance - t.distance;
}
function Iu(e, t, n, r) {
	let i = !0;
	if (e.layers.test(t.layers) && e.raycast(t, n) === !1 && (i = !1), i === !0 && r === !0) {
		let r = e.children;
		for (let e = 0, i = r.length; e < i; e++) Iu(r[e], t, n, !0);
	}
}
(class {
	static {
		this.prototype.isMatrix2 = !0;
	}
	constructor(e, t, n, r) {
		this.elements = [
			1,
			0,
			0,
			1
		], e !== void 0 && this.set(e, t, n, r);
	}
	identity() {
		return this.set(1, 0, 0, 1), this;
	}
	fromArray(e, t = 0) {
		for (let n = 0; n < 4; n++) this.elements[n] = e[n + t];
		return this;
	}
	set(e, t, n, r) {
		let i = this.elements;
		return i[0] = e, i[2] = t, i[1] = n, i[3] = r, this;
	}
});
function Lu(e, t, n, r) {
	let i = Ru(r);
	switch (n) {
		case un: return e * t;
		case hn: return e * t / i.components * i.byteLength;
		case gn: return e * t / i.components * i.byteLength;
		case _n: return e * t * 2 / i.components * i.byteLength;
		case vn: return e * t * 2 / i.components * i.byteLength;
		case dn: return e * t * 3 / i.components * i.byteLength;
		case fn: return e * t * 4 / i.components * i.byteLength;
		case yn: return e * t * 4 / i.components * i.byteLength;
		case bn:
		case xn: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 8;
		case Sn:
		case Cn: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 16;
		case Tn:
		case Dn: return Math.max(e, 16) * Math.max(t, 8) / 4;
		case wn:
		case En: return Math.max(e, 8) * Math.max(t, 8) / 2;
		case On:
		case kn:
		case jn:
		case Mn: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 8;
		case An:
		case Nn:
		case Pn: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 16;
		case Fn: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 16;
		case In: return Math.floor((e + 4) / 5) * Math.floor((t + 3) / 4) * 16;
		case Ln: return Math.floor((e + 4) / 5) * Math.floor((t + 4) / 5) * 16;
		case Rn: return Math.floor((e + 5) / 6) * Math.floor((t + 4) / 5) * 16;
		case zn: return Math.floor((e + 5) / 6) * Math.floor((t + 5) / 6) * 16;
		case Bn: return Math.floor((e + 7) / 8) * Math.floor((t + 4) / 5) * 16;
		case Vn: return Math.floor((e + 7) / 8) * Math.floor((t + 5) / 6) * 16;
		case Hn: return Math.floor((e + 7) / 8) * Math.floor((t + 7) / 8) * 16;
		case Un: return Math.floor((e + 9) / 10) * Math.floor((t + 4) / 5) * 16;
		case Wn: return Math.floor((e + 9) / 10) * Math.floor((t + 5) / 6) * 16;
		case Gn: return Math.floor((e + 9) / 10) * Math.floor((t + 7) / 8) * 16;
		case Kn: return Math.floor((e + 9) / 10) * Math.floor((t + 9) / 10) * 16;
		case qn: return Math.floor((e + 11) / 12) * Math.floor((t + 9) / 10) * 16;
		case Jn: return Math.floor((e + 11) / 12) * Math.floor((t + 11) / 12) * 16;
		case Yn:
		case Xn:
		case Zn: return Math.ceil(e / 4) * Math.ceil(t / 4) * 16;
		case Qn:
		case $n: return Math.ceil(e / 4) * Math.ceil(t / 4) * 8;
		case er:
		case tr: return Math.ceil(e / 4) * Math.ceil(t / 4) * 16;
	}
	throw Error(`Unable to determine texture byte length for ${n} format.`);
}
function Ru(e) {
	switch (e) {
		case Xt:
		case Zt: return {
			byteLength: 1,
			components: 1
		};
		case $t:
		case Qt:
		case rn: return {
			byteLength: 2,
			components: 1
		};
		case an:
		case on: return {
			byteLength: 2,
			components: 4
		};
		case tn:
		case en:
		case nn: return {
			byteLength: 4,
			components: 1
		};
		case cn:
		case ln: return {
			byteLength: 4,
			components: 3
		};
	}
	throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`);
}
typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "187" } })), typeof window < "u" && (window.__THREE__ ? z("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "187");
// src/openworld/forest-motion.ts
var zu = { value: 1 }, Bu = { value: 0 }, Vu = { value: new U(-1e5, -1e5) };
function Hu(e, t) {
	Number.isFinite(e) && Number.isFinite(t) && Vu.value.set(e, t);
}
function Uu(e) {
	return Number.isFinite(e) ? Math.min(1, Math.max(0, e / .3)) ** 2 : 0;
}
function Wu() {
	let e = new bl({
		vertexColors: !0,
		side: 2,
		roughness: 1,
		emissive: "#34451a",
		emissiveIntensity: .14
	});
	return e.onBeforeCompile = (e) => {
		e.uniforms.forestTime = Bu, e.uniforms.forestWind = zu, e.uniforms.coverFocus = Vu, e.vertexShader = "attribute float coverBend;\nattribute float coverHeight;\nuniform float forestTime;\nuniform float forestWind;\nuniform vec2 coverFocus;\n" + e.vertexShader, e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "\n      #include <begin_vertex>\n      vec2 anchor=(modelMatrix*vec4(position,1.0)).xz;\n      float bendWeight=coverBend;\n      float phase=anchor.x*0.045+anchor.y*0.035;\n      float gust=0.65+0.35*sin(forestTime*0.8-phase);\n      float sway=(sin(forestTime*1.5-phase)*0.8*gust\n        +sin(forestTime*3.1+anchor.x*0.73+anchor.y*0.37)*0.2)*0.06*bendWeight*forestWind;\n      vec2 away=anchor-coverFocus;float distanceToPlayer=length(away);\n      float proximity=1.0-smoothstep(0.15,0.85,distanceToPlayer);\n      float pressure=proximity*0.08*bendWeight;\n      transformed.y-=coverHeight*proximity*0.28;\n      transformed.x+=sway;\n      transformed.xz+=away/max(distanceToPlayer,0.01)*pressure;\n    ");
	}, e.customProgramCacheKey = () => "forest-ground-motion-v1", e;
}
// src/openworld/sprite-lighting.ts
var Gu = { value: new xi(-1e4, -1e4, 1, 1) }, Ku = { value: -1e4 }, qu = { value: Array.from({ length: 12 }, () => new W()) }, Ju = { value: 0 }, Yu = { value: 0 }, Xu = (e) => e >= 18 && e < 23;
function Zu(e) {
	Yu.value = +!!Xu(e);
}
function Qu(e, t) {
	e.updateMatrixWorld(), Ju.value = Math.min(12, t.length);
	for (let n = 0; n < Ju.value; n++) {
		let r = t[n];
		qu.value[n].set(r.x, r.y + 1.1, r.z).applyMatrix4(e.matrixWorldInverse);
	}
}
var $u = { value: new W(-1e4, -1e4, 0) };
function ed(e) {
	$u.value.set(e?.x ?? -1e4, e?.z ?? -1e4, +!!e);
}
var td = new W(), nd = new W(), rd = new W(), id = new W(), ad = new ni(), od = Bu, sd = { value: 0 };
function cd(e) {
	sd.value = +!!e;
}
var ld = { value: new U(-1e3, 0) };
function ud(e, t) {
	ld.value.set(e, +!!t);
}
function dd(e) {
	od.value = e;
}
function fd(e, t, n) {
	e.updateMatrixWorld(), e.getWorldQuaternion(ad), rd.set(0, 1, 0).applyQuaternion(ad), id.set(1, 0, 0).applyQuaternion(ad), td.copy(t).addScaledVector(rd, 1.15).project(e), nd.copy(t).addScaledVector(rd, 1.15).addScaledVector(id, 1.05).project(e);
	let r = Math.max(8, Math.abs(nd.x - td.x) * n.x / 2);
	nd.copy(t).addScaledVector(rd, 2.55).project(e);
	let i = Math.max(12, Math.abs(nd.y - td.y) * n.y / 2);
	Gu.value.set((td.x * .5 + .5) * n.x, (td.y * .5 + .5) * n.y, r, i), Ku.value = -nd.copy(t).applyMatrix4(e.matrixWorldInverse).z - .1;
}
function pd(e) {
	let t = Math.max(...e.map((e) => e.length)), n = e.length, r = new Uint8Array(t * n * 4), i = new W(), a = {
		C: [
			-.45,
			.65,
			.65
		],
		c: [
			-.6,
			.25,
			.8
		],
		S: [
			.2,
			.3,
			.95
		],
		s: [
			.65,
			-.1,
			.75
		]
	};
	for (let o = 0; o < n; o++) {
		let s = e[o], c = [...s].map((e, t) => e !== "." && e !== "#" ? t : -1).filter((e) => e >= 0), l = c[0] ?? 0, u = c.at(-1) ?? t - 1;
		for (let e = 0; e < t; e++) {
			let c = s[e] ?? ".", d = a[c];
			if (d) i.set(...d).normalize();
			else if (c === "." || c === "#") i.set(0, 0, 1);
			else {
				let t = H.clamp((e - (l + u) / 2) / Math.max(1, (u - l + 1) / 2), -.85, .85), r = "bBwWm".includes(c) ? 0 : H.clamp(.65 - o / n, -.4, .65), a = Math.round(t * 3) / 4, s = Math.round(r * 4) / 4;
				i.set(a, s, Math.sqrt(Math.max(.1, 1 - a * a - s * s))).normalize();
			}
			let f = (o * t + e) * 4;
			r[f] = Math.round((i.x * .5 + .5) * 255), r[f + 1] = Math.round((i.y * .5 + .5) * 255), r[f + 2] = Math.round((i.z * .5 + .5) * 255), r[f + 3] = 255;
		}
	}
	return {
		width: t,
		height: n,
		data: r
	};
}
function md(e) {
	let { data: t, width: n, height: r } = pd(e), i = new Go(t, n, r, fn);
	return i.flipY = !0, i.colorSpace = "", i.magFilter = i.minFilter = Wt, i.generateMipmaps = !1, i.needsUpdate = !0, i;
}
function hd(e, t, n = 0, r = !0) {
	let i = new bl({
		map: e,
		normalMap: t,
		normalScale: new U(sd.value ? .25 : 1, sd.value ? .25 : 1),
		alphaTest: .5,
		side: 2,
		roughness: 1,
		metalness: 0
	});
	return i.userData.spriteNormalMap = t, i.userData.surfaceClip = new U(), i.onBeforeCompile = (t) => {
		t.uniforms.villageFocus = qu, t.uniforms.villageFocusCount = Ju, t.uniforms.spriteWindowHour = Yu, t.uniforms.spriteBuildingWindows = { value: +!!i.userData.buildingWindows }, t.vertexShader = "varying vec3 vVillageView;\n" + t.vertexShader, t.fragmentShader = "uniform vec3 villageFocus[12];uniform int villageFocusCount;varying vec3 vVillageView;uniform float spriteWindowHour;uniform float spriteBuildingWindows;\n" + t.fragmentShader, t.vertexShader = t.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vVillageView=mvPosition.xyz;"), t.uniforms.spriteFocus = Gu, t.uniforms.spriteHover = $u, t.uniforms.spriteFocusDepth = Ku, t.uniforms.spriteFocusDither = { value: +!!r }, t.uniforms.spriteTime = od, t.uniforms.spriteWind = zu, t.uniforms.spriteMotion = { value: n }, t.uniforms.spriteWater = ld, t.uniforms.spriteSimple = sd;
		let a = e.image;
		t.uniforms.spritePixelGrid = { value: i.userData.spritePixelGrid ?? new U(a?.width || 64, a?.height || 64) }, t.uniforms.spriteSurfaceClip = { value: i.userData.surfaceClip ?? new U() }, t.vertexShader = "uniform float spriteWind;\nuniform float spriteTime;\nuniform float spriteMotion;\nvarying float vSpriteAnchorDepth;\nvarying float vSpriteWorldY;\nvarying vec2 vSpriteAnchorXZ;\n" + t.vertexShader, t.vertexShader = t.vertexShader.replace("#include <begin_vertex>", "\n      #include <begin_vertex>\n      float spritePhase = 0.0;\n      #ifdef USE_INSTANCING\n        spritePhase = instanceMatrix[3].x * 0.73 + instanceMatrix[3].z * 0.37;\n      #endif\n      if (spriteMotion > 1.5) {\n        float bounce = sin(spriteTime * 4.2 + spritePhase);\n        transformed.y = position.y * (0.92 - bounce * 0.08) + max(bounce, 0.0) * 0.16;\n        transformed.x *= 1.0 + bounce * 0.06;\n      } else if (spriteMotion > 0.5) {\n        vec2 windAnchor=modelMatrix[3].xz;\n        #ifdef USE_INSTANCING\n          windAnchor+=instanceMatrix[3].xz;\n        #endif\n        float gust=0.65+0.35*sin(spriteTime*0.8-windAnchor.x*0.045-windAnchor.y*0.035);\n        transformed.x += (sin(spriteTime*1.5-windAnchor.x*0.045-windAnchor.y*0.035)*0.008*gust\n          +sin(spriteTime*3.1+spritePhase)*0.002)*min(position.y*position.y,12.0)*spriteWind;\n      }\n    "), t.vertexShader = t.vertexShader.replace("#include <project_vertex>", "\n      #include <project_vertex>\n      vec4 spriteAnchor = vec4(0.0, 0.0, 0.0, 1.0);\n      #ifdef USE_INSTANCING\n        spriteAnchor = instanceMatrix * spriteAnchor;\n      #endif\n      vSpriteAnchorDepth = -(modelViewMatrix * spriteAnchor).z;vSpriteAnchorXZ=(modelMatrix*spriteAnchor).xz;\n      vec4 spriteWorld=vec4(transformed,1.0);\n      #ifdef USE_INSTANCING\n        spriteWorld=instanceMatrix*spriteWorld;\n      #endif\n      vSpriteWorldY=(modelMatrix*spriteWorld).y;\n    "), t.fragmentShader = "uniform vec2 spritePixelGrid;\nuniform float spriteFocusDither;\nuniform vec3 spriteHover;\nuniform vec2 spriteSurfaceClip;\nuniform float spriteSimple;\nuniform vec4 spriteFocus;\nuniform float spriteFocusDepth;\nuniform vec2 spriteWater;\nvarying float vSpriteAnchorDepth;\nvarying float vSpriteWorldY;\nvarying vec2 vSpriteAnchorXZ;\n" + t.fragmentShader, t.fragmentShader = t.fragmentShader.replace("#include <map_fragment>", "\n      bool spriteOutline=false;\n      #ifdef USE_MAP\n        vec2 artUV=vMapUv;\n        if(spriteSimple>0.5)artUV=(floor(artUV*spritePixelGrid)+0.5)/spritePixelGrid;\n        vec4 sampledDiffuseColor=texture2D(map,artUV);\n        diffuseColor*=sampledDiffuseColor;\n        if(spriteHover.z>.5&&distance(vSpriteAnchorXZ,spriteHover.xy)<.08&&sampledDiffuseColor.a<.5){float pixel=1.0/64.0;float edge=max(max(texture2D(map,artUV+vec2(pixel,0.)).a,texture2D(map,artUV-vec2(pixel,0.)).a),max(texture2D(map,artUV+vec2(0.,pixel)).a,texture2D(map,artUV-vec2(0.,pixel)).a));if(edge>.5){spriteOutline=true;diffuseColor=vec4(1.0);}}\n      #endif\n    "), t.fragmentShader = t.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n     #ifdef USE_MAP\n      if(spriteBuildingWindows>.5&&spriteWindowHour>.5&&vMapUv.y<.48){vec3 c=sampledDiffuseColor.rgb;float pane=step(.52,c.r)*step(.28,c.g)*step(c.b*2.4,c.g)*step(c.r*.45,c.g)*(1.0-step(.22,c.b));totalEmissiveRadiance+=vec3(1.0,.62,.18)*pane*2.3;}\n     #endif\n     if(spriteOutline)totalEmissiveRadiance=vec3(1.0);"), t.fragmentShader = t.fragmentShader.replace("#include <color_fragment>", "\n      #include <color_fragment>\n      if(spriteSimple>0.5){vec3 palette=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(1.0/2.2));diffuseColor.rgb=pow(floor(palette*24.0+0.5)/24.0,vec3(2.2));}\n      if(spriteSurfaceClip.y>0.5&&vSpriteWorldY<spriteSurfaceClip.x)discard;\n      float submerged=max(0.0,spriteWater.x-vSpriteWorldY)*spriteWater.y;\n      float attenuation=1.0-exp(-submerged*0.55);\n      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.25,0.57,0.67),attenuation);\n    "), t.fragmentShader = t.fragmentShader.replace("#include <alphatest_fragment>", "\n      #include <alphatest_fragment>\n      vec2 focusDelta = (gl_FragCoord.xy - spriteFocus.xy) / spriteFocus.zw;\n      if(spriteFocusDither>.5){for(int i=0;i<12;i++){if(i>=villageFocusCount)break;vec2 delta=(vVillageView.xy-villageFocus[i].xy)/vec2(.85,1.25);if(vVillageView.z>villageFocus[i].z+.15&&dot(delta,delta)<1.0&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),3.0)<2.0)discard;}}\n      if (spriteFocusDither>.5 && vSpriteAnchorDepth < spriteFocusDepth && dot(focusDelta, focusDelta) < 1.0) {\n        if (mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 3.0) < 2.0) discard;\n      }\n    ");
	}, i.customProgramCacheKey = () => "pixel-sprite-native-grid-v9", i;
}
function gd(e, t) {
	e.traverse((e) => {
		if (!(e instanceof Ho)) return;
		let n = Array.isArray(e.material) ? e.material : [e.material];
		for (let e of n) {
			if (!(e instanceof bl) || !e.userData.spriteNormalMap) continue;
			let n = e.userData.spriteNormalMap;
			if (!n.isTexture) continue;
			let r = t ? n : null;
			e.normalMap !== r && (e.normalMap = r, e.needsUpdate = !0);
		}
	});
}
function _d(e) {
	return new Ao({
		map: e,
		color: "#000000",
		transparent: !0,
		opacity: .26,
		alphaTest: .05,
		depthWrite: !1,
		side: 2,
		polygonOffset: !0,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
		forceSinglePass: !0
	});
}
function vd(e, t, n, r) {
	let i = e.elements;
	if (i[0] === 0 && i[1] === 0 && i[2] === 0) return n.makeScale(0, 0, 0);
	let a = Math.max(.25, t.y), o = H.clamp(t.x / a, -3, 3), s = H.clamp(t.z / a, -3, 3);
	return n.set(i[0] - o * i[1], i[4] - o * i[5], 0, i[12], 0, 0, 1, (r ?? i[13]) + .045, i[2] - s * i[1], i[6] - s * i[5], 0, i[14], 0, 0, 0, 1);
}
function yd(e, t) {
	let n = { value: t }, r = e.onBeforeCompile, i = e.customProgramCacheKey.bind(e);
	return e.onBeforeCompile = (t, i) => {
		r.call(e, t, i), t.uniforms.spriteDeckHeight = n, t.vertexShader = "varying float vSpriteDeckDepthScale;\n" + t.vertexShader, t.vertexShader = t.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vSpriteDeckDepthScale=-projectionMatrix[2][2]/(2.0*max(0.05,viewMatrix[1][2]));"), t.fragmentShader = "uniform float spriteDeckHeight;\nvarying float vSpriteDeckDepthScale;\n" + t.fragmentShader, t.fragmentShader = t.fragmentShader.replace("#include <dithering_fragment>", "#include <dithering_fragment>\n gl_FragDepth=clamp(gl_FragCoord.z+(vSpriteWorldY-spriteDeckHeight)*vSpriteDeckDepthScale,0.0,1.0);");
	}, e.customProgramCacheKey = () => i() + "-horizontal-deck", e.needsUpdate = !0, n;
}
// src/openworld/terrain-materials.ts
function bd(e) {
	let t = e.onBeforeCompile, n = e.customProgramCacheKey.bind(e);
	e.onBeforeCompile = (n, r) => {
		t.call(e, n, r), n.uniforms.terrainFocus = Gu, n.uniforms.terrainFocusDepth = Ku, n.fragmentShader = "uniform vec4 terrainFocus;\nuniform float terrainFocusDepth;\n" + n.fragmentShader, n.fragmentShader = n.fragmentShader.replace("#include <opaque_fragment>", "vec2 focusDelta=(gl_FragCoord.xy-terrainFocus.xy)/terrainFocus.zw;\n   if(vViewPosition.z<terrainFocusDepth-0.6&&dot(focusDelta,focusDelta)<1.0&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),3.0)<2.0)discard;\n   #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => n() + "-terrain-focus-v1";
}
function xd(e, t) {
	e.onBeforeCompile = (e) => {
		e.uniforms.chapterAtlas = { value: t }, e.uniforms.ruinGroundNight = zt, e.uniforms.ruinGroundTime = Bt, e.vertexShader = "attribute vec2 surfaceUV;\nattribute vec2 surfaceMix;\nattribute vec3 surfaceTint;varying vec3 vSurfaceTint;attribute float surfaceTile;attribute float surfaceBlend;varying float vSurfaceBlend;varying vec2 vSurfaceWorld;\nvarying vec2 vSurfaceUV;\nvarying vec2 vSurfaceMix;\nvarying float vSurfaceTile;\n" + e.vertexShader, e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vSurfaceTint=surfaceTint;vSurfaceUV=surfaceUV;vSurfaceMix=surfaceMix;vSurfaceTile=surfaceTile;vSurfaceBlend=surfaceBlend;vSurfaceWorld=(modelMatrix*vec4(position,1.0)).xz;"), e.fragmentShader = "uniform float ruinGroundNight;uniform float ruinGroundTime;varying vec3 vSurfaceTint;uniform sampler2D chapterAtlas;\nvarying vec2 vSurfaceUV;\nvarying vec2 vSurfaceMix;\nvarying float vSurfaceTile;varying float vSurfaceBlend;varying vec2 vSurfaceWorld;\n" + e.fragmentShader, e.fragmentShader = e.fragmentShader.replace("#include <map_fragment>", `
      vec3 ruinRadiance=vec3(0.);
      #ifdef USE_MAP
        vec2 localUV=clamp(vSurfaceUV,vec2(0.015625),vec2(0.984375))*0.25;
        float surfaceIndex=floor(vSurfaceTile+0.5);
        float tile=mod(surfaceIndex,8.0);
        float family=floor(surfaceIndex/8.0);
        float column=mod(tile,4.0);
        vec4 grassTex=texture2D(map,localUV+vec2(column,floor(tile/4.0))*0.25);
        vec4 soilTex=texture2D(map,localUV+vec2(column,2.0)*0.25);
        vec4 rockTex=texture2D(map,localUV+vec2(column,3.0)*0.25);
        vec4 sampledDiffuseColor=mix(grassTex,soilTex,clamp(vSurfaceMix.x,0.0,1.0));
        sampledDiffuseColor=mix(sampledDiffuseColor,rockTex,clamp(vSurfaceMix.y,0.0,1.0));
        float edge=min(min(vSurfaceUV.x,1.0-vSurfaceUV.x),min(vSurfaceUV.y,1.0-vSurfaceUV.y));
        float grid=1.0-smoothstep(0.012,0.028,edge);
        sampledDiffuseColor.rgb*=mix(1.0,0.83,grid);
        diffuseColor*=sampledDiffuseColor;
        if(family>0.0){
          vec2 tileUV=(clamp(vSurfaceUV,vec2(.016),vec2(.984))+vec2(column,8.0-(family==9.0?2.0:family==8.0?4.0:family)))*vec2(.25,.125);
          vec3 chapterColor=texture2D(chapterAtlas,tileUV).rgb*vSurfaceTint;
          float ruinKeep=1.0;
          if(family==9.0){
            // Each monument has an authored court, rather than a generic stone field.
            vec2 court=vec2(0.);float courtRadius=1000.,courtKind=0.;
            ${r.map((e, t) => `{vec2 d=vSurfaceWorld-vec2(${e.x.toFixed(1)},${e.z.toFixed(1)});float r=length(d/vec2(${e.rx.toFixed(1)},${e.rz.toFixed(1)}));if(r<courtRadius){courtRadius=r;court=d;courtKind=${t.toFixed(1)};}}`).join("\n")}
            vec2 stoneCell=floor(court/4.2),p=fract(court/4.2);
            float seed=${s};
            float turn=floor(seed*13.0);if(mod(turn,2.0)>0.5)p=p.yx;if(mod(turn,4.0)>1.5)p.x=1.-p.x;
            // Displaced exterior fragments; preserve the old grid in the inner foundation.
            float outer=step(.65,courtRadius);
            p+=outer*vec2(sin(seed*43.),cos(seed*31.))*.075;
            p=floor(p*64.)/64.;
            float portion=seed<.57?1.:seed<.81?.5:seed<.97?1./3.:0.;
            if(courtRadius<.36)portion=seed<.86?1.:.5;
            float chip=sin(floor(p.y*13.)*2.17+seed*19.)*.024;
            float stoneEdge=min(min(p.x-.035,p.y-.035),min(portion-.035-p.x-chip,.965-p.y));
            float slab=step(0.,stoneEdge);
            float grain=fract(sin(dot(floor(vSurfaceWorld*9.),vec2(12.9,78.2)))*43758.54);
            float stain=.5+.5*sin(p.x*5.+sin(p.y*7.+seed*9.));
            vec3 stone=mix(vec3(.43,.46,.45),vec3(.65,.67,.62),seed*.42+stain*.35);
            // Light worn lip and recessed broken edge make every surviving piece legible.
            float lip=(1.-step(.042,stoneEdge))*slab;
            stone=mix(stone,vec3(.75,.75,.66),lip*.55);
            stone=mix(stone,vec3(.66,.69,.72),step(2.5,courtKind)*.38);
            // A restrained moss-green cast belongs to the stone, not just its joints.
            stone=mix(stone,stone*vec3(.88,1.02,.84),.32);
            stone*=.98+grain*.025;
            float crackLine=abs(p.y-(.22+p.x*.52+sin(floor(p.x*18.)*.91+seed*11.)*.028));
            float branch=abs(p.x-(.67-p.y*.24));
            float crack=(1.-step(.014,crackLine))*step(.24,seed);
            crack=max(crack,(1.-step(.012,branch))*step(.57,p.y)*step(.64,seed));
            stone=mix(stone,vec3(.20,.24,.23),crack*.8);
            // Fragments of an old inset border and diamond carving, rubbed away in places.
            vec2 inset=abs(p-.5);
            float border=1.-step(.013,abs(max(inset.x,inset.y)-.32));
            float diamond=1.-step(.016,abs(inset.x+inset.y-.21));
            float worn=step(.23,grain)*step(.7,seed)*step(.52,portion);
            // One readable old glyph on EVERY surviving slab, including half/third pieces.
            // Fit its strokes to the remaining stone instead of cutting the entire glyph away.
            vec2 glyph=vec2((p.x-.5*portion)/max(.12,portion-.12),(p.y-.5)/.8);
            float glyphKind=mod(floor(seed*31.),6.);
            float stem=(1.-step(.027,abs(glyph.x)))*step(abs(glyph.y),.30);
            float crown=(1.-step(.025,abs(abs(glyph.x)+abs(glyph.y-.12)-.19)))*step(-.04,glyph.y);
            float crossbar=(1.-step(.025,abs(glyph.y+.08)))*step(abs(glyph.x),.20);
            float fork=(1.-step(.027,abs(abs(glyph.x)-(glyph.y+.25)*.64)))*step(-.25,glyph.y)*step(glyph.y,.13);
            float eye=(1.-step(.025,abs(abs(glyph.x)+abs(glyph.y)-.24)));
            float runic=stem;
            if(glyphKind<1.)runic=max(stem,crown);
            else if(glyphKind<2.)runic=max(stem,crossbar);
            else if(glyphKind<3.)runic=max(stem,fork);
            else if(glyphKind<4.)runic=max(eye,crossbar);
            else if(glyphKind<5.)runic=max(crown,fork);
            else runic=max(stem,max(crown,crossbar));
            runic*=step(abs(glyph.x),.33)*step(abs(glyph.y),.34)*slab*(1.-crack);
            stone=mix(stone,vec3(.29,.35,.34),max(border,diamond)*worn*.64);
            float pit=step(.975,grain)*step(.06,stoneEdge);
            stone=mix(stone,vec3(.30,.33,.30),pit*.55);
            // Old mortar and tiny rubble remain visible in missing halves/thirds.
            vec3 mortar=mix(vec3(.24,.27,.25),vec3(.36,.38,.33),stain);
            float rubble=step(.84,grain)*step(.08,p.x)*step(.08,p.y);
            mortar=mix(mortar,vec3(.49,.51,.45),rubble*.65);
            chapterColor=mix(mortar,stone,slab);
            float moss=(1.-smoothstep(.0,.11,max(0.,stoneEdge)))*step(.43,stain)*step(.35,grain);
            chapterColor=mix(chapterColor,vec3(.28,.35,.23),moss*.48);
            // Broken concentric foundations, compass rays and moon crescents are sized
            // for the whole landmark, so the former architecture reads from a distance.
            vec2 design=floor(court*12.)/12.;
            float ringRadius=length(design),azimuth=atan(design.y,design.x);
            float band=1.-step(.48,abs(ringRadius-15.));
            float innerBand=1.-step(.30,abs(ringRadius-10.8));
            float sectors=step(.16,fract(azimuth*1.2732395+seed*.035));
            float carving=max(band,innerBand)*sectors;
            float ringLip=(1.-step(.10,abs(ringRadius-15.48)))*sectors;
            if(courtKind<.5){
              float square=max(abs(design.x),abs(design.y));
              carving=max(1.-step(.35,abs(square-14.)),1.-step(.22,abs(square-9.8)));
              ringLip=1.-step(.10,abs(square-14.35));
            }
            if(courtKind>1.5&&courtKind<2.5){
              carving=(1.-step(.30,abs(abs(design.x)-6.1)))*step(abs(design.y),20.);
              ringLip=(1.-step(.10,abs(abs(design.x)-6.45)))*step(abs(design.y),20.);
            }
            if(courtKind>.5&&courtKind<1.5){
              float rays=1.-step(.022,abs(sin(azimuth*4.)));
              carving=max(carving,rays*step(5.,ringRadius)*step(ringRadius,12.));
            }
            if(courtKind>2.5){
              vec2 moon=vec2(mod(design.x+3.5,7.)-3.5,abs(design.y)-12.8);
              float crescent=(1.-step(1.1,length(moon)))*step(.92,length(moon-vec2(.48,.18)));
              carving=max(carving,crescent*step(abs(design.y),14.5)*step(10.,abs(design.y)));
            }
            float surviving=slab*(1.-crack)*step(.08,grain);
            chapterColor=mix(chapterColor,vec3(.22,.29,.29),carving*surviving*.78);
            chapterColor=mix(chapterColor,vec3(.77,.76,.66),ringLip*surviving*.7);
            // Emission is confined to surviving carved stone, never dirt or fractures.
            float smallRune=max(border,diamond)*worn*.45;
            float runeMask=max(max(carving,smallRune)*surviving,runic);
            chapterColor=mix(chapterColor,vec3(.16,.25,.23),runic*.85);
            vec3 runeColor=mix(vec3(.24,.82,.90),vec3(.63,.72,1.),step(2.5,courtKind));
            float pulse=.94+.06*sin(ruinGroundTime*.65+courtKind*1.7);
            ruinRadiance=runeColor*runeMask*(.35+ruinGroundNight*2.2)*pulse;
            chapterColor=mix(chapterColor,runeColor,runeMask*.55);

          }
          if(family==8.0){
            float grain=clamp(dot(chapterColor,vec3(.299,.587,.114))*1.7,0.0,1.0);chapterColor=mix(vec3(.67,.72,.80),vec3(.91,.94,.97),grain);
            // Static fallen petals are painted into the terrain itself: zero extra meshes.
            vec2 petalCell=floor(vSurfaceWorld*3.2),q=fract(vSurfaceWorld*3.2)-.5;
            float seed=fract(sin(dot(petalCell,vec2(127.1,311.7)))*43758.5453),angle=seed*6.2831853;
            q=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*q;
            float radius=length((vSurfaceWorld-vec2(224.,-236.))/vec2(34.,26.));
            float belt=smoothstep(.98,1.12,radius)*(1.-smoothstep(1.58,1.82,radius));
            float cluster=.5+.5*sin(petalCell.x*.23+sin(petalCell.y*.19)*2.);
            float present=step(seed,(.34+cluster*.32)*belt);
            float shape=dot(q/vec2(.29,.145),q/vec2(.29,.145));
            float petal=present*(1.-step(1.,shape));
            vec3 petalColor=mix(vec3(.72,.63,.80),vec3(.98,.94,1.),step(.26,seed));
            petalColor*=mix(.78,1.,1.-step(.72,shape));
            chapterColor=mix(chapterColor,petalColor,petal);
          }
          if(family==5.0)chapterColor=mix(vec3(.82,.9,.96),chapterColor,.18);
          vec2 ditherPixel=floor(vSurfaceWorld*8.0);
          float threshold=fract(sin(dot(ditherPixel,vec2(12.9898,78.233)))*43758.5453);
          float coverage=step(threshold,vSurfaceBlend);
          ruinRadiance*=coverage;
          diffuseColor.rgb=mix(diffuseColor.rgb,chapterColor*(family==9.0?1.0:mix(.86,1.0,1.0-grid)),coverage*ruinKeep*(family==9.0?1.0:family==8.0?1.0:family==5.0?1.0:family==6.0?.66:family==4.0?.67:.84));
        }
      #endif
    `), e.fragmentShader = e.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance+=ruinRadiance;");
	}, e.customProgramCacheKey = () => "forest-square-grid-dither-palette-v15-plant-aware-inscribed-stone";
}
function Sd(e) {
	e.emissiveMap = e.map, e.onBeforeCompile = (e) => {
		e.vertexShader = "attribute float cliffDepth;\nvarying float vCliffDepth;\nvarying vec3 vCliffWorld;\n" + e.vertexShader, e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vCliffDepth=cliffDepth;vCliffWorld=(modelMatrix*vec4(position,1.0)).xyz;"), e.fragmentShader = "varying float vCliffDepth;\nvarying vec3 vCliffWorld;\n" + e.fragmentShader, e.fragmentShader = e.fragmentShader.replace("#include <color_fragment>", "\n      #include <color_fragment>\n      vec3 stonePixel=floor(vCliffWorld*9.0)/9.0;\n      float stonePatch=0.5+0.5*sin(stonePixel.x*1.8+sin(stonePixel.z*2.1)+stonePixel.y*3.5);\n      float moss=(1.0-smoothstep(0.02,0.38,vCliffDepth))*smoothstep(0.43,0.82,stonePatch);\n      diffuseColor.rgb*=mix(.68,1.03,1.0-vCliffDepth)*mix(0.98,1.02,stonePatch);\n      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.72,1.18,0.62),moss*0.25);\n    "), e.fragmentShader = e.fragmentShader.replace("#include <emissivemap_fragment>", "\n      #include <emissivemap_fragment>\n      #ifdef USE_COLOR\n        totalEmissiveRadiance*=mix(vec3(1.0),vColor.rgb,0.25);\n      #endif\n      totalEmissiveRadiance*=mix(0.87,1.07,stonePatch);\n      totalEmissiveRadiance=mix(totalEmissiveRadiance,totalEmissiveRadiance*vec3(0.72,1.18,0.62),moss*0.25);\n    ");
	}, e.customProgramCacheKey = () => "forest-cliff-moss-v1";
}
// src/openworld/hydrology.ts
var Cd = class {
	noise;
	lakes = /* @__PURE__ */ new Map();
	samples = new tt(4096);
	cellX = NaN;
	cellZ = NaN;
	nearbyLakes = [];
	seed;
	constructor(e) {
		this.seed = e, this.noise = new t(e ^ 510228);
	}
	sample(t, r) {
		let i = n(100, 180, Math.hypot(t, r));
		if (!i) return {
			distance: 1e6,
			width: 0,
			kind: "river"
		};
		let a = t + "," + r, o = this.samples.get(a);
		if (o) return o;
		let s = (e, t) => this.noise.fbm((e + this.noise.sample(e * .004, t * .004) * 32) * .006, (t + this.noise.sample(e * .004 + 39, t * .004) * 32) * .006, 3), c = s(t, r), l = (s(t + 3, r) - s(t - 3, r)) / 6, u = (s(t, r + 3) - s(t, r - 3)) / 6, d = Math.abs(c - .04) / Math.max(.0015, Math.hypot(l, u)), f = (2.8 + (this.noise.sample(t * .009, r * .009) + 1) * 1.5) * i, p = Math.floor(t / 160), m = Math.floor(r / 160);
		if (p !== this.cellX || m !== this.cellZ) {
			this.cellX = p, this.cellZ = m, this.nearbyLakes.length = 0;
			for (let t = p - 1; t <= p + 1; t++) for (let n = m - 1; n <= m + 1; n++) {
				let r = t + "," + n, i = this.lakes.get(r);
				if (i === void 0) {
					let a = e(this.seed ^ Math.imul(t, 73856093) ^ Math.imul(n, 19349663));
					i = a() < .35 ? {
						x: (t + .2 + a() * .6) * 160,
						z: (n + .2 + a() * .6) * 160,
						r: 8 + a() * 14
					} : null, this.lakes.size >= 512 && this.lakes.delete(this.lakes.keys().next().value), this.lakes.set(r, i);
				}
				i && Math.hypot(i.x, i.z) > 150 && this.nearbyLakes.push(i);
			}
		}
		for (let e of this.nearbyLakes) {
			let n = Math.hypot(t - e.x, r - e.z), i = e.r;
			n - i < d - f && (d = n, f = i);
		}
		let h = {
			distance: d,
			width: f,
			kind: "river"
		};
		return this.samples.set(a, h), h;
	}
}, wd = {
	temperate: "Rừng ôn đới",
	taiga: "Rừng thông tuyết",
	dry: "Thảo nguyên khô",
	wetland: "Đầm lầy",
	highland: "Cao nguyên đá",
	coast: "Ven sông và bờ hồ"
}, Td = [
	"coast",
	"taiga",
	"dry",
	"wetland",
	"highland",
	"temperate"
], Ed = /* @__PURE__ */ new Map();
function Dd(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >>> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n / e.length;
}
var Od = class {
	heat;
	rain;
	quantiles;
	constructor(e) {
		this.heat = new t(e ^ 10368889), this.rain = new t(e ^ 5369127);
		let n = Ed.get(e);
		if (!n) {
			let t = /* @__PURE__ */ new Float64Array(2e4), r = /* @__PURE__ */ new Float64Array(2e4), i = 0;
			for (let e = 0; e < 12e3; e++) {
				let n = e * 1531 % 12e3 - 6e3, a = e * 2927 % 12e3 - 6e3;
				if (Math.hypot(n, a) < 220) continue;
				let o = n + this.heat.sample(n * .004 + 7, a * .004) * 40, s = a + this.heat.sample(n * .004, a * .004 + 9) * 40, c = this.heat.fbm(o * .0022, s * .0022, 3), l = this.rain.fbm(o * .0026 + 31, s * .0026 - 17, 3);
				t[i] = c, r[i++] = l, e < 8e3 && (t[i] = c, r[i++] = l);
			}
			n = {
				heat: t.subarray(0, i).sort(),
				rain: r.subarray(0, i).sort()
			}, Ed.size >= 8 && Ed.delete(Ed.keys().next().value), Ed.set(e, n);
		}
		this.quantiles = n;
	}
	sample(e, t, r) {
		let i = 1 - n(100, 220, Math.hypot(e, t));
		if (i === 1) {
			let e = {
				coast: 0,
				taiga: 0,
				dry: 0,
				wetland: 0,
				highland: 0,
				temperate: 1
			};
			return {
				id: "temperate",
				temp: .62,
				wet: .55,
				weights: e,
				blend: { ...e }
			};
		}
		let a = e + this.heat.sample(e * .004 + 7, t * .004) * 40, o = t + this.heat.sample(e * .004, t * .004 + 9) * 40, s = (e) => Math.max(0, Math.min(1, e)), c = s(Dd(this.quantiles.heat, this.heat.fbm(a * .0022, o * .0022, 3)) * (1 - i) + .62 * i), l = s(Dd(this.quantiles.rain, this.rain.fbm(a * .0026 + 31, o * .0026 - 17, 3)) * (1 - i) + .55 * i), u = {
			coast: Math.max(0, 1 - Math.abs(r) / .85) * (1 - i),
			taiga: n(.29, .17, c) * (1 - i),
			dry: n(.57, .69, c) * n(.58, .46, l) * (1 - i),
			wetland: n(.715, .855, l) * n(.2, .3, c) * (1 - i),
			highland: n(4.8, 6.2, r) * (1 - i),
			temperate: 0
		};
		u.temperate = Math.max(0, 1 - Math.max(u.coast, u.taiga, u.dry, u.wetland, u.highland));
		let d = "coast", f = 0;
		for (let e of Td) f += u[e], u[e] > u[d] && (d = e);
		r > 5.5 && i < .05 && (d = "highland");
		let p = { ...u };
		for (let e of Td) p[e] /= f || 1;
		return {
			id: d,
			temp: c,
			wet: l,
			weights: u,
			blend: p
		};
	}
}, kd = class {
	noise;
	constructor(e) {
		this.noise = new t(e ^ 5782225);
	}
	sample(e, t, r, i, a) {
		let o = this.noise.fbm(e * .022 + 31, t * .022 - 17, 3) * .5 + .5, s = this.noise.fbm(e * .13, t * .13, 2), c = (1 - n(.15, 2.4, r - i)) * (1 - n(2, 11, a + s * 1.4)), l = (1 - n(.8, 5, a + s * 2)) * (1 - n(1.5, 3.8, r - i)), u = n(3.5, 10, r) * n(.32, .65, o + s * .1);
		return {
			wet: c,
			shore: l,
			rock: u,
			humus: n(.38, .7, o) * (1 - u) * (1 - l),
			variation: s * .025,
			texture: u > .55 ? "rock" : l > .45 ? "shore" : "grass"
		};
	}
}, Ad = {
	nature_pine: {
		name: "Thông rừng",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [{
			id: "wood",
			min: 2,
			max: 4
		}, {
			id: "pine_resin",
			min: 1,
			max: 2,
			chance: .8
		}],
		extent: 6.4,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"rocky"
			],
			elevation: [2, 16],
			moisture: [.1, .7],
			canopy: [0, 1],
			temperature: [0, .7],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Đất thoát nước, đồi và núi mát; không mọc trong bùn hoặc lòng nước."
		}
	},
	nature_oak: {
		name: "Sồi già",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "oak_bark",
				min: 2,
				max: 4,
				chance: .9
			},
			{
				id: "acorn",
				min: 1,
				max: 2,
				chance: .6
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 5.587301587301587,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: ["loam", "humus"],
			elevation: [0, 16],
			moisture: [.3, .85],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Đất thịt hoặc mùn của rừng hỗn giao.",
			biomes: ["temperate"]
		}
	},
	nature_birch: {
		name: "Bạch dương",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "birch_bark",
				min: 2,
				max: 4
			},
			{
				id: "birch_twig",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 5.8,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"rocky"
			],
			elevation: [3, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, .6],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Sườn đồi và núi mát, tránh ngập nước."
		}
	},
	nature_bamboo: {
		name: "Bụi tre",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "bamboo_pole",
				min: 2,
				max: 4
			},
			{
				id: "bamboo_shoot",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 5,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"alluvium"
			],
			elevation: [0, 6],
			moisture: [.55, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [0, 22],
			maxSlope: .6,
			enabled: !0,
			note: "Thung lũng ẩm gần nước, đất không ngập."
		}
	},
	nature_palm: {
		name: "Cọ rừng",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "palm_leaf",
				min: 2,
				max: 4
			},
			{
				id: "palm_fiber",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 5.8,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"alluvium"
			],
			elevation: [0, 7],
			moisture: [.5, 1],
			canopy: [0, 1],
			temperature: [.7, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Vùng rừng ấm, đất ẩm; không mọc ở đỉnh núi lạnh."
		}
	},
	nature_rubber: {
		name: "Cây nhựa mủ",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "latex",
				min: 2,
				max: 4
			},
			{
				id: "rubber_seed",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 5.2,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"alluvium"
			],
			elevation: [0, 7],
			moisture: [.5, 1],
			canopy: [0, 1],
			temperature: [.7, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Vùng rừng ấm, đất ẩm; không mọc ở đỉnh núi lạnh."
		}
	},
	nature_willow: {
		name: "Liễu ven nước",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "willow_rod",
				min: 2,
				max: 4
			},
			{
				id: "willow_bark",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 5.6,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: ["alluvium", "marsh"],
			elevation: [0, 3],
			moisture: [.6, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [0, 9],
			maxSlope: .6,
			enabled: !0,
			note: "Bờ ẩm sát sông suối, rễ ở trên mực nước.",
			biomes: ["wetland"]
		}
	},
	nature_maple: {
		name: "Phong đỏ",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "maple_sap",
				min: 2,
				max: 4
			},
			{
				id: "maple_seed",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 5.2,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: ["loam", "humus"],
			elevation: [1, 10],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [.15, .7],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Đồi rừng ôn hòa có đất thịt/mùn.",
			biomes: ["temperate"]
		}
	},
	nature_cedar: {
		name: "Tuyết tùng",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "cedar_wood",
				min: 2,
				max: 4
			},
			{
				id: "cedar_bark",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 7,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"rocky"
			],
			elevation: [3, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, .6],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Sườn đồi và núi mát, tránh ngập nước.",
			biomes: ["taiga"]
		}
	},
	nature_elm: {
		name: "Du rừng",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "elm_wood",
				min: 2,
				max: 4
			},
			{
				id: "elm_bast",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 5.5,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: ["loam", "humus"],
			elevation: [0, 16],
			moisture: [.3, .85],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Đất thịt hoặc mùn của rừng hỗn giao."
		}
	},
	nature_fruit_tree: {
		name: "Táo rừng",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "wild_apple",
				min: 2,
				max: 4
			},
			{
				id: "apple_seed",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 3.8,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: ["loam", "alluvium"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, .65],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm."
		}
	},
	nature_chestnut: {
		name: "Dẻ rừng",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "chestnut",
				min: 2,
				max: 4
			},
			{
				id: "chestnut_husk",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 5.1,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: ["loam", "humus"],
			elevation: [0, 16],
			moisture: [.3, .85],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Đất thịt hoặc mùn của rừng hỗn giao.",
			biomes: ["temperate"]
		}
	},
	nature_deadwood: {
		name: "Cây khô",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "branch",
				min: 2,
				max: 4
			},
			{
				id: "dry_bark",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 3.5,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"rocky"
			],
			elevation: [0, 16],
			moisture: [0, .7],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Cây khô trên đất không ngập."
		}
	},
	nature_fallen_log: {
		name: "Thân cây đổ",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "rotten_wood",
				min: 2,
				max: 4
			},
			{
				id: "wood_grub",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 1.3333333333333333,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: ["humus"],
			elevation: [0, 16],
			moisture: [.55, 1],
			canopy: [.5, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng."
		}
	},
	nature_vine_tree: {
		name: "Cây dây leo",
		group: "Cây thân gỗ",
		hits: 5,
		drops: [
			{
				id: "vine",
				min: 2,
				max: 4
			},
			{
				id: "broad_leaf",
				min: 1,
				max: 2
			},
			{
				id: "wood",
				min: 2,
				max: 4
			}
		],
		extent: 6,
		tree: !0,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"alluvium"
			],
			elevation: [0, 7],
			moisture: [.5, 1],
			canopy: [0, 1],
			temperature: [.55, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Vùng rừng ấm, đất ẩm; không mọc ở đỉnh núi lạnh."
		}
	},
	nature_grass: {
		name: "Cỏ sợi",
		group: "Cỏ & cây thấp",
		hits: 1,
		drops: [
			{
				id: "fiber",
				min: 1,
				max: 3
			},
			{
				id: "grass_seed",
				min: 1,
				max: 2
			},
			{
				id: "wheat_seed",
				min: 1,
				max: 2,
				chance: .35
			}
		],
		extent: .9806451612903225,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"alluvium",
				"humus"
			],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, .8],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Đất có dinh dưỡng, đủ ánh sáng, không trên đá trơ hoặc lòng sông."
		}
	},
	nature_reed: {
		name: "Sậy",
		group: "Cỏ & cây thấp",
		hits: 1,
		drops: [{
			id: "reed_stem",
			min: 1,
			max: 3
		}, {
			id: "reed_fluff",
			min: 1,
			max: 2
		}],
		extent: 1.5,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["marsh", "alluvium"],
			elevation: [0, 3],
			moisture: [.7, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [0, 5],
			maxSlope: .6,
			enabled: !0,
			note: "Bãi bồi thấp, mép bùn sát nước.",
			biomes: ["wetland"]
		}
	},
	nature_cattail: {
		name: "Cỏ nến",
		group: "Cỏ & cây thấp",
		hits: 1,
		drops: [{
			id: "cattail_root",
			min: 1,
			max: 3
		}, {
			id: "cattail_leaf",
			min: 1,
			max: 2
		}],
		extent: 1.5,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["marsh", "alluvium"],
			elevation: [0, 3],
			moisture: [.7, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [0, 5],
			maxSlope: .6,
			enabled: !0,
			note: "Bãi bồi thấp, mép bùn sát nước.",
			biomes: ["coast"]
		}
	},
	nature_flax: {
		name: "Lanh rừng",
		group: "Cỏ & cây thấp",
		hits: 1,
		drops: [{
			id: "flax_stem",
			min: 1,
			max: 3
		}, {
			id: "flax_seed",
			min: 1,
			max: 2
		}],
		extent: .95,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["loam", "alluvium"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, .65],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm.",
			biomes: ["dry"]
		}
	},
	nature_hemp: {
		name: "Gai sợi",
		group: "Cỏ & cây thấp",
		hits: 1,
		drops: [{
			id: "ramie_stem",
			min: 1,
			max: 3
		}, {
			id: "ramie_leaf",
			min: 1,
			max: 2
		}],
		extent: .95,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"alluvium",
				"humus"
			],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, .8],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Đất có dinh dưỡng, đủ ánh sáng, không trên đá trơ hoặc lòng sông."
		}
	},
	nature_fern: {
		name: "Dương xỉ",
		group: "Cỏ & cây thấp",
		hits: 1,
		drops: [{
			id: "fern_frond",
			min: 1,
			max: 3
		}, {
			id: "fern_spore",
			min: 1,
			max: 2
		}],
		extent: .9871335504885994,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["humus"],
			elevation: [0, 16],
			moisture: [.55, 1],
			canopy: [.5, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng."
		}
	},
	nature_moss: {
		name: "Rêu đệm",
		group: "Cỏ & cây thấp",
		hits: 1,
		drops: [{
			id: "moss",
			min: 1,
			max: 3
		}, {
			id: "humus",
			min: 1,
			max: 2
		}],
		extent: 1.1301115241635689,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: [
				"humus",
				"rocky",
				"alluvium"
			],
			elevation: [0, 16],
			moisture: [.6, 1],
			canopy: [.45, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Đá/đất ẩm dưới bóng tán cây."
		}
	},
	nature_water_grass: {
		name: "Rong suối",
		group: "Cỏ & cây thấp",
		hits: 1,
		drops: [{
			id: "algae",
			min: 1,
			max: 3
		}, {
			id: "aquatic_fiber",
			min: 1,
			max: 2
		}],
		extent: .95,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["shallow_water"],
			elevation: [-1, 0],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-2, 0],
			maxSlope: .6,
			enabled: !0,
			note: "Chỉ ô nước nông sát bờ; không mọc trên đất khô hoặc nước sâu."
		}
	},
	nature_berry: {
		name: "Bụi quả mọng",
		group: "Bụi & dây leo",
		hits: 1,
		drops: [{
			id: "berry",
			min: 1,
			max: 3
		}, {
			id: "berry_seed",
			min: 1,
			max: 2
		}],
		extent: .9682108626198084,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["loam", "alluvium"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, .65],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm."
		}
	},
	nature_rose: {
		name: "Tầm xuân",
		group: "Bụi & dây leo",
		hits: 1,
		drops: [{
			id: "rosehip",
			min: 1,
			max: 3
		}, {
			id: "thorn",
			min: 1,
			max: 2
		}],
		extent: .95,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["loam", "alluvium"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, .65],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm."
		}
	},
	nature_rattan: {
		name: "Mây rừng",
		group: "Bụi & dây leo",
		hits: 1,
		drops: [{
			id: "rattan",
			min: 1,
			max: 3
		}, {
			id: "rattan_skin",
			min: 1,
			max: 2
		}],
		extent: .95,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"alluvium"
			],
			elevation: [0, 7],
			moisture: [.5, 1],
			canopy: [0, 1],
			temperature: [.55, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Vùng rừng ấm, đất ẩm; không mọc ở đỉnh núi lạnh."
		}
	},
	nature_cotton: {
		name: "Bông dại",
		group: "Bụi & dây leo",
		hits: 1,
		drops: [{
			id: "cotton",
			min: 1,
			max: 3
		}, {
			id: "cotton_seed",
			min: 1,
			max: 2
		}],
		extent: .95,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["loam", "alluvium"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, .65],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Bìa rừng và khoảng trống có ánh sáng; không ở rừng quá rậm.",
			biomes: ["dry"]
		}
	},
	nature_mint: {
		name: "Bạc hà rừng",
		group: "Bụi & dây leo",
		hits: 1,
		drops: [{
			id: "mint_leaf",
			min: 1,
			max: 3
		}, {
			id: "mint_seed",
			min: 1,
			max: 2
		}],
		extent: .95,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["alluvium", "loam"],
			elevation: [0, 16],
			moisture: [.6, 1],
			canopy: [0, .65],
			temperature: [0, 1],
			bank: [0, 12],
			maxSlope: .6,
			enabled: !0,
			note: "Bờ nước ẩm có ánh sáng."
		}
	},
	nature_cap_mushroom: {
		name: "Nấm mũ nâu",
		group: "Nấm",
		hits: 1,
		drops: [{
			id: "food",
			min: 1,
			max: 3
		}, {
			id: "mushroom_spore",
			min: 1,
			max: 2
		}],
		extent: .65,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["humus"],
			elevation: [0, 16],
			moisture: [.55, 1],
			canopy: [.5, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng."
		}
	},
	nature_oyster_mushroom: {
		name: "Nấm sò rừng",
		group: "Nấm",
		hits: 1,
		drops: [{
			id: "oyster",
			min: 1,
			max: 3
		}, {
			id: "oyster_spawn",
			min: 1,
			max: 2
		}],
		extent: .6709677419354839,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["humus"],
			elevation: [0, 16],
			moisture: [.55, 1],
			canopy: [.5, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng."
		}
	},
	nature_glow_mushroom: {
		name: "Nấm đom đóm",
		group: "Nấm",
		hits: 1,
		drops: [{
			id: "glow_cap",
			min: 1,
			max: 3
		}, {
			id: "glow_spore",
			min: 1,
			max: 2
		}],
		extent: .65,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["cave"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !1,
			note: "Chỉ sinh trong hang bởi hệ thống hang riêng; không sinh trên thảm cỏ ngoài trời."
		}
	},
	nature_shelf_fungus: {
		name: "Nấm tai gỗ",
		group: "Nấm",
		hits: 1,
		drops: [{
			id: "shelf_fungus",
			min: 1,
			max: 3
		}, {
			id: "fungal_fiber",
			min: 1,
			max: 2
		}],
		extent: .65,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: ["humus"],
			elevation: [0, 16],
			moisture: [.55, 1],
			canopy: [.5, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Nền mùn dưới tán rừng ẩm; gỗ mục được biểu diễn bằng lớp sinh cảnh, chưa mô phỏng cây chủ riêng."
		}
	},
	nature_boulder: {
		name: "Đá cuội lớn",
		group: "Khoáng sản",
		hits: 5,
		drops: [{
			id: "stone",
			min: 2,
			max: 4
		}, {
			id: "gravel",
			min: 1,
			max: 2
		}],
		extent: 1.7,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["rocky", "gravel"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Đất đá, sườn đồi hoặc bãi cuội, tránh đất mùn và bùn."
		}
	},
	nature_flint: {
		name: "Đá lửa",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "flint",
				min: 2,
				max: 4
			},
			{
				id: "flint_core",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 1.2229299363057324,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["limestone"],
			elevation: [2, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Chỉ vùng nền đá vôi.",
			biomes: ["highland"]
		}
	},
	nature_quartz: {
		name: "Thạch anh",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "quartz",
				min: 2,
				max: 4
			},
			{
				id: "quartz_sand",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			},
			{
				id: "crystal_geode",
				min: 1,
				max: 1,
				chance: .15
			}
		],
		extent: 1.4,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["granite"],
			elevation: [2, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ."
		}
	},
	nature_iron: {
		name: "Mạch sắt",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "ore",
				min: 2,
				max: 4
			},
			{
				id: "iron_sand",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 1.3594771241830066,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["granite"],
			elevation: [2, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ."
		}
	},
	nature_copper: {
		name: "Mạch đồng",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "copper_ore",
				min: 2,
				max: 4
			},
			{
				id: "malachite",
				min: 1,
				max: 2,
				chance: .12
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 1.2,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["granite"],
			elevation: [2, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ."
		}
	},
	nature_tin: {
		name: "Mạch thiếc",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "tin_ore",
				min: 2,
				max: 4
			},
			{
				id: "heavy_sand",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 1.1,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["granite"],
			elevation: [2, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ."
		}
	},
	nature_coal: {
		name: "Vỉa than",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "coal",
				min: 2,
				max: 4
			},
			{
				id: "coal_dust",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 1.2,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["cave"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !1,
			note: "Chỉ sinh trong hang bởi hệ thống hang riêng; không sinh trên thảm cỏ ngoài trời."
		}
	},
	nature_clay_bank: {
		name: "Bờ đất sét",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "clay",
				min: 2,
				max: 4
			},
			{
				id: "ochre",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: .5641025641025641,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["alluvium", "marsh"],
			elevation: [0, 3],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [0, 8],
			maxSlope: .6,
			enabled: !0,
			note: "Bờ bồi tụ ẩm thấp, không ở đỉnh núi.",
			biomes: ["coast"]
		}
	},
	nature_sand_bank: {
		name: "Bãi cát",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "sand",
				min: 2,
				max: 4
			},
			{
				id: "fine_grit",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: .6213592233009708,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["sand"],
			elevation: [0, 3],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [0, 6],
			maxSlope: .6,
			enabled: !0,
			note: "Bãi cát bồi ven sông, không sinh như mỏ trên đồi.",
			biomes: ["coast"]
		}
	},
	nature_limestone: {
		name: "Đá vôi",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "limestone",
				min: 2,
				max: 4
			},
			{
				id: "chalk",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 2.035335689045936,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["limestone"],
			elevation: [2, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Chỉ vùng nền đá vôi.",
			biomes: ["highland"]
		}
	},
	nature_granite: {
		name: "Đá hoa cương",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "granite",
				min: 2,
				max: 4
			},
			{
				id: "mica",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 2.1607717041800645,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["granite"],
			elevation: [2, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Chỉ vùng đá hoa cương lộ thiên; quặng đi cùng đá chủ, không rải trong thảm cỏ.",
			biomes: ["highland"]
		}
	},
	nature_salt: {
		name: "Mỏ muối lộ thiên",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "rock_salt",
				min: 2,
				max: 4
			},
			{
				id: "salt_clay",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 1.2,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: [
				"loam",
				"rocky",
				"gravel",
				"sand"
			],
			elevation: [0, 5.5],
			moisture: [0, .55],
			canopy: [0, 1],
			temperature: [.57, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !0,
			note: "Lớp muối kết tinh ở nền khô bốc hơi; chỉ sinh trong thảo nguyên khô. Mạch muối dưới hang được sinh bởi hệ thống hang riêng.",
			biomes: ["dry"]
		}
	},
	nature_sulfur: {
		name: "Mạch lưu huỳnh",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "sulfur",
				min: 2,
				max: 4
			},
			{
				id: "volcanic_ash",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 1.2,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["volcanic"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !1,
			note: "Cần vùng địa chất núi lửa thực. Tạm không sinh ở rừng thường."
		}
	},
	nature_peat: {
		name: "Bãi than bùn",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "peat",
				min: 2,
				max: 4
			},
			{
				id: "bog_wood",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: .4,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["marsh"],
			elevation: [0, 2],
			moisture: [.8, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [0, 10],
			maxSlope: .6,
			enabled: !0,
			note: "Đất ngập ẩm vùng thấp; không trên đá.",
			biomes: ["wetland"]
		}
	},
	nature_obsidian: {
		name: "Đá núi lửa",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "obsidian",
				min: 2,
				max: 4
			},
			{
				id: "pumice",
				min: 1,
				max: 2
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 1.234726688102894,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["volcanic"],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .6,
			enabled: !1,
			note: "Cần vùng địa chất núi lửa thực. Tạm không sinh ở rừng thường."
		}
	},
	nature_ice: {
		name: "Mỏ băng tự nhiên",
		group: "Khoáng sản",
		hits: 5,
		drops: [{
			id: "ice_shard",
			min: 2,
			max: 4
		}],
		extent: 2,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: [
				"loam",
				"humus",
				"rocky",
				"granite",
				"gravel",
				"alluvium"
			],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, .3],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Tài nguyên vùng lạnh; không mọc tại rừng ấm hoặc dưới nước.",
			biomes: ["taiga"]
		}
	},
	nature_snow_berry: {
		name: "Bụi quả tuyết",
		group: "Cây bụi",
		hits: 5,
		drops: [{
			id: "snow_berry",
			min: 3,
			max: 6
		}],
		extent: 1.8,
		tree: !1,
		mineral: !1,
		ecology: {
			soils: [
				"loam",
				"humus",
				"rocky",
				"granite",
				"gravel",
				"alluvium"
			],
			elevation: [0, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, .3],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !0,
			note: "Tài nguyên vùng lạnh; không mọc tại rừng ấm hoặc dưới nước.",
			biomes: ["taiga"]
		}
	},
	nature_crystal_geode: {
		name: "Mạch tinh hốc",
		group: "Khoáng sản",
		hits: 5,
		drops: [
			{
				id: "crystal_geode",
				min: 1,
				max: 2
			},
			{
				id: "quartz",
				min: 2,
				max: 3
			},
			{
				id: "stone",
				min: 1,
				max: 2
			}
		],
		extent: 2,
		tree: !1,
		mineral: !0,
		ecology: {
			soils: ["granite"],
			elevation: [2, 16],
			moisture: [0, 1],
			canopy: [0, 1],
			temperature: [0, 1],
			bank: [-999, 99999],
			maxSlope: .85,
			enabled: !1,
			note: "Mạch tinh thể sâu trong hang; không rải trên đồng cỏ."
		}
	}
}, jd = {
	wood: "Khúc gỗ",
	pine_resin: "Nhựa thông",
	oak_bark: "Vỏ sồi",
	acorn: "Hạt sồi",
	birch_bark: "Vỏ bạch dương",
	birch_twig: "Cành bạch dương",
	bamboo_pole: "Thân tre",
	bamboo_shoot: "Măng rừng",
	palm_leaf: "Lá cọ",
	palm_fiber: "Xơ cọ",
	latex: "Mủ cây",
	rubber_seed: "Hạt cây mủ",
	willow_rod: "Cành liễu",
	willow_bark: "Vỏ liễu",
	maple_sap: "Nhựa phong",
	maple_seed: "Hạt phong",
	cedar_wood: "Gỗ tuyết tùng",
	cedar_bark: "Vỏ tuyết tùng",
	elm_wood: "Gỗ du",
	elm_bast: "Xơ vỏ du",
	wild_apple: "Táo rừng",
	apple_seed: "Hạt táo",
	chestnut: "Hạt dẻ",
	chestnut_husk: "Vỏ quả dẻ",
	branch: "Cành khô",
	dry_bark: "Vỏ cây khô",
	rotten_wood: "Gỗ mục",
	wood_grub: "Ấu trùng gỗ",
	vine: "Dây leo",
	broad_leaf: "Lá rừng bản rộng",
	fiber: "Sợi thực vật",
	grass_seed: "Hạt cỏ",
	reed_stem: "Thân sậy",
	reed_fluff: "Bông sậy",
	cattail_root: "Củ cỏ nến",
	cattail_leaf: "Lá cỏ nến",
	flax_stem: "Thân lanh",
	flax_seed: "Hạt lanh",
	ramie_stem: "Thân gai",
	ramie_leaf: "Lá gai",
	fern_frond: "Lá dương xỉ",
	fern_spore: "Bào tử dương xỉ",
	moss: "Rêu tươi",
	humus: "Mùn rừng",
	algae: "Rong tươi",
	aquatic_fiber: "Sợi rong",
	berry: "Quả mọng tím",
	berry_seed: "Hạt quả mọng",
	rosehip: "Quả tầm xuân",
	thorn: "Gai cứng",
	rattan: "Song mây",
	rattan_skin: "Vỏ mây",
	cotton: "Bông thô",
	cotton_seed: "Hạt bông",
	mint_leaf: "Lá bạc hà",
	mint_seed: "Hạt bạc hà",
	food: "Nấm mũ nâu",
	mushroom_spore: "Bào tử nấm nâu",
	oyster: "Nấm sò",
	oyster_spawn: "Tơ nấm sò",
	glow_cap: "Mũ nấm phát sáng",
	glow_spore: "Bào tử phát sáng",
	shelf_fungus: "Tai nấm gỗ",
	fungal_fiber: "Sợi nấm",
	stone: "Đá vụn",
	gravel: "Sỏi",
	flint: "Mảnh đá lửa",
	flint_core: "Lõi đá lửa",
	quartz: "Tinh thể thạch anh",
	quartz_sand: "Cát thạch anh",
	ore: "Quặng sắt",
	iron_sand: "Cát sắt",
	copper_ore: "Quặng đồng",
	malachite: "Đá khổng tước",
	tin_ore: "Quặng thiếc",
	heavy_sand: "Cát khoáng nặng",
	coal: "Than đá",
	coal_dust: "Bụi than",
	clay: "Đất sét",
	ochre: "Đất son",
	sand: "Cát sông",
	fine_grit: "Hạt mài",
	limestone: "Đá vôi thô",
	chalk: "Phấn đá",
	granite: "Khối granite",
	mica: "Vảy mica",
	rock_salt: "Muối mỏ",
	salt_clay: "Đất nhiễm muối",
	sulfur: "Lưu huỳnh thô",
	volcanic_ash: "Tro khoáng",
	peat: "Than bùn ướt",
	bog_wood: "Gỗ ngâm bùn",
	obsidian: "Mảnh obsidian",
	pumice: "Đá bọt",
	spring_water: "Nước nguồn thô",
	wet_sediment: "Trầm tích ướt",
	rain_water: "Nước mưa thô",
	leaf_litter: "Lá mục",
	stream_water: "Nước suối thô",
	river_shell: "Vỏ nhuyễn thể suối",
	ice_shard: "Mảnh băng",
	snow_berry: "Quả tuyết",
	crystal_geode: "Tinh hốc thô",
	wheat_seed: "Hạt lúa mì",
	wheat_grain: "Bó lúa mì",
	lam_crystal_shard: "Vụn Lam Tinh",
	lam_crystal: "Lam Tinh",
	lam_sap: "Nhựa Lam",
	black_sap: "Nhựa Đen",
	blue_bell: "Hoa Lam Tinh",
	moon_lotus: "Sen Trăng",
	rot_mushroom: "Nấm Mục",
	ancient_wood: "Gỗ Cổ",
	spirit_water: "Nước Thác Linh",
	honey: "Mật Ong Rừng",
	beeswax: "Sáp Ong",
	garden_soil: "Đất trồng",
	rich_compost: "Phân bón giàu đạm",
	carrot_seed: "Hạt cà rốt rừng",
	carrot: "Cà rốt rừng",
	mushroom_spawn: "Phôi nấm gỗ mục",
	moon_stone: "Đá Ánh Trăng",
	moon_blossom: "Hoa Ánh Trăng",
	white_pear: "Lê Trắng",
	moon_grass_fiber: "Sợi Cỏ Nguyệt",
	moon_willow_sap: "Nhựa Liễu Nguyệt",
	silver_lotus_petal: "Cánh Sen Bạc",
	moon_relic_dust: "Bụi Ấn Nguyệt"
};
function Md(e) {
	return Object.hasOwn(Ad, e) ? Ad[e] : void 0;
}
// src/openworld/forest-ecology.ts
var Nd = class {
	climate;
	humidity;
	cover;
	geology;
	constructor(e) {
		this.climate = new Od(e), this.humidity = new t(e ^ 20081), this.cover = new t(e ^ 3516191), this.geology = new t(e ^ 7787081);
	}
	canopyAt(e, t) {
		return n(.3, .67, .5 + this.cover.fbm(e * .018 + 13.7, t * .018 - 9.3, 3) * .7);
	}
	sample(e, t, r, i, a, o, s) {
		o = Math.min(99999, o);
		let c = 1 - n(2, 22, Math.max(0, o)), l = s ?? this.climate.sample(e, t, r), u = l.wet, d = Math.min(1, Math.max(0, u * .65 + c * .55 - r * .012)), f = this.canopyAt(e, t), p = l.temp, m = .5 + this.geology.fbm(e * .03 - 7.9, t * .03 + 19.2, 3) * .7, h = "loam";
		return r < a ? h = a - r <= 1 ? "shallow_water" : "deep_water" : o < 6 && r < 3 ? h = d > .82 ? "marsh" : m > .48 ? "sand" : "alluvium" : r > 2 && (m > .57 || i > .6) ? h = this.geology.sample(e * .007 + 48, t * .007) > 0 ? "granite" : "limestone" : m > .55 ? h = o < 12 ? "gravel" : "rocky" : f > .5 && d > .55 && (h = "humus"), s && l.blend.wetland > .5 && r >= a && i < .3 && (h = "marsh", d = Math.max(d, .85 * l.blend.wetland)), {
			biome: l.id,
			soil: h,
			elevation: r,
			moisture: d,
			canopy: f,
			temperature: p,
			bank: o,
			slope: i
		};
	}
};
function Pd(e, t) {
	let n = Md(e);
	if (!n) return !0;
	if (t.biome === "taiga" && !n.mineral && ![
		"nature_pine",
		"nature_cedar",
		"nature_snow_berry",
		"nature_ice",
		"nature_moss",
		"nature_deadwood",
		"nature_fallen_log"
	].includes(e) || ["nature_palm", "nature_rubber"].includes(e) && t.temperature < .7) return !1;
	let r = {
		nature_cedar: ["taiga", "highland"],
		nature_snow_berry: ["taiga"],
		nature_ice: ["taiga", "highland"],
		nature_cotton: ["dry"],
		nature_salt: ["dry", "coast"],
		nature_palm: ["dry", "coast"],
		nature_peat: ["wetland"],
		nature_willow: ["wetland", "coast"],
		nature_reed: ["wetland", "coast"],
		nature_granite: ["highland"],
		nature_flint: ["highland", "temperate"],
		nature_obsidian: ["highland"]
	};
	if (t.biome && r[e] && !r[e].includes(t.biome) || e === "nature_palm" && t.bank > 20) return !1;
	let i = n.ecology, a = i.biomes;
	if (t.biome && a && !a.includes(t.biome)) return !1;
	let o = (e, t) => e >= t[0] && e <= t[1];
	return i.enabled && i.soils.includes(t.soil) && t.slope <= i.maxSlope && o(t.elevation, i.elevation) && o(t.moisture, i.moisture) && o(t.canopy, i.canopy) && o(t.temperature, i.temperature) && o(t.bank, i.bank);
}
// src/openworld/water.ts
var Fd = .95;
function Id(e, t) {
	return Math.max(0, t - e);
}
function Ld(e, t, n, r = 0) {
	let i = Math.max(0, 1 - e / Math.max(.05, t));
	return n === "river" ? .32 + i ** 1.3 * (1.8 + Math.max(-.4, Math.min(.4, r))) : .25 + i * .48;
}
function Rd(e, t) {
	return t <= .95 || t <= e;
}
function zd(e) {
	return 1 - Math.exp(-Math.max(0, e) * .55);
}
// src/openworld/terrain.ts
var Bd = class e {
	roads = new kt(this);
	preset;
	seed;
	towns;
	noise;
	climate;
	hydrology;
	fallsLinks;
	ecology;
	surface;
	levelCache = new tt(4e4);
	eligibilityCache = new tt(1024);
	naturalCache = new tt(4e4);
	rampCache = new tt(4e4);
	stairCache = new tt(4e4);
	foundations;
	foundationCells = /* @__PURE__ */ new Map();
	preservedFoundationSet;
	constructor(n, r, i = []) {
		this.foundations = i, this.preservedFoundationSet = new Set(i), this.preset = n, this.seed = r, this.towns = new Lt(r, (e) => this.townEligible(e), n.generationVersion !== 2, n.preservedTowns ?? []), this.climate = new Od(r), this.hydrology = new Cd(r), n.chapterOne && (this.fallsLinks = new dt(this.hydrology)), this.noise = new t(r), this.ecology = new Nd(r), this.surface = new kd(r);
		let a = n.chapterOne ? Ve(new e({
			...n,
			chapterOne: !1
		}, r)) : [];
		for (let e of [...a, ...i]) {
			let t = e.radius + (e.blend ?? 5);
			for (let n = Math.floor((e.x - t) / 64); n <= Math.floor((e.x + t) / 64); n++) for (let r = Math.floor((e.z - t) / 64); r <= Math.floor((e.z + t) / 64); r++) {
				let t = n + "," + r, i = this.foundationCells.get(t) ?? [];
				i.push(e), this.foundationCells.set(t, i);
			}
		}
	}
	nearbyFoundations(e, t) {
		return this.foundationCells.get(Math.floor(e / 64) + "," + Math.floor(t / 64)) ?? [];
	}
	evictCache(e) {
		let t = 0;
		for (let n of e.keys()) if (e.delete(n), ++t >= 2e3) break;
	}
	vegetationAt(e, t) {
		return this.ecology.canopyAt(e, t);
	}
	habitatAt(e, t) {
		let n = this.watercourseAt(e, t), r = this.groundHeightAt(e, t);
		return this.ecology.sample(e, t, r, this.slopeAt(e, t), this.waterLevelAt(e, t), n.distance - n.width, this.preset.chapterOne ? this.biomeAt(e, t, r) : void 0);
	}
	surfaceAt(e, t, r = this.heightAt(e, t)) {
		let i = this.watercourseAt(e, t), a = { ...this.surface.sample(e, t, r, this.preset.waterLevel, i.distance - i.width) }, o = r > this.preset.waterLevel + .1 ? this.towns.near(e, t) : null;
		return o && this.townEligible(o) && (a.humus = Math.max(a.humus, 1 - n(18, 34, Math.hypot(e - o.x, t - o.z)))), r >= this.preset.waterLevel - 1 && this.roads.at(e, t) ? {
			...a,
			texture: "shore",
			shore: .85,
			rock: 0,
			humus: 0
		} : a;
	}
	biomeAt(e, t, r = this.heightAt(e, t)) {
		let i = this.climate.sample(e, t, r);
		if (!this.preset.chapterOne) return i;
		let a, o = 0;
		for (let r of Re(e, t)) {
			if (!r.biome || !r.biomeRadius) continue;
			let i = 1 - n(r.biomeRadius * .7, r.biomeRadius, Math.hypot(e - r.x, t - r.z));
			i > o && (o = i, a = r);
		}
		if (a?.biome && o > 0) {
			for (let e of Object.keys(i.blend)) i.blend[e] *= 1 - o;
			i.blend[a.biome] += o, i.weights = { ...i.blend }, i.id = Object.keys(i.blend).reduce((e, t) => i.blend[t] > i.blend[e] ? t : e);
			let e = {
				temperate: [.62, .55],
				wetland: [.6, .9],
				highland: [.35, .5],
				taiga: [.15, .6],
				dry: [.85, .2],
				coast: [.6, .7]
			}[a.biome];
			i.temp = H.lerp(i.temp, e[0], o), i.wet = H.lerp(i.wet, e[1], o);
		}
		return i;
	}
	storyVegetationAt(e, t) {
		return this.preset.chapterOne ? ze(e, t) : 1;
	}
	waterLevelModifier;
	waterLevelAt(e, t) {
		let n = this.preset.waterLevel;
		return (this.preset.chapterOne ? me(e, t, n, this.preset.stepHeight) : void 0) ?? this.waterLevelModifier?.(e, t, n) ?? n;
	}
	waterDepthAt(e, t) {
		return Id(this.heightAt(e, t), this.waterLevelAt(e, t));
	}
	watercourseAt(e, t) {
		if (this.preset.generationVersion === 2) {
			if (Math.hypot(e, t) < 80) return {
				distance: 1e6,
				width: 0,
				kind: "river"
			};
			let n = this.hydrology.sample(e, t), r = this.preset.chapterOne ? fe(e) : void 0, i = r ? {
				distance: Math.abs(t - r.z),
				width: r.halfWidth,
				kind: "stream"
			} : null;
			for (let r of [
				this.preset.chapterOne ? Ee(e, t) : null,
				this.fallsLinks?.sample(e, t),
				i
			]) r && r.width > 0 && r.distance - r.width < n.distance - n.width && (n = r);
			return n;
		}
		let r = 38 + Math.sin(t * .018 + .5) * 10 + this.noise.sample(t * .012, 1.7) * 6, i = {
			distance: Math.abs(e - r),
			width: 4.5 + Math.sin(t * .013) * .8,
			kind: "river"
		};
		if (e < r + 2 && e > -150) for (let r of [-1, 1]) {
			let a = r * 54 + Math.sin(e * .025 + r) * 8, o = Math.abs(t - a), s = 1.8 * n(-150, -115, e);
			s > 0 && o - s < i.distance - i.width && (i = {
				distance: o,
				width: s,
				kind: "stream"
			});
		}
		let a = this.hydrology.sample(e, t);
		return a.width > 0 && a.distance - a.width < i.distance - i.width && (i = a), i;
	}
	townEligible(e) {
		if (Number.isFinite(e.y)) return !0;
		if (this.preset.chapterOne && e.id !== "town:origin" && Be(e.x, e.z)) return !1;
		if (this.preset.generationVersion !== 2) {
			let t = this.watercourseAt(e.x, e.z);
			return this.naturalHeight(e.x, e.z) > this.preset.waterLevel + .8 && t.distance > t.width + e.radius + 8;
		}
		let t = e.x + "," + e.z + "," + e.radius, n = this.eligibilityCache.get(t);
		if (n !== void 0) return n;
		let r = this.watercourseAt(e.x, e.z), i = this.naturalHeight(e.x, e.z), a = i > this.preset.waterLevel + .8 && r.distance > r.width + 14 && (e.id === "town:origin" || Array.from({ length: 8 }, (t, n) => {
			let r = n * Math.PI / 4;
			return Math.abs(this.naturalHeight(e.x + Math.cos(r) * e.radius, e.z + Math.sin(r) * e.radius) - i);
		}).every((e) => e <= 2.6));
		return this.eligibilityCache.set(t, a), a;
	}
	rawHeight(e, t) {
		let r = this.naturalHeight(e, t);
		if (this.preset.chapterOne) {
			let i = ct(e, t);
			if (i > 0) {
				let a = this.preset.stepHeight, o = Math.round(Math.max(this.naturalHeight(-80, 0), this.preset.waterLevel + 1.6) / a) * a, s = st(e, t, o, a) ?? H.lerp(r, o, i);
				for (let r of this.nearbyFoundations(e, t)) if (this.preservedFoundationSet.has(r)) {
					let i = Math.hypot(e - r.x, t - r.z), a = r.blend ?? 5;
					i < r.radius + a && (s = H.lerp(r.y, s, n(r.radius, r.radius + a, i)));
				}
				return s;
			}
		}
		if (!this.preset.forestLandscape || this.preset.generationVersion === 2 && Math.hypot(e, t) < 45) return r;
		let i = this.towns.near(e, t);
		if (!i || !this.townEligible(i) || this.nearbyFoundations(e, t).some((n) => Math.hypot(n.x - e, n.z - t) < n.radius + 5)) return r;
		let a = i.y ?? this.naturalHeight(i.x, i.z), o = Math.hypot(e - i.x, t - i.z), s = H.lerp(a, r, n(i.radius, i.radius + 10, o));
		return this.preset.generationVersion === 2 ? H.lerp(r, s, n(45, 60, Math.hypot(e, t))) : s;
	}
	naturalHeight(e, t) {
		let n = e + "," + t, r = this.naturalCache.get(n);
		if (r !== void 0) return r;
		let i = this.computeNaturalHeight(e, t);
		return this.naturalCache.set(n, i), i;
	}
	computeNaturalHeight(e, t) {
		let r = this.preset;
		if (r.forestLandscape) {
			let i = Math.hypot(e, t), a = n(22, 65, i), o;
			if (r.generationVersion === 2) o = H.lerp(r.spawnHeight, Mt(this.noise, e, t, r.stepHeight), n(45, 100, i));
			else {
				let i = e + this.noise.sample(e * .006 + 51, t * .006) * 23, s = t + this.noise.sample(e * .006, t * .006 - 39) * 23, c = this.noise.fbm(i * .005 + 31, s * .005 - 17, 3) * .5 + .5, l = n(.3, .57, c) * 3, u = n(.52, .76, c) * 9 + l + this.noise.ridge(i * .012, s * .012, 3) * 1.8, d = this.noise.fbm(e * .035, t * .035, 3) * 1.1;
				o = H.lerp(r.spawnHeight, .6 + u + d, a);
			}
			let s = this.watercourseAt(e, t), c = n(s.width, s.width + 9, s.distance);
			if (i > 24) {
				let i = Ld(s.distance, s.width, s.kind, this.noise.sample(e * .025, t * .025) * .4);
				if (r.generationVersion === 2) {
					let r = n(.12, .28, this.noise.sample(e * .018 + 83, t * .018 - 57));
					i = H.lerp(i, .35, r);
				}
				o = H.lerp(r.waterLevel - i, o, c);
			}
			for (let r of this.nearbyFoundations(e, t)) {
				let i = Math.hypot(e - r.x, t - r.z), a = r.blend ?? 5;
				i < r.radius + a && (o = H.lerp(r.y, o, n(r.radius, r.radius + a, i)));
			}
			return o;
		}
		let i = e * r.noiseScale, a = t * r.noiseScale, o = this.noise.fbm(i, a, r.octaves, 2.05, .5), s = this.noise.ridge(i * .85, a * .85, 3), c = ((o * .5 + .5) * (1 - r.ridgeWeight) + s * r.ridgeWeight - .42) * r.maxHeight, l = Math.hypot(e, t), u = 1 - n(r.spawnFlatRadius * .55, r.spawnFlatRadius * 1.2, l);
		if (c = H.lerp(c, r.spawnHeight, u), r.hasRiver) {
			let n = 20 + Math.sin(t * .08 + .5) * 6.5 + this.noise.sample(t * .04, 1.7) * 4;
			if (Math.abs(e - n) < 3.6 && l > r.spawnFlatRadius * .7) return r.waterLevel - .65;
		}
		return c;
	}
	worldToGrid(e, t) {
		let n = this.preset.tileSize, r = e / n, i = t / n, a = Math.floor(r), o = Math.floor(i);
		return {
			gx: a,
			gz: o,
			fx: r - a,
			fz: i - o
		};
	}
	levelAtGrid(e, t) {
		let n = `${e},${t}`, r = this.levelCache.get(n);
		if (r !== void 0) return r;
		let i = this.preset.tileSize, a = (e + .5) * i, o = (t + .5) * i, { waterLevel: s, stepHeight: c } = this.preset, l = Math.round(this.rawHeight(a, o) / c), u = this.preset.chapterOne ? ve(a, o, l, s, c) ?? l : l;
		return this.fallsLinks && (u = this.fallsLinks.terrainLevel(a, o, u, s, c)), this.levelCache.set(n, u), u;
	}
	stairAtGrid(e, t) {
		let n = (e + .5) * this.preset.tileSize, r = (t + .5) * this.preset.tileSize;
		if (Math.hypot(n, r) > this.preset.spawnFlatRadius * 1.2) return null;
		let i = `${e},${t}`;
		if (this.stairCache.has(i)) return this.stairCache.get(i);
		let a = this.preset.stepHeight, o = this.levelAtGrid(e, t);
		if (o * a < this.preset.waterLevel + .05) return this.stairCache.set(i, null), null;
		let s = (e + .5) * this.preset.tileSize, c = (t + .5) * this.preset.tileSize;
		if (Math.hypot(s, c) < this.preset.spawnFlatRadius * .65 || Math.abs(Math.sin(e * 12.9898 + t * 78.233 + this.seed) * 43758.5453) % 1 > .18) return this.stairCache.set(i, null), null;
		for (let n of [
			{
				dx: 1,
				dz: 0,
				dir: "px"
			},
			{
				dx: -1,
				dz: 0,
				dir: "nx"
			},
			{
				dx: 0,
				dz: 1,
				dir: "pz"
			},
			{
				dx: 0,
				dz: -1,
				dir: "nz"
			}
		]) {
			let r = this.levelAtGrid(e + n.dx, t + n.dz), s = this.levelAtGrid(e - n.dx, t - n.dz);
			if (r === o + 1 && s === o) {
				let s = {
					gx: e,
					gz: t,
					dir: n.dir,
					baseY: o * a,
					topY: r * a
				};
				return this.stairCache.size > 4e4 && this.evictCache(this.stairCache), this.stairCache.set(i, s), s;
			}
		}
		return this.stairCache.set(i, null), null;
	}
	naturalRampAtGrid(e, t) {
		if (this.preset.chapterOne) {
			let n = _e(e, t, this.preset.tileSize, this.preset.waterLevel, this.preset.stepHeight);
			if (n) return n;
		}
		if (!this.preset.forestLandscape || this.preset.generationVersion !== 2) return null;
		let n = e + "," + t;
		if (this.rampCache.has(n)) return this.rampCache.get(n);
		let r = this.preset.tileSize, i = (e + .5) * r, a = (t + .5) * r, o = this.levelAtGrid(e, t), s = this.preset.stepHeight;
		if (Math.hypot(i, a) < 60 || o * s <= this.preset.waterLevel + .1 || this.preset.chapterOne && pe(i, a, this.preset.waterLevel, s) !== void 0 || this.towns.near(i, a) || this.nearbyFoundations(i, a).some((e) => Math.hypot(i - e.x, a - e.z) < e.radius + 6)) return this.rampCache.set(n, null), null;
		for (let [c, l, u] of [
			[
				1,
				0,
				"px"
			],
			[
				-1,
				0,
				"nx"
			],
			[
				0,
				1,
				"pz"
			],
			[
				0,
				-1,
				"nz"
			]
		]) {
			if (this.levelAtGrid(e + c, t + l) !== o + 1 || this.levelAtGrid(e - c, t - l) !== o || this.levelAtGrid(e + 2 * c, t + 2 * l) !== o + 1 || [-1, 1].some((n) => this.levelAtGrid(e - l * n, t + c * n) !== o || this.levelAtGrid(e + c - l * n, t + l + c * n) !== o + 1) || Math.abs(this.naturalHeight(i + c * r, a + l * r) - this.naturalHeight(i, a)) > s) continue;
			let d = {
				gx: e,
				gz: t,
				dir: u,
				baseY: o * s,
				topY: (o + 1) * s
			};
			return this.rampCache.set(n, d), d;
		}
		return this.rampCache.set(n, null), null;
	}
	roadHeightAt(e, t) {
		let { gx: n, gz: r } = this.worldToGrid(e, t);
		return this.levelAtGrid(n, r) * this.preset.stepHeight;
	}
	platformHeightAt;
	heightAt(e, t) {
		let n = this.groundHeightAt(e, t);
		return this.platformHeightAt?.(e, t, n) ?? n;
	}
	groundHeightAt(e, t) {
		let { gx: n, gz: r, fx: i, fz: a } = this.worldToGrid(e, t), o = this.stairAtGrid(n, r) ?? this.naturalRampAtGrid(n, r);
		if (o) {
			let e = 0;
			return e = o.dir === "px" ? i : o.dir === "nx" ? 1 - i : o.dir === "pz" ? a : 1 - a, H.lerp(o.baseY, o.topY, H.clamp(e, 0, 1));
		}
		return this.levelAtGrid(n, r) * this.preset.stepHeight;
	}
	slopeAt(e, t) {
		let { gx: n, gz: r } = this.worldToGrid(e, t);
		if (this.stairAtGrid(n, r)) return .25;
		if (this.naturalRampAtGrid(n, r)) return this.preset.stepHeight / this.preset.tileSize;
		let i = this.levelAtGrid(n, r);
		return Math.max(Math.abs(i - this.levelAtGrid(n + 1, r)), Math.abs(i - this.levelAtGrid(n - 1, r)), Math.abs(i - this.levelAtGrid(n, r + 1)), Math.abs(i - this.levelAtGrid(n, r - 1))) * this.preset.stepHeight / this.preset.tileSize;
	}
	biomeLabelAt(e, t) {
		if (this.preset.chapterOne && ue(e, t, 1.2)) return "Hồ Bạc · Thượng nguồn Thác Tơ Bạc";
		let n = this.heightAt(e, t);
		if (this.preset.forestLandscape) {
			if (Math.hypot(e, t) < 22) return "Trại Rừng Khởi Nguyên";
			let r = this.watercourseAt(e, t);
			return n < this.preset.waterLevel + .1 ? r.kind === "river" ? "Sông Nguyên Lâm" : "Suối Khe Rừng" : r.distance < r.width + 8 ? "Bờ sông · rừng ẩm" : n > 7 ? "Dãy núi Nguyên Lâm" : wd[this.biomeAt(e, t).id];
		}
		return Math.hypot(e, t) < this.preset.spawnFlatRadius * .65 ? "Quảng Trường Pha Lê" : n < this.preset.waterLevel - .1 ? "Sông Xanh" : n > this.preset.maxHeight * .52 ? "Đồi Cao" : "Thảo Nguyên Vô Tận";
	}
};
function Vd(t = !1) {
	let n = document.createElement("canvas");
	n.width = n.height = 128;
	let r = n.getContext("2d");
	for (let n = 0; n < 16; n++) {
		let i = n % 4 * 32, a = Math.floor(n / 4) * 32, o = e(1481 + n * 719);
		r.fillStyle = "#ffffff", r.fillRect(i, a, 32, 32), r.strokeStyle = "rgba(20,40,25,0.19)", r.lineWidth = 1, t || r.strokeRect(i + .5, a + .5, 31, 31), r.fillStyle = "rgba(34,62,30,0.07)";
		for (let e = 0; e < (t ? 1 : 5); e++) r.fillRect(i + 3 + Math.floor(o() * 23), a + 3 + Math.floor(o() * 23), 3, 2);
		if (t && n >= 8) {
			for (let e = 0; e < 7; e++) {
				let t = i + Math.floor(o() * 31), s = a + Math.floor(o() * 31);
				r.fillStyle = e % 3 == 0 ? "rgba(255,255,240,0.24)" : "rgba(35,32,24,0.13)", r.fillRect(t, s, n >= 12 ? 2 : 1, 1);
			}
			n >= 12 && (r.fillStyle = "rgba(40,39,33,0.18)", r.fillRect(i + 8, a + 10, 5, 1), r.fillRect(i + 20, a + 23, 4, 1));
			continue;
		}
		let s = t ? n % 2 : n % 5;
		for (let e = 0; e < s; e++) {
			let e = i + 5 + Math.floor(o() * 22), t = a + 8 + Math.floor(o() * 18);
			r.fillStyle = "rgba(31,70,28,0.34)", r.fillRect(e, t - 3, 1, 4), r.fillRect(e - 2, t - 2, 1, 2), r.fillRect(e + 2, t - 2, 1, 2), r.fillStyle = "rgba(241,255,179,0.48)", r.fillRect(e + 1, t - 4, 1, 3);
		}
		(n === 3 || n === 11) && (r.fillStyle = "#e9e4a5", r.fillRect(i + 12, a + 13, 2, 2), r.fillStyle = "#a7c781", r.fillRect(i + 12, a + 15, 1, 2));
	}
	let i = new Os(n);
	return i.magFilter = i.minFilter = Wt, i.colorSpace = ur, i;
}
function Hd() {
	let e = document.createElement("canvas");
	e.width = e.height = 32;
	let t = e.getContext("2d");
	t.fillStyle = "#e5e6df", t.fillRect(0, 0, 32, 32);
	for (let [e, n, r, i] of [
		[
			1,
			1,
			14,
			14
		],
		[
			17,
			1,
			14,
			14
		],
		[
			1,
			17,
			14,
			14
		],
		[
			17,
			17,
			14,
			14
		]
	]) t.fillStyle = "#faf9ef", t.fillRect(e, n, r, i), t.fillStyle = "#d3d5cc", t.fillRect(e, n + i - 2, r, 2), t.fillRect(e + r - 1, n, 1, i), t.fillStyle = "#ffffff", t.fillRect(e + 1, n + 1, r - 3, 1);
	t.fillStyle = "#c5cdbb", t.fillRect(2, 14, 3, 1), t.fillRect(25, 30, 4, 1), t.fillStyle = "#b8beb3", t.fillRect(10, 8, 2, 1), t.fillRect(22, 23, 3, 1);
	let n = new Os(e);
	return n.magFilter = n.minFilter = Wt, n.colorSpace = ur, n;
}
function Ud(t = !1) {
	let n = document.createElement("canvas");
	n.width = 16, n.height = 16;
	let r = n.getContext("2d");
	if (r.fillStyle = "#dedede", r.fillRect(0, 0, 16, 16), r.fillStyle = "rgba(0, 0, 0, 0.28)", r.fillRect(0, 0, 16, 3), r.fillStyle = "rgba(0, 0, 0, 0.14)", r.fillRect(2, 6, 5, 2), r.fillRect(9, 10, 5, 2), r.fillStyle = "rgba(225, 252, 255, 0.78)", r.fillRect(0, 14, 16, 2), t) {
		r.fillStyle = "#dedbd2", r.fillRect(0, 0, 16, 16);
		let t = e(8713);
		for (let e = 0; e < 9; e++) r.fillStyle = e % 3 ? "rgba(40,35,29,0.10)" : "rgba(255,250,224,0.17)", r.fillRect(Math.floor(t() * 16), Math.floor(t() * 16), 2 + Math.floor(t() * 3), 1);
		r.fillStyle = "rgba(50,42,32,0.16)", r.fillRect(2, 5, 5, 1), r.fillRect(7, 6, 2, 1), r.fillRect(10, 12, 4, 1);
	}
	let i = new Os(n);
	return i.magFilter = Wt, i.minFilter = Wt, i.wrapS = Vt, i.wrapT = Vt, i.colorSpace = ur, i;
}
function Wd() {
	let e = document.createElement("canvas");
	e.width = 32, e.height = 32;
	let t = e.getContext("2d");
	t.fillStyle = "#ffffff", t.fillRect(0, 0, 32, 32), t.fillStyle = "rgba(180, 245, 255, 0.55)", t.fillRect(4, 6, 8, 2), t.fillRect(18, 14, 9, 2), t.fillRect(8, 24, 7, 2), t.fillStyle = "rgba(0, 80, 130, 0.18)", t.fillRect(14, 4, 5, 2), t.fillRect(2, 18, 6, 2);
	let n = new Os(e);
	return n.magFilter = Wt, n.minFilter = Wt, n.wrapS = Vt, n.wrapT = Vt, n.repeat.set(34, 34), n.colorSpace = ur, n;
}
function Gd(e, t, r, i, a, o, s) {
	let c = e.preset, l = c.tileSize, u = c.stepHeight, d = new Qi(), f = new q(c.forestLandscape ? "#467f99" : c.palette.deepWater), p = new q(c.forestLandscape ? "#e4d18c" : c.palette.shallowSand), m = new q(c.forestLandscape ? "#91bcc9" : c.palette.shallowSand), h = new q(c.palette.grassLow), g = new q(c.palette.grassHigh), _ = new q(c.palette.cliffRock), v = new q(c.palette.peakSnow), y = new q("#baa172"), b = new q("#dfc781"), x = new q("#9c9072"), S = new q("#9b9c8c"), C = new q("#dfe9ee"), w = new q("#bfa56a"), T = new q("#7e9272"), E = new q(), D = (t, r, i, a) => {
		let o = e.surfaceAt(t, r, i);
		a.copy(h).lerp(g, n(1, 8, i));
		let s = e.biomeAt(t, r, i).blend;
		return a.setRGB(a.r * s.temperate + C.r * s.taiga + w.r * s.dry + T.r * s.wetland + S.r * s.highland + p.r * s.coast, a.g * s.temperate + C.g * s.taiga + w.g * s.dry + T.g * s.wetland + S.g * s.highland + p.g * s.coast, a.b * s.temperate + C.b * s.taiga + w.b * s.dry + T.b * s.wetland + S.b * s.highland + p.b * s.coast), a.lerp(y, n(.35, .75, o.humus) * .95 * (1 - s.taiga)).lerp(b, o.shore * .94).lerp(x, o.wet * .22).lerp(S, o.rock), a.offsetHSL(0, 0, o.variation);
	}, O = new q("#c9c2ae"), k = new q("#bdbba7"), A = [], ee = [], j = [], M = [], te = [], N = [], ne = [], re = [], ie = [], ae = [], oe = [], se = [], ce = [], le = [], P = [], F = [], ue = [], de = [], I = [], fe = [], pe = [], me = (e, t, n, r, i, a, o, s, l, u, d, p = 1, m = 1) => {
		let h = e.length / 3;
		e.push(...a, ...o, ...s, ...l);
		for (let e = 0; e < 4; e++) t.push(...u), r.push(d.r, d.g, d.b);
		if (c.forestLandscape && e === ue) {
			let e = [
				a,
				o,
				s,
				l
			], t = Math.max(a[1], o[1], s[1], l[1]);
			for (let n of e) F.push(t - n[1]);
			for (let t = 0; t < 4; t++) {
				let n = e[t], i = t >= 2;
				E.copy(d).lerp(y, i ? .3 : .04).multiplyScalar(i ? .97 : .72), n[1] < c.waterLevel && E.lerp(f, zd(c.waterLevel - n[1]) * .65);
				let a = r.length - 12 + t * 3;
				r[a] = E.r, r[a + 1] = E.g, r[a + 2] = E.b;
			}
		}
		n.push(0, 0, p, 0, p, m, 0, m), i.push(h, h + 1, h + 2, h, h + 2, h + 3);
	}, he = new q(), ge = new q(_), _e = [], ve = t * i, ye = r * i;
	for (let t = 0; t < i; t++) for (let r = 0; r < i; r++) {
		let i = ve + r, a = ye + t, o = e.levelAtGrid(i, a), s = o * u, d = i * l, _ = d + l, y = a * l, b = y + l, x = d + l * .5, S = y + l * .5, C = e.naturalRampAtGrid(i, a), w = (e, t) => {
			if (!C) return s;
			let n = C.dir === "px" ? (e - d) / l : C.dir === "nx" ? (_ - e) / l : C.dir === "pz" ? (t - y) / l : (b - t) / l;
			return C.baseY + (C.topY - C.baseY) * n;
		}, T = e.stairAtGrid(i, a);
		T && _e.push(T);
		let F = (Math.abs(x) <= 3.2 && Math.abs(S) <= 3.2 || Math.abs(x) <= 1.5 && Math.abs(S) <= 9.5 || Math.abs(S) <= 1.5 && Math.abs(x) <= 9.5) && Math.abs(s - c.spawnHeight) < .2;
		if (s < c.waterLevel - .1) {
			let e = c.waterLevel - s;
			he.copy(m).lerp(f, zd(e));
		} else if (c.forestLandscape && Math.hypot(x, S) > 24 && e.watercourseAt(x, S).distance < e.watercourseAt(x, S).width + 3) he.copy(p).lerp(h, .25);
		else if (F) he.copy((i + a) % 2 == 0 ? O : k);
		else if (s > c.maxHeight * .58) he.copy(v);
		else {
			let t = n(c.waterLevel, c.maxHeight * .55, s);
			he.copy(h).lerp(g, t);
			let r = ((Math.imul(i, 73856093) ^ Math.imul(a, 19349663) ^ e.seed) >>> 0) % 101 / 100;
			he.offsetHSL((r - .5) * .012, 0, (r - .5) * .045);
		}
		if (me(F ? A : N, F ? ee : ne, F ? j : re, F ? M : ie, F ? te : ae, [
			d,
			w(d, b),
			b
		], [
			_,
			w(_, b),
			b
		], [
			_,
			w(_, y),
			y
		], [
			d,
			w(d, y),
			y
		], C ? new W(C.dir === "px" ? -u / l : C.dir === "nx" ? u / l : 0, 1, C.dir === "pz" ? -u / l : C.dir === "nz" ? u / l : 0).normalize().toArray() : [
			0,
			1,
			0
		], he, F ? 1 : .25, F ? 1 : .25), c.forestLandscape && !F) {
			let t = vt(e, x, S, s, c.waterLevel), n = t.family, r = [
				[d, b],
				[_, b],
				[_, y],
				[d, y]
			], o = [
				[0, 0],
				[1, 0],
				[1, 1],
				[0, 1]
			], l = (Math.imul(i, 374761393) ^ Math.imul(a, 668265263) ^ e.seed) >>> 0;
			for (let i = 0; i < 4; i++) {
				let a = e.surfaceAt(r[i][0], r[i][1], s);
				oe.push(...o[i]), se.push(s < c.waterLevel - .1 ? 1 : a.shore, s < c.waterLevel - .1 ? 0 : a.rock), ce.push(l % 8 + n * 8), P.push(t.blend), le.push(...t.tint ?? [
					1,
					1,
					1
				]);
			}
		}
		if (c.forestLandscape && !F && s >= c.waterLevel - .1) {
			let t = [
				[d, b],
				[_, b],
				[_, y],
				[d, y]
			];
			for (let n = 0; n < 4; n++) {
				D(t[n][0], t[n][1], s, E);
				let r = Math.round(t[n][0] / l), i = Math.round(t[n][1] / l), a = 0;
				for (let t of [-1, 0]) for (let n of [-1, 0]) e.levelAtGrid(r + t, i + n) > o && a++;
				E.multiplyScalar(1 - a * .075);
				let c = ie.length - 12 + n * 3;
				ie[c] = E.r, ie[c + 1] = E.g, ie[c + 2] = E.b;
			}
		}
		if (!F) {
			let t = (Math.imul(i, 374761393) ^ Math.imul(a, 668265263) ^ e.seed) >>> 0, n = t % 16;
			if (c.forestLandscape) {
				let r = e.surfaceAt(x, S, s).texture;
				n = s < c.waterLevel - .1 || r === "shore" ? 8 + t % 4 : r === "rock" ? 12 + t % 4 : t % 8;
			}
			let r = n % 4 / 4, o = Math.floor(n / 4) / 4;
			for (let e = re.length - 8; e < re.length; e += 2) re[e] += r, re[e + 1] += o;
		}
		if (c.forestLandscape && c.generationVersion === 2) {
			let t = (e, t) => w(e, t), n = 1e-4;
			for (let [r, i, a, o, s, l] of [
				[
					_,
					b,
					_,
					y,
					1,
					0
				],
				[
					d,
					y,
					d,
					b,
					-1,
					0
				],
				[
					d,
					b,
					_,
					b,
					0,
					1
				],
				[
					_,
					y,
					d,
					y,
					0,
					-1
				]
			]) {
				let f = t(r, i), p = t(a, o), h = e.heightAt(r + s * .002 + (s === 0 ? (d + _ - 2 * r) * n : 0), i + l * .002 + (l === 0 ? (y + b - 2 * i) * n : 0)), g = e.heightAt(a + s * .002 + (s === 0 ? (d + _ - 2 * a) * n : 0), o + l * .002 + (l === 0 ? (y + b - 2 * o) * n : 0)), v = Math.min(f, h), x = Math.min(p, g);
				f - v < .001 && p - x < .001 || me(ue, de, I, fe, pe, [
					r,
					v,
					i
				], [
					a,
					x,
					o
				], [
					a,
					p,
					o
				], [
					r,
					f,
					i
				], [
					s,
					0,
					l
				], Math.min(v, x) < c.waterLevel ? m : ge, 1, Math.max(1, (Math.max(f, p) - Math.min(v, x)) / u));
			}
		} else {
			let t = e.levelAtGrid(i + 1, a);
			if (t < o) {
				let e = t * u;
				me(ue, de, I, fe, pe, [
					_,
					e,
					b
				], [
					_,
					e,
					y
				], [
					_,
					s,
					y
				], [
					_,
					s,
					b
				], [
					1,
					0,
					0
				], e < c.waterLevel ? m : ge, 1, Math.max(1, o - t));
			}
			let n = e.levelAtGrid(i - 1, a);
			if (n < o) {
				let e = n * u;
				me(ue, de, I, fe, pe, [
					d,
					e,
					y
				], [
					d,
					e,
					b
				], [
					d,
					s,
					b
				], [
					d,
					s,
					y
				], [
					-1,
					0,
					0
				], e < c.waterLevel ? m : ge, 1, Math.max(1, o - n));
			}
			let r = e.levelAtGrid(i, a + 1);
			if (r < o) {
				let e = r * u;
				me(ue, de, I, fe, pe, [
					d,
					e,
					b
				], [
					_,
					e,
					b
				], [
					_,
					s,
					b
				], [
					d,
					s,
					b
				], [
					0,
					0,
					1
				], e < c.waterLevel ? m : ge, 1, Math.max(1, o - r));
			}
			let l = e.levelAtGrid(i, a - 1);
			if (l < o) {
				let e = l * u;
				me(ue, de, I, fe, pe, [
					_,
					e,
					y
				], [
					d,
					e,
					y
				], [
					d,
					s,
					y
				], [
					_,
					s,
					y
				], [
					0,
					0,
					-1
				], e < c.waterLevel ? m : ge, 1, Math.max(1, o - l));
			}
		}
	}
	let be = new Z();
	be.setAttribute("position", new Y(N, 3)), be.setAttribute("normal", new Y(ne, 3)), be.setAttribute("uv", new Y(re, 2)), be.setAttribute("color", new Y(ie, 3)), c.forestLandscape && (be.setAttribute("surfaceUV", new Y(oe, 2)), be.setAttribute("surfaceMix", new Y(se, 2)), be.setAttribute("surfaceTile", new Y(ce, 1)), be.setAttribute("surfaceTint", new Y(le, 3)), be.setAttribute("surfaceBlend", new Y(P, 1))), be.setIndex(ae);
	let xe = new Ho(be, a);
	if (xe.receiveShadow = !0, c.forestLandscape && !a.userData.focusApplied && (bd(a), a.userData.focusApplied = !0), xe.castShadow = !0, d.add(xe), A.length) {
		let e = new Z();
		e.setAttribute("position", new Y(A, 3)), e.setAttribute("normal", new Y(ee, 3)), e.setAttribute("uv", new Y(j, 2)), e.setAttribute("color", new Y(M, 3)), e.setIndex(te);
		let t = new Ho(e, s);
		t.receiveShadow = !0, t.castShadow = !0, d.add(t);
	}
	if (ue.length > 0) {
		let e = new Z();
		e.setAttribute("position", new Y(ue, 3)), e.setAttribute("normal", new Y(de, 3)), e.setAttribute("uv", new Y(I, 2)), e.setAttribute("color", new Y(fe, 3)), c.forestLandscape && e.setAttribute("cliffDepth", new Y(F, 1)), e.setIndex(pe), c.forestLandscape && !o.userData.focusApplied && (bd(o), o.userData.focusApplied = !0);
		let t = new Ho(e, o);
		t.receiveShadow = !0, t.castShadow = !0, d.add(t);
	}
	if (_e.length > 0) {
		let e = new Ms(l * .92, u / 4, l / 4);
		e.setAttribute("color", new za(new Float32Array(e.attributes.position.count * 3).fill(1), 3));
		let t = new es(e, s, _e.length * 4);
		t.castShadow = !0, t.receiveShadow = !0;
		let n = new K(), r = 0;
		for (let e of _e) {
			let i = (e.gx + .5) * l, a = (e.gz + .5) * l;
			for (let o = 0; o < 4; o++) {
				let s = (o + .5) / 4 - .5, c = e.baseY + (o + .5) / 4 * u, d = i, f = a, p = 0;
				e.dir === "px" ? (d += s * l, p = Math.PI / 2) : e.dir === "nx" ? (d -= s * l, p = Math.PI / 2) : e.dir === "pz" ? (f += s * l, p = 0) : (f -= s * l, p = 0), n.position.set(d, c, f), n.rotation.set(0, p, 0), n.updateMatrix(), t.setMatrixAt(r++, n.matrix);
			}
		}
		t.instanceMatrix.needsUpdate = !0, d.add(t);
	}
	return d;
}
function Kd(e) {
	let t = e.heightAt(0, 0), n = new Qi();
	n.position.set(0, t, 0);
	let r = new bl({
		color: "#d9cfc7",
		roughness: .82,
		flatShading: !0
	}), i = new bl({
		color: "#9e928a",
		roughness: .86,
		flatShading: !0
	}), a = new Ho(new Ms(2.3, .35, 2.3), i);
	a.position.y = .175, a.castShadow = !0, a.receiveShadow = !0, n.add(a);
	let o = new Ho(new Ms(1.55, .38, 1.55), r);
	o.position.y = .54, o.castShadow = !0, o.receiveShadow = !0, n.add(o);
	let s = new nl(.55, 0), c = new Ho(s, new bl({
		color: "#ff9d2e",
		emissive: "#ff7b00",
		emissiveIntensity: .85,
		roughness: .2,
		flatShading: !0
	}));
	c.scale.set(.75, 1.45, .75), c.position.y = 1.65, c.castShadow = !0;
	let l = new Ho(s, new Ao({
		color: "#291506",
		side: 1
	}));
	l.scale.setScalar(1.1), c.add(l), n.add(c);
	let u = new Ls(.8, 0);
	u.scale(1.05, .52, 1.05);
	let d = new Ho(u, r);
	d.position.y = 3.2, d.castShadow = !0;
	let f = new Ho(u, new Ao({
		color: "#22242a",
		side: 1
	}));
	f.scale.setScalar(1.06), d.add(f), n.add(d);
	let p = new pu("#ff9e36", 4.2, 14, 1.5);
	p.position.set(0, 1.75, 0), n.add(p);
	let m = document.createElement("canvas");
	m.width = m.height = 32;
	let h = m.getContext("2d"), g = h.createRadialGradient(16, 16, 1, 16, 16, 16);
	g.addColorStop(0, "rgba(255,230,150,0.8)"), g.addColorStop(.28, "rgba(255,160,45,0.3)"), g.addColorStop(1, "rgba(255,110,20,0)"), h.fillStyle = g, h.fillRect(0, 0, 32, 32);
	let _ = new Co(new co({
		map: new Os(m),
		blending: 2,
		transparent: !0,
		opacity: .55,
		depthWrite: !1,
		toneMapped: !1
	}));
	return _.position.set(0, 1.65, 0), _.scale.set(4, 4, 1), n.add(_), {
		group: n,
		crystalMesh: c,
		crystalCapMesh: d,
		crystalLight: p,
		crystalGlow: _
	};
}
// src/openworld/presets.ts
var qd = {
	id: "iso-explorer",
	name: "Lữ Khách ISO-CORE",
	walkSpeed: 7.5,
	sprintSpeed: 12.5,
	jumpVelocity: 10.5,
	gravity: 26,
	turnSpeed: 14,
	colliderRadius: .42,
	maxClimbSlope: .68,
	colors: {
		skin: "#9e8f7b",
		hair: "#1e2028",
		tunic: "#23252e",
		cloak: "#191a21",
		pants: "#1a1b22",
		boots: "#121318",
		accent: "#ff9e2c"
	}
}, Jd = {
	"meadow-isle": {
		id: "meadow-isle",
		name: "Thảo Nguyên ISO-CORE",
		subtitle: "Đồng cỏ lưới xanh tươi, sông xẻ rãnh, trụ pha lê cam & rừng thông",
		defaultSeed: 2026,
		terrain: {
			size: 128,
			segments: 64,
			tileSize: 2,
			stepHeight: .85,
			noiseScale: .022,
			octaves: 3,
			maxHeight: 4.5,
			ridgeWeight: .15,
			terraceSteps: 0,
			waterLevel: -.25,
			spawnFlatRadius: 14,
			spawnHeight: 0,
			islandFalloff: 0,
			hasRiver: !0,
			palette: {
				deepWater: "#1c78a8",
				shallowSand: "#5e4736",
				grassLow: "#66c447",
				grassHigh: "#54b03b",
				cliffRock: "#7a5a43",
				peakSnow: "#8f969e",
				waterSurface: "#2baee0"
			}
		},
		atmosphere: {
			skyTop: "#5aa6e0",
			skyBottom: "#bce6fa",
			fogColor: "#bfe6f5",
			fogNear: 120,
			fogFar: 260,
			sunColor: "#fff8e8",
			sunIntensity: 1.95,
			sunPosition: [
				42,
				68,
				32
			],
			hemiSky: "#d4f1ff",
			hemiGround: "#3d6930",
			hemiIntensity: 1.05
		},
		props: [
			{
				kind: "pine_tree",
				density: .032,
				minHeight: -.1,
				maxHeight: 6,
				maxSlope: .3,
				minSpacing: 3.1,
				scaleRange: [.9, 1.35],
				colliderRadius: .52,
				foliageColor: "#3f9137",
				trunkColor: "#694127"
			},
			{
				kind: "oak_tree",
				density: .016,
				minHeight: -.1,
				maxHeight: 5.5,
				maxSlope: .3,
				minSpacing: 3.6,
				scaleRange: [.9, 1.25],
				colliderRadius: .58,
				foliageColor: "#5cb83f",
				trunkColor: "#694127"
			},
			{
				kind: "hedge_block",
				density: .01,
				minHeight: -.1,
				maxHeight: 4.5,
				maxSlope: .2,
				minSpacing: 2.2,
				scaleRange: [.95, 1.05],
				colliderRadius: .75,
				foliageColor: "#52ab3a"
			},
			{
				kind: "stump",
				density: .012,
				minHeight: -.1,
				maxHeight: 5,
				maxSlope: .25,
				minSpacing: 2.8,
				scaleRange: [.85, 1.15],
				colliderRadius: .4,
				trunkColor: "#6b4329"
			},
			{
				kind: "fallen_log",
				density: .006,
				minHeight: -.1,
				maxHeight: 4.5,
				maxSlope: .2,
				minSpacing: 5.5,
				scaleRange: [.9, 1.15],
				colliderRadius: .65,
				trunkColor: "#633e26"
			},
			{
				kind: "boulder",
				density: .014,
				minHeight: -.1,
				maxHeight: 6.5,
				maxSlope: .45,
				minSpacing: 2.8,
				scaleRange: [.65, 1.25],
				colliderRadius: .7,
				stoneColor: "#8d949e"
			},
			{
				kind: "mushroom",
				density: .018,
				minHeight: -.1,
				maxHeight: 5,
				maxSlope: .3,
				minSpacing: 2,
				scaleRange: [.85, 1.2],
				colliderRadius: 0
			},
			{
				kind: "blue_slime",
				density: .004,
				minHeight: -.1,
				maxHeight: 4,
				maxSlope: .25,
				minSpacing: 6,
				scaleRange: [.9, 1.15],
				colliderRadius: .45
			}
		],
		character: qd
	},
	"highland-ruins": {
		id: "highland-ruins",
		name: "Cao Nguyên Cổ Thạch",
		subtitle: "Địa hình bậc thang, rừng thông sương sớm và tàn tích đá",
		defaultSeed: 4096,
		terrain: {
			size: 128,
			segments: 64,
			tileSize: 2,
			stepHeight: .9,
			noiseScale: .028,
			octaves: 4,
			maxHeight: 11,
			ridgeWeight: .5,
			terraceSteps: 0,
			waterLevel: -.8,
			spawnFlatRadius: 10,
			spawnHeight: .9,
			islandFalloff: .65,
			palette: {
				deepWater: "#2b4b59",
				shallowSand: "#a99e7e",
				grassLow: "#7d8f49",
				grassHigh: "#9f8748",
				cliffRock: "#656870",
				peakSnow: "#e5edf2",
				waterSurface: "#458394"
			}
		},
		atmosphere: {
			skyTop: "#566d8c",
			skyBottom: "#d8d2c5",
			fogColor: "#c9c8c0",
			fogNear: 90,
			fogFar: 220,
			sunColor: "#ffe4b5",
			sunIntensity: 1.9,
			sunPosition: [
				-50,
				58,
				40
			],
			hemiSky: "#cfdbe8",
			hemiGround: "#595547",
			hemiIntensity: .95
		},
		props: [
			{
				kind: "pine_tree",
				density: .024,
				minHeight: .2,
				maxHeight: 9,
				maxSlope: .35,
				minSpacing: 3.2,
				scaleRange: [.9, 1.4],
				colliderRadius: .52,
				foliageColor: "#3a5f49",
				trunkColor: "#4e392d"
			},
			{
				kind: "ruin_pillar",
				density: .006,
				minHeight: .2,
				maxHeight: 8,
				maxSlope: .25,
				minSpacing: 8,
				scaleRange: [.9, 1.3],
				colliderRadius: .75,
				stoneColor: "#8d8f96"
			},
			{
				kind: "boulder",
				density: .02,
				minHeight: -.3,
				maxHeight: 11,
				maxSlope: .6,
				minSpacing: 2.5,
				scaleRange: [.75, 1.5],
				colliderRadius: .8,
				stoneColor: "#6d7078"
			}
		],
		character: qd
	},
	"crimson-dunes": {
		id: "crimson-dunes",
		name: "Hoang Mạc Hoàng Hôn",
		subtitle: "Cồn cát đỏ, ốc đảo xanh và khối đá sa thạch",
		defaultSeed: 7777,
		terrain: {
			size: 128,
			segments: 64,
			tileSize: 2,
			stepHeight: .75,
			noiseScale: .023,
			octaves: 3,
			maxHeight: 8,
			ridgeWeight: .35,
			terraceSteps: 0,
			waterLevel: -.6,
			spawnFlatRadius: 10,
			spawnHeight: .75,
			islandFalloff: .55,
			palette: {
				deepWater: "#1e5b63",
				shallowSand: "#e3bd7d",
				grassLow: "#d99e62",
				grassHigh: "#c77a4a",
				cliffRock: "#914d38",
				peakSnow: "#b56c4e",
				waterSurface: "#2f9ba0"
			}
		},
		atmosphere: {
			skyTop: "#6b4978",
			skyBottom: "#f7b98b",
			fogColor: "#ebc19b",
			fogNear: 95,
			fogFar: 230,
			sunColor: "#ffd1a1",
			sunIntensity: 2.1,
			sunPosition: [
				60,
				42,
				-35
			],
			hemiSky: "#ffd9b3",
			hemiGround: "#7a4b38",
			hemiIntensity: .95
		},
		props: [
			{
				kind: "boulder",
				density: .018,
				minHeight: -.2,
				maxHeight: 9,
				maxSlope: .6,
				minSpacing: 2.8,
				scaleRange: [.75, 1.6],
				colliderRadius: .85,
				stoneColor: "#99533c"
			},
			{
				kind: "ruin_pillar",
				density: .004,
				minHeight: .1,
				maxHeight: 6.5,
				maxSlope: .25,
				minSpacing: 9,
				scaleRange: [.9, 1.25],
				colliderRadius: .75,
				stoneColor: "#c9a679"
			},
			{
				kind: "oak_tree",
				density: .008,
				minHeight: -.6,
				maxHeight: .8,
				maxSlope: .35,
				minSpacing: 4.2,
				scaleRange: [.85, 1.2],
				colliderRadius: .58,
				foliageColor: "#5c9449",
				trunkColor: "#755038"
			}
		],
		character: qd
	}
}, Yd = Jd["meadow-isle"];
Jd["video-grove"] = {
	...Yd,
	id: "video-grove",
	name: "Rừng tham chiếu video",
	subtitle: "Rừng thông xanh, nền cỏ hình thoi và pha lê giữa khoảng trống",
	terrain: {
		...Yd.terrain,
		maxHeight: 1.6,
		ridgeWeight: .05,
		spawnFlatRadius: 22,
		hasRiver: !1,
		palette: {
			...Yd.terrain.palette,
			grassLow: "#80ca51",
			grassHigh: "#70bd47"
		}
	},
	props: Yd.props.map((e) => ({
		...e,
		density: e.kind === "pine_tree" ? .075 : e.kind === "oak_tree" ? .035 : e.density,
		minSpacing: e.kind === "pine_tree" ? 2.6 : e.kind === "oak_tree" ? 2.8 : e.minSpacing,
		scaleRange: e.kind === "pine_tree" || e.kind === "oak_tree" ? [.85, 1.15] : e.scaleRange
	}))
};
// src/openworld/chapter-cave-layout.ts
var Xd = {
	x: 270,
	z: 300
};
function Zd(e) {
	let t = e.size / 2, n = -1, r = -1;
	for (let i of e.cells) {
		let a = i % e.size, o = Math.floor(i / e.size);
		if (a < 4 || o < 4 || a >= e.size - 4 || o >= e.size - 4) continue;
		let s = (a - t) * 2 + 1, c = (o - t) * 2 + 1, l = Math.hypot(s - e.entry.x, c - e.entry.z);
		l > r && (r = l, n = i);
	}
	if (n < 0) return null;
	let i = n % e.size, a = Math.floor(n / e.size);
	for (let t = -3; t <= 3; t++) for (let n = -3; n <= 3; n++) e.cells.add((a + n) * e.size + i + t);
	return {
		x: (i - t) * 2 + 1,
		z: (a - t) * 2 + 1
	};
}
function Qd(e, t, n) {
	return {
		x: e.x + (t - 2) * 2,
		z: e.z + (n - 2) * 2
	};
}
function $d(e) {
	let t = Qd(e, 4, 4);
	return {
		door: t,
		walls: [
			{
				x: t.x - 1.45,
				z: t.z + 1.4,
				width: .38,
				depth: 2.8
			},
			{
				x: t.x + 1.45,
				z: t.z + 1.4,
				width: .38,
				depth: 2.8
			},
			{
				x: t.x,
				z: t.z + 2.8,
				width: 3.25,
				depth: .38
			}
		],
		drop: {
			x: t.x,
			z: t.z + 1.65
		}
	};
}
function ef(e, t) {
	return Math.abs(t.x - e.x) < 1.27 && t.z > e.z && t.z < e.z + 2.8;
}
function tf(e, t) {
	let { door: n, walls: r } = $d(e);
	return (t ? r : [...r, {
		...n,
		width: 2.9,
		depth: .38
	}]).flatMap((e) => {
		let t = e.depth > e.width, n = Math.max(e.width, e.depth), r = Math.ceil(n / .32);
		return Array.from({ length: r }, (i, a) => {
			let o = ((a + .5) / r - .5) * n;
			return {
				x: e.x + (t ? 0 : o),
				z: e.z + (t ? o : 0),
				radius: .23
			};
		});
	});
}
function nf(e, t) {
	let n = [], r = [...e.cells].map((t) => ({
		x: (t % e.size - e.size / 2) * 2 + 1,
		z: (Math.floor(t / e.size) - e.size / 2) * 2 + 1
	})).sort((t, n) => Math.hypot(n.x - e.entry.x, n.z - e.entry.z) - Math.hypot(t.x - e.entry.x, t.z - e.entry.z));
	for (let i of r) if (Math.hypot(i.x - e.entry.x, i.z - e.entry.z) > 7 && (!t || Math.hypot(i.x - t.x, i.z - t.z) > 11) && n.every((e) => Math.hypot(i.x - e.x, i.z - e.z) > 6) && (n.push(i), n.length === 3)) break;
	return n.map((e, t) => ({
		...e,
		id: "chapter:crystal_cave:" + t,
		kind: t === 1 ? "nature_lam_crystal_m" : "nature_lam_crystal_l",
		item: "lam_crystal",
		count: 1,
		days: 7,
		hits: 5,
		tool: "pick",
		tier: 2,
		space: "crystal_cave",
		size: 2.7
	}));
}
function rf(e, t = 4) {
	let n = [...e.cells].map((t) => ({
		x: (t % e.size - e.size / 2) * 2 + 1,
		z: (Math.floor(t / e.size) - e.size / 2) * 2 + 1
	})).sort((t, n) => Math.hypot(n.x - e.entry.x, n.z - e.entry.z) - Math.hypot(t.x - e.entry.x, t.z - e.entry.z)), r = [];
	for (let e of n) if (r.every((t) => Math.hypot(e.x - t.x, e.z - t.z) > 5) && (r.push(e), r.length === t)) break;
	return r;
}
function af(e, t) {
	let { size: n, cells: r, entry: i } = e, a = (e) => (Math.floor(e.z / 2) + n / 2) * n + Math.floor(e.x / 2) + n / 2, o = a(i), s = a(t);
	if (!r.has(o) || !r.has(s)) return [];
	let c = /* @__PURE__ */ new Map([[o, o]]), l = [o];
	for (let e = 0; e < l.length && !c.has(s); e++) {
		let t = l[e], i = t % n;
		for (let e of [
			t + n,
			t - n,
			...i > 0 ? [t - 1] : [],
			...i < n - 1 ? [t + 1] : []
		]) r.has(e) && !c.has(e) && (c.set(e, t), l.push(e));
	}
	if (!c.has(s)) return [];
	let u = [];
	for (let e = s; u.push({
		x: (e % n - n / 2) * 2 + 1,
		z: (Math.floor(e / n) - n / 2) * 2 + 1
	}), e !== o; e = c.get(e));
	return u.reverse();
}
function of(e, t) {
	let { size: n, cells: r } = e, i = n / 2, a, o = (e, t) => e >= 0 && t >= 0 && e < n && t < n && r.has(t * n + e);
	for (let e of r) {
		let r = e % n, s = Math.floor(e / n);
		for (let [e, n] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1]
		]) {
			if (o(r + e, s + n)) continue;
			let c = (r - i) * 2 + 1 + e * .97, l = (s - i) * 2 + 1 + n * .97, u = 0;
			for (let t of [-1, 1]) (o(r + e - n * t, s + n + e * t) || !o(r - n * t, s + e * t)) && u++;
			let d = Math.hypot(c - t.x, l - t.z) + u * 5;
			(!a || d < a.score) && (a = {
				x: c,
				z: l,
				normalX: -e,
				normalZ: -n,
				score: d
			});
		}
	}
	return a;
}
// src/openworld/landmarks.ts
var sf = class {
	cache = new tt(512);
	field;
	constructor(e) {
		this.field = e;
	}
	around(e, t) {
		let n = [], r = this.field;
		for (let i of ["waystone", "well"]) {
			let a = Ue[i], o = Math.floor(e / a.sector), s = Math.floor(t / a.sector);
			for (let e = o - 1; e <= o + 1; e++) for (let t = s - 1; t <= s + 1; t++) {
				let o = i + ":" + e + ":" + t, s = this.cache.get(o);
				if (s === void 0) {
					let n = We(r.seed, e, t, a, (e) => {
						let t = r.heightAt(e.x, e.z), n = r.watercourseAt(e.x, e.z);
						return t > r.preset.waterLevel + .4 && !r.towns.near(e.x, e.z) && [
							[3, 3],
							[-3, 3],
							[3, -3],
							[-3, -3]
						].every(([n, i]) => Math.abs(r.heightAt(e.x + n, e.z + i) - t) < .85) && (i === "waystone" || n.distance - n.width < 18);
					});
					s = n ? {
						id: o,
						kind: i,
						x: n.x,
						z: n.z,
						y: r.heightAt(n.x, n.z)
					} : null, this.cache.set(o, s);
				}
				s && (!r.preset.chapterOne || !Be(s.x, s.z) || r.foundations?.some((e) => e.radius === 4 && e.x === s.x && e.z === s.z)) && n.push(s);
			}
		}
		return n;
	}
}, cf = class {
	activated = /* @__PURE__ */ new Map();
	respawnId = null;
	cooldown = 0;
	activate(e) {
		if (e.kind !== "waystone") return !1;
		let t = !this.activated.has(e.id);
		return this.activated.set(e.id, { ...e }), this.respawnId = e.id, t;
	}
	get respawn() {
		return this.respawnId ? this.activated.get(this.respawnId) : void 0;
	}
	tick(e) {
		Number.isFinite(e) && e > 0 && (this.cooldown = Math.max(0, this.cooldown - e));
	}
	travel(e, t) {
		if (this.cooldown > 0 || !this.activated.has(e.id) || e.id === t) return null;
		let n = this.activated.get(t);
		return n ? (this.cooldown = 180, this.respawnId = t, n) : null;
	}
	snapshot() {
		return {
			activated: [...this.activated.values()].map((e) => ({ ...e })),
			respawnId: this.respawnId,
			cooldown: this.cooldown
		};
	}
	restore(e) {
		let t = e;
		if (t && Array.isArray(t.activated)) {
			for (let e of t.activated.slice(0, 1024)) e && (e.id === "waystone:silver-falls" || /^waystone:-?\d+:-?\d+$/.test(e.id)) && e.kind === "waystone" && [
				e.x,
				e.y,
				e.z
			].every((e) => Number.isFinite(e) && Math.abs(e) < 1e6) && this.activated.set(e.id, { ...e });
			this.respawnId = typeof t.respawnId == "string" && this.activated.has(t.respawnId) ? t.respawnId : null, Number.isFinite(t.cooldown) && (this.cooldown = Math.max(0, Math.min(180, t.cooldown)));
		}
	}
}, lf = [
	{
		id: 0,
		name: "Trại an toàn",
		from: 0,
		hp: 1,
		damage: 0,
		loot: 1,
		density: 0
	},
	{
		id: 1,
		name: "Bìa rừng",
		from: 45,
		hp: 1,
		damage: .6,
		loot: 1,
		density: .4
	},
	{
		id: 2,
		name: "Rừng sâu",
		from: 140,
		hp: 1.3,
		damage: 1,
		loot: 1.3,
		density: .8
	},
	{
		id: 3,
		name: "Hoang dã",
		from: 320,
		hp: 1.7,
		damage: 1.4,
		loot: 1.7,
		density: 1.2
	},
	{
		id: 4,
		name: "Vùng nguy",
		from: 640,
		hp: 2.2,
		damage: 1.9,
		loot: 2.2,
		density: 1.6
	}
];
function uf(e, t, n = []) {
	let r = Math.hypot(e, t);
	for (let i of n) r = Math.min(r, Math.hypot(e - i.x, t - i.z) + 60);
	let i = lf[0];
	for (let e of lf) r >= e.from && (i = e);
	return i;
}
function df(e, t, n = []) {
	let r = uf(e, t, n);
	for (let n of Me) n.danger !== void 0 && Math.hypot(e - n.x, t - n.z) <= Math.max(60, n.areaRadius) && n.danger > r.id && (r = lf[n.danger]);
	return r;
}
function ff(e, t, n, r = []) {
	let i = df(t, n, r);
	return i.damage === 0 ? 0 : Math.max(3, Math.round(e * i.damage));
}
export { Wu as $, xe as $i, Dn as $n, xi as $r, ys as $t, Ad as A, d as Aa, $e as Ai, jn as An, al as Ar, Fi as At, md as B, je as Bi, Gn as Bn, Ba as Br, Qi as Bt, Vd as C, j as Ca, ht as Ci, du as Cn, $n as Cr, ql as Ct, Rd as D, m as Da, at as Di, Ts as Dn, sa as Dr, gu as Dt, Fd as E, h as Ea, rt as Ei, pu as En, pr as Er, ks as Et, Sd as F, n as Fa, He as Fi, fn as Fn, co as Fr, nn as Ft, cd as G, P as Gi, Ln as Gn, sn as Gr, _u as Gt, Ku as H, Fe as Hi, Jn as Hn, hl as Hr, $l as Ht, bd as I, We as Ii, yn as In, bi as Ir, oa as It, ed as J, ke as Ji, Bn as Jn, an as Jr, tl as Jt, Zu as K, F as Ki, Rn as Kn, cn as Kr, es as Kt, yd as L, Me as Li, Kn as Ln, Zl as Lr, is as Lt, Md as M, i as Ma, Xe as Mi, er as Mn, Ga as Mr, js as Mt, wd as N, t as Na, et as Ni, Qn as Nn, sl as Nr, Zc as Nt, Id as O, g as Oa, tt as Oi, bs as On, vl as Or, Ls as Ot, xd as P, e as Pa, Ue as Pi, Nn as Pn, Co as Pr, Y as Pt, Uu as Q, ye as Qi, An as Qn, W as Qr, sc as Qt, gd as R, Pe as Ri, Un as Rn, cl as Rr, os as Rt, Ud as S, C as Sa, _t as Si, pc as Sn, tr as Sr, Go as St, Wd as T, _ as Ta, it as Ti, rl as Tn, ur as Tr, mn as Tt, Gu as U, Re as Ui, Fn as Un, Xt as Ur, el as Ut, _d as V, Ae as Vi, qn as Vn, Va as Vr, rn as Vt, vd as W, Be as Wi, In as Wn, ln as Wr, Ko as Wt, ud as X, De as Xi, Hn as Xn, $t as Xr, hs as Xt, dd as Y, Oe as Yi, Vn as Yn, on as Yr, Ii as Yt, Qu as Z, fe as Zi, Yn as Zn, U as Zr, ss as Zt, qd as _, te as _a, It as _i, Kt as _n, gn as _r, As as _t, sf as a, Se as aa, xr as ai, H as an, Xn as ar, za as at, Kd as b, O as ba, yt as bi, nl as bn, il as br, Ti as bt, Zd as c, ie as ca, Lu as ci, Ho as cn, kn as cr, su as ct, tf as d, k as da, dl as di, wl as dn, bn as dr, Ns as dt, ue as ea, vr as ei, qt as en, En as er, zu as et, Qd as f, S as fa, Dr as fi, Sl as fn, _n as fr, Ht as ft, of as g, w as ga, Bt as gi, Wt as gn, hn as gr, bu as gt, af as h, E as ha, zt as hi, Ut as hn, Pu as hr, Fs as ht, uf as i, le as ia, Sr as ii, fr as in, dn as ir, Ms as it, jd as j, f as ja, Qe as ji, Nr as jn, Qt as jr, kr as jt, Pd as k, u as ka, Ye as ki, ni as kn, mc as kr, gr as kt, nf as l, ae as la, ml as li, Ao as ln, Tn as lr, Os as lt, ef as m, T as ma, Er as mi, xl as mn, yl as mr, ui as mt, df as n, ge as na, ea as ni, Jt as nn, Sn as nr, un as nt, cf as o, se as oa, B as oi, ai as on, Zn as or, Z as ot, rf as p, M as pa, z as pi, bl as pn, vn as pr, q as pt, fd as q, we as qi, zn as qn, tn as qr, en as qt, ff as r, be as ra, ul as ri, dr as rn, Cn as rr, xu as rt, Xd as s, oe as sa, Zr as si, G as sn, On as sr, Zt as st, lf as t, Te as ta, Ci as ti, Yt as tn, xn as tr, Hu as tt, $d as u, N as ua, wr as ui, Cl as un, wn as ur, qs as ut, Jd as v, ee as va, Pt as vi, Gt as vn, Vt as vr, Ds as vt, Hd as w, p as wa, ct as wi, ao as wn, Pn as wr, pn as wt, Gd as x, b as xa, vt as xi, mu as xn, Mn as xr, wi as xt, Bd as y, A as ya, Rt as yi, K as yn, Or as yr, Ps as yt, hd as z, Ne as zi, Wn as zn, ll as zr, _r as zt };
