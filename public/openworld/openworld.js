import { $i as e, $t as t, Bt as n, Cn as r, Dn as i, Dr as a, Dt as o, En as s, Fi as c, Fr as l, G as u, Hi as d, Ht as f, It as p, J as m, Ji as h, Kt as g, Li as _, Lr as v, Nr as y, On as b, Pa as ee, Pr as x, Pt as te, Qr as S, R as C, Ri as ne, T as re, Ta as w, Tn as T, Tr as E, Ui as ie, Ut as ae, X as oe, Xt as se, Y as ce, Yi as le, Zr as ue, Zt as D, a as de, an as O, at as fe, b as pe, bi as me, br as he, cn as k, d as ge, dt as _e, et as ve, f as ye, fn as be, g as xe, gn as A, h as Se, hr as Ce, ht as we, i as Te, ia as Ee, it as De, kn as Oe, kt as ke, l as Ae, ln as j, lt as je, m as Me, n as Ne, oa as Pe, ot as Fe, p as Ie, pn as Le, pt as Re, q as ze, qi as Be, s as Ve, sn as He, tt as Ue, u as We, v as Ge, xi as Ke, xn as qe, y as Je, yi as Ye, yn as Xe, yt as Ze, z as Qe } from "./difficulty-C3jAZbZr.js";
import { n as $e, t as et } from "./cave-sites-B0k-_qbz.js";
import { $ as tt, $n as nt, $t as rt, A as it, An as M, At as at, B as ot, Bt as st, C as ct, Cn as lt, Ct as ut, D as dt, Dn as ft, Dt as pt, E as mt, En as ht, Et as gt, F as _t, Fn as vt, Ft as yt, G as bt, Gn as xt, Gt as St, H as Ct, Hn as wt, Ht as Tt, I as Et, In as Dt, It as Ot, J as kt, Jn as At, Jt as jt, K as Mt, Kn as Nt, Kt as Pt, L as Ft, Ln as It, Lt, M as Rt, Mn as zt, Mt as Bt, N as Vt, Nn as Ht, Nt as Ut, O as Wt, On as Gt, Ot as Kt, P as qt, Pn as Jt, Pt as Yt, Q as Xt, Qn as Zt, Qt, R as $t, Rn as en, Rt as tn, S as nn, Sn as rn, St as an, T as on, Tn as sn, Tt as cn, U as ln, Ut as un, V as dn, Vn as fn, Vt as pn, W as mn, Wn as hn, Wt as gn, X as _n, Xn as N, Xt as vn, Y as yn, Yn as bn, Yt as xn, Z as Sn, Zn as Cn, Zt as wn, _ as Tn, _n as En, _t as Dn, a as On, an as kn, ar as An, at as jn, b as Mn, bn as Nn, bt as Pn, c as Fn, cn as In, d as Ln, dr as Rn, dt as zn, er as Bn, et as Vn, f as Hn, fr as Un, ft as Wn, g as Gn, gn as Kn, gt as qn, h as Jn, hn as Yn, ht as Xn, i as Zn, in as Qn, ir as $n, it as er, j as tr, jn as nr, jt as rr, k as ir, kn as ar, kt as or, l as sr, ln as cr, lr, lt as ur, m as dr, mn as fr, mr as pr, mt as mr, n as hr, nn as gr, nr as _r, o as vr, on as yr, or as br, ot as xr, p as Sr, pn as Cr, pr as wr, pt as Tr, q as Er, qn as Dr, qt as Or, r as kr, rn as Ar, rr as jr, rt as Mr, s as Nr, sn as Pr, sr as Fr, st as Ir, t as Lr, tn as Rr, tr as zr, tt as Br, u as Vr, ur as Hr, ut as Ur, v as Wr, vn as Gr, vt as Kr, w as qr, wn as Jr, wt as Yr, x as Xr, xn as P, xt as Zr, y as Qr, yn as $r, yt as ei, z as ti, zn as ni, zt as ri } from "./chunks-9nCZywDf.js";
// src/openworld/work-inspection.ts
var ii = (e) => Object.entries(e).filter(([, e]) => e > 0).map(([e, t]) => t + " " + N[e]).join(", ");
function ai(e, t = !1) {
	let n = e.seed ? Fr[e.seed] : null, r = [(e.pendingTill ? "Chờ nông dân xới" : n ? [
		"Hạt giống",
		"Mầm non",
		"Thân lá",
		"Sẵn sàng thu hoạch"
	][Hr(e.growth)] : "Luống trống") + (n ? " · " + Math.round(e.growth * 100) + "%" : ""), "Độ ẩm " + Math.round(e.water * 100) + "% · " + (e.fertilized ? e.fertilizer === "rich" ? "Phân giàu đạm" : "Đã bón phân" : "Chưa bón phân")];
	return e.pendingTill && e.preferredSeed && r.push("Dự kiến gieo " + Fr[e.preferredSeed].name + " · lấy giống từ kho"), e.seed && e.growth < 1 && r.push(e.frozen ? "Đang đóng băng, cần mái che" : e.shadeBlocked ? "Nấm thiếu bóng cây hoặc mái che" : e.water <= 0 ? "Đất khô · cây đang dừng lớn" : "Còn khoảng " + Math.ceil(Un(e) / 50) + " giờ đủ điều kiện"), r.push(t ? "Ruộng công cộng Bến Lau" : e.owner === "village" ? "Ruộng giao cho làng" : "Luống sân nhà"), {
		id: (t ? "public:" : "farm:") + e.id,
		title: n?.name ?? "Ô ruộng",
		lines: r,
		progress: e.seed ? Math.round(e.growth * 100) / 100 : void 0,
		point: e
	};
}
function oi(e, t) {
	if (e.dead || e.indoors || e.caveActive) return null;
	for (let n of e.construction.projects.values()) if (Math.abs(n.y - t.y) < 1 && vt(t, {
		...n,
		...Jt(n.kind, n.rotation)
	}) < .4) {
		let t = e.construction.needed(n), r = Object.values(n.phases[n.phase] ?? {}).reduce((e, t) => e + (t ?? 0), 0), i = Object.values(t).reduce((e, t) => e + (t ?? 0), 0), a = Nt(n.kind);
		return {
			id: n.id,
			title: n.kind === "house" ? "Nhà mới" : a ? "Nâng nhà cấp " + a : nt[n.kind]?.name ?? "Công trình",
			lines: [
				(wt[n.phase] ?? "Thi công") + " · đợt " + (n.phase + 1) + "/" + n.phases.length,
				"Vật liệu " + (r - i) + "/" + r,
				i ? "Còn thiếu: " + ii(t) : "Đủ vật liệu · xây " + n.work.toFixed(1) + "/3 giây",
				"T · mở Sổ làng"
			],
			progress: r ? (r - i) / r : 1,
			point: n
		};
	}
	for (let [n, r] of [[e.husbandry, !1], [e.villageAgriculture.husbandry, !0]]) for (let i of n.pens.values()) {
		let a = (r ? e.communityStructures : e.structures).find((e) => e.id === i.id)?.rotation ?? 0;
		if (Math.abs(i.y - t.y) < 1 && vt(t, {
			...i,
			...Jt(i.kind, a)
		}) < .3) {
			let e = n.residents(i.id), t = (t) => e.length ? Math.round(e.reduce((e, n) => e + n[t], 0) / e.length) : 0, a = ii(i.products), o = [e.length + "/" + An[i.kind].capacity + " vật nuôi · " + (i.gateClosed ? "Cổng đóng" : "Cổng mở"), "Máng: " + i.food + " thức ăn · " + i.water + " nước"];
			return e.length && o.push("Trung bình: No " + t("hunger") + " · Nước " + t("thirst") + " · Thân thiện " + t("friendship")), o.push(a ? "Chờ thu: " + a : "Chưa có sản phẩm chờ thu"), i.manure && o.push(i.manure + " phân chuồng"), r && o.push("Chuồng công cộng Bến Lau"), {
				id: (r ? "public:" : "pen:") + i.id,
				title: An[i.kind].name,
				lines: o,
				point: i
			};
		}
	}
	for (let [n, r] of [[e.farm, !1], [e.villageAgriculture.farm, !0]]) {
		let e = n.at(t.x, t.z);
		if (e && Math.abs(e.y - t.y) < 1) return ai(e, r);
	}
	return null;
}
// src/openworld/work-inspection-view.ts
var si = class {
	root = document.createElement("aside");
	signature = "";
	viewport = "";
	width = 280;
	height = 180;
	constructor() {
		this.root.id = "world-work-tooltip", this.root.setAttribute("role", "tooltip"), this.root.hidden = !0, document.body.append(this.root);
	}
	show(e, t, n) {
		if (!e) {
			this.root.hidden = !0;
			return;
		}
		let r = innerWidth + ":" + innerHeight;
		this.viewport !== r && (this.viewport = r, this.signature = "");
		let i = JSON.stringify([
			e.id,
			e.title,
			e.lines,
			e.progress
		]);
		if (this.root.hidden = !1, i !== this.signature) {
			this.signature = i, this.root.replaceChildren();
			let t = document.createElement("strong");
			t.textContent = e.title, this.root.append(t);
			for (let t of e.lines) {
				let e = document.createElement("p");
				e.textContent = t, this.root.append(e);
			}
			if (e.progress !== void 0) {
				let t = document.createElement("progress");
				t.max = 1, t.value = Math.max(0, Math.min(1, e.progress)), t.setAttribute("aria-label", e.title + " · tiến độ"), this.root.append(t);
			}
			this.width = this.root.offsetWidth, this.height = this.root.offsetHeight;
		}
		let a = Math.max(8, Math.min(t + 18, innerWidth - this.width - 8)), o = n + this.height + 22 < innerHeight ? n + 18 : Math.max(8, n - this.height - 12);
		this.root.style.left = a + "px", this.root.style.top = o + "px";
	}
	dispose() {
		this.root.remove();
	}
};
// src/openworld/terrain-picking.ts
function ci(e, t, n, r, i = 180) {
	let { x: a, y: o, z: s } = e.origin, { x: c, y: l, z: u } = e.direction, d = t.preset.tileSize, f = 1e-5, p = (e) => {
		let r = a + c * e, i = s + u * e, o = t.heightAt(r, i);
		return n ? Math.max(o, t.waterLevelAt(r, i)) : o;
	}, m = (e) => (r.set(a + c * e, p(e), s + u * e), !0), h = (e) => o + l * e - p(e), g = (e, t) => {
		for (let n = 0; n < 10; n++) {
			let n = (e + t) * .5;
			h(n) > 0 ? e = n : t = n;
		}
		return m(t);
	};
	if (Math.abs(c) + Math.abs(u) < f) {
		if (Math.abs(l) < f) return !1;
		let e = (p(0) - o) / l;
		return e >= 0 && e <= i && m(e);
	}
	let _ = Math.abs(c) > f ? d / Math.abs(c) : Infinity, v = Math.abs(u) > f ? d / Math.abs(u) : Infinity, y = Math.floor((a + c * f) / d), b = Math.floor((s + u * f) / d), ee = Number.isFinite(_) ? ((y + +(c > 0)) * d - a) / c : Infinity, x = Number.isFinite(v) ? ((b + +(u > 0)) * d - s) / u : Infinity, te = 0;
	for (let e = 0; e < 512 && te < i; e++) {
		let e = Math.min(ee, x, i);
		if (e > te + f * 2) {
			let t = te + f, n = e - f, r = (t + n) * .5;
			if (h(t) <= 0) return m(t);
			if (h(r) <= 0) return g(t, r);
			if (h(n) <= 0) return g(r, n);
		}
		te = e, ee <= e + f && (ee += _), x <= e + f && (x += v);
	}
	return !1;
}
// src/openworld/game-pointer.ts
var li = {
	move: "#edcc85",
	pickup: "#ffd969",
	harvest: "#8de0ae",
	attack: "#ef8a76",
	interact: "#95dce8",
	build: "#9ae4a2",
	blocked: "#ec857e",
	water: "#a0dce9"
}, ui = class {
	element;
	root = new n();
	material = new j({
		transparent: !0,
		depthWrite: !1,
		polygonOffset: !0,
		polygonOffsetFactor: -2,
		side: 2,
		alphaTest: .1
	});
	mesh = new k(new T(1.15, 1.15), this.material);
	state = "hidden";
	maps = /* @__PURE__ */ new Map();
	native = /* @__PURE__ */ new Map();
	clicked = -Infinity;
	constructor(e) {
		this.element = e, this.mesh.rotation.x = -Math.PI / 2, this.mesh.renderOrder = 4, this.root.add(this.mesh), this.root.visible = !1, this.root.name = "game-pointer";
	}
	textures(e) {
		let t = li[e], n = document.createElement("canvas");
		n.width = n.height = 32;
		let r = n.getContext("2d"), i = [
			[
				3,
				3,
				1,
				1
			],
			[
				28,
				3,
				-1,
				1
			],
			[
				3,
				28,
				1,
				-1
			],
			[
				28,
				28,
				-1,
				-1
			]
		];
		r.fillStyle = "#23362e";
		for (let [e, t, n, a] of i) r.fillRect(e + (n < 0 ? -9 : 0) - 1, t - 1, 11, 4), r.fillRect(e - 1, t + (a < 0 ? -9 : 0) - 1, 4, 11);
		r.fillStyle = t;
		for (let [e, t, n, a] of i) r.fillRect(e + (n < 0 ? -8 : 0), t, 9, 1), r.fillRect(e, t + (a < 0 ? -8 : 0), 1, 9);
		e === "attack" || e === "blocked" ? (r.fillRect(12, 12, 2, 2), r.fillRect(14, 14, 2, 2), r.fillRect(16, 16, 2, 2), r.fillRect(18, 18, 2, 2), r.fillRect(18, 12, 2, 2), r.fillRect(16, 14, 2, 2), r.fillRect(14, 16, 2, 2), r.fillRect(12, 18, 2, 2)) : (r.fillRect(15, 14, 2, 4), r.fillRect(14, 15, 4, 2));
		let a = new je(n);
		a.magFilter = a.minFilter = A, a.generateMipmaps = !1, a.colorSpace = E, this.maps.set(e, a);
		let o = document.createElement("canvas");
		o.width = o.height = 32;
		let s = o.getContext("2d");
		for (let [e, n] of [
			"X",
			"XX",
			"XOX",
			"XOOX",
			"XOOOX",
			"XOOOOX",
			"XOOOOOX",
			"XOOOOOOX",
			"XOOOOOOOX",
			"XOOOOXXXXX",
			"XOOXOX",
			"XOX OX",
			"XX  XOX",
			"X   XOX",
			"     XX"
		].entries()) for (let r = 0; r < n.length; r++) n[r] !== " " && (s.fillStyle = n[r] === "X" ? "#192c28" : r <= 2 ? t : "#f4e5bb", s.fillRect(2 + r * 2, 1 + e * 2, 2, 2));
		if (!["move", "water"].includes(e)) {
			if (s.fillStyle = "#20352d", s.fillRect(20, 20, 11, 11), s.fillStyle = t, e === "pickup") s.fillRect(22, 25, 7, 4), s.fillRect(23, 22, 5, 1), s.fillRect(22, 23, 1, 2), s.fillRect(28, 23, 1, 2);
			else if (e === "harvest") s.fillRect(25, 22, 2, 8), s.fillRect(22, 22, 6, 3), s.fillRect(27, 23, 2, 3);
			else if (e === "attack") {
				for (let e = 0; e < 6; e++) s.fillRect(23 + e, 28 - e, 2, 2);
				s.fillRect(22, 26, 5, 1);
			} else if (e === "interact") s.fillRect(22, 22, 7, 5), s.fillRect(23, 27, 2, 2), s.fillStyle = "#20352d", s.fillRect(24, 24, 1, 1), s.fillRect(27, 24, 1, 1);
			else if (e === "build") s.fillRect(22, 23, 7, 3), s.fillRect(25, 26, 2, 4);
			else for (let e = 0; e < 7; e++) s.fillRect(22 + e, 22 + e, 1, 1), s.fillRect(28 - e, 22 + e, 1, 1);
		}
		this.native.set(e, `url("${o.toDataURL("image/png")}") 3 2, crosshair`);
	}
	click(e) {
		this.clicked = e;
	}
	update(e, t, n, r, i = 16) {
		this.root.visible = n, n ? (t !== this.state && (this.maps.has(t) || this.textures(t), this.material.map = this.maps.get(t), this.material.needsUpdate = !0, this.element.style.cursor = this.native.get(t), this.state = t), this.root.position.set(e.x, e.y + .055, e.z), this.mesh.scale.setScalar(t === "build" || t === "blocked" ? 3.4 : Math.max(1, 16 / (1.15 * i))), this.material.opacity = r - this.clicked < .2 ? 1 : .88) : this.state !== "hidden" && (this.element.style.cursor = "auto", this.state = "hidden");
	}
	hide() {
		this.root.visible = !1, this.state !== "hidden" && (this.state = "hidden", this.element.style.cursor = "auto");
	}
	dispose() {
		this.mesh.geometry.dispose(), this.material.dispose();
		for (let e of this.maps.values()) e.dispose();
		this.root.removeFromParent(), this.element.style.cursor = "";
	}
}, F = new class {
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
	cancel() {
		this.state = "idle", this.label = "", this.metadata = {}, this.warmMs = this.recordedMs = 0, this.samples = [], this.skipNext = !0;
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
				maxTriangles: this.samples.some((e) => e.triangles !== void 0) ? Math.max(...this.samples.map((e) => e.triangles ?? 0)) : null,
				maxDrawCalls: Math.max(...this.samples.map((e) => e.calls)),
				maxGeometries: Math.max(...this.samples.map((e) => e.geometries)),
				maxTextures: Math.max(...this.samples.map((e) => e.textures))
			} : null,
			method: "30 seconds active warmup, then at least 60 seconds of real active rendered frame intervals. Pause/background excluded. First frame after a break discarded. 1% low = inverse mean of slowest 1% frame times. No baseline comparison or pass inferred.",
			frameSamples: this.samples.map((e) => ({ ...e }))
		};
	}
}();
// src/openworld/map-review.ts
function di(e) {
	return e.get("preview") === "1" && e.get("debug") === "1" && e.get("review") === "map";
}
function fi(e) {
	let t = _.some((t) => t.code === e.get("site")) ? e.get("site") : "L05", n = e.get("view"), r = Number(e.get("hour") ?? 12);
	return {
		site: t,
		view: [
			"north",
			"east",
			"south",
			"west"
		].includes(n ?? "") ? n : "center",
		hour: Number.isFinite(r) ? Math.max(0, Math.min(23.99, r)) : 12,
		day: e.get("moon") === "full" ? 8 : 2,
		zoom: e.get("zoom") === "far" ? "far" : "default"
	};
}
function pi(e) {
	let t = d(e.site), n = t.heroRadius ?? t.areaRadius, [r, i] = {
		center: [0, 5],
		north: [0, -n],
		east: [n, 0],
		south: [0, n],
		west: [-n, 0]
	}[e.view];
	return {
		x: t.x + r,
		z: t.z + i
	};
}
var mi = class {
	context;
	root = document.createElement("details");
	output = document.createElement("output");
	pose;
	pendingImage = !1;
	pendingMeasure = !1;
	settle = 0;
	active = !1;
	shaderErrors = [];
	captureId = 0;
	archived = /* @__PURE__ */ new Set();
	captures = [];
	site = document.createElement("select");
	view = document.createElement("select");
	hour = document.createElement("select");
	moon = document.createElement("select");
	zoom = document.createElement("select");
	constructor(e, t) {
		if (this.context = t, !di(e)) throw Error("Map review requires an isolated preview");
		this.pose = fi(e), this.root.id = "map-visual-review", this.root.open = !0, this.root.style.cssText = "position:fixed;z-index:40;left:12px;top:90px;width:min(300px,calc(100vw - 24px));max-height:70vh;overflow:auto;padding:10px;background:#152a24ee;color:#f4efd9;border:2px solid #839c6f;font:13px system-ui", this.root.addEventListener("keydown", (e) => e.stopPropagation());
		let n = document.createElement("summary");
		n.textContent = "Nghiệm thu bản đồ · phiên riêng", this.root.append(n);
		let r = document.createElement("p");
		r.textContent = "Không ghi vào ba ô lưu. Chọn cảnh để xem; ảnh xuất chỉ gồm cảnh game.", this.root.append(r);
		let i = (e, t, n, r) => {
			let i = document.createElement("label");
			i.style.display = "block", i.textContent = t + " ", e.setAttribute("aria-label", t);
			for (let [t, r] of n) {
				let n = document.createElement("option");
				n.value = t, n.textContent = r, e.append(n);
			}
			e.value = r, i.append(e), this.root.append(i);
		};
		i(this.site, "Địa danh", _.map((e) => [e.code, e.code + " · " + e.name]), this.pose.site), i(this.view, "Điểm nhìn", [
			["center", "Lõi"],
			["north", "Rìa Bắc"],
			["east", "Rìa Đông"],
			["south", "Rìa Nam"],
			["west", "Rìa Tây"]
		], this.pose.view), i(this.hour, "Giờ", [.../* @__PURE__ */ new Set([
			0,
			5.5,
			12,
			21,
			23,
			this.pose.hour
		])].sort((e, t) => e - t).map((e) => [String(e), String(Math.floor(e)).padStart(2, "0") + ":" + String(Math.round(e % 1 * 60)).padStart(2, "0")]), String(this.pose.hour)), i(this.moon, "Trăng", [["2", "Không trăng"], ["8", "Trăng tròn"]], String(this.pose.day)), i(this.zoom, "Tầm nhìn", [["default", "Zoom mặc định"], ["far", "Thu xa tối đa"]], this.pose.zoom);
		let a = (e, t) => {
			let n = document.createElement("button");
			n.type = "button", n.textContent = e, n.style.cssText = "margin:6px 4px 0 0;padding:5px 7px;background:#304c3e;color:#f4efd9;border:1px solid #9fb89b", n.onclick = t, this.root.append(n);
		};
		a("Xem cảnh", () => this.apply()), a("Ảnh PNG", () => {
			this.active || this.apply(), this.pendingImage = !0, this.settle = 10, this.output.textContent = "Chờ cảnh tải xong để chụp…";
		}), a("Đo 30s + 60s", () => {
			this.apply(), this.pendingMeasure = !0, this.root.open = !1;
		}), a("Xuất báo cáo", () => this.download(new Blob([JSON.stringify({
			review: this.metadata(),
			shaderErrors: this.shaderErrors,
			captures: this.captures,
			current: F.snapshot(),
			acceptance: "Raw evidence only; no visual or N9 pass inferred."
		}, null, 2)], { type: "application/json" }), "json")), a("Mở bản đồ M", () => document.getElementById("map-toggle")?.click()), this.output.style.cssText = "display:block;margin-top:8px;white-space:pre-wrap", this.root.append(this.output), document.body.append(this.root), this.apply();
	}
	read() {
		return {
			site: this.site.value,
			view: this.view.value,
			hour: Number(this.hour.value),
			day: Number(this.moon.value),
			zoom: this.zoom.value
		};
	}
	apply() {
		this.pose = this.read(), this.pendingImage = this.pendingMeasure = !1, F.cancel(), this.context.apply(this.pose), this.context.pinClock(this.pose), this.active = !0, this.output.textContent = "Đang tải " + this.pose.site + "…";
	}
	metadata() {
		return {
			requested: { ...this.pose },
			...this.context.metadata()
		};
	}
	download(e, t, n = this.pose) {
		let r = URL.createObjectURL(e), i = document.createElement("a");
		i.href = r, i.download = n.site + "-" + n.view + "-" + n.hour.toString().replace(".", "-") + "h-" + n.zoom + "." + t, i.click(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
	}
	beforeFrame() {
		this.active && this.context.pinClock(this.pose);
	}
	afterRender() {
		if (F.state === "complete") {
			let e = Number(F.metadata.mapReviewCaptureId);
			e && !this.archived.has(e) && (this.archived.add(e), this.captures.push(F.snapshot()));
		}
		let e = this.root.querySelector("summary"), t = F.state === "warming" || F.state === "recording" ? F.status : F.state === "complete" ? "Đã đo xong · mở để xuất báo cáo" : "Nghiệm thu bản đồ · phiên riêng";
		if (e.textContent !== t && (e.textContent = t), this.active && this.context.ready()) {
			if (this.pendingMeasure && (this.pendingMeasure = !1, F.start(this.pose.site + " · " + this.pose.hour + ":00 · " + this.pose.zoom, {
				...this.metadata(),
				mapReviewCaptureId: ++this.captureId
			})), this.pendingImage) {
				if (this.settle-- > 0) return;
				this.pendingImage = !1;
				let e = { ...this.pose };
				this.context.canvas.toBlob((t) => {
					t ? (this.download(t, "png", e), this.output.textContent = "Đã xuất ảnh " + e.site + " · " + this.context.canvas.width + "×" + this.context.canvas.height + " pixel.") : this.output.textContent = "Không lấy được ảnh từ khung hình.";
				});
			} else this.output.textContent?.startsWith("Đang tải") && (this.output.textContent = this.pose.site + " sẵn sàng · " + this.context.canvas.width + "×" + this.context.canvas.height + " pixel.");
		}
	}
	shaderError(e) {
		this.shaderErrors.length < 12 && this.shaderErrors.push(e), this.output.textContent = "Có lỗi shader. Xuất báo cáo để xem chi tiết.";
	}
	dispose() {
		this.root.remove();
	}
};
// src/openworld/scene-color.ts
function hi(e, t, n, r = [], i = !1) {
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
var gi = class {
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
		let s = hi(a, n, r, i, !0), c = {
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
function _i(e, t) {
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
function vi(e, t, n = .42, r = !1) {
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
var yi = class {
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
}, bi = class {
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
}, xi = [
	{
		h: 0,
		top: "#070d1c",
		bottom: "#101921",
		fog: "#253747",
		sun: "#6f86c8",
		sunI: .24,
		hemiI: .38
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
		fog: "#253747",
		sun: "#6f86c8",
		sunI: .24,
		hemiI: .38
	}
];
function Si(e) {
	let t = (e % 24 + 24) % 24, n = xi.findIndex((e) => e.h > t);
	n < 0 && (n = xi.length);
	let r = xi[n - 1] ?? xi[0], i = xi[n % xi.length], a = (t - r.h) / ((n === xi.length ? 24 : i.h) - r.h), o = (e) => new Re(r[e]).lerp(new Re(i[e]), a);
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
var Ci = class {
	root = new n();
	time = 0;
	positions = /* @__PURE__ */ new Float32Array(144);
	motes;
	lights = [];
	constructor() {
		let e = new Fe();
		e.setAttribute("position", new fe(this.positions, 3)), this.motes = new i(e, new b({
			color: "#f2e5a4",
			size: .09,
			transparent: !0,
			opacity: .3,
			depthWrite: !1
		})), this.motes.layers.set(1), this.motes.frustumCulled = !1, this.root.add(this.motes);
		for (let e = 0; e < 4; e++) {
			let e = new s("#ffb15c", 0, 14, 2);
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
function wi() {
	let e = ee(291107), t = [];
	for (let n = 0; n < 400; n++) {
		let n = e() * Math.PI * 2, r = .15 + e() * .85, i = 245 * Math.sqrt(1 - r * r);
		t.push(Math.cos(n) * i, r * 245, Math.sin(n) * i);
	}
	let n = new Fe();
	return n.setAttribute("position", new te(t, 3)), new i(n, new b({
		color: "#e5edff",
		size: 1.5,
		sizeAttenuation: !1,
		transparent: !0,
		opacity: 0,
		depthWrite: !1,
		fog: !1
	}));
}
function Ti() {
	let e = document.createElement("canvas");
	e.width = e.height = 16;
	let t = e.getContext("2d");
	for (let e = 0; e < 16; e++) for (let n = 0; n < 16; n++) {
		let r = Math.hypot(n - 7.5, e - 7.5);
		r > 7 || (t.fillStyle = r > 6 ? "#c9cda7" : (n === 5 || n === 6) && (e === 5 || e === 6) || (n === 10 || n === 11) && (e === 9 || e === 10) ? "#d3d4af" : "#f0edc4", t.fillRect(n, e, 1, 1));
	}
	let n = new je(e);
	return n.magFilter = n.minFilter = A, n.colorSpace = E, new k(new T(9, 9), new j({
		map: n,
		transparent: !0,
		alphaTest: .5,
		depthWrite: !1,
		fog: !1
	}));
}
// src/openworld/camera.ts
var Ei = class {
	mode = "isometric";
	fixedAngle = !0;
	yaw = Math.PI * .25;
	pitch = Math.PI / 6;
	isoZoom = 15;
	perspDistance = 13;
	isoCamera;
	perspCamera;
	maxIsoZoom = 32;
	yawTarget = this.yaw;
	isDragging = !1;
	allowPrimaryDrag = () => !0;
	lastX = 0;
	lastY = 0;
	previousFocus = null;
	lead = new S();
	targetPos = new S();
	desiredCamPos = new S();
	impact = new Kn();
	shakeOffset = new S();
	shakenCamera = null;
	reflectionTime = 0;
	reflectionBlend = 0;
	inspectReflection() {
		this.reflectionTime = 2;
	}
	constructor(e) {
		let t = window.innerWidth / window.innerHeight;
		this.isoCamera = new qe(-this.isoZoom * t, this.isoZoom * t, this.isoZoom, -this.isoZoom, .1, 300), this.perspCamera = new r(56, t, .2, 420), e.addEventListener("pointerdown", (e) => {
			this.fixedAngle || (e.button === 2 || e.button === 0 && this.allowPrimaryDrag()) && (this.isDragging = !0, this.lastX = e.clientX, this.lastY = e.clientY);
		}), window.addEventListener("pointerup", () => {
			this.isDragging = !1;
		}), window.addEventListener("pointercancel", () => {
			this.isDragging = !1;
		}), window.addEventListener("pointermove", (e) => {
			if (!this.isDragging) return;
			let t = e.clientX - this.lastX, n = e.clientY - this.lastY;
			this.lastX = e.clientX, this.lastY = e.clientY, this.yaw -= t * .0065, this.yawTarget = this.yaw, this.pitch = this.mode === "third-person" ? O.clamp(this.pitch + n * .0055, .14, 1.25) : Math.PI / 6;
		}), e.addEventListener("wheel", (e) => {
			e.preventDefault(), this.mode === "isometric" ? (this.isoZoom = O.clamp(this.isoZoom + e.deltaY * .012, 7.5, this.maxIsoZoom), this.resize()) : this.perspDistance = O.clamp(this.perspDistance + e.deltaY * .01, 5.5, 28);
		}, { passive: !1 }), e.addEventListener("contextmenu", (e) => e.preventDefault());
	}
	get activeCamera() {
		return this.mode === "isometric" ? this.isoCamera : this.perspCamera;
	}
	toggleMode() {
		return this.fixedAngle || (this.mode = this.mode === "isometric" ? "third-person" : "isometric", this.pitch = this.mode === "isometric" ? Math.PI / 6 : .42, this.resize()), this.mode;
	}
	rotateStep(e) {
		this.fixedAngle || (this.yawTarget += e);
	}
	resetIsometric(e, t) {
		this.mode = "isometric", this.isoZoom = e, this.pitch = Math.PI / 6, this.yawTarget = this.yaw = Math.PI / 4, this.previousFocus = null, this.lead.set(0, 0, 0), this.reflectionTime = this.reflectionBlend = 0, this.targetPos.copy(t).y += 1.3, this.impact.reset(), this.resize();
	}
	resize() {
		let e = window.innerWidth / window.innerHeight;
		this.isoCamera.left = -this.isoZoom * e, this.isoCamera.right = this.isoZoom * e, this.isoCamera.top = this.isoZoom, this.isoCamera.bottom = -this.isoZoom, this.isoCamera.updateProjectionMatrix(), this.perspCamera.aspect = e, this.perspCamera.updateProjectionMatrix();
	}
	update(e, t, n) {
		this.yaw = O.damp(this.yaw, this.yawTarget, 12, t), this.shakenCamera && this.shakenCamera.position.sub(this.shakeOffset);
		let r = this.previousFocus ? e.clone().sub(this.previousFocus) : new S();
		r.length() > 5 ? r.set(0, 0, 0) : r.multiplyScalar(.18 / Math.max(.001, t)).clampLength(0, 1.6), r.y = 0, this.lead.lerp(r, Math.min(1, t * 5)), this.previousFocus = e.clone();
		let i = new S(e.x, e.y + 1.2, e.z).add(this.lead);
		this.targetPos.lerp(i, Math.min(1, t * 11)), this.reflectionTime = Math.max(0, this.reflectionTime - t), this.reflectionBlend = O.damp(this.reflectionBlend, +(this.reflectionTime > 0), 7, t);
		let a = this.fixedAngle ? this.pitch : O.lerp(this.pitch, Math.max(this.pitch, 1.05), this.reflectionBlend), o = this.mode === "isometric" ? 60 : this.perspDistance, s = Math.cos(a) * o, c = Math.sin(a) * o, l = this.targetPos.x - Math.sin(this.yaw) * s, u = this.targetPos.z - Math.cos(this.yaw) * s, d = this.targetPos.y + c;
		if (this.mode === "third-person") {
			let e = n.heightAt(l, u) + .9;
			d < e && (d = e);
		}
		this.desiredCamPos.set(l, d, u);
		let f = this.activeCamera;
		f.position.lerp(this.desiredCamPos, Math.min(1, t * 14)), f.lookAt(this.targetPos);
		let p = this.impact.advance(t);
		this.shakeOffset.set(p.x * M.shake, p.y * M.shake, 0).applyQuaternion(f.quaternion), f.position.add(this.shakeOffset), f.updateMatrixWorld(), this.shakenCamera = f;
	}
}, Di = class {
	root;
	snow = !1;
	positions = /* @__PURE__ */ new Float32Array(2520);
	rng = ee(4831);
	constructor() {
		for (let e = 0; e < this.positions.length; e += 6) this.positions[e] = (this.rng() - .5) * 60, this.positions[e + 1] = this.rng() * 24 - 4, this.positions[e + 2] = (this.rng() - .5) * 60, this.endPoint(e);
		let e = new Fe();
		e.setAttribute("position", new fe(this.positions, 3)), this.root = new t(e, new D({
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
}, Oi = "openworld-progress-v1", ki = 2, Ai = class e {
	storage;
	data = {
		version: 1,
		generator: ki,
		active: "",
		worlds: {}
	};
	error = null;
	constructor(t) {
		this.storage = t;
		try {
			let n = t.getItem(Oi);
			if (!n) return;
			let r = JSON.parse(n);
			if (r.version !== 1 || r.generator !== ki || !r.worlds || typeof r.worlds != "object") return;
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
			return this.storage.setItem(Oi, JSON.stringify(this.data)), this.error = null, !0;
		} catch {
			return this.error = "Không ghi được bản lưu; tiến trình hiện tại vẫn giữ trong phiên này", !1;
		}
	}
}, ji = class {
	root = new n();
	particles = [];
	slashes = [];
	rng = ee(93471);
	mesh = new g(new T(1, 1), new j({
		transparent: !0,
		opacity: .9,
		depthWrite: !1,
		side: 2,
		forceSinglePass: !0
	}), 512);
	dummy = new Xe();
	lastStep = new S();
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
		this.slashTexture = new je(e), this.slashTexture.magFilter = this.slashTexture.minFilter = A, this.slashTexture.colorSpace = E;
	}
	reset() {
		this.particles.length = 0, this.mesh.count = 0, this.stepReady = !1, this.wasGrounded = !0;
		for (let e of this.slashes) this.root.remove(e.mesh), e.mesh.geometry.dispose(), e.mesh.material.dispose();
		this.slashes.length = 0;
	}
	emit(e, t, n, r, i, a, o, s, c, l = 5) {
		this.particles.length >= 512 || this.particles.push({
			position: new S(e, t, n),
			velocity: new S(a, o, s),
			color: new Re(r),
			life: c,
			total: c,
			size: i,
			gravity: l
		});
	}
	swing(e, t, n, r = new S(1, 0, 0)) {
		let i = new k(new T(2.3, 2.3), new j({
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
};
// src/openworld/village-safe-position.ts
function Mi(e, t, n, r, i, a) {
	if (!t(e.x, e.z)) return null;
	let o = [];
	for (let t = -32; t <= 32; t++) for (let a = -32; a <= 32; a++) {
		let s = Math.hypot(t, a);
		if (s < .5 || s > 32) continue;
		let c = e.x + t, l = e.z + a, u = n(c, l);
		u <= r(c, l) + .3 || Math.abs(u - e.y) > 1.5 || i(c, l) || o.push({
			x: c,
			y: u,
			z: l
		});
	}
	return o.sort((t, n) => Number(a(n)) - Number(a(t)) || Math.hypot(t.x - e.x, t.z - e.z) - Math.hypot(n.x - e.x, n.z - e.z)), o[0] ?? null;
}
// src/openworld/town-overview.ts
var Ni = {
	overview: "Tổng quan",
	people: "Cư dân",
	build: "Xây dựng",
	farm: "Trồng trọt",
	ranch: "Chăn nuôi",
	stock: "Kho & xưởng",
	market: "Giao thương"
};
function Pi(e) {
	let t = e.townStatus, n = [], r = e.realm, i = e.repairTargets.filter((e) => xn(e.point) < 70).length;
	i && n.push({
		id: "repairs",
		tab: "build",
		text: i + " công trình cần sửa · cầm búa và mang gỗ/đá"
	});
	let a = r.residents.filter((e) => !e.home).length;
	(a || t.residents > t.capacity) && n.push({
		id: "housing",
		tab: "people",
		text: Math.max(a, t.residents - t.capacity) + " cư dân cần giường"
	}), t.residents && t.foodDays < 2 && n.push({
		id: "food",
		tab: "stock",
		text: "Kho chỉ còn " + t.foodDays + " ngày thức ăn"
	});
	let o = Object.entries(r.stock).filter(([t, n]) => {
		let i = r.foodStorage.remainingDays(t, e.foodPreservation);
		return n > 0 && i !== null && i < 1;
	}).length;
	o && n.push({
		id: "freshness",
		tab: "stock",
		text: o + " loại thực phẩm có lô sắp hết hạn"
	});
	let s = [...e.farm.plots.values()].filter((e) => e.owner === "village" && e.seed && e.growth < 1 && e.water < .15).length;
	s && n.push({
		id: "water",
		tab: "farm",
		text: s + " luống giao làng khô, đang ngừng lớn"
	});
	let c = [...e.husbandry.animals.values()].filter((e) => e.thirst < 60 || e.hunger < 60).length;
	c && n.push({
		id: "animals",
		tab: "ranch",
		text: c + " vật nuôi thiếu ăn hoặc nước"
	});
	let l = e.structures.filter((e) => e.kind === "watchtower").length - e.staffedTowers.length;
	return l && n.push({
		id: "guards",
		tab: "people",
		text: l + " chòi canh chưa có vệ binh"
	}), e.townIndustry.jobs.some((t) => gn.has(Bn[t.recipe].station) && !(e.townIndustry.fuel[Bn[t.recipe].station] > 0)) && ![
		"wood",
		"charcoal",
		"coal",
		"peat"
	].some((e) => (r.stock[e] ?? 0) > 0) && n.push({
		id: "fuel",
		tab: "stock",
		text: "Bếp đang chờ nhiên liệu"
	}), {
		status: t,
		alerts: n,
		projects: e.construction.projects.size,
		plots: e.farm.plots.size,
		animals: e.husbandry.animals.size
	};
}
// src/openworld/town-hud.ts
var Fi = class {
	session;
	root = document.createElement("section");
	main = document.createElement("button");
	warning = document.createElement("button");
	timer = 0;
	target = "overview";
	constructor(e, t) {
		this.session = e, this.root.className = "town-hud", this.root.hidden = !0, this.root.setAttribute("aria-label", "Tình hình lãnh địa"), this.main.onclick = () => t("overview"), this.warning.onclick = () => t(this.target), this.root.append(this.main, this.warning), document.body.append(this.root);
	}
	update(e, t) {
		if (this.root.hidden = !t || !this.session.realm.level, this.root.hidden || (this.timer -= e, this.timer > 0)) return;
		this.timer = 1;
		let { status: n, alerts: r } = Pi(this.session);
		this.main.textContent = (this.session.realm.name || "Lãnh địa") + " · Dân " + n.residents + "/" + n.capacity + " · Lương " + n.foodDays + " ngày · Vui " + n.happiness + "% · An " + n.safety + "%", this.main.setAttribute("aria-label", "Mở sổ làng. " + this.main.textContent), this.warning.hidden = !r.length, r.length && (this.target = r[0].tab, this.warning.textContent = "! " + r[0].text + (r.length > 1 ? " · +" + (r.length - 1) + " cảnh báo" : ""));
	}
	dispose() {
		this.root.remove();
	}
}, Ii = [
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
function Li(e, t) {
	return Math.abs(e) < 3 && t > -26 && t < 17 || Math.abs(t + 8) < 3 && Math.abs(e) < 18 || Ii.some((n) => Math.abs(e - n.x) < 5 && Math.abs(t - n.z) < 5);
}
function Ri() {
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
var zi = class {
	game;
	root = new n();
	terrain;
	cards = [];
	textures = [];
	geometries = [];
	materials = [];
	hud = document.createElement("div");
	veil = document.createElement("div");
	constructor(e, t) {
		this.game = t, this.terrain = new Je({
			...e.preset,
			forestLandscape: !1,
			chapterOne: !1,
			waterLevel: -100
		}, e.seed), this.terrain.heightAt = (e, t) => Li(e, t) ? 0 : 20;
		let n = new De(1.97, .4, 1.97), r = new be({ color: "#b68c62" }), i = [];
		for (let e = -18; e <= 18; e += 2) for (let t = -26; t <= 16; t += 2) Li(e, t) && i.push({
			x: e,
			z: t
		});
		let a = new g(n, r, i.length), o = new He();
		i.forEach((e, t) => a.setMatrixAt(t, o.makeTranslation(e.x, -.2, e.z))), this.root.add(a), this.geometries.push(n), this.materials.push(r);
		for (let e of Ii) {
			let t = Qn[e.art];
			if (!t) continue;
			let n = (e, t = !1) => {
				let n = new v().load(e);
				return n.colorSpace = t ? "" : E, n.magFilter = n.minFilter = A, n.generateMipmaps = !1, this.textures.push(n), n;
			}, r = new T(5, 5);
			r.translate(0, 5 * (t.foot - .5), 0);
			let i = Qe(n(t.world), n(t.world.replace(".png", "-normal.png"), !0));
			i.color.set("#e3bc85");
			let a = new k(r, i);
			a.layers.set(1), a.position.set(e.x, 0, e.z), this.root.add(a), this.cards.push(a), this.geometries.push(r), this.materials.push(i);
		}
		let c = new s("#ffdb99", 12, 70, 1);
		c.position.set(0, 8, -5), c.layers.enable(1), this.root.add(c), this.hud.className = "chapter-memory-hud", this.hud.hidden = !0, this.veil.className = "chapter-memory-veil", this.veil.hidden = !0, this.veil.setAttribute("aria-hidden", "true"), this.veil.style.borderImageSource = Ri(), document.body.append(this.hud, this.veil);
	}
	interact(e) {
		let t = this.game;
		if (!t.story.dream.active) return !1;
		let n = Ii.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4);
		return n >= 0 ? (t.story.dream.visited.includes(n) || t.story.dream.visited.push(n), t.chapter.notices.push(Ii[n].text), t.story.dream.visited.length === 3 && t.chapter.leaveDream(!0)) : Math.hypot(e.x, e.z - 12) < 4 ? t.chapter.leaveDream(!1) : t.chapter.notices.push("Gần một dấu tích, bấm G để nhớ lại. Lối về ở phía nam."), !0;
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
function Bi(e, t, n) {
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
		for (let t of Kt) e.tutorial.mark(t.id);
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
			for (let t of ei) for (let n of t) e.chapter.puzzles.bell(n);
			e.chapter.progressStory();
		}
		if ([
			"roots",
			"memory",
			"seed"
		].includes(n)) {
			for (let t of Zr) e.chapter.puzzles.menhir(t);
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
		let r = Be(e.worldGeneration);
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
var Vi = {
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
}, Hi = class {
	root = new n();
	materials = /* @__PURE__ */ new Map();
	bursts = [];
	castMaterials = /* @__PURE__ */ new Map();
	castGeometry = new T(3.2, 3.2);
	castCircles = [];
	runeTextures = /* @__PURE__ */ new Map();
	castRunes = [];
	orb = this.card("light-orb");
	shield = this.card("leaf-shield");
	lamp = new s("#92e7e1", 9, 14, 1.5);
	bridge = new n();
	branchGeometry = new Ze(.15, .22, 1, 5);
	branchMaterial = new be({ color: "#918069" });
	bridgeKey = "";
	time = 0;
	orbSpawn = 1;
	cameraRight = new S();
	constructor() {
		this.lamp.layers.enable(1), this.orb.visible = this.shield.visible = this.lamp.visible = !1, this.root.add(this.lamp, this.bridge);
	}
	card(e) {
		let t = this.materials.get(e);
		if (!t) {
			let n = new v().load("/openworld-art/v39/spell-" + e + ".png");
			n.colorSpace = E, n.magFilter = n.minFilter = A, n.generateMipmaps = !1, t = new j({
				map: n,
				transparent: !0,
				depthWrite: !1
			}), this.materials.set(e, t);
		}
		let [, n, r] = Vi[e], i = new k(new T(n, r), t);
		return this.root.add(i), i;
	}
	frame(e, t, n) {
		if (e.userData.frame === n) return;
		let r = e.geometry.attributes.uv, i = Vi[t][0];
		for (let e = 0; e < 4; e++) r.setX(e, (n + e % 2) / i);
		r.needsUpdate = !0, e.userData.frame = n;
	}
	burst(e, t, n, r, i = !1) {
		let a = this.card(e);
		e === "root-eruption" && a.geometry.translate(0, (59.5 / 64 - .5) * Vi[e][2], 0), a.position.set(t.x, t.y + n, t.z), this.bursts.push({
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
			r.translate(64, 32), r.scale(1, .5), r.textAlign = "center", r.textBaseline = "middle", r.strokeStyle = Ot[e].color;
			for (let [e, t] of [
				[55, 2],
				[39, 2],
				[34, 1]
			]) r.lineWidth = t, r.beginPath(), r.arc(0, 0, e, 0, 2 * Math.PI), r.stroke();
			r.fillStyle = "#e8ffff", r.font = "bold 12px sans-serif", Object.values(Ot).forEach(({ glyph: e }, t) => {
				let n = t * Math.PI / 4;
				r.fillText(e, 47 * Math.cos(n), 47 * Math.sin(n));
			}), r.font = "bold 28px sans-serif", r.fillStyle = Ot[e].color, r.fillText(Ot[e].glyph, 0, 0);
			let i = new je(t);
			i.colorSpace = E, i.minFilter = i.magFilter = A, i.generateMipmaps = !1, n = new j({
				map: i,
				transparent: !0,
				depthWrite: !1,
				blending: 2
			}), this.castMaterials.set(e, n);
		}
		let r = new k(this.castGeometry, n.clone());
		r.rotation.x = -Math.PI / 2, r.position.set(t.x, t.y + .085, t.z), this.root.add(r), this.castCircles.push({
			mesh: r,
			elapsed: 0
		});
	}
	showCastRunes(e, t, n) {
		e.forEach((r, i) => {
			let a = this.runeTextures.get(r);
			if (!a) {
				let e = document.createElement("canvas");
				e.width = e.height = 48;
				let t = e.getContext("2d");
				if (!t) return;
				t.font = "bold 32px sans-serif", t.textAlign = "center", t.textBaseline = "middle", t.strokeStyle = "#173232", t.lineWidth = 4, t.strokeText(Ot[r].glyph, 24, 24), t.fillStyle = Ot[r].color, t.fillText(Ot[r].glyph, 24, 24), a = new je(e), a.colorSpace = E, a.minFilter = a.magFilter = A, a.generateMipmaps = !1, this.runeTextures.set(r, a);
			}
			let o = new x(new l({
				map: a,
				transparent: !0,
				depthWrite: !1
			}));
			o.scale.setScalar(.85), this.root.add(o), this.castRunes.push({
				sprite: o,
				origin: new S(t.x, t.y, t.z),
				side: i - (e.length - 1) / 2,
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
		let a = O.smoothstep(this.orbSpawn, .25, 1);
		this.orb.visible = this.lamp.visible = e.magic.hasBuff("light"), this.orb.scale.setScalar(.08 + .92 * a), this.lamp.intensity = 9 * a, this.orb.position.set(t.x + .65, t.y + 1.9 + Math.sin(this.time * 3) * .12, t.z), this.lamp.position.copy(this.orb.position), this.shield.visible && !e.magic.hasBuff("shield") && this.burst("shield-break", t, .85, .35), this.shield.visible = e.magic.hasBuff("shield"), this.shield.position.set(t.x, t.y + .85, t.z), n.getWorldQuaternion(this.orb.quaternion), n.getWorldQuaternion(this.shield.quaternion), this.frame(this.orb, "light-orb", this.orbSpawn < 1 ? Math.floor(this.orbSpawn * 6) : Math.floor(this.time * 8) % 6), this.frame(this.shield, "leaf-shield", Math.floor(this.time * 10) % 8);
		for (let e of i) {
			let n = Lt[e.id].runes;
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
			let i = t.light ? O.smoothstep(n, .22, .73) : 0;
			t.sprite.position.copy(t.origin).addScaledVector(this.cameraRight, t.side * (.7 + n * .55) * (1 - i)), t.sprite.position.y += 1.7 + n * 1.4 * (1 - i), t.light && t.sprite.position.lerp(this.orb.position, i), t.sprite.material.opacity = 1 - O.smoothstep(n, .45, t.light ? .74 : 1);
		}
		for (let { id: t, at: n } of e.chapter.effects.splice(0)) t === "bolt-impact" ? this.burst(t, n, 0, .45) : t === "root-eruption" ? this.burst(t, n, .035, 8 / 14) : t === "purify" ? this.burst(t, n, 1.25, 1) : t === "pillar-light" ? this.burst("puzzle-success", n, 1.12, 1) : this.burst(t, n, 1, t === "puzzle-success" ? 1 : .65);
		for (let e = this.bursts.length - 1; e >= 0; e--) {
			let t = this.bursts[e];
			if (t.elapsed += r, t.elapsed >= t.duration) {
				t.mesh.removeFromParent(), t.mesh.geometry.dispose(), this.bursts.splice(e, 1);
				continue;
			}
			let i = Vi[t.id][0], a = Math.floor(t.elapsed / t.duration * i);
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
				let r = new k(this.branchGeometry, this.branchMaterial);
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
}, Ui = Ie, Wi = class {
	g;
	cave;
	toast;
	save;
	crystal;
	root = new n();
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
		let { door: n } = We(t), r = Me(n, e);
		return ge(t, this.g.chapter.puzzles.solved.has("crystal") || r);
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
		let i = new v().load("/openworld-art/v39/" + t + ".png");
		i.colorSpace = E, i.minFilter = i.magFilter = A, i.generateMipmaps = !1, i.repeat.set(1 / n, 1 / r), this.textures.push(i), e.material.map = i;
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
		let e = this.cave.door, t = h(this.g.chapter.damChoice, this.g.worldGeneration);
		return t && e.x === t.x && e.z === t.z ? "beaver" : e.x === 16 && e.z === -8 ? "roots" : e.x === 420 && e.z === -380 ? "crystal" : e.x === Ve.x && e.z === Ve.z ? "wolf" : null;
	}
	clear() {
		this.g.chapter.crystalVaultDoor = null, this.g.chapter.crystalDrop = null;
		for (let e of this.vaultWalls) e.geometry.dispose(), e.material.dispose();
		this.vaultWalls = [], this.rootTrail?.geometry.dispose(), this.rootTrail?.material.dispose(), this.rootTrail = null, this.rootPulse = 0, this.releaseMotes(), this.beamPath = [];
		for (let e of this.cards) e.geometry.dispose(), ir(e.material);
		this.cards = [], this.textures.forEach((e) => e.dispose()), this.textures = [], this.root.clear(), this.beam?.geometry.dispose(), (this.beam?.material)?.dispose(), this.beam = null, this.beamSignature = "", this.mirrorPoints = [], this.doorMesh = void 0, this.resources = [], this.held = -1, this.progress = 0;
	}
	card(e, t, n) {
		let r = Ar[e] ?? Qn[e], i = r ? null : rt(e);
		if (!r && !i) return;
		let a = (e, t = !1) => {
			let n = new v().load(e);
			return n.colorSpace = t ? "" : E, n.minFilter = n.magFilter = A, n.generateMipmaps = !1, this.textures.push(n), n;
		}, o = new T(n, n);
		o.translate(0, n * ((r?.foot ?? 1) - .5), 0);
		let s = new k(o, Qe(i?.map ?? a(r.world), i?.normalMap ?? a(r.world.replace(".png", "-normal.png"), !0)));
		return r && (s.material.userData.spritePixelGrid = new ue(r.width ?? 192, r.height ?? 192)), s.layers.set(1), s.position.set(t.x, this.cave.terrain.heightAt(t.x, t.z), t.z), this.cards.push(s), this.root.add(s), s;
	}
	resourceMesh(e, t) {
		let n = !this.g.chapter.resources.available(e, this.g.survival.day, this.g.survival.hour), r = e.kind + (n ? "_depleted" : ""), i = Rt(e.kind, r, t);
		if (!i) return this.card(e.kind, e, t);
		let a = new k(i.geometry, i.material);
		return a.layers.set(1), a.position.set(e.x, this.cave.terrain.heightAt(e.x, e.z), e.z), a.castShadow = a.receiveShadow = !0, a.userData = {
			volumeResource: !0,
			resourceArt: r
		}, this.cards.push(a), this.root.add(a), a;
	}
	sync() {
		if (this.key !== this.cave.spaceId) {
			if (this.clear(), this.key = this.cave.spaceId, this.points = Ui(this.cave.layout), this.kind === "beaver") {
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
					let n = this.resourceMesh(t, 3);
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
					let n = this.card("lm_mural_eight", e, 5);
					if (n) {
						n.userData.rootMural = !0, n.userData.wallAttached = !0;
						let t = xe(this.cave.layout, e);
						if (t) {
							let r = Math.atan2(t.normalX, t.normalZ), i = this.cave.terrain.heightAt(e.x, e.z);
							n.geometry.dispose(), n.geometry = new T(5, 5), n.position.set(t.x + t.normalX * .08, i + 2.15, t.z + t.normalZ * .08), n.rotation.y = r;
							let a = new k(new De(4.5, 3.2, .3), new Le({
								color: "#5a4e44",
								roughness: 1
							}));
							a.position.set(t.x - t.normalX * .09, i + 1.75, t.z - t.normalZ * .09), a.rotation.y = r, a.layers.set(1), a.receiveShadow = !0, a.userData.wallAttached = !0, this.cards.push(a), this.root.add(a);
						}
						let r = n.material, i = r.onBeforeCompile;
						r.emissiveMap = r.map, r.emissive.set("#c8ffe8"), r.emissiveIntensity = .6, r.onBeforeCompile = (e, t) => {
							i.call(r, e, t), e.fragmentShader = e.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance*=smoothstep(.40,.72,min(sampledDiffuseColor.r,min(sampledDiffuseColor.g,sampledDiffuseColor.b)));");
						}, r.customProgramCacheKey = () => "root-mural-chalk-v1";
					}
					let r = Se(this.cave.layout, e), i = [];
					for (let e = 1; e < r.length; e++) {
						let t = r[e - 1], n = r[e];
						for (let e of [.12, .8]) {
							let r = t.x + (n.x - t.x) * e, a = t.z + (n.z - t.z) * e;
							i.push(new S(r, this.cave.terrain.heightAt(r, a) + .07, a));
						}
						if (e % 5 == 2) {
							let e = this.card("lam_sap_root", n, 2.8);
							e && (e.position.y += 1.35, e.userData.rootGlow = !0);
						}
					}
					this.rootTrail = new t(new Fe().setFromPoints(i), new D({
						color: "#85e5da",
						transparent: !0,
						depthWrite: !1
					})), this.root.add(this.rootTrail);
				}
			} else if (this.kind === "crystal" && this.cave.chapterRoom) {
				let e = this.cave.chapterRoom;
				this.points = [ye(e, 0, 2)], this.mirrorPoints = Pn.map((t) => ye(e, t.x, t.z));
				for (let [e, t] of this.mirrorPoints.entries()) {
					let n = e === 2 && !this.g.chapter.puzzles.crystalClean, r = Wt(2.1, n);
					r.position.set(t.x, this.cave.terrain.heightAt(t.x, t.z), t.z), r.userData = {
						mirror: e,
						volumeMirror: !0,
						dirty: n
					}, this.cards.push(r), this.root.add(r);
				}
				let t = We(e), n = t.door, r = Vt(2.9);
				r.position.set(n.x, this.cave.terrain.heightAt(n.x, n.z), n.z), this.cards.push(r), this.root.add(r);
				for (let e of t.walls) {
					let t = Ft(e.width, e.depth);
					t.position.set(e.x, this.cave.terrain.heightAt(e.x, e.z), e.z), this.root.add(t), this.vaultWalls.push(t);
				}
				this.doorMesh = r, this.g.chapter.crystalVaultDoor = n, this.doorTime = +!!this.g.chapter.puzzles.solved.has("crystal"), this.g.chapter.crystalDrop = {
					...t.drop,
					y: this.cave.terrain.heightAt(t.drop.x, t.drop.z)
				}, this.g.chapter.placeCrystalFigurine(this.g.chapter.crystalDrop), this.resources = Ae(this.cave.layout, e);
				for (let e of this.resources) {
					let t = this.resourceMesh(e, e.size);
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
		let r = this.g.story.hasEmber, a = .45 + .3 * Math.sin(this.rootPulse * 6);
		this.rootTrail && (this.rootTrail.visible = r, this.rootTrail.material.opacity = a);
		for (let e of this.cards) {
			if ((e.geometry.userData.landmark25d || e !== this.doorMesh && !e.userData.wallAttached && !e.userData.volumeResource && !e.userData.volumeMirror) && t.getWorldQuaternion(e.quaternion), e.userData.rootMural && (e.visible = this.g.chapter.puzzles.solved.has("mural")), e.userData.rootGlow || e.userData.rootMushroom !== void 0) {
				let t = e.material, n = e.userData.rootMushroom;
				t.emissiveMap = t.map, t.emissive.set("#76dfcf"), t.emissiveIntensity = e.userData.rootGlow ? r ? a : .035 : this.g.chapter.puzzles.muralLit[n] ? .72 : .04;
			}
			if (e.userData.hunter && (e.visible = !this.g.story.sideDone.has("side:hunter_lost")), e.userData.resource) {
				let t = e.userData.resource, n = this.g.chapter.resources.available(t, this.g.survival.day, this.g.survival.hour);
				if (e.userData.volumeResource && t.kind.startsWith("nature_lam_crystal_")) {
					let r = t.kind + (n ? "" : "_depleted");
					if (e.userData.resourceArt !== r) {
						let n = Rt(t.kind, r, t.size);
						e.geometry.dispose(), ir(e.material), e.geometry = n.geometry, e.material = n.material, e.userData.resourceArt = r;
					}
					e.visible = !0;
				} else e.visible = n;
			}
		}
		if (this.kind === "crystal" && this.cave.chapterRoom) {
			let e = this.g.chapter.puzzles, r = e.mirrors.join(":") + ":" + e.crystalClean;
			if (r !== this.beamSignature) {
				for (let n of this.cards) {
					let r = n.userData.mirror;
					if (r !== void 0 && n.userData.volumeMirror) {
						let i = r === 2 && !e.crystalClean;
						if (n.userData.dirty !== i) {
							let e = Wt(2.1, i);
							n.geometry.dispose(), ir(n.material), n.geometry = e.geometry, n.material = e.material, n.userData.dirty = i;
						}
						n.material.map.offset.set(e.mirrors[r] / 4, i ? 0 : .5), t.getWorldQuaternion(n.quaternion);
					}
				}
				this.beamSignature = r, this.beam?.geometry.dispose(), (this.beam?.material)?.dispose(), this.beam?.removeFromParent();
				let n = e.crystalBeam().points.map((e) => {
					let t = ye(this.cave.chapterRoom, e.x, e.z);
					return new S(t.x, this.cave.terrain.heightAt(t.x, t.z) + 1.2, t.z);
				});
				if (this.beam = new se(new Fe().setFromPoints(n), new D({ color: "#adfff3" })), this.root.add(this.beam), this.releaseMotes(), this.beamPath = n, this.beamTravel = 0, n.length > 1) {
					let e = new Fe();
					e.setAttribute("position", new fe(new Float32Array(3 * Math.ceil((n.length - 1) / 1.5)), 3)), this.beamMotes = new i(e, new b({
						color: "#e8ffff",
						size: .15,
						depthWrite: !1
					})), this.beamMotes.frustumCulled = !1, this.root.add(this.beamMotes);
				}
			}
			if (this.advanceBeam(n), this.doorMesh) {
				let t = e.solved.has("crystal");
				this.doorTime = t ? Math.min(1, this.doorTime + n) : 0;
				let r = t ? Math.min(8, 1 + Math.floor(this.doorTime * 8)) : 0, i = this.doorMesh.material.map;
				i && (i.offset.x = r / 9), this.doorMesh.morphTargetInfluences && (this.doorMesh.morphTargetInfluences[0] = r < 5 ? 0 : (r - 4) / 4), this.doorMesh.material.emissiveIntensity = r === 0 ? 0 : Math.min(1, r / 4);
			}
		}
		let o = this.points.findIndex((t) => Math.hypot(t.x - e.x, t.z - e.z) < 3);
		if (this.hint.textContent = this.kind === "beaver" ? "Cụm Lam Tinh lớn trong hang · cầm cuốc sắt, đánh hoặc G ở gần" : this.kind === "wolf" ? "Tìm Khải ở sâu trong hang · đánh đuổi hai sói · G để cứu" : this.kind === "crystal" ? this.g.chapter.puzzles.solved.has("crystal") ? "Cửa rune đã mở · tìm Mảnh Ấn phía đông nam · R để nhặt" : "Tìm cụm pha lê · G để xoay gương" : o === 3 ? "G · Hứng Nhựa Lam" : o >= 0 ? "Giữ G · truyền Tàn Lửa " + Math.floor(this.progress / 2 * 100) + "%" : "Tìm ba nấm rễ và nguồn Nhựa Lam trong hang", !(this.held < 0)) {
			if (o !== this.held || n === 0) o !== this.held && this.release();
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
function Gi(e, t = !1) {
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
	let i = new je(n);
	return i.magFilter = A, i;
}
var Ki = class {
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
		let n = new je(e);
		n.magFilter = n.minFilter = A;
		let r = new g(new T(1.65, 1.65), new j({
			map: n,
			transparent: !0,
			depthWrite: !1,
			alphaTest: .1,
			polygonOffset: !0,
			polygonOffsetFactor: -1
		}), 96);
		return r.count = 0, r.frustumCulled = !1, r;
	})();
	mudMatrix = new He();
	mudScale = new S();
	mudColor = new Re();
	updateMud(e) {
		this.mudTrail.count = Math.min(96, e.length);
		for (let t = 0; t < this.mudTrail.count; t++) {
			let n = e[t], r = Math.min(1, n.remaining);
			this.mudMatrix.makeRotationX(-Math.PI / 2).scale(this.mudScale.set(r, r, 1)).setPosition(n.x, n.y + .04, n.z), this.mudTrail.setMatrixAt(t, this.mudMatrix), this.mudTrail.setColorAt(t, this.mudColor.setScalar(.7 + .3 * Math.min(1, n.remaining)));
		}
		this.mudTrail.instanceMatrix.needsUpdate = !0, this.mudTrail.instanceColor && (this.mudTrail.instanceColor.needsUpdate = !0);
	}
	mudWave = (() => {
		let e = new v().load("/openworld-art/v39/spell-mud-wave.png");
		e.colorSpace = E, e.magFilter = e.minFilter = A, e.generateMipmaps = !1;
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
	].map((e) => [e, Gi(e)]));
	rootCrack = Gi("roots", !0);
	root = new n();
	actors = /* @__PURE__ */ new Map();
	auras = /* @__PURE__ */ new Map();
	warnings = [];
	time = 0;
	glob = new y(.25, 8, 6);
	circle = new he(.84, 1, 32);
	square = new T(1, 1);
	materials = [new j({
		color: "#ed9874",
		transparent: !0,
		opacity: .55,
		depthWrite: !1,
		side: 2
	}), new j({
		color: "#d0eb9f",
		transparent: !0,
		opacity: .55,
		depthWrite: !1,
		side: 2
	})];
	eelSplash = new k(this.circle, new j({
		color: "#c8f6f5",
		transparent: !0,
		depthWrite: !1
	}));
	sapDrop = new T(.09, .19);
	sapGlow = new j({
		color: "#82f4df",
		transparent: !0,
		opacity: .82,
		depthWrite: !1,
		blending: 2
	});
	guardianTears(e, t, r) {
		let i = e.getObjectByName("guardian-sap");
		if (!i && t) {
			i = new n(), i.name = "guardian-sap";
			for (let e = 0; e < 6; e++) {
				let e = new k(this.sapDrop, this.sapGlow);
				e.layers.set(1), i.add(e);
			}
			e.add(i);
		}
		if (!i || (i.visible = t && r !== 2, !i.visible)) return;
		let a = qn.roots.size;
		i.children.forEach((e, t) => {
			let n = (this.time * 1.25 + t % 3 / 3) % 1, i = r === 1 ? 82 : t < 3 ? 54 : 64;
			e.visible = r !== 1 || t < 3, e.position.set((i / 128 - .5) * a, (.89 - 30 / 128) * a - n * .95, .025), e.scale.setScalar(.45 + .65 * Math.sin(Math.PI * n));
		});
	}
	rotFlood = new k(new he(Dn.inner, Dn.outer, 64, 5).rotateX(-Math.PI / 2), new j({
		color: "#38203f",
		transparent: !0,
		depthWrite: !1,
		side: 2
	}));
	shield = new k(new y(3.5, 12, 8), new j({
		color: "#a5e58a",
		wireframe: !0,
		transparent: !0,
		opacity: .28,
		depthWrite: !1
	}));
	hud = document.createElement("div");
	constructor() {
		this.root.name = "chapter-encounters", this.shield.visible = this.eelSplash.visible = !1, this.eelSplash.rotation.x = -Math.PI / 2, this.rotFlood.position.set(Dn.x, 0, Dn.z), this.rotFlood.visible = !1, this.root.add(this.rotFlood, this.shield, this.eelSplash, this.mudTrail), this.hud.className = "chapter-boss-hud", this.hud.hidden = !0, this.hud.innerHTML = "<strong></strong><meter min=\"0\" value=\"1\" max=\"1\" aria-label=\"Máu boss\"></meter><small></small>", document.body.append(this.hud);
	}
	update(e, t, n, r, i, a, o, s = []) {
		if (this.root.visible = i, this.hud.hidden = !0, !i) return;
		this.time += r, this.updateMud(s);
		let c = e.rotFloodActive;
		if (c && !this.rotFlood.visible) {
			let e = this.rotFlood.geometry.attributes.position;
			for (let t = 0; t < e.count; t++) e.setY(t, a.heightAt(Dn.x + e.getX(t), Dn.z + e.getZ(t)) + .045);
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
			let s = r === "roots" && i.hp <= 0 && e.defeated.has(r), l = e.guardianReturnProgress, f = qn[r], p = Math.atan2(t.x - i.x, t.z - i.z) - Math.atan2(n.position.x - i.x, n.position.z - i.z), m = Math.cos(p) > .55 ? 0 : Math.cos(p) < -.55 ? 2 : 1, h = wn(f.art, i.state === "windup" || i.phase >= 2 || r === "eel" && u ? "act" : "walk", m, i.state === "idle" || i.state === "dead" ? 0 : Math.floor(this.time * (i.state === "windup" || i.phase >= 2 ? 6 : 4)) % 4, i.hp > 0 ? i.phase : 1);
			if (!h) continue;
			let g = this.actors.get(r);
			if (!g) {
				let e = new T(f.size, f.size);
				e.translate(0, f.size * .39, 0), g = new k(e, Qe(h.map, h.normalMap)), g.layers.set(1), this.actors.set(r, g), this.root.add(g);
			}
			let _ = Math.hypot(i.x - t.x, i.z - t.z) < 45;
			g.visible = (i.hp > 0 && i.state !== "dive" || s && l < .94) && _;
			let v = i.hp > 0 ? r === "rot" ? 1 - (i.phase - 1) * .09 : 1 + (i.phase - 1) * .045 : .65;
			if (g.scale.set(m === 1 && Math.sin(p) < 0 ? -v : v, v, 1), g.position.set(i.x, i.y, i.z), s) {
				let e = d("L15"), t = O.smoothstep(l, 0, .4), n = O.smoothstep(l, .32, .94);
				g.scale.y *= 1 - .62 * t, g.scale.multiplyScalar(1 - .92 * n), g.position.x = O.lerp(i.x, e.x, n), g.position.z = O.lerp(i.z, e.z + 1.4, n), g.position.y = a.heightAt(g.position.x, g.position.z);
			}
			n.getWorldQuaternion(g.quaternion), g.material.map = h.map, g.material.normalMap = h.normalMap, g.material.userData.spriteNormalMap = h.normalMap, g.material.color.set(i.flash ? "#fff6dc" : i.enraged ? "#ffb487" : i.phase >= 2 ? "#fff0c2" : i.bound ? "#bfd9ad" : "#ffffff");
			let y = g.visible && i.hp > 0 && (i.phase >= 2 || i.enraged), b = this.auras.get(r);
			if (y && !b && (b = new k(new he(f.size * .62, f.size * .7, 20), new j({
				color: "#efb66d",
				transparent: !0,
				opacity: .45,
				depthWrite: !1,
				side: 2
			})), b.rotation.x = -Math.PI / 2, this.auras.set(r, b), this.root.add(b)), b && (b.visible = y, b.position.set(i.x, i.y + .05, i.z), b.scale.setScalar(1 + Math.sin(this.time * 5 + i.phase) * .08), b.rotation.z = this.time * .35, b.material.color.set(i.enraged ? "#ff805e" : i.phase >= 3 ? "#d6a4f2" : "#efb66d"), b.material.opacity = .28 + Math.sin(this.time * 7) * .08), r === "roots" && (this.guardianTears(g, g.visible && i.hp > 0 && i.phase === 2, m), this.shield.visible = g.visible && e.shielded(r), this.shield.position.set(i.x, i.y + 2, i.z), this.shield.rotation.y = this.time * .3), g.visible && i.hp > 0) {
				this.hud.hidden = !1, this.hud.querySelector("strong").textContent = f.name;
				let t = this.hud.querySelector("meter");
				t.max = f.hp, t.value = i.hp, this.hud.querySelector("small").textContent = Math.ceil(i.hp) + " / " + f.hp + (e.shielded(r) ? " · Khiên Lá · " + (o?.lit ?? 0) + "/3 Đèn Rễ" + (o?.remaining == null ? " · Mang Ánh Lam đến cạnh đèn" : " · Đèn " + (o.index + 1) + ": " + o.remaining.toFixed(1) + " giây") : " · Pha " + i.phase + (r === "rot" && c ? " · Nhựa dâng ở rìa sàn" : "") + (i.enraged ? " · Cuồng nộ" : "") + (i.state === "windup" ? " · Né vùng báo đòn!" : ""));
			}
		}
		for (this.hud.dataset.shielded = String(this.actors.get("roots")?.visible && e.shielded("roots") || !1); this.warnings.length < e.telegraphs.length;) {
			let e = new k(this.square, this.materials[0].clone());
			this.root.add(e), this.warnings.push(e);
		}
		for (let [t, n] of this.warnings.entries()) {
			let r = e.telegraphs[t];
			if (n.visible = !!r, !r) continue;
			let i = e.bosses.get(r.boss), o = r.kind === "surface" ? a.waterLevel : r.kind === "wave" || r.kind === "slam" || r.kind === "roots" ? a.heightAt(r.x, r.z) : i?.y ?? 0, s = O.clamp(1 - r.remaining / r.duration, 0, 1), c = n.material;
			c.color.set(i?.enraged ? "#ff8066" : i && i.phase >= 3 ? "#d69af2" : i && i.phase >= 2 ? "#f1bd72" : r.kind === "surface" ? "#b4f7ff" : r.kind === "roar" ? "#d0eb9f" : "#ed9874"), c.opacity = r.kind === "surface" ? .55 + .2 * Math.sin(this.time * 12) : .65 + .25 * s;
			let l = Math.min(7, Math.floor(s * 8)), u = r.kind === "wave" ? this.mudWave[l] : r.kind === "glob" ? null : r.kind === "roots" && s >= .72 ? this.rootCrack : this.patterns[r.kind];
			r.kind === "wave" && (c.color.set("#fff1d3"), c.opacity = .92), r.kind === "roots" && c.color.set(s >= .72 ? "#ffb478" : "#ea6558"), c.map !== u && (c.map = u, c.needsUpdate = !0), n.geometry = r.kind === "glob" ? this.glob : this.square, n.position.set(r.x, o + .1, r.z);
			let d = r.angle ?? 0;
			if (n.rotation.set(-Math.PI / 2, 0, d), r.length !== void 0) n.position.x += Math.sin(d) * r.length / 2, n.position.z += Math.cos(d) * r.length / 2, n.scale.set(r.radius * 2, r.length, 1);
			else if (r.kind === "glob") n.rotation.set(0, 0, 0), n.scale.setScalar(1), n.position.set(O.lerp(r.fromX, r.x, s), o + .5 + Math.sin(s * Math.PI) * 4, O.lerp(r.fromZ, r.z, s));
			else {
				let e = r.kind === "wave" ? Kr(r) * 64 / [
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
}, qi = {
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
function Ji(e, t = !1, n = !1) {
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
	return a.className = "dialogue-portrait", a.src = qi[i]?.[n ? "emotion" : "normal"] ?? Ar[i]?.icon ?? "/openworld-art/v40/" + i + ".png", a.alt = r[0], a.width = 136, a.height = 136, a;
}
// src/openworld/chapter-interface.ts
var Yi = class {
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
		let t = Ji(e, this.g.story.completed.has("main:10_heart") || this.g.chapter.encounters.defeated.has("roots"), e.includes("Khải") && !this.g.story.sideDone.has("side:hunter_lost"));
		t && this.dialog.append(t), this.el("small", "RỪNG KHỞI NGUYÊN"), this.el("h2", e), this.open || (this.c.pause(!0), this.dialog.showModal()), this.status = this.el("p", ""), this.status.setAttribute("role", "status");
	}
	result(e) {
		this.status.textContent = this.g.chapter.applyPuzzle(e, this.c.point()), this.c.save();
	}
	end() {
		this.button("Trở về · Esc", () => this.close());
	}
	interact(t, n) {
		if (this.open || !this.c.canOpen() || !this.c.outside()) return !1;
		let r = Yr(t);
		if (r) {
			let e = ut[r.kind];
			this.begin(e.name);
			let t = this.el("img", "");
			return t.src = "/openworld-art/silver-lake/" + r.kind + ".png", t.className = "clue-object", t.alt = e.name, this.el("p", e.text), this.end(), !0;
		}
		let i = Xn(t);
		if (i && mr(this.g, i.id, t, this.c.groundAt(i.x, i.z))) {
			let e = zn.find((e) => e.id === i.id);
			this.begin(e.title);
			let t = this.el("img", "");
			if (t.className = "clue-object", t.src = gr(e.art), t.alt = e.title, this.el("p", e.text), this.el("small", "Đã ghi dấu vết trong nhật ký."), i.id === "F4") {
				let e = this.el("figure", "");
				e.className = "clue-memory-flash";
				let t = this.el("img", "", e);
				t.src = "/openworld-art/v40/lm_council_table.png", t.alt = "Bàn đá trong một ký ức xưa", this.el("figcaption", "Bảy bóng người bước qua khu rừng chưa có tuyết…", e), this.timers.push(window.setTimeout(() => {
					e.hidden = !0;
				}, 2e3));
			}
			return this.c.save(), this.end(), !0;
		}
		let a = this.g.chapter.nearbyMenhir(t);
		if (a >= 0) {
			let e = Ot[an[a]], t = this.g.survival.hour;
			return this.begin("Phiến đá · Ấn " + e.name), this.el("p", t >= 6 && t < 18 ? "Mặt đá ấm dưới lòng bàn tay. Một tiếng ù trầm vọng lên từ chân đá." : "Nét khắc trên mặt đá hiện thành dấu " + e.glyph + "."), t >= 6 && t < 18 && this.c.stoneHum(), this.el("p", "Dùng đòn thường để gõ đá. Khi trời hửng sáng, nhìn theo bóng trên sân."), this.g.chapter.puzzles.solved.has("circle") || this.button("Bắt đầu lại vòng gõ", () => {
				this.g.chapter.puzzles.reset("circle"), this.status.textContent = "Vòng gõ đã trở về phiến đầu tiên.", this.c.save();
			}), this.end(), !0;
		}
		let o = this.g.chapter.catchFirefly(t);
		if (o) return this.c.toast(o), this.c.save(), !0;
		let s = (e, n) => {
			let r = d(e);
			return Math.hypot(t.x - r.x, t.z - r.z) < n;
		};
		if (this.g.structures.some((e) => String(e.kind) === "rune_pillar" && Math.hypot(e.x - t.x, e.z - t.z) < 5)) return this.begin("Trụ Ấn Làng"), this.el("p", "Cân Bằng Mạch: " + Math.round(this.g.story.leyBalance) + "/100. Dâng Lam Tinh để trả lại điều đã lấy."), this.button("Dâng 1 Vụn Lam Tinh · +2 Cân Bằng", () => {
			let e = this.g.story.offerCrystal(this.g.survival.day, () => this.g.activeHomestead.pay(this.g.supplies, { lam_crystal_shard: 1 }));
			this.status.textContent = e ? "Mạch sáng thêm. Hôm nay đã dâng " + this.g.story.offerings + "/3 lần." : "Cần Vụn Lam Tinh hoặc đã dâng đủ ba lần hôm nay.", this.c.save();
		}), this.button(this.g.story.plant ? "Hạt đã được gieo" : "Gieo Hạt Khởi Nguyên", () => {
			this.status.textContent = this.c.plant(), this.c.save();
		}), this.end(), !0;
		if (s("L05", 3)) return this.begin("Trụ Lam gãy"), this.el("p", "Rêu phủ nửa dòng chữ. Dưới cánh hoa còn thấy mấy nét của cái tên “AI VÂN”."), this.el("p", "Lúc chín giờ tối, nhìn khoảng cỏ cách trụ bốn bước về phía nam. Khi đom đóm kết thành ấn, hãy bước vào giữa quầng sáng."), this.end(), !0;
		if (s("L15", 10) && this.g.chapter.encounters.defeated.has("roots")) {
			this.begin("Già Lau · Người Giữ Đèn"), this.el("p", "Già Lau nâng bàn tay; trên nhẫn đồng, một ngọn lửa lam vẫn cháy.");
			let e = this.el("img", "");
			return e.src = gr("elder_ring"), e.alt = "Nhẫn Giữ Đèn trên tay Già Lau", e.width = 64, e.height = 64, this.el("p", "“Ta đã giữ đèn qua rất nhiều mùa. Giờ rừng cần một người gieo hạt.”"), this.button(this.g.story.completed.has("main:10_heart") ? "✓ Đã nhận Hạt và Gậy Rễ" : "Nhận Hạt Khởi Nguyên và Gậy Rễ", () => {
				this.status.textContent = this.g.chapter.claimMotherReward(this.c.point()), this.c.save();
			}), this.end(), !0;
		}
		if (s("L19", 3.5)) {
			this.begin("Chén đá · Đêm Tàn Lửa");
			let e = this.g.story.petrified;
			if (e.size < 5) this.el("p", "Chén đá cạn. Tưới Nhựa Lam cho những người hóa mộc để nghe chuyện đã xảy ra ở đây."), this.status.textContent = "Đã ghi " + e.size + "/5 ký ức.";
			else {
				this.el("p", "Năm ký ức kể lại cách Người Gieo Hạt hóa thành một vòng rễ để chặn Mục Khí.");
				for (let e = 0; e < Ir.length; e++) this.dialog.append(Ur(e));
			}
			return this.end(), !0;
		}
		let c = ur.findIndex((e) => Math.hypot(e.x - t.x, e.z - t.z) < 3);
		if (c >= 0) {
			if (this.begin("Vườn Người Hóa Mộc"), this.g.story.petrified.has(c)) this.dialog.append(Ur(c));
			else {
				let e = this.el("p", "Giữa những đường vân gỗ là một gương mặt nhắm mắt."), t = this.button("Tưới 1 Nhựa Lam", () => {
					let n = this.g.chapter.waterPetrified(c, this.c.point());
					this.g.story.petrified.has(c) ? (e.replaceWith(Ur(c)), t.remove(), this.status.textContent = "Đã ghi " + this.g.story.petrified.size + "/5 ký ức vào nhật ký.", this.c.save()) : this.status.textContent = n;
				});
			}
			return this.end(), !0;
		}
		if (w(t.x, t.z)) return this.begin("Cầu Đá Cổ"), this.el("p", "Thú đá còn giữ hai đầu cầu. Cần 20 đá và 10 ván để gia cố lối qua."), this.button(this.g.story.sideDone.has("side:bridge") ? "✓ Cầu đã được gia cố" : "Sửa cầu · 20 đá + 10 ván", () => {
			this.status.textContent = this.g.chapter.repairOldBridge(this.c.point()), this.c.save();
		}), this.end(), !0;
		if (Math.hypot(t.x - Be(this.g.worldGeneration).x, t.z - Be(this.g.worldGeneration).z) < 7) {
			this.begin("Đập Hải Ly"), this.el("p", "Cành bị gặm chồng lên nhau giữ nước suối. Giữ đập cho hạ lưu rút, hoặc khơi một khe để thượng lưu thoát nước.");
			for (let [e, t] of [["keep", "Giữ đập · để dòng tự đổi"], ["break", "Khơi khe qua đập"]]) {
				let n = this.button(t, () => {
					this.status.textContent = this.g.chapter.chooseDam(e, this.c.point()), this.c.save();
				});
				n.disabled = !!this.g.chapter.damChoice;
			}
			return this.g.chapter.damChoice && this.el("p", "Đã chọn " + (this.g.chapter.damChoice === "keep" ? "giữ đập" : "khơi đập") + ". Tìm hang vừa lộ ra; Lam Tinh lớn cần cuốc sắt."), this.end(), !0;
		}
		if (s("L11", 8) && !this.g.chapter.fallsChest) {
			this.begin("Thác Tơ Bạc");
			let n = e(t.x, t.z);
			return Ee(this.g.survival.hour) && n ? this.button("Mở rương và đánh thức Trụ Lam", () => {
				this.status.textContent = this.g.chapter.openFallsChest(this.c.point()), this.c.save();
			}) : this.el("p", Ee(this.g.survival.hour) ? "Những giọt nước bay ngược lên. Có ánh lam trong hốc đá phía bắc màn nước." : "Một khe đá thấp thoáng sau dòng thác. Hãy trở lại từ 18:00 đến trước 18:30."), this.end(), !0;
		}
		if (s("L12", 5)) return this.begin("Đài quan sát Vọng Phong"), this.el("p", this.g.magic.runes.has("phong") ? "Bạn nhận ra tiếng ấn Phong trong gió núi." : "Gió thổi qua miệng ống kính thành từng nốt. Khép nhật ký và đứng yên cạnh đài năm giây để nghe hết giai điệu."), this.button("Nhìn qua kính ngắm", () => {
			let e = this.c.point();
			this.status.textContent = this.g.chapter.surveySummit(e, this.c.groundAt(e.x, e.z)), this.c.save();
		}), this.end(), !0;
		if (s("L10", 7)) {
			this.begin("Trại Thợ Săn Bỏ Hoang"), this.el("p", this.g.chapter.hunterTrail ? "Tro đã nguội. Bạn đã cất di vật của Khải vào túi truyện." : "Tro đã nguội. Dưới mép lều rách còn một cuốn sổ, một chiếc bùa xương và túi cát đỏ.");
			let e = this.el("details", "");
			this.el("summary", "Xem dấu trên thân cây", e), this.el("p", "Ba vết vuốt cắt qua vỏ cây. Phía trên là dấu ấn Hư vẽ bằng tro. Dấu chân sói rời khỏi trại về phía nam.", e);
			let t = this.button("Đọc trang cuối của Khải", () => {
				this.status.textContent = this.g.chapter.readHunterCamp(this.c.point()), t.disabled = this.g.chapter.hunterTrail, t.disabled && (t.textContent = "Đã ghi vào nhật ký"), this.c.save();
			});
			return this.g.chapter.hunterTrail && (t.disabled = !0, t.textContent = "Đã ghi vào nhật ký", this.status.textContent = this.g.story.sideDone.has("side:hunter_lost") ? "Khải đã rời hang an toàn." : "Mở bản đồ (M) và chọn Dấu vết Khải để xem cửa hang sói."), this.end(), !0;
		}
		if (s("L21", 7)) {
			this.begin("Cổng Nguyệt");
			let e = this.g.story.constellationDays, { day: t, hour: n } = this.g.survival, r = tn(t, n);
			if (this.el("p", r ? "Ánh trăng xuyên qua vòng đá. Giữa những ngôi sao thấp thoáng bóng Thiên Đảo." : "Hoa văn bạc vẫn sáng dịu, nhưng bên trong vòng đá chỉ là không khí. Hãy trở lại trong đêm trăng tròn, từ 19 giờ đến trước 5 giờ."), r) {
				let r = [...e].indexOf(pn(t, n)), i = mt(r >= 0 ? r : Math.min(e.size, 2));
				i.setAttribute("role", "img"), i.setAttribute("aria-label", "Chòm sao hiện giữa Cổng Nguyệt"), i.style.display = "block", i.style.margin = "0 auto", i.style.maxWidth = "100%", this.dialog.append(i);
			}
			this.el("p", "Người Gieo Hạt từng dùng cổng này để lên Thiên Đảo. Chỉ đi qua được khi có đủ sáu Hạt Nguyên ở Chương 7."), this.el("p", "Thu hái: Liềm Nguyệt cắt hoa và cỏ ban đêm; rung nhẹ Lê Trắng. Bình Nguyệt dùng hứng nhựa liễu và tách cánh sen lúc 22:00–02:00 đêm trăng tròn. Cuốc sắt khai thác Đá Ánh Trăng."), this.el("small", "Ghi đủ ba chòm sao để học dệt Lụa Nguyệt và chế tác trang phục quý.");
			let i = this.el("ol", ""), a = () => {
				i.replaceChildren(), [...e].slice(0, 3).forEach((e, t) => this.el("li", Yt[t] + " · đêm " + e, i));
			};
			a();
			let o = this.button("Ghi chòm sao · " + e.size + "/3", () => {
				this.status.textContent = this.g.chapter.observeMoon(this.c.point()), a(), o.textContent = "Đã ghi · " + e.size + "/3", o.disabled = !0, this.c.save();
			});
			return o.disabled = !r || e.has(pn(t, n)) || e.size >= 3, e.size >= 3 ? this.status.textContent = "Đã ghi đủ ba chòm sao và nhận Lông Vũ Vàng." : r && e.has(pn(t, n)) && (this.status.textContent = "Bạn đã ghi chòm sao đêm nay."), this.end(), !0;
		}
		if (s("L17", 7)) return this.bells(), !0;
		if (s("L06", 5)) {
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
		if (Math.hypot(t.x - fr.x, t.z - fr.z) < 3 && this.g.chapter.puzzles.solved.has("armillary") && !this.g.realm.quests.has("tower:cache")) return this.begin("Rương Mảnh Ấn"), this.button("Mở rương", () => {
			this.status.textContent = this.g.chapter.openTowerCache(this.c.point()), this.c.save();
		}), this.end(), !0;
		if (Math.hypot(t.x - Yn.x, t.z - Yn.z) < 3.2 && this.g.story.journalPages.size >= 4 && !this.g.chapter.treasureClaimed) return this.begin("Rương Lam Ấn"), this.el("p", "Bốn trang ghép thành dấu rương dưới Tháp Canh."), this.button("Mở rương", () => {
			this.status.textContent = this.g.chapter.claimDiaryChest(this.c.point(), this.c.groundAt(Yn.x, Yn.z)), this.c.save();
		}), this.end(), !0;
		if (this.g.chapter.atTowerSummit(t, this.c.groundAt(t.x, t.z)) && (this.g.survival.hour >= 19 || this.g.survival.hour < 5)) return this.begin("Hồn Lính Gác"), this.el("p", this.g.story.ghostSeen ? this.g.chapter.puzzles.solved.has("armillary") ? "“Tìm rương ở nơi ánh sáng chạm đất.”" : "“Ta vẫn canh… phía tây nam còn sương.”" : "Một bóng lính xanh nhạt hiện trên đỉnh tháp, mũi giáo hướng về Đầm Lầy Sương Mục."), this.button(this.g.story.ghostSeen ? "✓ Đã ghi lời canh gác" : "Ghi lời canh gác", () => {
			this.g.story.ghostSeen = !0, this.status.textContent = "Lời canh gác đã được ghi vào nhật ký: “Đầm lầy chưa ngủ.”", this.c.save();
		}), this.button("Xem Thiên Cầu và lửa hiệu", () => this.armillary()), this.end(), !0;
		if (this.g.chapter.atTowerSummit(t, this.c.groundAt(t.x, t.z))) return this.armillary(), !0;
		if (s("L07", 8)) return this.c.toast("Tìm bậc đá phía đông nam. Bấm Space để nhảy lên từng bậc."), !0;
		let l = [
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
		].find(([e]) => s(e, 9));
		if (l) {
			let [e, t, n] = l, r = d(e), i = e === "L16E" && this.g.story.completed.has("main:11_second_light");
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
		if (s("L08", 7)) return this.begin("Gương Hồ"), this.el("p", "Nhìn gương vào ban đêm hoặc dùng Mắt Mạch để thấy bốn phiến trong 60 giây. Nhảy theo thứ tự từ đảo về phía tây. Đêm trăng tròn, vệt sáng trên nước chỉ đúng đường."), this.button("Nhìn mặt gương", () => {
			let e = this.c.point(), t = this.g.chapter.lookLakeMirror(e, this.c.groundAt(e.x, e.z));
			this.result(t), t.accepted && (this.c.inspectReflection(), this.close(), this.c.toast(t.message));
		}), this.end(), !0;
		let u = er.findIndex((e) => Math.hypot(e.x - t.x, e.z - t.z) < 4);
		if (u >= 0) {
			let e = er[u], t = (t) => this.g.chapter.interactPurifyPillar(u, this.c.point(), this.c.groundAt(e.x, e.z), t);
			this.begin("Cột Thanh Tẩy " + (u + 1));
			let n = this.button("Đốt rễ đen", () => {
				let e = t("burn");
				e.accepted && (n.disabled = !0), this.result(e);
			});
			n.disabled = this.g.chapter.puzzles.purifyBurned[u];
			let r = this.button("Dâng 1 Nhựa Lam", () => {
				let e = t("offer");
				e.accepted && (r.disabled = !0), this.result(e);
			});
			return r.disabled = this.g.chapter.puzzles.purifyLit[u], this.end(), !0;
		}
		if (s("L18", 5)) return this.begin("Giếng Thì Thầm"), this.el("p", "Áp tai xuống thành giếng từ 20:00 đến 04:00 để nghe tiếng vọng từ Linh Mạch."), this.button("Lắng nghe", () => {
			let e = this.g.chapter.hearWell(this.c.point());
			e.voice >= 0 ? (this.c.wellSound(), this.status.textContent = pt[e.voice] + " · " + this.g.story.whispers.size + "/7") : this.status.textContent = e.message, this.c.save();
		}), this.button("Thả 1 Lam Tinh · Xin lời tiên tri", () => {
			this.status.textContent = this.c.prophecy(), this.c.save();
		}), this.end(), !0;
		if (n?.town === "town:origin" && n.name.startsWith("Lão Chài")) return this.begin(n.name), this.el("p", "Nước lặng thì lươn to. Câu cho ta năm cá chép và một cá trê."), this.el("p", "Đã câu: " + this.g.chapter.catches.carp + "/5 cá chép · " + this.g.chapter.catches.catfish + "/1 cá trê."), this.button("Giao cá · nhận cần câu tốt", () => {
			this.status.textContent = this.g.chapter.deliverFish(this.c.point()), this.c.save();
		}), this.button("Trao đổi và định cư", () => {
			this.close(), this.c.trade(n);
		}), this.end(), !0;
		if (n?.town === "town:origin" && (n.name?.startsWith("Bà Mơ") || n.role === "smith")) {
			this.begin(n.name ?? "Đồng");
			let e = n.name?.startsWith("Bà Mơ"), t = e ? {
				blue_bell: 5,
				mint_leaf: 3
			} : {
				ore: 10,
				charcoal: 5
			}, r = e ? "side:herbs" : "side:smith";
			return this.el("p", e ? "Bà cần 5 Hoa Chuông Lam và 3 lá bạc hà. Bà sẽ dạy con pha thuốc hồi Nguyên khí." : "Mang 10 quặng sắt và 5 than củi. Ta sẽ giúp con mở lò và chăm lại công cụ."), this.button(this.g.story.sideDone.has(r) ? "✓ Đã trao nguyên liệu" : "Trao nguyên liệu", () => {
				this.g.story.sideDone.has(r) ? this.status.textContent = "Đã nhận phần thưởng." : this.g.activeHomestead.pay(this.g.supplies, t) ? (this.g.chapter.finishSide(r), this.status.textContent = "Đã hoàn tất. Kiến thức được ghi vào nhật ký.", this.c.save()) : this.status.textContent = "Chưa đủ nguyên liệu trong túi.";
			}), !e && this.g.story.sideDone.has("side:smith") && this.button("Sửa trang bị · 1 đồng / 10 độ bền", () => {
				this.status.textContent = this.g.chapter.smithRepair(this.c.point()), this.c.save();
			}), this.button("Trao đổi và định cư", () => {
				this.close(), this.c.trade(n);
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
			let t = this.generation, n = e.bellFailures >= 3 ? 950 : 650, r = ei[e.bellRound];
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
				let o = Pn.findIndex((e) => e.x === a && e.z === i), s = this.button(o >= 0 ? o === 2 && !t.crystalClean ? "Mục" : String(o + 1) + " " + [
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
		for (let [t, n] of Object.keys(Ot).entries()) {
			let r = Ot[n], i = this.g.magic.runes.has(n), a = this.button("", () => this.pickRune(t), e), o = this.el("span", "", a);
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
			let t = Lt[e], r = this.button("", () => {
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
		let t = Object.keys(Ot)[e];
		t && this.g.magic.runes.has(t) && (this.wheelPair.length === 2 && (this.wheelPair = []), this.wheelPair.push(t), this.updateWheel());
	}
	updateWheel() {
		let e = this.wheelPair;
		if (this.wheelButtons.forEach((t, n) => t.setAttribute("aria-pressed", String(e.includes(Object.keys(Ot)[n])))), !this.wheelPreview) return;
		if (this.wheelPreview.replaceChildren(), this.el("strong", e.map((e) => Ot[e].name).join(" + ") || "Chọn ấn thứ nhất", this.wheelPreview), e.length < 2) {
			this.el("small", e.length ? "Chọn ấn thứ hai" : "Chuột · phím mũi tên · cần trái + A", this.wheelPreview);
			return;
		}
		let t = this.pairSpell();
		if (t) {
			let e = this.el("img", "", this.wheelPreview);
			e.src = gr("seal_" + t), e.alt = Lt[t].name, this.el("small", Lt[t].name + " · " + Lt[t].cost + " khí", this.wheelPreview);
		} else this.el("small", "Chưa có công thức · thử ghép mất 4 khí và hai đá ấn", this.wheelPreview);
	}
	pairSpell() {
		return Object.keys(Lt).find((e) => [...Lt[e].runes].sort().join(":") === [...this.wheelPair].sort().join(":"));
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
function Xi(e, t = {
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
var Zi = class {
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
			let r = Ut[t]?.name ?? Lt[t]?.name ?? "Hiệu ứng";
			n.element.title = r + " · đã hết hiệu lực", n.element.setAttribute("aria-label", n.element.title);
		}
		for (let [t, n] of e.magic.buffs) {
			let e = this.slots.get(t), r = Object.hasOwn(Ut, t), i = r ? Ut[t] : Lt[t];
			if (!e) {
				let n = document.createElement("span"), i = document.createElement("img"), a = document.createElement("b");
				n.className = "chapter-buff";
				let o = {
					mana_potion: 0,
					lotus_soup: 1,
					rot_antidote: 2,
					honey: 4
				}[t];
				i.src = gr(r ? t : "seal_" + t), i.alt = "", n.append(o === void 0 ? i : this.pixelIcon(o), a), this.root.append(n), e = {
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
}, Qi = class {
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
	buffs = new Zi();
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
		let e = this.game, t = Wn(e);
		this.element("p", t.length + "/10 dấu vết đã được ghi lại."), t.length || this.element("p", "Quan sát di vật, đọc bích họa và trò chuyện với những người còn nhớ chuyện cũ.");
		for (let n of t) {
			let t = this.element("article", "");
			t.className = "journal-clue";
			let r = this.element("img", "", t);
			if (r.src = gr(n.art), r.alt = "", this.element("h3", n.title, t), this.element("p", n.text, t), n.id === "F7") for (let n of [...e.story.whispers].sort((e, t) => e - t)) this.element("p", pt[n], t);
			this.action("Ghim nơi đã tìm thấy", () => {
				let t = Tr(n.id);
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
			let a = Ji(e, this.game.story.completed.has("main:10_heart"));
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
			this.journal = !1, this.show(), this.dialog.replaceChildren(), this.advance = null, this.element("small", "ĐÈN HIỆU KHỞI NGUYÊN"), this.element("h2", "Ngọn lửa không khói"), this.element("p", this.game.avatar === "phong" ? "Không có trên bản đồ nào cả… vậy mình sẽ là người vẽ nó." : "Lửa này… gọi mình à?"), this.element("p", "Một bia đá đứng cạnh chậu đồng. Ngọn lửa lam vẫn cháy."), this.action((this.game.story.events.has("stele") ? "✓ " : "") + "Đọc bia Ấn Văn", () => {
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
		let t = ri(e.survival.day);
		this.moon.style.backgroundPosition = -24 * t + "px 0", this.moon.title = this.moon.ariaLabel = yt[t] + " · chu kỳ 8 ngày", this.buffs.update(e);
		let n = [
			e.story.events.size,
			e.story.completed.size,
			e.story.discovered.size,
			e.tutorial.current?.id,
			e.magic.runes.size,
			e.story.sideDone.size,
			e.story.shards.size,
			Wn(e).length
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
			for (let t of cn) {
				let n = e.story.completed.has(t.id);
				if (!n && !e.story.available.includes(t)) continue;
				let r = this.element("article", "");
				if (this.element("h3", (n ? "✓ " : "◇ ") + t.title, r), this.element("p", t.text, r), !n) {
					let e = d(t.target);
					this.element("small", "Hướng ghi trong nhật ký: " + e.name + " (" + e.x + ", " + e.z + ")", r);
				}
			}
			this.element("h3", "Những chuyện trong rừng");
			for (let t of gt) {
				let n = this.element("article", "");
				if (this.element("h3", (e.story.sideDone.has(t.id) ? "✓ " : "◇ ") + t.title, n), this.element("p", t.text, n), t.id === "side:hunter_lost" && e.chapter.hunterTrail && (this.element("p", "Trang cuối của Khải: “Nếu tìm chiếc cung này, hãy lần sang sườn đông Đồi Sói.”", n), this.element("small", e.story.sideDone.has(t.id) ? "Khải đã được cứu." : "Cửa hang sói · (270, 300)", n)), t.id === "side:petrified" && e.story.petrified.size) {
					let t = this.element("details", "", n);
					this.element("summary", "Ký ức Đêm Tàn Lửa · " + e.story.petrified.size + "/5", t), Ir.forEach((n, r) => {
						e.story.petrified.has(r) && t.append(Ur(r));
					});
				}
				t.id === "side:moongate" && Array.from(e.story.constellationDays).slice(0, 3).forEach((e, t) => this.element("p", Yt[t] + " · đêm " + e, n));
			}
			e.story.current || this.element("p", "Đã có một nơi để trở về. Trong giấc ngủ, tiếng chuông vẫn vọng từ phía bắc.");
		} else if (this.page === "clues") this.renderClues();
		else if (this.page === "world") this.renderWorldMap();
		else if (this.page === "places") {
			this.element("p", e.story.discovered.size + " / " + _.length + " địa điểm đã đặt chân tới.");
			for (let t of _) if (e.story.discovered.has(t.id)) {
				let n = this.element("article", "");
				this.element("h3", t.name, n), this.element("small", t.x + ", " + t.z, n);
				let r = this.element("a", "Tra trong bách khoa", n);
				r.href = "/adventure-encyclopedia.html?place=" + encodeURIComponent(t.code) + "#chapter-v4-codex", r.target = "_blank", r.rel = "noopener", this.action("Ghim lên bản đồ", () => {
					this.context.toast(e.exploration.addPin(t.x, t.z, t.name) ? "Đã ghim " + t.name + "." : "Cần khám phá đúng ô đất hoặc dọn bớt ghim trên bản đồ."), this.context.save();
				}, n);
			}
		} else {
			this.element("p", yt[ri(e.survival.day)] + " · Ngày " + e.survival.day), this.element("h3", e.story.hasEmber ? "✧ Tàn Lửa · Cảm Mạch" : "Một ngọn lửa đang chờ"), this.element("p", e.story.hasEmber ? "Vật phẩm cốt truyện · giữ lại khi gục ngã. Ban đêm nhìn thấy Linh Mạch nối Đèn Hiệu với rừng." : "Tìm đọc bia Ấn Văn bên Đèn Hiệu."), e.chapter.meadowInsight && this.element("p", "Cảm ngộ Đồng Hoa · tốc độ học Ấn Văn +10%.");
			for (let t of e.magic.runes) if (Object.hasOwn(Ot, t)) {
				let e = Ot[t];
				this.element("h3", e.glyph + " · Ấn " + e.name);
			}
			this.element("p", "Cân Bằng Mạch · " + Math.round(e.story.leyBalance) + "/100. Trăng ngày 5–6: phép +10%; ngày 7–8: phép +25%."), this.element("small", "Ấn Văn: rune + môi chất + vật dẫn. Cần hiểu công thức trước khi thi triển.");
		}
		this.action("Đóng nhật ký · K / Esc", () => this.close());
	}
	dispose() {
		this.dialog.remove(), this.button.remove(), this.mana.remove(), this.banner.remove(), this.moon.remove(), this.buffs.dispose();
	}
}, $i = class {
	root = new n();
	field;
	sites = [];
	views = /* @__PURE__ */ new Map();
	region = "";
	elapsed = 0;
	constructor(e) {
		this.field = new de(e);
	}
	nearby(e) {
		return this.sites.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4);
	}
	clearAt(e, t) {
		return this.sites.some((n) => Math.hypot(n.x - e, n.z - t) < 5);
	}
	update(e, t, r, i = 0) {
		if (this.root.visible = t, !t) return;
		this.elapsed += i;
		let a = Math.floor(e.x / 48) + ":" + Math.floor(e.z / 48) + ":" + r.size;
		if (this.region !== a) {
			this.region = a;
			let t = new Map(this.field.around(e.x, e.z).map((e) => [e.id, e]));
			for (let n of r.values()) Math.abs(n.x - e.x) < 512 && Math.abs(n.z - e.z) < 512 && t.set(n.id, n);
			this.sites = [...t.values()];
			let i = new Set(this.sites.map((e) => e.id));
			for (let [e, t] of this.views) i.has(e) || (this.release(t), this.views.delete(e));
			for (let e of this.sites) if (!this.views.has(e.id)) {
				let t = new n();
				if (t.position.set(e.x, e.y, e.z), e.kind === "waystone") {
					t.add(Et(), _t());
					let e = new k(new he(1.91, 2, 32), new j({
						color: "#9ff3ec",
						transparent: !0,
						opacity: .7,
						depthWrite: !1
					}));
					e.rotation.x = -Math.PI / 2, e.position.y = .08, e.name = "activation-ring", t.add(e);
				} else t.add(tr("valley-old-well", 4.2));
				this.root.add(t), this.views.set(e.id, t);
			}
		}
		for (let [e, t] of this.views) {
			let n = t.getObjectByName("waystone-crystal");
			if (n) {
				let i = r.has(e);
				n.userData.waystoneActive.value = +!!i, n.material.emissive.set(i ? "#9ff3ec" : "#8aa4a8"), n.material.emissiveIntensity = i ? 1 : .2, n.quaternion.copy(it()), n.material.map && (n.material.map.offset.x = (i ? Math.floor(this.elapsed * 8) % 8 : 0) / 8), n.position.y = i ? 1.95 + Math.sin(this.elapsed * 2) * .075 : 1.9, t.getObjectByName("activation-ring").visible = i;
			}
		}
	}
	release(e) {
		e.traverse((e) => {
			e instanceof x && e.material.dispose(), e instanceof k && (e.geometry.dispose(), ir(e.material));
		}), e.removeFromParent();
	}
	dispose() {
		for (let e of this.views.values()) this.release(e);
		this.root.removeFromParent();
	}
}, ea = class {
	root = new n();
	views = /* @__PURE__ */ new Map();
	update(e, t) {
		this.root.visible = t;
		let n = new Set(e.map((e) => e.id));
		for (let [e, t] of this.views) n.has(e) || (t.geometry.dispose(), t.material.dispose(), t.removeFromParent(), this.views.delete(e));
		for (let t of e) {
			let e = this.views.get(t.id);
			e || (e = new k(t.kind === "blast" ? new he(3.25, 3.5, 40) : new ae(.24, 0), new j({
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
}, ta = class {
	root = new n();
	bobber;
	line;
	time = 0;
	constructor() {
		this.bobber = new k(new De(.14, .24, .14), new j({ color: "#f4b35b" })), this.line = new se(new Fe().setFromPoints([new S(), new S()]), new D({
			color: "#e1d7a9",
			transparent: !0,
			opacity: .8
		})), this.root.add(this.bobber, this.line), this.root.visible = !1;
	}
	update(e, t, n, r = null) {
		if (this.root.visible = !!e, !e) return;
		this.time += n, this.bobber.position.set(e.point.x, e.point.y + (e.phase === "bite" ? -.1 : Math.sin(this.time * 4) * .05), e.point.z), this.bobber.material.color.set(e.phase === "bite" ? "#f26651" : "#f4b35b");
		let i = this.line.geometry.getAttribute("position");
		i.setXYZ(0, r?.x ?? t.x + .35, r?.y ?? t.y + 1.35, r?.z ?? t.z), i.setXYZ(1, this.bobber.position.x, this.bobber.position.y, this.bobber.position.z), i.needsUpdate = !0, this.line.geometry.computeBoundingSphere();
	}
	dispose() {
		this.bobber.geometry.dispose(), this.bobber.material.dispose(), this.line.geometry.dispose(), this.line.material.dispose(), this.root.removeFromParent();
	}
};
// src/openworld/stock-ledger-view.ts
function na(e, t = "Kho lãnh địa") {
	let n = document.createElement("details"), r = document.createElement("summary");
	r.textContent = "Sổ thu–chi · " + t, n.append(r);
	let i = document.createElement("p");
	i.textContent = "Nhập / xuất thực tế trong 7 ngày gần nhất. Xuất gồm sử dụng, chuyển đi và thực phẩm hết hạn; số dư ban đầu không tính là sản lượng.", n.append(i);
	let a = document.createElement("select");
	a.setAttribute("aria-label", "Ngày xem sổ " + t);
	for (let t = e.day; t >= Math.max(1, e.day - 6); t--) a.add(new Option("Ngày " + t + (t === e.day ? " · hôm nay" : ""), String(t)));
	let o = document.createElement("div");
	o.className = "stock-ledger-report", o.setAttribute("aria-live", "polite"), n.append(a, o);
	let s = () => {
		o.replaceChildren();
		let n = Number(a.value), r = e.snapshot().days.find((e) => e.day === n)?.items ?? {}, i = Object.entries(r).filter(([, e]) => e.received || e.spent).sort(([e], [t]) => N[e].localeCompare(N[t], "vi"));
		if (!i.length) {
			let e = document.createElement("p");
			e.textContent = "Chưa ghi nhận hàng nhập hoặc xuất trong ngày này.", o.append(e);
			return;
		}
		let s = document.createElement("table"), c = document.createElement("caption");
		c.textContent = t + " · ngày " + n, s.append(c);
		let l = document.createElement("thead"), u = document.createElement("tr");
		for (let e of [
			"Vật phẩm",
			"Nhập",
			"Xuất",
			"Chênh lệch"
		]) {
			let t = document.createElement("th");
			t.scope = "col", t.textContent = e, u.append(t);
		}
		l.append(u), s.append(l);
		let d = document.createElement("tbody");
		for (let [e, t] of i) {
			let n = document.createElement("tr"), r = document.createElement("th");
			r.scope = "row", r.textContent = N[e], n.append(r);
			for (let e of [
				t.received,
				t.spent,
				t.received - t.spent
			]) {
				let t = document.createElement("td");
				t.textContent = String(e), n.append(t);
			}
			d.append(n);
		}
		s.append(d), o.append(s);
	};
	return a.onchange = s, s(), n;
}
// src/openworld/town-trade.ts
function ra(e, t, n) {
	let r = 0;
	for (let t of e) r = Math.imul(r, 31) + t.charCodeAt(0);
	let i = ee(c(20261125, Math.round(t), Math.round(n), r)), a = [
		["wood", 1],
		["stone", 1],
		["fiber", 1],
		["branch", 1],
		["plank", 3],
		["cooked_mushroom", 8],
		["clay", 2],
		["charcoal", 4]
	];
	Te(t, n).id >= 2 && a.push(["ore", 5], ["coal", 3], ["copper_ore", 5], ["tin_ore", 5]), Te(t, n).id >= 3 && a.push(["ingot", 12], ["copper_ingot", 11], ["tin_ingot", 11]);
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
var ia = [
	"Tiền đồn",
	"Thôn",
	"Làng",
	"Thị trấn",
	"Thành"
], aa = class {
	session;
	save;
	close;
	toast;
	nearby;
	constructionWorld;
	workAnimation;
	startWork;
	activeTab = "overview";
	panes = /* @__PURE__ */ new Map();
	buildTimer = null;
	stopBuild() {
		this.buildTimer !== null && clearInterval(this.buildTimer), this.buildTimer = null;
	}
	dialog = document.createElement("dialog");
	npc = null;
	constructor(e, t, n, r, i = () => [], a, o, s) {
		this.session = e, this.save = t, this.close = n, this.toast = r, this.nearby = i, this.constructionWorld = a, this.workAnimation = o, this.startWork = s, this.dialog.className = "realm-dialog", this.dialog.setAttribute("aria-label", "Cư dân và lãnh địa"), document.body.appendChild(this.dialog), this.dialog.addEventListener("close", () => {
			this.stopBuild(), n();
		});
	}
	get open() {
		return this.dialog.open;
	}
	show(e, t) {
		this.npc = e, t && (this.activeTab = t), this.render(), this.dialog.showModal(), this.dialog.querySelector("[role=\"tab\"][aria-selected=\"true\"]")?.focus();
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
		return this.session.townBeds;
	}
	service(e) {
		let t = this.session, n = t.realm, r = document.createElement("section");
		r.className = "realm-shop", this.dialog.append(r);
		let i = document.createElement("p");
		i.textContent = e === "livestock" ? `Trại đang nuôi ${n.livestock.chicken} gà và ${n.livestock.pig} lợn thuộc về bạn. Tối đa 24 con; bản lưu giữ quyền sở hữu.` : e === "fertilizer" ? "Phân ủ là vật phẩm trong túi. Dùng trên luống để rút ngắn thời gian sinh trưởng. Mỗi vụ bón một lần; có thể tự ủ tại bể ủ." : "Hàng có hạn mức mỗi ngày. Giá ghi cho toàn bộ số lượng; trang bị mua mới có đầy đủ độ bền.", r.append(i);
		for (let n of Hn[e] ?? []) {
			let i = document.createElement("article");
			i.className = "realm-shop-row";
			let a = document.createElement("img");
			a.alt = "", a.width = a.height = 48, a.src = gr(n.kind === "livestock" ? n.id === "chicken" ? "village_chicken" : "village_pig" : n.id);
			let o = document.createElement("strong");
			o.textContent = dr(n) + " ×" + n.amount, i.append(a, o), this.button(i, "Mua · " + n.price + " đồng", () => Sr(t, e, n.id)), r.append(i);
		}
		if (e === "medicine" && this.button(r, "Khám và chữa trị · 20 đồng", () => t.dead ? "Cần hồi sinh trước." : t.hp >= t.survival.maxHp && t.poisonRemaining <= 0 ? "Bạn đang khỏe mạnh." : n.wallet < 20 ? "Cần 20 đồng." : (n.wallet -= 20, t.hp = t.survival.maxHp, t.poisonRemaining = 0, "Đã chữa lành và giải độc.")), e === "bounty") for (let e of Ln) {
			let i = document.createElement("article"), a = n.quests.has("village:bounty:" + t.survival.day + ":" + e.id), o = document.createElement("p");
			o.textContent = e.name + " · " + Object.entries(e.cost).map(([e, t]) => t + " " + N[e]).join(", ") + " → " + e.coins + " đồng · " + e.rep + " uy tín", i.append(o);
			let s = this.button(i, a ? "Đã nhận thưởng hôm nay" : "Giao vật phẩm · nhận thưởng", () => Jn(t, e.id));
			s.disabled = a, r.append(i);
		}
		if (e === "warehouse") {
			i.textContent = "Kho gửi riêng của bạn tại Bến Lau. Dùng được trước khi lập lãnh địa; vật phẩm được giữ trong bản lưu.";
			let e = document.createElement("p"), a = t.villageAgriculture;
			e.textContent = "Kho công cộng Bến Lau (tài sản làng): " + Object.entries(a.realm.stock).filter(([, e]) => e > 0).slice(0, 16).map(([e, t]) => (N[e] ?? e) + " " + t).join(" · ") + " · " + a.farm.plots.size + " luống, " + a.husbandry.animals.size + " vật nuôi.", e.textContent += " · " + a.realm.residents.filter((e) => e.role === "guard").length + " vệ binh · " + t.publicStaffedTowers.length + " chòi có người trực.", r.append(e, na(a.realm.stockLedger, "Kho công cộng Bến Lau"));
			let o = document.createElement("select");
			o.setAttribute("aria-label", "Vật tư tiếp tế Bến Lau");
			for (let e of Tt) o.add(new Option(N[e] + " · túi " + t.activeHomestead.stock(t.supplies)[e], e));
			r.append(o), this.button(r, "Tiếp tế 5 cho làng", () => t.donateVillageStock(o.value, 5));
			let s = document.createElement("select");
			s.setAttribute("aria-label", "Chọn vật phẩm gửi kho");
			for (let [e, r] of Object.entries(N)) {
				let i = t.activeHomestead.stock(t.supplies)[e], a = n.stock[e] ?? 0;
				(i || a) && s.add(new Option(r + " · túi " + i + " · kho " + a, e));
			}
			r.append(s);
			for (let e of [!0, !1]) this.button(r, e ? "Gửi tối đa 10" : "Rút tối đa 10", () => t.transferTownStock(s.value, 10, e));
			for (let [e, i] of [[!1, t.survival.gear], [!0, n.gearStorage]]) {
				let a = document.createElement("select");
				a.setAttribute("aria-label", e ? "Trang bị trong kho" : "Trang bị trong túi");
				for (let e of i) a.add(new Option(P[e.id].name + " · bền " + e.durability, e.uid));
				r.append(a), this.button(r, e ? "Rút trang bị" : "Gửi trang bị", () => {
					let r = i.find((e) => e.uid === a.value);
					if (!r) return "Chọn trang bị.";
					if (e) {
						if (t.inventorySlotsUsed() >= t.survival.bagCapacity) return "Túi đã đầy.";
						if (t.survival.gear.some((e) => e.id === r.id)) return "Đã có loại trang bị này trong túi.";
						n.gearStorage.splice(n.gearStorage.indexOf(r), 1), t.survival.gear.push(r);
					} else {
						if (t.survival.isEquipped(r.uid)) return "Tháo trang bị trước khi gửi.";
						if (n.gearStorage.length >= 50) return "Kho đã đủ 50 trang bị.";
						t.survival.gear.splice(t.survival.gear.indexOf(r), 1), n.gearStorage.push(r);
					}
					return "Đã chuyển " + P[r.id].name + ".";
				});
			}
		}
	}
	section(e) {
		let t = document.createElement("section");
		return t.id = "realm-pane-" + e, t.setAttribute("role", "tabpanel"), t.setAttribute("aria-labelledby", "realm-tab-" + e), t.hidden = e !== this.activeTab, this.panes.set(e, t), this.dialog.append(t), t;
	}
	selectTab(e, t = !1) {
		this.buildTimer !== null && this.save(), this.stopBuild(), this.activeTab = e;
		for (let [t, n] of this.panes) n.hidden = t !== e;
		for (let n of this.dialog.querySelectorAll("[role=tab]")) {
			let r = n.dataset.realmTab === e;
			n.setAttribute("aria-selected", String(r)), n.tabIndex = r ? 0 : -1, r && t && n.focus();
		}
	}
	tabs() {
		let e = document.createElement("nav");
		e.className = "realm-tabs", e.setAttribute("role", "tablist"), e.setAttribute("aria-label", "Quản lý lãnh địa");
		let t = Object.keys(Ni);
		for (let n of t) {
			let r = document.createElement("button");
			r.id = "realm-tab-" + n, r.textContent = Ni[n], r.dataset.realmTab = n, r.setAttribute("role", "tab"), r.setAttribute("aria-controls", "realm-pane-" + n), r.onclick = () => this.selectTab(n), r.onkeydown = (e) => {
				let r = t.indexOf(n), i = e.key === "ArrowRight" ? t[(r + 1) % t.length] : e.key === "ArrowLeft" ? t[(r + t.length - 1) % t.length] : e.key === "Home" ? t[0] : e.key === "End" ? t.at(-1) : void 0;
				i && (e.preventDefault(), this.selectTab(i, !0));
			}, e.append(r);
		}
		this.dialog.append(e);
	}
	market(e = !1) {
		let t = this.session, n = t.realm;
		if (!t.nearbyMarket) {
			if (e) {
				let e = this.section("market");
				e.textContent = "Đến gần chợ để giao dịch hàng kho. " + t.merchantVisit.notice;
				for (let t of n.market.ledger) {
					let n = document.createElement("p");
					n.textContent = "Ngày " + t.day + " · " + (N[t.item] ?? t.item) + " ×" + Math.abs(t.amount) + " · " + (t.coins >= 0 ? "+" : "") + t.coins + " đồng", e.append(n);
				}
				n.market.ledger.length || e.append(document.createTextNode(" Chưa có giao dịch."));
			}
			return;
		}
		let r = e ? this.section("market") : document.createElement("section"), i = document.createElement("h3"), a = document.createElement("p");
		i.textContent = "Chợ · bán hàng kho", a.textContent = t.merchantVisit.notice + " Thu mua tối đa 30 mỗi loại/ngày. Giữ hai bữa tối dự phòng; xu vào ngân khố (" + n.treasury + " đồng).", r.append(i, a);
		let o = document.createElement("select");
		o.setAttribute("aria-label", "Nông sản trong kho để bán");
		for (let [e, r] of Object.entries(jt)) o.add(new Option(N[e] + " · kho " + (n.stock[e] ?? 0) + " · " + r + " đồng/món · còn mua " + n.market.remaining(t.survival.day, e), e));
		r.append(o);
		for (let e of [
			1,
			5,
			10
		]) this.button(r, "Bán " + e, () => t.sellFarmSurplus(o.value, e));
		this.button(r, "Bản vẽ nhà gỗ · 200 xu kho", () => t.buyMarketBlueprint("cabin")), this.button(r, "Bản vẽ nhà đá · 450 xu kho", () => t.buyMarketBlueprint("stone_house")), this.button(r, "Bản vẽ Nhà Lãnh địa · 800 xu kho", () => t.buyMarketBlueprint("manor_house"));
		let s = document.createElement("details"), c = document.createElement("summary");
		c.textContent = "Sổ giao thương · " + n.market.ledger.length + " giao dịch gần nhất", s.append(c);
		for (let e of n.market.ledger) {
			let t = document.createElement("p");
			t.textContent = "Ngày " + e.day + " · " + (e.item.startsWith("blueprint:") ? e.item.endsWith("cabin") ? "Bản vẽ nhà gỗ" : e.item.endsWith("manor_house") ? "Bản vẽ Nhà Lãnh địa" : "Bản vẽ nhà đá" : N[e.item] ?? e.item) + " ×" + Math.abs(e.amount) + " · " + (e.coins >= 0 ? "+" : "") + e.coins + " đồng", s.append(t);
		}
		if (r.append(s), !t.merchantVisit.open) for (let e of r.querySelectorAll("button,select")) e.disabled = !0;
		this.dialog.append(r);
	}
	render() {
		this.stopBuild();
		let e = this.session, t = e.realm;
		this.panes.clear(), this.dialog.replaceChildren();
		let n = document.createElement("h2");
		n.textContent = this.npc?.name ?? (t.name || "Lãnh địa của bạn"), this.dialog.appendChild(n);
		let r = document.createElement("p");
		if (r.textContent = `${t.wallet} đồng · Uy tín ${t.reputation}/100 · ${t.level ? ia[t.level - 1] : "Chưa lập lãnh địa"} · ${t.residents.length}/${this.beds()} cư dân`, this.dialog.appendChild(r), this.npc?.service) {
			this.market(), this.service(this.npc.service), this.button(this.dialog, "Sổ làng và nông trại", () => (this.npc = null, "")), this.button(this.dialog, "Đóng · Esc", () => (this.hide(), ""));
			return;
		}
		t.stockLedger.setDay(e.survival.day), e.villageAgriculture.realm.stockLedger.setDay(e.survival.day), this.tabs();
		let i = this.section("overview"), a = this.section("stock"), o = this.section("people"), s = document.createElement("p");
		s.textContent = "Bảo quản kho: " + (e.foodPreservation === .25 ? "Hầm Nhà Lãnh địa · lâu gấp4" : e.foodPreservation === .5 ? "Kho trung tâm · lâu gấp2" : "Thông thường") + ". Dùng lô cũ trước; tuổi hàng được lưu.", a.append(s, na(t.stockLedger));
		let c = document.createElement("p");
		c.textContent = "Gửi/rút vật phẩm tại kho trung tâm ngoài trời, trong 8 bước và cùng bậc đất. Kho gửi riêng tại Bến Lau dùng chung kho lãnh địa của bạn; kho công cộng của làng là tài sản riêng.", a.append(c);
		let l = Object.entries(t.stock).map(([n, r]) => ({
			id: n,
			n: r,
			days: t.foodStorage.remainingDays(n, e.foodPreservation)
		})).filter((e) => e.n > 0 && e.days !== null && e.days <= 2).sort((e, t) => e.days - t.days).slice(0, 6);
		if (l.length) {
			let e = document.createElement("p");
			e.textContent = "Nên dùng sớm: " + l.map((e) => N[e.id] + " còn " + e.days.toFixed(1) + " ngày (lô cũ nhất)").join(" · "), a.append(e);
		}
		this.market(!0);
		let u = document.createElement("p"), d = e.townStatus;
		u.textContent = "Lương thực " + d.foodDays + " ngày · Hạnh phúc " + d.happiness + "% · An toàn " + d.safety + "%", i.append(u);
		let f = document.createElement("p");
		f.textContent = "Chòi canh có người trực: " + e.staffedTowers.length + "/" + e.structures.filter((e) => e.kind === "watchtower").length + " · mỗi chòi cần một vệ binh, bảo vệ 24 bước ban đêm. Đường lát tăng 20% tốc độ trên đất.", i.append(f);
		let p = document.createElement("p"), m = t.meals;
		p.textContent = m.lastDay ? "Bữa tối ngày " + m.lastDay + ": " + m.fed + "/" + m.needed + " phần · " + m.variety + " món · " + (m.servedInHall ? "tại nhà ăn" : "ăn tại nhà") + (e.townWorkEfficiency > 1 ? " · nông trại làm việc nhanh hơn 20%" : "") : "Bữa tối lúc 18:00 · gửi đồ ăn chín và trái cây vào kho.", i.append(p);
		let h = Pi(e).alerts;
		for (let e of h) this.button(i, "! " + e.text, () => (this.activeTab = e.tab, ""));
		if (!h.length) {
			let e = document.createElement("p");
			e.textContent = "Chưa có cảnh báo vận hành.", i.append(e);
		}
		let g = document.createElement("section"), _ = document.createElement("h3");
		_.textContent = "Xưởng và kho làng", g.append(_);
		for (let t of un) {
			let n = document.createElement("label"), r = document.createElement("input");
			r.type = "checkbox", r.checked = e.townIndustry.enabled.has(t), r.onchange = () => {
				r.checked ? e.townIndustry.enabled.add(t) : e.townIndustry.enabled.delete(t), this.save();
			}, n.append(r, document.createTextNode(Bn[t].name)), g.append(n);
		}
		let v = document.createElement("p");
		v.textContent = "Thợ chế biến dùng nguyên liệu kho và trạm đã xây hoặc bếp trong nhà sở hữu. Bếp cần gỗ/than trong kho; thiếu nhiên liệu sẽ tạm dừng. Mỗi giếng cấp tối đa 12 nước sạch/ngày, ưu tiên kênh nối liền; cư dân đưa nước dư về kho.", g.append(v), a.append(g);
		for (let t of e.townIndustry.jobs) {
			let e = document.createElement("p");
			e.textContent = Bn[t.recipe].name + " · còn " + Math.ceil(t.remaining) + " giây làm việc", g.append(e);
		}
		for (let t of [...e.structures, ...e.communityStructures].filter((t) => t.kind === "herbal_clinic" && Math.hypot(t.x - e.position[0], t.z - e.position[1]) < 7)) this.button(i, e.communityStructures.includes(t) ? "Trạm xá Bến Lau · dùng thuốc kho công cộng" : "Trạm xá riêng · dùng thuốc kho lãnh địa", () => e.useClinic(t.id, {
			x: e.position[0],
			y: t.y,
			z: e.position[1]
		}));
		let y = this.section("ranch"), b = document.createElement("h3");
		b.textContent = "Chuồng trại", y.append(b);
		for (let t of e.husbandry.pens.values()) {
			if (Math.hypot(t.x - e.position[0], t.z - e.position[1]) > 10) continue;
			let n = document.createElement("div"), r = document.createElement("p");
			r.textContent = tt[t.kind].name + " · Máng: " + t.food + " thức ăn / " + t.water + " nước · " + t.manure + " phân chuồng", n.append(r), y.append(n);
			let i = Object.entries(t.foodStocks ?? {}).filter(([, e]) => e > 0);
			if (i.length) {
				let e = document.createElement("p");
				e.textContent = "Khẩu phần: " + i.map(([e, t]) => (N[e] ?? e) + " " + t).join(" · "), n.append(e);
			}
			this.button(n, "Nạp máng · tối đa 3 ngày", () => e.fillPen(t.id)), this.button(n, "Rút thức ăn/nước còn lại", () => e.drainPenTrough(t.id)), this.button(n, "Thu sản phẩm", () => e.collectPen(t.id)), this.button(n, "Dọn phân", () => e.collectPen(t.id, !0)), this.button(n, t.gateClosed ? "Mở cổng" : "Đóng cổng", () => e.togglePenGate(t.id));
			for (let r of e.husbandry.residents(t.id)) {
				let i = document.createElement("p");
				i.textContent = r.name + " · " + (e.survival.day - r.born < 2 ? "Con non" : "Trưởng thành") + " · No " + Math.round(r.hunger) + " · Nước " + Math.round(r.thirst) + " · Thân thiện " + Math.round(r.friendship) + " · Thuần " + Math.round(r.taming) + "%", n.append(i), this.button(i, "Cho ăn", () => {
					let n = e.feedRanchAnimal(r.id);
					return n.startsWith("Đã cho ăn") && this.workAnimation?.("feed", t), n;
				}), this.button(i, "Cho uống", () => e.waterRanchAnimal(r.id)), this.button(i, "Nhân giống", () => e.breedRanchAnimal(r.id));
				let a = [...e.husbandry.pens.values()].filter((n) => n.id !== t.id && n.kind === Pt[r.species].pen && Math.hypot(n.x - e.position[0], n.z - e.position[1]) < 10);
				if (a.length) {
					let t = document.createElement("select");
					t.setAttribute("aria-label", "Chuồng đích cho " + r.name);
					for (let n of a) t.add(new Option(tt[n.kind].name + " (" + Math.round(n.x) + "," + Math.round(n.z) + ") · " + e.husbandry.residents(n.id).length + "/" + br(n.kind).capacity, n.id));
					i.append(t), this.button(i, "Chuyển chuồng", () => e.moveRanchAnimal(r.id, t.value));
				}
				let o = document.createElement("input");
				o.value = r.name, o.maxLength = 32, o.setAttribute("aria-label", "Tên vật nuôi"), i.append(o), this.button(i, "Đặt tên", () => {
					if (r.taming < 100) return "Thuần hóa trước khi đặt tên.";
					let e = o.value.trim();
					return e ? (r.name = e, "Đã đặt tên " + e + ".") : "Nhập tên vật nuôi.";
				});
			}
		}
		this.button(y, e.husbandry.lureEnabled ? "Cất mồi nhử" : "Bật nhử thú", () => e.toggleRanchLure());
		let ee = document.createElement("p");
		if (ee.textContent = "Bật nhử rồi chọn thức ăn ưa thích trong ô nhanh. Dẫn thú qua cổng mở vào đúng chuồng; hoặc dùng lồng để mang thú nhỏ.", y.append(ee), t.livestock.chicken || t.livestock.pig) {
			let e = document.createElement("p");
			e.textContent = "Con giống chờ chuồng từ bản lưu cũ: " + t.livestock.chicken + " gà, " + t.livestock.pig + " lợn. Sẽ chuyển khi có chỗ.", y.append(e);
		}
		for (let t of e.husbandry.carried) {
			let n = document.createElement("p");
			n.textContent = "Lồng: " + Pt[t.species].name, y.append(n);
			for (let r of e.husbandry.pens.values()) r.kind === Pt[t.species].pen && Math.hypot(r.x - e.position[0], r.z - e.position[1]) <= 10 && this.button(n, "Thả vào " + tt[r.kind].name, () => e.releaseCage(t.id, r.id));
		}
		for (let t of e.wildlife.animals.values()) Object.hasOwn(Pt, t.species) && Math.hypot(t.x - e.position[0], t.z - e.position[1]) < 4.5 && (this.button(y, "Nhận " + Pt[t.species].name + " vào chuồng", () => e.captureRanchAnimal(t.id)), Or(t.species) && this.button(y, "Bắt bằng lồng · " + Pt[t.species].name, () => e.catchInCage(t.id)));
		this.dialog.append(y);
		let x = this.section("build"), te = document.createElement("h3");
		if (te.textContent = "Công trình đang xây", x.append(te), this.startWork) {
			let t = document.createElement("select");
			t.setAttribute("aria-label", "Công trình đặt móng");
			for (let [e, n] of Object.entries(tt)) ["bed", "chest"].includes(e) || t.add(new Option(n.name, e));
			x.append(t);
			let n = document.createElement("button");
			n.type = "button", n.textContent = "Đặt móng công trình", n.disabled = e.dead || e.indoors || e.caveActive, n.onclick = () => {
				this.hide(), this.startWork?.("build", t.value);
			}, x.append(n);
			let r = document.createElement("p");
			r.textContent = e.indoors || e.caveActive ? "Ra ngoài trời để đặt móng." : "Chọn loại công trình rồi bấm ô đất trống. R xoay, B hủy; móng không lấy vật liệu ngay. Công trình khóa vẫn cần học bản vẽ tương ứng.", x.append(r);
		}
		for (let t of e.construction.projects.values()) {
			let n = document.createElement("div"), r = document.createElement("p");
			r.textContent = (Nt(t.kind) ? "Nâng nhà cấp " + Nt(t.kind) : tt[t.kind].name) + " · " + (t.phases.length === 1 ? "Hoàn thiện" : wt[t.phase]) + " · " + Object.entries(t.phases[t.phase]).map(([e, n]) => (N[e] ?? e) + " " + (t.delivered[e] ?? 0) + "/" + n).join(", "), n.append(r), x.append(n), this.button(n, "Góp vật liệu", () => e.contributeConstruction(t.id, {
				x: e.position[0],
				y: t.y,
				z: e.position[1]
			}));
			let i = this.button(n, "Góp từ kho trung tâm", () => e.contributeConstruction(t.id, {
				x: e.position[0],
				y: t.y,
				z: e.position[1]
			}, "town"));
			i.disabled = !e.constructionWarehouse(t), this.button(n, t.pinned ? "Bỏ ghim" : "Ghim ưu tiên", () => (t.pinned = !t.pinned, t.pinned ? "Đã ghim công trình." : "Đã bỏ ghim."));
			let a = document.createElement("button");
			a.textContent = "Giữ 3 giây để xây", n.append(a), a.onpointerdown = (n) => {
				if (n.button !== 0) return;
				this.stopBuild(), a.setPointerCapture(n.pointerId);
				let r = t.phase;
				this.buildTimer = setInterval(() => {
					let n = t.work, i = t.phase, o = e.workConstruction(t.id, {
						x: e.position[0],
						y: t.y,
						z: e.position[1]
					}, .1, this.constructionWorld?.());
					(t.work > n || t.phase !== i) && this.workAnimation?.("build", t), a.textContent = "Đang xây " + Math.round(t.work / 3 * 100) + "%", (o || t.phase !== r) && (this.stopBuild(), o && this.toast(o), this.save(), this.render());
				}, 100);
			}, a.onpointerup = a.onpointercancel = () => {
				this.stopBuild(), this.save(), a.textContent = "Giữ 3 giây để xây";
			}, this.button(n, "Dỡ móng · hoàn 50% vật liệu", () => e.demolishConstruction(t.id, {
				x: e.position[0],
				y: t.y,
				z: e.position[1]
			}));
		}
		for (let t of e.repairTargets.filter((e) => xn(e.point) < 100).sort((t, n) => Math.hypot(t.point.x - e.position[0], t.point.z - e.position[1]) - Math.hypot(n.point.x - e.position[0], n.point.z - e.position[1]))) {
			let n = document.createElement("p"), r = Math.round(Math.hypot(t.point.x - e.position[0], t.point.z - e.position[1]));
			n.textContent = t.label + " · Độ bền " + Math.round(xn(t.point)) + "% · " + r + " bước · (" + Math.round(t.point.x) + ", " + Math.round(t.point.z) + ")", r < 24 ? this.button(n, "Sửa +25% · búa, 2 gỗ, 1 đá", () => {
				let n = e.repairStructure(t.id, {
					x: e.position[0],
					y: t.point.y,
					z: e.position[1]
				});
				return n.startsWith("Đã sửa") && this.workAnimation?.("build", t.point), n;
			}) : n.append(document.createTextNode(" · Đến gần để sửa")), x.append(n);
		}
		if (!e.construction.projects.size) {
			let e = document.createElement("p");
			e.textContent = "Chọn bản vẽ để đặt móng, sau đó góp vật liệu từng giai đoạn.", x.append(e);
		}
		this.dialog.append(x);
		let S = this.section("farm"), C = document.createElement("h3");
		if (C.textContent = "Sổ ruộng", S.append(C), this.startWork) {
			let t = document.createElement("button");
			t.type = "button", t.textContent = "Ra làm vườn · V", t.disabled = e.dead || e.indoors || e.caveActive, t.onclick = () => {
				this.hide(), this.startWork?.("farm");
			}, S.append(t);
		}
		let ne = [...e.farm.plots.values()], re = ne.filter((e) => e.owner === "village"), w = document.createElement("p");
		w.textContent = re.length + " luống giao làng · " + re.filter((e) => e.growth >= 1 && !e.withered).length + " chín · " + re.filter((e) => e.water < .5).length + " cần tưới", S.append(w);
		let T = document.createElement("div"), E = document.createElement("select");
		E.setAttribute("aria-label", "Giống cho ruộng nông dân");
		for (let [e, t] of Object.entries(Fr)) !lr(e).tree && e !== "blue_bell" && E.add(new Option(t.name, e));
		T.append(E), this.button(T, "Giao ô đang đứng cho nông dân xới", () => {
			let t = this.constructionWorld?.();
			return t ? e.orderVillagePlot({
				x: e.position[0],
				y: t.heightAt(...e.position),
				z: e.position[1]
			}, t, E.value) : "Chưa có địa hình để đánh dấu ruộng.";
		});
		let ie = document.createElement("p");
		ie.textContent = "Chọn đất trống quanh kho trung tâm. Mỗi giờ08–17, nông dân làm một lượt xới/bón/gieo/tưới/thu. Giống, vật tư và nước lấy từ kho; chưa có ruộng thì không có sản lượng.", T.append(ie), S.append(T);
		for (let n of ne.filter((t) => Math.hypot(t.x - e.position[0], t.z - e.position[1]) <= 4.5)) {
			let r = document.createElement("p"), i = n.seed ? Fr[n.seed] : null;
			r.textContent = (n.pendingTill ? "Chờ nông dân xới · " + (n.preferredSeed ? Fr[n.preferredSeed].name : "Chưa chọn giống") : i?.name ?? "Luống trống") + " · " + (n.withered ? "Đã héo" : Math.round(n.growth * 100) + "%") + " · Ẩm " + Math.round(n.water * 100) + "% · " + (n.owner === "village" ? t.name || "Làng" : "Sân nhà") + (n.fertilized ? " · " + (n.fertilizer === "rich" ? "Phân giàu đạm" : "Phân ủ") : "") + (n.raised ? " · Luống gỗ" : "") + (n.covered ? " · Có mái che" : "") + (n.frozen ? " · Đang đóng băng" : "") + (n.shadeBlocked ? " · Nấm thiếu bóng râm" : "") + (n.seed ? " · " + (n.established && n.growth < 1 ? "Đang hồi quả/nhựa" : [
				"Hạt mới gieo",
				"Mầm non",
				"Thân lá",
				"Đã chín"
			][Hr(n.growth)]) : "") + (i && !n.withered && n.growth < 1 ? " · Còn khoảng " + Math.ceil(Un(n) / 50) + " giờ khi đủ ẩm" : ""), S.append(r), !n.raised && n.owner !== "village" && this.button(r, "Nâng luống gỗ · 4 gỗ + 2 đất trồng", () => e.upgradeFarmPlot(n.id)), this.button(r, n.pendingTill ? "Hủy dấu ruộng" : n.owner === "village" ? "Nhận lại luống" : "Giao cho làng", () => e.assignFarmPlot(n.id, n.owner !== "village"));
		}
		for (let t of e.structures.filter((t) => t.kind === "irrigation_canal" && Math.hypot(t.x - e.position[0], t.z - e.position[1]) < 5)) {
			let n = document.createElement("p");
			n.textContent = "Kênh tưới · " + (t.storage?.clean_water ?? 0) + "/8 nước sạch · Giếng cấp qua kênh liền nhau trên cùng bậc đất", S.append(n), this.button(n, "Nạp nước vào kênh", () => e.fillIrrigation(t.id, {
				x: e.position[0],
				y: t.y,
				z: e.position[1]
			})), this.button(n, "Rút nước về túi", () => e.drainIrrigation(t.id, {
				x: e.position[0],
				y: t.y,
				z: e.position[1]
			}));
		}
		this.dialog.append(S);
		let ae = document.createElement("section"), oe = document.createElement("strong"), se = document.createElement("div"), ce = document.createElement("span"), le = document.createElement("p");
		ae.className = "realm-ley", oe.textContent = "Cân Bằng Mạch", se.className = "realm-ley-bar", se.setAttribute("role", "meter"), se.setAttribute("aria-label", "Cân Bằng Mạch"), se.setAttribute("aria-valuemin", "0"), se.setAttribute("aria-valuemax", "100"), se.setAttribute("aria-valuenow", String(Math.round(e.story.leyBalance))), se.style.setProperty("--ley-value", e.story.leyBalance + "%"), ce.textContent = Math.round(e.story.leyBalance) + "/100 · " + (e.story.leyBalance > 70 ? "Rừng khỏe mạnh" : e.story.leyBalance < 30 ? "Mạch suy yếu" : "Đang ổn định"), le.textContent = e.structures.filter((e) => e.kind === "rune_pillar").length + " Trụ Ấn Làng · Dâng Vụn Lam Tinh tại trụ để bồi hoàn cho rừng. Người Chăm Mạch giúp giữ cân bằng mỗi ngày có đủ lương thực.", ae.append(oe, se, ce, le), i.append(ae);
		let ue = this.nearby();
		if (ue.length > 1) {
			let e = document.createElement("nav");
			e.setAttribute("aria-label", "Chọn cư dân gần đây");
			for (let t of ue) {
				let n = document.createElement("button");
				n.textContent = "Gặp " + t.name, n.setAttribute("aria-pressed", String(t.id === this.npc?.id)), n.onclick = () => {
					this.npc = t, this.render();
				}, e.append(n);
			}
			i.append(e);
		}
		if (this.npc) {
			let n = document.createElement("p");
			if (n.textContent = this.npc.role === "farmer" || this.npc.role === "rancher" ? "Tôi chăm ruộng và vật nuôi của Bến Lau, đưa sản phẩm về kho công cộng. Nếu chuyển về lãnh địa của bạn, làng sẽ còn ít người làm việc hơn." : this.npc.role === "merchant" ? "Tôi mua nguyên liệu rừng và bán vật liệu cơ bản. Mỗi mặt hàng có hạn mức trong ngày." : this.npc.role === "smith" ? "Hãy mang 5 ván gỗ và 2 nấm chín, tôi trả 40 đồng và 10 uy tín. Đơn hàng có mỗi ngày." : "Bạn có thể mua nhà khi đủ 10 uy tín, hoặc lập lãnh địa riêng và mời cư dân đến sinh sống.", i.appendChild(n), this.npc.role === "smith" && this.button(i, "Giao đơn hàng · 5 ván + 2 nấm chín", () => {
				let n = this.npc.id + ":quest:" + e.survival.day;
				return t.quests.has(n) ? "Đơn hôm nay đã hoàn thành." : this.pay({
					plank: 5,
					cooked_mushroom: 2
				}) ? (t.quests.add(n), t.wallet += 40, t.reputation = Math.min(100, t.reputation + 10), "Đã nhận 40 đồng và 10 uy tín.") : "Chưa đủ hàng.";
			}), this.npc.role === "merchant") {
				let n = document.createElement("div");
				n.className = "realm-trades", i.appendChild(n);
				for (let r of ra(this.npc.town, this.npc.x, this.npc.z)) {
					let i = r.id, a = document.createElement("div");
					a.textContent = N[i] + (r.special ? " · " + r.special : ""), n.appendChild(a);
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
			this.button(i, "Mời định cư · 50 đồng", () => e.recruitResident(this.npc.id, this.npc.name));
		}
		t.active && !t.active.owned && t.active.purpose !== "residents" && this.button(i, `Mua căn nhà này · ${t.active.home.tier * 180} đồng`, () => t.buyHouse(t.current));
		let D = document.createElement("input");
		if (D.maxLength = 32, D.placeholder = "Tên lãnh địa", D.value = t.name, D.setAttribute("aria-label", "Tên lãnh địa"), i.appendChild(D), this.button(i, "Thành lập · 40 gỗ / 30 đá / 10 ván / 6 dây", () => t.establish(D.value, !!e.house || t.owned.length > 0, this.pay)), t.level) {
			this.button(i, "Nâng cấp lãnh địa", () => e.upgradeRealm(this.pay));
			let n = document.createElement("p");
			n.textContent = `Ngân khố: ${t.treasury} đồng · Mỗi người nộp 3 đồng/ngày khi có lương thực.`, a.appendChild(n), this.button(a, "Nộp 100 đồng", () => t.transferMoney(100, !0)), this.button(a, "Rút 100 đồng", () => t.transferMoney(100, !1));
			let r = document.createElement("p");
			r.textContent = "Mỗi 2 cư dân dùng 1 phần ăn lúc 18:00 từ kho. Nhà ăn và món chín đa dạng tăng hạnh phúc; thiếu bữa tối sẽ ngừng sản xuất hôm sau. Tiều phu: gỗ/cành; thợ mỏ: đá/sét; nông dân: ruộng được giao; chăn nuôi: chuồng/máng; thợ xây: mang vật liệu; thợ chế biến: công thức đã chọn; vệ binh: uy tín.", o.appendChild(r);
			for (let n of t.residents) {
				let r = document.createElement("label");
				r.textContent = n.name + " · Sức khỏe " + Math.round(n.health ?? 100) + "% · Thể lực " + Math.round(n.stamina ?? 100) + "%" + (n.poisoned ? " · Nhiễm độc" : "") + " ";
				let i = document.createElement("select");
				for (let [e, t] of Object.entries(St)) {
					let n = document.createElement("option");
					n.value = e, n.textContent = t, i.appendChild(n);
				}
				i.value = n.role, i.onchange = () => {
					t.assign(n.id, i.value), this.save();
				}, r.appendChild(i);
				let a = document.createElement("select");
				a.setAttribute("aria-label", "Nhà ở của " + n.name), a.add(new Option("Chưa có giường", ""));
				for (let n of e.townHomes) a.add(new Option(n.label + " · " + t.residents.filter((e) => e.home === n.id).length + "/" + n.beds + " giường", n.id));
				a.value = n.home ?? "", a.onchange = () => this.action(() => e.assignResidentHome(n.id, a.value)), r.append(a), o.appendChild(r);
			}
			let s = document.createElement("select");
			s.setAttribute("aria-label", "Vật phẩm kho lãnh địa");
			for (let [e, n] of Object.entries(N)) {
				let r = document.createElement("option");
				r.value = e, r.textContent = `${n} · kho ${t.stock[e] ?? 0}`, s.appendChild(r);
			}
			a.appendChild(s);
			for (let t of [!0, !1]) this.button(a, t ? "Gửi tối đa 10 vào kho" : "Lấy tối đa 10", () => e.transferTownStock(s.value, 10, t));
			for (let e of t.log) {
				let t = document.createElement("p");
				t.textContent = e, i.appendChild(t);
			}
		}
		if (!t.residents.length) {
			let e = document.createElement("p");
			e.textContent = "Chưa có cư dân. Xây nhà có giường, thành lập lãnh địa rồi mời người định cư.", o.append(e);
		}
		this.selectTab(this.activeTab), this.button(this.dialog, "Đóng · Esc", () => (this.hide(), ""));
	}
	dispose() {
		this.stopBuild(), this.dialog.remove();
	}
}, oa = class {
	root = new n();
	views = /* @__PURE__ */ new Map();
	direction = new S();
	axis = new S(1, 0, 0);
	rotation = new Oe();
	texture = null;
	time = 0;
	shaftGeometry = new Ze(.025, .025, .7, 4);
	tipGeometry = new we(.08, .2, 3);
	shaftMaterial = new j({ color: "#b88d5b" });
	tipMaterial = new j({ color: "#d9e1e3" });
	create(e) {
		if (e.kind === "bolt") {
			this.texture || (this.texture = new v().load("/openworld-art/v39/spell-bolt.png"), this.texture.colorSpace = E, this.texture.magFilter = this.texture.minFilter = A, this.texture.generateMipmaps = !1, this.texture.repeat.x = .25);
			let e = new x(new l({
				map: this.texture,
				transparent: !0,
				depthWrite: !1
			}));
			return e.scale.set(1.8, .9, 1), e;
		}
		let t = new n(), r = new k(this.shaftGeometry, this.shaftMaterial), i = new k(this.tipGeometry, this.tipMaterial);
		return r.rotation.z = i.rotation.z = -Math.PI / 2, i.position.x = .43, t.add(r, i), t;
	}
	update(e, t, n) {
		if (this.time += n, !e.length && !this.views.size) return;
		let r = new Set(e.map((e) => e.id));
		for (let [e, t] of this.views) r.has(e) || (this.release(t), this.views.delete(e));
		t.getWorldQuaternion(this.rotation).invert();
		for (let t of e) {
			let e = this.views.get(t.id);
			e || (e = this.create(t), this.root.add(e), this.views.set(t.id, e)), e.position.set(t.x, t.y, t.z), this.direction.set(t.vx, t.vy, t.vz).normalize(), e instanceof x ? (this.direction.applyQuaternion(this.rotation), e.material.rotation = Math.atan2(this.direction.y, this.direction.x)) : e.quaternion.setFromUnitVectors(this.axis, this.direction);
		}
		this.texture && (this.texture.offset.x = Math.floor(this.time * 14) % 4 / 4);
	}
	release(e) {
		e instanceof x && e.material.dispose(), e.removeFromParent();
	}
	dispose() {
		for (let e of this.views.values()) this.release(e);
		this.views.clear(), this.shaftGeometry.dispose(), this.tipGeometry.dispose(), this.shaftMaterial.dispose(), this.tipMaterial.dispose(), this.texture?.dispose(), this.root.removeFromParent();
	}
}, sa = class {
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
	streetBeat = -1;
	streetPerformance(e, t, n) {
		if (!this.enabled || !this.ctx || n || t > 28 || this.music <= 0) return;
		let r = e % 30, i = Math.floor(e / .375);
		if (r >= 24 || i === this.streetBeat) return;
		this.streetBeat = i;
		let a = [
			293.66,
			329.63,
			392,
			440,
			392,
			329.63,
			293.66,
			246.94,
			261.63,
			293.66,
			329.63,
			392,
			329.63,
			293.66,
			261.63,
			246.94
		], o = (1 - t / 28) * this.music;
		if (this.tone(a[i % a.length], o * .18, .3), i % 2 == 0) {
			let e = this.ctx, t = e.createOscillator(), n = e.createGain();
			t.type = "sine", t.frequency.value = a[i % a.length], n.gain.setValueAtTime(1e-4, e.currentTime), n.gain.exponentialRampToValueAtTime(Math.max(2e-4, o * .065), e.currentTime + .06), n.gain.exponentialRampToValueAtTime(1e-4, e.currentTime + .55), t.connect(n).connect(this.master), t.start(), t.stop(e.currentTime + .55), t.onended = () => {
				t.disconnect(), n.disconnect();
			};
		}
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
}, ca = class {
	game;
	field;
	root = new n();
	geometry = new T(.85, .85);
	texture = new v().load("/openworld-art/origin-life/creature_bee.png");
	material;
	mesh;
	matrix = new He();
	position = new S();
	scale = new S();
	rotation = new Oe();
	time = 0;
	constructor(e, t) {
		this.game = e, this.field = t, this.texture.colorSpace = E, this.texture.minFilter = this.texture.magFilter = A, this.texture.generateMipmaps = !1, this.texture.repeat.x = .25, this.material = new j({
			map: this.texture,
			transparent: !0,
			alphaTest: .2,
			depthWrite: !1
		}), this.mesh = new g(this.geometry, this.material, 24), this.mesh.count = 0, this.mesh.frustumCulled = !1, this.root.add(this.mesh);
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
}, la = class {
	field;
	session;
	root = new n();
	region = "";
	sites = [];
	views = /* @__PURE__ */ new Map();
	constructor(e, t) {
		this.field = e, this.session = t, this.sites = $e(e.seed, t.position[0], t.position[1], e);
	}
	build(e) {
		let t = new n();
		t.position.set(e.x, e.y, e.z);
		let r = (n, r, i) => {
			n && (n.position.set(r, this.field.heightAt(e.x + r, e.z + i) - e.y, i), t.add(n));
		};
		return r(dt("furn_chest", 1.65), 0, 0), e.kind === "ruin" ? (r(qt("arch", 4.8), -3, -2), r(qt("wall", 4.8), 3, -3), r(qt("menhir", 3.2), -2, 3)) : (r(dt("prop_tent_torn", 7.5), -2.1, -3.5), r(dt("furn_campfire", 2.35), -3, 1.1), r(dt("furn_drying_rack", 3), 2.3, -2.7)), t;
	}
	sync(e, t) {
		if (this.root.visible = !t, t) return;
		let n = Math.floor(e.x / 160) + ":" + Math.floor(e.z / 160);
		if (n !== this.region) {
			this.region = n, this.sites = $e(this.field.seed, e.x, e.z, this.field);
			let t = new Set(this.sites.map((e) => e.id));
			for (let [e, n] of this.views) t.has(e) || (this.release(n), this.views.delete(e));
		}
		let r, i = Infinity;
		for (let t of this.sites) {
			if (this.views.has(t.id)) continue;
			let n = Math.hypot(t.x - e.x, t.z - e.z);
			n < i && (r = t, i = n);
		}
		if (r) {
			let e = this.build(r);
			this.views.set(r.id, e), this.root.add(e);
		}
		for (let [e, t] of this.views) {
			let n = this.session.lootedSites.has(e);
			if (t.userData.looted !== n) {
				t.userData.looted = n;
				for (let e of t.children) e instanceof k && e.material instanceof Le && e.material.color.set(n ? "#8a8c75" : "#ffffff");
			}
		}
	}
	clearAt(e, t) {
		return this.sites.some((n) => Math.hypot(n.x - e, n.z - t) < 7);
	}
	nearby(e) {
		return this.sites.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 4 && Math.abs(t.y - e.y) < .85);
	}
	interact(e) {
		let t = this.nearby(e);
		return t ? this.session.lootedSites.has(t.id) ? "Nơi này đã được tìm kiếm." : (this.session.lootedSites.add(t.id), t.kind === "ruin" && this.session.story.journalPages.size < 4 && (this.session.story.journalPages.add(t.id), this.session.story.journalPages.size === 4 && this.session.chapter.finishSide("side:tower_diary"), this.session.chapter.notices.push("Tìm thấy trang nhật ký " + this.session.story.journalPages.size + "/4.")), this.session.loot.spawn(wr(this.field.seed, t.id, [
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
			e instanceof k && (e.geometry.dispose(), e.material.dispose());
		}), e.removeFromParent();
	}
	dispose() {
		for (let e of this.views.values()) this.release(e);
		this.root.removeFromParent();
	}
}, ua = class {
	get preview() {
		return typeof location < "u" && new URLSearchParams(location.search).get("preview") === "1";
	}
	root = new n();
	portal = new n();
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
			this.preserved = _i(localStorage, e.seed);
		} catch {}
		this.current = new On(e), this.root.add(this.current.root), this.indexKey = "forest-active-cave:" + e.seed, this.sync({
			x: 0,
			z: 0
		});
	}
	doorsAround(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of [
			...et(this.field.seed, e.x, e.z, this.field),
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
		let r = this.doorsAround(e), i = new Set(r.map((e) => e.x + ":" + e.z));
		for (let [e, t] of this.markers) i.has(e) || (this.release(t), this.markers.delete(e));
		for (let e of r) {
			let t = e.x + ":" + e.z;
			if (this.markers.has(t)) continue;
			let r = new n();
			r.add(vr(this.field.seed, e)), r.position.set(e.x, this.field.heightAt(e.x, e.z), e.z), this.portal.add(r), this.markers.set(t, r);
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
	}
	release(e) {
		e.traverse((e) => {
			e instanceof k && (e.geometry.dispose(), e.material.dispose());
		}), e.removeFromParent();
	}
	dispose() {
		this.current.dispose();
		for (let e of this.markers.values()) this.release(e);
		this.root.removeFromParent(), this.portal.removeFromParent();
	}
}, da = class {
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
}, fa = class {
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
// src/openworld/village-map-buildings.ts
function pa(e, t) {
	return [...t].flatMap((t) => {
		let n = It(t.kind), r = Gn(t.kind) ?? {
			central_warehouse: "goods",
			forge: "tools",
			windmill: "town",
			well: "well",
			watchtower: "barracks"
		}[t.kind];
		if (!n || !r || !t.id.startsWith("public:") || Math.hypot(t.x + 80, t.z) > 125) return [];
		let i = Math.abs(Math.round(t.rotation ?? 0) % 2), a = i ? n.depth : n.width, o = i ? n.width : n.depth;
		return [
			[0, 0],
			[-a / 2, -o / 2],
			[a / 2, -o / 2],
			[-a / 2, o / 2],
			[a / 2, o / 2]
		].every(([n, r]) => e(t.x + n, t.z + r)) ? [{
			...t,
			name: n.name,
			symbol: r,
			width: a,
			depth: o
		}] : [];
	}).sort((e, t) => Number(t.kind === "town_hall") - Number(e.kind === "town_hall") || e.kind.localeCompare(t.kind) || e.id.localeCompare(t.id));
}
// src/openworld/map-cartography.ts
function ma(e) {
	return Pe.filter((t) => [
		[0, 0],
		[-t.radius, -t.radius],
		[-t.radius, t.radius],
		[t.radius, -t.radius],
		[t.radius, t.radius]
	].every(([n, r]) => e(t.x - 80 + n, t.z + r)));
}
function ha(e, t, n, r, i, a, o = []) {
	if (r < 1.3) return;
	e.save(), e.font = "10px system-ui", e.textAlign = "center";
	let s = [...o], c = pa(i, s), l = new Set(s.map((e) => e.kind)), u = {
		market: "village_market",
		medicine: "herbal_clinic",
		warehouse: "central_warehouse",
		forge: "forge",
		mill: "windmill",
		yard: "dining_hall",
		moon_church: "church",
		explorers: "adventurer_guild",
		garrison: "barracks"
	}, d = [], f = (t, n, i) => {
		if (r < 2) return;
		let a = Math.min(150, Math.ceil(e.measureText(t).width) + 8);
		n - a / 2 < 0 || n + a / 2 > 512 || i < 0 || i + 13 > 512 || d.some((e) => Math.abs(e.x - n) < (e.width + a) / 2 + 3 && Math.abs(e.y - i) < 16) || (d.push({
			x: n,
			y: i,
			width: a
		}), e.fillStyle = "#152822", e.fillRect(n - a / 2, i, a, 13), e.fillStyle = "#e5dfc2", e.fillText(t, n, i + 10));
	};
	for (let a of ma(i)) {
		if (l.has(u[a.id])) continue;
		let i = (a.x - 80 - t) * r, o = (a.z - n) * r, s = a.radius * r;
		i + s < 0 || i - s > 512 || o + s < 0 || o - s > 512 || (e.fillStyle = a.kind === "farm" ? "#9b8b4c80" : a.kind === "pen" ? "#c5a97780" : a.kind === "trade" ? "#c5825170" : "#a8b99f55", e.fillRect(i - s, o - s, s * 2, s * 2), e.strokeStyle = "#e0c58c", e.lineWidth = 1, e.strokeRect(i - s, o - s, s * 2, s * 2), va(e, i, o, a.kind === "farm" ? "farm" : a.kind === "pen" ? "pen" : "town", "#f1dba0"), f(a.name.split(" · ")[0], i, o + s + 1));
	}
	for (let i of c) {
		let a = (i.x - t) * r, o = (i.z - n) * r;
		a < 0 || o < 0 || a > 512 || o > 512 || (e.fillStyle = i.kind === "town_hall" ? "#ddc16d55" : "#a9bc9660", e.fillRect(a - i.width * r / 2, o - i.depth * r / 2, i.width * r, i.depth * r), va(e, a, o, i.symbol, i.kind === "town_hall" ? "#ffe0a0" : "#d9e4b7"), f(i.name, a, o + 11));
	}
	for (let o of a) {
		if (!o.id.startsWith("town:origin:") || !i(o.x, o.z)) continue;
		let a = Math.round((o.x - t) * r), s = Math.round((o.z - n) * r);
		a < 0 || s < 0 || a > 512 || s > 512 || (e.fillStyle = "#ad6d4e", e.fillRect(a - 3, s - 2, 6, 5), e.fillStyle = "#efd7a8", e.fillRect(a - 2, s + 2, 4, 3));
	}
	e.restore();
}
function ga(e, t, n = []) {
	return _.filter((r) => e.has(r.id) || t.has(r.id) || n.includes(r.code));
}
function _a(e, t, n, r, i) {
	let a = Math.max(64, Math.min(1536, n));
	return {
		span: a,
		center: {
			x: e.x + (r - .5) * (t - a),
			z: e.z + (i - .5) * (t - a)
		}
	};
}
function va(e, t, n, r, i) {
	e.save(), e.translate(Math.round(t), Math.round(n)), e.fillStyle = "#172b27", e.fillRect(-8, -9, 16, 18), e.fillStyle = i;
	let a = (t, n, r = 2, i = 2) => e.fillRect(t, n, r, i);
	if (r === "farm") for (let e = 0; e < 3; e++) {
		a(-5, -4 + e * 4, 10, 1);
		for (let t = 0; t < 3; t++) a(-4 + t * 4, -5 + e * 4, 1, 3);
	}
	else if (r === "pen") a(-5, -3, 10, 6), e.fillStyle = "#172b27", a(-2, -2, 3, 2), a(-3, 3, 1, 2), a(3, 3, 1, 2);
	else if (r === "town" || r === "home") {
		a(-5, -1, 10, 6);
		for (let e = 0; e < 4; e++) a(-e - 1, -5 + e, (e + 1) * 2, 1);
		e.fillStyle = "#172b27", a(-1, 1, 2, 4);
	} else if (r === "hospital") a(-2, -6, 4, 13), a(-6, -2, 12, 4);
	else if (r === "church") for (let e = -6; e <= 6; e++) for (let t = -6; t <= 6; t++) t * t + e * e <= 36 && (t - 3) * (t - 3) + (e + 2) * (e + 2) > 27 && a(t, e, 1, 1);
	else if (r === "barracks") {
		a(-5, -6, 10, 8);
		for (let e = 2; e <= 6; e++) a(e - 7, e, 14 - e * 2, 1);
		e.fillStyle = "#172b27", a(-1, -4, 2, 8), a(-3, -1, 6, 2);
	} else if (r === "mayor") {
		a(-6, -1, 12, 7), a(-4, -4, 8, 2), a(-1, -7, 2, 4), a(1, -7, 4, 2), e.fillStyle = "#172b27";
		for (let e of [
			-4,
			0,
			4
		]) a(e, 1, 1, 3);
	} else if (r === "market") {
		a(-6, -1, 12, 2), a(-5, 1, 10, 5), a(-4, -4, 2, 3), a(2, -4, 2, 3), a(-2, -6, 4, 2), e.fillStyle = "#172b27";
		for (let e of [
			-3,
			0,
			3
		]) a(e, 2, 1, 3);
	} else if (r === "weapons") {
		for (let e = 0; e < 9; e++) a(-4 + e, 4 - e, 2, 2);
		a(-5, 1, 6, 2), a(-4, 3, 2, 4);
	} else if (r === "tools") {
		for (let e = 0; e < 10; e++) a(-5 + e, 5 - e, 2, 2);
		a(-6, -5, 11, 2), a(4, -4, 2, 3);
	} else if (r === "goods") a(-5, -4, 10, 10), e.fillStyle = "#172b27", a(-5, -1, 10, 1), a(-1, -2, 3, 4);
	else if (r === "seeds") a(-1, -1, 2, 8), a(-5, -4, 4, 4), a(1, -6, 5, 4), a(-5, 6, 10, 1);
	else if (r === "restaurant") a(-3, -4, 7, 9), e.fillStyle = "#172b27", a(-1, -2, 3, 5), e.fillStyle = i, a(-6, -5, 1, 12), a(5, -5, 2, 12), a(-7, -5, 4, 3);
	else if (r === "guild") {
		a(-1, -7, 2, 14), a(-7, -1, 14, 2);
		for (let e = 0; e < 4; e++) a(-4 + e, 3 - e, 2, 2), a(e, -e - 2, 2, 2);
	} else if (r === "cave") a(-5, -3, 10, 8), a(-3, -5, 6, 2), e.fillStyle = "#172b27", a(-2, -1, 4, 6);
	else if (r === "waystone" || r === "landmark") for (let e = 0; e < 5; e++) {
		let t = 4 - Math.abs(e - 2);
		a(-t, -4 + e * 2, t * 2, 2);
	}
	else if (r === "well") a(-5, -3, 10, 2), a(-5, 3, 10, 2), a(-5, -1, 2, 4), a(3, -1, 2, 4);
	else if (r === "camp") a(-4, -6, 2, 13), a(-2, -6, 7, 5);
	else if (r === "ruin") a(-5, -5, 3, 10), a(2, -2, 3, 7), a(-5, 4, 10, 2), a(-5, -6, 5, 2);
	else if (r === "player") for (let e = 0; e < 5; e++) a(-5 + e, -4 + e * 2, 10 - e * 2, 2);
	else r === "lead" || r === "!" ? (a(-1, -6, 3, 7), a(-1, 4, 3, 2)) : (a(-1, -6, 2, 12), a(-6, -1, 12, 2), a(-4, -4, 2, 2), a(2, 2, 2, 2), a(2, -4, 2, 2), a(-4, 2, 2, 2));
	e.restore();
}
function ya(e, t) {
	e.save(), e.fillStyle = "#172b27", e.fillRect(10, 9, 33, 50), e.fillStyle = "#efddb0", e.font = "bold 12px sans-serif", e.textAlign = "center", e.fillText("B", 26, 22);
	for (let t = 0; t < 5; t++) e.fillRect(26 - t, 26 + t, 1 + t * 2, 2);
	e.fillRect(25, 32, 2, 18), e.fillStyle = "#8baf9c", e.fillRect(21, 45, 10, 2);
	let n = t >= 768 ? 100 : t >= 384 ? 50 : t >= 192 ? 25 : 10, r = Math.round(n / t * 512);
	e.fillStyle = "#172b27", e.fillRect(12, 480, r + 20, 23), e.strokeStyle = "#efddb0", e.lineWidth = 2, e.beginPath(), e.moveTo(20, 486), e.lineTo(20, 492), e.lineTo(20 + r, 492), e.lineTo(20 + r, 486), e.stroke(), e.fillStyle = "#efddb0", e.textAlign = "left", e.font = "11px sans-serif", e.fillText(String(n), 23, 488), e.restore();
}
// src/openworld/map-raster.ts
function ba(e, t, n, r) {
	let i = /* @__PURE__ */ new Uint8ClampedArray(16384);
	for (let a = 0; a < 4096; a++) {
		if (!(e[a >> 3] & 1 << (a & 7))) continue;
		let o = [
			83,
			123,
			70
		];
		if (r) {
			let e = (t * 64 + a % 64) * 8 + 4, i = (n * 64 + Math.floor(a / 64)) * 8 + 4, s = r.roadHeightAt(e, i), c = r.waterLevelAt(e, i);
			if (s < c) {
				let e = c - s, t = Math.min(1, e / 5);
				o = [
					Math.round(86 - 57 * t),
					Math.round(168 - 74 * t),
					Math.round(177 - 46 * t)
				];
			} else {
				let t = r.biomeAt(e, i, s), n = Ke(r, e, i, s, c), a = {
					coast: [
						191,
						180,
						128
					],
					temperate: [
						105,
						154,
						83
					],
					taiga: [
						157,
						181,
						162
					],
					dry: [
						186,
						160,
						101
					],
					wetland: [
						86,
						125,
						110
					],
					highland: [
						155,
						151,
						144
					]
				}[t.id], l = me[n.family], u = l ? a.map((e, t) => e + (l[t] * (n.tint?.[t] ?? 1) - e) * n.blend) : a, d = r.roadHeightAt(e + 8, i), f = r.roadHeightAt(e, i + 8), p = (d - s + f - s) / 16, m = Math.max(s - d, s - f) >= r.preset.stepHeight * .9 ? .82 : 1, h = (.88 + Math.min(1, Math.max(0, s / 12)) * .22) * (1 - Math.max(-.16, Math.min(.2, p * .35))) * m * (1 - r.vegetationAt(e, i) * .09);
				o = u.map((e) => Math.max(0, Math.min(255, Math.round(e * h))));
			}
		}
		i.set([...o, 255], a * 4);
	}
	return i;
}
// src/openworld/expedition-map.ts
var xa = class {
	session;
	field;
	dialog = document.createElement("dialog");
	button = document.createElement("button");
	canvas = document.createElement("canvas");
	caption = document.createElement("p");
	worker = null;
	repaint = !1;
	tiles = /* @__PURE__ */ new Map();
	mapEpoch = 0;
	worldKey = "";
	refreshTerrain() {
		let e = JSON.stringify([
			this.session.worldGeneration,
			this.session.chapter.damChoice,
			this.field.foundations
		]);
		e !== this.worldKey && (this.worldKey = e, this.mapEpoch++, this.tiles.clear());
	}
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
	villageBuildings = [];
	rememberVillageBuildings() {
		let e = this.session.communityStructures.filter((e) => e.id.startsWith("public:") && Math.hypot(e.x + 80, e.z) < 125);
		e.some((e) => e.kind === "town_hall") && (e.length !== this.villageBuildings.length || e.some((e, t) => {
			let n = this.villageBuildings[t];
			return !n || e.id !== n.id || e.x !== n.x || e.z !== n.z || e.rotation !== n.rotation;
		})) && (this.villageBuildings = e.map(({ id: e, kind: t, x: n, z: r, rotation: i }) => ({
			id: e,
			kind: t,
			x: n,
			z: r,
			rotation: i
		})));
	}
	hunterLead = document.createElement("button");
	summitSights = document.createElement("select");
	landmarkIcons = new Image();
	moonIcons = new Image();
	knownPlaces = document.createElement("select");
	knownSignature = "";
	pinSignature = "";
	showPlaces = !0;
	showLey = !0;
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
				"/openworld/assets/map-worker-Ca7dLASt.js",
				"" + import.meta.url
			), { type: "module" }), this.worker.onmessage = (e) => {
				let t = e.data, n = this.tiles.get(t.key);
				t.epoch === this.mapEpoch && n && n.revision === t.revision && !t.error && (n.canvas.getContext("2d").putImageData(new ImageData(t.rgba, 64, 64), 0, 0), this.open && !this.repaint && (this.repaint = !0, requestAnimationFrame(() => {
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
		for (let [e, t] of [["Địa danh", "showPlaces"], ["Linh Mạch", "showLey"]]) {
			let n = document.createElement("button");
			n.type = "button", n.textContent = e, n.setAttribute("aria-pressed", "true"), n.onclick = () => {
				this[t] = !this[t], n.setAttribute("aria-pressed", String(this[t])), this.draw();
			}, s.append(n);
		}
		this.knownPlaces.setAttribute("aria-label", "Tìm địa danh đã biết"), this.knownPlaces.className = "map-known-places", this.knownPlaces.onchange = () => {
			let e = _.find((e) => e.id === this.knownPlaces.value);
			e && (this.center = {
				x: e.x,
				z: e.z
			}, this.span = 192, this.knownPlaces.value = "", this.draw());
		}, s.append(this.knownPlaces);
		let c = document.createElement("button");
		c.textContent = "Về người chơi", c.onclick = () => {
			this.center = { ...this.position }, this.draw();
		}, s.append(c), this.hunterLead.type = "button", this.hunterLead.textContent = "Dấu vết Khải", this.hunterLead.hidden = !0, this.hunterLead.onclick = () => {
			this.center = { ...Ve }, this.span = 192, this.draw();
		}, s.append(this.hunterLead), this.summitSights.hidden = !0, this.summitSights.setAttribute("aria-label", "Địa danh nhìn thấy từ Vọng Phong"), this.summitSights.add(new Option("Từ đỉnh Vọng Phong", ""));
		for (let e of xr) this.summitSights.add(new Option(d(e).name, e));
		this.summitSights.onchange = () => {
			let e = this.summitSights.value;
			if (!e) return;
			let { x: t, z: n } = d(e);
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
		let f = (e) => {
			let t = this.canvas.getBoundingClientRect(), n = this.center.x + (e.clientX - t.left) / t.width * this.span - this.span / 2, r = this.center.z + (e.clientY - t.top) / t.height * this.span - this.span / 2;
			this.session.exploration.addPin(Math.round(n), Math.round(r)), this.draw();
		};
		this.canvas.addEventListener("pointerup", (e) => {
			u && !u.moved && this.pinMode && f(e), u = null;
		}), this.canvas.addEventListener("pointercancel", () => {
			u = null;
		}), this.canvas.addEventListener("contextmenu", (e) => {
			e.preventDefault(), f(e);
		}), this.canvas.addEventListener("wheel", (e) => {
			e.preventDefault();
			let t = this.canvas.getBoundingClientRect(), n = _a(this.center, this.span, this.span * (e.deltaY > 0 ? 1.25 : .8), (e.clientX - t.left) / t.width, (e.clientY - t.top) / t.height);
			this.span = n.span, this.center = n.center, this.draw();
		}, { passive: !1 }), this.canvas.tabIndex = 0, this.canvas.addEventListener("keydown", (e) => {
			let t = this.span * .2;
			if (e.key === "ArrowLeft") this.center.x -= t;
			else if (e.key === "ArrowRight") this.center.x += t;
			else if (e.key === "ArrowUp") this.center.z -= t;
			else if (e.key === "ArrowDown") this.center.z += t;
			else if (e.key === "Home") this.center = { ...this.position };
			else if ([
				"+",
				"=",
				"-"
			].includes(e.key)) this.span = _a(this.center, this.span, this.span * (e.key === "-" ? 1.25 : .8), .5, .5).span;
			else return;
			e.preventDefault(), this.draw();
		}), this.canvas.width = this.canvas.height = 512, this.canvas.setAttribute("role", "img"), this.canvas.setAttribute("aria-label", "Bản đồ hướng Bắc ở trên; vùng chưa khám phá được che tối");
		let p = document.createElement("p");
		p.textContent = "Bắc ↑ · Xanh lục: rừng · Vàng nâu: đường/đất khô · Xám: núi/di tích · Tím: đầm · Trắng: thông tuyết · Nước tối dần theo độ sâu · Biểu tượng riêng cho địa danh và công trình làng: thị chính, chợ, thuốc, vũ khí, dụng cụ, hạt giống, nhà thờ và Hội thám hiểm";
		let m = document.createElement("p");
		m.textContent = "Kéo hoặc phím mũi tên để di chuyển · Cuộn để phóng/thu tại con trỏ · Home về người chơi · Chuột phải hoặc nút Ghim để đánh dấu vùng đã biết. Bấm ghim bên dưới để xóa. Thế giới tạm dừng khi xem.", this.dialog.append(i, s, this.canvas, this.caption, this.pinList, p, m), document.body.append(this.dialog), this.dialog.addEventListener("cancel", (e) => {
			e.preventDefault(), e.stopPropagation(), this.close();
		}), this.dialog.addEventListener("close", r);
	}
	show(e) {
		this.refreshTerrain();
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
		this.rememberVillageBuildings(), this.refreshTerrain();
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
		let a = ba(n.bits, e, t);
		if (i.canvas.getContext("2d").putImageData(new ImageData(a, 64, 64), 0, 0), this.worker) this.worker.postMessage({
			key: r,
			revision: n.revision,
			rx: e,
			rz: t,
			mask: n.bits.slice(),
			preset: this.field.preset,
			seed: this.field.seed,
			foundations: this.field.foundations,
			epoch: this.mapEpoch,
			damChoice: this.session.chapter.damChoice,
			generation: this.session.worldGeneration
		});
		else {
			let a = n.revision;
			setTimeout(() => {
				this.tiles.get(r) === i && i.revision === a && (i.canvas.getContext("2d").putImageData(new ImageData(ba(n.bits, e, t, this.field), 64, 64), 0, 0), this.open && this.draw());
			}, 0);
		}
		return i.canvas;
	}
	draw() {
		this.rememberVillageBuildings();
		let e = performance.now(), t = this.canvas.getContext("2d"), n = this.center.x - this.span / 2, r = this.center.z - this.span / 2, i = 512 / this.span;
		t.imageSmoothingEnabled = !1, t.fillStyle = "#111f20", t.fillRect(0, 0, 512, 512);
		for (let e = Math.floor(r / 512); e <= Math.floor((r + this.span) / 512); e++) for (let a = Math.floor(n / 512); a <= Math.floor((n + this.span) / 512); a++) {
			let o = this.tile(a, e);
			o && t.drawImage(o, (a * 512 - n) * i, (e * 512 - r) * i, 512 * i, 512 * i);
		}
		if (this.showPlaces && ha(t, n, r, i, (e, t) => this.session.exploration.seen(e, t), this.session.realm.houses.values(), this.villageBuildings), this.showLey && this.session.story.hasEmber) {
			t.strokeStyle = "#9ff3ec99", t.lineWidth = 1.5, t.beginPath();
			for (let e = 1; e < ne.length; e++) {
				let a = d(ne[e - 1]), o = d(ne[e]), s = Math.ceil(Math.hypot(o.x - a.x, o.z - a.z) / 8);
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
			l < 8 || u < 8 || l > 504 || u > 504 || va(t, l, u, o, s);
		}, o = (e, o = !1) => {
			if (!o && !this.session.exploration.seen(e.x, e.z)) return;
			let s = Math.round((e.x - n) * i), c = Math.round((e.z - r) * i);
			if (s < 12 || c < 12 || s > 500 || c > 500) return;
			let l = Number(e.code.slice(1, 3)) - 1;
			this.landmarkIcons.complete && this.landmarkIcons.naturalWidth > 0 ? (t.save(), this.session.story.discovered.has(e.id) || (t.filter = "grayscale(1)"), t.drawImage(this.landmarkIcons, l * 16, 0, 16, 16, s - 12, c - 12, 24, 24), t.restore()) : a(e.x, e.z, "landmark", "#eacb78", o);
		};
		for (let e of this.session.exploration.poi.values()) e.kind === "landmark" && _.some((t) => t.id === e.id) || a(e.x, e.z, e.kind, e.kind === "cave" ? "#c6adee" : "#eacb78");
		for (let e of _) this.showPlaces && (this.session.story.discovered.has(e.id) || this.session.story.hints.has(e.id)) && o(e, this.session.story.hints.has(e.id));
		for (let e of this.session.exploration.pins) a(e.x, e.z, "pin", "#fff1b0");
		for (let e of this.session.realm.houses.values()) e.owned && a(e.x, e.z, "home", "#f3c66b");
		if (this.hunterLead.hidden = !this.trackingHunter, this.trackingHunter && a(Ve.x, Ve.z, "!", "#ffcc87", !0), this.summitSights.hidden = !this.session.chapter.summitSurveyed, this.session.chapter.summitSurveyed) for (let e of this.showPlaces ? xr : []) o(d(e), !0);
		if (this.showPlaces && o(d("L01")), this.session.house && a(this.session.house.x, this.session.house.z, "home", "#f3c66b"), a(this.position.x, this.position.z, "player", "#ff8571"), this.reveal) {
			let e = (performance.now() - this.reveal.start) / 1e3;
			e >= 1 ? this.reveal = null : (t.strokeStyle = "rgba(127,212,255," + (1 - e) + ")", t.lineWidth = 2, t.beginPath(), t.arc((this.reveal.x - n) * i, (this.reveal.z - r) * i, Math.max(1, e * 60 * i), 0, Math.PI * 2), t.stroke());
		}
		ya(t, this.span);
		let s = ga(this.session.story.discovered, this.session.story.hints, this.session.chapter.summitSurveyed ? xr : []), c = s.map((e) => e.id).join("|");
		if (c !== this.knownSignature || !this.knownPlaces.options.length) {
			this.knownSignature = c, this.knownPlaces.replaceChildren(new Option("Tìm địa danh đã biết", ""));
			for (let e of s) this.knownPlaces.add(new Option(e.code + " · " + e.name, e.id));
		}
		let l = ri(this.session.survival.day);
		this.moonIcons.complete && this.moonIcons.naturalWidth > 0 && (t.fillStyle = "#15211f", t.fillRect(472, 4, 36, 36), t.drawImage(this.moonIcons, l * 24, 0, 24, 24, 478, 10, 24, 24)), this.caption.textContent = yt[l] + " · " + Math.round(this.position.x) + ", " + Math.round(this.position.z) + " · Khung " + Math.round(this.span) + " × " + Math.round(this.span) + " · " + this.session.exploration.cells.size + " ô đã khám phá", this.caption.dataset.renderMs = (performance.now() - e).toFixed(2), new URLSearchParams(location.search).get("debug") === "1" && (this.caption.textContent += " · Vẽ " + this.caption.dataset.renderMs + " ms");
		let u = JSON.stringify(this.session.exploration.pins);
		if (u !== this.pinSignature) {
			this.pinSignature = u, this.pinList.replaceChildren();
			for (let e of this.session.exploration.pins) {
				let t = document.createElement("button");
				t.textContent = "★ " + e.label + " (" + e.x + ", " + e.z + ") ×", t.onclick = () => {
					this.session.exploration.removePin(e.id), this.draw();
				}, this.pinList.append(t);
			}
		}
	}
	dispose() {
		cancelAnimationFrame(this.revealFrame), this.landmarkIcons.onload = this.moonIcons.onload = null, this.worker?.terminate(), this.worker = null, this.tiles.clear(), this.dialog.remove(), this.button.remove();
	}
}, Sa = {
	maxHp: "Máu tối đa",
	attack: "Công",
	defense: "Giáp",
	moveFactor: "Tốc độ",
	warmth: "Độ ấm",
	bagSlots: "Sức chứa"
}, Ca = (e, t) => e === "moveFactor" ? Math.round(t * 100) + "%" : e === "warmth" ? (Math.round(t * 10 + 2 ** -52) / 10).toFixed(1) : Math.round(t) + (e === "bagSlots" ? " ô" : ""), wa = class {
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
		for (let e of Jr) {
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
			this.direction = (this.direction + 1) % 4, this.paint();
		}, r.append(c, this.progress), this.details.className = "character-stat-column", this.details.innerHTML = "<h3>Chỉ số nhân vật</h3>";
		let l = document.createElement("table");
		l.className = "character-stat-table", l.innerHTML = "<thead><tr><th>Chỉ số</th><th>Hiện tại</th><th>Nếu mặc / tháo</th><th>Δ</th></tr></thead>", l.append(this.statTable), this.effects.className = "character-effects", this.effects.setAttribute("aria-label", "Hiệu ứng đang có"), this.tooltip.className = "gear-compare-note", this.tooltip.setAttribute("role", "status"), this.tooltip.hidden = !0, this.details.append(l, this.tooltip, this.effects), this.bag.className = "character-bag-column", this.bag.innerHTML = "<h3>Túi đồ</h3><p class=\"sheet-bag-help\">Rê chuột hoặc Tab để so sánh. Bấm / Enter / Shift+bấm để mặc hoặc tháo. Phím Q đổi vũ khí và công cụ.</p>", this.root.append(r, this.details, this.bag);
	}
	preview(e) {
		this.comparison = e;
		let t = this.session.survival.gear.find((t) => t.uid === e);
		this.tooltip.hidden = !t, t && (this.tooltip.textContent = P[t.id].name + " · " + lt[rn(t.id)] + " · Bền " + t.durability + "/" + P[t.id].durability + (t.durability <= 0 ? " · ĐÃ HƯ" : "")), this.stats();
	}
	update() {
		let e = this.session.survival;
		for (let [t, n] of this.slots) {
			let r = e.equipment[t], i = sn(t);
			n.replaceChildren();
			let a = document.createElement("small");
			if (a.textContent = lt[t] + (e.progress.level < i ? " · " + i : ""), n.append(a), n.classList.toggle("empty", !r), n.classList.toggle("broken", !!r && r.durability <= 0), r) {
				let e = document.createElement("img");
				e.src = gr(r.id === "bark_vest" ? "bark_coat" : r.id), e.alt = P[r.id].name, n.append(e), n.title = e.alt + " · Bấm để tháo";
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
				}[t], n.append(r), n.title = lt[t] + (e.progress.level < i ? " · Mở cấp " + i : " · Chưa trang bị");
			}
			n.setAttribute("aria-label", lt[t] + ": " + (r ? P[r.id].name : "trống") + (e.progress.level < i ? " · Khóa cấp " + i : ""));
		}
		this.progress.replaceChildren();
		let t = e.progress, n = document.createElement("h3");
		n.textContent = "Cấp " + t.level;
		let r = document.createElement("progress");
		r.max = ht(t.level), r.value = t.xp, r.setAttribute("aria-label", "Kinh nghiệm");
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
		for (let [e, r] of Object.entries(Sa)) {
			let i = e, a = n?.find((e) => e.key === i), o = document.createElement("tr");
			for (let e of [
				r,
				Ca(i, t[i]),
				a ? Ca(i, a.after) : "—"
			]) {
				let t = document.createElement("td");
				t.textContent = e, o.append(t);
			}
			let s = document.createElement("td");
			s.className = a && a.delta ? "stat-delta " + (a.delta > 0 ? "positive" : "negative") : "", s.textContent = a?.delta ? (a.delta > 0 ? "+" : "−") + Ca(i, Math.abs(a.delta)) : "—", o.append(s), this.statTable.append(o);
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
		let t = Object.fromEntries(this.session.survival.armorItems.map((e) => [rn(e.id), e.id])), n = cr(this.session.avatar, t, this.direction, 0, "walk");
		e.drawImage(n.map.image, 0, 0, 320, 320);
	}
}, Ta = (e) => {
	let t = document.createElement("img");
	return t.src = e, t.alt = "", t.draggable = !1, t;
};
function Ea(e) {
	let t = {
		water: "glass_bottle",
		bark_vest: "bark_coat"
	}[e] ?? e;
	return gr(t);
}
var Da = class {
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
		r.dataset.tab = "character", r.textContent = "Nhân vật", this.root.querySelector(".bag-tabs").prepend(r), this.sheet = new wa(e, (e) => t.use("gear:" + e), () => {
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
			n.textContent = "Tiếp 1 " + N[e] + " vào lò", n.onclick = () => t.fuel(e), this.root.querySelector(".bag-actions").appendChild(n);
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
		return Object.hasOwn(N, e) || this.session.survival.gear.some((t) => `gear:${t.uid}` === e);
	}
	describe(e) {
		let t = this.session.survival.gear.find((t) => `gear:${t.uid}` === e);
		if (t) {
			let e = P[t.id];
			return {
				id: t.id,
				name: e.name,
				count: 1,
				note: `${rn(t.id) === "tool" ? "Công cụ khai thác · không cộng công chiến đấu" : "Công " + e.attack} · Giáp ${e.defense} · Độ bền ${t.durability}/${e.durability}${t.durability <= 0 ? " · ĐÃ HƯ" : ""}` + (t.id.startsWith("fishing_rod") ? " · Dùng mồi ấu trùng gỗ hoặc hạt cỏ. Đứng ở bờ, bấm gần cá, chờ phao chìm rồi R để kéo. WASD để di chuyển." : ""),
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
		let n = _r[e];
		return {
			id: e,
			name: N[e] ?? "Ô trống",
			count: this.session.activeHomestead.stock(this.session.supplies)[e] ?? 0,
			note: [
				Br(e),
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
		i.type = "button", i.className = `item-slot${r.broken ? " broken" : ""}`, i.title = `${r.name}\n${r.note}`, i.classList.toggle("rare", (_r[r.id]?.rarity ?? "").includes("Hiếm")), i.classList.toggle("equipped", this.session.survival.isEquipped(e.slice(5))), i.setAttribute("aria-label", `${r.name}, ${r.count}, ${r.note}`), i.draggable = !0, i.appendChild(Ta(Ea(r.id)));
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
			e.className = "item-durability", e.min = 0, e.max = P[o.id].durability, e.value = o.durability, e.title = r.note, i.appendChild(e);
		}
		let s = document.createElement("small");
		return s.textContent = r.name, i.appendChild(s), i.addEventListener("dragstart", (t) => {
			t.dataTransfer?.setData("text/plain", e), t.dataTransfer && (t.dataTransfer.effectAllowed = "copy");
		}), i.addEventListener("click", () => {
			this.selectedRef = e, this.root.querySelector("#consume-item").disabled = !e.startsWith("furn_") && !Rn(e) && !Vn(e) && ![
				"compost",
				"rich_compost",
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
				...Object.keys(N).filter((e) => e.startsWith("seal_"))
			].includes(e) || r.count <= 0, this.root.querySelector("#discard-item").disabled = !1, document.getElementById("item-name").textContent = r.name, document.getElementById("item-description").textContent = r.note, e.startsWith("gear:") && (this.actions.use(e), this.signature = "", this.render());
		}), i;
	}
	recipe(e, t, n, r, i, a, o = 1) {
		let s = this.session.chapter.recipeAllowed(t);
		if (!s) {
			if (this.tab === "craft" && this.onlyAvailable) return;
			r = "Chưa học công thức · " + r;
		}
		t === "plan_rune_bench" && (r = "Mộc Linh trao sau Tiếng Chuông; không tự chế bản vẽ."), this.tab === "craft" && (n = this.session.recipeCost(t, Object.hasOwn(P, t) ? "gear" : "process", this.actions.craftStock()));
		let c = zr[t]?.requires ?? [], l = s && c.every((e) => this.actions.station(e)) && (!a || this.actions.station(a)) && Object.entries(n).every(([e, t]) => (this.actions.craftStock()[e] ?? 0) >= t);
		if (this.tab === "craft" && this.onlyAvailable && !l) return;
		let u = zr[t];
		if (this.tab === "craft" && this.craftFilter !== "all" && u?.kind !== this.craftFilter) return;
		let d = document.createElement("button");
		d.type = "button", d.className = "recipe-card", d.classList.toggle("recipe-locked", !l), d.appendChild(Ta(Ea(t)));
		let f = document.createElement("strong");
		f.textContent = e, d.appendChild(f);
		let p = document.createElement("span");
		p.textContent = Cn(n), d.appendChild(p);
		let m = document.createElement("small");
		m.textContent = r + (c.length ? " + " + c.map((e) => jr[e] ?? e).join(", ") : "") + " · " + (zr[t]?.seconds ?? 15) + " giây", d.appendChild(m), d.addEventListener("click", () => this.showRecipe(e, t, n, r, i, a, o)), this.recipes.appendChild(d);
	}
	showRecipe(e, t, n, r, i, a, o = 1) {
		this.tab === "craft" && (n = this.session.recipeCost(t, Object.hasOwn(P, t) ? "gear" : "process")), this.preview.replaceChildren();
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
			n.className = "craft-input", n.appendChild(Ta(Ea(e)));
			let r = document.createElement("span");
			r.textContent = (e === "stream_water" ? "Nước tại bể / nguyên liệu" : N[e]) + ": " + u[e] + "/" + t, u[e] < t && (d = !1, n.classList.add("missing")), n.appendChild(r), l.appendChild(n);
		}
		let f = document.createElement("span");
		f.className = "craft-arrow", f.textContent = "→", l.appendChild(f);
		let p = document.createElement("div");
		p.className = "craft-output", p.appendChild(Ta(Ea(t)));
		let m = document.createElement("strong");
		m.textContent = o + " × " + (N[t] ?? e), p.appendChild(m), l.appendChild(p);
		let h = document.createElement("button");
		h.type = "button", h.className = "craft-confirm";
		let g = (!a || this.actions.station(a)) && (zr[t]?.requires ?? []).every((e) => this.actions.station(e)), _ = this.tab === "build" && !this.session.indoors;
		h.disabled = !_ && !d || !g || r === "Đã học", l.classList.toggle("ready", d && g), h.textContent = g ? _ ? "Đặt móng · góp vật liệu sau" : d ? this.tab === "build" ? "Chọn vị trí xây" : "Ghép / chế tạo" : "Chưa đủ nguyên liệu" : "Đến gần đúng trạm", h.addEventListener("click", () => {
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
				r.appendChild(Ta(Ea(e.id))), r.title = `${n + 1} · ${e.name}\n${e.note}`, r.setAttribute("aria-label", `${n + 1} · ${e.name}`);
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
		}[this.tab], this.root.querySelector("#consume-item").disabled = !this.selectedRef || !this.selectedRef.startsWith("furn_") && !Rn(this.selectedRef) && !Vn(this.selectedRef) && ![
			"compost",
			"rich_compost",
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
			...Object.keys(N).filter((e) => e.startsWith("seal_"))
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
			let r = e.survival.armorItems.find((e) => P[e.id].slot === t), i = document.createElement("button");
			i.type = "button", i.className = "equipment-slot", i.textContent = n, r ? (i.appendChild(Ta(Ea(r.id))), i.title = P[r.id].name, i.addEventListener("click", () => {
				this.actions.use("gear:" + r.uid), this.signature = "", this.render();
			})) : i.setAttribute("aria-label", n + " chưa trang bị"), c.appendChild(i);
		}
		this.grid.replaceChildren();
		for (let t of e.survival.gear) this.grid.appendChild(this.slot(`gear:${t.uid}`));
		for (let [n, r] of Object.entries(t)) if (r > 0) {
			if (e.debugInventory) this.grid.appendChild(this.slot(n));
			else for (let e = r; e > 0; e -= Mr(n)) this.grid.appendChild(this.slot(n, Math.min(e, Mr(n))));
		}
		let l = this.root.querySelector(".chapter-pouch");
		l || (l = document.createElement("section"), l.className = "chapter-pouch", this.root.querySelector(".bag-layout").after(l)), l.hidden = this.tab !== "bag", l.replaceChildren();
		let u = document.createElement("h3");
		u.textContent = "Vật phẩm truyện · giữ lại khi gục ngã", l.append(u);
		for (let t of at(e)) {
			let e = document.createElement("span");
			e.className = "chapter-pouch-item", e.append(Ta(gr(t.id)), document.createTextNode(t.name + (t.count > 1 ? " ×" + t.count : ""))), l.append(e);
		}
		for (this.root.querySelector("#bag-capacity").textContent = e.debugInventory ? "Chế độ thử · túi không giới hạn" : e.inventorySlotsUsed() + " / " + e.survival.bagCapacity + " ô · vật phẩm xếp chồng theo loại"; this.grid.children.length < Math.ceil(Math.max(32, this.grid.children.length) / 8) * 8;) {
			let e = document.createElement("span");
			e.className = "item-slot empty-slot", e.setAttribute("aria-hidden", "true"), this.grid.appendChild(e);
		}
		if (this.recipes.replaceChildren(), this.root.querySelector(".recipe-filters").toggleAttribute("hidden", this.tab !== "craft"), this.root.querySelector("#craft-queue").textContent = e.craftJobs.length ? "Đang chế: " + e.craftJobs.map((t) => (zr[t.id]?.name ?? t.id) + " · " + Math.ceil(t.remaining) + "s" + (e.craftBlocked(t) ? " · Hết nhiên liệu" : e.craftRate(t) < 1 ? " · Mưa: nấu chậm 50%" : "")).join(" | ") : "Chưa có món đang chế", this.tab === "craft") {
			for (let [e, t] of Object.entries(P)) {
				if (e === "bark_vest") continue;
				let n = t.station === !0 ? "workbench" : String(t.station);
				this.recipe(t.name, e, t.cost, "Cần " + (jr[n] ?? n), () => this.actions.craft(e, "gear"), n, zr[e]?.count ?? 1);
			}
			for (let [t, n] of Object.entries(bn)) this.recipe(n.name, t, e.recipeCost(t, "process", this.actions.craftStock()), `Cần ${jr[n.station]}`, () => this.actions.craft(t, "process"), n.station, Object.values(n.output)[0]);
			if (!this.recipes.children.length) {
				let e = document.createElement("p");
				if (e.className = "craft-empty", e.textContent = this.actions.station("workbench") ? "Chưa đủ vật liệu cho công thức. Bỏ lọc “Chế được bây giờ” để xem nguyên liệu cần tìm." : "Chưa có trạm chế tạo gần bạn. Bắt đầu bằng bàn thao tác: 6 gỗ + 2 đá; đặt tại đất trống. Đến gần bàn rồi quay lại đây.", this.recipes.append(e), !this.actions.station("workbench")) {
					let e = document.createElement("button");
					e.textContent = "Xây bàn thao tác đầu tiên", e.onclick = () => this.actions.build("workbench"), this.recipes.append(e);
				}
			}
		} else if (this.tab === "plans") for (let [t, n] of Object.entries(Dr)) this.recipe(n.name, "plan_" + t, n.cost, e.activeHomestead.blueprints.has(t) ? "Đã học" : `Cần ${{
			workbench: "bàn thao tác",
			campfire: "lửa trại",
			forge: "lò rèn"
		}[n.station]}`, () => this.actions.craft(t, "blueprint"), n.station);
		else if (this.tab === "build") for (let [e, n] of Object.entries(tt)) this.recipe(n.name, e === "house" ? "house_hut" : "furn_" + e, e !== "house" && (t["furn_" + e] ?? 0) > 0 ? { ["furn_" + e]: 1 } : n.cost, e === "house" ? "Cần bản vẽ chòi lá" : ["bed", "chest"].includes(e) ? "Đặt trong nhà" : "Có thể đặt trong/ngoài nhà", () => this.actions.build(e));
		document.getElementById("room-details").textContent = e.house || e.realm.active ? `${e.activeHomestead.layout.name} · Cấp ${e.activeHomestead.tier} · Nội thất ${e.activeHomestead.layout.width} × ${e.activeHomestead.layout.depth}${e.activeHomestead.tier === 4 ? " · Bấm tương tác gần bậc thang để đổi tầng." : ""}` : "Chưa có nhà. Bắt đầu bằng bàn thao tác, lửa trại và bản vẽ chòi lá.";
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
}, Oa = class {
	root = new n();
	views = /* @__PURE__ */ new Map();
	textures = /* @__PURE__ */ new Map();
	iconGeometry = new T(.95, .95);
	ringGeometry = new he(.27, .32, 20);
	ringMaterial = new j({
		color: "#ecd58b",
		transparent: !0,
		opacity: .65,
		depthWrite: !1,
		side: 2
	});
	rings = null;
	ringTransform = new He().makeRotationX(-Math.PI / 2);
	syncRings(e) {
		if (e.length && (!this.rings || this.rings.instanceMatrix.count < e.length)) {
			this.rings?.removeFromParent(), this.rings?.dispose();
			let t = O.ceilPowerOfTwo(Math.max(8, e.length));
			this.rings = new g(this.ringGeometry, this.ringMaterial, t), this.rings.count = 0, this.rings.instanceMatrix.setUsage(ke), this.rings.frustumCulled = !1, this.root.add(this.rings);
		}
		if (!this.rings) return;
		let t = this.rings.count, n = this.rings.instanceMatrix, r = !1;
		this.rings.count = e.length, this.rings.visible = e.length > 0;
		for (let [i, a] of e.entries()) {
			let e = i * 16 + 12;
			i < t && n.array[e] === Math.fround(a.x) && n.array[e + 1] === Math.fround(a.y + .04) && n.array[e + 2] === Math.fround(a.z) || (this.ringTransform.setPosition(a.x, a.y + .04, a.z), this.rings.setMatrixAt(i, this.ringTransform), r = !0);
		}
		r && (n.needsUpdate = !0);
	}
	iconMaterials = /* @__PURE__ */ new Map();
	cameraRotation = new Oe();
	pickupTarget = new S();
	loader = new v();
	elapsed = 0;
	collected = [];
	space = "outside";
	collect(e) {
		let t = this.views.get(e);
		if (!t) return;
		let n = new k(this.iconGeometry, t.sprite.material);
		n.layers.set(1), n.position.copy(t.root.position).add(t.sprite.position), this.collected.push({
			mesh: n,
			start: n.position.clone(),
			elapsed: 0
		}), this.root.add(n);
	}
	constructor() {
		this.root.name = "ground-items";
	}
	releaseMask(e) {
		e?.traverse((e) => {
			e instanceof k && (e.geometry.dispose(), e.material.dispose());
		});
	}
	update(e, t, r, i, a) {
		if (r.getWorldQuaternion(this.cameraRotation), this.pickupTarget.set(a.x, (a.y ?? 0) + .8, a.z), this.elapsed += i, this.space !== t) {
			for (let e of this.collected) e.mesh.removeFromParent();
			this.collected = [], this.space = t;
		}
		for (let e of [...this.collected]) {
			e.elapsed += i;
			let t = Math.min(1, e.elapsed / .24), n = t * t * (3 - 2 * t);
			e.mesh.position.copy(e.start).lerp(this.pickupTarget, n), e.mesh.position.y += Math.sin(t * Math.PI) * .5, e.mesh.scale.setScalar(1 - t * .8), e.mesh.quaternion.copy(this.cameraRotation), t >= 1 && (e.mesh.removeFromParent(), this.collected.splice(this.collected.indexOf(e), 1));
		}
		let o = e.filter((e) => e.space === t && Math.hypot(e.x - a.x, e.z - a.z) < 60);
		this.syncRings(o);
		let s = new Set(o.map((e) => e.id));
		for (let [e, t] of this.views) s.has(e) || (this.releaseMask(t.mask), this.root.remove(t.root), this.views.delete(e));
		for (let e of o) {
			let r = this.views.get(e.id);
			if (!r) {
				let t = e.quest ?? (e.gear ? e.gear.id : e.resource), i = e.quest === "item_white_mask" ? "/openworld-art/v39/mask-heartbeat.png" : Ea(t), a = this.textures.get(i);
				a || (a = this.loader.load(i), a.colorSpace = E, a.magFilter = A, e.quest === "item_white_mask" && (a.repeat.x = 1 / 8, a.minFilter = A, a.generateMipmaps = !1), this.textures.set(i, a));
				let o = new n();
				o.userData.born = this.elapsed;
				let s = this.iconMaterials.get(i);
				s || (s = new j({
					map: a,
					transparent: !0,
					alphaTest: .25,
					depthWrite: !1,
					side: 2
				}), this.iconMaterials.set(i, s));
				let c = new k(this.iconGeometry, s);
				c.layers.set(1), o.add(c);
				let l = e.quest === "item_white_mask" ? $t() : void 0;
				l && (o.add(l), c.visible = !1), this.root.add(o), r = {
					root: o,
					sprite: c,
					mask: l
				}, this.views.set(e.id, r);
			}
			if (e.quest === "item_white_mask") {
				let e = r.sprite.material.map;
				e.offset.x = Math.floor(this.elapsed / 1.2 * 8) % 8 / 8;
			}
			r.root.visible = e.space === t, r.root.position.set(e.x, e.y, e.z);
			let i = Number(e.id.slice(5)) * 1.31, a = this.elapsed - r.root.userData.born;
			if (r.sprite.position.y = .35 + (a < .45 ? Math.sin(a / .45 * Math.PI) * .7 : Math.sin(this.elapsed * 2.5 + i) * .06), e.floatRemaining && (r.sprite.position.y = .35 + 1.8 * Math.sin(Math.PI * e.floatRemaining / 2)), r.sprite.quaternion.copy(this.cameraRotation), r.mask) {
				r.mask.position.y = Math.max(.03, r.sprite.position.y - .3), r.mask.userData.whiteMaskTime.value = this.elapsed;
				for (let e of r.mask.children) {
					let t = e.userData.whiteMaskMote;
					if (t === void 0) continue;
					let n = (this.elapsed * .45 + t / 3) % 1, r = t * Math.PI * 2 / 3 + n;
					e.position.set(Math.cos(r) * .4, Math.sin(r) * .43, .16 + n * .45), e.material.opacity = .6 * (1 - n);
				}
			}
		}
	}
	dispose() {
		this.rings?.dispose(), this.rings = null, this.iconGeometry.dispose(), this.ringGeometry.dispose(), this.ringMaterial.dispose();
		for (let e of this.iconMaterials.values()) e.dispose();
		for (let e of this.textures.values()) e.dispose();
		this.iconMaterials.clear(), this.textures.clear();
		for (let e of this.views.values()) this.releaseMask(e.mask);
		this.views.clear(), this.collected = [], this.root.clear();
	}
}, I = (e) => document.getElementById(e), L = (e, t) => {
	let n = I(e);
	n && n.textContent !== t && (n.textContent = t);
}, ka = class {
	session;
	field;
	context;
	root = new n();
	paused = !0;
	saveConflict = !1;
	villageSpawnChecked = !1;
	impactClock = new da();
	pushOffsets = /* @__PURE__ */ new Map();
	simulationDelta(e) {
		return this.impactClock.step(e, this.paused || this.saveConflict);
	}
	arranging = !1;
	selectedFurniture = null;
	furnitureSpace = "";
	constructionView = new mn();
	building = !1;
	buildKind = "house";
	buildRotation = 0;
	panelOpen = !1;
	gearSignature = "";
	lamps = new Qr();
	fenceSignature = "";
	structureViews = /* @__PURE__ */ new Map();
	stationArtTime = 0;
	interior;
	realmWorld;
	realmPanel;
	projectileView = new oa();
	sites;
	cave;
	ranchView = new Nr();
	wildlifeView = new Nr();
	caveFaunaView = new Nr();
	caveHazards = new ea();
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
	magicView = new Hi();
	chapterCave;
	encounterView = new Ki();
	storyUI;
	storyWorld;
	chapterUI;
	spellHeld = 0;
	spellTimer;
	spellTarget = null;
	groundView = new Oa();
	townHud;
	houseTier = 0;
	houseRenderKey = "";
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
	get mapReviewStats() {
		return this.storyWorld.reviewStats;
	}
	reviewMapAt(e) {
		return di(new URLSearchParams(location.search)) ? (this.cave.active && this.cave.forceExit(this.context.player(), this.field), this.session.realm.leave(), this.session.homestead.leave(), this.session.story.dream.active && (this.session.chapter.leaveDream(!1), this.session.chapter.relocate = null), this.session.caveActive = !1, this.context.player().placeAt(e.x, e.z, this.field), this.session.position = [e.x, e.z], this.session.hp = this.session.survival.maxHp, this.destination = null, this.deathShown = !1, this.started = !0, this.paused = !1, I("adventure-menu").hidden = !0, !0) : !1;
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
	fishingView = new ta();
	farmView = new Tn();
	farming = !1;
	planting;
	route = [];
	routeKey = "";
	jumpWait = 0;
	playerNavigation = new Wr();
	destination = null;
	travelTime = 0;
	summitBeat = -1;
	compassTime = 0;
	compassBearing = new S();
	compassCamera = new Oe();
	compass = document.createElement("div");
	compassNeedle = document.createElement("img");
	compassText = document.createElement("span");
	rotWhisperDelay = 0;
	gardenAudible = !1;
	wellAudible = !1;
	audio = new sa();
	waterWarning = 0;
	caveSwing = null;
	nodeViews = /* @__PURE__ */ new Map();
	mobViews = /* @__PURE__ */ new Map();
	houseView = null;
	homeMarker;
	buttons = new AbortController();
	world;
	spawnCamera = null;
	spawnProjection = new S();
	reflectionRequested = !1;
	constructor(e, t, r) {
		this.session = e, this.field = t, this.context = r;
		let i = { checked: M.sound }, a = nr(() => {
			i.checked = M.sound, this.audio.setVolume(M.volume), this.audio.music = M.music, this.started && this.audio.setEnabled(M.sound).catch(() => {});
		});
		document.querySelector("#adventure-menu .menu-card").append(a), this.audio.setVolume(M.volume), this.audio.music = M.music, this.root.add(this.lamps.root), this.landmarks = new $i(t), this.root.add(this.landmarks.root), this.beesView = new ca(e, t), this.root.add(this.beesView.root), this.storyWorld = new on(t, e), this.root.add(this.storyWorld.root, this.encounterView.root, this.magicView.root), this.sites = new la(t, e), this.root.add(this.sites.root, this.farmView.root, this.fishingView.root, this.constructionView.root), this.cave = new ua(t), this.root.add(this.ranchView.root, this.wildlifeView.root, this.projectileView.root, this.caveFaunaView.root, this.caveHazards.root), this.memory = new zi(t, e), this.root.add(this.memory.root), this.interior = new sr(t.preset, e.homestead), this.interior.sync(), this.realmWorld = new Fn(t, e, () => r.colliders()), this.root.add(this.realmWorld.root), this.realmPanel = new aa(e, r.save, () => {
			this.paused = !1;
		}, r.toast, () => {
			let e = r.player().root.position;
			return this.realmWorld.npcs.filter((t) => Math.hypot(t.x - e.x, t.z - e.z) < 8);
		}, () => ({
			...this.world,
			heightAt: (e, n) => t.heightAt(e, n),
			blocked: (e, t, n) => r.nearbyColliders(e, t, n).some((r) => Math.hypot(e - r.x, t - r.z) < n + r.radius)
		}), (e, t) => {
			let n = r.player();
			n.isActing || n.beginAction(new S(t.x, t.y, t.z), e);
		}, (e, t) => this.startRealmWork(e, t)), this.townHud = new Fi(e, (t) => {
			!this.started || this.paused || e.dead || (this.paused = !0, this.destination = null, this.building = !1, this.realmPanel.show(null, t));
		});
		let o = document.createElement("button");
		o.id = "realm-toggle", o.textContent = "♜ Lãnh địa · T", o.onclick = () => this.toggleRealm(), document.body.appendChild(o), window.addEventListener("keydown", (e) => {
			e.code !== "KeyT" || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || (this.landmarks.nearby(r.player().root.position)?.kind === "waystone" && !this.paused ? (this.travelHeld = !0, e.preventDefault()) : this.toggleRealm());
		}, { signal: this.buttons.signal });
		let s = /* @__PURE__ */ new Map(), c = (n, r) => {
			let i = Math.floor(n / 128) + ":" + Math.floor(r / 128), a = s.get(i);
			return a || (a = t.towns.around(n, r).filter((e) => t.townEligible(e)), s.size >= 256 && s.delete(s.keys().next().value), s.set(i, a)), !a.some((e) => Math.hypot(n - e.x, r - e.z) < e.radius + 3) && ![...e.realm.houses.values()].some((e) => Math.hypot(n - e.x, r - e.z) < 5 * At[e.home.tier].scale) && !e.structures.some((e) => Math.hypot(n - e.x, r - e.z) < 2.5);
		};
		t.waterLevelModifier = (t, n, r) => le(t, n, r, e.chapter.damChoice, e.worldGeneration);
		let l = (e, n) => t.groundHeightAt(e, n);
		t.platformHeightAt = (n, r, i) => e.bridgeHeightAt(n, r, i) ?? this.realmWorld.dockHeight(n, r, i) ?? e.chapter.platformAt(n, r, i, t.preset.waterLevel, l), this.world = {
			spawnAllowed: c,
			visibleAt: (e, n) => !this.spawnCamera || (this.spawnProjection.set(e, t.heightAt(e, n) + 1, n).project(this.spawnCamera), Math.abs(this.spawnProjection.x) < 1.15 && Math.abs(this.spawnProjection.y) < 1.15 && Math.abs(this.spawnProjection.z) < 1),
			heightAt: (e, t) => this.movementTerrain.heightAt(e, t),
			waterLevel: t.preset.waterLevel,
			waterLevelAt: (e, n) => t.waterLevelAt(e, n),
			watercourseAt: (e, n) => t.watercourseAt(e, n),
			biomeAt: (e, n) => t.biomeAt(e, n),
			habitatAt: (e, n) => t.habitatAt(e, n),
			blocked: (e, t, n) => [...this.indoors ? [] : r.nearbyColliders(e, t, n), ...this.getColliders()].some((r) => Math.hypot(e - r.x, t - r.z) < n + r.radius)
		}, e.initialize({
			...this.world,
			spawnAllowed: c,
			heightAt: (e, n) => t.heightAt(e, n)
		}), this.inventory = new Da(e, {
			arrange: () => y.click(),
			fuel: (t) => this.transact(() => e.loadFuel(r.player().root.position, t)),
			sleep: () => this.transact(() => e.sleep(r.player().root.position)),
			craftStock: () => e.craftStock(r.player().root.position),
			fillWater: () => this.transact(() => e.fillWaterStation(r.player().root.position, this.world)),
			craft: (t, n) => this.transact(() => {
				let i = r.player().root.position;
				if (t === "flask") return e.craftFlask(i);
				let a = e.nearStations(i);
				return n === "gear" ? e.startCraft(t, "gear", i) : n === "process" ? e.startCraft(t, "process", i) : e.activeHomestead.makeBlueprint(t, e.supplies, a);
			}),
			build: (e) => {
				this.panelOpen && this.toggleInventory(), this.buildKind = e, this.building = !1, this.toggleBuild();
			},
			use: (e) => this.useItem(e),
			quick: (e) => this.useSlot(e),
			save: () => r.save(),
			interact: () => this.interact(),
			station: (t) => e.nearStation(t, r.player().root.position),
			discard: (t, n) => {
				this.transact(() => e.discard(t, n, r.player().root.position));
			},
			upgrade: () => this.transact(() => {
				let n = r.player().root.position;
				if (e.realm.active ? !e.realm.active.owned : !e.house || !e.indoors && Math.hypot(n.x - e.house.x, n.z - e.house.z) > 6) return "Vào đúng căn nhà thuộc sở hữu để nâng cấp.";
				let i = e.startHouseUpgrade(n, {
					...this.world,
					heightAt: (e, n) => t.heightAt(e, n),
					blocked: (e, t, n) => r.nearbyColliders(e, t, n).some((r) => Math.hypot(e - r.x, t - r.z) < n + r.radius)
				});
				return this.interior.sync(), i;
			}),
			chest: (t) => this.transact(() => {
				let n = r.player().root.position;
				if (e.realm.active && !e.realm.active.owned) return "Rương thuộc về cư dân. Mua căn nhà để sử dụng.";
				let i = (e.indoors ? e.activeHomestead.interior.objects : e.structures).find((e) => ["chest", "barrel"].includes(e.kind) && Math.hypot(e.x - n.x, e.z - n.z) < 4);
				return i ? e.transferChest(i.id, t) : "Đứng gần rương trong nhà.";
			})
		}), this.map = new xa(e, t, () => this.toggleMap(), () => {
			this.paused = !1, r.save();
		}), this.storyUI = new Qi(e, {
			canOpen: () => this.started && !this.paused && !e.dead,
			pause: (e) => {
				this.saveConflict || (this.paused = e), this.destination = null, this.building = !1;
			},
			save: r.save,
			toast: r.toast
		}), this.chapterUI = new Yi(e, {
			trade: (e) => {
				this.paused = !0, this.realmPanel.show(e);
			},
			point: () => r.player().root.position,
			groundAt: (e, n) => t.groundHeightAt(e, n),
			outside: () => !this.indoors,
			canOpen: () => this.started && !this.paused && !e.dead,
			pause: (e) => {
				this.saveConflict || (this.paused = e), this.destination = null, this.building = !1;
			},
			save: r.save,
			toast: r.toast,
			bell: (e) => {
				this.audio.bell(e), this.storyWorld.ringHollowBell(e);
			},
			stoneHum: () => this.audio.stoneNote(-1),
			wellSound: () => this.audio.impact("whisper"),
			inspectReflection: () => {
				this.reflectionRequested = !0;
			},
			prophecy: () => {
				let t = r.player().root.position;
				if (!e.chapter.atWhisperWell(t)) return "Đến gần Giếng Thì Thầm để xin lời tiên tri.";
				let n = e.exploration, i = $e(this.field.seed, t.x, t.z, this.field).filter((t) => !e.lootedSites.has(t.id)).map((e) => ({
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
					...d(e),
					label: t
				})), o = [...i, ...a].filter((e) => !n.pins.some((t) => t.x === e.x && t.z === e.z)).sort((e, n) => Math.hypot(e.x - t.x, e.z - t.z) - Math.hypot(n.x - t.x, n.z - t.z))[0];
				return o ? n.pins.length >= 32 ? "Bản đồ đã đầy ghim." : e.activeHomestead.pay(e.supplies, { lam_crystal: 1 }) ? (n.reveal(o.x, o.z, 8), n.addPin(o.x, o.z, "Lời tiên tri · " + o.label), this.audio.impact("whisper"), "Đã ghim " + o.label + " lên bản đồ.") : "Cần 1 Lam Tinh." : "Giếng không tìm thấy dấu vết mới để ghim.";
			},
			plant: () => e.chapter.plantOrigin(r.player().root.position, this.world),
			cast: (e, t) => this.castSpell(e, t)
		}), this.chapterCave = new Wi(e, this.cave, r.toast, r.save, (e) => this.chapterUI.crystal(e)), this.root.add(this.chapterCave.root), this.removeChapterTest = this.adminMode ? Bi(e, (t) => {
			this.cave.active && this.cave.forceExit(r.player(), this.field), e.realm.leave(), e.homestead.leave(), e.story.dream.active && (e.chapter.leaveDream(!1), e.chapter.relocate = null), e.caveActive = !1, r.player().placeAt(t.x, t.z, this.field), this.destination = null, this.paused = !1;
		}, (e) => {
			if (!this.cave.active) return !1;
			let t = Ie(this.cave.layout), n = e === "entry" ? this.cave.layout.entry : e === "room" && this.cave.chapterRoom ? ye(this.cave.chapterRoom, 0, 2) : e === "sap" ? t[3] : e === "ore" ? Ae(this.cave.layout, this.cave.chapterRoom)[0] : t[0];
			return n ? (r.player().placeAt(n.x + (e === "room" ? -.7 : e === "entry" ? 0 : 1), n.z, this.cave.terrain), this.destination = null, !0) : !1;
		}) : () => {};
		let u = document.createElement("button");
		u.id = "chapter-spells-toggle", u.textContent = "✧ Ấn Văn · Z", u.onclick = () => this.chapterUI.spells(), document.body.append(u), e.exploration.reveal(e.position[0], e.position[1]), this.root.name = "adventure-gameplay";
		let f = rt("torch");
		if (f) {
			let e = new T(.85, .85);
			e.translate(0, .3, 0), this.torchSprite = new k(e, Qe(f.map, f.normalMap)), this.torchSprite.layers.set(1), this.root.add(this.torchSprite);
		}
		this.root.add(this.groundView.root);
		let p = document.createElement("div");
		p.className = "farm-controls";
		let m = document.createElement("button");
		m.id = "farm-toggle", m.textContent = "V · Làm vườn", m.onclick = () => {
			this.paused || this.indoors || (this.farming = !this.farming, this.planting = void 0, this.building = !1, m.setAttribute("aria-pressed", String(this.farming)), r.toast(this.farming ? "Làm vườn · cầm xẻng rồi bấm đất để xới; chọn hạt trong túi để gieo." : "Đã rời chế độ làm vườn."));
		};
		let h = document.createElement("button");
		h.id = "water-farm", h.textContent = "Tưới luống", h.onclick = () => {
			this.paused || this.transact(() => {
				let t = r.player(), n = e.waterFarm(t.root.position);
				return n.startsWith("Đã tưới") && t.beginAction(t.root.position.clone(), "water"), n;
			});
		};
		let g = document.createElement("button");
		g.textContent = "Lấy đất trồng", g.onclick = () => {
			this.paused || this.transact(() => e.gatherGardenSoil(r.player().root.position, this.world));
		};
		let _ = document.createElement("button");
		_.id = "ranch-lure-toggle", _.textContent = "Nhử thú", _.setAttribute("aria-pressed", String(e.husbandry.lureEnabled)), _.onclick = () => {
			this.paused || this.indoors || (r.toast(e.toggleRanchLure()), _.setAttribute("aria-pressed", String(e.husbandry.lureEnabled)), r.save());
		}, p.append(m, h, g, _), document.body.appendChild(p), window.addEventListener("keydown", (e) => {
			e.code !== "KeyV" || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || m.click();
		}, { signal: this.buttons.signal });
		let v = document.createElement("div");
		v.className = "arrange-controls";
		let y = document.createElement("button");
		y.id = "arrange-toggle", y.textContent = "J · Sắp xếp";
		let b = document.createElement("button");
		b.id = "pack-furniture", b.textContent = "Thu vào túi", b.hidden = !0;
		let ee = document.createElement("span");
		ee.hidden = !0, y.onclick = () => {
			this.panelOpen && this.toggleInventory(), !(!this.started || this.paused || this.cave.active) && (this.arranging = !this.arranging, this.selectedFurniture = null, this.building = !1, this.destination = null, y.setAttribute("aria-pressed", String(this.arranging)), r.toast(this.arranging ? "Bấm đồ đã đặt để chọn; bấm ô trống để di chuyển, hoặc Thu vào túi. WASD để tới gần, J để kết thúc." : "Đã kết thúc sắp xếp."));
		}, b.onclick = () => {
			this.selectedFurniture && (r.toast(e.packFurniture(this.selectedFurniture, r.player().root.position)), this.selectedFurniture = null, r.save());
		};
		let x = document.createElement("button");
		x.id = "rotate-furniture", x.textContent = "Xoay 90°", x.hidden = !0, x.onclick = () => {
			this.selectedFurniture && (r.toast(e.rotateFurniture(this.selectedFurniture, r.player().root.position, {
				...this.world,
				heightAt: (e, n) => t.heightAt(e, n),
				blocked: (e, t, n) => r.nearbyColliders(e, t, n).some((r) => Math.hypot(e - r.x, t - r.z) < n + r.radius)
			})), r.save());
		}, v.append(y, x, b, ee), document.body.appendChild(v), window.addEventListener("keydown", (e) => {
			e.code !== "KeyJ" || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || y.click();
		}, { signal: this.buttons.signal });
		let te = document.createElement("div");
		te.className = "fishing-controls", te.hidden = !0;
		let C = document.createElement("button");
		C.id = "reel-fishing", C.onclick = () => this.reelFishing();
		let ne = document.createElement("button");
		ne.textContent = "Thu dây", ne.onclick = () => this.transact(() => e.cancelFishing()), te.append(C, ne), document.body.appendChild(te);
		let re = document.createElement("button");
		re.id = "pickup-item", re.hidden = !0, re.type = "button", re.addEventListener("click", () => this.pickup(), { signal: this.buttons.signal }), document.body.appendChild(re), this.homeMarker = new k(new he(4.7, 4.85, 48), new j({
			color: "#f6d07a",
			transparent: !0,
			opacity: .5,
			depthWrite: !1,
			side: 2
		})), this.homeMarker.rotation.x = -Math.PI / 2, this.homeMarker.position.y = t.heightAt(0, 0) + .04, this.root.add(this.homeMarker);
		for (let t of e.nodes) {
			let e = new n();
			e.position.set(t.x, t.y, t.z);
			let r = {
				pine_tree: "nature_pine",
				oak_tree: "nature_oak",
				boulder: "nature_boulder",
				mushroom: "nature_cap_mushroom",
				fiber_patch: "nature_grass",
				clay: "nature_clay_bank",
				iron_ore: "nature_iron"
			}[t.kind] ?? t.kind, i = hr(r, {
				kind: t.kind,
				density: 0,
				minHeight: -99,
				maxHeight: 99,
				maxSlope: 1,
				minSpacing: 1,
				scaleRange: [1, 1],
				colliderRadius: .65
			});
			for (let t of i.parts) {
				if (t.groundShadow) {
					t.material.dispose();
					continue;
				}
				let n = new k(t.geometry, t.material);
				n.userData.billboard = !!t.billboard, t.billboard && n.layers.set(1), e.add(n);
			}
			e.visible = !t.removed, this.root.add(e), this.nodeViews.set(t.id, e);
		}
		let w = (e, t) => I(e)?.addEventListener("click", t, { signal: this.buttons.signal });
		w("play-adventure", () => {
			if (e.dead) {
				let [n, i] = e.respawn();
				r.player().placeAt(n, i, t), r.save();
			}
			this.deathShown = !1, this.started = !0, this.paused = !1, I("adventure-menu").hidden = !0, this.audio.setEnabled(i.checked).catch(() => {}), r.save();
		});
		let E = () => {
			if (this.saveConflict || !this.adminMode || e.dead) return;
			if (new URLSearchParams(location.search).get("test") !== "1") {
				let e = new URL(location.href);
				e.searchParams.set("test", "1"), location.assign(e);
				return;
			}
			let t = e.grantTestResources(999);
			document.querySelector(".test-travel")?.removeAttribute("hidden"), this.renderHud(r.player().root.position), this.panelOpen && this.inventory.render(), this.isTestMode = !0, r.toast(t), this.started = !0, this.paused = !1, I("adventure-menu").hidden = !0;
		};
		document.getElementById("play-test-mode")?.addEventListener("click", E, { signal: this.buttons.signal }), document.getElementById("grant-test-resources")?.addEventListener("click", () => {
			this.adminMode && this.isTestMode && this.transact(() => e.grantTestResources(999));
		}, { signal: this.buttons.signal });
		let ie = [
			"clear",
			"cloudy",
			"rain",
			"fog",
			"snow"
		], ae = {
			clear: "Trời quang",
			cloudy: "Nhiều mây",
			rain: "Trời mưa",
			fog: "Sương mù",
			snow: "Tuyết rơi"
		}, oe = () => {
			if (!this.adminMode || !this.isTestMode) return;
			let t = ie.indexOf(e.survival.weather), n = ie[(t + 1) % ie.length];
			e.survival.setWeather(n, 600), this.renderHud(r.player().root.position), r.save(), r.toast(`Thời tiết: ${ae[n]}`);
		}, se = [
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
		], ce = 0;
		document.getElementById("adventure-weather-btn")?.addEventListener("click", oe, { signal: this.buttons.signal }), document.getElementById("adventure-time-btn")?.addEventListener("click", () => {
			if (!this.adminMode || !this.isTestMode) return;
			ce = (ce + 1) % se.length;
			let t = se[ce];
			e.survival.setTimeOfDay(t.hour), this.renderHud(r.player().root.position), r.save(), r.toast(`Thời gian: ${t.label}`);
		}, { signal: this.buttons.signal }), window.addEventListener("keydown", (e) => {
			e.code === "KeyN" && !e.repeat && this.started && !this.paused && oe();
		}, { signal: this.buttons.signal }), w("pause-adventure", () => this.togglePause()), w("craft-axe", () => this.craft()), w("build-house", () => this.toggleBuild()), w("heal-player", () => this.heal()), w("drink-water", () => this.transact(() => e.survival.drink())), w("inventory-toggle", () => this.toggleInventory()), w("close-inventory", () => this.toggleInventory()), w("refill-water", () => this.transact(() => e.refill(r.player().root.position))), w("repair-gear", () => this.transact(() => (() => {
			let t = e.activeHomestead.stock(e.supplies), n = e.survival.repairAtStation(t, e.nearStations(r.player().root.position));
			return e.activeHomestead.assign(e.supplies, t), n;
		})())), w("cook-food", () => this.transact(() => e.startCraft("cooked_mushroom", "process", r.player().root.position))), w("enter-house", () => this.interact()), w("save-adventure", () => {
			r.save(), r.toast("Đã yêu cầu lưu hành trình. Xem trạng thái lưu bên dưới.");
		});
		let ue = document.createElement("div");
		ue.className = "test-travel", ue.hidden = !this.debug || !e.debugInventory;
		for (let [e, t] of [
			["town", "Làng / NPC"],
			["water", "Bờ sông"],
			["cave", "Cửa hang"]
		]) {
			let n = document.createElement("button");
			n.textContent = "Xem thử: " + t, n.onclick = () => this.testTravel(e), ue.appendChild(n);
		}
		document.querySelector("#adventure-menu .menu-card").appendChild(ue);
		for (let e of [
			"play-test-mode",
			"grant-test-resources",
			"adventure-weather-btn",
			"adventure-time-btn"
		]) {
			let t = I(e);
			t && (t.hidden = !this.adminMode || e === "grant-test-resources" && new URLSearchParams(location.search).get("test") !== "1");
		}
		let D = document.createElement("p");
		D.className = "seed-info", D.textContent = "Seed thế giới: " + t.seed + " · Địa hình v" + e.worldGeneration;
		let de = document.createElement("button");
		de.textContent = "Sao chép seed", de.onclick = () => {
			navigator.clipboard.writeText(String(t.seed)).then(() => r.toast("Đã sao chép seed.")).catch(() => r.toast("Seed: " + t.seed));
		}, D.append(de), document.querySelector("#adventure-menu .menu-card").append(D);
		let O = document.createElement("button");
		if (O.id = "download-feedback", O.textContent = "Tải báo cáo lỗi", O.onclick = () => {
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
				settings: M,
				performance: document.getElementById("performance-readout")?.textContent,
				performanceTrip: document.getElementById("performance-trip")?.textContent,
				performanceCapture: F.snapshot()
			}, r = URL.createObjectURL(new Blob([JSON.stringify(n, null, 2)], { type: "application/json" })), i = document.createElement("a");
			i.href = r, i.download = "rung-khoi-nguyen-bao-cao.json", i.click(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
		}, document.querySelector("#adventure-menu .menu-card").append(O), this.debug) {
			let e = document.createElement("a");
			e.href = "/mapdev.html", e.textContent = "Kiểm tra bản đồ toàn vùng", e.target = "_blank", document.querySelector(".menu-links").append(e);
		}
		if (e.worldGeneration === 1 && !new URLSearchParams(location.search).has("test") && !new URLSearchParams(location.search).has("preview")) {
			let n = document.createElement("button");
			n.id = "upgrade-terrain", n.textContent = "Nâng cấp địa hình · giữ đồ và công trình", n.title = "Lưu một bản sao, giữ túi đồ và công trình, đưa bạn về trại rồi nạp địa hình mới.", n.onclick = () => {
				if (!this.saveConflict) try {
					let n = r.slotKey, i = localStorage.getItem(n);
					i && localStorage.setItem(n + ":before-terrain-v2", i), this.cave.active && this.cave.forceExit(r.player(), t), e.realm.leave(), e.homestead.leave(), e.worldGeneration = 2, e.pendingTerrainMigration = !0, e.position = [2.4, 2.4], r.player().placeAt(2.4, 2.4, t), this.started = !0, r.save(), JSON.parse(localStorage.getItem(n) ?? "{}").worldGeneration === 2 ? location.reload() : (e.worldGeneration = 1, r.toast("Chưa lưu được nâng cấp. Bản lưu cũ vẫn còn."));
				} catch {
					r.toast("Không đủ bộ nhớ để giữ bản sao. Chưa thay địa hình.");
				}
			}, document.querySelector("#adventure-menu .menu-card").append(n);
		}
		let fe = document.createElement("div");
		fe.id = "pickup-feed", fe.setAttribute("role", "status"), fe.setAttribute("aria-live", "polite"), fe.hidden = !0, document.body.append(fe), this.compass.className = "ember-compass", this.compass.hidden = !0, this.compassNeedle.src = "/openworld-art/v39/ember-compass-needle.png", this.compassNeedle.alt = "", this.compass.append(this.compassNeedle, this.compassText), document.querySelector(".quest-panel").append(this.compass);
		let pe = document.createElement("small");
		pe.id = "rot-hint", pe.setAttribute("role", "status"), pe.hidden = !0, document.querySelector(".vital").append(pe);
		let me = document.createElement("div");
		me.id = "health-hint", me.setAttribute("role", "status"), me.hidden = !0, document.querySelector(".vital").append(me);
		let ge = document.createElement("button");
		ge.id = "tutorial-next", ge.textContent = "Đã hiểu · bước tiếp", ge.onclick = () => {
			let t = e.tutorial.current;
			t && (e.tutorial.mark(t.id), e.progressStory(), r.save(), this.renderHud(r.player().root.position));
		}, document.querySelector(".quest-panel").append(ge), window.addEventListener("keydown", (t) => {
			t.code === "Enter" && e.dead && !t.repeat && !(t.target instanceof HTMLInputElement) && !(t.target instanceof HTMLSelectElement) && (t.preventDefault(), I("play-adventure").click());
		}, { signal: this.buttons.signal }), window.addEventListener("keyup", (e) => {
			e.code === "KeyT" && (this.travelHeld = !1, this.travelProgress = 0);
		}, { signal: this.buttons.signal }), window.addEventListener("blur", () => {
			this.travelHeld = !1, this.travelProgress = 0, this.spellHeld = 0, this.spellPadHeld = !1, window.clearTimeout(this.spellTimer);
		}, { signal: this.buttons.signal });
		let _e = document.createElement("div");
		_e.id = "waystone-travel", _e.hidden = !0;
		let ve = document.createElement("select");
		ve.id = "waystone-destination", ve.setAttribute("aria-label", "Trụ dịch chuyển đích");
		let be = document.createElement("button");
		be.id = "waystone-hold", be.textContent = "Giữ để dịch chuyển · 3s", be.onpointerdown = (e) => {
			this.travelHeld = !0, be.setPointerCapture(e.pointerId);
		}, be.onpointerup = be.onpointercancel = () => {
			this.travelHeld = !1, this.travelProgress = 0;
		}, _e.append(ve, be), document.body.append(_e), this.adminMode && new URLSearchParams(window.location.search).get("test") === "1" && E(), e.dead || L("play-adventure", "Đang vào khu rừng…"), this.renderHud(r.player().root.position);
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
		} : e === "water" ? Xi(this.world) ?? {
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
		n && this.click(new S(n.x, n.y, n.z), e);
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
		let n = this.context.player(), r = n.root.position, i = this.spellTarget && Math.hypot(this.spellTarget.x - r.x, this.spellTarget.z - r.z) <= Lt[e].range ? this.spellTarget : {
			x: r.x,
			y: r.y,
			z: r.z - 3
		}, a = this.session.magic.rank >= 2 && this.session.survival.selected === 1 && String(this.session.survival.weaponItem?.id) === "root_staff", o = this.session.chapter.spellEvents.length, s = this.session.chapter.cast(e, r, i, t ?? (a ? "staff" : "seal"));
		if (this.context.toast(s), this.session.chapter.spellEvents.length > o && n.beginAction(new S(i.x, i.y, i.z), "cast"), this.cave.active && this.session.chapter.spellEvents.length > o && (e === "bolt" || e === "bind")) {
			let t = [...this.cave.fauna.animals.values()].find((t) => Math.hypot(t.x - i.x, t.z - i.z) < 2.2 && Math.hypot(t.x - r.x, t.z - r.z) <= Lt[e].range);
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
					let e = this.cave.fauna.hit(t.id, Math.round(18 * st(this.session.survival.day)));
					e?.dead && (this.session.loot.spawn(e.drops, {
						...t,
						y: this.cave.terrain.heightAt(t.x, t.z)
					}, this.cave.spaceId), this.session.survival.gainXp(18)), this.session.emitCombat({
						...t,
						type: e?.dead ? "kill" : "hit",
						kind: t.species,
						text: "Tia Lửa Lam · " + Math.round(18 * st(this.session.survival.day)) + " sát thương"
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
		if (!this.building || this.paused || ![
			"fence",
			"stone_path",
			"irrigation_canal",
			"wood_bridge",
			"stone_bridge"
		].includes(this.buildKind)) return !1;
		let n = ct(e, t), r = this.buildKind === "fence" ? qr(n, this.buildRotation) : this.buildRotation, i = 0;
		for (let e of n) {
			let t = {
				...e,
				y: this.movementTerrain.heightAt(e.x, e.z)
			}, n = this.session.structures.length + this.session.construction.projects.size;
			if (this.session.build(t, this.context.player().root.position, this.world, this.buildKind, r), this.session.structures.length + this.session.construction.projects.size === n) break;
			i++;
		}
		return this.context.toast(i ? "Đã đặt " + i + " ô " + tt[this.buildKind].name : "Vị trí bị chặn, chưa học bản vẽ hoặc chưa đủ nguyên liệu."), this.context.save(), !0;
	}
	useSlot(e) {
		if (this.paused || this.session.dead) return;
		this.inventory.setActive(e);
		let t = this.session.quickbar[e - 1];
		t ? this.useItem(t, !1) : (this.session.survival.selected = 5, this.context.toast("Ô trống. Kéo vật phẩm từ túi vào ô này.")), this.context.save();
	}
	useItem(e, t = !0) {
		if (e.startsWith("furn_") && Object.hasOwn(tt, e.slice(5))) {
			this.panelOpen && this.toggleInventory(), this.buildKind = e.slice(5), this.building = !1, this.toggleBuild();
			return;
		}
		let n = this.session.survival;
		if (this.session.husbandry.lureEnabled) {
			let t = this.session.setRanchBait(e);
			if (t !== null) {
				this.planting = void 0, this.farming = !1, this.building = !1, this.panelOpen && this.toggleInventory(), this.context.toast(t), this.context.save();
				return;
			}
		}
		if (Rn(e)) this.planting = e, this.farming = !0, document.getElementById("farm-toggle")?.setAttribute("aria-pressed", "true"), this.building = !1, this.panelOpen && this.toggleInventory(), this.context.toast("Đã chọn hạt · bấm luống trống để gieo, V để dừng.");
		else if (this.planting = void 0, e.startsWith("seal_")) this.panelOpen && this.toggleInventory(), this.castSpell(e.slice(5));
		else {
			if (e.startsWith("gear:")) {
				let r = n.gear.find((t) => `gear:${t.uid}` === e);
				if (!r || r.durability <= 0) {
					this.context.toast("Trang bị đã hư hoặc không còn trong túi.");
					return;
				}
				t ? this.context.toast(this.session.equipGear(r.uid)) : (n.isEquipped(r.uid) || this.session.equipGear(r.uid), n.tool === r.uid ? n.selectHand("tool") : n.weapon === r.uid && n.selectHand("weapon"));
			} else Vn(e) || [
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
		if (!this.paused && this.indoors) {
			let e = this.context.player(), t = this.session.realm.active?.purpose === "cellar", n = this.session.useCellarStairs(e.root.position);
			if (n) {
				this.realmWorld.syncRoom(), this.interior.sync(), e.placeAt(n.x, n.z, this.movementTerrain), this.destination = null, this.building = !1, this.context.toast(t ? "Đã lên tầng chính." : "Đã xuống hầm bảo quản · đến bậc thang rồi bấm tương tác để lên."), this.context.save();
				return;
			}
		}
		if (!this.paused && this.memory.interact(this.context.player().root.position)) {
			this.context.save();
			return;
		}
		if (!this.paused && !this.indoors) {
			let e = this.context.player().root.position, t = this.realmWorld.npcs.find((t) => t.town === "town:origin" && t.role === "elder" && Math.hypot(t.x - e.x, t.z - e.z) < 7), n = this.realmWorld.nearbyNpc(e);
			if (n?.service) {
				this.paused = !0, this.destination = null, this.realmPanel.show(n);
				return;
			}
			let r = this.realmWorld.nearbySign(e);
			if (r && this.storyUI.readVillageSign(r) || this.chapterUI.interact(e, this.realmWorld.npcs.filter((t) => Math.hypot(t.x - e.x, t.z - e.z) < 7).sort((t, n) => Math.hypot(t.x - e.x, t.z - e.z) - Math.hypot(n.x - e.x, n.z - e.z))[0]) || this.storyUI.interact(e, t)) return;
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
				e.activeHomestead.leave();
				let n = hn(e.house.rotation), r = 3.7 * At[e.homestead.tier].scale;
				t.placeAt(e.house.x + n.x * r, e.house.z + n.z * r, this.field);
			} else {
				if (Math.hypot(t.root.position.x - e.mainDoor.x, t.root.position.z - e.mainDoor.z) > 4) {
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
	buildPlacementStatus = "";
	get arrangingInterior() {
		return this.arranging && this.indoors && !!this.selectedFurniture;
	}
	updateBuildPreview(e) {
		if (e && this.arrangingInterior && !this.paused) {
			let t = this.session.interiorMovePreview(this.selectedFurniture, e, this.context.player().root.position);
			if (t) return Object.assign(e, t.point), this.constructionView.showPreview(t.kind, t.point, t.rotation, t.valid, !0), t.valid;
		}
		if (!e || !this.building || this.paused) return this.buildPlacementStatus = "", this.constructionView.showPreview(this.buildKind, null, this.buildRotation, !1), !1;
		let t = {
			x: Math.floor(e.x / 2) * 2 + 1,
			y: e.y,
			z: Math.floor(e.z / 2) * 2 + 1
		};
		this.indoors && Object.assign(t, $n(this.buildKind, e.x, e.z, this.buildRotation)), t.y = this.movementTerrain.heightAt(t.x, t.z), In(this.buildKind) && (t.y = yr(t, this.world, [...this.session.structures, ...this.session.construction.projects.values()]).y);
		let n = this.session.canBuild(t, this.context.player().root.position, this.world, this.buildKind, void 0, this.buildRotation);
		return this.buildPlacementStatus = n ? "Vị trí hợp lệ" : this.session.buildPlacementHint(t, this.context.player().root.position, this.world, this.buildKind, this.buildRotation), Object.assign(e, t), this.constructionView.showPreview(this.buildKind, t, this.buildRotation, n, this.indoors), n;
	}
	rotateBuild() {
		this.building && !this.paused && (this.buildRotation = xt(this.buildRotation + 1), this.context.toast("Hướng cửa: " + [
			"Nam",
			"Đông",
			"Bắc",
			"Tây"
		][this.buildRotation]));
	}
	startRealmWork(e, t) {
		!this.started || this.saveConflict || this.session.dead || this.indoors || this.cave.active || (this.paused = !1, this.destination = null, this.arranging = !1, this.selectedFurniture = null, this.planting = void 0, this.building = !1, e === "build" ? (t && (this.buildKind = t), this.toggleBuild()) : (this.farming = !0, this.context.toast("Làm vườn · cầm xẻng rồi bấm đất để xới; chọn hạt trong túi để gieo.")), document.getElementById("farm-toggle")?.setAttribute("aria-pressed", String(this.farming)));
	}
	toggleBuild() {
		if (this.arranging = !1, this.selectedFurniture = null, this.farming = !1, this.planting = void 0, this.cave.active) {
			this.context.toast("Không dựng công trình trong hang.");
			return;
		}
		if (this.paused) return;
		let e = tt[this.buildKind];
		this.indoors && !(this.session.activeHomestead.stock(this.session.supplies)["furn_" + this.buildKind] ?? 0) && !this.session.activeHomestead.canPay(this.session.supplies, e.cost) ? this.context.toast("Chưa đủ nguyên liệu. Xem công thức trong túi.") : (this.building = !this.building, this.destination = null, this.context.toast(this.building ? "Bấm ô đất trống để đặt. Hàng rào/đường/kênh: kéo thành hàng. B để hủy." : "Đã hủy đặt nhà."));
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
	reelFishing() {
		if (this.paused || this.session.dead) return;
		let e = this.context.player(), t = this.session.fishing.cast;
		this.transact(() => this.session.reelFishing(e.root.position, this.world)), t && e.beginAction(new S(t.point.x, t.point.y, t.point.z), "fish");
	}
	pickup() {
		if (this.paused || this.session.dead) return;
		let e = this.context.player();
		if (this.session.fishing.cast) {
			this.reelFishing();
			return;
		}
		let t = e.root.position, n = () => e.beginAction(t.clone(), "gather");
		if (!this.session.loot.nearest(t, this.session.itemSpace) && !this.indoors) {
			if (this.session.wildlife.forageSource(t, this.session.survival.day)) {
				this.transact(() => this.session.forage(t)), n();
				return;
			}
			let r = this.ripePlot(t);
			if (r) {
				this.transact(() => this.session.farmAction(r, t, this.world)), e.beginAction(new S(r.x, r.y, r.z), "pick");
				return;
			}
			if (this.session.terrainForaging.source(t, this.world, this.session.survival.day)) {
				this.transact(() => this.session.gatherTerrain(t, this.world)), n();
				return;
			}
		}
		this.transact(() => this.collectItem()), n();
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
		if (this.session.house) {
			let t = ni(this.session.homestead.tier);
			e.push(...kt({
				...this.session.house,
				width: t,
				depth: t * .7
			}));
		}
		for (let t of this.session.structures) if (!Er(t).length && !(t.kind === "stone_path" || In(t.kind))) {
			if (t.kind === "pen_gate") {
				let n = (t.rotation ?? 0) * Math.PI / 2;
				for (let r of [-1, 1]) e.push({
					x: t.x + Math.cos(n) * r,
					z: t.z - Math.sin(n) * r,
					radius: .2
				});
				t.gateOpen || e.push({
					x: t.x,
					z: t.z,
					radius: .6
				});
			} else if (t.kind === "frost_canopy") for (let n of [-2.5, 2.5]) for (let r of [-2.5, 2.5]) e.push({
				x: t.x + n,
				z: t.z + r,
				radius: .18
			});
			else if (t.kind === "fence") {
				let n = (t.rotation ?? 0) * Math.PI / 2;
				for (let r of [
					-.7,
					0,
					.7
				]) e.push({
					x: t.x + Math.cos(n) * r,
					z: t.z - Math.sin(n) * r,
					radius: .32
				});
			} else e.push({
				x: t.x,
				z: t.z,
				radius: t.kind === "workbench" ? .9 : .6
			});
		}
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
	pointerAt(e) {
		if (this.paused) return null;
		let t = this.session, n = t.loot.items.find((n) => n.space === t.itemSpace && Math.hypot(n.x - e.x, n.z - e.z) < 1.2);
		if (n) return {
			state: "pickup",
			target: n
		};
		if (!this.indoors && !this.cave.active) {
			let n = this.realmWorld.nearbyNpc(e);
			if (n) return {
				state: "interact",
				target: n
			};
			let r = t.chapter.encounters.target(e);
			if (r) return {
				state: "attack",
				target: r
			};
			let i = t.chapter.resourceAt(e);
			if (i) return {
				state: "harvest",
				target: i
			};
		}
		let r = [
			...t.creatures.values(),
			...t.wildlife.animals.values(),
			...this.cave.active ? this.cave.fauna.animals.values() : []
		].find((t) => t.hp > 0 && Math.hypot(t.x - e.x, t.z - e.z) < 1.6);
		if (r) return {
			state: "attack",
			target: r
		};
		let i = this.hoverAt(e);
		return i ? {
			state: "harvest",
			target: i
		} : null;
	}
	hoverAt(e) {
		return this.paused ? null : (this.cave.active ? this.cave.nodes.filter((e) => !e.taken) : this.indoors ? [] : [...this.session.nodes.filter((e) => !e.removed), ...this.session.wildlife.animals.values()]).find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 1.6) ?? null;
	}
	click(e, t, n = !1) {
		if (this.spellTarget = { ...e }, this.cave.active) {
			if (this.paused || this.session.dead || this.caveSwing || this.batSwing) return !0;
			let t = this.context.player(), r = this.session.loot.items.find((t) => t.space === this.session.itemSpace && Math.hypot(t.x - e.x, t.z - e.z) < 1);
			if (r && Math.hypot(r.x - t.root.position.x, r.z - t.root.position.z) < 2.8) return this.context.toast(this.collectItem(r.id)), this.context.save(), !0;
			if (this.chapterCave.hit(e, t.root.position)) return t.beginAction(new S(e.x, e.y, e.z), "mine"), this.destination = null, !0;
			let i = [...this.cave.fauna.animals.values()].find((n) => Math.hypot(n.x - e.x, n.z - e.z) < 1.6 && Math.hypot(n.x - t.root.position.x, n.z - t.root.position.z) < 3.6);
			if (i && this.session.survival.stamina >= 4) return this.session.survival.stamina -= 4, this.batSwing = {
				id: i.id,
				remaining: .2,
				weapon: this.session.survival.selected === 1 ? this.session.survival.weaponItem?.uid : void 0
			}, t.beginAction(new S(i.x, i.y, i.z)), this.destination = null, !0;
			let a = this.cave.nodes.find((t) => !t.taken && Math.hypot(t.x - e.x, t.z - e.z) < 1.7);
			return a && Math.hypot(a.x - t.root.position.x, a.z - t.root.position.z) < 3.6 ? (t.beginAction(new S(a.x, a.y, a.z), Ht(a.kind)), this.caveSwing = {
				id: a.id,
				remaining: .16
			}, this.caveNoise = 1.4, this.destination = null) : n || (this.destination = { ...e }, this.travelTime = 0), !0;
		}
		if (this.paused || this.session.dead || this.impactClock.active) return !0;
		let r = this.context.player();
		if (this.spellTarget = { ...e }, this.arranging) {
			this.furnitureSpace !== this.session.itemSpace && (this.furnitureSpace = this.session.itemSpace, this.selectedFurniture = null);
			let t = this.session.furnitureNear(r.root.position).filter((t) => Math.hypot(t.x - e.x, t.z - e.z) < 1.8).sort((t, n) => Math.hypot(t.x - e.x, t.z - e.z) - Math.hypot(n.x - e.x, n.z - e.z))[0];
			if (t) this.selectedFurniture = t.id, this.context.toast("Đã chọn " + tt[t.kind].name + " · bấm ô mới để di chuyển hoặc Thu vào túi.");
			else if (this.selectedFurniture) {
				let t = {
					x: this.indoors ? e.x : Math.floor(e.x / 2) * 2 + 1,
					y: this.movementTerrain.heightAt(e.x, e.z),
					z: this.indoors ? e.z : Math.floor(e.z / 2) * 2 + 1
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
			this.indoors && Object.assign(t, $n(this.buildKind, e.x, e.z, this.buildRotation)), t.y = this.movementTerrain.heightAt(t.x, t.z);
			let n = this.session.construction.projects.size, i = this.session.structures.length, a = this.session.activeHomestead.interior.objects.length;
			return this.context.toast(this.session.build(t, r.root.position, this.world, this.buildKind, this.buildRotation)), (this.session.construction.projects.size > n || this.buildKind === "house" && this.session.house || this.session.structures.length > i || this.session.activeHomestead.interior.objects.length > a) && (this.building = !1, this.interior.sync(), this.context.save()), !0;
		}
		if (!this.indoors) {
			let t = [...this.session.construction.projects.values()].find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 2.5);
			if (t) return Math.hypot(t.x - r.root.position.x, t.z - r.root.position.z) > 5 ? (this.destination = {
				x: t.x,
				y: t.y,
				z: t.z + 3
			}, this.travelTime = 0) : (this.paused = !0, this.destination = null, this.realmPanel.show(null)), !0;
		}
		if (!this.indoors) {
			let t = this.realmWorld.nearbyNpc(e);
			if (t) return Math.hypot(t.x - r.root.position.x, t.z - r.root.position.z) > 4 ? n || (this.destination = {
				x: t.x,
				y: t.y,
				z: t.z + 1
			}, this.travelTime = 0) : (this.destination = null, this.chapterUI.interact(r.root.position, t) || (this.paused = !0, this.realmPanel.show(t))), !0;
		}
		if (!this.indoors && (this.farming || this.session.farm.at(e.x, e.z))) {
			if (Math.hypot(e.x - r.root.position.x, e.z - r.root.position.z) > 4.5) n || (this.destination = { ...e }, this.travelTime = 0);
			else {
				let t = (this.session.farm.at(e.x, e.z)?.growth ?? 0) >= 1, n = this.session.farmAction(e, r.root.position, this.world, this.planting);
				this.context.toast(n), (n.startsWith("Đã thu hoạch") || n.startsWith("Đã gieo") || n.startsWith("Đã xới") || n.startsWith("Đã dọn")) && r.beginAction(new S(e.x, e.y, e.z), t ? "pick" : n.startsWith("Đã gieo") ? "sow" : n.startsWith("Đã xới") ? "till" : "gather"), this.context.save(), this.destination = null;
			}
			return !0;
		}
		if (this.session.acting) return !0;
		let i = this.session.loot.items.find((t) => t.space === this.session.itemSpace && Math.hypot(t.x - e.x, t.z - e.z) < 1);
		if (i) return Math.hypot(i.x - r.root.position.x, i.z - r.root.position.z) <= 2.8 ? (this.context.toast(this.collectItem(i.id)), this.destination = null, this.context.save()) : n || (this.destination = { ...i }, this.travelTime = 0), !0;
		if (this.indoors) return n || (this.destination = { ...e }, this.travelTime = 0), !0;
		let a = this.session.chapter.encounters.target(e);
		if (a && this.session.survival.selected === 1 && ["wood_bow", "hunter_bow_good"].includes(this.session.survival.weaponItem?.id ?? "")) {
			let t = this.session.tryShoot(e, r.root.position);
			if (t) return t.text && this.context.toast(t.text), t.target && (r.beginAction(new S(t.target.x, t.target.y, t.target.z)), this.destination = null, this.context.save()), !0;
		}
		if (a) return Math.hypot(a.x - r.root.position.x, a.z - r.root.position.z) > 4 ? n || (this.destination = { ...e }, this.travelTime = 0) : (this.context.toast(this.session.chapter.strikeBoss(a.kind, r.root.position)), r.beginAction(new S(a.x, a.y, a.z)), this.destination = null), !0;
		if (!this.session.caveActive && !this.session.story.dream.active && Math.hypot(e.x - jn.x, e.z - jn.z) < 1.4) return Math.hypot(r.root.position.x - jn.x, r.root.position.z - jn.z) > 4 ? n || (this.destination = { ...e }, this.travelTime = 0) : (r.beginAction(new S(e.x, e.y, e.z)), this.destination = null, this.session.chapter.puzzles.resonanceLeft = 10, this.context.toast("Đá cộng hưởng ngân vang. Ba bậc đá hạ xuống trong 10 giây."), this.context.save()), !0;
		let o = this.session.chapter.puzzles.circleCursor, s = this.session.chapter.hitMenhir(e, r.root.position);
		if (s !== null) return this.session.chapter.puzzles.circleCursor > o && this.audio.stoneNote(o), this.context.toast(s), r.beginAction(new S(e.x, e.y, e.z)), this.destination = null, this.context.save(), !0;
		let c = this.session.chapter.resourceAt(e, this.world);
		if (c) return Math.hypot(c.x - r.root.position.x, c.z - r.root.position.z) > 3.8 ? n || (this.destination = { ...e }, this.travelTime = 0) : (this.context.toast(this.session.chapter.harvest(c, r.root.position, this.world)), r.beginAction(new S(c.x, this.world.heightAt(c.x, c.z), c.z), c.tool === "axe" ? "chop" : c.tool === "pick" ? "mine" : c.tool === "hand" ? "pick" : "gather"), this.destination = null, this.context.save()), !0;
		let l = this.session.fishing.cast, u = this.session.tryFishing(e, r.root.position, this.world);
		if (u !== null) return this.context.toast(u), this.destination = null, this.session.fishing.cast ? r.beginAction(new S(this.session.fishing.cast.point.x, this.session.fishing.cast.point.y, this.session.fishing.cast.point.z), l ? "fish" : "fish_cast") : l && r.beginAction(new S(l.point.x, l.point.y, l.point.z), "fish"), this.context.save(), !0;
		let d = this.session.tryShoot(e, r.root.position);
		if (d) return d.text && this.context.toast(d.text), d.target && (r.beginAction(new S(d.target.x, d.target.y, d.target.z)), this.destination = null, this.context.save()), !0;
		let f = this.session.beginWildlifeAction(e, r.root.position), p = f ? null : this.session.beginAction(e, r.root.position), m = f ?? p ?? this.context.harvest(e);
		if (!m) {
			if (!n && Math.hypot(e.x - r.root.position.x, e.z - r.root.position.z) > 2.7) {
				let t = [...this.session.nodes.filter((e) => !e.removed), ...[...this.session.creatures.values()].filter((e) => e.hp > 0)];
				this.destination = t.find((t) => Math.hypot(t.x - e.x, t.z - e.z) < 2.1) ?? { ...e }, this.travelTime = 0;
			}
			return !0;
		}
		this.destination = null;
		let h = new S(m.x, m.y, m.z);
		return r.beginAction(h, f || p && "hp" in p ? "attack" : "kind" in m && typeof m.kind == "string" ? Ht(m.kind) : "gather"), t.swing(h.x, h.y, h.z, h.clone().sub(r.root.position).setY(0)), !0;
	}
	steer(e, t, n, r) {
		if (this.jumpWait = Math.max(0, this.jumpWait - n), e.lengthSq() > .001 && !this.paused && (this.destination = null), !this.destination || this.paused) return this.routeKey = "", this.playerNavigation.clear(), !1;
		if (n <= 0) return !1;
		let i = this.context.player().root.position, a = this.destination, o = this.session.itemSpace + ":" + a.x.toFixed(2) + ":" + a.z.toFixed(2);
		if (this.travelTime += n, o !== this.routeKey) {
			this.routeKey = o, this.route = [];
			let e = this.movementTerrain, t = [...this.indoors ? [] : this.context.colliders(), ...this.getColliders()];
			this.playerNavigation.request("player", o, i, a, {
				heightAt: (t, n) => e.heightAt(t, n),
				waterLevel: e.preset.waterLevel,
				blocked: ti(t)
			}, 2.15, 4096);
		}
		if (this.playerNavigation.size) {
			let [e] = this.playerNavigation.step(1.25);
			if (!e) return !1;
			if (this.route = e.route ?? [], !this.route.length && Math.hypot(a.x - i.x, a.z - i.z) > 2.7) return this.destination = null, this.context.toast("Chưa tìm được lối đến đó. Chọn điểm ở phía lối đi hoặc gần hơn."), !1;
		}
		for (; this.route.length && Math.hypot(this.route[0].x - i.x, this.route[0].z - i.z) < .4;) this.route.shift();
		if (!this.route.length || this.travelTime > 45) return this.destination = null, this.routeKey = "", Math.hypot(a.x - i.x, a.z - i.z) < 3 && this.click(a, r, !0), !1;
		let s = this.route[0], c = s.x - i.x, l = s.z - i.z, u = Math.atan2(c, l) - t;
		e.set(Math.sin(u), Math.cos(u));
		let d = this.movementTerrain.heightAt(s.x, s.z) - i.y;
		return d > .35 && d <= 1.05 && Math.hypot(c, l) < 1.6 && this.jumpWait <= 0 && (this.jumpWait = .9, !0);
	}
	createMob() {
		let e = new n(), t = new T(1.9, 1.9);
		t.translate(0, .95, 0);
		let r = new k(t, Qe(Zn("blue_slime"), kr("blue_slime"), 2));
		r.layers.set(1), e.add(r);
		let i = new k(new _e(.6, 14), new j({
			color: "#183c32",
			transparent: !0,
			opacity: .3,
			depthWrite: !1
		}));
		i.rotation.x = -Math.PI / 2, i.position.y = .03, e.add(i);
		let a = new n();
		a.position.y = 1.7, a.layers.set(1);
		let o = new k(new T(1.45, .15), new j({
			color: "#182f36",
			depthTest: !1
		}));
		o.layers.set(1), a.add(o);
		let s = new k(new T(1.35, .08), new j({
			color: "#9ce178",
			depthTest: !1
		}));
		s.position.z = .01, s.layers.set(1), a.add(s), e.add(a);
		let c = new k(new he(1.3, 1.42, 28), new j({
			color: "#ff8058",
			transparent: !0,
			opacity: .8,
			depthWrite: !1,
			side: 2
		}));
		return c.rotation.x = -Math.PI / 2, c.position.y = .06, e.add(c), this.root.add(e), {
			root: e,
			sprite: r,
			bar: a,
			fill: s,
			ring: c
		};
	}
	createHouse(e) {
		let t = new n();
		t.position.set(e.x, e.y, e.z);
		let r = this.session.homestead.tier, i = Dt(r), a = At[r].scale, o = new k(new T(i.width / a, i.depth / a), new Le({
			color: "#a79b74",
			roughness: 1
		}));
		o.rotation.x = -Math.PI / 2, o.rotation.z = -(this.session.house?.rotation ?? 0) * Math.PI / 2, o.position.y = .015, o.receiveShadow = !0, o.name = "private-courtyard", t.add(o);
		let s = tr(fn("house_" + At[r].blueprint, this.session.house?.rotation), ni(1));
		Ct(s, "house_" + At[r].blueprint, ni(1), this.session.house?.rotation ?? 0, {
			width: ni(1),
			depth: ni(1) * .7
		}), s.name = "painted-house", t.add(s);
		let c = hn(this.session.house?.rotation), l = new k(new De(1.3, .12, .7), new Le({ color: "#c2b18b" })), u = en(r) / a;
		return l.position.set(c.x * u, .07, c.z * u), l.rotation.y = (this.session.house?.rotation ?? 0) * Math.PI / 2, t.add(l), this.root.add(t), t;
	}
	disposeGroup(e) {
		e.traverse((e) => {
			if (e instanceof k) {
				e.geometry.dispose();
				for (let t of Array.isArray(e.material) ? e.material : [e.material]) t.userData.shared || t.dispose();
			}
		});
	}
	update(e, t, r, i, a, o = e) {
		this.paused && this.realmPanel.open && !this.session.dead && t.advanceWorkAnimation(o), this.spawnCamera = r, (this.paused || !this.building && !this.arrangingInterior) && this.updateBuildPreview(null);
		let c = this.session.survival.progress.level;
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
					this.session.survival.wearWeapon(0), this.caveNoise = 1.4, n?.dead ? (this.session.survival.gainXp(Math.round(18 * Ne(this.cave.door.x, this.cave.door.z).hp)), this.session.loot.spawn(n.drops, {
						...e,
						y: this.cave.terrain.heightAt(e.x, e.z)
					}, this.cave.spaceId), this.context.toast(Zt[e.species].name + " đã hạ · vật liệu rơi · đến gần hoặc R để nhặt.")) : this.context.toast("Đã đánh trúng " + Zt[e.species].name.toLowerCase() + "."), this.cave.save(t), this.context.save();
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
		this.paused || (this.waterWarning = Math.max(0, this.waterWarning - e), t.blockedByDeepWater && this.waterWarning === 0 && (this.context.toast("Nước sâu. Tìm chỗ cạn hoặc đi vòng theo bờ."), this.waterWarning = 4)), this.session.dead && this.cave.active && this.cave.forceExit(t, this.field), this.torchSprite && (this.torchSprite.visible = this.session.torchRemaining > 0 && !t.isSwimming, this.torchSprite.position.copy(t.root.position).add(new S(.65, .65, 0)), r.getWorldQuaternion(this.torchSprite.quaternion));
		let l = this.session.chapter.relocate;
		l && (this.session.chapter.relocate = null, this.cave.active && this.cave.forceExit(t, this.field), this.session.realm.leave(), this.session.homestead.leave(), this.session.caveActive = !1, t.placeAt(l.x, l.z, this.field), this.session.position = [l.x, l.z], this.destination = null, this.context.save()), this.landmarks.update(t.root.position, !this.indoors, this.session.waystones.activated, this.paused ? 0 : e);
		let u = I("waystone-travel"), f = this.indoors ? null : this.landmarks.nearby(t.root.position), p = I("waystone-destination"), m = [...this.session.waystones.activated.values()].filter((e) => e.id !== f?.id), g = m.map((e) => e.id).join("|");
		if (p.dataset.choices !== g) {
			let e = p.value;
			p.replaceChildren();
			for (let e of m) {
				let t = document.createElement("option");
				t.value = e.id, t.textContent = Math.round(e.x) + ", " + Math.round(e.z), p.append(t);
			}
			m.some((t) => t.id === e) && (p.value = e), p.dataset.choices = g;
		}
		if (u.hidden = this.paused || f?.kind !== "waystone" || !this.session.waystones.activated.has(f.id) || !m.length, !u.hidden && this.travelHeld && this.session.waystones.cooldown <= 0) {
			let n = t.root.position;
			if (this.travelProgress === 0 && (this.travelPosition = {
				x: n.x,
				z: n.z
			}, this.travelOrigin = f.id), this.travelOrigin !== f.id || Math.hypot(n.x - this.travelPosition.x, n.z - this.travelPosition.z) > .3 || this.session.acting) this.travelHeld = !1, this.travelProgress = 0;
			else if (this.travelProgress += e, this.travelProgress >= 3) {
				let e = this.session.waystones.travel(f, p.value);
				e && (this.magicView.departure(n), t.placeAt(e.x, e.z + 3.4, this.field), this.magicView.arrival(t.root.position), this.session.position = [e.x, e.z + 3.4], this.destination = null, this.context.toast("Đã dịch chuyển · hồi chiêu 180 giây."), this.context.save()), this.travelHeld = !1, this.travelProgress = 0;
			}
		} else this.travelProgress = 0;
		if (L("waystone-hold", this.session.waystones.cooldown > 0 ? "Hồi chiêu " + Math.ceil(this.session.waystones.cooldown) + "s" : this.travelProgress > 0 ? "Dịch chuyển " + Math.floor(this.travelProgress / 3 * 100) + "%" : "Giữ T hoặc giữ nút · 3 giây"), this.cave.setChapterDoor(h(this.session.chapter.damChoice, this.session.worldGeneration)), this.realmWorld.sync(t.root.position, r, e), !this.villageSpawnChecked && this.started && !this.paused && !this.indoors && !this.cave.active && !this.session.story.dream.active && this.realmWorld.streetAccess.total > 0 && Math.hypot(t.root.position.x + 80, t.root.position.z) < 105) {
			this.villageSpawnChecked = !0;
			let e = t.root.position, n = this.realmWorld.colliders(), r = Mi({
				x: e.x,
				y: this.field.heightAt(e.x, e.z),
				z: e.z
			}, (e, t) => n.some((n) => Math.hypot(e - n.x, t - n.z) < n.radius + .35), (e, t) => this.field.heightAt(e, t), (e, t) => this.field.waterLevelAt(e, t), (e, t) => this.world.blocked(e, t, .4), (e) => this.session.communityRoads.contains(e));
			r && (t.placeAt(r.x, r.z, this.field), this.session.position = [r.x, r.z], this.destination = null, this.context.toast("Đã đưa bạn ra lối đi an toàn sau khi cập nhật quy hoạch Bến Lau."), this.context.save());
		}
		if (this.session.story.dream.active && !this.memoryShown) {
			let e = this.session.story.dream;
			t.placeAt(e.local[0], e.local[1], this.memory.terrain), this.destination = null;
		}
		this.memoryShown = this.session.story.dream.active, this.memory.update(r), this.reflectionRequested &&= (a.inspectReflection(), !1);
		for (let e of this.session.chapter.spellEvents) this.audio.spell(e.id);
		this.session.chapter.effects.some((e) => e.id === "puzzle-success" || e.id === "purify") && this.audio.puzzle(), this.magicView.update(this.session, t.root.position, r, this.paused && !this.chapterUI.open ? 0 : o), this.encounterView.update(this.session.chapter.encounters, t.root.position, r, this.paused ? 0 : e, !this.indoors, this.world, this.session.chapter.rootLampStatus, this.session.chapter.mudTrails.patches);
		let _ = this.session.story.nextWhisper(), v = this.session.survival.hour, y = !this.indoors && !this.session.dead && (v >= 20 || v < 4) && Math.hypot(t.root.position.x + 150, t.root.position.z + 60) < 5;
		if (!this.paused) {
			y && !this.wellAudible && _ >= 0 && this.session.story.whisperDay !== pn(this.session.survival.day, v) && (this.audio.impact("whisper"), this.context.toast(pt[_])), this.wellAudible = y;
			let n = !this.indoors && !this.session.dead && (v >= 19 || v < 5) && Math.hypot(t.root.position.x + 284, t.root.position.z - 168) < 12;
			n && !this.gardenAudible && this.audio.impact("whisper"), this.gardenAudible = n;
			let r = t.root.position, i = this.session.story.plant, a = this.session.itemSpace === "outside" && !this.session.dead && (this.session.story.completed.has("main:10_heart") && Math.hypot(r.x, r.z + 566) < 30 || !!i?.awake && Math.hypot(r.x - i.x, r.z - i.z) < 30);
			a && !this.motherAudible && this.audio.omen("mother"), this.motherAudible = a;
			let o = this.session.itemSpace === "outside" && !this.session.dead && tn(this.session.survival.day, v) && Math.hypot(r.x + 200, r.z + 415) < 30;
			o && !this.moonAudible && this.audio.omen("moon"), this.moonAudible = o, this.session.itemSpace === "outside" && !this.session.dead && this.session.chapter.fogAt(t.root.position.x, t.root.position.z) ? (this.rotWhisperDelay -= e, this.rotWhisperDelay <= 0 && (this.audio.impact("rot-whisper"), this.rotWhisperDelay = 24)) : this.rotWhisperDelay = 0;
			let s = this.session.chapter.summitSeconds, c = s > 0 ? Math.floor(s) : -1;
			c >= 0 && c !== this.summitBeat && this.audio.windNote(c), this.summitBeat = c;
		}
		let b = this.session.story.current;
		if (this.compass.hidden = !this.session.story.hasEmber || !b || this.session.itemSpace !== "outside" || this.session.dead, !this.compass.hidden && b) {
			let n = d(b.target), i = t.root.position;
			r.getWorldQuaternion(this.compassCamera).invert(), this.compassBearing.set(n.x - i.x, 0, n.z - i.z).applyQuaternion(this.compassCamera);
			let a = this.session.chapter.fogAt(i.x, i.z) && !this.session.magic.hasBuff("light");
			this.paused || (this.compassTime += e);
			let o = a ? this.compassTime * 4 + Math.sin(this.compassTime * 3) * 2 : Math.atan2(this.compassBearing.x, this.compassBearing.y);
			this.compassNeedle.style.transform = "rotate(" + o + "rad)";
			let s = a ? "Tàn Lửa mất phương hướng" : n.name;
			this.compassText.textContent !== s && (this.compassText.textContent = s);
		}
		this.townHud.update(e, this.started && !this.paused && !this.session.dead && !this.cave.active && !this.session.story.dream.active), this.beesView.update(this.paused ? 0 : e, t.root.position, r), this.storyWorld.update(t.root.position, this.paused ? 0 : e, !this.indoors, this.session.story.hasEmber, this.session.survival.hour, r, t.speed), this.storyUI.update(), document.getElementById("chapter-spells-toggle").hidden = !this.session.story.hasEmber;
		let ee = this.session.chapter.notices.splice(0);
		if (ee.length && this.context.toast(ee.join(" · ")), this.session.caveActive = this.cave.active, this.session.caveSpace = this.cave.spaceId, this.cave.sync(t.root.position), this.cave.faceCamera(r), this.root.visible = !0, this.cave.root.visible = this.cave.active, this.cave.portal.visible = !this.indoors, !this.paused && (this.session.survival.clockRate = M.dayRate, this.session.update(e, t.root.position, this.world, t.isSprinting, t.isSwimming), !this.indoors)) {
			let e = Math.floor(this.session.exploration.cells.size / 32);
			this.session.exploration.reveal(t.root.position.x, t.root.position.z), this.session.survival.gainXp((Math.floor(this.session.exploration.cells.size / 32) - e) * 2);
		}
		t.usingTool = !!this.session.fishing.cast, this.session.fishing.cast && !this.paused && t.faceToward(this.session.fishing.cast.point), this.fishingView.update(this.session.fishing.cast, t.root.position, this.paused ? 0 : e, t.heldToolTip());
		let x = document.querySelector(".fishing-controls");
		if (x) {
			x.hidden = this.paused || !this.session.fishing.cast;
			let e = x.querySelector("#reel-fishing");
			e.disabled = this.session.fishing.cast?.phase !== "bite";
			let t = e.disabled ? "Đợi phao chìm…" : "R · Cá cắn! Kéo cần";
			e.textContent !== t && (e.textContent = t);
		}
		let te = this.session.takeFishingNotice();
		if (te && this.context.toast(te), !this.paused && !this.indoors && (this.discoveryWait -= e, this.discoveryWait <= 0)) {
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
			for (let t of $e(this.field.seed, e.x, e.z, this.field)) Math.hypot(t.x - e.x, t.z - e.z) < 40 && n.discover({
				...t,
				label: t.kind === "ruin" ? "Tàn tích" : "Trại cũ"
			});
		}
		if (!this.paused && (this.stationEffectWait -= e, this.stationEffectWait <= 0)) {
			this.stationEffectWait = .5;
			for (let e of this.session.craftJobs) e.origin && e.space === this.session.itemSpace && !this.session.craftBlocked(e) && i.station(e.origin.x, e.origin.y, e.origin.z, gn.has((e.kind === "gear" ? P[e.id] : bn[e.id]).station));
		}
		let C = t.root.position, ne = ie(C.x, C.z).filter((e) => Math.hypot(C.x - e.x, C.z - e.z) < e.areaRadius), re = ne.some((e) => [
			"circle",
			"tower",
			"temple",
			"moon",
			"well"
		].includes(e.kind)), w = this.field.biomeAt(C.x, C.z).id, E = [...this.session.chapter.encounters.bosses.values()].find((e) => e.hp > 0 && Math.hypot(e.x - C.x, e.z - C.z) < 45), ae = E ? E.kind === "roots" ? "boss-roots" : "boss-rot" : w === "wetland" ? "swamp" : re ? "ruins" : ne.some((e) => e.kind === "village") ? "ben-lau" : v >= 19 || v < 5 ? "forest-night" : "forest-day";
		this.audio.update(e, t.speed, t.isWading || t.isSwimming, this.indoors, ["rain", "snow"].includes(this.session.survival.weather), this.paused, {
			biome: w,
			night: v >= 19 || v < 5,
			ruin: re,
			score: ae,
			falls: {
				distance: Math.hypot(C.x - 348, C.z + 232),
				reverse: v >= 18 && v < 18.5
			},
			floatingDistance: Math.hypot(C.x - 232, C.z + 314)
		}), this.audio.streetPerformance(this.realmWorld.streetPerformanceTime, Math.hypot(t.root.position.x + 89, t.root.position.z - 5), this.paused || this.indoors || this.cave.active), this.sites.sync(t.root.position, this.indoors), this.projectileView.root.visible = !this.indoors, this.projectileView.root.visible && this.projectileView.update(this.session.projectiles.arrows, r, this.paused ? 0 : e);
		let oe = this.session.husbandry.visualAnimals(this.session.survival.elapsed, this.session.survival.day, (e, t) => this.field.heightAt(e, t));
		for (let [e, t] of this.session.villageAgriculture.husbandry.visualAnimals(this.session.survival.elapsed, this.session.survival.day, (e, t) => this.field.heightAt(e, t))) oe.set("community:" + e, {
			...t,
			id: "community:" + e
		});
		this.ranchView.update(oe, r, !this.indoors && !this.cave.active), this.wildlifeView.update(this.session.wildlife.animals, r, !this.indoors, tn(this.session.survival.day, this.session.survival.hour), this.session.survival.hour), this.farmView.update(this.session.farm.plots.values(), r, !this.indoors, e);
		let se = document.querySelector(".farm-controls");
		if (se && (se.hidden = this.paused || this.indoors), !this.paused && !this.session.dead) {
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
		} : t.root.position), this.groundView.update(this.session.loot.items, this.session.itemSpace, r, this.paused ? 0 : e, t.root.position);
		let ce = t.root.position, le = this.session.loot.nearest(ce, this.session.itemSpace), D = I("pickup-item"), de = this.session.fishing.cast, O = "bag", fe = "";
		if (de) O = "float", fe = de.phase === "bite" ? "R · Kéo cần" : "Đợi phao chìm";
		else if (le) fe = "R · Nhặt " + (le.quest ? or[le.quest] : le.gear ? P[le.gear.id].name : le.amount + " " + N[le.resource].toLowerCase());
		else if (!this.indoors) {
			let e = this.session.wildlife.forageSource(ce, this.session.survival.day);
			if (e) O = "feather", fe = e.species === "animal_owl" ? "R · Nhặt lông rụng dưới cây" : "R · Kiểm tra tổ cút rừng";
			else if (this.ripePlot(ce)) O = "crop", fe = "R · Thu hoạch";
			else {
				let e = this.session.terrainForaging.source(ce, this.world, this.session.survival.day);
				e && (O = e.kind === "shore" ? "shell" : "leaf", fe = e.kind === "shore" ? "R · Nhặt trầm tích / vỏ ven bờ" : "R · Nhặt lá mục");
			}
		}
		D.hidden = this.paused || this.session.dead || !fe, D.disabled = !!de && de.phase !== "bite", D.dataset.icon !== O && (D.dataset.icon = O, D.style.backgroundImage = "url(/art/rung-khoi-nguyen/pickup/" + O + ".svg)", D.style.backgroundRepeat = "no-repeat", D.style.backgroundPosition = "8px center", D.style.backgroundSize = "24px", D.style.paddingLeft = "40px"), L("pickup-item", fe), t.equippedWeapon = this.session.survival.weaponVisual, t.movementFactor = this.session.survival.moveFactor * (t.grounded && !t.isSwimming ? this.session.roadMoveFactor(t.root.position) : 1) * (this.session.chapter.mudRemaining > 0 ? .6 : this.session.chapter.marshFooting && !t.isSwimming ? .7 : 1), t.swimExhausted = this.session.survival.stamina <= 1;
		for (let e of this.session.drainEvents()) {
			if (this.context.toast(e.text), this.audio.impact(e.type), (e.type === "hit" || e.type === "kill" || e.type === "hurt") && this.impactClock.trigger(e.combo === 3), e.pushed && e.targetId) {
				let t = this.session.creatures.get(e.targetId);
				t && this.pushOffsets.set(e.targetId, new fa(e.x - t.x, e.y - t.y, e.z - t.z));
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
				let e = Math.atan2(t.root.position.x - n.x, t.root.position.z - n.z) - Math.atan2(r.position.x - n.x, r.position.z - n.z), a = Math.cos(e) > .55 ? 0 : Math.cos(e) < -.55 ? 2 : 1, o = wn(rr[n.variant].art, n.state === "windup" ? "act" : "walk", a, Math.floor(this.session.survival.elapsed * 6) % 4);
				o && (i.sprite.material.map = o.map, i.sprite.material.normalMap = o.normalMap, i.sprite.material.userData.spriteNormalMap = o.normalMap), i.sprite.scale.x = a === 1 && Math.sin(e) < 0 ? -1 : 1, Bt(n.variant, this.session.newMoonNight, this.session.chapter.fogAt(n.x, n.z), this.session.magic.hasBuff("light"), Math.hypot(n.x - t.root.position.x, n.z - t.root.position.z)) || (i.root.visible = !1);
			}
			if (i.sprite.material.color.set(n.flash > 0 ? "#fff2b8" : n.state === "windup" ? "#ffb599" : "#ffffff"), i.sprite.scale.setScalar(n.flash > 0 ? 1.08 : 1), n.variant) {
				let e = Math.atan2(t.root.position.x - n.x, t.root.position.z - n.z) - Math.atan2(r.position.x - n.x, r.position.z - n.z);
				Math.abs(Math.cos(e)) <= .55 && Math.sin(e) < 0 && (i.sprite.scale.x *= -1);
			}
			i.fill.scale.x = n.hp / (n.maxHp ?? 30), i.fill.position.x = -(1 - n.hp / (n.maxHp ?? 30)) * .675, i.bar.visible = n.state !== "roam" || n.hp < (n.maxHp ?? 30), i.ring.visible = n.state === "windup", i.ring.visible && (i.ring.position.set(n.aimX - n.x, .06, n.aimZ - n.z), i.ring.scale.setScalar(.5 + (1 - Math.max(0, n.timer) / .6) * .5));
		}
		for (let [e, t] of this.mobViews) this.session.creatures.has(e) || (this.root.remove(t.root), this.disposeGroup(t.root), this.mobViews.delete(e), this.pushOffsets.delete(e));
		let pe = this.session.house ? JSON.stringify([
			this.session.house.x,
			this.session.house.y,
			this.session.house.z,
			this.session.house.rotation ?? 0,
			this.session.homestead.tier
		]) : "";
		if (this.houseView && this.houseRenderKey !== pe && (this.root.remove(this.houseView), this.disposeGroup(this.houseView), this.houseView = null), this.session.house && !this.houseView && (this.houseView = this.createHouse(this.session.house), this.houseRenderKey = pe, this.houseTier = this.session.homestead.tier, this.houseView.scale.setScalar(At[this.houseTier].scale)), this.houseView) {
			this.houseView.visible = !this.indoors;
			let e = this.houseView.getObjectByName("painted-house");
			e instanceof k && !ln(e, r) && r.getWorldQuaternion(e.quaternion);
		}
		this.homeMarker.visible = !this.indoors, this.interior.sync(), this.constructionView.update(this.session.construction.projects.values(), r, !this.indoors && !this.cave.active);
		let me = this.session.structures.filter((e) => e.kind === "fence" || e.kind === "pen_gate" || e.kind === "irrigation_canal").map((e) => e.id + ":" + e.x + ":" + e.y + ":" + e.z + ":" + e.rotation + ":" + e.gateOpen).join("|");
		if (this.fenceSignature !== me) {
			this.fenceSignature = me;
			for (let [e, t] of this.structureViews) t.userData.fence && (this.disposeGroup(t), t.removeFromParent(), this.structureViews.delete(e));
		}
		for (let [e, t] of this.structureViews) {
			let n = this.session.structures.find((t) => t.id === e);
			n && t.userData.structureArtKey !== n.kind + ":" + xt(n.rotation) && (this.disposeGroup(t), t.removeFromParent(), this.structureViews.delete(e));
		}
		for (let e of this.session.structures) if (!this.structureViews.has(e.id)) {
			let t = new n();
			t.position.set(e.x, e.y, e.z);
			let r = (e, n, r, i, a, o, s) => {
				let c = new k(new De(e, n, r), new Le({
					color: i,
					roughness: 1
				}));
				c.position.set(a, o, s), c.castShadow = !0, t.add(c);
			}, i = [
				"glass_furnace",
				"glass_bench",
				"tanning_rack"
			].includes(e.kind) ? null : rt("furn_" + e.kind, e.rotation);
			if (In(e.kind)) t.add(Pr(e.kind, e.rotation));
			else if (e.kind === "pen_gate") t.userData.fence = !0, t.add(Xr(e.gateOpen, e.rotation));
			else if (e.kind === "fence") t.userData.fence = !0, t.add(nn(this.session.structures, e));
			else if (e.kind === "irrigation_canal") t.userData.fence = !0, t.add(ot(this.session.structures, e));
			else if (e.kind === "stone_path") t.add(Mn([-.5, .5].flatMap((e) => [-.5, .5].map((t) => ({
				x: e,
				y: 0,
				z: t
			}))), this.field.seed ^ Math.floor(e.x * 31 + e.z)));
			else if (i) {
				let n = Rr(e.kind), r = It(e.kind), a = r ? kn[r.art] ?? Ar[r.art] : void 0, o = a ? n * a.height / a.width : n, s = new T(n, o);
				s.translate(0, ((a?.foot ?? 1) - .5) * o, 0);
				let c = new k(s, Qe(i.map, i.normalMap));
				c.layers.set(1), c.name = "painted-station", c.userData.stationId = e.id, e.kind === "lamp_post" && i.glowMap && bt(c.material, i.glowMap), a && (c.material.userData.spritePixelGrid = new ue(a.width, a.height)), r && Ct(c, r.art, n, e.rotation ?? 0, {
					width: r.width,
					depth: r.depth
				}), t.add(c);
			} else if (e.kind === "glass_furnace") {
				r(1.9, .75, 1.65, "#7d7771", 0, .42, 0), r(1.35, 1.65, 1.15, "#9b6b4e", 0, 1.42, -.05), r(.7, .22, .08, "#77d5d1", 0, 1.52, .58), r(.55, .85, .12, "#332b2d", 0, 1.05, .62);
				let e = new s("#8fe8df", 4.5, 8);
				e.layers.enable(1), e.position.y = 1.5, t.add(e);
			} else if (e.kind === "glass_bench") {
				r(2.35, .22, 1.2, "#7b5538", 0, 1.05, 0);
				for (let e of [-.9, .9]) for (let t of [-.4, .4]) r(.18, 1, .18, "#553b2d", e, .5, t);
				r(.55, .15, .55, "#94e2df", .35, 1.28, 0), r(.18, .55, .18, "#b7d8cd", -.35, 1.42, 0);
			} else if (e.kind === "tanning_rack") {
				for (let e of [-.85, .85]) r(.16, 1.9, .16, "#6c4932", e, 1, -.4), r(.16, 1.9, .16, "#6c4932", e, 1, .4);
				r(1.9, .14, .14, "#8d5c39", 0, 1.86, -.4), r(1.9, .14, .14, "#8d5c39", 0, 1.86, .4), r(1.55, .06, .7, "#c99a66", 0, 1.05, 0);
			} else if (e.kind === "workbench") {
				r(2, .25, 1.15, "#c39558", 0, 1.2, 0);
				for (let e of [-.75, .75]) for (let t of [-.4, .4]) r(.2, 1.1, .2, "#705030", e, .6, t);
				r(.65, .12, .3, "#83979c", .3, 1.4, 0);
			} else if (e.kind === "forge") r(1.8, .8, 1.3, "#727b76", 0, .4, 0), r(.7, .45, .8, "#edaa5b", 0, .6, .2), r(.5, 1.8, .5, "#626c65", .5, 1.5, -.3);
			else {
				for (let e = 0; e < 8; e++) {
					let t = e / 8 * Math.PI * 2;
					r(.3, .25, .3, "#8b9290", Math.sin(t) * .65, .15, Math.cos(t) * .65);
				}
				r(.95, .2, .25, "#70462c", 0, .25, 0);
				let e = new k(new we(.35, 1.05, 5), new j({ color: "#ffc963" }));
				e.position.y = .8, t.add(e);
				let n = new s("#ffb957", 4, 10);
				n.layers.enable(1), n.position.y = 1.4, t.add(n);
			}
			for (let n of t.children) n.userData.stationId = e.id;
			t.userData.structureArtKey = e.kind + ":" + xt(e.rotation), this.root.add(t), this.structureViews.set(e.id, t);
		}
		for (let [e, t] of this.structureViews) {
			let n = this.session.structures.find((t) => t.id === e);
			n ? (t.position.set(n.x, n.y, n.z), n.kind === "irrigation_canal" && dn(t, n.storage?.clean_water ?? 0, this.session.survival.elapsed)) : (this.disposeGroup(t), t.removeFromParent(), this.structureViews.delete(e));
		}
		for (let e of this.structureViews.values()) {
			e.visible = !this.indoors;
			let t = e.getObjectByName("painted-station");
			t instanceof k && !ln(t, r) && r.getWorldQuaternion(t.quaternion);
		}
		this.session.house && this.homeMarker.position.set(this.session.house.x, this.session.house.y + .04, this.session.house.z);
		let he = document.querySelector(".arrange-controls");
		if (he) {
			he.hidden = this.paused || this.cave.active || !!this.session.fishing.cast;
			let e = he.querySelector("#pack-furniture"), t = he.querySelector("span");
			e.hidden = !this.arranging || !this.selectedFurniture;
			let n = he.querySelector("#rotate-furniture");
			n && (n.hidden = e.hidden), t.hidden = !this.arranging;
			let r = this.session.structures.find((e) => e.id === this.selectedFurniture), i = r && !this.indoors ? xn(r) : 100;
			e.textContent = i < 100 ? "Dỡ · thu hồi vật liệu" : "Thu vào túi";
			let a = this.selectedFurniture ? "Chọn ô mới để di chuyển" + (i < 100 ? " · Độ bền " + Math.round(i) + "% · T → Xây dựng để sửa" : "") : "Chọn đồ đã đặt";
			t.textContent !== a && (t.textContent = a);
		}
		if (this.lamps.update([
			...this.realmWorld.lamps,
			...[...this.session.staffedTowers, ...this.session.publicStaffedTowers].map((e) => ({
				...e,
				id: e.id + ":watch-lamp"
			})),
			...this.session.structures.filter((e) => ["lamp_post", "firefly_jar"].includes(e.kind)).map((e) => ({
				...e,
				id: e.id
			}))
		], t.root.position, this.session.survival.hour, !this.indoors, 1 + +(this.session.torchRemaining > 0), this.session.torchRemaining > 0 ? t.root.position : void 0), this.debug) {
			let e = document.getElementById("scene-diagnostics");
			e || (e = document.createElement("output"), e.id = "scene-diagnostics", document.querySelector("#adventure-menu .menu-card").append(e));
			let t = this.realmWorld.lamps.length + this.session.structures.filter((e) => e.kind === "lamp_post").length;
			e.textContent = "Cột đèn: " + this.lamps.activeLights + " thật / " + t + " vệt sáng · Tổng đèn ngoài trời đang bật: " + (this.indoors ? 0 : this.lamps.activeLights + 1 + +(this.session.torchRemaining > 0)) + "/4 · Slime trong công trình: " + [...this.session.creatures.values()].filter((e) => e.hp > 0 && this.world.spawnAllowed?.(e.x, e.z) === !1).length;
		}
		this.stationArtTime += e;
		let ge = /* @__PURE__ */ new Map();
		for (let e of this.session.craftJobs) if (e.stationId && e.space === this.session.itemSpace && !this.session.craftBlocked(e)) {
			let t = (e.kind === "gear" ? P[e.id] : bn[e.id]).station;
			ge.set(e.stationId, gn.has(t));
		}
		for (let e of [
			this.root,
			this.interior.root,
			this.realmWorld.roomRoot
		]) e.traverse((e) => {
			e instanceof k && e.userData.stationId && e.material.userData.civicLamp ? Mt(e.material, this.session.survival.hour) : e instanceof k && e.userData.stationId && Vr(e, ge.has(e.userData.stationId), ge.get(e.userData.stationId) ?? !1, this.stationArtTime, (() => {
				let t = this.session.craftJobs.find((t) => t.stationId === e.userData.stationId);
				return t ? 1 - t.remaining / (zr[t.id]?.seconds ?? 15) : 0;
			})());
		});
		this.session.survival.progress.level > c && this.context.toast("Lên cấp " + this.session.survival.progress.level + " · +1 điểm kỹ năng · I để phân bổ"), this.renderHud(t.root.position);
	}
	showDeathMenu() {
		this.deathShown = !0, this.paused = !0, this.building = !1, this.destination = null, I("adventure-menu").hidden = !1, L("menu-title", "Hành trình vẫn còn phía trước"), L("menu-description", "Nguyên nhân: " + (this.session.deathReason || "Kiệt sức trong lần chơi trước") + ". Hồi sinh tại " + (this.session.waystones.respawn ? "trụ dịch chuyển đã chọn" : this.session.homeRespawn ? "nhà thuộc sở hữu" : "đèn hiệu khởi đầu") + ". Túi đồ và công trình được giữ nguyên."), L("play-adventure", "Hồi sinh và tiếp tục · Enter");
		let e = I("play-test-mode");
		e && (e.hidden = !0), document.querySelector(".test-travel")?.setAttribute("hidden", "");
	}
	renderHud(e) {
		let t = this.session, n = t.supplies, r = t.survival, i = I("rot-hint");
		if (i.hidden = t.dead || t.itemSpace !== "outside" || !t.chapter.fogAt(e.x, e.z), !i.hidden) {
			let e = t.magic.buffs.get("light"), n = t.magic.buffs.get("rot_antidote");
			L("rot-hint", e ? "Ánh Lam · xua sương · " + Math.ceil(e.remaining) + " giây" : n ? "Kháng Sương Mục · " + Math.ceil(n.remaining) + " giây" : t.poisonRemaining > 0 ? "Nhiễm độc · rời đầm hoặc dùng Thuốc giải Mục" : "Sương Mục · " + (t.survival.stamina > 0 ? "hao thể lực" : "mất máu") + " · nhiễm độc sau " + Math.ceil(t.chapter.fogPoisonIn) + " giây");
		}
		let a = I("health-hint");
		a.hidden = t.hp >= 30 || t.dead, L("health-hint", "Máu thấp · H: ăn nấm chín / nghỉ tại nhà. No và nước ≥60: tự hồi khi an toàn."), t.dead && !this.deathShown && this.showDeathMenu(), t.hp = Math.min(t.hp, r.maxHp), L("player-hp", `${Math.ceil(t.hp)} / ${r.maxHp}`), I("hp-fill").style.width = `${t.hp / r.maxHp * 100}%`;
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
		L("bag-context", `${this.indoors ? `Trong ${t.activeHomestead.layout.name}` : "Ngoài trời"} · ${c.length ? `Gần trạm: ${c.map((e) => jr[e] ?? e).join(", ")}` : "Chưa ở gần trạm chế tạo"}${l ? " · Nhiên liệu: " + l : ""}`), L("character-stats", `Máu tối đa 100 · Công ${r.attack} · Giáp ${r.defense} · Thân nhiệt ${r.bodyTemperature.toFixed(1)}°C · Tốc độ ${Math.round(r.moveFactor * 100)}% · Nấm chín ${this.session.activeHomestead.stock(this.session.supplies).cooked_mushroom}${t.poisonRemaining > 0 ? " · Nhiễm độc " + Math.ceil(t.poisonRemaining) + "s" : ""}${t.torchRemaining > 0 ? " · Đuốc " + Math.ceil(t.torchRemaining) + "s" : ""}`);
		let u = JSON.stringify(r.gear) + r.weapon + r.body;
		if (u !== this.gearSignature) {
			this.gearSignature = u;
			let e = I("gear-list");
			e.replaceChildren();
			for (let t of r.gear) {
				let n = P[t.id], i = document.createElement("button");
				i.type = "button", i.textContent = `${r.weapon === t.uid || r.body === t.uid ? "Đang mặc · " : ""}${n.name} · Công ${n.attack} / Giáp ${n.defense} · Bền ${t.durability}/${n.durability}`, i.addEventListener("click", () => this.transact(() => r.equip(t.uid))), e.appendChild(i);
			}
		}
		L("inventory-wood", String(n.wood)), L("inventory-stone", String(n.stone)), L("inventory-gel", String(n.gel)), L("inventory-food", String(n.food));
		let d = t.tutorial.current;
		L("quest-text", d?.text ?? t.story.current?.text ?? "Đọc lại dấu vết và địa danh trong Nhật ký · K."), document.getElementById("tutorial-next").hidden = !d, this.tutorialStage !== (d?.id ?? t.story.current?.id ?? "") && (document.querySelector(".quest-panel").open = !0, this.tutorialStage = d?.id ?? t.story.current?.id ?? ""), L("quest-title", d?.title ?? t.story.current?.title ?? "Người mang Tàn Lửa"), L("tool-label", r.weaponItem?.id.startsWith("fishing_rod") && r.selected === 1 ? P[r.weaponItem.id].name + " · Bền " + r.weaponItem.durability + " · Bấm gần cá, đợi phao chìm rồi R" : r.weaponVisual && r.weaponItem ? `${P[r.weaponItem.id].name} · ${r.attack} sát thương · Bền ${r.weaponItem.durability}` : "Tay không · 4 sát thương"), L("craft-axe", t.axe ? "Đã có rìu tốt" : "C · Chế rìu (4 gỗ, 2 đá)"), L("build-house", this.building ? "B · Hủy đặt" : "B · Dựng chòi · cần bản vẽ"), L("build-hint", this.building ? `ĐẶT ${tt[this.buildKind].name.toUpperCase()} · Hướng ${[
			"Nam",
			"Đông",
			"Bắc",
			"Tây"
		][this.buildRotation]} · R xoay · B hủy · ${this.buildPlacementStatus}` : "");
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
		let b = !this.indoors && this.realmWorld.npcs.some((t) => t.town === "town:origin" && t.role === "elder" && Math.hypot(t.x - e.x, t.z - e.z) < 7), ee = !this.indoors && Math.hypot(e.x, e.z) < 7;
		!this.paused && (b || ee) && (L("enter-house", ee ? "G · Đèn Hiệu / Bia Ấn Văn" : "G · Hỏi chuyện Già Lau"), I("enter-house").hidden = !1);
		let x = t.chapter.prompt(e, this.field.groundHeightAt(e.x, e.z));
		!this.paused && x && (L("enter-house", x), I("enter-house").hidden = !1);
		let te = this.realmWorld.nearbySign(e);
		!this.paused && te && (L("enter-house", te === "board" ? "G · Bảng việc Bến Lau" : "G · Đọc bia làng"), I("enter-house").hidden = !1), this.cave.active && (L("location-label", (this.cave.door.x === 16 && this.cave.door.z === -8 ? "Hang Rễ Cổ" : this.cave.door.x === 420 && this.cave.door.z === -380 ? "Hang Tinh Thạch" : this.cave.door.x === 270 && this.cave.door.z === 300 ? "Hang Sói" : "Hang rừng") + " · G ở vạch sáng để ra"), L("quest-text", "Click hoặc WASD để đi; click quặng để khai thác, R để nhặt. Quay về vạch sáng để ra ngoài."));
	}
	dispose() {
		this.townHud.dispose(), this.constructionView.dispose(), this.compass.remove(), window.clearTimeout(this.spellTimer), this.memory.dispose(), this.removeChapterTest(), this.magicView.dispose(), this.chapterCave.dispose(), this.encounterView.dispose(), this.chapterUI.dispose(), document.getElementById("chapter-spells-toggle")?.remove(), this.storyUI.dispose(), this.field.platformHeightAt = void 0, this.field.waterLevelModifier = void 0, this.beesView.dispose(), this.storyWorld.dispose(), this.lamps.dispose(), this.landmarks.dispose(), I("waystone-travel")?.remove(), this.fishingView.dispose(), document.querySelector(".fishing-controls")?.remove(), I("pickup-feed")?.remove(), I("health-hint")?.remove(), I("rot-hint")?.remove(), I("tutorial-next")?.remove(), document.querySelector(".arrange-controls")?.remove(), this.farmView.dispose(), document.querySelector(".farm-controls")?.remove(), this.projectileView.dispose(), this.audio.dispose(), document.querySelector(".game-settings")?.remove(), document.querySelector(".seed-info")?.remove(), I("download-feedback")?.remove(), document.querySelector(".test-travel")?.remove(), this.sites.dispose(), this.ranchView.dispose(), this.wildlifeView.dispose(), this.caveFaunaView.dispose(), this.caveHazards.dispose(), this.cave.dispose(), this.map.dispose(), this.buttons.abort(), I("pickup-item")?.remove(), this.groundView.root.removeFromParent(), this.groundView.dispose(), this.realmWorld.dispose(), this.realmPanel.dispose(), document.getElementById("realm-toggle")?.remove(), this.interior.dispose(), this.disposeGroup(this.root), this.root.removeFromParent();
	}
}, R = (e) => document.getElementById(e), z = document.body.dataset.mode === "adventure", Aa = new URLSearchParams(location.search), ja = Aa.get("preview") === "1", Ma = z ? await fetch("/api/auth/me", {
	credentials: "same-origin",
	cache: "no-store"
}).then(async (e) => e.ok ? (await e.json()).user : null).catch(() => null) : null, Na = Ma?.id != null && Aa.get("saves") !== "local" ? String(Ma.id) : null, Pa = Sn.map((e) => Na ? e + ":user:" + Na : e), Fa = "the-world-adventure-active-slot" + (Na ? ":user:" + Na : ""), Ia = Ma?.adventureAdmin === !0 && Aa.get("test") === "1", La = ja || Ia, Ra = (() => {
	try {
		return Number(window.localStorage.getItem(Fa)) || 1;
	} catch {
		return 1;
	}
})(), za = Math.min(3, Math.max(1, Math.trunc(Number(Aa.get("slot")) || Ra))), Ba = Pa[za - 1];
function Va() {
	if (z && !La) try {
		let e = Sn.some((e) => window.localStorage.getItem(e)), t = window.localStorage.getItem(yn);
		!Na && !e && t && window.localStorage.setItem(Sn[0], t), window.localStorage.setItem(Fa, String(za));
	} catch {}
}
Va(), u(!0);
var Ha = !1, Ua = null, B = null;
if (z) try {
	B = La ? new Xt() : Xt.restore(Ua = window.localStorage.getItem(Ba), () => {
		Ha = !0;
	});
} catch {
	B = new Xt();
}
if (ja && Aa.get("debug") === "1" && B) {
	let e = Aa.get("scenario");
	if (e === "death" && (B.hp = 0, B.deathReason = "Kiểm tra hồi sinh"), e === "character") {
		let e = B.survival;
		e.gainXp(2200);
		for (let t of [
			"rough_axe",
			"wood_sword",
			"stone_pick",
			"wood_bow",
			"fishing_rod",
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
		e.equip(e.gear.find((e) => e.id === "bark_vest").uid), e.selectHand("weapon"), B.supplies.wood = 21, B.homestead.add(B.supplies, "wheat_seed", 6), B.homestead.add(B.supplies, "stone_arrow", 30), B.homestead.add(B.supplies, "wood_grub", 12);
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
var Wa = (() => {
	try {
		return z && !La ? new bi(window.localStorage, Ba, crypto.randomUUID(), Ua) : null;
	} catch {
		return null;
	}
})(), V = null, Ga = R("viewport"), Ka = R("preset-select"), qa = R("avatar-select"), Ja = "lam";
try {
	Ja = Cr(window.localStorage.getItem("openworld-avatar-v2"));
} catch {}
B && (Ja = B.avatar), qa.value = Ja;
var Ya = R("seed-input"), Xa = R("random-seed"), Za = R("respawn-btn"), Qa = R("cam-toggle-btn"), $a = R("weather-btn"), eo = R("normal-btn"), to = R("sun-btn"), no = R("save-btn"), ro = R("save-status"), io = new Ai({
	getItem: (e) => window.localStorage.getItem(e),
	setItem: (e, t) => window.localStorage.setItem(e, t)
}), ao = !0, oo = 0;
eo.addEventListener("click", () => {
	ao = !ao, eo.textContent = ao ? "Ánh sáng: Normal map" : "Ánh sáng: Sprite phẳng", eo.setAttribute("aria-pressed", String(ao));
}), to.addEventListener("click", () => {
	oo += Math.PI / 4;
});
var so = R("telemetry"), co = R("preset-desc"), lo = R("resource-feed");
for (let e of Object.values(Ge)) {
	let t = document.createElement("option");
	t.value = e.id, t.textContent = e.name, Ka.appendChild(t);
}
var H = new pr({
	antialias: !1,
	powerPreference: "high-performance"
});
H.setPixelRatio(1);
var uo = 1;
function fo() {
	let e = zt(window.innerWidth, window.innerHeight);
	H.setSize(Math.max(1, Math.round(e.width * uo)), Math.max(1, Math.round(e.height * uo)), !1);
}
fo(), H.domElement.style.width = "100%", H.domElement.style.height = "100%", H.domElement.style.imageRendering = "pixelated", H.shadowMap.enabled = !0, H.shadowMap.type = 1, H.shadowMap.autoUpdate = !1, H.shadowMap.needsUpdate = !0, H.info.autoReset = !1, H.toneMapping = 4, H.toneMappingExposure = 1.12, Ga.appendChild(H.domElement);
var po = new ar();
po.enabled = !0;
var U = new a(), W = new ji();
U.add(W.root);
var G = new Ei(H.domElement);
G.maxIsoZoom = 20, G.isoZoom = 11, G.resize(), G.isoCamera.layers.enable(1), G.perspCamera.layers.enable(1);
var mo = new Di();
U.add(mo.root), mo.root.layers.set(1);
var ho = 0, go = B ? 1 - O.smoothstep(B.survival.sunlight, -.15, .22) : 0, _o = B && B.survival.weather !== "clear" ? 1 : 0, vo = +!!["rain", "snow"].includes(B?.survival.weather ?? ""), yo = new Re("#101921"), bo = new Re();
function xo() {
	ho = (ho + 1) % 3, mo.root.visible = ho === 2, $a.textContent = [
		"Trời: Ban ngày",
		"Trời: Ban đêm",
		"Trời: Đêm mưa"
	][ho], $a.setAttribute("aria-label", $a.textContent + ". Bấm để đổi thời tiết");
}
$a.addEventListener("click", xo);
var So = new f("#b7dcff", "#596e45", .85);
So.layers.enable(1), U.add(So);
var Co = new o("#e3f0ff", .8);
Co.layers.set(1), U.add(Co, Co.target);
var K = new o("#fff2d6", 2.1);
K.castShadow = !0, K.shadow.mapSize.set(2048, 2048), K.shadow.camera.near = 5, K.shadow.camera.far = 220;
var wo = 55;
K.shadow.camera.left = -55, K.shadow.camera.right = wo, K.shadow.camera.top = wo, K.shadow.camera.bottom = -55, K.shadow.bias = -5e-4, U.add(K), U.add(K.target);
var To = new y(260, 24, 16), Eo = new Float32Array(To.attributes.position.count * 3);
To.setAttribute("color", new fe(Eo, 3));
var Do = new j({
	vertexColors: !0,
	side: 1,
	fog: !1,
	depthWrite: !1
}), Oo = new k(To, Do);
Oo.renderOrder = -1e3, U.add(Oo);
var ko = wi();
Oo.add(ko);
var Ao = Ti();
Oo.add(Ao);
var jo = new Ci();
U.add(jo.root);
function Mo(e, t) {
	let n = To.attributes.position, r = To.attributes.color, i = new Re(e), a = new Re(t), o = new Re();
	for (let e = 0; e < n.count; e++) {
		let t = O.clamp((n.getY(e) + 20) / 220, 0, 1);
		o.copy(a).lerp(i, t), r.setXYZ(e, o.r, o.g, o.b);
	}
	r.needsUpdate = !0;
}
var No = new si(), Po = {
	x: 0,
	y: 0
}, Fo = new ui(H.domElement);
U.add(Fo.root);
var Io = !1;
H.domElement.addEventListener("pointerenter", (e) => {
	Io = e.pointerType !== "touch";
}), H.domElement.addEventListener("pointerleave", () => {
	Io = !1, Fo.hide(), No.show(null, 0, 0);
});
var Lo = new T(240, 240, 4, 4);
Lo.rotateX(-Math.PI / 2);
var Ro = new Le({
	color: "#2baee0",
	map: re(),
	transparent: !0,
	opacity: .38,
	depthWrite: !1,
	roughness: .2,
	metalness: .1
});
Gr(Ro);
var zo = new k(Lo, Ro);
zo.receiveShadow = !0, U.add(zo);
var q = Ge["video-grove"], Bo = _n, Vo, J = null, Y = null, X = null, Ho = z, Uo = !1;
function Wo(e) {
	let t = document.createElement("div");
	t.className = "toast", t.textContent = e, lo.appendChild(t), setTimeout(() => t.remove(), 1800);
}
function Go(e = !1) {
	if (!X || !J) return;
	if (La) {
		ro.textContent = "Xem thử riêng · không ghi bản lưu";
		return;
	}
	if (B) {
		if (V?.isTestMode) {
			ro.textContent = "Mode Test · không ghi bản lưu";
			return;
		}
		if (!V?.hasStarted) return;
		if (Wa && !Wa.isCurrent()) {
			if (Wa.write(JSON.stringify(B.snapshot())) === "error") {
				ro.textContent = "Không thể ghi bộ nhớ trình duyệt · tiến trình đang giữ trong phiên này";
				return;
			}
			V?.pauseForSaveConflict(), ro.textContent = "Tab khác đã cập nhật hành trình · phiên này giữ trong bản phục hồi";
			return;
		}
		V?.cave.active ? V.cave.save(X) : B.story.dream.active ? B.story.dream.local = [X.root.position.x, X.root.position.z] : B.indoors ? B.activeHomestead.local = [X.root.position.x, X.root.position.z] : B.position = [X.root.position.x, X.root.position.z], B.avatar = Ja;
		for (let e of J.removed) B.removed.add(e);
		try {
			let t = Wa?.write(JSON.stringify(B.snapshot())) ?? "error";
			if (t === "error") throw Error("Storage unavailable");
			if (t === "conflict") {
				V?.pauseForSaveConflict();
				return;
			}
			ro.textContent = "Hành trình đã lưu trên trình duyệt", e && Wo("Đã lưu hành trình");
		} catch {
			ro.textContent = "Chưa ghi được bản lưu; tiến trình đang giữ trong phiên chơi", (e || !Uo) && Wo("Không ghi được bản lưu trên trình duyệt"), Uo = !0;
		}
		return;
	}
	let t = io.save({
		presetId: q.id,
		seed: Bo,
		removed: [...J.removed],
		position: [X.root.position.x, X.root.position.z],
		savedAt: Date.now()
	});
	ro.textContent = t ? "Đã lưu trên trình duyệt" : "Chưa lưu được", e ? Wo(t ? "Đã lưu thế giới và vị trí" : io.error) : !t && !Uo && Wo(io.error), Uo = !t;
}
no.addEventListener("click", () => Go(!0)), window.setInterval(() => Go(), 5e3), window.addEventListener("pagehide", () => Go()), window.addEventListener("storage", (e) => {
	e.key === Ba && Wa && !Wa.isCurrent() && (V?.hasStarted ? Go() : location.reload());
}), document.addEventListener("visibilitychange", () => {
	document.hidden && Go();
});
function Ko(e, t) {
	Ho = z, Go(), V?.dispose(), V = null, W.reset(), G.impact.reset(), q = Ge[e] ?? Ge["meadow-isle"];
	let n = q.id === "video-grove";
	if (n && (q = {
		...q,
		terrain: {
			...q.terrain,
			forestLandscape: !0,
			generationVersion: B?.worldGeneration ?? 2,
			maxHeight: 16,
			hasRiver: !0,
			palette: {
				...q.terrain.palette,
				grassLow: "#78c94e",
				grassHigh: "#64b544",
				cliffRock: "#805b47"
			}
		},
		atmosphere: {
			...q.atmosphere,
			hemiSky: "#e3f1d5",
			hemiGround: "#66834b",
			hemiIntensity: 1.22
		}
	}), Bo = t, Ka.value = q.id, Ya.value = String(Bo), co.textContent = q.subtitle, J && (U.remove(J.root), J.dispose()), Y) {
		U.remove(Y.group);
		let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
		Y.group.traverse((n) => {
			if (n instanceof k && e.add(n.geometry), n instanceof k || n instanceof x) for (let e of Array.isArray(n.material) ? n.material : [n.material]) t.add(e);
		});
		for (let t of e) t.dispose();
		for (let e of t) e.map?.dispose(), e.dispose();
	}
	X && (U.remove(X.root), X.dispose());
	let r = q.atmosphere;
	Mo(r.skyTop, r.skyBottom), U.fog = new p(r.fogColor, r.fogNear, r.fogFar), U.background = new Re(r.fogColor), So.color.set(r.hemiSky), So.groundColor.set(r.hemiGround), So.intensity = r.hemiIntensity, K.color.set(r.sunColor), K.intensity = r.sunIntensity, Ro.color.set(n ? "#6ba9c0" : q.terrain.palette.waterSurface), zo.position.y = q.terrain.waterLevel, B && (q.terrain.chapterOne = !0, q.terrain.preservedTowns = Ye(Bo, B.realm.houses.values(), B.realm.townLayouts));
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
	if (B && !ja) try {
		let e = _i(localStorage, Bo), t = e.some((e) => e.y === void 0) ? new Je({
			...q.terrain,
			generationVersion: 1
		}, Bo, i) : null;
		for (let n of e) i.push({
			x: n.x,
			z: n.z,
			y: n.y ?? t.heightAt(n.x, n.z),
			radius: 4
		});
	} catch {}
	if (Vo = new Je(q.terrain, Bo, i), B?.pendingTerrainMigration) {
		for (let e of B.loot.items) e.space === "outside" && (e.y = Math.max(Vo.heightAt(e.x, e.z), q.terrain.waterLevel - .4));
		B.pendingTerrainMigration = !1;
	}
	J = new Lr(Vo, n ? En() : q.props, hr, n ? (e, t) => Math.hypot(e, t) < 14 || !!B?.farm.at(e, t) || !!B?.structures.some((n) => Math.hypot(e - n.x, t - n.z) < 3) || !!B?.house && Math.hypot(e - B.house.x, t - B.house.z) < 6 || !!V?.realmWorld.clearAt(e, t) || !!V?.landmarks.clearAt(e, t) || !!V?.sites.clearAt(e, t) || !!V?.cave.clearAt(e, t) || Math.hypot(e - 16, t + 8) < 5 || i.some((n) => Math.hypot(e - n.x, t - n.z) < n.radius) || !!B?.nodes.some((n) => !n.removed && Math.hypot(e - n.x, t - n.z) < 3) : void 0);
	let a = z ? null : io.get(q.id, Bo);
	for (let e of B?.removed ?? a?.removed ?? []) J.removed.add(e);
	U.add(J.root);
	let [o, s] = B?.position ?? a?.position ?? [2.4, 2.4];
	J.update(o, s), Y = pe(Vo), z && (Y.group.traverse((e) => {
		e instanceof k && (e.visible = !1);
	}), Y.crystalLight.color.set("#9ff3ec")), Y.crystalLight.layers.enable(1), U.add(Y.group), X = new vn(q.character, Ja), X.placeAt(o, s, Vo), U.add(X.root), B && (V = new ka(B, Vo, {
		admin: Ma?.adventureAdmin === !0,
		slotKey: Ba,
		player: () => X,
		colliders: () => J.getActiveColliders(),
		nearbyColliders: (e, t, n) => J.getNearbyColliders(e, t, n),
		save: () => Go(),
		toast: Wo,
		harvest: (e) => J.beginHarvestAt(e.x, e.z, X.root.position.x, X.root.position.z, X.root.position.y)
	}), U.add(V.root), U.add(V.interior.root, V.realmWorld.roomRoot, V.cave.root, V.cave.portal), B.indoors || (V.cave.restore(X), B.caveActive = V.cave.active), B.story.dream.active ? X.placeAt(B.story.dream.local[0], B.story.dream.local[1], V.movementTerrain) : B.indoors && X.placeAt(B.activeHomestead.local[0], B.activeHomestead.local[1], V.movementTerrain)), ro.textContent = a ? "Đã khôi phục tiến trình của seed này" : "Tự động lưu mỗi 5 giây";
}
var qo = io.active;
so.textContent = "Đang tải cây và nhân vật mới...";
try {
	await Qt(!0);
} catch (e) {
	console.error("Sprite asset loading failed", e), Wo("Chưa tải được bộ asset mới; đang dùng hình dự phòng");
}
Ko(z ? "video-grove" : qo && Ge[qo.presetId] ? qo.presetId : q.id, z ? _n : qo && Ge[qo.presetId] ? qo.seed : Bo);
var Jo = !1;
function Yo(e) {
	try {
		return window.localStorage.getItem(Pa[e - 1]);
	} catch {
		return null;
	}
}
function Xo(e) {
	if (!e) return "Ô trống · sẵn sàng tạo thế giới";
	try {
		let t = JSON.parse(e), n = 8 + Math.max(0, Number(t.survival?.elapsed) || 0) * 24 / Nn, r = 1 + Math.floor(n / 24), i = Math.floor(n % 24), a = Number.isFinite(t.savedAt) ? new Date(t.savedAt).toLocaleDateString("vi-VN") : "đã lưu";
		return `Ngày ${r} · ${String(i).padStart(2, "0")}:00 · ${a}`;
	} catch {
		return "Bản lưu cần kiểm tra";
	}
}
function Zo() {
	if (!z) return;
	let e = document.getElementById("save-slots");
	if (!e) return;
	e.replaceChildren();
	let t = Yo(za), n = R("play-adventure"), r = R("new-adventure"), i = R("delete-adventure-slot"), a = R("save-slot-message");
	for (let t = 1; t <= 3; t++) {
		let n = Yo(t), r = document.createElement("button");
		r.type = "button", r.className = "save-slot" + (t === za ? " active" : "") + (n ? "" : " empty"), r.innerHTML = `<strong>Ô lưu ${t}${t === za ? " · đang chọn" : ""}</strong><small>${Xo(n)}</small>`, r.disabled = t === za, r.onclick = () => {
			let e = new URL(location.href);
			e.searchParams.set("slot", String(t)), location.assign(e.toString());
		}, e.append(r);
	}
	let o = t !== null;
	n.disabled = !o || Ha || Ho, n.textContent = o ? "Chơi tiếp" : "Chưa có bản lưu", r.disabled = o || Ho, i.hidden = !o, i.disabled = !o, a.textContent = Ha ? "Ô này có dữ liệu không đọc được. Bạn có thể chọn ô khác hoặc xóa bản lưu này." : o ? `Ô ${za} đã có thế giới. Muốn tạo thế giới mới, hãy xóa bản lưu ô này trước.` : `Ô ${za} đang trống. Chọn Chơi mới để tạo và lưu thế giới đầu tiên.`;
}
if (z && La) {
	R("save-slot-panel").hidden = !0, R("new-adventure").hidden = !0;
	let e = document.createElement("a");
	e.href = "/adventure.html", e.textContent = "Trở về chọn thế giới", document.querySelector(".menu-links")?.append(e);
}
if (z && !La) {
	if (R("save-slot-help").textContent = Na ? "Ba ô lưu của " + Ma.displayName : "Ba ô lưu trên trình duyệt này", Ma?.id != null) {
		let e = document.createElement("a"), t = new URL(location.href);
		Na ? t.searchParams.set("saves", "local") : t.searchParams.delete("saves"), e.href = t.href, e.textContent = Na ? "Mở bản lưu cũ trên máy" : "Mở bản lưu tài khoản", document.querySelector(".menu-links")?.append(e);
	}
	Zo(), R("new-adventure").addEventListener("click", () => {
		if (!Yo(za) && B) try {
			let e = Wa?.write(JSON.stringify(B.snapshot()));
			if (e !== "saved") {
				R("save-slot-message").textContent = e === "conflict" ? "Ô lưu đã thay đổi ở tab khác. Tải lại trang để tiếp tục." : "Không ghi được ô lưu.";
				return;
			}
			Jo = !0, Zo();
			let t = R("play-adventure");
			t.disabled = !1, t.textContent = "Bắt đầu thế giới mới", t.click();
		} catch {
			R("save-slot-message").textContent = "Không tạo được bản lưu trong trình duyệt này.";
		}
	}), R("delete-adventure-slot").addEventListener("click", () => {
		if (Yo(za) && window.confirm(`Xóa toàn bộ thế giới trong ô ${za}? Hành động này không thể hoàn tác.`)) try {
			if (!Wa?.isCurrent()) {
				location.reload();
				return;
			}
			window.localStorage.removeItem(Ba), !Na && za === 1 && window.localStorage.removeItem(yn), location.reload();
		} catch {
			R("save-slot-message").textContent = "Không xóa được bản lưu.";
		}
	});
}
qa.addEventListener("change", () => {
	if (Ja = Cr(qa.value), X) {
		let e = X;
		X = new vn(q.character, Ja), X.root.position.copy(e.root.position), X.velocityY = e.velocityY, X.grounded = e.grounded, U.remove(e.root), e.dispose(), U.add(X.root), W.reset();
	}
	if (B) B.avatar = Ja, Go();
	else try {
		window.localStorage.setItem("openworld-avatar-v2", Ja);
	} catch {}
});
var Qo = new ue(), $o = new Ce(), Z = new S(), es = {
	x: 0,
	y: 0
}, ts = null, ns = 0, rs = () => !!V?.building && [
	"fence",
	"stone_path",
	"irrigation_canal",
	"wood_bridge",
	"stone_bridge"
].includes(V.buildKind);
G.allowPrimaryDrag = () => !rs();
function is(e) {
	Po.x = e.clientX, Po.y = e.clientY, Qo.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
}
function as(e) {
	$o.setFromCamera(Qo, G.activeCamera);
	let t = V?.movementTerrain ?? Vo;
	return ci($o.ray, t, !V?.indoors, e);
}
H.domElement.addEventListener("pointerdown", (e) => {
	e.button === 0 && (Fo.click(performance.now() / 1e3), es = {
		x: e.clientX,
		y: e.clientY
	}, ts = null, is(e), rs() && X && as(Z) && (ts = Z.clone()));
}), H.domElement.addEventListener("pointermove", is), H.domElement.addEventListener("pointerenter", is), H.domElement.addEventListener("pointercancel", () => {
	ts = null;
}), H.domElement.addEventListener("pointerup", (e) => {
	if (e.button !== 0) return;
	let t = ts;
	if (ts = null, X && J && !X.isActing) {
		if (is(e), Math.hypot(e.clientX - es.x, e.clientY - es.y) > 6) t && rs() && as(Z) && V?.placeLine(t, Z);
		else if (as(Z)) {
			if (V?.click(Z, W)) return;
			let e = J.beginHarvestAt(Z.x, Z.z, X.root.position.x, X.root.position.z, X.root.position.y), t = e ? new S(e.x, e.y, e.z) : Z, n = t.clone().sub(X.root.position).setY(0).normalize();
			X.beginAction(t, e ? Ht(e.kind) : "attack"), e ? W.swing(e.x, e.y, e.z, n) : W.swing(X.root.position.x + n.x * 1.3, X.root.position.y, X.root.position.z + n.z * 1.3, n);
		}
	}
});
var Q = /* @__PURE__ */ new Set(), os = new yi(), ss = !1, cs = !1;
if (window.addEventListener("keydown", (e) => {
	if (V?.storyInput(e)) {
		Q.clear(), cs = !1;
		return;
	}
	if (e.code === "Escape" && V && !e.repeat) {
		V.togglePause(), Q.clear(), cs = !1;
		return;
	}
	if (document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLSelectElement || document.activeElement instanceof HTMLTextAreaElement || document.activeElement?.getAttribute("contenteditable") === "true") return;
	let t = e.code;
	t === "KeyK" && V && !e.repeat ? (V.toggleJournal(), Q.clear(), cs = !1) : t === "KeyM" && V && !e.repeat ? (V.toggleMap(), Q.clear(), cs = !1) : t === "KeyI" && V && !e.repeat ? (V.toggleInventory(), Q.clear(), cs = !1) : V?.paused || (t === "KeyX" && !e.repeat && V && !V.paused && (ss = !0), (t === "Space" || t.startsWith("Arrow")) && e.preventDefault(), V && !e.repeat && (t === "KeyC" && V.toggleInventory(), t === "KeyB" && V.toggleBuild(), t === "KeyH" && V.heal(), t === "KeyF" && !e.repeat && V.drinkAtWater(), /^Digit[1-9]$/.test(t) && V.useSlot(Number(t.slice(-1))), t === "KeyG" && (V.interact(), W.reset()), t === "KeyR" && !e.repeat && (V.building ? V.rotateBuild() : V.pickup())), t === "Space" && !e.repeat && (cs = !0), t === "KeyQ" && !e.repeat && (V ? V.switchHand() : G.rotateStep(Math.PI * .25)), t === "KeyE" && !e.repeat && G.rotateStep(-Math.PI * .25), t === "KeyN" && !e.repeat && !z && xo(), t === "KeyL" && !e.repeat && !z && (oo += Math.PI / 4), Q.add(t));
}), window.addEventListener("keyup", (e) => {
	Q.delete(e.code), V?.storyRelease(e);
}), window.addEventListener("blur", () => {
	Q.clear(), cs = !1, V && !V.paused && V.togglePause();
}), Ka.addEventListener("change", () => {
	let e = Ge[Ka.value];
	e && Ko(e.id, e.defaultSeed);
}), Xa.addEventListener("click", () => {
	let e = Math.floor(1e3 + Math.random() * 89999);
	Ko(q.id, e);
}), document.getElementById("preview-origin")?.addEventListener("click", () => Ko("video-grove", _n)), Ya.addEventListener("change", () => {
	let e = Number.parseInt(Ya.value, 10);
	Number.isInteger(e) && e > 0 && e <= 2147483647 && Ko(q.id, e);
}), Za.addEventListener("click", () => {
	X && X.placeAt(2.4, 2.4, Vo);
}), Qa.hidden = G.fixedAngle, Qa.addEventListener("click", () => {
	let e = G.toggleMode() === "isometric" ? "Góc nhìn: ô vuông" : "Góc nhìn: sau nhân vật";
	Qa.textContent = e;
	let t = document.getElementById("adventure-camera-mode");
	t && (t.textContent = e);
}), z && !G.fixedAngle) {
	let e = document.createElement("button");
	e.id = "adventure-camera-mode", e.type = "button", e.textContent = "Góc nhìn: ô vuông", e.onclick = () => Qa.click(), document.querySelector("#adventure-menu .menu-card")?.append(e);
}
window.addEventListener("resize", () => {
	G.resize(), fo();
});
var ls = z && Aa.get("debug") === "1" ? new gi(H, () => ({
	seed: Vo.seed,
	position: X?.root.position.toArray(),
	hour: B?.survival.hour,
	weather: B?.survival.weather,
	biome: X ? Vo.biomeLabelAt(X.root.position.x, X.root.position.z) : "",
	quality: M.quality,
	bloom: M.bloom,
	activeChunks: J?.activeChunkCount,
	pendingChunks: J?.pendingChunkCount
}), () => !!J && J.pendingChunkCount === 0) : null, us = G.isoZoom, ds = z && di(Aa) && B ? new mi(Aa, {
	canvas: H.domElement,
	apply: (e) => {
		let t = pi(e);
		V.reviewMapAt({
			...t,
			y: 0
		});
		let n = vi(32, innerWidth / innerHeight, Math.PI / 6, M.quality === "low").maxZoom;
		G.resetIsometric(e.zoom === "far" ? n : Math.min(us, n), X.root.position), G.update(X.root.position, 1, Vo), W.reset(), F.suspend();
	},
	pinClock: (e) => {
		B.survival.elapsed = ((e.day - 1) * 24 + e.hour - 8) / 24 * Nn, B.survival.weather = "clear", B.survival.weatherRemaining = 600;
	},
	ready: () => !!J && J.activeChunkCount >= 9 && J.pendingChunkCount === 0 && !V?.mapReviewStats.flowers.pending,
	metadata: () => ({
		build: document.querySelector("script[src*=\"/openworld/openworld.js\"]")?.getAttribute("src"),
		seed: Vo.seed,
		generation: B.worldGeneration,
		position: X?.root.position.toArray(),
		hour: B.survival.hour,
		day: B.survival.day,
		weather: B.survival.weather,
		zoom: G.isoZoom,
		yaw: G.yaw,
		viewport: [innerWidth, innerHeight],
		logicalPixels: [H.domElement.width, H.domElement.height],
		settings: { ...M },
		chunks: {
			active: J?.activeChunkCount,
			pending: J?.pendingChunkCount
		},
		visuals: V?.mapReviewStats
	})
}) : null;
ds && (H.debug.onShaderError = (e, t, n, r) => {
	let i = {
		program: e.getProgramInfoLog(t),
		vertex: e.getShaderInfoLog(n),
		fragment: e.getShaderInfoLog(r)
	};
	console.error("Map review shader error", i), ds.shaderError(i);
});
var fs = new ue(), ps = new ue(), ms = new S(), hs = new S();
document.addEventListener("visibilitychange", () => F.suspend());
var gs = 0, _s = 0, vs = 0, ys = 0, bs = 0, xs = 0, Ss = performance.now(), $ = {
	frames: 0,
	ms: 0,
	maxMs: 0,
	over33: 0,
	maxCpu: 0,
	maxRender: 0,
	waitSpikes: 0,
	regions: /* @__PURE__ */ new Set()
}, Cs = document.createElement("output");
Cs.id = "performance-trip", Cs.hidden = Aa.get("debug") !== "1", document.querySelector("#adventure-menu .menu-card")?.append(Cs);
var ws = [], Ts = 0, Es = document.createElement("output");
Es.id = "performance-readout", Es.hidden = new URLSearchParams(location.search).get("debug") !== "1", document.querySelector("#adventure-menu .menu-card")?.append(Es);
var Ds = document.createElement("output");
if (Ds.id = "forest-performance-capture", Ds.hidden = Aa.get("debug") !== "1", document.querySelector("#adventure-menu .menu-card")?.append(Ds), Aa.get("debug") === "1") {
	let e = document.createElement("select");
	e.setAttribute("aria-label", "Cảnh đo hiệu năng");
	for (let t of [
		"Rừng dày",
		"Bến Lau",
		"Đầm Lầy",
		"Boss VFX",
		"Đồng Hoa Lam Tinh",
		"Cổng Nguyệt",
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
		F.start(e.value, {
			build: document.querySelector("script[src*=\"/openworld/openworld.js\"]")?.getAttribute("src"),
			canvasPixels: [H.domElement.width, H.domElement.height],
			browser: navigator.userAgent,
			cpuThreads: navigator.hardwareConcurrency,
			seed: Vo.seed,
			generation: B?.worldGeneration,
			viewport: [innerWidth, innerHeight],
			pixelRatio: devicePixelRatio,
			settings: { ...M }
		}), ws.length = 0, Ts = 0, $.frames = $.ms = $.maxMs = $.over33 = $.maxCpu = $.maxRender = $.waitSpikes = 0, $.regions.clear(), Cs.textContent = "", Es.textContent = "Đang chờ lượt đo mới";
	}, document.querySelector("#adventure-menu .menu-card")?.append(t);
}
var Os = 0, ks = 0, As = 60, js = B?.indoors ?? !1, Ms = 0, Ns = ao, Ps = 0, Fs = 0, Is = 0, Ls = !0;
function Rs(e) {
	requestAnimationFrame(Rs), ds?.beforeFrame();
	let t = performance.now();
	if (H.info.reset(), (!z || !V?.hasStarted || V.paused || document.hidden) && F.suspend(), Ds.textContent !== F.status && (Ds.textContent = F.status), Es.hidden = Aa.get("debug") !== "1" && !M.showFps, document.hidden || V?.paused && J?.pendingChunkCount === 0 && e - gs < 100) {
		Ss = e;
		return;
	}
	gs = e;
	let n = e - Ss;
	if (z && V?.hasStarted && !V.paused && !document.hidden && (F.frame({
		ms: n,
		cpu: vs,
		render: ys,
		calls: bs,
		triangles: xs,
		geometries: H.info.memory.geometries,
		textures: H.info.memory.textures
	}), $.frames++, $.ms += n, $.maxMs = Math.max($.maxMs, n), $.maxCpu = Math.max($.maxCpu, vs), $.maxRender = Math.max($.maxRender, ys), n > 33 && ($.over33++, vs + ys < 16 && $.waitSpikes++), X && !V.indoors && $.regions.add(Math.floor(X.root.position.x / 28) + "," + Math.floor(X.root.position.z / 28)), ws.push(n), ws.length > 600 && ws.shift(), ++Ts % 60 == 0)) {
		Cs.textContent = "Toàn lượt đo: " + $.frames + " khung · " + $.regions.size + " vùng đã đi qua · " + Math.round($.frames * 1e3 / $.ms) + " FPS TB · lớn nhất " + $.maxMs.toFixed(1) + " ms · " + $.over33 + " khung >33 ms · CPU max " + $.maxCpu.toFixed(1) + " ms · render max " + $.maxRender.toFixed(1) + " ms · " + $.waitSpikes + " khoảng chờ dài với công việc <16 ms";
		let e = [...ws].sort((e, t) => e - t);
		Es.textContent = "Khung hình thực: " + Math.round(1e3 * ws.length / ws.reduce((e, t) => e + t, 0)) + " FPS TB · trung vị " + Math.round(1e3 / (e[Math.floor(e.length * .5)] || 16.7)) + " FPS · p95 " + e[Math.floor(e.length * .95)].toFixed(1) + " ms · lớn nhất " + e.at(-1).toFixed(1) + " ms · " + ws.length + " mẫu · CPU " + vs.toFixed(1) + " ms · render " + ys.toFixed(1) + " ms · " + bs + " lệnh vẽ";
	}
	let r = Math.min(.05, n / 1e3);
	if (M.quality === "low" && uo !== .75) uo = .75, fo();
	else if (M.quality === "high" && !V?.paused && !ds && (Ps += Math.min(100, n), Fs++, Ps >= 2400)) {
		let e = Ps / Fs;
		Is = e < 20 ? Is + 1 : 0;
		let t = e > 30 ? Math.max(.75, uo - .125) : Is >= 3 ? Math.min(1, uo + .125) : uo;
		t !== uo && (uo = t, fo(), Is = 0), Ps = Fs = 0;
	}
	let i = V ? V.simulationDelta(r) : r;
	Ss = e, Os += Math.max(0, n) / 1e3, ks++, Os >= .4 && (As = Math.round(ks / Os), Os = 0, ks = 0);
	let a = 0, o = 0;
	(Q.has("KeyW") || Q.has("ArrowUp")) && (o += 1), (Q.has("KeyS") || Q.has("ArrowDown")) && --o, (Q.has("KeyA") || Q.has("ArrowLeft")) && (a += 1), (Q.has("KeyD") || Q.has("ArrowRight")) && --a;
	let s = os.sample(z ? navigator.getGamepads?.().find((e) => e?.connected) ?? null : null);
	if (a += s.x, o += s.z, !V?.magicPad(s)) for (let e of s.pressed) V?.inventoryPad(e) || (e === 9 && V?.togglePause(), e === 8 && V?.toggleInventory(), e === 5 && V?.toggleMap(), V?.paused || (e === 0 && (cs = !0), e === 1 && (ss = !0), e === 2 && V?.interact(), e === 3 && V?.pickup(), e === 7 && V?.gamepadAction(W)));
	s.look && V && !V.paused && G.rotateStep(-s.look * i), fs.set(a, o), fs.lengthSq() > 1 && fs.normalize();
	let c = Q.has("ShiftLeft") || Q.has("ShiftRight") || s.sprint;
	if (X && J && Y) {
		let t = V?.indoors ?? !1, n = V?.movementTerrain ?? Vo;
		if (!t) {
			let e = vi(G.isoZoom, innerWidth / innerHeight, G.pitch, M.quality === "low");
			z && (G.maxIsoZoom = e.maxZoom, G.isoZoom > e.maxZoom && (G.isoZoom = e.maxZoom, G.resize())), J.viewRadius = z ? e.radius : Math.min(4, Math.max(2, Math.ceil(Math.max(G.isoZoom / Math.sin(G.pitch), G.isoZoom * innerWidth / innerHeight) * 1.15 / 28) + 1)), J.update(X.root.position.x, X.root.position.z);
		}
		if (Ho && V) {
			let e = t || J.activeChunkCount >= 9, n = R("play-adventure"), r = R("new-adventure"), i = La || !!Yo(za);
			n.disabled = Ha || !e || !i && !Jo, r.disabled = !e || i, e ? (Ho = !1, B.dead || (n.textContent = Ha ? "Bản lưu không đọc được" : i ? "Chơi tiếp" : Jo ? "Bắt đầu thế giới mới" : "Chưa có bản lưu", r.textContent = i ? "Xóa ô để tạo mới" : "Chơi mới")) : B.dead || (n.textContent = "Đang vào khu rừng…", r.textContent = "Đang chuẩn bị…");
		}
		J.root.visible = !t, Y.group.visible = !t, zo.visible = !t, Oo.visible = !t, t !== js && (W.reset(), G.impact.reset(), G.update(X.root.position, 1, n), js = t);
		let a = [...t ? [] : J.getNearbyColliders(X.root.position.x, X.root.position.z, 6), ...V?.getColliders() ?? []];
		V?.steer(fs, G.yaw, i, W) && (cs = !0), ss && B && !V?.paused && !X.isSwimming && B.tryDodge(fs.lengthSq() > .01), ss = !1, B && (X.equippedWeapon = B.survival.weaponVisual, X.movementFactor = B.survival.moveFactor * B.dodge.multiplier, X.bodyArmor = !!B.survival.bodyItem, X.armorVisual = Object.fromEntries(B.survival.armorItems.map((e) => [P[e.id].slot, e.id]))), i > 0 && X.update(i, fs, G.yaw, c && (!B || B.survival.canSprint), cs && !V?.paused, n, a, B?.chapter.inFloatingGrove(X.root.position.x, X.root.position.z) ? 1.5 : 1), cs = !1;
		let o = X.root.position.x, s = X.root.position.z, l = e * .001;
		ce(l), Ue(o, s), $r(l), oe(q.terrain.waterLevel, !t), W.trackPlayer(X.root.position, X.grounded || X.isSwimming, X.isWading, q.terrain.waterLevel), zo.position.set(o, q.terrain.waterLevel + Math.sin(l * 1.4) * .03, s);
		let u = q.atmosphere.sunPosition, d = B?.survival.sunlight ?? 1, f = B ? (B.survival.hour - 6) / 24 * Math.PI * 2 : G.yaw + Math.PI + oo - Math.PI / 3, p = Math.hypot(u[0], u[2]);
		K.position.set(o + (B ? Math.cos(f) : Math.sin(f)) * p, X.root.position.y + (B ? Math.max(.08, d) * p : u[1]), s + (B ? Math.sin(f) : Math.cos(f)) * p), K.target.position.copy(X.root.position), K.target.updateMatrixWorld(), Y.crystalMesh.position.y = 1.65 + Math.sin(l * 2.2) * .14, Y.crystalMesh.rotation.y = l * .9, Y.crystalCapMesh.position.y = 3.2 + Math.sin(l * 2.2 + .8) * .1, Y.crystalCapMesh.rotation.y = -l * .35, Y.crystalLight.intensity = 4 + Math.sin(l * 3.5) * .6, Y.crystalGlow.position.y = Y.crystalMesh.position.y, Y.crystalGlow.material.opacity = .4 + Math.sin(l * 2.2) * .08 + go * .2, go = O.damp(go, B ? 1 - O.smoothstep(d, -.15, .22) : ho === 0 ? 0 : 1, B ? .6 : 3, i), _o = O.damp(_o, B && B.survival.weather !== "clear" ? 1 : 0, .25, i), vo = O.damp(vo, +!!["rain", "snow"].includes(B?.survival.weather ?? ""), .4, i), B && (mo.root.visible = vo > .01, mo.root.material.opacity = .32 * vo);
		let h = q.atmosphere;
		if (K.intensity = O.lerp(h.sunIntensity, .24, go) * (1 - _o * .55), t && (K.intensity = 0), K.color.set(h.sunColor).lerp(bo.set("#ffc18a"), B ? Math.max(0, 1 - Math.abs(d) * 3) * (1 - go) : 0), So.intensity = O.lerp(h.hemiIntensity, .38, go), t && (So.intensity = 1.1), So.color.set(h.hemiSky).lerp(bo.set("#617dac"), go), Do.color.setRGB(1, 1, 1).lerp(bo.set("#172432"), go), Do.color.multiplyScalar(1 - _o * .22), bo.set(h.fogColor).lerp(yo, go), t && bo.set("#0c1113"), U.background.copy(bo), U.fog.color.copy(bo), Y.crystalLight.intensity *= 1 + go * 2, Gt.value += i, ft.value = t || M.quality === "low" ? 0 : _o, ve.value = B?.survival.weather === "rain" ? 1.8 : B?.survival.weather === "snow" ? 1.3 : .8, mo.snow = B?.survival.weather === "snow", mo.root.material.color.set(mo.snow ? "#f2f5ff" : "#a1c4dc"), mo.update(i, X.root.position), t && (mo.root.visible = !1), B) {
			let e = Si(B.survival.hour);
			Mo("#" + e.top.getHexString(), "#" + e.bottom.getHexString()), K.color.copy(e.sun), K.intensity = t ? 0 : e.sunI * (1 - _o * .45), So.intensity = V?.cave.active ? .28 + M.caveBrightness * .7 : t ? 1.1 : e.hemiI * 1.18, bo.copy(t ? new Re("#0c1113") : e.fog), U.background.copy(bo), U.fog.color.copy(bo);
			let n = U.fog;
			n.near = t ? 120 : 60 + (J.viewRadius - .8) * 14, n.far = t ? 260 : 60 + J.viewRadius * 21, !t && B.survival.weather === "fog" && (n.near = Math.min(50, n.near), n.far = Math.min(85, n.far)), ko.material.opacity = go * .8, Ao.visible = go > .5, Ao.position.set(-Math.cos(f) * 170, 90, -Math.sin(f) * 170), Ao.lookAt(0, 0, 0), jo.update(i, X.root.position, go, t, B.structures);
		}
		G.update(X.root.position, r, n), Co.position.copy(K.position), Co.target.position.copy(X.root.position), Co.target.updateMatrixWorld(), Co.intensity = O.lerp(1.35, .3, go), t && (Co.intensity = 1.2), X.faceCamera(G.activeCamera), ze(G.activeCamera, X.root.position, H.getDrawingBufferSize(ps)), t || J.faceCamera(G.activeCamera);
		for (let e of J.updateActions(t ? 0 : i, (e) => {
			if (!B) return !0;
			let t = B.harvestHit(e.id, e.kind, e);
			return Wo(t.text), t.completed || (W.impact(e.x, e.y, e.z, e.kind), G.impact.trigger(.06), X.pauseOnImpact(), Go()), t.completed;
		})) W.impact(e.x, e.y, e.z, e.kind), G.impact.trigger(e.kind === "boulder" || e.kind === "ruin_pillar" ? .1 : .065), X.pauseOnImpact(), B || Wo(e.rewardText), Go();
		if (V?.update(i, X, G.activeCamera, W, G, r), B?.regrown.length) {
			for (let e of B.regrown.splice(0)) J.regrow(e.id, e.x, e.z), B.removed.delete(e.id);
			Go();
		}
		hs.copy(Y.group.position), hs.y += Y.crystalMesh.position.y, W.update(V?.paused ? 0 : r, G.activeCamera, hs), (e >= Ms || ao !== Ns) && (Ms = e + 250, Ns = ao, t || C(J.root, ao), V && C(V.root, ao), V && t && C(V.interior.root, ao)), C(X.root, ao), ms.copy(Co.position).sub(Co.target.position).normalize();
		let g = O.lerp(.26, 0, go);
		if (t || J.updateSpriteShadows(ms, g), X.updateSpriteShadow(ms, g), !Io || V?.paused || B?.dead) V?.updateBuildPreview(null), m(null), Fo.hide(), No.show(null, 0, 0), ns = 0;
		else if (e >= ns) {
			if (ns = e + 1e3 / 30, V?.updateBuildPreview(null), as(Z)) {
				let { gx: r, gz: i } = n.worldToGrid(Z.x, Z.z), a = n.preset.tileSize, o = (r + .5) * a, s = (i + .5) * a, c = n.heightAt(o, s);
				No.show(B && !V?.building ? oi(B, Z) : null, Po.x, Po.y);
				let l = V?.pointerAt(Z), u = t ? null : J.hoverAt(Z.x, Z.z);
				m(l?.target ?? u);
				let d = l?.state ?? (u ? "harvest" : "move"), f = {
					x: o,
					y: c,
					z: s
				};
				V?.building || V?.arrangingInterior ? (t && (f.x = Z.x, f.z = Z.z), d = V.updateBuildPreview(f) ? "build" : "blocked") : l?.target ? (f.x = l.target.x, f.z = l.target.z, f.y = n.heightAt(f.x, f.z)) : u && (f.x = u.x, f.z = u.z, f.y = n.heightAt(u.x, u.z)), !t && f.y < n.waterLevelAt(f.x, f.z) && (f.y = n.waterLevelAt(f.x, f.z), d === "move" && (d = "water")), Fo.update(f, d, !0, e / 1e3, H.domElement.height * Math.abs(G.activeCamera.projectionMatrix.elements[5]) * .5);
			} else m(null), Fo.hide(), No.show(null, 0, 0);
		}
		let _ = X.root.position;
		document.documentElement.style.setProperty("--health-vignette", String(B ? Math.max(0, (40 - B.hp) / 70) : 0)), document.documentElement.style.setProperty("--rot-vignette", String(B?.chapter.fogWarning(X.root.position) ?? 0));
		let v = Vo.biomeLabelAt(_.x, _.z), y = J.generator.distribution.labelAt(_.x, _.z), b = X.grounded ? X.isSwimming ? "Bơi" : X.isWading ? "Lội nước" : X.speed > .4 ? X.isSprinting ? "Chạy nhanh" : "Đi bộ" : "Đứng yên" : "Nhảy";
		so.textContent = `FPS: ${As} · Chunks: ${J.activeChunkCount}${J.pendingChunkCount ? ` (+${J.pendingChunkCount} đang tải)` : ""} · ${v} / ${y} · ${b} · (${_.x.toFixed(1)}, ${_.y.toFixed(1)}, ${_.z.toFixed(1)})`;
	}
	let l = G.activeCamera, u = M.quality !== "low" && !V?.indoors;
	u !== Ls && (H.shadowMap.enabled = u, Ls = u, H.shadowMap.needsUpdate = u), _s += r, u && _s >= .2 && (H.shadowMap.needsUpdate = !0, _s = 0);
	let d = performance.now();
	vs = d - t, po.setEffects(M.bloom && M.quality !== "low", !!B?.story.dream.active, d), po.begin(H);
	let f = U.background, p = l.layers.mask, h = U.matrixWorldAutoUpdate, g = l.matrixWorldAutoUpdate;
	try {
		l.layers.set(0), H.autoClear = !0, H.render(U, l), l.layers.set(1), H.autoClear = !1, U.background = null, U.matrixWorldAutoUpdate = !1, l.matrixWorldAutoUpdate = !1, H.render(U, l);
	} finally {
		U.background = f, l.layers.mask = p, U.matrixWorldAutoUpdate = h, l.matrixWorldAutoUpdate = g;
	}
	po.present(H), ys = performance.now() - d, bs = H.info.render.calls, xs = H.info.render.triangles, ls?.afterRender(), ds?.afterRender();
}
requestAnimationFrame(Rs);
