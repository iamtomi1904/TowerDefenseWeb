import { N as e, a as t, gi as n, n as r, t as i, v as a, wi as o, y as s } from "./difficulty-CSVbBzxm.js";
import { n as c, t as l } from "./cave-sites-BgVkP3q6.js";
// src/openworld/mapdev.ts
var u = document.querySelector("canvas"), d = u.getContext("2d"), f = document.querySelector("output"), p = document.querySelector("input"), m = new URLSearchParams(location.search).get("seed");
m && Number.isSafeInteger(Number(m)) && (p.value = m);
var h = {
	temperate: "#78b953",
	taiga: "#becdbb",
	dry: "#d3bd75",
	wetland: "#557d58",
	highland: "#998c7b",
	coast: "#b3c3a2"
}, g = !1;
function _(e) {
	let t = e?.filter((e) => !e.reached) ?? [];
	return t.length ? " · Chưa đến bằng đường bộ: " + t.map((e) => (o.find((t) => t.id === e.id)?.name ?? e.id) + (e.id === "lm:l08" ? " (đảo giữa hồ, cần bơi)" : "")).join(", ") : "";
}
async function v() {
	if (g) return;
	g = !0;
	let m = document.querySelector("button");
	m.disabled = !0;
	let v = Number(p.value) | 0, y = new s({
		...a["video-grove"].terrain,
		forestLandscape: !0,
		generationVersion: 2,
		chapterOne: !0,
		maxHeight: 16,
		hasRiver: !0
	}, v), b = new t(y), x = 3008, S = performance.now(), C = {}, w = 0;
	d.fillStyle = "#1b2925", d.fillRect(0, 0, u.width, u.height);
	let T = /* @__PURE__ */ new Float32Array(35344);
	for (let e = 0; e < 188; e++) {
		for (let t = 0; t < 188; t++) {
			let n = (t - 94) * 16, r = (e - 94) * 16, i = y.heightAt(n, r), a = y.biomeAt(n, r).id;
			T[e * 188 + t] = i, C[a] = (C[a] ?? 0) + 1, i < y.preset.waterLevel && w++, d.fillStyle = i < y.preset.waterLevel ? i < y.preset.waterLevel - 1 ? "#347e8a" : "#71aaa9" : h[a], d.fillRect(t * 4, e * 4, 4, 4);
		}
		e % 12 == 0 && (f.textContent = "Đang dựng " + Math.round(e / 188 * 100) + "%…", await new Promise((e) => requestAnimationFrame(() => e())));
	}
	let E = /* @__PURE__ */ new Map();
	for (let e = -1500; e <= 1500; e += 256) for (let t = -1500; t <= 1500; t += 256) {
		for (let n of y.towns.around(e, t)) y.townEligible(n) && E.set(n.id, {
			...n,
			kind: "town"
		});
		for (let n of l(v, e, t, y)) E.set("cave:" + n.x + ":" + n.z, {
			...n,
			kind: "cave"
		});
		for (let n of b.around(e, t)) E.set(n.id, n);
		for (let n of c(v, e, t, y)) E.set(n.id, n);
	}
	for (let e of i.slice(1)) {
		let t = e.from / 16 * 4;
		d.strokeStyle = [
			"",
			"#c3dc8b",
			"#d3ca78",
			"#df9e65",
			"#d06d75"
		][e.id], d.lineWidth = 1, d.setLineDash([5, 4]), d.beginPath(), d.arc(376, 376, t, 0, Math.PI * 2), d.stroke(), d.fillStyle = d.strokeStyle, d.font = "10px system-ui", d.fillText("Vòng " + e.id, 376 + t + 3, 376);
	}
	d.setLineDash([]);
	for (let e of o) E.set(e.id, {
		x: e.x,
		z: e.z,
		kind: "landmark"
	});
	for (let e of E.values()) {
		let t = (e.x + x / 2) / 16 * 4, n = (e.z + x / 2) / 16 * 4;
		t < 0 || n < 0 || t > 752 || n > 752 || (d.fillStyle = e.kind === "town" ? "#ffd27d" : e.kind === "cave" ? "#673c85" : e.kind === "waystone" ? "#d5ffef" : "#bfdcec", d.fillRect(t - 2, n - 2, e.kind === "town" ? 7 : 4, e.kind === "town" ? 7 : 4));
	}
	d.font = "bold 11px system-ui", d.textAlign = "left";
	for (let e of o) {
		let t = (e.x + x / 2) / 16 * 4, n = (e.z + x / 2) / 16 * 4;
		if (d.strokeStyle = y.heightAt(e.x, e.z) < y.waterLevelAt(e.x, e.z) ? "#ff6455" : e.waterBias === void 0 ? "#c8ffe8" : "#78d6ec", d.beginPath(), d.arc(t, n, Math.max(2, e.areaRadius / 16 * 4), 0, Math.PI * 2), d.stroke(), d.fillStyle = "#142b25", d.fillRect(t + 4, n - 12, 38, 14), d.fillStyle = "#e7ffee", d.fillText(e.code, t + 6, n - 1), document.getElementById("qa-visual")?.checked) {
			for (let [r, i, a] of [
				[
					e.visualRadius ?? 0,
					"#fff2d0",
					[]
				],
				[
					e.heroRadius ?? 0,
					"#f1ba58",
					[3, 2]
				],
				[
					e.fadeRadius ?? 0,
					"#72d2ed",
					[1, 3]
				]
			]) d.strokeStyle = i, d.setLineDash([...a]), d.beginPath(), d.arc(t, n, r / 16 * 4, 0, Math.PI * 2), d.stroke();
			d.setLineDash([]);
		}
		e.danger !== void 0 && (d.strokeStyle = "#ec7a9b", d.setLineDash([3, 2]), d.beginPath(), d.arc(t, n, Math.max(60, e.areaRadius) / 16 * 4, 0, Math.PI * 2), d.stroke(), d.setLineDash([]));
	}
	let D = document.getElementById("authored-sites");
	D || (D = document.createElement("section"), D.id = "authored-sites", u.after(D)), D.replaceChildren();
	let O = document.createElement("h2");
	O.textContent = "21 địa danh chính · 26 điểm · thiết kế hình ảnh mới", D.append(O);
	let k = document.createElement("table"), A = document.createElement("tr");
	for (let e of [
		"Mã",
		"Địa danh",
		"Tọa độ",
		"Cao độ",
		"Biome",
		"Vòng",
		"Nền",
		"Rc / Rh / Rt",
		"Mật độ lõi → vành"
	]) {
		let t = document.createElement("th");
		t.textContent = e, A.append(t);
	}
	k.append(A);
	for (let t of o) {
		let i = document.createElement("tr");
		for (let a of [
			t.code,
			t.name,
			t.x + ", " + t.z,
			y.heightAt(t.x, t.z).toFixed(2),
			e[y.biomeAt(t.x, t.z).id],
			String(r(t.x, t.z).id),
			y.heightAt(t.x, t.z) < y.waterLevelAt(t.x, t.z) ? "⚠ Tâm dưới nước" : "Đất khô",
			[
				t.visualRadius,
				t.heroRadius,
				t.fadeRadius
			].join(" / "),
			n.filter((e) => e.code.split(":")[0] === t.code).map((e) => (e.category ?? "hoa") + ": " + e.corePerTile + " → " + e.heroPerTile).join("; ")
		]) {
			let e = document.createElement("td");
			e.textContent = a, i.append(e);
		}
		k.append(i);
	}
	D.append(k);
	let j = "Seed " + v + " · " + Math.round(performance.now() - S) + " ms · Nước " + (w / T.length * 100).toFixed(1) + "% · " + Object.entries(C).map(([t, n]) => e[t] + ": " + (n / T.length * 100).toFixed(1) + "%").join(" · ");
	f.textContent = j + " · Đang kiểm tra đường tới các địa điểm…";
	let M = new Worker(new URL(
		/* @vite-ignore */
		"/openworld/assets/navigation-worker-C1OMcoWG.js",
		"" + import.meta.url
	), { type: "module" });
	M.onmessage = (e) => {
		let t = e.data;
		f.textContent = j + (t.error ? " · Không kiểm tra được đường: " + t.error : " · Đi bộ/nhảy bậc thấp tới " + t.reached + "/" + t.total + " địa điểm (" + (t.reached / Math.max(1, t.total) * 100).toFixed(1) + "%) · BFS bước 4, kiểm tra địa hình mỗi 2 bước; loại nước sâu hơn 1m.") + _(t.targets);
		for (let e of t.targets ?? []) if (!e.reached) {
			let t = (e.x + x / 2) / 16 * 4, n = (e.z + x / 2) / 16 * 4;
			d.strokeStyle = "#ff5140", d.strokeRect(t - 5, n - 5, 10, 10);
		}
		M.terminate(), m.disabled = !1, g = !1;
	}, M.onerror = () => {
		M.terminate(), f.textContent = j + " · Không tải được kiểm tra đường.", m.disabled = !1, g = !1;
	}, M.postMessage({
		seed: v,
		preset: y.preset,
		targets: [...E].map(([e, t]) => ({
			...t,
			id: e
		})),
		radius: 1500
	});
}
document.getElementById("qa-visual")?.addEventListener("change", () => void v()), document.querySelector("button").onclick = () => void v(), v();
