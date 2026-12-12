import { Hi as e, Ii as t, Oi as n, Pa as r, Pi as i, Wi as a, s as o } from "./difficulty-C3jAZbZr.js";
// src/openworld/world-sites.ts
function s(e, t, n, i) {
	let a = Math.floor(t / 160), o = Math.floor(n / 160), s = [];
	for (let t = a - 1; t <= a + 1; t++) for (let n = o - 1; n <= o + 1; n++) {
		let a = r(e ^ Math.imul(t, 81397) ^ Math.imul(n, 21961) ^ 37491);
		if (a() > .6) continue;
		let o = a() < .6 ? "ruin" : "camp";
		for (let e = 0; e < 12; e++) {
			let e = Math.round((t + .15 + a() * .7) * 160), r = Math.round((n + .15 + a() * .7) * 160), c = i.heightAt(e, r);
			if (!(Math.hypot(e, r) < 55 || c < i.preset.waterLevel + .5) && ![
				[-3, -3],
				[3, -3],
				[-3, 3],
				[3, 3]
			].some(([t, n]) => Math.abs(i.heightAt(e + t, r + n) - c) > .85)) {
				s.push({
					id: "site:" + t + ":" + n,
					kind: o,
					x: e,
					y: c,
					z: r
				});
				break;
			}
		}
	}
	return s;
}
var c = /* @__PURE__ */ new WeakMap();
function l(e, r, o, l) {
	if (l.preset.generationVersion !== 2) return s(e, r, o, l).filter((e) => !l.preset.chapterOne || !a(e.x, e.z));
	let u = c.get(l);
	u || (u = new n(512), c.set(l, u));
	let d = [], f = Math.floor(r / 160), p = Math.floor(o / 160);
	for (let n of ["ruin", "camp"]) for (let r = f - 1; r <= f + 1; r++) for (let a = p - 1; a <= p + 1; a++) {
		let o = "site:" + n + ":" + r + ":" + a, s = u.get(o);
		if (s === void 0) {
			let c = t(e, r, a, i[n], (e) => {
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
	return d.filter((e) => !l.preset.chapterOne || !a(e.x, e.z));
}
// src/openworld/cave-sites.ts
function u(n, r, s, c) {
	let l = [{
		x: 16,
		z: -8
	}], u = Math.floor(r / 160), d = Math.floor(s / 160);
	for (let e = u - 1; e <= u + 1; e++) for (let r = d - 1; r <= d + 1; r++) {
		let o = t(n, e, r, i.cave, (e) => !c.towns?.near(e.x, e.z) && c.heightAt(e.x, e.z) >= c.preset.waterLevel + .2 && c.slopeAt(e.x, e.z) <= .85);
		o && (!c.preset.chapterOne || !a(o.x, o.z) || c.foundations?.some((e) => e.radius === 4 && e.x === o.x && e.z === o.z)) && l.push({
			x: o.x,
			z: o.z
		});
	}
	if (c.preset.chapterOne) {
		l.push({ ...o });
		let t = e("L12b");
		l.push({
			x: t.x,
			z: t.z
		});
	}
	return l;
}
export { l as n, u as t };
