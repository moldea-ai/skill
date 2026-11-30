import { d as e, f as t, m as n, n as r, u as i } from "./chunk-2cc3bf5c.mjs";
import { a, c as o, d as s, f as c, h as l, i as u, l as d, p as f, r as p, s as m, u as h } from "./chunk-8f198616.mjs";
import { a as g, c as _, i as v, l as y, n as b, s as x, u as S } from "./chunk-98d84174.mjs";
import { a as C, c as w, d as T, f as E, i as ee, l as te, m as D, n as ne, o as O, p as re, r as ie, s as ae, t as oe, u as se } from "./chunk-6bfebb90.mjs";
//#region ../../node_modules/.pnpm/jg-utilities@1.7.2/node_modules/jg-utilities/dist/utils/marked-region.js
var ce = "﻿", k = (n) => {
	throw new t(n, { code: e.INVALID_MARKED_REGION });
}, le = ({ start: e, end: t }) => {
	for (let n of [e, t]) (typeof n != "string" || n === "" || /[\r\n]/.test(n)) && k("Each region marker must be a non-empty single line.");
	(e.includes(t) || t.includes(e)) && k("Neither region marker may contain the other.");
}, ue = (e, t) => {
	le(t);
	let n, r, i = 0;
	for (; i < e.length;) {
		let a = e.indexOf("\n", i), o = a === -1 ? e.length : a + 1, s = a > i && e[a - 1] === "\r", c = a === -1 ? e.length : a - +!!s, l = i === 0 && e.startsWith(ce) ? 1 : i, u = e.slice(l, c);
		for (let e of ["start", "end"]) u.includes(t[e]) && (u !== t[e] && k(`The ${e} marker must fill its whole line.`), e === "start" ? ((n !== void 0 || r !== void 0) && k("The document must hold one start marker, before one end marker."), n = {
			offset: l,
			lineEnding: s ? "\r\n" : "\n"
		}) : (r !== void 0 && k("The document must hold one end marker."), r = o));
		i = o;
	}
	return n === void 0 && r === void 0 ? null : n === void 0 || r === void 0 ? k("The document must hold both region markers, or neither.") : {
		start: n.offset,
		end: r,
		lineEnding: n.lineEnding
	};
}, de = Object.defineProperty, fe = (e, t) => {
	let n = {};
	for (var r in e) de(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || de(n, Symbol.toStringTag, { value: "Module" }), n;
}, pe = new TextDecoder("utf-8", {
	fatal: !0,
	ignoreBOM: !0
}), A = () => {
	throw new r({
		code: "INVALID_ARGUMENT",
		operation: "read-canonical-content-page"
	});
}, me = () => {
	throw new r({
		code: "CONTENT_INVALID",
		operation: "read-canonical-content-page"
	});
}, he = (e) => typeof e == "object" && !!e && typeof e.getEntry == "function" && typeof e.readFilePage == "function", ge = async (e, t, n, r, i) => {
	let a = [], o = 0, s = n, c = null, l = null;
	for (; o < r;) {
		let n = await e.readFilePage(t, {
			maxBytes: r - o,
			offset: s,
			...i === void 0 ? {} : { signal: i }
		});
		if (n.snapshot.id !== e.snapshot.id || n.offset !== s || n.bytes.byteLength > r - o || n.totalBytes < n.offset + n.bytes.byteLength || l !== null && n.totalBytes !== l || n.bytes.byteLength === 0 && !n.isComplete) throw new v({
			code: "INVALID_SOURCE_DATA",
			operation: "read-file-page",
			path: t,
			retryable: !1
		});
		if (a.push(n.bytes), o += n.bytes.byteLength, l = n.totalBytes, c = n, n.isComplete || o === r) break;
		if (n.nextOffset !== n.offset + n.bytes.byteLength) throw new v({
			code: "INVALID_SOURCE_DATA",
			operation: "read-file-page",
			path: t,
			retryable: !1
		});
		s = n.nextOffset;
	}
	if (c === null) return A();
	let u = new Uint8Array(o), d = 0;
	for (let e of a) u.set(e, d), d += e.byteLength;
	return {
		bytes: u,
		lastPage: c
	};
}, _e = (e, t) => {
	let n = Math.max(0, t - 3);
	for (let r = t; r >= n; --r) try {
		let t = pe.decode(e.subarray(0, r));
		if (r === 0 && e.byteLength > 0) continue;
		return [t, r];
	} catch {}
	return me();
}, ve = async (e, t) => {
	if (typeof e != "object" || !e || Reflect.ownKeys(e).some((e) => e !== "maxBytes" && e !== "offset" && e !== "path" && e !== "repository" && e !== "signal") || !he(e.repository) || !Number.isSafeInteger(e.maxBytes) || e.maxBytes < 1 || e.maxBytes > t.limits.maxFileBytes || !Number.isSafeInteger(e.offset) || e.offset < 0) return A();
	let n = y(e.path);
	if (!n.startsWith("/moldea/")) return A();
	let i = e.signal === void 0 ? void 0 : { signal: e.signal }, a = await e.repository.getEntry(n, i);
	if (a === null) throw new v({
		code: "ENTRY_NOT_FOUND",
		operation: "read-file-page",
		path: n,
		retryable: !1
	});
	if (a.type !== "file" || a.byteLength === null) throw new v({
		code: "ENTRY_NOT_FILE",
		operation: "read-file-page",
		path: n,
		retryable: !1
	});
	if (a.byteLength > t.limits.maxFileBytes) throw new r({
		code: "RESOURCE_LIMIT_EXCEEDED",
		limit: "maxFileBytes",
		limitMaximum: t.limits.maxFileBytes,
		nextAction: "reduce-input-or-increase-limit",
		observedUsage: a.byteLength,
		operation: "read-canonical-content-page"
	});
	if (e.offset > a.byteLength) return A();
	if (e.offset === a.byteLength) return f({
		byteEnd: e.offset,
		byteStart: e.offset,
		content: "",
		contentIdentity: a.contentIdentity,
		isComplete: !0,
		nextOffset: null,
		path: n,
		source: e.repository.snapshot,
		totalBytes: a.byteLength
	});
	let o = Math.min(a.byteLength - e.offset, e.maxBytes + 3), { bytes: s, lastPage: c } = await ge(e.repository, n, e.offset, o, e.signal);
	if (c.totalBytes !== a.byteLength || (s[0] & 192) == 128) return A();
	let [l, u] = _e(s, Math.min(e.maxBytes, s.byteLength)), d = e.offset + u, p = d === a.byteLength;
	return f({
		byteEnd: d,
		byteStart: e.offset,
		content: l,
		contentIdentity: a.contentIdentity,
		isComplete: p,
		nextOffset: p ? null : d,
		path: n,
		source: e.repository.snapshot,
		totalBytes: a.byteLength
	});
}, ye = new Set([
	"accepted",
	"proposed",
	"rejected",
	"superseded"
]), be = /^\d{13}$/u, xe = /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d{3}Z$/u, j = (e) => e === null ? null : { decisionId: e }, M = (e, t, n, r = null) => {
	e.diagnostics.add({
		code: "MOLDEA_DECISION_FRONTMATTER_INVALID",
		details: { reason: n },
		entity: j(e.decisionId),
		path: e.path,
		pointer: r,
		range: t
	});
}, Se = (e) => {
	if (!xe.test(e)) return !1;
	let t = Date.parse(e);
	return Number.isFinite(t) && new Date(t).toISOString() === e;
}, Ce = (e, t) => {
	if (e.kind !== "mapping") return M(t, e.range, "mapping-required"), null;
	let n = new Map();
	for (let r of e.entries) {
		if (r.key.kind !== "scalar" || typeof r.key.value != "string") {
			M(t, r.key.range, "string-key-required");
			continue;
		}
		let e = r.key.value;
		if (e !== "status" && e !== "createdAt" && e !== "supersedes") {
			t.diagnostics.add({
				code: "MOLDEA_DECISION_PROPERTY_UNKNOWN",
				entity: j(t.decisionId),
				path: t.path,
				pointer: `/${m(e)}`,
				range: r.key.range
			});
			continue;
		}
		n.set(e, r.value);
	}
	return n;
}, we = (e, t) => e?.kind !== "scalar" || typeof e.value != "string" || !ye.has(e.value) ? (t.diagnostics.add({
	code: "MOLDEA_DECISION_STATUS_INVALID",
	entity: j(t.decisionId),
	path: t.path,
	pointer: "/status",
	range: e?.range ?? null
}), null) : e.value, Te = (e, t) => e?.kind !== "scalar" || typeof e.value != "string" || !Se(e.value) ? (t.diagnostics.add({
	code: "MOLDEA_DECISION_CREATED_AT_INVALID",
	entity: j(t.decisionId),
	path: t.path,
	pointer: "/createdAt",
	range: e?.range ?? null
}), null) : (t.decisionId !== null && Date.parse(e.value) !== Number(t.decisionId) && t.diagnostics.add({
	code: "MOLDEA_DECISION_TIMESTAMP_MISMATCH",
	entity: j(t.decisionId),
	path: t.path,
	pointer: "/createdAt",
	range: e.range
}), e.value), Ee = (e, t) => {
	if (e === void 0) return [];
	if (e.kind !== "sequence" || e.items.length === 0) return M(t, e.range, "non-empty-supersedes-sequence-required", "/supersedes"), null;
	let n = [], r = new Set();
	return e.items.forEach((e, i) => {
		let a = `/supersedes/${i}`;
		if (e.kind !== "scalar" || typeof e.value != "string" || !be.test(e.value)) {
			M(t, e.range, "decision-id-string-required", a);
			return;
		}
		if (r.has(e.value)) {
			t.diagnostics.add({
				code: "MOLDEA_ID_DUPLICATE",
				entity: j(t.decisionId),
				path: t.path,
				pointer: a,
				range: e.range
			});
			return;
		}
		r.add(e.value), n.push(e.value), e.value === t.decisionId && t.diagnostics.add({
			code: "MOLDEA_DECISION_SELF_SUPERSESSION",
			entity: j(t.decisionId),
			path: t.path,
			pointer: a,
			range: e.range
		});
	}), n.sort(l);
}, De = (e, t, n) => {
	let r = e.indexOf("\n"), i = r === -1 ? e.length : r;
	if (e.slice(0, i) !== "---") return n.diagnostics.add({
		code: "MOLDEA_DECISION_FRONTMATTER_MISSING",
		entity: j(n.decisionId),
		path: n.path,
		range: t.locateRange(0, i)
	}), null;
	let a = r === -1 ? e.length : r + 1;
	for (; a <= e.length;) {
		let n = e.indexOf("\n", a), r = n === -1 ? e.length : n;
		if (e.slice(a, r) === "---") {
			let i = n === -1 ? r : n + 1;
			return {
				body: e.slice(i),
				bodyRange: t.locateRange(i, e.length),
				yaml: e.slice(0, a)
			};
		}
		if (n === -1) break;
		a = n + 1;
	}
	return n.diagnostics.add({
		code: "MOLDEA_DECISION_FRONTMATTER_MISSING",
		entity: j(n.decisionId),
		path: n.path,
		range: t.locateRange(e.length, e.length)
	}), null;
}, Oe = (e, t) => {
	let n = t.diagnostics.size, r = Ce(e, t);
	if (r === null) return null;
	let i = we(r.get("status"), t), a = Te(r.get("createdAt"), t), o = Ee(r.get("supersedes"), t);
	return i === null || a === null || o === null || t.diagnostics.size > n ? null : {
		createdAt: a,
		status: i,
		supersedes: o
	};
}, ke = (e, t, n) => O(e) ? !0 : (n.diagnostics.add({
	code: "MOLDEA_DECISION_BODY_EMPTY",
	entity: j(n.decisionId),
	path: n.path,
	range: t
}), !1), Ae = async (e, t, n = "parse-decision") => {
	t = a(t);
	let r = T(e, t.limits, n), i = y(e.path), s = u(t.limits, n), l = E(i);
	l === null && s.add({
		code: "MOLDEA_DECISION_FILENAME_INVALID",
		path: i
	});
	for (let e of r.diagnostics) s.merge(e);
	if (!r.valid || r.text === null) return f({
		decision: null,
		diagnostics: s.finalize(),
		valid: !1,
		yamlRoot: null
	});
	let d = {
		decisionId: l,
		diagnostics: s,
		path: i
	}, p = C(r.text.value), m = De(r.text.value, p, d), h = null, g = null;
	if (m !== null) {
		ke(m.body, m.bodyRange, d);
		let e = c(m.yaml, i, p, s);
		g = e.value, e.valid && e.value !== null && (h = Oe(e.value, d));
	}
	let _ = o(s.finalize(), new Map(g === null ? [] : [[i, g]]));
	if (l === null || m === null || h === null || s.size > 0) return f({
		decision: null,
		diagnostics: _,
		valid: !1,
		yamlRoot: g
	});
	let v = await ne(r.text), b = {
		content: r.text.value,
		digest: v,
		path: i,
		scalarLength: r.text.scalarLength,
		utf8ByteLength: r.text.utf8ByteLength
	};
	return f({
		decision: {
			asset: b,
			body: m.body,
			createdAt: h.createdAt,
			id: l,
			path: i,
			status: h.status,
			supersedes: h.supersedes
		},
		diagnostics: _,
		valid: !0,
		yamlRoot: g
	});
}, je = async (e, t, n = "parse-decision") => {
	let r = await Ae(e, t, n);
	return f({
		decision: r.decision,
		diagnostics: r.diagnostics,
		valid: r.valid
	});
}, Me = function* (e) {
	for (let t of e.agents) yield { agentId: t.id };
}, N = (e, t, n = null, r = null) => ({
	agentId: n,
	byteLength: e.utf8ByteLength,
	canonicalDigest: null,
	decisionId: r,
	digest: e.digest,
	kind: t,
	path: e.path,
	scalarLength: e.scalarLength
}), Ne = function* (e) {
	yield N(e.manifest.asset, "manifest"), yield N(e.project, "project");
	for (let t of e.context) yield N(t.asset, "context");
	for (let { decision: t } of e.decisions) yield N(t.asset, "decision", null, t.id);
	for (let t of e.agents) {
		yield N(t.description.asset, "agent-description", t.id), yield N(t.instruction, "agent-instruction", t.id);
		for (let e of t.mirrors) yield {
			agentId: t.id,
			byteLength: e.byteLength,
			canonicalDigest: e.canonicalDigest,
			decisionId: null,
			digest: e.digest,
			kind: "mirror",
			path: e.path,
			scalarLength: e.scalarLength
		};
	}
}, Pe = (e) => ({
	counts: {
		agents: e.agents.length,
		context: e.context.length,
		decisions: e.decisions.length,
		mirrors: e.agents.reduce((e, t) => e + t.mirrors.length, 0)
	},
	manifestDigest: e.manifest.asset.digest,
	manifestPath: e.manifest.asset.path,
	projectDigest: e.project.digest,
	projectPath: e.project.path
}), Fe = (e) => ({
	bindings: e.length,
	exportsPassed: e.filter((e) => e.exportCheck === "passed").length,
	exportsFailed: e.filter((e) => e.exportCheck === "failed").length,
	exportsNotChecked: e.filter((e) => e.exportCheck === "not-checked").length
}), P = new WeakMap(), Ie = (e, t) => {
	if (P.has(e)) throw TypeError("The inspection reader is already registered.");
	P.set(e, t);
}, Le = (e) => {
	let t = P.get(e);
	if (t === void 0) throw TypeError("The inspection reader has no retained-memory ledger.");
	return t;
}, Re = (e, t) => {
	P.get(e)?.reserve(t);
}, ze = y("/moldea/moldea.yaml"), Be = new Set([
	"/AGENTS.md",
	"/CLAUDE.md",
	"/.claude/CLAUDE.md",
	"/CLAUDE.local.md"
].map((e) => y(e))), Ve = 256, F = 65536, He = 4, Ue = 64, We = 2, Ge = new TextEncoder(), I = (e, t) => {
	throw new v({
		code: "INVALID_SOURCE_DATA",
		operation: e,
		path: t,
		retryable: !1
	});
}, Ke = (e, t, n, r) => {
	if (typeof e != "object" || !e) return I(t, n);
	let i = e, a = i.path, o = i.type, s = i.byteLength, c = i.contentIdentity;
	if (typeof a != "string" || !_(a)) return I(t, n);
	let l = y(a);
	return r !== void 0 && l !== r || o !== "file" && o !== "directory" && o !== "symlink" || (o === "file" ? !Number.isSafeInteger(s) || s < 0 || c !== null && typeof c != "string" : s !== null || c !== null) ? I(t, l) : {
		byteLength: s,
		contentIdentity: c,
		path: l,
		type: o
	};
}, qe = (e, t) => {
	if (e === t) return !1;
	let n = t === b ? b : `${t}/`;
	return e.startsWith(n);
}, L = (e, t, n) => {
	throw new r({
		code: "RESOURCE_LIMIT_EXCEEDED",
		limit: e,
		limitMaximum: t,
		nextAction: "reduce-input-or-increase-limit",
		observedUsage: n,
		operation: "validate-project"
	});
}, R = (e, t) => {
	let n = e === void 0 ? t : t === void 0 || t === e ? e : AbortSignal.any([e, t]);
	return n === void 0 ? void 0 : { signal: n };
}, Je = (e, t, n, i) => {
	let a = new Set(), o = 0, s = 0, c = 0, l = 0, u = (e) => new r({
		cause: e.reason,
		code: "ABORTED",
		operation: "validate-project"
	}), d = (e) => {
		if (!Number.isSafeInteger(e) || e < 0 || e > t.maxRetainedBytes - c) return L("maxRetainedBytes", t.maxRetainedBytes, c + e);
		c += e, s = Math.max(s, c);
	}, f = (e) => {
		if (!Number.isSafeInteger(e) || e < 0 || e > t.maxRetainedBytes - c) return L("maxRetainedBytes", t.maxRetainedBytes, c + e);
		s = Math.max(s, c + e);
	}, p = (e) => {
		if (!(e === b || a.has(e))) {
			if (a.size >= t.maxEntries) return L("maxEntries", t.maxEntries, a.size + 1);
			d(Ue + Ge.encode(e).byteLength * We), a.add(e);
		}
	}, m = (e) => {
		let t = n?.aborted ? n : e?.aborted ? e : null;
		if (t !== null) throw u(t);
	};
	m();
	let h = (e) => {
		if (e > t.maxTotalBytesRead - l) return L("maxTotalBytesRead", t.maxTotalBytesRead, l + e);
		l += e;
	}, _ = {
		readPage: (t, n) => e.readFilePage(t, n),
		snapshotId: e.snapshot.id
	}, x = async (e, t, r) => {
		let i = y(t);
		m(r?.signal), p(i);
		let a = await e.getEntry(i, R(n, r?.signal));
		return m(r?.signal), a === null ? null : Ke(a, "get-entry", i, i);
	}, C = (t, n) => x(e, t, n), w = (r) => {
		let i = r?.prefix === void 0 ? b : y(r.prefix);
		return { async *[Symbol.asyncIterator]() {
			p(i);
			let a = new Set(), o, s = null;
			do {
				m(r?.signal);
				let c = await e.listEntriesPage({
					...o === void 0 ? {} : { cursor: o },
					maxEntries: Math.min(Ve, t.maxEntries),
					prefix: i,
					...R(n, r?.signal) ?? {}
				});
				if (c.snapshot.id !== e.snapshot.id || c.entries.length === 0 && !c.isComplete) return I("list-entries-page", i);
				for (let e of c.entries) {
					m(r?.signal);
					let t = Ke(e, "list-entries-page", i);
					if (!qe(t.path, i) || a.has(t.path) || s !== null && g(s, t.path) >= 0) return I("list-entries-page", t.path);
					a.add(t.path), s = t.path, p(t.path), yield t;
				}
				if (c.isComplete) return c.nextCursor === null ? void 0 : I("list-entries-page", i);
				if (c.nextCursor === null || c.nextCursor === o) return I("list-entries-page", i);
				o = c.nextCursor;
			} while (!0);
		} };
	}, T = async (e, r, i = !1, a = _) => {
		let s = i ? 1 : He, l = e === ze ? "maxManifestBytes" : "maxFileBytes", u = t.maxRetainedBytes - c;
		if (u < 1) return L("maxRetainedBytes", t.maxRetainedBytes, c + 1);
		let p = Math.min(F, Math.max(1, t[l]), u);
		f(p);
		let g = await a.readPage(e, {
			maxBytes: p,
			offset: 0,
			...R(n, r) ?? {}
		});
		if (m(r), g.snapshot.id !== a.snapshotId || g.offset !== 0 || !(g.bytes instanceof Uint8Array) || !Number.isSafeInteger(g.totalBytes) || g.totalBytes < 0 || g.bytes.byteLength > F || g.bytes.byteLength > g.totalBytes || g.bytes.byteLength === 0 && !g.isComplete) return I("read-file-page", e);
		if (g.totalBytes > t[l]) return L(l, t[l], g.totalBytes);
		let v = g.bytes.byteLength, y = t.maxRetainedBytes - c - v;
		if (y < 0 || g.totalBytes > Math.floor(y / s)) {
			let e = c + v + g.totalBytes * s;
			return L("maxRetainedBytes", t.maxRetainedBytes, Number.isSafeInteger(e) ? e : 2 ** 53 - 1);
		}
		h(g.totalBytes);
		let b = g.totalBytes * s;
		f(b + v), d(b), i || (o += g.totalBytes);
		let x = new Uint8Array(g.totalBytes), S = 0, C = g, w = !0;
		for (; w || S < x.byteLength;) {
			if (w = !1, C.snapshot.id !== a.snapshotId || C.offset !== S || C.totalBytes !== x.byteLength || !(C.bytes instanceof Uint8Array) || C.bytes.byteLength > F || C.bytes.byteLength > x.byteLength - S || C.bytes.byteLength === 0 && !C.isComplete) return I("read-file-page", e);
			if (x.set(C.bytes, S), S += C.bytes.byteLength, C.isComplete) {
				if (C.nextOffset !== null || S !== x.byteLength) return I("read-file-page", e);
				break;
			}
			if (C.nextOffset !== S) return I("read-file-page", e);
			C = await a.readPage(e, {
				maxBytes: Math.min(F, Math.max(1, x.byteLength - S)),
				offset: S,
				...R(n, r) ?? {}
			}), m(r);
		}
		return x;
	}, E = async (e, t) => {
		let r = R(n, t)?.signal;
		return r === void 0 ? e : new Promise((t, n) => {
			let i = () => r.removeEventListener("abort", a), a = () => {
				i(), n(u(r));
			};
			r.aborted ? a() : r.addEventListener("abort", a, { once: !0 }), e.then((e) => {
				i(), t(e);
			}, (e) => {
				i(), n(e instanceof Error ? e : new v({
					cause: e,
					code: "INVALID_SOURCE_DATA",
					operation: "read-file-page",
					path: null,
					retryable: !1
				}));
			});
		});
	}, ee = async (e, t) => {
		let n = y(e);
		m(t?.signal), p(n);
		let r = await E(T(n, t?.signal), t?.signal);
		return m(t?.signal), r.slice();
	}, te = async (e, t) => {
		m(), p(e);
		let n = await E(T(e, void 0, !0, t));
		m();
		let r = !1;
		return {
			bytes: n,
			release: () => {
				r || (c -= n.byteLength), r = !0;
			}
		};
	}, D = (t) => i !== void 0 && Be.has(t) ? i : e, ne = (t) => {
		let n = D(t);
		return n === e ? _ : {
			readPage: (e, t) => n.readFilePage(e, t),
			snapshotId: n.snapshot.id
		};
	}, O = async (e, t, r) => {
		let i = y(t);
		m(r?.signal), p(i);
		let a = await E(e.readLinkText(i, R(n, r?.signal)), r?.signal);
		return m(r?.signal), a !== null && (typeof a != "string" || Ge.encode(a).byteLength > 4096) ? I("read-link-text", i) : a;
	}, re = Object.freeze({
		getEntry: (e) => {
			let t = y(e);
			return x(D(t), t);
		},
		resolveLink: (t) => {
			let n = y(t), r = D(n), i = (t) => t === n ? r : e;
			return S({
				getEntry: (e, t) => x(i(e), e, t),
				readLinkText: (e, t) => O(i(e), e, t)
			}, n);
		},
		readSourceFile: (e) => {
			let t = y(e);
			return te(t, ne(t));
		}
	}), ie = Object.freeze({
		getEntry: C,
		iterateEntries: w,
		readCompleteFile: ee
	});
	return Ie(ie, {
		reserve: d,
		tryReserve: (e) => !Number.isSafeInteger(e) || e < 0 || e > t.maxRetainedBytes - c ? !1 : (d(e), !0),
		release: (e) => {
			if (!Number.isSafeInteger(e) || e < 0 || e > c) throw TypeError("The retained-memory release is invalid.");
			c -= e;
		},
		readSourceFile: (e) => te(e, _)
	}), Object.freeze({
		getResourceUsage: () => Object.freeze({
			canonicalBytes: o,
			peakRetainedBytes: s,
			retainedBytes: c,
			totalBytesRead: l
		}),
		instructions: re,
		reader: ie,
		throwIfAborted: m
	});
}, Ye = /^#{1,6} /u, Xe = (e, t) => {
	for (let n = t; n < e.length; n += 1) {
		let t = e[n];
		if (t !== void 0 && O(t)) return n;
	}
	return null;
}, Ze = (e, t, n) => {
	let r = u(n, "validate-project"), i = D(e.content), a = ee(i);
	a === 0 && r.add({
		code: "MOLDEA_AGENT_DESCRIPTION_INVALID",
		details: { reason: "empty" },
		entity: { agentId: t },
		path: e.path
	}), a > 1e3 && r.add({
		code: "MOLDEA_AGENT_DESCRIPTION_INVALID",
		details: { reason: "too-long" },
		entity: { agentId: t },
		path: e.path
	});
	let o = r.finalize();
	return f({
		description: o.length === 0 ? {
			asset: e,
			scalarLength: a,
			value: i
		} : null,
		diagnostics: o,
		valid: o.length === 0
	});
}, Qe = (e, t, n) => {
	let r = u(n, "validate-project");
	if (!O(e.content)) return r.add({
		code: "MOLDEA_AGENT_INSTRUCTION_EMPTY",
		entity: { agentId: t },
		path: e.path
	}), f({
		diagnostics: r.finalize(),
		instruction: null,
		valid: !1
	});
	let i = `\`${t}\``, a = e.content.split("\n"), o = Xe(a, 0), s = o;
	o !== null && Ye.test(a[o] ?? "") && (s = Xe(a, o + 1)), (s === null || !(a[s] ?? "").includes(i)) && r.add({
		code: "MOLDEA_AGENT_IDENTITY_INVALID",
		details: { reason: e.content.includes(i) ? "misplaced" : "missing" },
		entity: { agentId: t },
		path: e.path
	});
	let c = r.finalize();
	return f({
		diagnostics: c,
		instruction: e,
		valid: c.length === 0
	});
}, $e = (e) => {
	throw new v({
		code: "INVALID_SOURCE_DATA",
		operation: "read-file-page",
		path: e,
		retryable: !1
	});
}, z = async (e, t, n, r) => {
	let i = await e.readCompleteFile(t, r === void 0 ? void 0 : { signal: r });
	if (!(i instanceof Uint8Array)) return $e(t);
	let a = T({
		content: i,
		path: t
	}, n, "validate-project");
	if (!a.valid || a.text === null) return f({
		asset: null,
		diagnostics: a.diagnostics,
		valid: !1
	});
	let o = {
		content: a.text.value,
		digest: await ne(a.text),
		path: t,
		scalarLength: a.text.scalarLength,
		utf8ByteLength: a.text.utf8ByteLength
	};
	return f({
		asset: o,
		diagnostics: [],
		valid: !0
	});
}, B = (e, t) => {
	for (let n of t) e.merge(n);
}, et = (e, t) => {
	let n = e;
	for (; n.length > 0;) {
		if (t.has(n)) return !0;
		let e = n.lastIndexOf("/");
		if (e <= 0) return !1;
		n = n.slice(0, e);
	}
	return !1;
}, tt = async (e, t, n, r, i, a) => {
	let o = await z(e, t, r.limits, a);
	if (B(i, o.diagnostics), o.asset === null) return null;
	let s = Ze(o.asset, n, r.limits);
	return B(i, s.diagnostics), s.description;
}, nt = async (e, t, n, r, i, a) => {
	let o = await z(e, t, r.limits, a);
	if (B(i, o.diagnostics), o.asset === null) return null;
	let s = Qe(o.asset, n, r.limits);
	return B(i, s.diagnostics), s.instruction;
}, rt = async (e, t, n, r, i) => {
	r = a(r);
	let o = u(r.limits, "validate-project"), s = [], c = t.agents ?? {}, d = new Set(Object.keys(c)), p = new Map(n.inventory.agents.map((e) => [e.id, e])), m = new Set(n.diagnostics.flatMap((e) => e.path === null ? [] : [e.path]));
	for (let e of n.inventory.agents) d.has(e.id) || o.add({
		code: "MOLDEA_AGENT_DIRECTORY_UNREGISTERED",
		entity: { agentId: e.id },
		path: e.path
	});
	for (let t of [...d].sort(l)) {
		let n = c[t];
		if (n === void 0) continue;
		let a = p.get(t);
		if (a === void 0) {
			let e = y(`/moldea/agents/${t}`);
			et(e, m) || o.add({
				code: "MOLDEA_AGENT_DIRECTORY_MISSING",
				entity: { agentId: t },
				path: e
			}), s.push({
				declaration: n,
				description: null,
				id: t,
				instruction: null
			});
			continue;
		}
		let l = null, u = null;
		if (a.description === null) {
			let e = y(`${a.path}/description.md`);
			et(e, m) || o.add({
				code: "MOLDEA_AGENT_DESCRIPTION_MISSING",
				entity: { agentId: t },
				path: e
			});
		} else l = await tt(e, a.description, t, r, o, i);
		if (a.instruction === null) {
			let e = y(`${a.path}/instruction.md`);
			et(e, m) || o.add({
				code: "MOLDEA_AGENT_INSTRUCTION_MISSING",
				entity: { agentId: t },
				path: e
			});
		} else u = await nt(e, a.instruction, t, r, o, i);
		s.push({
			declaration: n,
			description: l,
			id: t,
			instruction: u
		});
	}
	let h = o.finalize();
	return f({
		agents: s,
		diagnostics: h,
		valid: h.length === 0
	});
}, it = /^\/moldea\/agents\/([^/]+)\/(description|instruction)\.md$/u, at = /^\/moldea\/agents\/([^/]+)$/u, ot = /^\/moldea\/decisions\/[^/]+\.md$/u, st = (e) => {
	if (e === "/moldea/moldea.yaml") return {
		agentId: null,
		fileKind: "manifest",
		kind: "canonical-file"
	};
	if (e === "/moldea/project.md") return {
		agentId: null,
		fileKind: "project",
		kind: "canonical-file"
	};
	if (w(e, !1)) return {
		agentId: null,
		fileKind: "context",
		kind: "canonical-file"
	};
	if (ot.test(e)) return {
		agentId: null,
		fileKind: "decision",
		kind: "canonical-file"
	};
	let t = it.exec(e);
	if (t === null) return null;
	let n = t[1], r = t[2];
	return n === void 0 || r === void 0 ? null : {
		agentId: n,
		fileKind: r === "description" ? "agent-description" : "agent-instruction",
		kind: "canonical-file"
	};
}, ct = (e) => at.exec(e)?.[1] ?? null, lt = (e) => e === "/moldea" || e === "/moldea/context" || e === "/moldea/decisions" || e === "/moldea/agents", ut = (e) => lt(e) || e.startsWith("/moldea/context/"), dt = (e) => {
	let t = st(e.path);
	if (t !== null) return e.type === "file" ? t : e.type === "symlink" ? { kind: "canonical-asset-symlink" } : {
		expectedType: "file",
		kind: "entry-type-invalid"
	};
	let n = ct(e.path);
	return n === null ? lt(e.path) ? e.type === "directory" ? { kind: "structural-directory" } : {
		expectedType: "directory",
		kind: "entry-type-invalid"
	} : e.type === "directory" ? ut(e.path) ? { kind: "structural-directory" } : { kind: "ignored-directory" } : { kind: "unrecognized" } : e.type === "directory" ? {
		agentId: n,
		kind: "agent-directory"
	} : {
		expectedType: "directory",
		kind: "entry-type-invalid"
	};
}, ft = y("/moldea"), V = y("/moldea/moldea.yaml"), H = y("/moldea/project.md"), pt = () => ({
	agents: new Map(),
	context: new Set(),
	decisions: new Set(),
	manifest: null,
	project: null
}), U = (e, t) => {
	throw new v({
		code: "INVALID_SOURCE_DATA",
		operation: e,
		path: t,
		retryable: !1
	});
}, mt = (e, t, n) => {
	if (typeof e != "object" || !e) return U(t, n ?? null);
	let r = e, i = r.path, a = r.type, o = r.byteLength, s = r.contentIdentity;
	if (typeof i != "string" || !_(i)) return U(t, n ?? null);
	let c = y(i);
	return n !== void 0 && c !== n || a !== "file" && a !== "directory" && a !== "symlink" || (a === "file" ? !Number.isSafeInteger(o) || o < 0 || s !== null && typeof s != "string" : o !== null || s !== null) ? U(t, c) : {
		byteLength: o,
		contentIdentity: s,
		path: c,
		type: a
	};
}, ht = async (e, t, n) => {
	let r = await e.getEntry(t, n === void 0 ? void 0 : { signal: n });
	return r === null ? null : mt(r, "get-entry", t);
}, gt = (e, t, n) => {
	e.add({
		code: "MOLDEA_ENTRY_TYPE_INVALID",
		details: {
			actualType: t.type,
			expectedType: n
		},
		path: t.path
	});
}, _t = (e, t) => {
	let n = e.get(t);
	if (n !== void 0) return n;
	let r = {
		description: null,
		id: t,
		instruction: null,
		path: y(`/moldea/agents/${t}`)
	};
	return e.set(t, r), r;
}, vt = (e, t, n, r) => {
	switch (n) {
		case "manifest":
			e.manifest = t;
			return;
		case "project":
			e.project = t;
			return;
		case "context":
			e.context.add(t);
			return;
		case "decision":
			e.decisions.add(t);
			return;
	}
	if (r === null) return U("list-entries-page", t);
	let i = _t(e.agents, r);
	n === "agent-description" ? i.description = t : i.instruction = t;
}, yt = (e) => {
	let t = (e) => [...e].sort(l), n = [...e.agents.values()].sort((e, t) => l(e.id, t.id)).map((e) => f({ ...e }));
	return f({
		agents: n,
		context: t(e.context),
		decisions: t(e.decisions),
		manifest: e.manifest,
		project: e.project
	});
}, bt = (e, t) => {
	let n = t.finalize();
	return f({
		diagnostics: n,
		inventory: yt(e),
		valid: n.length === 0
	});
}, xt = (e, t, n, r, i) => {
	if (e === null) {
		i.add({
			code: n,
			path: t
		});
		return;
	}
	if (e.type === "file") {
		t === V ? r.manifest = t : r.project = t;
		return;
	}
	if (e.type === "symlink") {
		i.add({
			code: "MOLDEA_CANONICAL_ASSET_SYMLINK",
			path: t
		});
		return;
	}
	gt(i, e, "file");
}, St = (e, t) => {
	if (t === null || t.type !== e.type) return U("list-entries-page", e.path);
}, Ct = async (e, t, n, r) => {
	let i = u(t, "validate-project"), a = pt(), o = r === void 0 ? await ht(e, ft, n) : r.moldeaRoot;
	if (o === null) return i.add({
		code: "MOLDEA_MANIFEST_MISSING",
		path: V
	}), i.add({
		code: "MOLDEA_PROJECT_FILE_MISSING",
		path: H
	}), bt(a, i);
	if (o.type !== "directory") return gt(i, o, "directory"), bt(a, i);
	let s = r === void 0 ? await ht(e, V, n) : r.manifest, c = r === void 0 ? await ht(e, H, n) : r.project;
	xt(s, V, "MOLDEA_MANIFEST_MISSING", a, i), xt(c, H, "MOLDEA_PROJECT_FILE_MISSING", a, i);
	let l = new Set(), d = !1, f = !1, p = n === void 0 ? { prefix: ft } : {
		prefix: ft,
		signal: n
	};
	for await (let t of e.iterateEntries(p)) {
		let e = mt(t, "list-entries-page");
		if (!e.path.startsWith("/moldea/") || l.has(e.path)) return U("list-entries-page", e.path);
		if (l.add(e.path), e.path === V) {
			St(e, s), d = !0;
			continue;
		}
		if (e.path === H) {
			St(e, c), f = !0;
			continue;
		}
		let n = dt(e);
		switch (n.kind) {
			case "canonical-file":
				vt(a, e.path, n.fileKind, n.agentId);
				break;
			case "agent-directory":
				_t(a.agents, n.agentId);
				break;
			case "canonical-asset-symlink":
				i.add({
					code: "MOLDEA_CANONICAL_ASSET_SYMLINK",
					path: e.path
				});
				break;
			case "entry-type-invalid":
				gt(i, e, n.expectedType);
				break;
			case "unrecognized": i.add({
				code: "MOLDEA_CANONICAL_PATH_UNRECOGNIZED",
				details: { entryType: e.type },
				path: e.path
			});
		}
	}
	return s !== null === d ? c !== null === f ? bt(a, i) : U("list-entries-page", H) : U("list-entries-page", V);
}, wt = (e) => [...e].sort((e, t) => l(e.path, t.path)), Tt = (e) => {
	let t = new Map();
	for (let n of wt(e)) {
		if (n.id === null) continue;
		let e = t.get(n.id) ?? [];
		e.push(n), t.set(n.id, e);
	}
	let n = new Map(), r = new Map();
	for (let e of [...t.keys()].sort(l)) {
		let i = t.get(e) ?? [];
		if (n.set(e, i), i.length === 1 && i[0]?.decision !== null) {
			let t = i[0]?.decision;
			t !== void 0 && r.set(e, t);
		}
	}
	let i = new Map();
	for (let [e, t] of r) {
		let r = t.supersedes.filter((e) => {
			let t = n.get(e);
			return t?.length === 1 && t[0]?.decision !== null;
		});
		i.set(e, r);
	}
	return {
		candidateGroups: n,
		edges: i,
		nodes: r
	};
}, Et = (e, t) => {
	for (let [n, r] of e.candidateGroups) if (!(r.length < 2)) for (let e of r) t.add({
		code: "MOLDEA_DECISION_ID_DUPLICATE",
		details: { occurrences: r.length },
		entity: { decisionId: n },
		path: e.path
	});
}, Dt = (e, t) => {
	for (let n of e.nodes.values()) for (let r of n.supersedes) e.candidateGroups.has(r) || t.add({
		code: "MOLDEA_DECISION_REFERENCE_MISSING",
		details: { referencedDecisionId: r },
		entity: { decisionId: n.id },
		path: n.path,
		pointer: "/supersedes"
	});
}, Ot = (e, t) => {
	let n = new Set();
	for (let r of e.nodes.values()) if (r.status === "accepted" || r.status === "superseded") for (let i of e.edges.get(r.id) ?? []) {
		let a = e.nodes.get(i);
		if (a !== void 0) {
			if (a.status === "superseded") {
				n.add(i);
				continue;
			}
			t.add({
				code: "MOLDEA_DECISION_SUPERSESSION_STATUS_INVALID",
				details: {
					referencedDecisionId: i,
					sourceStatus: r.status,
					targetStatus: a.status
				},
				entity: { decisionId: r.id },
				path: r.path,
				pointer: "/supersedes"
			});
		}
	}
	return n;
}, kt = (e, t, n) => {
	for (let r of e.nodes.values()) r.status === "superseded" && !t.has(r.id) && n.add({
		code: "MOLDEA_DECISION_SUPERSEDED_ORPHAN",
		entity: { decisionId: r.id },
		path: r.path
	});
}, At = (e) => {
	let t = new Set(), n = [];
	for (let r of e.nodes.keys()) {
		if (t.has(r)) continue;
		let i = [{
			id: r,
			nextNeighbor: 0
		}];
		for (t.add(r); i.length > 0;) {
			let r = i.at(-1);
			if (r === void 0) break;
			let a = (e.edges.get(r.id) ?? [])[r.nextNeighbor];
			if (a === void 0) {
				n.push(r.id), i.pop();
				continue;
			}
			r.nextNeighbor += 1, t.has(a) || (t.add(a), i.push({
				id: a,
				nextNeighbor: 0
			}));
		}
	}
	return n;
}, jt = (e) => {
	let t = new Map();
	for (let n of e.nodes.keys()) t.set(n, []);
	for (let [n, r] of e.edges) for (let e of r) t.get(e)?.push(n);
	for (let e of t.values()) e.sort(l);
	return t;
}, Mt = (e) => {
	let t = jt(e), n = new Set(), r = [];
	for (let i of [...At(e)].reverse()) {
		if (n.has(i)) continue;
		let e = [], a = [i];
		for (n.add(i); a.length > 0;) {
			let r = a.pop();
			if (r === void 0) break;
			e.push(r);
			for (let e of [...t.get(r) ?? []].reverse()) n.has(e) || (n.add(e), a.push(e));
		}
		r.push(e.sort(l));
	}
	return r.sort((e, t) => l(e[0] ?? "", t[0] ?? ""));
}, Nt = (e, t) => {
	for (let n of Mt(e)) {
		if (n.length < 2) continue;
		let r = n[0];
		if (r !== void 0) for (let i of n) {
			let a = e.nodes.get(i);
			a !== void 0 && t.add({
				code: "MOLDEA_DECISION_SUPERSESSION_CYCLE",
				details: {
					cycleRepresentativeDecisionId: r,
					cycleSize: n.length
				},
				entity: { decisionId: i },
				path: a.path,
				pointer: "/supersedes"
			});
		}
	}
}, Pt = (e, t) => {
	let n = u(t, "validate-project"), r = Tt(e);
	return Et(r, n), Dt(r, n), Nt(r, n), kt(r, Ot(r, n), n), n.finalize();
}, Ft = (e) => {
	throw new v({
		code: "INVALID_SOURCE_DATA",
		operation: "read-file-page",
		path: e,
		retryable: !1
	});
}, It = (e) => [...e].sort((e, t) => l(e.id, t.id) || l(e.path, t.path)), Lt = async (e, t, n, r, i) => {
	n = a(n);
	let o = u(n.limits, "validate-project"), s = [], c = [], d = r === void 0 ? void 0 : { signal: r };
	for (let r of [...t].sort(l)) {
		let t = await e.readCompleteFile(r, d);
		if (!(t instanceof Uint8Array)) return Ft(r);
		let a = await Ae({
			content: t.slice(),
			path: r
		}, n, "validate-project");
		a.decision !== null && a.yamlRoot !== null && i?.(r, a.yamlRoot);
		for (let e of a.diagnostics) o.merge(e);
		s.push({
			decision: a.decision,
			id: E(r),
			path: r
		}), a.decision !== null && c.push(a.decision);
	}
	for (let e of Pt(s, n.limits)) o.merge(e);
	let p = o.finalize();
	return f({
		decisions: It(c),
		diagnostics: p,
		valid: p.length === 0
	});
}, Rt = (e, t) => {
	let n = E(e);
	return {
		...t === void 0 ? {} : { agentId: t },
		...n === null ? {} : { decisionId: n }
	};
}, zt = (e, t, n, r, i) => {
	n.has(e) || r.blockedPaths.has(e) || r.collector.add({
		code: "MOLDEA_REFERENCE_MISSING",
		details: { referencedPath: e },
		entity: i === void 0 ? null : { agentId: i },
		path: r.manifestPath,
		pointer: t
	});
}, Bt = (e, t, n, r) => {
	if (!n.discoveredDecisionPaths.has(e)) {
		if (n.blockedPaths.has(e)) return;
		n.collector.add({
			code: "MOLDEA_DECISION_REFERENCE_MISSING",
			details: { referencedPath: e },
			entity: Rt(e, r),
			path: n.manifestPath,
			pointer: t
		});
		return;
	}
	let i = n.parsedDecisionsByPath.get(e);
	i !== void 0 && i.status !== "accepted" && n.collector.add({
		code: "MOLDEA_DECISION_RELATIONSHIP_INACTIVE",
		details: {
			referencedPath: e,
			targetStatus: i.status
		},
		entity: Rt(e, r),
		path: n.manifestPath,
		pointer: t
	});
}, Vt = (e, t, n, r, i) => {
	let a = u(i, "validate-project"), o = new Set(n.inventory.context), s = new Set(o);
	n.inventory.project !== null && s.add(n.inventory.project);
	let c = {
		blockedPaths: new Set(n.diagnostics.flatMap((e) => e.path === null ? [] : [e.path])),
		collector: a,
		discoveredDecisionPaths: new Set(n.inventory.decisions),
		manifestPath: e,
		parsedDecisionsByPath: new Map(r.map((e) => [e.path, e])),
		validAgentContextPaths: o,
		validTopLevelContextPaths: s
	};
	for (let e of Object.keys(t.context ?? {}).sort(l)) zt(y(e), `/context/${m(e)}`, c.validTopLevelContextPaths, c);
	for (let e of Object.keys(t.decisions ?? {}).sort(l)) Bt(y(e), `/decisions/${m(e)}`, c);
	for (let e of Object.keys(t.agents ?? {}).sort(l)) {
		let n = t.agents?.[e];
		if (n === void 0) continue;
		let r = m(e);
		for (let [t, i] of (n.context ?? []).entries()) zt(i, `/agents/${r}/context/${t}`, c.validAgentContextPaths, c, e);
		for (let [t, i] of (n.decisions ?? []).entries()) Bt(i, `/agents/${r}/decisions/${t}`, c, e);
	}
	return a.finalize();
}, W = {
	start: "<!-- moldea:start -->",
	end: "<!-- moldea:end -->"
}, Ht = (t) => {
	try {
		let e = ue(t.replace(/(<!-- moldea:(?:start|end) -->)[ \t]+(?=\r?$)/gmu, "$1"), W);
		if (e === null) return "block-missing";
		let n = t.indexOf(W.start), r = t.indexOf("\n", t.indexOf(W.end));
		return {
			start: n,
			end: r === -1 ? t.length : r + 1,
			lineEnding: e.lineEnding
		};
	} catch (t) {
		if (n(t, e.INVALID_MARKED_REGION)) return "block-invalid";
		throw t;
	}
}, Ut = (e) => {
	let t = e.replaceAll("\r\n", "\n").replace(/(<!-- moldea:(?:start|end) -->)[ \t]+(?=\n|$)/gu, "$1");
	if (!t.startsWith(`${W.start}\n`) || !(t.endsWith(W.end) || t.endsWith(`${W.end}\n`))) return t;
	let n = W.start.length, r = t.lastIndexOf(W.end);
	for (; n < r && t[n] === "\n";) n++;
	for (; r > n && t[r - 1] === "\n";) r--;
	return `${W.start}\n${t.slice(n, r)}\n${W.end}`;
}, Wt = (e) => {
	let t = Ht(e);
	if (typeof t == "string") return {
		kind: "missing",
		reason: t
	};
	let n = e.slice(t.start, t.end).matchAll(/^node "<repo-root>\/([^"\r\n]+)\/scripts\/relevance-gate\.mjs"(?=[ \t\r]|$)([^\r\n]*)/gm), r = new Map();
	for (let e of n) {
		let t = e[1], n = /(?:^|[ \t])--adoption-only(?:[ \t]|$)/u.test(e[2] ?? "") ? "adoption" : "paths";
		if (t === void 0 || r.has(n)) return {
			kind: "missing",
			reason: "skill-path-missing"
		};
		r.set(n, t);
	}
	let i = r.get("paths") ?? r.get("adoption");
	return r.size === 0 || r.size === 2 && r.get("adoption") !== i ? {
		kind: "missing",
		reason: "skill-path-missing"
	} : i === void 0 || !/^[A-Za-z0-9._/-]+$/.test(i) || i.startsWith("/") || i.endsWith("/") || i.includes("//") || /(?:^|\/)\.{1,2}(?:\/|$)/.test(i) ? {
		kind: "missing",
		reason: "skill-path-invalid"
	} : {
		kind: "found",
		skillPath: i
	};
}, Gt = new Set(["@AGENTS.md", "@./AGENTS.md"]), Kt = new Set(["@../AGENTS.md"]), qt = (e, t) => {
	let n = t ? Kt : Gt, r = null;
	for (let t of e.replace(/^\uFEFF/u, "").split(/\r\n|\n|\r/u)) {
		let e = t.replace(/^[ \t]+|[ \t]+$/gu, ""), i = /^(`{3,}|~{3,})/u.exec(e)?.[1];
		if (r !== null) i !== void 0 && i[0] === r[0] && i.length >= r.length && (r = null);
		else if (i !== void 0) r = i;
		else if (n.has(e)) return !0;
	}
	return !1;
}, Jt = async (e, t) => {
	let n = await t(), r = n.bytes.byteLength * 8, i = !1;
	try {
		e.reserve(r), i = !0;
		let t;
		try {
			t = new TextDecoder("utf-8", { fatal: !0 }).decode(n.bytes);
		} catch {
			t = null;
		}
		return {
			text: t,
			release: () => e.release(r)
		};
	} catch (t) {
		throw i && e.release(r), t;
	} finally {
		n.release();
	}
}, Yt = (e) => e instanceof v ? e.code === "ENTRY_NOT_FOUND" ? "missing" : e.code === "ENTRY_NOT_FILE" ? "non-regular" : null : null, G = y("/AGENTS.md"), Xt = (e, t) => e("MOLDEA_INTEGRATION_LINK_UNRESOLVED", {
	entryKind: "symlink",
	reason: t
}, t), Zt = async (e, t, n, r) => {
	let { ledger: i, reader: a, signal: o } = e, s;
	try {
		s = await Jt(i, n);
	} catch (e) {
		let n = Yt(e);
		if (n === null) throw e;
		return r.entryKind === "symlink" ? Xt(t, n === "missing" ? "missing" : "not-file") : t("MOLDEA_INTEGRATION_BLOCK_MISSING", { entryKind: n });
	}
	try {
		if (s.text === null) return t("MOLDEA_INTEGRATION_BLOCK_MISSING", {
			...r,
			reason: "invalid-utf8"
		});
		let e = Wt(s.text);
		if (e.kind === "missing") return t(e.reason.startsWith("block-") ? "MOLDEA_INTEGRATION_BLOCK_MISSING" : "MOLDEA_INTEGRATION_SKILL_MISSING", {
			...r,
			reason: e.reason
		});
		let { skillPath: n } = e;
		for (let e of ["SKILL.md", "scripts/relevance-gate.mjs"]) {
			let r = y(`/${n}/${e}`), i = await a.getEntry(r, o === void 0 ? void 0 : { signal: o });
			if (i?.type !== "file") return t("MOLDEA_INTEGRATION_SKILL_MISSING", {
				referencedPath: `/${n}`,
				missingFile: r,
				entryKind: i?.type ?? "missing"
			});
		}
		let c = y(`/${n}/assets/managed-agents-block.md`), l;
		try {
			l = await Jt(i, () => i.readSourceFile(c));
		} catch (e) {
			let r = Yt(e);
			if (r !== null) return t("MOLDEA_INTEGRATION_SKILL_MISSING", {
				referencedPath: `/${n}`,
				missingFile: c,
				entryKind: r
			});
			throw e;
		}
		try {
			if (l.text === null) return t("MOLDEA_INTEGRATION_BLOCK_STALE", {
				referencedPath: `/${n}`,
				reason: "invalid-utf8-asset"
			});
			let e = Ht(s.text), r = 0, a = 0;
			for (; (a = l.text.indexOf("{{skill-path}}", a)) !== -1;) r++, a += 14;
			let o = (l.text.length + r * n.length) * 8;
			i.reserve(o);
			try {
				let r = Ut(l.text.replaceAll("{{skill-path}}", n).replace(/\r\n?/gu, "\n"));
				if (Ut(s.text.slice(e.start, e.end)) !== r) return t("MOLDEA_INTEGRATION_BLOCK_STALE", { referencedPath: `/${n}` });
			} finally {
				i.release(o);
			}
		} finally {
			l.release();
		}
	} finally {
		s.release();
	}
}, Qt = async (e) => {
	let { instructions: t, ledger: n } = e, r = (t, n, r) => e.report(t, G, n, r), i = await t.getEntry(G);
	if (i === null) return r("MOLDEA_INTEGRATION_BLOCK_MISSING", { entryKind: "missing" }), { kind: "missing" };
	if (i.type === "directory") return r("MOLDEA_INTEGRATION_BLOCK_MISSING", { entryKind: "directory" }), { kind: "directory" };
	if (i.type === "file") return await Zt(e, r, () => t.readSourceFile(G), { entryKind: "file" }), { kind: "file" };
	let a = await t.resolveLink(G);
	if (a.state === "file") {
		let { targetPath: t } = a;
		await Zt(e, r, () => n.readSourceFile(t), { entryKind: "symlink" });
	} else Xt(r, a.state);
	return {
		kind: "link",
		resolution: a
	};
}, $t = y("/AGENTS.md"), en = y("/CLAUDE.md"), tn = y("/.claude/CLAUDE.md"), nn = y("/CLAUDE.local.md"), rn = (e) => e.kind === "file" ? $t : e.kind === "link" && e.resolution.state === "file" ? e.resolution.targetPath : null, an = (e, t, n) => {
	let r = rn(n);
	return n.kind === "link" && r === e || t?.state === "file" && t.targetPath === r;
}, on = async (e, t, n) => {
	let { instructions: r, ledger: i } = e, a = await r.getEntry(t);
	if (a === null) return { kind: "absent" };
	if (an(t, null, n)) return { kind: "loads" };
	if (a.type === "directory") return {
		entryKind: "directory",
		kind: "not-loading"
	};
	let o = () => r.readSourceFile(t);
	if (a.type === "symlink") {
		let e = await r.resolveLink(t);
		if (an(t, e, n)) return { kind: "loads" };
		if (e.state !== "file") return {
			kind: "unresolved",
			reason: e.state
		};
		let { targetPath: a } = e;
		o = () => i.readSourceFile(a);
	}
	let s;
	try {
		s = await Jt(i, o);
	} catch (e) {
		let t = Yt(e);
		if (t === null) throw e;
		return a.type === "symlink" ? {
			kind: "unresolved",
			reason: t === "missing" ? "missing" : "not-file"
		} : { kind: "absent" };
	}
	try {
		return s.text !== null && qt(s.text, t === tn) ? { kind: "loads" } : {
			entryKind: a.type,
			kind: "not-loading"
		};
	} finally {
		s.release();
	}
}, sn = async (e, t) => {
	let n = [];
	for (let r of [en, tn]) {
		let i = await on(e, r, t);
		if (i.kind === "loads") return;
		i.kind !== "absent" && n.push({
			assessment: i,
			path: r
		});
	}
	if (n.length === 0) {
		let r = await on(e, nn, t);
		if (r.kind === "absent" || r.kind === "loads") return;
		n.push({
			assessment: r,
			path: nn
		});
	}
	let r = n.find(({ assessment: e }) => e.kind === "unresolved");
	if (r?.assessment.kind === "unresolved") {
		let { reason: t } = r.assessment;
		e.report("MOLDEA_INTEGRATION_LINK_UNRESOLVED", r.path, {
			entryKind: "symlink",
			reason: t
		}, t);
		return;
	}
	let i = n[0];
	i?.assessment.kind === "not-loading" && e.report("MOLDEA_INTEGRATION_CLAUDE_IMPORT_MISSING", i.path, { entryKind: i.assessment.entryKind });
}, cn = async (e, t, n, r) => {
	let i = u(n, "validate-project"), a = {
		instructions: t,
		ledger: Le(e),
		reader: e,
		report: (e, t, n, r) => {
			i.add({
				code: e,
				path: t,
				subject: t,
				qualifier: r ?? null,
				entity: { integrationPath: t },
				details: n
			});
		},
		...r === void 0 ? {} : { signal: r }
	};
	return await sn(a, await Qt(a)), i.finalize();
}, ln = (e) => {
	if (e.kind === "context") return {
		subject: y(e.id),
		entity: { contextPath: y(e.id) }
	};
	if (e.kind === "decision") return {
		subject: y(e.id),
		entity: { decisionId: E(y(e.id)) ?? e.id }
	};
	let t = e.agentId ?? e.id;
	return {
		subject: y(`/moldea/agents/${t}/instruction.md`),
		entity: {
			agentId: t,
			...e.kind === "tool" || e.kind === "skill" ? {
				capabilityId: e.id,
				capabilityKind: e.kind
			} : {}
		}
	};
}, un = (e) => {
	let t = new Map();
	for (let n of ie(e)) {
		if (n.field !== "affectedBy" || n.declaration.kind !== "glob") continue;
		let e = n.declaration.pattern, r = e.slice(1).split("/"), i = r.findIndex((e) => e.includes("*")), a = y("/" + r.slice(0, i).join("/")), o = t.get(a) ?? [];
		o.push({
			declaration: n,
			pattern: e,
			segments: r
		}), t.set(a, o);
	}
	return t;
}, dn = async (e, t, n, i) => {
	let a = [];
	try {
		for (let [n, r] of un(t)) {
			let t = new Set(r);
			if ((await e.getEntry(n, i === void 0 ? void 0 : { signal: i }))?.type === "directory") {
				for await (let r of e.iterateEntries({
					prefix: n,
					...i === void 0 ? {} : { signal: i }
				})) if (r.type === "file") {
					for (let e of t) se(e.segments, r.path) && t.delete(e);
					if (t.size === 0) break;
				}
			}
			a.push(...t);
		}
	} catch (e) {
		if (e instanceof r && e.code === "RESOURCE_LIMIT_EXCEEDED" || e instanceof v && e.code === "RESOURCE_LIMIT_EXCEEDED") return {
			completed: !1,
			diagnostics: []
		};
		throw e;
	}
	let o = u(n, "validate-project");
	for (let { declaration: e, pattern: t } of a) {
		let { subject: n, entity: r } = ln(e.owner);
		o.add({
			code: "MOLDEA_IMPACT_PATTERN_UNMATCHED",
			path: y("/moldea/moldea.yaml"),
			pointer: e.pointer,
			subject: n,
			qualifier: t,
			entity: r,
			details: {
				pattern: t,
				owner: n
			}
		});
	}
	return {
		completed: !0,
		diagnostics: o.finalize()
	};
}, fn = (e) => JSON.stringify([
	e.code,
	e.subject,
	e.qualifier ?? null
]), pn = (e, t, n, r) => {
	let i = new Map(t.map((e, t) => [fn(e), {
		entry: e,
		index: t
	}])), a = new Set(), o = e.map((e) => {
		if (e.severity !== "warning" || !e.acceptable || !n.has(e.code)) return e;
		let t = fn(e), r = i.get(t);
		return r === void 0 ? e : (a.add(t), f({
			...e,
			accepted: !0,
			reason: r.entry.reason
		}));
	}), c = u(r, "validate-project");
	for (let [e, { entry: t, index: r }] of i) {
		if (a.has(e) || !n.has(t.code)) continue;
		let i = `/acceptedWarnings/${r}`;
		c.add({
			code: "MOLDEA_ACCEPTANCE_UNMATCHED",
			path: y("/moldea/moldea.yaml"),
			pointer: i,
			subject: y("/moldea/moldea.yaml"),
			qualifier: i,
			details: {
				code: t.code,
				subject: t.subject,
				qualifier: t.qualifier ?? null
			}
		});
	}
	return s([...o, ...c.finalize()]);
}, mn = (e, t) => {
	for (let n of t) e.merge(n);
}, K = (e, t, n, r, i, a, o) => {
	e.add({
		code: t,
		details: {
			...o === void 0 ? {} : { actualType: o.type },
			mirrorPath: r
		},
		entity: { agentId: a },
		path: n,
		pointer: i
	});
}, hn = async (e, t, n, r, i, a, o, s, c, l) => {
	let u = await e.getEntry(r, c);
	if (u === null) return K(s, "MOLDEA_MIRROR_MISSING", t, r, i, a), null;
	if (u.type === "symlink") return K(s, "MOLDEA_MIRROR_SYMLINK", t, r, i, a, u), null;
	if (u.type !== "file") return K(s, "MOLDEA_MIRROR_NOT_FILE", t, r, i, a, u), null;
	let d = await z(e, r, o.limits, l);
	return mn(s, d.diagnostics), d.asset === null ? null : d.asset.content === n.content ? {
		byteLength: d.asset.utf8ByteLength,
		canonicalDigest: n.digest,
		digest: d.asset.digest,
		path: r,
		scalarLength: d.asset.scalarLength
	} : (K(s, "MOLDEA_MIRROR_STALE", t, r, i, a), null);
}, gn = async (e, t, n, r, i) => {
	r = a(r);
	let o = u(r.limits, "validate-project"), s = [], c = i === void 0 ? void 0 : { signal: i };
	for (let a of [...n].sort((e, t) => l(e.id, t.id))) {
		let n = [];
		if (a.instruction !== null) {
			let s = a.declaration.mirrors ?? [];
			for (let [l, u] of s.entries()) {
				let s = await hn(e, t, a.instruction, u, `/agents/${m(a.id)}/mirrors/${l}`, a.id, r, o, c, i);
				s !== null && n.push(s);
			}
		}
		s.push({
			id: a.id,
			mirrors: n
		});
	}
	let d = o.finalize();
	return f({
		agentMirrors: s,
		diagnostics: d,
		valid: d.length === 0
	});
}, _n = (e, t) => {
	for (let n of t) e.merge(n);
}, vn = async (e, t, n, r) => {
	n = a(n);
	let i = u(n.limits, "validate-project"), o = null;
	if (t !== null) {
		let a = await z(e, t, n.limits, r);
		_n(i, a.diagnostics), a.asset !== null && (O(a.asset.content) ? o = a.asset : i.add({
			code: "MOLDEA_PROJECT_FILE_EMPTY",
			path: a.asset.path
		}));
	}
	let s = i.finalize();
	return f({
		diagnostics: s,
		project: o,
		valid: s.length === 0
	});
}, yn = async (e, t, n, r, i, o) => {
	r = a(r);
	let s = u(r.limits, "validate-project"), c = [], d = o ?? await vn(e, n.inventory.project, r, i);
	_n(s, d.diagnostics);
	for (let a of [...n.inventory.context].sort(l)) {
		let n = await z(e, a, r.limits, i);
		if (_n(s, n.diagnostics), n.asset !== null) {
			if (!O(n.asset.content)) {
				s.add({
					code: "MOLDEA_CONTEXT_FILE_EMPTY",
					path: a
				});
				continue;
			}
			c.push({
				asset: n.asset,
				relationships: t?.context?.[a] ?? null
			});
		}
	}
	let p = s.finalize();
	return f({
		context: c,
		diagnostics: p,
		project: d.project,
		valid: p.length === 0
	});
}, bn = (e, t) => [...e].sort((e, t) => l(e.id, t.id) || l(e.path, t.path)).map((e) => ({
	decision: e,
	relationships: t.value.decisions?.[e.path] ?? null
})), xn = (e, t) => {
	let n = new Map(t.map((e) => [e.id, e.mirrors])), r = [];
	if (n.size !== e.length) return null;
	for (let t of [...e].sort((e, t) => l(e.id, t.id))) {
		let e = n.get(t.id);
		if (t.description === null || t.instruction === null || e === void 0) return null;
		r.push({
			context: [...t.declaration.context ?? []].sort(l),
			decisions: [...t.declaration.decisions ?? []].sort(l),
			declaration: t.declaration,
			description: t.description,
			id: t.id,
			instruction: t.instruction,
			mirrors: [...e].sort((e, t) => l(e.path, t.path))
		});
	}
	return r;
}, Sn = (e) => {
	let t = xn(e.agents, e.agentMirrors);
	return t === null ? null : f({
		agents: t,
		context: [...e.context].sort((e, t) => l(e.asset.path, t.asset.path)),
		decisions: bn(e.decisions, e.manifest),
		formatVersion: 1,
		manifest: e.manifest,
		project: e.project
	});
}, Cn = (e) => !/\.d\.(?:ts|tsx|mts|cts)$/.test(e) && /\.(?:ts|tsx|mts|cts|js|mjs|jsx)$/.test(e), wn = async (e, t, n, r) => {
	if (!Cn(t)) return {
		kind: "not-checked",
		reason: "unsupported-file-type"
	};
	let i = Le(e), a = 65536 + n * 536, o = Math.max(1, n + Math.min(65536, n));
	if (n > r || !i.tryReserve(a + o)) return {
		kind: "not-checked",
		reason: "resource-limit"
	};
	i.release(o);
	try {
		let e = await i.readSourceFile(t);
		try {
			if (e.bytes.byteLength !== n) throw new v({
				code: "INVALID_SOURCE_DATA",
				operation: "read-file-page",
				path: t,
				retryable: !1
			});
			let { inventoryExports: r } = await import("./chunk-b2b5d371.mjs"), a = r(t, e.bytes);
			if (a.kind === "parsed") {
				let e = 64;
				for (let t of a.ranges.keys()) e += 128 + t.length * 2;
				i.reserve(e);
			}
			return a;
		} finally {
			e.release();
		}
	} finally {
		i.release(a);
	}
}, q = (e, t) => `${e}/${m(t)}`, Tn = (e, t, n, r, i) => {
	for (let [a, o] of (t ?? []).entries()) e.push({
		entity: r,
		kind: "reference",
		path: o.path,
		pointer: q(n, String(a)),
		...i === void 0 ? {} : { relationship: i },
		...o.symbol === void 0 ? {} : { symbol: o.symbol }
	});
}, En = (e, t, n, r) => {
	for (let [i, a] of (t ?? []).entries()) a.includes("*") || e.push({
		entity: r,
		kind: "impact",
		path: y(a),
		pointer: q(n, String(i))
	});
}, Dn = (e, t, n, r) => {
	Tn(e, t.bindings, q(n, "bindings"), r, n.startsWith("/context/") ? "context-binding" : "decision-binding"), En(e, t.affectedBy, q(n, "affectedBy"), r);
}, On = (e, t, n, r, i, a, o = []) => {
	let s = q(a, r), c = {
		agentId: i,
		capabilityId: r,
		capabilityKind: n
	};
	e.push({
		entity: c,
		kind: `${n}-implementation`,
		relationship: `${n}-implementation`,
		...t.implementation.symbol === void 0 ? {} : { symbol: t.implementation.symbol },
		path: t.implementation.path,
		pointer: q(s, "implementation")
	});
	for (let [r, i] of [["registration", t.registration], ...o]) i !== void 0 && e.push({
		entity: c,
		kind: "reference",
		path: i.path,
		pointer: q(s, r),
		relationship: `${n}-${r === "inputSchema" ? "input-schema" : r === "outputSchema" ? "output-schema" : "registration"}`,
		...i.symbol === void 0 ? {} : { symbol: i.symbol }
	});
	En(e, t.affectedBy, q(s, "affectedBy"), c);
}, kn = (e, t, n) => {
	let r = `/agents/${m(t)}`, i = { agentId: t }, a = q(r, "bindings"), o = n.bindings;
	for (let t of [
		"runtimeAgent",
		"inputSchema",
		"outputSchema",
		"instructionLoader"
	]) {
		let n = o?.[t];
		n !== void 0 && e.push({
			entity: i,
			kind: "reference",
			path: n.path,
			pointer: q(a, t),
			relationship: {
				runtimeAgent: "runtime-agent",
				inputSchema: "agent-input-schema",
				outputSchema: "agent-output-schema",
				instructionLoader: "instruction-loader"
			}[t],
			...n.symbol === void 0 ? {} : { symbol: n.symbol }
		});
	}
	En(e, n.affectedBy, q(r, "affectedBy"), i);
	let s = q(r, "tools");
	for (let r of Object.keys(n.tools ?? {}).sort(l)) {
		let i = n.tools?.[r];
		i !== void 0 && On(e, i, "tool", r, t, s, [["inputSchema", i.inputSchema], ["outputSchema", i.outputSchema]]);
	}
	let c = q(r, "skills");
	for (let r of Object.keys(n.skills ?? {}).sort(l)) {
		let i = n.skills?.[r];
		i !== void 0 && On(e, i, "skill", r, t, c);
	}
}, An = (e) => {
	let t = [];
	for (let n of ["context", "decisions"]) {
		let r = e[n];
		for (let e of Object.keys(r ?? {}).sort(l)) {
			let i = r?.[e];
			if (i === void 0) continue;
			let a = q(`/${n}`, e), o = n === "decisions" ? E(y(e)) : null;
			Dn(t, i, a, o === null ? { contextPath: y(e) } : { decisionId: o });
		}
	}
	for (let n of Object.keys(e.agents ?? {}).sort(l)) {
		let r = e.agents?.[n];
		r !== void 0 && kn(t, n, r);
	}
	return t.sort((e, t) => l(e.pointer, t.pointer));
}, jn = (e, t) => {
	let n = e;
	for (; n.length > 0;) {
		if (t.has(n)) return !0;
		let e = n.lastIndexOf("/");
		if (e <= 0) return !1;
		n = n.slice(0, e);
	}
	return !1;
}, Mn = (e, t) => {
	let n = { [e.kind === "impact" ? "impactPath" : "referencedPath"]: e.path };
	return t !== null && (n.actualType = t.type), (e.kind === "tool-implementation" || e.kind === "skill-implementation") && (n.reason = t === null ? "missing" : t.type === "symlink" ? "symlink" : "not-file"), n;
}, Nn = (e, t) => t?.type === "file" ? null : e.kind === "tool-implementation" ? "MOLDEA_TOOL_IMPLEMENTATION_MISSING" : e.kind === "skill-implementation" ? "MOLDEA_SKILL_IMPLEMENTATION_MISSING" : e.kind === "impact" ? t === null ? "MOLDEA_IMPACT_PATH_MISSING" : "MOLDEA_IMPACT_PATH_NOT_FILE" : t === null ? "MOLDEA_REFERENCE_MISSING" : t.type === "symlink" ? "MOLDEA_REFERENCE_SYMLINK" : "MOLDEA_REFERENCE_NOT_FILE", Pn = (e, t, n, r) => {
	let i = Nn(e, t);
	i !== null && r.add({
		code: i,
		details: Mn(e, t),
		entity: e.entity,
		path: n,
		pointer: e.pointer
	});
}, Fn = async (e, t, n, i, a, o, s = []) => {
	let c = u(a, "validate-project"), l = new Set(i.diagnostics.flatMap((e) => e.path === null ? [] : [e.path])), d = new Map(), f = new Map(), p = o === void 0 ? void 0 : { signal: o };
	for (let i of An(n)) {
		if (jn(i.path, l)) continue;
		let n = f.get(i.path);
		n === void 0 && (n = e.getEntry(i.path, p), f.set(i.path, n));
		let o = await n;
		if (Pn(i, o, t, c), o?.type !== "file" || i.relationship === void 0) continue;
		if (o.byteLength === null) throw TypeError("A repository file entry must declare its byte length.");
		if (s.length >= a.maxCoverage) throw new r({
			code: "RESOURCE_LIMIT_EXCEEDED",
			operation: "validate-project",
			limit: "maxCoverage",
			limitMaximum: a.maxCoverage,
			observedUsage: s.length + 1,
			nextAction: "reduce-input-or-increase-limit"
		});
		let u = {
			entity: i.entity ?? {},
			relationship: i.relationship,
			path: i.path,
			symbol: i.symbol ?? null,
			fileCheck: "passed"
		}, m;
		if (i.symbol === void 0) m = {
			...u,
			exportCheck: "not-checked",
			exportNotCheckedReason: "no-symbol"
		};
		else {
			let n = d.get(i.path);
			if (n === void 0 && (n = await wn(e, i.path, o.byteLength, a.maxFileBytes), d.set(i.path, n)), n.kind === "not-checked") m = {
				...u,
				exportCheck: "not-checked",
				exportNotCheckedReason: n.reason
			};
			else if (!n.complete) m = {
				...u,
				exportCheck: "not-checked",
				exportNotCheckedReason: "unresolved-exports"
			};
			else {
				let e = n.ranges.get(i.symbol);
				e === void 0 ? (m = {
					...u,
					exportCheck: "failed"
				}, c.add({
					code: "MOLDEA_REFERENCE_EXPORT_MISSING",
					entity: i.entity,
					path: t,
					pointer: i.pointer,
					details: {
						referencedPath: i.path,
						symbol: i.symbol,
						relationship: i.relationship
					}
				})) : m = {
					...u,
					exportCheck: "passed",
					exportLineRange: e
				};
			}
		}
		Re(e, 512 + JSON.stringify(m).length * 2), s.push(m);
	}
	return c.finalize();
}, In = y("/moldea"), J = y("/moldea/moldea.yaml"), Ln = y("/moldea/project.md"), Y = (e, t) => {
	for (let n of t) e.merge(n);
}, Rn = async (e, t) => {
	t = a(t);
	let { session: n, signal: r } = e, i = [], s = u(t.limits, "validate-project"), c = r === void 0 ? void 0 : { signal: r }, l = new Map(), p = Le(n.reader), m = 0, h = (e, t) => {
		let n = d(t);
		p.reserve(n), m += n, l.set(e, t);
	};
	try {
		let e = await n.reader.getEntry(In, c), a = null, u = null, d = null, p = null;
		if (e?.type === "directory") {
			if (a = await n.reader.getEntry(J, c), a?.type === "file") {
				let e = await n.reader.readCompleteFile(J, c), r = await ae({
					content: e,
					path: J
				}, t, "validate-project");
				r.manifest !== null && r.yamlRoot !== null && h(J, r.yamlRoot), p = r.formatVersion, Y(s, r.diagnostics), r.asset !== null && r.manifest !== null && (d = {
					asset: r.asset,
					value: r.manifest
				});
			}
			u = await n.reader.getEntry(Ln, c);
		}
		let m = await vn(n.reader, u?.type === "file" ? Ln : null, t, r);
		Y(s, m.diagnostics);
		let g = await Ct(n.reader, t.limits, r, {
			manifest: a,
			moldeaRoot: e,
			project: u
		});
		Y(s, g.diagnostics), n.throwIfAborted();
		let _ = await yn(n.reader, d?.value ?? null, g, t, r, m);
		Y(s, _.diagnostics);
		let v = await Lt(n.reader, g.inventory.decisions, t, r, h);
		Y(s, v.diagnostics);
		let y = [], b = [];
		if (d !== null) {
			let e = d.asset.path, a = await rt(n.reader, d.value, g, t, r);
			y = a.agents, Y(s, a.diagnostics), Y(s, Vt(e, d.value, g, v.decisions, t.limits)), Y(s, await Fn(n.reader, e, d.value, g, t.limits, r, i));
			let o = await gn(n.reader, e, y, t, r);
			b = o.agentMirrors, Y(s, o.diagnostics);
		}
		n.throwIfAborted(), Y(s, await cn(n.reader, n.instructions, t.limits, r));
		let x = d === null ? {
			completed: !1,
			diagnostics: []
		} : await dn(n.reader, d.value, t.limits, r);
		n.throwIfAborted(), Y(s, x.diagnostics);
		let S = o(pn(s.finalize(), d?.value.acceptedWarnings ?? [], new Set([
			"MOLDEA_INTEGRATION_BLOCK_MISSING",
			"MOLDEA_INTEGRATION_SKILL_MISSING",
			"MOLDEA_INTEGRATION_BLOCK_STALE",
			"MOLDEA_INTEGRATION_LINK_UNRESOLVED",
			"MOLDEA_INTEGRATION_CLAUDE_IMPORT_MISSING",
			...x.completed ? ["MOLDEA_IMPACT_PATTERN_UNMATCHED"] : []
		]), t.limits), l), C = !S.some((e) => e.severity === "error") && d !== null && _.project !== null ? Sn({
			agentMirrors: b,
			agents: y,
			context: _.context,
			decisions: v.decisions,
			manifest: d,
			project: _.project
		}) : null;
		return f({
			diagnostics: S,
			coverage: i,
			formatVersion: p,
			project: C
		});
	} finally {
		l.clear(), p.release(m);
	}
}, zn = () => {
	throw new r({
		code: "INVALID_ARGUMENT",
		operation: "validate-project"
	});
}, Bn = (e) => i(e, !0) && i(e.snapshot, !0) && typeof e.snapshot.id == "string" && typeof e.snapshot.sourceKind == "string" && typeof e.compare == "function" && typeof e.getEntry == "function" && typeof e.listEntriesPage == "function" && typeof e.readFilePage == "function" && typeof e.readLinkText == "function", Vn = (e) => i(e, !0) && typeof e.aborted == "boolean" && typeof e.addEventListener == "function" && typeof e.removeEventListener == "function", Hn = (e) => {
	try {
		if (!i(e, !0)) return zn();
		let t = e.repository, n = e.instructions, r = e.signal;
		return Reflect.ownKeys(e).some((e) => e !== "repository" && e !== "instructions" && e !== "signal") || !Bn(t) || n !== void 0 && !Bn(n) || r !== void 0 && !Vn(r) ? zn() : {
			...n === void 0 ? {} : { instructions: n },
			repository: t,
			...r === void 0 ? {} : { signal: r }
		};
	} catch (e) {
		if (e instanceof r) throw e;
		return zn();
	}
}, Un = async (e, t) => {
	let n = Hn(e), r = a(t), i = Je(n.repository, r.limits, n.signal, n.instructions), o = await Rn({
		session: i,
		...n.signal === void 0 ? {} : { signal: n.signal }
	}, r);
	i.throwIfAborted();
	let s = p(o.diagnostics);
	return f({
		project: o.project,
		resourceUsage: i.getResourceUsage(),
		result: {
			diagnostics: o.diagnostics,
			...s,
			coverage: o.coverage,
			coverageCounts: Fe(o.coverage),
			formatVersion: o.formatVersion,
			source: n.repository.snapshot,
			summary: o.project === null ? null : Pe(o.project),
			valid: s.errorCount === 0
		}
	});
}, Wn = async (e, t) => (await Un(e, t)).result, Gn = "core7", Kn = 512, qn = 64, Jn = 2, Yn = 8, X = new TextEncoder(), Z = () => {
	throw new r({
		code: "INVALID_ARGUMENT",
		operation: "create-project-inspection"
	});
}, Xn = (e, t) => {
	throw new r({
		code: "RESOURCE_LIMIT_EXCEEDED",
		limit: "maxRetainedBytes",
		limitMaximum: e,
		nextAction: "reduce-input-or-increase-limit",
		observedUsage: t,
		operation: "create-project-inspection"
	});
}, Q = (e) => {
	if (typeof e != "object" || !e) {
		let t = JSON.stringify(e);
		return t === void 0 ? "null" : t;
	}
	return Array.isArray(e) ? `[${e.map((e) => Q(e)).join(",")}]` : `{${Object.entries(e).filter(([, e]) => e !== void 0).sort(([e], [t]) => e < t ? -1 : +(e > t)).map(([e, t]) => `${JSON.stringify(e)}:${Q(t)}`).join(",")}}`;
}, $ = (e) => x((function* () {
	for (let t of e) yield X.encode(t);
})()), Zn = (e) => e.kind === "agent" ? ["3", e.agent.agentId].join("\0") : e.kind === "metadata" ? [
	"0",
	e.metadata.path,
	e.metadata.kind,
	e.metadata.agentId ?? "",
	e.metadata.decisionId ?? "",
	e.metadata.digest
].join(":") : e.kind === "diagnostic" ? [
	"1",
	e.diagnostic.source,
	e.diagnostic.code,
	e.diagnostic.path ?? "",
	$([Q(e.diagnostic)])
].join(":") : [
	"2",
	e.coverage.path,
	e.coverage.relationship,
	e.coverage.entity.agentId ?? "",
	$([Q(e.coverage)])
].join(":"), Qn = (e) => {
	let t = Array.from(e, (e) => ({
		item: e,
		key: Zn(e)
	})).sort((e, t) => e.key < t.key ? -1 : +(e.key > t.key)), n = null, r = 0;
	for (let e of t) {
		let t = e.key;
		r = t === n ? r + 1 : 0, n = t, e.key = `${t}:${String(r).padStart(10, "0")}`;
	}
	return t;
}, $n = (e, t, n) => $([
	Gn,
	e,
	t,
	n
]), er = (e, t, n) => [
	Gn,
	t,
	encodeURIComponent(n),
	e,
	$n(e, n, t)
].join(":"), tr = (e, t, n) => {
	if (e === void 0) return null;
	let r = /^core7:(all|diagnostics|coverage|metadata):([^:]+):(sha256:[0-9a-f]{64}):(sha256:[0-9a-f]{64})$/u.exec(e);
	if (r === null || r[1] !== n || r[3] !== t) return Z();
	let i;
	try {
		i = decodeURIComponent(r[2]);
	} catch {
		return Z();
	}
	return i.length === 0 || r[4] !== $n(t, i, n) ? Z() : i;
}, nr = (e) => f({
	all: e,
	diagnostics: e.filter(({ item: e }) => e.kind === "diagnostic"),
	coverage: e.filter(({ item: e }) => e.kind === "coverage"),
	metadata: e.filter(({ item: e }) => e.kind === "metadata" || e.kind === "agent")
}), rr = (e, t, n, r) => {
	let i = n + e + t;
	return !Number.isSafeInteger(t) || t < 0 || !Number.isSafeInteger(i) || i > r ? Xn(r, Number.isSafeInteger(i) ? i : 2 ** 53 - 1) : e + t;
}, ir = function* (e) {
	if (e.project !== null) for (let t of Ne(e.project)) yield {
		kind: "metadata",
		metadata: t
	};
	for (let t of e.result.diagnostics) yield {
		diagnostic: t,
		kind: "diagnostic"
	};
	for (let t of e.result.coverage) yield {
		coverage: t,
		kind: "coverage"
	};
	if (e.project !== null) for (let t of Me(e.project)) yield {
		agent: t,
		kind: "agent"
	};
}, ar = (e, t, n) => {
	let r = e.resourceUsage.retainedBytes, i = rr(0, Kn, r, n), a = 0;
	for (let t of ir(e)) {
		let e = `${Zn(t)}:0000000000`, o = X.encode(e).byteLength + X.encode(Q(t)).byteLength;
		i = rr(i, qn + o * Jn + Yn, r, n), t.kind === "metadata" && (a += 1);
	}
	let o = {
		agents: t.agents,
		context: t.context,
		decisions: t.decisions,
		diagnostics: t.diagnostics,
		errors: t.errors,
		coverage: t.coverage,
		metadata: a,
		mirrors: t.mirrors,
		warnings: t.warnings,
		acceptedWarnings: t.acceptedWarnings
	};
	return i = rr(i, X.encode(Q({
		counts: o,
		formatVersion: e.result.formatVersion,
		inspectionDigest: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
		source: e.result.source,
		summary: e.result.summary,
		valid: e.result.valid
	})).byteLength * Jn, r, n), {
		counts: o,
		preparedBytes: i
	};
}, or = (e, t, n, r, i, a) => $((function* () {
	yield "core7-prepared-inspection", yield Q({
		counts: e,
		coverageCounts: t,
		formatVersion: n,
		summary: i,
		valid: a
	});
	for (let { key: e } of r) yield e;
})()), sr = (e, t) => {
	if (t === null) return 0;
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + Math.floor((r - n) / 2), a = e[i];
		if (a === void 0) return Z();
		if (a.key === t) return i + 1;
		a.key < t ? n = i + 1 : r = i - 1;
	}
	return Z();
}, cr = (e) => {
	let { counts: t, coverageCounts: n, formatVersion: r, items: i, maxEntries: a, preparedBytes: o, resourceUsage: s, source: c, summary: l, valid: u } = e, d = nr(i), p = or(t, n, r, i, l, u), m = f({
		canonicalBytes: s.canonicalBytes,
		peakRetainedBytes: Math.max(s.peakRetainedBytes, s.retainedBytes + o),
		preparedBytes: o,
		retainedBytes: o,
		totalBytesRead: s.totalBytesRead
	});
	return f({
		counts: t,
		coverageCounts: n,
		formatVersion: r,
		inspectionDigest: p,
		readPage: (e) => {
			if (typeof e != "object" || !e || Reflect.ownKeys(e).some((e) => e !== "cursor" && e !== "maxItems" && e !== "view") || !Number.isSafeInteger(e.maxItems) || e.maxItems < 1 || e.maxItems > a || e.cursor !== void 0 && typeof e.cursor != "string" || e.view !== "all" && e.view !== "diagnostics" && e.view !== "coverage" && e.view !== "metadata") return Z();
			let i = d[e.view], o = sr(i, tr(e.cursor, p, e.view)), s = i.slice(o, o + e.maxItems).map(({ item: t, key: n }, r) => ({
				item: t,
				nextCursor: o + r + 1 >= i.length ? null : er(p, e.view, n)
			})), m = s.at(-1)?.nextCursor ?? null;
			return f({
				counts: t,
				coverageCounts: n,
				formatVersion: r,
				inspectionDigest: p,
				page: {
					isComplete: m === null,
					nextCursor: m,
					records: s,
					totalItems: i.length
				},
				source: c,
				summary: l,
				valid: u,
				view: e.view
			});
		},
		resourceUsage: m,
		source: c,
		summary: l,
		valid: u
	});
}, lr = async (e, t) => {
	let n = await Un(e, t), r = ar(n, {
		agents: n.result.summary?.counts.agents ?? 0,
		context: n.result.summary?.counts.context ?? 0,
		decisions: n.result.summary?.counts.decisions ?? 0,
		diagnostics: n.result.diagnostics.length,
		errors: n.result.errorCount,
		coverage: n.result.coverage.length,
		mirrors: n.result.summary?.counts.mirrors ?? 0,
		warnings: n.result.warningCount,
		acceptedWarnings: n.result.acceptedWarningCount
	}, t.limits.maxRetainedBytes), i = f(r.counts), a = f(Qn(ir(n)));
	return cr({
		counts: i,
		coverageCounts: n.result.coverageCounts,
		formatVersion: n.result.formatVersion,
		items: a,
		maxEntries: t.limits.maxEntries,
		preparedBytes: r.preparedBytes,
		resourceUsage: n.resourceUsage,
		source: n.result.source,
		summary: n.result.summary,
		valid: n.result.valid
	});
}, ur = fe({ createCore: () => dr }), dr = (e) => {
	let t = h(e);
	return f({
		calculateContentDigest: (e) => {
			let n = a(t);
			return oe(e, n.limits);
		},
		createProjectInspection: (e) => lr(e, a(t)),
		validateProject: (e) => Wn(e, a(t)),
		matchManifestScope: (e) => te(e, a(t)),
		normalizeText: (e) => {
			let n = a(t);
			return T(e, n.limits, "normalize-text");
		},
		parseDecision: (e) => je(e, a(t)),
		parseManifest: (e) => re(e, a(t)),
		readCanonicalContentPage: (e) => ve(e, a(t))
	});
};
//#endregion
export { Wt as i, dr as n, Cn as r, ur as t };
