import { di as e, hi as t, li as n, pi as r, r as i, ri as a, ui as o } from "./landmarks-DEPys7Qs.js";
// src/openworld/world-sites.ts
function s(e, n, r, i) {
	let a = Math.floor(n / 160), o = Math.floor(r / 160), s = [];
	for (let n = a - 1; n <= a + 1; n++) for (let r = o - 1; r <= o + 1; r++) {
		let a = t(e ^ Math.imul(n, 81397) ^ Math.imul(r, 21961) ^ 37491);
		if (a() > .6) continue;
		let o = a() < .6 ? "ruin" : "camp";
		for (let e = 0; e < 12; e++) {
			let e = Math.round((n + .15 + a() * .7) * 160), t = Math.round((r + .15 + a() * .7) * 160), c = i.heightAt(e, t);
			if (!(Math.hypot(e, t) < 55 || c < i.preset.waterLevel + .5) && ![
				[-3, -3],
				[3, -3],
				[-3, 3],
				[3, 3]
			].some(([n, r]) => Math.abs(i.heightAt(e + n, t + r) - c) > .85)) {
				s.push({
					id: "site:" + n + ":" + r,
					kind: o,
					x: e,
					y: c,
					z: t
				});
				break;
			}
		}
	}
	return s;
}
var c = /* @__PURE__ */ new WeakMap();
function l(t, n, i, l) {
	if (l.preset.generationVersion !== 2) return s(t, n, i, l).filter((e) => !l.preset.chapterOne || !o(e.x, e.z));
	let u = c.get(l);
	u || (u = new a(512), c.set(l, u));
	let d = [], f = Math.floor(n / 160), p = Math.floor(i / 160);
	for (let n of ["ruin", "camp"]) for (let i = f - 1; i <= f + 1; i++) for (let a = p - 1; a <= p + 1; a++) {
		let o = "site:" + n + ":" + i + ":" + a, s = u.get(o);
		if (s === void 0) {
			let c = r(t, i, a, e[n], (e) => {
				let t = l.heightAt(e.x, e.z);
				return t >= l.preset.waterLevel + .5 && !l.towns?.near(e.x, e.z) && (n !== "camp" || (l.habitatAt?.(e.x, e.z).canopy ?? .5) > .25) && [
					[-3, -3],
					[3, -3],
					[-3, 3],
					[3, 3]
				].every(([n, r]) => Math.abs(l.heightAt(e.x + n, e.z + r) - t) <= .85);
			});
			s = c ? {
				id: o,
				kind: n,
				x: c.x,
				z: c.z,
				y: l.heightAt(c.x, c.z)
			} : null, u.set(o, s);
		}
		s && d.push(s);
	}
	return d.filter((e) => !l.preset.chapterOne || !o(e.x, e.z));
}
// src/openworld/cave-sites.ts
function u(t, a, s, c) {
	let l = [{
		x: 16,
		z: -8
	}], u = Math.floor(a / 160), d = Math.floor(s / 160);
	for (let n = u - 1; n <= u + 1; n++) for (let i = d - 1; i <= d + 1; i++) {
		let a = r(t, n, i, e.cave, (e) => !c.towns?.near(e.x, e.z) && c.heightAt(e.x, e.z) >= c.preset.waterLevel + .2 && c.slopeAt(e.x, e.z) <= .85);
		a && (!c.preset.chapterOne || !o(a.x, a.z) || c.foundations?.some((e) => e.radius === 4 && e.x === a.x && e.z === a.z)) && l.push({
			x: a.x,
			z: a.z
		});
	}
	if (c.preset.chapterOne) {
		l.push({ ...i });
		let e = n("L12b");
		l.push({
			x: e.x,
			z: e.z
		});
	}
	return l;
}
export { l as n, u as t };
