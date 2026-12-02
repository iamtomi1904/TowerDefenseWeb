import { M as e, _ as t, a as n, bi as r, n as i, t as a, v as o } from "./difficulty-b8HDDZ8_.js";
import { n as s, t as c } from "./cave-sites-CPkSIXxz.js";
// src/openworld/mapdev.ts
var l = document.querySelector("canvas"), u = l.getContext("2d"), d = document.querySelector("output"), f = document.querySelector("input"), p = new URLSearchParams(location.search).get("seed");
p && Number.isSafeInteger(Number(p)) && (f.value = p);
var m = {
	temperate: "#78b953",
	taiga: "#becdbb",
	dry: "#d3bd75",
	wetland: "#557d58",
	highland: "#998c7b",
	coast: "#b3c3a2"
}, h = !1;
function g(e) {
	let t = e?.filter((e) => !e.reached) ?? [];
	return t.length ? " · Chưa đến bằng đường bộ: " + t.map((e) => (r.find((t) => t.id === e.id)?.name ?? e.id) + (e.id === "lm:l08" ? " (đảo giữa hồ, cần bơi)" : "")).join(", ") : "";
}
async function _() {
	if (h) return;
	h = !0;
	let p = document.querySelector("button");
	p.disabled = !0;
	let _ = Number(f.value) | 0, v = new o({
		...t["video-grove"].terrain,
		forestLandscape: !0,
		generationVersion: 2,
		chapterOne: !0
	}, _), y = new n(v), b = 3008, x = performance.now(), S = {}, C = 0;
	u.fillStyle = "#1b2925", u.fillRect(0, 0, l.width, l.height);
	let w = /* @__PURE__ */ new Float32Array(35344);
	for (let e = 0; e < 188; e++) {
		for (let t = 0; t < 188; t++) {
			let n = (t - 94) * 16, r = (e - 94) * 16, i = v.heightAt(n, r), a = v.biomeAt(n, r).id;
			w[e * 188 + t] = i, S[a] = (S[a] ?? 0) + 1, i < v.preset.waterLevel && C++, u.fillStyle = i < v.preset.waterLevel ? i < v.preset.waterLevel - 1 ? "#347e8a" : "#71aaa9" : m[a], u.fillRect(t * 4, e * 4, 4, 4);
		}
		e % 12 == 0 && (d.textContent = "Đang dựng " + Math.round(e / 188 * 100) + "%…", await new Promise((e) => requestAnimationFrame(() => e())));
	}
	let T = /* @__PURE__ */ new Map();
	for (let e = -1500; e <= 1500; e += 256) for (let t = -1500; t <= 1500; t += 256) {
		for (let n of v.towns.around(e, t)) v.townEligible(n) && T.set(n.id, {
			...n,
			kind: "town"
		});
		for (let n of c(_, e, t, v)) T.set("cave:" + n.x + ":" + n.z, {
			...n,
			kind: "cave"
		});
		for (let n of y.around(e, t)) T.set(n.id, n);
		for (let n of s(_, e, t, v)) T.set(n.id, n);
	}
	for (let e of a.slice(1)) {
		let t = e.from / 16 * 4;
		u.strokeStyle = [
			"",
			"#c3dc8b",
			"#d3ca78",
			"#df9e65",
			"#d06d75"
		][e.id], u.lineWidth = 1, u.setLineDash([5, 4]), u.beginPath(), u.arc(376, 376, t, 0, Math.PI * 2), u.stroke(), u.fillStyle = u.strokeStyle, u.font = "10px system-ui", u.fillText("Vòng " + e.id, 376 + t + 3, 376);
	}
	u.setLineDash([]);
	for (let e of r) T.set(e.id, {
		x: e.x,
		z: e.z,
		kind: "landmark"
	});
	for (let e of T.values()) {
		let t = (e.x + b / 2) / 16 * 4, n = (e.z + b / 2) / 16 * 4;
		t < 0 || n < 0 || t > 752 || n > 752 || (u.fillStyle = e.kind === "town" ? "#ffd27d" : e.kind === "cave" ? "#673c85" : e.kind === "waystone" ? "#d5ffef" : "#bfdcec", u.fillRect(t - 2, n - 2, e.kind === "town" ? 7 : 4, e.kind === "town" ? 7 : 4));
	}
	u.font = "bold 11px system-ui", u.textAlign = "left";
	for (let e of r) {
		let t = (e.x + b / 2) / 16 * 4, n = (e.z + b / 2) / 16 * 4;
		u.strokeStyle = v.heightAt(e.x, e.z) < v.waterLevelAt(e.x, e.z) ? "#ff6455" : e.waterBias === void 0 ? "#c8ffe8" : "#78d6ec", u.beginPath(), u.arc(t, n, Math.max(2, e.areaRadius / 16 * 4), 0, Math.PI * 2), u.stroke(), u.fillStyle = "#142b25", u.fillRect(t + 4, n - 12, 38, 14), u.fillStyle = "#e7ffee", u.fillText(e.code, t + 6, n - 1), e.danger !== void 0 && (u.strokeStyle = "#ec7a9b", u.setLineDash([3, 2]), u.beginPath(), u.arc(t, n, Math.max(60, e.areaRadius) / 16 * 4, 0, Math.PI * 2), u.stroke(), u.setLineDash([]));
	}
	let E = document.getElementById("authored-sites");
	E || (E = document.createElement("section"), E.id = "authored-sites", l.after(E)), E.replaceChildren();
	let D = document.createElement("h2");
	D.textContent = "21 địa danh chính · 26 điểm đặt theo spec v4", E.append(D);
	let O = document.createElement("table"), k = document.createElement("tr");
	for (let e of [
		"Mã",
		"Địa danh",
		"Tọa độ",
		"Cao độ",
		"Biome",
		"Vòng",
		"Nền"
	]) {
		let t = document.createElement("th");
		t.textContent = e, k.append(t);
	}
	O.append(k);
	for (let t of r) {
		let n = document.createElement("tr");
		for (let r of [
			t.code,
			t.name,
			t.x + ", " + t.z,
			v.heightAt(t.x, t.z).toFixed(2),
			e[v.biomeAt(t.x, t.z).id],
			String(i(t.x, t.z).id),
			v.heightAt(t.x, t.z) < v.waterLevelAt(t.x, t.z) ? "⚠ Tâm dưới nước" : "Đất khô"
		]) {
			let e = document.createElement("td");
			e.textContent = r, n.append(e);
		}
		O.append(n);
	}
	E.append(O);
	let A = "Seed " + _ + " · " + Math.round(performance.now() - x) + " ms · Nước " + (C / w.length * 100).toFixed(1) + "% · " + Object.entries(S).map(([t, n]) => e[t] + ": " + (n / w.length * 100).toFixed(1) + "%").join(" · ");
	d.textContent = A + " · Đang kiểm tra đường tới các địa điểm…";
	let j = new Worker(new URL(
		/* @vite-ignore */
		"/openworld/assets/navigation-worker-Bv4WGyID.js",
		"" + import.meta.url
	), { type: "module" });
	j.onmessage = (e) => {
		let t = e.data;
		d.textContent = A + (t.error ? " · Không kiểm tra được đường: " + t.error : " · Đi bộ/nhảy bậc thấp tới " + t.reached + "/" + t.total + " địa điểm (" + (t.reached / Math.max(1, t.total) * 100).toFixed(1) + "%) · BFS bước 4, kiểm tra địa hình mỗi 2 bước; loại nước sâu hơn 1m.") + g(t.targets);
		for (let e of t.targets ?? []) if (!e.reached) {
			let t = (e.x + b / 2) / 16 * 4, n = (e.z + b / 2) / 16 * 4;
			u.strokeStyle = "#ff5140", u.strokeRect(t - 5, n - 5, 10, 10);
		}
		j.terminate(), p.disabled = !1, h = !1;
	}, j.onerror = () => {
		j.terminate(), d.textContent = A + " · Không tải được kiểm tra đường.", p.disabled = !1, h = !1;
	}, j.postMessage({
		seed: _,
		preset: v.preset,
		targets: [...T].map(([e, t]) => ({
			...t,
			id: e
		})),
		radius: 1500
	});
}
document.querySelector("button").onclick = () => void _(), _();
