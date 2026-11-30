import { n as e, u as t } from "./chunk-2cc3bf5c.mjs";
import { a as n, c as r, f as i, g as a, h as o, i as s, o as c, p as l, s as u, t as d } from "./chunk-8f198616.mjs";
import { c as f, l as p } from "./chunk-98d84174.mjs";
//#region ../core/dist/chunks/scope-DQc5j2tD.js
var m = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u, h = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/u, g = [
	"\n",
	"\r",
	"",
	"\u2028",
	"\u2029"
], _ = /[!?[\]{}]/u, v = (e) => g.some((t) => e.includes(t)), y = (e) => e >= 9 && e <= 13 || e === 32 || e === 133 || e === 160 || e === 5760 || e >= 8192 && e <= 8202 || e === 8232 || e === 8233 || e === 8239 || e === 8287 || e === 12288, b = (e) => {
	let t = e[Symbol.iterator](), n = 0;
	for (; t.next().done !== !0;) n += 1;
	return n;
}, x = (e) => {
	for (let t of e) if (!y(t.codePointAt(0) ?? 0)) return !0;
	return !1;
}, ee = (e) => {
	let t = e.codePointAt(0), n = e.codePointAt(e.length - 1);
	return t !== void 0 && y(t) || n !== void 0 && y(n);
}, te = (e) => {
	let t = 0, n = e.length;
	for (; t < n;) {
		let n = e.codePointAt(t);
		if (n === void 0 || !y(n)) break;
		t += n > 65535 ? 2 : 1;
	}
	for (; n > t;) {
		let t = e.codePointAt(n - 1);
		if (t === void 0 || !y(t)) break;
		--n;
	}
	return e.slice(t, n);
}, S = (e) => e.length > 0 && !v(e), C = (e) => e.length <= 64 && m.test(e), ne = (e) => h.test(e), re = (e) => {
	let t = b(e);
	return t >= 1 && t <= 1e3 && !ee(e) && !v(e) && !e.includes("\0");
}, w = (e) => e !== "/" && f(e) ? p(e) : null, ie = (e) => e === "/moldea/moldea.yaml", T = (e) => {
	let t = /^\/moldea\/decisions\/(\d{13})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/u.exec(e), n = t?.[1], r = t?.[2];
	return n !== void 0 && r !== void 0 && C(r) ? n : null;
}, E = (e, t) => t && e === "/moldea/project.md" ? !0 : e.startsWith("/moldea/context/") && e.endsWith(".md"), D = (e) => T(e) !== null, ae = (e) => e !== "/moldea" && !e.startsWith("/moldea/"), O = (e) => _.test(e), oe = (e) => O(e) || e.includes("***") || e.slice(1).split("/").some((e) => e.includes("**") && e !== "**") ? !1 : e.includes("*") && f(e.replaceAll("*", "x")), se = (e) => S(e) && !e.includes("\0"), ce = (e) => e === "/moldea" || e.startsWith("/moldea/"), le = new TextEncoder(), ue = new TextDecoder("utf-8", {
	fatal: !0,
	ignoreBOM: !0
}), de = (e, t, n) => {
	let r = 1, i = 1, a = 0;
	for (let o of e) o === "\0" && n.add({
		code: "MOLDEA_TEXT_NUL_FORBIDDEN",
		path: t,
		range: {
			end: {
				column: r + 1,
				line: i,
				offset: a + 1
			},
			start: {
				column: r,
				line: i,
				offset: a
			}
		}
	}), o === "\n" ? (r = 1, i += 1) : r += 1, a += 1;
}, k = (t) => {
	throw new e({
		code: "INVALID_ARGUMENT",
		operation: t
	});
}, A = (t, n, r, i) => {
	if (!(t <= n[i])) throw new e({
		code: "RESOURCE_LIMIT_EXCEEDED",
		limit: i,
		limitMaximum: n[i],
		nextAction: "reduce-input-or-increase-limit",
		observedUsage: t,
		operation: r
	});
}, j = (e) => l({
	diagnostics: [...e],
	text: null,
	valid: !1
}), fe = (e, n, r, i, o) => {
	if (!t(e, !0)) return k(r);
	let s = e.path, c = e.content;
	if (typeof s != "string" || typeof c != "string" && !(c instanceof Uint8Array)) return k(r);
	let l = p(s);
	if (typeof c == "string") return A(a(c, n[i]), n, r, i), c.isWellFormed() ? {
		path: l,
		value: c
	} : (o.add({
		code: "MOLDEA_TEXT_INVALID_UNICODE",
		path: l
	}), j(o.finalize()));
	A(c.byteLength, n, r, i);
	let u = new Uint8Array(c);
	try {
		return {
			path: l,
			value: ue.decode(u)
		};
	} catch {
		return o.add({
			code: "MOLDEA_TEXT_INVALID_UTF8",
			path: l
		}), j(o.finalize());
	}
}, M = (e, t, n, r = "maxFileBytes") => {
	let i = s(t, n), o = fe(e, t, n, r, i);
	if ("valid" in o) return o;
	let c = (o.value.startsWith("﻿") ? o.value.slice(1) : o.value).replace(/\r\n?/gu, "\n");
	if (de(c, o.path, i), i.size > 0) return j(i.finalize());
	let u = l({
		scalarLength: b(c),
		utf8ByteLength: a(c),
		value: c
	});
	return l({
		diagnostics: [],
		text: u,
		valid: !0
	});
}, pe = (e) => {
	let t = "";
	for (let n of e) t += n.toString(16).padStart(2, "0");
	return t;
}, N = async (e) => {
	let t = le.encode(e.value);
	return `sha256:${pe(new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", t)))}`;
}, me = async (e, t) => {
	let n = M(e, t, "calculate-content-digest");
	if (!n.valid || n.text === null) return l({
		diagnostics: n.diagnostics,
		digest: null,
		text: null,
		valid: !1
	});
	let r = await N(n.text);
	return l({
		diagnostics: [],
		digest: r,
		text: n.text,
		valid: !0
	});
}, he = (e, t) => {
	let n = 0, r = 0, i = -1, a = -1;
	for (; r < t.length;) {
		if (e[n] === t[r]) {
			n += 1, r += 1;
			continue;
		}
		if (e[n] === "*") {
			i = n, a = r, n += 1;
			continue;
		}
		if (i === -1) return !1;
		n = i + 1, a += 1, r = a;
	}
	for (; e[n] === "*";) n += 1;
	return n === e.length;
}, P = (e, t) => {
	let n = t.slice(1).split("/"), r = new Uint8Array(n.length + 1);
	r[0] = 1;
	for (let t of e) {
		let e = new Uint8Array(n.length + 1);
		if (t === "**") {
			let t = !1;
			for (let n = 0; n < r.length; n += 1) t ||= r[n] === 1, e[n] = +!!t;
		} else for (let i = 0; i < n.length; i += 1) r[i] === 1 && he(t, n[i] ?? "") && (e[i + 1] = 1);
		r = e;
	}
	return r[n.length] === 1;
}, F = (e, t) => `${e}/${u(t)}`, I = (e, t, n = null) => ({
	agentId: n,
	id: t,
	kind: e
}), L = (e, t) => o(e.kind, t.kind) || o(e.agentId ?? "", t.agentId ?? "") || o(e.id, t.id), R = (e) => e.kind === "exact" ? e.path : e.pattern, ge = (e, t) => L(e.owner, t.owner) || o(e.field, t.field) || o(R(e.declaration), R(t.declaration)) || o(e.pointer, t.pointer), z = (e, t, n, r, i) => {
	e.push({
		declaration: typeof i == "string" ? {
			kind: "exact",
			path: i,
			symbol: null
		} : {
			kind: "exact",
			path: i.path,
			symbol: i.symbol ?? null
		},
		field: n,
		owner: t,
		pointer: r
	});
}, _e = (e, t, n, r, i) => {
	for (let [a, o] of (t ?? []).entries()) z(e, n, r, F(i, String(a)), o);
}, B = (e, t, n, r) => {
	for (let [i, a] of (t ?? []).entries()) e.push({
		declaration: a.includes("*") ? {
			kind: "glob",
			pattern: a
		} : {
			kind: "exact",
			path: a,
			symbol: null
		},
		field: "affectedBy",
		owner: n,
		pointer: F(r, String(i))
	});
}, ve = (e, t, n, r, i) => {
	let a = I(n.kind, t, r);
	if (z(e, a, "implementation", F(i, "implementation"), n.value.implementation), n.value.registration !== void 0 && z(e, a, "registration", F(i, "registration"), n.value.registration), n.kind === "tool") for (let t of ["inputSchema", "outputSchema"]) {
		let r = n.value[t];
		r !== void 0 && z(e, a, t, F(i, t), r);
	}
	B(e, n.value.affectedBy, a, F(i, "affectedBy"));
}, ye = (e, t, n) => {
	let r = F("/agents", t), i = I("agent", t, t), a = F(r, "bindings");
	for (let t of [
		"runtimeAgent",
		"inputSchema",
		"outputSchema",
		"instructionLoader"
	]) {
		let r = n.bindings?.[t];
		r !== void 0 && z(e, i, t, F(a, t), r);
	}
	B(e, n.affectedBy, i, F(r, "affectedBy"));
	for (let i of Object.keys(n.tools ?? {}).sort(o)) {
		let a = n.tools?.[i];
		a !== void 0 && ve(e, i, {
			kind: "tool",
			value: a
		}, t, F(F(r, "tools"), i));
	}
	for (let i of Object.keys(n.skills ?? {}).sort(o)) {
		let a = n.skills?.[i];
		a !== void 0 && ve(e, i, {
			kind: "skill",
			value: a
		}, t, F(F(r, "skills"), i));
	}
	for (let [t, a] of (n.mirrors ?? []).entries()) z(e, i, "mirrors", F(F(r, "mirrors"), String(t)), a);
}, be = (e) => {
	let t = [];
	for (let n of ["context", "decision"]) {
		let r = n === "context" ? e.context : e.decisions;
		for (let e of Object.keys(r ?? {}).sort(o)) {
			let i = r?.[e];
			if (i === void 0) continue;
			let a = I(n, e), o = F(n === "context" ? "/context" : "/decisions", e);
			_e(t, i.bindings, a, "bindings", F(o, "bindings")), B(t, i.affectedBy, a, F(o, "affectedBy"));
		}
	}
	for (let n of Object.keys(e.agents ?? {}).sort(o)) {
		let r = e.agents?.[n];
		r !== void 0 && ye(t, n, r);
	}
	return t.sort(ge);
}, xe = (t, n) => {
	let r = be(t);
	if (r.length > n.maxEntries) throw new e({
		code: "RESOURCE_LIMIT_EXCEEDED",
		limit: "maxEntries",
		limitMaximum: n.maxEntries,
		nextAction: "reduce-input-or-increase-limit",
		observedUsage: r.length,
		operation: "match-manifest-scope"
	});
	let i = new Map(), a = [], o = new Map();
	for (let e of r) {
		if (e.declaration.kind === "exact") {
			let t = i.get(e.declaration.path) ?? [];
			t.push(e), i.set(e.declaration.path, t);
			continue;
		}
		let t = e.declaration.pattern.slice(1).split("/"), n = {
			declaration: e,
			segments: t
		}, r = t[0] ?? "";
		if (r === "**" || r.includes("*")) a.push(n);
		else {
			let e = o.get(r) ?? [];
			e.push(n), o.set(r, e);
		}
	}
	return {
		declarations: r,
		exact: i,
		globalGlobs: a,
		globsByFirstSegment: o
	};
}, Se = (e, t) => L(e.owner, t.owner) || o(e.field, t.field) || o(R(e.declaration), R(t.declaration)) || o(e.inputPath, t.inputPath) || o(e.pointer, t.pointer), Ce = (e, t) => ({
	declaration: t.declaration,
	field: t.field,
	inputPath: e,
	owner: t.owner,
	pointer: t.pointer
}), V = (t, n, r, i) => {
	if (t.length >= i.maxEntries) throw new e({
		code: "RESOURCE_LIMIT_EXCEEDED",
		limit: "maxEntries",
		limitMaximum: i.maxEntries,
		nextAction: "reduce-input-or-increase-limit",
		observedUsage: t.length + 1,
		operation: "match-manifest-scope"
	});
	t.push(Ce(n, r));
}, H = (e, t, n, r) => {
	for (let i of n) P(i.segments, t) && V(e, t, i.declaration, r);
}, we = async (e) => {
	let t = e.join("\0");
	return N({
		scalarLength: b(t),
		utf8ByteLength: a(t),
		value: t
	});
}, Te = (e, t, n) => {
	let r = xe(e, n), i = [], a = new Set(), o = new Set();
	for (let e of t) {
		let t = e.slice(1).split("/", 1)[0] ?? "", a = r.exact.get(e) ?? [];
		for (let t of a) V(i, e, t, n);
		H(i, e, r.globalGlobs, n), H(i, e, r.globsByFirstSegment.get(t) ?? [], n);
	}
	i.sort(Se);
	for (let e of i) a.add(`${e.owner.kind}\0${e.owner.agentId ?? ""}\0${e.owner.id}`), o.add(e.inputPath);
	return l({
		counts: {
			declarations: r.declarations.length,
			inputPaths: t.length,
			matchedOwners: a.size,
			matchedPaths: o.size,
			matches: i.length
		},
		matches: i
	});
}, U = (e, t) => `${e}/${u(t)}`, W = (e, t, n, r, i = null) => {
	e.diagnostics.add({
		code: "MOLDEA_MANIFEST_VALUE_INVALID",
		details: { reason: r },
		entity: i,
		path: e.path,
		pointer: t,
		range: n
	});
}, G = (e, t, n, r, i = null) => {
	if (e.kind !== "mapping") return W(r, t, e.range, "mapping-required", i), null;
	let a = new Map();
	for (let o of e.entries) {
		if (o.key.kind !== "scalar" || typeof o.key.value != "string") {
			W(r, t, o.key.range, "string-key-required", i);
			continue;
		}
		let e = o.key.value;
		if (n !== null && !n.has(e)) {
			r.diagnostics.add({
				code: "MOLDEA_MANIFEST_PROPERTY_UNKNOWN",
				entity: i,
				path: r.path,
				pointer: U(t, e),
				range: o.key.range
			});
			continue;
		}
		a.set(e, {
			key: o.key,
			value: o.value
		});
	}
	return a;
}, Ee = (e, t, n, r = {}) => {
	if (e === void 0) return r.required === !0 && W(n, t, null, "required", r.entity ?? null), null;
	if (e.value.kind !== "scalar" || typeof e.value.value != "string") return W(n, t, e.value.range, "string-required", r.entity ?? null), null;
	let i = e.value.value;
	return !x(i) || r.singleLine === !0 && !S(i) ? (W(n, t, e.value.range, "string-invalid", r.entity ?? null), null) : i;
}, K = (e, t, n, r, i = null) => C(e) ? !ne(e) || (r.diagnostics.add({
	code: "MOLDEA_ID_RESERVED",
	entity: i,
	path: r.path,
	pointer: n,
	range: t
}), !1) : (r.diagnostics.add({
	code: "MOLDEA_ID_INVALID",
	entity: i,
	path: r.path,
	pointer: n,
	range: t
}), !1), q = (e, t, n, r = null) => {
	let i = G(e, t, new Set(["path", "symbol"]), n, r);
	if (i === null) return null;
	let a = i.get("path");
	if (a?.value.kind !== "scalar" || typeof a.value.value != "string") return n.diagnostics.add({
		code: "MOLDEA_PATH_INVALID",
		details: { reason: a === void 0 ? "missing" : "type" },
		entity: r,
		path: n.path,
		pointer: U(t, "path"),
		range: a?.value.range ?? null
	}), null;
	let o = w(a.value.value);
	if (o === null) return n.diagnostics.add({
		code: "MOLDEA_PATH_INVALID",
		entity: r,
		path: n.path,
		pointer: U(t, "path"),
		range: a.value.range
	}), null;
	let s = i.get("symbol");
	return s === void 0 ? { path: o } : s.value.kind !== "scalar" || typeof s.value.value != "string" || !se(s.value.value) ? (n.diagnostics.add({
		code: "MOLDEA_SYMBOL_INVALID",
		entity: r,
		path: n.path,
		pointer: U(t, "symbol"),
		range: s.value.range
	}), null) : ce(o) ? (n.diagnostics.add({
		code: "MOLDEA_SYMBOL_FORBIDDEN",
		entity: r,
		path: n.path,
		pointer: U(t, "symbol"),
		range: s.value.range
	}), null) : {
		path: o,
		symbol: s.value.value
	};
}, De = (e, t, n, r = null) => {
	if (e.kind !== "sequence" || e.items.length === 0) return W(n, t, e.range, "non-empty-sequence-required", r), [];
	let i = [], a = new Set();
	return e.items.forEach((e, o) => {
		let s = q(e, U(t, String(o)), n, r);
		if (s === null) return;
		let c = `${s.path}\0${s.symbol ?? ""}`;
		if (a.has(c)) {
			n.diagnostics.add({
				code: "MOLDEA_PATH_DUPLICATE",
				entity: r,
				path: n.path,
				pointer: U(t, String(o)),
				range: e.range
			});
			return;
		}
		a.add(c), i.push(s);
	}), i;
}, J = (e, t, n, r = null) => {
	if (e.kind !== "sequence" || e.items.length === 0) return W(n, t, e.range, "non-empty-sequence-required", r), [];
	let i = [], a = new Set();
	return e.items.forEach((e, o) => {
		let s = U(t, String(o));
		if (e.kind !== "scalar" || typeof e.value != "string") {
			W(n, s, e.range, "string-required", r);
			return;
		}
		let c = e.value.includes("*") || O(e.value);
		if (!(c ? oe(e.value) : w(e.value) !== null)) {
			n.diagnostics.add({
				code: c ? "MOLDEA_GLOB_INVALID" : "MOLDEA_PATH_INVALID",
				entity: r,
				path: n.path,
				pointer: s,
				range: e.range
			});
			return;
		}
		if (a.has(e.value)) {
			n.diagnostics.add({
				code: c ? "MOLDEA_PATTERN_DUPLICATE" : "MOLDEA_PATH_DUPLICATE",
				entity: r,
				path: n.path,
				pointer: s,
				range: e.range
			});
			return;
		}
		a.add(e.value), i.push(e.value);
	}), i;
}, Oe = (e, t, n) => {
	let r = G(e, t, new Set(["affectedBy", "bindings"]), n);
	if (r === null) return null;
	let i = r.get("bindings"), a = r.get("affectedBy");
	return i === void 0 && a === void 0 && n.diagnostics.add({
		code: "MOLDEA_CONTEXT_RELATIONSHIP_EMPTY",
		path: n.path,
		pointer: t,
		range: e.range
	}), {
		...i === void 0 ? {} : { bindings: De(i.value, U(t, "bindings"), n) },
		...a === void 0 ? {} : { affectedBy: J(a.value, U(t, "affectedBy"), n) }
	};
}, Y = (e, t, n, r) => {
	let i = G(e, t, null, r);
	if (i === null) return null;
	let a = [];
	for (let [e, s] of [...i].sort(([e], [t]) => o(e, t))) {
		let i = w(e);
		if (!(i !== null && (n === "context" ? E(i, !0) : D(i)))) {
			r.diagnostics.add({
				code: n === "context" ? "MOLDEA_CONTEXT_PATH_INVALID" : "MOLDEA_DECISION_FILENAME_INVALID",
				path: r.path,
				pointer: U(t, e),
				range: s.key.range
			});
			continue;
		}
		let o = Oe(s.value, U(t, e), r);
		o !== null && a.push([e, o]);
	}
	return c(a);
}, X = (e, t, n, r, i) => {
	if (e.kind !== "sequence") return W(r, t, e.range, "sequence-required", i), [];
	let a = [], o = new Set();
	return e.items.forEach((e, s) => {
		let c = U(t, String(s));
		if (e.kind !== "scalar" || typeof e.value != "string") {
			W(r, c, e.range, "string-required", i);
			return;
		}
		let l = w(e.value);
		if (!(l !== null && (n === "context" ? E(l, !1) : n === "decision" ? D(l) : ae(l))) || l === null) {
			let t = n === "context" ? "MOLDEA_CONTEXT_PATH_INVALID" : n === "decision" ? "MOLDEA_DECISION_FILENAME_INVALID" : l !== null && !ae(l) ? "MOLDEA_MIRROR_PATH_INSIDE_MOLDEA" : "MOLDEA_MIRROR_PATH_INVALID";
			r.diagnostics.add({
				code: t,
				entity: i,
				path: r.path,
				pointer: c,
				range: e.range
			});
			return;
		}
		if (o.has(l)) {
			r.diagnostics.add({
				code: n === "mirror" ? "MOLDEA_MIRROR_PATH_DUPLICATE" : "MOLDEA_PATH_DUPLICATE",
				entity: i,
				path: r.path,
				pointer: c,
				range: e.range
			});
			return;
		}
		if (n === "mirror" && r.mirrorPaths.has(l)) {
			r.diagnostics.add({
				code: "MOLDEA_MIRROR_PATH_DUPLICATE",
				entity: i,
				path: r.path,
				pointer: c,
				range: e.range
			});
			return;
		}
		o.add(l), n === "mirror" && r.mirrorPaths.add(l), a.push(l);
	}), a;
}, ke = (e, t, n, r) => {
	let i = { agentId: r }, a = G(e, t, new Set([
		"inputSchema",
		"instructionLoader",
		"outputSchema",
		"runtimeAgent"
	]), n, i);
	if (a === null) return null;
	let o = (e) => {
		let r = a.get(e);
		return r === void 0 ? null : q(r.value, U(t, e), n, i);
	}, s = o("inputSchema"), c = o("instructionLoader"), l = o("outputSchema"), u = o("runtimeAgent");
	return {
		...u === null ? {} : { runtimeAgent: u },
		...s === null ? {} : { inputSchema: s },
		...l === null ? {} : { outputSchema: l },
		...c === null ? {} : { instructionLoader: c }
	};
}, Ae = (e, t, n, r, i, a) => {
	let o = {
		agentId: r,
		capabilityId: i,
		capabilityKind: a
	}, s = G(e, t, a === "tool" ? new Set([
		"affectedBy",
		"description",
		"implementation",
		"inputSchema",
		"name",
		"outputSchema",
		"registration"
	]) : new Set([
		"affectedBy",
		"description",
		"implementation",
		"name",
		"registration"
	]), n, o);
	if (s === null) return null;
	let c = Ee(s.get("name"), U(t, "name"), n, {
		entity: o,
		required: !0,
		singleLine: !0
	}), l = s.get("description"), u = null;
	l === void 0 ? n.diagnostics.add({
		code: "MOLDEA_CAPABILITY_DESCRIPTION_MISSING",
		entity: o,
		path: n.path,
		pointer: U(t, "description")
	}) : l.value.kind !== "scalar" || typeof l.value.value != "string" || !re(l.value.value) ? n.diagnostics.add({
		code: "MOLDEA_CAPABILITY_DESCRIPTION_INVALID",
		entity: o,
		path: n.path,
		pointer: U(t, "description"),
		range: l.value.range
	}) : u = l.value.value;
	let d = s.get("implementation"), f = null;
	d === void 0 ? n.diagnostics.add({
		code: a === "tool" ? "MOLDEA_TOOL_IMPLEMENTATION_MISSING" : "MOLDEA_SKILL_IMPLEMENTATION_MISSING",
		entity: o,
		path: n.path,
		pointer: U(t, "implementation")
	}) : f = q(d.value, U(t, "implementation"), n, o);
	let p = (e) => {
		let r = s.get(e);
		return r === void 0 ? null : q(r.value, U(t, e), n, o);
	}, m = p("registration"), h = a === "tool" ? p("inputSchema") : null, g = a === "tool" ? p("outputSchema") : null, _ = s.get("affectedBy"), v = _ === void 0 ? null : J(_.value, U(t, "affectedBy"), n, o);
	return c === null || u === null || f === null ? null : {
		name: c,
		description: u,
		implementation: f,
		...m === null ? {} : { registration: m },
		...h === null ? {} : { inputSchema: h },
		...g === null ? {} : { outputSchema: g },
		...v === null ? {} : { affectedBy: v }
	};
}, Z = (e, t, n, r, i) => {
	let a = G(e, t, null, n, { agentId: r });
	if (a === null) return null;
	let s = [];
	for (let [e, c] of [...a].sort(([e], [t]) => o(e, t))) {
		let a = {
			agentId: r,
			capabilityId: e,
			capabilityKind: i
		}, o = U(t, e);
		K(e, c.key.range, o, n, a);
		let l = Ae(c.value, o, n, r, e, i);
		l !== null && s.push([e, l]);
	}
	return c(s);
}, Q = (e, t) => {
	if (e.kind !== "mapping") return null;
	for (let n of e.entries) if (n.key.kind === "scalar" && n.key.value === t) return n.value;
	return null;
}, je = (e) => {
	if (e.kind !== "mapping") return null;
	let t = Q(e, "version");
	return t?.kind === "scalar" && t.value === 1n ? 1 : null;
}, Me = (e, t, n, r) => {
	let i = new Set();
	for (let a of ["tools", "skills"]) {
		let o = Q(e, a);
		if (o?.kind === "mapping") for (let e of o.entries) e.key.kind === "scalar" && typeof e.key.value == "string" && (i.has(e.key.value) && n.diagnostics.add({
			code: "MOLDEA_ID_DUPLICATE",
			entity: { agentId: r },
			path: n.path,
			pointer: U(U(t, a), e.key.value),
			range: e.key.range
		}), i.add(e.key.value));
	}
}, Ne = (e, t, n, r) => {
	let i = { agentId: r }, a = G(e, t, new Set([
		"affectedBy",
		"bindings",
		"context",
		"decisions",
		"mirrors",
		"skills",
		"tools"
	]), n, i);
	if (a === null) return null;
	Me(e, t, n, r);
	let o = a.get("bindings"), s = o === void 0 ? null : ke(o.value, U(t, "bindings"), n, r), c = a.get("context"), l = c === void 0 ? null : X(c.value, U(t, "context"), "context", n, i), u = a.get("decisions"), d = u === void 0 ? null : X(u.value, U(t, "decisions"), "decision", n, i), f = a.get("tools"), p = f === void 0 ? null : Z(f.value, U(t, "tools"), n, r, "tool"), m = a.get("skills"), h = m === void 0 ? null : Z(m.value, U(t, "skills"), n, r, "skill"), g = a.get("affectedBy"), _ = g === void 0 ? null : J(g.value, U(t, "affectedBy"), n, i), v = a.get("mirrors"), y = v === void 0 ? null : X(v.value, U(t, "mirrors"), "mirror", n, i);
	return {
		...l === null ? {} : { context: l },
		...d === null ? {} : { decisions: d },
		...s === null ? {} : { bindings: s },
		...p === null ? {} : { tools: p },
		...h === null ? {} : { skills: h },
		..._ === null ? {} : { affectedBy: _ },
		...y === null ? {} : { mirrors: y }
	};
}, Pe = (e, t, n) => {
	let r = G(e, t, null, n);
	if (r === null) return null;
	let i = [];
	for (let [e, a] of [...r].sort(([e], [t]) => o(e, t))) {
		let r = U(t, e);
		K(e, a.key.range, r, n, { agentId: e });
		let o = Ne(a.value, r, n, e);
		o !== null && i.push([e, o]);
	}
	return c(i);
}, Fe = (t, n) => {
	let r = (e, t, r, i) => {
		n.diagnostics.add({
			code: "MOLDEA_MANIFEST_VALUE_INVALID",
			path: n.path,
			pointer: e === null ? "/acceptedWarnings" : `/acceptedWarnings/${e}/${u(t)}`,
			range: r,
			details: {
				entry: e,
				field: t,
				reason: i
			}
		});
	};
	if (t.kind !== "sequence") return r(null, "acceptedWarnings", t.range, "sequence-required"), null;
	if (t.items.length > n.limits.maxAcceptedWarnings) throw new e({
		code: "RESOURCE_LIMIT_EXCEEDED",
		operation: n.operation,
		limit: "maxAcceptedWarnings",
		limitMaximum: n.limits.maxAcceptedWarnings,
		observedUsage: t.items.length,
		nextAction: "reduce-input-or-increase-limit"
	});
	let i = [], a = new Set();
	for (let [e, n] of t.items.entries()) {
		if (n.kind !== "mapping") {
			r(e, "entry", n.range, "mapping-required");
			continue;
		}
		let t = new Map(), o = !0;
		for (let i of n.entries) i.key.kind !== "scalar" || typeof i.key.value != "string" || ![
			"code",
			"subject",
			"qualifier",
			"reason"
		].includes(i.key.value) ? (r(e, i.key.kind === "scalar" && typeof i.key.value == "string" ? i.key.value : "key", i.key.range, "unknown-field"), o = !1) : t.set(i.key.value, i.value);
		let s = (i) => {
			let a = t.get(i);
			return a?.kind !== "scalar" || typeof a.value != "string" || !x(a.value) ? (r(e, i, a?.range ?? n.range, a === void 0 ? "required" : "non-empty-string-required"), o = !1, null) : a.value;
		}, c = s("code"), l = s("subject"), u = s("reason"), f = l === null ? null : w(l), p = t.get("qualifier"), m = null;
		p !== void 0 && (p.kind !== "scalar" || p.value !== null) && (m = s("qualifier"), m !== null && !S(m) && (r(e, "qualifier", p.range, "single-line-required"), o = !1));
		let h = d.find((e) => e === c);
		if (c !== null && h === void 0 && (r(e, "code", t.get("code").range, "code-not-acceptable"), o = !1), l !== null && f === null && (r(e, "subject", t.get("subject").range, "repository-path-required"), o = !1), u !== null && b(u) > 256 && (r(e, "reason", t.get("reason").range, "maximum-256-characters"), o = !1), !o || h === void 0 || f === null || u === null) continue;
		let g = JSON.stringify([
			h,
			f,
			m
		]);
		if (a.has(g)) {
			r(e, "code", t.get("code").range, "duplicate-identity");
			continue;
		}
		a.add(g), i.push({
			code: h,
			subject: f,
			...p === void 0 ? {} : { qualifier: m },
			reason: u
		});
	}
	return i;
}, Ie = (e, t, n, r, i) => {
	let a = {
		diagnostics: n,
		operation: i,
		limits: r,
		mirrorPaths: new Set(),
		path: t
	};
	if (e.kind !== "mapping") return n.add({
		code: "MOLDEA_MANIFEST_ROOT_INVALID",
		path: t,
		range: e.range
	}), null;
	let o = Q(e, "version");
	if (o === null) return n.add({
		code: "MOLDEA_MANIFEST_VERSION_MISSING",
		path: t,
		pointer: "/version"
	}), null;
	if (o.kind !== "scalar" || typeof o.value != "bigint" || o.kind !== "scalar" || o.value <= 0n) return n.add({
		code: "MOLDEA_MANIFEST_VERSION_INVALID",
		path: t,
		pointer: "/version",
		range: o.range
	}), null;
	if (o.value !== 1n) return n.add({
		code: "MOLDEA_MANIFEST_VERSION_UNSUPPORTED",
		path: t,
		pointer: "/version",
		range: o.range
	}), null;
	let s = G(e, "", new Set([
		"acceptedWarnings",
		"agents",
		"context",
		"decisions",
		"version"
	]), a);
	if (s === null) return null;
	let c = s.get("acceptedWarnings"), l = c === void 0 ? null : Fe(c.value, a), u = s.get("context"), d = u === void 0 ? null : Y(u.value, "/context", "context", a), f = s.get("decisions"), p = f === void 0 ? null : Y(f.value, "/decisions", "decision", a), m = s.get("agents"), h = m === void 0 ? null : Pe(m.value, "/agents", a);
	return {
		version: 1,
		...l === null ? {} : { acceptedWarnings: l },
		...d === null ? {} : { context: d },
		...p === null ? {} : { decisions: p },
		...h === null ? {} : { agents: h }
	};
}, Le = (e, t) => {
	let n = 0, r = e.length - 1;
	for (; n < r;) {
		let i = Math.ceil((n + r) / 2);
		(e[i] ?? 0) <= t ? n = i : r = i - 1;
	}
	return n;
}, Re = (e) => {
	let t = new Uint32Array(e.length + 1), n = [0], r = 0;
	for (let i = 0; i < e.length;) {
		let a = e.codePointAt(i), o = a !== void 0 && a > 65535 ? 2 : 1;
		t[i] = r;
		for (let e = 1; e < o; e += 1) t[i + e] = r;
		i += o, r += 1, t[i] = r, a === 10 && n.push(i);
	}
	let i = (r) => {
		let i = Math.max(0, Math.min(e.length, r)), a = Le(n, i), o = n[a] ?? 0, s = t[i] ?? 0;
		return {
			column: s - (t[o] ?? 0) + 1,
			line: a + 1,
			offset: s
		};
	};
	return Object.freeze({ locateRange: (e, t) => ({
		end: i(t),
		start: i(e)
	}) });
}, ze = async (e, t, a = "parse-manifest") => {
	t = n(t);
	let o = M(e, t.limits, a, "maxManifestBytes"), c = p(e.path), u = s(t.limits, a);
	ie(c) || u.add({
		code: "MOLDEA_MANIFEST_PATH_INVALID",
		path: c
	});
	for (let e of o.diagnostics) u.merge(e);
	if (!o.valid || o.text === null) return l({
		asset: null,
		diagnostics: u.finalize(),
		formatVersion: null,
		manifest: null,
		valid: !1,
		yamlRoot: null
	});
	let d = Re(o.text.value), f = i(o.text.value, c, d, u), m = f.value === null ? null : je(f.value), h = f.valid && f.value !== null ? Ie(f.value, c, u, t.limits, a) : null, g = r(u.finalize(), new Map(f.value === null ? [] : [[c, f.value]]));
	if (h === null || u.size > 0) return l({
		asset: null,
		diagnostics: g,
		formatVersion: m,
		manifest: null,
		valid: !1,
		yamlRoot: f.value
	});
	let _ = await N(o.text), v = {
		content: o.text.value,
		digest: _,
		path: c,
		scalarLength: o.text.scalarLength,
		utf8ByteLength: o.text.utf8ByteLength
	};
	return l({
		asset: v,
		diagnostics: g,
		formatVersion: m,
		manifest: h,
		valid: !0,
		yamlRoot: f.value
	});
}, Be = async (e, t, n = "parse-manifest") => {
	let r = await ze(e, t, n);
	return l({
		asset: r.asset,
		diagnostics: r.diagnostics,
		manifest: r.manifest,
		valid: r.valid
	});
}, $ = () => {
	throw new e({
		code: "INVALID_ARGUMENT",
		operation: "match-manifest-scope"
	});
}, Ve = (t, n, r) => {
	throw new e({
		code: "RESOURCE_LIMIT_EXCEEDED",
		limit: t,
		limitMaximum: n,
		nextAction: "reduce-input-or-increase-limit",
		observedUsage: r,
		operation: "match-manifest-scope"
	});
}, He = (e, n) => {
	if (!t(e, !0)) return $();
	let r = e.manifest, i = e.paths;
	if (!t(r, !0) || !Array.isArray(i)) return $();
	if (i.length > n.maxEntries) return Ve("maxEntries", n.maxEntries, i.length);
	let s = new Set(), c = 0;
	for (let [e, t] of i.entries()) {
		if (typeof t != "string") return $();
		let r = p(t);
		if (c += a(r) + (e === 0 ? 0 : 1), c > n.maxTotalBytesRead) return Ve("maxTotalBytesRead", n.maxTotalBytesRead, c);
		s.add(r);
	}
	return {
		manifest: r,
		paths: [...s].sort(o)
	};
}, Ue = async (e, t) => {
	let n = He(e, t.limits), r = await we(n.paths), i = await Be(n.manifest, t, "match-manifest-scope");
	if (!i.valid || i.asset === null || i.manifest === null) return l({
		counts: {
			declarations: 0,
			inputPaths: n.paths.length,
			matchedOwners: 0,
			matchedPaths: 0,
			matches: 0
		},
		diagnostics: i.diagnostics,
		inputDigest: r,
		manifestDigest: null,
		matches: [],
		relevant: !1,
		valid: !1
	});
	let a = Te(i.manifest, n.paths, t.limits);
	return l({
		counts: a.counts,
		diagnostics: [],
		inputDigest: r,
		manifestDigest: i.asset.digest,
		matches: a.matches,
		relevant: a.matches.length > 0,
		valid: !0
	});
};
//#endregion
export { Re as a, E as c, M as d, T as f, b as i, Ue as l, te as m, N as n, x as o, Be as p, be as r, ze as s, me as t, P as u };
