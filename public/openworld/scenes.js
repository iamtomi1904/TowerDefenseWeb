import { Ct as e, Hr as t, It as n, L as r, Rt as i, U as a, Ur as o, W as s, _ as ee, _n as c, bi as l, g as te, lt as ne, mn as re, on as u, tn as d, v as ie, yr as ae, yt as f } from "./difficulty-b8HDDZ8_.js";
import { Ct as p, Ht as m, Mt as oe, O as se, Qt as ce, Ut as le, Yt as ue, a as h, b as de, h as fe, i as pe, n as me, o as he, r as ge, s as _e, t as ve, wt as ye, yt as be } from "./chunks-nb_8OExw.js";
// src/openworld/villager-review.ts
var g = {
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
}, xe = class {
	root = new n();
	views = [];
	constructor() {
		this.show();
	}
	show(e = "") {
		this.clear();
		let t = Object.hasOwn(g, e) ? [e] : ["npc_villager_a", "npc_villager_b"];
		for (let [e, n] of t.entries()) for (let i = 0; i < 3; i++) {
			let a = p(n, "walk", i, 0);
			if (!a) continue;
			let o = new c(2.8, 2.8);
			o.translate(0, 2.8 * (54 / 64 - .5), 0);
			let s = new d(o, r(a.map, a.normalMap));
			s.position.set((e - (t.length - 1) / 2) * 6, 0, (i - 1) * 4), s.layers.set(1), this.root.add(s), this.views.push({
				id: n,
				direction: i,
				mesh: s
			});
		}
	}
	update(e, t, n) {
		for (let { id: r, direction: i, mesh: a } of this.views) {
			let o = p(r, t, i, n);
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
a(!0);
var _ = document.getElementById("preview-loading");
f.onStart = () => {
	_.textContent = "Đang tải hình…", _.dataset.ready = "false";
}, f.onLoad = () => {
	_.textContent = "Đã tải hình", _.dataset.ready = "true";
};
var v = new ae();
v.background = new ne("#0c1113");
var y = new ce({ antialias: !1 });
y.setPixelRatio(1), y.toneMapping = 4, y.toneMappingExposure = 1.12, y.domElement.style.imageRendering = "pixelated", document.getElementById("scene").append(y.domElement);
var Se = new ue(), b = new re(-50, 50, 30, -30, .1, 400);
b.layers.enable(1);
var x = new i("#e7edce", "#5c6847", 1.2);
x.layers.enable(1), v.add(x);
var S = new e("#ffe5c0", 1.8);
S.position.set(-30, 60, 20), S.layers.enable(1), v.add(S), await ye(!0);
var C = {
	...ee["video-grove"].terrain,
	forestLandscape: !0,
	maxHeight: 16,
	hasRiver: !0,
	generationVersion: 2,
	chapterOne: !0
}, w = new ie(C, 20261125), T = new ge(w);
v.add(T.root);
var E = new de(), D = new he(w, E), O = new fe(w, E);
v.add(D.root, D.roomRoot, O.root);
var k = new ve(w, oe(), me, (e, t) => D.clearAt(e, t) || Math.hypot(e, t) < 14);
v.add(k.root);
var A = new d(new c(240, 240), new u({
	color: "#579b98",
	transparent: !0,
	opacity: .32,
	depthWrite: !1,
	roughness: .5
}));
A.rotation.x = -Math.PI / 2, A.position.y = C.waterLevel, v.add(A);
var j = new se();
j.space = "home";
var Ce = () => [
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
j.interior.objects = Ce();
var M = new _e(w.preset, j);
v.add(M.root);
var N = new be(te, "human");
v.add(N.root);
var P = new h(), F = new h();
v.add(P.root, F.root);
var I = /* @__PURE__ */ new Map();
for (let [e, t] of Object.keys(m).entries()) I.set(t, {
	id: t,
	species: t,
	x: (e % 5 - 2) * 4,
	y: 0,
	z: (Math.floor(e / 5) - 1.5) * 4,
	homeX: 0,
	homeZ: 0,
	hp: m[t].hp,
	state: "roam",
	timer: 0,
	phase: 0,
	face: 1,
	heading: Math.PI / 2
});
var L = new d(new c(38, 34), new u({
	color: "#668e51",
	roughness: 1
}));
L.rotation.x = -Math.PI / 2, L.position.y = -.04, v.add(L);
var R = new n();
v.add(R);
var z = new xe();
v.add(z.root);
var B = document.getElementById("npc-actor-preview");
for (let [e, t] of Object.entries(g)) {
	let n = document.createElement("option");
	n.value = e, n.textContent = t, B.append(n);
}
B.addEventListener("change", () => {
	z.show(B.value), Q("villagers");
});
var V = document.getElementById("landmark-preview");
for (let e of l) {
	let t = document.createElement("option");
	t.value = e.code, t.textContent = e.code + " · " + e.name, V?.append(t);
}
var H = document.getElementById("preview-hour"), U = document.getElementById("preview-awake"), W = 30, G = "cave", K, q = new o(), we = performance.now(), J = !1, Y = 12, X = !1, Te = "walk", Ee = new t(), De = () => !!K || [
	"town",
	"forest",
	"water"
].includes(G);
function Oe() {
	let e = innerWidth, t = innerHeight, n = Math.max(1, Math.ceil(t / 540));
	y.setSize(Math.ceil(e / n), Math.ceil(t / n), !1), y.domElement.style.width = "100%", y.domElement.style.height = "100%", b.left = -W * e / t, b.right = W * e / t, b.top = W, b.bottom = -W, b.updateProjectionMatrix();
}
function Z() {
	E.survival.elapsed = (X ? 6 : 0) * 1200 + Y / 24 * 1200, X ? (E.story.completed.add("main:10_heart"), E.story.sideDone.add("side:bridge"), E.chapter.puzzles.solved.add("purify"), E.story.events.add("rot")) : (E.story.completed.delete("main:10_heart"), E.story.sideDone.delete("side:bridge"), E.chapter.puzzles.solved.delete("purify"), E.story.events.delete("rot"));
	let e = Math.max(0, Math.sin((Y - 6) / 12 * Math.PI));
	x.intensity = .22 + .98 * e, S.intensity = .12 + 1.68 * e, document.getElementById("preview-hour-value").textContent = String(Math.floor(Y)).padStart(2, "0") + ":" + (Y % 1 ? "30" : "00");
}
function Q(e) {
	let t = new URL(location.href);
	t.searchParams.set("scene", e), history.replaceState(null, "", t), document.getElementById("preview-art-status").textContent = "", G = e, K = l.find((e) => e.code === G), q.set(0, 0, 0);
	let n = De();
	T.root.visible = G === "cave", M.root.visible = !n && G !== "cave" && G !== "animals" && G !== "villagers", k.root.visible = n, A.visible = n, D.root.visible = G === "town" || K?.kind === "village", O.root.visible = !!K, P.root.visible = G === "animals", L.visible = G === "animals" || G === "villagers", N.root.visible = G !== "animals" && G !== "villagers", z.root.visible = G === "villagers";
	for (let e of [...R.children]) {
		let t = e;
		t.geometry.dispose(), t.material.dispose(), R.remove(e);
	}
	if (n) {
		if (q.set(K?.x ?? (G === "town" ? -80 : G === "water" ? 38 : 0), 0, K?.z ?? 0), q.y = w.groundHeightAt(q.x, q.z) + (K?.kind === "mother" ? 18 : K?.kind === "tower" ? 7 : 2), W = K?.kind === "mother" ? 34 : K?.kind === "village" || G === "town" ? 32 : K?.kind === "tower" ? 24 : 20, N.placeAt(q.x + 7, q.z + 6, w), A.position.set(q.x, C.waterLevel, q.z), K?.kind === "cave") {
			let e = pe(w.seed, K);
			e && (e.position.set(K.x, w.heightAt(K.x, K.z), K.z), R.add(e));
		}
	} else G === "cave" ? (W = 35, N.placeAt(T.layout.entry.x, T.layout.entry.z, T.terrain)) : G === "animals" ? W = 15 : G === "villagers" ? W = 9 : (j.tier = G === "furniture" ? 3 : Number(G), j.interior.objects = G === "furniture" ? Object.keys(le).map((e, t) => ({
		id: "sample-" + t,
		kind: e,
		x: (t % 5 - 2) * 6,
		z: (Math.floor(t / 5) - 1) * 6 - 2
	})) : Ce(), M.sync(), W = j.layout.depth * .8, N.placeAt(0, G === "furniture" ? 8 : 2, M.terrain));
	b.position.copy(q).add(new o(65, 53, 65)), b.lookAt(q), Oe(), Z(), document.querySelectorAll("[data-scene]").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.scene === G))), V && (V.value = K?.code ?? "");
	let r = G === "villagers" ? "NPC B01–B06 · ba hướng · 36 khung mỗi người" : K ? K.code + " · " + K.name + " · Địa hình/renderer Chương 1" : G === "cave" ? "Hang theo seed · nhiều tầng · quặng theo độ sâu" : G === "furniture" ? "Nội thất và trạm chế tạo" : G === "town" ? "Làng Bến Lau · hình đang dùng trong game" : G === "animals" ? Object.keys(m).length + " loài · bật Chuyển động để xem" : n ? "Địa hình, cây cối và ánh sáng dùng chung với game" : j.layout.name + " · " + j.layout.width + " × " + j.layout.depth;
	document.getElementById("caption").textContent = r + " · Chỉ xem cảnh, không lưu thế giới";
}
document.querySelectorAll("[data-scene]").forEach((e) => e.onclick = () => Q(e.dataset.scene)), V?.addEventListener("change", () => {
	V.value && Q(V.value);
}), H?.addEventListener("input", () => {
	Y = Number(H.value), Z();
}), U?.addEventListener("change", () => {
	X = U.checked, Z();
}), addEventListener("resize", Oe), document.getElementById("armor-preview")?.addEventListener("change", (e) => {
	let t = e.target.value;
	N.bodyArmor = !!t, N.armorVisual = t ? {
		head: t + "_hat",
		body: t + "_coat",
		legs: t + "_pants",
		feet: t + "_boots"
	} : {};
}), document.getElementById("animate-preview")?.addEventListener("change", (e) => J = e.target.checked), document.getElementById("npc-action-preview")?.addEventListener("change", (e) => Te = e.target.value);
var ke = new URLSearchParams(location.search), $ = ke.get("actor") ?? "";
Object.hasOwn(g, $) && (B.value = $, z.show($)), Q(ke.get("scene") ?? "forest");
function Ae(e) {
	let n = Math.min(.05, (e - we) / 1e3);
	we = e;
	let r = De();
	if (r) {
		if (k.update(q.x, q.z), k.faceCamera(b), G === "town" || K?.kind === "village") {
			D.sync(q, b, n);
			let e = D.root.children.filter((e) => String(e.userData.artId ?? "").startsWith("prop_market_") || String(e.userData.artId ?? "").startsWith("prop_barrel_crate_")).length;
			document.getElementById("preview-art-status").textContent = "Trang trí chợ: " + e + "/3 hình riêng";
		} else document.getElementById("preview-art-status").textContent = "";
	}
	if (K && O.update(q, n, !0, !0, Y, b), G === "animals") {
		for (let t of I.values()) J && (t.phase += n), t.state = t.species === "animal_marsh_frog" ? Math.floor(e / 4e3) % 2 ? "rest" : "roam" : Math.floor(e / 4e3) % 2 ? "recover" : "roam", t.heading = Math.floor(e / 5e3) % 3 == 0 ? Math.PI / 4 : Math.floor(e / 5e3) % 3 == 1 ? Math.PI / 2 : -Math.PI / 2;
		P.update(I, b, !0);
	}
	if (G === "villagers" && z.update(b, Te, J ? Math.floor(e * .006) % 4 : 0), J && G !== "animals" && G !== "villagers" && !r) {
		let e = G === "cave" ? T.terrain : M.terrain;
		N.update(n, new t(1, 0), 0, !1, !1, e, []), Math.abs(N.root.position.x) > 6 && N.placeAt(0, 2, e);
	}
	if (F.update(T.fauna.animals, b, G === "cave"), J && G === "cave") for (let e of T.fauna.animals.values()) e.phase += n;
	N.faceCamera(b), M.faceCamera(b), T.faceCamera(b);
	for (let e of R.children) b.getWorldQuaternion(e.quaternion);
	s(b, N.root.position, y.getDrawingBufferSize(Ee)), Se.begin(y), y.autoClear = !0, y.render(v, b), Se.present(y), requestAnimationFrame(Ae);
}
requestAnimationFrame(Ae);
