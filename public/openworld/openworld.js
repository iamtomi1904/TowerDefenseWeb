import { At as e, Ct as t, Ei as n, Er as r, Et as i, G as a, Gt as o, Hr as s, I as c, It as l, K as u, Kt as d, L as f, Mi as p, Mt as m, Or as h, Qt as g, Rt as _, Ti as v, Tr as y, U as b, Ur as x, Vt as S, W as ee, Wt as te, X as C, Z as w, _ as ne, _i as re, _n as T, _r as E, a as ie, an as ae, at as oe, bi as se, bn as ce, ci as D, d as le, di as ue, dt as de, en as O, et as fe, f as pe, fi as me, fn as he, fr as ge, gn as _e, h as ve, hn as ye, ht as be, i as xe, ki as Se, l as Ce, ln as k, lt as we, m as Te, mi as Ee, mn as De, n as Oe, nn as A, nt as ke, on as Ae, p as je, q as Me, s as Ne, sr as Pe, st as Fe, tn as j, tt as Ie, u as Le, ui as Re, v as ze, vn as Be, w as Ve, wr as He, xi as Ue, xn as We, y as Ge, yn as Ke, yr as qe, zt as Je } from "./difficulty-b8HDDZ8_.js";
import { n as Ye, t as Xe } from "./cave-sites-CPkSIXxz.js";
import { $ as Ze, A as Qe, At as $e, B as et, Bt as tt, C as nt, Ct as rt, D as it, Dt as at, E as ot, Et as st, F as ct, Ft as lt, G as ut, Gt as dt, H as ft, Ht as pt, I as mt, It as M, J as ht, Jt as gt, K as _t, Kt as vt, L as yt, Lt as bt, M as xt, Mt as St, N as Ct, Nt as wt, Ot as Tt, P as Et, Pt as Dt, Q as Ot, Qt as kt, R as At, Rt as jt, S as Mt, St as Nt, T as Pt, Tt as Ft, U as It, V as Lt, Vt as Rt, W as zt, Wt as Bt, X as Vt, Xt as N, Y as Ht, Yt as Ut, Z as Wt, Zt as Gt, _ as Kt, _t as qt, a as Jt, at as Yt, b as Xt, bt as Zt, c as Qt, ct as $t, d as en, dt as tn, et as nn, f as rn, ft as an, g as on, gt as sn, h as cn, ht as ln, i as un, it as dn, j as fn, jt as pn, k as mn, kt as hn, l as gn, lt as _n, m as vn, mt as yn, n as bn, nt as xn, o as Sn, ot as Cn, p as wn, pt as P, q as Tn, qt as En, r as Dn, rt as On, s as kn, st as An, t as jn, tt as Mn, u as Nn, ut as Pn, v as Fn, vt as In, w as Ln, wt as Rn, x as zn, xt as Bn, y as Vn, yt as Hn, z as Un, zt as Wn } from "./chunks-nb_8OExw.js";
var Gn = new class {
	state = "idle";
	label = "";
	metadata = {};
	warmMs = 0;
	recordedMs = 0;
	samples = [];
	skipNext = !0;
	start(e, t = {}) {
		this.label = e, this.metadata = structuredClone(t), this.warmMs = this.recordedMs = 0, this.samples = [], this.skipNext = !0, this.state = "warming";
	}
	suspend() {
		this.skipNext = !0;
	}
	frame(e) {
		this.state === "idle" || this.state === "complete" || !Object.values(e).every(Number.isFinite) || e.ms <= 0 || (this.skipNext ? this.skipNext = !1 : this.state === "warming" ? (this.warmMs += e.ms, this.warmMs >= 3e4 && (this.state = "recording")) : (this.recordedMs += e.ms, this.samples.push({ ...e }), (this.recordedMs >= 6e4 || this.samples.length >= 3e4) && (this.state = "complete")));
	}
	get status() {
		return this.state === "idle" ? "Chưa bắt đầu đo" : this.state === "warming" ? `Làm nóng ${Math.min(30, Math.floor(this.warmMs / 1e3))}/30 giây` : this.state === "recording" ? `Đang đo ${Math.min(60, Math.floor(this.recordedMs / 1e3))}/60 giây` : "Đã ghi phép đo · Tải báo cáo lỗi để lưu JSON";
	}
	snapshot() {
		let e = this.samples.map((e) => e.ms).sort((e, t) => e - t), t = e.length, n = (e) => e.reduce((e, t) => e + t, 0) / e.length, r = (n) => e[Math.min(t - 1, Math.ceil(t * n) - 1)];
		return {
			version: 1,
			state: this.state,
			label: this.label,
			metadata: structuredClone(this.metadata),
			warmupMs: this.warmMs,
			recordedMs: this.recordedMs,
			samples: t,
			sufficient: this.state === "complete" && this.recordedMs >= 6e4,
			metrics: t ? {
				meanFps: 1e3 * t / this.recordedMs,
				medianFps: 1e3 / r(.5),
				onePercentLowFps: 1e3 / n(e.slice(-Math.max(1, Math.ceil(t * .01)))),
				p95FrameMs: r(.95),
				p99FrameMs: r(.99),
				maxFrameMs: e[t - 1],
				cpuMeanMs: n(this.samples.map((e) => e.cpu)),
				renderMeanMs: n(this.samples.map((e) => e.render)),
				maxDrawCalls: Math.max(...this.samples.map((e) => e.calls)),
				maxGeometries: Math.max(...this.samples.map((e) => e.geometries)),
				maxTextures: Math.max(...this.samples.map((e) => e.textures))
			} : null,
			method: "30 seconds active warmup, then at least 60 seconds of real active rendered frame intervals. Pause/background excluded. First frame after a break discarded. 1% low = inverse mean of slowest 1% frame times. No baseline comparison or pass inferred.",
			frameSamples: this.samples.map((e) => ({ ...e }))
		};
	}
}();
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
			released: [],
			held: [],
			connected: !1,
			look: 0
		};
		let t = e.axes[0] ?? 0, n = e.axes[1] ?? 0, r = Math.hypot(t, n), i = r > .18 ? Math.min(1, (r - .18) / .82) / r : 0, a = /* @__PURE__ */ new Set();
		e.buttons.forEach((e, t) => {
			e.pressed && a.add(t);
		});
		let o = [...a].filter((e) => !this.previous.has(e)), s = [...this.previous].filter((e) => !a.has(e));
		return this.previous = a, {
			x: i ? -t * i : 0,
			z: i ? -n * i : 0,
			sprint: a.has(10),
			pressed: o,
			released: s,
			held: [...a],
			connected: !0,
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
	let r = Qn[n - 1] ?? Qn[0], i = Qn[n % Qn.length], a = (t - r.h) / ((n === Qn.length ? 24 : i.h) - r.h), o = (e) => new we(r[e]).lerp(new we(i[e]), a);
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
	root = new l();
	time = 0;
	positions = /* @__PURE__ */ new Float32Array(144);
	motes;
	lights = [];
	constructor() {
		let e = new ke();
		e.setAttribute("position", new Ie(this.positions, 3)), this.motes = new Ke(e, new ce({
			color: "#f2e5a4",
			size: .09,
			transparent: !0,
			opacity: .3,
			depthWrite: !1
		})), this.motes.layers.set(1), this.motes.frustumCulled = !1, this.root.add(this.motes);
		for (let e = 0; e < 4; e++) {
			let e = new Be("#ffb15c", 0, 14, 2);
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
	let t = p(291107), n = [];
	for (let e = 0; e < 400; e++) {
		let e = t() * Math.PI * 2, r = .15 + t() * .85, i = 245 * Math.sqrt(1 - r * r);
		n.push(Math.cos(e) * i, r * 245, Math.sin(e) * i);
	}
	let r = new ke();
	return r.setAttribute("position", new e(n, 3)), new Ke(r, new ce({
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
	let n = new oe(e);
	return n.magFilter = n.minFilter = k, n.colorSpace = E, new j(new T(9, 9), new A({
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
	lead = new x();
	targetPos = new x();
	desiredCamPos = new x();
	impact = new pn();
	shakeOffset = new x();
	shakenCamera = null;
	reflectionTime = 0;
	reflectionBlend = 0;
	inspectReflection() {
		this.reflectionTime = 2;
	}
	constructor(e) {
		let t = window.innerWidth / window.innerHeight;
		this.isoCamera = new De(-this.isoZoom * t, this.isoZoom * t, this.isoZoom, -this.isoZoom, .1, 300), this.perspCamera = new ye(56, t, .2, 420), e.addEventListener("pointerdown", (e) => {
			(e.button === 0 || e.button === 2) && (this.isDragging = !0, this.lastX = e.clientX, this.lastY = e.clientY);
		}), window.addEventListener("pointerup", () => {
			this.isDragging = !1;
		}), window.addEventListener("pointermove", (e) => {
			if (!this.isDragging) return;
			let t = e.clientX - this.lastX, n = e.clientY - this.lastY;
			this.lastX = e.clientX, this.lastY = e.clientY, this.yaw -= t * .0065, this.yawTarget = this.yaw, this.pitch = this.mode === "third-person" ? g.clamp(this.pitch + n * .0055, .14, 1.25) : Math.PI / 6;
		}), e.addEventListener("wheel", (e) => {
			e.preventDefault(), this.mode === "isometric" ? (this.isoZoom = g.clamp(this.isoZoom + e.deltaY * .012, 7.5, this.maxIsoZoom), this.resize()) : this.perspDistance = g.clamp(this.perspDistance + e.deltaY * .01, 5.5, 28);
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
		this.yaw = g.damp(this.yaw, this.yawTarget, 12, t), this.shakenCamera && this.shakenCamera.position.sub(this.shakeOffset);
		let r = this.previousFocus ? e.clone().sub(this.previousFocus) : new x();
		r.length() > 5 ? r.set(0, 0, 0) : r.multiplyScalar(.18 / Math.max(.001, t)).clampLength(0, 1.6), r.y = 0, this.lead.lerp(r, Math.min(1, t * 5)), this.previousFocus = e.clone();
		let i = new x(e.x, e.y + 1.2, e.z).add(this.lead);
		this.targetPos.lerp(i, Math.min(1, t * 11)), this.reflectionTime = Math.max(0, this.reflectionTime - t), this.reflectionBlend = g.damp(this.reflectionBlend, +(this.reflectionTime > 0), 7, t);
		let a = g.lerp(this.pitch, Math.max(this.pitch, 1.05), this.reflectionBlend), o = this.mode === "isometric" ? 60 : this.perspDistance, s = Math.cos(a) * o, c = Math.sin(a) * o, l = this.targetPos.x - Math.sin(this.yaw) * s, u = this.targetPos.z - Math.cos(this.yaw) * s, d = this.targetPos.y + c;
		if (this.mode === "third-person") {
			let e = n.heightAt(l, u) + .9;
			d < e && (d = e);
		}
		this.desiredCamPos.set(l, d, u);
		let f = this.activeCamera;
		f.position.lerp(this.desiredCamPos, Math.min(1, t * 14)), f.lookAt(this.targetPos);
		let p = this.impact.advance(t);
		this.shakeOffset.set(p.x * N.shake, p.y * N.shake, 0).applyQuaternion(f.quaternion), f.position.add(this.shakeOffset), f.updateMatrixWorld(), this.shakenCamera = f;
	}
}, ir = class {
	root;
	snow = !1;
	positions = /* @__PURE__ */ new Float32Array(2520);
	rng = p(4831);
	constructor() {
		for (let e = 0; e < this.positions.length; e += 6) this.positions[e] = (this.rng() - .5) * 60, this.positions[e + 1] = this.rng() * 24 - 4, this.positions[e + 2] = (this.rng() - .5) * 60, this.endPoint(e);
		let e = new ke();
		e.setAttribute("position", new Ie(this.positions, 3)), this.root = new d(e, new o({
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
	root = new l();
	particles = [];
	slashes = [];
	rng = p(93471);
	mesh = new S(new T(1, 1), new A({
		transparent: !0,
		opacity: .9,
		depthWrite: !1,
		side: 2,
		forceSinglePass: !0
	}), 512);
	dummy = new he();
	lastStep = new x();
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
		this.slashTexture = new oe(e), this.slashTexture.magFilter = this.slashTexture.minFilter = k, this.slashTexture.colorSpace = E;
	}
	reset() {
		this.particles.length = 0, this.mesh.count = 0, this.stepReady = !1, this.wasGrounded = !0;
		for (let e of this.slashes) this.root.remove(e.mesh), e.mesh.geometry.dispose(), e.mesh.material.dispose();
		this.slashes.length = 0;
	}
	emit(e, t, n, r, i, a, o, s, c, l = 5) {
		this.particles.length >= 512 || this.particles.push({
			position: new x(e, t, n),
			velocity: new x(a, o, s),
			color: new we(r),
			life: c,
			total: c,
			size: i,
			gravity: l
		});
	}
	swing(e, t, n, r = new x(1, 0, 0)) {
		let i = new j(new T(2.3, 2.3), new A({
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
function dr() {
	let e = document.createElement("canvas");
	e.width = e.height = 64;
	let t = e.getContext("2d");
	if (!t) return "";
	t.fillStyle = "#523b26", t.fillRect(0, 0, 64, 4), t.fillRect(0, 60, 64, 4), t.fillRect(0, 0, 4, 64), t.fillRect(60, 0, 4, 64);
	for (let [e, n] of [
		[0, 0],
		[64, 0],
		[0, 64],
		[64, 64]
	]) {
		t.save(), t.translate(e, n), t.scale(e ? -1 : 1, n ? -1 : 1), t.fillStyle = "#8a6a40";
		for (let [e, n, r, i] of [
			[
				3,
				3,
				16,
				2
			],
			[
				3,
				3,
				2,
				16
			],
			[
				5,
				5,
				4,
				4
			],
			[
				8,
				8,
				4,
				3
			],
			[
				11,
				10,
				4,
				3
			],
			[
				14,
				12,
				5,
				2
			],
			[
				9,
				11,
				3,
				6
			],
			[
				11,
				16,
				3,
				4
			],
			[
				13,
				7,
				2,
				4
			],
			[
				16,
				5,
				2,
				3
			],
			[
				5,
				14,
				4,
				2
			]
		]) t.fillRect(e, n, r, i);
		t.fillStyle = "#c6a574";
		for (let [e, n] of [
			[4, 4],
			[8, 7],
			[12, 10],
			[16, 12],
			[11, 16]
		]) t.fillRect(e, n, 2, 2);
		t.restore();
	}
	return "url(" + e.toDataURL() + ")";
}
var fr = class {
	game;
	root = new l();
	terrain;
	cards = [];
	textures = [];
	geometries = [];
	materials = [];
	hud = document.createElement("div");
	veil = document.createElement("div");
	constructor(e, t) {
		this.game = t, this.terrain = new ze({
			...e.preset,
			forestLandscape: !1,
			chapterOne: !1,
			waterLevel: -100
		}, e.seed), this.terrain.heightAt = (e, t) => ur(e, t) ? 0 : 20;
		let n = new fe(1.97, .4, 1.97), r = new ae({ color: "#b68c62" }), i = [];
		for (let e = -18; e <= 18; e += 2) for (let t = -26; t <= 16; t += 2) ur(e, t) && i.push({
			x: e,
			z: t
		});
		let a = new S(n, r, i.length), o = new O();
		i.forEach((e, t) => a.setMatrixAt(t, o.makeTranslation(e.x, -.2, e.z))), this.root.add(a), this.geometries.push(n), this.materials.push(r);
		for (let e of lr) {
			let t = $e[e.art];
			if (!t) continue;
			let n = (e, t = !1) => {
				let n = new h().load(e);
				return n.colorSpace = t ? "" : E, n.magFilter = n.minFilter = k, n.generateMipmaps = !1, this.textures.push(n), n;
			}, r = new T(5, 5);
			r.translate(0, 5 * (t.foot - .5), 0);
			let i = f(n(t.world), n(t.world.replace(".png", "-normal.png"), !0));
			i.color.set("#e3bc85");
			let a = new j(r, i);
			a.layers.set(1), a.position.set(e.x, 0, e.z), this.root.add(a), this.cards.push(a), this.geometries.push(r), this.materials.push(i);
		}
		let s = new Be("#ffdb99", 12, 70, 1);
		s.position.set(0, 8, -5), s.layers.enable(1), this.root.add(s), this.hud.className = "chapter-memory-hud", this.hud.hidden = !0, this.veil.className = "chapter-memory-veil", this.veil.hidden = !0, this.veil.setAttribute("aria-hidden", "true"), this.veil.style.borderImageSource = dr(), document.body.append(this.hud, this.veil);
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
function pr(e, t, n) {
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
		for (let t of dn) e.tutorial.mark(t.id);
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
			for (let t of Wt) for (let n of t) e.chapter.puzzles.bell(n);
			e.chapter.progressStory();
		}
		if ([
			"roots",
			"memory",
			"seed"
		].includes(n)) {
			for (let t of Ze) e.chapter.puzzles.menhir(t);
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
		let r = Re(e.worldGeneration);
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
				z: -260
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
var mr = {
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
		4.4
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
}, hr = class {
	root = new l();
	materials = /* @__PURE__ */ new Map();
	bursts = [];
	castMaterials = /* @__PURE__ */ new Map();
	castGeometry = new T(3.2, 3.2);
	castCircles = [];
	runeTextures = /* @__PURE__ */ new Map();
	castRunes = [];
	orb = this.card("light-orb");
	shield = this.card("leaf-shield");
	lamp = new Be("#92e7e1", 9, 14, 1.5);
	bridge = new l();
	branchGeometry = new be(.15, .22, 1, 5);
	branchMaterial = new ae({ color: "#918069" });
	bridgeKey = "";
	time = 0;
	orbSpawn = 1;
	cameraRight = new x();
	constructor() {
		this.lamp.layers.enable(1), this.orb.visible = this.shield.visible = this.lamp.visible = !1, this.root.add(this.lamp, this.bridge);
	}
	card(e) {
		let t = this.materials.get(e);
		if (!t) {
			let n = new h().load("/openworld-art/v39/spell-" + e + ".png");
			n.colorSpace = E, n.magFilter = n.minFilter = k, n.generateMipmaps = !1, t = new A({
				map: n,
				transparent: !0,
				depthWrite: !1
			}), this.materials.set(e, t);
		}
		let [, n, r] = mr[e], i = new j(new T(n, r), t);
		return this.root.add(i), i;
	}
	frame(e, t, n) {
		if (e.userData.frame === n) return;
		let r = e.geometry.attributes.uv, i = mr[t][0];
		for (let e = 0; e < 4; e++) r.setX(e, (n + e % 2) / i);
		r.needsUpdate = !0, e.userData.frame = n;
	}
	burst(e, t, n, r, i = !1) {
		let a = this.card(e);
		e === "root-eruption" && a.geometry.translate(0, (59.5 / 64 - .5) * mr[e][2], 0), a.position.set(t.x, t.y + n, t.z), this.bursts.push({
			id: e,
			mesh: a,
			elapsed: 0,
			duration: r,
			reverse: i
		});
	}
	castCircle(e, t) {
		let n = this.castMaterials.get(e);
		if (!n) {
			let t = document.createElement("canvas");
			t.width = 128, t.height = 64;
			let r = t.getContext("2d");
			if (!r) return;
			r.translate(64, 32), r.scale(1, .5), r.textAlign = "center", r.textBaseline = "middle", r.strokeStyle = P[e].color;
			for (let [e, t] of [
				[55, 2],
				[39, 2],
				[34, 1]
			]) r.lineWidth = t, r.beginPath(), r.arc(0, 0, e, 0, 2 * Math.PI), r.stroke();
			r.fillStyle = "#e8ffff", r.font = "bold 12px sans-serif", Object.values(P).forEach(({ glyph: e }, t) => {
				let n = t * Math.PI / 4;
				r.fillText(e, 47 * Math.cos(n), 47 * Math.sin(n));
			}), r.font = "bold 28px sans-serif", r.fillStyle = P[e].color, r.fillText(P[e].glyph, 0, 0);
			let i = new oe(t);
			i.colorSpace = E, i.minFilter = i.magFilter = k, i.generateMipmaps = !1, n = new A({
				map: i,
				transparent: !0,
				depthWrite: !1,
				blending: 2
			}), this.castMaterials.set(e, n);
		}
		let r = new j(this.castGeometry, n.clone());
		r.rotation.x = -Math.PI / 2, r.position.set(t.x, t.y + .085, t.z), this.root.add(r), this.castCircles.push({
			mesh: r,
			elapsed: 0
		});
	}
	showCastRunes(e, t, n) {
		e.forEach((i, a) => {
			let o = this.runeTextures.get(i);
			if (!o) {
				let e = document.createElement("canvas");
				e.width = e.height = 48;
				let t = e.getContext("2d");
				if (!t) return;
				t.font = "bold 32px sans-serif", t.textAlign = "center", t.textBaseline = "middle", t.strokeStyle = "#173232", t.lineWidth = 4, t.strokeText(P[i].glyph, 24, 24), t.fillStyle = P[i].color, t.fillText(P[i].glyph, 24, 24), o = new oe(e), o.colorSpace = E, o.minFilter = o.magFilter = k, o.generateMipmaps = !1, this.runeTextures.set(i, o);
			}
			let s = new y(new r({
				map: o,
				transparent: !0,
				depthWrite: !1
			}));
			s.scale.setScalar(.85), this.root.add(s), this.castRunes.push({
				sprite: s,
				origin: new x(t.x, t.y, t.z),
				side: a - (e.length - 1) / 2,
				elapsed: 0,
				light: n
			});
		});
	}
	arrival(e) {
		this.burst("gate", e, 1.9, 1, !0);
	}
	departure(e) {
		this.burst("gate", e, 1.9, 1);
	}
	update(e, t, n, r) {
		this.time += r;
		let i = e.chapter.spellEvents.splice(0);
		i.some((e) => e.id === "light") && (this.orbSpawn = 0), this.orbSpawn = Math.min(1, this.orbSpawn + r / .6);
		let a = g.smoothstep(this.orbSpawn, .25, 1);
		this.orb.visible = this.lamp.visible = e.magic.hasBuff("light"), this.orb.scale.setScalar(.08 + .92 * a), this.lamp.intensity = 9 * a, this.orb.position.set(t.x + .65, t.y + 1.9 + Math.sin(this.time * 3) * .12, t.z), this.lamp.position.copy(this.orb.position), this.shield.visible && !e.magic.hasBuff("shield") && this.burst("shield-break", t, .85, .35), this.shield.visible = e.magic.hasBuff("shield"), this.shield.position.set(t.x, t.y + .85, t.z), n.getWorldQuaternion(this.orb.quaternion), n.getWorldQuaternion(this.shield.quaternion), this.frame(this.orb, "light-orb", this.orbSpawn < 1 ? Math.floor(this.orbSpawn * 6) : Math.floor(this.time * 8) % 6), this.frame(this.shield, "leaf-shield", Math.floor(this.time * 10) % 8);
		for (let e of i) {
			let n = yn[e.id].runes;
			this.showCastRunes(n, e.from, e.id === "light"), this.castCircle(n[0], e.from), e.id === "gate" ? this.arrival(t) : (e.id === "grow" && this.burst("grow-burst", e.target, 1, .8), e.id === "bind" && this.burst("root-bind", e.target, 1.15, 2), e.id === "sight" && (this.burst("reveal-pulse", e.from, .25, .9), this.burst("eye-glyph", e.from, 2.3, .8)));
		}
		for (let e = this.castCircles.length - 1; e >= 0; e--) {
			let t = this.castCircles[e];
			t.elapsed += r;
			let n = Math.floor(t.elapsed * 12);
			n >= 8 ? (t.mesh.removeFromParent(), t.mesh.material.dispose(), this.castCircles.splice(e, 1)) : (t.mesh.scale.setScalar([
				.08,
				.45,
				.72,
				.92,
				1,
				1,
				1,
				1
			][n]), t.mesh.rotation.z = Math.max(0, n - 4) * Math.PI / 12, t.mesh.material.opacity = [
				.36,
				.48,
				.66,
				.76,
				.93,
				.96,
				1,
				.5
			][n]);
		}
		this.castRunes.length && this.cameraRight.setFromMatrixColumn(n.matrixWorld, 0).normalize();
		for (let e = this.castRunes.length - 1; e >= 0; e--) {
			let t = this.castRunes[e];
			t.elapsed += r;
			let n = t.elapsed / .85;
			if (n >= 1) {
				t.sprite.removeFromParent(), t.sprite.material.dispose(), this.castRunes.splice(e, 1);
				continue;
			}
			let i = t.light ? g.smoothstep(n, .22, .73) : 0;
			t.sprite.position.copy(t.origin).addScaledVector(this.cameraRight, t.side * (.7 + n * .55) * (1 - i)), t.sprite.position.y += 1.7 + n * 1.4 * (1 - i), t.light && t.sprite.position.lerp(this.orb.position, i), t.sprite.material.opacity = 1 - g.smoothstep(n, .45, t.light ? .74 : 1);
		}
		for (let { id: t, at: n } of e.chapter.effects.splice(0)) t === "bolt-impact" ? this.burst(t, n, 0, .45) : t === "root-eruption" ? this.burst(t, n, .035, 8 / 14) : t === "purify" ? this.burst(t, n, 1.25, 1) : t === "pillar-light" ? this.burst("puzzle-success", n, 1.12, 1) : this.burst(t, n, 1, t === "puzzle-success" ? 1 : .65);
		for (let e = this.bursts.length - 1; e >= 0; e--) {
			let t = this.bursts[e];
			if (t.elapsed += r, t.elapsed >= t.duration) {
				t.mesh.removeFromParent(), t.mesh.geometry.dispose(), this.bursts.splice(e, 1);
				continue;
			}
			let i = mr[t.id][0], a = Math.floor(t.elapsed / t.duration * i);
			this.frame(t.mesh, t.id, t.reverse ? i - 1 - a : a), n.getWorldQuaternion(t.mesh.quaternion);
		}
		let o = e.chapter.bridge, s = o ? [
			o.from.x,
			o.from.z,
			o.to.x,
			o.to.z
		].join(":") : "";
		if (s !== this.bridgeKey && (this.bridgeKey = s, this.bridge.clear(), o)) {
			let e = o.to.x - o.from.x, t = o.to.z - o.from.z;
			for (let n = 0; n < 12; n++) {
				let r = new j(this.branchGeometry, this.branchMaterial);
				r.position.set(o.from.x + e * n / 11, Math.max(o.from.y, o.to.y) + .05, o.from.z + t * n / 11), r.rotation.z = Math.PI / 2, r.rotation.y = Math.atan2(e, t) + Math.PI / 2, r.scale.y = 2.2, this.bridge.add(r);
			}
		}
	}
	dispose() {
		this.castGeometry.dispose();
		for (let { mesh: e } of this.castCircles) e.material.dispose();
		for (let e of this.castMaterials.values()) e.map?.dispose(), e.dispose();
		for (let { sprite: e } of this.castRunes) e.material.dispose();
		for (let e of this.runeTextures.values()) e.dispose();
		for (let e of [
			this.orb,
			this.shield,
			...this.bursts.map((e) => e.mesh)
		]) e.geometry.dispose();
		for (let e of this.materials.values()) e.map?.dispose(), e.dispose();
		this.branchGeometry.dispose(), this.branchMaterial.dispose(), this.root.removeFromParent();
	}
}, gr = je, _r = class {
	g;
	cave;
	toast;
	save;
	crystal;
	root = new l();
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
	rootTrail = null;
	rootPulse = 0;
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
	vaultWalls = [];
	colliders(e) {
		let t = this.cave.chapterRoom;
		if (!this.cave.active || this.kind !== "crystal" || !t) return [];
		let { door: n } = Le(t), r = Te(n, e);
		return le(t, this.g.chapter.puzzles.solved.has("crystal") || r);
	}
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
		let i = new h().load("/openworld-art/v39/" + t + ".png");
		i.colorSpace = E, i.minFilter = i.magFilter = k, i.generateMipmaps = !1, i.repeat.set(1 / n, 1 / r), this.textures.push(i), e.material.map = i;
	}
	dirtyMirrorPoint() {
		let { x: e, z: t } = this.mirrorPoints[2];
		return {
			x: e,
			y: this.cave.terrain.heightAt(e, t),
			z: t
		};
	}
	get kind() {
		let e = this.cave.door, t = ue(this.g.chapter.damChoice, this.g.worldGeneration);
		return t && e.x === t.x && e.z === t.z ? "beaver" : e.x === 16 && e.z === -8 ? "roots" : e.x === 420 && e.z === -380 ? "crystal" : e.x === Ne.x && e.z === Ne.z ? "wolf" : null;
	}
	clear() {
		this.g.chapter.crystalVaultDoor = null, this.g.chapter.crystalDrop = null;
		for (let e of this.vaultWalls) e.geometry.dispose(), e.material.dispose();
		this.vaultWalls = [], this.rootTrail?.geometry.dispose(), this.rootTrail?.material.dispose(), this.rootTrail = null, this.rootPulse = 0, this.releaseMotes(), this.beamPath = [];
		for (let e of this.cards) e.geometry.dispose(), e.material.dispose();
		this.cards = [], this.textures.forEach((e) => e.dispose()), this.textures = [], this.root.clear(), this.beam?.geometry.dispose(), (this.beam?.material)?.dispose(), this.beam = null, this.beamSignature = "", this.mirrorPoints = [], this.doorMesh = void 0, this.resources = [], this.held = -1, this.progress = 0;
	}
	card(e, t, n) {
		let r = hn[e] ?? $e[e], i = r ? null : Ft(e);
		if (!r && !i) return;
		let a = (e, t = !1) => {
			let n = new h().load(e);
			return n.colorSpace = t ? "" : E, n.minFilter = n.magFilter = k, n.generateMipmaps = !1, this.textures.push(n), n;
		}, o = new T(n, n);
		o.translate(0, n * ((r?.foot ?? 1) - .5), 0);
		let c = new j(o, f(i?.map ?? a(r.world), i?.normalMap ?? a(r.world.replace(".png", "-normal.png"), !0)));
		return r && (c.material.userData.spritePixelGrid = new s(r.width ?? 192, r.height ?? 192)), c.layers.set(1), c.position.set(t.x, this.cave.terrain.heightAt(t.x, t.z), t.z), this.cards.push(c), this.root.add(c), c;
	}
	sync() {
		if (this.key !== this.cave.spaceId) {
			if (this.clear(), this.key = this.cave.spaceId, this.points = gr(this.cave.layout), this.kind === "beaver") {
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
				for (let [e, t] of this.points.entries()) {
					let n = this.card(e === 3 ? "lam_sap_root" : "nature_glow_mushroom", t, e === 3 ? 3 : 1.8);
					n && (n.userData.rootMushroom = e);
				}
				let e = this.points[2];
				if (e) {
					let t = this.card("lm_mural_eight", e, 5);
					t && (t.userData.rootMural = !0);
					let n = ve(this.cave.layout, e), r = [];
					for (let e = 1; e < n.length; e++) {
						let t = n[e - 1], i = n[e];
						for (let e of [.12, .8]) {
							let n = t.x + (i.x - t.x) * e, a = t.z + (i.z - t.z) * e;
							r.push(new x(n, this.cave.terrain.heightAt(n, a) + .07, a));
						}
						if (e % 5 == 2) {
							let e = this.card("lam_sap_root", i, 2.8);
							e && (e.position.y += 1.35, e.userData.rootGlow = !0);
						}
					}
					this.rootTrail = new d(new ke().setFromPoints(r), new o({
						color: "#85e5da",
						transparent: !0,
						depthWrite: !1
					})), this.root.add(this.rootTrail);
				}
			} else if (this.kind === "crystal" && this.cave.chapterRoom) {
				let e = this.cave.chapterRoom;
				this.points = [pe(e, 0, 2)], this.mirrorPoints = Ot.map((t) => pe(e, t.x, t.z));
				for (let [e, t] of this.mirrorPoints.entries()) {
					let n = this.card("lm_crystal_mirror", t, 2.1);
					n && (n.userData.mirror = e, this.stateAtlas(n, "crystal-mirror-states", 4, 2));
				}
				let t = Le(e), n = t.door, r = this.card("lm_rune_door", n, 2.9);
				for (let e of t.walls) {
					let t = new j(new fe(e.width, 2.65, e.depth), new ae({ color: "#536072" }));
					t.position.set(e.x, this.cave.terrain.heightAt(e.x, e.z) + 1.325, e.z), this.root.add(t), this.vaultWalls.push(t);
				}
				r && this.stateAtlas(r, "rune-door-states", 9, 1), this.doorMesh = r, this.g.chapter.crystalVaultDoor = n, this.doorTime = +!!this.g.chapter.puzzles.solved.has("crystal"), this.g.chapter.crystalDrop = {
					...t.drop,
					y: this.cave.terrain.heightAt(t.drop.x, t.drop.z)
				}, this.g.chapter.placeCrystalFigurine(this.g.chapter.crystalDrop), this.resources = Ce(this.cave.layout, e);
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
				let n = this.g.chapter.puzzles, r = t === 2 && !n.crystalClean ? this.g.chapter.cleanCaveMirror(this.dirtyMirrorPoint()) : n.rotateMirror(t);
				return this.toast(this.g.chapter.applyPuzzle(r, e)), this.save(), !0;
			}
		}
		let t = this.points.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 3);
		if (t < 0 || this.kind === "beaver") return !1;
		if (this.kind === "crystal") return t === 0 && this.crystal(this.dirtyMirrorPoint()), t === 0;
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
		this.sync(), this.rootPulse += n;
		let r = this.g.story.hasEmber, i = .45 + .3 * Math.sin(this.rootPulse * 6);
		this.rootTrail && (this.rootTrail.visible = r, this.rootTrail.material.opacity = i);
		for (let e of this.cards) {
			if (e !== this.doorMesh && t.getWorldQuaternion(e.quaternion), e.userData.rootMural && (e.visible = this.g.chapter.puzzles.solved.has("mural")), e.userData.rootGlow || e.userData.rootMushroom !== void 0) {
				let t = e.material, n = e.userData.rootMushroom;
				t.emissiveMap = t.map, t.emissive.set("#76dfcf"), t.emissiveIntensity = e.userData.rootGlow ? r ? i : .035 : this.g.chapter.puzzles.muralLit[n] ? .72 : .04;
			}
			e.userData.hunter && (e.visible = !this.g.story.sideDone.has("side:hunter_lost")), e.userData.resource && (e.visible = this.g.chapter.resources.available(e.userData.resource, this.g.survival.day, this.g.survival.hour));
		}
		if (this.kind === "crystal" && this.cave.chapterRoom) {
			let e = this.g.chapter.puzzles, t = e.mirrors.join(":") + ":" + e.crystalClean;
			if (t !== this.beamSignature) {
				for (let t of this.cards) {
					let n = t.userData.mirror;
					n !== void 0 && t.material.map.offset.set(e.mirrors[n] / 4, n === 2 && !e.crystalClean ? 0 : .5);
				}
				this.beamSignature = t, this.beam?.geometry.dispose(), (this.beam?.material)?.dispose(), this.beam?.removeFromParent();
				let n = e.crystalBeam().points.map((e) => {
					let t = pe(this.cave.chapterRoom, e.x, e.z);
					return new x(t.x, this.cave.terrain.heightAt(t.x, t.z) + 1.2, t.z);
				});
				if (this.beam = new te(new ke().setFromPoints(n), new o({ color: "#adfff3" })), this.root.add(this.beam), this.releaseMotes(), this.beamPath = n, this.beamTravel = 0, n.length > 1) {
					let e = new ke();
					e.setAttribute("position", new Ie(new Float32Array(3 * Math.ceil((n.length - 1) / 1.5)), 3)), this.beamMotes = new Ke(e, new ce({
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
		let a = this.points.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 3);
		if (this.hint.textContent = this.kind === "beaver" ? "Cụm Lam Tinh lớn trong hang · cầm cuốc sắt, đánh hoặc G ở gần" : this.kind === "wolf" ? "Tìm Khải ở sâu trong hang · đánh đuổi hai sói · G để cứu" : this.kind === "crystal" ? this.g.chapter.puzzles.solved.has("crystal") ? "Cửa rune đã mở · tìm Mảnh Ấn phía đông nam · R để nhặt" : "Tìm cụm pha lê · G để xoay gương" : a === 3 ? "G · Hứng Nhựa Lam" : a >= 0 ? "Giữ G · truyền Tàn Lửa " + Math.floor(this.progress / 2 * 100) + "%" : "Tìm ba nấm rễ và nguồn Nhựa Lam trong hang", !(this.held < 0)) {
			if (a !== this.held || n === 0) a !== this.held && this.release();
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
function vr(e, t = !1) {
	let n = document.createElement("canvas");
	n.width = n.height = 48;
	let r = n.getContext("2d");
	r.fillStyle = "white";
	for (let n = 0; n < 48; n++) for (let i = 0; i < 48; i++) {
		let a = i - 23.5, o = n - 23.5, s = Math.hypot(a, o), c = s >= 21 && s < 24, l;
		switch (e) {
			case "charge":
				l = i < 2 || i >= 46 || Math.abs(n % 14 - (11 - Math.abs(a) / 2)) < 1.5;
				break;
			case "sweep":
				l = i < 2 || i >= 46 || Math.abs(a - Math.sin(n / 5) * 7) < 2 || Math.abs(Math.abs(a) - n % 12) < 1;
				break;
			case "surface":
				l = c || [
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
				].some(([e, t, n]) => Math.abs(Math.hypot(a - e, o - t) - n) < 1);
				break;
			case "wave":
				l = c || Math.abs(s - 18 - Math.sin(Math.atan2(o, a) * 8)) < 1;
				break;
			case "roar":
				l = c || Math.abs(s - 15) < 1 || Math.abs(s - 8) < 1;
				break;
			case "roots":
				l = c || t && s < 21 && Math.abs(Math.sin(Math.atan2(o, a) * 4 + s / 7)) * s < 1.5;
				break;
			case "tail":
				l = c || Math.abs(s - 15) < 1.5 && o > 0;
				break;
			default: l = c || Math.abs(Math.abs(a) + Math.abs(o) - 8) < 1.5;
		}
		l && r.fillRect(i, n, 1, 1);
	}
	let i = new oe(n);
	return i.magFilter = k, i;
}
var yr = class {
	mudTrail = (() => {
		let e = document.createElement("canvas");
		e.width = e.height = 16;
		let t = e.getContext("2d");
		t.fillStyle = "#554839";
		for (let e = 1; e < 15; e++) for (let n = 1; n < 15; n++) Math.hypot((n - 8) * .85, e - 8) < 6 + (n * 7 + e * 11) % 3 && t.fillRect(n, e, 1, 1);
		t.fillStyle = "#75634b";
		for (let [e, n] of [
			[4, 5],
			[9, 3],
			[6, 10]
		]) t.fillRect(e, n, 3, 1);
		let n = new oe(e);
		n.magFilter = n.minFilter = k;
		let r = new S(new T(1.65, 1.65), new A({
			map: n,
			transparent: !0,
			depthWrite: !1,
			alphaTest: .1,
			polygonOffset: !0,
			polygonOffsetFactor: -1
		}), 96);
		return r.count = 0, r.frustumCulled = !1, r;
	})();
	mudMatrix = new O();
	mudScale = new x();
	mudColor = new we();
	updateMud(e) {
		this.mudTrail.count = Math.min(96, e.length);
		for (let t = 0; t < this.mudTrail.count; t++) {
			let n = e[t], r = Math.min(1, n.remaining);
			this.mudMatrix.makeRotationX(-Math.PI / 2).scale(this.mudScale.set(r, r, 1)).setPosition(n.x, n.y + .04, n.z), this.mudTrail.setMatrixAt(t, this.mudMatrix), this.mudTrail.setColorAt(t, this.mudColor.setScalar(.7 + .3 * Math.min(1, n.remaining)));
		}
		this.mudTrail.instanceMatrix.needsUpdate = !0, this.mudTrail.instanceColor && (this.mudTrail.instanceColor.needsUpdate = !0);
	}
	mudWave = (() => {
		let e = new h().load("/openworld-art/v39/spell-mud-wave.png");
		e.colorSpace = E, e.magFilter = e.minFilter = k, e.generateMipmaps = !1;
		let t = [e, ...Array.from({ length: 7 }, () => e.clone())];
		return t.forEach((e, t) => {
			e.repeat.x = 1 / 8, e.offset.x = t / 8;
		}), t;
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
	].map((e) => [e, vr(e)]));
	rootCrack = vr("roots", !0);
	root = new l();
	actors = /* @__PURE__ */ new Map();
	auras = /* @__PURE__ */ new Map();
	warnings = [];
	time = 0;
	glob = new He(.25, 8, 6);
	circle = new ge(.84, 1, 32);
	square = new T(1, 1);
	materials = [new A({
		color: "#ed9874",
		transparent: !0,
		opacity: .55,
		depthWrite: !1,
		side: 2
	}), new A({
		color: "#d0eb9f",
		transparent: !0,
		opacity: .55,
		depthWrite: !1,
		side: 2
	})];
	eelSplash = new j(this.circle, new A({
		color: "#c8f6f5",
		transparent: !0,
		depthWrite: !1
	}));
	sapDrop = new T(.09, .19);
	sapGlow = new A({
		color: "#82f4df",
		transparent: !0,
		opacity: .82,
		depthWrite: !1,
		blending: 2
	});
	guardianTears(e, t, n) {
		let r = e.getObjectByName("guardian-sap");
		if (!r && t) {
			r = new l(), r.name = "guardian-sap";
			for (let e = 0; e < 6; e++) {
				let e = new j(this.sapDrop, this.sapGlow);
				e.layers.set(1), r.add(e);
			}
			e.add(r);
		}
		if (!r || (r.visible = t && n !== 2, !r.visible)) return;
		let i = ht.roots.size;
		r.children.forEach((e, t) => {
			let r = (this.time * 1.25 + t % 3 / 3) % 1, a = n === 1 ? 82 : t < 3 ? 54 : 64;
			e.visible = n !== 1 || t < 3, e.position.set((a / 128 - .5) * i, (.89 - 30 / 128) * i - r * .95, .025), e.scale.setScalar(.45 + .65 * Math.sin(Math.PI * r));
		});
	}
	rotFlood = new j(new ge(Ht.inner, Ht.outer, 64, 5).rotateX(-Math.PI / 2), new A({
		color: "#38203f",
		transparent: !0,
		depthWrite: !1,
		side: 2
	}));
	shield = new j(new He(3.5, 12, 8), new A({
		color: "#a5e58a",
		wireframe: !0,
		transparent: !0,
		opacity: .28,
		depthWrite: !1
	}));
	hud = document.createElement("div");
	constructor() {
		this.root.name = "chapter-encounters", this.shield.visible = this.eelSplash.visible = !1, this.eelSplash.rotation.x = -Math.PI / 2, this.rotFlood.position.set(Ht.x, 0, Ht.z), this.rotFlood.visible = !1, this.root.add(this.rotFlood, this.shield, this.eelSplash, this.mudTrail), this.hud.className = "chapter-boss-hud", this.hud.hidden = !0, this.hud.innerHTML = "<strong></strong><meter min=\"0\" value=\"1\" max=\"1\" aria-label=\"Máu boss\"></meter><small></small>", document.body.append(this.hud);
	}
	update(e, t, n, r, i, a, o, s = []) {
		if (this.root.visible = i, this.hud.hidden = !0, !i) return;
		this.time += r, this.updateMud(s);
		let c = e.rotFloodActive;
		if (c && !this.rotFlood.visible) {
			let e = this.rotFlood.geometry.attributes.position;
			for (let t = 0; t < e.count; t++) e.setY(t, a.heightAt(Ht.x + e.getX(t), Ht.z + e.getZ(t)) + .045);
			e.needsUpdate = !0, this.rotFlood.geometry.computeBoundingSphere();
		}
		this.rotFlood.visible = c, c && (this.rotFlood.material.opacity = .58 + .07 * Math.sin(this.time * 4));
		for (let [t, n] of this.actors) e.bosses.has(t) || (n.visible = !1);
		let l = e.bosses.get("eel"), u = !!l && l.hp > 0 && l.state === "hunt" && l.timer > 1;
		if (this.eelSplash.visible = u, u) {
			let e = Math.min(5, Math.floor((1.5 - l.timer) * 12));
			this.eelSplash.position.set(l.x, a.waterLevel + .045, l.z), this.eelSplash.scale.setScalar(.75 + e * .33), this.eelSplash.material.opacity = .85 - e * .13;
		}
		for (let [r, i] of e.bosses) {
			let s = r === "roots" && i.hp <= 0 && e.defeated.has(r), l = e.guardianReturnProgress, d = ht[r], p = Math.atan2(t.x - i.x, t.z - i.z) - Math.atan2(n.position.x - i.x, n.position.z - i.z), m = Math.cos(p) > .55 ? 0 : Math.cos(p) < -.55 ? 2 : 1, h = rt(d.art, i.state === "windup" || i.phase >= 2 || r === "eel" && u ? "act" : "walk", m, i.state === "idle" || i.state === "dead" ? 0 : Math.floor(this.time * (i.state === "windup" || i.phase >= 2 ? 6 : 4)) % 4, i.hp > 0 ? i.phase : 1);
			if (!h) continue;
			let _ = this.actors.get(r);
			if (!_) {
				let e = new T(d.size, d.size);
				e.translate(0, d.size * .39, 0), _ = new j(e, f(h.map, h.normalMap)), _.layers.set(1), this.actors.set(r, _), this.root.add(_);
			}
			let y = Math.hypot(i.x - t.x, i.z - t.z) < 45;
			_.visible = (i.hp > 0 && i.state !== "dive" || s && l < .94) && y;
			let b = i.hp > 0 ? r === "rot" ? 1 - (i.phase - 1) * .09 : 1 + (i.phase - 1) * .045 : .65;
			if (_.scale.set(m === 1 && Math.sin(p) < 0 ? -b : b, b, 1), _.position.set(i.x, i.y, i.z), s) {
				let e = v("L15"), t = g.smoothstep(l, 0, .4), n = g.smoothstep(l, .32, .94);
				_.scale.y *= 1 - .62 * t, _.scale.multiplyScalar(1 - .92 * n), _.position.x = g.lerp(i.x, e.x, n), _.position.z = g.lerp(i.z, e.z + 1.4, n), _.position.y = a.heightAt(_.position.x, _.position.z);
			}
			n.getWorldQuaternion(_.quaternion), _.material.map = h.map, _.material.normalMap = h.normalMap, _.material.userData.spriteNormalMap = h.normalMap, _.material.color.set(i.flash ? "#fff6dc" : i.enraged ? "#ffb487" : i.phase >= 2 ? "#fff0c2" : i.bound ? "#bfd9ad" : "#ffffff");
			let x = _.visible && i.hp > 0 && (i.phase >= 2 || i.enraged), S = this.auras.get(r);
			if (x && !S && (S = new j(new ge(d.size * .62, d.size * .7, 20), new A({
				color: "#efb66d",
				transparent: !0,
				opacity: .45,
				depthWrite: !1,
				side: 2
			})), S.rotation.x = -Math.PI / 2, this.auras.set(r, S), this.root.add(S)), S && (S.visible = x, S.position.set(i.x, i.y + .05, i.z), S.scale.setScalar(1 + Math.sin(this.time * 5 + i.phase) * .08), S.rotation.z = this.time * .35, S.material.color.set(i.enraged ? "#ff805e" : i.phase >= 3 ? "#d6a4f2" : "#efb66d"), S.material.opacity = .28 + Math.sin(this.time * 7) * .08), r === "roots" && (this.guardianTears(_, _.visible && i.hp > 0 && i.phase === 2, m), this.shield.visible = _.visible && e.shielded(r), this.shield.position.set(i.x, i.y + 2, i.z), this.shield.rotation.y = this.time * .3), _.visible && i.hp > 0) {
				this.hud.hidden = !1, this.hud.querySelector("strong").textContent = d.name;
				let t = this.hud.querySelector("meter");
				t.max = d.hp, t.value = i.hp, this.hud.querySelector("small").textContent = Math.ceil(i.hp) + " / " + d.hp + (e.shielded(r) ? " · Khiên Lá · " + (o?.lit ?? 0) + "/3 Đèn Rễ" + (o?.remaining == null ? " · Mang Ánh Lam đến cạnh đèn" : " · Đèn " + (o.index + 1) + ": " + o.remaining.toFixed(1) + " giây") : " · Pha " + i.phase + (r === "rot" && c ? " · Nhựa dâng ở rìa sàn" : "") + (i.enraged ? " · Cuồng nộ" : "") + (i.state === "windup" ? " · Né vùng báo đòn!" : ""));
			}
		}
		for (this.hud.dataset.shielded = String(this.actors.get("roots")?.visible && e.shielded("roots") || !1); this.warnings.length < e.telegraphs.length;) {
			let e = new j(this.square, this.materials[0].clone());
			this.root.add(e), this.warnings.push(e);
		}
		for (let [t, n] of this.warnings.entries()) {
			let r = e.telegraphs[t];
			if (n.visible = !!r, !r) continue;
			let i = e.bosses.get(r.boss), o = r.kind === "surface" ? a.waterLevel : r.kind === "wave" || r.kind === "slam" || r.kind === "roots" ? a.heightAt(r.x, r.z) : i?.y ?? 0, s = g.clamp(1 - r.remaining / r.duration, 0, 1), c = n.material;
			c.color.set(i?.enraged ? "#ff8066" : i && i.phase >= 3 ? "#d69af2" : i && i.phase >= 2 ? "#f1bd72" : r.kind === "surface" ? "#b4f7ff" : r.kind === "roar" ? "#d0eb9f" : "#ed9874"), c.opacity = r.kind === "surface" ? .55 + .2 * Math.sin(this.time * 12) : .65 + .25 * s;
			let l = Math.min(7, Math.floor(s * 8)), u = r.kind === "wave" ? this.mudWave[l] : r.kind === "glob" ? null : r.kind === "roots" && s >= .72 ? this.rootCrack : this.patterns[r.kind];
			r.kind === "wave" && (c.color.set("#fff1d3"), c.opacity = .92), r.kind === "roots" && c.color.set(s >= .72 ? "#ffb478" : "#ea6558"), c.map !== u && (c.map = u, c.needsUpdate = !0), n.geometry = r.kind === "glob" ? this.glob : this.square, n.position.set(r.x, o + .1, r.z);
			let d = r.angle ?? 0;
			if (n.rotation.set(-Math.PI / 2, 0, d), r.length !== void 0) n.position.x += Math.sin(d) * r.length / 2, n.position.z += Math.cos(d) * r.length / 2, n.scale.set(r.radius * 2, r.length, 1);
			else if (r.kind === "glob") n.rotation.set(0, 0, 0), n.scale.setScalar(1), n.position.set(g.lerp(r.fromX, r.x, s), o + .5 + Math.sin(s * Math.PI) * 4, g.lerp(r.fromZ, r.z, s));
			else {
				let e = r.kind === "wave" ? Vt(r) * 64 / [
					20,
					21,
					21,
					22,
					23,
					20,
					21,
					21
				][l] : 2 * r.radius;
				n.scale.set(e, e, 1);
			}
		}
		for (let [t, n] of this.auras) e.bosses.has(t) || (n.geometry.dispose(), n.material.dispose(), n.removeFromParent(), this.auras.delete(t));
	}
	dispose() {
		this.mudTrail.geometry.dispose(), this.mudTrail.material.map?.dispose(), this.mudTrail.material.dispose(), this.mudWave.forEach((e) => e.dispose()), this.eelSplash.material.dispose(), this.sapDrop.dispose(), this.sapGlow.dispose(), this.rotFlood.geometry.dispose(), this.rotFlood.material.dispose(), this.rootCrack.dispose();
		for (let e of this.warnings) e.material.dispose();
		Object.values(this.patterns).forEach((e) => e.dispose()), this.shield.geometry.dispose(), this.shield.material.dispose(), this.hud.remove();
		for (let e of this.actors.values()) e.geometry.dispose(), e.material.dispose();
		for (let e of this.auras.values()) e.geometry.dispose(), e.material.dispose();
		this.glob.dispose(), this.circle.dispose(), this.square.dispose(), this.materials.forEach((e) => e.dispose()), this.root.removeFromParent();
	}
}, br = {
	npc_elder_lau: {
		normal: "/openworld-art/origin-life/portraits/npc_elder_lau.png",
		emotion: "/openworld-art/origin-life/portraits/npc_elder_lau-emotion.png"
	},
	npc_elder_lau_keeper: {
		normal: "/openworld-art/origin-life/portraits/npc_elder_lau_keeper.png",
		emotion: "/openworld-art/origin-life/portraits/npc_elder_lau_keeper-emotion.png"
	},
	npc_herbalist_mo: {
		normal: "/openworld-art/origin-life/portraits/npc_herbalist_mo.png",
		emotion: "/openworld-art/origin-life/portraits/npc_herbalist_mo-emotion.png"
	},
	npc_hunter_khai: {
		normal: "/openworld-art/origin-life/portraits/npc_hunter_khai.png",
		emotion: "/openworld-art/origin-life/portraits/npc_hunter_khai-emotion.png"
	},
	npc_smith_dong: {
		normal: "/openworld-art/origin-life/portraits/npc_smith_dong.png",
		emotion: "/openworld-art/origin-life/portraits/npc_smith_dong-emotion.png"
	},
	npc_fisher_chai: {
		normal: "/openworld-art/origin-life/portraits/npc_fisher_chai.png",
		emotion: "/openworld-art/origin-life/portraits/npc_fisher_chai-emotion.png"
	},
	npc_moc_linh_elder: {
		normal: "/openworld-art/origin-life/portraits/npc_moc_linh_elder.png",
		emotion: "/openworld-art/origin-life/portraits/npc_moc_linh_elder-emotion.png"
	}
};
// src/openworld/dialogue-portrait.ts
function xr(e, t = !1, n = !1) {
	let r = [
		["Già Lau", "npc_elder_lau"],
		["Bà Mơ", "npc_herbalist_mo"],
		["Đồng", "npc_smith_dong"],
		["Lão Chài", "npc_fisher_chai"],
		["Khải", "npc_hunter_khai"],
		["Mộc Linh", "npc_moc_linh_elder"],
		["Hồn Lính Gác", "npc_ghost_watchman"]
	].find(([t]) => t === "Đồng" ? e.startsWith(t) : e.includes(t));
	if (!r) return null;
	let i = r[1] === "npc_elder_lau" && t ? "npc_elder_lau_keeper" : r[1], a = document.createElement("img");
	return a.className = "dialogue-portrait", a.src = br[i]?.[n ? "emotion" : "normal"] ?? hn[i]?.icon ?? "/openworld-art/v40/" + i + ".png", a.alt = r[0], a.width = 136, a.height = 136, a;
}
// src/openworld/chapter-interface.ts
var Sr = class {
	g;
	c;
	dialog = document.createElement("dialog");
	timers = [];
	generation = 0;
	playing = !1;
	status = null;
	wheelPair = [];
	wheel = !1;
	wheelIndex = 0;
	wheelButtons = [];
	wheelPreview = null;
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
	get selectingRunes() {
		return this.wheel && this.open;
	}
	clearTimers() {
		for (let e of this.timers) window.clearTimeout(e);
		this.timers = [], this.generation++, this.playing = !1, this.dialog.querySelectorAll(".ringing").forEach((e) => e.classList.remove("ringing"));
	}
	close() {
		this.clearTimers(), this.wheel = !1, this.dialog.classList.remove("rune-wheel-dialog"), this.open && (this.dialog.close(), this.c.pause(!1), this.c.save());
	}
	key(e) {
		if (!this.open) return !1;
		if (e.code === "Escape" || e.code === "KeyK") e.preventDefault(), e.repeat || this.close();
		else if (this.wheel && [
			"ArrowLeft",
			"ArrowRight",
			"ArrowUp",
			"ArrowDown",
			"Enter",
			"Space"
		].includes(e.code)) {
			let t = e.code === "Enter" || e.code === "Space";
			if (t && e.target instanceof HTMLElement && e.target !== this.dialog && !e.target.closest(".rune-wheel") || (e.preventDefault(), e.repeat)) return !0;
			t ? this.pickRune(this.wheelIndex) : (this.wheelIndex = (this.wheelIndex + (["ArrowLeft", "ArrowUp"].includes(e.code) ? 7 : 1)) % 8, this.wheelButtons.forEach((e, t) => e.classList.toggle("pad-target", t === this.wheelIndex)));
		}
		return !0;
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
		this.clearTimers(), this.dialog.replaceChildren();
		let t = xr(e, this.g.story.completed.has("main:10_heart") || this.g.chapter.encounters.defeated.has("roots"), e.includes("Khải") && !this.g.story.sideDone.has("side:hunter_lost"));
		t && this.dialog.append(t), this.el("small", "RỪNG KHỞI NGUYÊN"), this.el("h2", e), this.open || (this.c.pause(!0), this.dialog.showModal()), this.status = this.el("p", ""), this.status.setAttribute("role", "status");
	}
	result(e) {
		this.status.textContent = this.g.chapter.applyPuzzle(e, this.c.point()), this.c.save();
	}
	end() {
		this.button("Trở về · Esc", () => this.close());
	}
	interact(e, t) {
		if (this.open || !this.c.canOpen() || !this.c.outside()) return !1;
		let n = ut(e);
		if (n && zt(this.g, n.id, e, this.c.groundAt(n.x, n.z))) {
			let e = Lt.find((e) => e.id === n.id);
			this.begin(e.title);
			let t = this.el("img", "");
			if (t.className = "clue-object", t.src = Tt(e.art), t.alt = e.title, this.el("p", e.text), this.el("small", "Đã ghi dấu vết trong nhật ký."), n.id === "F4") {
				let e = this.el("figure", "");
				e.className = "clue-memory-flash";
				let t = this.el("img", "", e);
				t.src = "/openworld-art/v40/lm_council_table.png", t.alt = "Bàn đá trong một ký ức xưa", this.el("figcaption", "Bảy bóng người bước qua khu rừng chưa có tuyết…", e), this.timers.push(window.setTimeout(() => {
					e.hidden = !0;
				}, 2e3));
			}
			return this.c.save(), this.end(), !0;
		}
		let r = this.g.chapter.nearbyMenhir(e);
		if (r >= 0) {
			let e = P[nn[r]], t = this.g.survival.hour;
			return this.begin("Phiến đá · Ấn " + e.name), this.el("p", t >= 6 && t < 18 ? "Mặt đá ấm dưới lòng bàn tay. Một tiếng ù trầm vọng lên từ chân đá." : "Nét khắc trên mặt đá hiện thành dấu " + e.glyph + "."), t >= 6 && t < 18 && this.c.stoneHum(), this.el("p", "Dùng đòn thường để gõ đá. Khi trời hửng sáng, nhìn theo bóng trên sân."), this.g.chapter.puzzles.solved.has("circle") || this.button("Bắt đầu lại vòng gõ", () => {
				this.g.chapter.puzzles.reset("circle"), this.status.textContent = "Vòng gõ đã trở về phiến đầu tiên.", this.c.save();
			}), this.end(), !0;
		}
		let i = this.g.chapter.catchFirefly(e);
		if (i) return this.c.toast(i), this.c.save(), !0;
		let a = (t, n) => {
			let r = v(t);
			return Math.hypot(e.x - r.x, e.z - r.z) < n;
		};
		if (this.g.structures.some((t) => String(t.kind) === "rune_pillar" && Math.hypot(t.x - e.x, t.z - e.z) < 5)) return this.begin("Trụ Ấn Làng"), this.el("p", "Cân Bằng Mạch: " + Math.round(this.g.story.leyBalance) + "/100. Dâng Lam Tinh để trả lại điều đã lấy."), this.button("Dâng 1 Vụn Lam Tinh · +2 Cân Bằng", () => {
			let e = this.g.story.offerCrystal(this.g.survival.day, () => this.g.activeHomestead.pay(this.g.supplies, { lam_crystal_shard: 1 }));
			this.status.textContent = e ? "Mạch sáng thêm. Hôm nay đã dâng " + this.g.story.offerings + "/3 lần." : "Cần Vụn Lam Tinh hoặc đã dâng đủ ba lần hôm nay.", this.c.save();
		}), this.button(this.g.story.plant ? "Hạt đã được gieo" : "Gieo Hạt Khởi Nguyên", () => {
			this.status.textContent = this.c.plant(), this.c.save();
		}), this.end(), !0;
		if (a("L05", 3)) return this.begin("Trụ Lam gãy"), this.el("p", "Rêu phủ nửa dòng chữ. Dưới cánh hoa còn thấy mấy nét của cái tên “AI VÂN”."), this.el("p", "Lúc chín giờ tối, nhìn khoảng cỏ cách trụ bốn bước về phía nam. Khi đom đóm kết thành ấn, hãy bước vào giữa quầng sáng."), this.end(), !0;
		if (a("L15", 10) && this.g.chapter.encounters.defeated.has("roots")) {
			this.begin("Già Lau · Người Giữ Đèn"), this.el("p", "Già Lau nâng bàn tay; trên nhẫn đồng, một ngọn lửa lam vẫn cháy.");
			let e = this.el("img", "");
			return e.src = Tt("elder_ring"), e.alt = "Nhẫn Giữ Đèn trên tay Già Lau", e.width = 64, e.height = 64, this.el("p", "“Ta đã giữ đèn qua rất nhiều mùa. Giờ rừng cần một người gieo hạt.”"), this.button(this.g.story.completed.has("main:10_heart") ? "✓ Đã nhận Hạt và Gậy Rễ" : "Nhận Hạt Khởi Nguyên và Gậy Rễ", () => {
				this.status.textContent = this.g.chapter.claimMotherReward(this.c.point()), this.c.save();
			}), this.end(), !0;
		}
		if (a("L19", 3.5)) {
			this.begin("Chén đá · Đêm Tàn Lửa");
			let e = this.g.story.petrified;
			if (e.size < 5) this.el("p", "Chén đá cạn. Tưới Nhựa Lam cho những người hóa mộc để nghe chuyện đã xảy ra ở đây."), this.status.textContent = "Đã ghi " + e.size + "/5 ký ức.";
			else {
				this.el("p", "Năm ký ức kể lại cách Người Gieo Hạt hóa thành một vòng rễ để chặn Mục Khí.");
				for (let e = 0; e < At.length; e++) this.dialog.append(et(e));
			}
			return this.end(), !0;
		}
		let o = Un.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 3);
		if (o >= 0) {
			if (this.begin("Vườn Người Hóa Mộc"), this.g.story.petrified.has(o)) this.dialog.append(et(o));
			else {
				let e = this.el("p", "Giữa những đường vân gỗ là một gương mặt nhắm mắt."), t = this.button("Tưới 1 Nhựa Lam", () => {
					let n = this.g.chapter.waterPetrified(o, this.c.point());
					this.g.story.petrified.has(o) ? (e.replaceWith(et(o)), t.remove(), this.status.textContent = "Đã ghi " + this.g.story.petrified.size + "/5 ký ức vào nhật ký.", this.c.save()) : this.status.textContent = n;
				});
			}
			return this.end(), !0;
		}
		if (_n(e.x, e.z)) return this.begin("Cầu Đá Cổ"), this.el("p", "Thú đá còn giữ hai đầu cầu. Cần 20 đá và 10 ván để gia cố lối qua."), this.button(this.g.story.sideDone.has("side:bridge") ? "✓ Cầu đã được gia cố" : "Sửa cầu · 20 đá + 10 ván", () => {
			this.status.textContent = this.g.chapter.repairOldBridge(this.c.point()), this.c.save();
		}), this.end(), !0;
		if (Math.hypot(e.x - Re(this.g.worldGeneration).x, e.z - Re(this.g.worldGeneration).z) < 7) {
			this.begin("Đập Hải Ly"), this.el("p", "Cành bị gặm chồng lên nhau giữ nước suối. Giữ đập cho hạ lưu rút, hoặc khơi một khe để thượng lưu thoát nước.");
			for (let [e, t] of [["keep", "Giữ đập · để dòng tự đổi"], ["break", "Khơi khe qua đập"]]) {
				let n = this.button(t, () => {
					this.status.textContent = this.g.chapter.chooseDam(e, this.c.point()), this.c.save();
				});
				n.disabled = !!this.g.chapter.damChoice;
			}
			return this.g.chapter.damChoice && this.el("p", "Đã chọn " + (this.g.chapter.damChoice === "keep" ? "giữ đập" : "khơi đập") + ". Tìm hang vừa lộ ra; Lam Tinh lớn cần cuốc sắt."), this.end(), !0;
		}
		if (a("L11", 8) && !this.g.chapter.fallsChest) {
			this.begin("Thác Tơ Bạc");
			let t = Ee(e.x, e.z);
			return re(this.g.survival.hour) && t ? this.button("Mở rương và đánh thức Trụ Lam", () => {
				this.status.textContent = this.g.chapter.openFallsChest(this.c.point()), this.c.save();
			}) : this.el("p", re(this.g.survival.hour) ? "Những giọt nước bay ngược lên. Có ánh lam trong hốc đá phía bắc màn nước." : "Một khe đá thấp thoáng sau dòng thác. Hãy trở lại từ 18:00 đến trước 18:30."), this.end(), !0;
		}
		if (a("L12", 5)) return this.begin("Đài quan sát Vọng Phong"), this.el("p", this.g.magic.runes.has("phong") ? "Bạn nhận ra tiếng ấn Phong trong gió núi." : "Gió thổi qua miệng ống kính thành từng nốt. Khép nhật ký và đứng yên cạnh đài năm giây để nghe hết giai điệu."), this.button("Nhìn qua kính ngắm", () => {
			let e = this.c.point();
			this.status.textContent = this.g.chapter.surveySummit(e, this.c.groundAt(e.x, e.z)), this.c.save();
		}), this.end(), !0;
		if (a("L10", 7)) {
			this.begin("Trại Thợ Săn Bỏ Hoang"), this.el("p", this.g.chapter.hunterTrail ? "Tro đã nguội. Bạn đã cất di vật của Khải vào túi truyện." : "Tro đã nguội. Dưới mép lều rách còn một cuốn sổ, một chiếc bùa xương và túi cát đỏ.");
			let e = this.el("details", "");
			this.el("summary", "Xem dấu trên thân cây", e), this.el("p", "Ba vết vuốt cắt qua vỏ cây. Phía trên là dấu ấn Hư vẽ bằng tro. Dấu chân sói rời khỏi trại về phía nam.", e);
			let t = this.button("Đọc trang cuối của Khải", () => {
				this.status.textContent = this.g.chapter.readHunterCamp(this.c.point()), t.disabled = this.g.chapter.hunterTrail, t.disabled && (t.textContent = "Đã ghi vào nhật ký"), this.c.save();
			});
			return this.g.chapter.hunterTrail && (t.disabled = !0, t.textContent = "Đã ghi vào nhật ký", this.status.textContent = this.g.story.sideDone.has("side:hunter_lost") ? "Khải đã rời hang an toàn." : "Mở bản đồ (M) và chọn Dấu vết Khải để xem cửa hang sói."), this.end(), !0;
		}
		if (a("L21", 7)) {
			this.begin("Cổng Nguyệt");
			let e = this.g.story.constellationDays, { day: t, hour: n } = this.g.survival, r = ln(t, n);
			if (this.el("p", r ? "Ánh trăng xuyên qua vòng đá. Giữa những ngôi sao thấp thoáng bóng Thiên Đảo." : "Các nét khắc nằm im. Hãy trở lại trong đêm trăng tròn, từ 19 giờ đến trước 5 giờ."), r) {
				let r = [...e].indexOf(In(t, n)), i = on(r >= 0 ? r : Math.min(e.size, 2));
				i.setAttribute("role", "img"), i.setAttribute("aria-label", "Chòm sao hiện giữa Cổng Nguyệt"), i.style.display = "block", i.style.margin = "0 auto", i.style.maxWidth = "100%", this.dialog.append(i);
			}
			let i = this.el("ol", ""), a = () => {
				i.replaceChildren(), [...e].slice(0, 3).forEach((e, t) => this.el("li", tn[t] + " · đêm " + e, i));
			};
			a();
			let o = this.button("Ghi chòm sao · " + e.size + "/3", () => {
				this.status.textContent = this.g.chapter.observeMoon(this.c.point()), a(), o.textContent = "Đã ghi · " + e.size + "/3", o.disabled = !0, this.c.save();
			});
			return o.disabled = !r || e.has(In(t, n)) || e.size >= 3, e.size >= 3 ? this.status.textContent = "Đã ghi đủ ba chòm sao và nhận Lông Vũ Vàng." : r && e.has(In(t, n)) && (this.status.textContent = "Bạn đã ghi chòm sao đêm nay."), this.end(), !0;
		}
		if (a("L17", 7)) return this.bells(), !0;
		if (a("L06", 5)) {
			this.g.story.completed.has("main:11_second_light") && (this.g.realm.quests.add("clue:f10"), this.c.save()), this.begin("Bàn Hội Đồng");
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
		if (Math.hypot(e.x - _t.x, e.z - _t.z) < 3 && this.g.chapter.puzzles.solved.has("armillary") && !this.g.realm.quests.has("tower:cache")) return this.begin("Rương Mảnh Ấn"), this.button("Mở rương", () => {
			this.status.textContent = this.g.chapter.openTowerCache(this.c.point()), this.c.save();
		}), this.end(), !0;
		if (Math.hypot(e.x - Tn.x, e.z - Tn.z) < 3.2 && this.g.story.journalPages.size >= 4 && !this.g.chapter.treasureClaimed) return this.begin("Rương Lam Ấn"), this.el("p", "Bốn trang ghép thành dấu rương dưới Tháp Canh."), this.button("Mở rương", () => {
			this.status.textContent = this.g.chapter.claimDiaryChest(this.c.point(), this.c.groundAt(Tn.x, Tn.z)), this.c.save();
		}), this.end(), !0;
		if (this.g.chapter.atTowerSummit(e, this.c.groundAt(e.x, e.z)) && (this.g.survival.hour >= 19 || this.g.survival.hour < 5)) return this.begin("Hồn Lính Gác"), this.el("p", this.g.story.ghostSeen ? this.g.chapter.puzzles.solved.has("armillary") ? "“Tìm rương ở nơi ánh sáng chạm đất.”" : "“Ta vẫn canh… phía tây nam còn sương.”" : "Một bóng lính xanh nhạt hiện trên đỉnh tháp, mũi giáo hướng về Đầm Lầy Sương Mục."), this.button(this.g.story.ghostSeen ? "✓ Đã ghi lời canh gác" : "Ghi lời canh gác", () => {
			this.g.story.ghostSeen = !0, this.status.textContent = "Lời canh gác đã được ghi vào nhật ký: “Đầm lầy chưa ngủ.”", this.c.save();
		}), this.button("Xem Thiên Cầu và lửa hiệu", () => this.armillary()), this.end(), !0;
		if (this.g.chapter.atTowerSummit(e, this.c.groundAt(e.x, e.z))) return this.armillary(), !0;
		if (a("L07", 8)) return this.c.toast("Tìm bậc đá phía đông nam. Bấm Space để nhảy lên từng bậc."), !0;
		let s = [
			[
				"L16N",
				"north",
				"núi tuyết"
			],
			[
				"L16E",
				"east",
				"biển"
			],
			[
				"L16S",
				"south",
				"sa mạc"
			],
			[
				"L16W",
				"west",
				"đầm lầy"
			]
		].find(([e]) => a(e, 9));
		if (s) {
			let [e, t, n] = s, r = v(e), i = e === "L16E" && this.g.story.completed.has("main:11_second_light");
			this.begin(r.name), this.el("p", i ? "Rễ phong ấn đã rút. Lối sang vùng tiếp theo đã mở." : "Rễ đen quấn quanh cổng. Một lớp sương tím che khuất vùng phía sau.");
			let a = this.el("img", "");
			a.src = "/openworld-art/v39/border-vision-" + t + ".png", a.alt = "Ảo ảnh " + n, a.width = 512, a.height = 288, a.style.maxWidth = "100%", a.style.height = "auto", a.style.imageRendering = "pixelated", this.g.story.hints.add(r.id);
			let o = () => {
				this.clearTimers(), a.hidden = !1, this.status.textContent = "Thoáng thấy " + n + " phía bên kia.", this.timers.push(window.setTimeout(() => {
					a.hidden = !0;
				}, 2e3));
			};
			return o(), this.button("Chạm cổng lần nữa", o), this.end(), !0;
		}
		if (a("L08", 7)) return this.begin("Gương Hồ"), this.el("p", "Nhìn gương vào ban đêm hoặc dùng Mắt Mạch để thấy bốn phiến trong 60 giây. Nhảy theo thứ tự từ đảo về phía tây. Đêm trăng tròn, vệt sáng trên nước chỉ đúng đường."), this.button("Nhìn mặt gương", () => {
			let e = this.c.point(), t = this.g.chapter.lookLakeMirror(e, this.c.groundAt(e.x, e.z));
			this.result(t), t.accepted && (this.c.inspectReflection(), this.close(), this.c.toast(t.message));
		}), this.end(), !0;
		let c = ct.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4);
		if (c >= 0) {
			let e = ct[c], t = (t) => this.g.chapter.interactPurifyPillar(c, this.c.point(), this.c.groundAt(e.x, e.z), t);
			this.begin("Cột Thanh Tẩy " + (c + 1));
			let n = this.button("Đốt rễ đen", () => {
				let e = t("burn");
				e.accepted && (n.disabled = !0), this.result(e);
			});
			n.disabled = this.g.chapter.puzzles.purifyBurned[c];
			let r = this.button("Dâng 1 Nhựa Lam", () => {
				let e = t("offer");
				e.accepted && (r.disabled = !0), this.result(e);
			});
			return r.disabled = this.g.chapter.puzzles.purifyLit[c], this.end(), !0;
		}
		if (a("L18", 5)) return this.begin("Giếng Thì Thầm"), this.el("p", "Áp tai xuống thành giếng từ 20:00 đến 04:00 để nghe tiếng vọng từ Linh Mạch."), this.button("Lắng nghe", () => {
			let e = this.g.chapter.hearWell(this.c.point());
			e.voice >= 0 ? (this.c.wellSound(), this.status.textContent = On[e.voice] + " · " + this.g.story.whispers.size + "/7") : this.status.textContent = e.message, this.c.save();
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
			this.el("p", "Mộc Linh rung chuông đáp lời. Bản vẽ Bàn Khắc Ấn và công thức Ánh Lam, Gọi Mầm đã nằm trong túi."), this.el("p", "Người Chăm Mạch tăng 1 Cân Bằng Mạch mỗi ngày có đủ lương thực."), this.button("Mời Mộc Linh định cư · 50 đồng", () => {
				this.status.textContent = this.g.chapter.inviteMocLinh(this.c.point()), this.c.save();
			}), this.end();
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
			let t = this.generation, n = e.bellFailures >= 3 ? 950 : 650, r = Wt[e.bellRound];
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
		this.begin("Thiên Cầu Tháp Đổ"), this.el("p", this.g.story.ghostSeen ? "Căn cả ba ký hiệu về tây nam, hướng Hồn Lính Gác nhìn về Đầm Lầy Sương Mục." : "Mỗi lần chạm, một vòng xoay 45°. Trở lại khi trời tối để hỏi Hồn Lính Gác về hướng cần căn.");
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
			let r = this.button([
				"Trăng",
				"Sao Bắc",
				"Cây"
			][n] + " · " + t[e.armillary[n]], () => {
				let i = this.c.point();
				this.g.dead || !this.g.chapter.atTowerSummit(i, this.c.groundAt(i.x, i.z)) ? this.status.textContent = "Lên đỉnh tháp để xoay Thiên Cầu." : (this.result(e.rotateRing(n)), r.textContent = [
					"Trăng",
					"Sao Bắc",
					"Cây"
				][n] + " · " + t[e.armillary[n]]);
			});
		}
		e.solved.has("armillary") || this.button("Đặt vòng về ban đầu", () => {
			e.reset("armillary"), this.c.save(), this.armillary();
		}), this.button("Thắp lửa hiệu", () => {
			let e = this.c.point();
			this.status.textContent = this.g.chapter.lightTowerSignal(e, this.c.groundAt(e.x, e.z)), this.c.save();
		}), this.end();
	}
	crystal(e) {
		this.begin("Lăng Kính Lam");
		let t = this.g.chapter.puzzles;
		this.el("p", "Dẫn tia sáng từ mép tây qua bốn gương đến cửa đông nam. Mỗi gương xoay 90°. Gương số 3 cần được làm sạch bằng Ánh Lam.");
		let n = this.el("div", "");
		n.className = "chapter-crystal";
		let r = () => {
			n.replaceChildren();
			let e = t.crystalBeam().points;
			for (let i = 0; i < 5; i++) for (let a = 0; a < 5; a++) {
				let o = Ot.findIndex((e) => e.x === a && e.z === i), s = this.button(o >= 0 ? o === 2 && !t.crystalClean ? "Mục" : String(o + 1) + " " + [
					"↱",
					"↳",
					"↲",
					"↰"
				][t.mirrors[o]] : a === 0 && i === 2 ? "☀" : a === 4 && i === 4 ? "◇" : "·", () => {
					o < 0 || (this.result(t.rotateMirror(o)), r());
				}, n);
				s.classList.toggle("beam", e.some((e) => e.x === a && e.z === i)), s.disabled = o < 0;
			}
		};
		r(), t.solved.has("crystal") || this.button("Đặt lại hướng gương", () => {
			t.resetCrystalAngles(), r(), this.c.save();
		}), this.button("Làm sạch gương bằng Ánh Lam", () => {
			this.result(this.g.chapter.cleanCaveMirror(e)), r();
		}), this.end();
	}
	mural() {
		this.begin("Bích Họa Hang Rễ"), this.el("p", "Đưa Tàn Lửa tới từng nấm phát quang, giữ cho rễ sáng trở lại.");
		for (let e = 0; e < 3; e++) this.button("Chạm nấm " + (e + 1), () => this.result(this.g.chapter.puzzles.lightMural(e, this.g.story.hasEmber)));
		this.end();
	}
	spells() {
		if (!this.c.canOpen() || this.open) return;
		this.begin("Vòng Ấn Văn"), this.wheel = !0, this.wheelPair = [], this.wheelButtons = [], this.wheelIndex = 0, this.dialog.classList.add("rune-wheel-dialog"), this.el("p", "Chọn hai ấn, rồi thả Z / LB để thi triển. Chạm Z dùng lại phép gần nhất.");
		let e = this.el("div", "");
		e.className = "rune-wheel", e.setAttribute("role", "group"), e.setAttribute("aria-label", "Tám ấn nguyên tố");
		for (let [t, n] of Object.keys(P).entries()) {
			let r = P[n], i = this.g.magic.runes.has(n), a = this.button("", () => this.pickRune(t), e), o = this.el("span", "", a);
			a.className = "rune-wheel-rune", a.disabled = !i, a.setAttribute("aria-label", "Ấn " + r.name + (i ? "" : " · chưa học")), a.setAttribute("aria-pressed", "false"), a.addEventListener("focus", () => {
				this.wheelIndex = t, this.wheelButtons.forEach((e, n) => e.classList.toggle("pad-target", n === t));
			}), a.style.left = 50 + 40 * Math.sin(t * Math.PI / 4) + "%", a.style.top = 50 - 40 * Math.cos(t * Math.PI / 4) + "%", o.className = "rune-glyph", o.style.backgroundImage = "url('/openworld-art/chapter-ui/rune-icons" + (i ? "" : "-locked") + ".png')", o.style.backgroundPosition = -32 * t + "px 0", this.el("small", r.name, a), this.wheelButtons.push(a);
		}
		this.wheelPreview = this.el("div", "Chọn ấn thứ nhất", e), this.wheelPreview.className = "rune-wheel-preview", this.wheelPreview.setAttribute("aria-live", "polite"), this.button("Thi triển hai ấn đã chọn", () => this.releaseWheel()), this.button("Chọn lại", () => {
			this.wheelPair = [], this.updateWheel();
		});
		let t = this.el("details", "");
		t.hidden = this.g.magic.known.size === 0, this.el("summary", "Phép đã học · dùng Ấn Chú hoặc Gậy Rễ", t);
		let n = this.el("div", "", t);
		n.className = "chapter-spells";
		for (let e of this.g.magic.known) {
			let t = yn[e], r = this.button("", () => {
				this.close(), this.c.cast(e);
			}, n), i = document.createElement("span");
			i.className = "chapter-spell-icon", i.setAttribute("aria-hidden", "true"), i.style.backgroundPosition = -32 * [
				"light",
				"grow",
				"shield",
				"bind",
				"bolt",
				"sight",
				"gate"
			].indexOf(e) + "px 0", r.append(i, document.createTextNode(t.name + " · " + t.cost + " khí")), r.title = t.description;
		}
		this.updateWheel(), this.end();
	}
	pickRune(e) {
		let t = Object.keys(P)[e];
		t && this.g.magic.runes.has(t) && (this.wheelPair.length === 2 && (this.wheelPair = []), this.wheelPair.push(t), this.updateWheel());
	}
	updateWheel() {
		let e = this.wheelPair;
		if (this.wheelButtons.forEach((t, n) => t.setAttribute("aria-pressed", String(e.includes(Object.keys(P)[n])))), !this.wheelPreview) return;
		if (this.wheelPreview.replaceChildren(), this.el("strong", e.map((e) => P[e].name).join(" + ") || "Chọn ấn thứ nhất", this.wheelPreview), e.length < 2) {
			this.el("small", e.length ? "Chọn ấn thứ hai" : "Chuột · phím mũi tên · cần trái + A", this.wheelPreview);
			return;
		}
		let t = this.pairSpell();
		if (t) {
			let e = this.el("img", "", this.wheelPreview);
			e.src = Tt("seal_" + t), e.alt = yn[t].name, this.el("small", yn[t].name + " · " + yn[t].cost + " khí", this.wheelPreview);
		} else this.el("small", "Chưa có công thức · thử ghép mất 4 khí và hai đá ấn", this.wheelPreview);
	}
	pairSpell() {
		return Object.keys(yn).find((e) => [...yn[e].runes].sort().join(":") === [...this.wheelPair].sort().join(":"));
	}
	releaseWheel() {
		if (!this.wheel || !this.open) return !1;
		if (this.wheelPair.length !== 2) return this.status.textContent = "Chọn đủ hai ấn để thi triển.", !0;
		let [e, t] = this.wheelPair, n = this.pairSpell();
		if (n) this.close(), this.c.cast(n, [e, t]);
		else {
			let n = {};
			for (let r of [e, t]) n["rune_stone_" + r] = (n["rune_stone_" + r] ?? 0) + 1;
			this.status.textContent = this.g.magic.pair(e, t, () => this.g.activeHomestead.pay(this.g.supplies, n)).message, this.wheelPair = [], this.updateWheel(), this.c.save();
		}
		return !0;
	}
	wheelPad(e) {
		if (!this.wheel || !this.open) return !1;
		if (e.pressed.includes(1) || e.pressed.includes(9)) return this.close(), !0;
		if (Math.hypot(e.x, e.z) > .3) {
			let t = Math.atan2(-e.x, e.z), n = (Math.round(t / (Math.PI / 4)) + 8) % 8;
			n !== this.wheelIndex && (this.wheelIndex = n, this.wheelButtons.forEach((e, t) => e.classList.toggle("pad-target", t === n)));
		}
		return e.pressed.includes(0) && this.pickRune(this.wheelIndex), !0;
	}
	dispose() {
		this.clearTimers(), this.dialog.remove();
	}
};
// src/openworld/water-view.ts
function Cr(e, t = {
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
// src/openworld/chapter-buff-hud.ts
var wr = class {
	root = document.createElement("div");
	slots = /* @__PURE__ */ new Map();
	temperature = null;
	temperatureValue = "";
	pixelIcon(e) {
		let t = document.createElement("i");
		return t.className = "buff-pixel-icon", t.style.backgroundPosition = -32 * e + "px 0", t.setAttribute("aria-hidden", "true"), t;
	}
	constructor() {
		this.root.className = "chapter-buffs", this.root.setAttribute("role", "group"), this.root.setAttribute("aria-label", "Hiệu ứng đang có"), document.querySelector(".vital")?.append(this.root);
	}
	update(e) {
		for (let [t, n] of this.slots) if (!e.magic.buffs.has(t)) {
			if (n.expiredUntil ??= e.survival.elapsed + 3, e.survival.elapsed >= n.expiredUntil) {
				n.element.remove(), this.slots.delete(t);
				continue;
			}
			n.element.classList.add("expiring", "expired"), n.time.textContent = "Hết", n.element.style.setProperty("--buff-remaining", "0%");
			let r = Pn[t]?.name ?? yn[t]?.name ?? "Hiệu ứng";
			n.element.title = r + " · đã hết hiệu lực", n.element.setAttribute("aria-label", n.element.title);
		}
		for (let [t, n] of e.magic.buffs) {
			let e = this.slots.get(t), r = Object.hasOwn(Pn, t), i = r ? Pn[t] : yn[t];
			if (!e) {
				let n = document.createElement("span"), i = document.createElement("img"), a = document.createElement("b");
				n.className = "chapter-buff";
				let o = {
					mana_potion: 0,
					lotus_soup: 1,
					rot_antidote: 2,
					honey: 4
				}[t];
				i.src = Tt(r ? t : "seal_" + t), i.alt = "", n.append(o === void 0 ? i : this.pixelIcon(o), a), this.root.append(n), e = {
					element: n,
					time: a
				}, this.slots.set(t, e);
			}
			e.expiredUntil = void 0, e.element.classList.remove("expired");
			let a = Math.ceil(n.remaining), o = i.name;
			e.element.title = o + " · " + a + " giây", e.element.setAttribute("aria-label", e.element.title), e.time.textContent = a + "s", e.element.style.setProperty("--buff-remaining", Math.min(100, n.remaining / Math.max(1, i.duration) * 100) + "%"), e.element.classList.toggle("expiring", n.remaining <= 3);
		}
		let t = e.survival.bodyTemperature, n = t < 35.5;
		if (n || t > 39) {
			this.temperature || (this.temperature = document.createElement("span"), this.temperature.className = "chapter-buff temperature-warning", this.root.append(this.temperature));
			let e = (n ? "cold" : "hot") + t.toFixed(1);
			if (this.temperatureValue !== e) {
				this.temperatureValue = e;
				let r = this.pixelIcon(n ? 5 : 3), i = document.createElement("b");
				i.textContent = t.toFixed(1) + "°", this.temperature.replaceChildren(r, i), this.temperature.title = (n ? "Cảnh báo lạnh · giữ ấm trước khi cạn thể lực" : "Cảnh báo nóng · tìm bóng râm hoặc nước") + " · " + t.toFixed(1) + "°C", this.temperature.setAttribute("aria-label", this.temperature.title);
			}
		} else this.temperature && (this.temperature.remove(), this.temperature = null, this.temperatureValue = "");
		this.root.hidden = e.dead || this.slots.size === 0 && !this.temperature;
	}
	dispose() {
		this.root.remove(), this.slots.clear();
	}
}, Tr = class {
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
	moon = document.createElement("span");
	buffs = new wr();
	constructor(e, t) {
		this.game = e, this.context = t, this.dialog.className = "story-dialog", this.dialog.tabIndex = -1, this.dialog.setAttribute("aria-label", "Nhật ký người mang Tàn Lửa"), this.dialog.addEventListener("close", () => {
			t.pause(this.dialog.open), t.save(), this.dialog.open || this.button.focus();
		}), this.dialog.addEventListener("cancel", (e) => {
			e.preventDefault(), this.close();
		}), document.body.append(this.dialog), this.button.id = "story-journal-toggle", this.button.textContent = "✧ Nhật ký · K", this.button.onclick = () => this.toggle(), document.body.append(this.button), this.mana.className = "story-mana", this.mana.innerHTML = "Nguyên khí <b></b><meter min=\"0\" max=\"50\" aria-label=\"Nguyên khí\"></meter>", document.querySelector(".vital")?.append(this.mana), this.moon.className = "story-moon", this.moon.setAttribute("role", "img"), document.getElementById("world-clock")?.after(this.moon), this.banner.className = "story-discovery", this.banner.hidden = !0, this.banner.setAttribute("role", "status"), document.body.append(this.banner), this.update();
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
		return this.open ? e.code === "Escape" || e.code === "KeyK" ? (e.preventDefault(), e.repeat || this.close(), !0) : ((e.code === "Space" || e.code === "KeyE") && this.advance && (e.preventDefault(), this.advance()), !0) : !1;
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
	renderClues() {
		let e = this.game, t = ft(e);
		this.element("p", t.length + "/10 dấu vết đã được ghi lại."), t.length || this.element("p", "Quan sát di vật, đọc bích họa và trò chuyện với những người còn nhớ chuyện cũ.");
		for (let n of t) {
			let t = this.element("article", "");
			t.className = "journal-clue";
			let r = this.element("img", "", t);
			if (r.src = Tt(n.art), r.alt = "", this.element("h3", n.title, t), this.element("p", n.text, t), n.id === "F7") for (let n of [...e.story.whispers].sort((e, t) => e - t)) this.element("p", On[n], t);
			this.action("Ghim nơi đã tìm thấy", () => {
				let t = It(n.id);
				this.context.toast(e.exploration.addPin(t.x, t.z, n.title) ? "Đã ghim dấu vết." : "Cần đặt chân tới ô đất này hoặc dọn bớt ghim."), this.context.save();
			}, t);
		}
	}
	renderWorldMap() {
		let e = this.game;
		if (!(e.story.sideDone.has("side:whisper") || e.story.completed.has("main:11_second_light"))) {
			this.element("h3", "Những vùng đất sau màn sương"), this.element("p", "Bảy tiếng vọng dưới Giếng Thì Thầm sẽ giúp bạn ghép lại bản đồ những vùng đất xa.");
			return;
		}
		let t = this.element("img", "");
		t.className = "chapter-world-map", t.src = "/openworld-art/chapter-ui/world-map-frame.png", t.alt = "Sơ đồ bảy vùng; các vùng chưa mở được phủ sương.", this.element("h3", "Rừng Khởi Nguyên · Chương 1"), this.element("p", e.story.completed.has("main:11_second_light") ? "Đèn Hiệu thứ hai đã thức. Rễ phong ấn Cổng Đông đã rút; hành trình tiếp theo chờ ở bên kia." : "Sương chưa tan trên những vùng đất xa. Bản phác thảo giữ lại những gì giếng đã kể.");
	}
	lines(e, t, n) {
		this.journal = !1;
		let r = 0, i = () => {
			this.dialog.replaceChildren(), this.element("small", "RỪNG KHỞI NGUYÊN");
			let a = xr(e, this.game.story.completed.has("main:10_heart"));
			a && this.dialog.append(a), this.element("h2", e), this.element("p", t[r]).className = "story-dialogue-line";
			let o = () => {
				r + 1 < t.length ? (r++, i()) : (n?.(), this.game.progressStory(), this.context.save(), this.close());
			};
			this.advance = o, this.action(r + 1 < t.length ? "Tiếp · E / Space" : "Gấp lại", o), this.element("small", r + 1 + " / " + t.length + " · Esc để dừng");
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
			"Rồi nghe tiếng chuông trong rừng; đừng vội đuổi theo bóng tối.",
			"Ông kéo tay áo xuống. Trước khi bàn tay khuất đi, một ngọn lửa lam nhỏ lóe trên chiếc nhẫn đồng."
		], () => {
			this.game.story.mark("elder"), this.game.realm.quests.add("clue:f9");
		}), !0);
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
		let t = sn(e.survival.day);
		this.moon.style.backgroundPosition = -24 * t + "px 0", this.moon.title = this.moon.ariaLabel = an[t] + " · chu kỳ 8 ngày", this.buffs.update(e);
		let n = [
			e.story.events.size,
			e.story.completed.size,
			e.story.discovered.size,
			e.tutorial.current?.id,
			e.magic.runes.size,
			e.story.sideDone.size,
			e.story.shards.size,
			ft(e).length
		].join(":");
		n !== this.signature && (this.signature = n, this.open && this.journal && this.render());
	}
	render() {
		let e = this.game;
		this.dialog.replaceChildren(), this.element("small", "NGƯỜI MANG TÀN LỬA"), this.element("h2", "Nhật ký Khởi Nguyên");
		let t = this.element("nav", "");
		for (let [e, n] of [
			["journey", "Hành trình"],
			["places", "Địa danh"],
			["runes", "Ấn Văn"],
			["clues", "Dấu vết"],
			["world", "Thế giới"]
		]) this.action(n, () => {
			this.page = e, this.render();
		}, t).setAttribute("aria-pressed", String(this.page === e));
		if (this.page === "journey") {
			e.story.migrated && (this.element("p", "Rừng đã thay đổi. Hành trang và mái nhà cũ vẫn ở đây.").className = "story-note"), e.tutorial.current && (this.element("p", "Trước khi lên đường: " + e.tutorial.current.title + ". Các dấu vết bạn đã tìm thấy vẫn được ghi nhớ.").className = "story-note");
			for (let t of Mn) {
				let n = e.story.completed.has(t.id);
				if (!n && !e.story.available.includes(t)) continue;
				let r = this.element("article", "");
				if (this.element("h3", (n ? "✓ " : "◇ ") + t.title, r), this.element("p", t.text, r), !n) {
					let e = v(t.target);
					this.element("small", "Hướng ghi trong nhật ký: " + e.name + " (" + e.x + ", " + e.z + ")", r);
				}
			}
			this.element("h3", "Những chuyện trong rừng");
			for (let t of xn) {
				let n = this.element("article", "");
				if (this.element("h3", (e.story.sideDone.has(t.id) ? "✓ " : "◇ ") + t.title, n), this.element("p", t.text, n), t.id === "side:hunter_lost" && e.chapter.hunterTrail && (this.element("p", "Trang cuối của Khải: “Nếu tìm chiếc cung này, hãy lần sang sườn đông Đồi Sói.”", n), this.element("small", e.story.sideDone.has(t.id) ? "Khải đã được cứu." : "Cửa hang sói · (270, 300)", n)), t.id === "side:petrified" && e.story.petrified.size) {
					let t = this.element("details", "", n);
					this.element("summary", "Ký ức Đêm Tàn Lửa · " + e.story.petrified.size + "/5", t), At.forEach((n, r) => {
						e.story.petrified.has(r) && t.append(et(r));
					});
				}
				t.id === "side:moongate" && Array.from(e.story.constellationDays).slice(0, 3).forEach((e, t) => this.element("p", tn[t] + " · đêm " + e, n));
			}
			e.story.current || this.element("p", "Đã có một nơi để trở về. Trong giấc ngủ, tiếng chuông vẫn vọng từ phía bắc.");
		} else if (this.page === "clues") this.renderClues();
		else if (this.page === "world") this.renderWorldMap();
		else if (this.page === "places") {
			this.element("p", e.story.discovered.size + " / " + se.length + " địa điểm đã đặt chân tới.");
			for (let t of se) if (e.story.discovered.has(t.id)) {
				let n = this.element("article", "");
				this.element("h3", t.name, n), this.element("small", t.x + ", " + t.z, n);
				let r = this.element("a", "Tra trong bách khoa", n);
				r.href = "/adventure-encyclopedia.html?place=" + encodeURIComponent(t.code) + "#chapter-v4-codex", r.target = "_blank", r.rel = "noopener", this.action("Ghim lên bản đồ", () => {
					this.context.toast(e.exploration.addPin(t.x, t.z, t.name) ? "Đã ghim " + t.name + "." : "Cần khám phá đúng ô đất hoặc dọn bớt ghim trên bản đồ."), this.context.save();
				}, n);
			}
		} else {
			this.element("p", an[sn(e.survival.day)] + " · Ngày " + e.survival.day), this.element("h3", e.story.hasEmber ? "✧ Tàn Lửa · Cảm Mạch" : "Một ngọn lửa đang chờ"), this.element("p", e.story.hasEmber ? "Vật phẩm cốt truyện · giữ lại khi gục ngã. Ban đêm nhìn thấy Linh Mạch nối Đèn Hiệu với rừng." : "Tìm đọc bia Ấn Văn bên Đèn Hiệu."), e.chapter.meadowInsight && this.element("p", "Cảm ngộ Đồng Hoa · tốc độ học Ấn Văn +10%.");
			for (let t of e.magic.runes) if (Object.hasOwn(P, t)) {
				let e = P[t];
				this.element("h3", e.glyph + " · Ấn " + e.name);
			}
			this.element("p", "Cân Bằng Mạch · " + Math.round(e.story.leyBalance) + "/100. Trăng ngày 5–6: phép +10%; ngày 7–8: phép +25%."), this.element("small", "Ấn Văn: rune + môi chất + vật dẫn. Cần hiểu công thức trước khi thi triển.");
		}
		this.action("Đóng nhật ký · K / Esc", () => this.close());
	}
	dispose() {
		this.dialog.remove(), this.button.remove(), this.mana.remove(), this.banner.remove(), this.moon.remove(), this.buffs.dispose();
	}
}, Er = class {
	root = new l();
	field;
	sites = [];
	views = /* @__PURE__ */ new Map();
	region = "";
	pedestalMap = new h().load("/openworld-art/v39/lm_waystone_base.png");
	activeCrystal = new h().load("/openworld-art/v39/fx_waystone_crystal.png", () => {
		this.sleepingCrystal.needsUpdate = !0;
	});
	sleepingCrystal;
	elapsed = 0;
	constructor(e) {
		this.field = new ie(e), this.activeCrystal.colorSpace = E, this.activeCrystal.minFilter = this.activeCrystal.magFilter = k, this.activeCrystal.generateMipmaps = !1, this.activeCrystal.repeat.x = 1 / 8, this.sleepingCrystal = this.activeCrystal.clone(), this.pedestalMap.colorSpace = E, this.pedestalMap.magFilter = k;
	}
	nearby(e) {
		return this.sites.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4);
	}
	clearAt(e, t) {
		return this.sites.some((n) => Math.hypot(n.x - e, n.z - t) < 5);
	}
	update(e, t, n, i = 0) {
		if (this.root.visible = t, !t) return;
		this.elapsed += i, this.activeCrystal.offset.x = Math.floor(this.elapsed * 4) % 8 / 8;
		let a = Math.floor(e.x / 48) + ":" + Math.floor(e.z / 48) + ":" + n.size;
		if (this.region !== a) {
			this.region = a;
			let t = new Map(this.field.around(e.x, e.z).map((e) => [e.id, e]));
			for (let r of n.values()) Math.abs(r.x - e.x) < 512 && Math.abs(r.z - e.z) < 512 && t.set(r.id, r);
			this.sites = [...t.values()];
			let i = new Set(this.sites.map((e) => e.id));
			for (let [e, t] of this.views) i.has(e) || (this.release(t), this.views.delete(e));
			for (let e of this.sites) if (!this.views.has(e.id)) {
				let t = new l();
				t.position.set(e.x, e.y, e.z);
				let n = (e, n, r, i, a, o, s) => {
					let c = new j(new fe(e, n, r), new Ae({
						color: s,
						roughness: 1
					}));
					c.position.set(i, a, o), c.castShadow = c.receiveShadow = !0, t.add(c);
				};
				if (e.kind === "waystone") {
					let e = new y(new r({
						map: this.pedestalMap,
						transparent: !0,
						alphaTest: .25
					}));
					e.scale.set(3.25, 2.1, 1), e.center.set(.5, .21), t.add(e);
					let n = new j(new ge(1.91, 2, 32), new A({
						color: "#9ff3ec",
						transparent: !0,
						opacity: .7,
						depthWrite: !1
					}));
					n.rotation.x = -Math.PI / 2, n.position.y = .08, n.name = "activation-ring", t.add(n);
					let i = new y(new r({
						map: this.sleepingCrystal,
						transparent: !0,
						alphaTest: .2
					}));
					i.scale.set(1.7, 1.7, 1), i.position.y = 1.9, i.name = "waystone-crystal", t.add(i);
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
			e instanceof y && e.material.dispose(), e instanceof j && (e.geometry.dispose(), e.material.dispose());
		}), e.removeFromParent();
	}
	dispose() {
		this.activeCrystal.dispose(), this.sleepingCrystal.dispose(), this.pedestalMap.dispose();
		for (let e of this.views.values()) this.release(e);
		this.root.removeFromParent();
	}
}, Dr = class {
	root = new l();
	views = /* @__PURE__ */ new Map();
	update(e, t) {
		this.root.visible = t;
		let n = new Set(e.map((e) => e.id));
		for (let [e, t] of this.views) n.has(e) || (t.geometry.dispose(), t.material.dispose(), t.removeFromParent(), this.views.delete(e));
		for (let t of e) {
			let e = this.views.get(t.id);
			e || (e = new j(t.kind === "blast" ? new ge(3.25, 3.5, 40) : new Je(.24, 0), new A({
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
	root = new l();
	bobber;
	line;
	time = 0;
	constructor() {
		this.bobber = new j(new fe(.14, .24, .14), new A({ color: "#f4b35b" })), this.line = new te(new ke().setFromPoints([new x(), new x()]), new o({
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
	let i = p(Se(20261125, Math.round(t), Math.round(n), r)), a = [
		["wood", 1],
		["stone", 1],
		["fiber", 1],
		["branch", 1],
		["plank", 3],
		["cooked_mushroom", 8],
		["clay", 2],
		["charcoal", 4]
	];
	xe(t, n).id >= 2 && a.push(["ore", 5], ["coal", 3], ["copper_ore", 5], ["tin_ore", 5]), xe(t, n).id >= 3 && a.push(["ingot", 12], ["copper_ingot", 11], ["tin_ingot", 11]);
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
		let i = document.createElement("section"), a = document.createElement("strong"), o = document.createElement("div"), s = document.createElement("span"), c = document.createElement("p");
		i.className = "realm-ley", a.textContent = "Cân Bằng Mạch", o.className = "realm-ley-bar", o.setAttribute("role", "meter"), o.setAttribute("aria-label", "Cân Bằng Mạch"), o.setAttribute("aria-valuemin", "0"), o.setAttribute("aria-valuemax", "100"), o.setAttribute("aria-valuenow", String(Math.round(e.story.leyBalance))), o.style.setProperty("--ley-value", e.story.leyBalance + "%"), s.textContent = Math.round(e.story.leyBalance) + "/100 · " + (e.story.leyBalance > 70 ? "Rừng khỏe mạnh" : e.story.leyBalance < 30 ? "Mạch suy yếu" : "Đang ổn định"), c.textContent = e.structures.filter((e) => e.kind === "rune_pillar").length + " Trụ Ấn Làng · Dâng Vụn Lam Tinh tại trụ để bồi hoàn cho rừng. Người Chăm Mạch giúp giữ cân bằng mỗi ngày có đủ lương thực.", i.append(a, o, s, c), this.dialog.append(i);
		let l = this.nearby();
		if (l.length > 1) {
			let e = document.createElement("nav");
			e.setAttribute("aria-label", "Chọn cư dân gần đây");
			for (let t of l) {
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
					a.textContent = Qe[i] + (r.special ? " · " + r.special : ""), n.appendChild(a);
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
		let u = document.createElement("input");
		if (u.maxLength = 32, u.placeholder = "Tên lãnh địa", u.value = t.name, u.setAttribute("aria-label", "Tên lãnh địa"), this.dialog.appendChild(u), this.button(this.dialog, "Thành lập · 40 gỗ / 30 đá / 10 ván / 6 dây", () => t.establish(u.value, !!e.house || t.owned.length > 0, this.pay)), t.level) {
			this.button(this.dialog, "Nâng cấp lãnh địa", () => e.upgradeRealm(this.pay));
			let n = document.createElement("p");
			n.textContent = `Ngân khố: ${t.treasury} đồng · Mỗi người nộp 3 đồng/ngày khi có lương thực.`, this.dialog.appendChild(n), this.button(this.dialog, "Nộp 100 đồng", () => t.transferMoney(100, !0)), this.button(this.dialog, "Rút 100 đồng", () => t.transferMoney(100, !1));
			let r = document.createElement("p");
			r.textContent = "Mỗi 2 cư dân dùng 1 thức ăn/ngày từ kho lãnh địa. Gửi nấm chín hoặc quả mọng trước khi nghỉ. Tiều phu: gỗ/cành; thợ mỏ: đá/sét; nông dân: quả/nấm; thợ: ván/dây; vệ binh: uy tín.", this.dialog.appendChild(r);
			for (let e of t.residents) {
				let n = document.createElement("label");
				n.textContent = e.name + " ";
				let r = document.createElement("select");
				for (let [e, t] of Object.entries(Pt)) {
					let n = document.createElement("option");
					n.value = e, n.textContent = t, r.appendChild(n);
				}
				r.value = e.role, r.onchange = () => {
					t.assign(e.id, r.value), this.save();
				}, n.appendChild(r), this.dialog.appendChild(n);
			}
			let i = document.createElement("select");
			i.setAttribute("aria-label", "Vật phẩm kho lãnh địa");
			for (let [e, n] of Object.entries(Qe)) {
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
				return "Đã chuyển " + Qe[r] + ".";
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
	root = new l();
	views = /* @__PURE__ */ new Map();
	direction = new x();
	axis = new x(1, 0, 0);
	rotation = new We();
	texture = null;
	time = 0;
	create(e) {
		if (e.kind === "bolt") {
			this.texture || (this.texture = new h().load("/openworld-art/v39/spell-bolt.png"), this.texture.colorSpace = E, this.texture.magFilter = this.texture.minFilter = k, this.texture.generateMipmaps = !1, this.texture.repeat.x = .25);
			let e = new y(new r({
				map: this.texture,
				transparent: !0,
				depthWrite: !1
			}));
			return e.scale.set(1.8, .9, 1), e;
		}
		let t = new l(), n = new j(new be(.025, .025, .7, 4), new A({ color: "#b88d5b" })), i = new j(new de(.08, .2, 3), new A({ color: "#d9e1e3" }));
		return n.rotation.z = i.rotation.z = -Math.PI / 2, i.position.x = .43, t.add(n, i), t;
	}
	update(e, t, n) {
		this.time += n;
		let r = new Set(e.map((e) => e.id));
		for (let [e, t] of this.views) r.has(e) || (this.release(t), this.views.delete(e));
		t.getWorldQuaternion(this.rotation).invert();
		for (let t of e) {
			let e = this.views.get(t.id);
			e || (e = this.create(t), this.root.add(e), this.views.set(t.id, e)), e.position.set(t.x, t.y, t.z), this.direction.set(t.vx, t.vy, t.vz).normalize(), e instanceof y ? (this.direction.applyQuaternion(this.rotation), e.material.rotation = Math.atan2(this.direction.y, this.direction.x)) : e.quaternion.setFromUnitVectors(this.axis, this.direction);
		}
		this.texture && (this.texture.offset.x = Math.floor(this.time * 14) % 4 / 4);
	}
	release(e) {
		e.traverse((e) => {
			e instanceof y ? e.material.dispose() : e instanceof j && (e.geometry.dispose(), e.material.dispose());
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
	airFilter = null;
	ambience = /* @__PURE__ */ new Map();
	ambientWait = 0;
	ambientNote = 0;
	musicClock = 0;
	trackName = "";
	fadingTracks = /* @__PURE__ */ new Set();
	fallsGain = null;
	fallsFilter = null;
	floatingWait = 0;
	async loadSamples(e) {
		await Promise.all([
			"woodland",
			"whisper",
			"pickup",
			"harvest",
			"craft",
			"build",
			"hurt",
			"forest-day",
			"forest-night",
			"ben-lau",
			"ruins",
			"swamp",
			"boss-rot",
			"boss-roots"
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
	updateTrack(e, t, n = "forest-day") {
		let r = this.samples.has(n) ? n : "woodland", i = this.samples.get(r), a = this.ctx;
		if (!a || !i || !this.master) return !1;
		if (!this.track || r !== this.trackName && !e) {
			if (this.track) {
				let e = this.track, t = this.trackGain;
				t.gain.setTargetAtTime(0, a.currentTime, .55), e.stop(a.currentTime + 2.5), this.fadingTracks.add(e), e.onended = () => {
					e.disconnect(), t.disconnect(), this.fadingTracks.delete(e);
				};
			}
			this.trackName = r, this.trackGain = a.createGain(), this.trackGain.gain.value = 0, this.track = a.createBufferSource(), this.track.buffer = i, this.track.loop = !0, this.track.connect(this.trackGain).connect(this.master), this.track.start();
			let e = this.track;
			e.onended = () => {
				e.disconnect(), this.track === e && (this.track = null, this.trackGain?.disconnect(), this.trackGain = null);
			};
		}
		e || (this.musicClock += t);
		let o = n.startsWith("boss") || this.musicClock % 180 < 120;
		return this.trackGain.gain.setTargetAtTime(e || !o ? 0 : this.music, a.currentTime, .8), !0;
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
		s.type = "highpass", s.frequency.value = 1300, this.wind = t.createGain(), this.rain = t.createGain(), this.wind.gain.value = this.rain.gain.value = 0, this.airFilter = o, a.connect(o).connect(this.wind).connect(this.master), a.connect(s).connect(this.rain).connect(this.master);
		let c = t.createBiquadFilter();
		c.type = "bandpass", c.frequency.value = 520, c.Q.value = .6;
		let l = t.createGain();
		l.gain.value = 0, a.connect(c).connect(l).connect(this.master), this.ambience.set("mountain", l), this.fallsFilter = t.createBiquadFilter(), this.fallsFilter.type = "bandpass", this.fallsFilter.frequency.value = 1800, this.fallsFilter.Q.value = .5, this.fallsGain = t.createGain(), this.fallsGain.gain.value = 0, a.connect(this.fallsFilter).connect(this.fallsGain).connect(this.master);
		for (let e of [
			"marsh",
			"ruin",
			"insects"
		]) {
			let n = t.createGain();
			n.gain.value = 0, n.connect(this.master), this.ambience.set(e, n);
		}
		let u = t.createOscillator();
		u.type = "sine", u.frequency.value = 98, u.connect(this.ambience.get("ruin")), u.start(), a.start(), this.loadSamples(t);
	}
	setVolume(e) {
		this.volume = Math.max(0, Math.min(1, e)), this.ctx && this.master && this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, .1);
	}
	update(e, t, n, r, i, a, o) {
		if (!this.ctx || !this.enabled) return;
		let s = this.ctx, c = a ? 0 : r ? .15 : 1;
		if (this.wind?.gain.setTargetAtTime(.035 * c, s.currentTime, .3), this.rain?.gain.setTargetAtTime(i ? .028 * c : 0, s.currentTime, .3), this.updateAmbience(e, o, r, a), !this.updateTrack(a, e, o?.score) && !a && this.music > 0 && (this.melody -= e, this.melody <= 0)) {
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
	updateAmbience(e, t, n, r) {
		let i = this.ctx;
		if (!i) return;
		let a = !r && !n && !!t, o = a && t.biome === "wetland", s = a && (t.biome === "highland" || t.biome === "taiga"), c = a && t.ruin, l = a && t.night && !s;
		for (let [e, t] of this.ambience) {
			let n = e === "marsh" ? o ? .055 : 0 : e === "mountain" ? s ? .06 : 0 : e === "ruin" ? c ? .018 : 0 : l ? .025 : 0;
			t.gain.setTargetAtTime(n, i.currentTime, .9);
		}
		this.airFilter?.frequency.setTargetAtTime(s ? 420 : 260, i.currentTime, 1.2);
		let u = a && t.falls ? Math.max(0, 1 - t.falls.distance / 30) : 0;
		if (this.fallsGain?.gain.setTargetAtTime(u * .16, i.currentTime, .35), this.fallsFilter?.frequency.setTargetAtTime(t?.falls?.reverse ? 650 : 1800, i.currentTime, .8), !a || (this.floatingWait -= e, t.floatingDistance !== void 0 && t.floatingDistance < 30 && this.floatingWait <= 0 && (this.floatingWait = 5, this.tone(392, .025 * (1 - t.floatingDistance / 30), 1.5)), this.ambientWait -= e, this.ambientWait > 0)) return;
		this.ambientWait = o ? 2.4 : l ? 1.6 : 4;
		let d = this.ambientNote++;
		if (o && (this.ambientTone("marsh", 105 + d % 3 * 24, 74, .28, 0), this.ambientTone("marsh", 180, 65, .15, .32)), l) for (let e = 0; e < 3; e++) this.ambientTone("insects", 4100 + d % 4 * 170, 3900, .065, e * .13);
	}
	ambientTone(e, t, n, r, i) {
		let a = this.ctx, o = this.ambience.get(e);
		if (!a || !o) return;
		let s = a.createOscillator(), c = a.createGain(), l = a.currentTime + i;
		s.type = "sine", s.frequency.setValueAtTime(t, l), s.frequency.exponentialRampToValueAtTime(n, l + r), c.gain.setValueAtTime(1e-4, l), c.gain.exponentialRampToValueAtTime(.7, l + .015), c.gain.exponentialRampToValueAtTime(1e-4, l + r), s.connect(c).connect(o), s.start(l), s.stop(l + r + .01), s.onended = () => {
			s.disconnect(), c.disconnect();
		};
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
	spell(e) {
		this.enabled && this.tone({
			light: 659.25,
			grow: 523.25,
			shield: 392,
			bind: 293.66,
			bolt: 880,
			sight: 783.99,
			gate: 1046.5,
			root_bridge: 349.23
		}[e] ?? 440, .04, e === "gate" ? .8 : .35);
	}
	puzzle() {
		this.enabled && (this.tone(523.25, .045, .7), this.tone(783.99, .025, 1));
	}
	omen(e) {
		if (this.enabled) for (let t of e === "mother" ? [
			261.63,
			329.63,
			392
		] : [523.25, 783.99]) this.tone(t, .025, e === "mother" ? 2.8 : 1.6);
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
		this.track?.stop(), this.track?.disconnect(), this.trackGain?.disconnect();
		for (let e of this.fadingTracks) e.onended = null, e.disconnect();
		this.fadingTracks.clear(), this.track = null, this.trackGain = null, this.ambience.clear(), this.airFilter = this.fallsFilter = null, this.fallsGain = null, this.wind = this.rain = this.master = null, this.samples.clear(), this.ctx?.close(), this.ctx = null;
	}
}, Pr = class {
	game;
	field;
	root = new l();
	geometry = new T(.85, .85);
	texture = new h().load("/openworld-art/origin-life/creature_bee.png");
	material;
	mesh;
	matrix = new O();
	position = new x();
	scale = new x();
	rotation = new We();
	time = 0;
	constructor(e, t) {
		this.game = e, this.field = t, this.texture.colorSpace = E, this.texture.minFilter = this.texture.magFilter = k, this.texture.generateMipmaps = !1, this.texture.repeat.x = .25, this.material = new A({
			map: this.texture,
			transparent: !0,
			alphaTest: .2,
			depthWrite: !1
		}), this.mesh = new S(this.geometry, this.material, 24), this.mesh.count = 0, this.mesh.frustumCulled = !1, this.root.add(this.mesh);
	}
	update(e, t, n) {
		this.time += e;
		let r = this.game, i = r.survival.hour >= 6 && r.survival.hour < 18;
		if (this.root.visible = r.itemSpace === "outside", !this.root.visible) return;
		n.getWorldQuaternion(this.rotation), this.texture.offset.x = Math.floor(this.time * 10) % 4 / 4;
		let a = 0, o = (e, t, n, r, i = !1) => {
			if (a >= 24) return;
			let o = this.time * (i ? 5 : 1.6) + r * 2.399, s = i ? .65 : .6 + r % 3 * .27;
			this.position.set(e + Math.sin(o) * s, n + Math.sin(o * 1.3 + r) * .2, t + Math.cos(o) * s), this.scale.setScalar(.85), this.matrix.compose(this.position, this.rotation, this.scale), this.mesh.setMatrixAt(a++, this.matrix);
		};
		if (i) for (let e of r.chapter.resources.nodes) {
			if (e.kind !== "nature_beehive" || Math.hypot(e.x - t.x, e.z - t.z) > 55 || !r.chapter.resources.available(e, r.survival.day, r.survival.hour)) continue;
			let n = this.field.heightAt(e.x, e.z) + 1;
			for (let t = 0; t < 5; t++) o(e.x, e.z, n, t);
		}
		let s = r.chapter.bees.state;
		if (s && Math.hypot(s.x - t.x, s.z - t.z) < 40) for (let e = 0; e < 5; e++) o(s.x, s.z, this.field.heightAt(s.x, s.z) + 1.15, e, !0);
		this.mesh.count = a, a && (this.mesh.instanceMatrix.needsUpdate = !0);
	}
	dispose() {
		this.geometry.dispose(), this.material.dispose(), this.texture.dispose(), this.mesh.dispose(), this.root.removeFromParent();
	}
}, Fr = class {
	field;
	session;
	root = new l();
	region = "";
	sites = [];
	views = /* @__PURE__ */ new Map();
	constructor(e, t) {
		this.field = e, this.session = t, this.sites = Ye(e.seed, t.position[0], t.position[1], e);
	}
	sync(e, t, n) {
		if (this.root.visible = !n, n) return;
		let r = Math.floor(e.x / 160) + ":" + Math.floor(e.z / 160);
		if (r !== this.region) {
			this.region = r, this.sites = Ye(this.field.seed, e.x, e.z, this.field);
			let t = new Set(this.sites.map((e) => e.id));
			for (let [e, n] of this.views) t.has(e) || (this.release(n), this.views.delete(e));
			for (let e of this.sites) {
				if (this.views.has(e.id)) continue;
				let t = new l();
				t.position.set(e.x, e.y, e.z);
				let n = (n, r, i, a) => {
					let o = Ft(n);
					if (!o) return;
					let s = new T(a, a);
					s.translate(0, a / 2, 0);
					let c = new j(s, f(o.map, o.normalMap));
					c.position.set(r, this.field.heightAt(e.x + r, e.z + i) - e.y, i), c.layers.set(1), c.name = n, t.add(c);
				};
				n("furn_chest", 0, 0, 2.4), e.kind === "ruin" ? (n("ruined-wall-arch", -3, -2, 4.8), n("ruined-wall-low", 3, -3, 4.8), n("ruin_pillar", -2, 3, 3.2)) : (n("furn_campfire", -3, 0, 2.5), n("furn_drying_rack", 2, -3, 3)), this.root.add(t), this.views.set(e.id, t);
			}
		}
		for (let [e, n] of this.views) for (let r of n.children) t.getWorldQuaternion(r.quaternion), r instanceof j && r.material instanceof Ae && r.material.color.set(this.session.lootedSites.has(e) ? "#8a8c75" : "#ffffff");
	}
	clearAt(e, t) {
		return this.sites.some((n) => Math.hypot(n.x - e, n.z - t) < 7);
	}
	nearby(e) {
		return this.sites.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4 && Math.abs(t.y - e.y) < .85);
	}
	interact(e) {
		let t = this.nearby(e);
		return t ? this.session.lootedSites.has(t.id) ? "Nơi này đã được tìm kiếm." : (this.session.lootedSites.add(t.id), t.kind === "ruin" && this.session.story.journalPages.size < 4 && (this.session.story.journalPages.add(t.id), this.session.story.journalPages.size === 4 && this.session.chapter.finishSide("side:tower_diary"), this.session.chapter.notices.push("Tìm thấy trang nhật ký " + this.session.story.journalPages.size + "/4.")), this.session.loot.spawn(Et(this.field.seed, t.id, [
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
			e instanceof j && (e.geometry.dispose(), e.material.dispose());
		}), e.removeFromParent();
	}
	dispose() {
		for (let e of this.views.values()) this.release(e);
		this.root.removeFromParent();
	}
}, Ir = class {
	get preview() {
		return typeof location < "u" && new URLSearchParams(location.search).get("preview") === "1";
	}
	root = new l();
	portal = new l();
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
		this.current = new Dn(e), this.root.add(this.current.root), this.indexKey = "forest-active-cave:" + e.seed, this.sync({
			x: 0,
			z: 0
		});
	}
	doorsAround(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of [
			...Xe(this.field.seed, e.x, e.z, this.field),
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
				e instanceof j && (e.geometry = e.geometry.clone(), e.material = e.material.clone());
			});
			let r = n.getObjectByName("cave-mouth"), i = un(this.field.seed, e);
			i && r instanceof j && (r.geometry.dispose(), r.material.dispose(), r.removeFromParent(), n.add(i)), n.position.set(e.x, this.field.heightAt(e.x, e.z), e.z), this.portal.add(n), this.markers.set(t, n);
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
		(n.position.x !== this.current.door.x || n.position.z !== this.current.door.z) && (this.current.dispose(), this.current = new Dn(t, {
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
				e && [e.x, e.z].every((e) => Number.isFinite(e) && Math.abs(e) < 1e6) && (this.current.dispose(), this.current = new Dn(this.field, e), this.root.add(this.current.root));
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
	faceCamera(e, t = 0) {
		this.current.faceCamera(e);
		for (let n of this.markers.values()) {
			let r = n.getObjectByName("cave-mouth");
			r && (e.getWorldQuaternion(r.quaternion), r instanceof j && r.material.emissiveMap && (r.material.emissiveIntensity = .3 + t * 1.3));
		}
	}
	release(e) {
		e.traverse((e) => {
			e instanceof j && (e.geometry.dispose(), e.material.dispose());
		}), e.removeFromParent();
	}
	dispose() {
		this.current.dispose();
		for (let e of this.markers.values()) this.release(e);
		this.root.removeFromParent(), this.portal.removeFromParent();
	}
}, Lr = class {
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
}, Rr = class {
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
function zr(e, t, n, r) {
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
var Br = class {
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
	hunterLead = document.createElement("button");
	summitSights = document.createElement("select");
	landmarkIcons = new Image();
	moonIcons = new Image();
	shownWaystones = /* @__PURE__ */ new Set();
	reveal = null;
	revealFrame = 0;
	get trackingHunter() {
		return this.session.chapter.hunterTrail && !this.session.story.sideDone.has("side:hunter_lost");
	}
	get open() {
		return this.dialog.open;
	}
	constructor(e, t, n, r) {
		if (this.session = e, this.field = t, this.landmarkIcons.onload = () => {
			this.open && this.draw();
		}, this.landmarkIcons.src = "/openworld-art/chapter-ui/landmark-icons.png", this.moonIcons.onload = () => {
			this.open && this.draw();
		}, this.moonIcons.src = "/openworld-art/chapter-ui/moon-phases.png", typeof Worker < "u") try {
			this.worker = new Worker(new URL(
				/* @vite-ignore */
				"/openworld/assets/map-worker-BBkP3TxL.js",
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
		}, s.append(c), this.hunterLead.type = "button", this.hunterLead.textContent = "Dấu vết Khải", this.hunterLead.hidden = !0, this.hunterLead.onclick = () => {
			this.center = { ...Ne }, this.span = 192, this.draw();
		}, s.append(this.hunterLead), this.summitSights.hidden = !0, this.summitSights.setAttribute("aria-label", "Địa danh nhìn thấy từ Vọng Phong"), this.summitSights.add(new Option("Từ đỉnh Vọng Phong", ""));
		for (let e of yt) this.summitSights.add(new Option(v(e).name, e));
		this.summitSights.onchange = () => {
			let e = this.summitSights.value;
			if (!e) return;
			let { x: t, z: n } = v(e);
			this.center = {
				x: t,
				z: n
			}, this.span = 192, this.summitSights.value = "", this.draw();
		}, s.append(this.summitSights);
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
		f.textContent = "Bắc ↑ · Xanh: rừng/thấp · Nâu nhạt: cao · Xanh lam: nước · Sáng/tối: cao độ và độ dốc · ▼ Bạn · ◆ Nhà · 21 hình địa danh riêng · Nét lam: Linh Mạch · ⌂ Làng · ⛏ Hang · ▲ Trụ · ○ Giếng · ★ Ghim";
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
		}, this.center = { ...this.position };
		let n = [...this.session.waystones.activated.values()].filter((e) => !this.shownWaystones.has(e.id));
		for (let e of n) this.shownWaystones.add(e.id);
		let r = n.sort((t, n) => Math.hypot(t.x - e.x, t.z - e.z) - Math.hypot(n.x - e.x, n.z - e.z))[0];
		this.reveal = r ? {
			x: r.x,
			z: r.z,
			start: t
		} : null, this.draw(), this.caption.dataset.firstDrawMs = (performance.now() - t).toFixed(2), this.dialog.showModal(), this.caption.dataset.openMs = (performance.now() - t).toFixed(2), this.reveal && this.animateReveal();
	}
	animateReveal() {
		cancelAnimationFrame(this.revealFrame);
		let e = () => {
			this.open && this.reveal && (this.draw(), this.reveal && (this.revealFrame = requestAnimationFrame(e)));
		};
		this.revealFrame = requestAnimationFrame(e);
	}
	close() {
		cancelAnimationFrame(this.revealFrame), this.reveal = null, this.dialog.close();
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
		let a = zr(n.bits, e, t);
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
				this.tiles.get(r) === i && i.revision === a && (i.canvas.getContext("2d").putImageData(new ImageData(zr(n.bits, e, t, this.field), 64, 64), 0, 0), this.open && this.draw());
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
		if (this.session.story.hasEmber) {
			t.strokeStyle = "#9ff3ec99", t.lineWidth = 1.5, t.beginPath();
			for (let e = 1; e < Ue.length; e++) {
				let a = v(Ue[e - 1]), o = v(Ue[e]), s = Math.ceil(Math.hypot(o.x - a.x, o.z - a.z) / 8);
				for (let e = 0; e < s; e++) {
					let c = e / s, l = (e + 1) / s, u = a.x + (o.x - a.x) * c, d = a.z + (o.z - a.z) * c, f = a.x + (o.x - a.x) * l, p = a.z + (o.z - a.z) * l;
					this.session.exploration.seen(u, d) && this.session.exploration.seen(f, p) && (t.moveTo((u - n) * i, (d - r) * i), t.lineTo((f - n) * i, (p - r) * i));
				}
			}
			t.stroke();
		}
		let a = (e, a, o, s, c = !1) => {
			if (!c && !this.session.exploration.seen(e, a)) return;
			let l = (e - n) * i, u = (a - r) * i;
			l < 8 || u < 8 || l > 504 || u > 504 || (t.fillStyle = "#142a26", t.fillRect(l - 9, u - 11, 18, 22), t.fillStyle = s, t.font = "bold 17px sans-serif", t.textAlign = "center", t.fillText(o, l, u + 6));
		}, o = (e, o = !1) => {
			if (!o && !this.session.exploration.seen(e.x, e.z)) return;
			let s = Math.round((e.x - n) * i), c = Math.round((e.z - r) * i);
			if (s < 12 || c < 12 || s > 500 || c > 500) return;
			let l = Number(e.code.slice(1, 3)) - 1;
			this.landmarkIcons.complete && this.landmarkIcons.naturalWidth > 0 ? (t.save(), this.session.story.discovered.has(e.id) || (t.filter = "grayscale(1)"), t.drawImage(this.landmarkIcons, l * 16, 0, 16, 16, s - 12, c - 12, 24, 24), t.restore()) : a(e.x, e.z, "✧", "#eacb78", o);
		};
		for (let e of this.session.exploration.poi.values()) e.kind === "landmark" && se.some((t) => t.id === e.id) || a(e.x, e.z, {
			town: "⌂",
			cave: "⛏",
			ruin: "▦",
			camp: "⚑",
			waystone: "▲",
			well: "○",
			pin: "★",
			landmark: "✧"
		}[e.kind], e.kind === "cave" ? "#c6adee" : "#eacb78");
		for (let e of se) (this.session.story.discovered.has(e.id) || this.session.story.hints.has(e.id)) && o(e, this.session.story.hints.has(e.id));
		for (let e of this.session.exploration.pins) a(e.x, e.z, "★", "#fff1b0");
		for (let e of this.session.realm.houses.values()) e.owned && a(e.x, e.z, "◆", "#f3c66b");
		if (this.hunterLead.hidden = !this.trackingHunter, this.trackingHunter && a(Ne.x, Ne.z, "!", "#ffcc87", !0), this.summitSights.hidden = !this.session.chapter.summitSurveyed, this.session.chapter.summitSurveyed) for (let e of yt) o(v(e), !0);
		if (o(v("L01")), this.session.house && a(this.session.house.x, this.session.house.z, "◆", "#f3c66b"), a(this.position.x, this.position.z, "▼", "#ff8571"), this.reveal) {
			let e = (performance.now() - this.reveal.start) / 1e3;
			e >= 1 ? this.reveal = null : (t.strokeStyle = "rgba(127,212,255," + (1 - e) + ")", t.lineWidth = 2, t.beginPath(), t.arc((this.reveal.x - n) * i, (this.reveal.z - r) * i, Math.max(1, e * 60 * i), 0, Math.PI * 2), t.stroke());
		}
		let s = sn(this.session.survival.day);
		this.moonIcons.complete && this.moonIcons.naturalWidth > 0 && (t.fillStyle = "#15211f", t.fillRect(472, 4, 36, 36), t.drawImage(this.moonIcons, s * 24, 0, 24, 24, 478, 10, 24, 24)), this.caption.textContent = an[s] + " · " + Math.round(this.position.x) + ", " + Math.round(this.position.z) + " · Khung " + Math.round(this.span) + " × " + Math.round(this.span) + " · " + this.session.exploration.cells.size + " ô đã khám phá", this.caption.dataset.renderMs = (performance.now() - e).toFixed(2), new URLSearchParams(location.search).get("debug") === "1" && (this.caption.textContent += " · Vẽ " + this.caption.dataset.renderMs + " ms"), this.pinList.replaceChildren();
		for (let e of this.session.exploration.pins) {
			let t = document.createElement("button");
			t.textContent = "★ " + e.label + " (" + e.x + ", " + e.z + ") ×", t.onclick = () => {
				this.session.exploration.removePin(e.id), this.draw();
			}, this.pinList.append(t);
		}
	}
	dispose() {
		cancelAnimationFrame(this.revealFrame), this.landmarkIcons.onload = this.moonIcons.onload = null, this.worker?.terminate(), this.worker = null, this.tiles.clear(), this.dialog.remove(), this.button.remove();
	}
}, Vr = {
	maxHp: "Máu tối đa",
	attack: "Công",
	defense: "Giáp",
	moveFactor: "Tốc độ",
	warmth: "Độ ấm",
	bagSlots: "Sức chứa"
}, Hr = (e, t) => e === "moveFactor" ? Math.round(t * 100) + "%" : e === "warmth" ? (Math.round(t * 10 + 2 ** -52) / 10).toFixed(1) : Math.round(t) + (e === "bagSlots" ? " ô" : ""), Ur = class {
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
		for (let e of Wn) {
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
		this.tooltip.hidden = !t, t && (this.tooltip.textContent = M[t.id].name + " · " + jt[bt(t.id)] + " · Bền " + t.durability + "/" + M[t.id].durability + (t.durability <= 0 ? " · ĐÃ HƯ" : "")), this.stats();
	}
	update() {
		let e = this.session.survival;
		for (let [t, n] of this.slots) {
			let r = e.equipment[t], i = tt(t);
			n.replaceChildren();
			let a = document.createElement("small");
			if (a.textContent = jt[t] + (e.progress.level < i ? " · " + i : ""), n.append(a), n.classList.toggle("empty", !r), n.classList.toggle("broken", !!r && r.durability <= 0), r) {
				let e = document.createElement("img");
				e.src = Tt(r.id === "bark_vest" ? "bark_coat" : r.id), e.alt = M[r.id].name, n.append(e), n.title = e.alt + " · Bấm để tháo";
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
				}[t], n.append(r), n.title = jt[t] + (e.progress.level < i ? " · Mở cấp " + i : " · Chưa trang bị");
			}
			n.setAttribute("aria-label", jt[t] + ": " + (r ? M[r.id].name : "trống") + (e.progress.level < i ? " · Khóa cấp " + i : ""));
		}
		this.progress.replaceChildren();
		let t = e.progress, n = document.createElement("h3");
		n.textContent = "Cấp " + t.level;
		let r = document.createElement("progress");
		r.max = Rt(t.level), r.value = t.xp, r.setAttribute("aria-label", "Kinh nghiệm");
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
		for (let [e, r] of Object.entries(Vr)) {
			let i = e, a = n?.find((e) => e.key === i), o = document.createElement("tr");
			for (let e of [
				r,
				Hr(i, t[i]),
				a ? Hr(i, a.after) : "—"
			]) {
				let t = document.createElement("td");
				t.textContent = e, o.append(t);
			}
			let s = document.createElement("td");
			s.className = a && a.delta ? "stat-delta " + (a.delta > 0 ? "positive" : "negative") : "", s.textContent = a?.delta ? (a.delta > 0 ? "+" : "−") + Hr(i, Math.abs(a.delta)) : "—", o.append(s), this.statTable.append(o);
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
		let t = this.session.survival, n = st(this.session.avatar, "walk", this.direction, 0);
		n && e.drawImage(n.map.image, 0, 0, 320, 320);
		for (let n of t.armorItems) {
			let t = Nt(n.id, bt(n.id), this.direction, 0, "walk");
			t && e.drawImage(t.map.image, 0, 0, 320, 320);
		}
	}
}, Wr = (e) => {
	let t = document.createElement("img");
	return t.src = e, t.alt = "", t.draggable = !1, t;
};
function Gr(e) {
	let t = {
		water: "glass_bottle",
		bark_vest: "bark_coat"
	}[e] ?? e;
	return Tt(t);
}
var Kr = class {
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
		r.dataset.tab = "character", r.textContent = "Nhân vật", this.root.querySelector(".bag-tabs").prepend(r), this.sheet = new Ur(e, (e) => t.use("gear:" + e), () => {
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
			n.textContent = "Tiếp 1 " + Qe[e] + " vào lò", n.onclick = () => t.fuel(e), this.root.querySelector(".bag-actions").appendChild(n);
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
		return Object.hasOwn(Qe, e) || this.session.survival.gear.some((t) => `gear:${t.uid}` === e);
	}
	describe(e) {
		let t = this.session.survival.gear.find((t) => `gear:${t.uid}` === e);
		if (t) {
			let e = M[t.id];
			return {
				id: t.id,
				name: e.name,
				count: 1,
				note: `${bt(t.id) === "tool" ? "Công cụ khai thác · không cộng công chiến đấu" : "Công " + e.attack} · Giáp ${e.defense} · Độ bền ${t.durability}/${e.durability}${t.durability <= 0 ? " · ĐÃ HƯ" : ""}` + (t.id.startsWith("fishing_rod") ? " · Dùng mồi ấu trùng gỗ hoặc hạt cỏ. Đứng ở bờ, bấm gần cá, chờ phao chìm rồi R để kéo. WASD để di chuyển." : ""),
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
		let n = dt[e];
		return {
			id: e,
			name: Qe[e] ?? "Ô trống",
			count: this.session.activeHomestead.stock(this.session.supplies)[e] ?? 0,
			note: [
				nt(e),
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
		i.type = "button", i.className = `item-slot${r.broken ? " broken" : ""}`, i.title = `${r.name}\n${r.note}`, i.classList.toggle("rare", (dt[r.id]?.rarity ?? "").includes("Hiếm")), i.classList.toggle("equipped", this.session.survival.isEquipped(e.slice(5))), i.setAttribute("aria-label", `${r.name}, ${r.count}, ${r.note}`), i.draggable = !0, i.appendChild(Wr(Gr(r.id)));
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
			e.className = "item-durability", e.min = 0, e.max = M[o.id].durability, e.value = o.durability, e.title = r.note, i.appendChild(e);
		}
		let s = document.createElement("small");
		return s.textContent = r.name, i.appendChild(s), i.addEventListener("dragstart", (t) => {
			t.dataTransfer?.setData("text/plain", e), t.dataTransfer && (t.dataTransfer.effectAllowed = "copy");
		}), i.addEventListener("click", () => {
			this.selectedRef = e, this.root.querySelector("#consume-item").disabled = !e.startsWith("furn_") && !Ct(e) && !Mt(e) && ![
				"bandage",
				"antidote",
				"torch",
				"clean_water",
				"glass_bottle",
				"mana_potion",
				"rot_antidote",
				"spirit_water",
				"rot_mushroom",
				"lotus_soup",
				"honey",
				...Object.keys(Qe).filter((e) => e.startsWith("seal_"))
			].includes(e) || r.count <= 0, this.root.querySelector("#discard-item").disabled = !1, document.getElementById("item-name").textContent = r.name, document.getElementById("item-description").textContent = r.note, e.startsWith("gear:") && (this.actions.use(e), this.signature = "", this.render());
		}), i;
	}
	recipe(e, t, n, r, i, a, o = 1) {
		let s = this.session.chapter.recipeAllowed(t);
		if (!s) {
			if (this.tab === "craft" && this.onlyAvailable) return;
			r = "Chưa học công thức · " + r;
		}
		t === "plan_rune_bench" && (r = "Mộc Linh trao sau Tiếng Chuông; không tự chế bản vẽ."), this.tab === "craft" && (n = this.session.recipeCost(t, Object.hasOwn(M, t) ? "gear" : "process", this.actions.craftStock()));
		let c = Bt[t]?.requires ?? [], l = s && c.every((e) => this.actions.station(e)) && (!a || this.actions.station(a)) && Object.entries(n).every(([e, t]) => (this.actions.craftStock()[e] ?? 0) >= t);
		if (this.tab === "craft" && this.onlyAvailable && !l) return;
		let u = Bt[t];
		if (this.tab === "craft" && this.craftFilter !== "all" && u?.kind !== this.craftFilter) return;
		let d = document.createElement("button");
		d.type = "button", d.className = "recipe-card", d.classList.toggle("recipe-locked", !l), d.appendChild(Wr(Gr(t)));
		let f = document.createElement("strong");
		f.textContent = e, d.appendChild(f);
		let p = document.createElement("span");
		p.textContent = fn(n), d.appendChild(p);
		let m = document.createElement("small");
		m.textContent = r + (c.length ? " + " + c.map((e) => vt[e] ?? e).join(", ") : "") + " · " + (Bt[t]?.seconds ?? 15) + " giây", d.appendChild(m), d.addEventListener("click", () => this.showRecipe(e, t, n, r, i, a, o)), this.recipes.appendChild(d);
	}
	showRecipe(e, t, n, r, i, a, o = 1) {
		this.tab === "craft" && (n = this.session.recipeCost(t, Object.hasOwn(M, t) ? "gear" : "process")), this.preview.replaceChildren();
		let s = document.createElement("h3");
		s.textContent = e;
		let c = document.createElement("p");
		c.textContent = r, this.preview.append(s, c);
		let l = document.createElement("div");
		l.className = "craft-pipeline" + (a === "rune_bench" ? " rune-bench-pipeline" : "");
		let u = this.actions.craftStock(), d = !0;
		for (let [e, t] of Object.entries(n)) {
			if (t <= 0) continue;
			let n = document.createElement("div");
			n.className = "craft-input", n.appendChild(Wr(Gr(e)));
			let r = document.createElement("span");
			r.textContent = (e === "stream_water" ? "Nước tại bể / nguyên liệu" : Qe[e]) + ": " + u[e] + "/" + t, u[e] < t && (d = !1, n.classList.add("missing")), n.appendChild(r), l.appendChild(n);
		}
		let f = document.createElement("span");
		f.className = "craft-arrow", f.textContent = "→", l.appendChild(f);
		let p = document.createElement("div");
		p.className = "craft-output", p.appendChild(Wr(Gr(t)));
		let m = document.createElement("strong");
		m.textContent = o + " × " + (Qe[t] ?? e), p.appendChild(m), l.appendChild(p);
		let h = document.createElement("button");
		h.type = "button", h.className = "craft-confirm";
		let g = (!a || this.actions.station(a)) && (Bt[t]?.requires ?? []).every((e) => this.actions.station(e));
		h.disabled = !d || !g || r === "Đã học", l.classList.toggle("ready", d && g), h.textContent = g ? d ? this.tab === "build" ? "Chọn vị trí xây" : "Ghép / chế tạo" : "Chưa đủ nguyên liệu" : "Đến gần đúng trạm", h.addEventListener("click", () => {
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
				r.appendChild(Wr(Gr(e.id))), r.title = `${n + 1} · ${e.name}\n${e.note}`, r.setAttribute("aria-label", `${n + 1} · ${e.name}`);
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
		}[this.tab], this.root.querySelector("#consume-item").disabled = !this.selectedRef || !this.selectedRef.startsWith("furn_") && !Ct(this.selectedRef) && !Mt(this.selectedRef) && ![
			"bandage",
			"antidote",
			"torch",
			"clean_water",
			"glass_bottle",
			"mana_potion",
			"rot_antidote",
			"spirit_water",
			"rot_mushroom",
			"lotus_soup",
			"honey",
			...Object.keys(Qe).filter((e) => e.startsWith("seal_"))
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
			let r = e.survival.armorItems.find((e) => M[e.id].slot === t), i = document.createElement("button");
			i.type = "button", i.className = "equipment-slot", i.textContent = n, r ? (i.appendChild(Wr(Gr(r.id))), i.title = M[r.id].name, i.addEventListener("click", () => {
				this.actions.use("gear:" + r.uid), this.signature = "", this.render();
			})) : i.setAttribute("aria-label", n + " chưa trang bị"), c.appendChild(i);
		}
		this.grid.replaceChildren();
		for (let t of e.survival.gear) this.grid.appendChild(this.slot(`gear:${t.uid}`));
		for (let [n, r] of Object.entries(t)) if (r > 0) {
			if (e.debugInventory) this.grid.appendChild(this.slot(n));
			else for (let e = r; e > 0; e -= Ln(n)) this.grid.appendChild(this.slot(n, Math.min(e, Ln(n))));
		}
		let l = this.root.querySelector(".chapter-pouch");
		l || (l = document.createElement("section"), l.className = "chapter-pouch", this.root.querySelector(".bag-layout").after(l)), l.hidden = this.tab !== "bag", l.replaceChildren();
		let u = document.createElement("h3");
		u.textContent = "Vật phẩm truyện · giữ lại khi gục ngã", l.append(u);
		for (let t of Cn(e)) {
			let e = document.createElement("span");
			e.className = "chapter-pouch-item", e.append(Wr(Tt(t.id)), document.createTextNode(t.name + (t.count > 1 ? " ×" + t.count : ""))), l.append(e);
		}
		for (this.root.querySelector("#bag-capacity").textContent = e.debugInventory ? "Chế độ thử · túi không giới hạn" : e.inventorySlotsUsed() + " / " + e.survival.bagCapacity + " ô · vật phẩm xếp chồng theo loại"; this.grid.children.length < Math.ceil(Math.max(32, this.grid.children.length) / 8) * 8;) {
			let e = document.createElement("span");
			e.className = "item-slot empty-slot", e.setAttribute("aria-hidden", "true"), this.grid.appendChild(e);
		}
		if (this.recipes.replaceChildren(), this.root.querySelector(".recipe-filters").toggleAttribute("hidden", this.tab !== "craft"), this.root.querySelector("#craft-queue").textContent = e.craftJobs.length ? "Đang chế: " + e.craftJobs.map((t) => (Bt[t.id]?.name ?? t.id) + " · " + Math.ceil(t.remaining) + "s" + (e.craftBlocked(t) ? " · Hết nhiên liệu" : e.craftRate(t) < 1 ? " · Mưa: nấu chậm 50%" : "")).join(" | ") : "Chưa có món đang chế", this.tab === "craft") {
			for (let [e, t] of Object.entries(M)) {
				if (e === "bark_vest") continue;
				let n = t.station === !0 ? "workbench" : String(t.station);
				this.recipe(t.name, e, t.cost, "Cần " + (vt[n] ?? n), () => this.actions.craft(e, "gear"), n, Bt[e]?.count ?? 1);
			}
			for (let [t, n] of Object.entries(mn)) this.recipe(n.name, t, e.recipeCost(t, "process", this.actions.craftStock()), `Cần ${vt[n.station]}`, () => this.actions.craft(t, "process"), n.station, Object.values(n.output)[0]);
			if (!this.recipes.children.length) {
				let e = document.createElement("p");
				if (e.className = "craft-empty", e.textContent = this.actions.station("workbench") ? "Chưa đủ vật liệu cho công thức. Bỏ lọc “Chế được bây giờ” để xem nguyên liệu cần tìm." : "Chưa có trạm chế tạo gần bạn. Bắt đầu bằng bàn thao tác: 6 gỗ + 2 đá; đặt tại đất trống. Đến gần bàn rồi quay lại đây.", this.recipes.append(e), !this.actions.station("workbench")) {
					let e = document.createElement("button");
					e.textContent = "Xây bàn thao tác đầu tiên", e.onclick = () => this.actions.build("workbench"), this.recipes.append(e);
				}
			}
		} else if (this.tab === "plans") for (let [t, n] of Object.entries(ot)) this.recipe(n.name, "plan_" + t, n.cost, e.activeHomestead.blueprints.has(t) ? "Đã học" : `Cần ${{
			workbench: "bàn thao tác",
			campfire: "lửa trại",
			forge: "lò rèn"
		}[n.station]}`, () => this.actions.craft(t, "blueprint"), n.station);
		else if (this.tab === "build") for (let [e, n] of Object.entries(zn)) this.recipe(n.name, e === "house" ? "house_hut" : "furn_" + e, e !== "house" && (t["furn_" + e] ?? 0) > 0 ? { ["furn_" + e]: 1 } : n.cost, e === "house" ? "Cần bản vẽ chòi lá" : ["bed", "chest"].includes(e) ? "Đặt trong nhà" : "Có thể đặt trong/ngoài nhà", () => this.actions.build(e));
		document.getElementById("room-details").textContent = e.house ? `${it[e.activeHomestead.tier].name} · Cấp ${e.activeHomestead.tier} · Nội thất ${e.activeHomestead.layout.width} × ${e.activeHomestead.layout.depth}` : "Chưa có nhà. Bắt đầu bằng bàn thao tác, lửa trại và bản vẽ chòi lá.";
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
}, qr = class {
	root = new l();
	views = /* @__PURE__ */ new Map();
	textures = /* @__PURE__ */ new Map();
	loader = new h();
	elapsed = 0;
	collected = [];
	space = "outside";
	collect(e) {
		let t = this.views.get(e);
		if (!t) return;
		let n = new j(t.sprite.geometry.clone(), t.sprite.material.clone());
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
			e.mesh.position.copy(e.start).lerp(new x(i.x, (i.y ?? 0) + .8, i.z), a), e.mesh.position.y += Math.sin(t * Math.PI) * .5, e.mesh.scale.setScalar(1 - t * .8), n.getWorldQuaternion(e.mesh.quaternion), t >= 1 && (e.mesh.removeFromParent(), this.disposeMesh(e.mesh), this.collected.splice(this.collected.indexOf(e), 1));
		}
		let a = e.filter((e) => e.space === t && Math.hypot(e.x - i.x, e.z - i.z) < 60), o = new Set(a.map((e) => e.id));
		for (let [e, t] of this.views) o.has(e) || (this.root.remove(t.root), this.disposeMesh(t.sprite), this.disposeMesh(t.ring), this.views.delete(e));
		for (let e of a) {
			let r = this.views.get(e.id);
			if (!r) {
				let t = e.quest ?? (e.gear ? e.gear.id : e.resource), n = e.quest === "item_white_mask" ? "/openworld-art/v39/mask-heartbeat.png" : Gr(t), i = this.textures.get(n);
				i || (i = this.loader.load(n), i.colorSpace = E, i.magFilter = k, e.quest === "item_white_mask" && (i.repeat.x = 1 / 8, i.minFilter = k, i.generateMipmaps = !1), this.textures.set(n, i));
				let a = new l();
				a.userData.born = this.elapsed;
				let o = new j(new T(.95, .95), new A({
					map: i,
					transparent: !0,
					alphaTest: .25,
					depthWrite: !1,
					side: 2
				}));
				o.layers.set(1);
				let s = new j(new ge(.27, .32, 20), new A({
					color: "#ecd58b",
					transparent: !0,
					opacity: .65,
					depthWrite: !1,
					side: 2
				}));
				s.rotation.x = -Math.PI / 2, s.position.y = .04, a.add(o, s), this.root.add(a), r = {
					root: a,
					sprite: o,
					ring: s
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
}, F = (e) => document.getElementById(e), I = (e, t) => {
	let n = F(e);
	n && n.textContent !== t && (n.textContent = t);
}, Jr = class {
	session;
	field;
	context;
	root = new l();
	paused = !0;
	saveConflict = !1;
	impactClock = new Lr();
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
	lamps = new en();
	fenceSignature = "";
	structureViews = /* @__PURE__ */ new Map();
	stationArtTime = 0;
	interior;
	realmWorld;
	realmPanel;
	projectileView = new Mr();
	sites;
	cave;
	wildlifeView = new Jt();
	caveFaunaView = new Jt();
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
	magicView = new hr();
	chapterCave;
	encounterView = new yr();
	storyUI;
	storyWorld;
	chapterUI;
	spellHeld = 0;
	spellTimer;
	spellTarget = null;
	groundView = new qr();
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
		this.paused = !0, this.destination = null, this.building = !1, F("adventure-menu").hidden = !1, I("menu-title", "Hành trình đã mở ở tab khác"), I("menu-description", "Phiên này đã dừng để giữ an toàn bản lưu mới. Đồ và công trình của phiên này được giữ trong bản phục hồi riêng.");
		let e = document.getElementById("reload-adventure-save");
		e || (e = document.createElement("button"), e.id = "reload-adventure-save", e.textContent = "Tải hành trình mới nhất", e.onclick = () => location.reload(), document.querySelector("#adventure-menu .menu-card").appendChild(e));
	}
	fishingView = new Or();
	farmView = new gn();
	farming = !1;
	planting;
	route = [];
	routeKey = "";
	jumpWait = 0;
	destination = null;
	travelTime = 0;
	summitBeat = -1;
	compassTime = 0;
	compassBearing = new x();
	compassCamera = new We();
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
	spawnCamera = null;
	spawnProjection = new x();
	reflectionRequested = !1;
	constructor(e, t, n) {
		this.session = e, this.field = t, this.context = n;
		let r = { checked: N.sound }, i = Gt(() => {
			r.checked = N.sound, this.audio.setVolume(N.volume), this.audio.music = N.music, this.started && this.audio.setEnabled(N.sound).catch(() => {});
		});
		document.querySelector("#adventure-menu .menu-card").append(i), this.audio.setVolume(N.volume), this.audio.music = N.music, this.root.add(this.lamps.root), this.landmarks = new Er(t), this.root.add(this.landmarks.root), this.beesView = new Pr(e, t), this.root.add(this.beesView.root), this.storyWorld = new cn(t, e), this.root.add(this.storyWorld.root, this.encounterView.root, this.magicView.root), this.sites = new Fr(t, e), this.root.add(this.sites.root, this.farmView.root, this.fishingView.root), this.cave = new Ir(t), this.root.add(this.wildlifeView.root, this.projectileView.root, this.caveFaunaView.root, this.caveHazards.root), this.memory = new fr(t, e), this.root.add(this.memory.root), this.interior = new kn(t.preset, e.homestead), this.interior.sync(), this.realmWorld = new Sn(t, e, () => n.colliders()), this.root.add(this.realmWorld.root), this.realmPanel = new jr(e, n.save, () => {
			this.paused = !1;
		}, n.toast, () => {
			let e = n.player().root.position;
			return this.realmWorld.npcs.filter((t) => Math.hypot(t.x - e.x, t.z - e.z) < 8);
		});
		let a = document.createElement("button");
		a.id = "realm-toggle", a.textContent = "♜ Lãnh địa · T", a.onclick = () => this.toggleRealm(), document.body.appendChild(a), window.addEventListener("keydown", (e) => {
			e.code !== "KeyT" || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || (this.landmarks.nearby(n.player().root.position)?.kind === "waystone" && !this.paused ? (this.travelHeld = !0, e.preventDefault()) : this.toggleRealm());
		}, { signal: this.buttons.signal });
		let o = /* @__PURE__ */ new Map(), s = (n, r) => {
			let i = Math.floor(n / 128) + ":" + Math.floor(r / 128), a = o.get(i);
			return a || (a = t.towns.around(n, r).filter((e) => t.townEligible(e)), o.size >= 256 && o.delete(o.keys().next().value), o.set(i, a)), !a.some((e) => Math.hypot(n - e.x, r - e.z) < e.radius + 3) && ![...e.realm.houses.values()].some((e) => Math.hypot(n - e.x, r - e.z) < 5 * it[e.home.tier].scale) && !e.structures.some((e) => Math.hypot(n - e.x, r - e.z) < 2.5);
		};
		t.waterLevelModifier = (t, n, r) => me(t, n, r, e.chapter.damChoice, e.worldGeneration);
		let c = (e, n) => t.groundHeightAt(e, n);
		t.platformHeightAt = (n, r, i) => this.realmWorld.dockHeight(n, r, i) ?? e.chapter.platformAt(n, r, i, t.preset.waterLevel, c), this.world = {
			spawnAllowed: s,
			visibleAt: (e, n) => !this.spawnCamera || (this.spawnProjection.set(e, t.heightAt(e, n) + 1, n).project(this.spawnCamera), Math.abs(this.spawnProjection.x) < 1.15 && Math.abs(this.spawnProjection.y) < 1.15 && Math.abs(this.spawnProjection.z) < 1),
			heightAt: (e, t) => this.movementTerrain.heightAt(e, t),
			waterLevel: t.preset.waterLevel,
			watercourseAt: (e, n) => t.watercourseAt(e, n),
			biomeAt: (e, n) => t.biomeAt(e, n),
			habitatAt: (e, n) => t.habitatAt(e, n),
			blocked: (e, t, r) => [...this.indoors ? [] : n.colliders(), ...this.getColliders()].some((n) => Math.hypot(e - n.x, t - n.z) < r + n.radius)
		}, e.initialize({
			...this.world,
			spawnAllowed: s,
			heightAt: (e, n) => t.heightAt(e, n)
		}), this.inventory = new Kr(e, {
			arrange: () => _.click(),
			fuel: (t) => this.transact(() => e.loadFuel(n.player().root.position, t)),
			sleep: () => this.transact(() => e.sleep(n.player().root.position)),
			craftStock: () => e.craftStock(n.player().root.position),
			fillWater: () => this.transact(() => e.fillWaterStation(n.player().root.position, this.world)),
			craft: (t, r) => this.transact(() => {
				let i = n.player().root.position;
				if (t === "flask") return e.craftFlask(i);
				let a = e.nearStations(i);
				return r === "gear" ? e.startCraft(t, "gear", i) : r === "process" ? e.startCraft(t, "process", i) : e.activeHomestead.makeBlueprint(t, e.supplies, a);
			}),
			build: (e) => {
				this.panelOpen && this.toggleInventory(), this.buildKind = e, this.building = !1, this.toggleBuild();
			},
			use: (e) => this.useItem(e),
			quick: (e) => this.useSlot(e),
			save: () => n.save(),
			interact: () => this.interact(),
			station: (t) => e.nearStation(t, n.player().root.position),
			discard: (t, r) => {
				this.transact(() => e.discard(t, r, n.player().root.position));
			},
			upgrade: () => this.transact(() => {
				let t = n.player().root.position;
				if (e.realm.active ? !e.realm.active.owned : !e.house || !e.indoors && Math.hypot(t.x - e.house.x, t.z - e.house.z) > 6) return "Vào đúng căn nhà thuộc sở hữu để nâng cấp.";
				let r = e.activeHomestead.upgrade(e.supplies);
				return this.interior.sync(), r;
			}),
			chest: (t) => this.transact(() => {
				let r = n.player().root.position;
				if (e.realm.active && !e.realm.active.owned) return "Rương thuộc về cư dân. Mua căn nhà để sử dụng.";
				let i = (e.indoors ? e.activeHomestead.interior.objects : e.structures).find((e) => ["chest", "barrel"].includes(e.kind) && Math.hypot(e.x - r.x, e.z - r.z) < 4);
				return i ? e.transferChest(i.id, t) : "Đứng gần rương trong nhà.";
			})
		}), this.map = new Br(e, t, () => this.toggleMap(), () => {
			this.paused = !1, n.save();
		}), this.storyUI = new Tr(e, {
			canOpen: () => this.started && !this.paused && !e.dead,
			pause: (e) => {
				this.saveConflict || (this.paused = e), this.destination = null, this.building = !1;
			},
			save: n.save,
			toast: n.toast
		}), this.chapterUI = new Sr(e, {
			trade: (e) => {
				this.paused = !0, this.realmPanel.show(e);
			},
			point: () => n.player().root.position,
			groundAt: (e, n) => t.groundHeightAt(e, n),
			outside: () => !this.indoors,
			canOpen: () => this.started && !this.paused && !e.dead,
			pause: (e) => {
				this.saveConflict || (this.paused = e), this.destination = null, this.building = !1;
			},
			save: n.save,
			toast: n.toast,
			bell: (e) => this.audio.bell(e),
			stoneHum: () => this.audio.stoneNote(-1),
			wellSound: () => this.audio.impact("whisper"),
			inspectReflection: () => {
				this.reflectionRequested = !0;
			},
			prophecy: () => {
				let t = n.player().root.position;
				if (!e.chapter.atWhisperWell(t)) return "Đến gần Giếng Thì Thầm để xin lời tiên tri.";
				let r = e.exploration, i = Ye(this.field.seed, t.x, t.z, this.field).filter((t) => !e.lootedSites.has(t.id)).map((e) => ({
					x: e.x,
					z: e.z,
					label: "Rương chưa mở"
				})), a = [
					[
						"L12",
						"phong",
						"Ấn Phong · Núi Vọng Phong"
					],
					[
						"L02",
						"re",
						"Ấn Rễ · Hang Rễ Cổ"
					],
					[
						"L06",
						"mon",
						"Ấn Môn · Vòng Đá"
					]
				].filter(([, t]) => !e.magic.runes.has(t)).map(([e, , t]) => ({
					...v(e),
					label: t
				})), o = [...i, ...a].filter((e) => !r.pins.some((t) => t.x === e.x && t.z === e.z)).sort((e, n) => Math.hypot(e.x - t.x, e.z - t.z) - Math.hypot(n.x - t.x, n.z - t.z))[0];
				return o ? r.pins.length >= 32 ? "Bản đồ đã đầy ghim." : e.activeHomestead.pay(e.supplies, { lam_crystal: 1 }) ? (r.reveal(o.x, o.z, 8), r.addPin(o.x, o.z, "Lời tiên tri · " + o.label), this.audio.impact("whisper"), "Đã ghim " + o.label + " lên bản đồ.") : "Cần 1 Lam Tinh." : "Giếng không tìm thấy dấu vết mới để ghim.";
			},
			plant: () => e.chapter.plantOrigin(n.player().root.position, this.world),
			cast: (e, t) => this.castSpell(e, t)
		}), this.chapterCave = new _r(e, this.cave, n.toast, n.save, (e) => this.chapterUI.crystal(e)), this.root.add(this.chapterCave.root), this.removeChapterTest = this.adminMode ? pr(e, (t) => {
			this.cave.active && this.cave.forceExit(n.player(), this.field), e.realm.leave(), e.homestead.leave(), e.story.dream.active && (e.chapter.leaveDream(!1), e.chapter.relocate = null), e.caveActive = !1, n.player().placeAt(t.x, t.z, this.field), this.destination = null, this.paused = !1;
		}, (e) => {
			if (!this.cave.active) return !1;
			let t = je(this.cave.layout), r = e === "entry" ? this.cave.layout.entry : e === "room" && this.cave.chapterRoom ? pe(this.cave.chapterRoom, 0, 2) : e === "sap" ? t[3] : e === "ore" ? Ce(this.cave.layout, this.cave.chapterRoom)[0] : t[0];
			return r ? (n.player().placeAt(r.x + (e === "room" ? -.7 : e === "entry" ? 0 : 1), r.z, this.cave.terrain), this.destination = null, !0) : !1;
		}) : () => {};
		let u = document.createElement("button");
		u.id = "chapter-spells-toggle", u.textContent = "✧ Ấn Văn · Z", u.onclick = () => this.chapterUI.spells(), document.body.append(u), e.exploration.reveal(e.position[0], e.position[1]), this.root.name = "adventure-gameplay";
		let d = Ft("torch");
		if (d) {
			let e = new T(.85, .85);
			e.translate(0, .3, 0), this.torchSprite = new j(e, f(d.map, d.normalMap)), this.torchSprite.layers.set(1), this.root.add(this.torchSprite);
		}
		this.root.add(this.groundView.root);
		let p = document.createElement("div");
		p.className = "farm-controls";
		let m = document.createElement("button");
		m.id = "farm-toggle", m.textContent = "V · Làm vườn", m.onclick = () => {
			this.paused || this.indoors || (this.farming = !this.farming, this.planting = void 0, this.building = !1, m.setAttribute("aria-pressed", String(this.farming)), n.toast(this.farming ? "Làm vườn · cầm xẻng rồi bấm đất để xới; chọn hạt trong túi để gieo." : "Đã rời chế độ làm vườn."));
		};
		let h = document.createElement("button");
		h.id = "water-farm", h.textContent = "Tưới luống", h.onclick = () => {
			this.paused || this.transact(() => e.waterFarm(n.player().root.position));
		}, p.append(m, h), document.body.appendChild(p), window.addEventListener("keydown", (e) => {
			e.code !== "KeyV" || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || m.click();
		}, { signal: this.buttons.signal });
		let g = document.createElement("div");
		g.className = "arrange-controls";
		let _ = document.createElement("button");
		_.id = "arrange-toggle", _.textContent = "J · Sắp xếp";
		let y = document.createElement("button");
		y.id = "pack-furniture", y.textContent = "Thu vào túi", y.hidden = !0;
		let b = document.createElement("span");
		b.hidden = !0, _.onclick = () => {
			this.panelOpen && this.toggleInventory(), !(!this.started || this.paused || this.cave.active) && (this.arranging = !this.arranging, this.selectedFurniture = null, this.building = !1, this.destination = null, _.setAttribute("aria-pressed", String(this.arranging)), n.toast(this.arranging ? "Bấm đồ đã đặt để chọn; bấm ô trống để di chuyển, hoặc Thu vào túi. WASD để tới gần, J để kết thúc." : "Đã kết thúc sắp xếp."));
		}, y.onclick = () => {
			this.selectedFurniture && (n.toast(e.packFurniture(this.selectedFurniture, n.player().root.position)), this.selectedFurniture = null, n.save());
		}, g.append(_, y, b), document.body.appendChild(g), window.addEventListener("keydown", (e) => {
			e.code !== "KeyJ" || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || _.click();
		}, { signal: this.buttons.signal });
		let x = document.createElement("div");
		x.className = "fishing-controls", x.hidden = !0;
		let S = document.createElement("button");
		S.id = "reel-fishing", S.onclick = () => this.transact(() => e.reelFishing(n.player().root.position, this.world));
		let ee = document.createElement("button");
		ee.textContent = "Thu dây", ee.onclick = () => this.transact(() => e.cancelFishing()), x.append(S, ee), document.body.appendChild(x);
		let te = document.createElement("button");
		te.id = "pickup-item", te.hidden = !0, te.type = "button", te.addEventListener("click", () => this.pickup(), { signal: this.buttons.signal }), document.body.appendChild(te), this.homeMarker = new j(new ge(4.7, 4.85, 48), new A({
			color: "#f6d07a",
			transparent: !0,
			opacity: .5,
			depthWrite: !1,
			side: 2
		})), this.homeMarker.rotation.x = -Math.PI / 2, this.homeMarker.position.y = t.heightAt(0, 0) + .04, this.root.add(this.homeMarker);
		for (let t of e.nodes) {
			let e = new l();
			e.position.set(t.x, t.y, t.z);
			let n = {
				pine_tree: "nature_pine",
				oak_tree: "nature_oak",
				boulder: "nature_boulder",
				mushroom: "nature_cap_mushroom",
				fiber_patch: "nature_grass",
				clay: "nature_clay_bank",
				iron_ore: "nature_iron"
			}[t.kind] ?? t.kind, r = bn(n, {
				kind: t.kind,
				density: 0,
				minHeight: -99,
				maxHeight: 99,
				maxSlope: 1,
				minSpacing: 1,
				scaleRange: [1, 1],
				colliderRadius: .65
			});
			for (let t of r.parts) {
				if (t.groundShadow) {
					t.material.dispose();
					continue;
				}
				let n = new j(t.geometry, t.material);
				n.userData.billboard = !!t.billboard, t.billboard && n.layers.set(1), e.add(n);
			}
			e.visible = !t.removed, this.root.add(e), this.nodeViews.set(t.id, e);
		}
		let C = (e, t) => F(e)?.addEventListener("click", t, { signal: this.buttons.signal });
		C("play-adventure", () => {
			if (e.dead) {
				let [r, i] = e.respawn();
				n.player().placeAt(r, i, t), n.save();
			}
			this.deathShown = !1, this.started = !0, this.paused = !1, F("adventure-menu").hidden = !0, this.audio.setEnabled(r.checked).catch(() => {}), n.save();
		});
		let w = () => {
			if (this.saveConflict || !this.adminMode || e.dead) return;
			if (new URLSearchParams(location.search).get("test") !== "1") {
				let e = new URL(location.href);
				e.searchParams.set("test", "1"), location.assign(e);
				return;
			}
			let t = e.grantTestResources(999);
			document.querySelector(".test-travel")?.removeAttribute("hidden"), this.renderHud(n.player().root.position), this.panelOpen && this.inventory.render(), this.isTestMode = !0, n.toast(t), this.started = !0, this.paused = !1, F("adventure-menu").hidden = !0;
		};
		document.getElementById("play-test-mode")?.addEventListener("click", w, { signal: this.buttons.signal }), document.getElementById("grant-test-resources")?.addEventListener("click", () => {
			this.adminMode && this.isTestMode && this.transact(() => e.grantTestResources(999));
		}, { signal: this.buttons.signal });
		let ne = [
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
		}, E = () => {
			if (!this.adminMode || !this.isTestMode) return;
			let t = ne.indexOf(e.survival.weather), r = ne[(t + 1) % ne.length];
			e.survival.setWeather(r, 600), this.renderHud(n.player().root.position), n.save(), n.toast(`Thời tiết: ${re[r]}`);
		}, ie = [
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
		document.getElementById("adventure-weather-btn")?.addEventListener("click", E, { signal: this.buttons.signal }), document.getElementById("adventure-time-btn")?.addEventListener("click", () => {
			if (!this.adminMode || !this.isTestMode) return;
			ae = (ae + 1) % ie.length;
			let t = ie[ae];
			e.survival.setTimeOfDay(t.hour), this.renderHud(n.player().root.position), n.save(), n.toast(`Thời gian: ${t.label}`);
		}, { signal: this.buttons.signal }), window.addEventListener("keydown", (e) => {
			e.code === "KeyN" && !e.repeat && this.started && !this.paused && E();
		}, { signal: this.buttons.signal }), C("pause-adventure", () => this.togglePause()), C("craft-axe", () => this.craft()), C("build-house", () => this.toggleBuild()), C("heal-player", () => this.heal()), C("drink-water", () => this.transact(() => e.survival.drink())), C("inventory-toggle", () => this.toggleInventory()), C("close-inventory", () => this.toggleInventory()), C("refill-water", () => this.transact(() => e.refill(n.player().root.position))), C("repair-gear", () => this.transact(() => (() => {
			let t = e.activeHomestead.stock(e.supplies), r = e.survival.repairAtStation(t, e.nearStations(n.player().root.position));
			return e.activeHomestead.assign(e.supplies, t), r;
		})())), C("cook-food", () => this.transact(() => e.startCraft("cooked_mushroom", "process", n.player().root.position))), C("enter-house", () => this.interact()), C("save-adventure", () => {
			n.save(), n.toast("Đã yêu cầu lưu hành trình. Xem trạng thái lưu bên dưới.");
		});
		let oe = document.createElement("div");
		oe.className = "test-travel", oe.hidden = !this.debug || !e.debugInventory;
		for (let [e, t] of [
			["town", "Làng / NPC"],
			["water", "Bờ sông"],
			["cave", "Cửa hang"]
		]) {
			let n = document.createElement("button");
			n.textContent = "Xem thử: " + t, n.onclick = () => this.testTravel(e), oe.appendChild(n);
		}
		document.querySelector("#adventure-menu .menu-card").appendChild(oe);
		for (let e of [
			"play-test-mode",
			"grant-test-resources",
			"adventure-weather-btn",
			"adventure-time-btn"
		]) {
			let t = F(e);
			t && (t.hidden = !this.adminMode || e === "grant-test-resources" && new URLSearchParams(location.search).get("test") !== "1");
		}
		let se = document.createElement("p");
		se.className = "seed-info", se.textContent = "Seed thế giới: " + t.seed + " · Địa hình v" + e.worldGeneration;
		let ce = document.createElement("button");
		ce.textContent = "Sao chép seed", ce.onclick = () => {
			navigator.clipboard.writeText(String(t.seed)).then(() => n.toast("Đã sao chép seed.")).catch(() => n.toast("Seed: " + t.seed));
		}, se.append(ce), document.querySelector("#adventure-menu .menu-card").append(se);
		let D = document.createElement("button");
		if (D.id = "download-feedback", D.textContent = "Tải báo cáo lỗi", D.onclick = () => {
			let n = {
				version: 39,
				storyVersion: 1,
				story: e.story.snapshot(),
				seed: t.seed,
				generation: e.worldGeneration,
				position: e.position,
				hp: e.hp,
				day: e.survival.day,
				realm: e.itemSpace,
				viewport: [innerWidth, innerHeight],
				settings: N,
				performance: document.getElementById("performance-readout")?.textContent,
				performanceTrip: document.getElementById("performance-trip")?.textContent,
				performanceCapture: Gn.snapshot()
			}, r = URL.createObjectURL(new Blob([JSON.stringify(n, null, 2)], { type: "application/json" })), i = document.createElement("a");
			i.href = r, i.download = "rung-khoi-nguyen-bao-cao.json", i.click(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
		}, document.querySelector("#adventure-menu .menu-card").append(D), this.debug) {
			let e = document.createElement("a");
			e.href = "/mapdev.html", e.textContent = "Kiểm tra bản đồ toàn vùng", e.target = "_blank", document.querySelector(".menu-links").append(e);
		}
		if (e.worldGeneration === 1 && !new URLSearchParams(location.search).has("test") && !new URLSearchParams(location.search).has("preview")) {
			let r = document.createElement("button");
			r.id = "upgrade-terrain", r.textContent = "Nâng cấp địa hình · giữ đồ và công trình", r.title = "Lưu một bản sao, giữ túi đồ và công trình, đưa bạn về trại rồi nạp địa hình mới.", r.onclick = () => {
				if (!this.saveConflict) try {
					let r = n.slotKey, i = localStorage.getItem(r);
					i && localStorage.setItem(r + ":before-terrain-v2", i), this.cave.active && this.cave.forceExit(n.player(), t), e.realm.leave(), e.homestead.leave(), e.worldGeneration = 2, e.pendingTerrainMigration = !0, e.position = [2.4, 2.4], n.player().placeAt(2.4, 2.4, t), this.started = !0, n.save(), JSON.parse(localStorage.getItem(r) ?? "{}").worldGeneration === 2 ? location.reload() : (e.worldGeneration = 1, n.toast("Chưa lưu được nâng cấp. Bản lưu cũ vẫn còn."));
				} catch {
					n.toast("Không đủ bộ nhớ để giữ bản sao. Chưa thay địa hình.");
				}
			}, document.querySelector("#adventure-menu .menu-card").append(r);
		}
		let le = document.createElement("div");
		le.id = "pickup-feed", le.setAttribute("role", "status"), le.setAttribute("aria-live", "polite"), le.hidden = !0, document.body.append(le), this.compass.className = "ember-compass", this.compass.hidden = !0, this.compassNeedle.src = "/openworld-art/v39/ember-compass-needle.png", this.compassNeedle.alt = "", this.compass.append(this.compassNeedle, this.compassText), document.querySelector(".quest-panel").append(this.compass);
		let ue = document.createElement("small");
		ue.id = "rot-hint", ue.setAttribute("role", "status"), ue.hidden = !0, document.querySelector(".vital").append(ue);
		let de = document.createElement("div");
		de.id = "health-hint", de.setAttribute("role", "status"), de.hidden = !0, document.querySelector(".vital").append(de);
		let O = document.createElement("button");
		O.id = "tutorial-next", O.textContent = "Đã hiểu · bước tiếp", O.onclick = () => {
			let t = e.tutorial.current;
			t && (e.tutorial.mark(t.id), e.progressStory(), n.save(), this.renderHud(n.player().root.position));
		}, document.querySelector(".quest-panel").append(O), window.addEventListener("keydown", (t) => {
			t.code === "Enter" && e.dead && !t.repeat && !(t.target instanceof HTMLInputElement) && !(t.target instanceof HTMLSelectElement) && (t.preventDefault(), F("play-adventure").click());
		}, { signal: this.buttons.signal }), window.addEventListener("keyup", (e) => {
			e.code === "KeyT" && (this.travelHeld = !1, this.travelProgress = 0);
		}, { signal: this.buttons.signal }), window.addEventListener("blur", () => {
			this.travelHeld = !1, this.travelProgress = 0, this.spellHeld = 0, this.spellPadHeld = !1, window.clearTimeout(this.spellTimer);
		}, { signal: this.buttons.signal });
		let fe = document.createElement("div");
		fe.id = "waystone-travel", fe.hidden = !0;
		let he = document.createElement("select");
		he.id = "waystone-destination", he.setAttribute("aria-label", "Trụ dịch chuyển đích");
		let _e = document.createElement("button");
		_e.id = "waystone-hold", _e.textContent = "Giữ để dịch chuyển · 3s", _e.onpointerdown = (e) => {
			this.travelHeld = !0, _e.setPointerCapture(e.pointerId);
		}, _e.onpointerup = _e.onpointercancel = () => {
			this.travelHeld = !1, this.travelProgress = 0;
		}, fe.append(he, _e), document.body.append(fe), this.adminMode && new URLSearchParams(window.location.search).get("test") === "1" && w(), e.dead || I("play-adventure", "Đang vào khu rừng…"), this.renderHud(n.player().root.position);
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
		} : e === "water" ? Cr(this.world) ?? {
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
		t.placeAt(i.x, i.z, this.field), this.session.position = [i.x, i.z], this.destination = null, this.building = !1, this.started = !0, this.paused = !1, F("adventure-menu").hidden = !0, this.isTestMode = !0;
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
		n && this.click(new x(n.x, n.y, n.z), e);
	}
	toggleMap() {
		this.map.open ? this.map.close() : !this.started || this.paused || this.session.dead || (this.indoors ? this.context.toast("Ra ngoài để xem bản đồ khu rừng.") : (this.paused = !0, this.building = !1, this.destination = null, this.map.show(this.context.player().root.position), this.context.save()));
	}
	toggleJournal() {
		this.storyUI.toggle();
	}
	spellPadHeld = !1;
	beesView;
	motherAudible = !1;
	moonAudible = !1;
	holdSpell() {
		this.spellHeld = performance.now(), this.spellTimer = window.setTimeout(() => {
			this.spellHeld && this.chapterUI.spells();
		}, 250);
	}
	releaseSpell() {
		if (!this.spellHeld) return;
		window.clearTimeout(this.spellTimer);
		let e = performance.now() - this.spellHeld < 250;
		this.spellHeld = 0, !this.chapterUI.releaseWheel() && e && !this.paused && this.castSpell(this.session.magic.last);
	}
	storyInput(e) {
		return this.chapterUI.key(e) || this.storyUI.handleKey(e) ? !0 : e.code === "KeyZ" && this.started && !this.paused && !this.session.dead && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLSelectElement) ? (e.preventDefault(), e.repeat || this.holdSpell(), !0) : !1;
	}
	storyRelease(e) {
		e.code === "KeyG" ? this.chapterCave.release() : e.code === "KeyZ" && this.releaseSpell();
	}
	magicPad(e) {
		if (!e.connected && this.spellPadHeld) return this.spellPadHeld = !1, this.spellHeld = 0, window.clearTimeout(this.spellTimer), this.chapterUI.selectingRunes && this.chapterUI.close(), !0;
		e.pressed.includes(4) && this.started && !this.paused && !this.session.dead && (this.spellPadHeld = !0, this.holdSpell());
		let t = this.chapterUI.wheelPad(e);
		return e.released.includes(4) && this.spellPadHeld ? (this.spellPadHeld = !1, this.releaseSpell(), !0) : t || this.spellPadHeld;
	}
	castSpell(e, t) {
		if (this.paused || this.session.dead) return;
		let n = this.context.player(), r = n.root.position, i = this.spellTarget && Math.hypot(this.spellTarget.x - r.x, this.spellTarget.z - r.z) <= yn[e].range ? this.spellTarget : {
			x: r.x,
			y: r.y,
			z: r.z - 3
		}, a = this.session.magic.rank >= 2 && this.session.survival.selected === 1 && String(this.session.survival.weaponItem?.id) === "root_staff", o = this.session.chapter.spellEvents.length, s = this.session.chapter.cast(e, r, i, t ?? (a ? "staff" : "seal"));
		if (this.context.toast(s), this.cave.active && this.session.chapter.spellEvents.length > o && (e === "bolt" || e === "bind")) {
			let t = [...this.cave.fauna.animals.values()].find((t) => Math.hypot(t.x - i.x, t.z - i.z) < 2.2 && Math.hypot(t.x - r.x, t.z - r.z) <= yn[e].range);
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
					let e = this.cave.fauna.hit(t.id, Math.round(18 * qt(this.session.survival.day)));
					e?.dead && (this.session.loot.spawn(e.drops, {
						...t,
						y: this.cave.terrain.heightAt(t.x, t.z)
					}, this.cave.spaceId), this.session.survival.gainXp(18)), this.session.emitCombat({
						...t,
						type: e?.dead ? "kill" : "hit",
						kind: t.species,
						text: "Tia Lửa Lam · " + Math.round(18 * qt(this.session.survival.day)) + " sát thương"
					});
				}
				this.cave.save(n);
			}
		}
		this.context.save();
	}
	togglePause() {
		this.saveConflict || (this.chapterUI.open ? this.chapterUI.close() : this.storyUI.open ? this.storyUI.close() : this.realmPanel.open ? this.realmPanel.hide() : this.map.open ? this.map.close() : this.panelOpen ? this.toggleInventory() : this.started && !this.session.dead && (this.paused = !this.paused, this.destination = null, F("adventure-menu").hidden = !this.paused, I("menu-title", "Nghỉ chân bên hành trình"), I("menu-description", "Thế giới đang tạm dừng. Tiến trình được lưu riêng cho chế độ phiêu lưu trên trình duyệt này."), I("play-adventure", "Tiếp tục phiêu lưu"), this.paused && this.context.save()));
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
			this.audio.impact("ui"), this.panelOpen = !this.panelOpen, this.panelOpen && this.session.tutorial.mark("bag"), this.paused = this.panelOpen, this.destination = null, F("survival-panel").hidden = !this.panelOpen;
			for (let e of document.querySelectorAll(".game-header, .game-footer, .quest-panel, #viewport")) e.inert = this.panelOpen;
			this.panelOpen ? (this.building = !1, this.context.save(), F("close-inventory").focus()) : F("inventory-toggle").focus();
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
		for (let r of vn(e, t)) {
			let e = {
				...r,
				y: this.movementTerrain.heightAt(r.x, r.z)
			}, t = this.session.structures.length;
			if (this.session.build(e, this.context.player().root.position, this.world, this.buildKind), this.session.structures.length === t) break;
			n++;
		}
		return this.context.toast(n ? "Đã đặt " + n + " ô " + zn[this.buildKind].name : "Vị trí bị chặn, chưa học bản vẽ hoặc chưa đủ nguyên liệu."), this.context.save(), !0;
	}
	useSlot(e) {
		if (this.paused || this.session.dead) return;
		this.inventory.setActive(e);
		let t = this.session.quickbar[e - 1];
		t ? this.useItem(t, !1) : (this.session.survival.selected = 5, this.context.toast("Ô trống. Kéo vật phẩm từ túi vào ô này.")), this.context.save();
	}
	useItem(e, t = !0) {
		if (e.startsWith("furn_") && Object.hasOwn(zn, e.slice(5))) {
			this.panelOpen && this.toggleInventory(), this.buildKind = e.slice(5), this.building = !1, this.toggleBuild();
			return;
		}
		let n = this.session.survival;
		if (Ct(e)) this.planting = e, this.farming = !0, document.getElementById("farm-toggle")?.setAttribute("aria-pressed", "true"), this.building = !1, this.panelOpen && this.toggleInventory(), this.context.toast("Đã chọn hạt · bấm luống trống để gieo, V để dừng.");
		else if (this.planting = void 0, e.startsWith("seal_")) this.panelOpen && this.toggleInventory(), this.castSpell(e.slice(5));
		else {
			if (e.startsWith("gear:")) {
				let r = n.gear.find((t) => `gear:${t.uid}` === e);
				if (!r || r.durability <= 0) {
					this.context.toast("Trang bị đã hư hoặc không còn trong túi.");
					return;
				}
				t ? this.context.toast(this.session.equipGear(r.uid)) : (n.isEquipped(r.uid) || this.session.equipGear(r.uid), n.tool === r.uid ? n.selectHand("tool") : n.weapon === r.uid && n.selectHand("weapon"));
			} else Mt(e) || [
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
				e.activeHomestead.leave(), t.placeAt(e.house.x, e.house.z + 3.7 * it[e.activeHomestead.tier].scale, this.field);
			} else {
				if (Math.hypot(t.root.position.x - e.house.x, t.root.position.z - (e.house.z + 2.5 * it[e.activeHomestead.tier].scale)) > 4) {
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
		let e = zn[this.buildKind];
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
		if (this.session.story.dream.active) return [];
		if (this.cave.active) return this.chapterCave.colliders(this.context.player().root.position);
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
			radius: 2.15 * it[this.session.activeHomestead.tier].scale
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
			if (this.chapterCave.hit(e, t.root.position)) return t.beginAction(new x(e.x, e.y, e.z)), this.destination = null, !0;
			let i = [...this.cave.fauna.animals.values()].find((n) => Math.hypot(n.x - e.x, n.z - e.z) < 1.6 && Math.hypot(n.x - t.root.position.x, n.z - t.root.position.z) < 3.6);
			if (i && this.session.survival.stamina >= 4) return this.session.survival.stamina -= 4, this.batSwing = {
				id: i.id,
				remaining: .2,
				weapon: this.session.survival.selected === 1 ? this.session.survival.weaponItem?.uid : void 0
			}, t.beginAction(new x(i.x, i.y, i.z)), this.destination = null, !0;
			let a = this.cave.nodes.find((t) => !t.taken && Math.hypot(t.x - e.x, t.z - e.z) < 1.7);
			return a && Math.hypot(a.x - t.root.position.x, a.z - t.root.position.z) < 3.6 ? (t.beginAction(new x(a.x, a.y, a.z)), this.caveSwing = {
				id: a.id,
				remaining: .16
			}, this.caveNoise = 1.4, this.destination = null) : n || (this.destination = { ...e }, this.travelTime = 0), !0;
		}
		if (this.paused || this.session.dead || this.impactClock.active) return !0;
		let r = this.context.player();
		if (this.spellTarget = { ...e }, this.arranging) {
			this.furnitureSpace !== this.session.itemSpace && (this.furnitureSpace = this.session.itemSpace, this.selectedFurniture = null);
			let t = this.session.furnitureNear(r.root.position).find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 1.8);
			if (t) this.selectedFurniture = t.id, this.context.toast("Đã chọn " + zn[t.kind].name + " · bấm ô mới để di chuyển hoặc Thu vào túi.");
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
			if (t) return t.text && this.context.toast(t.text), t.target && (r.beginAction(new x(t.target.x, t.target.y, t.target.z)), this.destination = null, this.context.save()), !0;
		}
		if (a) return Math.hypot(a.x - r.root.position.x, a.z - r.root.position.z) > 4 ? n || (this.destination = { ...e }, this.travelTime = 0) : (this.context.toast(this.session.chapter.strikeBoss(a.kind, r.root.position)), r.beginAction(new x(a.x, a.y, a.z)), this.destination = null), !0;
		if (!this.session.caveActive && !this.session.story.dream.active && Math.hypot(e.x - mt.x, e.z - mt.z) < 1.4) return Math.hypot(r.root.position.x - mt.x, r.root.position.z - mt.z) > 4 ? n || (this.destination = { ...e }, this.travelTime = 0) : (r.beginAction(new x(e.x, e.y, e.z)), this.destination = null, this.session.chapter.puzzles.resonanceLeft = 10, this.context.toast("Đá cộng hưởng ngân vang. Ba bậc đá hạ xuống trong 10 giây."), this.context.save()), !0;
		let o = this.session.chapter.puzzles.circleCursor, s = this.session.chapter.hitMenhir(e, r.root.position);
		if (s !== null) return this.session.chapter.puzzles.circleCursor > o && this.audio.stoneNote(o), this.context.toast(s), r.beginAction(new x(e.x, e.y, e.z)), this.destination = null, this.context.save(), !0;
		let c = this.session.chapter.resourceAt(e);
		if (c) return Math.hypot(c.x - r.root.position.x, c.z - r.root.position.z) > 3.8 ? n || (this.destination = { ...e }, this.travelTime = 0) : (this.context.toast(this.session.chapter.harvest(c, r.root.position, this.world)), r.beginAction(new x(c.x, this.world.heightAt(c.x, c.z), c.z)), this.destination = null, this.context.save()), !0;
		let l = this.session.tryFishing(e, r.root.position, this.world);
		if (l !== null) return this.context.toast(l), this.destination = null, this.session.fishing.cast && r.beginAction(new x(this.session.fishing.cast.point.x, this.session.fishing.cast.point.y, this.session.fishing.cast.point.z)), this.context.save(), !0;
		let u = this.session.tryShoot(e, r.root.position);
		if (u) return u.text && this.context.toast(u.text), u.target && (r.beginAction(new x(u.target.x, u.target.y, u.target.z)), this.destination = null, this.context.save()), !0;
		let d = this.session.beginWildlifeAction(e, r.root.position) ?? this.session.beginAction(e, r.root.position) ?? this.context.harvest(e);
		if (!d) {
			if (!n && Math.hypot(e.x - r.root.position.x, e.z - r.root.position.z) > 2.7) {
				let t = [...this.session.nodes.filter((e) => !e.removed), ...[...this.session.creatures.values()].filter((e) => e.hp > 0)];
				this.destination = t.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 2.1) ?? { ...e }, this.travelTime = 0;
			}
			return !0;
		}
		this.destination = null;
		let f = new x(d.x, d.y, d.z);
		return r.beginAction(f), t.swing(f.x, f.y, f.z, f.clone().sub(r.root.position).setY(0)), !0;
	}
	steer(e, t, n, r) {
		if (this.jumpWait = Math.max(0, this.jumpWait - n), !this.destination || this.paused || n <= 0) return this.routeKey = "", !1;
		if (e.lengthSq() > .001) return this.destination = null, this.routeKey = "", !1;
		let i = this.context.player().root.position, a = this.destination, o = this.session.itemSpace + ":" + a.x.toFixed(2) + ":" + a.z.toFixed(2);
		if (this.travelTime += n, o !== this.routeKey) {
			this.routeKey = o;
			let e = [...this.indoors ? [] : this.context.colliders(), ...this.getColliders()];
			if (this.route = Nn(i, a, {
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
		let e = new l(), t = new T(1.9, 1.9);
		t.translate(0, .95, 0);
		let n = new j(t, f(Bn("blue_slime"), Zt("blue_slime"), 2));
		n.layers.set(1), e.add(n);
		let r = new j(new Fe(.6, 14), new A({
			color: "#183c32",
			transparent: !0,
			opacity: .3,
			depthWrite: !1
		}));
		r.rotation.x = -Math.PI / 2, r.position.y = .03, e.add(r);
		let i = new l();
		i.position.y = 1.7, i.layers.set(1);
		let a = new j(new T(1.45, .15), new A({
			color: "#182f36",
			depthTest: !1
		}));
		a.layers.set(1), i.add(a);
		let o = new j(new T(1.35, .08), new A({
			color: "#9ce178",
			depthTest: !1
		}));
		o.position.z = .01, o.layers.set(1), i.add(o), e.add(i);
		let s = new j(new ge(1.3, 1.42, 28), new A({
			color: "#ff8058",
			transparent: !0,
			opacity: .8,
			depthWrite: !1,
			side: 2
		}));
		return s.rotation.x = -Math.PI / 2, s.position.y = .06, e.add(s), this.root.add(e), {
			root: e,
			sprite: n,
			bar: i,
			fill: o,
			ring: s
		};
	}
	createHouse(e) {
		let t = new l();
		t.position.set(e.x, e.y, e.z);
		let n = this.session.activeHomestead.tier, r = Ft("house_" + it[n].blueprint);
		if (r) {
			let e = new T(7, 7);
			e.translate(0, 3.5, 0);
			let n = new j(e, f(r.map, r.normalMap));
			return n.layers.set(1), n.name = "painted-house", t.add(n), this.root.add(t), t;
		}
		let i = n === 1 ? "#b49b4c" : "#b95b38", a = n === 3 ? "#d5c5a2" : "#c79664", o = (e, n, r, i, a, o, s) => {
			let c = new j(new fe(e, n, r), new Ae({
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
		let s = new Be("#ffd185", 3, 9);
		return s.position.set(0, 2, 2), s.layers.enable(1), t.add(s), this.root.add(t), t;
	}
	disposeGroup(e) {
		e.traverse((e) => {
			if (e instanceof j) {
				e.geometry.dispose();
				for (let t of Array.isArray(e.material) ? e.material : [e.material]) t.userData.shared || t.dispose();
			}
		});
	}
	update(e, t, r, i, a, o = e) {
		this.spawnCamera = r;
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
					this.session.survival.wearWeapon(0), this.caveNoise = 1.4, n?.dead ? (this.session.survival.gainXp(Math.round(18 * Oe(this.cave.door.x, this.cave.door.z).hp)), this.session.loot.spawn(n.drops, {
						...e,
						y: this.cave.terrain.heightAt(e.x, e.z)
					}, this.cave.spaceId), this.context.toast(pt[e.species].name + " đã hạ · vật liệu rơi · đến gần hoặc R để nhặt.")) : this.context.toast("Đã đánh trúng " + pt[e.species].name.toLowerCase() + "."), this.cave.save(t), this.context.save();
				}
				this.batSwing = null;
			}
		} else this.lastCavePoint = null, this.batSwing = null;
		if (this.chapterCave.update(t.root.position, r, this.paused ? 0 : e), this.caveFaunaView.update(this.cave.fauna.animals, r, this.cave.active), this.caveHazards.update(this.cave.fauna.hazards, this.cave.active), this.caveSwing && !this.paused && (this.caveSwing.remaining -= e, this.caveSwing.remaining <= 0)) {
			let e = this.cave.nodes.find((e) => e.id === this.caveSwing.id);
			if (this.cave.active && e && !e.taken && Math.hypot(e.x - t.root.position.x, e.z - t.root.position.z) < 4) {
				let n = this.session.harvestHit(e.id, e.kind, e);
				i.impact(e.x, e.y, e.z, e.kind), this.context.toast(n.text), n.completed && this.cave.take(e.id), this.cave.save(t), this.context.save();
			}
			this.caveSwing = null;
		}
		this.paused || (this.waterWarning = Math.max(0, this.waterWarning - e), t.blockedByDeepWater && this.waterWarning === 0 && (this.context.toast("Nước sâu. Tìm chỗ cạn hoặc đi vòng theo bờ."), this.waterWarning = 4)), this.session.dead && this.cave.active && this.cave.forceExit(t, this.field), this.torchSprite && (this.torchSprite.visible = this.session.torchRemaining > 0 && !t.isSwimming, this.torchSprite.position.copy(t.root.position).add(new x(.65, .65, 0)), r.getWorldQuaternion(this.torchSprite.quaternion));
		let c = this.session.chapter.relocate;
		c && (this.session.chapter.relocate = null, this.cave.active && this.cave.forceExit(t, this.field), this.session.realm.leave(), this.session.homestead.leave(), this.session.caveActive = !1, t.placeAt(c.x, c.z, this.field), this.session.position = [c.x, c.z], this.destination = null, this.context.save()), this.landmarks.update(t.root.position, !this.indoors, this.session.waystones.activated, this.paused ? 0 : e);
		let u = F("waystone-travel"), d = this.indoors ? null : this.landmarks.nearby(t.root.position), p = F("waystone-destination"), m = [...this.session.waystones.activated.values()].filter((e) => e.id !== d?.id), h = m.map((e) => e.id).join("|");
		if (p.dataset.choices !== h) {
			let e = p.value;
			p.replaceChildren();
			for (let e of m) {
				let t = document.createElement("option");
				t.value = e.id, t.textContent = Math.round(e.x) + ", " + Math.round(e.z), p.append(t);
			}
			m.some((t) => t.id === e) && (p.value = e), p.dataset.choices = h;
		}
		if (u.hidden = this.paused || d?.kind !== "waystone" || !this.session.waystones.activated.has(d.id) || !m.length, !u.hidden && this.travelHeld && this.session.waystones.cooldown <= 0) {
			let n = t.root.position;
			if (this.travelProgress === 0 && (this.travelPosition = {
				x: n.x,
				z: n.z
			}, this.travelOrigin = d.id), this.travelOrigin !== d.id || Math.hypot(n.x - this.travelPosition.x, n.z - this.travelPosition.z) > .3 || this.session.acting) this.travelHeld = !1, this.travelProgress = 0;
			else if (this.travelProgress += e, this.travelProgress >= 3) {
				let e = this.session.waystones.travel(d, p.value);
				e && (this.magicView.departure(n), t.placeAt(e.x, e.z + 3.4, this.field), this.magicView.arrival(t.root.position), this.session.position = [e.x, e.z + 3.4], this.destination = null, this.context.toast("Đã dịch chuyển · hồi chiêu 180 giây."), this.context.save()), this.travelHeld = !1, this.travelProgress = 0;
			}
		} else this.travelProgress = 0;
		if (I("waystone-hold", this.session.waystones.cooldown > 0 ? "Hồi chiêu " + Math.ceil(this.session.waystones.cooldown) + "s" : this.travelProgress > 0 ? "Dịch chuyển " + Math.floor(this.travelProgress / 3 * 100) + "%" : "Giữ T hoặc giữ nút · 3 giây"), this.cave.setChapterDoor(ue(this.session.chapter.damChoice, this.session.worldGeneration)), this.realmWorld.sync(t.root.position, r, e), this.session.story.dream.active && !this.memoryShown) {
			let e = this.session.story.dream;
			t.placeAt(e.local[0], e.local[1], this.memory.terrain), this.destination = null;
		}
		this.memoryShown = this.session.story.dream.active, this.memory.update(r), this.reflectionRequested &&= (a.inspectReflection(), !1);
		for (let e of this.session.chapter.spellEvents) this.audio.spell(e.id);
		this.session.chapter.effects.some((e) => e.id === "puzzle-success" || e.id === "purify") && this.audio.puzzle(), this.magicView.update(this.session, t.root.position, r, this.paused && !this.chapterUI.open ? 0 : o), this.encounterView.update(this.session.chapter.encounters, t.root.position, r, this.paused ? 0 : e, !this.indoors, this.world, this.session.chapter.rootLampStatus, this.session.chapter.mudTrails.patches);
		let g = this.session.story.nextWhisper(), _ = this.session.survival.hour, y = !this.indoors && !this.session.dead && (_ >= 20 || _ < 4) && Math.hypot(t.root.position.x + 150, t.root.position.z + 60) < 5;
		if (!this.paused) {
			y && !this.wellAudible && g >= 0 && this.session.story.whisperDay !== In(this.session.survival.day, _) && (this.audio.impact("whisper"), this.context.toast(On[g])), this.wellAudible = y;
			let n = !this.indoors && !this.session.dead && (_ >= 19 || _ < 5) && Math.hypot(t.root.position.x + 284, t.root.position.z - 168) < 12;
			n && !this.gardenAudible && this.audio.impact("whisper"), this.gardenAudible = n;
			let r = t.root.position, i = this.session.story.plant, a = this.session.itemSpace === "outside" && !this.session.dead && (this.session.story.completed.has("main:10_heart") && Math.hypot(r.x, r.z + 566) < 30 || !!i?.awake && Math.hypot(r.x - i.x, r.z - i.z) < 30);
			a && !this.motherAudible && this.audio.omen("mother"), this.motherAudible = a;
			let o = this.session.itemSpace === "outside" && !this.session.dead && ln(this.session.survival.day, _) && Math.hypot(r.x + 200, r.z + 415) < 30;
			o && !this.moonAudible && this.audio.omen("moon"), this.moonAudible = o, this.session.itemSpace === "outside" && !this.session.dead && this.session.chapter.fogAt(t.root.position.x, t.root.position.z) ? (this.rotWhisperDelay -= e, this.rotWhisperDelay <= 0 && (this.audio.impact("rot-whisper"), this.rotWhisperDelay = 24)) : this.rotWhisperDelay = 0;
			let s = this.session.chapter.summitSeconds, c = s > 0 ? Math.floor(s) : -1;
			c >= 0 && c !== this.summitBeat && this.audio.windNote(c), this.summitBeat = c;
		}
		let b = this.session.story.current;
		if (this.compass.hidden = !this.session.story.hasEmber || !b || this.session.itemSpace !== "outside" || this.session.dead, !this.compass.hidden && b) {
			let n = v(b.target), i = t.root.position;
			r.getWorldQuaternion(this.compassCamera).invert(), this.compassBearing.set(n.x - i.x, 0, n.z - i.z).applyQuaternion(this.compassCamera);
			let a = this.session.chapter.fogAt(i.x, i.z) && !this.session.magic.hasBuff("light");
			this.paused || (this.compassTime += e);
			let o = a ? this.compassTime * 4 + Math.sin(this.compassTime * 3) * 2 : Math.atan2(this.compassBearing.x, this.compassBearing.y);
			this.compassNeedle.style.transform = "rotate(" + o + "rad)";
			let s = a ? "Tàn Lửa mất phương hướng" : n.name;
			this.compassText.textContent !== s && (this.compassText.textContent = s);
		}
		this.beesView.update(this.paused ? 0 : e, t.root.position, r), this.storyWorld.update(t.root.position, this.paused ? 0 : e, !this.indoors, this.session.story.hasEmber, this.session.survival.hour, r, t.speed), this.storyUI.update(), document.getElementById("chapter-spells-toggle").hidden = !this.session.story.hasEmber;
		let S = this.session.chapter.notices.splice(0);
		S.length && this.context.toast(S.join(" · ")), this.session.caveActive = this.cave.active, this.session.caveSpace = this.cave.spaceId, this.cave.sync(t.root.position), this.cave.faceCamera(r, +(this.session.survival.hour < 6 || this.session.survival.hour >= 18)), this.root.visible = !0, this.cave.root.visible = this.cave.active, this.cave.portal.visible = !this.indoors;
		let ee = this.cave.portal.getObjectByName("cave-mouth");
		if (ee && r.getWorldQuaternion(ee.quaternion), !this.paused && (this.session.survival.clockRate = N.dayRate, this.session.update(e, t.root.position, this.world, t.isSprinting, t.isSwimming), !this.indoors)) {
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
		let C = this.session.takeFishingNotice();
		if (C && this.context.toast(C), !this.paused && !this.indoors && (this.discoveryWait -= e, this.discoveryWait <= 0)) {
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
			for (let t of Ye(this.field.seed, e.x, e.z, this.field)) Math.hypot(t.x - e.x, t.z - e.z) < 40 && n.discover({
				...t,
				label: t.kind === "ruin" ? "Tàn tích" : "Trại cũ"
			});
		}
		if (!this.paused && (this.stationEffectWait -= e, this.stationEffectWait <= 0)) {
			this.stationEffectWait = .5;
			for (let e of this.session.craftJobs) e.origin && e.space === this.session.itemSpace && !this.session.craftBlocked(e) && i.station(e.origin.x, e.origin.y, e.origin.z, xt.has((e.kind === "gear" ? M[e.id] : mn[e.id]).station));
		}
		let w = t.root.position, ne = n(w.x, w.z).filter((e) => Math.hypot(w.x - e.x, w.z - e.z) < e.areaRadius), re = ne.some((e) => [
			"circle",
			"tower",
			"temple",
			"moon",
			"well"
		].includes(e.kind)), E = this.field.biomeAt(w.x, w.z).id, ie = [...this.session.chapter.encounters.bosses.values()].find((e) => e.hp > 0 && Math.hypot(e.x - w.x, e.z - w.z) < 45), ae = ie ? ie.kind === "roots" ? "boss-roots" : "boss-rot" : E === "wetland" ? "swamp" : re ? "ruins" : ne.some((e) => e.kind === "village") ? "ben-lau" : _ >= 19 || _ < 5 ? "forest-night" : "forest-day";
		this.audio.update(e, t.speed, t.isWading || t.isSwimming, this.indoors, ["rain", "snow"].includes(this.session.survival.weather), this.paused, {
			biome: E,
			night: _ >= 19 || _ < 5,
			ruin: re,
			score: ae,
			falls: {
				distance: Math.hypot(w.x - 348, w.z + 232),
				reverse: _ >= 18 && _ < 18.5
			},
			floatingDistance: Math.hypot(w.x - 232, w.z + 314)
		}), this.sites.sync(t.root.position, r, this.indoors), this.projectileView.update(this.session.projectiles.arrows, r, this.paused ? 0 : e), this.projectileView.root.visible = !this.indoors, this.wildlifeView.update(this.session.wildlife.animals, r, !this.indoors, ln(this.session.survival.day, this.session.survival.hour)), this.farmView.update(this.session.farm.plots.values(), r, !this.indoors, e);
		let oe = document.querySelector(".farm-controls");
		if (oe && (oe.hidden = this.paused || this.indoors), !this.paused && !this.session.dead) {
			let n = this.session.autoPickup(t.root.position);
			for (let e of n) this.groundView.collect(e.id), this.pickupBatch.set(e.name, (this.pickupBatch.get(e.name) ?? 0) + e.amount);
			if (n.length && !this.pickupWait && (this.pickupWait = .6, this.audio.impact("pickup")), this.pickupWait > 0 && (this.pickupWait -= e, this.pickupWait <= 0)) {
				let e = F("pickup-feed");
				e.textContent = [...this.pickupBatch].map(([e, t]) => "+" + t + " " + e).join(" · "), e.hidden = !1, this.pickupBatch.clear(), this.pickupShow = 2.4, this.context.save();
			}
			this.pickupShow = Math.max(0, this.pickupShow - e), this.pickupShow <= 0 && (F("pickup-feed").hidden = !0);
		}
		this.map.warm(this.indoors ? {
			x: this.session.position[0],
			z: this.session.position[1]
		} : t.root.position), this.groundView.update(this.session.loot.items, this.session.itemSpace, r, this.paused ? 0 : e, t.root.position);
		let se = t.root.position, ce = this.session.loot.nearest(se, this.session.itemSpace), D = F("pickup-item"), le = this.session.fishing.cast, O = "bag", pe = "";
		if (le) O = "float", pe = le.phase === "bite" ? "R · Kéo cần" : "Đợi phao chìm";
		else if (ce) pe = "R · Nhặt " + (ce.quest ? Yt[ce.quest] : ce.gear ? M[ce.gear.id].name : ce.amount + " " + Qe[ce.resource].toLowerCase());
		else if (!this.indoors) {
			let e = this.session.wildlife.forageSource(se, this.session.survival.day);
			if (e) O = "feather", pe = e.species === "animal_owl" ? "R · Nhặt lông rụng dưới cây" : "R · Kiểm tra tổ cút rừng";
			else if (this.ripePlot(se)) O = "crop", pe = "R · Thu hoạch";
			else {
				let e = this.session.terrainForaging.source(se, this.world, this.session.survival.day);
				e && (O = e.kind === "shore" ? "shell" : "leaf", pe = e.kind === "shore" ? "R · Nhặt trầm tích / vỏ ven bờ" : "R · Nhặt lá mục");
			}
		}
		D.hidden = this.paused || this.session.dead || !pe, D.disabled = !!le && le.phase !== "bite", D.dataset.icon !== O && (D.dataset.icon = O, D.style.backgroundImage = "url(/art/rung-khoi-nguyen/pickup/" + O + ".svg)", D.style.backgroundRepeat = "no-repeat", D.style.backgroundPosition = "8px center", D.style.backgroundSize = "24px", D.style.paddingLeft = "40px"), I("pickup-item", pe), t.equippedWeapon = this.session.survival.weaponVisual, t.movementFactor = this.session.survival.moveFactor * (this.session.chapter.mudRemaining > 0 ? .6 : this.session.chapter.marshFooting && !t.isSwimming ? .7 : 1), t.swimExhausted = this.session.survival.stamina <= 1;
		for (let e of this.session.drainEvents()) {
			if (this.context.toast(e.text), this.audio.impact(e.type), (e.type === "hit" || e.type === "kill" || e.type === "hurt") && this.impactClock.trigger(e.combo === 3), e.pushed && e.targetId) {
				let t = this.session.creatures.get(e.targetId);
				t && this.pushOffsets.set(e.targetId, new Rr(e.x - t.x, e.y - t.y, e.z - t.z));
			}
			e.type === "hurt" || e.type === "death" ? (t.playHitAnimation(), a.impact.trigger(.11)) : (i.impact(e.x, e.y, e.z, e.kind), a.impact.trigger(e.combo === 3 ? .13 : e.combo ? .035 : .075), e.type === "harvest" && t.pauseOnImpact(), e.combo === 3 && i.finisher(e.x, e.y, e.z)), e.type === "death" && this.showDeathMenu(), this.context.save();
		}
		for (let e of this.session.nodes) {
			let t = this.nodeViews.get(e.id);
			t.visible = !e.removed && !this.indoors;
			for (let e of t.children) e.userData.billboard && r.getWorldQuaternion(e.quaternion);
		}
		for (let [e, n] of this.session.creatures) {
			let i = this.mobViews.get(e);
			if (!i && n.hp > 0 && (i = this.createMob(), this.mobViews.set(e, i)), !i) continue;
			i.root.visible = !this.indoors && n.hp > 0 && Math.hypot(n.x - t.root.position.x, n.z - t.root.position.z) < 45;
			let a = this.pushOffsets.get(e), s = a?.step(this.paused ? 0 : o);
			if (i.root.position.set(n.x + (s?.x ?? 0), n.y + (s?.y ?? 0), n.z + (s?.z ?? 0)), (a?.done || n.hp <= 0) && this.pushOffsets.delete(e), r.getWorldQuaternion(i.sprite.quaternion), r.getWorldQuaternion(i.bar.quaternion), n.variant) {
				let e = Math.atan2(t.root.position.x - n.x, t.root.position.z - n.z) - Math.atan2(r.position.x - n.x, r.position.z - n.z), a = Math.cos(e) > .55 ? 0 : Math.cos(e) < -.55 ? 2 : 1, o = rt(An[n.variant].art, n.state === "windup" ? "act" : "walk", a, Math.floor(this.session.survival.elapsed * 6) % 4);
				o && (i.sprite.material.map = o.map, i.sprite.material.normalMap = o.normalMap, i.sprite.material.userData.spriteNormalMap = o.normalMap), i.sprite.scale.x = a === 1 && Math.sin(e) < 0 ? -1 : 1, $t(n.variant, this.session.newMoonNight, this.session.chapter.fogAt(n.x, n.z), this.session.magic.hasBuff("light"), Math.hypot(n.x - t.root.position.x, n.z - t.root.position.z)) || (i.root.visible = !1);
			}
			if (i.sprite.material.color.set(n.flash > 0 ? "#fff2b8" : n.state === "windup" ? "#ffb599" : "#ffffff"), i.sprite.scale.setScalar(n.flash > 0 ? 1.08 : 1), n.variant) {
				let e = Math.atan2(t.root.position.x - n.x, t.root.position.z - n.z) - Math.atan2(r.position.x - n.x, r.position.z - n.z);
				Math.abs(Math.cos(e)) <= .55 && Math.sin(e) < 0 && (i.sprite.scale.x *= -1);
			}
			i.fill.scale.x = n.hp / (n.maxHp ?? 30), i.fill.position.x = -(1 - n.hp / (n.maxHp ?? 30)) * .675, i.bar.visible = n.state !== "roam" || n.hp < (n.maxHp ?? 30), i.ring.visible = n.state === "windup", i.ring.visible && (i.ring.position.set(n.aimX - n.x, .06, n.aimZ - n.z), i.ring.scale.setScalar(.5 + (1 - Math.max(0, n.timer) / .6) * .5));
		}
		for (let [e, t] of this.mobViews) this.session.creatures.has(e) || (this.root.remove(t.root), this.disposeGroup(t.root), this.mobViews.delete(e), this.pushOffsets.delete(e));
		if (this.houseView && this.houseTier !== this.session.activeHomestead.tier && (this.root.remove(this.houseView), this.disposeGroup(this.houseView), this.houseView = null), this.session.house && !this.houseView && (this.houseView = this.createHouse(this.session.house), this.houseTier = this.session.activeHomestead.tier, this.houseView.scale.setScalar(it[this.houseTier].scale)), this.houseView) {
			this.houseView.visible = !this.indoors;
			let e = this.houseView.getObjectByName("painted-house");
			e && r.getWorldQuaternion(e.quaternion);
		}
		this.homeMarker.visible = !this.indoors, this.interior.sync();
		let me = this.session.structures.filter((e) => e.kind === "fence").map((e) => e.id + ":" + e.x + ":" + e.z).join("|");
		if (this.fenceSignature !== me) {
			this.fenceSignature = me;
			for (let [e, t] of this.structureViews) t.userData.fence && (this.disposeGroup(t), t.removeFromParent(), this.structureViews.delete(e));
		}
		for (let e of this.session.structures) if (!this.structureViews.has(e.id)) {
			let t = new l();
			t.position.set(e.x, e.y, e.z);
			let n = (e, n, r, i, a, o, s) => {
				let c = new j(new fe(e, n, r), new Ae({
					color: i,
					roughness: 1
				}));
				c.position.set(a, o, s), c.castShadow = !0, t.add(c);
			}, r = [
				"glass_furnace",
				"glass_bench",
				"tanning_rack"
			].includes(e.kind) ? null : Ft("furn_" + e.kind);
			if (e.kind === "fence") t.userData.fence = !0, t.add(wn(this.session.structures, e));
			else if (e.kind === "stone_path") t.add(rn([-.5, .5].flatMap((e) => [-.5, .5].map((t) => ({
				x: e,
				y: 0,
				z: t
			}))), this.field.seed ^ Math.floor(e.x * 31 + e.z)));
			else if (r) {
				let n = at(e.kind), i = new T(n, n);
				i.translate(0, n / 2, 0);
				let a = new j(i, f(r.map, r.normalMap));
				a.layers.set(1), a.name = "painted-station", a.userData.stationId = e.id, t.add(a);
			} else if (e.kind === "glass_furnace") {
				n(1.9, .75, 1.65, "#7d7771", 0, .42, 0), n(1.35, 1.65, 1.15, "#9b6b4e", 0, 1.42, -.05), n(.7, .22, .08, "#77d5d1", 0, 1.52, .58), n(.55, .85, .12, "#332b2d", 0, 1.05, .62);
				let e = new Be("#8fe8df", 4.5, 8);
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
				let e = new j(new de(.35, 1.05, 5), new A({ color: "#ffc963" }));
				e.position.y = .8, t.add(e);
				let r = new Be("#ffb957", 4, 10);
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
			t && r.getWorldQuaternion(t.quaternion);
		}
		this.session.house && this.homeMarker.position.set(this.session.house.x, this.session.house.y + .04, this.session.house.z);
		let he = document.querySelector(".arrange-controls");
		if (he) {
			he.hidden = this.paused || this.cave.active || !!this.session.fishing.cast;
			let e = he.querySelector("#pack-furniture"), t = he.querySelector("span");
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
		let ge = /* @__PURE__ */ new Map();
		for (let e of this.session.craftJobs) if (e.stationId && e.space === this.session.itemSpace && !this.session.craftBlocked(e)) {
			let t = (e.kind === "gear" ? M[e.id] : mn[e.id]).station;
			ge.set(e.stationId, xt.has(t));
		}
		for (let e of [
			this.root,
			this.interior.root,
			this.realmWorld.roomRoot
		]) e.traverse((e) => {
			e instanceof j && e.userData.stationId && Qt(e, ge.has(e.userData.stationId), ge.get(e.userData.stationId) ?? !1, this.stationArtTime, (() => {
				let t = this.session.craftJobs.find((t) => t.stationId === e.userData.stationId);
				return t ? 1 - t.remaining / (Bt[t.id]?.seconds ?? 15) : 0;
			})());
		});
		this.session.survival.progress.level > s && this.context.toast("Lên cấp " + this.session.survival.progress.level + " · +1 điểm kỹ năng · I để phân bổ"), this.renderHud(t.root.position);
	}
	showDeathMenu() {
		this.deathShown = !0, this.paused = !0, this.building = !1, this.destination = null, F("adventure-menu").hidden = !1, I("menu-title", "Hành trình vẫn còn phía trước"), I("menu-description", "Nguyên nhân: " + (this.session.deathReason || "Kiệt sức trong lần chơi trước") + ". Hồi sinh tại " + (this.session.waystones.respawn ? "trụ dịch chuyển đã chọn" : this.session.house ? "nhà đã xây" : "đèn hiệu khởi đầu") + ". Túi đồ và công trình được giữ nguyên."), I("play-adventure", "Hồi sinh và tiếp tục · Enter");
		let e = F("play-test-mode");
		e && (e.hidden = !0), document.querySelector(".test-travel")?.setAttribute("hidden", "");
	}
	renderHud(e) {
		let t = this.session, n = t.supplies, r = t.survival, i = F("rot-hint");
		if (i.hidden = t.dead || t.itemSpace !== "outside" || !t.chapter.fogAt(e.x, e.z), !i.hidden) {
			let e = t.magic.buffs.get("light"), n = t.magic.buffs.get("rot_antidote");
			I("rot-hint", e ? "Ánh Lam · xua sương · " + Math.ceil(e.remaining) + " giây" : n ? "Kháng Sương Mục · " + Math.ceil(n.remaining) + " giây" : t.poisonRemaining > 0 ? "Nhiễm độc · rời đầm hoặc dùng Thuốc giải Mục" : "Sương Mục · " + (t.survival.stamina > 0 ? "hao thể lực" : "mất máu") + " · nhiễm độc sau " + Math.ceil(t.chapter.fogPoisonIn) + " giây");
		}
		let a = F("health-hint");
		a.hidden = t.hp >= 30 || t.dead, a.textContent = "Máu thấp · H: ăn nấm chín / nghỉ tại nhà. No và nước ≥60: tự hồi khi an toàn.", t.dead && !this.deathShown && this.showDeathMenu(), t.hp = Math.min(t.hp, r.maxHp), I("player-hp", `${Math.ceil(t.hp)} / ${r.maxHp}`), F("hp-fill").style.width = `${t.hp / r.maxHp * 100}%`;
		for (let [e, t] of [
			["hunger", r.hunger],
			["thirst", r.thirst],
			["stamina", r.stamina]
		]) I(`${e}-value`, String(Math.ceil(t))), F(`${e}-meter`).value = t;
		I("world-clock", `${r.clockText} · ${{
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
		I("bag-context", `${this.indoors ? `Trong ${t.activeHomestead.layout.name}` : "Ngoài trời"} · ${c.length ? `Gần trạm: ${c.map((e) => vt[e] ?? e).join(", ")}` : "Chưa ở gần trạm chế tạo"}${l ? " · Nhiên liệu: " + l : ""}`), I("character-stats", `Máu tối đa 100 · Công ${r.attack} · Giáp ${r.defense} · Thân nhiệt ${r.bodyTemperature.toFixed(1)}°C · Tốc độ ${Math.round(r.moveFactor * 100)}% · Nấm chín ${this.session.activeHomestead.stock(this.session.supplies).cooked_mushroom}${t.poisonRemaining > 0 ? " · Nhiễm độc " + Math.ceil(t.poisonRemaining) + "s" : ""}${t.torchRemaining > 0 ? " · Đuốc " + Math.ceil(t.torchRemaining) + "s" : ""}`);
		let u = JSON.stringify(r.gear) + r.weapon + r.body;
		if (u !== this.gearSignature) {
			this.gearSignature = u;
			let e = F("gear-list");
			e.replaceChildren();
			for (let t of r.gear) {
				let n = M[t.id], i = document.createElement("button");
				i.type = "button", i.textContent = `${r.weapon === t.uid || r.body === t.uid ? "Đang mặc · " : ""}${n.name} · Công ${n.attack} / Giáp ${n.defense} · Bền ${t.durability}/${n.durability}`, i.addEventListener("click", () => this.transact(() => r.equip(t.uid))), e.appendChild(i);
			}
		}
		I("inventory-wood", String(n.wood)), I("inventory-stone", String(n.stone)), I("inventory-gel", String(n.gel)), I("inventory-food", String(n.food));
		let d = t.tutorial.current;
		I("quest-text", d?.text ?? t.story.current?.text ?? "Đọc lại dấu vết và địa danh trong Nhật ký · K."), document.getElementById("tutorial-next").hidden = !d, this.tutorialStage !== (d?.id ?? t.story.current?.id ?? "") && (document.querySelector(".quest-panel").open = !0, this.tutorialStage = d?.id ?? t.story.current?.id ?? ""), I("quest-title", d?.title ?? t.story.current?.title ?? "Người mang Tàn Lửa"), I("tool-label", r.weaponItem?.id.startsWith("fishing_rod") && r.selected === 1 ? M[r.weaponItem.id].name + " · Bền " + r.weaponItem.durability + " · Bấm gần cá, đợi phao chìm rồi R" : r.weaponVisual && r.weaponItem ? `${M[r.weaponItem.id].name} · ${r.attack} sát thương · Bền ${r.weaponItem.durability}` : "Tay không · 4 sát thương"), I("craft-axe", t.axe ? "Đã có rìu tốt" : "C · Chế rìu (4 gỗ, 2 đá)"), I("build-house", this.building ? "B · Hủy đặt" : "B · Dựng chòi · cần bản vẽ"), I("build-hint", this.building ? `ĐẶT ${zn[this.buildKind].name.toUpperCase()} · Chọn vùng xanh · B để hủy` : "");
		let f = t.house ?? {
			x: 0,
			z: 0
		}, p = Math.round(Math.hypot(e.x - f.x, e.z - f.z));
		I("location-label", this.indoors ? `${t.activeHomestead.layout.name} · Nội thất ${t.activeHomestead.layout.width} × ${t.activeHomestead.layout.depth} · G ở cửa để ra` : `${t.house ? "Nhà" : "Đèn hiệu"} cách ${p} bước · Đã hạ ${t.kills} slime`), I("enter-house", this.indoors ? "G · Ra ngoài" : "G · Vào nhà");
		let m = !this.indoors && this.landmarks.nearby(e);
		m && I("enter-house", m.kind === "waystone" ? "G · Kích hoạt trụ / điểm hồi sinh" : "G · Uống nước giếng");
		let h = this.cave.active || !t.indoors && this.cave.near(e), g = !this.indoors && this.sites.nearby(e);
		g && I("enter-house", "G · Tìm kiếm " + (g.kind === "ruin" ? "tàn tích" : "trại cũ")), h && I("enter-house", this.cave.active ? "G · Ra khỏi hang" : "G · Vào hang");
		let _ = !this.indoors && this.realmWorld.nearDoor(e), v = this.realmWorld.nearbyNpc(e), y = F("realm-toggle");
		y.textContent = v ? "T · " + v.name : "♜ Lãnh địa · T", _ && I("enter-house", "G · Vào nhà cư dân"), F("enter-house").hidden = this.paused || !m && !_ && !g && !h && !t.indoors && (!t.house || p > 6);
		let b = !this.indoors && this.realmWorld.npcs.some((t) => t.town === "town:origin" && t.role === "elder" && Math.hypot(t.x - e.x, t.z - e.z) < 7), x = !this.indoors && Math.hypot(e.x, e.z) < 7;
		!this.paused && (b || x) && (I("enter-house", x ? "G · Đèn Hiệu / Bia Ấn Văn" : "G · Hỏi chuyện Già Lau"), F("enter-house").hidden = !1);
		let S = t.chapter.prompt(e, this.field.groundHeightAt(e.x, e.z));
		!this.paused && S && (I("enter-house", S), F("enter-house").hidden = !1);
		let ee = this.realmWorld.nearbySign(e);
		!this.paused && ee && (I("enter-house", ee === "board" ? "G · Bảng việc Bến Lau" : "G · Đọc bia làng"), F("enter-house").hidden = !1), this.cave.active && (I("location-label", (this.cave.door.x === 16 && this.cave.door.z === -8 ? "Hang Rễ Cổ" : this.cave.door.x === 420 && this.cave.door.z === -380 ? "Hang Tinh Thạch" : this.cave.door.x === 270 && this.cave.door.z === 300 ? "Hang Sói" : "Hang rừng") + " · G ở vạch sáng để ra"), I("quest-text", "Click hoặc WASD để đi; click quặng để khai thác, R để nhặt. Quay về vạch sáng để ra ngoài."));
	}
	dispose() {
		this.compass.remove(), window.clearTimeout(this.spellTimer), this.memory.dispose(), this.removeChapterTest(), this.magicView.dispose(), this.chapterCave.dispose(), this.encounterView.dispose(), this.chapterUI.dispose(), document.getElementById("chapter-spells-toggle")?.remove(), this.storyUI.dispose(), this.field.platformHeightAt = void 0, this.field.waterLevelModifier = void 0, this.beesView.dispose(), this.storyWorld.dispose(), this.lamps.dispose(), this.landmarks.dispose(), F("waystone-travel")?.remove(), this.fishingView.dispose(), document.querySelector(".fishing-controls")?.remove(), F("pickup-feed")?.remove(), F("health-hint")?.remove(), F("rot-hint")?.remove(), F("tutorial-next")?.remove(), document.querySelector(".arrange-controls")?.remove(), this.farmView.dispose(), document.querySelector(".farm-controls")?.remove(), this.projectileView.dispose(), this.audio.dispose(), document.querySelector(".game-settings")?.remove(), document.querySelector(".seed-info")?.remove(), F("download-feedback")?.remove(), document.querySelector(".test-travel")?.remove(), this.sites.dispose(), this.wildlifeView.dispose(), this.caveFaunaView.dispose(), this.caveHazards.dispose(), this.cave.dispose(), this.map.dispose(), this.buttons.abort(), F("pickup-item")?.remove(), this.groundView.root.removeFromParent(), this.groundView.dispose(), this.realmWorld.dispose(), this.realmPanel.dispose(), document.getElementById("realm-toggle")?.remove(), this.interior.dispose(), this.disposeGroup(this.root), this.root.removeFromParent();
	}
}, L = (e) => document.getElementById(e), R = document.body.dataset.mode === "adventure", Yr = new URLSearchParams(location.search), Xr = Yr.get("preview") === "1", Zr = R ? await fetch("/api/auth/me", {
	credentials: "same-origin",
	cache: "no-store"
}).then(async (e) => e.ok ? (await e.json()).user : null).catch(() => null) : null, Qr = Zr?.id != null && Yr.get("saves") !== "local" ? String(Zr.id) : null, $r = Vn.map((e) => Qr ? e + ":user:" + Qr : e), ei = "the-world-adventure-active-slot" + (Qr ? ":user:" + Qr : ""), ti = Zr?.adventureAdmin === !0 && Yr.get("test") === "1", ni = Xr || ti, ri = (() => {
	try {
		return Number(window.localStorage.getItem(ei)) || 1;
	} catch {
		return 1;
	}
})(), z = Math.min(3, Math.max(1, Math.trunc(Number(Yr.get("slot")) || ri))), ii = $r[z - 1];
function ai() {
	if (R && !ni) try {
		let e = Vn.some((e) => window.localStorage.getItem(e)), t = window.localStorage.getItem(Kt);
		!Qr && !e && t && window.localStorage.setItem(Vn[0], t), window.localStorage.setItem(ei, String(z));
	} catch {}
}
ai(), b(!0);
var oi = !1, si = null, B = null;
if (R) try {
	B = ni ? new Xt() : Xt.restore(si = window.localStorage.getItem(ii), () => {
		oi = !0;
	});
} catch {
	B = new Xt();
}
if (Xr && Yr.get("debug") === "1" && B) {
	let e = Yr.get("scenario");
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
		return R && !ni ? new Zn(window.localStorage, ii, crypto.randomUUID(), si) : null;
	} catch {
		return null;
	}
})(), V = null, li = L("viewport"), ui = L("preset-select"), di = L("avatar-select"), fi = "hooded";
try {
	window.localStorage.getItem("openworld-avatar-v2") === "human" && (fi = "human");
} catch {}
B && (fi = B.avatar), di.value = fi;
var pi = L("seed-input"), mi = L("random-seed"), hi = L("respawn-btn"), gi = L("cam-toggle-btn"), _i = L("weather-btn"), vi = L("normal-btn"), yi = L("sun-btn"), bi = L("save-btn"), xi = L("save-status"), Si = new sr({
	getItem: (e) => window.localStorage.getItem(e),
	setItem: (e, t) => window.localStorage.setItem(e, t)
}), Ci = !0, wi = 0;
vi.addEventListener("click", () => {
	Ci = !Ci, vi.textContent = Ci ? "Ánh sáng: Normal map" : "Ánh sáng: Sprite phẳng", vi.setAttribute("aria-pressed", String(Ci));
}), yi.addEventListener("click", () => {
	wi += Math.PI / 4;
});
var Ti = L("telemetry"), Ei = L("preset-desc"), Di = L("resource-feed");
for (let e of Object.values(ne)) {
	let t = document.createElement("option");
	t.value = e.id, t.textContent = e.name, ui.appendChild(t);
}
var H = new kt({
	antialias: !1,
	powerPreference: "high-performance"
});
H.setPixelRatio(1);
function Oi() {
	let e = Math.max(1, Math.ceil(window.innerHeight / 540));
	H.setSize(Math.ceil(window.innerWidth / e), Math.ceil(window.innerHeight / e), !1);
}
Oi(), H.domElement.style.width = "100%", H.domElement.style.height = "100%", H.domElement.style.imageRendering = "pixelated", H.shadowMap.enabled = !0, H.shadowMap.type = 1, H.shadowMap.autoUpdate = !1, H.shadowMap.needsUpdate = !0, H.info.autoReset = !1, H.toneMapping = 4, H.toneMappingExposure = 1.12, li.appendChild(H.domElement);
var ki = new Ut();
ki.enabled = !0;
var U = new qe(), W = new cr();
U.add(W.root);
var G = new rr(H.domElement);
G.maxIsoZoom = 20, G.isoZoom = 11, G.resize(), G.isoCamera.layers.enable(1), G.perspCamera.layers.enable(1);
var Ai = new ir();
U.add(Ai.root), Ai.root.layers.set(1);
var ji = 0, K = B ? 1 - g.smoothstep(B.survival.sunlight, -.15, .22) : 0, Mi = B && B.survival.weather !== "clear" ? 1 : 0, Ni = +!!["rain", "snow"].includes(B?.survival.weather ?? ""), Pi = new we("#101921"), Fi = new we();
function Ii() {
	ji = (ji + 1) % 3, Ai.root.visible = ji === 2, _i.textContent = [
		"Trời: Ban ngày",
		"Trời: Ban đêm",
		"Trời: Đêm mưa"
	][ji], _i.setAttribute("aria-label", _i.textContent + ". Bấm để đổi thời tiết");
}
_i.addEventListener("click", Ii);
var Li = new _("#b7dcff", "#596e45", .85);
Li.layers.enable(1), U.add(Li);
var Ri = new t("#e3f0ff", .8);
Ri.layers.set(1), U.add(Ri, Ri.target);
var q = new t("#fff2d6", 2.1);
q.castShadow = !0, q.shadow.mapSize.set(2048, 2048), q.shadow.camera.near = 5, q.shadow.camera.far = 220;
var zi = 55;
q.shadow.camera.left = -55, q.shadow.camera.right = zi, q.shadow.camera.top = zi, q.shadow.camera.bottom = -55, q.shadow.bias = -5e-4, U.add(q), U.add(q.target);
var Bi = new He(260, 24, 16), Vi = new Float32Array(Bi.attributes.position.count * 3);
Bi.setAttribute("color", new Ie(Vi, 3));
var Hi = new A({
	vertexColors: !0,
	side: 1,
	fog: !1,
	depthWrite: !1
}), Ui = new j(Bi, Hi);
Ui.renderOrder = -1e3, U.add(Ui);
var Wi = tr();
Ui.add(Wi);
var Gi = nr();
Ui.add(Gi);
var Ki = new er();
U.add(Ki.root);
function qi(e, t) {
	let n = Bi.attributes.position, r = Bi.attributes.color, i = new we(e), a = new we(t), o = new we();
	for (let e = 0; e < n.count; e++) {
		let t = g.clamp((n.getY(e) + 20) / 220, 0, 1);
		o.copy(a).lerp(i, t), r.setXYZ(e, o.r, o.g, o.b);
	}
	r.needsUpdate = !0;
}
var Ji = new j(new T(1.94, 1.94), new A({
	color: "#ffffff",
	transparent: !0,
	opacity: .28,
	depthWrite: !1
}));
Ji.rotation.x = -Math.PI / 2;
var Yi = new d(new i(new fe(1.96, .04, 1.96)), new o({
	color: "#ffffff",
	transparent: !0,
	opacity: .85
}));
Ji.add(Yi), U.add(Ji);
var Xi = new T(240, 240, 4, 4);
Xi.rotateX(-Math.PI / 2);
var Zi = new Ae({
	color: "#2baee0",
	map: Ve(),
	transparent: !0,
	opacity: .38,
	depthWrite: !1,
	roughness: .2,
	metalness: .1
});
wt(Zi);
var Qi = new j(Xi, Zi);
Qi.receiveShadow = !0, U.add(Qi);
var J = ne["video-grove"], $i = Fn, ea, Y = null, X = null, Z = null, ta = R, na = !1;
function ra(e) {
	let t = document.createElement("div");
	t.className = "toast", t.textContent = e, Di.appendChild(t), setTimeout(() => t.remove(), 1800);
}
function ia(e = !1) {
	if (!Z || !Y) return;
	if (ni) {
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
	ta = R, ia(), V?.dispose(), V = null, W.reset(), G.impact.reset(), J = ne[e] ?? ne["meadow-isle"];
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
			if (n instanceof j && e.add(n.geometry), n instanceof j || n instanceof y) for (let e of Array.isArray(n.material) ? n.material : [n.material]) t.add(e);
		});
		for (let t of e) t.dispose();
		for (let e of t) e.map?.dispose(), e.dispose();
	}
	Z && (U.remove(Z.root), Z.dispose());
	let r = J.atmosphere;
	qi(r.skyTop, r.skyBottom), U.fog = new m(r.fogColor, r.fogNear, r.fogFar), U.background = new we(r.fogColor), Li.color.set(r.hemiSky), Li.groundColor.set(r.hemiGround), Li.intensity = r.hemiIntensity, q.color.set(r.sunColor), q.intensity = r.sunIntensity, Zi.color.set(n ? "#6ba9c0" : J.terrain.palette.waterSurface), Qi.position.y = J.terrain.waterLevel, B && (J.terrain.chapterOne = !0, J.terrain.preservedTowns = D($i, B.realm.houses.values(), B.realm.townLayouts));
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
	if (B && !Xr) try {
		let e = Jn(localStorage, $i), t = e.some((e) => e.y === void 0) ? new ze({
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
	if (ea = new ze(J.terrain, $i, i), B?.pendingTerrainMigration) {
		for (let e of B.loot.items) e.space === "outside" && (e.y = Math.max(ea.heightAt(e.x, e.z), J.terrain.waterLevel - .4));
		B.pendingTerrainMigration = !1;
	}
	Y = new jn(ea, n ? St() : J.props, bn, n ? (e, t) => Math.hypot(e, t) < 14 || !!B?.farm.at(e, t) || !!B?.structures.some((n) => Math.hypot(e - n.x, t - n.z) < 3) || !!B?.house && Math.hypot(e - B.house.x, t - B.house.z) < 6 || !!V?.realmWorld.clearAt(e, t) || !!V?.landmarks.clearAt(e, t) || !!V?.sites.clearAt(e, t) || !!V?.cave.clearAt(e, t) || Math.hypot(e - 16, t + 8) < 5 || i.some((n) => Math.hypot(e - n.x, t - n.z) < n.radius) || !!B?.nodes.some((n) => !n.removed && Math.hypot(e - n.x, t - n.z) < 3) : void 0);
	let a = R ? null : Si.get(J.id, $i);
	for (let e of B?.removed ?? a?.removed ?? []) Y.removed.add(e);
	U.add(Y.root);
	let [o, s] = B?.position ?? a?.position ?? [2.4, 2.4];
	Y.update(o, s), X = Ge(ea), R && (X.group.traverse((e) => {
		e instanceof j && (e.visible = !1);
	}), X.crystalLight.color.set("#9ff3ec")), X.crystalLight.layers.enable(1), U.add(X.group), Z = new Hn(J.character, fi), Z.placeAt(o, s, ea), U.add(Z.root), B && (V = new Jr(B, ea, {
		admin: Zr?.adventureAdmin === !0,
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
	await Rn(!0);
} catch (e) {
	console.error("Sprite asset loading failed", e), ra("Chưa tải được bộ asset mới; đang dùng hình dự phòng");
}
aa(R ? "video-grove" : oa && ne[oa.presetId] ? oa.presetId : J.id, R ? Fn : oa && ne[oa.presetId] ? oa.seed : $i);
var sa = !1;
function ca(e) {
	try {
		return window.localStorage.getItem($r[e - 1]);
	} catch {
		return null;
	}
}
function la(e) {
	if (!e) return "Ô trống · sẵn sàng tạo thế giới";
	try {
		let t = JSON.parse(e), n = 8 + Math.max(0, Number(t.survival?.elapsed) || 0) * 24 / lt, r = 1 + Math.floor(n / 24), i = Math.floor(n % 24), a = Number.isFinite(t.savedAt) ? new Date(t.savedAt).toLocaleDateString("vi-VN") : "đã lưu";
		return `Ngày ${r} · ${String(i).padStart(2, "0")}:00 · ${a}`;
	} catch {
		return "Bản lưu cần kiểm tra";
	}
}
function ua() {
	if (!R) return;
	let e = document.getElementById("save-slots");
	if (!e) return;
	e.replaceChildren();
	let t = ca(z), n = L("play-adventure"), r = L("new-adventure"), i = L("delete-adventure-slot"), a = L("save-slot-message");
	for (let t = 1; t <= 3; t++) {
		let n = ca(t), r = document.createElement("button");
		r.type = "button", r.className = "save-slot" + (t === z ? " active" : "") + (n ? "" : " empty"), r.innerHTML = `<strong>Ô lưu ${t}${t === z ? " · đang chọn" : ""}</strong><small>${la(n)}</small>`, r.disabled = t === z, r.onclick = () => {
			let e = new URL(location.href);
			e.searchParams.set("slot", String(t)), location.assign(e.toString());
		}, e.append(r);
	}
	let o = t !== null;
	n.disabled = !o || oi || ta, n.textContent = o ? "Chơi tiếp" : "Chưa có bản lưu", r.disabled = o || ta, i.hidden = !o, i.disabled = !o, a.textContent = oi ? "Ô này có dữ liệu không đọc được. Bạn có thể chọn ô khác hoặc xóa bản lưu này." : o ? `Ô ${z} đã có thế giới. Muốn tạo thế giới mới, hãy xóa bản lưu ô này trước.` : `Ô ${z} đang trống. Chọn Chơi mới để tạo và lưu thế giới đầu tiên.`;
}
if (R && ni) {
	L("save-slot-panel").hidden = !0, L("new-adventure").hidden = !0;
	let e = document.createElement("a");
	e.href = "/adventure.html", e.textContent = "Trở về chọn thế giới", document.querySelector(".menu-links")?.append(e);
}
if (R && !ni) {
	if (L("save-slot-help").textContent = Qr ? "Ba ô lưu của " + Zr.displayName : "Ba ô lưu trên trình duyệt này", Zr?.id != null) {
		let e = document.createElement("a"), t = new URL(location.href);
		Qr ? t.searchParams.set("saves", "local") : t.searchParams.delete("saves"), e.href = t.href, e.textContent = Qr ? "Mở bản lưu cũ trên máy" : "Mở bản lưu tài khoản", document.querySelector(".menu-links")?.append(e);
	}
	ua(), L("new-adventure").addEventListener("click", () => {
		if (!ca(z) && B) try {
			let e = ci?.write(JSON.stringify(B.snapshot()));
			if (e !== "saved") {
				L("save-slot-message").textContent = e === "conflict" ? "Ô lưu đã thay đổi ở tab khác. Tải lại trang để tiếp tục." : "Không ghi được ô lưu.";
				return;
			}
			sa = !0, ua();
			let t = L("play-adventure");
			t.disabled = !1, t.textContent = "Bắt đầu thế giới mới", t.click();
		} catch {
			L("save-slot-message").textContent = "Không tạo được bản lưu trong trình duyệt này.";
		}
	}), L("delete-adventure-slot").addEventListener("click", () => {
		if (ca(z) && window.confirm(`Xóa toàn bộ thế giới trong ô ${z}? Hành động này không thể hoàn tác.`)) try {
			if (!ci?.isCurrent()) {
				location.reload();
				return;
			}
			window.localStorage.removeItem(ii), !Qr && z === 1 && window.localStorage.removeItem(Kt), location.reload();
		} catch {
			L("save-slot-message").textContent = "Không xóa được bản lưu.";
		}
	});
}
di.addEventListener("change", () => {
	if (fi = di.value === "human" ? "human" : "hooded", Z) {
		let e = Z;
		Z = new Hn(J.character, fi), Z.root.position.copy(e.root.position), Z.velocityY = e.velocityY, Z.grounded = e.grounded, U.remove(e.root), e.dispose(), U.add(Z.root), W.reset();
	}
	if (B) B.avatar = fi, ia();
	else try {
		window.localStorage.setItem("openworld-avatar-v2", fi);
	} catch {}
});
var da = new s(), fa = new Pe(), pa = new _e(new x(0, 1, 0), 0), ma = new x(), ha = {
	x: 0,
	y: 0
}, ga = null;
H.domElement.addEventListener("pointerdown", (e) => {
	if (ha = {
		x: e.clientX,
		y: e.clientY
	}, ga = null, V?.building && Z) {
		da.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), fa.setFromCamera(da, G.activeCamera), pa.constant = -Z.root.position.y;
		let t = new x();
		fa.ray.intersectPlane(pa, t) && (ga = t);
	}
}), H.domElement.addEventListener("pointermove", (e) => {
	da.x = e.clientX / window.innerWidth * 2 - 1, da.y = -(e.clientY / window.innerHeight) * 2 + 1;
}), H.domElement.addEventListener("pointerup", (e) => {
	if (e.button === 0 && Z && Y && !Z.isActing) {
		if (Math.hypot(e.clientX - ha.x, e.clientY - ha.y) > 6) {
			if (ga && V?.building) {
				da.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), fa.setFromCamera(da, G.activeCamera), pa.constant = -Z.root.position.y;
				let t = new x();
				fa.ray.intersectPlane(pa, t) && V.placeLine(ga, t);
			}
			ga = null;
		} else if (da.x = e.clientX / window.innerWidth * 2 - 1, da.y = -(e.clientY / window.innerHeight) * 2 + 1, fa.setFromCamera(da, G.activeCamera), pa.constant = -Z.root.position.y, fa.ray.intersectPlane(pa, ma)) {
			if (V?.click(ma, W)) return;
			let e = Y.beginHarvestAt(ma.x, ma.z, Z.root.position.x, Z.root.position.z, Z.root.position.y), t = e ? new x(e.x, e.y, e.z) : ma, n = t.clone().sub(Z.root.position).setY(0).normalize();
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
	t === "KeyK" && V && !e.repeat ? (V.toggleJournal(), Q.clear(), ya = !1) : t === "KeyM" && V && !e.repeat ? (V.toggleMap(), Q.clear(), ya = !1) : t === "KeyI" && V && !e.repeat ? (V.toggleInventory(), Q.clear(), ya = !1) : V?.paused || (t === "KeyX" && !e.repeat && V && !V.paused && (va = !0), (t === "Space" || t.startsWith("Arrow")) && e.preventDefault(), V && !e.repeat && (t === "KeyC" && V.toggleInventory(), t === "KeyB" && V.toggleBuild(), t === "KeyH" && V.heal(), t === "KeyF" && !e.repeat && V.drinkAtWater(), /^Digit[1-9]$/.test(t) && V.useSlot(Number(t.slice(-1))), t === "KeyG" && (V.interact(), W.reset()), t === "KeyR" && !e.repeat && V.pickup()), t === "Space" && !e.repeat && (ya = !0), t === "KeyQ" && !e.repeat && (V ? V.switchHand() : G.rotateStep(Math.PI * .25)), t === "KeyE" && !e.repeat && G.rotateStep(-Math.PI * .25), t === "KeyN" && !e.repeat && !R && Ii(), t === "KeyL" && !e.repeat && !R && (wi += Math.PI / 4), Q.add(t));
}), window.addEventListener("keyup", (e) => {
	Q.delete(e.code), V?.storyRelease(e);
}), window.addEventListener("blur", () => {
	Q.clear(), ya = !1, V && !V.paused && V.togglePause();
}), ui.addEventListener("change", () => {
	let e = ne[ui.value];
	e && aa(e.id, e.defaultSeed);
}), mi.addEventListener("click", () => {
	let e = Math.floor(1e3 + Math.random() * 89999);
	aa(J.id, e);
}), document.getElementById("preview-origin")?.addEventListener("click", () => aa("video-grove", Fn)), pi.addEventListener("change", () => {
	let e = Number.parseInt(pi.value, 10);
	Number.isInteger(e) && e > 0 && e <= 2147483647 && aa(J.id, e);
}), hi.addEventListener("click", () => {
	Z && Z.placeAt(2.4, 2.4, ea);
}), gi.addEventListener("click", () => {
	gi.textContent = G.toggleMode() === "isometric" ? "Cam: Isometric" : "Cam: Góc nhìn 3";
}), window.addEventListener("resize", () => {
	G.resize(), Oi();
});
var ba = R && Yr.get("debug") === "1" ? new qn(H, () => ({
	seed: ea.seed,
	position: Z?.root.position.toArray(),
	hour: B?.survival.hour,
	weather: B?.survival.weather,
	biome: Z ? ea.biomeLabelAt(Z.root.position.x, Z.root.position.z) : "",
	quality: N.quality,
	bloom: N.bloom,
	activeChunks: Y?.activeChunkCount,
	pendingChunks: Y?.pendingChunkCount
}), () => !!Y && Y.pendingChunkCount === 0) : null, xa = new s(), Sa = new s(), Ca = new x(), wa = new x();
document.addEventListener("visibilitychange", () => Gn.suspend());
var Ta = 0, Ea = 0, Da = 0, Oa = 0, ka = 0, Aa = performance.now(), $ = {
	frames: 0,
	ms: 0,
	maxMs: 0,
	over33: 0,
	maxCpu: 0,
	maxRender: 0,
	waitSpikes: 0,
	regions: /* @__PURE__ */ new Set()
}, ja = document.createElement("output");
ja.id = "performance-trip", ja.hidden = Yr.get("debug") !== "1", document.querySelector("#adventure-menu .menu-card")?.append(ja);
var Ma = [], Na = 0, Pa = document.createElement("output");
Pa.id = "performance-readout", Pa.hidden = new URLSearchParams(location.search).get("debug") !== "1", document.querySelector("#adventure-menu .menu-card")?.append(Pa);
var Fa = document.createElement("output");
if (Fa.id = "forest-performance-capture", Fa.hidden = Yr.get("debug") !== "1", document.querySelector("#adventure-menu .menu-card")?.append(Fa), Yr.get("debug") === "1") {
	let e = document.createElement("select");
	e.setAttribute("aria-label", "Cảnh đo hiệu năng");
	for (let t of [
		"Rừng dày",
		"Bến Lau",
		"Đầm Lầy",
		"Boss VFX",
		"Cây Mẹ",
		"Hồ Gương Trăng",
		"Hang"
	]) {
		let n = document.createElement("option");
		n.value = n.textContent = t, e.append(n);
	}
	document.querySelector("#adventure-menu .menu-card")?.append(e);
	let t = document.createElement("button");
	t.id = "reset-performance", t.textContent = "Đo lại hiệu năng", t.onclick = () => {
		Gn.start(e.value, {
			build: document.querySelector("script[src*=\"/openworld/openworld.js\"]")?.getAttribute("src"),
			canvasPixels: [H.domElement.width, H.domElement.height],
			browser: navigator.userAgent,
			cpuThreads: navigator.hardwareConcurrency,
			seed: ea.seed,
			generation: B?.worldGeneration,
			viewport: [innerWidth, innerHeight],
			pixelRatio: devicePixelRatio,
			settings: { ...N }
		}), Ma.length = 0, Na = 0, $.frames = $.ms = $.maxMs = $.over33 = $.maxCpu = $.maxRender = $.waitSpikes = 0, $.regions.clear(), ja.textContent = "", Pa.textContent = "Đang chờ lượt đo mới";
	}, document.querySelector("#adventure-menu .menu-card")?.append(t);
}
var Ia = 0, La = 0, Ra = 60, za = B?.indoors ?? !1;
function Ba(e) {
	requestAnimationFrame(Ba);
	let t = performance.now();
	if (H.info.reset(), (!R || !V?.hasStarted || V.paused || document.hidden) && Gn.suspend(), Fa.textContent !== Gn.status && (Fa.textContent = Gn.status), Pa.hidden = Yr.get("debug") !== "1" && !N.showFps, document.hidden || V?.paused && Y?.pendingChunkCount === 0 && e - Ta < 100) {
		Aa = e;
		return;
	}
	Ta = e;
	let n = e - Aa;
	if (R && V?.hasStarted && !V.paused && !document.hidden && (Gn.frame({
		ms: n,
		cpu: Da,
		render: Oa,
		calls: ka,
		geometries: H.info.memory.geometries,
		textures: H.info.memory.textures
	}), $.frames++, $.ms += n, $.maxMs = Math.max($.maxMs, n), $.maxCpu = Math.max($.maxCpu, Da), $.maxRender = Math.max($.maxRender, Oa), n > 33 && ($.over33++, Da + Oa < 16 && $.waitSpikes++), Z && !V.indoors && $.regions.add(Math.floor(Z.root.position.x / 28) + "," + Math.floor(Z.root.position.z / 28)), Ma.push(n), Ma.length > 600 && Ma.shift(), ++Na % 60 == 0)) {
		ja.textContent = "Toàn lượt đo: " + $.frames + " khung · " + $.regions.size + " vùng đã đi qua · " + Math.round($.frames * 1e3 / $.ms) + " FPS TB · lớn nhất " + $.maxMs.toFixed(1) + " ms · " + $.over33 + " khung >33 ms · CPU max " + $.maxCpu.toFixed(1) + " ms · render max " + $.maxRender.toFixed(1) + " ms · " + $.waitSpikes + " khoảng chờ dài với công việc <16 ms";
		let e = [...Ma].sort((e, t) => e - t);
		Pa.textContent = "Khung hình thực: " + Math.round(1e3 * Ma.length / Ma.reduce((e, t) => e + t, 0)) + " FPS TB · trung vị " + Math.round(1e3 / (e[Math.floor(e.length * .5)] || 16.7)) + " FPS · p95 " + e[Math.floor(e.length * .95)].toFixed(1) + " ms · lớn nhất " + e.at(-1).toFixed(1) + " ms · " + Ma.length + " mẫu · CPU " + Da.toFixed(1) + " ms · render " + Oa.toFixed(1) + " ms · " + ka + " lệnh vẽ";
	}
	let r = Math.min(.05, n / 1e3), i = V ? V.simulationDelta(r) : r;
	Aa = e, Ia += r, La++, Ia >= .4 && (Ra = Math.round(La / Ia), Ia = 0, La = 0);
	let o = 0, s = 0;
	(Q.has("KeyW") || Q.has("ArrowUp")) && (s += 1), (Q.has("KeyS") || Q.has("ArrowDown")) && --s, (Q.has("KeyA") || Q.has("ArrowLeft")) && (o += 1), (Q.has("KeyD") || Q.has("ArrowRight")) && --o;
	let l = _a.sample(R ? navigator.getGamepads?.().find((e) => e?.connected) ?? null : null);
	if (o += l.x, s += l.z, !V?.magicPad(l)) for (let e of l.pressed) V?.inventoryPad(e) || (e === 9 && V?.togglePause(), e === 8 && V?.toggleInventory(), e === 5 && V?.toggleMap(), V?.paused || (e === 0 && (ya = !0), e === 1 && (va = !0), e === 2 && V?.interact(), e === 3 && V?.pickup(), e === 7 && V?.gamepadAction(W)));
	l.look && V && !V.paused && G.rotateStep(-l.look * i), xa.set(o, s), xa.lengthSq() > 1 && xa.normalize();
	let d = Q.has("ShiftLeft") || Q.has("ShiftRight") || l.sprint;
	if (Z && Y && X) {
		let t = V?.indoors ?? !1, n = V?.movementTerrain ?? ea;
		if (!t) {
			let e = Yn(G.isoZoom, innerWidth / innerHeight, G.pitch, N.quality === "low");
			R && (G.maxIsoZoom = e.maxZoom, G.isoZoom > e.maxZoom && (G.isoZoom = e.maxZoom, G.resize())), Y.viewRadius = R ? e.radius : Math.min(4, Math.max(2, Math.ceil(Math.max(G.isoZoom / Math.sin(G.pitch), G.isoZoom * innerWidth / innerHeight) * 1.15 / 28) + 1)), Y.update(Z.root.position.x, Z.root.position.z);
		}
		if (ta && V) {
			let e = t || Y.activeChunkCount >= 9, n = L("play-adventure"), r = L("new-adventure"), i = ni || !!ca(z);
			n.disabled = oi || !e || !i && !sa, r.disabled = !e || i, e ? (ta = !1, B.dead || (n.textContent = oi ? "Bản lưu không đọc được" : i ? "Chơi tiếp" : sa ? "Bắt đầu thế giới mới" : "Chưa có bản lưu", r.textContent = i ? "Xóa ô để tạo mới" : "Chơi mới")) : B.dead || (n.textContent = "Đang vào khu rừng…", r.textContent = "Đang chuẩn bị…");
		}
		Y.root.visible = !t, X.group.visible = !t, Qi.visible = !t, Ui.visible = !t, t !== za && (W.reset(), G.impact.reset(), G.update(Z.root.position, 1, n), za = t);
		let o = [...t ? [] : Y.getActiveColliders(), ...V?.getColliders() ?? []];
		V?.steer(xa, G.yaw, i, W) && (ya = !0), va && B && !V?.paused && !Z.isSwimming && B.tryDodge(xa.lengthSq() > .01), va = !1, B && (Z.equippedWeapon = B.survival.weaponVisual, Z.movementFactor = B.survival.moveFactor * B.dodge.multiplier, Z.bodyArmor = !!B.survival.bodyItem, Z.armorVisual = Object.fromEntries(B.survival.armorItems.map((e) => [M[e.id].slot, e.id]))), i > 0 && Z.update(i, xa, G.yaw, d && (!B || B.survival.canSprint), ya && !V?.paused, n, o, B?.chapter.inFloatingGrove(Z.root.position.x, Z.root.position.z) ? 1.5 : 1), ya = !1;
		let s = Z.root.position.x, l = Z.root.position.z, f = e * .001;
		u(f), w(s, l), Dt(f), Me(J.terrain.waterLevel, !t), W.trackPlayer(Z.root.position, Z.grounded || Z.isSwimming, Z.isWading, J.terrain.waterLevel), Qi.position.set(s, J.terrain.waterLevel + Math.sin(f * 1.4) * .03, l);
		let p = J.atmosphere.sunPosition, m = B?.survival.sunlight ?? 1, h = B ? (B.survival.hour - 6) / 24 * Math.PI * 2 : G.yaw + Math.PI + wi - Math.PI / 3, _ = Math.hypot(p[0], p[2]);
		q.position.set(s + (B ? Math.cos(h) : Math.sin(h)) * _, Z.root.position.y + (B ? Math.max(.08, m) * _ : p[1]), l + (B ? Math.sin(h) : Math.cos(h)) * _), q.target.position.copy(Z.root.position), q.target.updateMatrixWorld(), X.crystalMesh.position.y = 1.65 + Math.sin(f * 2.2) * .14, X.crystalMesh.rotation.y = f * .9, X.crystalCapMesh.position.y = 3.2 + Math.sin(f * 2.2 + .8) * .1, X.crystalCapMesh.rotation.y = -f * .35, X.crystalLight.intensity = 4 + Math.sin(f * 3.5) * .6, X.crystalGlow.position.y = X.crystalMesh.position.y, X.crystalGlow.material.opacity = .4 + Math.sin(f * 2.2) * .08 + K * .2, K = g.damp(K, B ? 1 - g.smoothstep(m, -.15, .22) : ji === 0 ? 0 : 1, B ? .6 : 3, i), Mi = g.damp(Mi, B && B.survival.weather !== "clear" ? 1 : 0, .25, i), Ni = g.damp(Ni, +!!["rain", "snow"].includes(B?.survival.weather ?? ""), .4, i), B && (Ai.root.visible = Ni > .01, Ai.root.material.opacity = .32 * Ni);
		let v = J.atmosphere;
		if (q.intensity = g.lerp(v.sunIntensity, .12, K) * (1 - Mi * .55), t && (q.intensity = 0), q.color.set(v.sunColor).lerp(Fi.set("#ffc18a"), B ? Math.max(0, 1 - Math.abs(m) * 3) * (1 - K) : 0), Li.intensity = g.lerp(v.hemiIntensity, .16, K), t && (Li.intensity = 1.1), Li.color.set(v.hemiSky).lerp(Fi.set("#617dac"), K), Hi.color.setRGB(1, 1, 1).lerp(Fi.set("#172432"), K), Hi.color.multiplyScalar(1 - Mi * .22), Fi.set(v.fogColor).lerp(Pi, K), t && Fi.set("#0c1113"), U.background.copy(Fi), U.fog.color.copy(Fi), X.crystalLight.intensity *= 1 + K * 2, gt.value += i, En.value = t || N.quality === "low" ? 0 : Mi, C.value = B?.survival.weather === "rain" ? 1.8 : B?.survival.weather === "snow" ? 1.3 : .8, Ai.snow = B?.survival.weather === "snow", Ai.root.material.color.set(Ai.snow ? "#f2f5ff" : "#a1c4dc"), Ai.update(i, Z.root.position), t && (Ai.root.visible = !1), B) {
			let e = $n(B.survival.hour);
			qi("#" + e.top.getHexString(), "#" + e.bottom.getHexString()), q.color.copy(e.sun), q.intensity = t ? 0 : e.sunI * (1 - Mi * .45), Li.intensity = V?.cave.active ? .28 + N.caveBrightness * .7 : t ? 1.1 : e.hemiI * 1.18, Fi.copy(t ? new we("#0c1113") : e.fog), U.background.copy(Fi), U.fog.color.copy(Fi);
			let n = U.fog;
			n.near = t ? 120 : 60 + (Y.viewRadius - .8) * 14, n.far = t ? 260 : 60 + Y.viewRadius * 21, !t && B.survival.weather === "fog" && (n.near = Math.min(50, n.near), n.far = Math.min(85, n.far)), Wi.material.opacity = K * .8, Gi.visible = K > .5, Gi.position.set(-Math.cos(h) * 170, 90, -Math.sin(h) * 170), Gi.lookAt(0, 0, 0), Ki.update(i, Z.root.position, K, t, B.structures);
		}
		G.update(Z.root.position, r, n), Ri.position.copy(q.position), Ri.target.position.copy(Z.root.position), Ri.target.updateMatrixWorld(), Ri.intensity = g.lerp(1.35, .06, K), t && (Ri.intensity = 1.2), Z.faceCamera(G.activeCamera), ee(G.activeCamera, Z.root.position, H.getDrawingBufferSize(Sa)), Y.faceCamera(G.activeCamera);
		for (let e of Y.updateActions(t ? 0 : i, (e) => {
			if (!B) return !0;
			let t = B.harvestHit(e.id, e.kind, e);
			return ra(t.text), t.completed || (W.impact(e.x, e.y, e.z, e.kind), G.impact.trigger(.06), Z.pauseOnImpact(), ia()), t.completed;
		})) W.impact(e.x, e.y, e.z, e.kind), G.impact.trigger(e.kind === "boulder" || e.kind === "ruin_pillar" ? .1 : .065), Z.pauseOnImpact(), B || ra(e.rewardText), ia();
		if (V?.update(i, Z, G.activeCamera, W, G, r), B?.regrown.length) {
			for (let e of B.regrown.splice(0)) Y.regrow(e.id, e.x, e.z), B.removed.delete(e.id);
			ia();
		}
		wa.copy(X.group.position), wa.y += X.crystalMesh.position.y, W.update(V?.paused ? 0 : r, G.activeCamera, wa), c(Y.root, Ci), c(Z.root, Ci), V && c(V.root, Ci), V && c(V.interior.root, Ci), Ca.copy(Ri.position).sub(Ri.target.position).normalize();
		let y = g.lerp(.26, 0, K);
		if (Y.updateSpriteShadows(Ca, y), Z.updateSpriteShadow(Ca, y), a(null), fa.setFromCamera(da, G.activeCamera), pa.constant = -Z.root.position.y, fa.ray.intersectPlane(pa, ma)) {
			V?.paused || a(V?.hoverAt(ma) ?? (t ? null : Y.hoverAt(ma.x, ma.z)));
			let { gx: e, gz: r } = n.worldToGrid(ma.x, ma.z), i = J.terrain.tileSize, o = (e + .5) * i, s = (r + .5) * i, c = n.heightAt(o, s);
			Ji.position.set(o, c + .03, s), V && (Ji.visible = !V.paused, Ji.material.color.set(V.building ? V.session.canBuild(Ji.position, Z.root.position, V.world, V.buildKind) ? "#a6ef89" : "#f17c61" : "#ffffff"), Ji.scale.setScalar(V.building ? 2 : 1));
		}
		let b = Z.root.position;
		document.documentElement.style.setProperty("--health-vignette", String(B ? Math.max(0, (40 - B.hp) / 70) : 0)), document.documentElement.style.setProperty("--rot-vignette", String(B?.chapter.fogWarning(Z.root.position) ?? 0));
		let x = ea.biomeLabelAt(b.x, b.z), S = Y.generator.distribution.labelAt(b.x, b.z), te = Z.grounded ? Z.isSwimming ? "Bơi" : Z.isWading ? "Lội nước" : Z.speed > .4 ? Z.isSprinting ? "Chạy nhanh" : "Đi bộ" : "Đứng yên" : "Nhảy";
		Ti.textContent = `FPS: ${Ra} · Chunks: ${Y.activeChunkCount}${Y.pendingChunkCount ? ` (+${Y.pendingChunkCount} đang tải)` : ""} · ${x} / ${S} · ${te} · (${b.x.toFixed(1)}, ${b.y.toFixed(1)}, ${b.z.toFixed(1)})`;
	}
	let f = G.activeCamera;
	Ea += r, Ea >= .15 && (H.shadowMap.needsUpdate = !0, Ea = 0);
	let p = performance.now();
	Da = p - t, ki.setEffects(N.bloom && N.quality !== "low", !!B?.story.dream.active, p), ki.begin(H);
	let m = U.background, h = f.layers.mask;
	f.layers.set(0), H.autoClear = !0, H.render(U, f), f.layers.set(1), H.autoClear = !1, U.background = null, H.render(U, f), U.background = m, f.layers.mask = h, ki.present(H), Oa = performance.now() - p, ka = H.info.render.calls, ba?.afterRender();
}
requestAnimationFrame(Ba);
