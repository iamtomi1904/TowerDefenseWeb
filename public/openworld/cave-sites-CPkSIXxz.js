import { Ai as e, Di as t, Mi as n, Oi as r, Ti as i, s as a, yi as o } from "./difficulty-b8HDDZ8_.js";
// src/openworld/world-sites.ts
function s(e, t, r, i) {
	let a = Math.floor(t / 160), o = Math.floor(r / 160), s = [];
	for (let t = a - 1; t <= a + 1; t++) for (let r = o - 1; r <= o + 1; r++) {
		let a = n(e ^ Math.imul(t, 81397) ^ Math.imul(r, 21961) ^ 37491);
		if (a() > .6) continue;
		let o = a() < .6 ? "ruin" : "camp";
		for (let e = 0; e < 12; e++) {
			let e = Math.round((t + .15 + a() * .7) * 160), n = Math.round((r + .15 + a() * .7) * 160), c = i.heightAt(e, n);
			if (!(Math.hypot(e, n) < 55 || c < i.preset.waterLevel + .5) && ![
				[-3, -3],
				[3, -3],
				[-3, 3],
				[3, 3]
			].some(([t, r]) => Math.abs(i.heightAt(e + t, n + r) - c) > .85)) {
				s.push({
					id: "site:" + t + ":" + r,
					kind: o,
					x: e,
					y: c,
					z: n
				});
				break;
			}
		}
	}
	return s;
}
var c = /* @__PURE__ */ new WeakMap();
function l(n, i, a, l) {
	if (l.preset.generationVersion !== 2) return s(n, i, a, l).filter((e) => !l.preset.chapterOne || !t(e.x, e.z));
	let u = c.get(l);
	u || (u = new o(512), c.set(l, u));
	let d = [], f = Math.floor(i / 160), p = Math.floor(a / 160);
	for (let t of ["ruin", "camp"]) for (let i = f - 1; i <= f + 1; i++) for (let a = p - 1; a <= p + 1; a++) {
		let o = "site:" + t + ":" + i + ":" + a, s = u.get(o);
		if (s === void 0) {
			let c = e(n, i, a, r[t], (e) => {
				let n = l.heightAt(e.x, e.z);
				return n >= l.preset.waterLevel + .5 && !l.towns?.near(e.x, e.z) && (t !== "camp" || (l.habitatAt?.(e.x, e.z).canopy ?? .5) > .25) && [
					[-3, -3],
					[3, -3],
					[-3, 3],
					[3, 3]
				].every(([t, r]) => Math.abs(l.heightAt(e.x + t, e.z + r) - n) <= .85);
			});
			s = c ? {
				id: o,
				kind: t,
				x: c.x,
				z: c.z,
				y: l.heightAt(c.x, c.z)
			} : null, u.set(o, s);
		}
		s && d.push(s);
	}
	return d.filter((e) => !l.preset.chapterOne || !t(e.x, e.z));
}
// src/openworld/cave-sites.ts
function u(n, o, s, c) {
	let l = [{
		x: 16,
		z: -8
	}], u = Math.floor(o / 160), d = Math.floor(s / 160);
	for (let i = u - 1; i <= u + 1; i++) for (let a = d - 1; a <= d + 1; a++) {
		let o = e(n, i, a, r.cave, (e) => !c.towns?.near(e.x, e.z) && c.heightAt(e.x, e.z) >= c.preset.waterLevel + .2 && c.slopeAt(e.x, e.z) <= .85);
		o && (!c.preset.chapterOne || !t(o.x, o.z) || c.foundations?.some((e) => e.radius === 4 && e.x === o.x && e.z === o.z)) && l.push({
			x: o.x,
			z: o.z
		});
	}
	if (c.preset.chapterOne) {
		l.push({ ...a });
		let e = i("L12b");
		l.push({
			x: e.x,
			z: e.z
		});
	}
	return l;
}
export { l as n, u as t };
