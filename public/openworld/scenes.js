import { Ar as e, Dt as t, F as n, Wt as r, Yt as i, c as a, et as ee, jr as o, l as s, lr as c, pt as l, rn as u, sn as d, u as f } from "./landmarks-DEPys7Qs.js";
import { Bt as p, St as m, T as h, Vt as g, Xt as _, _ as v, _t as y, a as b, i as x, kt as S, n as C, o as te, qt as ne, r as w, t as T } from "./chunks-BB95P_bK.js";
// src/openworld/scene-review-v32.ts
n(!0);
var E = new c();
E.background = new ee("#0c1113");
var D = new _({ antialias: !1 });
D.setPixelRatio(1), D.toneMapping = 4, D.toneMappingExposure = 1.12, D.domElement.style.imageRendering = "pixelated", document.getElementById("scene").append(D.domElement);
var O = new ne(), k = new u(-50, 50, 30, -30, .1, 400);
k.layers.enable(1);
var A = new t("#e7edce", "#5c6847", 1.2);
A.layers.enable(1), E.add(A);
var j = new l("#ffe5c0", 1.8);
j.position.set(-30, 60, 20), j.layers.enable(1), E.add(j), await m(!0);
var M = {
	...s["video-grove"].terrain,
	forestLandscape: !0,
	maxHeight: 16,
	hasRiver: !0
}, N = new f(M, 20261125), P = new w(N);
E.add(P.root);
var re = new v(), F = new b(N, re);
E.add(F.root, F.roomRoot);
var I = new T(N, S(), C, (e, t) => F.clearAt(e, t) || Math.hypot(e, t) < 14);
E.add(I.root);
var L = new r(new d(240, 240), new i({
	color: "#579b98",
	transparent: !0,
	opacity: .32,
	depthWrite: !1,
	roughness: .5
}));
L.rotation.x = -Math.PI / 2, L.position.y = M.waterLevel, E.add(L);
var R = new h();
R.space = "home";
var z = () => [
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
R.interior.objects = z();
var B = new te(N.preset, R);
E.add(B.root);
var V = new y(a, "human");
E.add(V.root);
var H = new x(), U = new x();
E.add(H.root, U.root);
var W = /* @__PURE__ */ new Map();
for (let [e, t] of Object.keys(p).entries()) W.set(t, {
	id: t,
	species: t,
	x: (e % 5 - 2) * 4,
	y: 0,
	z: (Math.floor(e / 5) - 1.5) * 4,
	homeX: 0,
	homeZ: 0,
	hp: p[t].hp,
	state: "roam",
	timer: 0,
	phase: 0,
	face: 1,
	heading: Math.PI / 2
});
var G = new r(new d(38, 34), new i({
	color: "#668e51",
	roughness: 1
}));
G.rotation.x = -Math.PI / 2, G.position.y = -.04, E.add(G);
var K = 30, q = "cave", J = new o(), Y = performance.now(), X = !1;
function Z() {
	let e = innerWidth, t = innerHeight, n = Math.max(1, Math.ceil(t / 540));
	D.setSize(Math.ceil(e / n), Math.ceil(t / n), !1), D.domElement.style.width = "100%", D.domElement.style.height = "100%", k.left = -K * e / t, k.right = K * e / t, k.top = K, k.bottom = -K, k.updateProjectionMatrix();
}
function Q(e) {
	q = e, J.set(0, 0, 0);
	let t = [
		"town",
		"forest",
		"water"
	].includes(q);
	P.root.visible = q === "cave", B.root.visible = !t && q !== "cave" && q !== "animals", I.root.visible = t, L.visible = t, F.root.visible = q === "town", H.root.visible = q === "animals", G.visible = q === "animals", V.root.visible = q !== "animals", t ? (J.set(q === "town" ? -80 : q === "water" ? 38 : 0, 0, 0), K = q === "town" ? 32 : 20, V.placeAt(J.x, J.z, N), L.position.x = J.x) : q === "cave" ? (K = 35, V.placeAt(P.layout.entry.x, P.layout.entry.z, P.terrain)) : q === "animals" ? K = 15 : (R.tier = q === "furniture" ? 3 : Number(q), R.interior.objects = q === "furniture" ? Object.keys(g).map((e, t) => ({
		id: "sample-" + t,
		kind: e,
		x: (t % 5 - 2) * 6,
		z: (Math.floor(t / 5) - 1) * 6 - 2
	})) : z(), B.sync(), K = R.layout.depth * .8, V.placeAt(0, q === "furniture" ? 8 : 2, B.terrain)), k.position.copy(J).add(new o(65, 53, 65)), k.lookAt(J), Z(), document.querySelectorAll("[data-scene]").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.scene === q))), document.getElementById("caption").textContent = q === "cave" ? "Hang theo seed · nhiều tầng · quặng theo độ sâu" : q === "furniture" ? "17 nội thất và trạm chế tạo" : q === "town" ? "Làng · đường nối liền · nhà có không gian riêng · Trong game đi về phía Tây từ đèn hiệu" : q === "animals" ? "21 loài · 504 khung hình · bật Chuyển động để xem" : t ? "Cảnh thật dùng chung địa hình, cây cối và ánh sáng với game" : R.layout.name + " · " + R.layout.width + " × " + R.layout.depth + " · Không gian riêng";
}
document.querySelectorAll("[data-scene]").forEach((e) => e.onclick = () => Q(e.dataset.scene)), addEventListener("resize", Z), document.getElementById("armor-preview")?.addEventListener("change", (e) => {
	let t = e.target.value;
	V.bodyArmor = !!t, V.armorVisual = t ? {
		head: t + "_hat",
		body: t + "_coat",
		legs: t + "_pants",
		feet: t + "_boots"
	} : {};
}), document.getElementById("animate-preview")?.addEventListener("change", (e) => X = e.target.checked), Q(new URLSearchParams(location.search).get("scene") ?? "forest");
function $(t) {
	let n = Math.min(.05, (t - Y) / 1e3);
	Y = t;
	let r = [
		"town",
		"forest",
		"water"
	].includes(q);
	if (r && (I.update(J.x, J.z), I.faceCamera(k), q === "town" && F.sync(J, k, n)), q === "animals") {
		for (let e of W.values()) X && (e.phase += n), e.state = Math.floor(t / 4e3) % 2 ? "recover" : "roam", e.heading = Math.floor(t / 5e3) % 3 == 0 ? Math.PI / 4 : Math.floor(t / 5e3) % 3 == 1 ? Math.PI / 2 : -Math.PI / 2;
		H.update(W, k, !0);
	}
	if (X && q !== "animals" && !r) {
		let t = q === "cave" ? P.terrain : B.terrain;
		V.update(n, new e(1, 0), 0, !1, !1, t, []), Math.abs(V.root.position.x) > 6 && V.placeAt(0, 2, t);
	}
	if (U.update(P.fauna.animals, k, q === "cave"), X && q === "cave") for (let e of P.fauna.animals.values()) e.phase += n;
	V.faceCamera(k), B.faceCamera(k), P.faceCamera(k), O.begin(D), D.autoClear = !0, D.render(E, k), O.present(D), requestAnimationFrame($);
}
requestAnimationFrame($);
