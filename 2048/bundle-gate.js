/**
 * bundle-gate — classic ES5, before Vite module detect.
 * One URL: force legacy on weak UA / Galaxy J* / ?bundle=legacy
 * window.__BUNDLE__ = { path, reason, force }
 */
(function () {
	var ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
	var qs = "";
	try {
		qs = (typeof location !== "undefined" && location.search) || "";
	} catch (e) {
		qs = "";
	}

	function qsVal(name) {
		try {
			var m = new RegExp("[?&]" + name + "=([^&]*)").exec(qs);
			return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
		} catch (e2) {
			return "";
		}
	}

	var force = qsVal("bundle");
	var android = ua.match(/Android\s+(\d+)/i);
	var androidMaj = android ? parseInt(android[1], 10) : 0;
	var chrome = ua.match(/Chrom(?:e|ium)\/(\d+)/i);
	var chromeMaj = chrome ? parseInt(chrome[1], 10) : 0;

	var weakUa =
		(androidMaj > 0 && androidMaj <= 12) ||
		/SM-J[0-9]|Galaxy J|Android.*Build\/(LMY|MMB|NRD|OPR)/i.test(ua) ||
		(chromeMaj > 0 && chromeMaj < 61) ||
		!window.Promise ||
		!window.Symbol ||
		typeof Object.assign !== "function";

	var useLegacy = force === "legacy" || (force !== "modern" && weakUa);

	var reason =
		force === "legacy"
			? "query"
			: force === "modern"
				? "query-modern"
				: weakUa
					? "ua-weak"
					: "modern-default";

	var path = useLegacy ? "legacy" : "modern";
	try {
		window.__BUNDLE__ = {
			path: path,
			reason: reason,
			force: force || null,
			ua: ua.slice(0, 120),
		};
	} catch (e3) {}

	var perfHint = null;
	if (/SM-J[0-9]|Galaxy J/i.test(ua) || /Android\s[4-7]\./i.test(ua)) {
		perfHint = "potato";
	} else if (weakUa && /Android\s[89]\./i.test(ua)) {
		perfHint = "low";
	}
	try {
		window.__TC_PERF_HINT__ = perfHint;
	} catch (eHint) {}

	if (!useLegacy) return;

	try {
		Object.defineProperty(window, "__vite_is_modern_browser", {
			configurable: true,
			enumerable: true,
			get: function () {
				return false;
			},
			set: function () {},
		});
	} catch (e4) {
		try {
			window.__vite_is_modern_browser = false;
		} catch (e5) {}
	}

	function stripModern() {
		if (typeof document === "undefined") return;
		var nodes = document.querySelectorAll(
			'script[type="module"], link[rel="modulepreload"]'
		);
		for (var i = 0; i < nodes.length; i++) {
			var n = nodes[i];
			if (n && n.parentNode) n.parentNode.removeChild(n);
		}
	}

	function showTip(msg) {
		try {
			var tip = document.createElement("div");
			tip.setAttribute(
				"style",
				"position:fixed;left:8px;right:8px;bottom:12px;z-index:99999;" +
					"padding:10px 12px;border-radius:8px;background:rgba(120,0,0,0.85);" +
					"color:#fff;font:13px/1.35 sans-serif;text-align:center"
			);
			tip.textContent = msg;
			document.body.appendChild(tip);
		} catch (e7) {}
	}

	function loadLegacy() {
		if (typeof document === "undefined") return;
		var poly = null;
		var entry = null;
		var all = document.getElementsByTagName("script");
		for (var i = 0; i < all.length; i++) {
			var src = all[i].getAttribute("src") || "";
			if (/polyfills-legacy/i.test(src)) poly = src;
			if (/legacy.*\.(js)$/i.test(src) && !/polyfills-legacy/i.test(src)) {
				entry = src;
			}
			if (/index-legacy|main-legacy/i.test(src)) entry = src;
		}

		stripModern();

		function append(src, onload) {
			if (!src) return;
			var s = document.createElement("script");
			s.src = src;
			s.async = false;
			if (onload) s.onload = onload;
			s.onerror = function () {
				showTip("Khong tai legacy: " + src);
			};
			document.head.appendChild(s);
		}

		if (poly) {
			append(poly, function () {
				if (entry && window.System && typeof window.System.import === "function") {
					var name = entry;
					try {
						if (name.indexOf("./") === 0) name = name.slice(2);
						window.System.import(name);
					} catch (e6) {
						append(entry);
					}
				} else if (entry) {
					append(entry);
				}
			});
		} else if (entry) {
			append(entry);
		}
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", loadLegacy);
	} else {
		setTimeout(loadLegacy, 0);
	}

	setTimeout(function () {
		var host = document.getElementById("game");
		if (host && host.querySelector("canvas")) return;
		var tip = document.getElementById("boot-j2-tip");
		if (tip) return;
		tip = document.createElement("div");
		tip.id = "boot-j2-tip";
		tip.setAttribute(
			"style",
			"position:fixed;left:8px;right:8px;bottom:12px;z-index:99999;" +
				"padding:10px 12px;border-radius:8px;background:rgba(0,0,0,0.75);" +
				"color:#fff;font:13px/1.35 sans-serif;text-align:center"
		);
		tip.textContent =
			"Chua vao game (bundle=" +
			path +
			"). Dung preview LAN dual :5180 — thu ?bundle=legacy. Khong dung :5173.";
		try {
			document.body.appendChild(tip);
		} catch (e8) {}
	}, 14000);
})();
