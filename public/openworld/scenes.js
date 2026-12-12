import { $t as e, Bt as t, Ct as n, Dr as r, Dt as i, G as a, Ht as o, Ki as s, Li as c, Ma as l, Pt as u, Qr as d, Si as f, T as p, Tn as m, X as ee, Zr as h, Zt as te, _ as ne, at as re, cn as g, fn as ie, hr as ae, ot as oe, pn as _, pt as se, q as ce, v as le, wa as ue, wn as de, xn as fe, y as pe, z as me } from "./difficulty-C3jAZbZr.js";
import { $n as he, $t as ge, B as _e, Bn as ve, H as ye, Jn as be, Mn as xe, Q as Se, Qn as Ce, Qt as we, T as Te, U as Ee, Un as De, V as Oe, W as ke, Xt as Ae, Zt as je, _ as Me, _n as Ne, a as Pe, ar as Fe, c as Ie, cr as Le, ct as Re, dn as ze, en as Be, fn as Ve, j as He, kn as Ue, l as We, mr as Ge, n as Ke, nt as qe, o as Je, s as Ye, sn as Xe, sr as Ze, t as Qe, un as $e, vn as et, xn as tt, y as nt, yn as rt, zn as v } from "./chunks-9nCZywDf.js";
// src/openworld/hero-fitting-state.ts
var it = {
	basic: {
		name: "Đồ cơ bản",
		outfit: {}
	},
	...Object.fromEntries([
		["leaf", "Lá đan"],
		["bark", "Vỏ cây"],
		["cloth", "Vải thô"],
		["padded", "Vải đệm"]
	].map(([e, t]) => [e, {
		name: t,
		outfit: {
			head: e + "_hat",
			body: e + "_coat",
			legs: e + "_pants",
			feet: e + "_boots"
		}
	}])),
	linen: {
		name: "Áo lanh và váy",
		outfit: {
			body: "linen_blouse",
			legs: "linen_skirt",
			feet: "basic_boots"
		}
	},
	moon_skirt: {
		name: "Lụa Nguyệt · váy",
		outfit: {
			head: "moonweave_circlet",
			body: "moonweave_coat",
			legs: "moonweave_skirt",
			feet: "moonweave_boots"
		}
	},
	moon_pants: {
		name: "Lụa Nguyệt · quần",
		outfit: {
			head: "moonweave_circlet",
			body: "moonweave_coat",
			legs: "moonweave_pants",
			feet: "moonweave_boots"
		}
	},
	wolf: {
		name: "Áo Bạch Mao",
		outfit: {
			body: "white_wolf_coat",
			legs: "cloth_pants",
			feet: "cloth_boots"
		}
	}
}, at = {
	idle: "Đứng / thở",
	walk: "Đi bộ",
	run: "Chạy",
	jump: "Nhảy",
	fall: "Rơi",
	land: "Tiếp đất",
	attack: "Đánh",
	hit: "Trúng đòn",
	gather: "Thu gom",
	cast: "Niệm phép",
	chop: "Chặt cây",
	mine: "Khai thác",
	pick: "Hái trái",
	swim: "Bơi",
	bow: "Kéo cung",
	fish: "Giữ cần câu",
	fish_cast: "Thả câu",
	sow: "Gieo hạt",
	water: "Tưới cây",
	till: "Cuốc đất",
	feed: "Cho ăn",
	build: "Xây / sửa"
};
function ot(e) {
	return /bow/.test(e) ? "bow" : /fishing/.test(e) ? "fish_cast" : /axe/.test(e) ? "chop" : /pick|hammer/.test(e) ? "mine" : /sickle|knife/.test(e) ? "pick" : "attack";
}
// src/openworld/hero-fitting-review.ts
var st = class {
	root = new t();
	panel = document.createElement("details");
	actor = new Ae(ne, "lam");
	hero = "lam";
	outfit = {};
	weapon = "";
	action = "idle";
	direction = 0;
	phase = 0;
	playing = !0;
	speed = 1;
	slots = /* @__PURE__ */ new Map();
	actionSelect;
	weaponSelect;
	frameInput;
	playButton;
	status;
	constructor() {
		this.root.name = "hero-fitting-preview", this.root.add(this.actor.root), this.root.visible = !1, this.panel.id = "hero-fitting-panel", this.panel.open = !0, this.panel.hidden = !0, document.body.append(this.panel);
		let e = document.createElement("summary");
		e.textContent = "Thử nhân vật · Không lưu", this.panel.append(e);
		let t = (e, t, n) => {
			let r = document.createElement("label");
			r.append(document.createTextNode(e));
			let i = document.createElement("select");
			i.setAttribute("aria-label", e);
			for (let [e, n] of t) {
				let t = document.createElement("option");
				t.value = e, t.textContent = n, i.append(t);
			}
			return i.onchange = () => n(i.value), r.append(i), this.panel.append(r), i;
		};
		t("Nhân vật chính", [["lam", "Lam Nhi"], ["phong", "Phong Du"]], (e) => {
			this.hero = e, this.actor.dispose(), this.actor.root.removeFromParent(), this.actor = new Ae(ne, this.hero), this.root.add(this.actor.root), this.apply();
		});
		let n = t("Bộ trang phục", [...Object.entries(it).map(([e, t]) => [e, t.name]), ["", "Phối riêng"]], (e) => {
			it[e] && (this.outfit = { ...it[e].outfit }, this.refreshSlots(), this.apply());
		}), r = {
			basic_shirt: "Áo cơ bản",
			basic_trousers: "Quần cơ bản",
			basic_boots: "Ủng cơ bản"
		};
		for (let [e, i] of [
			["head", "Mũ / trán"],
			["body", "Áo"],
			["legs", "Quần / váy"],
			["feet", "Giày / ủng"]
		]) {
			let a = [["", e === "head" ? "Không đội mũ" : "Đồ cơ bản"], ...Object.entries($e).filter(([, t]) => t.slot === e).map(([e]) => [e, tt[e]?.name ?? r[e] ?? e])];
			this.slots.set(e, t(i, a, (t) => {
				t ? this.outfit[e] = t : delete this.outfit[e], n.value = "", this.apply();
			}));
		}
		this.weaponSelect = t("Vũ khí / công cụ", [["", "Tay không"], ...Object.entries(tt).filter(([e, t]) => ["weapon", "tool"].includes(t.slot) && Be(e)).map(([e, t]) => [e, t.name])], (e) => {
			this.weapon = e, this.apply();
		}), this.actionSelect = t("Hành động", ze.map((e) => [e, at[e]]), (e) => {
			this.action = e, this.phase = 0;
		}), t("Hướng nhìn", [
			["0", "Mặt trước"],
			["1", "Bên phải"],
			["2", "Mặt sau"],
			["3", "Bên trái"]
		], (e) => this.direction = Number(e)), t("Tốc độ", [
			["1", "1×"],
			["0.5", "0,5×"],
			["0.25", "0,25×"],
			["1.5", "1,5×"],
			["2", "2×"]
		], (e) => this.speed = Number(e));
		let i = document.createElement("div");
		i.className = "fitting-buttons", this.panel.append(i);
		let a = (e, t) => {
			let n = document.createElement("button");
			return n.type = "button", n.textContent = e, n.onclick = t, i.append(n), n;
		};
		this.playButton = a("Tạm dừng", () => {
			this.playing = !this.playing, this.playButton.textContent = this.playing ? "Tạm dừng" : "Chạy hoạt ảnh";
		}), a("Thử đòn / dùng công cụ", () => {
			this.action = ot(this.weapon), this.actionSelect.value = this.action, this.phase = 0, this.playing = !0, this.playButton.textContent = "Tạm dừng";
		}), a("Mặc lại đồ cơ bản", () => {
			n.value = "basic", this.outfit = {}, this.weapon = "", this.weaponSelect.value = "", this.action = "idle", this.actionSelect.value = "idle", this.refreshSlots(), this.apply();
		});
		let o = document.createElement("label");
		o.textContent = "Khung hình", this.frameInput = document.createElement("input"), Object.assign(this.frameInput, {
			type: "range",
			min: "0",
			max: "3",
			step: "1",
			value: "0"
		}), this.frameInput.setAttribute("aria-label", "Khung hình nhân vật"), this.frameInput.oninput = () => {
			this.playing = !1, this.playButton.textContent = "Chạy hoạt ảnh", this.phase = Number(this.frameInput.value) / 4;
		}, o.append(this.frameInput), this.panel.append(o), this.status = document.createElement("output"), this.status.setAttribute("aria-live", "off"), this.panel.append(this.status), this.apply();
	}
	refreshSlots() {
		for (let [e, t] of this.slots) t.value = this.outfit[e] ?? "";
	}
	apply() {
		this.actor.armorVisual = { ...this.outfit }, this.actor.bodyArmor = !!this.outfit.body, this.actor.equippedWeapon = this.weapon || null;
	}
	show(e) {
		this.root.visible = e, this.panel.hidden = !e;
	}
	update(e, t) {
		if (!this.root.visible) return;
		this.playing && (this.phase = (this.phase + e * this.speed / Ve[this.action]) % 1);
		let n = Math.min(3, Math.floor(this.phase * 4));
		this.actor.setPreviewPose(this.action, n, this.direction), this.actor.faceCamera(t), this.frameInput.value = String(n), this.status.textContent = at[this.action] + " · " + (n + 1) + "/4 · " + (this.playing ? "Đang chạy" : "Đã dừng");
	}
	dispose() {
		this.actor.dispose(), this.root.removeFromParent(), this.panel.remove();
	}
}, ct = class {
	root = new t();
	meshes = [];
	rotation = 0;
	definitions = [
		{
			id: "house_hut",
			size: v(1),
			offset: -16,
			depth: -12
		},
		{
			id: "house_cabin",
			size: v(2),
			offset: 0,
			depth: -12
		},
		{
			id: "village_resident_house",
			size: 10,
			offset: 16,
			depth: -12
		},
		{
			id: "house_stone_house",
			size: v(3),
			offset: -10,
			depth: 13
		},
		{
			id: "house_manor_house",
			size: v(4),
			offset: 10,
			depth: 13
		}
	];
	constructor() {
		let e = new g(new m(120, 120), new _({
			color: "#8a9572",
			roughness: 1
		}));
		e.rotation.x = -Math.PI / 2, e.position.y = -.06, this.root.add(e), this.refresh();
	}
	turn() {
		return this.rotation = (this.rotation + 1) % 4, this.refresh(), this.rotation;
	}
	refresh() {
		for (let e of this.meshes) this.root.remove(e), e.geometry.dispose(), e.material.dispose();
		this.meshes = [];
		for (let e of this.definitions) {
			let t = ge(e.id, this.rotation), n = ve[e.id];
			if (!t || !n) continue;
			let r = e.size * n.height / n.width, i = new m(e.size, r);
			i.translate(0, (n.foot - .5) * r, 0);
			let a = me(t.map, t.normalMap);
			a.userData.spritePixelGrid = new h(n.width, n.height);
			let o = new g(i, a);
			o.layers.set(1), o.position.set(e.offset + e.depth, 0, -e.offset + e.depth), ye(o, e.id, e.size, this.rotation, {
				width: e.size,
				depth: e.id === "village_resident_house" ? 8 : e.size * .7
			}), this.root.add(o), this.meshes.push(o);
		}
	}
	update(e) {
		for (let t of this.meshes) Ee(t, e) || e.getWorldQuaternion(t.quaternion);
	}
}, lt = /* @__PURE__ */ new Set([
	"KeyW",
	"KeyA",
	"KeyS",
	"KeyD",
	"ArrowUp",
	"ArrowLeft",
	"ArrowDown",
	"ArrowRight",
	"ShiftLeft",
	"ShiftRight",
	"Space"
]);
function ut(e) {
	let t = Number(e.has("KeyA") || e.has("ArrowLeft")) - Number(e.has("KeyD") || e.has("ArrowRight")), n = Number(e.has("KeyW") || e.has("ArrowUp")) - Number(e.has("KeyS") || e.has("ArrowDown")), r = Math.hypot(t, n) || 1;
	return {
		x: t / r,
		y: n / r,
		sprint: e.has("ShiftLeft") || e.has("ShiftRight")
	};
}
var dt = class {
	keys = /* @__PURE__ */ new Set();
	jump = !1;
	enabled = !1;
	vector = new h();
	constructor(e) {
		e.tabIndex = 0, e.setAttribute("aria-label", "Cảnh xem trước · dùng WASD hoặc phím mũi tên để đi"), e.style.outline = "none", e.addEventListener("pointerdown", () => e.focus({ preventScroll: !0 })), window.addEventListener("keydown", (e) => {
			let t = e.target;
			this.enabled && !t?.closest("input,select,textarea,button,[contenteditable=\"true\"]") && lt.has(e.code) && (e.preventDefault(), e.code === "Space" && !e.repeat && (this.jump = !0), this.keys.add(e.code));
		}), window.addEventListener("keyup", (e) => {
			this.keys.delete(e.code);
		}), window.addEventListener("blur", () => this.reset()), document.addEventListener("visibilitychange", () => {
			document.hidden && this.reset();
		});
	}
	reset() {
		this.keys.clear(), this.jump = !1;
	}
	setEnabled(e) {
		this.enabled !== e && this.reset(), this.enabled = e;
	}
	sample() {
		let e = ut(this.keys), t = this.jump;
		return this.jump = !1, this.vector.set(e.x, e.y), {
			move: this.vector,
			sprint: e.sprint,
			jump: t,
			active: this.vector.lengthSq() > 0 || t
		};
	}
}, ft = class {
	root = new t();
	terrain;
	key = "";
	line;
	cellSize = 0;
	heights = /* @__PURE__ */ new Map();
	constructor() {
		this.root.visible = !1;
	}
	update(t, n, r, i = {}) {
		if (!this.root.visible) return;
		let a = i.cellSize ?? t.preset.tileSize, o = Math.ceil(Math.min(160, Math.max(12, r)) / a), s = Math.floor(n.x / (a * 4)) * 4, c = Math.floor(n.z / (a * 4)) * 4, l = s + ":" + c + ":" + o + ":" + a + ":" + JSON.stringify(i);
		if (this.terrain === t && this.key === l) return;
		(this.terrain !== t || this.cellSize !== a) && this.heights.clear(), this.terrain = t, this.cellSize = a, this.key = l;
		let u = new Float32Array((o * 2 + 1) ** 2 * 24), d = .015, f = /* @__PURE__ */ new Set(), p = 0;
		for (let e = s - o; e <= s + o; e++) for (let n = c - o; n <= c + o; n++) {
			let r = e * a, o = n * a, s = i.bounds;
			if (s && (r < s.minX || r + a > s.maxX || o < s.minZ || o + a > s.maxZ) || i.maxHeight !== void 0 && t.heightAt(r + a / 2, o + a / 2) >= i.maxHeight) continue;
			let c = e + "," + n;
			f.add(c);
			let l = this.heights.get(c);
			l || (l = [
				t.heightAt(r + d, o + d) + .14,
				t.heightAt(r + a - d, o + d) + .14,
				t.heightAt(r + a - d, o + a - d) + .14,
				t.heightAt(r + d, o + a - d) + .14
			], this.heights.set(c, l));
			for (let e of [
				0,
				1,
				1,
				2,
				2,
				3,
				3,
				0
			]) u[p++] = e === 1 || e === 2 ? r + a : r, u[p++] = l[e], u[p++] = e >= 2 ? o + a : o;
		}
		for (let e of this.heights.keys()) f.has(e) || this.heights.delete(e);
		let m = new oe();
		m.setAttribute("position", new re(u.subarray(0, p), 3)), this.line ? (this.line.geometry.dispose(), this.line.geometry = m) : (this.line = new e(m, new te({
			color: "#18352e",
			transparent: !0,
			opacity: .72,
			depthWrite: !1
		})), this.line.renderOrder = 2, this.root.add(this.line));
	}
}, pt = Object.keys(he).filter((e) => {
	let t = he[e].placement.toLowerCase();
	return t.startsWith("trong ") || t.includes("trong nhà");
});
function mt(e) {
	e.interior.objects = [];
	for (let t of pt) {
		let n = !1;
		for (let r = -8; r <= 8 && !n; r += 4) for (let i = -12; i <= 12 && !n; i += 5) n = !!e.place(t, i, r);
		if (!n) throw Error("Không đủ ô xem thử cho " + t);
	}
}
// src/openworld/interior-review-controls.ts
var ht = class {
	session;
	camera;
	player;
	changed;
	root = new t();
	view = new ke();
	controls = document.createElement("div");
	select = document.createElement("select");
	status = document.createElement("span");
	armed = !1;
	enabled = !1;
	ray = new ae();
	plane = new de(new d(0, 1, 0), 0);
	point = new d();
	constructor(e, t, n, r, i) {
		this.session = e, this.camera = n, this.player = r, this.changed = i, this.root.add(this.view.root), this.controls.className = "interior-review-controls", Object.assign(this.controls.style, {
			position: "fixed",
			left: "12px",
			bottom: "52px",
			zIndex: "3",
			display: "flex",
			gap: "8px",
			alignItems: "center",
			padding: "8px",
			background: "#15362fee",
			color: "#f1dfac",
			border: "1px solid #9d8753"
		}), this.select.setAttribute("aria-label", "Đồ nội thất xem thử");
		let a = document.createElement("button");
		a.textContent = "Di chuyển thử";
		let o = document.createElement("button");
		o.textContent = "Hủy di chuyển", a.onclick = () => {
			this.armed = !0, this.status.textContent = "Rê chuột trên sàn · xanh: đặt được · đỏ: vướng";
		}, o.onclick = () => this.cancel(), this.select.onchange = () => {
			this.armed = !1, this.view.showPreview("", null, 0, !1), this.status.textContent = "Đã chọn " + this.select.selectedOptions[0]?.textContent;
		}, this.status.setAttribute("role", "status"), this.controls.append(this.select, a, o, this.status), document.body.append(this.controls);
		let s = (e) => {
			if (!this.enabled || !this.armed) return null;
			let n = t.getBoundingClientRect();
			if (this.ray.setFromCamera(new h((e.clientX - n.left) / n.width * 2 - 1, 1 - (e.clientY - n.top) / n.height * 2), this.camera), !this.ray.ray.intersectPlane(this.plane, this.point)) return this.view.showPreview("", null, 0, !1), null;
			let r = this.session.interiorMovePreview(this.select.value, this.point, this.player());
			return r && this.view.showPreview(r.kind, r.point, r.rotation, r.valid, !0), r;
		};
		t.addEventListener("pointermove", s), t.addEventListener("pointerleave", () => this.view.showPreview("", null, 0, !1)), t.addEventListener("click", (e) => {
			let t = s(e);
			t && (t.valid ? (this.status.textContent = this.session.moveFurniture(this.select.value, { ...t.point }, this.player(), {
				heightAt: () => 0,
				waterLevel: -1,
				blocked: () => !1
			}), this.changed(), this.armed = !1, this.view.showPreview("", null, 0, !1)) : this.status.textContent = "Ô bị vướng, ngoài tầm hoặc chắn lối cửa");
		});
	}
	cancel() {
		this.armed = !1, this.view.showPreview("", null, 0, !1), this.status.textContent = "Chỉ thay đổi cảnh xem thử · không lưu thế giới";
	}
	show(e) {
		this.enabled = e, this.controls.hidden = !e, this.controls.style.display = e ? "flex" : "none", this.select.replaceChildren();
		for (let e of this.session.homestead.interior.objects) {
			let t = document.createElement("option");
			t.value = e.id, t.textContent = he[e.kind].name, this.select.append(t);
		}
		this.cancel();
	}
}, gt = class {
	root = new t();
	projects = new De();
	view = new ke();
	constructor() {
		let e = new g(new m(64, 64), new _({
			color: "#9e956d",
			roughness: 1
		}));
		e.rotation.x = -Math.PI / 2, e.position.y = -.05, this.root.add(e, this.view.root);
		for (let e = 0; e < 3; e++) {
			let t = (e - 1) * 15, n = this.projects.place("house", {
				x: t,
				y: 0,
				z: -t
			}, be[1].cost);
			for (let t = 0; t < e; t++) this.projects.deliver(n, be[1].cost, () => !0), this.projects.work(n, 3);
			this.projects.deliver(n, be[1].cost, () => !0, e === 0 ? 6 : Infinity), e > 0 && this.projects.work(n, 1.5);
		}
	}
	update(e) {
		this.view.update(this.projects.projects.values(), e, !0);
	}
}, _t = class {
	root = new t();
	farm = new Le();
	view = new Me();
	sprites = [];
	canal;
	constructor() {
		let e = new g(new m(70, 58), new _({
			color: "#7b995c",
			roughness: 1
		}));
		e.rotation.x = -Math.PI / 2, e.position.y = -.05, this.root.add(e, this.view.root);
		let t = new g(new m(15, 5), new _({
			color: "#55aeb6",
			roughness: .25
		}));
		t.rotation.x = -Math.PI / 2, t.position.set(0, .01, -24), this.root.add(t);
		for (let e = 0; e < 6; e++) {
			let t = Xe(e < 3 ? "wood_bridge" : "stone_bridge", 1);
			t.position.set(-5 + e * 2, .6, -24), this.root.add(t);
		}
		for (let [e, t, n] of [
			[
				"poultry_coop",
				-18,
				-12
			],
			[
				"small_hutch",
				-5,
				-12
			],
			[
				"large_barn",
				12,
				-12
			],
			[
				"feed_trough",
				25,
				2
			],
			[
				"frost_canopy",
				-17,
				4
			],
			[
				"compost_bin",
				-5,
				3
			]
		]) {
			let r = Fe[e], i = He(r.art, r.extent);
			i.position.set(t, 0, n), this.sprites.push(i), this.root.add(i);
		}
		let n = {
			id: "review-canal",
			kind: "irrigation_canal",
			x: 5,
			y: 0,
			z: 4
		};
		this.canal = _e([n], n), this.canal.position.set(n.x, 0, n.z), this.root.add(this.canal);
		for (let [e, t] of Object.keys(Ze).entries()) {
			let n = this.farm.prepare((e % 6 - 2.5) * 4, 0, 14 + Math.floor(e / 6) * 6);
			n.seed = t, n.growth = 1, n.water = .8;
		}
		for (let [e, t] of ["carrot_seed", "mushroom_spawn"].entries()) for (let n = 0; n < 4; n++) {
			let r = this.farm.prepare(-28 + n * 4, 0, 14 + e * 6);
			r.seed = t, r.growth = [
				0,
				.2,
				.65,
				1
			][n], r.water = .8;
		}
	}
	update(e, t) {
		for (let t of this.sprites) e.getWorldQuaternion(t.quaternion);
		this.view.update(this.farm.plots.values(), e, !0, 0), Oe(this.canal, 8, t);
	}
}, vt = {
	beacon: "beacon-altar",
	cave: "prop_cave_mouth_l",
	village: "village_market",
	meadow: "nature_blue_bell",
	circle: "lm_council_table",
	tower: "watchtower-ruin-25d",
	lake: "lm_lake_shrine",
	bridge: "lm_bridge_old",
	camp: "prop_tent_torn",
	waterfall: "spirit_water_source",
	mountain: "summit-observatory",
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
}, yt = () => new Promise((e) => requestAnimationFrame(() => e())), bt = class {
	root = new t();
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
		for (let t of c) {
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
			let r = He(t.code === "L12b" ? "lm_cave_crystal_entrance" : vt[t.kind], t.kind === "mother" ? 64 : 42);
			this.root.add(r), this.markers.push({
				mesh: r,
				button: n,
				point: new d(t.x, 0, t.z)
			});
		}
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
				let c = n + (t + .5) * 6, u = n + (s + .5) * 6, d = s * 246 + t, p = e.groundHeightAt(c, u), m = e.waterLevelAt(c, u);
				i[d] = +(p < m), r[d] = i[d] ? m : p, a[d] = i[d] ? 3578027 : o[e.biomeAt(c, u, p).id] ?? 6990677, !i[d] && f(c, u) > .4 && (a[d] = 14082285), !i[d] && l(c, u) > .4 && (a[d] = 9871273);
			}
			s % 8 == 0 && (t(Math.round(s / 246 * 70)), await yt());
		}
		let s = [], c = [], d = new se(), p = (e, t, n, r, i, a = 1) => {
			d.setHex(i).multiplyScalar(a);
			for (let i of [
				e,
				t,
				n,
				e,
				n,
				r
			]) s.push(...i), c.push(d.r, d.g, d.b);
		};
		for (let e = 0; e < 246; e++) {
			for (let t = 0; t < 246; t++) {
				let o = e * 246 + t, s = n + t * 6, c = n + e * 6, l = r[o], u = a[o];
				p([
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
				], u);
				let d = t < 245 ? r[o + 1] : -6, f = e < 245 ? r[o + 246] : -6;
				l > d + .1 && p([
					s + 6,
					d,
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
					d,
					c + 6
				], i[o] ? 6604752 : 7693385, .75), l > f + .1 && p([
					s,
					f,
					c + 6
				], [
					s + 6,
					f,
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
			e % 12 == 0 && (t(70 + Math.round(e / 246 * 29)), await yt());
		}
		let m = new oe();
		m.setAttribute("position", new u(s, 3)), m.setAttribute("color", new u(c, 3)), m.computeVertexNormals();
		let ee = new ie({
			vertexColors: !0,
			side: 2
		});
		this.root.add(new g(m, ee));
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
}, xt = {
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
}, St = class {
	root = new t();
	views = [];
	constructor() {
		this.show();
	}
	show(e = "") {
		this.clear();
		let t = Object.hasOwn(xt, e) ? [e] : ["npc_villager_a", "npc_villager_b"];
		for (let [e, n] of t.entries()) for (let r = 0; r < 3; r++) {
			let i = je(n, "walk", r, 0);
			if (!i) continue;
			let a = new m(2.8, 2.8);
			a.translate(0, 2.8 * (54 / 64 - .5), 0);
			let o = new g(a, me(i.map, i.normalMap));
			o.position.set((e - (t.length - 1) / 2) * 6, 0, (r - 1) * 4), o.layers.set(1), this.root.add(o), this.views.push({
				id: n,
				direction: r,
				mesh: o
			});
		}
	}
	update(e, t, n) {
		for (let { id: r, direction: i, mesh: a } of this.views) {
			let o = je(r, t, i, n);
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
var y = document.getElementById("preview-loading"), b = !1, Ct = !1, wt = !1, Tt = !1;
n.onStart = () => {
	b = !1, y.dataset.ready = "false";
}, n.onLoad = () => {
	b = !0;
}, n.onError = () => {
	Ct = !0;
};
var x = new r();
x.background = new se("#0c1113");
var S = new Ge({ antialias: !1 });
S.setPixelRatio(1), S.toneMapping = 4, S.toneMappingExposure = 1.12, S.domElement.style.imageRendering = "pixelated", document.getElementById("scene").append(S.domElement);
var Et = new Ue(), C = new fe(-50, 50, 30, -30, .1, 400);
C.layers.enable(1);
var Dt = new o("#e7edce", "#5c6847", 1.2);
Dt.layers.enable(1), x.add(Dt);
var w = new i("#ffe5c0", 1.8);
w.position.set(-30, 60, 20), w.layers.enable(1), x.add(w);
try {
	await we(!0);
} catch (e) {
	throw y.textContent = "Không tải được bộ hình · xem lỗi hoặc tải lại", document.getElementById("caption").textContent = "Tải hình thất bại: " + (e instanceof Error ? e.message : String(e)), e;
}
var Ot = new ct();
x.add(Ot.root);
var kt = document.createElement("button");
kt.dataset.scene = "houses", kt.textContent = "Bộ nhà mới", document.querySelector("nav").append(kt);
var T = document.createElement("button");
T.textContent = "Xoay bộ nhà · Nam", T.hidden = !0, T.onclick = () => {
	T.textContent = "Xoay bộ nhà · " + [
		"Nam",
		"Đông",
		"Bắc",
		"Tây"
	][Ot.turn()];
}, document.querySelector("nav").append(T);
var At = new gt();
x.add(At.root);
var jt = document.createElement("button");
jt.dataset.scene = "construction", jt.textContent = "Giai đoạn xây", document.querySelector("nav").append(jt);
for (let [e, t] of [
	["4", "Nhà Lãnh địa"],
	["residents", "Nhà dân · 4 giường"],
	["cellar", "Hầm bảo quản"]
]) {
	let n = document.createElement("button");
	n.dataset.scene = e, n.textContent = t, document.querySelector("nav").append(n);
}
var E = {
	...le["video-grove"].terrain,
	forestLandscape: !0,
	maxHeight: 16,
	hasRiver: !0,
	generationVersion: 2,
	chapterOne: !0
}, D = new pe(E, 20261125), O = new Pe(D);
x.add(O.root);
var k = new Se(), A = new Ie(D, k), j = new Te(D, k);
x.add(A.root, A.roomRoot, j.root);
var Mt = new nt();
x.add(Mt.root), window.addEventListener("pagehide", () => Mt.dispose(), { once: !0 }), D.platformHeightAt = (e, t, n) => k.bridgeHeightAt(e, t, n) ?? A.dockHeight(e, t, n) ?? k.chapter.platformAt(e, t, n, D.preset.waterLevel, (e, t) => D.groundHeightAt(e, t));
var M = new Qe(D, Ne(), Ke, (e, t) => A.clearAt(e, t) || Math.hypot(e, t) < 14);
x.add(M.root);
var N = document.createElement("span");
N.textContent = s.name, Object.assign(N.style, {
	position: "fixed",
	zIndex: "1",
	padding: "4px 8px",
	background: "#163d39dd",
	color: "#d8faf4",
	pointerEvents: "none",
	borderRadius: "4px",
	fontWeight: "bold"
}), N.hidden = !0, document.body.append(N);
var Nt = new bt((e) => Q(e));
x.add(Nt.root);
var P = new g(new m(240, 240), new _({
	color: "#2baee0",
	map: p(),
	transparent: !0,
	opacity: .38,
	depthWrite: !1,
	roughness: .2,
	metalness: .1
}));
et(P.material), P.rotation.x = -Math.PI / 2, P.position.y = E.waterLevel, x.add(P);
var Pt = new Se();
Pt.house = {
	x: 1e3,
	y: 0,
	z: 1e3
};
var F = Pt.homestead;
F.space = "home";
var Ft = () => [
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
F.interior.objects = Ft();
var I = new We(D.preset, F);
x.add(I.root);
var L = new Ae(ne, "lam");
x.add(L.root);
var It = new st();
x.add(It.root);
var Lt = document.createElement("button");
Lt.dataset.scene = "hero", Lt.textContent = "Thử nhân vật", document.querySelector("nav").prepend(Lt), window.addEventListener("pagehide", () => It.dispose(), { once: !0 });
var R = new dt(S.domElement), Rt = new ft();
x.add(Rt.root);
var zt = new ht(Pt, S.domElement, C, () => L.root.position, () => I.sync());
x.add(zt.root);
var Bt = new Ye(), Vt = new Ye();
x.add(Bt.root, Vt.root);
var Ht = new qe(20261125), Ut = new Ye();
x.add(Ut.root);
var Wt = {
	heightAt: (e, t) => D.groundHeightAt(e, t),
	waterLevel: D.waterLevelAt(s.x, s.z),
	blocked: () => !1
}, Gt = /* @__PURE__ */ new Map();
for (let [e, t] of Object.keys(Ce).entries()) Gt.set(t, {
	id: t,
	species: t,
	x: (e % 5 - 2) * 4,
	y: 0,
	z: (Math.floor(e / 5) - 1.5) * 4,
	homeX: 0,
	homeZ: 0,
	hp: Ce[t].hp,
	state: "roam",
	timer: 0,
	phase: 0,
	face: 1,
	heading: Math.PI / 2
});
var Kt = new g(new m(38, 34), new _({
	color: "#668e51",
	roughness: 1
}));
Kt.rotation.x = -Math.PI / 2, Kt.position.y = -.04, x.add(Kt);
var z = new t();
x.add(z);
var qt = new _t();
x.add(qt.root);
var B = new St();
x.add(B.root);
var Jt = document.getElementById("npc-actor-preview");
for (let [e, t] of Object.entries(xt)) {
	let n = document.createElement("option");
	n.value = e, n.textContent = t, Jt.append(n);
}
Jt.addEventListener("change", () => {
	B.show(Jt.value), Q("villagers");
});
var V = document.getElementById("landmark-preview");
for (let e of c) {
	let t = document.createElement("option");
	t.value = e.code, t.textContent = e.code + " · " + e.name, V?.append(t);
}
var Yt = document.getElementById("preview-hour"), Xt = document.getElementById("preview-awake"), Zt = document.getElementById("preview-bridge-position"), Qt = 1, $t = 0, en = 0, tn = new h();
function nn() {
	if (W?.kind !== "bridge") return;
	$t = 0, en = 0, Qt = Number(Zt.value) >= 0 ? -1 : 1;
	let e = ue.z + Number(Zt.value);
	L.placeAt(ue.x, e, D), document.getElementById("preview-bridge-height").textContent = "Cao " + L.root.position.y.toFixed(2) + (L.isSwimming ? " · đang bơi" : " · đứng trên mặt đi được");
}
var H = 30, U = "cave", W, G = new d(), rn = performance.now(), K = !1, q = 12, J = !1, Y = 1, an = document.createElement("label"), X = document.createElement("input"), on = document.createElement("span");
an.textContent = "Thu phóng ", X.type = "range", X.min = ".5", X.max = "3", X.step = ".1", X.value = "1", X.setAttribute("aria-label", "Thu phóng cảnh"), on.textContent = "1×", an.append(X, on), document.querySelector("nav").append(an), X.addEventListener("input", () => {
	Y = Number(X.value), on.textContent = Y.toFixed(1) + "×", dn();
});
var sn = "walk", Z = document.createElement("input"), cn = document.createElement("input");
for (let [e, t, n] of [[
	Z,
	"Đi lại · WASD / mũi tên",
	!0
], [
	cn,
	"Lưới địa hình đậm",
	!1
]]) {
	let r = document.createElement("label");
	e.type = "checkbox", e.checked = n, e.setAttribute("aria-label", t), r.append(e, document.createTextNode(t)), document.querySelector("nav").append(r);
}
Z.title = "Shift: chạy · Space: nhảy · bấm vào cảnh để điều khiển", Z.addEventListener("change", () => R.reset()), cn.addEventListener("change", () => Rt.root.visible = cn.checked && L.root.visible && U !== "houses");
var ln = new h(), un = () => !!W || [
	"town",
	"town-wide",
	"forest",
	"water"
].includes(U);
function dn() {
	let e = innerWidth, t = innerHeight, n = xe(e, t);
	S.setSize(n.width, n.height, !1), S.domElement.style.width = "100%", S.domElement.style.height = "100%";
	let r = 0;
	if (U === "chapter") {
		let n = document.querySelector("nav").getBoundingClientRect();
		H = t / (2 * Math.min(Math.max(120, e - 60) / 2200, Math.max(120, t - n.bottom - 65) / 1160)), r = H * (n.bottom - 50) / t;
	}
	if (W?.kind === "waterfall" && U !== "silver-lake") {
		let n = document.querySelector("nav").getBoundingClientRect();
		H = Math.max(68, 150 * t / e), r = H * (n.bottom - 50) / t;
	}
	C.left = -H * e / t / Y, C.right = H * e / t / Y, C.top = (H + r) / Y, C.bottom = (-H + r) / Y, C.updateProjectionMatrix();
}
function fn() {
	k.survival.elapsed = ((J ? 6 : 0) + (q - 8) / 24) * 1200, k.chapter.puzzles.rootLit.fill(J), k.chapter.puzzles.purifyBurned.fill(J), k.chapter.puzzles.purifyLit.fill(J), k.story.petrified.clear(), J && Re.slice(0, 5).forEach((e, t) => k.story.petrified.add(t)), J ? (k.story.completed.add("main:11_second_light"), k.story.completed.add("main:10_heart"), k.story.sideDone.add("side:bridge"), k.chapter.puzzles.solved.add("purify"), k.story.events.add("rot")) : (k.story.completed.delete("main:11_second_light"), k.story.completed.delete("main:10_heart"), k.story.sideDone.delete("side:bridge"), k.chapter.puzzles.solved.delete("purify"), k.story.events.delete("rot")), nn();
	let e = Math.max(0, Math.sin((q - 6) / 12 * Math.PI));
	Dt.intensity = .45 + .75 * e, w.intensity = .24 + 1.56 * e, document.getElementById("preview-hour-value").textContent = String(Math.floor(q)).padStart(2, "0") + ":" + (q % 1 ? "30" : "00");
}
function Q(e) {
	R.reset();
	let t = new URL(location.href);
	t.searchParams.set("scene", e), history.replaceState(null, "", t), document.getElementById("preview-bridge-controls").hidden = e !== "L09", document.getElementById("preview-art-status").textContent = "", U = e, document.body.dataset.previewMode = U, W = c.find((e) => e.code === (U === "silver-lake" ? "L22" : U)), M.viewRadius = U === "silver-lake" || U === "L22" ? 3 : W?.kind === "waterfall" ? 5 : U === "town-wide" ? 4 : 2, G.set(0, 0, 0);
	let n = un();
	O.root.visible = U === "cave", I.root.visible = U !== "houses" && U !== "chapter" && !n && U !== "cave" && U !== "animals" && U !== "villagers" && U !== "farm" && U !== "construction" && U !== "hero", M.root.visible = n, P.visible = n, A.root.visible = ["town", "town-wide"].includes(U) || W?.kind === "village", j.root.visible = !!W, Bt.root.visible = U === "animals", Kt.visible = U === "animals" || U === "villagers" || U === "hero", L.root.visible = U !== "chapter" && U !== "animals" && U !== "villagers" && U !== "farm" && U !== "construction" && U !== "hero", It.show(U === "hero"), B.root.visible = U === "villagers";
	for (let e of [...z.children]) {
		let t = e;
		t.geometry.dispose(), t.material.dispose(), z.remove(e);
	}
	if (Ot.root.visible = U === "houses", T.hidden = U !== "houses", At.root.visible = U === "construction", qt.root.visible = U === "farm", Nt.visible = U === "chapter", U === "chapter") H = 710, G.set(0, 0, 0), Nt.ensure(D, (e) => {
		U === "chapter" && (document.getElementById("preview-art-status").textContent = e < 100 ? "Đang dựng toàn vùng · " + e + "%" : c.length + " địa danh · Bấm mã để xem cảnh chi tiết");
	}).then(() => {
		wt = !0;
	}).catch((e) => {
		Tt = !0, console.error("Forest overview failed", e);
	});
	else if (n) {
		if (G.set(W?.x ?? (["town", "town-wide"].includes(U) ? -80 : U === "water" ? 38 : 0), 0, W?.z ?? 0), W?.kind === "waterfall" && (G.x = 324), U === "town-wide" && (G.z = 0), G.y = W?.kind === "waterfall" ? 6 : D.groundHeightAt(G.x, G.z) + (W?.kind === "mother" ? 18 : W?.kind === "tower" ? 7 : 2), H = U === "town-wide" ? 62 : W?.kind === "waterfall" ? 68 : W?.kind === "mother" ? 34 : W?.kind === "village" || U === "town" ? 32 : W?.kind === "tower" ? 24 : 20, (U === "silver-lake" || U === "L22") && (G.set(s.x, D.waterLevelAt(s.x, s.z) + 3, s.z), H = 44), L.placeAt(G.x + 7, G.z + 6, D), P.position.set(G.x, E.waterLevel, G.z), W?.kind === "cave") {
			let e = Je(D.seed, W);
			e && (e.position.set(W.x, D.heightAt(W.x, W.z), W.z), z.add(e));
		}
	} else if (U === "hero") G.set(0, 1.25, 0), H = 3.6;
	else if (U === "cave") O.prepareView(), H = 35, L.placeAt(O.layout.entry.x, O.layout.entry.z, O.terrain);
	else if (U === "houses") G.set(0, 4, 0), H = 27, L.root.position.set(8, 0, 8);
	else if (U === "construction") G.set(0, 3, 0), H = 20;
	else if (U === "farm") G.set(0, 0, 3), H = 32;
	else if (U === "animals") H = 15;
	else if (U === "villagers") H = 9;
	else {
		if (F.residentDwelling = U === "residents", F.cellarRoom = U === "cellar", F.tier = U === "residents" ? 1 : U === "cellar" ? 4 : U === "furniture" ? 3 : Number(U), F.interior.objects = Ft(), U === "furniture" && mt(F), U === "residents") {
			F.interior.objects = [];
			for (let e of [-5, 5]) for (let t of [-4, 0]) F.place("bed", e, t);
			F.place("chest", 0, -4), F.place("barrel", 0, 1);
		}
		U === "cellar" && (F.interior.objects = [], F.place("chest", -4, -2), F.place("chest", 0, -2), F.place("barrel", 4, -2)), I.sync(), H = F.layout.depth * .8, L.placeAt(0, U === "furniture" ? 8 : 2, I.terrain);
	}
	zt.show(I.root.visible && U !== "furniture"), R.setEnabled(Z.checked && L.root.visible && U !== "houses"), Rt.root.visible = cn.checked && L.root.visible && U !== "houses", C.far = U === "chapter" ? 5e3 : 400, C.position.copy(G).add(U === "chapter" ? new d(1400, 1140, 1400) : new d(65, 53, 65)), C.lookAt(G), dn(), fn(), document.querySelectorAll("[data-scene]").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.scene === U))), V && (V.value = U === "chapter" ? "chapter" : W?.code ?? "");
	let r = U === "hero" ? "Thử nhân vật · đổi từng món đồ, xem 4 hướng, dừng từng khung hoặc thử vũ khí / công cụ" : U === "silver-lake" ? "Hồ Bạc · Cây lê trắng, sen bạc, di tích và đàn hươu Bạc" : U === "houses" ? "Hàng sau: Chòi lá · Nhà gỗ · Nhà dân | Hàng trước: Nhà đá · Nhà Lãnh địa · tỷ lệ thật · Xoay để xem 4 hướng" : U === "residents" ? "Nhà dân · bốn giường chuyên dụng · 20 × 16" : U === "cellar" ? "Hầm bảo quản · phòng riêng · 16 × 12" : U === "construction" ? "Từ trái sang phải: Móng đang góp vật liệu · Khung đang xây · Mái đang xây" : U === "chapter" ? "Toàn Rừng Khởi Nguyên · Địa hình tổng quan · Chọn địa danh để xem chi tiết" : U === "villagers" ? "NPC B01–B06 · ba hướng · 36 khung mỗi người" : W ? W.code + " · " + W.name + " · Địa hình/renderer Chương 1" : U === "cave" ? "Hang theo seed · nhiều tầng · quặng theo độ sâu" : U === "furniture" ? pt.length + " đồ trong nhà · đặt đúng ô và chừa lối cửa" : U === "farm" ? "Nông trại · chuồng/máng/mái/ủ/kênh và các cây trồng" : U === "town-wide" ? "Toàn Bến Lau · khu nhà, chợ, đồng ruộng và chuồng" : U === "town" ? "Làng Bến Lau · hình đang dùng trong game" : U === "animals" ? Object.keys(Ce).length + " loài · bật Chuyển động để xem" : n ? "Địa hình, cây cối và ánh sáng dùng chung với game" : F.layout.name + " · " + F.layout.width + " × " + F.layout.depth;
	document.getElementById("caption").textContent = r + " · Chỉ xem cảnh, không lưu thế giới";
}
var pn = document.createElement("button");
pn.dataset.scene = "silver-lake", pn.textContent = "Hồ Bạc", document.querySelector("nav").append(pn), document.querySelectorAll("[data-scene]").forEach((e) => {
	e.onclick = () => Q(e.dataset.scene), e.dataset.scene === "furniture" && (e.textContent = pt.length + " nội thất");
}), V?.addEventListener("change", () => {
	V.value && Q(V.value);
}), Yt?.addEventListener("input", () => {
	q = Number(Yt.value), fn();
}), Xt?.addEventListener("change", () => {
	J = Xt.checked, fn();
}), Zt.addEventListener("input", nn), addEventListener("resize", dn), document.getElementById("armor-preview")?.addEventListener("change", (e) => {
	let t = e.target.value;
	L.bodyArmor = !!t, L.armorVisual = t ? {
		head: t + "_hat",
		body: t + "_coat",
		legs: t + "_pants",
		feet: t + "_boots"
	} : {};
}), document.getElementById("animate-preview")?.addEventListener("change", (e) => K = e.target.checked), document.getElementById("npc-action-preview")?.addEventListener("change", (e) => sn = e.target.value);
var mn = new URLSearchParams(location.search), hn = mn.get("actor") ?? "";
Object.hasOwn(xt, hn) && (Jt.value = hn, B.show(hn)), Q(mn.get("scene") ?? "forest");
var gn = document.createElement("output");
gn.setAttribute("aria-label", "Hiệu năng cảnh xem trước"), gn.style.cssText = "position:fixed;right:16px;bottom:64px;background:#111b19c9;padding:6px;z-index:2;font:12px monospace", document.body.append(gn);
var _n = performance.now(), $ = 0, vn = 0, yn = 0;
function bn(e) {
	U === "houses" && Ot.update(C), U === "construction" && At.update(C);
	let t = Math.min(.05, (e - rn) / 1e3);
	rn = e, U === "farm" && qt.update(C, e / 1e3);
	let n = un();
	if (rt(e / 1e3), ee(E.waterLevel, n), n) {
		if (M.update(G.x, G.z), M.faceCamera(C), ["town", "town-wide"].includes(U) || W?.kind === "village") {
			A.sync(G, C, t);
			let e = k.villageAgriculture, n = document.getElementById("preview-art-status"), r = "Bến Lau · " + e.realm.residents.length + " cư dân · " + e.farm.plots.size + " luống · " + e.husbandry.pens.size + " chuồng · " + (A.streetAccess.total - A.streetAccess.unreachable) + "/" + A.streetAccess.total + " lối vào nối đường";
			n.textContent !== r && (n.textContent = r);
		} else document.getElementById("preview-art-status").textContent = "";
	}
	Mt.update(A.lamps, L.root.visible ? L.root.position : G, q, n && (["town", "town-wide"].includes(U) || W?.kind === "village")), W && j.update(Z.checked ? L.root.position : G, t, !0, !0, q, C);
	let r = n && (W?.kind === "waterfall" || W?.code === "L22");
	r && (Ht.streamSilverLake(s, Wt, k.survival.day, !0), Ht.update(t, {
		x: s.x,
		y: Wt.heightAt(s.x, s.z),
		z: s.z
	}, Wt, !0, () => {}, q)), Ut.update(Ht.animals, C, r, !1, q);
	let i = Z.checked && L.root.visible && U !== "houses";
	R.setEnabled(i);
	let a = R.sample();
	if (i && (!n || M.pendingChunkCount === 0 && b)) {
		let e = n ? D : U === "cave" ? O.terrain : I.terrain, r = n ? [
			...M.getActiveColliders(),
			...A.root.visible ? A.colliders() : [],
			...W ? j.colliders() : []
		].filter((e) => Math.hypot(e.x - L.root.position.x, e.z - L.root.position.z) < 25) : U === "cave" ? [] : I.colliders;
		if (L.update(t, a.move, Math.atan2(G.x - C.position.x, G.z - C.position.z), a.sprint, a.jump, e, r), a.active) {
			let e = L.root.position.clone().project(C);
			(Math.abs(e.x) > .72 || Math.abs(e.y) > .72) && (G.lerp(new d(L.root.position.x, L.root.position.y + 2, L.root.position.z), Math.min(1, t * 4)), C.position.copy(G).add(new d(65, 53, 65)), C.lookAt(G), n && P.position.set(G.x, E.waterLevel, G.z));
		}
	}
	if (W?.kind === "bridge" && K && !i) {
		let e = M.pendingChunkCount > 0 || !b, n = [
			...M.getActiveColliders(),
			...j.colliders(),
			...A.colliders()
		].filter((e) => Math.hypot(e.x - L.root.position.x, e.z - L.root.position.z) < 25), r = L.root.position.z;
		e || L.update(t, tn.set(0, Qt), 0, !1, !1, D, n), en = e ? 0 : Math.abs(L.root.position.z - r) < .001 ? en + t : 0;
		let i = L.root.position.z - ue.z;
		i * Qt >= 11.8 && (Qt *= -1, $t++), Zt.value = String(i), document.getElementById("preview-bridge-height").textContent = "Cao " + L.root.position.y.toFixed(2) + (L.isSwimming ? " · đang bơi" : " · đang đi") + " · lượt tới bờ: " + $t + " · vật cản gần: " + n.length + (e ? " · chờ dựng cảnh" : en > 2 ? " · đang bị chặn" : "");
	}
	if (U === "animals") {
		for (let n of Gt.values()) K && (n.phase += t), n.state = n.species === "animal_marsh_frog" ? Math.floor(e / 4e3) % 2 ? "rest" : "roam" : Math.floor(e / 4e3) % 2 ? "recover" : "roam", n.heading = Math.floor(e / 5e3) % 3 == 0 ? Math.PI / 4 : Math.floor(e / 5e3) % 3 == 1 ? Math.PI / 2 : -Math.PI / 2;
		Bt.update(Gt, C, !0);
	}
	if (U === "villagers" && B.update(C, sn, K ? Math.floor(e * .006) % 4 : 0), K && !i && U !== "houses" && U !== "chapter" && U !== "animals" && U !== "villagers" && U !== "hero" && !n) {
		let e = U === "cave" ? O.terrain : I.terrain;
		L.update(t, new h(1, 0), 0, !1, !1, e, []), Math.abs(L.root.position.x) > 6 && L.placeAt(0, 2, e);
	}
	if (Rt.update(n ? D : U === "cave" ? O.terrain : I.terrain, n ? G : L.root.position, Math.max(H, H * innerWidth / innerHeight) / Y + 6, n ? {} : U === "cave" ? { maxHeight: 20 } : {
		cellSize: 1,
		bounds: {
			minX: -F.layout.width / 2,
			maxX: F.layout.width / 2,
			minZ: -F.layout.depth / 2,
			maxZ: F.layout.depth / 2
		}
	}), Vt.update(O.fauna.animals, C, U === "cave"), K && U === "cave") for (let e of O.fauna.animals.values()) e.phase += t;
	It.update(t, C), L.faceCamera(C), I.faceCamera(C), O.faceCamera(C);
	for (let e of z.children) C.getWorldQuaternion(e.quaternion);
	if (ce(C, L.root.position, S.getDrawingBufferSize(ln)), N.hidden = W?.kind !== "waterfall" && W?.code !== "L22", !N.hidden) {
		let e = new d(s.x, D.waterLevelAt(s.x, s.z) + 1, s.z).project(C);
		N.style.left = (e.x * .5 + .5) * innerWidth + "px", N.style.top = (-e.y * .5 + .5) * innerHeight + "px";
	}
	let o = n ? M.pendingChunkCount : 0, c = b && !Ct && !Tt && o === 0 && (U !== "chapter" || wt), l = Ct ? "Một số hình chưa tải được · thử tải lại trang" : U === "chapter" && Tt ? "Chưa dựng được tổng quan · thử tải lại trang" : b ? U === "chapter" && !wt ? "Đang dựng toàn vùng…" : o > 0 ? "Đang dựng địa hình · còn " + o + " vùng" : "Cảnh đã sẵn sàng" : "Đang tải hình…";
	y.textContent !== l && (y.textContent = l), y.dataset.ready = String(c), Nt.update(C, innerWidth, innerHeight), Et.begin(S), S.autoClear = !0, S.render(x, C), $++, vn += S.info.render.calls, yn += S.info.render.triangles;
	let u = e - _n;
	u >= 1e3 && (gn.textContent = Math.round($ * 1e3 / u) + " FPS · " + Math.round(vn / $) + " lượt vẽ · " + Math.round(yn / $).toLocaleString("vi-VN") + " tam giác" + (c ? "" : " · đang tải"), _n = e, $ = 0, vn = 0, yn = 0), Et.present(S), requestAnimationFrame(bn);
}
requestAnimationFrame(bn);
