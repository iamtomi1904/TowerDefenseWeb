import { G as e, Gr as t, K as n, Kr as r, Lt as i, Ni as a, Sr as o, T as s, Tt as c, Y as l, Yi as u, _ as d, _n as f, an as p, bn as m, cn as ee, dt as te, in as h, it as ne, jt as re, ln as ie, v as ae, wi as g, xt as oe, y as se, z as ce, zt as le } from "./difficulty-CSVbBzxm.js";
import { $t as ue, Bt as de, Ht as fe, O as pe, Qt as me, S as he, V as ge, Vt as _e, Y as ve, Zt as ye, a as be, c as xe, fn as Se, hn as Ce, l as we, ln as Te, mn as Ee, n as De, o as Oe, ot as ke, s as Ae, t as je, yn as Me } from "./chunks-BIA6arYr.js";
// src/openworld/forest-overview.ts
var Ne = {
	beacon: "beacon-altar",
	cave: "prop_cave_mouth_l",
	village: "village_market",
	meadow: "nature_blue_bell",
	circle: "lm_council_table",
	tower: "lm_watchtower_ruin",
	lake: "lm_lake_shrine",
	bridge: "lm_bridge_old",
	camp: "prop_tent_torn",
	waterfall: "spirit_water_source",
	mountain: "summit-telescope",
	swamp: "nature_dead_tree_swamp",
	temple: "lm_sunken_shrine",
	hill: "nature_boulder",
	mother: "lm_mother_tree_awake",
	gate: "lm_border_gate",
	hollow: "lm_spirit_hollow",
	well: "lm_whisper_well",
	garden: "lm_petrified_person_a",
	floating: "lm_floating_stone_m",
	moon: "lm_moon_gate"
}, Pe = () => new Promise((e) => requestAnimationFrame(() => e())), Fe = class {
	root = new i();
	labels = document.createElement("div");
	markers = [];
	task;
	constructor(e) {
		this.root.visible = !1, Object.assign(this.labels.style, {
			position: "fixed",
			inset: "0",
			pointerEvents: "none",
			zIndex: "1"
		}), this.labels.hidden = !0, document.body.append(this.labels);
		for (let t of g) {
			let n = document.createElement("button");
			n.textContent = t.code, n.title = t.name, n.setAttribute("aria-label", "Xem " + t.code + " · " + t.name), Object.assign(n.style, {
				position: "absolute",
				font: "bold 11px system-ui",
				padding: "3px 5px",
				pointerEvents: "auto",
				transform: "translate(-50%,0)",
				borderRadius: "3px",
				background: "#15372de8"
			}), n.onclick = () => e(t.code), this.labels.append(n);
			let i = pe(t.code === "L12b" ? "lm_cave_crystal_entrance" : Ne[t.kind], t.kind === "mother" ? 64 : 42);
			this.root.add(i), this.markers.push({
				mesh: i,
				button: n,
				point: new r(t.x, 0, t.z)
			});
		}
		let t = document.createElement("button");
		t.textContent = a.name, t.setAttribute("aria-label", "Xem Hồ Bạc · Thượng nguồn Thác Tơ Bạc"), Object.assign(t.style, {
			position: "absolute",
			font: "bold 11px system-ui",
			padding: "3px 5px",
			pointerEvents: "auto",
			transform: "translate(-50%,0)",
			background: "#15372de8"
		}), t.onclick = () => e("L11"), this.labels.append(t);
		let n = new h(new m(0, 0), new p());
		n.visible = !1, this.root.add(n), this.markers.push({
			mesh: n,
			button: t,
			point: new r(a.x, 0, a.z)
		});
	}
	set visible(e) {
		this.root.visible = e, this.labels.hidden = !e;
	}
	ensure(e, t) {
		return this.task ??= this.build(e, t);
	}
	async build(e, t) {
		let n = -738, r = /* @__PURE__ */ new Float32Array(60516), i = /* @__PURE__ */ new Uint8Array(60516), a = /* @__PURE__ */ new Uint32Array(60516), o = {
			temperate: 6990677,
			wetland: 5406041,
			taiga: 14477286,
			highland: 9544074,
			dry: 13220473,
			coast: 11124092
		};
		for (let s = 0; s < 246; s++) {
			for (let t = 0; t < 246; t++) {
				let c = n + (t + .5) * 6, l = n + (s + .5) * 6, u = s * 246 + t, d = e.groundHeightAt(c, l), f = e.waterLevelAt(c, l);
				i[u] = +(d < f), r[u] = i[u] ? f : d, a[u] = i[u] ? 3578027 : o[e.biomeAt(c, l, d).id] ?? 6990677;
			}
			s % 8 == 0 && (t(Math.round(s / 246 * 70)), await Pe());
		}
		let s = [], c = [], l = new te(), u = (e, t, n, r, i, a = 1) => {
			l.setHex(i).multiplyScalar(a);
			for (let i of [
				e,
				t,
				n,
				e,
				n,
				r
			]) s.push(...i), c.push(l.r, l.g, l.b);
		};
		for (let e = 0; e < 246; e++) {
			for (let t = 0; t < 246; t++) {
				let o = e * 246 + t, s = n + t * 6, c = n + e * 6, l = r[o], d = a[o];
				u([
					s,
					l,
					c
				], [
					s,
					l,
					c + 6
				], [
					s + 6,
					l,
					c + 6
				], [
					s + 6,
					l,
					c
				], d);
				let f = t < 245 ? r[o + 1] : -6, p = e < 245 ? r[o + 246] : -6;
				l > f + .1 && u([
					s + 6,
					f,
					c
				], [
					s + 6,
					l,
					c
				], [
					s + 6,
					l,
					c + 6
				], [
					s + 6,
					f,
					c + 6
				], i[o] ? 6604752 : 7693385, .75), l > p + .1 && u([
					s,
					p,
					c + 6
				], [
					s + 6,
					p,
					c + 6
				], [
					s + 6,
					l,
					c + 6
				], [
					s,
					l,
					c + 6
				], i[o] ? 6604752 : 7693385, .88);
			}
			e % 12 == 0 && (t(70 + Math.round(e / 246 * 29)), await Pe());
		}
		let d = new ne();
		d.setAttribute("position", new re(s, 3)), d.setAttribute("color", new re(c, 3)), d.computeVertexNormals();
		let f = new ee({
			vertexColors: !0,
			side: 2
		});
		this.root.add(new h(d, f));
		for (let t of this.markers) t.point.y = e.groundHeightAt(t.point.x, t.point.z) + 2, t.mesh.position.copy(t.point);
		t(100);
	}
	update(e, t, n) {
		if (!this.root.visible) return;
		let r = [];
		for (let i of this.markers) {
			e.getWorldQuaternion(i.mesh.quaternion);
			let a = i.point.clone().project(e), o = (a.x * .5 + .5) * t, s = (-a.y * .5 + .5) * n, c = o, l = s;
			for (let [e, t] of [
				[0, 0],
				[-30, -16],
				[30, 16],
				[0, -27],
				[0, 27],
				[-50, 0],
				[50, 0],
				[-36, -40],
				[36, 40]
			]) if (c = o + e, l = s + t, !r.some((e) => Math.abs(e.x - c) < 42 && Math.abs(e.y - l) < 21)) break;
			r.push({
				x: c,
				y: l
			}), i.button.style.left = c + "px", i.button.style.top = l + "px", i.button.hidden = a.z < -1 || a.z > 1;
		}
	}
}, _ = {
	npc_elder_lau: "Già Lau",
	npc_elder_lau_keeper: "Già Lau · Người Giữ",
	npc_herbalist_mo: "Bà Mơ",
	npc_hunter_khai: "Khải",
	npc_smith_dong: "Đồng",
	npc_fisher_chai: "Lão Chài",
	npc_villager_a: "Dân làng nam",
	npc_villager_b: "Dân làng nữ",
	npc_moc_linh: "Mộc Linh",
	npc_moc_linh_elder: "Mộc Linh trưởng",
	npc_moc_linh_hide: "Mộc Linh · trốn"
}, Ie = class {
	root = new i();
	views = [];
	constructor() {
		this.show();
	}
	show(e = "") {
		this.clear();
		let t = Object.hasOwn(_, e) ? [e] : ["npc_villager_a", "npc_villager_b"];
		for (let [e, n] of t.entries()) for (let r = 0; r < 3; r++) {
			let i = _e(n, "walk", r, 0);
			if (!i) continue;
			let a = new m(2.8, 2.8);
			a.translate(0, 2.8 * (54 / 64 - .5), 0);
			let o = new h(a, ce(i.map, i.normalMap));
			o.position.set((e - (t.length - 1) / 2) * 6, 0, (r - 1) * 4), o.layers.set(1), this.root.add(o), this.views.push({
				id: n,
				direction: r,
				mesh: o
			});
		}
	}
	update(e, t, n) {
		for (let { id: r, direction: i, mesh: a } of this.views) {
			let o = _e(r, t, i, n);
			if (!o) continue;
			e.getWorldQuaternion(a.quaternion), a.material.map = o.map, a.material.normalMap = o.normalMap, a.material.userData.spriteNormalMap = o.normalMap;
			let s = o.glowMap ?? null;
			a.material.emissiveMap !== s && (a.material.emissiveMap = s, a.material.needsUpdate = !0), a.material.emissive.set(s ? "#9ff3ec" : "#000000"), a.material.emissiveIntensity = .5;
		}
	}
	clear() {
		for (let { mesh: e } of this.views) e.geometry.dispose(), e.material.dispose(), e.removeFromParent();
		this.views = [];
	}
	dispose() {
		this.clear(), this.root.removeFromParent();
	}
};
// src/openworld/scene-review-v32.ts
e(!0);
var v = document.getElementById("preview-loading");
oe.onStart = () => {
	v.textContent = "Đang tải hình…", v.dataset.ready = "false";
}, oe.onLoad = () => {
	v.textContent = "Đã tải hình", v.dataset.ready = "true";
};
var y = new o();
y.background = new te("#0c1113");
var b = new Me({ antialias: !1 });
b.setPixelRatio(1), b.toneMapping = 4, b.toneMappingExposure = 1.12, b.domElement.style.imageRendering = "pixelated", document.getElementById("scene").append(b.domElement);
var Le = new Te(), x = new f(-50, 50, 30, -30, .1, 400);
x.layers.enable(1);
var S = new le("#e7edce", "#5c6847", 1.2);
S.layers.enable(1), y.add(S);
var C = new c("#ffe5c0", 1.8);
C.position.set(-30, 60, 20), C.layers.enable(1), y.add(C), await fe(!0);
var w = {
	...ae["video-grove"].terrain,
	forestLandscape: !0,
	maxHeight: 16,
	hasRiver: !0,
	generationVersion: 2,
	chapterOne: !0
}, T = new se(w, 20261125), E = new be(T);
y.add(E.root);
var D = new ge(), O = new xe(T, D), k = new he(T, D);
y.add(O.root, O.roomRoot, k.root), T.platformHeightAt = (e, t, n) => O.dockHeight(e, t, n) ?? D.chapter.platformAt(e, t, n, T.preset.waterLevel, (e, t) => T.groundHeightAt(e, t));
var A = new je(T, ye(), De, (e, t) => O.clearAt(e, t) || Math.hypot(e, t) < 14);
y.add(A.root);
var j = document.createElement("span");
j.textContent = a.name, Object.assign(j.style, {
	position: "fixed",
	zIndex: "1",
	padding: "4px 8px",
	background: "#163d39dd",
	color: "#d8faf4",
	pointerEvents: "none",
	borderRadius: "4px",
	fontWeight: "bold"
}), j.hidden = !0, document.body.append(j);
var M = new Fe((e) => $(e));
y.add(M.root);
var N = new h(new m(240, 240), new ie({
	color: "#2baee0",
	map: s(),
	transparent: !0,
	opacity: .38,
	depthWrite: !1,
	roughness: .2,
	metalness: .1
}));
me(N.material), N.rotation.x = -Math.PI / 2, N.position.y = w.waterLevel, y.add(N);
var P = new ve();
P.space = "home";
var Re = () => [
	{
		id: "bed",
		kind: "bed",
		x: -5,
		z: -3
	},
	{
		id: "bench",
		kind: "workbench",
		x: 4,
		z: -3
	},
	{
		id: "chest",
		kind: "chest",
		x: -5,
		z: 2
	},
	{
		id: "fire",
		kind: "campfire",
		x: 4,
		z: 2
	}
];
P.interior.objects = Re();
var F = new we(T.preset, P);
y.add(F.root);
var I = new de(d, "lam");
y.add(I.root);
var L = new Ae(), ze = new Ae();
y.add(L.root, ze.root);
var R = /* @__PURE__ */ new Map();
for (let [e, t] of Object.keys(Ee).entries()) R.set(t, {
	id: t,
	species: t,
	x: (e % 5 - 2) * 4,
	y: 0,
	z: (Math.floor(e / 5) - 1.5) * 4,
	homeX: 0,
	homeZ: 0,
	hp: Ee[t].hp,
	state: "roam",
	timer: 0,
	phase: 0,
	face: 1,
	heading: Math.PI / 2
});
var z = new h(new m(38, 34), new ie({
	color: "#668e51",
	roughness: 1
}));
z.rotation.x = -Math.PI / 2, z.position.y = -.04, y.add(z);
var B = new i();
y.add(B);
var V = new Ie();
y.add(V.root);
var H = document.getElementById("npc-actor-preview");
for (let [e, t] of Object.entries(_)) {
	let n = document.createElement("option");
	n.value = e, n.textContent = t, H.append(n);
}
H.addEventListener("change", () => {
	V.show(H.value), $("villagers");
});
var U = document.getElementById("landmark-preview");
for (let e of g) {
	let t = document.createElement("option");
	t.value = e.code, t.textContent = e.code + " · " + e.name, U?.append(t);
}
var Be = document.getElementById("preview-hour"), Ve = document.getElementById("preview-awake"), W = document.getElementById("preview-bridge-position"), G = 1, He = 0, Ue = new t();
function We() {
	if (J?.kind !== "bridge") return;
	He = 0, G = Number(W.value) >= 0 ? -1 : 1;
	let e = u.z + Number(W.value);
	I.placeAt(u.x, e, T), document.getElementById("preview-bridge-height").textContent = "Cao " + I.root.position.y.toFixed(2) + (I.isSwimming ? " · đang bơi" : " · đứng trên mặt đi được");
}
var K = 30, q = "cave", J, Y = new r(), Ge = performance.now(), X = !1, Z = 12, Q = !1, Ke = "walk", qe = new t(), Je = () => !!J || [
	"town",
	"forest",
	"water"
].includes(q);
function Ye() {
	let e = innerWidth, t = innerHeight, n = Se(e, t);
	b.setSize(n.width, n.height, !1), b.domElement.style.width = "100%", b.domElement.style.height = "100%";
	let r = 0;
	if (q === "chapter") {
		let n = document.querySelector("nav").getBoundingClientRect();
		K = t / (2 * Math.min(Math.max(120, e - 60) / 2200, Math.max(120, t - n.bottom - 65) / 1160)), r = K * (n.bottom - 50) / t;
	}
	if (J?.kind === "waterfall") {
		let n = document.querySelector("nav").getBoundingClientRect();
		K = Math.max(68, 150 * t / e), r = K * (n.bottom - 50) / t;
	}
	x.left = -K * e / t, x.right = K * e / t, x.top = K + r, x.bottom = -K + r, x.updateProjectionMatrix();
}
function Xe() {
	D.survival.elapsed = ((Q ? 6 : 0) + (Z - 8) / 24) * 1200, D.chapter.puzzles.rootLit.fill(Q), D.chapter.puzzles.purifyBurned.fill(Q), D.chapter.puzzles.purifyLit.fill(Q), D.story.petrified.clear(), Q && ke.slice(0, 5).forEach((e, t) => D.story.petrified.add(t)), Q ? (D.story.completed.add("main:11_second_light"), D.story.completed.add("main:10_heart"), D.story.sideDone.add("side:bridge"), D.chapter.puzzles.solved.add("purify"), D.story.events.add("rot")) : (D.story.completed.delete("main:11_second_light"), D.story.completed.delete("main:10_heart"), D.story.sideDone.delete("side:bridge"), D.chapter.puzzles.solved.delete("purify"), D.story.events.delete("rot")), We();
	let e = Math.max(0, Math.sin((Z - 6) / 12 * Math.PI));
	S.intensity = .45 + .75 * e, C.intensity = .24 + 1.56 * e, document.getElementById("preview-hour-value").textContent = String(Math.floor(Z)).padStart(2, "0") + ":" + (Z % 1 ? "30" : "00");
}
function $(e) {
	let t = new URL(location.href);
	t.searchParams.set("scene", e), history.replaceState(null, "", t), document.getElementById("preview-bridge-controls").hidden = e !== "L09", document.getElementById("preview-art-status").textContent = "", q = e, document.body.dataset.previewMode = q, J = g.find((e) => e.code === q), A.viewRadius = J?.kind === "waterfall" ? 5 : 2, Y.set(0, 0, 0);
	let n = Je();
	E.root.visible = q === "cave", F.root.visible = q !== "chapter" && !n && q !== "cave" && q !== "animals" && q !== "villagers", A.root.visible = n, N.visible = n, O.root.visible = q === "town" || J?.kind === "village", k.root.visible = !!J, L.root.visible = q === "animals", z.visible = q === "animals" || q === "villagers", I.root.visible = q !== "chapter" && q !== "animals" && q !== "villagers", V.root.visible = q === "villagers";
	for (let e of [...B.children]) {
		let t = e;
		t.geometry.dispose(), t.material.dispose(), B.remove(e);
	}
	if (M.visible = q === "chapter", q === "chapter") K = 710, Y.set(0, 0, 0), M.ensure(T, (e) => {
		q === "chapter" && (document.getElementById("preview-art-status").textContent = e < 100 ? "Đang dựng toàn vùng · " + e + "%" : g.length + " địa danh · Bấm mã để xem cảnh chi tiết");
	});
	else if (n) {
		if (Y.set(J?.x ?? (q === "town" ? -80 : q === "water" ? 38 : 0), 0, J?.z ?? 0), J?.kind === "waterfall" && (Y.x = 324), Y.y = J?.kind === "waterfall" ? 6 : T.groundHeightAt(Y.x, Y.z) + (J?.kind === "mother" ? 18 : J?.kind === "tower" ? 7 : 2), K = J?.kind === "waterfall" ? 68 : J?.kind === "mother" ? 34 : J?.kind === "village" || q === "town" ? 32 : J?.kind === "tower" ? 24 : 20, I.placeAt(Y.x + 7, Y.z + 6, T), N.position.set(Y.x, w.waterLevel, Y.z), J?.kind === "cave") {
			let e = Oe(T.seed, J);
			e && (e.position.set(J.x, T.heightAt(J.x, J.z), J.z), B.add(e));
		}
	} else q === "cave" ? (E.prepareView(), K = 35, I.placeAt(E.layout.entry.x, E.layout.entry.z, E.terrain)) : q === "animals" ? K = 15 : q === "villagers" ? K = 9 : (P.tier = q === "furniture" ? 3 : Number(q), P.interior.objects = q === "furniture" ? Object.keys(Ce).map((e, t) => ({
		id: "sample-" + t,
		kind: e,
		x: (t % 5 - 2) * 6,
		z: (Math.floor(t / 5) - 1) * 6 - 2
	})) : Re(), F.sync(), K = P.layout.depth * .8, I.placeAt(0, q === "furniture" ? 8 : 2, F.terrain));
	x.far = q === "chapter" ? 5e3 : 400, x.position.copy(Y).add(q === "chapter" ? new r(1400, 1140, 1400) : new r(65, 53, 65)), x.lookAt(Y), Ye(), Xe(), document.querySelectorAll("[data-scene]").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.scene === q))), U && (U.value = q === "chapter" ? "chapter" : J?.code ?? "");
	let i = q === "chapter" ? "Toàn Rừng Khởi Nguyên · Địa hình tổng quan · Chọn địa danh để xem chi tiết" : q === "villagers" ? "NPC B01–B06 · ba hướng · 36 khung mỗi người" : J ? J.code + " · " + J.name + " · Địa hình/renderer Chương 1" : q === "cave" ? "Hang theo seed · nhiều tầng · quặng theo độ sâu" : q === "furniture" ? "Nội thất và trạm chế tạo" : q === "town" ? "Làng Bến Lau · hình đang dùng trong game" : q === "animals" ? Object.keys(Ee).length + " loài · bật Chuyển động để xem" : n ? "Địa hình, cây cối và ánh sáng dùng chung với game" : P.layout.name + " · " + P.layout.width + " × " + P.layout.depth;
	document.getElementById("caption").textContent = i + " · Chỉ xem cảnh, không lưu thế giới";
}
document.querySelectorAll("[data-scene]").forEach((e) => e.onclick = () => $(e.dataset.scene)), U?.addEventListener("change", () => {
	U.value && $(U.value);
}), Be?.addEventListener("input", () => {
	Z = Number(Be.value), Xe();
}), Ve?.addEventListener("change", () => {
	Q = Ve.checked, Xe();
}), W.addEventListener("input", We), addEventListener("resize", Ye), document.getElementById("armor-preview")?.addEventListener("change", (e) => {
	let t = e.target.value;
	I.bodyArmor = !!t, I.armorVisual = t ? {
		head: t + "_hat",
		body: t + "_coat",
		legs: t + "_pants",
		feet: t + "_boots"
	} : {};
}), document.getElementById("animate-preview")?.addEventListener("change", (e) => X = e.target.checked), document.getElementById("npc-action-preview")?.addEventListener("change", (e) => Ke = e.target.value);
var Ze = new URLSearchParams(location.search), Qe = Ze.get("actor") ?? "";
Object.hasOwn(_, Qe) && (H.value = Qe, V.show(Qe)), $(Ze.get("scene") ?? "forest");
function $e(e) {
	let i = Math.min(.05, (e - Ge) / 1e3);
	Ge = e;
	let o = Je();
	if (ue(e / 1e3), l(w.waterLevel, o), o) {
		if (A.update(Y.x, Y.z), A.faceCamera(x), q === "town" || J?.kind === "village") {
			O.sync(Y, x, i);
			let e = O.root.children.filter((e) => String(e.userData.artId ?? "").startsWith("prop_market_") || String(e.userData.artId ?? "").startsWith("prop_barrel_crate_")).length;
			document.getElementById("preview-art-status").textContent = "Trang trí chợ: " + e + "/3 hình riêng";
		} else document.getElementById("preview-art-status").textContent = "";
	}
	if (J && k.update(Y, i, !0, !0, Z, x), J?.kind === "bridge" && X) {
		I.update(i, Ue.set(0, G), 0, !1, !1, T, []);
		let e = I.root.position.z - u.z;
		e * G >= 11.8 && (G *= -1, He++), W.value = String(e), document.getElementById("preview-bridge-height").textContent = "Cao " + I.root.position.y.toFixed(2) + (I.isSwimming ? " · đang bơi" : " · đang đi") + " · lượt tới bờ: " + He;
	}
	if (q === "animals") {
		for (let t of R.values()) X && (t.phase += i), t.state = t.species === "animal_marsh_frog" ? Math.floor(e / 4e3) % 2 ? "rest" : "roam" : Math.floor(e / 4e3) % 2 ? "recover" : "roam", t.heading = Math.floor(e / 5e3) % 3 == 0 ? Math.PI / 4 : Math.floor(e / 5e3) % 3 == 1 ? Math.PI / 2 : -Math.PI / 2;
		L.update(R, x, !0);
	}
	if (q === "villagers" && V.update(x, Ke, X ? Math.floor(e * .006) % 4 : 0), X && q !== "chapter" && q !== "animals" && q !== "villagers" && !o) {
		let e = q === "cave" ? E.terrain : F.terrain;
		I.update(i, new t(1, 0), 0, !1, !1, e, []), Math.abs(I.root.position.x) > 6 && I.placeAt(0, 2, e);
	}
	if (ze.update(E.fauna.animals, x, q === "cave"), X && q === "cave") for (let e of E.fauna.animals.values()) e.phase += i;
	I.faceCamera(x), F.faceCamera(x), E.faceCamera(x);
	for (let e of B.children) x.getWorldQuaternion(e.quaternion);
	if (n(x, I.root.position, b.getDrawingBufferSize(qe)), j.hidden = J?.kind !== "waterfall", !j.hidden) {
		let e = new r(a.x, T.waterLevelAt(a.x, a.z) + 1, a.z).project(x);
		j.style.left = (e.x * .5 + .5) * innerWidth + "px", j.style.top = (-e.y * .5 + .5) * innerHeight + "px";
	}
	M.update(x, innerWidth, innerHeight), Le.begin(b), b.autoClear = !0, b.render(y, x), Le.present(b), requestAnimationFrame($e);
}
requestAnimationFrame($e);
