import { ii as e, l as t, t as n, u as r, w as i } from "./landmarks-DEPys7Qs.js";
import { n as a, t as o } from "./cave-sites-CPvmkYMz.js";
// src/openworld/mapdev.ts
var s = document.querySelector("canvas"), c = s.getContext("2d"), l = document.querySelector("output"), u = document.querySelector("input"), d = {
	temperate: "#78b953",
	taiga: "#becdbb",
	dry: "#d3bd75",
	wetland: "#557d58",
	highland: "#998c7b",
	coast: "#b3c3a2"
}, f = !1;
function p(t) {
	let n = t?.filter((e) => !e.reached) ?? [];
	return n.length ? " · Chưa đến bằng đường bộ: " + n.map((t) => (e.find((e) => e.id === t.id)?.name ?? t.id) + (t.id === "lm:l08" ? " (đảo giữa hồ, cần bơi)" : "")).join(", ") : "";
}
async function m() {
	if (f) return;
	f = !0;
	let m = document.querySelector("button");
	m.disabled = !0;
	let h = Number(u.value) | 0, g = new r({
		...t["video-grove"].terrain,
		forestLandscape: !0,
		generationVersion: 2,
		chapterOne: !0
	}, h), _ = new n(g), v = 3008, y = performance.now(), b = {}, x = 0;
	c.fillStyle = "#1b2925", c.fillRect(0, 0, s.width, s.height);
	let S = /* @__PURE__ */ new Float32Array(35344);
	for (let e = 0; e < 188; e++) {
		for (let t = 0; t < 188; t++) {
			let n = (t - 94) * 16, r = (e - 94) * 16, i = g.heightAt(n, r), a = g.biomeAt(n, r).id;
			S[e * 188 + t] = i, b[a] = (b[a] ?? 0) + 1, i < g.preset.waterLevel && x++, c.fillStyle = i < g.preset.waterLevel ? i < g.preset.waterLevel - 1 ? "#347e8a" : "#71aaa9" : d[a], c.fillRect(t * 4, e * 4, 4, 4);
		}
		e % 12 == 0 && (l.textContent = "Đang dựng " + Math.round(e / 188 * 100) + "%…", await new Promise((e) => requestAnimationFrame(() => e())));
	}
	let C = /* @__PURE__ */ new Map();
	for (let e = -1500; e <= 1500; e += 256) for (let t = -1500; t <= 1500; t += 256) {
		for (let n of g.towns.around(e, t)) g.townEligible(n) && C.set(n.id, {
			...n,
			kind: "town"
		});
		for (let n of o(h, e, t, g)) C.set("cave:" + n.x + ":" + n.z, {
			...n,
			kind: "cave"
		});
		for (let n of _.around(e, t)) C.set(n.id, n);
		for (let n of a(h, e, t, g)) C.set(n.id, n);
	}
	for (let t of e) C.set(t.id, {
		x: t.x,
		z: t.z,
		kind: "landmark"
	});
	for (let e of C.values()) {
		let t = (e.x + v / 2) / 16 * 4, n = (e.z + v / 2) / 16 * 4;
		t < 0 || n < 0 || t > 752 || n > 752 || (c.fillStyle = e.kind === "town" ? "#ffd27d" : e.kind === "cave" ? "#673c85" : e.kind === "waystone" ? "#d5ffef" : "#bfdcec", c.fillRect(t - 2, n - 2, e.kind === "town" ? 7 : 4, e.kind === "town" ? 7 : 4));
	}
	c.font = "bold 11px system-ui", c.textAlign = "left";
	for (let t of e) {
		let e = (t.x + v / 2) / 16 * 4, n = (t.z + v / 2) / 16 * 4;
		c.strokeStyle = t.waterBias === void 0 ? "#c8ffe8" : "#78d6ec", c.beginPath(), c.arc(e, n, Math.max(2, t.areaRadius / 16 * 4), 0, Math.PI * 2), c.stroke(), c.fillStyle = "#142b25", c.fillRect(e + 4, n - 12, 38, 14), c.fillStyle = "#e7ffee", c.fillText(t.code, e + 6, n - 1);
	}
	let w = document.getElementById("authored-sites");
	w || (w = document.createElement("section"), w.id = "authored-sites", s.after(w)), w.replaceChildren();
	let T = document.createElement("h2");
	T.textContent = "21 địa danh chính · 26 điểm đặt theo spec v4", w.append(T);
	let E = document.createElement("table"), D = document.createElement("tr");
	for (let e of [
		"Mã",
		"Địa danh",
		"Tọa độ",
		"Cao độ",
		"Biome"
	]) {
		let t = document.createElement("th");
		t.textContent = e, D.append(t);
	}
	E.append(D);
	for (let t of e) {
		let e = document.createElement("tr");
		for (let n of [
			t.code,
			t.name,
			t.x + ", " + t.z,
			g.heightAt(t.x, t.z).toFixed(2),
			i[g.biomeAt(t.x, t.z).id]
		]) {
			let t = document.createElement("td");
			t.textContent = n, e.append(t);
		}
		E.append(e);
	}
	w.append(E);
	let O = "Seed " + h + " · " + Math.round(performance.now() - y) + " ms · Nước " + (x / S.length * 100).toFixed(1) + "% · " + Object.entries(b).map(([e, t]) => i[e] + ": " + (t / S.length * 100).toFixed(1) + "%").join(" · ");
	l.textContent = O + " · Đang kiểm tra đường tới các địa điểm…";
	let k = new Worker(new URL(
		/* @vite-ignore */
		"/openworld/assets/navigation-worker-BEYKYogy.js",
		"" + import.meta.url
	), { type: "module" });
	k.onmessage = (e) => {
		let t = e.data;
		l.textContent = O + (t.error ? " · Không kiểm tra được đường: " + t.error : " · Đi bộ/nhảy bậc thấp tới " + t.reached + "/" + t.total + " địa điểm (" + (t.reached / Math.max(1, t.total) * 100).toFixed(1) + "%) · BFS bước 4, kiểm tra địa hình mỗi 2 bước; loại nước sâu hơn 1m.") + p(t.targets);
		for (let e of t.targets ?? []) if (!e.reached) {
			let t = (e.x + v / 2) / 16 * 4, n = (e.z + v / 2) / 16 * 4;
			c.strokeStyle = "#ff5140", c.strokeRect(t - 5, n - 5, 10, 10);
		}
		k.terminate(), m.disabled = !1, f = !1;
	}, k.onerror = () => {
		k.terminate(), l.textContent = O + " · Không tải được kiểm tra đường.", m.disabled = !1, f = !1;
	}, k.postMessage({
		seed: h,
		preset: g.preset,
		targets: [...C].map(([e, t]) => ({
			...t,
			id: e
		})),
		radius: 1500
	});
}
document.querySelector("button").onclick = () => void m(), m();
