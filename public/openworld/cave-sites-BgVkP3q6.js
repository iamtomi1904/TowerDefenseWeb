import { Ci as e, Ki as t, hi as n, ji as r, ki as i, s as a, xi as o } from "./difficulty-CSVbBzxm.js";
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
function l(t, i, a, l) {
	if (l.preset.generationVersion !== 2) return s(t, i, a, l).filter((e) => !l.preset.chapterOne || !r(e.x, e.z));
	let u = c.get(l);
	u || (u = new n(512), c.set(l, u));
	let d = [], f = Math.floor(i / 160), p = Math.floor(a / 160);
	for (let n of ["ruin", "camp"]) for (let r = f - 1; r <= f + 1; r++) for (let i = p - 1; i <= p + 1; i++) {
		let a = "site:" + n + ":" + r + ":" + i, s = u.get(a);
		if (s === void 0) {
			let c = e(t, r, i, o[n], (e) => {
				let t = l.heightAt(e.x, e.z);
				return t >= l.preset.waterLevel + .5 && !l.towns?.near(e.x, e.z) && (n !== "camp" || (l.habitatAt?.(e.x, e.z).canopy ?? .5) > .25) && [
					[-3, -3],
					[3, -3],
					[-3, 3],
					[3, 3]
				].every(([n, r]) => Math.abs(l.heightAt(e.x + n, e.z + r) - t) <= .85);
			});
			s = c ? {
				id: a,
				kind: n,
				x: c.x,
				z: c.z,
				y: l.heightAt(c.x, c.z)
			} : null, u.set(a, s);
		}
		s && d.push(s);
	}
	return d.filter((e) => !l.preset.chapterOne || !r(e.x, e.z));
}
// src/openworld/cave-sites.ts
function u(t, n, s, c) {
	let l = [{
		x: 16,
		z: -8
	}], u = Math.floor(n / 160), d = Math.floor(s / 160);
	for (let n = u - 1; n <= u + 1; n++) for (let i = d - 1; i <= d + 1; i++) {
		let a = e(t, n, i, o.cave, (e) => !c.towns?.near(e.x, e.z) && c.heightAt(e.x, e.z) >= c.preset.waterLevel + .2 && c.slopeAt(e.x, e.z) <= .85);
		a && (!c.preset.chapterOne || !r(a.x, a.z) || c.foundations?.some((e) => e.radius === 4 && e.x === a.x && e.z === a.z)) && l.push({
			x: a.x,
			z: a.z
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
