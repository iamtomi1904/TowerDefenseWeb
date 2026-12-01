import { $r as e, Ar as t, At as n, Dt as r, F as i, Ft as a, Gt as o, H as s, I as c, J as l, Jt as u, K as d, L as f, M as p, N as m, Nt as h, O as g, Ot as _, Pt as v, Q as y, Qr as ee, Qt as b, R as te, Tt as x, U as S, Ut as ne, Vt as C, Wt as w, Xr as re, Yt as ie, Z as T, Zn as ae, Zr as E, a as oe, ai as se, an as ce, ci as le, cn as ue, d as de, dn as fe, dr as pe, ei as me, er as he, et as D, fi as ge, g as _e, gr as ve, hi as ye, hr as be, ht as xe, ii as Se, in as Ce, jr as O, k, l as we, li as A, ln as Te, lr as Ee, lt as De, mr as Oe, ni as ke, nr as Ae, nt as je, o as Me, oi as Ne, on as Pe, ot as Fe, pt as Ie, q as Le, r as Re, rn as ze, s as Be, si as Ve, sn as j, sr as M, t as He, tn as Ue, u as We, un as Ge, ur as Ke, vr as N, vt as qe, xt as Je, yt as Ye, z as Xe } from "./landmarks-DEPys7Qs.js";
import { n as Ze, t as Qe } from "./cave-sites-CPvmkYMz.js";
import { $ as $e, A as et, At as tt, B as nt, Bt as rt, C as it, Ct as at, D as ot, Dt as st, E as ct, Et as lt, F as ut, Ft as dt, G as ft, Gt as pt, H as mt, Ht as ht, I as gt, It as _t, J as vt, Jt as P, K as yt, Kt as bt, L as xt, Lt as St, M as Ct, Mt as wt, N as Tt, Nt as Et, O as Dt, Ot, P as kt, Pt as F, Q as At, R as jt, Rt as Mt, S as Nt, St as Pt, Tt as Ft, U as It, Ut as Lt, V as Rt, W as zt, Wt as Bt, X as Vt, Xt as Ht, Y as Ut, Yt as Wt, Z as Gt, _ as Kt, _t as qt, a as Jt, at as Yt, b as Xt, bt as Zt, c as Qt, ct as $t, d as en, dt as tn, et as nn, f as rn, ft as an, g as on, gt as sn, h as cn, ht as ln, i as un, it as dn, j as fn, jt as pn, k as mn, kt as hn, l as gn, lt as _n, m as vn, mt as yn, n as bn, nt as xn, o as Sn, ot as Cn, p as wn, pt as Tn, q as En, qt as Dn, r as On, rt as kn, s as An, st as jn, t as Mn, tt as Nn, u as Pn, ut as Fn, v as In, vt as Ln, w as Rn, wt as zn, x as Bn, xt as Vn, y as Hn, yt as Un, z as Wn, zt as Gn } from "./chunks-BB95P_bK.js";
// src/openworld/scene-color.ts
function Kn(e, t, n, r = [], i = !1) {
	if (!Number.isInteger(t) || !Number.isInteger(n) || t <= 0 || n <= 0 || e.length !== t * n * 4) throw Error("Invalid scene pixels");
	let a = 0, o = 0, s = 0, c = 0;
	for (let l = 0; l < n; l++) for (let u = 0; u < t; u++) {
		if (r.some((e) => u >= e.x && l >= e.y && u < e.x + e.width && l < e.y + e.height)) continue;
		let d = ((i ? n - 1 - l : l) * t + u) * 4;
		if (e[d + 3] === 0) continue;
		let f = e[d] / 255, p = e[d + 1] / 255, m = e[d + 2] / 255, h = Math.max(f, p, m), g = h - Math.min(f, p, m), _ = 0;
		g && (_ = (h === f ? (p - m) / g + (p < m ? 6 : 0) : h === p ? (m - f) / g + 2 : (f - p) / g + 4) / 6), a++, o += h, s += h ? g / h : 0, g && _ >= .17 && _ <= .45 && c++;
	}
	let l = a ? o / a : 0, u = a ? s / a : 0, d = a ? c * 100 / a : 0;
	return {
		pixels: a,
		meanValue: l,
		meanSaturation: u,
		greenPercent: d,
		passes: a > 0 && l >= .62 && d <= 70
	};
}
// src/openworld/scene-color-review.ts
var qn = class {
	renderer;
	context;
	ready;
	pending = !1;
	settleFrames = 0;
	output = document.createElement("output");
	samples = [];
	constructor(e, t, n = () => !0) {
		this.renderer = e, this.context = t, this.ready = n;
		let r = document.querySelector("#adventure-menu .menu-card");
		this.output.id = "scene-color-readout", this.output.style.display = "block", this.output.style.whiteSpace = "pre-wrap";
		let i = document.createElement("button");
		i.id = "measure-scene-color", i.textContent = "Đo màu cảnh hiện tại", i.onclick = () => {
			this.pending = !0, this.settleFrames = 10, this.output.textContent = "Đang chờ khung hình…";
		};
		let a = document.createElement("button");
		a.textContent = "Tải số đo màu", a.onclick = () => {
			let e = URL.createObjectURL(new Blob([JSON.stringify({
				method: "sRGB HSV; green hue 0.17–0.45; visible HUD rectangles excluded",
				samples: this.samples
			}, null, 2)], { type: "application/json" })), t = document.createElement("a");
			t.href = e, t.download = "rung-khoi-nguyen-mau-canh.json", t.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
		}, r.append(i, this.output, a);
	}
	afterRender() {
		if (!this.pending || !this.ready() || this.settleFrames-- > 0) return;
		this.pending = !1;
		let e = this.renderer.domElement, t = e.getBoundingClientRect(), n = e.width, r = e.height, i = [];
		for (let e of document.querySelectorAll(".game-header,.game-footer,.quest-panel,#resource-feed,#build-hint,#enter-house,#realm-toggle,#map-toggle,.farm-controls,.arrange-controls,#pickup-feed")) {
			if (!e.getClientRects().length || getComputedStyle(e).visibility === "hidden") continue;
			let a = e.getBoundingClientRect();
			i.push({
				x: (a.x - t.x) / t.width * n,
				y: (a.y - t.y) / t.height * r,
				width: a.width / t.width * n,
				height: a.height / t.height * r
			});
		}
		let a = new Uint8Array(n * r * 4), o = this.renderer.getContext();
		o.readPixels(0, 0, n, r, o.RGBA, o.UNSIGNED_BYTE, a);
		let s = Kn(a, n, r, i, !0), c = {
			...s,
			width: n,
			height: r,
			context: this.context(),
			excluded: i
		};
		this.samples.push(c), this.output.textContent = "Mẫu " + this.samples.length + " · V " + s.meanValue.toFixed(3) + " · S " + s.meanSaturation.toFixed(3) + " · Xanh " + s.greenPercent.toFixed(1) + "% · " + s.pixels + " pixel · " + (s.passes ? "ĐẠT" : "CHƯA ĐẠT");
	}
};
// src/openworld/cave-registry.ts
function Jn(e, t) {
	let n = [];
	try {
		let r = "forest-cave:" + t + ":";
		for (let t = 0; t < Math.min(e.length, 4096); t++) {
			let i = e.key(t);
			if (!i?.startsWith(r)) continue;
			let a = /^(-?\d+):(-?\d+)$/.exec(i.slice(r.length));
			if (!a) continue;
			let o = Number(a[1]), s = Number(a[2]);
			if (!(Math.abs(o) >= 1e6 || Math.abs(s) >= 1e6)) try {
				let t = JSON.parse(e.getItem(i) ?? "null");
				if (!t || !Array.isArray(t.taken)) continue;
				n.push({
					x: o,
					z: s,
					...Number.isFinite(t.doorY) && Math.abs(t.doorY) < 100 ? { y: t.doorY } : {}
				});
			} catch {}
		}
	} catch {}
	return n;
}
// src/openworld/streaming.ts
function Yn(e, t, n = .42, r = !1) {
	let i = r ? 3 : 4, a = 1.15 * Math.max(1 / Math.sin(n), t), o = Math.min(r ? 16 : 20, i * 28 / a), s = Math.min(e, o), c = Math.min(i, Math.max(2, Math.ceil(s * a / 28) + 1)), l = 60 + c * 21;
	return {
		zoom: s,
		maxZoom: o,
		radius: c,
		required: s * a,
		fogNear: 60 + (c - .8) * 14,
		fogFar: l
	};
}
// src/openworld/gamepad.ts
var Xn = class {
	previous = /* @__PURE__ */ new Set();
	sample(e) {
		if (!e) return this.previous.clear(), {
			x: 0,
			z: 0,
			sprint: !1,
			pressed: [],
			look: 0
		};
		let t = e.axes[0] ?? 0, n = e.axes[1] ?? 0, r = Math.hypot(t, n), i = r > .18 ? Math.min(1, (r - .18) / .82) / r : 0, a = /* @__PURE__ */ new Set();
		e.buttons.forEach((e, t) => {
			e.pressed && a.add(t);
		});
		let o = [...a].filter((e) => !this.previous.has(e));
		return this.previous = a, {
			x: i ? -t * i : 0,
			z: i ? -n * i : 0,
			sprint: a.has(10),
			pressed: o,
			look: Math.abs(e.axes[2] ?? 0) > .25 ? e.axes[2] : 0
		};
	}
}, Zn = class {
	baseline;
	conflict = !1;
	error = !1;
	recoveryKey;
	storage;
	key;
	constructor(e, t, n, r) {
		this.storage = e, this.key = t, this.recoveryKey = t + ":recovery:" + n;
		try {
			this.baseline = r === void 0 ? e.getItem(t) : r;
		} catch {
			this.baseline = null, this.error = !0;
		}
	}
	isCurrent() {
		try {
			return !this.error && !this.conflict && this.storage.getItem(this.key) === this.baseline;
		} catch {
			return this.error = !0, !1;
		}
	}
	write(e) {
		if (this.error) return "error";
		try {
			return this.conflict || this.storage.getItem(this.key) !== this.baseline ? (this.conflict = !0, this.storage.setItem(this.recoveryKey, e), "conflict") : (this.storage.setItem(this.key, e), this.baseline = e, "saved");
		} catch {
			return this.error = !0, "error";
		}
	}
}, Qn = [
	{
		h: 0,
		top: "#070d1c",
		bottom: "#101921",
		fog: "#101921",
		sun: "#6f86c8",
		sunI: .1,
		hemiI: .16
	},
	{
		h: 5.5,
		top: "#2a3558",
		bottom: "#c97d5a",
		fog: "#b88a76",
		sun: "#ff9d5c",
		sunI: .7,
		hemiI: .45
	},
	{
		h: 8,
		top: "#5aa6e0",
		bottom: "#bce6fa",
		fog: "#bfe6f5",
		sun: "#fff8e8",
		sunI: 1.95,
		hemiI: 1.22
	},
	{
		h: 17,
		top: "#5aa6e0",
		bottom: "#bce6fa",
		fog: "#bfe6f5",
		sun: "#ffe2b0",
		sunI: 1.7,
		hemiI: 1.1
	},
	{
		h: 18.7,
		top: "#3a3c70",
		bottom: "#e0805a",
		fog: "#c58a78",
		sun: "#ff8a4a",
		sunI: .6,
		hemiI: .4
	},
	{
		h: 21,
		top: "#0c1226",
		bottom: "#101921",
		fog: "#101921",
		sun: "#6f86c8",
		sunI: .1,
		hemiI: .16
	}
];
function $n(e) {
	let t = (e % 24 + 24) % 24, n = Qn.findIndex((e) => e.h > t);
	n < 0 && (n = Qn.length);
	let r = Qn[n - 1] ?? Qn[0], i = Qn[n % Qn.length], a = (t - r.h) / ((n === Qn.length ? 24 : i.h) - r.h), o = (e) => new D(r[e]).lerp(new D(i[e]), a);
	return {
		top: o("top"),
		bottom: o("bottom"),
		fog: o("fog"),
		sun: o("sun"),
		sunI: r.sunI + (i.sunI - r.sunI) * a,
		hemiI: r.hemiI + (i.hemiI - r.hemiI) * a
	};
}
// src/openworld/ambient-life.ts
var er = class {
	root = new x();
	time = 0;
	positions = /* @__PURE__ */ new Float32Array(144);
	motes;
	lights = [];
	constructor() {
		let e = new l();
		e.setAttribute("position", new Le(this.positions, 3)), this.motes = new Te(e, new Ge({
			color: "#f2e5a4",
			size: .09,
			transparent: !0,
			opacity: .3,
			depthWrite: !1
		})), this.motes.layers.set(1), this.motes.frustumCulled = !1, this.root.add(this.motes);
		for (let e = 0; e < 4; e++) {
			let e = new ue("#ffb15c", 0, 14, 2);
			e.layers.enable(1), this.lights.push(e), this.root.add(e);
		}
	}
	update(e, t, n, r, i) {
		this.time += e, this.root.visible = !r;
		let a = this.time;
		for (let e = 0; e < 48; e++) {
			let n = e * 2.39996, r = 2 + e % 12;
			this.positions.set([
				t.x + Math.cos(n + a * .06) * r,
				t.y + 1 + e % 7 * .35 + Math.sin(a * .5 + e) * .3,
				t.z + Math.sin(n + a * .06) * r
			], e * 3);
		}
		this.motes.geometry.attributes.position.needsUpdate = !0, this.motes.geometry.setDrawRange(0, n > .5 ? 24 : 48);
		let o = this.motes.material;
		o.color.set(n > .5 ? "#e4ff82" : "#e6d6a7"), o.opacity = n > .5 ? .65 : .16;
		let s = i.filter((e) => [
			"campfire",
			"forge",
			"clay_stove",
			"kiln"
		].includes(e.kind)).sort((e, n) => Math.hypot(e.x - t.x, e.z - t.z) - Math.hypot(n.x - t.x, n.z - t.z)).slice(0, 4);
		this.lights.forEach((e, t) => {
			let n = s[t];
			e.intensity = n ? 6 * (.87 + .13 * Math.sin(a * 11 + t)) : 0, n && e.position.set(n.x, n.y + 1.6, n.z);
		});
	}
	dispose() {
		this.motes.geometry.dispose(), this.motes.material.dispose(), this.root.removeFromParent();
	}
};
function tr() {
	let e = ye(291107), t = [];
	for (let n = 0; n < 400; n++) {
		let n = e() * Math.PI * 2, r = .15 + e() * .85, i = 245 * Math.sqrt(1 - r * r);
		t.push(Math.cos(n) * i, r * 245, Math.sin(n) * i);
	}
	let n = new l();
	return n.setAttribute("position", new Ye(t, 3)), new Te(n, new Ge({
		color: "#e5edff",
		size: 1.5,
		sizeAttenuation: !1,
		transparent: !0,
		opacity: 0,
		depthWrite: !1,
		fog: !1
	}));
}
function nr() {
	let e = document.createElement("canvas");
	e.width = e.height = 16;
	let t = e.getContext("2d");
	for (let e = 0; e < 16; e++) for (let n = 0; n < 16; n++) {
		let r = Math.hypot(n - 7.5, e - 7.5);
		r > 7 || (t.fillStyle = r > 6 ? "#c9cda7" : (n === 5 || n === 6) && (e === 5 || e === 6) || (n === 10 || n === 11) && (e === 9 || e === 10) ? "#d3d4af" : "#f0edc4", t.fillRect(n, e, 1, 1));
	}
	let n = new T(e);
	return n.magFilter = n.minFilter = b, n.colorSpace = M, new w(new j(9, 9), new o({
		map: n,
		transparent: !0,
		alphaTest: .5,
		depthWrite: !1,
		fog: !1
	}));
}
// src/openworld/camera.ts
var rr = class {
	mode = "isometric";
	yaw = Math.PI * .25;
	pitch = Math.PI / 6;
	isoZoom = 15;
	perspDistance = 13;
	isoCamera;
	perspCamera;
	maxIsoZoom = 32;
	yawTarget = this.yaw;
	isDragging = !1;
	lastX = 0;
	lastY = 0;
	previousFocus = null;
	lead = new O();
	targetPos = new O();
	desiredCamPos = new O();
	impact = new Ot();
	shakeOffset = new O();
	shakenCamera = null;
	constructor(e) {
		let t = window.innerWidth / window.innerHeight;
		this.isoCamera = new ze(-this.isoZoom * t, this.isoZoom * t, this.isoZoom, -this.isoZoom, .1, 300), this.perspCamera = new ce(56, t, .2, 420), e.addEventListener("pointerdown", (e) => {
			(e.button === 0 || e.button === 2) && (this.isDragging = !0, this.lastX = e.clientX, this.lastY = e.clientY);
		}), window.addEventListener("pointerup", () => {
			this.isDragging = !1;
		}), window.addEventListener("pointermove", (e) => {
			if (!this.isDragging) return;
			let t = e.clientX - this.lastX, n = e.clientY - this.lastY;
			this.lastX = e.clientX, this.lastY = e.clientY, this.yaw -= t * .0065, this.yawTarget = this.yaw, this.pitch = this.mode === "third-person" ? C.clamp(this.pitch + n * .0055, .14, 1.25) : Math.PI / 6;
		}), e.addEventListener("wheel", (e) => {
			e.preventDefault(), this.mode === "isometric" ? (this.isoZoom = C.clamp(this.isoZoom + e.deltaY * .012, 7.5, this.maxIsoZoom), this.resize()) : this.perspDistance = C.clamp(this.perspDistance + e.deltaY * .01, 5.5, 28);
		}, { passive: !1 }), e.addEventListener("contextmenu", (e) => e.preventDefault());
	}
	get activeCamera() {
		return this.mode === "isometric" ? this.isoCamera : this.perspCamera;
	}
	toggleMode() {
		return this.mode = this.mode === "isometric" ? "third-person" : "isometric", this.pitch = this.mode === "isometric" ? Math.PI / 6 : .42, this.resize(), this.mode;
	}
	rotateStep(e) {
		this.yawTarget += e;
	}
	resize() {
		let e = window.innerWidth / window.innerHeight;
		this.isoCamera.left = -this.isoZoom * e, this.isoCamera.right = this.isoZoom * e, this.isoCamera.top = this.isoZoom, this.isoCamera.bottom = -this.isoZoom, this.isoCamera.updateProjectionMatrix(), this.perspCamera.aspect = e, this.perspCamera.updateProjectionMatrix();
	}
	update(e, t, n) {
		this.yaw = C.damp(this.yaw, this.yawTarget, 12, t), this.shakenCamera && this.shakenCamera.position.sub(this.shakeOffset);
		let r = this.previousFocus ? e.clone().sub(this.previousFocus) : new O();
		r.length() > 5 ? r.set(0, 0, 0) : r.multiplyScalar(.18 / Math.max(.001, t)).clampLength(0, 1.6), r.y = 0, this.lead.lerp(r, Math.min(1, t * 5)), this.previousFocus = e.clone();
		let i = new O(e.x, e.y + 1.2, e.z).add(this.lead);
		this.targetPos.lerp(i, Math.min(1, t * 11));
		let a = this.mode === "isometric" ? 60 : this.perspDistance, o = Math.cos(this.pitch) * a, s = Math.sin(this.pitch) * a, c = this.targetPos.x - Math.sin(this.yaw) * o, l = this.targetPos.z - Math.cos(this.yaw) * o, u = this.targetPos.y + s;
		if (this.mode === "third-person") {
			let e = n.heightAt(c, l) + .9;
			u < e && (u = e);
		}
		this.desiredCamPos.set(c, u, l);
		let d = this.activeCamera;
		d.position.lerp(this.desiredCamPos, Math.min(1, t * 14)), d.lookAt(this.targetPos);
		let f = this.impact.advance(t);
		this.shakeOffset.set(f.x * P.shake, f.y * P.shake, 0).applyQuaternion(d.quaternion), d.position.add(this.shakeOffset), d.updateMatrixWorld(), this.shakenCamera = d;
	}
}, ir = class {
	root;
	snow = !1;
	positions = /* @__PURE__ */ new Float32Array(2520);
	rng = ye(4831);
	constructor() {
		for (let e = 0; e < this.positions.length; e += 6) this.positions[e] = (this.rng() - .5) * 60, this.positions[e + 1] = this.rng() * 24 - 4, this.positions[e + 2] = (this.rng() - .5) * 60, this.endPoint(e);
		let e = new l();
		e.setAttribute("position", new Le(this.positions, 3)), this.root = new a(e, new v({
			color: "#a1c4dc",
			transparent: !0,
			opacity: .32,
			depthWrite: !1
		})), this.root.frustumCulled = !1, this.root.visible = !1;
	}
	endPoint(e) {
		this.positions[e + 3] = this.positions[e] - .12, this.positions[e + 4] = this.positions[e + 1] + (this.snow ? .13 : .65), this.positions[e + 5] = this.positions[e + 2];
	}
	update(e, t) {
		if (this.root.visible) {
			this.root.position.copy(t);
			for (let n = 0; n < this.positions.length; n += 6) this.positions[n] += e * (this.snow ? Math.sin(n + t.x * .01) * 1.3 : 2), this.positions[n + 1] -= e * (this.snow ? 1.6 : 17), this.positions[n + 1] < -4 && (this.positions[n] = (this.rng() - .5) * 60, this.positions[n + 1] += 24), this.endPoint(n);
			this.root.geometry.attributes.position.needsUpdate = !0;
		}
	}
}, ar = "openworld-progress-v1", or = 2, sr = class e {
	storage;
	data = {
		version: 1,
		generator: or,
		active: "",
		worlds: {}
	};
	error = null;
	constructor(t) {
		this.storage = t;
		try {
			let n = t.getItem(ar);
			if (!n) return;
			let r = JSON.parse(n);
			if (r.version !== 1 || r.generator !== or || !r.worlds || typeof r.worlds != "object") return;
			for (let t of Object.values(r.worlds)) e.valid(t) && (this.data.worlds[this.key(t.presetId, t.seed)] = t);
			typeof r.active == "string" && Object.hasOwn(this.data.worlds, r.active) && (this.data.active = r.active);
		} catch {
			this.error = "Không đọc được bản lưu trên trình duyệt";
		}
	}
	static valid(e) {
		if (!e || typeof e != "object") return !1;
		let t = e;
		return typeof t.presetId == "string" && /^[a-z0-9-]+$/.test(t.presetId) && Number.isInteger(t.seed) && t.seed > 0 && t.seed <= 2147483647 && Array.isArray(t.position) && t.position.length === 2 && t.position.every((e) => typeof e == "number" && Number.isFinite(e)) && Array.isArray(t.removed) && t.removed.every((e) => typeof e == "string" && /^[a-z_]+:-?\d+:-?\d+$/.test(e)) && typeof t.savedAt == "number" && Number.isFinite(t.savedAt);
	}
	key(e, t) {
		return `${e}|${t}`;
	}
	get active() {
		return this.data.worlds[this.data.active] ?? null;
	}
	get(e, t) {
		return this.data.worlds[this.key(e, t)] ?? null;
	}
	save(t) {
		if (!e.valid(t)) return !1;
		let n = this.key(t.presetId, t.seed);
		this.data.worlds[n] = {
			...t,
			removed: [...t.removed],
			position: [...t.position]
		}, this.data.active = n;
		try {
			return this.storage.setItem(ar, JSON.stringify(this.data)), this.error = null, !0;
		} catch {
			return this.error = "Không ghi được bản lưu; tiến trình hiện tại vẫn giữ trong phiên này", !1;
		}
	}
}, cr = class {
	root = new x();
	particles = [];
	slashes = [];
	rng = ye(93471);
	mesh = new n(new j(1, 1), new o({
		transparent: !0,
		opacity: .9,
		depthWrite: !1,
		side: 2,
		forceSinglePass: !0
	}), 512);
	dummy = new Ue();
	lastStep = new O();
	stepReady = !1;
	wasGrounded = !0;
	sparkleTime = 0;
	slashTexture;
	constructor() {
		this.mesh.count = 0, this.mesh.frustumCulled = !1, this.mesh.layers.set(1), this.root.add(this.mesh);
		let e = document.createElement("canvas");
		e.width = e.height = 32;
		let t = e.getContext("2d");
		for (let e = 0; e < 32; e++) for (let n = 0; n < 32; n++) {
			let r = Math.hypot(n - 14, e - 19);
			r < 14 && r > 10 && n > e * .36 && e < 25 && (t.fillStyle = r > 12.5 ? "#f9b64c" : "#fff7d1", t.fillRect(n, e, 1, 1));
		}
		this.slashTexture = new T(e), this.slashTexture.magFilter = this.slashTexture.minFilter = b, this.slashTexture.colorSpace = M;
	}
	reset() {
		this.particles.length = 0, this.mesh.count = 0, this.stepReady = !1, this.wasGrounded = !0;
		for (let e of this.slashes) this.root.remove(e.mesh), e.mesh.geometry.dispose(), e.mesh.material.dispose();
		this.slashes.length = 0;
	}
	emit(e, t, n, r, i, a, o, s, c, l = 5) {
		this.particles.length >= 512 || this.particles.push({
			position: new O(e, t, n),
			velocity: new O(a, o, s),
			color: new D(r),
			life: c,
			total: c,
			size: i,
			gravity: l
		});
	}
	swing(e, t, n, r = new O(1, 0, 0)) {
		let i = new w(new j(2.3, 2.3), new o({
			map: this.slashTexture,
			transparent: !0,
			depthWrite: !1,
			side: 2,
			blending: 2,
			toneMapped: !1,
			forceSinglePass: !0
		}));
		i.position.set(e, t + .9, n), i.layers.set(1), this.root.add(i), this.slashes.push({
			mesh: i,
			life: .24,
			direction: r.clone().normalize()
		});
	}
	impact(e, t, n, r) {
		for (let r = 0; r < 8; r++) {
			let i = r * Math.PI / 4;
			this.emit(e, t + .9, n, "#fff3c4", r % 2 ? .1 : .16, Math.cos(i) * 4, Math.sin(i) * 4, 0, .1, 0);
		}
		let i = r === "boulder" || r === "ruin_pillar" || r.startsWith("nature_") && /iron|copper|tin|coal|stone|quartz|geode|granite/.test(r), a = r === "blue_slime", o = r.startsWith("animal_"), s = i ? [
			"#d8d9ca",
			"#9fa7a5",
			"#f7e6bc"
		] : a ? [
			"#4ccae0",
			"#a8f2ec",
			"#2797bd"
		] : o ? [
			"#d7bf97",
			"#a28a70",
			"#f1ddbd"
		] : [
			"#a6dc5d",
			"#5ba74a",
			"#b8864f"
		];
		for (let r = 0; r < 24; r++) {
			let i = this.rng() * Math.PI * 2, a = .8 + this.rng() * 2.5;
			this.emit(e, t + .5 + this.rng() * 1.1, n, s[r % 3], .07 + this.rng() * .11, Math.cos(i) * a, 1.3 + this.rng() * 3, Math.sin(i) * a, .35 + this.rng() * .55, 7);
		}
		this.ring(e, t + .08, n, i ? "#e9d8af" : a ? "#80dfeb" : "#d8cf91", .7, 12);
	}
	station(e, t, n, r) {
		for (let i = 0; i < 3; i++) this.emit(e + (this.rng() - .5) * .5, t + 1, n + (this.rng() - .5) * .5, r ? "#ffd48a" : "#dbc092", .055, (this.rng() - .5) * .3, .8 + this.rng() * .4, (this.rng() - .5) * .3, .3, r ? -.3 : 2);
	}
	finisher(e, t, n) {
		this.ring(e, t + .12, n, "#ffe5a6", 4.2, 24);
	}
	ring(e, t, n, r, i, a) {
		for (let o = 0; o < a; o++) {
			let s = o / a * Math.PI * 2;
			this.emit(e + Math.cos(s) * .25, t, n + Math.sin(s) * .25, r, .09, Math.cos(s) * i, .1, Math.sin(s) * i, .35, 0);
		}
	}
	trackPlayer(e, t, n, r = e.y) {
		let i = n ? Math.max(e.y, r) : e.y;
		this.stepReady ||= (this.lastStep.copy(e), !0), !this.wasGrounded && t && this.ring(e.x, i + .06, e.z, n ? "#b1e8db" : "#d9d0ab", 2.6, 20);
		let a = Math.hypot(e.x - this.lastStep.x, e.z - this.lastStep.z);
		if (a > .85 && t) {
			if (a < 4) {
				if (n) this.ring(e.x, i + .09, e.z, "#90d6dc", .8, 8);
				else for (let t = 0; t < 3; t++) this.emit(e.x + (this.rng() - .5) * .3, e.y + .05, e.z, "#c4c09b", .08 + this.rng() * .06, (this.rng() - .5) * .6, .4, (this.rng() - .5) * .6, .28, .3);
			}
			this.lastStep.copy(e);
		}
		this.wasGrounded = t;
	}
	update(e, t, n) {
		this.sparkleTime += e, this.sparkleTime > .12 && (this.sparkleTime = 0, this.emit(n.x + (this.rng() - .5) * .7, n.y, n.z + (this.rng() - .5) * .7, this.rng() > .5 ? "#ffe5a6" : "#f6b950", .055, 0, .5 + this.rng() * .3, 0, .65, 0)), t.getWorldQuaternion(this.dummy.quaternion);
		let r = 0;
		for (let t of this.particles) t.life -= e, !(t.life <= 0) && (t.velocity.y -= t.gravity * e, t.position.addScaledVector(t.velocity, e), this.dummy.position.copy(t.position), this.dummy.scale.setScalar(t.size * Math.min(1, t.life / t.total * 2)), this.dummy.updateMatrix(), this.mesh.setMatrixAt(r, this.dummy.matrix), this.mesh.setColorAt(r, t.color), this.particles[r++] = t);
		this.particles.length = r, this.mesh.count = r, this.mesh.instanceMatrix.needsUpdate = !0, this.mesh.instanceColor && (this.mesh.instanceColor.needsUpdate = !0);
		for (let n = this.slashes.length - 1; n >= 0; n--) {
			let r = this.slashes[n];
			if (r.life -= e, r.life <= 0) this.root.remove(r.mesh), r.mesh.geometry.dispose(), r.mesh.material.dispose(), this.slashes.splice(n, 1);
			else {
				t.getWorldQuaternion(r.mesh.quaternion);
				let e = r.direction.clone().applyQuaternion(r.mesh.quaternion.clone().invert());
				r.mesh.rotateZ(Math.atan2(e.y, e.x)), r.mesh.material.opacity = Math.min(1, r.life * 7), r.mesh.scale.setScalar(1.2 - r.life);
			}
		}
	}
}, lr = [
	{
		x: -12,
		z: -8,
		art: "lm_council_table",
		text: "Những bàn tay cùng khắc vào đá. Mỗi dấu ấn giữ một phần ký ức của rừng."
	},
	{
		x: 12,
		z: -8,
		art: "furn_rune_pillar",
		text: "Ánh lam chảy qua làng, qua ruộng và những mái nhà. Mạch sống nhờ được chăm sóc."
	},
	{
		x: 0,
		z: -22,
		art: "furn_rune_bench",
		text: "Một hạt giống còn nằm trong lòng rễ. Có người vẫn đang chờ người gieo trở lại."
	}
];
function ur(e, t) {
	return Math.abs(e) < 3 && t > -26 && t < 17 || Math.abs(t + 8) < 3 && Math.abs(e) < 18 || lr.some((n) => Math.abs(e - n.x) < 5 && Math.abs(t - n.z) < 5);
}
var dr = class {
	game;
	root = new x();
	terrain;
	cards = [];
	textures = [];
	geometries = [];
	materials = [];
	hud = document.createElement("div");
	veil = document.createElement("div");
	constructor(e, t) {
		this.game = t, this.terrain = new We({
			...e.preset,
			forestLandscape: !1,
			chapterOne: !1,
			waterLevel: -100
		}, e.seed), this.terrain.heightAt = (e, t) => ur(e, t) ? 0 : 20;
		let r = new d(1.97, .4, 1.97), i = new u({ color: "#b68c62" }), a = [];
		for (let e = -18; e <= 18; e += 2) for (let t = -26; t <= 16; t += 2) ur(e, t) && a.push({
			x: e,
			z: t
		});
		let o = new n(r, i, a.length), s = new ne();
		a.forEach((e, t) => o.setMatrixAt(t, s.makeTranslation(e.x, -.2, e.z))), this.root.add(o), this.geometries.push(r), this.materials.push(i);
		for (let e of lr) {
			let t = st[e.art];
			if (!t) continue;
			let n = (e, t = !1) => {
				let n = new N().load(e);
				return n.colorSpace = t ? "" : M, n.magFilter = n.minFilter = b, n.generateMipmaps = !1, this.textures.push(n), n;
			}, r = new j(5, 5);
			r.translate(0, 5 * (t.foot - .5), 0);
			let i = k(n(t.world), n(t.world.replace(".png", "-normal.png"), !0));
			i.color.set("#e3bc85");
			let a = new w(r, i);
			a.layers.set(1), a.position.set(e.x, 0, e.z), this.root.add(a), this.cards.push(a), this.geometries.push(r), this.materials.push(i);
		}
		let c = new ue("#ffdb99", 12, 70, 1);
		c.position.set(0, 8, -5), c.layers.enable(1), this.root.add(c), this.hud.className = "chapter-memory-hud", this.hud.hidden = !0, this.veil.className = "chapter-memory-veil", this.veil.hidden = !0, this.veil.setAttribute("aria-hidden", "true"), document.body.append(this.hud, this.veil);
	}
	interact(e) {
		let t = this.game;
		if (!t.story.dream.active) return !1;
		let n = lr.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4);
		return n >= 0 ? (t.story.dream.visited.includes(n) || t.story.dream.visited.push(n), t.chapter.notices.push(lr[n].text), t.story.dream.visited.length === 3 && t.chapter.leaveDream(!0)) : Math.hypot(e.x, e.z - 12) < 4 ? t.chapter.leaveDream(!1) : t.chapter.notices.push("Gần một dấu tích, bấm G để nhớ lại. Lối về ở phía nam."), !0;
	}
	update(e) {
		let t = this.game.story.dream;
		if (this.root.visible = t.active, this.hud.hidden = !t.active, this.veil.hidden = !t.active, t.active) {
			this.hud.textContent = "KÝ ỨC LAM ẤN · " + Math.ceil(t.remaining) + " giây · " + t.visited.length + "/3 dấu tích · G: nhớ lại / trở về";
			for (let t of this.cards) e.getWorldQuaternion(t.quaternion);
		}
	}
	dispose() {
		this.hud.remove(), this.veil.remove(), this.geometries.forEach((e) => e.dispose()), this.materials.forEach((e) => e.dispose()), this.textures.forEach((e) => e.dispose()), this.root.removeFromParent();
	}
};
// src/openworld/chapter-test-panel.ts
function fr(e, t, n) {
	let r = new URLSearchParams(location.search);
	if (r.get("preview") !== "1" || r.get("debug") !== "1" || r.get("test") !== "1") return () => {};
	let i = document.createElement("details");
	i.className = "chapter-test-panel";
	let a = document.createElement("summary");
	a.textContent = "QA · Cảnh thử spec", i.append(a);
	let o = document.createElement("select");
	o.setAttribute("aria-label", "Cảnh thử spec");
	for (let [e, t] of [
		["bells", "M1 · Chuông Mộc Linh"],
		["circle", "M1 · Vòng Đá"],
		["valley", "M1 · Khai thác / Bàn Khắc"],
		["tower", "M2 · Thiên Cầu"],
		["lake", "M2 · Hồ Gương"],
		["temple", "M3 · Cột Thanh Tẩy"],
		["roots", "M4 · Thủ Hộ Rễ"],
		["root_cave", "M1 · Hang Rễ / Nhựa Lam"],
		["crystal_cave", "M2 · Hang Tinh Thạch"],
		["memory", "M4 · Giấc Mơ Rễ"],
		["seed", "M4 · Hạt ba ngày"],
		["bridge", "M5 · Cầu Đá Cổ"],
		["dam", "M5 · Đập Hải Ly"],
		["flowers", "M5 · Đom đóm"],
		["moon_gate", "M5 · Cổng Nguyệt"],
		["wolf_cave", "M5 · Cứu Khải"],
		["town", "M5 · Cư dân Bến Lau"]
	]) {
		let n = document.createElement("option");
		n.value = e, n.textContent = t, o.append(n);
	}
	let s = document.createElement("button");
	s.textContent = "Bắt đầu cảnh thử", s.onclick = () => {
		for (let t of Tn) e.tutorial.mark(t.id);
		for (let t of [
			"stele",
			"ember",
			"elder",
			"roof"
		]) e.story.mark(t);
		e.house ??= {
			x: 70,
			y: 0,
			z: 50
		}, e.debugInventory = !0, e.progressStory(), e.story.mark("knock"), e.chapter.puzzles.guide = 3, e.survival.elapsed += (20 - e.survival.hour + 24) % 24 / 24 * 1200, e.survival.weather = "clear";
		let n = o.value;
		if (n !== "bells") {
			for (let t of Ut) for (let n of t) e.chapter.puzzles.bell(n);
			e.chapter.progressStory();
		}
		if ([
			"roots",
			"memory",
			"seed"
		].includes(n)) {
			for (let t of Gt) e.chapter.puzzles.menhir(t);
			for (let t of [
				1,
				2,
				3
			]) e.chapter.takeShard(t);
			n !== "memory" && e.story.mark("dream"), n === "memory" && (e.survival.elapsed = 7800), n === "seed" && (e.story.mark("heart"), e.realm.level = Math.max(1, e.realm.level), e.realm.residents = [{
				id: "qa:a",
				name: "Cư dân A",
				role: "farmer"
			}, {
				id: "qa:b",
				name: "Cư dân B",
				role: "farmer"
			}], e.structures.some((e) => e.id === "qa:pillar") || e.structures.push({
				id: "qa:pillar",
				kind: "rune_pillar",
				x: 70,
				y: 0,
				z: 50
			})), e.progressStory();
		}
		n === "moon_gate" && (e.survival.elapsed = 7800);
		for (let t of [
			"wood",
			"stone",
			"plank",
			"charcoal",
			"lam_crystal_shard",
			"lam_sap",
			"seal_light",
			"seal_grow",
			"seal_shield",
			"seal_bind",
			"seal_bolt",
			"glass_bottle"
		]) e.activeHomestead.add(e.supplies, t, 50);
		e.survival.gear.some((e) => e.id === "iron_pick") || e.survival.grantCrafted("iron_pick"), n === "wolf_cave" && (e.chapter.hunterTrail = !0, e.survival.gear.some((e) => e.id === "steel_sword") || e.survival.grantCrafted("steel_sword")), e.hp = e.survival.maxHp, e.magic.mana = e.magic.maxMana, e.survival.stamina = 100;
		let r = E(e.worldGeneration);
		t({
			bells: {
				x: 40,
				y: 0,
				z: -85
			},
			circle: {
				x: -18,
				y: 0,
				z: -164
			},
			valley: {
				x: 70,
				y: 0,
				z: 50
			},
			tower: {
				x: -268,
				y: 0,
				z: -255
			},
			lake: {
				x: -220,
				y: 0,
				z: 83
			},
			temple: {
				x: -470,
				y: 0,
				z: 468
			},
			roots: {
				x: 0,
				y: 0,
				z: -552
			},
			root_cave: {
				x: 16,
				y: 0,
				z: -4
			},
			crystal_cave: {
				x: 420,
				y: 0,
				z: -376
			},
			memory: {
				x: -18,
				y: 0,
				z: -169
			},
			seed: {
				x: 73,
				y: 0,
				z: 50
			},
			bridge: {
				x: 142,
				y: 0,
				z: -26
			},
			dam: {
				x: r.x + 3,
				y: 0,
				z: r.z
			},
			flowers: {
				x: 116,
				y: 0,
				z: 85
			},
			moon_gate: {
				x: -200,
				y: 0,
				z: -415
			},
			wolf_cave: {
				x: 270,
				y: 0,
				z: 304
			},
			town: {
				x: -80,
				y: 0,
				z: 0
			}
		}[n]), i.open = !1;
	}, i.append(o, s);
	let c = (e, t) => {
		let n = document.createElement("button");
		n.textContent = e, n.onclick = () => {
			t(), i.open = !1;
		}, i.append(n);
	};
	for (let [e, t] of [
		["room", "Tới nguồn sáng trong hang"],
		["sap", "Tới rễ nhỏ Nhựa Lam"],
		["ore", "Tới Lam Tinh trong hang"],
		["hunter", "Tới chỗ Khải"],
		["entry", "Về vạch cửa hang"]
	]) c(t, () => {
		n?.(e);
	});
	return c("Qua một ngày thử", () => {
		e.survival.elapsed += 1200, e.hp = e.survival.maxHp, e.survival.stamina = 100, e.magic.mana = e.magic.maxMana;
	}), document.body.append(i), () => i.remove();
}
// src/openworld/chapter-magic-view.ts
var pr = {
	"light-orb": [
		6,
		1.1,
		1.1
	],
	"leaf-shield": [
		8,
		3.1,
		3.1
	],
	"cast-ring": [
		8,
		2.8,
		1.4
	],
	"root-bind": [
		8,
		3.4,
		3.4
	],
	"grow-burst": [
		8,
		3.8,
		3.8
	],
	"reveal-pulse": [
		10,
		10,
		5
	],
	"root-eruption": [
		8,
		2.5,
		2.6
	],
	purify: [
		10,
		2.7,
		3.6
	],
	"bolt-impact": [
		7,
		2,
		2
	],
	"crystal-shatter": [
		8,
		2.6,
		2.6
	],
	"puzzle-success": [
		12,
		3.8,
		3.8
	],
	"shield-break": [
		4,
		3.3,
		3.3
	],
	"eye-glyph": [
		4,
		1,
		1
	],
	gate: [
		12,
		2.5,
		4.2
	]
}, mr = class {
	root = new x();
	materials = /* @__PURE__ */ new Map();
	bursts = [];
	orb = this.card("light-orb");
	shield = this.card("leaf-shield");
	lamp = new ue("#92e7e1", 9, 14, 1.5);
	bridge = new x();
	branchGeometry = new Fe(.15, .22, 1, 5);
	branchMaterial = new u({ color: "#918069" });
	bridgeKey = "";
	time = 0;
	constructor() {
		this.lamp.layers.enable(1), this.orb.visible = this.shield.visible = this.lamp.visible = !1, this.root.add(this.lamp, this.bridge);
	}
	card(e) {
		let t = this.materials.get(e);
		if (!t) {
			let n = new N().load("/openworld-art/v39/spell-" + e + ".png");
			n.colorSpace = M, n.magFilter = n.minFilter = b, n.generateMipmaps = !1, t = new o({
				map: n,
				transparent: !0,
				depthWrite: !1
			}), this.materials.set(e, t);
		}
		let [, n, r] = pr[e], i = new w(new j(n, r), t);
		return this.root.add(i), i;
	}
	frame(e, t, n) {
		if (e.userData.frame === n) return;
		let r = e.geometry.attributes.uv, i = pr[t][0];
		for (let e = 0; e < 4; e++) r.setX(e, (n + e % 2) / i);
		r.needsUpdate = !0, e.userData.frame = n;
	}
	burst(e, t, n, r, i = !1) {
		let a = this.card(e);
		a.position.set(t.x, t.y + n, t.z), this.bursts.push({
			id: e,
			mesh: a,
			elapsed: 0,
			duration: r,
			reverse: i
		});
	}
	arrival(e) {
		this.burst("gate", e, 1.9, 1, !0);
	}
	departure(e) {
		this.burst("gate", e, 1.9, 1);
	}
	update(e, t, n, r) {
		this.time += r, this.orb.visible = this.lamp.visible = e.magic.hasBuff("light"), this.orb.position.set(t.x + .65, t.y + 1.9 + Math.sin(this.time * 3) * .12, t.z), this.lamp.position.copy(this.orb.position), this.shield.visible && !e.magic.hasBuff("shield") && this.burst("shield-break", t, .85, .35), this.shield.visible = e.magic.hasBuff("shield"), this.shield.position.set(t.x, t.y + .85, t.z), n.getWorldQuaternion(this.orb.quaternion), n.getWorldQuaternion(this.shield.quaternion), this.frame(this.orb, "light-orb", Math.floor(this.time * 8) % 6), this.frame(this.shield, "leaf-shield", Math.floor(this.time * 10) % 8);
		for (let n of e.chapter.spellEvents.splice(0)) n.id === "gate" ? this.arrival(t) : (this.burst("cast-ring", n.from, .12, 8 / 12), n.id === "grow" && this.burst("grow-burst", n.target, 1, .8), n.id === "bind" && this.burst("root-bind", n.target, 1.15, 2), n.id === "sight" && (this.burst("reveal-pulse", n.from, .25, .9), this.burst("eye-glyph", n.from, 2.3, .8)));
		for (let { id: t, at: n } of e.chapter.effects.splice(0)) t === "bolt-impact" ? this.burst(t, n, 0, .45) : t === "root-eruption" ? this.burst(t, n, .78, .55) : t === "purify" ? this.burst(t, n, 1.25, 1) : this.burst(t, n, 1, t === "puzzle-success" ? 1 : .65);
		for (let e = this.bursts.length - 1; e >= 0; e--) {
			let t = this.bursts[e];
			if (t.elapsed += r, t.elapsed >= t.duration) {
				t.mesh.removeFromParent(), t.mesh.geometry.dispose(), this.bursts.splice(e, 1);
				continue;
			}
			let i = pr[t.id][0], a = Math.floor(t.elapsed / t.duration * i);
			this.frame(t.mesh, t.id, t.reverse ? i - 1 - a : a), n.getWorldQuaternion(t.mesh.quaternion);
		}
		let i = e.chapter.bridge, a = i ? [
			i.from.x,
			i.from.z,
			i.to.x,
			i.to.z
		].join(":") : "";
		if (a !== this.bridgeKey && (this.bridgeKey = a, this.bridge.clear(), i)) {
			let e = i.to.x - i.from.x, t = i.to.z - i.from.z;
			for (let n = 0; n < 12; n++) {
				let r = new w(this.branchGeometry, this.branchMaterial);
				r.position.set(i.from.x + e * n / 11, Math.max(i.from.y, i.to.y) + .05, i.from.z + t * n / 11), r.rotation.z = Math.PI / 2, r.rotation.y = Math.atan2(e, t) + Math.PI / 2, r.scale.y = 2.2, this.bridge.add(r);
			}
		}
	}
	dispose() {
		for (let e of [
			this.orb,
			this.shield,
			...this.bursts.map((e) => e.mesh)
		]) e.geometry.dispose();
		for (let e of this.materials.values()) e.map?.dispose(), e.dispose();
		this.branchGeometry.dispose(), this.branchMaterial.dispose(), this.root.removeFromParent();
	}
}, hr = Be, gr = class {
	g;
	cave;
	toast;
	save;
	crystal;
	root = new x();
	key = "";
	points = [];
	cards = [];
	textures = [];
	held = -1;
	progress = 0;
	resinDay = 0;
	mirrorPoints = [];
	beam = null;
	beamSignature = "";
	doorMesh;
	resources = [];
	lastPoint = {
		x: 0,
		y: 0,
		z: 0
	};
	hint = document.createElement("button");
	constructor(e, t, n, r, i) {
		this.g = e, this.cave = t, this.toast = n, this.save = r, this.crystal = i, this.hint.className = "chapter-cave-hint", this.hint.hidden = !0, this.hint.type = "button", this.hint.onpointerdown = (e) => {
			e.preventDefault(), e.stopPropagation(), this.hint.setPointerCapture(e.pointerId), this.interact(this.lastPoint);
		}, this.hint.onpointerup = this.hint.onpointercancel = () => this.release(), this.hint.onkeydown = (e) => {
			e.code !== "Space" && e.code !== "Enter" || e.repeat || (e.preventDefault(), e.stopPropagation(), this.interact(this.lastPoint));
		}, this.hint.onkeyup = (e) => {
			(e.code === "Space" || e.code === "Enter") && this.release();
		}, document.body.append(this.hint);
	}
	doorTime = 0;
	beamTravel = 0;
	beamMotes = null;
	beamPath = [];
	releaseMotes() {
		this.beamMotes?.geometry.dispose(), this.beamMotes?.material.dispose(), this.beamMotes?.removeFromParent(), this.beamMotes = null;
	}
	advanceBeam(e) {
		let t = this.beamMotes, n = this.beamPath.length - 1;
		if (!t || n < 1) return;
		this.beamTravel = (this.beamTravel + e * 2) % n;
		let r = t.geometry.getAttribute("position");
		for (let e = 0; e < r.count; e++) {
			let t = (this.beamTravel + e * 1.5) % n, i = Math.floor(t), a = t - i, o = this.beamPath[i], s = this.beamPath[i + 1];
			r.setXYZ(e, o.x + (s.x - o.x) * a, o.y + (s.y - o.y) * a, o.z + (s.z - o.z) * a);
		}
		r.needsUpdate = !0;
	}
	stateAtlas(e, t, n, r) {
		let i = new N().load("/openworld-art/v39/" + t + ".png");
		i.colorSpace = M, i.minFilter = i.magFilter = b, i.generateMipmaps = !1, i.repeat.set(1 / n, 1 / r), this.textures.push(i), e.material.map = i;
	}
	get kind() {
		let e = this.cave.door, t = ee(this.g.chapter.damChoice, this.g.worldGeneration);
		return t && e.x === t.x && e.z === t.z ? "beaver" : e.x === 16 && e.z === -8 ? "roots" : e.x === 420 && e.z === -380 ? "crystal" : e.x === Re.x && e.z === Re.z ? "wolf" : null;
	}
	clear() {
		this.releaseMotes(), this.beamPath = [];
		for (let e of this.cards) e.geometry.dispose(), e.material.dispose();
		this.cards = [], this.textures.forEach((e) => e.dispose()), this.textures = [], this.root.clear(), this.beam?.geometry.dispose(), (this.beam?.material)?.dispose(), this.beam = null, this.beamSignature = "", this.mirrorPoints = [], this.doorMesh = void 0, this.resources = [], this.held = -1, this.progress = 0;
	}
	card(e, t, n) {
		let r = st[e], i = r ? null : at(e);
		if (!r && !i) return;
		let a = (e, t = !1) => {
			let n = new N().load(e);
			return n.colorSpace = t ? "" : M, n.minFilter = n.magFilter = b, n.generateMipmaps = !1, this.textures.push(n), n;
		}, o = new j(n, n);
		o.translate(0, n * ((r?.foot ?? 1) - .5), 0);
		let s = new w(o, k(i?.map ?? a(r.world), i?.normalMap ?? a(r.world.replace(".png", "-normal.png"), !0)));
		return s.layers.set(1), s.position.set(t.x, this.cave.terrain.heightAt(t.x, t.z), t.z), this.cards.push(s), this.root.add(s), s;
	}
	sync() {
		if (this.key !== this.cave.spaceId) {
			if (this.clear(), this.key = this.cave.spaceId, this.points = hr(this.cave.layout), this.kind === "beaver") {
				let e = this.points[0];
				if (e) {
					let t = {
						...e,
						id: "chapter:beaver:crystal",
						kind: "nature_lam_crystal_l",
						item: "lam_crystal",
						count: 5,
						days: 7,
						hits: 5,
						tool: "pick",
						tier: 2,
						space: "beaver_cave",
						size: 3
					};
					this.resources.push(t);
					let n = this.card(t.kind, t, 3);
					n && (n.userData.resource = t);
				}
			} else if (this.kind === "wolf") {
				if (this.points[0]) {
					let e = this.card("npc_hunter_khai_wounded", this.points[0], 3);
					e && (e.userData.hunter = !0);
				}
			} else if (this.kind === "roots") {
				for (let [e, t] of this.points.entries()) this.card(e === 3 ? "lam_sap_root" : "nature_glow_mushroom", t, e === 3 ? 3 : 1.8);
				this.points[2] && this.card("lm_mural_eight", this.points[2], 5);
			} else if (this.kind === "crystal" && this.cave.chapterRoom) {
				let e = this.cave.chapterRoom;
				this.points = [Me(e, 0, 2)], this.mirrorPoints = Vt.map((t) => Me(e, t.x, t.z));
				for (let [e, t] of this.mirrorPoints.entries()) {
					let n = this.card("lm_crystal_mirror", t, 2.1);
					n && (n.userData.mirror = e, this.stateAtlas(n, "crystal-mirror-states", 4, 2));
				}
				let t = Me(e, 4, 4), n = this.card("lm_rune_door", t, 3.8);
				n && this.stateAtlas(n, "rune-door-states", 9, 1), this.doorMesh = n, this.doorTime = +!!this.g.chapter.puzzles.solved.has("crystal"), this.g.chapter.crystalDrop = {
					...t,
					y: this.cave.terrain.heightAt(t.x, t.z)
				}, this.resources = oe(this.cave.layout, e);
				for (let e of this.resources) {
					let t = this.card(e.kind, e, e.size);
					t && (t.userData.resource = e);
				}
			}
		}
	}
	hit(e, t) {
		if (!this.cave.active || this.kind !== "crystal" && this.kind !== "beaver") return !1;
		this.sync();
		let n = this.resources.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 1.6 && this.g.chapter.resources.available(t, this.g.survival.day, this.g.survival.hour));
		return n ? (this.toast(this.g.chapter.harvest(n, t, {
			heightAt: (e, t) => this.cave.terrain.heightAt(e, t),
			waterLevel: this.cave.terrain.preset.waterLevel,
			blocked: () => !1
		})), this.save(), !0) : !1;
	}
	interact(e) {
		if (!this.cave.active || !this.kind) return !1;
		if (this.sync(), this.hit(e, e)) return !0;
		if (this.kind === "crystal") {
			let t = this.mirrorPoints.map((t, n) => ({
				i: n,
				d: Math.hypot(t.x - e.x, t.z - e.z)
			})).filter((e) => e.d < 1.6).sort((e, t) => e.d - t.d)[0]?.i ?? -1;
			if (t >= 0) {
				let n = this.g.chapter.puzzles, r = t === 2 && !n.crystalClean ? n.cleanCrystal(this.g.magic.hasBuff("light")) : n.rotateMirror(t);
				return this.toast(this.g.chapter.applyPuzzle(r, e)), this.save(), !0;
			}
		}
		let t = this.points.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 3);
		if (t < 0 || this.kind === "beaver") return !1;
		if (this.kind === "crystal") return t === 0 && this.crystal(), t === 0;
		if (this.kind === "wolf") return t === 0 ? this.g.story.sideDone.has("side:hunter_lost") ? (this.toast("Khải đã trở về Bến Lau hoặc làng của bạn."), !0) : this.cave.fauna.animals.size ? (this.toast("Hai con sói vẫn canh hang. Hãy đánh đuổi chúng trước."), !0) : (this.g.chapter.finishSide("side:hunter_lost"), this.g.chapter.progressStory(), this.toast("Đã cứu Khải. Anh trao cung tốt; khi làng có chỗ ngủ, anh sẽ làm vệ binh."), this.save(), !0) : !1;
		if (t === 3) {
			let t = "chapter:root_sap:0", n = this.g.chapter.resources;
			return this.g.survival.day < (n.harvested.get(t) ?? 0) ? (this.toast("Nhựa rễ đang tụ lại. Quay lại vào ngày mai."), !0) : (n.harvested.set(t, this.g.survival.day + 1), this.g.loot.spawn({ lam_sap: 1 }, e, this.cave.spaceId), this.toast("Một giọt Nhựa Lam rơi xuống · R để nhặt."), this.save(), !0);
		}
		return this.g.chapter.puzzles.muralLit[t] ? (this.toast(this.g.chapter.puzzles.solved.has("mural") ? "Bích họa: Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn." : "Nấm này đã sáng."), !0) : (this.held = t, this.progress = 0, this.toast("Giữ G trong hai giây bên nấm để truyền Tàn Lửa."), !0);
	}
	release() {
		this.held = -1, this.progress = 0;
	}
	update(e, t, n) {
		if (this.lastPoint = { ...e }, this.root.visible = this.cave.active && !!this.kind, this.hint.hidden = !this.root.visible, !this.root.visible) {
			this.release();
			return;
		}
		this.sync();
		for (let e of this.cards) t.getWorldQuaternion(e.quaternion), e.userData.hunter && (e.visible = !this.g.story.sideDone.has("side:hunter_lost")), e.userData.resource && (e.visible = this.g.chapter.resources.available(e.userData.resource, this.g.survival.day, this.g.survival.hour));
		if (this.kind === "crystal" && this.cave.chapterRoom) {
			let e = this.g.chapter.puzzles, t = e.mirrors.join(":") + ":" + e.crystalClean;
			if (t !== this.beamSignature) {
				for (let t of this.cards) {
					let n = t.userData.mirror;
					n !== void 0 && t.material.map.offset.set(e.mirrors[n] / 4, n === 2 && !e.crystalClean ? 0 : .5);
				}
				this.beamSignature = t, this.beam?.geometry.dispose(), (this.beam?.material)?.dispose(), this.beam?.removeFromParent();
				let n = e.crystalBeam().points.map((e) => {
					let t = Me(this.cave.chapterRoom, e.x, e.z);
					return new O(t.x, this.cave.terrain.heightAt(t.x, t.z) + 1.2, t.z);
				});
				if (this.beam = new h(new l().setFromPoints(n), new v({ color: "#adfff3" })), this.root.add(this.beam), this.releaseMotes(), this.beamPath = n, this.beamTravel = 0, n.length > 1) {
					let e = new l();
					e.setAttribute("position", new Le(new Float32Array(3 * Math.ceil((n.length - 1) / 1.5)), 3)), this.beamMotes = new Te(e, new Ge({
						color: "#e8ffff",
						size: .15,
						depthWrite: !1
					})), this.beamMotes.frustumCulled = !1, this.root.add(this.beamMotes);
				}
			}
			if (this.advanceBeam(n), this.doorMesh) {
				let t = e.solved.has("crystal");
				this.doorTime = t ? Math.min(1, this.doorTime + n) : 0;
				let r = t ? Math.min(8, 1 + Math.floor(this.doorTime * 8)) : 0;
				this.doorMesh.material.map.offset.x = r / 9;
			}
		}
		let r = this.points.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 3);
		if (this.hint.textContent = this.kind === "beaver" ? "Cụm Lam Tinh lớn trong hang · cầm cuốc sắt, đánh hoặc G ở gần" : this.kind === "wolf" ? "Tìm Khải ở sâu trong hang · đánh đuổi hai sói · G để cứu" : this.kind === "crystal" ? this.g.chapter.puzzles.solved.has("crystal") ? "Cửa rune đã mở · tìm Mảnh Ấn phía đông nam · R để nhặt" : "Tìm cụm pha lê · G để xoay gương" : r === 3 ? "G · Hứng Nhựa Lam" : r >= 0 ? "Giữ G · truyền Tàn Lửa " + Math.floor(this.progress / 2 * 100) + "%" : "Tìm ba nấm rễ và nguồn Nhựa Lam trong hang", !(this.held < 0)) {
			if (r !== this.held || n === 0) r !== this.held && this.release();
			else if (this.progress += n * this.g.chapter.runeLearningRate, this.progress >= 2) {
				let t = this.g.chapter.puzzles.lightMural(this.held, this.g.story.hasEmber);
				this.toast(this.g.chapter.applyPuzzle(t, e)), this.save(), this.release();
			}
		}
	}
	dispose() {
		this.clear(), this.hint.remove(), this.root.removeFromParent();
	}
};
// src/openworld/chapter-encounter-view.ts
function _r(e) {
	let t = document.createElement("canvas");
	t.width = t.height = 48;
	let n = t.getContext("2d");
	n.fillStyle = "white";
	for (let t = 0; t < 48; t++) for (let r = 0; r < 48; r++) {
		let i = r - 23.5, a = t - 23.5, o = Math.hypot(i, a), s = o >= 21 && o < 24, c;
		switch (e) {
			case "charge":
				c = r < 2 || r >= 46 || Math.abs(t % 14 - (11 - Math.abs(i) / 2)) < 1.5;
				break;
			case "sweep":
				c = r < 2 || r >= 46 || Math.abs(i - Math.sin(t / 5) * 7) < 2 || Math.abs(Math.abs(i) - t % 12) < 1;
				break;
			case "surface":
				c = s || [
					[
						-7,
						5,
						4
					],
					[
						6,
						-6,
						5
					],
					[
						7,
						9,
						2
					]
				].some(([e, t, n]) => Math.abs(Math.hypot(i - e, a - t) - n) < 1);
				break;
			case "wave":
				c = s || Math.abs(o - 18 - Math.sin(Math.atan2(a, i) * 8)) < 1;
				break;
			case "roar":
				c = s || Math.abs(o - 15) < 1 || Math.abs(o - 8) < 1;
				break;
			case "roots":
				c = s || o < 21 && Math.abs(Math.sin(Math.atan2(a, i) * 4 + o / 7)) * o < 1.5;
				break;
			case "tail":
				c = s || Math.abs(o - 15) < 1.5 && a > 0;
				break;
			default: c = s || Math.abs(Math.abs(i) + Math.abs(a) - 8) < 1.5;
		}
		c && n.fillRect(r, t, 1, 1);
	}
	let r = new T(t);
	return r.magFilter = b, r;
}
var vr = class {
	mudWave = (() => {
		let e = new N().load("/openworld-art/v39/spell-mud-wave.png");
		return e.colorSpace = M, e.magFilter = e.minFilter = b, e.repeat.x = 1 / 8, e;
	})();
	patterns = Object.fromEntries([
		"charge",
		"roots",
		"surface",
		"wave",
		"roar",
		"tail",
		"sweep",
		"slam"
	].map((e) => [e, _r(e)]));
	root = new x();
	actors = /* @__PURE__ */ new Map();
	auras = /* @__PURE__ */ new Map();
	warnings = [];
	time = 0;
	glob = new Oe(.25, 8, 6);
	circle = new Ae(.84, 1, 32);
	square = new j(1, 1);
	materials = [new o({
		color: "#ed9874",
		transparent: !0,
		opacity: .55,
		depthWrite: !1,
		side: 2
	}), new o({
		color: "#d0eb9f",
		transparent: !0,
		opacity: .55,
		depthWrite: !1,
		side: 2
	})];
	shield = new w(new Oe(3.5, 12, 8), new o({
		color: "#a5e58a",
		wireframe: !0,
		transparent: !0,
		opacity: .28,
		depthWrite: !1
	}));
	hud = document.createElement("div");
	constructor() {
		this.root.name = "chapter-encounters", this.shield.visible = !1, this.root.add(this.shield), this.hud.className = "chapter-boss-hud", this.hud.hidden = !0, this.hud.innerHTML = "<strong></strong><meter min=\"0\" value=\"1\" max=\"1\" aria-label=\"Máu boss\"></meter><small></small>", document.body.append(this.hud);
	}
	update(e, t, n, r, i) {
		if (this.root.visible = i, this.hud.hidden = !0, i) {
			this.time += r;
			for (let [r, i] of e.bosses) {
				let a = vt[r], s = Math.atan2(t.x - i.x, t.z - i.z) - Math.atan2(n.position.x - i.x, n.position.z - i.z), c = Math.cos(s) > .55 ? 0 : Math.cos(s) < -.55 ? 2 : 1, l = Vn(a.art, i.state === "windup" || i.phase >= 2 ? "act" : "walk", c, i.state === "idle" || i.state === "dead" ? 0 : Math.floor(this.time * (i.state === "windup" || i.phase >= 2 ? 6 : 4)) % 4, i.hp > 0 ? i.phase : 1);
				if (!l) continue;
				let u = this.actors.get(r);
				if (!u) {
					let e = new j(a.size, a.size);
					e.translate(0, a.size * .39, 0), u = new w(e, k(l.map, l.normalMap)), u.layers.set(1), this.actors.set(r, u), this.root.add(u);
				}
				let d = Math.hypot(i.x - t.x, i.z - t.z) < 45;
				u.visible = (i.hp > 0 && i.state !== "dive" || r === "roots" && e.defeated.has(r)) && d;
				let f = i.hp > 0 ? 1 + Math.max(0, i.phase - 1) * .045 : .65;
				u.scale.set(c === 1 && Math.sin(s) < 0 ? -f : f, f, 1), u.position.set(i.x, i.y, i.z), n.getWorldQuaternion(u.quaternion), u.material.map = l.map, u.material.normalMap = l.normalMap, u.material.userData.spriteNormalMap = l.normalMap, u.material.color.set(i.flash ? "#fff6dc" : i.enraged ? "#ffb487" : i.phase >= 2 ? "#fff0c2" : i.bound ? "#bfd9ad" : "#ffffff");
				let p = u.visible && i.hp > 0 && (i.phase >= 2 || i.enraged), m = this.auras.get(r);
				if (p && !m && (m = new w(new Ae(a.size * .62, a.size * .7, 20), new o({
					color: "#efb66d",
					transparent: !0,
					opacity: .45,
					depthWrite: !1,
					side: 2
				})), m.rotation.x = -Math.PI / 2, this.auras.set(r, m), this.root.add(m)), m && (m.visible = p, m.position.set(i.x, i.y + .05, i.z), m.scale.setScalar(1 + Math.sin(this.time * 5 + i.phase) * .08), m.rotation.z = this.time * .35, m.material.color.set(i.enraged ? "#ff805e" : i.phase >= 3 ? "#d6a4f2" : "#efb66d"), m.material.opacity = .28 + Math.sin(this.time * 7) * .08), r === "roots" && (this.shield.visible = u.visible && e.shielded(r), this.shield.position.set(i.x, i.y + 2, i.z), this.shield.rotation.y = this.time * .3), u.visible && i.hp > 0) {
					this.hud.hidden = !1, this.hud.querySelector("strong").textContent = a.name;
					let t = this.hud.querySelector("meter");
					t.max = a.hp, t.value = i.hp, this.hud.querySelector("small").textContent = Math.ceil(i.hp) + " / " + a.hp + (e.shielded(r) ? " · Khiên Lá — thắp đủ ba Đèn Rễ" : " · Pha " + i.phase + (i.enraged ? " · Cuồng nộ" : "") + (i.state === "windup" ? " · Né vùng báo đòn!" : ""));
				}
			}
			for (; this.warnings.length < e.telegraphs.length;) {
				let e = new w(this.square, this.materials[0].clone());
				this.root.add(e), this.warnings.push(e);
			}
			for (let [t, n] of this.warnings.entries()) {
				let r = e.telegraphs[t];
				if (n.visible = !!r, !r) continue;
				let i = e.bosses.get(r.boss), a = i?.y ?? 0, o = C.clamp(1 - r.remaining / r.duration, 0, 1), s = n.material;
				s.color.set(i?.enraged ? "#ff8066" : i && i.phase >= 3 ? "#d69af2" : i && i.phase >= 2 ? "#f1bd72" : r.kind === "surface" ? "#b4f7ff" : r.kind === "roar" ? "#d0eb9f" : "#ed9874"), s.opacity = r.kind === "surface" ? .55 + .2 * Math.sin(this.time * 12) : .65 + .25 * o;
				let c = r.kind === "wave" ? this.mudWave : r.kind === "glob" ? null : this.patterns[r.kind];
				r.kind === "wave" && (this.mudWave.offset.x = Math.min(7, Math.floor(o * 8)) / 8, s.color.set("#fff1d3")), s.map !== c && (s.map = c, s.needsUpdate = !0), n.geometry = r.kind === "glob" ? this.glob : this.square, n.position.set(r.x, a + .1, r.z);
				let l = r.angle ?? 0;
				if (n.rotation.set(-Math.PI / 2, 0, l), r.length !== void 0) n.position.x += Math.sin(l) * r.length / 2, n.position.z += Math.cos(l) * r.length / 2, n.scale.set(r.radius * 2, r.length, 1);
				else if (r.kind === "glob") n.rotation.set(0, 0, 0), n.scale.setScalar(1), n.position.set(C.lerp(r.fromX, r.x, o), a + .5 + Math.sin(o * Math.PI) * 4, C.lerp(r.fromZ, r.z, o));
				else {
					let e = 2 * r.radius * (r.kind === "wave" ? o : 1);
					n.scale.set(e, e, 1);
				}
			}
			for (let [t, n] of this.auras) e.bosses.has(t) || (n.geometry.dispose(), n.material.dispose(), n.removeFromParent(), this.auras.delete(t));
		}
	}
	dispose() {
		this.mudWave.dispose();
		for (let e of this.warnings) e.material.dispose();
		Object.values(this.patterns).forEach((e) => e.dispose()), this.shield.geometry.dispose(), this.shield.material.dispose(), this.hud.remove();
		for (let e of this.actors.values()) e.geometry.dispose(), e.material.dispose();
		for (let e of this.auras.values()) e.geometry.dispose(), e.material.dispose();
		this.glob.dispose(), this.circle.dispose(), this.square.dispose(), this.materials.forEach((e) => e.dispose()), this.root.removeFromParent();
	}
}, yr = class {
	g;
	c;
	dialog = document.createElement("dialog");
	timers = [];
	generation = 0;
	playing = !1;
	status = null;
	constructor(e, t) {
		this.g = e, this.c = t, this.dialog.className = "story-dialog chapter-dialog", this.dialog.setAttribute("aria-label", "Ấn Văn và dấu tích"), this.dialog.addEventListener("cancel", (e) => {
			e.preventDefault(), this.close();
		}), this.dialog.addEventListener("close", () => {
			this.dialog.open || (this.clearTimers(), document.querySelector("dialog[open]") || t.pause(!1), t.save());
		}), document.body.append(this.dialog);
	}
	get open() {
		return this.dialog.open;
	}
	clearTimers() {
		for (let e of this.timers) window.clearTimeout(e);
		this.timers = [], this.generation++, this.playing = !1, this.dialog.querySelectorAll(".ringing").forEach((e) => e.classList.remove("ringing"));
	}
	close() {
		this.clearTimers(), this.open && (this.dialog.close(), this.c.pause(!1), this.c.save());
	}
	key(e) {
		return this.open ? ((e.code === "Escape" || e.code === "KeyK") && (e.preventDefault(), e.repeat || this.close()), !0) : !1;
	}
	el(e, t, n = this.dialog) {
		let r = document.createElement(e);
		return r.textContent = t, n.append(r), r;
	}
	button(e, t, n = this.dialog) {
		let r = this.el("button", e, n);
		return r.type = "button", r.onclick = t, r;
	}
	begin(e) {
		this.clearTimers(), this.dialog.replaceChildren(), this.el("small", "RỪNG KHỞI NGUYÊN"), this.el("h2", e), this.open || (this.c.pause(!0), this.dialog.showModal()), this.status = this.el("p", ""), this.status.setAttribute("role", "status");
	}
	result(e) {
		this.status.textContent = this.g.chapter.applyPuzzle(e, this.c.point()), this.c.save();
	}
	end() {
		this.button("Trở về · Esc", () => this.close());
	}
	interact(e, t) {
		if (this.open || !this.c.canOpen() || !this.c.outside()) return !1;
		let n = this.g.chapter.nearbyMenhir(e);
		if (n >= 0) {
			let e = jn[At[n]], t = this.g.survival.hour;
			return this.begin("Phiến đá · Ấn " + e.name), this.el("p", t >= 6 && t < 18 ? "Mặt đá ấm dưới lòng bàn tay. Một tiếng ù trầm vọng lên từ chân đá." : "Nét khắc trên mặt đá hiện thành dấu " + e.glyph + "."), t >= 6 && t < 18 && this.c.stoneHum(), this.el("p", "Dùng đòn thường để gõ đá. Khi trời hửng sáng, nhìn theo bóng trên sân."), this.end(), !0;
		}
		let r = this.g.chapter.catchFirefly(e);
		if (r) return this.c.toast(r), this.c.save(), !0;
		let i = (t, n) => {
			let r = A(t);
			return Math.hypot(e.x - r.x, e.z - r.z) < n;
		};
		if (this.g.structures.some((t) => String(t.kind) === "rune_pillar" && Math.hypot(t.x - e.x, t.z - e.z) < 5)) return this.begin("Trụ Ấn Làng"), this.el("p", "Cân Bằng Mạch: " + Math.round(this.g.story.leyBalance) + "/100. Dâng Lam Tinh để trả lại điều đã lấy."), this.button("Dâng 1 Vụn Lam Tinh · +2 Cân Bằng", () => {
			let e = this.g.story.offerCrystal(this.g.survival.day, () => this.g.activeHomestead.pay(this.g.supplies, { lam_crystal_shard: 1 }));
			this.status.textContent = e ? "Mạch sáng thêm. Hôm nay đã dâng " + this.g.story.offerings + "/3 lần." : "Cần Vụn Lam Tinh hoặc đã dâng đủ ba lần hôm nay.", this.c.save();
		}), this.button(this.g.story.plant ? "Hạt đã được gieo" : "Gieo Hạt Khởi Nguyên", () => {
			this.status.textContent = this.c.plant(), this.c.save();
		}), this.end(), !0;
		if (i("L05", 3)) return this.begin("Trụ Lam gãy"), this.el("p", "Rêu phủ nửa dòng chữ. Dưới cánh hoa còn thấy mấy nét của cái tên “AI VÂN”."), this.el("p", "Lúc chín giờ tối, nhìn khoảng cỏ cách trụ bốn bước về phía nam. Khi đom đóm kết thành ấn, hãy bước vào giữa quầng sáng."), this.end(), !0;
		if (i("L15", 10) && this.g.chapter.encounters.defeated.has("roots")) return this.begin("Già Lau · Người Giữ Đèn"), this.el("p", "Già Lau nâng bàn tay; trên nhẫn đồng, một ngọn lửa lam vẫn cháy."), this.el("p", "“Ta đã giữ đèn qua rất nhiều mùa. Giờ rừng cần một người gieo hạt.”"), this.button(this.g.story.events.has("heart") ? "✓ Đã nhận Hạt và Gậy Rễ" : "Nhận Hạt Khởi Nguyên và Gậy Rễ", () => {
			this.g.story.mark("heart"), this.g.chapter.progressStory(), this.status.textContent = "Hạt được giữ trong ngăn vật phẩm truyện. Gậy Rễ dẫn phép bằng Nguyên khí từ bậc 2.", this.c.save();
		}), this.end(), !0;
		let a = ft.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 3);
		if (a >= 0) {
			if (this.begin("Vườn Người Hóa Mộc"), this.g.story.petrified.has(a)) this.dialog.append(yt(a));
			else {
				let e = this.el("p", "Giữa những đường vân gỗ là một gương mặt nhắm mắt."), t = this.button("Tưới 1 Nhựa Lam", () => {
					let n = this.g.chapter.waterPetrified(a, this.c.point());
					this.g.story.petrified.has(a) ? (e.replaceWith(yt(a)), t.remove(), this.status.textContent = "Đã ghi " + this.g.story.petrified.size + "/5 ký ức vào nhật ký.", this.c.save()) : this.status.textContent = n;
				});
			}
			return this.end(), !0;
		}
		if (i("L09", 7)) return this.begin("Cầu Đá Cổ"), this.el("p", "Thú đá còn giữ hai đầu cầu. Cần 20 đá và 10 ván để gia cố lối qua."), this.button(this.g.story.sideDone.has("side:bridge") ? "✓ Cầu đã được gia cố" : "Sửa cầu · 20 đá + 10 ván", () => {
			this.g.story.sideDone.has("side:bridge") || (this.g.activeHomestead.pay(this.g.supplies, {
				stone: 20,
				plank: 10
			}) ? (this.g.chapter.finishSide("side:bridge"), this.status.textContent = "Cầu được gia cố. Bạn hiểu cách gọi Cầu Rễ · +10 danh vọng.", this.c.save()) : this.status.textContent = "Chưa đủ đá và ván.");
		}), this.end(), !0;
		if (Math.hypot(e.x - E(this.g.worldGeneration).x, e.z - E(this.g.worldGeneration).z) < 7) {
			this.begin("Đập Hải Ly"), this.el("p", "Cành bị gặm chồng lên nhau giữ nước suối. Giữ đập cho hạ lưu rút, hoặc khơi một khe để thượng lưu thoát nước.");
			for (let [e, t] of [["keep", "Giữ đập · để dòng tự đổi"], ["break", "Khơi khe qua đập"]]) {
				let n = this.button(t, () => {
					this.status.textContent = this.g.chapter.chooseDam(e, this.c.point()), this.c.save();
				});
				n.disabled = !!this.g.chapter.damChoice;
			}
			return this.g.chapter.damChoice && this.el("p", "Đã chọn " + (this.g.chapter.damChoice === "keep" ? "giữ đập" : "khơi đập") + ". Tìm hang vừa lộ ra; Lam Tinh lớn cần cuốc sắt."), this.end(), !0;
		}
		if (i("L11", 8) && !this.g.chapter.fallsChest) {
			this.begin("Thác Tơ Bạc");
			let t = Math.hypot(e.x - 348, e.z + 236) <= 3;
			return ke(this.g.survival.hour) && t ? this.button("Mở rương và đánh thức Trụ Lam", () => {
				this.status.textContent = this.g.chapter.openFallsChest(this.c.point()), this.c.save();
			}) : this.el("p", ke(this.g.survival.hour) ? "Những giọt nước bay ngược lên. Có ánh lam trong hốc đá phía bắc màn nước." : "Một khe đá thấp thoáng sau dòng thác. Hãy trở lại từ 18:00 đến trước 18:30."), this.end(), !0;
		}
		if (i("L12", 5)) return this.begin("Đài quan sát Vọng Phong"), this.el("p", this.g.magic.runes.has("phong") ? "Bạn nhận ra tiếng ấn Phong trong gió núi." : "Gió thổi qua miệng ống kính thành từng nốt. Khép nhật ký và đứng yên cạnh đài năm giây để nghe hết giai điệu."), this.end(), !0;
		if (i("L10", 7)) {
			this.begin("Trại Thợ Săn Bỏ Hoang"), this.el("p", "Tro đã nguội. Dưới mép lều rách còn một cuốn sổ, một chiếc bùa xương và túi cát đỏ.");
			let e = this.el("details", "");
			this.el("summary", "Xem dấu trên thân cây", e), this.el("p", "Ba vết vuốt cắt qua vỏ cây. Phía trên là dấu ấn Hư vẽ bằng tro. Dấu chân sói rời khỏi trại về phía nam.", e);
			let t = this.button("Đọc trang cuối của Khải", () => {
				this.g.chapter.hunterTrail = !0, this.g.story.hints.add(A("L14").id), t.disabled = !0, t.textContent = "Đã ghi vào nhật ký", this.status.textContent = this.g.story.sideDone.has("side:hunter_lost") ? "Đã tìm lại di vật của Khải." : "“Chúng đã thấy ta. Nếu tìm chiếc cung này, hãy lần sang sườn đông Đồi Sói.”", this.c.save();
			});
			return this.g.chapter.hunterTrail && (t.disabled = !0, t.textContent = "Đã ghi vào nhật ký", this.status.textContent = this.g.story.sideDone.has("side:hunter_lost") ? "Khải đã rời hang an toàn." : "Dấu vết dẫn tới cửa hang sói (270, 300)."), this.end(), !0;
		}
		if (i("L21", 7)) {
			this.begin("Cổng Nguyệt");
			let e = this.g.story.constellationDays, { day: t, hour: n } = this.g.survival, r = _n(t, n);
			this.el("p", r ? "Ánh trăng xuyên qua vòng đá. Giữa những ngôi sao thấp thoáng bóng Thiên Đảo." : "Các nét khắc nằm im. Hãy trở lại trong đêm trăng tròn, từ 19 giờ đến trước 5 giờ.");
			let i = this.el("ol", ""), a = () => {
				i.replaceChildren(), [...e].slice(0, 3).forEach((e, t) => this.el("li", Yt[t] + " · đêm " + e, i));
			};
			a();
			let o = this.button("Ghi chòm sao · " + e.size + "/3", () => {
				this.status.textContent = this.g.chapter.observeMoon(this.c.point()), a(), o.textContent = "Đã ghi · " + e.size + "/3", o.disabled = !0, this.c.save();
			});
			return o.disabled = !r || e.has(an(t, n)) || e.size >= 3, e.size >= 3 ? this.status.textContent = "Đã ghi đủ ba chòm sao và nhận Lông Vũ Vàng." : r && e.has(an(t, n)) && (this.status.textContent = "Bạn đã ghi chòm sao đêm nay."), this.end(), !0;
		}
		if (i("L17", 7)) return this.bells(), !0;
		if (i("L06", 5)) {
			this.begin("Bàn Hội Đồng");
			let e = this.g.story;
			return this.el("p", this.g.chapter.puzzles.solved.has("circle") ? "Ba hốc đá đang đợi ba Mảnh Ấn." : "Bảy phiến đá bao quanh bàn. Bích họa trong Hang Rễ ghi một vòng sinh trưởng."), this.el("p", "Mảnh đã tìm: " + [
				1,
				2,
				3
			].map((t) => e.shards.has(t) ? "✓ " + t : "◇ " + t).join(" · ")), this.button("Đặt ba Mảnh Ấn vào bàn đá", () => {
				let e = this.g.chapter.enterDream(this.c.point());
				this.c.toast(e), this.g.story.dream.active ? this.close() : this.status.textContent = e, this.c.save();
			}), this.el("p", this.g.chapter.puzzles.solved.has("mural") ? "Bích họa: Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn." : "Dấu vết thứ tự nằm trên bích họa trong Hang Rễ Cổ."), this.end(), !0;
		}
		if (Math.hypot(e.x + 264, e.z + 256) < 3.2 && this.g.story.journalPages.size >= 4) return this.begin("Rương Lam Ấn"), this.el("p", "Bốn trang ghép thành dấu rương dưới Tháp Canh."), this.button("Mở rương", () => {
			this.status.textContent = this.g.chapter.claimDiaryChest(this.c.point()), this.c.save();
		}), this.end(), !0;
		if (i("L07", 7) && this.g.chapter.puzzles.mirrorSeen > 0 && (this.g.survival.hour >= 19 || this.g.survival.hour < 5)) return this.begin("Hồn Lính Gác"), this.el("p", this.g.story.ghostSeen ? "“Ta vẫn canh… phía tây nam còn sương.”" : "Một bóng lính xanh nhạt hiện trên đỉnh tháp, mũi giáo hướng về Đầm Lầy Sương Mục."), this.button(this.g.story.ghostSeen ? "✓ Đã ghi lời canh gác" : "Ghi lời canh gác", () => {
			this.g.story.ghostSeen = !0, this.status.textContent = "Lời canh gác đã được ghi vào nhật ký: “Đầm lầy chưa ngủ.”", this.c.save();
		}), this.end(), !0;
		if (i("L07", 7)) return this.armillary(), !0;
		if (i("L16E", 9)) return this.begin("Cổng Đông"), this.g.story.completed.has("main:11_second_light") ? (this.el("p", "Đèn Hiệu Thứ Hai đã thức. Cổng Đông mở đường sang vùng tiếp theo của thế giới."), this.button("Bước tới ngưỡng cổng", () => {
			this.status.textContent = "Lối đi đã mở. Bản đồ chương tiếp theo sẽ nối từ đây.", this.g.story.hints.add(A("L16E").id), this.c.save();
		})) : this.el("p", "Cổng còn im lặng. Hãy đánh thức Đèn Hiệu Thứ Hai."), this.end(), !0;
		if (i("L08", 7)) return this.begin("Gương Hồ"), this.el("p", "Bốn đá chìm dẫn sang bờ tây. Nhìn mặt gương vào ban đêm hoặc dùng Mắt Mạch."), this.button("Nhìn mặt gương", () => this.result(this.g.chapter.puzzles.lookMirror(this.g.survival.hour >= 19 || this.g.survival.hour < 5, this.g.magic.hasBuff("sight")))), this.end(), !0;
		let o = jt.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4);
		if (o >= 0) {
			this.begin("Cột Thanh Tẩy " + (o + 1));
			let e = this.button("Đốt rễ đen", () => {
				let t = this.g.chapter.puzzles.burnPillar(o, this.g.torchRemaining > 0 || this.g.magic.hasBuff("light"));
				t.accepted && (this.g.chapter.effects.push({
					id: "purify",
					at: {
						...jt[o],
						y: this.c.point().y
					}
				}), e.disabled = !0), this.result(t);
			});
			return e.disabled = this.g.chapter.puzzles.purifyBurned[o], this.button("Dâng 1 Nhựa Lam", () => this.result(this.g.chapter.puzzles.offerPillar(o, () => this.g.activeHomestead.pay(this.g.supplies, { lam_sap: 1 })))), this.end(), !0;
		}
		if (i("L18", 5)) return this.begin("Giếng Thì Thầm"), this.el("p", "Áp tai xuống thành giếng từ 20:00 đến 04:00 để nghe tiếng vọng từ Linh Mạch."), this.button("Lắng nghe", () => {
			let { hour: e, day: t } = this.g.survival;
			if (e >= 4 && e < 20) {
				this.status.textContent = "Hãy quay lại khi trời tối.";
				return;
			}
			let n = this.g.story.hearWhisper(an(t, e));
			n < 0 ? this.status.textContent = "Giếng đã im tiếng." : (this.c.wellSound(), this.status.textContent = dn[n] + " · " + this.g.story.whispers.size + "/7", this.g.story.whispers.size === 7 && this.g.chapter.finishSide("side:whisper"), this.c.save());
		}), this.button("Thả 1 Lam Tinh · Xin lời tiên tri", () => {
			this.status.textContent = this.c.prophecy(), this.c.save();
		}), this.end(), !0;
		if (t?.town === "town:origin" && t.name.startsWith("Lão Chài")) return this.begin(t.name), this.el("p", "Nước lặng thì lươn to. Câu cho ta năm cá chép và một cá trê."), this.el("p", "Đã câu: " + this.g.chapter.catches.carp + "/5 cá chép · " + this.g.chapter.catches.catfish + "/1 cá trê."), this.button("Giao cá · nhận cần câu tốt", () => {
			this.status.textContent = this.g.chapter.deliverFish(this.c.point()), this.c.save();
		}), this.button("Trao đổi và định cư", () => {
			this.close(), this.c.trade(t);
		}), this.end(), !0;
		if (t?.town === "town:origin" && (t.name?.startsWith("Bà Mơ") || t.role === "smith")) {
			this.begin(t.name ?? "Đồng");
			let e = t.name?.startsWith("Bà Mơ"), n = e ? {
				blue_bell: 5,
				mint_leaf: 3
			} : {
				ore: 10,
				charcoal: 5
			}, r = e ? "side:herbs" : "side:smith";
			return this.el("p", e ? "Bà cần 5 Hoa Chuông Lam và 3 lá bạc hà. Bà sẽ dạy con pha thuốc hồi Nguyên khí." : "Mang 10 quặng sắt và 5 than củi. Ta sẽ giúp con mở lò và chăm lại công cụ."), this.button(this.g.story.sideDone.has(r) ? "✓ Đã trao nguyên liệu" : "Trao nguyên liệu", () => {
				this.g.story.sideDone.has(r) ? this.status.textContent = "Đã nhận phần thưởng." : this.g.activeHomestead.pay(this.g.supplies, n) ? (this.g.chapter.finishSide(r), this.status.textContent = "Đã hoàn tất. Kiến thức được ghi vào nhật ký.", this.c.save()) : this.status.textContent = "Chưa đủ nguyên liệu trong túi.";
			}), !e && this.g.story.sideDone.has("side:smith") && this.button("Sửa trang bị · 1 đồng / 10 độ bền", () => {
				this.status.textContent = this.g.chapter.smithRepair(this.c.point()), this.c.save();
			}), this.button("Trao đổi và định cư", () => {
				this.close(), this.c.trade(t);
			}), this.end(), !0;
		}
		return !1;
	}
	bells() {
		this.begin("Tiếng Chuông Mộc Linh");
		let e = this.g.chapter.puzzles;
		if (!this.g.story.completed.has("main:03_roof")) {
			this.el("p", "Dựng một mái nhà, rồi theo ba đốm ma trơi khi chuông gọi."), this.end();
			return;
		}
		if (e.guide < 3) {
			this.el("p", "Bạn đã theo " + e.guide + "/3 ma trơi. Hãy tìm đốm sáng tiếp theo ngoài rừng."), this.end();
			return;
		}
		if (e.solved.has("bells")) {
			this.el("p", "Mộc Linh rung chuông đáp lời. Bản vẽ Bàn Khắc Ấn và công thức Ánh Lam, Gọi Mầm đã nằm trong túi."), this.end();
			return;
		}
		this.el("p", "Nghe và nhìn giai điệu, rồi bấm lại các chuông. Mỗi chuông có màu, hình và số riêng.");
		let t = this.el("div", "");
		t.className = "chapter-bells";
		let n = [
			"1 · Lá",
			"2 · Giọt",
			"3 · Sao",
			"4 · Trăng"
		], r = [
			"#b5ef85",
			"#8cdce9",
			"#f5d789",
			"#ddd2f5"
		], i = [], a = () => {
			this.clearTimers(), this.playing = !0;
			let t = this.generation, n = e.bellFailures >= 3 ? 950 : 650, r = Ut[e.bellRound];
			this.status.textContent = "Lắng nghe · lượt " + (e.bellRound + 1) + "/3";
			for (let [e, a] of r.entries()) this.timers.push(window.setTimeout(() => {
				t === this.generation && this.open && (i[a].classList.add("ringing"), this.c.bell(a), this.timers.push(window.setTimeout(() => i[a].classList.remove("ringing"), n * .65)));
			}, e * n + 250));
			this.timers.push(window.setTimeout(() => {
				this.playing = !1, this.status.textContent = "Đến lượt bạn · " + r.length + " nốt.";
			}, r.length * n + 250));
		};
		for (let o = 0; o < 4; o++) {
			let s = this.button(n[o], () => {
				if (this.playing) return;
				let t = e.bellRound;
				this.c.bell(o);
				let n = e.bell(o);
				this.result(n), n.solved ? this.bells() : (n.wrong || t !== e.bellRound) && a();
			}, t);
			s.style.setProperty("--bell", r[o]), i.push(s);
		}
		this.button("Nghe / xem lại", a), this.end(), a();
	}
	armillary() {
		this.begin("Thiên Cầu Tháp Đổ"), this.el("p", "Xoay ba vòng 45° cho ký hiệu cùng chỉ tây nam, về phía Đền Chìm.");
		let e = this.g.chapter.puzzles, t = [
			"Bắc",
			"Đông bắc",
			"Đông",
			"Đông nam",
			"Nam",
			"Tây nam",
			"Tây",
			"Tây bắc"
		];
		for (let n = 0; n < 3; n++) {
			let r = this.button("Vòng " + (n + 1) + " · " + t[e.armillary[n]], () => {
				this.result(e.rotateRing(n)), r.textContent = "Vòng " + (n + 1) + " · " + t[e.armillary[n]];
			});
		}
		this.end();
	}
	crystal() {
		this.begin("Lăng Kính Lam");
		let e = this.g.chapter.puzzles;
		this.el("p", "Dẫn tia sáng từ mép tây qua bốn gương đến cửa đông nam. Mỗi gương xoay 90°. Gương số 3 cần được làm sạch bằng Ánh Lam.");
		let t = this.el("div", "");
		t.className = "chapter-crystal";
		let n = () => {
			t.replaceChildren();
			let r = e.crystalBeam().points;
			for (let i = 0; i < 5; i++) for (let a = 0; a < 5; a++) {
				let o = Vt.findIndex((e) => e.x === a && e.z === i), s = this.button(o >= 0 ? o === 2 && !e.crystalClean ? "Mục" : String(o + 1) + " " + [
					"↱",
					"↳",
					"↲",
					"↰"
				][e.mirrors[o]] : a === 0 && i === 2 ? "☀" : a === 4 && i === 4 ? "◇" : "·", () => {
					o < 0 || (this.result(e.rotateMirror(o)), n());
				}, t);
				s.classList.toggle("beam", r.some((e) => e.x === a && e.z === i)), s.disabled = o < 0;
			}
		};
		n(), this.button("Làm sạch gương bằng Ánh Lam", () => {
			this.result(e.cleanCrystal(this.g.magic.hasBuff("light"))), n();
		}), this.end();
	}
	mural() {
		this.begin("Bích Họa Hang Rễ"), this.el("p", "Đưa Tàn Lửa tới từng nấm phát quang, giữ cho rễ sáng trở lại.");
		for (let e = 0; e < 3; e++) this.button("Chạm nấm " + (e + 1), () => this.result(this.g.chapter.puzzles.lightMural(e, this.g.story.hasEmber)));
		this.end();
	}
	spells() {
		if (!this.c.canOpen() || this.open) return;
		this.begin("Vòng Ấn Văn"), this.el("p", "Chạm Z để dùng lại phép gần nhất. Giữ Z để chọn. Đá ấn tiêu hao; Gậy Rễ chỉ dùng được từ bậc 2.");
		let e = this.el("div", "");
		e.className = "chapter-spells";
		for (let t of this.g.magic.known) {
			let n = $t[t], r = this.button("", () => {
				this.close(), this.c.cast(t);
			}, e), i = document.createElement("img");
			i.src = lt("seal_" + t), i.alt = "", r.append(i, document.createTextNode(n.name + " · " + n.cost + " khí")), r.title = n.description;
		}
		let t = this.el("div", "");
		t.className = "chapter-pair";
		let n = () => {
			let e = document.createElement("select");
			for (let t of this.g.magic.runes) {
				if (!Object.hasOwn(jn, t)) continue;
				let n = document.createElement("option");
				n.value = t, n.textContent = jn[t].name, e.append(n);
			}
			return t.append(e), e;
		}, r = n(), i = n();
		this.button("Ghép hai Đá Ấn", () => {
			let e = r.value, t = i.value;
			if (!e || !t) return;
			let n = Object.keys($t).find((n) => [...$t[n].runes].sort().join(":") === [e, t].sort().join(":"));
			if (n) this.close(), this.c.cast(n, [e, t]);
			else {
				let n = {};
				for (let r of [e, t]) n["rune_stone_" + r] = (n["rune_stone_" + r] ?? 0) + 1;
				let r = this.g.magic.pair(e, t, () => this.g.activeHomestead.pay(this.g.supplies, n));
				this.status.textContent = r.message, this.c.save();
			}
		}, t), this.end();
	}
	dispose() {
		this.clearTimers(), this.dialog.remove();
	}
};
// src/openworld/water-view.ts
function br(e, t = {
	x: 0,
	z: 0
}, n = 192) {
	let r = null;
	for (let i = -n; i <= n; i += 8) for (let a = -n; a <= n; a += 8) {
		let n = t.x + a, o = t.z + i;
		if (e.heightAt(n, o) >= e.waterLevel - .3) continue;
		let s = [
			[6, 0],
			[-6, 0],
			[0, 6],
			[0, -6]
		].filter(([t, r]) => e.heightAt(n + t, o + r) < e.waterLevel).length, c = Math.hypot(a, i) + (4 - s) * 20;
		(!r || c < r.score) && (r = {
			x: n,
			z: o,
			score: c
		});
	}
	if (!r) return null;
	for (let t = 4; t <= 24; t += 2) for (let n = 0; n < 16; n++) {
		let i = n / 16 * Math.PI * 2, a = r.x + Math.cos(i) * t, o = r.z + Math.sin(i) * t, s = e.heightAt(a, o);
		if (s >= e.waterLevel && s <= e.waterLevel + 1.8 && !e.blocked(a, o, .6)) return {
			x: a,
			z: o
		};
	}
	return null;
}
// src/openworld/story-interface.ts
var xr = class {
	game;
	context;
	dialog = document.createElement("dialog");
	button = document.createElement("button");
	advance = null;
	journal = !1;
	mana = document.createElement("label");
	banner = document.createElement("div");
	bannerUntil = 0;
	signature = "";
	page = "journey";
	constructor(e, t) {
		this.game = e, this.context = t, this.dialog.className = "story-dialog", this.dialog.tabIndex = -1, this.dialog.setAttribute("aria-label", "Nhật ký người mang Tàn Lửa"), this.dialog.addEventListener("close", () => {
			t.pause(this.dialog.open), t.save(), this.dialog.open || this.button.focus();
		}), this.dialog.addEventListener("cancel", (e) => {
			e.preventDefault(), this.close();
		}), document.body.append(this.dialog), this.button.id = "story-journal-toggle", this.button.textContent = "✧ Nhật ký · K", this.button.onclick = () => this.toggle(), document.body.append(this.button), this.mana.className = "story-mana", this.mana.innerHTML = "Nguyên khí <b></b><meter min=\"0\" max=\"50\" aria-label=\"Nguyên khí\"></meter>", document.querySelector(".vital")?.append(this.mana), this.banner.className = "story-discovery", this.banner.hidden = !0, this.banner.setAttribute("role", "status"), document.body.append(this.banner), this.update();
	}
	get open() {
		return this.dialog.open;
	}
	close() {
		this.advance = null, this.open && this.dialog.close();
	}
	toggle() {
		this.open ? this.close() : this.context.canOpen() && (this.journal = !0, this.page = "journey", this.show(), this.render());
	}
	handleKey(e) {
		return this.open ? e.code === "Escape" || e.code === "KeyK" ? (e.preventDefault(), e.repeat || this.close(), !0) : ((e.code === "Space" || e.code === "KeyE") && this.advance && (e.preventDefault(), e.repeat || this.advance()), !0) : !1;
	}
	show() {
		this.context.pause(!0), this.dialog.showModal(), this.dialog.focus();
	}
	element(e, t, n = this.dialog) {
		let r = document.createElement(e);
		return r.textContent = t, n.append(r), r;
	}
	action(e, t, n = this.dialog) {
		let r = this.element("button", e, n);
		return r.type = "button", r.onclick = t, r;
	}
	lines(e, t, n) {
		this.journal = !1;
		let r = 0, i = () => {
			this.dialog.replaceChildren(), this.element("small", "RỪNG KHỞI NGUYÊN"), this.element("h2", e), this.element("p", t[r]).className = "story-dialogue-line";
			let a = () => {
				r + 1 < t.length ? (r++, i()) : (n?.(), this.game.progressStory(), this.context.save(), this.close());
			};
			this.advance = a, this.action(r + 1 < t.length ? "Tiếp · E / Space" : "Gấp lại", a), this.element("small", r + 1 + " / " + t.length + " · Esc để dừng");
		};
		this.show(), i();
	}
	interact(e, t) {
		if (this.open || !this.context.canOpen()) return !1;
		if (Math.hypot(e.x, e.z) < 7) {
			this.journal = !1, this.show(), this.dialog.replaceChildren(), this.advance = null, this.element("small", "ĐÈN HIỆU KHỞI NGUYÊN"), this.element("h2", "Ngọn lửa không khói"), this.element("p", this.game.avatar === "hooded" ? "Lửa này… gọi mình à?" : "Không có trên bản đồ nào cả… vậy mình sẽ là người vẽ nó."), this.element("p", "Một bia đá đứng cạnh chậu đồng. Ngọn lửa lam vẫn cháy."), this.action((this.game.story.events.has("stele") ? "✓ " : "") + "Đọc bia Ấn Văn", () => {
				this.close(), this.lines("Bia Ấn Văn", [
					"Bảy đêm liền, bạn mơ thấy ngọn lửa xanh trắng.",
					"Trên đá khắc một tam giác ôm lấy ngọn lửa: ấn Hỏa.",
					"“Hạt giống cần người gieo.”"
				], () => this.game.story.mark("stele"));
			});
			let e = [
				["Đêm Tàn Lửa", "Sau Đêm Tàn Lửa, chỉ còn ánh lam trên bệ đá này. Hội Giữ Đèn đã giữ cho ngọn lửa cuối cùng cháy tới bình minh."],
				["Rễ dưới chân đèn", "Chậu đồng lạnh tay. Qua vết nứt trên đá, một rễ Cây Mẹ truyền Nguyên Khí lên bấc. Bên đèn chưa từng có một thanh củi."],
				["Lời người giữ đèn", "Khi đêm xuống, hãy ở lại trong vòng ấn cho vết thương khép miệng. Khi lên đường, hãy nhìn về phía ngọn lửa nghiêng."]
			], t = Math.min(e.length, this.game.story.completed.size);
			return this.element("small", "Bia Ấn Văn · " + (1 + t) + "/4 trang đã mở"), e.forEach(([e, n], r) => {
				r < t ? this.action("Trang " + (r + 2) + " · " + e, () => {
					this.close(), this.lines(e, [n]);
				}) : r === t && this.element("small", "Trang " + (r + 2) + " mở sau nhiệm vụ chính kế tiếp.");
			}), this.action((this.game.story.events.has("ember") ? "✓ " : "") + "Chạm Tàn Lửa", () => {
				this.close(), this.lines("Tàn Lửa Cuối Cùng", [
					"Một đốm lửa lam nằm yên trong lòng bàn tay.",
					"Nó không đốt da. Từ xa, một tiếng chuông rất khẽ vang lên.",
					"Khi trời tối, hãy nhìn những vệt sáng rời khỏi Đèn Hiệu."
				], () => {
					this.game.story.mark("ember"), this.game.tutorial.current && this.context.toast("Đã ghi nhận Tàn Lửa · hoàn tất hướng dẫn để bắt đầu hành trình.");
				});
			}), this.action("Rời Đèn Hiệu", () => this.close()), !0;
		}
		return t?.town === "town:origin" && t.role === "elder" && Math.hypot(t.x - e.x, t.z - e.z) < 7 && (this.lines("Già Lau", [
			"Lửa còn thì người còn. Cậu đã thấy ánh lam rồi phải không?",
			"Bến Lau vẫn giữ một bếp lửa qua mùa sương.",
			"Phía đông có thung lũng bằng. Dựng lấy một mái nhà trước.",
			"Rồi nghe tiếng chuông trong rừng; đừng vội đuổi theo bóng tối."
		], () => this.game.story.mark("elder")), !0);
	}
	readVillageSign(e) {
		if (!this.context.canOpen() || this.open) return !1;
		let t = this.game;
		if (e === "stele") this.lines("Bia làng Bến Lau", [t.story.hasEmber ? "Ngọn lửa trên bia có cùng nét khắc với bia bên Đèn Hiệu. Dưới chân bia, ai đó vừa đặt một bó lau mới." : "Trên mặt đá mòn có một ngọn lửa xanh nhỏ. Một bó lau còn tươi nằm dưới chân bia."]);
		else {
			let e = (e) => t.story.sideDone.has(e) ? " · Đã hoàn thành" : "";
			this.lines("Bảng việc Bến Lau", [
				"Lão Chài cần 5 cá chép và 1 cá trê. Mang cá câu được đến gặp ông." + e("side:fisher"),
				"Bà Mơ cần 5 Hoa Chuông Lam và 3 lá bạc hà." + e("side:herbs"),
				"Thợ rèn Đồng cần 10 quặng và 5 than củi." + e("side:smith"),
				"Đơn hằng ngày của Đồng: 5 ván gỗ và 2 nấm chín. " + (t.realm.quests.has("town:origin:npc:smith:quest:" + t.survival.day) ? "Đơn hôm nay đã giao." : "Gặp Đồng để giao hàng và nhận 40 đồng, 10 uy tín.")
			]);
		}
		return !0;
	}
	discovery(e) {
		this.banner.textContent = e, this.banner.hidden = !1, this.bannerUntil = performance.now() + 2200;
	}
	update() {
		let e = this.game;
		this.mana.hidden = !e.story.hasEmber, this.mana.querySelector("b").textContent = Math.floor(e.magic.mana) + " / " + e.magic.maxMana, this.mana.querySelector("meter").max = e.magic.maxMana, this.mana.querySelector("meter").value = e.magic.mana, !this.banner.hidden && performance.now() > this.bannerUntil && (this.banner.hidden = !0);
		let t = [
			e.story.events.size,
			e.story.completed.size,
			e.story.discovered.size,
			e.tutorial.current?.id,
			e.magic.runes.size,
			e.story.sideDone.size,
			e.story.shards.size
		].join(":");
		t !== this.signature && (this.signature = t, this.open && this.journal && this.render());
	}
	render() {
		let e = this.game;
		this.dialog.replaceChildren(), this.element("small", "NGƯỜI MANG TÀN LỬA"), this.element("h2", "Nhật ký Khởi Nguyên");
		let t = this.element("nav", "");
		for (let [e, n] of [
			["journey", "Hành trình"],
			["places", "Địa danh"],
			["runes", "Ấn Văn"]
		]) this.action(n, () => {
			this.page = e, this.render();
		}, t).setAttribute("aria-pressed", String(this.page === e));
		if (this.page === "journey") {
			e.story.migrated && (this.element("p", "Rừng đã thay đổi. Hành trang và mái nhà cũ vẫn ở đây.").className = "story-note"), e.tutorial.current && (this.element("p", "Trước khi lên đường: " + e.tutorial.current.title + ". Các dấu vết bạn đã tìm thấy vẫn được ghi nhớ.").className = "story-note");
			for (let t of xn) {
				let n = e.story.completed.has(t.id);
				if (!n && !e.story.available.includes(t)) continue;
				let r = this.element("article", "");
				if (this.element("h3", (n ? "✓ " : "◇ ") + t.title, r), this.element("p", t.text, r), !n) {
					let e = A(t.target);
					this.element("small", "Hướng ghi trong nhật ký: " + e.name + " (" + e.x + ", " + e.z + ")", r);
				}
			}
			this.element("h3", "Những chuyện trong rừng");
			for (let t of kn) {
				let n = this.element("article", "");
				if (this.element("h3", (e.story.sideDone.has(t.id) ? "✓ " : "◇ ") + t.title, n), this.element("p", t.text, n), t.id === "side:hunter_lost" && e.chapter.hunterTrail && (this.element("p", "Trang cuối của Khải: “Nếu tìm chiếc cung này, hãy lần sang sườn đông Đồi Sói.”", n), this.element("small", e.story.sideDone.has(t.id) ? "Khải đã được cứu." : "Cửa hang sói · (270, 300)", n)), t.id === "side:petrified" && e.story.petrified.size) {
					let t = this.element("details", "", n);
					this.element("summary", "Ký ức Đêm Tàn Lửa · " + e.story.petrified.size + "/5", t), It.forEach((n, r) => {
						e.story.petrified.has(r) && t.append(yt(r));
					});
				}
				t.id === "side:moongate" && Array.from(e.story.constellationDays).slice(0, 3).forEach((e, t) => this.element("p", Yt[t] + " · đêm " + e, n));
			}
			e.story.current || this.element("p", "Đã có một nơi để trở về. Trong giấc ngủ, tiếng chuông vẫn vọng từ phía bắc.");
		} else if (this.page === "places") {
			this.element("p", e.story.discovered.size + " / " + Se.length + " địa điểm đã đặt chân tới.");
			for (let t of Se) if (e.story.discovered.has(t.id)) {
				let n = this.element("article", "");
				this.element("h3", t.name, n), this.element("small", t.x + ", " + t.z, n);
				let r = this.element("a", "Tra trong bách khoa", n);
				r.href = "/adventure-encyclopedia.html?place=" + encodeURIComponent(t.code) + "#chapter-v4-codex", r.target = "_blank", r.rel = "noopener", this.action("Ghim lên bản đồ", () => {
					this.context.toast(e.exploration.addPin(t.x, t.z, t.name) ? "Đã ghim " + t.name + "." : "Cần khám phá đúng ô đất hoặc dọn bớt ghim trên bản đồ."), this.context.save();
				}, n);
			}
		} else {
			this.element("p", Cn[Fn(e.survival.day)] + " · Ngày " + e.survival.day), this.element("h3", e.story.hasEmber ? "✧ Tàn Lửa · Cảm Mạch" : "Một ngọn lửa đang chờ"), this.element("p", e.story.hasEmber ? "Vật phẩm cốt truyện · giữ lại khi gục ngã. Ban đêm nhìn thấy Linh Mạch nối Đèn Hiệu với rừng." : "Tìm đọc bia Ấn Văn bên Đèn Hiệu."), e.chapter.meadowInsight && this.element("p", "Cảm ngộ Đồng Hoa · tốc độ học Ấn Văn +10%.");
			for (let t of e.magic.runes) if (Object.hasOwn(jn, t)) {
				let e = jn[t];
				this.element("h3", e.glyph + " · Ấn " + e.name);
			}
			this.element("p", "Cân Bằng Mạch · " + Math.round(e.story.leyBalance) + "/100. Trăng ngày 5–6: phép +10%; ngày 7–8: phép +25%."), this.element("small", "Ấn Văn: rune + môi chất + vật dẫn. Cần hiểu công thức trước khi thi triển.");
		}
		this.action("Đóng nhật ký · K / Esc", () => this.close());
	}
	dispose() {
		this.dialog.remove(), this.button.remove(), this.mana.remove(), this.banner.remove();
	}
}, Sr = {
	L01: {
		radius: 23,
		art: [
			"nature_fern",
			"nature_moss",
			"nature_blue_bell",
			"nature_grass"
		]
	},
	L02: {
		radius: 10,
		art: [
			"nature_fern",
			"nature_moss",
			"nature_boulder",
			"nature_cap_mushroom"
		]
	},
	L03: {
		radius: 31,
		art: [
			"nature_reed",
			"nature_grass",
			"nature_rose",
			"nature_flax"
		]
	},
	L04: {
		radius: 27,
		art: [
			"nature_flax",
			"nature_grass",
			"nature_cotton",
			"nature_mint"
		]
	},
	L05: {
		radius: 25,
		art: [
			"nature_blue_bell",
			"nature_rose",
			"nature_flax",
			"nature_cotton"
		]
	},
	L06: {
		radius: 24,
		art: [
			"nature_moss",
			"nature_fern",
			"nature_grass",
			"nature_blue_bell"
		]
	},
	L07: {
		radius: 20,
		art: [
			"ruined-wall-low",
			"nature_moss",
			"nature_fern",
			"nature_boulder"
		]
	},
	L08: {
		radius: 45,
		art: [
			"nature_reed",
			"nature_moon_lotus",
			"nature_fern",
			"nature_moss"
		]
	},
	L09: {
		radius: 19,
		art: [
			"nature_reed",
			"nature_grass",
			"nature_moss",
			"ruined-wall-low"
		]
	},
	L10: {
		radius: 24,
		art: [
			"hunter-scarred-trunk",
			"nature_fern",
			"nature_boulder",
			"nature_pine"
		]
	},
	L11: {
		radius: 23,
		art: [
			"nature_fern",
			"nature_reed",
			"nature_moss",
			"nature_boulder"
		]
	},
	L12: {
		radius: 57,
		art: [
			"nature_boulder",
			"nature_moss",
			"nature_snow_berry",
			"nature_pine"
		]
	},
	L12b: {
		radius: 12,
		art: [
			"nature_lam_crystal_s",
			"nature_boulder",
			"nature_lam_crystal_l",
			"nature_moss"
		]
	},
	L13: {
		radius: 83,
		art: [
			"nature_rot_mushroom",
			"nature_black_root",
			"nature_reed",
			"nature_moss"
		]
	},
	L13b: {
		radius: 25,
		art: [
			"nature_rot_mushroom",
			"nature_black_root",
			"nature_moss",
			"ruined-wall-low"
		]
	},
	L14: {
		radius: 31,
		art: [
			"nature_boulder",
			"nature_grass",
			"nature_fern",
			"nature_pine"
		]
	},
	L15: {
		radius: 49,
		art: [
			"nature_giant_root_dry",
			"nature_fern",
			"nature_blue_bell",
			"nature_moss"
		]
	},
	L16N: {
		radius: 16,
		art: [
			"nature_pine",
			"nature_snow_berry",
			"nature_boulder",
			"nature_moss"
		]
	},
	L16E: {
		radius: 16,
		art: [
			"nature_moss",
			"nature_grass",
			"nature_blue_bell",
			"ruined-wall-low"
		]
	},
	L16S: {
		radius: 16,
		art: [
			"nature_fern",
			"nature_rose",
			"nature_grass",
			"nature_moss"
		]
	},
	L16W: {
		radius: 16,
		art: [
			"nature_boulder",
			"nature_moss",
			"nature_pine",
			"ruined-wall-low"
		]
	},
	L17: {
		radius: 23,
		art: [
			"nature_fern",
			"nature_blue_bell",
			"nature_cap_mushroom",
			"nature_moss"
		]
	},
	L18: {
		radius: 16,
		art: [
			"valley-field-wall",
			"nature_fern",
			"nature_moss",
			"nature_mint"
		]
	},
	L19: {
		radius: 28,
		art: [
			"garden-stone-bowl",
			"nature_fern",
			"nature_blue_bell",
			"nature_moss"
		]
	},
	L20: {
		radius: 33,
		art: [
			"nature_boulder",
			"nature_moss",
			"nature_lam_crystal_s",
			"nature_grass"
		]
	},
	L21: {
		radius: 24,
		art: [
			"ruined-wall-low",
			"nature_blue_bell",
			"nature_moss",
			"nature_fern"
		]
	}
}, Cr = A("L13"), wr = class {
	root = new x();
	texture = new N().load("/openworld-art/v39/fx_rot_fog.png");
	figureMap = new N().load("/openworld-art/v39/rot-mist-figure.png");
	geometry;
	fog;
	figures = [];
	constructor(e) {
		let n = Cr.areaRadius;
		this.texture.wrapS = this.texture.wrapT = he;
		for (let e of [this.texture, this.figureMap]) e.colorSpace = M, e.magFilter = b;
		this.geometry = new j(n * 2, n * 2, 48, 48), this.geometry.rotateX(-Math.PI / 2);
		let r = this.geometry.attributes.position, i = (t, n) => Math.max(e.heightAt(t, n), e.waterLevelAt(t, n));
		for (let e = 0; e < r.count; e++) r.setY(e, i(Cr.x + r.getX(e), Cr.z + r.getZ(e)) + .7);
		this.geometry.computeBoundingSphere(), this.fog = new Ke({
			transparent: !0,
			depthWrite: !1,
			side: 2,
			uniforms: {
				tile: { value: this.texture },
				time: { value: 0 },
				source: { value: new t() },
				light: { value: 0 },
				radius: { value: n }
			},
			vertexShader: "varying vec2 ground;void main(){\n       ground=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);\n     }",
			fragmentShader: "uniform sampler2D tile;uniform float time,light,radius;uniform vec2 source;varying vec2 ground;\n     void main(){\n       vec2 uv=ground/28.+vec2(.012,-.009)*time;\n       vec4 mist=texture2D(tile,uv);\n       float border=1.-smoothstep(radius-4.,radius,length(ground));\n       float clearing=mix(1.,smoothstep(5.,6.,distance(ground,source)),light);\n       float strand=smoothstep(.33,.44,mist.a);\n       vec3 color=mix(mist.rgb,vec3(.23,.145,.29),strand*.72);\n       gl_FragColor=vec4(color,(mist.a+.16*strand)*border*clearing);\n       #include <colorspace_fragment>\n     }"
		}), this.root.position.set(Cr.x, 0, Cr.z), this.root.add(new w(this.geometry, this.fog));
		for (let [e, t] of [
			[-46, 22],
			[25, -52],
			[47, 28],
			[-18, -15],
			[7, 49]
		]) {
			let n = new be(new ve({
				map: this.figureMap,
				transparent: !0,
				depthWrite: !1
			}));
			n.center.set(.5, .1), n.scale.set(3.4, 4.5, 1), n.position.set(e, i(Cr.x + e, Cr.z + t), t), this.figures.push(n), this.root.add(n);
		}
	}
	update(e, t, n, r) {
		let i = this.fog.uniforms;
		i.time.value += n, i.light.value = C.damp(i.light.value, +!!r, 9, n), i.source.value.set(e - Cr.x, t - Cr.z);
		for (let n of this.figures) {
			let r = Math.hypot(e - Cr.x - n.position.x, t - Cr.z - n.position.z);
			n.material.opacity = .54 * C.smoothstep(r, 7, 17) * (1 - C.smoothstep(r, 30, 47)), n.visible = n.material.opacity > .01;
		}
	}
	dispose() {
		this.root.removeFromParent(), this.geometry.dispose(), this.fog.dispose();
		for (let e of this.figures) e.material.dispose();
		this.texture.dispose(), this.figureMap.dispose();
	}
}, Tr = class {
	field;
	game;
	root = new x();
	models = /* @__PURE__ */ new Map();
	time = 0;
	materials = /* @__PURE__ */ new Map();
	cube = new d(1, 1, 1);
	cards = /* @__PURE__ */ new Set();
	textures = /* @__PURE__ */ new Map();
	cardMaterials = /* @__PURE__ */ new Map();
	lakeTime = { value: 0 };
	fullMoon = { value: 0 };
	rotMist = null;
	bridgeWakeTime = -Infinity;
	ley;
	flame = null;
	chapterCards = /* @__PURE__ */ new Map();
	chapterMaterials = /* @__PURE__ */ new Map();
	actor = null;
	deer = null;
	ghost = null;
	diverted;
	wisp = null;
	elder = null;
	constructor(e, t) {
		this.field = e, this.game = t;
		let n = _e(), r = new ie({
			color: "#6ba9c0",
			map: n,
			transparent: !0,
			opacity: .38,
			depthWrite: !1,
			roughness: .2,
			metalness: .1
		});
		tt(r, !0), this.textures.set("diverted-water", n), this.diverted = new w(new j(1, 1), r), this.diverted.rotation.x = -Math.PI / 2, this.diverted.visible = !1, this.root.add(this.diverted), this.root.name = "chapter-one-landmarks";
		let i = [];
		for (let t = 1; t < se.length; t++) {
			let n = A(se[t - 1]), r = A(se[t]), a = Math.ceil(Math.hypot(r.x - n.x, r.z - n.z) / 2);
			for (let t = 0; t < a; t++) if (!(t % 3)) for (let o of [t / a, (t + .7) / a]) {
				let t = n.x + (r.x - n.x) * o, a = n.z + (r.z - n.z) * o;
				i.push(t, e.heightAt(t, a) + .12, a);
			}
		}
		this.ley = new a(new l().setAttribute("position", new Ye(i, 3)), new v({
			color: "#5fd6e0",
			transparent: !0,
			opacity: .65,
			depthWrite: !1
		})), this.ley.frustumCulled = !1, this.ley.visible = !1, this.root.add(this.ley);
		let s = new N().load("/openworld-art/v39/chapter-leyline-atlas.png");
		s.colorSpace = M, s.magFilter = s.minFilter = b, this.textures.set("leyline-decal", s);
		let c = new o({
			map: s,
			transparent: !0,
			depthWrite: !1,
			opacity: .48
		}), u = [], d = [];
		for (let t = 1; t < se.length; t++) {
			let n = A(se[t - 1]), r = A(se[t]), i = r.x - n.x, a = r.z - n.z, o = Math.hypot(i, a), s = Math.ceil(o / 2), c = -a / o * .42, l = i / o * .42;
			for (let r = 0; r < s; r++) {
				let o = n.x + i * r / s, f = n.z + a * r / s, p = o + i / s, m = f + a / s, h = r === 0 ? 5 : r === s - 1 && t === se.length - 1 ? 4 : 0, g = [
					[o + c, f + l],
					[p + c, m + l],
					[p - c, m - l],
					[o - c, f - l]
				];
				for (let t of [
					0,
					1,
					2,
					0,
					2,
					3
				]) {
					let [n, r] = g[t];
					u.push(n, e.groundHeightAt(n, r) + .085, r), d.push((h + (t === 1 || t === 2 ? .99 : .01)) / 6, t < 2 ? 0 : 1);
				}
			}
		}
		c.side = 2;
		let f = new l();
		f.setAttribute("position", new Ye(u, 3)), f.setAttribute("uv", new Ye(d, 2));
		let p = new w(f, c);
		p.userData.card = !0, p.userData.ownedMaterial = !0, this.ley.add(p);
	}
	box(e, t, n, r, i, a, o, s) {
		let c = this.materials.get(s);
		c || (c = new u({ color: s }), this.materials.set(s, c));
		let l = new w(this.cube, c);
		return l.position.set(t, n + a / 2, r), l.scale.set(i, a, o), e.add(l), l;
	}
	painted(e, t, n, r = !1) {
		let i = r ? {
			world: "/openworld-art/v39/" + e + ".png",
			foot: .88,
			width: 64,
			height: 64
		} : st[e];
		if (!i?.world) {
			let n = at(e);
			if (!n) return null;
			let r = this.chapterMaterials.get(e);
			r || (r = k(n.map, n.normalMap), this.chapterMaterials.set(e, r));
			let i = new j(t, t);
			i.translate(0, t * .44, 0);
			let a = new w(i, r);
			return a.layers.set(1), a.userData.card = !0, this.cards.add(a), a;
		}
		let a = this.chapterMaterials.get(e);
		if (!a) {
			let t = (e, t = !1) => {
				let n = new N().load(e);
				return n.colorSpace = t ? "" : M, n.magFilter = n.minFilter = b, n.generateMipmaps = !1, this.textures.set(e, n), n;
			};
			a = k(t(i.world), t(i.world.replace(".png", "-normal.png"), !0)), a.emissive.set("#ffffff"), a.emissiveMap = a.map, this.chapterMaterials.set(e, a);
		}
		let o = t * (i.height ?? 192) / (i.width ?? 192), s = new j(t, o);
		s.translate(0, o * ((n ?? i.foot) - .5), 0);
		let c = new w(s, a);
		return c.layers.set(1), c.userData.card = !0, this.cards.add(c), c;
	}
	card(e, t, n, r = !0) {
		let i = this.cardMaterials.get(e);
		if (!i) {
			let t = new N().load("/openworld-art/v39/" + e + ".png");
			t.colorSpace = M, t.magFilter = t.minFilter = b, t.generateMipmaps = !1, this.textures.set(e, t), i = new o({
				map: t,
				transparent: !0,
				alphaTest: .3,
				side: 2
			}), i.onBeforeCompile = (e) => {
				e.uniforms.storyFocus = m, e.uniforms.storyFocusDepth = p, e.vertexShader = "varying float storyAnchorDepth;\n" + e.vertexShader, e.vertexShader = e.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nstoryAnchorDepth=-(modelViewMatrix*vec4(0.0,0.0,0.0,1.0)).z;"), e.fragmentShader = "uniform vec4 storyFocus;\nuniform float storyFocusDepth;\nvarying float storyAnchorDepth;\n" + e.fragmentShader, e.fragmentShader = e.fragmentShader.replace("#include <alphatest_fragment>", "#include <alphatest_fragment>\n        vec2 delta=(gl_FragCoord.xy-storyFocus.xy)/storyFocus.zw;\n        if(storyAnchorDepth<storyFocusDepth&&dot(delta,delta)<1.0&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),3.0)<2.0)discard;\n      ");
			}, i.customProgramCacheKey = () => "chapter-one-card-dither-v1", this.cardMaterials.set(e, i);
		}
		let a = new j(t, t);
		a.translate(0, t * (n - .5), 0);
		let s = new w(a, i);
		return s.userData.card = !0, r && this.cards.add(s), s;
	}
	glowStrip(e, t, n) {
		let r = this.card("chapter-glow-" + t, n, .5, !1);
		return r.geometry.dispose(), r.geometry = e.geometry.clone(), r.material.transparent = !0, r.material.alphaTest = 0, r.material.depthWrite = !1, r.material.blending = 2, r.position.z = .02, r.renderOrder = 1, e.add(r), r;
	}
	glowFrame(e, t) {
		if (e.userData.frame === t) return;
		e.userData.frame = t;
		let n = e.geometry.getAttribute("uv");
		for (let e = 0; e < 4; e++) n.setX(e, (t + e % 2) / 4);
		n.needsUpdate = !0;
	}
	addMoonlight(e, t) {
		let n = this.card("fx_moon_rays", 5, .99);
		if (n.scale.y = 3, n.material.map.repeat.x = 1 / 6, n.material.depthWrite = !1, n.material.alphaTest = .005, n.position.y = .3, n.userData.moonRay = !0, e.add(n), t) for (let t = 0; t < 6; t++) {
			let n = this.card("fx_moon_feather", .85, .5);
			n.material.map.repeat.x = 1 / 8, n.material.depthWrite = !1, n.userData.featherIndex = t, e.add(n);
		}
	}
	arch(e, t = 5, n = 5) {
		for (let r of [-t / 2, t / 2]) this.box(e, r, 0, 0, 1, n, 1.5, "#677182");
		this.box(e, 0, n, 0, t + 1, 1, 1.5, "#a4abb8"), this.box(e, 0, n + .2, .8, .5, .5, .1, "#9ff3ec");
	}
	tree(e, t = 1, n = !1) {
		this.box(e, 0, 0, 0, 2 * t, 5 * t, 1.8 * t, "#6e493a"), n && this.box(e, 0, 0, t, 1.3 * t, 2.5 * t, .2, "#182a28");
		for (let [r, i, a, o] of [
			[
				0,
				4,
				0,
				7
			],
			[
				-2,
				6,
				0,
				5
			],
			[
				2,
				6,
				-1,
				5
			],
			[
				0,
				8,
				0,
				4
			]
		]) this.box(e, r * t, i * t, a * t, o * t, 2 * t, o * .65 * t, n ? "#367d7a" : "#477d43");
	}
	contactShadow(e, t, n, r, i, a) {
		let s = this.cardMaterials.get("landmark-contact-shadow");
		if (!s) {
			let e = /* @__PURE__ */ new Uint8Array(4096);
			for (let t = 0; t < 32; t++) for (let n = 0; n < 32; n++) {
				let r = (t * 32 + n) * 4, i = Math.hypot((n + .5) / 16 - 1, (t + .5) / 16 - 1);
				e.set([
					23,
					37,
					26,
					Math.round(140 * Math.max(0, 1 - i) ** 1.2)
				], r);
			}
			let t = new De(e, 32, 32);
			t.colorSpace = M, t.needsUpdate = !0, this.textures.set("landmark-contact-shadow", t), s = new o({
				map: t,
				transparent: !0,
				depthWrite: !1
			}), this.cardMaterials.set("landmark-contact-shadow", s);
		}
		let c = new w(new j(i, a), s);
		c.rotation.x = -Math.PI / 2, c.position.set(t, n + .08, r), c.userData.card = !0, e.add(c);
	}
	dressOutskirts(e, t) {
		let n = Sr[t.code];
		if (!n || t.kind === "circle") return;
		let r = Ne.flatMap(([e, n]) => {
			let r = t.code === e ? n : t.code === n ? e : null;
			return r ? [A(r)] : [];
		});
		for (let i = 0; i < 10; i++) {
			let a = i * 2.399 + t.mapIcon * .63, o = n.radius * (.66 + i % 5 * .115);
			for (let s = 0; s < 5; s++) {
				let c = t.x + Math.cos(a) * o + Math.cos(a + s * 2.4) * s * 1.5, l = t.z + Math.sin(a) * o + Math.sin(a + s * 2.4) * s * 1.5, u = this.field.heightAt(c, l), d = this.field.waterLevelAt(c, l), f = d - u, p = [
					"lake",
					"waterfall",
					"swamp",
					"temple",
					"bridge",
					"village"
				].includes(t.kind), m = (i + s) % n.art.length, h = n.art[m], g = h;
				if (f >= -.38 && p) {
					if (f > 1.2) continue;
					g = t.kind === "lake" && f > .22 ? "nature_moon_lotus" : "nature_reed";
				} else if (f >= -.08 || this.field.slopeAt(c, l) > .95) continue;
				else (h === "nature_moon_lotus" || h === "nature_reed") && (g = "nature_fern");
				if (r.some((e) => {
					let n = e.x - t.x, r = e.z - t.z, i = Math.hypot(n, r);
					return (c - t.x) * n + (l - t.z) * r > 0 && Math.abs((c - t.x) * r - (l - t.z) * n) / i < 4;
				}) || Se.some((e) => e !== t && Math.hypot(c - e.x, l - e.z) < Math.max(6, e.flatRadius * .5)) || this.game?.structures.some((e) => Math.hypot(c - e.x, l - e.z) < 4) || this.game?.house && Math.hypot(c - this.game.house.x, l - this.game.house.z) < 8 || this.game?.realm.owned.some((e) => Math.hypot(c - e.x, l - e.z) < 8) || this.game?.farm.at(c, l)) continue;
				let _ = g === "nature_pine" || g === "nature_giant_root_dry";
				if (_ && s !== 0) continue;
				let v = _ ? 5.2 + i % 3 * .7 : s === 0 ? 3.4 : 1.2 + s % 3 * .38, y = this.painted(g, v, void 0, !g.startsWith("nature_"));
				y && (y.position.set(c - t.x, (g === "nature_moon_lotus" ? d + .045 : u) - e.position.y, l - t.z), y.scale.x = (i + s) % 2 ? -1 : 1, e.add(y), s === 0 && f < 0 && this.contactShadow(e, y.position.x, y.position.y, y.position.z, v, v * .65));
			}
		}
	}
	build(e) {
		let t = new x();
		t.name = e.code + " · " + e.name, t.position.set(e.x, this.field.heightAt(e.x, e.z), e.z);
		let n = (e, n, r, i, a, o, s) => this.box(t, e, n, r, i, a, o, s);
		switch (e.kind) {
			case "beacon": {
				let n = this.card("fx_beacon_safezone", 1, .5, !1);
				n.geometry.dispose();
				let r = 12800 / 250;
				n.geometry = new j(r, r, 48, 48), n.geometry.rotateX(-Math.PI / 2);
				let i = n.geometry.attributes.position;
				for (let n = 0; n < i.count; n++) {
					let r = e.x + i.getX(n), a = e.z + i.getZ(n);
					i.setY(n, this.field.heightAt(r, a) - t.position.y + .12);
				}
				n.material.map.repeat.x = 1 / 8, n.material.alphaTest = .005, n.material.opacity = .35, n.material.depthWrite = !1, n.userData.beaconWard = !0, t.add(n);
				let a = this.card("beacon-altar", 9.2, .87109375);
				t.add(a);
				let o = this.card("rune-stele", 4.5, .81640625);
				o.position.set(-4, 0, 3), t.add(o);
				let s = new x();
				s.position.set(0, 4.5, .06), s.add(this.card("beacon-flame", 4.1, .91015625, !1)), a.add(s), this.flame = s;
				break;
			}
			case "circle":
				{
					this.addMoonlight(t, !1);
					let n = this.card("lm_seeder_statue", 3.8, .945);
					n.scale.y = 1.5, n.position.set(-10, this.field.heightAt(e.x - 10, e.z + 4) - t.position.y, 4);
					let r = this.card("lm_seeder_statue-glow", 3.8, .945, !1);
					r.material.blending = 2, r.material.opacity = .4, r.material.alphaTest = 0, r.material.depthWrite = !1, r.position.z = .015, r.renderOrder = 1, n.add(r), t.add(n);
				}
				let r = (e, n, r) => {
					let i = this.card(e, n, .5, !1);
					return i.geometry.rotateX(-Math.PI / 2), i.position.y = r, i.material.depthWrite = !1, i.material.alphaTest = .01, t.add(i), i;
				};
				r("council-court-weathered", 24, .055);
				let i = [
					{
						x: -13,
						z: -12,
						tree: "nature_oak",
						size: 8.8
					},
					{
						x: -5,
						z: -17,
						tree: "nature_pine",
						size: 9.2
					},
					{
						x: 4,
						z: -17,
						tree: "nature_oak",
						size: 8.4
					},
					{
						x: 14,
						z: -12,
						tree: "nature_pine",
						size: 9
					},
					{
						x: 17,
						z: 4,
						tree: "nature_oak",
						size: 8
					},
					{
						x: -18,
						z: 3,
						tree: "nature_pine",
						size: 7.7
					}
				], a = [
					"nature_fern",
					"nature_moss",
					"nature_blue_bell",
					"nature_cap_mushroom",
					"nature_grass"
				];
				for (let [n, r] of i.entries()) {
					let i = this.painted(r.tree, r.size);
					if (i) {
						let a = this.field.heightAt(e.x + r.x, e.z + r.z) - t.position.y;
						i.position.set(r.x, a, r.z), i.scale.x = n % 2 ? -1 : 1, t.add(i), this.contactShadow(t, r.x, a, r.z, 5, 3.5);
					}
					for (let i = 0; i < 11; i++) {
						let o = i * 2.399 + n * .6, s = 1.1 + Math.sqrt(i) * 1.12, c = r.x + Math.cos(o) * s, l = r.z + Math.sin(o) * s, u = this.painted(a[(i + 2 * n) % a.length], 1.45 + i % 4 * .3);
						if (!u) continue;
						let d = this.field.heightAt(e.x + c, e.z + l) - t.position.y;
						u.position.set(c, d, l), u.scale.x = i % 2 ? -1 : 1, t.add(u);
					}
				}
				for (let r = 0; r < 8; r++) {
					let i = 9 + r * 1.3;
					for (let a = -2; a <= 2; a++) {
						if (Math.abs(a) > 2 - r * .18 || (r + a * 2) % 5 == 0) continue;
						let o = -i * .76 + a * .78 + Math.sin(r * 2 + a) * .28, s = i * .65 + a * .93;
						n(o, this.field.heightAt(e.x + o, e.z + s) - t.position.y + .025, s, 1.06 + Math.sin(r + a) * .23, .04, 1.06, [
							"#77786c",
							"#828074",
							"#696f60"
						][(r + a + 2) % 3]);
					}
				}
				for (let [n, r, i, a] of [
					[
						"ruined-wall-low",
						-11,
						-7,
						4.2
					],
					[
						"ruined-wall-low",
						-8,
						-9,
						2.5
					],
					[
						"nature_moss",
						-9,
						-8,
						1.9
					],
					[
						"nature_fern",
						-12,
						-6,
						2.1
					],
					[
						"nature_fern",
						12,
						4,
						2.5
					],
					[
						"nature_moss",
						10,
						5,
						1.8
					]
				]) {
					let o = this.painted(n, a, void 0, n === "ruined-wall-low");
					o && (o.position.set(r, this.field.heightAt(e.x + r, e.z + i) - t.position.y, i), t.add(o), n === "ruined-wall-low" && this.contactShadow(t, r, o.position.y, i, a, 2));
				}
				let o = r("council-still-mist", 23, .1);
				o.userData.circleMist = !0;
				let s = r("council-shadow", 1, .08);
				s.material.opacity = .58, s.userData.circleShadow = !0;
				for (let n = 0; n < 7; n++) {
					let r = gt[n], i = this.painted([
						"lm_menhir_a",
						"lm_menhir_b",
						"lm_menhir_c"
					][n % 3], 4.9 + n % 3 * .35);
					if (!i) continue;
					i.position.set(r.x - e.x, 0, r.z - e.z), i.userData.circleStone = n, t.add(i);
					let a = this.painted("rune_stone_" + At[n], 1.2);
					a && (this.cards.delete(a), a.position.set(0, 1.55, .05), a.material = k(a.material.map, a.material.userData.spriteNormalMap), a.material.emissiveMap = a.material.map, a.userData.ownedMaterial = !0, i.add(a));
				}
				let c = this.painted("lm_council_table", 7.2);
				c && t.add(c);
				for (let e = 0; e < 3; e++) {
					let n = this.card("council-seal-socket", 1.4, .5);
					n.userData.circleSocket = e, t.add(n);
					let r = this.painted("spirit_wisp", 1.2);
					r && (r.userData.circleWisp = e, t.add(r));
				}
				break;
			case "tower": {
				for (let [n, r, i] of [[
					"low",
					-6,
					-2
				], [
					"arch",
					5,
					-4
				]]) {
					let a = this.card("ruined-wall-" + n, 4.8, .88);
					a.position.set(r, this.field.heightAt(e.x + r, e.z + i) - t.position.y, i), t.add(a);
				}
				let n = this.painted("lm_watchtower_ruin", 20);
				n && (n.scale.y = 1.3, n.position.z = -3, t.add(n));
				for (let [n, r, i] of [
					[
						-8,
						-5,
						5
					],
					[
						8,
						-6,
						5.5
					],
					[
						-10,
						1,
						3.8
					],
					[
						9,
						2,
						4.2
					]
				]) {
					let a = this.card("ruined-wall-low", i, .88);
					a.position.set(n, this.field.heightAt(e.x + n, e.z + r) - t.position.y, r), t.add(a);
				}
				let r = this.painted("lm_armillary", 4);
				r && (r.position.set(0, 0, 3), t.add(r));
				break;
			}
			case "bridge": {
				let e = !!this.game?.story.sideDone.has("side:bridge");
				t.userData.repaired = e;
				for (let n of [-1, 1]) {
					let r = this.card("lm_bridge_guardian", 4, .85), i = r.material.map;
					i.repeat.x = 1 / 6, r.scale.x = n, r.userData.bridgeGuardian = !0;
					let a = n * 2.8, o = n * 9.5, s = e ? 0 : this.field.preset.waterLevel - .3;
					r.position.set(a, this.field.heightAt(En.x + a, En.z + o) - s, o), t.add(r);
				}
				if (!e) {
					t.position.set(En.x, this.field.preset.waterLevel - .3, En.z);
					let e = this.painted("lm_bridge_broken", 16);
					e && t.add(e);
					break;
				}
				t.position.set(En.x, 0, En.z), n(0, 1.35, 0, 4, .35, 18, "#a0aaa7");
				for (let e of [-2, 2]) {
					n(e, 1.7, 0, .35, .65, 18, "#77868b"), n(e, 2.35, 0, .48, .14, 18, "#bec4b4");
					for (let t of [
						-8.7,
						-3,
						3,
						8.7
					]) n(e, 1.7, t, .65, 1.05, .65, "#829197"), n(e, 2.75, t, .85, .2, .85, "#bec4b4");
					let r = new pe();
					r.moveTo(-6, -2), r.lineTo(6, -2), r.lineTo(6, 1.35), r.lineTo(-6, 1.35), r.closePath();
					let i = new Ce();
					i.moveTo(-5.3, -2);
					for (let e = 0; e <= 24; e++) {
						let t = -5.3 + 10.6 * e / 24, n = 1.15 - 3 * (1 - Math.sqrt(Math.max(0, 1 - (t / 5.3) ** 2)));
						i.lineTo(t, n);
					}
					i.lineTo(5.3, -2), i.closePath(), r.holes.push(i);
					let a = new qe(r, {
						depth: .35,
						bevelEnabled: !1,
						steps: 1
					});
					a.rotateY(Math.PI / 2);
					let o = this.materials.get("bridge-arch");
					o || (o = new u({ color: "#88989d" }), this.materials.set("bridge-arch", o));
					let s = new w(a, o);
					s.position.x = e - .175, s.userData.chapterGeometry = !0, t.add(s);
				}
				for (let e = -8; e <= 8; e += 2) for (let t of [-1, 1]) n(t, 1.7, e, 1.94, .025, 1.94, (e / 2 + t) % 2 ? "#afb6ac" : "#98a7a6");
				for (let e = 0; e < 7; e++) n(0, 1.73, (e - 3) * .52, 3.75, .065, .48, e % 2 ? "#a1764c" : "#906444");
				for (let e of [-1.55, 1.55]) n(e, 1.8, 0, .09, .04, 3.6, "#c9b26a"), n(e, -.65, 0, .32, 2.36, .36, "#77553c");
				break;
			}
			case "hollow": {
				let n = this.painted("lm_spirit_hollow", 17);
				n && t.add(n), this.contactShadow(t, 0, 0, 0, 13, 8);
				for (let [n, r, i, a] of [
					[
						"nature_fern",
						-4,
						-1,
						2.6
					],
					[
						"nature_moss",
						-2,
						1,
						2.1
					],
					[
						"nature_fern",
						4,
						1,
						2.3
					],
					[
						"nature_blue_bell",
						3,
						-2,
						1.5
					],
					[
						"nature_moss",
						2,
						2,
						1.7
					],
					[
						"nature_blue_bell",
						-3,
						2,
						1.3
					]
				]) {
					let o = this.painted(n, a);
					o && (o.position.set(r, this.field.heightAt(e.x + r, e.z + i) - t.position.y, i), t.add(o));
				}
				break;
			}
			case "mother": {
				let e = !!this.game?.story.completed.has("main:10_heart"), n = this.painted(e ? "lm_mother_tree_awake" : "lm_mother_tree_sleep", 34);
				t.userData.awake = e, n && t.add(n);
				break;
			}
			case "gate":
			case "moon": {
				let n = !!this.game && _n(this.game.survival.day, this.game.survival.hour);
				t.userData.moonLit = n;
				let r = this.painted(e.kind === "moon" ? n ? "lm_moon_gate" : "lm_moon_gate_dormant" : "lm_border_gate", e.kind === "moon" ? 15 : 10);
				if (r && t.add(r), e.kind === "moon" && n && r) {
					this.addMoonlight(t, !0);
					let e = this.card("fx_moon_island", 15, st.lm_moon_gate.foot, !1);
					e.material.map.repeat.x = 1 / 8, e.material.alphaTest = .01, e.material.depthWrite = !1, e.position.z = .035, r.add(e), r.userData.moonPortal = !0;
				}
				break;
			}
			case "temple":
				for (let e of [
					"temple-back",
					"temple-purified",
					"temple-front"
				]) {
					let n = this.card(e, 23, .865);
					if (n.position.z = e === "temple-front" ? -3.8 : -5, n.userData.templeState = e, e === "temple-back") {
						let e = this.card("fx_rot_pool", 7, .5, !1);
						e.scale.y = .42, e.position.set(0, (.865 - .65) * 23, .025), e.material.map.repeat.x = .25, n.add(e);
					}
					t.add(n);
				}
				break;
			case "well": {
				let e = this.painted("lm_whisper_well", 8);
				if (e) {
					this.glowStrip(e, "well", 6);
					let n = this.card("fx_whisper_motes", 2, .9, !1);
					n.scale.y = 1.5, n.position.set(.12, 1.25, .03), n.material.map.repeat.x = 1 / 6, n.material.depthWrite = !1, n.material.alphaTest = .02, e.add(n);
					let r = this.card("well-leaf-rune", 6, st.lm_whisper_well.foot, !1);
					r.position.z = .04, r.material.depthWrite = !1, r.visible = !1, e.add(r), e.userData.wellRipple = !0, t.add(e);
				}
				break;
			}
			case "lake": {
				for (let n of [!1, !0]) {
					let r = n ? xt : ut, i = n ? "lm_mirror_stepstone_ghost" : "lm_mirror_stepstone_ripples";
					for (let a of r) {
						let r = this.card(i, 7, .52);
						r.material.map.repeat.x = n ? .5 : .25, r.material.alphaTest = .01, r.material.depthWrite = !n, n && (r.material.opacity = .45);
						let o = Math.max(this.field.heightAt(a.x, a.z), this.field.preset.waterLevel + .15);
						r.position.set(a.x - e.x, o - t.position.y, a.z - e.z), t.add(r);
					}
				}
				let n = this.painted("lm_lake_shrine", 10);
				if (n) {
					for (let e of ["lake-disc-ripple", "lake-disc-moon"]) {
						let t = this.card(e, 7, .5, !1);
						t.geometry.dispose(), t.geometry = n.geometry.clone(), t.material.map.repeat.x = .25, t.material.alphaTest = 0, t.material.depthWrite = !1, t.material.blending = 2, t.position.z = .02, t.renderOrder = 1, n.add(t);
					}
					t.add(n);
				}
				let r = this.card("fx_lake_reflection", 32, .5, !1);
				r.rotation.x = -Math.PI / 2, r.scale.y = .5, r.position.set(-10, this.field.preset.waterLevel - .06 - t.position.y, 4);
				let i = r.material;
				i.opacity = .35, i.alphaTest = 0, i.depthWrite = !1, i.color.set("#9fc8e0"), i.onBeforeCompile = (e) => {
					e.uniforms.lakeTime = this.lakeTime, e.uniforms.fullMoon = this.fullMoon, e.fragmentShader = "uniform float lakeTime;\nuniform float fullMoon;\n" + e.fragmentShader, e.fragmentShader = e.fragmentShader.replace("#include <map_fragment>", "\n            vec2 uv=vMapUv;\n            uv.x+=sin(floor(uv.y*128.)*.17+lakeTime*1.8)*.003;\n            vec4 reflection=texture2D(map,uv);\n            float lane=1.-smoothstep(.02,.075,abs(uv.y-(.5+.09*sin(uv.x*5.))));\n            float glint=.45+.55*abs(sin(floor(uv.x*120.)*.5+lakeTime));\n            float bridge=fullMoon*lane*glint*smoothstep(.01,.15,uv.x)*(1.-smoothstep(.85,1.,uv.x));\n            diffuseColor.rgb=mix(diffuseColor.rgb*reflection.rgb,vec3(.82,1.,1.),bridge);\n            diffuseColor.a*=max(reflection.a,bridge);\n          ");
				}, i.customProgramCacheKey = () => "moon-lake-reflection-v1", t.add(r);
				break;
			}
			case "mountain": {
				let e = this.card("summit-telescope", 8, .89);
				t.add(e);
				break;
			}
			case "camp": {
				for (let [n, r, i, a, o, s] of [
					[
						"prop_tent_torn",
						-3,
						-2,
						6.4,
						4 / 3,
						.85
					],
					[
						"prop_hide_rack",
						3,
						-3,
						3.7,
						1,
						.84
					],
					[
						"hunter-scarred-trunk",
						5,
						2,
						3.2,
						1,
						.96
					],
					[
						"hunter-cold-hearth",
						0,
						1,
						2.7,
						1.5,
						.82
					],
					[
						"hunter-broken-bow",
						-1.6,
						3,
						1.9,
						4 / 3,
						.83
					]
				]) {
					let c = this.card(n, a, s);
					c.scale.y = 1 / o, c.position.set(r, this.field.heightAt(e.x + r, e.z + i) - t.position.y, i), t.add(c);
				}
				let n = this.painted("journal_page", 1.15);
				n && (n.position.set(-2, this.field.heightAt(e.x - 2, e.z) - t.position.y, 0), t.add(n));
				break;
			}
			case "garden": {
				let n = this.card("garden-stone-bowl", 2.6, .9);
				t.add(n);
				for (let [n, r] of zt.entries()) {
					let i = [
						"a",
						"b",
						"c"
					][n % 3], a = this.painted("lm_petrified_person_" + i, 4);
					if (!a) continue;
					let o = this.glowStrip(a, i, 4);
					o.visible = !!this.game?.story.petrified.has(n), a.userData.wakeAt = o.visible ? -Infinity : null, a.userData.treeIndex = n;
					let s = r.x - e.x, c = r.z - e.z;
					if (n < 5) {
						let e = this.painted("nature_blue_bell", 1.25);
						e && (e.position.set(s + .75, this.field.heightAt(r.x + .75, r.z + .7) - t.position.y, c + .7), t.add(e));
					}
					let l = this.card("garden-silver-leaf", .55, .5);
					l.userData.leafOrbit = n, t.add(l), a.position.set(s, this.field.heightAt(e.x + s, e.z + c) - t.position.y, c), t.add(a);
				}
				break;
			}
			case "waterfall": {
				let n = this.painted("spirit_water_source", 4.8, .92);
				n && (n.position.set(0, .05, 0), t.add(n));
				for (let [e, n, r, i] of [
					[
						"fx_silver_falls",
						3.5,
						.25,
						8
					],
					[
						"fx_silver_foam",
						5,
						2.5,
						6
					],
					[
						"fx_silver_rainbow",
						7,
						2,
						1
					]
				]) {
					let a = this.card(e, n, .98);
					a.scale.y = 1 / r, a.material.map.repeat.x = 1 / i, a.material.alphaTest = .02, a.material.depthWrite = !1, a.position.set(0, e === "fx_silver_rainbow" ? 2 : .05, e === "fx_silver_falls" ? -1.7 : -1), a.userData.fallsLayer = e, t.add(a);
				}
				let r = this.painted("lm_ley_chest", 2.8);
				r && (r.position.set(0, this.field.heightAt(e.x, e.z - 4) - t.position.y, -4), r.userData.fallsChest = !0, t.add(r));
				break;
			}
			case "floating": break;
			case "cave": break;
			case "meadow": {
				if (e.code === "L04") {
					let n = (n, r, i) => {
						n.position.set(r, this.field.heightAt(e.x + r, e.z + i) - t.position.y, i), t.add(n);
					}, r = this.painted("nature_lam_crystal_s", 1.8);
					r && n(r, 0, 0), n(this.card("valley-old-well", 4, .91), -14, 6);
					for (let [e, t, r] of [
						[
							7,
							-12,
							1
						],
						[
							10,
							-12,
							1
						],
						[
							-11,
							-8,
							-1
						],
						[
							-11,
							-11,
							-1
						],
						[
							12,
							7,
							1
						]
					]) {
						let i = this.card("valley-field-wall", 4, .83);
						i.scale.x = r, n(i, e, t);
					}
					for (let e = 0; e < 18; e++) {
						let t = e * 2.4, r = Math.sqrt(e + .5) * 2.8, i = this.card("valley-dawn-mote", .65, .5);
						i.material.depthWrite = !1, i.material.blending = 2, n(i, r * Math.cos(t), r * Math.sin(t)), i.userData.dawn = {
							i: e,
							base: i.position.y
						};
					}
					break;
				}
				if (e.code !== "L05") break;
				let n = new x();
				n.position.set($e.x - e.x, this.field.heightAt($e.x, $e.z) - t.position.y + .65, $e.z - e.z), n.userData.meadowSwarm = !0;
				for (let e = 0; e < 16; e++) {
					let e = this.card("valley-dawn-mote", .9, .5, !1);
					e.material.depthWrite = !1, e.material.blending = 2, n.add(e);
				}
				t.add(n);
				for (let e = 0; e < 8; e++) {
					let n = this.card("meadow-butterfly", .95, .5);
					n.userData.butterfly = e, t.add(n);
				}
				let r = this.card("lm_broken_waystone", 8.2, .89), i = this.card("lm_broken_waystone-glow", 8.2, .89, !1);
				i.material.blending = 2, i.material.depthWrite = !1, i.material.alphaTest = 0, i.position.z = .012, i.renderOrder = r.renderOrder + 1, r.add(i), r.scale.y = .75, t.add(r);
				for (let [n, [r, i]] of [
					[-10, -8],
					[-14, 3],
					[-6, 12],
					[6, 13],
					[13, 6],
					[11, -8],
					[1, -13]
				].entries()) for (let a = 0; a < 12; a++) {
					let o = a * 2.399 + n * .8, s = .65 + Math.sqrt(a) * 1.28, c = r + Math.cos(o) * s, l = i + Math.sin(o) * s, u = n % 2 == 0 && a % 6 == 0 ? "nature_rose" : "nature_blue_bell", d = this.painted(u, 1.35 + a % 4 * .16);
					d && (d.position.set(c, this.field.heightAt(e.x + c, e.z + l) - t.position.y, l), t.add(d));
				}
				break;
			}
		}
		return this.dressOutskirts(t, e), t;
	}
	update(e, t, n, r, i, a) {
		if (this.root.visible = n, !n) {
			pn(null);
			return;
		}
		let o = A("L13"), s = !!this.game && !this.game.story.dream.active && !this.game.story.events.has("rot") && Math.hypot(e.x - o.x, e.z - o.z) < o.areaRadius + 70;
		s && !this.rotMist && (this.rotMist = new wr(this.field), this.root.add(this.rotMist.root)), this.rotMist && (this.rotMist.root.visible = s, s && this.rotMist.update(e.x, e.z, t, this.game.magic.hasBuff("light")));
		let c = me(this.game?.chapter.damChoice ?? null, this.game?.worldGeneration);
		pn(c), this.diverted.visible = !!c, c && (this.diverted.position.set(c.x, this.field.preset.waterLevel - c.drop, c.z), this.diverted.scale.set(c.halfX * 2, c.halfZ * 2, 1)), this.time += t, this.lakeTime.value = this.time, this.fullMoon.value = this.game && _n(this.game.survival.day, i) ? 1 : 0;
		let l = this.cardMaterials.get("lm_broken_waystone-glow");
		l && (l.opacity = .12 + .08 * Math.cos(this.time * Math.PI / 3));
		let u = Math.max(0, Math.sin((i - 6) / 12 * Math.PI));
		for (let [e, t] of this.chapterMaterials) t.emissiveIntensity = [
			"spirit_wisp",
			"lm_root_lantern_on",
			"seed_origin_awake"
		].includes(e) ? .7 : .025 + u * .35;
		for (let t of Se) {
			let n = Math.hypot(t.x - e.x, t.z - e.z) < 145, r = this.models.get(t.id);
			if (t.kind === "bridge" && r?.userData.repaired === !1 && this.game?.story.sideDone.has("side:bridge") && (this.bridgeWakeTime = this.time), r && (t.kind === "mother" && r.userData.awake !== !!this.game?.story.completed.has("main:10_heart") || t.kind === "bridge" && r.userData.repaired !== !!this.game?.story.sideDone.has("side:bridge") || t.kind === "moon" && r.userData.moonLit !== (!!this.game && _n(this.game.survival.day, i))) && (r.traverse((e) => {
				e instanceof w && e.userData.chapterGeometry && e.geometry.dispose(), e instanceof w && e.userData.card && (e.geometry.dispose(), this.cards.delete(e));
			}), r.removeFromParent(), this.models.delete(t.id), r = void 0), n && !r) {
				let e = this.build(t);
				this.models.set(t.id, e), this.root.add(e);
			} else !n && r && (r.traverse((e) => {
				e instanceof w && e.userData.chapterGeometry && e.geometry.dispose(), e instanceof w && e.userData.card && (e.geometry.dispose(), e.userData.ownedMaterial && e.material.dispose(), this.cards.delete(e));
			}), r.removeFromParent(), this.models.delete(t.id), t.kind === "beacon" && (this.flame = null));
		}
		let d = this.textures.get("fx_rot_pool");
		d && (d.offset.x = Math.floor(this.time * 4) % 4 / 4);
		let f = this.cardMaterials.get("lake-disc-ripple");
		f?.map && (f.map.offset.x = Math.floor(this.time * 4) % 4 / 4);
		let p = this.cardMaterials.get("lake-disc-moon");
		p && (p.visible = this.fullMoon.value === 1);
		let m = this.cardMaterials.get("lm_seeder_statue-glow");
		m && (m.visible = !!this.game && _n(this.game.survival.day, i));
		for (let e of this.cards) a.getWorldQuaternion(e.quaternion);
		if (this.game) {
			let t = this.game, n = t.chapter.puzzles, r = /* @__PURE__ */ new Set();
			for (let n of t.chapter.resources.nodes) {
				if (Math.hypot(n.x - e.x, n.z - e.z) > 85 || !t.chapter.resources.available(n, t.survival.day, t.survival.hour)) continue;
				r.add(n.id);
				let i = this.chapterCards.get(n.id);
				if (!i) {
					if (i = this.painted(n.kind, n.size) ?? void 0, !i) continue;
					this.chapterCards.set(n.id, i), this.root.add(i);
				}
				i.position.set(n.x, Math.max(this.field.heightAt(n.x, n.z), this.field.preset.waterLevel + .04), n.z);
			}
			let o = (t, n, i, a, o, s = !0, c) => {
				if (Math.hypot(i.x - e.x, i.z - e.z) > 100) return;
				r.add(t);
				let l = this.chapterCards.get(t);
				if (l && l.userData.chapterArt !== n && (this.cards.delete(l), l.geometry.dispose(), l.removeFromParent(), this.chapterCards.delete(t), l = void 0), !l) {
					if (l = n.startsWith("pillar-") ? this.card(n, a, .95) : this.painted(n, a, c) ?? void 0, !l) return;
					l.userData.chapterArt = n, this.chapterCards.set(t, l), this.root.add(l);
				}
				l.visible = s, l.position.set(i.x, o, i.z);
			};
			for (let [e, n] of kt.entries()) {
				let r = t.chapter.floatingHeight(e), i = this.field.heightAt(n.x, n.z);
				o("float:" + e, [
					"lm_floating_stone_s",
					"lm_floating_stone_m",
					"lm_floating_stone_l"
				][e % 3], n, 4.6, i + (r === void 0 ? 4 : 0) + Math.sin(this.time + e) * .08, !0, .4);
			}
			o("resonance", "rune_stone_thach", Wn, 2.1, this.field.heightAt(Wn.x, Wn.z));
			let s = kt[6];
			o("summit-crystal", "nature_lam_crystal_l", {
				x: s.x + 2,
				z: s.z - 2
			}, 5.2, this.field.heightAt(s.x + 2, s.z - 2));
			let c = this.cardMaterials.get("lm_mirror_stepstone_ghost");
			c?.map && (c.visible = n.mirrorSeen > 0, c.map.offset.x = Math.floor(this.time * 2) % 2 / 2);
			let l = this.cardMaterials.get("lm_mirror_stepstone_ripples");
			l?.map && (l.map.offset.x = Math.floor(this.time * 4) % 4 / 4);
			for (let [e, t] of jt.entries()) o("purify:" + e, n.purifyLit[e] ? "lm_purify_pillar" : n.purifyBurned[e] ? "pillar-free" : "pillar-bound", t, 4, this.field.heightAt(t.x, t.z));
			for (let [e, t] of nt.entries()) o("lamp:" + e, n.rootLit[e] ? "lm_root_lantern_on" : "lm_root_lantern", t, 3, this.field.heightAt(t.x, t.z));
			let u = E(t.worldGeneration);
			t.chapter.damChoice !== "break" && o("beaver:dam", "lm_beaver_dam", u, 5, this.field.heightAt(u.x, u.z)), t.story.journalPages.size >= 4 && !t.chapter.treasureClaimed && o("diary:chest", "lm_ley_chest", {
				x: -264,
				z: -256
			}, 3, this.field.heightAt(-264, -256));
			for (let e of Tt) t.chapter.fireflyAvailable(e.id) && o(e.id, "firefly", e, .55, this.field.heightAt(e.x, e.z) + 1 + Math.sin(this.time * 2 + e.x) * .25);
			let d = t.story.plant;
			d && o("origin:plant", d.awake ? "seed_origin_awake" : d.wateredDays.length >= 2 ? "seed_origin_sapling" : "seed_origin_sprout", d, d.awake ? 4 : d.wateredDays.length >= 2 ? 2.7 : 1.5, this.field.heightAt(d.x, d.z));
			for (let [e, t] of this.chapterCards) r.has(e) || (this.cards.delete(t), t.geometry.dispose(), t.removeFromParent(), this.chapterCards.delete(e));
			if (!this.wisp && (this.wisp = this.painted("spirit_wisp", 1.6), this.wisp)) {
				let e = this.card("spell-wisp-trail", 2.1, .5, !1);
				e.material.map.repeat.x = 1 / 8, e.material.alphaTest = .01, e.material.blending = 2, e.material.depthWrite = !1, e.position.set(-.38, .36, -.04), this.wisp.add(e), this.root.add(this.wisp);
			}
			if (this.wisp && (this.wisp.visible = t.story.events.has("knock") && n.guide < 3 && (i >= 19 || i < 5), this.wisp.visible)) {
				this.textures.get("spell-wisp-trail").offset.x = Math.floor(this.time * 8) % 8 / 8;
				let e = mt[n.guide];
				this.wisp.position.set(e.x, this.field.heightAt(e.x, e.z) + 1 + Math.sin(this.time * 2) * .22, e.z);
			}
			let f = A("L17"), p = Vn("npc_moc_linh", "walk", 0, Math.floor(this.time * 4) % 4);
			if (Math.hypot(e.x - f.x, e.z - f.z) < 85 && p) {
				if (!this.actor) {
					let e = new j(2.8, 2.8);
					e.translate(0, 1.15, 0), this.actor = new w(e, k(p.map, p.normalMap)), this.actor.layers.set(1), this.root.add(this.actor);
				}
				let e = this.actor.material;
				e.map = p.map, e.normalMap = p.normalMap, e.userData.spriteNormalMap = p.normalMap, this.actor.position.set(f.x + 4, this.field.heightAt(f.x + 4, f.z + 6) + Math.sin(this.time * 2) * .12, f.z + 6), a.getWorldQuaternion(this.actor.quaternion), this.actor.visible = !0;
			} else this.actor && (this.actor.visible = !1);
		}
		if (this.game && (i >= 19 || i < 5) && Math.hypot(e.x - Rt.x, e.z - Rt.z) < 85) {
			let t = Vn("spirit_deer", this.game.chapter.researchSeconds > .2 ? "act" : "walk", 0, Math.floor(this.time * 3) % 4);
			if (t) {
				if (!this.deer) {
					let e = new j(3.2, 3.2);
					e.translate(0, 1.3, 0);
					let n = k(t.map, t.normalMap);
					n.opacity = .7, this.deer = new w(e, n), this.deer.layers.set(1), this.root.add(this.deer);
				}
				let n = this.deer.material;
				n.map = t.map, n.normalMap = t.normalMap, n.userData.spriteNormalMap = t.normalMap;
				let r = Math.min(.55, this.game.chapter.researchSeconds / 3 * .55), i = Rt.x + (e.x - Rt.x) * r, o = Rt.z + (e.z - Rt.z) * r;
				this.deer.position.set(i, this.field.heightAt(i, o), o), a.getWorldQuaternion(this.deer.quaternion), this.deer.visible = !0;
			}
		} else this.deer && (this.deer.visible = !1);
		let h = this.game && this.game.chapter.puzzles.mirrorSeen > 0 && (i >= 19 || i < 5) && Math.hypot(e.x + 268, e.z + 260) < 34 ? Vn("npc_ghost_watchman", "walk", 0, Math.floor(this.time * 2) % 4) : null;
		if (h) {
			if (!this.ghost) {
				let e = new j(3.4, 3.4);
				e.translate(0, 1.3, 0);
				let t = k(h.map, h.normalMap);
				t.transparent = !0, t.opacity = .68, t.blending = 2, t.depthWrite = !1, t.color.set("#98e9df"), t.emissive.set("#285952"), this.ghost = new w(e, t), this.ghost.layers.set(1), this.root.add(this.ghost);
			}
			let e = this.ghost.material;
			e.map = h.map, e.normalMap = h.normalMap, e.userData.spriteNormalMap = h.normalMap, this.ghost.position.set(-268, this.field.heightAt(-268, -260) + .32 + Math.sin(this.time * 2) * .16, -260), a.getWorldQuaternion(this.ghost.quaternion), this.ghost.visible = !0;
		} else this.ghost && (this.ghost.visible = !1);
		if (this.game?.chapter.encounters.defeated.has("roots") && Math.hypot(e.x, e.z + 566) < 100) {
			let e = Vn("npc_elder_lau", "walk", 0, Math.floor(this.time * 2) % 4);
			if (e) {
				if (!this.elder) {
					let t = new j(3, 3);
					t.translate(0, 1.2, 0), this.elder = new w(t, k(e.map, e.normalMap)), this.elder.layers.set(1), this.root.add(this.elder);
				}
				this.elder.visible = !0, this.elder.position.set(4, this.field.heightAt(4, -556), -556), a.getWorldQuaternion(this.elder.quaternion);
			}
		} else this.elder && (this.elder.visible = !1);
		if (this.flame) {
			let e = this.game?.story.current, t = e && A(e.target), n = t && Math.hypot(t.x, t.z), r = a.matrixWorld.elements, i = t && n ? (t.x * r[0] + t.z * r[2]) / n : 0, o = t && n ? (t.x * r[4] + t.z * r[6]) / n : 0;
			this.flame.rotation.z = -i * .28, this.flame.scale.y = .95 + o * .18 + le(this.game?.survival.elapsed ?? this.time) * .08;
		}
		this.ley.visible = r && (i >= 19 || i < 6 || !!this.game?.magic.hasBuff("sight"));
		for (let n of this.models.values()) for (let r of n.children) {
			if (r.userData.circleStone !== void 0) {
				let e = r.userData.circleStone, t = i >= 23.5 || i < .5;
				r.position.y = t ? .3 : 0;
				let n = e === 1 ? -.85 : e === 5 ? .8 : 0;
				r.rotateZ(n + (t ? .1 * Math.sin(this.time * .45 + e) : 0)), t && r.rotateY(.22 * Math.sin(this.time * .4 + e));
				let a = r.children[0];
				if (a) {
					let t = Gt.slice(0, this.game?.chapter.puzzles.circleCursor ?? 0).some((t) => t === e);
					a.material.emissive.set(t ? "#79e8dd" : "#ffffff"), a.material.emissiveIntensity = t ? .85 : .04;
				}
			}
			if (r.userData.circleShadow) {
				let e = this.game?.chapter.puzzles;
				if (r.visible = i >= 5 && i < 7 && !!e && !e.solved.has("circle") && !e.circleReset, r.visible && e) {
					let t = e.circleCursor, i = gt[Gt[t]], a = t ? gt[Gt[t - 1]] : n.position, o = i.x - a.x, s = i.z - a.z;
					r.position.set((a.x + i.x) / 2 - n.position.x, .08, (a.z + i.z) / 2 - n.position.z), r.rotation.y = Math.atan2(o, s), r.scale.set(2, 1, Math.hypot(o, s));
				}
			}
			if (r.userData.circleMist && (r.visible = i >= 23.5 || i < .5), r.userData.circleWisp !== void 0 && (r.visible = i >= 23.5 || i < .5, r.visible)) {
				let e = this.time * .32 + r.userData.circleWisp * 2 * Math.PI / 3;
				r.position.set(10 * Math.cos(e), 1.3 + .22 * Math.sin(3 * e), 10 * Math.sin(e));
			}
			if (r.userData.circleSocket !== void 0 && (r.visible = !!this.game?.chapter.puzzles.solved.has("circle"), r.visible)) {
				let e = r.userData.circleSocket, t = this.time * .3 + e * 2 * Math.PI / 3;
				r.position.set(1.25 * Math.cos(t), 2.8 + .18 * Math.sin(t * 2), 1.25 * Math.sin(t)), r.scale.setScalar(this.game?.story.shards.has(e + 1) ? 1.15 : .88);
			}
			if (r.userData.butterfly !== void 0) {
				let e = r.userData.butterfly, t = this.time * .8 + e * 2.4;
				if (r.visible = i >= 6 && i < 18, r.visible) {
					let i = Math.cos(e * 2.4) * 8 + Math.sin(t) * 1.5, a = Math.sin(e * 2.4) * 8 + Math.cos(t * .7);
					r.position.set(i, this.field.heightAt(n.position.x + i, n.position.z + a) - n.position.y + .9 + .28 * Math.sin(2 * t), a), r.scale.x = .3 + .7 * Math.abs(Math.cos(7 * t));
				}
			}
			if (r.userData.meadowSwarm && (r.visible = i >= 19 || i < 5, r.visible)) {
				a.getWorldQuaternion(r.quaternion);
				let e = nn[((this.game?.survival.day ?? 1) - 1) % nn.length], t = Nn(i);
				r.children.forEach((n, r) => {
					if (n.visible = !t || r < e.length, !n.visible) return;
					let i = this.time + r * 2.4;
					t ? n.position.set(e[r].x, e[r].y + .06 * Math.sin(i * 3), 0) : n.position.set(Math.sin(r * 2.4) * 5 + .45 * Math.sin(i), .55 * Math.sin(r * 1.5) + .35 * Math.cos(i), Math.cos(r * 2.4) * 2), n.scale.setScalar((t ? 1.35 : .75) + .2 * Math.sin(i * 2));
				});
			}
			if (r.userData.dawn && (r.visible = i >= 5 && i < 6, r.visible)) {
				let { i: e, base: t } = r.userData.dawn, n = (this.time * .23 + e * .618) % 1;
				r.position.y = t + .12 + n * 2.4, r.scale.setScalar(Math.sin(Math.PI * n) * Math.sin(Math.PI * (i - 5)));
			}
			if (r.userData.beaconWard && (r.visible = Ve(i), r.visible && (this.textures.get("fx_beacon_safezone").offset.x = Math.floor(this.time * 6) % 8 / 8)), r.userData.wellRipple && (this.glowFrame(r.children[0], Math.floor(this.time * 3) % 4), r.children[1].visible = (i >= 20 || i < 4) && Math.hypot(e.x - n.position.x, e.z - n.position.z) < 6, r.children[2].visible = !!this.game?.story.completed.has("main:10_heart"), this.textures.get("fx_whisper_motes").offset.x = Math.floor(this.time * 4) % 6 / 6), r.userData.leafOrbit !== void 0) {
				let e = r.userData.leafOrbit, t = zt[e], i = (this.time * .2 + e * .37) % 1;
				r.position.set(t.x - n.position.x + .8 * Math.sin(e + i * 5), this.field.heightAt(t.x, t.z) - n.position.y + .3 + i * 3.2, t.z - n.position.z + .6 * Math.cos(e + i * 6)), r.scale.setScalar(Math.min(1, i * 8, (1 - i) * 8));
			}
			if (r.userData.treeIndex !== void 0) {
				let n = zt[r.userData.treeIndex], i = e.x - n.x, a = e.z - n.z, o = Math.hypot(i, a) < 12 ? Math.max(-.18, Math.min(.18, i * .045)) : 0;
				r.userData.gaze = C.damp(r.userData.gaze ?? 0, o, 1.1, t), r.rotateY(r.userData.gaze);
				let s = r.children[0];
				s.visible = !!this.game?.story.petrified.has(r.userData.treeIndex), s.visible && (r.userData.wakeAt === null && (r.userData.wakeAt = this.time), this.glowFrame(s, Math.min(3, Math.floor((this.time - r.userData.wakeAt) * 5))));
			}
			if (r.userData.moonPortal && (this.textures.get("fx_moon_island").offset.x = Math.floor(this.time * 2) % 8 / 8), r.userData.moonRay && (r.visible = this.fullMoon.value === 1, this.textures.get("fx_moon_rays").offset.x = Math.floor(this.time * 3) % 6 / 6), r.userData.featherIndex !== void 0) {
				let e = r.userData.featherIndex, t = (this.time * .17 + e / 6) % 1;
				r.position.set(Math.cos(e * 2.4) * 3 + Math.sin(t * 8 + e) * .4, 6 * (1 - t) + .15, Math.sin(e * 2.4) * 2 + .3), r.scale.setScalar(Math.min(1, t * 10, (1 - t) * 10)), this.textures.get("fx_moon_feather").offset.x = Math.floor(this.time * 5) % 8 / 8;
			}
			if (r.userData.templeState) {
				let e = this.game?.chapter.encounters.defeated.has("rot") ?? !1;
				r.visible = r.userData.templeState === "temple-front" || r.userData.templeState === (e ? "temple-purified" : "temple-back");
			}
			if (r.userData.bridgeGuardian) {
				let e = n.userData.repaired ? Math.min(5, Math.floor((this.time - this.bridgeWakeTime) * 4)) : 0;
				this.textures.get("lm_bridge_guardian").offset.x = e / 6;
			}
			if (r.userData.float !== void 0 && (r.position.y = r.userData.base + Math.sin(this.time + r.userData.float) * .3), r.userData.fallsChest && (r.visible = ke(i) && !this.game?.chapter.fallsChest), r.userData.fallsLayer) {
				let e = r.userData.fallsLayer, n = Math.floor(this.time * 12);
				if (e === "fx_silver_rainbow") r.visible = i >= 6 && i < 9;
				else if (e === "fx_silver_foam") this.textures.get(e).offset.x = n % 6 / 6;
				else {
					let r = ke(i), a = this.cardMaterials.get(e);
					a.opacity = C.damp(a.opacity, r ? .4 : 1, 2, t), this.textures.get(e).offset.x = (r ? 7 - n % 8 : n % 8) / 8;
				}
			}
		}
	}
	colliders() {
		let e = [];
		for (let t of Se) {
			if (t.kind === "circle") {
				for (let t of gt) e.push({
					...t,
					radius: .65
				});
				e.push({
					x: t.x,
					z: t.z,
					radius: 1.1
				});
			}
			if ((t.kind === "hollow" || t.kind === "well" || t.kind === "mother") && e.push({
				x: t.x,
				z: t.z + (t.kind === "hollow" ? -1 : 0),
				radius: t.kind === "mother" ? 2.5 : t.kind === "hollow" ? 1.5 : 1.1
			}), t.kind === "waterfall" && this.game && !ke(this.game.survival.hour)) for (let n of [
				-1.2,
				0,
				1.2
			]) e.push({
				x: t.x + n,
				z: t.z - 1.7,
				radius: .78
			});
			if (t.kind === "tower") for (let n of [-2, 2]) e.push({
				x: t.x + n,
				z: t.z - 3,
				radius: 1
			});
			if ((t.kind === "gate" || t.kind === "moon") && !(t.code === "L16E" && this.game?.story.completed.has("main:11_second_light"))) for (let n of [-2.7, 2.7]) e.push({
				x: t.x + n,
				z: t.z,
				radius: .6
			});
		}
		if (this.game?.story.sideDone.has("side:bridge")) for (let t of [-2.2, 2.2]) for (let n = -8.5; n <= 8.5; n += 1.2) e.push({
			x: En.x + t,
			z: En.z + n,
			radius: .25
		});
		if (this.game) for (let t of this.game.chapter.resources.nodes) t.tool === "pick" && this.game.chapter.resources.available(t, this.game.survival.day, this.game.survival.hour) && e.push({
			x: t.x,
			z: t.z,
			radius: t.tier === 2 ? .75 : .45
		});
		return e.filter((e) => !this.game?.realm.owned.some((t) => Math.hypot(e.x - t.x, e.z - t.z) < 7 * Rn[t.home.tier].scale) && !(this.game?.house && Math.hypot(e.x - this.game.house.x, e.z - this.game.house.z) < 7 * Rn[this.game.activeHomestead.tier].scale));
	}
	dispose() {
		this.rotMist?.dispose(), pn(null), this.diverted.geometry.dispose(), this.diverted.material.dispose(), this.deer?.geometry.dispose(), (this.deer?.material)?.dispose(), this.ghost?.geometry.dispose(), (this.ghost?.material)?.dispose(), this.root.traverse((e) => {
			e instanceof w && e.userData.chapterGeometry && e.geometry.dispose(), e instanceof w && e.userData.card && (e.geometry.dispose(), e.userData.ownedMaterial && e.material.dispose());
		}), this.elder?.geometry.dispose(), (this.elder?.material)?.dispose(), this.actor?.geometry.dispose(), (this.actor?.material)?.dispose(), this.root.removeFromParent(), this.cube.dispose();
		for (let e of this.materials.values()) e.dispose();
		for (let e of this.cardMaterials.values()) e.dispose();
		for (let e of this.chapterMaterials.values()) e.dispose();
		for (let e of this.textures.values()) e.dispose();
		this.cards.clear(), this.ley.geometry.dispose(), this.ley.material.dispose();
	}
}, Er = class {
	root = new x();
	field;
	sites = [];
	views = /* @__PURE__ */ new Map();
	region = "";
	pedestalMap = new N().load("/openworld-art/v39/lm_waystone_base.png");
	activeCrystal = new N().load("/openworld-art/v39/fx_waystone_crystal.png", () => {
		this.sleepingCrystal.needsUpdate = !0;
	});
	sleepingCrystal;
	elapsed = 0;
	constructor(e) {
		this.field = new He(e), this.activeCrystal.colorSpace = M, this.activeCrystal.minFilter = this.activeCrystal.magFilter = b, this.activeCrystal.generateMipmaps = !1, this.activeCrystal.repeat.x = 1 / 8, this.sleepingCrystal = this.activeCrystal.clone(), this.pedestalMap.colorSpace = M, this.pedestalMap.magFilter = b;
	}
	nearby(e) {
		return this.sites.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4);
	}
	clearAt(e, t) {
		return this.sites.some((n) => Math.hypot(n.x - e, n.z - t) < 5);
	}
	update(e, t, n, r = 0) {
		if (this.root.visible = t, !t) return;
		this.elapsed += r, this.activeCrystal.offset.x = Math.floor(this.elapsed * 4) % 8 / 8;
		let i = Math.floor(e.x / 48) + ":" + Math.floor(e.z / 48) + ":" + n.size;
		if (this.region !== i) {
			this.region = i;
			let t = new Map(this.field.around(e.x, e.z).map((e) => [e.id, e]));
			for (let r of n.values()) Math.abs(r.x - e.x) < 512 && Math.abs(r.z - e.z) < 512 && t.set(r.id, r);
			this.sites = [...t.values()];
			let r = new Set(this.sites.map((e) => e.id));
			for (let [e, t] of this.views) r.has(e) || (this.release(t), this.views.delete(e));
			for (let e of this.sites) if (!this.views.has(e.id)) {
				let t = new x();
				t.position.set(e.x, e.y, e.z);
				let n = (e, n, r, i, a, o, s) => {
					let c = new w(new d(e, n, r), new ie({
						color: s,
						roughness: 1
					}));
					c.position.set(i, a, o), c.castShadow = c.receiveShadow = !0, t.add(c);
				};
				if (e.kind === "waystone") {
					let e = new be(new ve({
						map: this.pedestalMap,
						transparent: !0,
						alphaTest: .25
					}));
					e.scale.set(3.25, 2.1, 1), e.center.set(.5, .21), t.add(e);
					let n = new w(new Ae(1.91, 2, 32), new o({
						color: "#9ff3ec",
						transparent: !0,
						opacity: .7,
						depthWrite: !1
					}));
					n.rotation.x = -Math.PI / 2, n.position.y = .08, n.name = "activation-ring", t.add(n);
					let r = new be(new ve({
						map: this.sleepingCrystal,
						transparent: !0,
						alphaTest: .2
					}));
					r.scale.set(1.7, 1.7, 1), r.position.y = 1.9, r.name = "waystone-crystal", t.add(r);
				} else {
					for (let [e, t] of [
						[-1, -1],
						[0, -1],
						[1, -1],
						[-1, 0],
						[1, 0],
						[-1, 1],
						[0, 1],
						[1, 1]
					]) n(.9, .65, .9, e, .32, t, "#9d9580");
					n(1.3, .04, 1.3, 0, .1, 0, "#488d98"), n(.25, 2.5, .25, -1.2, 1.2, 0, "#815b40"), n(.25, 2.5, .25, 1.2, 1.2, 0, "#815b40"), n(2.9, .3, .5, 0, 2.5, 0, "#a1764c");
				}
				this.root.add(t), this.views.set(e.id, t);
			}
		}
		for (let [e, t] of this.views) {
			let r = t.getObjectByName("waystone-crystal");
			if (r) {
				let i = n.has(e);
				r.material.map = i ? this.activeCrystal : this.sleepingCrystal, r.material.color.set(i ? "#ffffff" : "#859ba2"), r.position.y = i ? 1.95 + Math.sin(this.elapsed * 2) * .075 : 1.9, t.getObjectByName("activation-ring").visible = i;
			}
		}
	}
	release(e) {
		e.traverse((e) => {
			e instanceof be && e.material.dispose(), e instanceof w && (e.geometry.dispose(), e.material.dispose());
		}), e.removeFromParent();
	}
	dispose() {
		this.activeCrystal.dispose(), this.sleepingCrystal.dispose(), this.pedestalMap.dispose();
		for (let e of this.views.values()) this.release(e);
		this.root.removeFromParent();
	}
}, Dr = class {
	root = new x();
	views = /* @__PURE__ */ new Map();
	update(e, t) {
		this.root.visible = t;
		let n = new Set(e.map((e) => e.id));
		for (let [e, t] of this.views) n.has(e) || (t.geometry.dispose(), t.material.dispose(), t.removeFromParent(), this.views.delete(e));
		for (let t of e) {
			let e = this.views.get(t.id);
			e || (e = new w(t.kind === "blast" ? new Ae(3.25, 3.5, 40) : new _(.24, 0), new o({
				color: t.kind === "blast" ? "#ff9b3f" : "#d49bff",
				transparent: !0,
				opacity: .85,
				side: 2,
				depthWrite: !1
			})), t.kind === "blast" && (e.rotation.x = -Math.PI / 2), this.root.add(e), this.views.set(t.id, e)), e.position.set(t.x, t.y + .05, t.z), t.kind === "blast" && (e.material.opacity = .45 + Math.sin(t.remaining * 22) * .3);
		}
	}
	dispose() {
		for (let e of this.views.values()) e.geometry.dispose(), e.material.dispose();
		this.views.clear(), this.root.removeFromParent();
	}
}, Or = class {
	root = new x();
	bobber;
	line;
	time = 0;
	constructor() {
		this.bobber = new w(new d(.14, .24, .14), new o({ color: "#f4b35b" })), this.line = new h(new l().setFromPoints([new O(), new O()]), new v({
			color: "#e1d7a9",
			transparent: !0,
			opacity: .8
		})), this.root.add(this.bobber, this.line), this.root.visible = !1;
	}
	update(e, t, n) {
		if (this.root.visible = !!e, !e) return;
		this.time += n, this.bobber.position.set(e.point.x, e.point.y + (e.phase === "bite" ? -.1 : Math.sin(this.time * 4) * .05), e.point.z), this.bobber.material.color.set(e.phase === "bite" ? "#f26651" : "#f4b35b");
		let r = this.line.geometry.getAttribute("position");
		r.setXYZ(0, t.x + .35, t.y + 1.35, t.z), r.setXYZ(1, this.bobber.position.x, this.bobber.position.y, this.bobber.position.z), r.needsUpdate = !0, this.line.geometry.computeBoundingSphere();
	}
	dispose() {
		this.bobber.geometry.dispose(), this.bobber.material.dispose(), this.line.geometry.dispose(), this.line.material.dispose(), this.root.removeFromParent();
	}
};
// src/openworld/town-trade.ts
function kr(e, t, n) {
	let r = 0;
	for (let t of e) r = Math.imul(r, 31) + t.charCodeAt(0);
	let i = ye(ge(20261125, Math.round(t), Math.round(n), r)), a = [
		["wood", 1],
		["stone", 1],
		["fiber", 1],
		["branch", 1],
		["plank", 3],
		["cooked_mushroom", 8],
		["clay", 2],
		["charcoal", 4]
	];
	Ct(t, n).id >= 2 && a.push(["ore", 5], ["coal", 3], ["copper_ore", 5], ["tin_ore", 5]), Ct(t, n).id >= 3 && a.push(["ingot", 12], ["copper_ingot", 11], ["tin_ingot", 11]);
	let o = a.map((e, t) => ({
		i: t,
		r: i()
	})).sort((e, t) => e.r - t.r).map((e) => e.i);
	return a.map(([e, t], n) => ({
		id: e,
		buy: Math.ceil(t * 10 * (o.slice(0, 3).includes(n) ? .7 : 1)),
		sell: Math.floor(t * 5 * (o.slice(3, 5).includes(n) ? 1.3 : 1)),
		special: o.slice(0, 3).includes(n) ? "Đặc sản · giá bán rẻ hơn 30%" : o.slice(3, 5).includes(n) ? "Thu mua giá cao hơn 30%" : ""
	}));
}
// src/openworld/realm-panel.ts
var Ar = [
	"Tiền đồn",
	"Thôn",
	"Làng",
	"Thị trấn",
	"Thành"
], jr = class {
	session;
	save;
	close;
	toast;
	nearby;
	dialog = document.createElement("dialog");
	npc = null;
	constructor(e, t, n, r, i = () => []) {
		this.session = e, this.save = t, this.close = n, this.toast = r, this.nearby = i, this.dialog.className = "realm-dialog", this.dialog.setAttribute("aria-label", "Cư dân và lãnh địa"), document.body.appendChild(this.dialog), this.dialog.addEventListener("close", n);
	}
	get open() {
		return this.dialog.open;
	}
	show(e) {
		this.npc = e, this.render(), this.dialog.showModal();
	}
	hide() {
		this.dialog.close();
	}
	action(e) {
		this.toast(e()), this.save(), this.render();
	}
	button(e, t, n) {
		let r = document.createElement("button");
		return r.type = "button", r.textContent = t, r.onclick = () => this.action(n), e.appendChild(r), r;
	}
	pay = (e) => this.session.activeHomestead.pay(this.session.supplies, e);
	beds() {
		return [this.session.homestead, ...this.session.realm.owned.map((e) => e.home)].reduce((e, t) => e + t.interior.objects.filter((e) => e.kind === "bed").length, 0);
	}
	render() {
		let e = this.session, t = e.realm;
		this.dialog.replaceChildren();
		let n = document.createElement("h2");
		n.textContent = this.npc?.name ?? (t.name || "Lãnh địa của bạn"), this.dialog.appendChild(n);
		let r = document.createElement("p");
		r.textContent = `${t.wallet} đồng · Uy tín ${t.reputation}/100 · ${t.level ? Ar[t.level - 1] : "Chưa lập lãnh địa"} · ${t.residents.length}/${this.beds() * 2} cư dân`, this.dialog.appendChild(r);
		let i = this.nearby();
		if (i.length > 1) {
			let e = document.createElement("nav");
			e.setAttribute("aria-label", "Chọn cư dân gần đây");
			for (let t of i) {
				let n = document.createElement("button");
				n.textContent = "Gặp " + t.name, n.setAttribute("aria-pressed", String(t.id === this.npc?.id)), n.onclick = () => {
					this.npc = t, this.render();
				}, e.append(n);
			}
			this.dialog.append(e);
		}
		if (this.npc) {
			let n = document.createElement("p");
			if (n.textContent = this.npc.role === "merchant" ? "Tôi mua nguyên liệu rừng và bán vật liệu cơ bản. Mỗi mặt hàng có hạn mức trong ngày." : this.npc.role === "smith" ? "Hãy mang 5 ván gỗ và 2 nấm chín, tôi trả 40 đồng và 10 uy tín. Đơn hàng có mỗi ngày." : "Bạn có thể mua nhà khi đủ 10 uy tín, hoặc lập lãnh địa riêng và mời cư dân đến sinh sống.", this.dialog.appendChild(n), this.npc.role === "smith" && this.button(this.dialog, "Giao đơn hàng · 5 ván + 2 nấm chín", () => {
				let n = this.npc.id + ":quest:" + e.survival.day;
				return t.quests.has(n) ? "Đơn hôm nay đã hoàn thành." : this.pay({
					plank: 5,
					cooked_mushroom: 2
				}) ? (t.quests.add(n), t.wallet += 40, t.reputation = Math.min(100, t.reputation + 10), "Đã nhận 40 đồng và 10 uy tín.") : "Chưa đủ hàng.";
			}), this.npc.role === "merchant") {
				let n = document.createElement("div");
				n.className = "realm-trades", this.dialog.appendChild(n);
				for (let r of kr(this.npc.town, this.npc.x, this.npc.z)) {
					let i = r.id, a = document.createElement("div");
					a.textContent = ot[i] + (r.special ? " · " + r.special : ""), n.appendChild(a);
					for (let n of [!1, !0]) this.button(a, `${n ? "Mua" : "Bán"} 5 · ${n ? r.buy : r.sell} đồng`, () => {
						let a = this.npc.town + ":" + e.survival.day + ":" + i + ":" + n;
						if ((t.trades[a] ?? 0) >= 50) return "Hạn mức hôm nay đã hết.";
						let o = n ? r.buy : r.sell;
						if (n) {
							if (t.wallet < o) return "Không đủ tiền.";
							if (e.inventoryRoom(i) < 5) return "Túi đã đầy.";
							t.wallet -= o, e.activeHomestead.add(e.supplies, i, 5);
						} else {
							if (!this.pay({ [i]: 5 })) return "Không đủ hàng.";
							t.wallet += o;
						}
						return t.trades[a] = (t.trades[a] ?? 0) + 5, "Giao dịch thành công.";
					});
				}
			}
			this.button(this.dialog, "Mời định cư · 50 đồng", () => t.recruit(this.npc.id, this.npc.name, this.beds()));
		}
		t.active && !t.active.owned && this.button(this.dialog, `Mua căn nhà này · ${t.active.home.tier * 180} đồng`, () => t.buyHouse(t.current));
		let a = document.createElement("input");
		if (a.maxLength = 32, a.placeholder = "Tên lãnh địa", a.value = t.name, a.setAttribute("aria-label", "Tên lãnh địa"), this.dialog.appendChild(a), this.button(this.dialog, "Thành lập · 40 gỗ / 30 đá / 10 ván / 6 dây", () => t.establish(a.value, !!e.house || t.owned.length > 0, this.pay)), t.level) {
			this.button(this.dialog, "Nâng cấp lãnh địa", () => t.upgrade(this.pay, !e.story.hasEmber || !!e.story.plant?.awake));
			let n = document.createElement("p");
			n.textContent = `Ngân khố: ${t.treasury} đồng · Mỗi người nộp 3 đồng/ngày khi có lương thực.`, this.dialog.appendChild(n), this.button(this.dialog, "Nộp 100 đồng", () => t.transferMoney(100, !0)), this.button(this.dialog, "Rút 100 đồng", () => t.transferMoney(100, !1));
			let r = document.createElement("p");
			r.textContent = "Mỗi 2 cư dân dùng 1 thức ăn/ngày từ kho lãnh địa. Gửi nấm chín hoặc quả mọng trước khi nghỉ. Tiều phu: gỗ/cành; thợ mỏ: đá/sét; nông dân: quả/nấm; thợ: ván/dây; vệ binh: uy tín.", this.dialog.appendChild(r);
			for (let e of t.residents) {
				let n = document.createElement("label");
				n.textContent = e.name + " ";
				let r = document.createElement("select");
				for (let [e, t] of Object.entries(Nt)) {
					let n = document.createElement("option");
					n.value = e, n.textContent = t, r.appendChild(n);
				}
				r.value = e.role, r.onchange = () => {
					t.assign(e.id, r.value), this.save();
				}, n.appendChild(r), this.dialog.appendChild(n);
			}
			let i = document.createElement("select");
			i.setAttribute("aria-label", "Vật phẩm kho lãnh địa");
			for (let [e, n] of Object.entries(ot)) {
				let r = document.createElement("option");
				r.value = e, r.textContent = `${n} · kho ${t.stock[e] ?? 0}`, i.appendChild(r);
			}
			this.dialog.appendChild(i);
			for (let n of [!0, !1]) this.button(this.dialog, n ? "Gửi 10 vào kho" : "Lấy tối đa 10", () => {
				let r = i.value;
				if (n) {
					if (!this.pay({ [r]: 10 })) return "Cần 10 vật phẩm trong túi.";
					t.stock[r] = (t.stock[r] ?? 0) + 10;
				} else {
					let n = Math.min(10, t.stock[r] ?? 0, e.inventoryRoom(r));
					if (!n) return "Kho trống hoặc túi đầy.";
					t.stock[r] = (t.stock[r] ?? 0) - n, e.activeHomestead.add(e.supplies, r, n);
				}
				return "Đã chuyển " + ot[r] + ".";
			});
			for (let e of t.log) {
				let t = document.createElement("p");
				t.textContent = e, this.dialog.appendChild(t);
			}
		}
		this.button(this.dialog, "Đóng · Esc", () => (this.hide(), ""));
	}
	dispose() {
		this.dialog.remove();
	}
}, Mr = class {
	root = new x();
	views = /* @__PURE__ */ new Map();
	direction = new O();
	axis = new O(1, 0, 0);
	rotation = new fe();
	texture = null;
	time = 0;
	create(e) {
		if (e.kind === "bolt") {
			this.texture || (this.texture = new N().load("/openworld-art/v39/spell-bolt.png"), this.texture.colorSpace = M, this.texture.magFilter = this.texture.minFilter = b, this.texture.generateMipmaps = !1, this.texture.repeat.x = .25);
			let e = new be(new ve({
				map: this.texture,
				transparent: !0,
				depthWrite: !1
			}));
			return e.scale.set(1.8, .9, 1), e;
		}
		let t = new x(), n = new w(new Fe(.025, .025, .7, 4), new o({ color: "#b88d5b" })), r = new w(new je(.08, .2, 3), new o({ color: "#d9e1e3" }));
		return n.rotation.z = r.rotation.z = -Math.PI / 2, r.position.x = .43, t.add(n, r), t;
	}
	update(e, t, n) {
		this.time += n;
		let r = new Set(e.map((e) => e.id));
		for (let [e, t] of this.views) r.has(e) || (this.release(t), this.views.delete(e));
		t.getWorldQuaternion(this.rotation).invert();
		for (let t of e) {
			let e = this.views.get(t.id);
			e || (e = this.create(t), this.root.add(e), this.views.set(t.id, e)), e.position.set(t.x, t.y, t.z), this.direction.set(t.vx, t.vy, t.vz).normalize(), e instanceof be ? (this.direction.applyQuaternion(this.rotation), e.material.rotation = Math.atan2(this.direction.y, this.direction.x)) : e.quaternion.setFromUnitVectors(this.axis, this.direction);
		}
		this.texture && (this.texture.offset.x = Math.floor(this.time * 14) % 4 / 4);
	}
	release(e) {
		e.traverse((e) => {
			e instanceof be ? e.material.dispose() : e instanceof w && (e.geometry.dispose(), e.material.dispose());
		}), e.removeFromParent();
	}
	dispose() {
		for (let e of this.views.values()) this.release(e);
		this.views.clear(), this.texture?.dispose(), this.root.removeFromParent();
	}
}, Nr = class {
	enabled = !1;
	ctx = null;
	wind = null;
	rain = null;
	steps = 0;
	master = null;
	volume = .55;
	music = .18;
	melody = 0;
	note = 0;
	samples = /* @__PURE__ */ new Map();
	track = null;
	trackGain = null;
	async loadSamples(e) {
		await Promise.all([
			"woodland",
			"whisper",
			"pickup",
			"harvest",
			"craft",
			"build",
			"hurt"
		].map(async (t) => {
			try {
				let n = await fetch("/audio/origin/" + t + ".ogg");
				if (!n.ok) return;
				let r = await e.decodeAudioData(await n.arrayBuffer());
				if (e !== this.ctx) return;
				if (this.samples.set(t, r), t === "whisper") {
					let t = e.createBuffer(r.numberOfChannels, r.length, r.sampleRate);
					for (let e = 0; e < r.numberOfChannels; e++) {
						let n = r.getChannelData(e).slice();
						n.reverse(), t.copyToChannel(n, e);
					}
					this.samples.set("rot-whisper", t);
				}
			} catch {}
		}));
	}
	updateTrack(e) {
		let t = this.samples.get("woodland"), n = this.ctx;
		return !n || !t || !this.master ? !1 : (this.track || (this.trackGain = n.createGain(), this.trackGain.gain.value = 0, this.track = n.createBufferSource(), this.track.buffer = t, this.track.loop = !0, this.track.connect(this.trackGain).connect(this.master), this.track.start()), this.trackGain.gain.setTargetAtTime(e ? 0 : this.music, n.currentTime, .18), !0);
	}
	async setEnabled(e) {
		if (this.enabled = e, !e) {
			await this.ctx?.suspend();
			return;
		}
		this.ctx ??= new AudioContext();
		let t = this.ctx;
		if (this.master || (this.master = t.createGain(), this.master.connect(t.destination)), this.master.gain.value = this.volume, await t.resume(), this.wind) return;
		let n = t.createBuffer(1, t.sampleRate * 2, t.sampleRate), r = n.getChannelData(0), i = 918273;
		for (let e = 0; e < r.length; e++) i = Math.imul(i, 1664525) + 1013904223 >>> 0, r[e] = i / 2147483648 - 1;
		let a = t.createBufferSource();
		a.buffer = n, a.loop = !0;
		let o = t.createBiquadFilter();
		o.type = "lowpass", o.frequency.value = 260;
		let s = t.createBiquadFilter();
		s.type = "highpass", s.frequency.value = 1300, this.wind = t.createGain(), this.rain = t.createGain(), this.wind.gain.value = this.rain.gain.value = 0, a.connect(o).connect(this.wind).connect(this.master), a.connect(s).connect(this.rain).connect(this.master), a.start(), this.loadSamples(t);
	}
	setVolume(e) {
		this.volume = Math.max(0, Math.min(1, e)), this.ctx && this.master && this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, .1);
	}
	update(e, t, n, r, i, a) {
		if (!this.ctx || !this.enabled) return;
		let o = this.ctx, s = a ? 0 : r ? .15 : 1;
		if (this.wind?.gain.setTargetAtTime(.035 * s, o.currentTime, .3), this.rain?.gain.setTargetAtTime(i ? .028 * s : 0, o.currentTime, .3), !this.updateTrack(a) && !a && this.music > 0 && (this.melody -= e, this.melody <= 0)) {
			this.melody = 4;
			let e = [
				196,
				246.94,
				293.66,
				246.94,
				220,
				261.63,
				329.63,
				293.66
			];
			this.tone(e[this.note++ % e.length], this.music * .07, 2.8);
		}
		a || t < .5 ? this.steps = 0 : (this.steps -= e, this.steps <= 0 && (this.steps = t > 5 ? .26 : .4, this.tone(n ? 95 : 145, n ? .045 : .022, .045)));
	}
	windNote(e) {
		if (!this.enabled || !this.ctx || !this.master) return;
		let t = this.ctx, n = t.currentTime, r = t.createOscillator(), i = t.createGain();
		r.frequency.value = [
			293.66,
			349.23,
			392,
			349.23,
			440,
			523.25
		][Math.min(5, e)], i.gain.setValueAtTime(1e-4, n), i.gain.exponentialRampToValueAtTime(.055, n + .25), i.gain.exponentialRampToValueAtTime(1e-4, n + .95), r.connect(i).connect(this.master), r.start(n), r.stop(n + 1), r.onended = () => {
			r.disconnect(), i.disconnect();
		};
	}
	stoneNote(e) {
		this.enabled && this.tone([
			130.81,
			146.83,
			164.81,
			174.61,
			196,
			220,
			246.94
		][e] ?? 110, .12, .85);
	}
	bell(e) {
		this.enabled && this.tone([
			523.25,
			659.25,
			783.99,
			1046.5
		][e % 4], .09, .55);
	}
	impact(e) {
		if (!this.enabled || !this.ctx || !this.master) return;
		let t = this.samples.get(e);
		if (t) {
			let e = this.ctx.createBufferSource();
			e.buffer = t, e.connect(this.master), e.onended = () => e.disconnect(), e.start();
		} else this.tone(e === "hurt" ? 160 : e === "harvest" ? 290 : e === "craft" ? 520 : e === "build" ? 220 : e === "ui" ? 430 : 340, .045, .1);
	}
	tone(e, t, n) {
		if (!this.ctx) return;
		let r = this.ctx, i = r.createOscillator(), a = r.createGain();
		i.type = "triangle", i.frequency.setValueAtTime(e, r.currentTime), i.frequency.exponentialRampToValueAtTime(e * .4, r.currentTime + n), a.gain.setValueAtTime(t, r.currentTime), a.gain.exponentialRampToValueAtTime(1e-4, r.currentTime + n), i.connect(a).connect(this.master), i.start(), i.stop(r.currentTime + n), i.onended = () => {
			i.disconnect(), a.disconnect();
		};
	}
	dispose() {
		this.track?.stop(), this.track?.disconnect(), this.trackGain?.disconnect(), this.samples.clear(), this.ctx?.close(), this.ctx = null;
	}
}, Pr = class {
	field;
	session;
	root = new x();
	region = "";
	sites = [];
	views = /* @__PURE__ */ new Map();
	constructor(e, t) {
		this.field = e, this.session = t, this.sites = Ze(e.seed, t.position[0], t.position[1], e);
	}
	sync(e, t, n) {
		if (this.root.visible = !n, n) return;
		let r = Math.floor(e.x / 160) + ":" + Math.floor(e.z / 160);
		if (r !== this.region) {
			this.region = r, this.sites = Ze(this.field.seed, e.x, e.z, this.field);
			let t = new Set(this.sites.map((e) => e.id));
			for (let [e, n] of this.views) t.has(e) || (this.release(n), this.views.delete(e));
			for (let e of this.sites) {
				if (this.views.has(e.id)) continue;
				let t = new x();
				t.position.set(e.x, e.y, e.z);
				let n = (n, r, i, a) => {
					let o = at(n);
					if (!o) return;
					let s = new j(a, a);
					s.translate(0, a / 2, 0);
					let c = new w(s, k(o.map, o.normalMap));
					c.position.set(r, this.field.heightAt(e.x + r, e.z + i) - e.y, i), c.layers.set(1), c.name = n, t.add(c);
				};
				n("furn_chest", 0, 0, 2.4), e.kind === "ruin" ? (n("ruined-wall-arch", -3, -2, 4.8), n("ruined-wall-low", 3, -3, 4.8), n("ruin_pillar", -2, 3, 3.2)) : (n("furn_campfire", -3, 0, 2.5), n("furn_drying_rack", 2, -3, 3)), this.root.add(t), this.views.set(e.id, t);
			}
		}
		for (let [e, n] of this.views) for (let r of n.children) t.getWorldQuaternion(r.quaternion), r instanceof w && r.material instanceof ie && r.material.color.set(this.session.lootedSites.has(e) ? "#8a8c75" : "#ffffff");
	}
	clearAt(e, t) {
		return this.sites.some((n) => Math.hypot(n.x - e, n.z - t) < 7);
	}
	nearby(e) {
		return this.sites.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4 && Math.abs(t.y - e.y) < .85);
	}
	interact(e) {
		let t = this.nearby(e);
		return t ? this.session.lootedSites.has(t.id) ? "Nơi này đã được tìm kiếm." : (this.session.lootedSites.add(t.id), t.kind === "ruin" && this.session.story.journalPages.size < 4 && (this.session.story.journalPages.add(t.id), this.session.story.journalPages.size === 4 && this.session.chapter.finishSide("side:tower_diary"), this.session.chapter.notices.push("Tìm thấy trang nhật ký " + this.session.story.journalPages.size + "/4.")), this.session.loot.spawn(fn(this.field.seed, t.id, [
			{
				id: "stone",
				min: 3,
				max: 8
			},
			{
				id: "fiber",
				min: 2,
				max: 5
			},
			{
				id: "dry_bark",
				min: 1,
				max: 3
			},
			{
				id: "coal",
				min: 1,
				max: 2,
				chance: .25
			}
		]), t, "outside"), "Đã tìm thấy nguyên liệu cũ · R để nhặt") : null;
	}
	release(e) {
		e.traverse((e) => {
			e instanceof w && (e.geometry.dispose(), e.material.dispose());
		}), e.removeFromParent();
	}
	dispose() {
		for (let e of this.views.values()) this.release(e);
		this.root.removeFromParent();
	}
}, Fr = class {
	get preview() {
		return typeof location < "u" && new URLSearchParams(location.search).get("preview") === "1";
	}
	root = new x();
	portal = new x();
	current;
	chapterDoors = [];
	setChapterDoor(e) {
		let t = this.chapterDoors[0];
		(t?.x !== e?.x || t?.z !== e?.z) && (this.chapterDoors = e ? [{ ...e }] : [], this.region = "");
	}
	preserved = [];
	markers = /* @__PURE__ */ new Map();
	region = "";
	indexKey;
	field;
	constructor(e) {
		if (this.field = e, !this.preview) try {
			this.preserved = Jn(localStorage, e.seed);
		} catch {}
		this.current = new On(e), this.root.add(this.current.root), this.indexKey = "forest-active-cave:" + e.seed, this.sync({
			x: 0,
			z: 0
		});
	}
	doorsAround(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of [
			...Qe(this.field.seed, e.x, e.z, this.field),
			...this.chapterDoors,
			...this.preserved.filter((t) => Math.abs(t.x - e.x) < 320 && Math.abs(t.z - e.z) < 320)
		]) t.set(n.x + ":" + n.z, n);
		return [...t.values()];
	}
	get chapterRoom() {
		return this.current.chapterRoom;
	}
	get fauna() {
		return this.current.fauna;
	}
	get door() {
		return this.current.door;
	}
	get active() {
		return this.current.active;
	}
	get terrain() {
		return this.current.terrain;
	}
	get layout() {
		return this.current.layout;
	}
	get nodes() {
		return this.current.nodes;
	}
	get spaceId() {
		return this.current.spaceId;
	}
	sync(e) {
		if (this.active) {
			this.current.updateVisibility({
				...e,
				y: this.terrain.heightAt(e.x, e.z)
			});
			return;
		}
		let t = Math.floor(e.x / 160) + "," + Math.floor(e.z / 160);
		if (t === this.region) return;
		this.region = t;
		let n = this.doorsAround(e), r = new Set(n.map((e) => e.x + ":" + e.z));
		for (let [e, t] of this.markers) r.has(e) || (this.release(t), this.markers.delete(e));
		for (let e of n) {
			let t = e.x + ":" + e.z;
			if (this.markers.has(t)) continue;
			let n = this.current.portal.clone(!0);
			n.traverse((e) => {
				e instanceof w && (e.geometry = e.geometry.clone(), e.material = e.material.clone());
			}), n.position.set(e.x, this.field.heightAt(e.x, e.z), e.z), this.portal.add(n), this.markers.set(t, n);
		}
	}
	nearest(e) {
		return [...this.markers.values()].find((t) => Math.hypot(e.x - t.position.x, e.z - t.position.z - 2) < 4);
	}
	clearAt(e, t) {
		return [...this.markers.values()].some((n) => Math.hypot(e - n.position.x, t - n.position.z) < 5);
	}
	near(e) {
		return this.sync(e), !!this.nearest(e);
	}
	toggle(e, t) {
		if (this.active) {
			let n = this.current.toggle(e, t);
			if (n) {
				try {
					this.preview || localStorage.removeItem(this.indexKey);
				} catch {}
				this.portal.visible = !0;
			}
			return n;
		}
		this.sync(e.root.position);
		let n = this.nearest(e.root.position);
		if (!n) return !1;
		(n.position.x !== this.current.door.x || n.position.z !== this.current.door.z) && (this.current.dispose(), this.current = new On(t, {
			x: n.position.x,
			z: n.position.z
		}), this.root.add(this.current.root), this.current.restore(e));
		let r = this.current.toggle(e, t);
		if (r) {
			this.preserved.some((e) => e.x === this.current.door.x && e.z === this.current.door.z) || this.preserved.push({ ...this.current.door }), this.portal.visible = !1;
			try {
				this.preview || localStorage.setItem(this.indexKey, JSON.stringify(this.current.door));
			} catch {}
		}
		return r;
	}
	take(e) {
		this.current.take(e);
	}
	save(e) {
		(typeof location > "u" || new URLSearchParams(location.search).get("preview") !== "1") && this.current.save(e);
	}
	restore(e) {
		if (typeof location > "u" || new URLSearchParams(location.search).get("preview") !== "1") {
			try {
				let e = JSON.parse(localStorage.getItem(this.indexKey) ?? "null");
				e && [e.x, e.z].every((e) => Number.isFinite(e) && Math.abs(e) < 1e6) && (this.current.dispose(), this.current = new On(this.field, e), this.root.add(this.current.root));
			} catch {}
			this.current.restore(e);
		}
	}
	forceExit(e, t) {
		this.current.forceExit(e, t);
		try {
			this.preview || localStorage.removeItem(this.indexKey);
		} catch {}
	}
	faceCamera(e) {
		this.current.faceCamera(e);
		for (let t of this.markers.values()) {
			let n = t.getObjectByName("cave-mouth");
			n && e.getWorldQuaternion(n.quaternion);
		}
	}
	release(e) {
		e.traverse((e) => {
			e instanceof w && (e.geometry.dispose(), e.material.dispose());
		}), e.removeFromParent();
	}
	dispose() {
		this.current.dispose();
		for (let e of this.markers.values()) this.release(e);
		this.root.removeFromParent(), this.portal.removeFromParent();
	}
}, Ir = class {
	remaining = 0;
	get active() {
		return this.remaining > 0;
	}
	trigger(e = !1) {
		this.remaining = Math.max(this.remaining, e ? .075 : .045);
	}
	reset() {
		this.remaining = 0;
	}
	step(e, t = !1) {
		if (t) return this.reset(), 0;
		if (!Number.isFinite(e) || e <= 0) return 0;
		let n = Math.min(e, this.remaining);
		return this.remaining = Math.max(0, this.remaining - n), e - n;
	}
}, Lr = class {
	elapsed = 0;
	x;
	y;
	z;
	constructor(e, t, n) {
		this.x = e, this.y = t, this.z = n;
	}
	get done() {
		return this.elapsed >= .16;
	}
	step(e) {
		if (this.elapsed = Math.min(.16, this.elapsed + Math.max(0, Number.isFinite(e) ? e : 0)), this.done) return {
			x: 0,
			y: 0,
			z: 0
		};
		let t = (1 - this.elapsed / .16) ** 2;
		return {
			x: this.x * t,
			y: this.y * t,
			z: this.z * t
		};
	}
};
// src/openworld/map-raster.ts
function Rr(e, t, n, r) {
	let i = /* @__PURE__ */ new Uint8ClampedArray(16384), a = r?.preset.waterLevel ?? 0;
	for (let o = 0; o < 4096; o++) {
		if (!(e[o >> 3] & 1 << (o & 7))) continue;
		let s = [
			83,
			123,
			70
		];
		if (r) {
			let e = (t * 64 + o % 64) * 8 + 4, i = (n * 64 + Math.floor(o / 64)) * 8 + 4, c = r.roadHeightAt(e, i);
			if (c < a) s = c < a - 1 ? [
				33,
				107,
				140
			] : [
				83,
				176,
				184
			];
			else {
				let t = {
					coast: [
						170,
						165,
						115
					],
					temperate: [
						90,
						150,
						80
					],
					taiga: [
						110,
						150,
						130
					],
					dry: [
						180,
						160,
						90
					],
					wetland: [
						70,
						120,
						100
					],
					highland: [
						150,
						140,
						125
					]
				}[r.biomeAt(e, i, c).id], n = (r.roadHeightAt(e + 8, i) - c) / 8, a = (.85 + Math.min(1, Math.max(0, c / 12)) * .3) * (1 - Math.max(-.25, Math.min(.25, n * .5))) * (1 - r.vegetationAt(e, i) * .18);
				s = t.map((e) => Math.round(e * a));
			}
		}
		i.set([...s, 255], o * 4);
	}
	return i;
}
// src/openworld/expedition-map.ts
var zr = class {
	session;
	field;
	dialog = document.createElement("dialog");
	button = document.createElement("button");
	canvas = document.createElement("canvas");
	caption = document.createElement("p");
	worker = null;
	repaint = !1;
	tiles = /* @__PURE__ */ new Map();
	span = 192;
	center = {
		x: 0,
		z: 0
	};
	pinList = document.createElement("div");
	pinMode = !1;
	position = {
		x: 0,
		z: 0
	};
	get open() {
		return this.dialog.open;
	}
	constructor(e, t, n, r) {
		if (this.session = e, this.field = t, typeof Worker < "u") try {
			this.worker = new Worker(new URL(
				/* @vite-ignore */
				"/openworld/assets/map-worker-CiEOPZwo.js",
				"" + import.meta.url
			), { type: "module" }), this.worker.onmessage = (e) => {
				let t = e.data, n = this.tiles.get(t.key);
				n && n.revision === t.revision && !t.error && (n.canvas.getContext("2d").putImageData(new ImageData(t.rgba, 64, 64), 0, 0), this.open && !this.repaint && (this.repaint = !0, requestAnimationFrame(() => {
					this.repaint = !1, this.open && this.draw();
				})));
			}, this.worker.onerror = () => {
				this.worker?.terminate(), this.worker = null;
			};
		} catch {
			this.worker = null;
		}
		this.button.id = "map-toggle", this.button.type = "button", this.button.textContent = "Bản đồ · M", this.button.setAttribute("aria-label", "Mở bản đồ khám phá"), document.querySelector(".game-header").append(this.button), this.button.addEventListener("click", n), this.dialog.className = "expedition-map", this.dialog.setAttribute("aria-label", "Bản đồ khám phá Rừng Khởi Nguyên");
		let i = document.createElement("header"), a = document.createElement("h2"), o = document.createElement("button");
		a.textContent = "Dấu chân trong rừng", o.textContent = "Đóng · M / Esc", o.type = "button", o.addEventListener("click", () => this.close()), i.append(a, o);
		let s = document.createElement("nav");
		s.setAttribute("aria-label", "Độ phóng đại bản đồ");
		for (let [e, t] of [
			["Gần", 96],
			["Vùng", 192],
			["Xa", 384]
		]) {
			let n = document.createElement("button");
			n.type = "button", n.textContent = e, n.addEventListener("click", () => {
				this.span = t, this.draw();
			}), s.append(n);
		}
		let c = document.createElement("button");
		c.textContent = "Về người chơi", c.onclick = () => {
			this.center = { ...this.position }, this.draw();
		}, s.append(c);
		let l = document.createElement("button");
		l.textContent = "Ghim vị trí", l.onclick = () => {
			this.pinMode = !this.pinMode, l.setAttribute("aria-pressed", String(this.pinMode)), l.textContent = this.pinMode ? "Bấm ô đã khám phá để ghim" : "Ghim vị trí";
		}, s.append(l), this.pinList.className = "map-pins";
		let u = null;
		this.canvas.addEventListener("pointerdown", (e) => {
			e.button === 0 && (u = {
				x: e.clientX,
				y: e.clientY,
				cx: this.center.x,
				cz: this.center.z,
				moved: !1
			}, this.canvas.setPointerCapture(e.pointerId));
		}), this.canvas.addEventListener("pointermove", (e) => {
			if (!u) return;
			let t = this.canvas.getBoundingClientRect(), n = e.clientX - u.x, r = e.clientY - u.y;
			Math.hypot(n, r) > 4 && (u.moved = !0), u.moved && (this.center = {
				x: u.cx - n / t.width * this.span,
				z: u.cz - r / t.height * this.span
			}, this.draw());
		});
		let d = (e) => {
			let t = this.canvas.getBoundingClientRect(), n = this.center.x + (e.clientX - t.left) / t.width * this.span - this.span / 2, r = this.center.z + (e.clientY - t.top) / t.height * this.span - this.span / 2;
			this.session.exploration.addPin(Math.round(n), Math.round(r)), this.draw();
		};
		this.canvas.addEventListener("pointerup", (e) => {
			u && !u.moved && this.pinMode && d(e), u = null;
		}), this.canvas.addEventListener("pointercancel", () => {
			u = null;
		}), this.canvas.addEventListener("contextmenu", (e) => {
			e.preventDefault(), d(e);
		}), this.canvas.addEventListener("wheel", (e) => {
			e.preventDefault(), this.span = Math.max(64, Math.min(1536, this.span * (e.deltaY > 0 ? 1.25 : .8))), this.draw();
		}, { passive: !1 }), this.canvas.width = this.canvas.height = 512, this.canvas.setAttribute("role", "img"), this.canvas.setAttribute("aria-label", "Bản đồ hướng Bắc ở trên; vùng chưa khám phá được che tối");
		let f = document.createElement("p");
		f.textContent = "Bắc ↑ · Xanh: rừng/thấp · Nâu nhạt: cao · Xanh lam: nước · Sáng/tối: cao độ và độ dốc · ▼ Bạn · ◆ Nhà · ✦ Đèn Hiệu · ✧ Địa danh · ⌂ Làng · ⛏ Hang · ▲ Trụ · ○ Giếng · ★ Ghim";
		let p = document.createElement("p");
		p.textContent = "Kéo để di chuyển · Cuộn để phóng/thu · Chuột phải hoặc nút Ghim để đánh dấu vùng đã biết. Bấm ghim bên dưới để xóa. Thế giới tạm dừng khi xem.", this.dialog.append(i, s, this.canvas, this.caption, this.pinList, f, p), document.body.append(this.dialog), this.dialog.addEventListener("cancel", (e) => {
			e.preventDefault(), e.stopPropagation(), this.close();
		}), this.dialog.addEventListener("close", r);
	}
	show(e) {
		let t = performance.now();
		this.position = {
			x: e.x,
			z: e.z
		}, this.center = { ...this.position }, this.draw(), this.caption.dataset.firstDrawMs = (performance.now() - t).toFixed(2), this.dialog.showModal(), this.caption.dataset.openMs = (performance.now() - t).toFixed(2);
	}
	close() {
		this.dialog.close();
	}
	warm(e) {
		for (let t = Math.floor((e.z - 96) / 512); t <= Math.floor((e.z + 96) / 512); t++) for (let n = Math.floor((e.x - 96) / 512); n <= Math.floor((e.x + 96) / 512); n++) this.tile(n, t);
	}
	tile(e, t) {
		let n = this.session.exploration.region(e, t);
		if (!n) return null;
		let r = e + "," + t, i = this.tiles.get(r);
		if (i?.revision === n.revision) return i.canvas;
		i || (i = {
			canvas: document.createElement("canvas"),
			revision: n.revision
		}, i.canvas.width = i.canvas.height = 64, this.tiles.size >= 64 && this.tiles.delete(this.tiles.keys().next().value), this.tiles.set(r, i)), i.revision = n.revision;
		let a = Rr(n.bits, e, t);
		if (i.canvas.getContext("2d").putImageData(new ImageData(a, 64, 64), 0, 0), this.worker) this.worker.postMessage({
			key: r,
			revision: n.revision,
			rx: e,
			rz: t,
			mask: n.bits.slice(),
			preset: this.field.preset,
			seed: this.field.seed,
			foundations: this.field.foundations
		});
		else {
			let a = n.revision;
			setTimeout(() => {
				this.tiles.get(r) === i && i.revision === a && (i.canvas.getContext("2d").putImageData(new ImageData(Rr(n.bits, e, t, this.field), 64, 64), 0, 0), this.open && this.draw());
			}, 0);
		}
		return i.canvas;
	}
	draw() {
		let e = performance.now(), t = this.canvas.getContext("2d"), n = this.center.x - this.span / 2, r = this.center.z - this.span / 2, i = 512 / this.span;
		t.imageSmoothingEnabled = !1, t.fillStyle = "#111f20", t.fillRect(0, 0, 512, 512);
		for (let e = Math.floor(r / 512); e <= Math.floor((r + this.span) / 512); e++) for (let a = Math.floor(n / 512); a <= Math.floor((n + this.span) / 512); a++) {
			let o = this.tile(a, e);
			o && t.drawImage(o, (a * 512 - n) * i, (e * 512 - r) * i, 512 * i, 512 * i);
		}
		let a = (e, a, o, s) => {
			if (!this.session.exploration.seen(e, a)) return;
			let c = (e - n) * i, l = (a - r) * i;
			c < 8 || l < 8 || c > 504 || l > 504 || (t.fillStyle = "#142a26", t.fillRect(c - 9, l - 11, 18, 22), t.fillStyle = s, t.font = "bold 17px sans-serif", t.textAlign = "center", t.fillText(o, c, l + 6));
		};
		for (let e of this.session.exploration.poi.values()) a(e.x, e.z, {
			town: "⌂",
			cave: "⛏",
			ruin: "▦",
			camp: "⚑",
			waystone: "▲",
			well: "○",
			pin: "★",
			landmark: "✧"
		}[e.kind], e.kind === "cave" ? "#c6adee" : e.kind === "landmark" ? "#9ff3ec" : "#eacb78");
		for (let e of this.session.exploration.pins) a(e.x, e.z, "★", "#fff1b0");
		for (let e of this.session.realm.houses.values()) e.owned && a(e.x, e.z, "◆", "#f3c66b");
		a(0, 0, "✦", "#eacb78"), this.session.house && a(this.session.house.x, this.session.house.z, "◆", "#f3c66b"), a(this.position.x, this.position.z, "▼", "#ff8571"), this.caption.textContent = Math.round(this.position.x) + ", " + Math.round(this.position.z) + " · Khung " + Math.round(this.span) + " × " + Math.round(this.span) + " · " + this.session.exploration.cells.size + " ô đã khám phá", this.caption.dataset.renderMs = (performance.now() - e).toFixed(2), new URLSearchParams(location.search).get("debug") === "1" && (this.caption.textContent += " · Vẽ " + this.caption.dataset.renderMs + " ms"), this.pinList.replaceChildren();
		for (let e of this.session.exploration.pins) {
			let t = document.createElement("button");
			t.textContent = "★ " + e.label + " (" + e.x + ", " + e.z + ") ×", t.onclick = () => {
				this.session.exploration.removePin(e.id), this.draw();
			}, this.pinList.append(t);
		}
	}
	dispose() {
		this.worker?.terminate(), this.worker = null, this.tiles.clear(), this.dialog.remove(), this.button.remove();
	}
}, Br = {
	maxHp: "Máu tối đa",
	attack: "Công",
	defense: "Giáp",
	moveFactor: "Tốc độ",
	warmth: "Độ ấm",
	bagSlots: "Sức chứa"
}, Vr = (e, t) => e === "moveFactor" ? Math.round(t * 100) + "%" : e === "warmth" ? (Math.round(t * 10 + 2 ** -52) / 10).toFixed(1) : Math.round(t) + (e === "bagSlots" ? " ô" : ""), Hr = class {
	session;
	equip;
	changed;
	root = document.createElement("section");
	bag = document.createElement("section");
	details = document.createElement("section");
	figure = document.createElement("canvas");
	direction = 0;
	slots = /* @__PURE__ */ new Map();
	statTable = document.createElement("tbody");
	progress = document.createElement("div");
	effects = document.createElement("div");
	tooltip = document.createElement("p");
	comparison = null;
	constructor(e, t, n) {
		this.session = e, this.equip = t, this.changed = n, this.root.className = "character-layout", this.root.setAttribute("aria-label", "Nhân vật và trang bị");
		let r = document.createElement("section");
		r.className = "character-portrait", r.innerHTML = "<h3>Nhân vật & trang bị</h3>";
		let i = document.createElement("div");
		i.className = "paperdoll";
		let a = document.createElement("div"), o = document.createElement("div"), s = document.createElement("div");
		s.className = "accessory-slots", this.figure.width = this.figure.height = 320, this.figure.setAttribute("role", "img"), this.figure.setAttribute("aria-label", "Nhân vật đang mặc trang bị hiện tại");
		for (let e of St) {
			let t = document.createElement("button");
			t.type = "button", t.className = "sheet-equip-slot", t.dataset.slot = e, t.onclick = () => {
				let t = this.session.survival.equipment[e];
				t && (this.equip(t.uid), this.changed());
			}, t.onmouseenter = () => {
				let t = this.session.survival.equipment[e];
				t && this.preview(t.uid);
			}, t.onfocus = () => {
				let t = this.session.survival.equipment[e];
				t && this.preview(t.uid);
			}, t.onmouseleave = () => this.preview(null), t.onblur = () => this.preview(null), this.slots.set(e, t), ([
				"head",
				"body",
				"legs",
				"feet"
			].includes(e) ? a : [
				"ring",
				"neck",
				"charm"
			].includes(e) ? s : o).append(t);
		}
		i.append(a, this.figure, o), r.append(i, s);
		let c = document.createElement("button");
		c.type = "button", c.textContent = "Xoay nhân vật ↻", c.onclick = () => {
			this.direction = (this.direction + 1) % 3, this.paint();
		}, r.append(c, this.progress), this.details.className = "character-stat-column", this.details.innerHTML = "<h3>Chỉ số nhân vật</h3>";
		let l = document.createElement("table");
		l.className = "character-stat-table", l.innerHTML = "<thead><tr><th>Chỉ số</th><th>Hiện tại</th><th>Nếu mặc / tháo</th><th>Δ</th></tr></thead>", l.append(this.statTable), this.effects.className = "character-effects", this.effects.setAttribute("aria-label", "Hiệu ứng đang có"), this.tooltip.className = "gear-compare-note", this.tooltip.setAttribute("role", "status"), this.tooltip.hidden = !0, this.details.append(l, this.tooltip, this.effects), this.bag.className = "character-bag-column", this.bag.innerHTML = "<h3>Túi đồ</h3><p class=\"sheet-bag-help\">Rê chuột hoặc Tab để so sánh. Bấm / Enter / Shift+bấm để mặc hoặc tháo. Phím Q đổi vũ khí và công cụ.</p>", this.root.append(r, this.details, this.bag);
	}
	preview(e) {
		this.comparison = e;
		let t = this.session.survival.gear.find((t) => t.uid === e);
		this.tooltip.hidden = !t, t && (this.tooltip.textContent = F[t.id].name + " · " + _t[dt(t.id)] + " · Bền " + t.durability + "/" + F[t.id].durability + (t.durability <= 0 ? " · ĐÃ HƯ" : "")), this.stats();
	}
	update() {
		let e = this.session.survival;
		for (let [t, n] of this.slots) {
			let r = e.equipment[t], i = Mt(t);
			n.replaceChildren();
			let a = document.createElement("small");
			if (a.textContent = _t[t] + (e.progress.level < i ? " · " + i : ""), n.append(a), n.classList.toggle("empty", !r), n.classList.toggle("broken", !!r && r.durability <= 0), r) {
				let e = document.createElement("img");
				e.src = lt(r.id === "bark_vest" ? "bark_coat" : r.id), e.alt = F[r.id].name, n.append(e), n.title = e.alt + " · Bấm để tháo";
			} else {
				let r = document.createElement("span");
				r.className = "empty-slot-symbol", r.textContent = {
					head: "♙",
					body: "♜",
					legs: "Π",
					feet: "♟",
					weapon: "⚔",
					tool: "⚒",
					offhand: "◇",
					bag: "▣",
					ring: "○",
					neck: "⌾",
					charm: "✧"
				}[t], n.append(r), n.title = _t[t] + (e.progress.level < i ? " · Mở cấp " + i : " · Chưa trang bị");
			}
			n.setAttribute("aria-label", _t[t] + ": " + (r ? F[r.id].name : "trống") + (e.progress.level < i ? " · Khóa cấp " + i : ""));
		}
		this.progress.replaceChildren();
		let t = e.progress, n = document.createElement("h3");
		n.textContent = "Cấp " + t.level;
		let r = document.createElement("progress");
		r.max = Gn(t.level), r.value = t.xp, r.setAttribute("aria-label", "Kinh nghiệm");
		let i = document.createElement("p");
		i.textContent = t.xp + " / " + r.max + " XP · " + t.skillPoints + " điểm kỹ năng", this.progress.append(n, r, i);
		let a = document.createElement("div");
		a.className = "skill-actions";
		for (let [n, r] of [
			["mining", "Khai thác"],
			["combat", "Chiến đấu"],
			["survival", "Sinh tồn"]
		]) {
			let i = document.createElement("button");
			i.type = "button", i.textContent = r + " " + t.skills[n] + " +", i.disabled = t.skillPoints <= 0 || t.skills[n] >= 10, i.title = n === "mining" ? "Mỗi điểm +5% sản lượng nguyên liệu" : n === "combat" ? "Mỗi điểm +3% công" : "Mỗi điểm +2 máu tối đa và +5% độ ấm", i.onclick = () => {
				e.learnSkill(n) && this.changed();
			}, a.append(i);
		}
		this.progress.append(a), this.paint(), this.stats();
	}
	stats() {
		let e = this.session.survival, t = {
			...e.stats,
			attack: e.attack
		}, n = this.comparison ? e.preview(this.comparison) : null;
		this.statTable.replaceChildren();
		for (let [e, r] of Object.entries(Br)) {
			let i = e, a = n?.find((e) => e.key === i), o = document.createElement("tr");
			for (let e of [
				r,
				Vr(i, t[i]),
				a ? Vr(i, a.after) : "—"
			]) {
				let t = document.createElement("td");
				t.textContent = e, o.append(t);
			}
			let s = document.createElement("td");
			s.className = a && a.delta ? "stat-delta " + (a.delta > 0 ? "positive" : "negative") : "", s.textContent = a?.delta ? (a.delta > 0 ? "+" : "−") + Vr(i, Math.abs(a.delta)) : "—", o.append(s), this.statTable.append(o);
		}
		let r = document.createElement("tr");
		r.innerHTML = "<td>Thân nhiệt</td><td>" + e.bodyTemperature.toFixed(1) + "°C</td><td>—</td><td>—</td>", this.statTable.append(r), this.effects.replaceChildren();
		let i = document.createElement("h3");
		i.textContent = "Hiệu ứng đang có", this.effects.append(i);
		let a = [
			e.hunger >= 60 && e.thirst >= 60 ? "No và đủ nước · hồi máu sau khi yên chiến đấu" : "Ăn uống để hồi máu tự nhiên",
			this.session.poisonRemaining > 0 ? "Nhiễm độc · " + Math.ceil(this.session.poisonRemaining) + " giây" : "",
			e.bodyTemperature < 35 ? "Lạnh · tiêu thể lực trước khi mất máu" : "",
			e.bodyTemperature > 39.5 ? "Nóng · tăng khát" : "",
			this.session.torchRemaining > 0 ? "Đuốc · " + Math.ceil(this.session.torchRemaining) + " giây" : "",
			Object.values(e.equipment).filter((t) => t?.durability && t.set && Object.values(e.equipment).filter((e) => e?.durability && e.set === t.set).length >= 3).length ? "Bộ trang phục 3 món · +2 giáp, +0,15 độ ấm" : ""
		];
		for (let e of a.filter(Boolean)) {
			let t = document.createElement("p");
			t.textContent = e, this.effects.append(t);
		}
	}
	paint() {
		let e = this.figure.getContext("2d");
		e.clearRect(0, 0, 320, 320), e.imageSmoothingEnabled = !1;
		let t = this.session.survival, n = zn(this.session.avatar, "walk", this.direction, 0);
		n && e.drawImage(n.map.image, 0, 0, 320, 320);
		for (let n of t.armorItems) {
			let t = Zt(n.id, dt(n.id), this.direction, 0, "walk");
			t && e.drawImage(t.map.image, 0, 0, 320, 320);
		}
	}
}, Ur = (e) => {
	let t = document.createElement("img");
	return t.src = e, t.alt = "", t.draggable = !1, t;
};
function Wr(e) {
	let t = {
		water: "glass_bottle",
		bark_vest: "bark_coat"
	}[e] ?? e;
	return lt(t);
}
var Gr = class {
	session;
	actions;
	signature = "";
	tab = "character";
	sheet;
	craftFilter = "all";
	onlyAvailable = !0;
	root;
	grid;
	recipes;
	preview;
	hotbar;
	active = 0;
	selectedRef = null;
	bagHotbar;
	constructor(e, t) {
		this.session = e, this.actions = t, this.root = document.querySelector("#survival-panel .survival-card"), this.root.innerHTML = "<header><div><small>HÀNH TRANG NGƯỜI LỮ HÀNH</small><h2 id=\"survival-title\">Túi đồ</h2></div><button id=\"close-inventory\" aria-label=\"Đóng túi đồ\">Đóng · I</button></header><p id=\"character-stats\"></p><nav class=\"bag-tabs\" aria-label=\"Các mục hành trang\"><button data-tab=\"bag\" aria-pressed=\"true\">Túi đồ</button><button data-tab=\"craft\">Chế tạo</button><button data-tab=\"plans\">Bản vẽ</button><button data-tab=\"build\">Xây dựng</button></nav><p id=\"bag-context\"></p><p id=\"bag-capacity\"></p><section class=\"bag-quick-section\"><h3>Thanh sử dụng nhanh <small>Kéo vật phẩm vào ô 1–9</small></h3><div class=\"bag-quickbar\" aria-label=\"Gán vật phẩm sử dụng nhanh\"></div></section><div class=\"bag-layout\"><div id=\"item-grid\" class=\"item-grid\" aria-label=\"Các ô vật phẩm\"></div><aside class=\"item-details\"><h3 id=\"item-name\">Chọn một vật phẩm</h3><p id=\"item-description\">Kéo vật phẩm vào ô 1–9 để dùng nhanh. Bấm trang bị để mặc/tháo. Chuột phải hoặc Delete trên ô nhanh để bỏ gán.</p><button id=\"consume-item\" disabled>Sử dụng vật phẩm</button><p id=\"room-details\"></p><div class=\"bag-actions\"><button id=\"refill-water\">Nạp nước sạch vào bình</button><button id=\"repair-gear\">Sửa trang bị theo vật liệu</button><button id=\"cook-food\">Nấu nấm tại bếp</button><button id=\"home-interact\">Vào / ra nhà · G</button><button id=\"home-upgrade\">Nâng cấp nhà</button><button id=\"chest-deposit\">Gửi nguyên liệu vào rương gần</button><button id=\"chest-withdraw\">Lấy nguyên liệu từ rương gần</button></div></aside></div><div id=\"recipe-grid\" class=\"recipe-grid\" hidden></div><p class=\"bag-note\">Chế tạo vật phẩm tại bàn thao tác, lửa trại hoặc lò rèn. Chòi/nhà cần học bản vẽ. Thế giới tạm dừng khi mở túi.</p><div id=\"gear-list\" hidden></div><button id=\"drink-water\" hidden>Uống nước</button>";
		let n = document.createElement("div");
		n.className = "equipment-dock", n.setAttribute("aria-label", "Các ô trang bị"), this.root.querySelector(".bag-layout").before(n), this.grid = this.root.querySelector("#item-grid"), this.recipes = this.root.querySelector("#recipe-grid");
		let r = document.createElement("button");
		r.dataset.tab = "character", r.textContent = "Nhân vật", this.root.querySelector(".bag-tabs").prepend(r), this.sheet = new Hr(e, (e) => t.use("gear:" + e), () => {
			t.save(), this.signature = "", this.render();
		}), this.root.querySelector(".bag-layout").before(this.sheet.root), this.root.querySelector("#character-stats").hidden = !0;
		let i = document.createElement("div");
		i.className = "discard-controls";
		let a = document.createElement("input");
		a.type = "number", a.min = "1", a.max = "9999", a.value = "1", a.setAttribute("aria-label", "Số lượng vứt");
		let o = document.createElement("button");
		o.type = "button", o.textContent = "Vứt xuống đất", o.id = "discard-item", o.disabled = !0, o.addEventListener("click", () => {
			this.selectedRef && (t.discard(this.selectedRef, Number(a.value)), this.signature = "", this.render());
		}), i.append(a, o), this.root.querySelector(".item-details").appendChild(i), this.preview = document.createElement("section"), this.preview.className = "craft-preview", this.preview.textContent = "Chọn công thức để xem nguyên liệu và kết quả.", this.recipes.before(this.preview);
		let s = document.createElement("div");
		s.className = "recipe-filters", s.innerHTML = "<label>Nhóm <select aria-label=\"Lọc công thức\"><option value=\"all\">Tất cả</option><option value=\"tool\">Công cụ</option><option value=\"armor\">Giáp</option><option value=\"processed\">Gia công</option><option value=\"consumable\">Dùng trực tiếp</option></select></label><label><input type=\"checkbox\" checked> Chế được bây giờ</label>", this.recipes.before(s), s.querySelector("select").addEventListener("change", (e) => {
			this.craftFilter = e.target.value, this.signature = "", this.render();
		}), s.querySelector("input").addEventListener("change", (e) => {
			this.onlyAvailable = e.target.checked, this.signature = "", this.render();
		});
		let c = document.createElement("p");
		c.id = "craft-queue", this.recipes.before(c), this.hotbar = document.querySelector(".quick-slots"), this.hotbar.replaceChildren(), this.bagHotbar = this.root.querySelector(".bag-quickbar");
		for (let n of [this.hotbar, this.bagHotbar]) for (let r = 0; r < 9; r++) {
			let i = document.createElement("button");
			i.id = `${n === this.hotbar ? "quick" : "bag-quick"}-${r + 1}`, i.className = "item-slot quick-slot", i.type = "button", i.addEventListener("click", () => {
				this.active = r, t.quick(r + 1), this.signature = "";
			}), i.addEventListener("dragover", (e) => {
				e.preventDefault(), i.classList.add("drop-over");
			}), i.addEventListener("dragleave", () => i.classList.remove("drop-over")), i.addEventListener("drop", (n) => {
				n.preventDefault(), i.classList.remove("drop-over");
				let a = n.dataTransfer?.getData("text/plain");
				a && this.valid(a) && (e.quickbar[r] = a, this.signature = "", t.save(), this.render());
			});
			let a = () => {
				e.quickbar[r] = null, this.signature = "", t.save(), this.render();
			};
			i.addEventListener("contextmenu", (e) => {
				e.preventDefault(), a();
			}), i.addEventListener("keydown", (e) => {
				e.key === "Delete" && a();
			}), n.appendChild(i);
		}
		this.root.querySelectorAll("[data-tab]").forEach((e) => e.addEventListener("click", () => {
			this.tab = e.dataset.tab, this.preview.textContent = "Chọn công thức để xem nguyên liệu và kết quả.", this.signature = "", this.render();
		}));
		let l = document.createElement("button");
		l.type = "button", l.textContent = "Sắp xếp / thu nội thất · J", l.onclick = t.arrange, this.root.querySelector(".bag-actions").appendChild(l);
		let u = document.createElement("button");
		u.type = "button", u.textContent = "Lấy nước vào bể / hứng mưa", u.addEventListener("click", t.fillWater), this.root.querySelector(".bag-actions").appendChild(u);
		for (let e of [
			"wood",
			"charcoal",
			"coal"
		]) {
			let n = document.createElement("button");
			n.textContent = "Tiếp 1 " + ot[e] + " vào lò", n.onclick = () => t.fuel(e), this.root.querySelector(".bag-actions").appendChild(n);
		}
		let d = document.createElement("button");
		d.textContent = "Ngủ đến bình minh · gần giường", d.onclick = t.sleep, this.root.querySelector(".bag-actions").appendChild(d), this.root.querySelector("#home-interact").addEventListener("click", t.interact), this.root.querySelector("#home-upgrade").addEventListener("click", t.upgrade), this.root.querySelector("#chest-deposit").addEventListener("click", () => t.chest(!0)), this.root.querySelector("#chest-withdraw").addEventListener("click", () => t.chest(!1)), this.root.querySelector("#consume-item").addEventListener("click", () => {
			this.selectedRef && (t.use(this.selectedRef), this.signature = "", this.render());
		}), this.root.addEventListener("keydown", (e) => {
			if (e.key !== "Tab") return;
			let t = [...this.root.querySelectorAll("button:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex=\"0\"]")].filter((e) => e.getClientRects().length);
			if (!t.length) return;
			let n = t[0], r = t.at(-1);
			e.shiftKey && document.activeElement === n ? (e.preventDefault(), r.focus()) : !e.shiftKey && document.activeElement === r && (e.preventDefault(), n.focus());
		}), this.render();
	}
	valid(e) {
		return Object.hasOwn(ot, e) || this.session.survival.gear.some((t) => `gear:${t.uid}` === e);
	}
	describe(e) {
		let t = this.session.survival.gear.find((t) => `gear:${t.uid}` === e);
		if (t) {
			let e = F[t.id];
			return {
				id: t.id,
				name: e.name,
				count: 1,
				note: `${dt(t.id) === "tool" ? "Công cụ khai thác · không cộng công chiến đấu" : "Công " + e.attack} · Giáp ${e.defense} · Độ bền ${t.durability}/${e.durability}${t.durability <= 0 ? " · ĐÃ HƯ" : ""}` + (t.id.startsWith("fishing_rod") ? " · Dùng mồi ấu trùng gỗ hoặc hạt cỏ. Đứng ở bờ, bấm gần cá, chờ phao chìm rồi R để kéo. WASD để di chuyển." : ""),
				broken: t.durability <= 0
			};
		}
		if (e === "water") return {
			id: e,
			name: "Bình nước",
			count: this.session.survival.water,
			note: "Uống để hồi nước. Lấy đầy tại nhà hoặc đèn hiệu.",
			broken: !1
		};
		let n = Lt[e];
		return {
			id: e,
			name: ot[e] ?? "Ô trống",
			count: this.session.activeHomestead.stock(this.session.supplies)[e] ?? 0,
			note: [
				Xt(e),
				n?.description,
				n?.sources ? "Nguồn: " + n.sources : "",
				n?.uses ? "Dùng để: " + n.uses : "",
				n ? "Xếp chồng: " + n.stack : ""
			].filter(Boolean).join(" · "),
			broken: !1
		};
	}
	slot(e, t) {
		let n = this.describe(e), r = {
			...n,
			count: t ?? n.count
		}, i = document.createElement("button");
		i.type = "button", i.className = `item-slot${r.broken ? " broken" : ""}`, i.title = `${r.name}\n${r.note}`, i.classList.toggle("rare", (Lt[r.id]?.rarity ?? "").includes("Hiếm")), i.classList.toggle("equipped", this.session.survival.isEquipped(e.slice(5))), i.setAttribute("aria-label", `${r.name}, ${r.count}, ${r.note}`), i.draggable = !0, i.appendChild(Ur(Wr(r.id)));
		let a = document.createElement("span");
		a.className = "stack-count", a.textContent = String(r.count), i.appendChild(a);
		let o = this.session.survival.gear.find((t) => `gear:${t.uid}` === e);
		if (o) {
			let t = () => this.sheet.preview(o.uid);
			i.addEventListener("mouseenter", t), i.addEventListener("focus", t), i.addEventListener("mouseleave", () => this.sheet.preview(null)), i.addEventListener("blur", () => this.sheet.preview(null)), i.addEventListener("contextmenu", (t) => {
				t.preventDefault(), this.actions.use(e), this.signature = "", this.render();
			});
		}
		if (o) {
			let e = document.createElement("meter");
			e.className = "item-durability", e.min = 0, e.max = F[o.id].durability, e.value = o.durability, e.title = r.note, i.appendChild(e);
		}
		let s = document.createElement("small");
		return s.textContent = r.name, i.appendChild(s), i.addEventListener("dragstart", (t) => {
			t.dataTransfer?.setData("text/plain", e), t.dataTransfer && (t.dataTransfer.effectAllowed = "copy");
		}), i.addEventListener("click", () => {
			this.selectedRef = e, this.root.querySelector("#consume-item").disabled = !e.startsWith("furn_") && !et(e) && !Hn(e) && ![
				"bandage",
				"antidote",
				"torch",
				"clean_water",
				"glass_bottle",
				"mana_potion",
				"rot_antidote",
				"spirit_water",
				"rot_mushroom",
				...Object.keys(ot).filter((e) => e.startsWith("seal_"))
			].includes(e) || r.count <= 0, this.root.querySelector("#discard-item").disabled = !1, document.getElementById("item-name").textContent = r.name, document.getElementById("item-description").textContent = r.note, e.startsWith("gear:") && (this.actions.use(e), this.signature = "", this.render());
		}), i;
	}
	recipe(e, t, n, r, i, a, o = 1) {
		let s = this.session.chapter.recipeAllowed(t);
		if (!s) {
			if (this.tab === "craft" && this.onlyAvailable) return;
			r = "Chưa học công thức · " + r;
		}
		t === "plan_rune_bench" && (r = "Mộc Linh trao sau Tiếng Chuông; không tự chế bản vẽ."), this.tab === "craft" && (n = this.session.recipeCost(t, Object.hasOwn(F, t) ? "gear" : "process", this.actions.craftStock()));
		let c = ht[t]?.requires ?? [], l = s && c.every((e) => this.actions.station(e)) && (!a || this.actions.station(a)) && Object.entries(n).every(([e, t]) => (this.actions.craftStock()[e] ?? 0) >= t);
		if (this.tab === "craft" && this.onlyAvailable && !l) return;
		let u = ht[t];
		if (this.tab === "craft" && this.craftFilter !== "all" && u?.kind !== this.craftFilter) return;
		let d = document.createElement("button");
		d.type = "button", d.className = "recipe-card", d.classList.toggle("recipe-locked", !l), d.appendChild(Ur(Wr(t)));
		let f = document.createElement("strong");
		f.textContent = e, d.appendChild(f);
		let p = document.createElement("span");
		p.textContent = Dt(n), d.appendChild(p);
		let m = document.createElement("small");
		m.textContent = r + (c.length ? " + " + c.map((e) => Bt[e] ?? e).join(", ") : "") + " · " + (ht[t]?.seconds ?? 15) + " giây", d.appendChild(m), d.addEventListener("click", () => this.showRecipe(e, t, n, r, i, a, o)), this.recipes.appendChild(d);
	}
	showRecipe(e, t, n, r, i, a, o = 1) {
		this.tab === "craft" && (n = this.session.recipeCost(t, Object.hasOwn(F, t) ? "gear" : "process")), this.preview.replaceChildren();
		let s = document.createElement("h3");
		s.textContent = e;
		let c = document.createElement("p");
		c.textContent = r, this.preview.append(s, c);
		let l = document.createElement("div");
		l.className = "craft-pipeline";
		let u = this.actions.craftStock(), d = !0;
		for (let [e, t] of Object.entries(n)) {
			if (t <= 0) continue;
			let n = document.createElement("div");
			n.className = "craft-input", n.appendChild(Ur(Wr(e)));
			let r = document.createElement("span");
			r.textContent = (e === "stream_water" ? "Nước tại bể / nguyên liệu" : ot[e]) + ": " + u[e] + "/" + t, u[e] < t && (d = !1, n.classList.add("missing")), n.appendChild(r), l.appendChild(n);
		}
		let f = document.createElement("span");
		f.className = "craft-arrow", f.textContent = "→", l.appendChild(f);
		let p = document.createElement("div");
		p.className = "craft-output", p.appendChild(Ur(Wr(t)));
		let m = document.createElement("strong");
		m.textContent = o + " × " + (ot[t] ?? e), p.appendChild(m), l.appendChild(p);
		let h = document.createElement("button");
		h.type = "button", h.className = "craft-confirm";
		let g = (!a || this.actions.station(a)) && (ht[t]?.requires ?? []).every((e) => this.actions.station(e));
		h.disabled = !d || !g || r === "Đã học", h.textContent = g ? d ? this.tab === "build" ? "Chọn vị trí xây" : "Ghép / chế tạo" : "Chưa đủ nguyên liệu" : "Đến gần đúng trạm", h.addEventListener("click", () => {
			i(), this.signature = "", this.render(), this.showRecipe(e, t, n, r, i, a, o);
		}), this.preview.append(l, h);
	}
	renderHotbars() {
		let e = this.session;
		for (let t of [this.hotbar, this.bagHotbar]) for (let n = 0; n < 9; n++) {
			let r = t.children[n], i = e.quickbar[n];
			r.replaceChildren();
			let a = document.createElement("kbd");
			if (a.textContent = String(n + 1), r.appendChild(a), r.setAttribute("aria-pressed", String(this.active === n)), i && this.valid(i)) {
				let e = this.describe(i);
				r.appendChild(Ur(Wr(e.id))), r.title = `${n + 1} · ${e.name}\n${e.note}`, r.setAttribute("aria-label", `${n + 1} · ${e.name}`);
				let t = document.createElement("span");
				t.className = "stack-count", t.textContent = String(e.count), r.appendChild(t), r.classList.toggle("broken", e.broken);
			} else r.title = `Ô ${n + 1} · Kéo vật phẩm vào`, r.setAttribute("aria-label", `Ô nhanh ${n + 1} trống`), r.classList.remove("broken");
		}
	}
	render() {
		let e = this.session, t = e.activeHomestead.stock(e.supplies), n = !document.getElementById("survival-panel").hidden, r = JSON.stringify([
			t,
			e.survival.progress,
			e.survival.tool,
			e.survival.accessories,
			e.survival.activeHand,
			e.survival.gear,
			e.survival.weapon,
			e.survival.body,
			e.survival.slots,
			e.stationWater,
			e.stationFuel,
			e.debugInventory,
			n ? e.craftJobs.map((e) => [e.id, Math.ceil(e.remaining)]) : e.craftJobs.length,
			e.survival.water,
			e.quickbar,
			e.story.recipes.size,
			e.magic.runes.size,
			e.magic.known.size,
			e.story.shards.size,
			e.story.events.size,
			e.story.completed.size,
			!!e.story.plant,
			e.activeHomestead.blueprints.size,
			e.activeHomestead.tier,
			e.activeHomestead.space,
			n,
			this.tab,
			this.active
		]);
		if (r === this.signature || (this.signature = r, this.renderHotbars(), !n)) return;
		this.root.querySelector("#survival-title").textContent = {
			character: "Nhân vật",
			bag: "Túi đồ",
			craft: "Chế tạo",
			plans: "Bản vẽ",
			build: "Xây dựng"
		}[this.tab], this.root.querySelector("#consume-item").disabled = !this.selectedRef || !this.selectedRef.startsWith("furn_") && !et(this.selectedRef) && !Hn(this.selectedRef) && ![
			"bandage",
			"antidote",
			"torch",
			"clean_water",
			"glass_bottle",
			"mana_potion",
			"rot_antidote",
			"spirit_water",
			"rot_mushroom",
			...Object.keys(ot).filter((e) => e.startsWith("seal_"))
		].includes(this.selectedRef) || (t[this.selectedRef] ?? 0) <= 0, this.root.querySelectorAll("[data-tab]").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.tab === this.tab)));
		let i = this.tab === "character", a = this.tab === "bag" || i;
		this.root.classList.toggle("character-tab", i), this.sheet.root.hidden = !i, this.root.querySelector(".bag-layout").toggleAttribute("hidden", this.tab !== "bag"), this.recipes.hidden = a, this.preview.hidden = a;
		let o = this.root.querySelector(".bag-layout"), s = this.root.querySelector(".item-details");
		(i ? this.sheet.bag : o).append(this.grid), (i ? this.sheet.details : o).append(s), i && this.sheet.update(), this.root.querySelector(".bag-quick-section").toggleAttribute("hidden", this.tab !== "bag");
		let c = this.root.querySelector(".equipment-dock");
		c.toggleAttribute("hidden", this.tab !== "bag"), c.replaceChildren();
		for (let [t, n] of [
			["head", "Nón"],
			["body", "Áo"],
			["legs", "Quần"],
			["feet", "Giày"]
		]) {
			let r = e.survival.armorItems.find((e) => F[e.id].slot === t), i = document.createElement("button");
			i.type = "button", i.className = "equipment-slot", i.textContent = n, r ? (i.appendChild(Ur(Wr(r.id))), i.title = F[r.id].name, i.addEventListener("click", () => {
				this.actions.use("gear:" + r.uid), this.signature = "", this.render();
			})) : i.setAttribute("aria-label", n + " chưa trang bị"), c.appendChild(i);
		}
		this.grid.replaceChildren();
		for (let t of e.survival.gear) this.grid.appendChild(this.slot(`gear:${t.uid}`));
		for (let [n, r] of Object.entries(t)) if (r > 0) {
			if (e.debugInventory) this.grid.appendChild(this.slot(n));
			else for (let e = r; e > 0; e -= Bn(n)) this.grid.appendChild(this.slot(n, Math.min(e, Bn(n))));
		}
		let l = this.root.querySelector(".chapter-pouch");
		l || (l = document.createElement("section"), l.className = "chapter-pouch", this.root.querySelector(".bag-layout").after(l)), l.hidden = this.tab !== "bag", l.replaceChildren();
		let u = document.createElement("h3");
		u.textContent = "Vật phẩm truyện · giữ lại khi gục ngã", l.append(u);
		for (let t of ln(e)) {
			let e = document.createElement("span");
			e.className = "chapter-pouch-item", e.append(Ur(lt(t.id)), document.createTextNode(t.name + (t.count > 1 ? " ×" + t.count : ""))), l.append(e);
		}
		for (this.root.querySelector("#bag-capacity").textContent = e.debugInventory ? "Chế độ thử · túi không giới hạn" : e.inventorySlotsUsed() + " / " + e.survival.bagCapacity + " ô · vật phẩm xếp chồng theo loại"; this.grid.children.length < Math.ceil(Math.max(32, this.grid.children.length) / 8) * 8;) {
			let e = document.createElement("span");
			e.className = "item-slot empty-slot", e.setAttribute("aria-hidden", "true"), this.grid.appendChild(e);
		}
		if (this.recipes.replaceChildren(), this.root.querySelector(".recipe-filters").toggleAttribute("hidden", this.tab !== "craft"), this.root.querySelector("#craft-queue").textContent = e.craftJobs.length ? "Đang chế: " + e.craftJobs.map((t) => (ht[t.id]?.name ?? t.id) + " · " + Math.ceil(t.remaining) + "s" + (e.craftBlocked(t) ? " · Hết nhiên liệu" : e.craftRate(t) < 1 ? " · Mưa: nấu chậm 50%" : "")).join(" | ") : "Chưa có món đang chế", this.tab === "craft") {
			for (let [e, t] of Object.entries(F)) {
				if (e === "bark_vest") continue;
				let n = t.station === !0 ? "workbench" : String(t.station);
				this.recipe(t.name, e, t.cost, "Cần " + (Bt[n] ?? n), () => this.actions.craft(e, "gear"), n, ht[e]?.count ?? 1);
			}
			for (let [t, n] of Object.entries(ct)) this.recipe(n.name, t, e.recipeCost(t, "process", this.actions.craftStock()), `Cần ${Bt[n.station]}`, () => this.actions.craft(t, "process"), n.station, Object.values(n.output)[0]);
			if (!this.recipes.children.length) {
				let e = document.createElement("p");
				if (e.className = "craft-empty", e.textContent = this.actions.station("workbench") ? "Chưa đủ vật liệu cho công thức. Bỏ lọc “Chế được bây giờ” để xem nguyên liệu cần tìm." : "Chưa có trạm chế tạo gần bạn. Bắt đầu bằng bàn thao tác: 6 gỗ + 2 đá; đặt tại đất trống. Đến gần bàn rồi quay lại đây.", this.recipes.append(e), !this.actions.station("workbench")) {
					let e = document.createElement("button");
					e.textContent = "Xây bàn thao tác đầu tiên", e.onclick = () => this.actions.build("workbench"), this.recipes.append(e);
				}
			}
		} else if (this.tab === "plans") for (let [t, n] of Object.entries(it)) this.recipe(n.name, "plan_" + t, n.cost, e.activeHomestead.blueprints.has(t) ? "Đã học" : `Cần ${{
			workbench: "bàn thao tác",
			campfire: "lửa trại",
			forge: "lò rèn"
		}[n.station]}`, () => this.actions.craft(t, "blueprint"), n.station);
		else if (this.tab === "build") for (let [e, n] of Object.entries(In)) this.recipe(n.name, e === "house" ? "house_hut" : "furn_" + e, e !== "house" && (t["furn_" + e] ?? 0) > 0 ? { ["furn_" + e]: 1 } : n.cost, e === "house" ? "Cần bản vẽ chòi lá" : ["bed", "chest"].includes(e) ? "Đặt trong nhà" : "Có thể đặt trong/ngoài nhà", () => this.actions.build(e));
		document.getElementById("room-details").textContent = e.house ? `${Rn[e.activeHomestead.tier].name} · Cấp ${e.activeHomestead.tier} · Nội thất ${e.activeHomestead.layout.width} × ${e.activeHomestead.layout.depth}` : "Chưa có nhà. Bắt đầu bằng bàn thao tác, lửa trại và bản vẽ chòi lá.";
	}
	setActive(e) {
		this.active = e - 1, this.signature = "";
	}
	moveFocus(e) {
		let t = [...this.root.querySelectorAll("button:not(:disabled)")].filter((e) => e.getClientRects().length);
		t[(t.indexOf(document.activeElement) + e + t.length) % t.length]?.focus();
	}
	cycleTab(e) {
		let t = [
			"character",
			"bag",
			"craft",
			"plans",
			"build"
		];
		this.tab = t[(t.indexOf(this.tab) + e + t.length) % t.length], this.signature = "", this.render(), this.root.querySelector("[data-tab=\"" + this.tab + "\"]")?.focus();
	}
}, Kr = class {
	root = new x();
	views = /* @__PURE__ */ new Map();
	textures = /* @__PURE__ */ new Map();
	loader = new N();
	elapsed = 0;
	collected = [];
	space = "outside";
	collect(e) {
		let t = this.views.get(e);
		if (!t) return;
		let n = new w(t.sprite.geometry.clone(), t.sprite.material.clone());
		n.layers.set(1), n.position.copy(t.root.position).add(t.sprite.position), this.collected.push({
			mesh: n,
			start: n.position.clone(),
			elapsed: 0
		}), this.root.add(n);
	}
	constructor() {
		this.root.name = "ground-items";
	}
	update(e, t, n, r, i) {
		if (this.elapsed += r, this.space !== t) {
			for (let e of this.collected) e.mesh.removeFromParent(), this.disposeMesh(e.mesh);
			this.collected = [], this.space = t;
		}
		for (let e of [...this.collected]) {
			e.elapsed += r;
			let t = Math.min(1, e.elapsed / .24), a = t * t * (3 - 2 * t);
			e.mesh.position.copy(e.start).lerp(new O(i.x, (i.y ?? 0) + .8, i.z), a), e.mesh.position.y += Math.sin(t * Math.PI) * .5, e.mesh.scale.setScalar(1 - t * .8), n.getWorldQuaternion(e.mesh.quaternion), t >= 1 && (e.mesh.removeFromParent(), this.disposeMesh(e.mesh), this.collected.splice(this.collected.indexOf(e), 1));
		}
		let a = e.filter((e) => e.space === t && Math.hypot(e.x - i.x, e.z - i.z) < 60), s = new Set(a.map((e) => e.id));
		for (let [e, t] of this.views) s.has(e) || (this.root.remove(t.root), this.disposeMesh(t.sprite), this.disposeMesh(t.ring), this.views.delete(e));
		for (let e of a) {
			let r = this.views.get(e.id);
			if (!r) {
				let t = e.quest ?? (e.gear ? e.gear.id : e.resource), n = e.quest === "item_white_mask" ? "/openworld-art/v39/mask-heartbeat.png" : Wr(t), i = this.textures.get(n);
				i || (i = this.loader.load(n), i.colorSpace = M, i.magFilter = b, e.quest === "item_white_mask" && (i.repeat.x = 1 / 8, i.minFilter = b, i.generateMipmaps = !1), this.textures.set(n, i));
				let a = new x();
				a.userData.born = this.elapsed;
				let s = new w(new j(.95, .95), new o({
					map: i,
					transparent: !0,
					alphaTest: .25,
					depthWrite: !1,
					side: 2
				}));
				s.layers.set(1);
				let c = new w(new Ae(.27, .32, 20), new o({
					color: "#ecd58b",
					transparent: !0,
					opacity: .65,
					depthWrite: !1,
					side: 2
				}));
				c.rotation.x = -Math.PI / 2, c.position.y = .04, a.add(s, c), this.root.add(a), r = {
					root: a,
					sprite: s,
					ring: c
				}, this.views.set(e.id, r);
			}
			if (e.quest === "item_white_mask") {
				let e = r.sprite.material.map;
				e.offset.x = Math.floor(this.elapsed / 1.2 * 8) % 8 / 8;
			}
			r.root.visible = e.space === t, r.root.position.set(e.x, e.y, e.z);
			let i = Number(e.id.slice(5)) * 1.31, a = this.elapsed - r.root.userData.born;
			r.sprite.position.y = .35 + (a < .45 ? Math.sin(a / .45 * Math.PI) * .7 : Math.sin(this.elapsed * 2.5 + i) * .06), e.floatRemaining && (r.sprite.position.y = .35 + 1.8 * Math.sin(Math.PI * e.floatRemaining / 2)), n.getWorldQuaternion(r.sprite.quaternion);
		}
	}
	disposeMesh(e) {
		e.geometry.dispose();
		for (let t of Array.isArray(e.material) ? e.material : [e.material]) t.dispose();
	}
	dispose() {
		for (let e of this.collected) this.disposeMesh(e.mesh);
		this.collected = [];
		for (let e of this.views.values()) this.disposeMesh(e.sprite), this.disposeMesh(e.ring);
		for (let e of this.textures.values()) e.dispose();
		this.views.clear(), this.textures.clear(), this.root.clear();
	}
}, I = (e) => document.getElementById(e), L = (e, t) => {
	let n = I(e);
	n && n.textContent !== t && (n.textContent = t);
}, qr = class {
	session;
	field;
	context;
	root = new x();
	paused = !0;
	saveConflict = !1;
	impactClock = new Ir();
	pushOffsets = /* @__PURE__ */ new Map();
	simulationDelta(e) {
		return this.impactClock.step(e, this.paused || this.saveConflict);
	}
	arranging = !1;
	selectedFurniture = null;
	furnitureSpace = "";
	building = !1;
	buildKind = "house";
	panelOpen = !1;
	gearSignature = "";
	lamps = new Pn();
	fenceSignature = "";
	structureViews = /* @__PURE__ */ new Map();
	stationArtTime = 0;
	interior;
	realmWorld;
	realmPanel;
	projectileView = new Mr();
	sites;
	cave;
	wildlifeView = new un();
	caveFaunaView = new un();
	caveHazards = new Dr();
	batSwing = null;
	caveNoise = 0;
	lastCavePoint = null;
	inventory;
	landmarks;
	travelHeld = !1;
	travelProgress = 0;
	travelOrigin = "";
	travelPosition = {
		x: 0,
		z: 0
	};
	map;
	memory;
	memoryShown = !1;
	removeChapterTest = () => {};
	magicView = new mr();
	chapterCave;
	encounterView = new vr();
	storyUI;
	storyWorld;
	chapterUI;
	spellHeld = 0;
	spellTimer;
	spellTarget = null;
	groundView = new Kr();
	houseTier = 0;
	torchSprite = null;
	get indoors() {
		return this.session.indoors || this.cave.active;
	}
	get movementTerrain() {
		return this.session.story.dream.active ? this.memory.terrain : this.cave.active ? this.cave.terrain : this.session.realm.active ? this.realmWorld.terrain : this.indoors ? this.interior.terrain : this.field;
	}
	debug = new URLSearchParams(location.search).get("debug") === "1";
	get adminMode() {
		return this.context.admin;
	}
	isTestMode = !1;
	pickupBatch = /* @__PURE__ */ new Map();
	pickupWait = 0;
	pickupShow = 0;
	stationEffectWait = 0;
	deathShown = !1;
	tutorialStage = null;
	discoveryWait = 0;
	started = !1;
	get hasStarted() {
		return this.started;
	}
	pauseForSaveConflict() {
		this.saveConflict = !0, this.storyUI.close(), this.panelOpen && this.toggleInventory(), this.realmPanel.open && this.realmPanel.hide(), this.map.open && this.map.close();
		for (let e of ["play-adventure", "play-test-mode"]) {
			let t = document.getElementById(e);
			t && (t.disabled = !0);
		}
		if (this.paused && document.getElementById("reload-adventure-save")) return;
		this.paused = !0, this.destination = null, this.building = !1, I("adventure-menu").hidden = !1, L("menu-title", "Hành trình đã mở ở tab khác"), L("menu-description", "Phiên này đã dừng để giữ an toàn bản lưu mới. Đồ và công trình của phiên này được giữ trong bản phục hồi riêng.");
		let e = document.getElementById("reload-adventure-save");
		e || (e = document.createElement("button"), e.id = "reload-adventure-save", e.textContent = "Tải hành trình mới nhất", e.onclick = () => location.reload(), document.querySelector("#adventure-menu .menu-card").appendChild(e));
	}
	fishingView = new Or();
	farmView = new Qt();
	farming = !1;
	planting;
	route = [];
	routeKey = "";
	jumpWait = 0;
	destination = null;
	travelTime = 0;
	summitBeat = -1;
	compassTime = 0;
	compassBearing = new O();
	compassCamera = new fe();
	compass = document.createElement("div");
	compassNeedle = document.createElement("img");
	compassText = document.createElement("span");
	rotWhisperDelay = 0;
	gardenAudible = !1;
	wellAudible = !1;
	audio = new Nr();
	waterWarning = 0;
	caveSwing = null;
	nodeViews = /* @__PURE__ */ new Map();
	mobViews = /* @__PURE__ */ new Map();
	houseView = null;
	homeMarker;
	buttons = new AbortController();
	world;
	constructor(t, n, r) {
		this.session = t, this.field = n, this.context = r;
		let i = { checked: P.sound }, a = Wt(() => {
			i.checked = P.sound, this.audio.setVolume(P.volume), this.audio.music = P.music, this.started && this.audio.setEnabled(P.sound).catch(() => {});
		});
		document.querySelector("#adventure-menu .menu-card").append(a), this.audio.setVolume(P.volume), this.audio.music = P.music, this.root.add(this.lamps.root), this.landmarks = new Er(n), this.root.add(this.landmarks.root), this.storyWorld = new Tr(n, t), this.root.add(this.storyWorld.root, this.encounterView.root, this.magicView.root), this.sites = new Pr(n, t), this.root.add(this.sites.root, this.farmView.root, this.fishingView.root), this.cave = new Fr(n), this.root.add(this.wildlifeView.root, this.projectileView.root, this.caveFaunaView.root, this.caveHazards.root), this.memory = new dr(n, t), this.root.add(this.memory.root), this.interior = new Sn(n.preset, t.homestead), this.interior.sync(), this.realmWorld = new Jt(n, t, () => r.colliders()), this.root.add(this.realmWorld.root), this.realmPanel = new jr(t, r.save, () => {
			this.paused = !1;
		}, r.toast, () => {
			let e = r.player().root.position;
			return this.realmWorld.npcs.filter((t) => Math.hypot(t.x - e.x, t.z - e.z) < 8);
		});
		let s = document.createElement("button");
		s.id = "realm-toggle", s.textContent = "♜ Lãnh địa · T", s.onclick = () => this.toggleRealm(), document.body.appendChild(s), window.addEventListener("keydown", (e) => {
			e.code !== "KeyT" || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || (this.landmarks.nearby(r.player().root.position)?.kind === "waystone" && !this.paused ? (this.travelHeld = !0, e.preventDefault()) : this.toggleRealm());
		}, { signal: this.buttons.signal });
		let c = /* @__PURE__ */ new Map(), l = (e, r) => {
			let i = Math.floor(e / 128) + ":" + Math.floor(r / 128), a = c.get(i);
			return a || (a = n.towns.around(e, r).filter((e) => n.townEligible(e)), c.size >= 256 && c.delete(c.keys().next().value), c.set(i, a)), !a.some((t) => Math.hypot(e - t.x, r - t.z) < t.radius + 3) && ![...t.realm.houses.values()].some((t) => Math.hypot(e - t.x, r - t.z) < 5 * Rn[t.home.tier].scale) && !t.structures.some((t) => Math.hypot(e - t.x, r - t.z) < 2.5);
		};
		n.waterLevelModifier = (n, r, i) => e(n, r, i, t.chapter.damChoice, t.worldGeneration), n.platformHeightAt = (e, r, i) => this.realmWorld.dockHeight(e, r, i) ?? t.chapter.platformAt(e, r, i, n.preset.waterLevel), this.world = {
			spawnAllowed: l,
			heightAt: (e, t) => this.movementTerrain.heightAt(e, t),
			waterLevel: n.preset.waterLevel,
			watercourseAt: (e, t) => n.watercourseAt(e, t),
			biomeAt: (e, t) => n.biomeAt(e, t),
			habitatAt: (e, t) => n.habitatAt(e, t),
			blocked: (e, t, n) => [...this.indoors ? [] : r.colliders(), ...this.getColliders()].some((r) => Math.hypot(e - r.x, t - r.z) < n + r.radius)
		}, t.initialize({
			...this.world,
			spawnAllowed: l,
			heightAt: (e, t) => n.heightAt(e, t)
		}), this.inventory = new Gr(t, {
			arrange: () => g.click(),
			fuel: (e) => this.transact(() => t.loadFuel(r.player().root.position, e)),
			sleep: () => this.transact(() => t.sleep(r.player().root.position)),
			craftStock: () => t.craftStock(r.player().root.position),
			fillWater: () => this.transact(() => t.fillWaterStation(r.player().root.position, this.world)),
			craft: (e, n) => this.transact(() => {
				let i = r.player().root.position;
				if (e === "flask") return t.craftFlask(i);
				let a = t.nearStations(i);
				return n === "gear" ? t.startCraft(e, "gear", i) : n === "process" ? t.startCraft(e, "process", i) : t.activeHomestead.makeBlueprint(e, t.supplies, a);
			}),
			build: (e) => {
				this.panelOpen && this.toggleInventory(), this.buildKind = e, this.building = !1, this.toggleBuild();
			},
			use: (e) => this.useItem(e),
			quick: (e) => this.useSlot(e),
			save: () => r.save(),
			interact: () => this.interact(),
			station: (e) => t.nearStation(e, r.player().root.position),
			discard: (e, n) => {
				this.transact(() => t.discard(e, n, r.player().root.position));
			},
			upgrade: () => this.transact(() => {
				let e = r.player().root.position;
				if (t.realm.active ? !t.realm.active.owned : !t.house || !t.indoors && Math.hypot(e.x - t.house.x, e.z - t.house.z) > 6) return "Vào đúng căn nhà thuộc sở hữu để nâng cấp.";
				let n = t.activeHomestead.upgrade(t.supplies);
				return this.interior.sync(), n;
			}),
			chest: (e) => this.transact(() => {
				let n = r.player().root.position;
				if (t.realm.active && !t.realm.active.owned) return "Rương thuộc về cư dân. Mua căn nhà để sử dụng.";
				let i = (t.indoors ? t.activeHomestead.interior.objects : t.structures).find((e) => ["chest", "barrel"].includes(e.kind) && Math.hypot(e.x - n.x, e.z - n.z) < 4);
				return i ? t.transferChest(i.id, e) : "Đứng gần rương trong nhà.";
			})
		}), this.map = new zr(t, n, () => this.toggleMap(), () => {
			this.paused = !1, r.save();
		}), this.storyUI = new xr(t, {
			canOpen: () => this.started && !this.paused && !t.dead,
			pause: (e) => {
				this.saveConflict || (this.paused = e), this.destination = null, this.building = !1;
			},
			save: r.save,
			toast: r.toast
		}), this.chapterUI = new yr(t, {
			trade: (e) => {
				this.paused = !0, this.realmPanel.show(e);
			},
			point: () => r.player().root.position,
			outside: () => !this.indoors,
			canOpen: () => this.started && !this.paused && !t.dead,
			pause: (e) => {
				this.saveConflict || (this.paused = e), this.destination = null, this.building = !1;
			},
			save: r.save,
			toast: r.toast,
			bell: (e) => this.audio.bell(e),
			stoneHum: () => this.audio.stoneNote(-1),
			wellSound: () => this.audio.impact("whisper"),
			prophecy: () => {
				let e = r.player().root.position, n = t.exploration, i = Ze(this.field.seed, e.x, e.z, this.field).filter((e) => !t.lootedSites.has(e.id)).sort((t, n) => Math.hypot(t.x - e.x, t.z - e.z) - Math.hypot(n.x - e.x, n.z - e.z))[0];
				return i ? n.pins.some((e) => e.x === i.x && e.z === i.z) ? "Rương gần nhất đã có ghim trên bản đồ." : n.pins.length >= 32 ? "Bản đồ đã đầy ghim." : t.activeHomestead.pay(t.supplies, { lam_crystal: 1 }) ? (n.reveal(i.x, i.z, 8), n.addPin(i.x, i.z, "Lời tiên tri · Rương chưa mở"), this.audio.impact("whisper"), "Một đốm sáng chỉ đường. Vị trí rương đã được ghim lên bản đồ.") : "Cần 1 Lam Tinh." : "Giếng không tìm thấy rương chưa mở quanh đây.";
			},
			plant: () => t.chapter.plantOrigin(r.player().root.position, this.world),
			cast: (e, t) => this.castSpell(e, t)
		}), this.chapterCave = new gr(t, this.cave, r.toast, r.save, () => this.chapterUI.crystal()), this.root.add(this.chapterCave.root), this.removeChapterTest = this.adminMode ? fr(t, (e) => {
			this.cave.active && this.cave.forceExit(r.player(), this.field), t.realm.leave(), t.homestead.leave(), t.story.dream.active && (t.chapter.leaveDream(!1), t.chapter.relocate = null), t.caveActive = !1, r.player().placeAt(e.x, e.z, this.field), this.destination = null, this.paused = !1;
		}, (e) => {
			if (!this.cave.active) return !1;
			let t = Be(this.cave.layout), n = e === "entry" ? this.cave.layout.entry : e === "room" && this.cave.chapterRoom ? Me(this.cave.chapterRoom, 0, 2) : e === "sap" ? t[3] : e === "ore" ? oe(this.cave.layout, this.cave.chapterRoom)[0] : t[0];
			return n ? (r.player().placeAt(n.x + (e === "room" ? -.7 : e === "entry" ? 0 : 1), n.z, this.cave.terrain), this.destination = null, !0) : !1;
		}) : () => {};
		let u = document.createElement("button");
		u.id = "chapter-spells-toggle", u.textContent = "✧ Ấn Văn · Z", u.onclick = () => this.chapterUI.spells(), document.body.append(u), t.exploration.reveal(t.position[0], t.position[1]), this.root.name = "adventure-gameplay";
		let d = at("torch");
		if (d) {
			let e = new j(.85, .85);
			e.translate(0, .3, 0), this.torchSprite = new w(e, k(d.map, d.normalMap)), this.torchSprite.layers.set(1), this.root.add(this.torchSprite);
		}
		this.root.add(this.groundView.root);
		let f = document.createElement("div");
		f.className = "farm-controls";
		let p = document.createElement("button");
		p.id = "farm-toggle", p.textContent = "V · Làm vườn", p.onclick = () => {
			this.paused || this.indoors || (this.farming = !this.farming, this.planting = void 0, this.building = !1, p.setAttribute("aria-pressed", String(this.farming)), r.toast(this.farming ? "Làm vườn · cầm xẻng rồi bấm đất để xới; chọn hạt trong túi để gieo." : "Đã rời chế độ làm vườn."));
		};
		let m = document.createElement("button");
		m.id = "water-farm", m.textContent = "Tưới luống", m.onclick = () => {
			this.paused || this.transact(() => t.waterFarm(r.player().root.position));
		}, f.append(p, m), document.body.appendChild(f), window.addEventListener("keydown", (e) => {
			e.code !== "KeyV" || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || p.click();
		}, { signal: this.buttons.signal });
		let h = document.createElement("div");
		h.className = "arrange-controls";
		let g = document.createElement("button");
		g.id = "arrange-toggle", g.textContent = "J · Sắp xếp";
		let _ = document.createElement("button");
		_.id = "pack-furniture", _.textContent = "Thu vào túi", _.hidden = !0;
		let v = document.createElement("span");
		v.hidden = !0, g.onclick = () => {
			this.panelOpen && this.toggleInventory(), !(!this.started || this.paused || this.cave.active) && (this.arranging = !this.arranging, this.selectedFurniture = null, this.building = !1, this.destination = null, g.setAttribute("aria-pressed", String(this.arranging)), r.toast(this.arranging ? "Bấm đồ đã đặt để chọn; bấm ô trống để di chuyển, hoặc Thu vào túi. WASD để tới gần, J để kết thúc." : "Đã kết thúc sắp xếp."));
		}, _.onclick = () => {
			this.selectedFurniture && (r.toast(t.packFurniture(this.selectedFurniture, r.player().root.position)), this.selectedFurniture = null, r.save());
		}, h.append(g, _, v), document.body.appendChild(h), window.addEventListener("keydown", (e) => {
			e.code !== "KeyJ" || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || g.click();
		}, { signal: this.buttons.signal });
		let y = document.createElement("div");
		y.className = "fishing-controls", y.hidden = !0;
		let ee = document.createElement("button");
		ee.id = "reel-fishing", ee.onclick = () => this.transact(() => t.reelFishing(r.player().root.position, this.world));
		let b = document.createElement("button");
		b.textContent = "Thu dây", b.onclick = () => this.transact(() => t.cancelFishing()), y.append(ee, b), document.body.appendChild(y);
		let te = document.createElement("button");
		te.id = "pickup-item", te.hidden = !0, te.type = "button", te.addEventListener("click", () => this.pickup(), { signal: this.buttons.signal }), document.body.appendChild(te), this.homeMarker = new w(new Ae(4.7, 4.85, 48), new o({
			color: "#f6d07a",
			transparent: !0,
			opacity: .5,
			depthWrite: !1,
			side: 2
		})), this.homeMarker.rotation.x = -Math.PI / 2, this.homeMarker.position.y = n.heightAt(0, 0) + .04, this.root.add(this.homeMarker);
		for (let e of t.nodes) {
			let t = new x();
			t.position.set(e.x, e.y, e.z);
			let n = {
				pine_tree: "nature_pine",
				oak_tree: "nature_oak",
				boulder: "nature_boulder",
				mushroom: "nature_cap_mushroom",
				fiber_patch: "nature_grass",
				clay: "nature_clay_bank",
				iron_ore: "nature_iron"
			}[e.kind] ?? e.kind, r = bn(n, {
				kind: e.kind,
				density: 0,
				minHeight: -99,
				maxHeight: 99,
				maxSlope: 1,
				minSpacing: 1,
				scaleRange: [1, 1],
				colliderRadius: .65
			});
			for (let e of r.parts) {
				if (e.groundShadow) {
					e.material.dispose();
					continue;
				}
				let n = new w(e.geometry, e.material);
				n.userData.billboard = !!e.billboard, e.billboard && n.layers.set(1), t.add(n);
			}
			t.visible = !e.removed, this.root.add(t), this.nodeViews.set(e.id, t);
		}
		let S = (e, t) => I(e)?.addEventListener("click", t, { signal: this.buttons.signal });
		S("play-adventure", () => {
			if (t.dead) {
				let [e, i] = t.respawn();
				r.player().placeAt(e, i, n), r.save();
			}
			this.deathShown = !1, this.started = !0, this.paused = !1, I("adventure-menu").hidden = !0, this.audio.setEnabled(i.checked).catch(() => {}), r.save();
		});
		let ne = () => {
			if (this.saveConflict || !this.adminMode || t.dead) return;
			if (new URLSearchParams(location.search).get("test") !== "1") {
				let e = new URL(location.href);
				e.searchParams.set("test", "1"), location.assign(e);
				return;
			}
			let e = t.grantTestResources(999);
			document.querySelector(".test-travel")?.removeAttribute("hidden"), this.renderHud(r.player().root.position), this.panelOpen && this.inventory.render(), this.isTestMode = !0, r.toast(e), this.started = !0, this.paused = !1, I("adventure-menu").hidden = !0;
		};
		document.getElementById("play-test-mode")?.addEventListener("click", ne, { signal: this.buttons.signal }), document.getElementById("grant-test-resources")?.addEventListener("click", () => {
			this.adminMode && this.isTestMode && this.transact(() => t.grantTestResources(999));
		}, { signal: this.buttons.signal });
		let C = [
			"clear",
			"cloudy",
			"rain",
			"fog",
			"snow"
		], re = {
			clear: "Trời quang",
			cloudy: "Nhiều mây",
			rain: "Trời mưa",
			fog: "Sương mù",
			snow: "Tuyết rơi"
		}, ie = () => {
			if (!this.adminMode || !this.isTestMode) return;
			let e = C.indexOf(t.survival.weather), n = C[(e + 1) % C.length];
			t.survival.setWeather(n, 600), this.renderHud(r.player().root.position), r.save(), r.toast(`Thời tiết: ${re[n]}`);
		}, T = [
			{
				hour: 8,
				label: "Sáng (08:00)"
			},
			{
				hour: 13,
				label: "Trưa (13:00)"
			},
			{
				hour: 18,
				label: "Hoàng hôn (18:00)"
			},
			{
				hour: 23,
				label: "Ban đêm (23:00)"
			}
		], ae = 0;
		document.getElementById("adventure-weather-btn")?.addEventListener("click", ie, { signal: this.buttons.signal }), document.getElementById("adventure-time-btn")?.addEventListener("click", () => {
			if (!this.adminMode || !this.isTestMode) return;
			ae = (ae + 1) % T.length;
			let e = T[ae];
			t.survival.setTimeOfDay(e.hour), this.renderHud(r.player().root.position), r.save(), r.toast(`Thời gian: ${e.label}`);
		}, { signal: this.buttons.signal }), window.addEventListener("keydown", (e) => {
			e.code === "KeyN" && !e.repeat && this.started && !this.paused && ie();
		}, { signal: this.buttons.signal }), S("pause-adventure", () => this.togglePause()), S("craft-axe", () => this.craft()), S("build-house", () => this.toggleBuild()), S("heal-player", () => this.heal()), S("drink-water", () => this.transact(() => t.survival.drink())), S("inventory-toggle", () => this.toggleInventory()), S("close-inventory", () => this.toggleInventory()), S("refill-water", () => this.transact(() => t.refill(r.player().root.position))), S("repair-gear", () => this.transact(() => (() => {
			let e = t.activeHomestead.stock(t.supplies), n = t.survival.repairAtStation(e, t.nearStations(r.player().root.position));
			return t.activeHomestead.assign(t.supplies, e), n;
		})())), S("cook-food", () => this.transact(() => t.startCraft("cooked_mushroom", "process", r.player().root.position))), S("enter-house", () => this.interact()), S("save-adventure", () => {
			r.save(), r.toast("Đã yêu cầu lưu hành trình. Xem trạng thái lưu bên dưới.");
		});
		let E = document.createElement("div");
		E.className = "test-travel", E.hidden = !this.debug || !t.debugInventory;
		for (let [e, t] of [
			["town", "Làng / NPC"],
			["water", "Bờ sông"],
			["cave", "Cửa hang"]
		]) {
			let n = document.createElement("button");
			n.textContent = "Xem thử: " + t, n.onclick = () => this.testTravel(e), E.appendChild(n);
		}
		document.querySelector("#adventure-menu .menu-card").appendChild(E);
		for (let e of [
			"play-test-mode",
			"grant-test-resources",
			"adventure-weather-btn",
			"adventure-time-btn"
		]) {
			let t = I(e);
			t && (t.hidden = !this.adminMode || e === "grant-test-resources" && new URLSearchParams(location.search).get("test") !== "1");
		}
		let se = document.createElement("p");
		se.className = "seed-info", se.textContent = "Seed thế giới: " + n.seed + " · Địa hình v" + t.worldGeneration;
		let ce = document.createElement("button");
		ce.textContent = "Sao chép seed", ce.onclick = () => {
			navigator.clipboard.writeText(String(n.seed)).then(() => r.toast("Đã sao chép seed.")).catch(() => r.toast("Seed: " + n.seed));
		}, se.append(ce), document.querySelector("#adventure-menu .menu-card").append(se);
		let le = document.createElement("button");
		if (le.id = "download-feedback", le.textContent = "Tải báo cáo lỗi", le.onclick = () => {
			let e = {
				version: 39,
				storyVersion: 1,
				story: t.story.snapshot(),
				seed: n.seed,
				generation: t.worldGeneration,
				position: t.position,
				hp: t.hp,
				day: t.survival.day,
				realm: t.itemSpace,
				viewport: [innerWidth, innerHeight],
				settings: P,
				performance: document.getElementById("performance-readout")?.textContent,
				performanceTrip: document.getElementById("performance-trip")?.textContent
			}, r = URL.createObjectURL(new Blob([JSON.stringify(e, null, 2)], { type: "application/json" })), i = document.createElement("a");
			i.href = r, i.download = "rung-khoi-nguyen-bao-cao.json", i.click(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
		}, document.querySelector("#adventure-menu .menu-card").append(le), this.debug) {
			let e = document.createElement("a");
			e.href = "/mapdev.html", e.textContent = "Kiểm tra bản đồ toàn vùng", e.target = "_blank", document.querySelector(".menu-links").append(e);
		}
		if (t.worldGeneration === 1 && !new URLSearchParams(location.search).has("test") && !new URLSearchParams(location.search).has("preview")) {
			let e = document.createElement("button");
			e.id = "upgrade-terrain", e.textContent = "Nâng cấp địa hình · giữ đồ và công trình", e.title = "Lưu một bản sao, giữ túi đồ và công trình, đưa bạn về trại rồi nạp địa hình mới.", e.onclick = () => {
				if (!this.saveConflict) try {
					let e = r.slotKey, i = localStorage.getItem(e);
					i && localStorage.setItem(e + ":before-terrain-v2", i), this.cave.active && this.cave.forceExit(r.player(), n), t.realm.leave(), t.homestead.leave(), t.worldGeneration = 2, t.pendingTerrainMigration = !0, t.position = [2.4, 2.4], r.player().placeAt(2.4, 2.4, n), this.started = !0, r.save(), JSON.parse(localStorage.getItem(e) ?? "{}").worldGeneration === 2 ? location.reload() : (t.worldGeneration = 1, r.toast("Chưa lưu được nâng cấp. Bản lưu cũ vẫn còn."));
				} catch {
					r.toast("Không đủ bộ nhớ để giữ bản sao. Chưa thay địa hình.");
				}
			}, document.querySelector("#adventure-menu .menu-card").append(e);
		}
		let ue = document.createElement("div");
		ue.id = "pickup-feed", ue.setAttribute("role", "status"), ue.setAttribute("aria-live", "polite"), ue.hidden = !0, document.body.append(ue), this.compass.className = "ember-compass", this.compass.hidden = !0, this.compassNeedle.src = "/openworld-art/v39/ember-compass-needle.png", this.compassNeedle.alt = "", this.compass.append(this.compassNeedle, this.compassText), document.querySelector(".quest-panel").append(this.compass);
		let de = document.createElement("small");
		de.id = "rot-hint", de.setAttribute("role", "status"), de.hidden = !0, document.querySelector(".vital").append(de);
		let fe = document.createElement("div");
		fe.id = "health-hint", fe.setAttribute("role", "status"), fe.hidden = !0, document.querySelector(".vital").append(fe);
		let pe = document.createElement("button");
		pe.id = "tutorial-next", pe.textContent = "Đã hiểu · bước tiếp", pe.onclick = () => {
			let e = t.tutorial.current;
			e && (t.tutorial.mark(e.id), t.progressStory(), r.save(), this.renderHud(r.player().root.position));
		}, document.querySelector(".quest-panel").append(pe), window.addEventListener("keydown", (e) => {
			e.code === "Enter" && t.dead && !e.repeat && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLSelectElement) && (e.preventDefault(), I("play-adventure").click());
		}, { signal: this.buttons.signal }), window.addEventListener("keyup", (e) => {
			e.code === "KeyT" && (this.travelHeld = !1, this.travelProgress = 0);
		}, { signal: this.buttons.signal }), window.addEventListener("blur", () => {
			this.travelHeld = !1, this.travelProgress = 0;
		}, { signal: this.buttons.signal });
		let me = document.createElement("div");
		me.id = "waystone-travel", me.hidden = !0;
		let he = document.createElement("select");
		he.id = "waystone-destination", he.setAttribute("aria-label", "Trụ dịch chuyển đích");
		let D = document.createElement("button");
		D.id = "waystone-hold", D.textContent = "Giữ để dịch chuyển · 3s", D.onpointerdown = (e) => {
			this.travelHeld = !0, D.setPointerCapture(e.pointerId);
		}, D.onpointerup = D.onpointercancel = () => {
			this.travelHeld = !1, this.travelProgress = 0;
		}, me.append(he, D), document.body.append(me), this.adminMode && new URLSearchParams(window.location.search).get("test") === "1" && ne(), t.dead || L("play-adventure", "Đang vào khu rừng…"), this.renderHud(r.player().root.position);
	}
	testTravel(e) {
		if (this.saveConflict || !this.adminMode || !this.session.debugInventory) return;
		let t = this.context.player();
		this.cave.active && this.cave.forceExit(t, this.field), this.session.realm.leave(), this.session.homestead.leave(), this.session.caveActive = !1;
		let n = this.realmWorld.npcs[0], r = e === "town" ? n ? {
			x: n.x,
			z: n.z + 3
		} : {
			x: -80,
			z: 0
		} : e === "water" ? br(this.world) ?? {
			x: 32,
			z: 0
		} : {
			x: 16,
			z: -4
		}, i = r;
		for (let e = 0; e < 32; e++) {
			let t = e / 8 * Math.PI * 2, n = 2 + Math.floor(e / 8), a = r.x + Math.cos(t) * n, o = r.z + Math.sin(t) * n;
			if (this.field.heightAt(a, o) >= this.field.preset.waterLevel && !this.world.blocked(a, o, .5)) {
				i = {
					x: a,
					z: o
				};
				break;
			}
		}
		t.placeAt(i.x, i.z, this.field), this.session.position = [i.x, i.z], this.destination = null, this.building = !1, this.started = !0, this.paused = !1, I("adventure-menu").hidden = !0, this.isTestMode = !0;
	}
	gamepadAction(e) {
		if (this.paused) return;
		let t = this.context.player().root.position, n = [
			...[...this.session.creatures.values()].filter((e) => e.hp > 0),
			...this.session.wildlife.animals.values(),
			...this.session.nodes.filter((e) => !e.removed),
			...this.cave.fauna.animals.values(),
			...this.cave.nodes.filter((e) => !e.taken)
		].filter((e) => Math.hypot(e.x - t.x, e.z - t.z) < 4).sort((e, n) => Math.hypot(e.x - t.x, e.z - t.z) - Math.hypot(n.x - t.x, n.z - t.z))[0];
		n && this.click(new O(n.x, n.y, n.z), e);
	}
	toggleMap() {
		this.map.open ? this.map.close() : !this.started || this.paused || this.session.dead || (this.indoors ? this.context.toast("Ra ngoài để xem bản đồ khu rừng.") : (this.paused = !0, this.building = !1, this.destination = null, this.map.show(this.context.player().root.position), this.context.save()));
	}
	toggleJournal() {
		this.storyUI.toggle();
	}
	storyInput(e) {
		return this.chapterUI.key(e) || this.storyUI.handleKey(e) ? !0 : e.code === "KeyZ" && this.started && !this.paused && !this.session.dead && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLSelectElement) ? (e.preventDefault(), e.repeat || (this.spellHeld = performance.now(), this.spellTimer = window.setTimeout(() => {
			this.spellHeld && this.chapterUI.spells();
		}, 250)), !0) : !1;
	}
	storyRelease(e) {
		if (e.code === "KeyG") {
			this.chapterCave.release();
			return;
		}
		if (e.code !== "KeyZ" || !this.spellHeld) return;
		window.clearTimeout(this.spellTimer);
		let t = performance.now() - this.spellHeld < 250;
		this.spellHeld = 0, t && !this.paused && this.castSpell(this.session.magic.last);
	}
	castSpell(e, t) {
		if (this.paused || this.session.dead) return;
		let n = this.context.player(), r = n.root.position, i = this.spellTarget && Math.hypot(this.spellTarget.x - r.x, this.spellTarget.z - r.z) <= $t[e].range ? this.spellTarget : {
			x: r.x,
			y: r.y,
			z: r.z - 3
		}, a = this.session.magic.rank >= 2 && this.session.survival.selected === 1 && String(this.session.survival.weaponItem?.id) === "root_staff", o = this.session.chapter.spellEvents.length, s = this.session.chapter.cast(e, r, i, t ?? (a ? "staff" : "seal"));
		if (this.context.toast(s), this.cave.active && this.session.chapter.spellEvents.length > o && (e === "bolt" || e === "bind")) {
			let t = [...this.cave.fauna.animals.values()].find((t) => Math.hypot(t.x - i.x, t.z - i.z) < 2.2 && Math.hypot(t.x - r.x, t.z - r.z) <= $t[e].range);
			if (t) {
				if (e === "bind") this.cave.fauna.bind(t.id, 2);
				else {
					this.session.chapter.effects.push({
						id: "bolt-impact",
						at: {
							x: t.x,
							y: this.cave.terrain.heightAt(t.x, t.z) + 1,
							z: t.z
						}
					});
					let e = this.cave.fauna.hit(t.id, Math.round(18 * tn(this.session.survival.day)));
					e?.dead && (this.session.loot.spawn(e.drops, {
						...t,
						y: this.cave.terrain.heightAt(t.x, t.z)
					}, this.cave.spaceId), this.session.survival.gainXp(18)), this.session.emitCombat({
						...t,
						type: e?.dead ? "kill" : "hit",
						kind: t.species,
						text: "Tia Lửa Lam · " + Math.round(18 * tn(this.session.survival.day)) + " sát thương"
					});
				}
				this.cave.save(n);
			}
		}
		this.context.save();
	}
	togglePause() {
		this.saveConflict || (this.chapterUI.open ? this.chapterUI.close() : this.storyUI.open ? this.storyUI.close() : this.realmPanel.open ? this.realmPanel.hide() : this.map.open ? this.map.close() : this.panelOpen ? this.toggleInventory() : this.started && !this.session.dead && (this.paused = !this.paused, this.destination = null, I("adventure-menu").hidden = !this.paused, L("menu-title", "Nghỉ chân bên hành trình"), L("menu-description", "Thế giới đang tạm dừng. Tiến trình được lưu riêng cho chế độ phiêu lưu trên trình duyệt này."), L("play-adventure", "Tiếp tục phiêu lưu"), this.paused && this.context.save()));
	}
	craft() {
		this.paused || (this.context.toast(this.session.craftAxe()), this.context.save());
	}
	transact(e) {
		if (!this.session.dead) {
			let t = e();
			this.context.toast(t), t.startsWith("Đã") && this.audio.impact("craft"), this.context.save(), this.gearSignature = "";
		}
	}
	toggleInventory() {
		if (this.started && !this.session.dead && (!this.paused || this.panelOpen)) {
			this.audio.impact("ui"), this.panelOpen = !this.panelOpen, this.panelOpen && this.session.tutorial.mark("bag"), this.paused = this.panelOpen, this.destination = null, I("survival-panel").hidden = !this.panelOpen;
			for (let e of document.querySelectorAll(".game-header, .game-footer, .quest-panel, #viewport")) e.inert = this.panelOpen;
			this.panelOpen ? (this.building = !1, this.context.save(), I("close-inventory").focus()) : I("inventory-toggle").focus();
		}
	}
	inventoryPad(e) {
		return this.panelOpen ? (e >= 12 && e <= 15 && this.inventory.moveFocus(e === 12 ? -5 : e === 13 ? 5 : e === 14 ? -1 : 1), (e === 4 || e === 5) && this.inventory.cycleTab(e === 4 ? -1 : 1), e === 0 && document.activeElement instanceof HTMLButtonElement && document.activeElement.click(), !0) : !1;
	}
	switchHand() {
		if (!this.started || this.paused) return;
		let e = this.session.survival;
		e.selectHand(e.activeHand === "weapon" ? "tool" : "weapon"), this.context.toast(e.activeHand === "tool" ? "Đang cầm công cụ · Q đổi vũ khí" : "Đang cầm vũ khí · Q đổi công cụ"), this.context.save();
	}
	placeLine(e, t) {
		if (!this.building || this.paused || !["fence", "stone_path"].includes(this.buildKind)) return !1;
		let n = 0;
		for (let r of wn(e, t)) {
			let e = {
				...r,
				y: this.movementTerrain.heightAt(r.x, r.z)
			}, t = this.session.structures.length;
			if (this.session.build(e, this.context.player().root.position, this.world, this.buildKind), this.session.structures.length === t) break;
			n++;
		}
		return this.context.toast(n ? "Đã đặt " + n + " ô " + In[this.buildKind].name : "Vị trí bị chặn, chưa học bản vẽ hoặc chưa đủ nguyên liệu."), this.context.save(), !0;
	}
	useSlot(e) {
		if (this.paused || this.session.dead) return;
		this.inventory.setActive(e);
		let t = this.session.quickbar[e - 1];
		t ? this.useItem(t, !1) : (this.session.survival.selected = 5, this.context.toast("Ô trống. Kéo vật phẩm từ túi vào ô này.")), this.context.save();
	}
	useItem(e, t = !0) {
		if (e.startsWith("furn_") && Object.hasOwn(In, e.slice(5))) {
			this.panelOpen && this.toggleInventory(), this.buildKind = e.slice(5), this.building = !1, this.toggleBuild();
			return;
		}
		let n = this.session.survival;
		if (et(e)) this.planting = e, this.farming = !0, document.getElementById("farm-toggle")?.setAttribute("aria-pressed", "true"), this.building = !1, this.panelOpen && this.toggleInventory(), this.context.toast("Đã chọn hạt · bấm luống trống để gieo, V để dừng.");
		else if (this.planting = void 0, e.startsWith("seal_")) this.panelOpen && this.toggleInventory(), this.castSpell(e.slice(5));
		else {
			if (e.startsWith("gear:")) {
				let r = n.gear.find((t) => `gear:${t.uid}` === e);
				if (!r || r.durability <= 0) {
					this.context.toast("Trang bị đã hư hoặc không còn trong túi.");
					return;
				}
				t ? this.context.toast(this.session.equipGear(r.uid)) : (n.isEquipped(r.uid) || this.session.equipGear(r.uid), n.tool === r.uid ? n.selectHand("tool") : n.weapon === r.uid && n.selectHand("weapon"));
			} else Hn(e) || [
				"food",
				"oyster",
				"chestnut",
				"rosehip",
				"cattail_root",
				"bamboo_shoot"
			].includes(e) ? this.context.toast(this.session.eat(e)) : e === "water" ? this.context.toast(n.drink()) : (n.selected = 5, this.context.toast(this.session.useConsumable(e)));
			this.context.save();
		}
	}
	toggleRealm() {
		this.realmPanel.open ? this.realmPanel.hide() : !this.started || this.paused || this.session.dead || (this.paused = !0, this.destination = null, this.building = !1, this.realmPanel.show(this.realmWorld.nearbyNpc(this.context.player().root.position)));
	}
	interact() {
		if (!this.paused && this.memory.interact(this.context.player().root.position)) {
			this.context.save();
			return;
		}
		if (!this.paused && !this.indoors) {
			let e = this.context.player().root.position, t = this.realmWorld.npcs.find((t) => t.town === "town:origin" && t.role === "elder" && Math.hypot(t.x - e.x, t.z - e.z) < 7), n = this.realmWorld.nearbySign(e);
			if (n && this.storyUI.readVillageSign(n) || this.chapterUI.interact(e, this.realmWorld.npcs.filter((t) => Math.hypot(t.x - e.x, t.z - e.z) < 7).sort((t, n) => Math.hypot(t.x - e.x, t.z - e.z) - Math.hypot(n.x - e.x, n.z - e.z))[0]) || this.storyUI.interact(e, t)) return;
			if ([...this.realmWorld.wells, ...this.session.structures.filter((e) => e.kind === "well")].some((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4)) {
				this.session.survival.thirst = Math.min(100, this.session.survival.thirst + 35), this.context.toast("Đã uống nước giếng · +35 nước. Muốn mang theo cần bình đã chế."), this.context.save();
				return;
			}
		}
		if (this.arranging = !1, this.selectedFurniture = null, !this.paused && !this.indoors) {
			let e = this.landmarks.nearby(this.context.player().root.position);
			if (e) {
				if (e.kind === "waystone") {
					let t = this.session.waystones.activate(e);
					this.session.exploration.reveal(e.x, e.z, 140), this.context.toast(t ? "Đã kích hoạt trụ · hồi sinh tại đây. Giữ T gần trụ để dịch chuyển sau khi có trụ thứ hai." : "Đã chọn trụ làm điểm hồi sinh.");
				} else this.session.survival.thirst = Math.min(100, this.session.survival.thirst + 35), this.context.toast("Đã uống nước giếng · +35 nước. Muốn mang theo cần bình đã chế tạo.");
				this.context.save();
				return;
			}
		}
		if (this.panelOpen && this.toggleInventory(), this.paused) return;
		if (!this.paused && !this.cave.active && (this.session.realm.active || !this.session.indoors)) {
			let e = this.realmWorld.toggle(this.context.player().root.position);
			if (e) {
				typeof e == "string" ? this.context.toast(e) : (this.context.player().placeAt(e.x, e.z, this.movementTerrain), this.destination = null, this.building = !1, this.context.save());
				return;
			}
		}
		if (!this.paused && !this.indoors) {
			let e = this.sites.interact(this.context.player().root.position);
			if (e) {
				this.context.toast(e), this.context.save();
				return;
			}
		}
		if (this.cave.active && !this.paused && this.chapterCave.interact(this.context.player().root.position) || this.cave.active && this.paused) return;
		if (!this.paused && (this.cave.active || !this.session.indoors && this.cave.near(this.context.player().root.position))) {
			this.cave.toggle(this.context.player(), this.field) ? (this.session.caveActive = this.cave.active, this.destination = null, this.building = !1, this.context.save()) : this.context.toast("Đến vạch cửa hang để ra ngoài.");
			return;
		}
		let e = this.session, t = this.context.player();
		if (this.panelOpen && this.toggleInventory(), !e.house || e.dead) this.context.toast("Bạn chưa có nhà.");
		else {
			if (e.indoors) {
				if (Math.hypot(t.root.position.x, t.root.position.z - (e.activeHomestead.layout.depth / 2 - 1)) > 4) {
					this.context.toast("Đến cửa có vạch sáng để ra ngoài.");
					return;
				}
				e.activeHomestead.leave(), t.placeAt(e.house.x, e.house.z + 3.7 * Rn[e.activeHomestead.tier].scale, this.field);
			} else {
				if (Math.hypot(t.root.position.x - e.house.x, t.root.position.z - (e.house.z + 2.5 * Rn[e.activeHomestead.tier].scale)) > 4) {
					this.context.toast("Đến gần cửa nhà để vào.");
					return;
				}
				e.position = [t.root.position.x, t.root.position.z];
				let [n, r] = e.activeHomestead.enter();
				t.placeAt(n, r, this.interior.terrain);
			}
			this.destination = null, this.building = !1, this.impactClock.reset(), this.pushOffsets.clear(), this.interior.sync(), this.context.save();
		}
	}
	toggleBuild() {
		if (this.arranging = !1, this.selectedFurniture = null, this.farming = !1, this.planting = void 0, this.cave.active) {
			this.context.toast("Không dựng công trình trong hang.");
			return;
		}
		if (this.paused) return;
		let e = In[this.buildKind];
		!(this.session.activeHomestead.stock(this.session.supplies)["furn_" + this.buildKind] ?? 0) && !this.session.activeHomestead.canPay(this.session.supplies, e.cost) ? this.context.toast("Chưa đủ nguyên liệu. Xem công thức trong túi.") : (this.building = !this.building, this.destination = null, this.context.toast(this.building ? "Bấm ô đất trống để đặt. Hàng rào/đường: kéo thành hàng. B để hủy." : "Đã hủy đặt nhà."));
	}
	heal(e = !0) {
		this.paused || (this.context.toast(this.session.heal(this.context.player().root.position, e && !this.cave.active)), this.context.save());
	}
	drinkAtWater() {
		this.paused || this.transact(() => this.session.drinkFromSource(this.context.player().root.position, this.world));
	}
	collectItem(e) {
		let t = this.context.player().root.position, n = e ? this.session.loot.items.find((t) => t.id === e) : this.session.loot.nearest(t, this.session.itemSpace), r = n?.amount ?? 0, i = this.session.pickup(t, e);
		return n && (n.amount < r || !this.session.loot.items.includes(n)) && (this.groundView.collect(n.id), this.audio.impact("pickup")), i;
	}
	ripePlot(e) {
		return [...this.session.farm.plots.values()].find((t) => t.growth >= 1 && t.seed && Math.hypot(t.x - e.x, t.z - e.z) < 4.5);
	}
	pickup() {
		if (this.paused || this.session.dead) return;
		if (this.session.fishing.cast) {
			this.transact(() => this.session.reelFishing(this.context.player().root.position, this.world));
			return;
		}
		let e = this.context.player().root.position;
		if (!this.session.loot.nearest(e, this.session.itemSpace) && !this.indoors) {
			if (this.session.wildlife.forageSource(e, this.session.survival.day)) {
				this.transact(() => this.session.forage(e));
				return;
			}
			let t = this.ripePlot(e);
			if (t) {
				this.transact(() => this.session.farmAction(t, e, this.world));
				return;
			}
			if (this.session.terrainForaging.source(e, this.world, this.session.survival.day)) {
				this.transact(() => this.session.gatherTerrain(e, this.world));
				return;
			}
		}
		this.transact(() => this.collectItem());
	}
	getColliders() {
		if (this.session.story.dream.active || this.cave.active) return [];
		if (this.session.realm.active) return this.realmWorld.roomColliders;
		if (this.indoors) return this.interior.colliders;
		let e = this.session.nodes.filter((e) => !e.removed && [
			"pine_tree",
			"oak_tree",
			"boulder",
			"iron_ore"
		].includes(e.kind)).map((e) => ({
			x: e.x,
			z: e.z,
			radius: e.kind === "boulder" ? .8 : .65
		}));
		this.session.house && e.push({
			x: this.session.house.x,
			z: this.session.house.z,
			radius: 2.15 * Rn[this.session.activeHomestead.tier].scale
		});
		for (let t of this.session.structures) if (t.kind !== "stone_path" && (e.push({
			x: t.x,
			z: t.z,
			radius: t.kind === "workbench" ? .9 : t.kind === "fence" ? .32 : .6
		}), t.kind === "fence")) for (let [n, r] of [[2, 0], [0, 2]]) this.session.structures.some((e) => e.kind === "fence" && e.x === t.x + n && e.z === t.z + r) && e.push({
			x: t.x + n / 2,
			z: t.z + r / 2,
			radius: .4
		});
		return [
			...e,
			...this.storyWorld.colliders(),
			...this.landmarks.sites.map((e) => ({
				x: e.x,
				z: e.z,
				radius: e.kind === "well" ? 1.4 : .85
			})),
			...this.realmWorld.colliders()
		];
	}
	hoverAt(e) {
		return this.paused ? null : (this.cave.active ? this.cave.nodes.filter((e) => !e.taken) : this.indoors ? [] : [...this.session.nodes.filter((e) => !e.removed), ...this.session.wildlife.animals.values()]).find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 1.6) ?? null;
	}
	click(e, t, n = !1) {
		if (this.spellTarget = { ...e }, this.cave.active) {
			if (this.paused || this.session.dead || this.caveSwing || this.batSwing) return !0;
			let t = this.context.player(), r = this.session.loot.items.find((t) => t.space === this.session.itemSpace && Math.hypot(t.x - e.x, t.z - e.z) < 1);
			if (r && Math.hypot(r.x - t.root.position.x, r.z - t.root.position.z) < 2.8) return this.context.toast(this.collectItem(r.id)), this.context.save(), !0;
			if (this.chapterCave.hit(e, t.root.position)) return t.beginAction(new O(e.x, e.y, e.z)), this.destination = null, !0;
			let i = [...this.cave.fauna.animals.values()].find((n) => Math.hypot(n.x - e.x, n.z - e.z) < 1.6 && Math.hypot(n.x - t.root.position.x, n.z - t.root.position.z) < 3.6);
			if (i && this.session.survival.stamina >= 4) return this.session.survival.stamina -= 4, this.batSwing = {
				id: i.id,
				remaining: .2,
				weapon: this.session.survival.selected === 1 ? this.session.survival.weaponItem?.uid : void 0
			}, t.beginAction(new O(i.x, i.y, i.z)), this.destination = null, !0;
			let a = this.cave.nodes.find((t) => !t.taken && Math.hypot(t.x - e.x, t.z - e.z) < 1.7);
			return a && Math.hypot(a.x - t.root.position.x, a.z - t.root.position.z) < 3.6 ? (t.beginAction(new O(a.x, a.y, a.z)), this.caveSwing = {
				id: a.id,
				remaining: .16
			}, this.caveNoise = 1.4, this.destination = null) : n || (this.destination = { ...e }, this.travelTime = 0), !0;
		}
		if (this.paused || this.session.dead || this.impactClock.active) return !0;
		let r = this.context.player();
		if (this.spellTarget = { ...e }, this.arranging) {
			this.furnitureSpace !== this.session.itemSpace && (this.furnitureSpace = this.session.itemSpace, this.selectedFurniture = null);
			let t = this.session.furnitureNear(r.root.position).find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 1.8);
			if (t) this.selectedFurniture = t.id, this.context.toast("Đã chọn " + In[t.kind].name + " · bấm ô mới để di chuyển hoặc Thu vào túi.");
			else if (this.selectedFurniture) {
				let t = {
					x: Math.floor(e.x / 2) * 2 + 1,
					y: this.movementTerrain.heightAt(e.x, e.z),
					z: Math.floor(e.z / 2) * 2 + 1
				};
				this.context.toast(this.session.moveFurniture(this.selectedFurniture, t, r.root.position, this.world)), this.context.save();
			} else this.context.toast("Bấm chọn một món nội thất hoặc trạm đã đặt trong tầm 8 bước.");
			return !0;
		}
		if (this.building) {
			let t = {
				x: Math.floor(e.x / 2) * 2 + 1,
				y: 0,
				z: Math.floor(e.z / 2) * 2 + 1
			};
			t.y = this.movementTerrain.heightAt(t.x, t.z);
			let n = this.session.structures.length, i = this.session.activeHomestead.interior.objects.length;
			return this.context.toast(this.session.build(t, r.root.position, this.world, this.buildKind)), (this.buildKind === "house" && this.session.house || this.session.structures.length > n || this.session.activeHomestead.interior.objects.length > i) && (this.building = !1, this.interior.sync(), this.context.save()), !0;
		}
		if (!this.indoors && (this.farming || this.session.farm.at(e.x, e.z))) return Math.hypot(e.x - r.root.position.x, e.z - r.root.position.z) > 4.5 ? n || (this.destination = { ...e }, this.travelTime = 0) : (this.context.toast(this.session.farmAction(e, r.root.position, this.world, this.planting)), this.context.save(), this.destination = null), !0;
		if (this.session.acting) return !0;
		let i = this.session.loot.items.find((t) => t.space === this.session.itemSpace && Math.hypot(t.x - e.x, t.z - e.z) < 1);
		if (i) return Math.hypot(i.x - r.root.position.x, i.z - r.root.position.z) <= 2.8 ? (this.context.toast(this.collectItem(i.id)), this.destination = null, this.context.save()) : n || (this.destination = { ...i }, this.travelTime = 0), !0;
		if (this.indoors) return n || (this.destination = { ...e }, this.travelTime = 0), !0;
		let a = this.session.chapter.encounters.target(e);
		if (a && this.session.survival.selected === 1 && ["wood_bow", "hunter_bow_good"].includes(this.session.survival.weaponItem?.id ?? "")) {
			let t = this.session.tryShoot(e, r.root.position);
			if (t) return t.text && this.context.toast(t.text), t.target && (r.beginAction(new O(t.target.x, t.target.y, t.target.z)), this.destination = null, this.context.save()), !0;
		}
		if (a) return Math.hypot(a.x - r.root.position.x, a.z - r.root.position.z) > 4 ? n || (this.destination = { ...e }, this.travelTime = 0) : (this.context.toast(this.session.chapter.strikeBoss(a.kind, r.root.position)), r.beginAction(new O(a.x, a.y, a.z)), this.destination = null), !0;
		if (!this.session.caveActive && !this.session.story.dream.active && Math.hypot(e.x - Wn.x, e.z - Wn.z) < 1.4) return Math.hypot(r.root.position.x - Wn.x, r.root.position.z - Wn.z) > 4 ? n || (this.destination = { ...e }, this.travelTime = 0) : (r.beginAction(new O(e.x, e.y, e.z)), this.destination = null, this.session.chapter.puzzles.resonanceLeft = 10, this.context.toast("Đá cộng hưởng ngân vang. Ba bậc đá hạ xuống trong 10 giây."), this.context.save()), !0;
		let o = this.session.chapter.puzzles.circleCursor, s = this.session.chapter.hitMenhir(e, r.root.position);
		if (s !== null) return this.session.chapter.puzzles.circleCursor > o && this.audio.stoneNote(o), this.context.toast(s), r.beginAction(new O(e.x, e.y, e.z)), this.destination = null, this.context.save(), !0;
		let c = this.session.chapter.resourceAt(e);
		if (c) return Math.hypot(c.x - r.root.position.x, c.z - r.root.position.z) > 3.8 ? n || (this.destination = { ...e }, this.travelTime = 0) : (this.context.toast(this.session.chapter.harvest(c, r.root.position, this.world)), r.beginAction(new O(c.x, this.world.heightAt(c.x, c.z), c.z)), this.destination = null, this.context.save()), !0;
		let l = this.session.tryFishing(e, r.root.position, this.world);
		if (l !== null) return this.context.toast(l), this.destination = null, this.session.fishing.cast && r.beginAction(new O(this.session.fishing.cast.point.x, this.session.fishing.cast.point.y, this.session.fishing.cast.point.z)), this.context.save(), !0;
		let u = this.session.tryShoot(e, r.root.position);
		if (u) return u.text && this.context.toast(u.text), u.target && (r.beginAction(new O(u.target.x, u.target.y, u.target.z)), this.destination = null, this.context.save()), !0;
		let d = this.session.beginWildlifeAction(e, r.root.position) ?? this.session.beginAction(e, r.root.position) ?? this.context.harvest(e);
		if (!d) {
			if (!n && Math.hypot(e.x - r.root.position.x, e.z - r.root.position.z) > 2.7) {
				let t = [...this.session.nodes.filter((e) => !e.removed), ...[...this.session.creatures.values()].filter((e) => e.hp > 0)];
				this.destination = t.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 2.1) ?? { ...e }, this.travelTime = 0;
			}
			return !0;
		}
		this.destination = null;
		let f = new O(d.x, d.y, d.z);
		return r.beginAction(f), t.swing(f.x, f.y, f.z, f.clone().sub(r.root.position).setY(0)), !0;
	}
	steer(e, t, n, r) {
		if (this.jumpWait = Math.max(0, this.jumpWait - n), !this.destination || this.paused || n <= 0) return this.routeKey = "", !1;
		if (e.lengthSq() > .001) return this.destination = null, this.routeKey = "", !1;
		let i = this.context.player().root.position, a = this.destination, o = this.session.itemSpace + ":" + a.x.toFixed(2) + ":" + a.z.toFixed(2);
		if (this.travelTime += n, o !== this.routeKey) {
			this.routeKey = o;
			let e = [...this.indoors ? [] : this.context.colliders(), ...this.getColliders()];
			if (this.route = gn(i, a, {
				heightAt: (e, t) => this.movementTerrain.heightAt(e, t),
				waterLevel: this.movementTerrain.preset.waterLevel,
				blocked: (t, n, r) => e.some((e) => Math.hypot(t - e.x, n - e.z) < r + e.radius)
			}, 2.15) ?? [], !this.route.length && Math.hypot(a.x - i.x, a.z - i.z) > 2.7) return this.destination = null, this.context.toast("Chưa tìm được lối đến đó. Chọn điểm ở phía lối đi hoặc gần hơn."), !1;
		}
		for (; this.route.length && Math.hypot(this.route[0].x - i.x, this.route[0].z - i.z) < .4;) this.route.shift();
		if (!this.route.length || this.travelTime > 45) return this.destination = null, this.routeKey = "", Math.hypot(a.x - i.x, a.z - i.z) < 3 && this.click(a, r, !0), !1;
		let s = this.route[0], c = s.x - i.x, l = s.z - i.z, u = Math.atan2(c, l) - t;
		e.set(Math.sin(u), Math.cos(u));
		let d = this.movementTerrain.heightAt(s.x, s.z) - i.y;
		return d > .35 && d <= 1.05 && Math.hypot(c, l) < 1.6 && this.jumpWait <= 0 && (this.jumpWait = .9, !0);
	}
	createMob() {
		let e = new x(), t = new j(1.9, 1.9);
		t.translate(0, .95, 0);
		let n = new w(t, k(Un("blue_slime"), Ln("blue_slime"), 2));
		n.layers.set(1), e.add(n);
		let r = new w(new y(.6, 14), new o({
			color: "#183c32",
			transparent: !0,
			opacity: .3,
			depthWrite: !1
		}));
		r.rotation.x = -Math.PI / 2, r.position.y = .03, e.add(r);
		let i = new x();
		i.position.y = 1.7, i.layers.set(1);
		let a = new w(new j(1.45, .15), new o({
			color: "#182f36",
			depthTest: !1
		}));
		a.layers.set(1), i.add(a);
		let s = new w(new j(1.35, .08), new o({
			color: "#9ce178",
			depthTest: !1
		}));
		s.position.z = .01, s.layers.set(1), i.add(s), e.add(i);
		let c = new w(new Ae(1.3, 1.42, 28), new o({
			color: "#ff8058",
			transparent: !0,
			opacity: .8,
			depthWrite: !1,
			side: 2
		}));
		return c.rotation.x = -Math.PI / 2, c.position.y = .06, e.add(c), this.root.add(e), {
			root: e,
			sprite: n,
			bar: i,
			fill: s,
			ring: c
		};
	}
	createHouse(e) {
		let t = new x();
		t.position.set(e.x, e.y, e.z);
		let n = this.session.activeHomestead.tier, r = at("house_" + Rn[n].blueprint);
		if (r) {
			let e = new j(7, 7);
			e.translate(0, 3.5, 0);
			let n = new w(e, k(r.map, r.normalMap));
			return n.layers.set(1), n.name = "painted-house", t.add(n), this.root.add(t), t;
		}
		let i = n === 1 ? "#b49b4c" : "#b95b38", a = n === 3 ? "#d5c5a2" : "#c79664", o = (e, n, r, i, a, o, s) => {
			let c = new w(new d(e, n, r), new ie({
				color: i,
				roughness: 1
			}));
			return c.position.set(a, o, s), c.castShadow = !0, c.receiveShadow = !0, t.add(c), c;
		};
		o(4.3, .3, 3.8, "#a3a39a", 0, .15, 0), o(3.8, 2.2, 3.2, a, 0, 1.4, 0);
		for (let e of [-1.85, 1.85]) for (let t of [-1.55, 1.55]) o(.22, 2.4, .22, "#60412f", e, 1.5, t);
		for (let e = .6; e < 2.5; e += .38) o(3.8, .045, 3.24, "#a3754e", 0, e, 0);
		for (let e of [-1, 1]) {
			let t = o(2.5, .22, 4, i, e * 1.03, 3, 0);
			t.rotation.z = -e * .55;
			for (let t = 0; t < 5; t++) o(.035, .035, 4.03, n === 1 ? "#8c763d" : "#85432f", 0, 0, 0).position.set(e * (.18 + t * .43), 3.13 - (.18 + t * .43 - 1.03) * Math.tan(.55), 0);
		}
		n === 3 && (o(.65, 1.3, .65, "#9b826d", 1.05, 3.45, -.7), o(.78, .18, .78, "#746052", 1.05, 4.13, -.7)), o(.95, 1.65, .08, "#3a302b", 0, 1.15, 1.65), o(.1, .1, .1, "#efc36b", .28, 1.05, 1.72);
		for (let e of [-1.15, 1.15]) o(.7, .72, .1, "#5a4936", e, 1.8, 1.65), o(.48, .48, .12, "#f5d783", e, 1.8, 1.7);
		o(1.6, .16, .9, "#ae9c7c", 0, .08, 2.1);
		let s = new ue("#ffd185", 3, 9);
		return s.position.set(0, 2, 2), s.layers.enable(1), t.add(s), this.root.add(t), t;
	}
	disposeGroup(e) {
		e.traverse((e) => {
			if (e instanceof w) {
				e.geometry.dispose();
				for (let t of Array.isArray(e.material) ? e.material : [e.material]) t.userData.shared || t.dispose();
			}
		});
	}
	update(e, t, n, r, i, a = e) {
		let s = this.session.survival.progress.level;
		if (this.cave.active && !this.paused) {
			let n = t.root.position, r = this.lastCavePoint ? Math.hypot(n.x - this.lastCavePoint.x, n.z - this.lastCavePoint.z) > .005 : !1;
			if (this.lastCavePoint = {
				x: n.x,
				y: n.y,
				z: n.z
			}, this.caveNoise = Math.max(0, this.caveNoise - e), this.cave.fauna.update(e, n, this.caveNoise > 0 ? 1.4 : r ? t.isSprinting ? 1 : .35 : 0, this.session.torchRemaining > 0, (e, t) => {
				this.session.hurtInCave(e, n, t);
			}), this.batSwing && (this.batSwing.remaining -= e, this.batSwing.remaining <= 0)) {
				let e = this.cave.fauna.animals.get(this.batSwing.id), r = this.session.survival.selected === 1 ? this.session.survival.weaponItem?.uid : void 0;
				if (e && r === this.batSwing.weapon && Math.hypot(e.x - n.x, e.z - n.z) < 4) {
					let n = this.cave.fauna.hit(e.id, this.session.survival.attack);
					this.session.survival.wearWeapon(0), this.caveNoise = 1.4, n?.dead ? (this.session.survival.gainXp(Math.round(18 * Ct(this.cave.door.x, this.cave.door.z).hp)), this.session.loot.spawn(n.drops, {
						...e,
						y: this.cave.terrain.heightAt(e.x, e.z)
					}, this.cave.spaceId), this.context.toast(rt[e.species].name + " đã hạ · vật liệu rơi · đến gần hoặc R để nhặt.")) : this.context.toast("Đã đánh trúng " + rt[e.species].name.toLowerCase() + "."), this.cave.save(t), this.context.save();
				}
				this.batSwing = null;
			}
		} else this.lastCavePoint = null, this.batSwing = null;
		if (this.chapterCave.update(t.root.position, n, this.paused ? 0 : e), this.caveFaunaView.update(this.cave.fauna.animals, n, this.cave.active), this.caveHazards.update(this.cave.fauna.hazards, this.cave.active), this.caveSwing && !this.paused && (this.caveSwing.remaining -= e, this.caveSwing.remaining <= 0)) {
			let e = this.cave.nodes.find((e) => e.id === this.caveSwing.id);
			if (this.cave.active && e && !e.taken && Math.hypot(e.x - t.root.position.x, e.z - t.root.position.z) < 4) {
				let n = this.session.harvestHit(e.id, e.kind, e);
				r.impact(e.x, e.y, e.z, e.kind), this.context.toast(n.text), n.completed && this.cave.take(e.id), this.cave.save(t), this.context.save();
			}
			this.caveSwing = null;
		}
		this.paused || (this.waterWarning = Math.max(0, this.waterWarning - e), t.blockedByDeepWater && this.waterWarning === 0 && (this.context.toast("Nước sâu. Tìm chỗ cạn hoặc đi vòng theo bờ."), this.waterWarning = 4)), this.session.dead && this.cave.active && this.cave.forceExit(t, this.field), this.torchSprite && (this.torchSprite.visible = this.session.torchRemaining > 0 && !t.isSwimming, this.torchSprite.position.copy(t.root.position).add(new O(.65, .65, 0)), n.getWorldQuaternion(this.torchSprite.quaternion));
		let c = this.session.chapter.relocate;
		c && (this.session.chapter.relocate = null, this.cave.active && this.cave.forceExit(t, this.field), this.session.realm.leave(), this.session.homestead.leave(), this.session.caveActive = !1, t.placeAt(c.x, c.z, this.field), this.session.position = [c.x, c.z], this.destination = null, this.context.save()), this.landmarks.update(t.root.position, !this.indoors, this.session.waystones.activated, this.paused ? 0 : e);
		let l = I("waystone-travel"), u = this.indoors ? null : this.landmarks.nearby(t.root.position), f = I("waystone-destination"), p = [...this.session.waystones.activated.values()].filter((e) => e.id !== u?.id), m = p.map((e) => e.id).join("|");
		if (f.dataset.choices !== m) {
			let e = f.value;
			f.replaceChildren();
			for (let e of p) {
				let t = document.createElement("option");
				t.value = e.id, t.textContent = Math.round(e.x) + ", " + Math.round(e.z), f.append(t);
			}
			p.some((t) => t.id === e) && (f.value = e), f.dataset.choices = m;
		}
		if (l.hidden = this.paused || u?.kind !== "waystone" || !this.session.waystones.activated.has(u.id) || !p.length, !l.hidden && this.travelHeld && this.session.waystones.cooldown <= 0) {
			let n = t.root.position;
			if (this.travelProgress === 0 && (this.travelPosition = {
				x: n.x,
				z: n.z
			}, this.travelOrigin = u.id), this.travelOrigin !== u.id || Math.hypot(n.x - this.travelPosition.x, n.z - this.travelPosition.z) > .3 || this.session.acting) this.travelHeld = !1, this.travelProgress = 0;
			else if (this.travelProgress += e, this.travelProgress >= 3) {
				let e = this.session.waystones.travel(u, f.value);
				e && (this.magicView.departure(n), t.placeAt(e.x, e.z + 3.4, this.field), this.magicView.arrival(t.root.position), this.session.position = [e.x, e.z + 3.4], this.destination = null, this.context.toast("Đã dịch chuyển · hồi chiêu 180 giây."), this.context.save()), this.travelHeld = !1, this.travelProgress = 0;
			}
		} else this.travelProgress = 0;
		if (L("waystone-hold", this.session.waystones.cooldown > 0 ? "Hồi chiêu " + Math.ceil(this.session.waystones.cooldown) + "s" : this.travelProgress > 0 ? "Dịch chuyển " + Math.floor(this.travelProgress / 3 * 100) + "%" : "Giữ T hoặc giữ nút · 3 giây"), this.cave.setChapterDoor(ee(this.session.chapter.damChoice, this.session.worldGeneration)), this.realmWorld.sync(t.root.position, n, e), this.session.story.dream.active && !this.memoryShown) {
			let e = this.session.story.dream;
			t.placeAt(e.local[0], e.local[1], this.memory.terrain), this.destination = null;
		}
		this.memoryShown = this.session.story.dream.active, this.memory.update(n), this.magicView.update(this.session, t.root.position, n, this.paused ? 0 : e), this.encounterView.update(this.session.chapter.encounters, t.root.position, n, this.paused ? 0 : e, !this.indoors);
		let h = this.session.story.nextWhisper(), g = this.session.survival.hour, _ = !this.indoors && !this.session.dead && (g >= 20 || g < 4) && Math.hypot(t.root.position.x + 150, t.root.position.z + 60) < 5;
		if (!this.paused) {
			_ && !this.wellAudible && h >= 0 && this.session.story.whisperDay !== an(this.session.survival.day, g) && (this.audio.impact("whisper"), this.context.toast(dn[h])), this.wellAudible = _;
			let n = !this.indoors && !this.session.dead && (g >= 19 || g < 5) && Math.hypot(t.root.position.x + 284, t.root.position.z - 168) < 12;
			n && !this.gardenAudible && this.audio.impact("whisper"), this.gardenAudible = n, this.session.itemSpace === "outside" && !this.session.dead && this.session.chapter.fogAt(t.root.position.x, t.root.position.z) ? (this.rotWhisperDelay -= e, this.rotWhisperDelay <= 0 && (this.audio.impact("rot-whisper"), this.rotWhisperDelay = 24)) : this.rotWhisperDelay = 0;
			let r = this.session.chapter.summitSeconds, i = r > 0 ? Math.floor(r) : -1;
			i >= 0 && i !== this.summitBeat && this.audio.windNote(i), this.summitBeat = i;
		}
		let v = this.session.story.current;
		if (this.compass.hidden = !this.session.story.hasEmber || !v || this.session.itemSpace !== "outside" || this.session.dead, !this.compass.hidden && v) {
			let r = A(v.target), i = t.root.position;
			n.getWorldQuaternion(this.compassCamera).invert(), this.compassBearing.set(r.x - i.x, 0, r.z - i.z).applyQuaternion(this.compassCamera);
			let a = this.session.chapter.fogAt(i.x, i.z) && !this.session.magic.hasBuff("light");
			this.paused || (this.compassTime += e);
			let o = a ? this.compassTime * 4 + Math.sin(this.compassTime * 3) * 2 : Math.atan2(this.compassBearing.x, this.compassBearing.y);
			this.compassNeedle.style.transform = "rotate(" + o + "rad)";
			let s = a ? "Tàn Lửa mất phương hướng" : r.name;
			this.compassText.textContent !== s && (this.compassText.textContent = s);
		}
		this.storyWorld.update(t.root.position, this.paused ? 0 : e, !this.indoors, this.session.story.hasEmber, this.session.survival.hour, n), this.storyUI.update(), document.getElementById("chapter-spells-toggle").hidden = !this.session.story.hasEmber;
		let y = this.session.chapter.notices.splice(0);
		y.length && this.context.toast(y.join(" · ")), this.session.caveActive = this.cave.active, this.session.caveSpace = this.cave.spaceId, this.cave.sync(t.root.position), this.cave.faceCamera(n), this.root.visible = !0, this.cave.root.visible = this.cave.active, this.cave.portal.visible = !this.indoors;
		let b = this.cave.portal.getObjectByName("cave-mouth");
		if (b && n.getWorldQuaternion(b.quaternion), !this.paused && (this.session.survival.clockRate = P.dayRate, this.session.update(e, t.root.position, this.world, t.isSprinting, t.isSwimming), !this.indoors)) {
			let e = Math.floor(this.session.exploration.cells.size / 32);
			this.session.exploration.reveal(t.root.position.x, t.root.position.z), this.session.survival.gainXp((Math.floor(this.session.exploration.cells.size / 32) - e) * 2);
		}
		t.usingTool = !!this.session.fishing.cast, this.fishingView.update(this.session.fishing.cast, t.root.position, this.paused ? 0 : e);
		let te = document.querySelector(".fishing-controls");
		if (te) {
			te.hidden = this.paused || !this.session.fishing.cast;
			let e = te.querySelector("#reel-fishing");
			e.disabled = this.session.fishing.cast?.phase !== "bite", e.textContent = e.disabled ? "Đợi phao chìm…" : "R · Cá cắn! Kéo cần";
		}
		let S = this.session.takeFishingNotice();
		if (S && this.context.toast(S), !this.paused && !this.indoors && (this.discoveryWait -= e, this.discoveryWait <= 0)) {
			this.discoveryWait = .75;
			let e = t.root.position, n = this.session.exploration, r = this.session.story.discover(e.x, e.z);
			for (let e of r) n.discover({
				id: e.id,
				x: e.x,
				z: e.z,
				label: e.name,
				kind: "landmark"
			}), this.storyUI.discovery(e.name);
			r.length && this.context.save();
			for (let t of this.field.towns.around(e.x, e.z)) Math.hypot(t.x - e.x, t.z - e.z) < 40 && this.field.townEligible(t) && n.discover({
				...t,
				label: "Thị trấn",
				kind: "town"
			}) && n.reveal(t.x, t.z, 120);
			for (let t of this.cave.doorsAround(e)) Math.hypot(t.x - e.x, t.z - e.z) < 40 && n.discover({
				...t,
				id: "cave:" + t.x + ":" + t.z,
				label: t.x === 16 && t.z === -8 ? "Hang Rễ Cổ" : "Cửa hang",
				kind: "cave"
			});
			for (let t of this.landmarks.sites) Math.hypot(t.x - e.x, t.z - e.z) < 40 && n.discover({
				...t,
				label: t.kind === "waystone" ? "Trụ dịch chuyển" : "Giếng nước"
			});
			for (let t of Ze(this.field.seed, e.x, e.z, this.field)) Math.hypot(t.x - e.x, t.z - e.z) < 40 && n.discover({
				...t,
				label: t.kind === "ruin" ? "Tàn tích" : "Trại cũ"
			});
		}
		if (!this.paused && (this.stationEffectWait -= e, this.stationEffectWait <= 0)) {
			this.stationEffectWait = .5;
			for (let e of this.session.craftJobs) e.origin && e.space === this.session.itemSpace && !this.session.craftBlocked(e) && r.station(e.origin.x, e.origin.y, e.origin.z, mn.has((e.kind === "gear" ? F[e.id] : ct[e.id]).station));
		}
		this.audio.update(e, t.speed, t.isWading || t.isSwimming, this.indoors, ["rain", "snow"].includes(this.session.survival.weather), this.paused), this.sites.sync(t.root.position, n, this.indoors), this.projectileView.update(this.session.projectiles.arrows, n, this.paused ? 0 : e), this.projectileView.root.visible = !this.indoors, this.wildlifeView.update(this.session.wildlife.animals, n, !this.indoors), this.farmView.update(this.session.farm.plots.values(), n, !this.indoors, e);
		let ne = document.querySelector(".farm-controls");
		if (ne && (ne.hidden = this.paused || this.indoors), !this.paused && !this.session.dead) {
			let n = this.session.autoPickup(t.root.position);
			for (let e of n) this.groundView.collect(e.id), this.pickupBatch.set(e.name, (this.pickupBatch.get(e.name) ?? 0) + e.amount);
			if (n.length && !this.pickupWait && (this.pickupWait = .6, this.audio.impact("pickup")), this.pickupWait > 0 && (this.pickupWait -= e, this.pickupWait <= 0)) {
				let e = I("pickup-feed");
				e.textContent = [...this.pickupBatch].map(([e, t]) => "+" + t + " " + e).join(" · "), e.hidden = !1, this.pickupBatch.clear(), this.pickupShow = 2.4, this.context.save();
			}
			this.pickupShow = Math.max(0, this.pickupShow - e), this.pickupShow <= 0 && (I("pickup-feed").hidden = !0);
		}
		this.map.warm(this.indoors ? {
			x: this.session.position[0],
			z: this.session.position[1]
		} : t.root.position), this.groundView.update(this.session.loot.items, this.session.itemSpace, n, this.paused ? 0 : e, t.root.position);
		let C = t.root.position, re = this.session.loot.nearest(C, this.session.itemSpace), T = I("pickup-item"), ae = this.session.fishing.cast, E = "bag", oe = "";
		if (ae) E = "float", oe = ae.phase === "bite" ? "R · Kéo cần" : "Đợi phao chìm";
		else if (re) oe = "R · Nhặt " + (re.quest ? yn[re.quest] : re.gear ? F[re.gear.id].name : re.amount + " " + ot[re.resource].toLowerCase());
		else if (!this.indoors) {
			let e = this.session.wildlife.forageSource(C, this.session.survival.day);
			if (e) E = "feather", oe = e.species === "animal_owl" ? "R · Nhặt lông rụng dưới cây" : "R · Kiểm tra tổ cút rừng";
			else if (this.ripePlot(C)) E = "crop", oe = "R · Thu hoạch";
			else {
				let e = this.session.terrainForaging.source(C, this.world, this.session.survival.day);
				e && (E = e.kind === "shore" ? "shell" : "leaf", oe = e.kind === "shore" ? "R · Nhặt trầm tích / vỏ ven bờ" : "R · Nhặt lá mục");
			}
		}
		T.hidden = this.paused || this.session.dead || !oe, T.disabled = !!ae && ae.phase !== "bite", T.dataset.icon !== E && (T.dataset.icon = E, T.style.backgroundImage = "url(/art/rung-khoi-nguyen/pickup/" + E + ".svg)", T.style.backgroundRepeat = "no-repeat", T.style.backgroundPosition = "8px center", T.style.backgroundSize = "24px", T.style.paddingLeft = "40px"), L("pickup-item", oe), t.equippedWeapon = this.session.survival.weaponVisual, t.movementFactor = this.session.survival.moveFactor * (this.session.chapter.mudRemaining > 0 ? .6 : this.session.chapter.marshFooting && !t.isSwimming ? .7 : 1), t.swimExhausted = this.session.survival.stamina <= 1;
		for (let e of this.session.drainEvents()) {
			if (this.context.toast(e.text), this.audio.impact(e.type), (e.type === "hit" || e.type === "kill" || e.type === "hurt") && this.impactClock.trigger(e.combo === 3), e.pushed && e.targetId) {
				let t = this.session.creatures.get(e.targetId);
				t && this.pushOffsets.set(e.targetId, new Lr(e.x - t.x, e.y - t.y, e.z - t.z));
			}
			e.type === "hurt" || e.type === "death" ? (t.playHitAnimation(), i.impact.trigger(.11)) : (r.impact(e.x, e.y, e.z, e.kind), i.impact.trigger(e.combo === 3 ? .13 : e.combo ? .035 : .075), e.type === "harvest" && t.pauseOnImpact(), e.combo === 3 && r.finisher(e.x, e.y, e.z)), e.type === "death" && this.showDeathMenu(), this.context.save();
		}
		for (let e of this.session.nodes) {
			let t = this.nodeViews.get(e.id);
			t.visible = !e.removed && !this.indoors;
			for (let e of t.children) e.userData.billboard && n.getWorldQuaternion(e.quaternion);
		}
		for (let [e, r] of this.session.creatures) {
			let i = this.mobViews.get(e);
			if (!i && r.hp > 0 && (i = this.createMob(), this.mobViews.set(e, i)), !i) continue;
			i.root.visible = !this.indoors && r.hp > 0 && Math.hypot(r.x - t.root.position.x, r.z - t.root.position.z) < 45;
			let o = this.pushOffsets.get(e), s = o?.step(this.paused ? 0 : a);
			if (i.root.position.set(r.x + (s?.x ?? 0), r.y + (s?.y ?? 0), r.z + (s?.z ?? 0)), (o?.done || r.hp <= 0) && this.pushOffsets.delete(e), n.getWorldQuaternion(i.sprite.quaternion), n.getWorldQuaternion(i.bar.quaternion), r.variant) {
				let e = Math.atan2(t.root.position.x - r.x, t.root.position.z - r.z) - Math.atan2(n.position.x - r.x, n.position.z - r.z), a = Math.cos(e) > .55 ? 0 : Math.cos(e) < -.55 ? 2 : 1, o = Vn(sn[r.variant].art, r.state === "windup" ? "act" : "walk", a, Math.floor(this.session.survival.elapsed * 6) % 4);
				o && (i.sprite.material.map = o.map, i.sprite.material.normalMap = o.normalMap, i.sprite.material.userData.spriteNormalMap = o.normalMap), i.sprite.scale.x = a === 1 && Math.sin(e) < 0 ? -1 : 1, r.variant === "shade" && !this.session.magic.hasBuff("light") && Math.hypot(r.x - t.root.position.x, r.z - t.root.position.z) > 4 && (i.root.visible = !1);
			}
			if (i.sprite.material.color.set(r.flash > 0 ? "#fff2b8" : r.state === "windup" ? "#ffb599" : "#ffffff"), i.sprite.scale.setScalar(r.flash > 0 ? 1.08 : 1), r.variant) {
				let e = Math.atan2(t.root.position.x - r.x, t.root.position.z - r.z) - Math.atan2(n.position.x - r.x, n.position.z - r.z);
				Math.abs(Math.cos(e)) <= .55 && Math.sin(e) < 0 && (i.sprite.scale.x *= -1);
			}
			i.fill.scale.x = r.hp / (r.maxHp ?? 30), i.fill.position.x = -(1 - r.hp / (r.maxHp ?? 30)) * .675, i.bar.visible = r.state !== "roam" || r.hp < (r.maxHp ?? 30), i.ring.visible = r.state === "windup", i.ring.visible && (i.ring.position.set(r.aimX - r.x, .06, r.aimZ - r.z), i.ring.scale.setScalar(.5 + (1 - Math.max(0, r.timer) / .6) * .5));
		}
		for (let [e, t] of this.mobViews) this.session.creatures.has(e) || (this.root.remove(t.root), this.disposeGroup(t.root), this.mobViews.delete(e), this.pushOffsets.delete(e));
		if (this.houseView && this.houseTier !== this.session.activeHomestead.tier && (this.root.remove(this.houseView), this.disposeGroup(this.houseView), this.houseView = null), this.session.house && !this.houseView && (this.houseView = this.createHouse(this.session.house), this.houseTier = this.session.activeHomestead.tier, this.houseView.scale.setScalar(Rn[this.houseTier].scale)), this.houseView) {
			this.houseView.visible = !this.indoors;
			let e = this.houseView.getObjectByName("painted-house");
			e && n.getWorldQuaternion(e.quaternion);
		}
		this.homeMarker.visible = !this.indoors, this.interior.sync();
		let se = this.session.structures.filter((e) => e.kind === "fence").map((e) => e.id + ":" + e.x + ":" + e.z).join("|");
		if (this.fenceSignature !== se) {
			this.fenceSignature = se;
			for (let [e, t] of this.structureViews) t.userData.fence && (this.disposeGroup(t), t.removeFromParent(), this.structureViews.delete(e));
		}
		for (let e of this.session.structures) if (!this.structureViews.has(e.id)) {
			let t = new x();
			t.position.set(e.x, e.y, e.z);
			let n = (e, n, r, i, a, o, s) => {
				let c = new w(new d(e, n, r), new ie({
					color: i,
					roughness: 1
				}));
				c.position.set(a, o, s), c.castShadow = !0, t.add(c);
			}, r = [
				"glass_furnace",
				"glass_bench",
				"tanning_rack"
			].includes(e.kind) ? null : at("furn_" + e.kind);
			if (e.kind === "fence") t.userData.fence = !0, t.add(rn(this.session.structures, e));
			else if (e.kind === "stone_path") t.add(en([-.5, .5].flatMap((e) => [-.5, .5].map((t) => ({
				x: e,
				y: 0,
				z: t
			}))), this.field.seed ^ Math.floor(e.x * 31 + e.z)));
			else if (r) {
				let n = Ft(e.kind), i = new j(n, n);
				i.translate(0, n / 2, 0);
				let a = new w(i, k(r.map, r.normalMap));
				a.layers.set(1), a.name = "painted-station", a.userData.stationId = e.id, t.add(a);
			} else if (e.kind === "glass_furnace") {
				n(1.9, .75, 1.65, "#7d7771", 0, .42, 0), n(1.35, 1.65, 1.15, "#9b6b4e", 0, 1.42, -.05), n(.7, .22, .08, "#77d5d1", 0, 1.52, .58), n(.55, .85, .12, "#332b2d", 0, 1.05, .62);
				let e = new ue("#8fe8df", 4.5, 8);
				e.layers.enable(1), e.position.y = 1.5, t.add(e);
			} else if (e.kind === "glass_bench") {
				n(2.35, .22, 1.2, "#7b5538", 0, 1.05, 0);
				for (let e of [-.9, .9]) for (let t of [-.4, .4]) n(.18, 1, .18, "#553b2d", e, .5, t);
				n(.55, .15, .55, "#94e2df", .35, 1.28, 0), n(.18, .55, .18, "#b7d8cd", -.35, 1.42, 0);
			} else if (e.kind === "tanning_rack") {
				for (let e of [-.85, .85]) n(.16, 1.9, .16, "#6c4932", e, 1, -.4), n(.16, 1.9, .16, "#6c4932", e, 1, .4);
				n(1.9, .14, .14, "#8d5c39", 0, 1.86, -.4), n(1.9, .14, .14, "#8d5c39", 0, 1.86, .4), n(1.55, .06, .7, "#c99a66", 0, 1.05, 0);
			} else if (e.kind === "workbench") {
				n(2, .25, 1.15, "#c39558", 0, 1.2, 0);
				for (let e of [-.75, .75]) for (let t of [-.4, .4]) n(.2, 1.1, .2, "#705030", e, .6, t);
				n(.65, .12, .3, "#83979c", .3, 1.4, 0);
			} else if (e.kind === "forge") n(1.8, .8, 1.3, "#727b76", 0, .4, 0), n(.7, .45, .8, "#edaa5b", 0, .6, .2), n(.5, 1.8, .5, "#626c65", .5, 1.5, -.3);
			else {
				for (let e = 0; e < 8; e++) {
					let t = e / 8 * Math.PI * 2;
					n(.3, .25, .3, "#8b9290", Math.sin(t) * .65, .15, Math.cos(t) * .65);
				}
				n(.95, .2, .25, "#70462c", 0, .25, 0);
				let e = new w(new je(.35, 1.05, 5), new o({ color: "#ffc963" }));
				e.position.y = .8, t.add(e);
				let r = new ue("#ffb957", 4, 10);
				r.layers.enable(1), r.position.y = 1.4, t.add(r);
			}
			for (let n of t.children) n.userData.stationId = e.id;
			this.root.add(t), this.structureViews.set(e.id, t);
		}
		for (let [e, t] of this.structureViews) {
			let n = this.session.structures.find((t) => t.id === e);
			n ? t.position.set(n.x, n.y, n.z) : (this.disposeGroup(t), t.removeFromParent(), this.structureViews.delete(e));
		}
		for (let e of this.structureViews.values()) {
			e.visible = !this.indoors;
			let t = e.getObjectByName("painted-station");
			t && n.getWorldQuaternion(t.quaternion);
		}
		this.session.house && this.homeMarker.position.set(this.session.house.x, this.session.house.y + .04, this.session.house.z);
		let ce = document.querySelector(".arrange-controls");
		if (ce) {
			ce.hidden = this.paused || this.cave.active || !!this.session.fishing.cast;
			let e = ce.querySelector("#pack-furniture"), t = ce.querySelector("span");
			e.hidden = !this.arranging || !this.selectedFurniture, t.hidden = !this.arranging, t.textContent = this.selectedFurniture ? "Chọn ô mới để di chuyển" : "Chọn đồ đã đặt";
		}
		if (this.lamps.update([...this.realmWorld.lamps, ...this.session.structures.filter((e) => ["lamp_post", "firefly_jar"].includes(e.kind)).map((e) => ({
			...e,
			id: e.id
		}))], t.root.position, this.session.survival.hour, !this.indoors, 1 + +(this.session.torchRemaining > 0), this.session.torchRemaining > 0 ? t.root.position : void 0), this.debug) {
			let e = document.getElementById("scene-diagnostics");
			e || (e = document.createElement("output"), e.id = "scene-diagnostics", document.querySelector("#adventure-menu .menu-card").append(e));
			let t = this.realmWorld.lamps.length + this.session.structures.filter((e) => e.kind === "lamp_post").length;
			e.textContent = "Cột đèn: " + this.lamps.activeLights + " thật / " + t + " vệt sáng · Tổng đèn ngoài trời đang bật: " + (this.indoors ? 0 : this.lamps.activeLights + 1 + +(this.session.torchRemaining > 0)) + "/4 · Slime trong công trình: " + [...this.session.creatures.values()].filter((e) => e.hp > 0 && this.world.spawnAllowed?.(e.x, e.z) === !1).length;
		}
		this.stationArtTime += e;
		let le = /* @__PURE__ */ new Map();
		for (let e of this.session.craftJobs) if (e.stationId && e.space === this.session.itemSpace && !this.session.craftBlocked(e)) {
			let t = (e.kind === "gear" ? F[e.id] : ct[e.id]).station;
			le.set(e.stationId, mn.has(t));
		}
		for (let e of [
			this.root,
			this.interior.root,
			this.realmWorld.roomRoot
		]) e.traverse((e) => {
			e instanceof w && e.userData.stationId && An(e, le.has(e.userData.stationId), le.get(e.userData.stationId) ?? !1, this.stationArtTime, (() => {
				let t = this.session.craftJobs.find((t) => t.stationId === e.userData.stationId);
				return t ? 1 - t.remaining / (ht[t.id]?.seconds ?? 15) : 0;
			})());
		});
		this.session.survival.progress.level > s && this.context.toast("Lên cấp " + this.session.survival.progress.level + " · +1 điểm kỹ năng · I để phân bổ"), this.renderHud(t.root.position);
	}
	showDeathMenu() {
		this.deathShown = !0, this.paused = !0, this.building = !1, this.destination = null, I("adventure-menu").hidden = !1, L("menu-title", "Hành trình vẫn còn phía trước"), L("menu-description", "Nguyên nhân: " + (this.session.deathReason || "Kiệt sức trong lần chơi trước") + ". Hồi sinh tại " + (this.session.waystones.respawn ? "trụ dịch chuyển đã chọn" : this.session.house ? "nhà đã xây" : "đèn hiệu khởi đầu") + ". Túi đồ và công trình được giữ nguyên."), L("play-adventure", "Hồi sinh và tiếp tục · Enter");
		let e = I("play-test-mode");
		e && (e.hidden = !0), document.querySelector(".test-travel")?.setAttribute("hidden", "");
	}
	renderHud(e) {
		let t = this.session, n = t.supplies, r = t.survival, i = I("rot-hint");
		i.hidden = t.dead || t.itemSpace !== "outside" || !t.chapter.fogAt(e.x, e.z), i.hidden || L("rot-hint", t.magic.hasBuff("light") ? "Ánh Lam · sương lùi quanh bạn" : t.magic.hasBuff("rot_antidote") ? "Kháng Sương Mục" : t.chapter.fogExposure >= 12 ? "Mục Khí đang ngấm · dùng Ánh Lam hoặc rời đầm" : "Sương Mục · hao thể lực");
		let a = I("health-hint");
		a.hidden = t.hp >= 30 || t.dead, a.textContent = "Máu thấp · H: ăn nấm chín / nghỉ tại nhà. No và nước ≥60: tự hồi khi an toàn.", t.dead && !this.deathShown && this.showDeathMenu(), t.hp = Math.min(t.hp, r.maxHp), L("player-hp", `${Math.ceil(t.hp)} / ${r.maxHp}`), I("hp-fill").style.width = `${t.hp / r.maxHp * 100}%`;
		for (let [e, t] of [
			["hunger", r.hunger],
			["thirst", r.thirst],
			["stamina", r.stamina]
		]) L(`${e}-value`, String(Math.ceil(t))), I(`${e}-meter`).value = t;
		L("world-clock", `${r.clockText} · ${{
			clear: "Trời quang",
			cloudy: "Nhiều mây",
			rain: "Mưa",
			fog: "Sương mù",
			snow: "Tuyết"
		}[r.weather]}`);
		let o = document.getElementById("adventure-weather-btn");
		o && (o.textContent = `Thời tiết: ${{
			clear: "Quang",
			cloudy: "Mây",
			rain: "Mưa",
			fog: "Sương mù",
			snow: "Tuyết"
		}[r.weather]}`);
		let s = document.getElementById("adventure-time-btn");
		if (s) {
			let e = r.hour;
			s.textContent = `Giờ: ${e >= 5 && e < 11 ? "Sáng" : e >= 11 && e < 16 ? "Trưa" : e >= 16 && e < 20 ? "Chiều" : "Đêm"}`;
		}
		this.inventory.render();
		let c = [...t.nearStations(e)], l = t.fuelStatus(e);
		L("bag-context", `${this.indoors ? `Trong ${t.activeHomestead.layout.name}` : "Ngoài trời"} · ${c.length ? `Gần trạm: ${c.map((e) => Bt[e] ?? e).join(", ")}` : "Chưa ở gần trạm chế tạo"}${l ? " · Nhiên liệu: " + l : ""}`), L("character-stats", `Máu tối đa 100 · Công ${r.attack} · Giáp ${r.defense} · Thân nhiệt ${r.bodyTemperature.toFixed(1)}°C · Tốc độ ${Math.round(r.moveFactor * 100)}% · Nấm chín ${this.session.activeHomestead.stock(this.session.supplies).cooked_mushroom}${t.poisonRemaining > 0 ? " · Nhiễm độc " + Math.ceil(t.poisonRemaining) + "s" : ""}${t.torchRemaining > 0 ? " · Đuốc " + Math.ceil(t.torchRemaining) + "s" : ""}`);
		let u = JSON.stringify(r.gear) + r.weapon + r.body;
		if (u !== this.gearSignature) {
			this.gearSignature = u;
			let e = I("gear-list");
			e.replaceChildren();
			for (let t of r.gear) {
				let n = F[t.id], i = document.createElement("button");
				i.type = "button", i.textContent = `${r.weapon === t.uid || r.body === t.uid ? "Đang mặc · " : ""}${n.name} · Công ${n.attack} / Giáp ${n.defense} · Bền ${t.durability}/${n.durability}`, i.addEventListener("click", () => this.transact(() => r.equip(t.uid))), e.appendChild(i);
			}
		}
		L("inventory-wood", String(n.wood)), L("inventory-stone", String(n.stone)), L("inventory-gel", String(n.gel)), L("inventory-food", String(n.food));
		let d = t.tutorial.current;
		L("quest-text", d?.text ?? t.story.current?.text ?? "Đọc lại dấu vết và địa danh trong Nhật ký · K."), document.getElementById("tutorial-next").hidden = !d, this.tutorialStage !== (d?.id ?? t.story.current?.id ?? "") && (document.querySelector(".quest-panel").open = !0, this.tutorialStage = d?.id ?? t.story.current?.id ?? ""), L("quest-title", d?.title ?? t.story.current?.title ?? "Người mang Tàn Lửa"), L("tool-label", r.weaponItem?.id.startsWith("fishing_rod") && r.selected === 1 ? F[r.weaponItem.id].name + " · Bền " + r.weaponItem.durability + " · Bấm gần cá, đợi phao chìm rồi R" : r.weaponVisual && r.weaponItem ? `${F[r.weaponItem.id].name} · ${r.attack} sát thương · Bền ${r.weaponItem.durability}` : "Tay không · 4 sát thương"), L("craft-axe", t.axe ? "Đã có rìu tốt" : "C · Chế rìu (4 gỗ, 2 đá)"), L("build-house", this.building ? "B · Hủy đặt" : "B · Dựng chòi · cần bản vẽ"), L("build-hint", this.building ? `ĐẶT ${In[this.buildKind].name.toUpperCase()} · Chọn vùng xanh · B để hủy` : "");
		let f = t.house ?? {
			x: 0,
			z: 0
		}, p = Math.round(Math.hypot(e.x - f.x, e.z - f.z));
		L("location-label", this.indoors ? `${t.activeHomestead.layout.name} · Nội thất ${t.activeHomestead.layout.width} × ${t.activeHomestead.layout.depth} · G ở cửa để ra` : `${t.house ? "Nhà" : "Đèn hiệu"} cách ${p} bước · Đã hạ ${t.kills} slime`), L("enter-house", this.indoors ? "G · Ra ngoài" : "G · Vào nhà");
		let m = !this.indoors && this.landmarks.nearby(e);
		m && L("enter-house", m.kind === "waystone" ? "G · Kích hoạt trụ / điểm hồi sinh" : "G · Uống nước giếng");
		let h = this.cave.active || !t.indoors && this.cave.near(e), g = !this.indoors && this.sites.nearby(e);
		g && L("enter-house", "G · Tìm kiếm " + (g.kind === "ruin" ? "tàn tích" : "trại cũ")), h && L("enter-house", this.cave.active ? "G · Ra khỏi hang" : "G · Vào hang");
		let _ = !this.indoors && this.realmWorld.nearDoor(e), v = this.realmWorld.nearbyNpc(e), y = I("realm-toggle");
		y.textContent = v ? "T · " + v.name : "♜ Lãnh địa · T", _ && L("enter-house", "G · Vào nhà cư dân"), I("enter-house").hidden = this.paused || !m && !_ && !g && !h && !t.indoors && (!t.house || p > 6);
		let ee = !this.indoors && this.realmWorld.npcs.some((t) => t.town === "town:origin" && t.role === "elder" && Math.hypot(t.x - e.x, t.z - e.z) < 7), b = !this.indoors && Math.hypot(e.x, e.z) < 7;
		!this.paused && (ee || b) && (L("enter-house", b ? "G · Đèn Hiệu / Bia Ấn Văn" : "G · Hỏi chuyện Già Lau"), I("enter-house").hidden = !1);
		let te = t.chapter.prompt(e);
		!this.paused && te && (L("enter-house", te), I("enter-house").hidden = !1);
		let x = this.realmWorld.nearbySign(e);
		!this.paused && x && (L("enter-house", x === "board" ? "G · Bảng việc Bến Lau" : "G · Đọc bia làng"), I("enter-house").hidden = !1), this.cave.active && (L("location-label", (this.cave.door.x === 16 && this.cave.door.z === -8 ? "Hang Rễ Cổ" : this.cave.door.x === 420 && this.cave.door.z === -380 ? "Hang Tinh Thạch" : this.cave.door.x === 270 && this.cave.door.z === 300 ? "Hang Sói" : "Hang rừng") + " · G ở vạch sáng để ra"), L("quest-text", "Click hoặc WASD để đi; click quặng để khai thác, R để nhặt. Quay về vạch sáng để ra ngoài."));
	}
	dispose() {
		this.compass.remove(), window.clearTimeout(this.spellTimer), this.memory.dispose(), this.removeChapterTest(), this.magicView.dispose(), this.chapterCave.dispose(), this.encounterView.dispose(), this.chapterUI.dispose(), document.getElementById("chapter-spells-toggle")?.remove(), this.storyUI.dispose(), this.field.platformHeightAt = void 0, this.field.waterLevelModifier = void 0, this.storyWorld.dispose(), this.lamps.dispose(), this.landmarks.dispose(), I("waystone-travel")?.remove(), this.fishingView.dispose(), document.querySelector(".fishing-controls")?.remove(), I("pickup-feed")?.remove(), I("health-hint")?.remove(), I("rot-hint")?.remove(), I("tutorial-next")?.remove(), document.querySelector(".arrange-controls")?.remove(), this.farmView.dispose(), document.querySelector(".farm-controls")?.remove(), this.projectileView.dispose(), this.audio.dispose(), document.querySelector(".game-settings")?.remove(), document.querySelector(".seed-info")?.remove(), I("download-feedback")?.remove(), document.querySelector(".test-travel")?.remove(), this.sites.dispose(), this.wildlifeView.dispose(), this.caveFaunaView.dispose(), this.caveHazards.dispose(), this.cave.dispose(), this.map.dispose(), this.buttons.abort(), I("pickup-item")?.remove(), this.groundView.root.removeFromParent(), this.groundView.dispose(), this.realmWorld.dispose(), this.realmPanel.dispose(), document.getElementById("realm-toggle")?.remove(), this.interior.dispose(), this.disposeGroup(this.root), this.root.removeFromParent();
	}
}, R = (e) => document.getElementById(e), z = document.body.dataset.mode === "adventure", Jr = new URLSearchParams(location.search), Yr = Jr.get("preview") === "1", Xr = z ? await fetch("/api/auth/me", {
	credentials: "same-origin",
	cache: "no-store"
}).then(async (e) => e.ok ? (await e.json()).user : null).catch(() => null) : null, Zr = Xr?.id != null && Jr.get("saves") !== "local" ? String(Xr.id) : null, Qr = on.map((e) => Zr ? e + ":user:" + Zr : e), $r = "the-world-adventure-active-slot" + (Zr ? ":user:" + Zr : ""), ei = Xr?.adventureAdmin === !0 && Jr.get("test") === "1", ti = Yr || ei, ni = (() => {
	try {
		return Number(window.localStorage.getItem($r)) || 1;
	} catch {
		return 1;
	}
})(), ri = Math.min(3, Math.max(1, Math.trunc(Number(Jr.get("slot")) || ni))), ii = Qr[ri - 1];
function ai() {
	if (z && !ti) try {
		let e = on.some((e) => window.localStorage.getItem(e)), t = window.localStorage.getItem(vn);
		!Zr && !e && t && window.localStorage.setItem(on[0], t), window.localStorage.setItem($r, String(ri));
	} catch {}
}
ai(), i(!0);
var oi = !1, si = null, B = null;
if (z) try {
	B = ti ? new Kt() : Kt.restore(si = window.localStorage.getItem(ii), () => {
		oi = !0;
	});
} catch {
	B = new Kt();
}
if (Yr && Jr.get("debug") === "1" && B) {
	let e = Jr.get("scenario");
	if (e === "death" && (B.hp = 0, B.deathReason = "Kiểm tra hồi sinh"), e === "character") {
		let e = B.survival;
		e.gainXp(2200);
		for (let t of [
			"rough_axe",
			"wood_sword",
			"cloth_coat",
			"cloth_hat",
			"cloth_pants",
			"cloth_boots",
			"bark_vest",
			"field_pack",
			"wood_shield",
			"copper_ring",
			"bone_pendant",
			"reed_charm"
		]) e.grantCrafted(t);
		e.equip(e.gear.find((e) => e.id === "bark_vest").uid), e.selectHand("weapon"), B.supplies.wood = 21, B.homestead.add(B.supplies, "wheat_seed", 6);
	}
	if (e === "base") {
		B.survival.setTimeOfDay(19);
		for (let [e, t] of [
			"lamp_post",
			"lamp_post",
			"lamp_post",
			"forge",
			"anvil",
			"barrel",
			"well",
			"windmill"
		].entries()) B.structures.push({
			id: "qa-base-" + e,
			kind: t,
			x: 8 + e % 4 * 3,
			y: 0,
			z: 8 + Math.floor(e / 4) * 5
		});
		for (let e = 0; e < 3; e++) {
			let t = B.farm.prepare(-7 + e * 2, 0, 8);
			t.seed = "wheat_seed", t.growth = e * .5;
		}
		B.stationFuel["qa-base-3"] = 180, B.craftJobs.push({
			id: "ingot",
			kind: "process",
			remaining: 10,
			origin: {
				x: 17,
				y: 0,
				z: 8
			},
			stationId: "qa-base-3",
			space: "outside"
		});
	}
	e === "map100k" && B.exploration.restore(Array.from({ length: 1e5 }, (e, t) => t % 500 - 250 + "," + (Math.floor(t / 500) - 100)));
}
var ci = (() => {
	try {
		return z && !ti ? new Zn(window.localStorage, ii, crypto.randomUUID(), si) : null;
	} catch {
		return null;
	}
})(), V = null, li = R("viewport"), ui = R("preset-select"), di = R("avatar-select"), fi = "hooded";
try {
	window.localStorage.getItem("openworld-avatar-v2") === "human" && (fi = "human");
} catch {}
B && (fi = B.avatar), di.value = fi;
var pi = R("seed-input"), mi = R("random-seed"), hi = R("respawn-btn"), gi = R("cam-toggle-btn"), _i = R("weather-btn"), vi = R("normal-btn"), yi = R("sun-btn"), bi = R("save-btn"), xi = R("save-status"), Si = new sr({
	getItem: (e) => window.localStorage.getItem(e),
	setItem: (e, t) => window.localStorage.setItem(e, t)
}), Ci = !0, wi = 0;
vi.addEventListener("click", () => {
	Ci = !Ci, vi.textContent = Ci ? "Ánh sáng: Normal map" : "Ánh sáng: Sprite phẳng", vi.setAttribute("aria-pressed", String(Ci));
}), yi.addEventListener("click", () => {
	wi += Math.PI / 4;
});
var Ti = R("telemetry"), Ei = R("preset-desc"), Di = R("resource-feed");
for (let e of Object.values(we)) {
	let t = document.createElement("option");
	t.value = e.id, t.textContent = e.name, ui.appendChild(t);
}
var H = new Ht({
	antialias: !1,
	powerPreference: "high-performance"
});
H.setPixelRatio(1);
function Oi() {
	let e = Math.max(1, Math.ceil(window.innerHeight / 540));
	H.setSize(Math.ceil(window.innerWidth / e), Math.ceil(window.innerHeight / e), !1);
}
Oi(), H.domElement.style.width = "100%", H.domElement.style.height = "100%", H.domElement.style.imageRendering = "pixelated", H.shadowMap.enabled = !0, H.shadowMap.type = 1, H.shadowMap.autoUpdate = !1, H.shadowMap.needsUpdate = !0, H.info.autoReset = !1, H.toneMapping = 4, H.toneMappingExposure = 1.12, li.appendChild(H.domElement);
var ki = new Dn();
ki.enabled = !0;
var U = new Ee(), W = new cr();
U.add(W.root);
var G = new rr(H.domElement);
G.maxIsoZoom = 20, G.isoZoom = 11, G.resize(), G.isoCamera.layers.enable(1), G.perspCamera.layers.enable(1);
var Ai = new ir();
U.add(Ai.root), Ai.root.layers.set(1);
var ji = 0, K = B ? 1 - C.smoothstep(B.survival.sunlight, -.15, .22) : 0, Mi = B && B.survival.weather !== "clear" ? 1 : 0, Ni = +!!["rain", "snow"].includes(B?.survival.weather ?? ""), Pi = new D("#101921"), Fi = new D();
function Ii() {
	ji = (ji + 1) % 3, Ai.root.visible = ji === 2, _i.textContent = [
		"Trời: Ban ngày",
		"Trời: Ban đêm",
		"Trời: Đêm mưa"
	][ji], _i.setAttribute("aria-label", _i.textContent + ". Bấm để đổi thời tiết");
}
_i.addEventListener("click", Ii);
var Li = new r("#b7dcff", "#596e45", .85);
Li.layers.enable(1), U.add(Li);
var Ri = new Ie("#e3f0ff", .8);
Ri.layers.set(1), U.add(Ri, Ri.target);
var q = new Ie("#fff2d6", 2.1);
q.castShadow = !0, q.shadow.mapSize.set(2048, 2048), q.shadow.camera.near = 5, q.shadow.camera.far = 220;
var zi = 55;
q.shadow.camera.left = -55, q.shadow.camera.right = zi, q.shadow.camera.top = zi, q.shadow.camera.bottom = -55, q.shadow.bias = -5e-4, U.add(q), U.add(q.target);
var Bi = new Oe(260, 24, 16), Vi = new Float32Array(Bi.attributes.position.count * 3);
Bi.setAttribute("color", new Le(Vi, 3));
var Hi = new o({
	vertexColors: !0,
	side: 1,
	fog: !1,
	depthWrite: !1
}), Ui = new w(Bi, Hi);
Ui.renderOrder = -1e3, U.add(Ui);
var Wi = tr();
Ui.add(Wi);
var Gi = nr();
Ui.add(Gi);
var Ki = new er();
U.add(Ki.root);
function qi(e, t) {
	let n = Bi.attributes.position, r = Bi.attributes.color, i = new D(e), a = new D(t), o = new D();
	for (let e = 0; e < n.count; e++) {
		let t = C.clamp((n.getY(e) + 20) / 220, 0, 1);
		o.copy(a).lerp(i, t), r.setXYZ(e, o.r, o.g, o.b);
	}
	r.needsUpdate = !0;
}
var Ji = new w(new j(1.94, 1.94), new o({
	color: "#ffffff",
	transparent: !0,
	opacity: .28,
	depthWrite: !1
}));
Ji.rotation.x = -Math.PI / 2;
var Yi = new a(new xe(new d(1.96, .04, 1.96)), new v({
	color: "#ffffff",
	transparent: !0,
	opacity: .85
}));
Ji.add(Yi), U.add(Ji);
var Xi = new j(240, 240, 4, 4);
Xi.rotateX(-Math.PI / 2);
var Zi = new ie({
	color: "#2baee0",
	map: _e(),
	transparent: !0,
	opacity: .38,
	depthWrite: !1,
	roughness: .2,
	metalness: .1
});
tt(Zi);
var Qi = new w(Xi, Zi);
Qi.receiveShadow = !0, U.add(Qi);
var J = we["video-grove"], $i = cn, ea, Y = null, X = null, Z = null, ta = z, na = !1;
function ra(e) {
	let t = document.createElement("div");
	t.className = "toast", t.textContent = e, Di.appendChild(t), setTimeout(() => t.remove(), 1800);
}
function ia(e = !1) {
	if (!Z || !Y) return;
	if (ti) {
		xi.textContent = "Xem thử riêng · không ghi bản lưu";
		return;
	}
	if (B) {
		if (V?.isTestMode) {
			xi.textContent = "Mode Test · không ghi bản lưu";
			return;
		}
		if (!V?.hasStarted) return;
		if (ci && !ci.isCurrent()) {
			if (ci.write(JSON.stringify(B.snapshot())) === "error") {
				xi.textContent = "Không thể ghi bộ nhớ trình duyệt · tiến trình đang giữ trong phiên này";
				return;
			}
			V?.pauseForSaveConflict(), xi.textContent = "Tab khác đã cập nhật hành trình · phiên này giữ trong bản phục hồi";
			return;
		}
		V?.cave.active ? V.cave.save(Z) : B.story.dream.active ? B.story.dream.local = [Z.root.position.x, Z.root.position.z] : B.indoors ? B.activeHomestead.local = [Z.root.position.x, Z.root.position.z] : B.position = [Z.root.position.x, Z.root.position.z], B.avatar = fi;
		for (let e of Y.removed) B.removed.add(e);
		try {
			let t = ci?.write(JSON.stringify(B.snapshot())) ?? "error";
			if (t === "error") throw Error("Storage unavailable");
			if (t === "conflict") {
				V?.pauseForSaveConflict();
				return;
			}
			xi.textContent = "Hành trình đã lưu trên trình duyệt", e && ra("Đã lưu hành trình");
		} catch {
			xi.textContent = "Chưa ghi được bản lưu; tiến trình đang giữ trong phiên chơi", (e || !na) && ra("Không ghi được bản lưu trên trình duyệt"), na = !0;
		}
		return;
	}
	let t = Si.save({
		presetId: J.id,
		seed: $i,
		removed: [...Y.removed],
		position: [Z.root.position.x, Z.root.position.z],
		savedAt: Date.now()
	});
	xi.textContent = t ? "Đã lưu trên trình duyệt" : "Chưa lưu được", e ? ra(t ? "Đã lưu thế giới và vị trí" : Si.error) : !t && !na && ra(Si.error), na = !t;
}
bi.addEventListener("click", () => ia(!0)), window.setInterval(() => ia(), 5e3), window.addEventListener("pagehide", () => ia()), window.addEventListener("storage", (e) => {
	e.key === ii && ci && !ci.isCurrent() && (V?.hasStarted ? ia() : location.reload());
}), document.addEventListener("visibilitychange", () => {
	document.hidden && ia();
});
function aa(e, t) {
	ta = z, ia(), V?.dispose(), V = null, W.reset(), G.impact.reset(), J = we[e] ?? we["meadow-isle"];
	let n = J.id === "video-grove";
	if (n && (J = {
		...J,
		terrain: {
			...J.terrain,
			forestLandscape: !0,
			generationVersion: B?.worldGeneration ?? 2,
			maxHeight: 16,
			hasRiver: !0,
			palette: {
				...J.terrain.palette,
				grassLow: "#78c94e",
				grassHigh: "#64b544",
				cliffRock: "#805b47"
			}
		},
		atmosphere: {
			...J.atmosphere,
			hemiSky: "#e3f1d5",
			hemiGround: "#66834b",
			hemiIntensity: 1.22
		}
	}), $i = t, ui.value = J.id, pi.value = String($i), Ei.textContent = J.subtitle, Y && (U.remove(Y.root), Y.dispose()), X) {
		U.remove(X.group);
		let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
		X.group.traverse((n) => {
			if (n instanceof w && e.add(n.geometry), n instanceof w || n instanceof be) for (let e of Array.isArray(n.material) ? n.material : [n.material]) t.add(e);
		});
		for (let t of e) t.dispose();
		for (let e of t) e.map?.dispose(), e.dispose();
	}
	Z && (U.remove(Z.root), Z.dispose());
	let r = J.atmosphere;
	qi(r.skyTop, r.skyBottom), U.fog = new Je(r.fogColor, r.fogNear, r.fogFar), U.background = new D(r.fogColor), Li.color.set(r.hemiSky), Li.groundColor.set(r.hemiGround), Li.intensity = r.hemiIntensity, q.color.set(r.sunColor), q.intensity = r.sunIntensity, Zi.color.set(n ? "#6ba9c0" : J.terrain.palette.waterSurface), Qi.position.y = J.terrain.waterLevel, B && (J.terrain.chapterOne = !0, J.terrain.preservedTowns = re($i, B.realm.houses.values(), B.realm.townLayouts));
	let i = B ? [
		...B.house ? [{
			...B.house,
			radius: 8
		}] : [],
		...B.realm.owned.map((e) => ({
			...e,
			radius: 8
		})),
		...B.structures.map((e) => ({
			...e,
			radius: 3
		})),
		...Array.from(B.farm.plots.values(), (e) => ({
			x: e.x,
			y: e.y,
			z: e.z,
			radius: 1.6
		})),
		...Array.from(B.waystones.activated.values(), (e) => ({
			x: e.x,
			y: e.y,
			z: e.z,
			radius: 4
		}))
	] : [];
	if (B && !Yr) try {
		let e = Jn(localStorage, $i), t = e.some((e) => e.y === void 0) ? new We({
			...J.terrain,
			generationVersion: 1
		}, $i, i) : null;
		for (let n of e) i.push({
			x: n.x,
			z: n.z,
			y: n.y ?? t.heightAt(n.x, n.z),
			radius: 4
		});
	} catch {}
	if (ea = new We(J.terrain, $i, i), B?.pendingTerrainMigration) {
		for (let e of B.loot.items) e.space === "outside" && (e.y = Math.max(ea.heightAt(e.x, e.z), J.terrain.waterLevel - .4));
		B.pendingTerrainMigration = !1;
	}
	Y = new Mn(ea, n ? hn() : J.props, bn, n ? (e, t) => Math.hypot(e, t) < 14 || !!B?.farm.at(e, t) || !!B?.structures.some((n) => Math.hypot(e - n.x, t - n.z) < 3) || !!B?.house && Math.hypot(e - B.house.x, t - B.house.z) < 6 || !!V?.realmWorld.clearAt(e, t) || !!V?.landmarks.clearAt(e, t) || !!V?.sites.clearAt(e, t) || !!V?.cave.clearAt(e, t) || Math.hypot(e - 16, t + 8) < 5 || i.some((n) => Math.hypot(e - n.x, t - n.z) < n.radius) || !!B?.nodes.some((n) => !n.removed && Math.hypot(e - n.x, t - n.z) < 3) : void 0);
	let a = z ? null : Si.get(J.id, $i);
	for (let e of B?.removed ?? a?.removed ?? []) Y.removed.add(e);
	U.add(Y.root);
	let [o, s] = B?.position ?? a?.position ?? [2.4, 2.4];
	Y.update(o, s), X = de(ea), z && (X.group.traverse((e) => {
		e instanceof w && (e.visible = !1);
	}), X.crystalLight.color.set("#9ff3ec")), X.crystalLight.layers.enable(1), U.add(X.group), Z = new qt(J.character, fi), Z.placeAt(o, s, ea), U.add(Z.root), B && (V = new qr(B, ea, {
		admin: Xr?.adventureAdmin === !0,
		slotKey: ii,
		player: () => Z,
		colliders: () => Y.getActiveColliders(),
		save: () => ia(),
		toast: ra,
		harvest: (e) => Y.beginHarvestAt(e.x, e.z, Z.root.position.x, Z.root.position.z, Z.root.position.y)
	}), U.add(V.root), U.add(V.interior.root, V.realmWorld.roomRoot, V.cave.root, V.cave.portal), B.indoors || (V.cave.restore(Z), B.caveActive = V.cave.active), B.story.dream.active ? Z.placeAt(B.story.dream.local[0], B.story.dream.local[1], V.movementTerrain) : B.indoors && Z.placeAt(B.activeHomestead.local[0], B.activeHomestead.local[1], V.movementTerrain)), xi.textContent = a ? "Đã khôi phục tiến trình của seed này" : "Tự động lưu mỗi 5 giây";
}
var oa = Si.active;
Ti.textContent = "Đang tải cây và nhân vật mới...";
try {
	await Pt(!0);
} catch (e) {
	console.error("Sprite asset loading failed", e), ra("Chưa tải được bộ asset mới; đang dùng hình dự phòng");
}
aa(z ? "video-grove" : oa && we[oa.presetId] ? oa.presetId : J.id, z ? cn : oa && we[oa.presetId] ? oa.seed : $i);
var sa = !1;
function ca(e) {
	try {
		return window.localStorage.getItem(Qr[e - 1]);
	} catch {
		return null;
	}
}
function la(e) {
	if (!e) return "Ô trống · sẵn sàng tạo thế giới";
	try {
		let t = JSON.parse(e), n = 8 + Math.max(0, Number(t.survival?.elapsed) || 0) * 24 / Et, r = 1 + Math.floor(n / 24), i = Math.floor(n % 24), a = Number.isFinite(t.savedAt) ? new Date(t.savedAt).toLocaleDateString("vi-VN") : "đã lưu";
		return `Ngày ${r} · ${String(i).padStart(2, "0")}:00 · ${a}`;
	} catch {
		return "Bản lưu cần kiểm tra";
	}
}
function ua() {
	if (!z) return;
	let e = document.getElementById("save-slots");
	if (!e) return;
	e.replaceChildren();
	let t = ca(ri), n = R("play-adventure"), r = R("new-adventure"), i = R("delete-adventure-slot"), a = R("save-slot-message");
	for (let t = 1; t <= 3; t++) {
		let n = ca(t), r = document.createElement("button");
		r.type = "button", r.className = "save-slot" + (t === ri ? " active" : "") + (n ? "" : " empty"), r.innerHTML = `<strong>Ô lưu ${t}${t === ri ? " · đang chọn" : ""}</strong><small>${la(n)}</small>`, r.disabled = t === ri, r.onclick = () => {
			let e = new URL(location.href);
			e.searchParams.set("slot", String(t)), location.assign(e.toString());
		}, e.append(r);
	}
	let o = t !== null;
	n.disabled = !o || oi || ta, n.textContent = o ? "Chơi tiếp" : "Chưa có bản lưu", r.disabled = o || ta, i.hidden = !o, i.disabled = !o, a.textContent = oi ? "Ô này có dữ liệu không đọc được. Bạn có thể chọn ô khác hoặc xóa bản lưu này." : o ? `Ô ${ri} đã có thế giới. Muốn tạo thế giới mới, hãy xóa bản lưu ô này trước.` : `Ô ${ri} đang trống. Chọn Chơi mới để tạo và lưu thế giới đầu tiên.`;
}
if (z && ti) {
	R("save-slot-panel").hidden = !0, R("new-adventure").hidden = !0;
	let e = document.createElement("a");
	e.href = "/adventure.html", e.textContent = "Trở về chọn thế giới", document.querySelector(".menu-links")?.append(e);
}
if (z && !ti) {
	if (R("save-slot-help").textContent = Zr ? "Ba ô lưu của " + Xr.displayName : "Ba ô lưu trên trình duyệt này", Xr?.id != null) {
		let e = document.createElement("a"), t = new URL(location.href);
		Zr ? t.searchParams.set("saves", "local") : t.searchParams.delete("saves"), e.href = t.href, e.textContent = Zr ? "Mở bản lưu cũ trên máy" : "Mở bản lưu tài khoản", document.querySelector(".menu-links")?.append(e);
	}
	ua(), R("new-adventure").addEventListener("click", () => {
		if (!ca(ri) && B) try {
			let e = ci?.write(JSON.stringify(B.snapshot()));
			if (e !== "saved") {
				R("save-slot-message").textContent = e === "conflict" ? "Ô lưu đã thay đổi ở tab khác. Tải lại trang để tiếp tục." : "Không ghi được ô lưu.";
				return;
			}
			sa = !0, ua();
			let t = R("play-adventure");
			t.disabled = !1, t.textContent = "Bắt đầu thế giới mới", t.click();
		} catch {
			R("save-slot-message").textContent = "Không tạo được bản lưu trong trình duyệt này.";
		}
	}), R("delete-adventure-slot").addEventListener("click", () => {
		if (ca(ri) && window.confirm(`Xóa toàn bộ thế giới trong ô ${ri}? Hành động này không thể hoàn tác.`)) try {
			if (!ci?.isCurrent()) {
				location.reload();
				return;
			}
			window.localStorage.removeItem(ii), !Zr && ri === 1 && window.localStorage.removeItem(vn), location.reload();
		} catch {
			R("save-slot-message").textContent = "Không xóa được bản lưu.";
		}
	});
}
di.addEventListener("change", () => {
	if (fi = di.value === "human" ? "human" : "hooded", Z) {
		let e = Z;
		Z = new qt(J.character, fi), Z.root.position.copy(e.root.position), Z.velocityY = e.velocityY, Z.grounded = e.grounded, U.remove(e.root), e.dispose(), U.add(Z.root), W.reset();
	}
	if (B) B.avatar = fi, ia();
	else try {
		window.localStorage.setItem("openworld-avatar-v2", fi);
	} catch {}
});
var da = new t(), fa = new ae(), pa = new Pe(new O(0, 1, 0), 0), ma = new O(), ha = {
	x: 0,
	y: 0
}, ga = null;
H.domElement.addEventListener("pointerdown", (e) => {
	if (ha = {
		x: e.clientX,
		y: e.clientY
	}, ga = null, V?.building && Z) {
		da.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), fa.setFromCamera(da, G.activeCamera), pa.constant = -Z.root.position.y;
		let t = new O();
		fa.ray.intersectPlane(pa, t) && (ga = t);
	}
}), H.domElement.addEventListener("pointermove", (e) => {
	da.x = e.clientX / window.innerWidth * 2 - 1, da.y = -(e.clientY / window.innerHeight) * 2 + 1;
}), H.domElement.addEventListener("pointerup", (e) => {
	if (e.button === 0 && Z && Y && !Z.isActing) {
		if (Math.hypot(e.clientX - ha.x, e.clientY - ha.y) > 6) {
			if (ga && V?.building) {
				da.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), fa.setFromCamera(da, G.activeCamera), pa.constant = -Z.root.position.y;
				let t = new O();
				fa.ray.intersectPlane(pa, t) && V.placeLine(ga, t);
			}
			ga = null;
		} else if (da.x = e.clientX / window.innerWidth * 2 - 1, da.y = -(e.clientY / window.innerHeight) * 2 + 1, fa.setFromCamera(da, G.activeCamera), pa.constant = -Z.root.position.y, fa.ray.intersectPlane(pa, ma)) {
			if (V?.click(ma, W)) return;
			let e = Y.beginHarvestAt(ma.x, ma.z, Z.root.position.x, Z.root.position.z, Z.root.position.y), t = e ? new O(e.x, e.y, e.z) : ma, n = t.clone().sub(Z.root.position).setY(0).normalize();
			Z.beginAction(t), e ? W.swing(e.x, e.y, e.z, n) : W.swing(Z.root.position.x + n.x * 1.3, Z.root.position.y, Z.root.position.z + n.z * 1.3, n);
		}
	}
});
var Q = /* @__PURE__ */ new Set(), _a = new Xn(), va = !1, ya = !1;
window.addEventListener("keydown", (e) => {
	if (V?.storyInput(e)) {
		Q.clear(), ya = !1;
		return;
	}
	if (e.code === "Escape" && V && !e.repeat) {
		V.togglePause(), Q.clear(), ya = !1;
		return;
	}
	if (document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLSelectElement || document.activeElement instanceof HTMLTextAreaElement || document.activeElement?.getAttribute("contenteditable") === "true") return;
	let t = e.code;
	t === "KeyK" && V && !e.repeat ? (V.toggleJournal(), Q.clear(), ya = !1) : t === "KeyM" && V && !e.repeat ? (V.toggleMap(), Q.clear(), ya = !1) : t === "KeyI" && V && !e.repeat ? (V.toggleInventory(), Q.clear(), ya = !1) : V?.paused || (t === "KeyX" && !e.repeat && V && !V.paused && (va = !0), (t === "Space" || t.startsWith("Arrow")) && e.preventDefault(), V && !e.repeat && (t === "KeyC" && V.toggleInventory(), t === "KeyB" && V.toggleBuild(), t === "KeyH" && V.heal(), t === "KeyF" && !e.repeat && V.drinkAtWater(), /^Digit[1-9]$/.test(t) && V.useSlot(Number(t.slice(-1))), t === "KeyG" && (V.interact(), W.reset()), t === "KeyR" && !e.repeat && V.pickup()), t === "Space" && !e.repeat && (ya = !0), t === "KeyQ" && !e.repeat && (V ? V.switchHand() : G.rotateStep(Math.PI * .25)), t === "KeyE" && !e.repeat && G.rotateStep(-Math.PI * .25), t === "KeyN" && !e.repeat && !z && Ii(), t === "KeyL" && !e.repeat && !z && (wi += Math.PI / 4), Q.add(t));
}), window.addEventListener("keyup", (e) => {
	Q.delete(e.code), V?.storyRelease(e);
}), window.addEventListener("blur", () => {
	Q.clear(), ya = !1, V && !V.paused && V.togglePause();
}), ui.addEventListener("change", () => {
	let e = we[ui.value];
	e && aa(e.id, e.defaultSeed);
}), mi.addEventListener("click", () => {
	let e = Math.floor(1e3 + Math.random() * 89999);
	aa(J.id, e);
}), document.getElementById("preview-origin")?.addEventListener("click", () => aa("video-grove", cn)), pi.addEventListener("change", () => {
	let e = Number.parseInt(pi.value, 10);
	Number.isInteger(e) && e > 0 && e <= 2147483647 && aa(J.id, e);
}), hi.addEventListener("click", () => {
	Z && Z.placeAt(2.4, 2.4, ea);
}), gi.addEventListener("click", () => {
	gi.textContent = G.toggleMode() === "isometric" ? "Cam: Isometric" : "Cam: Góc nhìn 3";
}), window.addEventListener("resize", () => {
	G.resize(), Oi();
});
var ba = z && Jr.get("debug") === "1" ? new qn(H, () => ({
	seed: ea.seed,
	position: Z?.root.position.toArray(),
	hour: B?.survival.hour,
	weather: B?.survival.weather,
	biome: Z ? ea.biomeLabelAt(Z.root.position.x, Z.root.position.z) : "",
	quality: P.quality,
	bloom: P.bloom,
	activeChunks: Y?.activeChunkCount,
	pendingChunks: Y?.pendingChunkCount
}), () => !!Y && Y.pendingChunkCount === 0) : null, xa = new t(), Sa = new t(), Ca = new O(), wa = new O(), Ta = 0, Ea = 0, Da = 0, Oa = 0, ka = 0, Aa = performance.now(), $ = {
	frames: 0,
	ms: 0,
	maxMs: 0,
	over33: 0,
	maxCpu: 0,
	maxRender: 0,
	waitSpikes: 0,
	regions: /* @__PURE__ */ new Set()
}, ja = document.createElement("output");
ja.id = "performance-trip", ja.hidden = Jr.get("debug") !== "1", document.querySelector("#adventure-menu .menu-card")?.append(ja);
var Ma = [], Na = 0, Pa = document.createElement("output");
if (Pa.id = "performance-readout", Pa.hidden = new URLSearchParams(location.search).get("debug") !== "1", document.querySelector("#adventure-menu .menu-card")?.append(Pa), Jr.get("debug") === "1") {
	let e = document.createElement("button");
	e.id = "reset-performance", e.textContent = "Đo lại hiệu năng", e.onclick = () => {
		Ma.length = 0, Na = 0, $.frames = $.ms = $.maxMs = $.over33 = $.maxCpu = $.maxRender = $.waitSpikes = 0, $.regions.clear(), ja.textContent = "", Pa.textContent = "Đang chờ lượt đo mới";
	}, document.querySelector("#adventure-menu .menu-card")?.append(e);
}
var Fa = 0, Ia = 0, La = 60, Ra = B?.indoors ?? !1;
function za(e) {
	requestAnimationFrame(za);
	let t = performance.now();
	if (H.info.reset(), Pa.hidden = Jr.get("debug") !== "1" && !P.showFps, document.hidden || V?.paused && Y?.pendingChunkCount === 0 && e - Ta < 100) {
		Aa = e;
		return;
	}
	Ta = e;
	let n = e - Aa;
	if (z && V?.hasStarted && !V.paused && !document.hidden && ($.frames++, $.ms += n, $.maxMs = Math.max($.maxMs, n), $.maxCpu = Math.max($.maxCpu, Da), $.maxRender = Math.max($.maxRender, Oa), n > 33 && ($.over33++, Da + Oa < 16 && $.waitSpikes++), Z && !V.indoors && $.regions.add(Math.floor(Z.root.position.x / 28) + "," + Math.floor(Z.root.position.z / 28)), Ma.push(n), Ma.length > 600 && Ma.shift(), ++Na % 60 == 0)) {
		ja.textContent = "Toàn lượt đo: " + $.frames + " khung · " + $.regions.size + " vùng đã đi qua · " + Math.round($.frames * 1e3 / $.ms) + " FPS TB · lớn nhất " + $.maxMs.toFixed(1) + " ms · " + $.over33 + " khung >33 ms · CPU max " + $.maxCpu.toFixed(1) + " ms · render max " + $.maxRender.toFixed(1) + " ms · " + $.waitSpikes + " khoảng chờ dài với công việc <16 ms";
		let e = [...Ma].sort((e, t) => e - t);
		Pa.textContent = "Khung hình thực: " + Math.round(1e3 * Ma.length / Ma.reduce((e, t) => e + t, 0)) + " FPS TB · trung vị " + Math.round(1e3 / (e[Math.floor(e.length * .5)] || 16.7)) + " FPS · p95 " + e[Math.floor(e.length * .95)].toFixed(1) + " ms · lớn nhất " + e.at(-1).toFixed(1) + " ms · " + Ma.length + " mẫu · CPU " + Da.toFixed(1) + " ms · render " + Oa.toFixed(1) + " ms · " + ka + " lệnh vẽ";
	}
	let r = Math.min(.05, n / 1e3), i = V ? V.simulationDelta(r) : r;
	Aa = e, Fa += r, Ia++, Fa >= .4 && (La = Math.round(Ia / Fa), Fa = 0, Ia = 0);
	let a = 0, o = 0;
	(Q.has("KeyW") || Q.has("ArrowUp")) && (o += 1), (Q.has("KeyS") || Q.has("ArrowDown")) && --o, (Q.has("KeyA") || Q.has("ArrowLeft")) && (a += 1), (Q.has("KeyD") || Q.has("ArrowRight")) && --a;
	let l = _a.sample(z ? navigator.getGamepads?.().find((e) => e?.connected) ?? null : null);
	a += l.x, o += l.z;
	for (let e of l.pressed) V?.inventoryPad(e) || (e === 9 && V?.togglePause(), e === 4 && V?.toggleInventory(), e === 5 && V?.toggleMap(), V?.paused || (e === 0 && (ya = !0), e === 1 && (va = !0), e === 2 && V?.interact(), e === 3 && V?.pickup(), e === 7 && V?.gamepadAction(W)));
	l.look && V && !V.paused && G.rotateStep(-l.look * i), xa.set(a, o), xa.lengthSq() > 1 && xa.normalize();
	let u = Q.has("ShiftLeft") || Q.has("ShiftRight") || l.sprint;
	if (Z && Y && X) {
		let t = V?.indoors ?? !1, n = V?.movementTerrain ?? ea;
		if (!t) {
			let e = Yn(G.isoZoom, innerWidth / innerHeight, G.pitch, P.quality === "low");
			z && (G.maxIsoZoom = e.maxZoom, G.isoZoom > e.maxZoom && (G.isoZoom = e.maxZoom, G.resize())), Y.viewRadius = z ? e.radius : Math.min(4, Math.max(2, Math.ceil(Math.max(G.isoZoom / Math.sin(G.pitch), G.isoZoom * innerWidth / innerHeight) * 1.15 / 28) + 1)), Y.update(Z.root.position.x, Z.root.position.z);
		}
		if (ta && V) {
			let e = t || Y.activeChunkCount >= 9, n = R("play-adventure"), r = R("new-adventure"), i = ti || !!ca(ri);
			n.disabled = oi || !e || !i && !sa, r.disabled = !e || i, e ? (ta = !1, B.dead || (n.textContent = oi ? "Bản lưu không đọc được" : i ? "Chơi tiếp" : sa ? "Bắt đầu thế giới mới" : "Chưa có bản lưu", r.textContent = i ? "Xóa ô để tạo mới" : "Chơi mới")) : B.dead || (n.textContent = "Đang vào khu rừng…", r.textContent = "Đang chuẩn bị…");
		}
		Y.root.visible = !t, X.group.visible = !t, Qi.visible = !t, Ui.visible = !t, t !== Ra && (W.reset(), G.impact.reset(), G.update(Z.root.position, 1, n), Ra = t);
		let a = [...t ? [] : Y.getActiveColliders(), ...V?.getColliders() ?? []];
		V?.steer(xa, G.yaw, i, W) && (ya = !0), va && B && !V?.paused && !Z.isSwimming && B.tryDodge(xa.lengthSq() > .01), va = !1, B && (Z.equippedWeapon = B.survival.weaponVisual, Z.movementFactor = B.survival.moveFactor * B.dodge.multiplier, Z.bodyArmor = !!B.survival.bodyItem, Z.armorVisual = Object.fromEntries(B.survival.armorItems.map((e) => [F[e.id].slot, e.id]))), i > 0 && Z.update(i, xa, G.yaw, u && (!B || B.survival.canSprint), ya && !V?.paused, n, a, B?.chapter.inFloatingGrove(Z.root.position.x, Z.root.position.z) ? 1.5 : 1), ya = !1;
		let o = Z.root.position.x, l = Z.root.position.z, d = e * .001;
		te(d), S(o, l), wt(d), Xe(J.terrain.waterLevel, !t), W.trackPlayer(Z.root.position, Z.grounded || Z.isSwimming, Z.isWading, J.terrain.waterLevel), Qi.position.set(o, J.terrain.waterLevel + Math.sin(d * 1.4) * .03, l);
		let p = J.atmosphere.sunPosition, m = B?.survival.sunlight ?? 1, h = B ? (B.survival.hour - 6) / 24 * Math.PI * 2 : G.yaw + Math.PI + wi - Math.PI / 3, _ = Math.hypot(p[0], p[2]);
		q.position.set(o + (B ? Math.cos(h) : Math.sin(h)) * _, Z.root.position.y + (B ? Math.max(.08, m) * _ : p[1]), l + (B ? Math.sin(h) : Math.cos(h)) * _), q.target.position.copy(Z.root.position), q.target.updateMatrixWorld(), X.crystalMesh.position.y = 1.65 + Math.sin(d * 2.2) * .14, X.crystalMesh.rotation.y = d * .9, X.crystalCapMesh.position.y = 3.2 + Math.sin(d * 2.2 + .8) * .1, X.crystalCapMesh.rotation.y = -d * .35, X.crystalLight.intensity = 4 + Math.sin(d * 3.5) * .6, X.crystalGlow.position.y = X.crystalMesh.position.y, X.crystalGlow.material.opacity = .4 + Math.sin(d * 2.2) * .08 + K * .2, K = C.damp(K, B ? 1 - C.smoothstep(m, -.15, .22) : ji === 0 ? 0 : 1, B ? .6 : 3, i), Mi = C.damp(Mi, B && B.survival.weather !== "clear" ? 1 : 0, .25, i), Ni = C.damp(Ni, +!!["rain", "snow"].includes(B?.survival.weather ?? ""), .4, i), B && (Ai.root.visible = Ni > .01, Ai.root.material.opacity = .32 * Ni);
		let v = J.atmosphere;
		if (q.intensity = C.lerp(v.sunIntensity, .12, K) * (1 - Mi * .55), t && (q.intensity = 0), q.color.set(v.sunColor).lerp(Fi.set("#ffc18a"), B ? Math.max(0, 1 - Math.abs(m) * 3) * (1 - K) : 0), Li.intensity = C.lerp(v.hemiIntensity, .16, K), t && (Li.intensity = 1.1), Li.color.set(v.hemiSky).lerp(Fi.set("#617dac"), K), Hi.color.setRGB(1, 1, 1).lerp(Fi.set("#172432"), K), Hi.color.multiplyScalar(1 - Mi * .22), Fi.set(v.fogColor).lerp(Pi, K), t && Fi.set("#0c1113"), U.background.copy(Fi), U.fog.color.copy(Fi), X.crystalLight.intensity *= 1 + K * 2, bt.value += i, pt.value = t || P.quality === "low" ? 0 : Mi, s.value = B?.survival.weather === "rain" ? 1.8 : B?.survival.weather === "snow" ? 1.3 : .8, Ai.snow = B?.survival.weather === "snow", Ai.root.material.color.set(Ai.snow ? "#f2f5ff" : "#a1c4dc"), Ai.update(i, Z.root.position), t && (Ai.root.visible = !1), B) {
			let e = $n(B.survival.hour);
			qi("#" + e.top.getHexString(), "#" + e.bottom.getHexString()), q.color.copy(e.sun), q.intensity = t ? 0 : e.sunI * (1 - Mi * .45), Li.intensity = V?.cave.active ? .28 + P.caveBrightness * .7 : t ? 1.1 : e.hemiI * 1.18, Fi.copy(t ? new D("#0c1113") : e.fog), U.background.copy(Fi), U.fog.color.copy(Fi);
			let n = U.fog;
			n.near = t ? 120 : 60 + (Y.viewRadius - .8) * 14, n.far = t ? 260 : 60 + Y.viewRadius * 21, !t && B.survival.weather === "fog" && (n.near = Math.min(50, n.near), n.far = Math.min(85, n.far)), Wi.material.opacity = K * .8, Gi.visible = K > .5, Gi.position.set(-Math.cos(h) * 170, 90, -Math.sin(h) * 170), Gi.lookAt(0, 0, 0), Ki.update(i, Z.root.position, K, t, B.structures);
		}
		G.update(Z.root.position, r, n), Ri.position.copy(q.position), Ri.target.position.copy(Z.root.position), Ri.target.updateMatrixWorld(), Ri.intensity = C.lerp(1.35, .06, K), t && (Ri.intensity = 1.2), Z.faceCamera(G.activeCamera), c(G.activeCamera, Z.root.position, H.getDrawingBufferSize(Sa)), Y.faceCamera(G.activeCamera);
		for (let e of Y.updateActions(t ? 0 : i, (e) => {
			if (!B) return !0;
			let t = B.harvestHit(e.id, e.kind, e);
			return ra(t.text), t.completed || (W.impact(e.x, e.y, e.z, e.kind), G.impact.trigger(.06), Z.pauseOnImpact(), ia()), t.completed;
		})) W.impact(e.x, e.y, e.z, e.kind), G.impact.trigger(e.kind === "boulder" || e.kind === "ruin_pillar" ? .1 : .065), Z.pauseOnImpact(), B || ra(e.rewardText), ia();
		if (V?.update(i, Z, G.activeCamera, W, G, V.paused ? 0 : r), B?.regrown.length) {
			for (let e of B.regrown.splice(0)) Y.regrow(e.id, e.x, e.z), B.removed.delete(e.id);
			ia();
		}
		wa.copy(X.group.position), wa.y += X.crystalMesh.position.y, W.update(V?.paused ? 0 : r, G.activeCamera, wa), g(Y.root, Ci), g(Z.root, Ci), V && g(V.root, Ci), V && g(V.interior.root, Ci), Ca.copy(Ri.position).sub(Ri.target.position).normalize();
		let y = C.lerp(.26, 0, K);
		if (Y.updateSpriteShadows(Ca, y), Z.updateSpriteShadow(Ca, y), f(null), fa.setFromCamera(da, G.activeCamera), pa.constant = -Z.root.position.y, fa.ray.intersectPlane(pa, ma)) {
			V?.paused || f(V?.hoverAt(ma) ?? (t ? null : Y.hoverAt(ma.x, ma.z)));
			let { gx: e, gz: r } = n.worldToGrid(ma.x, ma.z), i = J.terrain.tileSize, a = (e + .5) * i, o = (r + .5) * i, s = n.heightAt(a, o);
			Ji.position.set(a, s + .03, o), V && (Ji.visible = !V.paused, Ji.material.color.set(V.building ? V.session.canBuild(Ji.position, Z.root.position, V.world, V.buildKind) ? "#a6ef89" : "#f17c61" : "#ffffff"), Ji.scale.setScalar(V.building ? 2 : 1));
		}
		let ee = Z.root.position;
		document.documentElement.style.setProperty("--health-vignette", String(B ? Math.max(0, (40 - B.hp) / 70) : 0));
		let b = ea.biomeLabelAt(ee.x, ee.z), x = Y.generator.distribution.labelAt(ee.x, ee.z), ne = Z.grounded ? Z.isSwimming ? "Bơi" : Z.isWading ? "Lội nước" : Z.speed > .4 ? Z.isSprinting ? "Chạy nhanh" : "Đi bộ" : "Đứng yên" : "Nhảy";
		Ti.textContent = `FPS: ${La} · Chunks: ${Y.activeChunkCount}${Y.pendingChunkCount ? ` (+${Y.pendingChunkCount} đang tải)` : ""} · ${b} / ${x} · ${ne} · (${ee.x.toFixed(1)}, ${ee.y.toFixed(1)}, ${ee.z.toFixed(1)})`;
	}
	let d = G.activeCamera;
	Ea += r, Ea >= .15 && (H.shadowMap.needsUpdate = !0, Ea = 0);
	let p = performance.now();
	Da = p - t, ki.enabled = P.bloom && P.quality !== "low", ki.begin(H);
	let m = U.background, h = d.layers.mask;
	d.layers.set(0), H.autoClear = !0, H.render(U, d), d.layers.set(1), H.autoClear = !1, U.background = null, H.render(U, d), U.background = m, d.layers.mask = h, ki.present(H), Oa = performance.now() - p, ka = H.info.render.calls, ba?.afterRender();
}
requestAnimationFrame(za);
