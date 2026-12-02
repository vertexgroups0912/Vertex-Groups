// Vertex Groups Corporate Website — Complete Application & Router
(() => {
  const D = window.VERTEX_DATA;
  const I = window.VERTEX_ICONS;
  const IS_FILE = window.location.protocol === "file:";
  const ROOT_URL = new URL(window.__VG_BASE__ || "./", window.location.href).href;
  const ROOT_PATH = new URL(ROOT_URL).pathname.replace(/\/+$/, "");

  function assetUrl(p) {
    if (!p) return "";
    if (/^(https?:|data:|blob:|file:|\/)/i.test(p)) return p;
    return new URL(p, ROOT_URL).href;
  }

  Object.keys(D.images || {}).forEach((k) => { D.images[k] = assetUrl(D.images[k]); });
  (D.brochures || []).forEach((b) => { b.url = assetUrl(b.url); });
  (D.divisions || []).forEach((d) => { d.image = assetUrl(d.image); });
  (D.fabServices || []).forEach((s) => { s.image = assetUrl(s.image); });
  (D.infraGallery || []).forEach((g) => { g.image = assetUrl(g.image); });
  (D.products || []).forEach((p) => {
    p.image = assetUrl(p.image);
    if (Array.isArray(p.gallery)) p.gallery = p.gallery.map(assetUrl);
  });
  (D.projects || []).forEach((p) => {
    if (Array.isArray(p.images)) p.images = p.images.map(assetUrl);
  });

  const STORAGE_KEYS = {
    products: "vg_products_v1",
    projects: "vg_projects_v1",
    settings: "vg_settings_v1",
    enquiries: "vg_enquiries_v1",
    adminUser: "vg_admin_user_v1"
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function normalizeProductAssets(list) {
    return list.map((p) => ({
      ...p,
      image: assetUrl(p.image),
      gallery: Array.isArray(p.gallery) ? p.gallery.map(assetUrl) : p.gallery
    }));
  }

  function normalizeProjectAssets(list) {
    return list.map((p) => ({
      ...p,
      images: Array.isArray(p.images) ? p.images.map(assetUrl) : p.images
    }));
  }

  function getProducts() {
    const saved = safeJsonParse(localStorage.getItem(STORAGE_KEYS.products), null);
    return Array.isArray(saved) && saved.length ? normalizeProductAssets(saved) : D.products;
  }

  function saveProducts(list) {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(list));
  }

  function getProjects() {
    const saved = safeJsonParse(localStorage.getItem(STORAGE_KEYS.projects), null);
    return Array.isArray(saved) && saved.length ? normalizeProjectAssets(saved) : D.projects;
  }

  function saveProjects(list) {
    localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(list));
  }

  function getSettings() {
    const saved = safeJsonParse(localStorage.getItem(STORAGE_KEYS.settings), null);
    return saved && typeof saved === "object" ? { ...D.defaultSettings, ...saved } : { ...D.defaultSettings };
  }

  function saveSettings(obj) {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(obj));
  }

  function getEnquiries() {
    const saved = safeJsonParse(localStorage.getItem(STORAGE_KEYS.enquiries), []);
    return Array.isArray(saved) ? saved : [];
  }

  function saveEnquiries(list) {
    localStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify(list));
  }

  function getAdminUser() {
    return safeJsonParse(localStorage.getItem(STORAGE_KEYS.adminUser), null);
  }

  function setAdminUser(user) {
    if (user) localStorage.setItem(STORAGE_KEYS.adminUser, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.adminUser);
  }

  function showToast(msg, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = `vertex-toast vertex-toast-${type}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  // Lightbox controller
  const lightbox = {
    images: [],
    index: null,
    open(images, index = 0) {
      this.images = (images || []).filter(Boolean);
      this.index = this.images.length ? index : null;
      this.render();
    },
    close() {
      this.index = null;
      this.render();
    },
    prev() {
      if (!this.images.length || this.index == null) return;
      this.index = (this.index - 1 + this.images.length) % this.images.length;
      this.render();
    },
    next() {
      if (!this.images.length || this.index == null) return;
      this.index = (this.index + 1) % this.images.length;
      this.render();
    },
    render() {
      const root = document.getElementById("lightbox-root");
      if (!root) return;
      if (this.index == null || !this.images.length) {
        root.innerHTML = "";
        return;
      }
      const item = this.images[this.index];
      const url = typeof item === "string" ? item : item.url;
      const alt = typeof item === "string" ? "Enlarged image" : (item.alt || item.caption || "Enlarged image");
      root.innerHTML = `
        <div class="fixed inset-0 z-[100] bg-obsidian/95 backdrop-blur-sm flex items-center justify-center p-4 lightbox-overlay-anim" data-testid="lightbox-overlay" id="lb-overlay">
          <button type="button" id="lb-close" class="absolute top-4 right-4 text-silver hover:text-white p-2 border border-white/20 hover:border-white/50 transition-colors" data-testid="lightbox-close-btn" aria-label="Close">
            ${I.svg("x", 22)}
          </button>
          ${this.images.length > 1 ? `
            <button type="button" id="lb-prev" class="absolute left-4 top-1/2 -translate-y-1/2 text-silver hover:text-white p-2 border border-white/20 hover:border-white/50 transition-colors" data-testid="lightbox-prev-btn" aria-label="Previous">
              ${I.svg("chevron-left", 24)}
            </button>
          ` : ""}
          <img src="${esc(url)}" alt="${esc(alt)}" class="max-h-[86vh] max-w-[92vw] object-contain border border-white/15 lightbox-img-anim" data-testid="lightbox-image" id="lb-img" />
          ${this.images.length > 1 ? `
            <button type="button" id="lb-next" class="absolute right-4 top-1/2 -translate-y-1/2 text-silver hover:text-white p-2 border border-white/20 hover:border-white/50 transition-colors" data-testid="lightbox-next-btn" aria-label="Next">
              ${I.svg("chevron-right", 24)}
            </button>
          ` : ""}
          <div class="absolute bottom-5 left-1/2 -translate-x-1/2 font-mono text-xs text-silver tracking-widest" data-testid="lightbox-counter">
            ${this.index + 1} / ${this.images.length}
          </div>
        </div>
      `;
      document.getElementById("lb-overlay")?.addEventListener("click", (e) => {
        if (e.target.id === "lb-overlay") this.close();
      });
      document.getElementById("lb-close")?.addEventListener("click", () => this.close());
      document.getElementById("lb-prev")?.addEventListener("click", (e) => { e.stopPropagation(); this.prev(); });
      document.getElementById("lb-next")?.addEventListener("click", (e) => { e.stopPropagation(); this.next(); });
    }
  };

  window.addEventListener("keydown", (e) => {
    if (lightbox.index == null) return;
    if (e.key === "Escape") lightbox.close();
    if (e.key === "ArrowLeft") lightbox.prev();
    if (e.key === "ArrowRight") lightbox.next();
  });

  const SITE_ORIGIN = (D.canonicalOrigin || "https://www.vertexgroups.co.in").replace(/\/+$/, "");

  function productRoute(pOrSlug) {
    const prod = typeof pOrSlug === "string"
      ? (D.products || []).find((x) => x.slug === pOrSlug)
      : pOrSlug;
    if (prod && prod.division === "fabrication") {
      return `/services/${prod.slug}`;
    }
    const slug = typeof pOrSlug === "string" ? pOrSlug : (prod ? prod.slug : "");
    return `/products/${slug}`;
  }

  function routeHref(to) {
    const raw = String(to || "/");
    const clean = raw.startsWith("#") ? raw.slice(1) : raw;
    const withSlash = clean.startsWith("/") ? clean : "/" + clean;
    if (IS_FILE || withSlash.startsWith("/admin")) {
      return "#" + withSlash;
    }
    const [pathPart, queryPart = ""] = withSlash.split("?");
    const norm = pathPart === "/" ? "" : pathPart.replace(/^\/+/, "").replace(/\/+$/, "") + "/";
    const resolved = new URL(norm + (queryPart ? "?" + queryPart : ""), ROOT_URL);
    return resolved.pathname + resolved.search;
  }

  function canonicalUrl(path = "/") {
    const clean = String(path || "/").startsWith("/") ? String(path || "/") : "/" + String(path || "/");
    const noQuery = clean.split("?")[0];
    const norm = noQuery === "/" ? "/" : "/" + noQuery.replace(/^\/+/, "").replace(/\/+$/, "") + "/";
    return SITE_ORIGIN + norm;
  }

  function cleanSeoDesc(text, maxLen = 158) {
    const s = String(text || "").replace(/\s+/g, " ").trim();
    if (s.length <= maxLen) return s;
    const cut = s.slice(0, maxLen + 1);
    const periodIdx = cut.lastIndexOf(". ");
    if (periodIdx >= 95) return cut.slice(0, periodIdx + 1).trim();
    const spaceIdx = cut.lastIndexOf(" ", maxLen);
    return (spaceIdx > 60 ? cut.slice(0, spaceIdx) : s.slice(0, maxLen)).replace(/[,:;—–-]+$/, "").trim() + ".";
  }

  function buildSeoTitle(name, category) {
    const cleanName = String(name || "").trim();
    const full = `${cleanName} | Vertex Groups`;
    if (full.length <= 64) {
      const withCat = `${cleanName} — ${category} | Vertex Groups`;
      return withCat.length <= 64 ? withCat : full;
    }
    const shortFull = `${cleanName.slice(0, 48).replace(/\s+\S*$/, "")} | Vertex Groups`;
    return shortFull;
  }

  function buildBreadcrumbLd(items) {
    return {
      "@type": "BreadcrumbList",
      itemListElement: items.map((it, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: it.name,
        item: canonicalUrl(it.path)
      }))
    };
  }

  function orgJsonLd() {
    const settings = getSettings();
    return {
      "@type": ["Organization", "LocalBusiness"],
      "@id": `${SITE_ORIGIN}/#organization`,
      name: "Vertex Groups",
      alternateName: ["Vertex Group", "Vertex Groups Karad"],
      url: `${SITE_ORIGIN}/`,
      logo: `${SITE_ORIGIN}/favicon.svg`,
      image: `${SITE_ORIGIN}/assets/images/whatsapp-image-2026-11-25-at-2.10.17-pm.jpeg`,
      description: "Indian industrial engineering and manufacturing firm in Karad, Maharashtra offering turnkey raisin processing plants, food processing machinery, industrial fabrication, fiber laser cutting, CNC bending and customized industrial equipment.",
      telephone: (settings.contact_phone || "+91 80802 75383").replace(/\s+/g, "-"),
      email: settings.contact_email || "vertexgroups0912@gmail.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "M No. 1864, At Post Koparde Haweli",
        addressLocality: "Karad",
        addressRegion: "Maharashtra",
        addressCountry: "IN"
      },
      geo: { "@type": "GeoCoordinates", latitude: 17.2861, longitude: 74.1842 },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "18:00"
      },
      areaServed: ["Karad", "Sangli", "Tasgaon", "Satara", "Kolhapur", "Nashik", "Pune", "Maharashtra", "India"]
    };
  }

  // Route parsing: clean URLs on HTTP/HTTPS, hash routing on file://
  function parseRoute() {
    if (!IS_FILE && (!window.location.hash || !window.location.hash.startsWith("#/"))) {
      let pathPart = window.location.pathname || "/";
      if (ROOT_PATH && pathPart.startsWith(ROOT_PATH)) {
        pathPart = pathPart.slice(ROOT_PATH.length) || "/";
      }
      pathPart = pathPart.replace(/\/index\.html$/i, "/");
      if (!pathPart.startsWith("/")) pathPart = "/" + pathPart;
      const pathname = pathPart === "/" ? "/" : pathPart.replace(/\/+$/, "");
      const params = new URLSearchParams(window.location.search || "");
      return { pathname, params };
    }
    let raw = window.location.hash || "#/";
    if (raw.startsWith("#")) raw = raw.slice(1);
    if (!raw.startsWith("/")) raw = "/" + raw;
    const [pathPart, queryPart = ""] = raw.split("?");
    const pathname = pathPart === "/" ? "/" : pathPart.replace(/\/+$/, "");
    const params = new URLSearchParams(queryPart);
    return { pathname, params };
  }

  function navigate(to) {
    const clean = to.startsWith("#") ? to.slice(1) : to;
    const withSlash = clean.startsWith("/") ? clean : "/" + clean;
    if (!IS_FILE && !withSlash.startsWith("/admin")) {
      const [pathPart, queryPart = ""] = withSlash.split("?");
      const rel = pathPart === "/" ? "" : pathPart.replace(/^\/+/, "").replace(/\/+$/, "") + "/";
      const targetUrl = new URL(rel + (queryPart ? "?" + queryPart : ""), ROOT_URL).href;
      if (window.location.href === targetUrl) {
        renderApp();
      } else {
        window.history.pushState({}, "", targetUrl);
        renderApp();
      }
      return;
    }
    const normalized = "#" + withSlash;
    if (window.location.hash === normalized) {
      renderApp();
    } else {
      window.location.hash = normalized;
    }
  }

  // Global SPA link click handler for clean URLs on HTTP/HTTPS
  document.addEventListener("click", (e) => {
    if (IS_FILE || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href || /^(mailto:|tel:|javascript:)/i.test(href) || a.getAttribute("target") === "_blank") return;
    if (href.startsWith("#/")) {
      e.preventDefault();
      navigate(href.slice(1));
      return;
    }
    if (href.startsWith("#")) return;
    try {
      const u = new URL(a.href, window.location.href);
      if (u.origin === window.location.origin && u.pathname.startsWith(ROOT_PATH)) {
        let routePath = u.pathname.slice(ROOT_PATH.length) || "/";
        routePath = routePath.replace(/\/index\.html$/i, "/");
        if (!routePath.startsWith("/")) routePath = "/" + routePath;
        if (!routePath.startsWith("/assets/")) {
          e.preventDefault();
          navigate(routePath + (u.search || ""));
        }
      }
    } catch {}
  });

  // SEO Head updater
  function setSeo({ title, description, canonical, image, noindex = false, jsonLd }) {
    if (title) document.title = title;
    const setMeta = (attr, key, val) => {
      if (val == null) return;
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", val);
    };
    const finalUrl = canonical ? (/^https?:/i.test(canonical) ? canonical : canonicalUrl(canonical)) : `${SITE_ORIGIN}/`;
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
    if (description) {
      setMeta("name", "description", description);
      setMeta("property", "og:description", description);
      setMeta("name", "twitter:description", description);
    }
    setMeta("property", "og:title", title || "Vertex Groups");
    setMeta("name", "twitter:title", title || "Vertex Groups");
    setMeta("property", "og:url", finalUrl);
    if (image) {
      const absImg = /^https?:/i.test(image) ? image : `${SITE_ORIGIN}/${image.replace(/^\/+/, "")}`;
      setMeta("property", "og:image", absImg);
    }
    let canon = document.head.querySelector('link[rel="canonical"]');
    if (!canon && !noindex) {
      canon = document.createElement("link");
      canon.setAttribute("rel", "canonical");
      document.head.appendChild(canon);
    }
    if (canon) {
      if (noindex) canon.remove();
      else canon.setAttribute("href", finalUrl);
    }
    const oldLd = document.getElementById("page-jsonld");
    if (oldLd) oldLd.remove();
    if (jsonLd && !noindex) {
      const s = document.createElement("script");
      s.type = "application/ld+json";
      s.id = "page-jsonld";
      s.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(s);
    }
  }

  // Reusable UI fragments
  function eyebrow(text, light = false) {
    return `<div class="flex items-center gap-3 font-mono text-[11px] sm:text-xs uppercase tracking-[0.24em] font-semibold ${light ? "text-[#6FA8DC]" : "text-royal"}" data-testid="section-eyebrow">
      <span class="inline-block h-px w-8 bg-current"></span>${esc(text)}
    </div>`;
  }

  function sectionHeading({ eyebrowText, title, sub, light = false, className = "" }) {
    return `<div class="max-w-3xl ${className}">
      ${eyebrowText ? eyebrow(eyebrowText, light) : ""}
      <h2 class="mt-4 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight ${light ? "text-white" : "text-navy"}">${esc(title)}</h2>
      ${sub ? `<p class="mt-4 text-sm sm:text-base leading-relaxed ${light ? "text-silver" : "text-slate-600"}">${esc(sub)}</p>` : ""}
    </div>`;
  }

  function marquee(dark = false) {
    const items = [...D.marqueeItems, ...D.marqueeItems];
    return `<div class="overflow-hidden border-y ${dark ? "bg-obsidian border-white/10" : "bg-white border-steel"}" data-testid="editorial-marquee" aria-hidden="true">
      <div class="marquee-track py-3.5">
        ${items.map((item) => `
          <span class="flex items-center shrink-0">
            <span class="font-mono text-[11px] sm:text-xs uppercase tracking-[0.28em] font-medium ${dark ? "text-silver" : "text-navy/70"}">${esc(item)}</span>
            <span class="mx-8 font-mono text-xs text-royal">&#9670;</span>
          </span>
        `).join("")}
      </div>
    </div>`;
  }

  function pageHero({ eyebrowText, title, sub, image = "", children = "" }) {
    return `<section class="relative overflow-hidden bg-obsidian bp-grid-dark" data-testid="page-hero">
      ${image ? `
        <div class="absolute inset-0">
          <img src="${esc(image)}" alt="" aria-hidden="true" decoding="async" fetchpriority="high" class="h-full w-full object-cover opacity-25" />
          <div class="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/40"></div>
        </div>
      ` : ""}
      <div class="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div class="page-hero-anim">
          ${eyebrowText ? eyebrow(eyebrowText, true) : ""}
          <h1 class="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white max-w-4xl text-balance">${esc(title)}</h1>
          ${sub ? `<p class="mt-6 max-w-2xl text-sm sm:text-base text-silver leading-relaxed">${esc(sub)}</p>` : ""}
          ${children}
        </div>
      </div>
      <div class="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-royal/60 to-transparent"></div>
    </section>`;
  }

  function ctaSection() {
    return `<section class="relative bg-navy bp-grid-dark overflow-hidden" data-testid="cta-section">
      <div class="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-royal/20 blur-3xl pointer-events-none"></div>
      <div class="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div class="flex flex-col lg:flex-row lg:items-center gap-8 justify-between">
          <div class="max-w-2xl reveal-block">
            <div class="font-mono text-[11px] uppercase tracking-[0.24em] text-[#6FA8DC] font-semibold">RFQ &middot; 24 HR RESPONSE</div>
            <h2 class="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">Have an engineering drawing or a plant requirement?</h2>
            <p class="mt-3 text-sm sm:text-base text-silver leading-relaxed">Share your CAD / DXF drawing, layout or project brief — our engineering team will review it and respond with a technical estimate.</p>
          </div>
          <div class="flex flex-wrap gap-3 shrink-0 reveal-block" style="--reveal-delay: 0.15s">
            <a href="${esc(routeHref("/contact?type=quote"))}" data-testid="cta-request-quote-btn" class="btn-sheen inline-flex items-center gap-2 bg-white text-navy font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-7 py-4 hover:bg-lightblue transition-colors">
              ${I.svg("file-text", 15)} Request a Quote
            </a>
            <a href="${esc(routeHref("/products"))}" data-testid="cta-explore-machinery-btn" class="inline-flex items-center gap-2 border border-white/30 text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-7 py-4 hover:border-white hover:bg-white/5 transition-colors">
              Explore Machinery ${I.svg("arrow-right", 15)}
            </a>
          </div>
        </div>
      </div>
    </section>`;
  }

  function productCard(p, dark = false) {
    const specs = (p.specs || []).filter((s) => s.value && s.value !== "Available on request").slice(0, 3);
    const dest = routeHref(productRoute(p));
    return `<a href="${esc(dest)}" data-testid="product-card-${esc(p.slug)}" class="group relative block border overflow-hidden transition-all duration-300 ${dark ? "bg-white/[0.03] border-white/10 hover:border-royal" : "bg-white border-steel hover:border-royal hover:shadow-lg hover:shadow-navy/5"}">
      <div class="relative aspect-[4/3] overflow-hidden ${dark ? "bg-white/[0.04]" : "bg-lightblue"}">
        <img src="${esc(p.image)}" alt="${esc(p.name)} — ${esc(p.category)} by Vertex Groups, Karad" width="800" height="600" loading="lazy" decoding="async" class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]" />
        ${p.legacy ? `<span class="absolute top-3 left-3 bg-obsidian/85 text-silver font-mono text-[9px] uppercase tracking-[0.18em] px-2.5 py-1" data-testid="product-legacy-badge-${esc(p.slug)}">Legacy &middot; Technotech Engineers</span>` : ""}
        <span class="absolute bottom-3 left-3 font-mono text-[9px] uppercase tracking-[0.18em] px-2.5 py-1 ${dark ? "bg-royal/90 text-white" : "bg-navy text-white"}">${esc(p.category)}</span>
      </div>
      <div class="p-5">
        <h3 class="font-display font-bold text-base sm:text-lg tracking-tight leading-snug ${dark ? "text-white" : "text-navy"}">${esc(p.name)}</h3>
        <p class="mt-1.5 text-[13px] leading-relaxed line-clamp-2 ${dark ? "text-silver" : "text-slate-600"}">${esc(p.tagline)}</p>
        ${specs.length ? `
          <div class="mt-4 pt-3 border-t space-y-1.5 ${dark ? "border-white/10" : "border-steel"}">
            ${specs.map((s) => `
              <div class="flex justify-between gap-3 text-[11px]">
                <span class="font-mono uppercase tracking-wider ${dark ? "text-silver/70" : "text-slate-500"}">${esc(s.label)}</span>
                <span class="font-mono text-right font-medium ${dark ? "text-white" : "text-navy"}">${esc(s.value)}</span>
              </div>
            `).join("")}
          </div>
        ` : ""}
        <div class="mt-4 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold text-royal">
          View Details ${I.svg("arrow-up-right", 13, "transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5")}
        </div>
      </div>
      <span class="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-royal opacity-0 group-hover:opacity-100 transition-opacity"></span>
    </a>`;
  }

  function productActions(productName = "", productSlug = "", compact = false) {
    const q = new URLSearchParams();
    q.set("type", "quote");
    if (productSlug) q.set("product", productSlug);
    if (productName) q.set("interest", productName);
    return `<div class="flex flex-wrap items-center gap-3 ${compact ? "" : "mt-8"}">
      <a href="${esc(routeHref("/contact?" + q.toString()))}" data-testid="product-enquiry-btn" class="inline-flex items-center gap-2 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3.5 border border-navy hover:bg-royal hover:border-royal transition-colors">
        ${I.svg("file-text", 14)} Request a Quote
      </a>
      <a href="${esc(routeHref("/products"))}" data-testid="product-back-btn" class="inline-flex items-center gap-2 text-navy font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3.5 border border-navy/25 hover:border-navy hover:bg-lightblue transition-colors">
        All Machinery ${I.svg("arrow-right", 14)}
      </a>
    </div>`;
  }

  // Navbar & Footer
  const NAV_ITEMS = [
    { label: "Home", to: "/" },
    { label: "About Us", to: "/about" },
    { label: "Products & Machinery", to: "/products" },
    { label: "Food Processing", to: "/food-processing-solutions" },
    { label: "Fabrication & Engineering", to: "/fabrication" },
    { label: "Infrastructure", to: "/infrastructure" },
    { label: "Projects & Gallery", to: "/projects" },
    { label: "Contact Us", to: "/contact" }
  ];

  function renderNavbar(pathname) {
    const isActive = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to));
    return `<div class="scroll-progress-bar" id="scroll-progress-bar" aria-hidden="true"></div>
    <header class="sticky top-0 z-50 w-full border-b border-steel" data-testid="main-navbar" id="main-navbar">
      <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 h-[72px]">
        <a href="${esc(routeHref("/"))}" class="flex items-center gap-3 group shrink-0" data-testid="nav-logo-link">
          <span class="transition-transform duration-300 group-hover:scale-105 shrink-0">${I.logo(40)}</span>
          <span class="leading-none whitespace-nowrap">
            <span class="block font-display font-extrabold tracking-tight text-navy text-lg sm:text-xl">VERTEX <span class="text-royal">GROUPS</span></span>
            <span class="block mt-1 font-mono text-[9px] tracking-[0.26em] text-slate-500 uppercase">Karad &middot; Precision Engineering</span>
          </span>
        </a>
        <nav class="hidden xl:flex items-center gap-0.5" data-testid="nav-desktop-links">
          ${NAV_ITEMS.slice(0, 7).map((item) => `
            <a href="${esc(routeHref(item.to))}" data-testid="nav-link-${item.label.toLowerCase().replace(/[^a-z]+/g, "-")}" class="relative px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 ${isActive(item.to) ? "text-royal" : "text-navy/80 hover:text-navy"}">
              ${esc(item.label)}
              ${isActive(item.to) ? `<span class="absolute left-2.5 right-2.5 -bottom-[2px] h-[2px] bg-royal"></span>` : ""}
            </a>
          `).join("")}
        </nav>
        <div class="hidden xl:flex items-center gap-3 shrink-0">
          <a href="${esc(routeHref("/contact"))}" data-testid="nav-link-contact-us" class="px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${isActive("/contact") ? "text-royal" : "text-navy/80 hover:text-navy"}">Contact Us</a>
          <button type="button" id="nav-get-quote-btn" data-testid="nav-get-quote-btn" class="btn-sheen inline-flex items-center gap-2 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-5 py-3 whitespace-nowrap shrink-0 border border-navy hover:bg-royal hover:border-royal transition-colors duration-200">
            <span class="relative flex h-2 w-2 shrink-0">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            Get a Quote
          </button>
        </div>
        <button type="button" id="nav-mobile-open-btn" class="xl:hidden p-2 text-navy" data-testid="nav-mobile-menu-btn" aria-label="Open menu">
          ${I.svg("menu", 26)}
        </button>
      </div>
    </header>
    <div id="mobile-drawer" class="fixed inset-0 z-[70]">
      <div id="mobile-drawer-backdrop" class="fixed inset-0 bg-obsidian/70 backdrop-blur-sm"></div>
      <aside id="mobile-drawer-panel" class="fixed inset-y-0 right-0 w-[320px] max-w-[85vw] bg-obsidian border-l border-white/10 p-0 flex flex-col overflow-y-auto z-10">
        <div class="flex items-center justify-between px-5 h-[72px] border-b border-white/10 shrink-0">
          <div class="flex items-center gap-2">
            ${I.logo(32)}
            <span class="font-display font-extrabold text-white text-sm tracking-tight">VERTEX GROUPS</span>
          </div>
          <button type="button" id="nav-mobile-close-btn" class="text-silver p-1 hover:text-white" data-testid="nav-mobile-close-btn" aria-label="Close menu">
            ${I.svg("x", 22)}
          </button>
        </div>
        <nav class="flex flex-col px-5 py-4" data-testid="nav-mobile-links">
          ${NAV_ITEMS.map((item, idx) => `
            <a href="${esc(routeHref(item.to))}" data-drawer-link="1" data-testid="nav-mobile-link-${item.label.toLowerCase().replace(/[^a-z]+/g, "-")}" class="flex items-center justify-between py-3.5 border-b border-white/5 text-silver hover:text-white transition-colors">
              <span class="text-sm font-medium">${esc(item.label)}</span>
              <span class="font-mono text-[10px] text-royal">0${idx + 1}</span>
            </a>
          `).join("")}
          <button type="button" id="nav-mobile-quote-btn" data-testid="nav-mobile-quote-btn" class="mt-6 bg-royal text-white font-mono text-xs uppercase tracking-[0.14em] font-semibold px-5 py-3.5 hover:bg-navy transition-colors">
            Get a Quote
          </button>
        </nav>
      </aside>
    </div>`;
  }

  function renderFooter(settings) {
    const year = new Date().getFullYear();
    const waHref = `https://wa.me/${encodeURIComponent(settings.whatsapp_number)}?text=${encodeURIComponent("Hello Vertex Groups, I would like to enquire about your machinery.")}`;
    return `<footer class="bg-obsidian text-white border-t-2 border-royal" data-testid="main-footer">
      <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div class="lg:col-span-4">
            <div class="flex items-center gap-3">
              ${I.logo(44)}
              <div>
                <div class="font-display font-extrabold text-lg tracking-tight">VERTEX GROUPS</div>
                <div class="font-mono text-[9px] tracking-[0.3em] text-silver uppercase mt-0.5">Karad &middot; Maharashtra &middot; India</div>
              </div>
            </div>
            <p class="mt-5 text-sm text-silver leading-relaxed max-w-sm">${esc(D.tagline)} Food processing machinery, raisin processing plants, industrial fabrication, laser cutting and customized engineering solutions.</p>
            <p class="mt-4 text-xs text-silver/70 leading-relaxed max-w-sm border-l-2 border-royal/50 pl-3">Building on the industrial machinery experience and project portfolio of ${esc(D.legacyBrand)}.</p>
          </div>
          <div class="lg:col-span-2">
            <h4 class="font-mono text-[11px] uppercase tracking-[0.22em] text-royal font-semibold">Company</h4>
            <ul class="mt-4 space-y-2.5 text-sm text-silver">
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/about"))}" data-testid="footer-link-about">About Us</a></li>
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/infrastructure"))}" data-testid="footer-link-infrastructure">Infrastructure</a></li>
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/projects"))}" data-testid="footer-link-projects">Projects &amp; Gallery</a></li>
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/contact"))}" data-testid="footer-link-contact">Contact Us</a></li>
            </ul>
          </div>
          <div class="lg:col-span-3">
            <h4 class="font-mono text-[11px] uppercase tracking-[0.22em] text-royal font-semibold">Solutions</h4>
            <ul class="mt-4 space-y-2.5 text-sm text-silver">
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/raisin-processing-plant"))}" data-testid="footer-link-raisin">Raisin Processing Plants</a></li>
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/food-processing-solutions"))}" data-testid="footer-link-food">Food Processing Machinery</a></li>
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/services/fiber-laser-cutting"))}" data-testid="footer-link-laser">Fiber Laser Cutting</a></li>
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/services/cnc-press-brake-bending"))}" data-testid="footer-link-cnc">CNC Bending</a></li>
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/products/ss-storage-tanks"))}" data-testid="footer-link-tanks">SS 304 Storage Tanks</a></li>
              <li><a class="hover:text-white transition-colors" href="${esc(routeHref("/products"))}" data-testid="footer-link-products">Products &amp; Machinery</a></li>
            </ul>
          </div>
          <div class="lg:col-span-3">
            <h4 class="font-mono text-[11px] uppercase tracking-[0.22em] text-royal font-semibold">Contact</h4>
            <ul class="mt-4 space-y-3.5 text-sm text-silver">
              <li class="flex gap-2.5 items-start" data-testid="footer-address">
                ${I.svg("map-pin", 15, "text-royal mt-0.5 shrink-0")}
                <span>${esc(settings.address)}</span>
              </li>
              <li class="flex gap-2.5 items-center" data-testid="footer-phone">
                ${I.svg("phone", 15, "text-royal shrink-0")}
                <a href="tel:${esc(settings.contact_phone.replace(/\s+/g, ""))}" class="hover:text-white transition-colors">${esc(settings.contact_phone)}</a>
              </li>
              <li class="flex gap-2.5 items-center" data-testid="footer-email">
                ${I.svg("mail", 15, "text-royal shrink-0")}
                <a href="mailto:${esc(settings.contact_email)}" class="hover:text-white transition-colors">${esc(settings.contact_email)}</a>
              </li>
            </ul>
            <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" data-testid="footer-whatsapp-btn" class="mt-5 inline-flex items-center gap-2 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 font-mono text-[11px] uppercase tracking-[0.12em] px-4 py-2.5 transition-colors">
              ${I.svg("message-circle", 14)} WhatsApp Enquiry
            </a>
          </div>
        </div>
        <div class="mt-14 overflow-hidden select-none" aria-hidden="true">
          <div class="footer-watermark font-display font-black text-white/[0.045] whitespace-nowrap">VERTEX GROUPS</div>
        </div>
        <div class="footer-bottom-bar mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p class="font-mono text-[11px] text-silver/70 tracking-wide shrink-0" data-testid="footer-copyright">&copy; ${year} Vertex Groups &middot; ${esc(D.domain)}</p>
          <div class="flex items-center gap-4">
            <p class="font-mono text-[11px] text-silver/70 tracking-wide">Food Processing Machinery | Industrial Fabrication | Laser Cutting | Customized Engineering Solutions</p>
            <a href="#/admin/login" rel="nofollow" class="text-silver/50 hover:text-white transition-colors shrink-0" data-testid="footer-admin-link" aria-label="Admin login">
              ${I.svg("arrow-up-right", 14)}
            </a>
          </div>
        </div>
      </div>
    </footer>`;
  }

  function renderWhatsAppFloat(settings) {
    const waHref = `https://wa.me/${encodeURIComponent(settings.whatsapp_number)}?text=${encodeURIComponent("Hello Vertex Groups, I would like to enquire about your machinery / fabrication services.")}`;
    return `<button type="button" id="back-to-top-btn" aria-label="Back to top" class="back-to-top-btn fixed bottom-20 right-5 z-[89] flex h-10 w-10 items-center justify-center bg-navy text-white border border-white/20 shadow-lg hover:bg-royal transition-colors">
      ${I.svg("chevron-left", 18, "rotate-90")}
    </button>
    <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" data-testid="whatsapp-float-btn" aria-label="Chat on WhatsApp" class="wa-float-btn fixed bottom-5 right-5 z-[90] flex items-center gap-2.5 bg-[#128C4A] text-white pl-3.5 pr-4 py-3 shadow-lg shadow-emerald-900/30 hover:bg-[#0d7a3f] transition-colors group">
      ${I.svg("message-circle", 20)}
      <span class="font-mono text-[10px] uppercase tracking-[0.14em] font-semibold hidden sm:block">WhatsApp</span>
    </a>`;
  }

  // ==================== PUBLIC PAGES ====================

  function renderFaqSection() {
    if (!Array.isArray(D.faqs) || !D.faqs.length) return "";
    return `<section class="bg-white border-t border-steel" data-testid="faq-section">
      <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        ${sectionHeading({
          eyebrowText: "FREQUENTLY ASKED QUESTIONS",
          title: "Common Questions About Our Machinery & Manufacturing.",
          sub: "Key specifications, turnkey plant capabilities, fabrication tolerances, and enquiry details for Vertex Groups, Karad."
        })}
        <div class="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-4" data-testid="faq-list">
          ${D.faqs.map((item, idx) => `
            <details class="group border border-steel bg-white p-6 hover:border-royal transition-colors reveal-block" style="--reveal-delay: ${Math.min(0.05 * idx, 0.25).toFixed(2)}s" ${idx === 0 ? "open" : ""}>
              <summary class="flex items-start justify-between gap-4 cursor-pointer list-none font-display font-bold text-base text-navy leading-snug">
                <span>${esc(item.q)}</span>
                <span class="font-mono text-xs text-royal shrink-0 mt-0.5">+</span>
              </summary>
              <p class="mt-3 text-sm text-slate-600 leading-relaxed">${esc(item.a)}</p>
            </details>
          `).join("")}
        </div>
      </div>
    </section>`;
  }

  function renderHome() {
    const homeSeo = (D.seoPages && D.seoPages["/"]) || {};
    setSeo({
      title: homeSeo.title || "Vertex Groups | Raisin & Food Processing Machinery Manufacturer",
      description: homeSeo.description || "Vertex Groups, Karad, Maharashtra manufactures turnkey raisin plants, food processing machinery, SS storage tanks, fiber laser cutting & CNC bending solutions.",
      canonical: canonicalUrl("/"),
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          orgJsonLd(),
          {
            "@type": "FAQPage",
            mainEntity: (D.faqs || []).map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a }
            }))
          }
        ]
      }
    });
    const products = getProducts();
    const featured = products.filter((p) => p.featured).slice(0, 6);
    const heroLines = [
      { text: "ENGINEERING", cls: "text-white" },
      { text: "INNOVATION.", cls: "text-white" },
      { text: "BUILDING", cls: "text-white" },
      { text: "INDUSTRIAL", cls: "text-[#4FA3E3]" },
      { text: "SOLUTIONS.", cls: "text-white" }
    ];
    const heroBadges = [
      ["Food-Grade", "SS 304 Contact Parts"],
      ["CNC", "Fiber Laser + Press Brake"],
      ["Turnkey", "Raisin Processing Plants"],
      ["21.5 HP", "Line Control — 3 VFD Drive"]
    ];

    return `<div data-testid="home-page">
      <section class="relative min-h-[92vh] flex items-center bg-obsidian bp-grid-dark overflow-hidden" data-testid="hero-section">
        <div class="absolute inset-0" id="hero-parallax-bg">
          <img src="${esc(D.images.heroLaser)}" alt="Fiber laser cutting machine processing sheet metal at Vertex Groups facility" fetchpriority="high" decoding="async" class="h-full w-full object-cover opacity-40" />
          <div class="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/80 to-obsidian/30"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/60"></div>
        </div>
        <div class="absolute right-6 top-1/2 -translate-y-1/2 hidden lg:flex flex-col items-center gap-3 z-10" aria-hidden="true">
          <span class="font-mono text-[10px] tracking-[0.3em] text-silver/60 rotate-90 origin-center whitespace-nowrap">17.2861&deg; N &mdash; 74.1842&deg; E &middot; KARAD</span>
        </div>
        <div class="relative z-10 mx-auto max-w-[1400px] w-full px-4 sm:px-6 lg:px-8 py-24" id="hero-scroll-content">
          <div class="hero-eyebrow-anim">${eyebrow("VERTEX GROUPS · KARAD, MAHARASHTRA", true)}</div>
          <h1 class="mt-7 font-display font-extrabold tracking-tight leading-[1.04] text-4xl sm:text-5xl lg:text-6xl" data-testid="hero-headline">
            ${heroLines.map((line, i) => `
              <span class="block overflow-hidden pb-1 -mb-1">
                <span class="block hero-line-anim ${line.cls}" style="--line-delay: ${0.35 + 0.12 * i}s">${esc(line.text)}</span>
              </span>
            `).join("")}
          </h1>
          <p class="hero-sub-anim mt-7 max-w-xl text-sm sm:text-base text-silver leading-relaxed" data-testid="hero-subheadline">
            Advanced Food Processing Machinery, Industrial Fabrication and Customized Engineering Solutions — complete raisin processing plants, fiber laser cutting, CNC bending and SS/MS manufacturing from Karad, Maharashtra.
          </p>
          <div class="hero-cta-anim mt-9 flex flex-wrap items-center gap-4">
            <a href="${esc(routeHref("/products"))}" data-testid="hero-explore-solutions-btn" class="btn-sheen group inline-flex items-center gap-2.5 bg-royal text-white font-mono text-[11px] sm:text-xs uppercase tracking-[0.16em] font-semibold px-7 py-4 border border-royal hover:bg-white hover:text-navy hover:border-white transition-colors duration-200">
              Explore Our Solutions ${I.svg("arrow-right", 15, "transition-transform duration-300 group-hover:translate-x-1")}
            </a>
            <a href="${esc(routeHref("/contact?type=quote"))}" data-testid="hero-request-quote-btn" class="inline-flex items-center gap-2.5 text-white font-mono text-[11px] sm:text-xs uppercase tracking-[0.16em] font-semibold px-7 py-4 border border-white/35 hover:bg-white/10 hover:border-white transition-colors duration-200">
              Request a Quote
            </a>
          </div>
          <div class="hero-badges-anim mt-14 grid grid-cols-2 sm:grid-cols-4 max-w-3xl border border-white/12 divide-x divide-white/12" data-testid="hero-badges">
            ${heroBadges.map(([k, v]) => `
              <div class="px-4 py-4 bg-obsidian/70">
                <div class="font-display font-extrabold text-white text-sm sm:text-base tracking-tight">${esc(k)}</div>
                <div class="mt-1 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-silver/80">${esc(v)}</div>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="hero-bar-anim absolute bottom-0 left-0 h-[3px] bg-royal origin-left w-full"></div>
      </section>

      ${marquee(true)}

      <section class="bg-white" data-testid="intro-section">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div class="lg:col-span-5 reveal-block">
            ${eyebrow("COMPANY")}
            <h2 class="mt-4 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-navy leading-tight">Engineering &amp; Manufacturing, Built Around Your Process.</h2>
            <div class="mt-5 rule-dash w-24"></div>
          </div>
          <div class="lg:col-span-7 reveal-block" style="--reveal-delay: 0.1s">
            <p class="text-sm sm:text-base text-slate-600 leading-relaxed">Vertex Groups is an Indian industrial engineering and manufacturing company based in Karad, Maharashtra. The group brings together industrial machinery manufacturing, food processing solutions, engineering fabrication, sheet metal processing and customized industrial manufacturing under one roof.</p>
            <p class="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">The company builds on the industrial machinery experience, capabilities and previous project portfolio of <span class="font-semibold text-navy">${esc(D.legacyBrand)}</span> — combining established food-processing machinery experience with expanding engineering, fabrication and sheet metal manufacturing capabilities.</p>
            <div class="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-px bg-steel border border-steel">
              ${[
                ["Machinery Manufacturing", "Food processing plants & customized machines"],
                ["Fabrication & Sheet Metal", "Laser cutting, CNC bending, SS/MS fabrication"],
                ["Turnkey Solutions", "Complete plants, integrated & commissioned"]
              ].map(([t, d], idx) => `
                <div class="bg-white p-5 hover:bg-lightblue transition-colors">
                  <div class="font-mono text-[10px] text-royal tracking-[0.2em]">0${idx + 1}</div>
                  <div class="mt-2 font-display font-bold text-navy text-sm">${esc(t)}</div>
                  <div class="mt-1.5 text-xs text-slate-600 leading-relaxed">${esc(d)}</div>
                </div>
              `).join("")}
            </div>
            <a href="${esc(routeHref("/about"))}" data-testid="intro-about-link" class="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold text-royal hover:text-navy transition-colors">
              More About Vertex Groups ${I.svg("arrow-right", 14)}
            </a>
          </div>
        </div>
      </section>

      <section class="bg-lightblue/60 bp-grid border-y border-steel" data-testid="divisions-section">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            ${sectionHeading({
              eyebrowText: "BUSINESS DIVISIONS",
              title: "Seven Divisions. One Integrated Manufacturing Group.",
              sub: "From complete raisin processing plants to precision laser-cut components — every division is engineered, fabricated and assembled in-house."
            })}
            <a href="${esc(routeHref("/products"))}" data-testid="divisions-view-all-btn" class="shrink-0 inline-flex items-center gap-2 border border-navy/25 hover:border-navy text-navy font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3.5 hover:bg-white transition-colors">
              View All Machinery ${I.svg("arrow-right", 14)}
            </a>
          </div>
          <div class="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-steel border border-steel" data-testid="divisions-grid">
            ${D.divisions.slice(0, 6).map((div, idx) => `
              <a href="${esc(routeHref(div.link))}" data-testid="division-card-${esc(div.id)}" style="--reveal-delay: ${(0.06 * idx).toFixed(2)}s" class="group relative block bg-white p-7 h-full hover:bg-navy transition-colors duration-300 reveal-block">
                <div class="flex items-start justify-between">
                  <span class="font-mono text-xs text-royal tracking-[0.2em] group-hover:text-[#6FA8DC] transition-colors">${esc(div.num)}</span>
                  ${I.svg("arrow-up-right", 18, "text-silver group-hover:text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5")}
                </div>
                <h3 class="mt-5 font-display font-bold text-lg text-navy tracking-tight leading-snug group-hover:text-white transition-colors">${esc(div.title)}</h3>
                <p class="mt-3 text-[13px] text-slate-600 leading-relaxed group-hover:text-silver transition-colors line-clamp-3">${esc(div.desc)}</p>
                <div class="mt-5 h-[2px] w-10 bg-royal group-hover:w-full transition-all duration-500"></div>
              </a>
            `).join("")}
          </div>
          <div class="mt-px reveal-block">
            <a href="${esc(routeHref(D.divisions[6].link))}" data-testid="division-card-custom" class="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-navy p-7 hover:bg-royal transition-colors duration-300 border border-steel border-t-0">
              <div class="flex items-center gap-5">
                <span class="font-mono text-xs text-[#6FA8DC] tracking-[0.2em]">${esc(D.divisions[6].num)}</span>
                <div>
                  <h3 class="font-display font-bold text-lg text-white tracking-tight">${esc(D.divisions[6].title)}</h3>
                  <p class="mt-1 text-[13px] text-silver leading-relaxed max-w-2xl">${esc(D.divisions[6].desc)}</p>
                </div>
              </div>
              <span class="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold text-white shrink-0">
                Discuss Your Requirement ${I.svg("arrow-right", 14, "transition-transform duration-300 group-hover:translate-x-1")}
              </span>
            </a>
          </div>
        </div>
      </section>

      <section class="bg-white" data-testid="featured-section">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            ${sectionHeading({
              eyebrowText: "FEATURED MACHINERY",
              title: "Machines That Run Real Production Lines.",
              sub: "Selected machinery from the Vertex Groups catalogue — built with MS & SS 304 construction and food-grade components."
            })}
            <a href="${esc(routeHref("/products"))}" data-testid="featured-view-all-btn" class="shrink-0 inline-flex items-center gap-2 text-royal hover:text-navy font-mono text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors">
              Full Catalogue ${I.svg("arrow-right", 14)}
            </a>
          </div>
          <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="featured-products-grid">
            ${featured.map((p, idx) => `<div class="reveal-block" style="--reveal-delay: ${(0.07 * idx).toFixed(2)}s">${productCard(p)}</div>`).join("")}
          </div>
        </div>
      </section>

      <section class="relative bg-obsidian bp-grid-dark overflow-hidden" data-testid="legacy-section">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div class="lg:col-span-6 reveal-block">
            ${eyebrow("ENGINEERING LEGACY", true)}
            <h2 class="mt-4 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">Our Engineering Experience — Built on Real Industrial Projects.</h2>
            <p class="mt-5 text-sm sm:text-base text-silver leading-relaxed">${esc(D.legacyNote)}</p>
            <div class="mt-8 border border-white/10 bg-white/[0.03] p-6">
              <div class="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6FA8DC]">Attribution Note</div>
              <p class="mt-2 text-[13px] text-silver leading-relaxed">
                Projects marked <span class="text-white font-semibold">&ldquo;Legacy &middot; Technotech Engineers&rdquo;</span> across this website were executed under the Technotech Engineers name and are shown as part of the group's engineering experience — they are represented with correct attribution, not as Vertex Groups-branded deliveries.
              </p>
            </div>
            <a href="${esc(routeHref("/projects"))}" data-testid="legacy-projects-btn" class="mt-8 inline-flex items-center gap-2.5 border border-white/30 text-white font-mono text-[11px] uppercase tracking-[0.16em] font-semibold px-7 py-4 hover:bg-white/10 hover:border-white transition-colors">
              View Projects &amp; Gallery ${I.svg("arrow-right", 15)}
            </a>
          </div>
          <div class="lg:col-span-6 reveal-block" style="--reveal-delay: 0.15s">
            <div class="relative">
              <div class="clip-corner border border-white/15 overflow-hidden">
                <img src="${esc(D.images.legacyBay)}" alt="Industrial machinery fabrication bay — engineering experience of Vertex Groups and Technotech Engineers legacy" loading="lazy" decoding="async" class="w-full aspect-[4/3] object-cover" />
              </div>
              <div class="absolute -bottom-5 -left-5 bg-royal text-white px-6 py-5 border border-royal" data-testid="legacy-badge">
                <div class="font-display font-extrabold text-lg tracking-tight leading-tight">Technotech Engineers</div>
                <div class="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/80">Legacy Project Portfolio</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="bg-white border-b border-steel" data-testid="industries-section">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          ${sectionHeading({
            eyebrowText: "INDUSTRIES WE SERVE",
            title: "Machinery for the Industries That Feed and Build.",
            className: "mx-auto text-center"
          })}
          <div class="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-px bg-steel border border-steel" data-testid="industries-grid">
            ${D.industries.map((ind, idx) => `
              <div class="group bg-white p-6 sm:p-8 text-center hover:bg-navy transition-colors duration-300 h-full reveal-block" style="--reveal-delay: ${(0.05 * idx).toFixed(2)}s" data-testid="industry-${esc(ind.icon)}">
                ${I.svg(ind.icon, 28, "mx-auto text-royal group-hover:text-[#6FA8DC] group-hover-scale-110 transition-all duration-300", 1.6)}
                <div class="mt-4 font-display font-bold text-sm text-navy tracking-tight group-hover:text-white transition-colors leading-snug">${esc(ind.name)}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="bg-lightblue/50 bp-grid" data-testid="why-choose-section">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          ${sectionHeading({
            eyebrowText: "WHY VERTEX GROUPS",
            title: "Why Manufacturers Choose Vertex Groups.",
            sub: "Engineering depth, in-house fabrication and a project-first way of working — the reasons plants trust us with their production lines."
          })}
          <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-steel border border-steel" data-testid="why-choose-grid">
            ${D.whyChoose.map((card, i) => `
              <div class="group bg-white p-6 h-full hover:bg-lightblue transition-colors reveal-block" style="--reveal-delay: ${(0.05 * i).toFixed(2)}s" data-testid="why-card-${i}">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-xs text-royal tracking-[0.2em]">${String(i + 1).padStart(2, "0")}</span>
                  ${I.svg("settings", 15, "text-silver group-hover:text-royal group-hover:rotate-45 transition-all duration-500")}
                </div>
                <h3 class="mt-4 font-display font-bold text-[15px] text-navy tracking-tight leading-snug">${esc(card.title)}</h3>
                <p class="mt-2.5 text-xs text-slate-600 leading-relaxed">${esc(card.desc)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      ${renderFaqSection()}

      ${ctaSection()}
    </div>`;
  }

  function renderAbout() {
    const aboutSeo = (D.seoPages && D.seoPages["/about"]) || {};
    setSeo({
      title: aboutSeo.title || "About Vertex Groups | Machinery & Fabrication, Karad India",
      description: aboutSeo.description || "Industrial machinery and fabrication firm in Karad, Maharashtra building raisin plants, food machinery & custom engineering on Technotech Engineers' legacy.",
      canonical: canonicalUrl("/about"),
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "AboutPage", name: "About Vertex Groups", url: canonicalUrl("/about"), about: { "@id": `${SITE_ORIGIN}/#organization` } },
          buildBreadcrumbLd([{ name: "Home", path: "/" }, { name: "About Us", path: "/about" }])
        ]
      }
    });
    return `<div data-testid="about-page">
      ${pageHero({
        eyebrowText: "ABOUT · THE GROUP",
        title: "An Engineering Group Built for Industrial India.",
        sub: "Vertex Groups brings together industrial machinery manufacturing, food processing solutions, engineering fabrication, sheet metal processing and customized industrial manufacturing — from Karad, Maharashtra.",
        image: D.images.aboutHero
      })}
      ${marquee(false)}
      <section class="bg-white" data-testid="about-story">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div class="lg:col-span-6 reveal-block">
            ${eyebrow("WHO WE ARE")}
            <h2 class="mt-4 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-navy leading-tight">Machinery Experience, Expanded Into a Full Manufacturing Group.</h2>
            <p class="mt-5 text-sm sm:text-base text-slate-600 leading-relaxed">Vertex Groups is an engineering and manufacturing business that unites industrial machinery manufacturing, food processing solutions, engineering fabrication, sheet metal processing and customized industrial manufacturing under one brand.</p>
            <p class="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">The company combines established food-processing machinery experience — built on the industrial machinery capabilities and previous project portfolio of <span class="font-semibold text-navy">${esc(D.legacyBrand)}</span> — with expanding engineering, fabrication and sheet metal manufacturing capabilities including fiber laser cutting and CNC bending.</p>
            <p class="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">From our base in Karad, Maharashtra, we serve food processors, agro industries, engineering companies and manufacturers across India with machinery, fabrication and turnkey plant solutions.</p>
            <div class="mt-6 border-l-2 border-royal bg-lightblue p-5">
              <p class="text-[13px] text-slate-700 leading-relaxed italic">${esc(D.legacyNote)}</p>
            </div>
          </div>
          <div class="lg:col-span-6 reveal-block" style="--reveal-delay: 0.12s">
            <div class="relative tick-plus border border-steel p-2 bg-white">
              <img src="${esc(D.images.aboutFacility)}" alt="Manufacturing and assembly operations — Vertex Groups Karad facility (illustrative)" loading="lazy" decoding="async" class="w-full aspect-[4/3] object-cover" />
            </div>
            <p class="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">Illustrative industrial imagery — actual facility photographs can be added by the admin team</p>
            <div class="mt-8 grid grid-cols-2 gap-px bg-steel border border-steel">
              ${[
                ["Location", "Karad, Maharashtra, India"],
                ["Focus", "Machinery · Fabrication · Turnkey Plants"],
                ["Materials", "SS 304 Food-Grade · Mild Steel"],
                ["Legacy", "Technotech Engineers Portfolio"]
              ].map(([k, v]) => `
                <div class="bg-white p-5">
                  <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-royal">${esc(k)}</div>
                  <div class="mt-1.5 font-display font-bold text-navy text-sm leading-snug">${esc(v)}</div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </section>

      <section class="bg-lightblue/50 bp-grid border-y border-steel" data-testid="about-pillars">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          ${sectionHeading({ eyebrowText: "PRINCIPLES", title: "How We Think, Build and Deliver." })}
          <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-px bg-steel border border-steel">
            ${D.aboutPillars.map((p, idx) => `
              <div class="bg-white p-8 h-full group hover:bg-navy transition-colors duration-300 reveal-block" style="--reveal-delay: ${(0.06 * idx).toFixed(2)}s" data-testid="pillar-${esc(p.title.toLowerCase().replace(/\s+/g, "-"))}">
                ${I.svg(p.icon, 26, "text-royal group-hover:text-[#6FA8DC] transition-colors", 1.6)}
                <h3 class="mt-5 font-display font-bold text-lg text-navy tracking-tight group-hover:text-white transition-colors">${esc(p.title)}</h3>
                <p class="mt-3 text-sm text-slate-600 leading-relaxed group-hover:text-silver transition-colors">${esc(p.desc)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="bg-white" data-testid="about-capabilities">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            ${sectionHeading({
              eyebrowText: "MANUFACTURING CAPABILITIES",
              title: "In-House Capability, End to End.",
              sub: "Cutting, bending, welding, assembly and inspection under one roof — so quality and timelines stay in our control."
            })}
            <a href="${esc(routeHref("/infrastructure"))}" data-testid="about-infra-link" class="shrink-0 inline-flex items-center gap-2 text-royal hover:text-navy font-mono text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors">
              View Infrastructure ${I.svg("arrow-right", 14)}
            </a>
          </div>
          <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            ${D.capabilities.map((cap, i) => `
              <div class="border border-steel bg-white p-6 hover:border-royal transition-colors h-full reveal-block" style="--reveal-delay: ${(0.06 * i).toFixed(2)}s" data-testid="capability-${i}">
                <div class="flex items-center gap-3">
                  <span class="font-mono text-xs text-royal tracking-[0.18em]">${String(i + 1).padStart(2, "0")}</span>
                  <span class="h-px flex-1 bg-steel"></span>
                  ${I.svg("factory", 16, "text-silver")}
                </div>
                <h3 class="mt-4 font-display font-bold text-base text-navy tracking-tight">${esc(cap.title)}</h3>
                <p class="mt-2 text-[13px] text-slate-600 leading-relaxed">${esc(cap.desc)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="bg-obsidian bp-grid-dark" data-testid="about-custom">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div class="lg:col-span-7 reveal-block">
            ${eyebrow("CUSTOMIZED PROJECT DEVELOPMENT", true)}
            <h2 class="mt-4 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">Your Drawing. Your Process. Our Machine.</h2>
            <p class="mt-5 text-sm sm:text-base text-silver leading-relaxed max-w-2xl">Many of our machines start as a customer's problem — a product that needs processing, a layout that must fit a tight floor, a capacity that standard machines don't match. We develop customized machinery and complete plant layouts around those requirements, from concept sketches to commissioned lines.</p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a href="${esc(routeHref("/contact?type=quote"))}" data-testid="about-quote-btn" class="inline-flex items-center gap-2 bg-royal text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-7 py-4 border border-royal hover:bg-white hover:text-navy hover:border-white transition-colors">
                ${I.svg("drafting-compass", 15)} Start a Custom Project
              </a>
              <a href="${esc(routeHref("/services/custom-engineering"))}" data-testid="about-custom-link" class="inline-flex items-center gap-2 border border-white/30 text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-7 py-4 hover:bg-white/10 transition-colors">
                Custom Engineering ${I.svg("arrow-right", 14)}
              </a>
            </div>
          </div>
          <div class="lg:col-span-5 reveal-block" style="--reveal-delay: 0.12s">
            <div class="clip-corner border border-white/15 overflow-hidden">
              <img src="${esc(D.images.qualityInspect)}" alt="Engineer inspecting machinery during quality check — Vertex Groups" loading="lazy" decoding="async" class="w-full aspect-[4/3] object-cover" />
            </div>
          </div>
        </div>
      </section>
      ${ctaSection()}
    </div>`;
  }

  let productsState = { category: "All", query: "" };

  function renderProducts(params) {
    if (params && params.get("q") != null && productsState.query === "") {
      productsState.query = params.get("q") || "";
    }
    const prodPageSeo = (D.seoPages && D.seoPages["/products"]) || {};
    setSeo({
      title: prodPageSeo.title || "Machinery & Fabrication Catalogue | Vertex Groups Karad India",
      description: prodPageSeo.description || "Explore 46 industrial machines by Vertex Groups: raisin lines, mango pulp, tomato ketchup, potato chips, jaggery plants, SS tanks, conveyors & fabrication.",
      canonical: canonicalUrl("/products"),
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "CollectionPage", name: "Products & Machinery Catalogue", url: canonicalUrl("/products"), isPartOf: { "@id": `${SITE_ORIGIN}/#website` } },
          buildBreadcrumbLd([{ name: "Home", path: "/" }, { name: "Products & Machinery", path: "/products" }])
        ]
      }
    });
    const categories = ["All", "Raisin Processing Machinery", "Food Processing Machinery", "Industrial Fabrication", "Industrial Products"];
    const all = getProducts();
    const q = productsState.query.trim().toLowerCase();
    const filtered = all.filter((p) => {
      const catOk = productsState.category === "All" || p.category === productsState.category;
      const qOk = !q || p.name.toLowerCase().includes(q) || (p.intro || "").toLowerCase().includes(q) || (p.tagline || "").toLowerCase().includes(q);
      return catOk && qOk;
    });

    return `<div data-testid="products-page">
      ${pageHero({
        eyebrowText: "CATALOGUE",
        title: "Products & Machinery.",
        sub: "Raisin processing lines, food processing plants, fabrication services and industrial products — engineered and manufactured in-house at Karad, Maharashtra.",
        image: D.images.productsHero
      })}
      <section class="bg-lightblue/50 bp-grid border-b border-steel" data-testid="products-filter-bar">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-8">
          <div class="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
            <div class="flex flex-wrap gap-2" data-testid="product-category-filters">
              ${categories.map((cat) => `
                <button type="button" data-cat="${esc(cat)}" data-testid="filter-btn-${cat.toLowerCase().replace(/[^a-z]+/g, "-")}" class="px-4 py-2.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] font-semibold border transition-colors ${productsState.category === cat ? "bg-navy text-white border-navy" : "bg-white text-navy border-steel hover:border-royal"}">${esc(cat)}</button>
              `).join("")}
            </div>
            <div class="relative w-full lg:w-80">
              <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">${I.svg("search", 16)}</span>
              <input id="product-search-input" value="${esc(productsState.query)}" placeholder="Search machinery…" data-testid="product-search-input" class="w-full bg-white border border-steel pl-10 pr-4 py-3 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:border-royal focus:ring-1 focus:ring-royal transition-colors" />
            </div>
          </div>
          <div class="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500" data-testid="product-count" id="product-count">
            ${filtered.length} item${filtered.length === 1 ? "" : "s"} ${productsState.category !== "All" ? `&middot; ${esc(productsState.category)}` : ""}
          </div>
        </div>
      </section>
      <section class="bg-white">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20" id="products-grid-wrap">
          ${filtered.length === 0 ? `
            <div class="py-24 text-center border border-dashed border-steel" data-testid="products-empty">
              <p class="font-display font-bold text-navy text-lg">No machinery matches your filter</p>
              <p class="mt-2 text-sm text-slate-500">Try a different category or search term.</p>
              <button type="button" id="products-reset-btn" data-testid="products-reset-btn" class="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3 border border-royal text-royal hover:bg-royal hover:text-white transition-colors">Reset Filters</button>
            </div>
          ` : `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="products-grid">
              ${filtered.map((p, idx) => `<div class="reveal-block" style="--reveal-delay: ${Math.min(0.04 * idx, 0.3).toFixed(2)}s">${productCard(p)}</div>`).join("")}
            </div>
          `}
        </div>
      </section>
      ${ctaSection()}
    </div>`;
  }

  function renderProductDetail(slug) {
    const all = getProducts();
    const product = all.find((p) => p.slug === slug);
    if (!product) {
      setSeo({ title: "Product Not Found | Vertex Groups", canonical: canonicalUrl("/products"), noindex: true });
      return `<div class="min-h-[60vh] flex items-center justify-center" data-testid="product-not-found">
        <div class="text-center">
          <h1 class="font-display font-extrabold text-2xl text-navy">Product not found</h1>
          <a href="${esc(routeHref("/products"))}" data-testid="product-notfound-back" class="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold text-royal">
            ${I.svg("arrow-left", 14)} Back to Catalogue
          </a>
        </div>
      </div>`;
    }

    const canonicalPath = productRoute(product);
    const canonAbs = canonicalUrl(canonicalPath);
    const customSeo = D.seoProducts && D.seoProducts[product.slug];
    const seoTitle = customSeo ? customSeo.title : buildSeoTitle(product.name, product.category);
    const seoDesc = customSeo ? customSeo.description : cleanSeoDesc(`${product.name} by Vertex Groups, Karad, Maharashtra: ${product.tagline}. ${product.intro || ""}`);
    const isService = product.division === "fabrication";
    const mainEntityLd = isService ? {
      "@type": "Service",
      name: product.name,
      serviceType: product.category,
      description: product.intro,
      url: canonAbs,
      image: product.image,
      provider: { "@type": "LocalBusiness", name: "Vertex Groups", url: `${SITE_ORIGIN}/`, telephone: "+91-80802-75383", address: { "@type": "PostalAddress", streetAddress: "M No. 1864, At Post Koparde Haweli", addressLocality: "Karad", addressRegion: "Maharashtra", addressCountry: "IN" } },
      areaServed: ["Karad", "Satara", "Sangli", "Kolhapur", "Pune", "Nashik", "Maharashtra", "India"]
    } : {
      "@type": "Product",
      name: product.name,
      description: product.intro,
      url: canonAbs,
      image: product.image,
      category: product.category,
      material: product.materials || undefined,
      brand: { "@type": "Brand", name: "Vertex Groups" },
      manufacturer: { "@type": "Organization", name: "Vertex Groups", url: `${SITE_ORIGIN}/`, address: { "@type": "PostalAddress", addressLocality: "Karad", addressRegion: "Maharashtra", addressCountry: "IN" } }
    };
    const crumbParent = isService
      ? { name: "Fabrication & Engineering", path: "/fabrication" }
      : { name: "Products & Machinery", path: "/products" };

    setSeo({
      title: seoTitle,
      description: seoDesc,
      canonical: canonAbs,
      image: product.image,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          mainEntityLd,
          buildBreadcrumbLd([{ name: "Home", path: "/" }, crumbParent, { name: product.name, path: canonicalPath }])
        ]
      }
    });

    const related = all.filter((p) => p.category === product.category && p.slug !== slug).slice(0, 3);
    const crossLinks = isService
      ? [
          { label: "All Fabrication & Laser Services", to: "/fabrication" },
          { label: "SS 304 Industrial Storage Tanks", to: "/products/ss-storage-tanks" },
          { label: "Manufacturing Infrastructure", to: "/infrastructure" }
        ]
      : product.division === "raisin"
      ? [
          { label: "Complete 10-Stage Raisin Plant Line", to: "/raisin-processing-plant" },
          { label: "Food Processing Solutions", to: "/food-processing-solutions" },
          { label: "SS 304 Fabrication Services", to: "/services/stainless-steel-fabrication" }
        ]
      : product.division === "food"
      ? [
          { label: "Food Processing Machinery Hub", to: "/food-processing-solutions" },
          { label: "SS 304 Industrial Storage Tanks", to: "/products/ss-storage-tanks" },
          { label: "Stainless Steel Fabrication", to: "/services/stainless-steel-fabrication" }
        ]
      : [
          { label: "Stainless Steel Fabrication", to: "/services/stainless-steel-fabrication" },
          { label: "Mild Steel Fabrication", to: "/services/mild-steel-fabrication" },
          { label: "Food Processing Machinery", to: "/food-processing-solutions" }
        ];
    const gallery = [product.image, ...(product.gallery || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
    window.__currentGallery = gallery;

    return `<div data-testid="product-detail-page">
      <section class="bg-obsidian bp-grid-dark">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <a href="${esc(routeHref(isService ? "/fabrication" : "/products"))}" data-testid="product-back-link" class="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-silver hover:text-white transition-colors">
            ${I.svg("arrow-left", 14)} ${isService ? "Fabrication &amp; Engineering" : "Products &amp; Machinery"}
          </a>
          <div class="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start page-hero-anim">
            <div class="lg:col-span-6">
              ${eyebrow(product.category, true)}
              <h1 class="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.1]" data-testid="product-title">${esc(product.name)}</h1>
              <p class="mt-4 text-sm sm:text-base text-silver leading-relaxed max-w-xl">${esc(product.tagline)}</p>
              ${product.legacy ? `<div class="mt-5 inline-block border border-white/20 bg-white/[0.04] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-silver" data-testid="product-legacy-note">Legacy Experience &middot; Technotech Engineers</div>` : ""}
              <div class="mt-8 text-white [&_a]:text-white [&_a]:border-white/40 [&_a:first-child]:bg-royal [&_a:first-child]:border-royal [&_a:first-child]:hover:bg-white [&_a:first-child]:hover:text-navy [&_a:last-child]:border-white/30 [&_a:last-child]:hover:bg-white/10">
                ${productActions(product.name, product.slug, false)}
              </div>
            </div>
            <div class="lg:col-span-6">
              <div class="tick-plus border border-white/15 bg-white/[0.04] p-4 sm:p-6">
                <button type="button" data-lb-index="0" class="block w-full cursor-zoom-in lb-trigger" data-testid="product-main-image-btn">
                  <img src="${esc(product.image)}" alt="${esc(product.name)} — ${esc(product.category)} manufactured by Vertex Groups, Karad" fetchpriority="high" decoding="async" class="w-full max-h-[380px] object-contain" data-testid="product-main-image" />
                </button>
              </div>
              ${gallery.length > 1 ? `
                <div class="mt-3 flex gap-3" data-testid="product-gallery-thumbs">
                  ${gallery.map((img, idx) => `
                    <button type="button" data-lb-index="${idx}" data-testid="product-thumb-${idx}" class="border border-white/15 bg-white/[0.04] p-2 hover:border-royal transition-colors lb-trigger">
                      <img src="${esc(img)}" alt="${esc(product.name)} view ${idx + 1} — Vertex Groups" loading="lazy" decoding="async" class="h-16 w-20 object-contain" />
                    </button>
                  `).join("")}
                </div>
              ` : ""}
            </div>
          </div>
        </div>
      </section>

      <section class="bg-white" data-testid="product-info-section">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div class="lg:col-span-7 space-y-10">
            <div class="reveal-block">
              ${eyebrow("PRODUCT INTRODUCTION")}
              <p class="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed" data-testid="product-intro">${esc(product.intro)}</p>
            </div>
            ${product.working_principle ? `
              <div class="border-l-2 border-royal bg-lightblue p-6 reveal-block" style="--reveal-delay: 0.05s">
                ${eyebrow("WORKING PRINCIPLE")}
                <p class="mt-3 text-sm text-slate-700 leading-relaxed" data-testid="product-working">${esc(product.working_principle)}</p>
              </div>
            ` : ""}
            ${(product.components || []).length ? `
              <div class="reveal-block" style="--reveal-delay: 0.05s">
                ${eyebrow("MAIN COMPONENTS")}
                <ul class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5" data-testid="product-components">
                  ${product.components.map((c) => `
                    <li class="flex items-center gap-2.5 border border-steel px-4 py-3 text-sm text-navy">
                      ${I.svg("circle-check", 15, "text-royal shrink-0")} ${esc(c)}
                    </li>
                  `).join("")}
                </ul>
              </div>
            ` : ""}
            ${(product.applications || []).length ? `
              <div class="reveal-block" style="--reveal-delay: 0.05s">
                ${eyebrow("APPLICATIONS")}
                <div class="mt-4 flex flex-wrap gap-2" data-testid="product-applications">
                  ${product.applications.map((a) => `
                    <span class="border border-steel bg-lightblue/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-navy">${esc(a)}</span>
                  `).join("")}
                </div>
              </div>
            ` : ""}
            ${(product.customization || []).length ? `
              <div class="reveal-block" style="--reveal-delay: 0.05s">
                ${eyebrow("AVAILABLE CUSTOMIZATION")}
                <ul class="mt-4 space-y-2" data-testid="product-customization">
                  ${product.customization.map((c) => `
                    <li class="flex gap-2.5 items-start text-sm text-slate-700">
                      <span class="mt-[7px] h-1.5 w-1.5 bg-royal shrink-0"></span> ${esc(c)}
                    </li>
                  `).join("")}
                </ul>
              </div>
            ` : ""}
          </div>

          <div class="lg:col-span-5">
            <div class="border border-steel bg-white reveal-block" style="--reveal-delay: 0.1s" data-testid="product-specs-panel">
              <div class="bg-navy px-5 py-4 flex items-center justify-between">
                <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-white font-semibold">Technical Specifications</span>
                <span class="font-mono text-[10px] text-[#6FA8DC]">${esc(product.name.split(" ")[0].toUpperCase())}</span>
              </div>
              <div class="divide-y divide-steel">
                ${(product.specs || []).map((s, idx) => `
                  <div class="spec-row flex justify-between gap-4 px-5 py-3.5 transition-colors" data-testid="spec-item-${idx}">
                    <span class="font-mono text-[11px] uppercase tracking-wider text-slate-500">${esc(s.label)}</span>
                    <span class="font-mono text-xs text-right font-medium ${s.value === "Available on request" ? "text-slate-400 italic" : "text-navy"}">${esc(s.value)}</span>
                  </div>
                `).join("")}
                ${product.materials ? `
                  <div class="flex justify-between gap-4 px-5 py-3.5">
                    <span class="font-mono text-[11px] uppercase tracking-wider text-slate-500">Materials of Construction</span>
                    <span class="font-mono text-xs text-right font-medium text-navy">${esc(product.materials)}</span>
                  </div>
                ` : ""}
              </div>
              <div class="px-5 py-4 bg-lightblue/60 border-t border-steel">
                <p class="text-[11px] text-slate-600 leading-relaxed">Capacities and dimensions are customized per project. Specifications marked &ldquo;Available on request&rdquo; are shared against your requirement.</p>
              </div>
            </div>
            <div class="mt-6 border border-steel p-6 bg-lightblue/40 reveal-block" data-testid="product-enquiry-side">
              <h3 class="font-display font-bold text-navy">Need this machine for your plant?</h3>
              <p class="mt-2 text-[13px] text-slate-600 leading-relaxed mb-4">Share your product, capacity and layout — we will respond with a technical proposal and quotation.</p>
              ${productActions(product.name, product.slug, true)}
            </div>
          </div>
        </div>
      </section>

      ${related.length ? `
        <section class="bg-lightblue/50 border-t border-steel" data-testid="product-related-section">
          <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16">
            ${eyebrow("RELATED MACHINERY")}
            <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              ${related.map((p) => productCard(p)).join("")}
            </div>
            <div class="mt-8 pt-6 border-t border-steel flex flex-wrap items-center gap-2.5">
              <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 mr-2">Explore Further:</span>
              ${crossLinks.map((cl) => `<a href="${esc(routeHref(cl.to))}" class="px-3.5 py-2 border border-steel bg-white font-mono text-[10px] uppercase tracking-[0.14em] text-navy hover:border-royal hover:text-royal transition-colors">${esc(cl.label)}</a>`).join("")}
            </div>
          </div>
        </section>
      ` : ""}
      ${ctaSection()}
    </div>`;
  }

  let raisinTab = "flow";

  function renderRaisinPlant() {
    const raisinSeo = (D.seoPages && D.seoPages["/raisin-processing-plant"]) || {};
    const settings = getSettings();
    const waRaisinHref = `https://wa.me/${encodeURIComponent(settings.whatsapp_number)}?text=${encodeURIComponent("Hello Vertex Groups, I want a quotation for your Raisin Processing Plant / Machinery.")}`;
    const raisinCanon = canonicalUrl("/raisin-processing-plant");
    const raisinDesc = raisinSeo.description || "Turnkey 0.5-2.5 TPH raisin processing plants & machinery by Vertex Groups in Karad, Maharashtra, India: complete line, grading, sorting & Sortex integration.";
    setSeo({
      title: raisinSeo.title || "Raisin Processing Machinery & Plant India | Vertex Groups",
      description: raisinDesc,
      canonical: raisinCanon,
      image: D.images.raisinLineRender,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          orgJsonLd(),
          {
            "@type": "Product",
            name: "Complete Raisin Processing Plant & Machinery (0.5–2.5 TPH)",
            category: "Raisin Processing Machinery",
            description: "Complete 10-stage raisin processing line manufactured by Vertex Groups in Karad, Maharashtra, India: feed vibrator, elevator, cap steamer, de-stemming, dual aspiration system, SS 304 vibratory sizer/grader, color Sortex feeding & integration, C-type recycling conveyor, final collection conveyor, and 21.5 HP VFD control panel.",
            url: raisinCanon,
            image: [D.images.raisinLineRender, D.images.raisinHero],
            material: "SS 304 Food-Grade Contact Parts & Mild Steel Structure",
            brand: { "@type": "Brand", name: "Vertex Groups" },
            manufacturer: { "@id": `${SITE_ORIGIN}/#organization` }
          },
          buildBreadcrumbLd([{ name: "Home", path: "/" }, { name: "Raisin Processing Machinery & Plants", path: "/raisin-processing-plant" }])
        ]
      }
    });
    const machines = getProducts().filter((p) => p.division === "raisin");
    const getSpecVal = (m, key) => ((m.specs || []).find((s) => s.label.toLowerCase().includes(key)) || {}).value || "—";
    const stageSlugMap = {
      1: "feed-vibrator",
      2: "feed-elevator",
      3: "cap-steamer",
      4: "raisin-destemming-machine",
      5: "dual-aspiration-system",
      6: "sizer",
      7: "color-sortex-machine-integration",
      8: "c-type-recycling-conveyor",
      9: "final-grading-collection-conveyor",
      10: "control-panel-automation"
    };

    const flowDiagram = `<div class="border border-steel bg-white" data-testid="process-flow-diagram">
      <div class="border-b border-steel bg-navy px-5 py-4 flex items-center justify-between">
        <span class="font-mono text-[10px] uppercase tracking-[0.22em] text-white font-semibold">Complete Raisin Processing Line &mdash; 10-Stage Workflow <span class="text-[#6FA8DC] ml-2 hidden sm:inline">(Click any stage to inspect)</span></span>
        <span class="font-mono text-[10px] text-[#6FA8DC]">10 STAGES</span>
      </div>
      <div class="p-5 sm:p-8 bp-grid">
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3" id="raisin-flow-grid">
          ${D.flowStageLabels.map((label, idx) => `
            <div class="relative group reveal-block" style="--reveal-delay: ${(0.06 * idx).toFixed(2)}s" data-testid="flow-stage-${idx + 1}">
              <button type="button" data-jump-stage="${idx + 1}" class="w-full text-center border border-steel bg-white p-4 hover:border-royal hover:bg-lightblue transition-all h-full flow-stage-card ${idx === 0 ? "is-flow-active" : ""}">
                <div class="flow-stage-num mx-auto w-9 h-9 border-2 border-royal flex items-center justify-center font-mono font-bold text-royal text-sm group-hover:bg-royal group-hover:text-white transition-colors">${idx + 1}</div>
                <div class="mt-3 font-display font-bold text-[13px] text-navy leading-tight">${esc(label)}</div>
              </button>
              ${idx < D.flowStageLabels.length - 1 && (idx + 1) % 5 !== 0 ? I.svg("chevron-right", 16, "hidden sm:block absolute top-1/2 -right-[13px] -translate-y-1/2 text-royal z-10 pointer-events-none") : ""}
            </div>
          `).join("")}
        </div>
        <div class="mt-6 flex items-center gap-2 text-slate-500 font-mono text-[10px] uppercase tracking-[0.16em]">
          <span class="h-px flex-1 rule-dash"></span>
          <span class="text-center">Raw Material Feeding &rarr; Elevation &rarr; Cap Steaming &rarr; De-stemming &rarr; Cleaning &rarr; Aspiration &rarr; Sizing &rarr; Color Sorting &rarr; Recycling &amp; Re-sorting &rarr; Final Collection</span>
          <span class="h-px flex-1 rule-dash"></span>
        </div>
      </div>
    </div>`;

    const stageDetails = D.raisinStages.map((stage, idx) => {
      const targetSlug = stageSlugMap[stage.id];
      const matched = machines.find((m) => m.slug === targetSlug) || machines.find((m) => m.name.toLowerCase() === stage.machine.toLowerCase());
      const topSpecs = matched ? (matched.specs || []).filter((s) => s.value && s.value !== "Available on request").slice(0, 3) : [];
      return `<div id="stage-detail-card-${stage.id}" style="--reveal-delay: ${Math.min(0.04 * idx, 0.2).toFixed(2)}s" class="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-steel bg-white group reveal-block transition-colors duration-300" data-testid="stage-detail-${stage.id}">
        <div class="lg:col-span-2 bg-navy text-white p-6 flex lg:flex-col items-center lg:items-start justify-between gap-3">
          <span class="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6FA8DC]">Stage ${String(stage.id).padStart(2, "0")}</span>
          <span class="font-display font-extrabold text-3xl lg:text-4xl text-white/15">${String(stage.id).padStart(2, "0")}</span>
        </div>
        <div class="lg:col-span-7 p-6 sm:p-8">
          <h3 class="font-display font-bold text-xl text-navy tracking-tight">${esc(stage.name)}</h3>
          <div class="mt-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-royal font-semibold">${esc(stage.machine)}</div>
          <p class="mt-4 text-sm text-slate-600 leading-relaxed">${esc(stage.desc)}</p>
          ${topSpecs.length ? `
            <div class="mt-4 flex flex-wrap gap-2">
              ${topSpecs.map((s) => `<span class="border border-steel bg-lightblue/50 px-3 py-1.5 font-mono text-[10px] text-navy"><span class="text-slate-500 uppercase">${esc(s.label)}:</span> ${esc(s.value)}</span>`).join("")}
            </div>
          ` : ""}
          ${matched ? `
            <div class="mt-5 flex flex-wrap items-center gap-4">
              <a href="${esc(routeHref(productRoute(matched)))}" data-testid="stage-machine-link-${stage.id}" class="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold text-royal hover:text-navy transition-colors">
                View Machine Specifications ${I.svg("arrow-right", 13)}
              </a>
              <a href="${esc(routeHref("/contact?type=quote&product=" + encodeURIComponent(matched.slug) + "&interest=" + encodeURIComponent(matched.name)))}" class="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold text-navy hover:text-royal transition-colors">
                Enquire Now ${I.svg("file-text", 12)}
              </a>
            </div>
          ` : ""}
        </div>
        <div class="lg:col-span-3 bg-lightblue/60 border-t lg:border-t-0 lg:border-l border-steel p-5 flex items-center justify-center">
          ${matched && matched.image ? `
            <img src="${esc(matched.image)}" alt="${esc(stage.machine)} — Vertex Groups raisin processing machinery Karad Maharashtra" width="400" height="300" loading="lazy" decoding="async" class="max-h-44 w-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
          ` : I.svg("zap", 40, "text-royal/30")}
        </div>
      </div>`;
    }).join("");

    const machineGrid = `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 tab-panel-anim" data-testid="raisin-machines-grid">
      ${machines.map((m, idx) => `
        <a href="${esc(routeHref(productRoute(m)))}" data-testid="raisin-machine-card-${esc(m.slug)}" style="--reveal-delay: ${Math.min(0.04 * idx, 0.25).toFixed(2)}s" class="group block bg-white border border-steel hover:border-royal transition-colors h-full reveal-block">
          <div class="bg-lightblue/70 p-5 flex items-center justify-center h-48">
            <img src="${esc(m.image)}" alt="${esc(m.name)} — raisin processing machinery manufacturer Karad India" width="400" height="300" loading="lazy" decoding="async" class="max-h-40 w-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
          </div>
          <div class="p-4">
            <div class="font-mono text-[9px] uppercase tracking-[0.18em] text-royal">${esc(m.name.split(" ").slice(0, 2).join(" "))}</div>
            <h3 class="mt-1 font-display font-bold text-[15px] text-navy leading-snug">${esc(m.name)}</h3>
            <p class="mt-1.5 text-xs text-slate-600 line-clamp-2">${esc(m.tagline)}</p>
          </div>
        </a>
      `).join("")}
    </div>`;

    const gradingMachines = [
      {
        slug: "sizer",
        eyebrow: "RAISIN GRADING MACHINE",
        title: "Sizer (Multi-Grade Raisin Grader)",
        desc: "Separates cleaned and color-sorted raisins into commercial sizes — 9 no., 3 no., 1 no. or Jeera — across vibrating perforated SS 304 round-hole sieve decks (Ø 8 mm, Ø 6 mm, or custom holes per requirement). Size: 8'L × 4'W × 3'H, 1 HP (2 × 0.5 HP motors).",
        img: machines.find((m) => m.slug === "sizer")?.image || ""
      },
      {
        slug: "vibratory-grader",
        eyebrow: "RAISIN GRADING MACHINE",
        title: "Vibratory Raisin Grader",
        desc: "Stable multi-deck vibrating screener constructed in MS & SS 304 with perforated SS 304 screens for accurate size separation without berry damage. Dual 1 HP vibrating motors (2 nos.), 8'L × 4'W × 3'H footprint.",
        img: machines.find((m) => m.slug === "vibratory-grader")?.image || ""
      },
      {
        slug: "color-sortex-machine-integration",
        eyebrow: "RAISIN SORTING MACHINE",
        title: "Optical Color Sortex Integration",
        desc: "Complete Sortex integration with a 15'L × 2.6'W × 12'H food-grade PU Color Sortex Feeding Elevator (0.5 HP) and 6'L × 2'W × 12'H C-Type Recycling Conveyor (1 HP) to eject discolored berries and recycle rejects continuously.",
        img: machines.find((m) => m.slug === "color-sortex-machine-integration")?.image || ""
      },
      {
        slug: "dual-aspiration-system",
        eyebrow: "RAISIN CLEANING & SORTING",
        title: "Dual Aspiration Sorting System",
        desc: "Combined ID & FD fan aspiration system (12 HP, 8 motors, 17'L × 7'W × 13'H) with rotary airlock feeder that separates dust, leaves, stalks, stems, and lightweight unjuicy raisins prior to grading and Sortex.",
        img: machines.find((m) => m.slug === "dual-aspiration-system")?.image || ""
      }
    ];

    return `<div data-testid="raisin-plant-page">
      ${pageHero({
        eyebrowText: "RAISIN PROCESSING MACHINERY · KARAD, MAHARASHTRA, INDIA",
        title: "Raisin Processing Plant & Machinery Manufacturer.",
        sub: "Vertex Groups manufactures complete turnkey raisin processing lines (0.5–2.5 TPH) in Karad, Maharashtra, India — integrating feed vibrator, elevator, cap steamer, de-stemming, dual aspiration, SS 304 raisin grading machines, optical sorting conveyors, and central 21.5 HP VFD automation.",
        image: D.images.raisinHero,
        children: `<div class="mt-8 flex flex-wrap gap-3">
          <button type="button" id="raisin-flow-jump-btn" data-testid="raisin-flow-jump-btn" class="inline-flex items-center gap-2 bg-royal text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3.5 border border-royal hover:bg-white hover:text-navy hover:border-white transition-colors">
            ${I.svg("arrow-down", 14)} View Process Flow
          </button>
          <a href="${esc(routeHref("/contact?type=quote&interest=Raisin%20Processing%20Plant"))}" data-testid="raisin-quote-btn" class="inline-flex items-center gap-2 border border-white/30 text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3.5 hover:bg-white/10 transition-colors">
            ${I.svg("file-text", 14)} Request Plant Quote
          </a>
          <a href="${esc(waRaisinHref)}" target="_blank" rel="noopener noreferrer" data-testid="raisin-whatsapp-btn" class="inline-flex items-center gap-2 bg-[#128C4A] text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3.5 hover:bg-[#0d7a3f] transition-colors">
            ${I.svg("message-circle", 14)} WhatsApp Enquiry
          </a>
        </div>`
      })}

      <section class="bg-white border-b border-steel" data-testid="raisin-intro">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-5 reveal-block">
            ${eyebrow("MANUFACTURED IN KARAD, MAHARASHTRA")}
            <h2 class="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-navy leading-tight">Complete Raisin Processing Line. Ten Coordinated Stages.</h2>
            <p class="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">Engineered at our facility in Karad, Maharashtra, India, our turnkey raisin processing machinery handles Raw Material Feeding &rarr; Elevation &rarr; Cap Steaming &rarr; De-stemming &rarr; Cleaning &rarr; Dual Aspiration &rarr; Sizing &rarr; Color Sorting &rarr; Recycling &amp; Re-sorting &rarr; Final Collection under one central VFD control panel.</p>
            <p class="mt-3 text-sm text-slate-600 leading-relaxed">Built with SS 304 food-grade contact parts, food-grade PU belts, and heavy-duty MS frames, our lines serve raisin processors across Karad, Sangli, Tasgaon, Satara, Solapur, Kolhapur, Nashik, Pune, and India.</p>
            <div class="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-px bg-steel border border-steel text-center">
              ${[
                ["0.5–2.5 TPH", "Verified Plant Capacity", 2.5, " TPH", 1, "0.5–"],
                ["20–40 HP", "Plant Power (Config.)", 40, " HP", 0, "20–"],
                ["≈70′L × 7′W × 13′H", "Plant Footprint (Approx.)"],
                ["21.5 HP · 3 VFD", "Standard Line Panel"]
              ].map(([k, v, num, suffix, dec, prefix]) => `
                <div class="bg-white px-3 py-4">
                  <div class="font-display font-extrabold text-navy text-base sm:text-lg" ${num != null ? `data-count-target="${num}" data-count-prefix="${esc(prefix || "")}" data-count-suffix="${esc(suffix || "")}" data-count-decimals="${dec || 0}"` : ""}>${esc(k)}</div>
                  <div class="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">${esc(v)}</div>
                </div>
              `).join("")}
            </div>
          </div>
          <div class="lg:col-span-7 reveal-block" style="--reveal-delay: 0.1s">
            <div class="tick-plus border border-steel bg-lightblue/50 p-4 sm:p-6">
              <img src="${esc(D.images.raisinLineRender)}" alt="Complete Vertex Groups raisin processing plant line — feed elevator, cap steamer, dual aspiration, grading and Sortex conveyors" width="1200" height="750" loading="eager" decoding="async" class="w-full object-contain" data-testid="raisin-line-render" />
            </div>
            <p class="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Complete raisin processing line &mdash; Vertex Groups machinery, Karad, Maharashtra</p>
          </div>
        </div>
      </section>

      <section class="bg-lightblue/40 bp-grid border-b border-steel" data-testid="raisin-grading-sorting">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          ${sectionHeading({
            eyebrowText: "GRADING & SORTING SYSTEMS",
            title: "Raisin Grading Machines & Optical Sorting Lines.",
            sub: "Precision size separation, dual-fan aspiration cleaning, and continuous optical Color Sortex recycling loops built for consistent export-grade raisin quality."
          })}
          <div class="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            ${gradingMachines.map((gm, idx) => `
              <div class="border border-steel bg-white grid grid-cols-1 sm:grid-cols-12 overflow-hidden hover:border-royal transition-colors reveal-block" style="--reveal-delay: ${(0.06 * idx).toFixed(2)}s">
                <div class="sm:col-span-4 bg-lightblue/70 p-4 flex items-center justify-center">
                  ${gm.img ? `<img src="${esc(gm.img)}" alt="${esc(gm.title)} — Vertex Groups Maharashtra" width="400" height="300" loading="lazy" decoding="async" class="max-h-36 w-auto object-contain mix-blend-multiply" />` : ""}
                </div>
                <div class="sm:col-span-8 p-6 flex flex-col justify-between">
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-[0.18em] text-royal font-semibold">${esc(gm.eyebrow)}</div>
                    <h3 class="mt-1.5 font-display font-bold text-lg text-navy leading-snug">${esc(gm.title)}</h3>
                    <p class="mt-2.5 text-[13px] text-slate-600 leading-relaxed">${esc(gm.desc)}</p>
                  </div>
                  <div class="mt-4 flex flex-wrap gap-4">
                    <a href="${esc(routeHref("/products/" + gm.slug))}" class="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-royal hover:text-navy transition-colors">
                      Full Machine Specs ${I.svg("arrow-right", 12)}
                    </a>
                    <a href="${esc(routeHref("/contact?type=quote&product=" + gm.slug + "&interest=" + encodeURIComponent(gm.title)))}" class="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-navy hover:text-royal transition-colors">
                      Request Quote ${I.svg("file-text", 12)}
                    </a>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <section id="process-flow" class="bg-lightblue/50 bp-grid" data-testid="raisin-flow-section">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            ${sectionHeading({
              eyebrowText: "PROCESS",
              title: "The Raisin Processing Workflow.",
              sub: "Ten coordinated stages take raw raisins from the feed hopper to graded output — with rejected material automatically recycled for re-sorting."
            })}
            <div class="flex border border-steel bg-white shrink-0" data-testid="raisin-view-tabs">
              <button type="button" data-raisin-tab="flow" data-testid="raisin-tab-flow" class="px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors ${raisinTab === "flow" ? "bg-navy text-white" : "text-navy hover:bg-lightblue"}">Process Flow</button>
              <button type="button" data-raisin-tab="machines" data-testid="raisin-tab-machines" class="px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors ${raisinTab === "machines" ? "bg-navy text-white" : "text-navy hover:bg-lightblue"}">Line Machines (${machines.length})</button>
            </div>
          </div>
          <div class="mt-12" id="raisin-tab-content">
            ${raisinTab === "flow" ? `<div class="tab-panel-anim">${flowDiagram}<div class="mt-8 space-y-5" data-testid="raisin-stages-list">${stageDetails}</div></div>` : machineGrid}
          </div>
        </div>
      </section>

      <section class="bg-white border-t border-steel" data-testid="raisin-all-machines-showcase">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          ${sectionHeading({
            eyebrowText: "INDIVIDUAL RAISIN LINE MACHINES",
            title: "All 16 Raisin Processing Machines in Our Range.",
            sub: "Click any machine below to inspect its full components, materials of construction, dimensions, motor HP, and customization options."
          })}
          <div class="mt-10">${machineGrid}</div>
        </div>
      </section>

      <section class="bg-lightblue/40 border-t border-steel" data-testid="raisin-turnkey">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div class="lg:col-span-6 reveal-block">
            ${eyebrow("TURNKEY SOLUTIONS · INDIA & MAHARASHTRA")}
            <h2 class="mt-4 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-navy leading-tight">Complete Raisin Processing Solutions.</h2>
            <p class="mt-5 text-sm sm:text-base text-slate-600 leading-relaxed">Beyond standalone raisin cleaning, grading, and sorting machines, Vertex Groups engineers complete turnkey raisin processing plants from Karad, Maharashtra — customized plant layouts, single-source machinery supply, automation, and commissioning support across India.</p>
            <ul class="mt-7 space-y-3.5" data-testid="raisin-turnkey-list">
              ${[
                "Capacity range from 0.5 TPH to 2.5 TPH (20–40 HP configurable total plant power)",
                "Standard line utility control panel: 21.5 HP with 3 nos. VFD three-drive automation",
                "SS 304 food-contact sections, round-hole perforated sieves (Ø 8 mm / Ø 6 mm) & PU belts",
                "Color Sortex integration with 15' feeding elevator and C-type reject recycling loop",
                "In-house laser cutting, CNC bending, assembly, trial runs & commissioning support in Karad"
              ].map((item) => `
                <li class="flex gap-3 items-start">
                  <span class="mt-1 h-2 w-2 bg-royal shrink-0"></span>
                  <span class="text-sm text-slate-700 leading-relaxed">${esc(item)}</span>
                </li>
              `).join("")}
            </ul>
            <div class="mt-8 flex flex-wrap gap-3">
              <a href="${esc(routeHref("/contact?type=quote&interest=Raisin%20Processing%20Plant"))}" data-testid="raisin-turnkey-quote-btn" class="inline-flex items-center gap-2 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-7 py-4 border border-navy hover:bg-royal hover:border-royal transition-colors">
                Plan Your Plant With Us ${I.svg("arrow-right", 14)}
              </a>
              <a href="${esc(waRaisinHref)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 bg-[#128C4A] text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-7 py-4 hover:bg-[#0d7a3f] transition-colors">
                ${I.svg("message-circle", 14)} WhatsApp Team
              </a>
            </div>
          </div>
          <div class="lg:col-span-6 space-y-6">
            ${D.brochures.slice(0, 4).map((b, idx) => `
              <div class="border border-steel bg-white reveal-block" style="--reveal-delay: ${(0.08 + 0.05 * idx).toFixed(2)}s" data-testid="raisin-brochure-reference-${idx}">
                <div class="border-b border-steel bg-navy px-5 py-3.5 flex items-center justify-between">
                  <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-white font-semibold">${esc(b.title)}</span>
                </div>
                <button type="button" data-brochure-idx="${idx}" class="block w-full p-3 bg-lightblue/40 hover:bg-lightblue/70 transition-colors cursor-zoom-in raisin-brochure-btn" data-testid="raisin-brochure-link-${idx}">
                  <img src="${esc(b.url)}" alt="${esc(b.title)} — ${esc(b.caption)}" width="1400" height="933" loading="lazy" decoding="async" class="w-full border border-steel" />
                </button>
                <p class="px-5 py-4 text-xs text-slate-600 leading-relaxed border-t border-steel">${esc(b.caption)}. Click to enlarge.</p>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="bg-obsidian bp-grid-dark" data-testid="raisin-specs-section">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          ${sectionHeading({
            light: true,
            eyebrowText: "SPECIFICATIONS",
            title: "Line Machinery — Verified Specifications.",
            sub: "Published machine specifications from the Vertex Groups machinery catalogue. Plant-level throughput (0.5–2.5 TPH) and floor layouts are tailored to your project."
          })}
          <div class="mt-10 overflow-x-auto border border-white/10 reveal-block" style="--reveal-delay: 0.1s">
            <table class="w-full min-w-[760px] text-left" data-testid="raisin-specs-table">
              <thead>
                <tr class="bg-white/[0.05] border-b border-white/10">
                  ${["Machine", "Material", "Motor / Power", "Dimensions / Notes"].map((h) => `<th class="px-5 py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#6FA8DC] font-semibold">${esc(h)}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${machines.filter((m) => (m.specs || []).length > 0).map((m) => {
                  const mat = getSpecVal(m, "material");
                  const motor = getSpecVal(m, "motor") !== "—" ? getSpecVal(m, "motor") : getSpecVal(m, "total power");
                  const size = getSpecVal(m, "size") !== "—" ? getSpecVal(m, "size") : (getSpecVal(m, "vibrator size") !== "—" ? getSpecVal(m, "vibrator size") : (getSpecVal(m, "elevator size") !== "—" ? getSpecVal(m, "elevator size") : getSpecVal(m, "operation")));
                  return `<tr class="border-b border-white/5 hover:bg-white/[0.03] transition-colors" data-testid="spec-row-${esc(m.slug)}">
                    <td class="px-5 py-4"><a href="${esc(routeHref(productRoute(m)))}" class="font-display font-bold text-sm text-white hover:text-[#6FA8DC] transition-colors">${esc(m.name)}</a></td>
                    <td class="px-5 py-4 font-mono text-xs text-silver">${esc(mat)}</td>
                    <td class="px-5 py-4 font-mono text-xs text-silver">${esc(motor)}</td>
                    <td class="px-5 py-4 font-mono text-xs text-silver">${esc(size)}</td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
          <div class="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-2.5">
            <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-silver/70 mr-2">Related Machinery &amp; Fabrication:</span>
            ${[
              ["Food Processing Machinery", "/food-processing-solutions"],
              ["SS 304 Industrial Storage Tanks", "/products/ss-storage-tanks"],
              ["Industrial Food Conveyors", "/products/industrial-food-conveyors"],
              ["Stainless Steel Fabrication", "/services/stainless-steel-fabrication"],
              ["Fiber Laser Cutting Karad", "/services/fiber-laser-cutting"],
              ["Full Product Catalogue", "/products"]
            ].map(([lbl, path]) => `<a href="${esc(routeHref(path))}" class="px-3.5 py-2 border border-white/15 bg-white/[0.04] font-mono text-[10px] uppercase tracking-[0.14em] text-silver hover:border-[#6FA8DC] hover:text-white transition-colors">${esc(lbl)}</a>`).join("")}
          </div>
        </div>
      </section>
      ${ctaSection()}
    </div>`;
  }

  let foodTab = "food";

  function renderFoodProcessing() {
    const foodSeo = (D.seoPages && D.seoPages["/food-processing-solutions"]) || {};
    setSeo({
      title: foodSeo.title || "Food Processing Machinery Manufacturer India | Vertex Groups",
      description: foodSeo.description || "Turnkey food processing plants in India by Vertex Groups: mango pulp, tomato ketchup, potato chips, jaggery, washing, cutting, dehydration & SS 304 systems.",
      canonical: canonicalUrl("/food-processing-solutions"),
      image: D.images.foodHero,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "CollectionPage", name: "Food Processing Solutions & Machinery", url: canonicalUrl("/food-processing-solutions"), isPartOf: { "@id": `${SITE_ORIGIN}/#website` } },
          buildBreadcrumbLd([{ name: "Home", path: "/" }, { name: "Food Processing Solutions", path: "/food-processing-solutions" }])
        ]
      }
    });
    const list = getProducts().filter((p) => p.division === foodTab);
    return `<div data-testid="food-processing-page">
      ${pageHero({
        eyebrowText: "FOOD PROCESSING",
        title: "Food Processing Solutions.",
        sub: "Complete plants and machinery for fruit, vegetable and dry fruit processing — raisin processing lines, mango pulp, tomato ketchup, potato chips, jaggery, washing, cutting, dehydration, grading and conveying.",
        image: D.images.foodHero
      })}
      ${marquee(false)}
      <section class="bg-white border-b border-steel" data-testid="food-intro">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          ${sectionHeading({
            eyebrowText: "ENGINEERING FOR FOOD",
            title: "Built for Hygiene. Engineered for Output.",
            sub: "Vertex Groups combines established food-processing machinery experience with in-house fabrication to deliver plants that run real production."
          })}
          <div class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-px bg-steel border border-steel">
            ${D.foodIntroCards.map((c, idx) => `
              <div class="bg-white p-7 h-full hover:bg-navy group transition-colors duration-300 reveal-block" style="--reveal-delay: ${(0.07 * idx).toFixed(2)}s" data-testid="food-intro-card-${idx}">
                <span class="font-mono text-xs text-royal tracking-[0.2em] group-hover:text-[#6FA8DC] transition-colors">0${idx + 1}</span>
                <h3 class="mt-4 font-display font-bold text-lg text-navy tracking-tight group-hover:text-white transition-colors">${esc(c.title)}</h3>
                <p class="mt-3 text-[13px] text-slate-600 leading-relaxed group-hover:text-silver transition-colors">${esc(c.desc)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
      <section class="bg-lightblue/50 bp-grid" data-testid="food-catalogue">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            ${sectionHeading({ eyebrowText: "MACHINERY CATALOGUE", title: "Food Processing Machinery & Plants." })}
            <div class="flex border border-steel bg-white shrink-0" data-testid="food-division-tabs">
              <button type="button" data-food-tab="food" data-testid="food-tab-processing" class="px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors ${foodTab === "food" ? "bg-navy text-white" : "text-navy hover:bg-lightblue"}">Food Processing</button>
              <button type="button" data-food-tab="raisin" data-testid="food-tab-raisin" class="px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors ${foodTab === "raisin" ? "bg-navy text-white" : "text-navy hover:bg-lightblue"}">Raisin Machinery</button>
            </div>
          </div>
          <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 tab-panel-anim" data-testid="food-products-grid">
            ${list.map((p, idx) => `<div class="reveal-block" style="--reveal-delay: ${Math.min(0.04 * idx, 0.25).toFixed(2)}s">${productCard(p)}</div>`).join("")}
          </div>
          <div class="mt-10 pt-6 border-t border-steel flex flex-wrap items-center gap-2.5">
            <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 mr-2">Related Plants &amp; Tanks:</span>
            <a href="${esc(routeHref("/raisin-processing-plant"))}" class="px-3.5 py-2 border border-steel bg-white font-mono text-[10px] uppercase tracking-[0.14em] text-navy hover:border-royal hover:text-royal transition-colors">Turnkey Raisin Plants</a>
            <a href="${esc(routeHref("/products/ss-storage-tanks"))}" class="px-3.5 py-2 border border-steel bg-white font-mono text-[10px] uppercase tracking-[0.14em] text-navy hover:border-royal hover:text-royal transition-colors">SS 304 Storage Tanks</a>
            <a href="${esc(routeHref("/services/stainless-steel-fabrication"))}" class="px-3.5 py-2 border border-steel bg-white font-mono text-[10px] uppercase tracking-[0.14em] text-navy hover:border-royal hover:text-royal transition-colors">SS 304 Food-Grade Fabrication</a>
          </div>
        </div>
      </section>
      ${ctaSection()}
    </div>`;
  }

  function renderFabrication() {
    const fabSeo = (D.seoPages && D.seoPages["/fabrication"]) || {};
    setSeo({
      title: fabSeo.title || "Industrial Fabrication & CNC Laser Cutting | Vertex Groups",
      description: fabSeo.description || "Industrial fabrication in Maharashtra by Vertex Groups, Karad: 3 kW fiber laser cutting, 80-100 Ton CNC press brake bending, SS 304 & MS structural work.",
      canonical: canonicalUrl("/fabrication"),
      image: D.images.fabHero,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Service",
            name: "Industrial Fabrication, Fiber Laser Cutting & CNC Press Brake Bending",
            serviceType: "Industrial Fabrication",
            url: canonicalUrl("/fabrication"),
            provider: { "@id": `${SITE_ORIGIN}/#organization` },
            areaServed: ["Karad", "Satara", "Sangli", "Kolhapur", "Pune", "Nashik", "Maharashtra", "India"]
          },
          buildBreadcrumbLd([{ name: "Home", path: "/" }, { name: "Fabrication & Engineering", path: "/fabrication" }])
        ]
      }
    });
    const fabProducts = getProducts().filter((p) => p.division === "fabrication");
    return `<div data-testid="fabrication-page">
      ${pageHero({
        eyebrowText: "FABRICATION & ENGINEERING",
        title: "Fabrication & Engineering.",
        sub: "CNC fiber laser cutting, press brake bending, sheet metal fabrication, stainless steel and mild steel manufacturing, and custom engineering — precision metalwork under one roof.",
        image: D.images.fabHero
      })}
      <section class="bg-white border-b border-steel" data-testid="fab-intro">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div class="lg:col-span-5 reveal-block">
            ${sectionHeading({
              eyebrowText: "METALWORK DIVISION",
              title: "From Sheet to Structure — Precision at Every Step.",
              sub: "Laser-cut profiles, CNC-formed parts, welded fabrications and finished assemblies — our fabrication division supports both our own machinery manufacturing and direct customer jobs."
            })}
          </div>
          <div class="lg:col-span-7 reveal-block">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-px bg-steel border border-steel" data-testid="fab-stats">
              ${[
                ["3 kW", "Fiber Laser (1–6 kW)", 3, " kW", 0],
                ["MS 20 mm", "SS 12 mm Cutting", 20, " mm", 0, "MS "],
                ["80–100 T", "CNC Press Brake", 100, " T", 0, "80–"],
                ["3200 mm", "Bending Length", 3200, " mm", 0]
              ].map(([k, v, num, suffix, dec, prefix]) => `
                <div class="bg-white p-5 text-center">
                  <div class="font-display font-extrabold text-navy text-xl" data-count-target="${num}" data-count-prefix="${esc(prefix || "")}" data-count-suffix="${esc(suffix)}" data-count-decimals="${dec}">${esc(k)}</div>
                  <div class="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">${esc(v)}</div>
                </div>
              `).join("")}
            </div>
            <p class="mt-5 text-sm text-slate-600 leading-relaxed">Laser power 3 kW (options 1–6 kW) with a 3015 cutting bed (3000 &times; 1500 mm), cutting MS up to 20 mm and SS up to 12 mm; CNC press brake 80–100 ton (options 50–200 ton) with 2500–3200 mm bending length (up to 4000 mm) and Delem / ESA / Cybelec control. Send us your DXF / CAD drawing or component requirement — every quote is based on your actual part.</p>
            <a href="${esc(routeHref("/contact?type=quote&interest=Fiber%20Laser%20Cutting"))}" data-testid="fab-quote-btn" class="mt-6 inline-flex items-center gap-2 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3.5 border border-navy hover:bg-royal hover:border-royal transition-colors">
              Submit a Fabrication Job ${I.svg("arrow-right", 14)}
            </a>
          </div>
        </div>
      </section>
      <section class="bg-lightblue/50 bp-grid" data-testid="fab-services">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          ${sectionHeading({ eyebrowText: "SERVICES", title: "Six Fabrication Services." })}
          <div class="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="fab-services-grid">
            ${D.fabServices.map((srv, idx) => {
              const prod = fabProducts.find((p) => p.slug === srv.slug);
              return `<a href="${esc(routeHref("/services/" + srv.slug))}" data-testid="service-card-${esc(srv.slug)}" style="--reveal-delay: ${(0.06 * idx).toFixed(2)}s" class="group block bg-white border border-steel hover:border-royal transition-colors overflow-hidden h-full reveal-block">
                <div class="relative h-44 overflow-hidden">
                  <img src="${esc(srv.image)}" alt="${esc(prod ? prod.name : srv.slug)} service at Vertex Groups, Karad" width="800" height="450" loading="lazy" decoding="async" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div class="absolute inset-0 bg-gradient-to-t from-navy/70 to-transparent"></div>
                  <span class="absolute top-3 left-3 bg-navy/85 text-white font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-1">Service ${esc(srv.num)}</span>
                  ${I.svg("arrow-up-right", 18, "absolute bottom-3 right-3 text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5")}
                </div>
                <div class="p-5">
                  <h3 class="font-display font-bold text-lg text-navy tracking-tight">${esc(prod ? prod.name : srv.slug)}</h3>
                  <p class="mt-2 text-[13px] text-slate-600 leading-relaxed line-clamp-2">${esc(prod ? prod.tagline : "")}</p>
                  <div class="mt-4 h-[2px] w-10 bg-royal group-hover:w-full transition-all duration-500"></div>
                </div>
              </a>`;
            }).join("")}
          </div>
          <div class="mt-10 pt-6 border-t border-steel flex flex-wrap items-center gap-2.5">
            <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 mr-2">Related Fabricated Products:</span>
            <a href="${esc(routeHref("/products/ss-storage-tanks"))}" class="px-3.5 py-2 border border-steel bg-white font-mono text-[10px] uppercase tracking-[0.14em] text-navy hover:border-royal hover:text-royal transition-colors">SS 304 Storage Tanks</a>
            <a href="${esc(routeHref("/products/ms-storage-tanks"))}" class="px-3.5 py-2 border border-steel bg-white font-mono text-[10px] uppercase tracking-[0.14em] text-navy hover:border-royal hover:text-royal transition-colors">MS Storage Tanks</a>
            <a href="${esc(routeHref("/products/industrial-platforms"))}" class="px-3.5 py-2 border border-steel bg-white font-mono text-[10px] uppercase tracking-[0.14em] text-navy hover:border-royal hover:text-royal transition-colors">Industrial Platforms</a>
            <a href="${esc(routeHref("/infrastructure"))}" class="px-3.5 py-2 border border-steel bg-white font-mono text-[10px] uppercase tracking-[0.14em] text-navy hover:border-royal hover:text-royal transition-colors">Shop-Floor Infrastructure</a>
          </div>
        </div>
      </section>
      ${ctaSection()}
    </div>`;
  }

  function renderInfrastructure() {
    const infraSeo = (D.seoPages && D.seoPages["/infrastructure"]) || {};
    setSeo({
      title: infraSeo.title || "Manufacturing Infrastructure & Shop Floor | Vertex Groups",
      description: infraSeo.description || "Explore Vertex Groups' Karad manufacturing facility: CNC fiber laser cutting, press brake bending, SS/MS welding, trial runs & dimensional quality checks.",
      canonical: canonicalUrl("/infrastructure"),
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebPage", name: "Manufacturing Infrastructure — Vertex Groups", url: canonicalUrl("/infrastructure") },
          buildBreadcrumbLd([{ name: "Home", path: "/" }, { name: "Infrastructure", path: "/infrastructure" }])
        ]
      }
    });
    const infraIcons = ["scan", "cog", "flame", "wrench", "square-check-big", "drafting-compass"];
    return `<div data-testid="infrastructure-page">
      ${pageHero({
        eyebrowText: "INFRASTRUCTURE",
        title: "Infrastructure & Manufacturing Capabilities.",
        sub: "Cutting, bending, welding, assembly and inspection — an integrated manufacturing setup in Karad, Maharashtra built for machinery and industrial fabrication.",
        image: D.images.aboutHero
      })}
      <section class="bg-white border-b border-steel" data-testid="infra-capabilities">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          ${sectionHeading({
            eyebrowText: "SHOP-FLOOR CAPABILITIES",
            title: "Everything Under One Roof.",
            sub: "Our Karad facility brings the complete fabrication chain in-house — so quality, tolerances and timelines stay under our control."
          })}
          <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-steel border border-steel" data-testid="infra-grid">
            ${D.capabilities.map((cap, i) => `
              <div class="bg-white p-7 h-full group hover:bg-navy transition-colors duration-300 reveal-block" style="--reveal-delay: ${(0.06 * i).toFixed(2)}s" data-testid="infra-card-${i}">
                <div class="flex items-center justify-between">
                  ${I.svg(infraIcons[i % infraIcons.length], 24, "text-royal group-hover:text-[#6FA8DC] transition-colors", 1.6)}
                  <span class="font-mono text-xs text-silver group-hover:text-white/40 transition-colors">${String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 class="mt-5 font-display font-bold text-lg text-navy tracking-tight group-hover:text-white transition-colors">${esc(cap.title)}</h3>
                <p class="mt-3 text-[13px] text-slate-600 leading-relaxed group-hover:text-silver transition-colors">${esc(cap.desc)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
      <section class="bg-lightblue/50 bp-grid" data-testid="infra-gallery">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            ${sectionHeading({ eyebrowText: "THE FACILITY", title: "Inside the Works." })}
            <p class="max-w-md text-xs text-slate-500 leading-relaxed lg:text-right" data-testid="infra-imagery-note">Images below are illustrative industrial stock imagery. Actual photographs of the Vertex Groups facility will replace them as they are added by the admin team — we do not present stock photos as our real factory.</p>
          </div>
          <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" data-testid="infra-photo-grid">
            ${D.infraGallery.map((g, i) => `
              <figure class="group border border-steel bg-white overflow-hidden reveal-block" style="--reveal-delay: ${(0.06 * i).toFixed(2)}s" data-testid="infra-photo-${i}">
                <div class="h-52 overflow-hidden">
                  <img src="${esc(g.image)}" alt="${esc(g.title)} — ${esc(g.note)}" loading="lazy" decoding="async" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <figcaption class="p-4">
                  <div class="font-display font-bold text-sm text-navy">${esc(g.title)}</div>
                  <div class="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-slate-400">${esc(g.note)}</div>
                </figcaption>
              </figure>
            `).join("")}
          </div>
        </div>
      </section>
      <section class="bg-obsidian bp-grid-dark" data-testid="infra-quality">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div class="lg:col-span-6 reveal-block">
            <div class="clip-corner border border-white/15 overflow-hidden">
              <img src="${esc(D.images.qualityInspect)}" alt="Dimensional quality inspection of fabricated components — Vertex Groups" loading="lazy" decoding="async" class="w-full aspect-[4/3] object-cover" />
            </div>
          </div>
          <div class="lg:col-span-6 reveal-block" style="--reveal-delay: 0.1s">
            ${sectionHeading({
              light: true,
              eyebrowText: "QUALITY ENGINEERING",
              title: "Inspected Before It Ships.",
              sub: "Dimensional checks, weld inspection and machine trial runs are part of our standard dispatch process — every machine is verified on the shop floor before it reaches your site."
            })}
            <ul class="mt-8 space-y-3" data-testid="infra-quality-list">
              ${[
                "Dimensional verification of fabricated parts and assemblies",
                "Weld quality inspection — food-grade finishes where required",
                "Trial runs of machinery prior to dispatch",
                "Documentation support for installation and commissioning"
              ].map((item) => `
                <li class="flex gap-3 items-start text-sm text-silver">
                  <span class="mt-1.5 h-2 w-2 bg-royal shrink-0"></span> ${esc(item)}
                </li>
              `).join("")}
            </ul>
            <a href="${esc(routeHref("/contact"))}" data-testid="infra-visit-btn" class="mt-8 inline-flex items-center gap-2 border border-white/30 text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-7 py-4 hover:bg-white/10 transition-colors">
              Plan a Facility Visit ${I.svg("arrow-right", 14)}
            </a>
          </div>
        </div>
      </section>
      ${ctaSection()}
    </div>`;
  }

  let projectsCategory = "All";

  function renderProjects() {
    const projSeo = (D.seoPages && D.seoPages["/projects"]) || {};
    setSeo({
      title: projSeo.title || "Industrial Projects & Machinery Gallery | Vertex Groups",
      description: projSeo.description || "View Vertex Groups' industrial projects in Maharashtra: raisin plants, food processing lines, laser cutting & SS fabrication, plus Technotech Engineers legacy.",
      canonical: canonicalUrl("/projects"),
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "CollectionPage", name: "Projects & Machinery Gallery", url: canonicalUrl("/projects") },
          buildBreadcrumbLd([{ name: "Home", path: "/" }, { name: "Projects & Gallery", path: "/projects" }])
        ]
      }
    });
    const cats = ["All", "Raisin Processing Plants", "Food Processing Machinery", "Industrial Fabrication", "Laser Cutting Projects", "Stainless Steel Fabrication", "Customized Engineering Projects"];
    const all = getProjects();
    const list = projectsCategory === "All" ? all : all.filter((p) => p.category === projectsCategory);
    window.__projectsList = list;

    return `<div data-testid="projects-page">
      ${pageHero({
        eyebrowText: "PORTFOLIO",
        title: "Projects & Gallery.",
        sub: "Our engineering experience — built on real industrial projects. Raisin processing plants, food processing machinery, fabrication and laser cutting work from the Vertex Groups shop floor and the Technotech Engineers legacy portfolio.",
        image: D.images.legacyBay
      })}
      <section class="bg-obsidian border-b border-white/10" data-testid="projects-legacy-banner">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-10 reveal-block">
          <h2 class="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white" data-testid="projects-legacy-title">OUR ENGINEERING EXPERIENCE — BUILT ON REAL INDUSTRIAL PROJECTS</h2>
          <p class="mt-3 max-w-3xl text-sm text-silver leading-relaxed">${esc(D.legacyNote)}</p>
        </div>
      </section>
      <section class="bg-lightblue/50 bp-grid border-b border-steel" data-testid="projects-filters">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-8">
          <div class="flex flex-wrap gap-2" data-testid="project-category-filters">
            ${cats.map((c) => `
              <button type="button" data-proj-cat="${esc(c)}" data-testid="project-filter-${c.toLowerCase().replace(/[^a-z]+/g, "-")}" class="px-4 py-2.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] font-semibold border transition-colors ${projectsCategory === c ? "bg-navy text-white border-navy" : "bg-white text-navy border-steel hover:border-royal"}">${esc(c)}</button>
            `).join("")}
          </div>
        </div>
      </section>
      <section class="bg-white">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          ${list.length === 0 ? `
            <div class="py-20 text-center border border-dashed border-steel" data-testid="projects-empty">
              <p class="font-display font-bold text-navy text-lg">No projects in this category yet</p>
              <p class="mt-2 text-sm text-slate-500">New project photographs are added regularly by the admin team.</p>
            </div>
          ` : `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8" data-testid="projects-grid">
              ${list.map((proj, pIdx) => `
                <article class="group border border-steel bg-white hover:border-royal transition-colors reveal-block" style="--reveal-delay: ${Math.min(0.05 * pIdx, 0.25).toFixed(2)}s" data-testid="project-card-${esc(proj.slug)}">
                  <div class="relative overflow-hidden">
                    <button type="button" data-proj-idx="${pIdx}" data-img-idx="0" class="block w-full cursor-zoom-in proj-lb-btn" data-testid="project-image-btn-${esc(proj.slug)}">
                      <img src="${esc((proj.images || [])[0] || "")}" alt="${esc(proj.title)} — Vertex Groups project" loading="lazy" decoding="async" class="w-full aspect-[16/10] object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                    </button>
                    <span class="absolute top-3 left-3 bg-navy/90 text-white font-mono text-[9px] uppercase tracking-[0.16em] px-2.5 py-1">${esc(proj.category)}</span>
                    ${proj.legacy ? `<span class="absolute top-3 right-3 bg-obsidian/90 text-silver font-mono text-[9px] uppercase tracking-[0.16em] px-2.5 py-1" data-testid="project-legacy-badge-${esc(proj.slug)}">Legacy &middot; Technotech Engineers</span>` : ""}
                  </div>
                  <div class="p-6">
                    <h3 class="font-display font-bold text-lg text-navy tracking-tight">${esc(proj.title)}</h3>
                    <p class="mt-2.5 text-[13px] text-slate-600 leading-relaxed">${esc(proj.description)}</p>
                    <div class="mt-5 pt-4 border-t border-steel grid grid-cols-1 gap-2.5">
                      <div>
                        <span class="font-mono text-[10px] uppercase tracking-[0.16em] text-royal">Scope of Work</span>
                        <p class="mt-1 text-xs text-slate-600 leading-relaxed">${esc(proj.scope)}</p>
                      </div>
                      <div>
                        <span class="font-mono text-[10px] uppercase tracking-[0.16em] text-royal">Technical Information</span>
                        <p class="mt-1 text-xs text-slate-600 leading-relaxed">${esc(proj.technical)}</p>
                      </div>
                    </div>
                    ${(proj.images || []).length > 1 ? `
                      <div class="mt-4 flex gap-2" data-testid="project-thumbs-${esc(proj.slug)}">
                        ${proj.images.map((img, iIdx) => `
                          <button type="button" data-proj-idx="${pIdx}" data-img-idx="${iIdx}" data-testid="project-thumb-${esc(proj.slug)}-${iIdx}" class="border border-steel hover:border-royal transition-colors proj-lb-btn">
                            <img src="${esc(img)}" alt="${esc(proj.title)} image ${iIdx + 1} — Vertex Groups" loading="lazy" decoding="async" class="h-14 w-16 object-cover" />
                          </button>
                        `).join("")}
                      </div>
                    ` : ""}
                  </div>
                </article>
              `).join("")}
            </div>
          `}
        </div>
      </section>
      <section class="bg-obsidian bp-grid-dark" data-testid="brochure-gallery">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          ${sectionHeading({
            light: true,
            eyebrowText: "OFFICIAL REFERENCES",
            title: "Vertex Groups Machinery Panels & Brochures.",
            sub: "Official Vertex Groups machinery guides and solution panels — view full-resolution references with machine specifications."
          })}
          <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="brochure-grid">
            ${D.brochures.map((b, idx) => `
              <button type="button" data-brochure-idx="${idx}" style="--reveal-delay: ${(0.06 * idx).toFixed(2)}s" class="group block w-full text-left border border-white/10 bg-white/[0.03] hover:border-royal transition-colors reveal-block brochure-lb-btn" data-testid="brochure-card-${idx}">
                <div class="overflow-hidden">
                  <img src="${esc(b.url)}" alt="${esc(b.caption)}" loading="lazy" decoding="async" class="w-full aspect-[16/10] object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <div class="p-4">
                  <div class="font-display font-bold text-sm text-white">${esc(b.title)}</div>
                  <div class="mt-1 text-[11px] text-silver leading-relaxed line-clamp-2">${esc(b.caption)}</div>
                </div>
              </button>
            `).join("")}
          </div>
        </div>
      </section>
      ${ctaSection()}
    </div>`;
  }

  function renderContact(params) {
    const contactSeo = (D.seoPages && D.seoPages["/contact"]) || {};
    setSeo({
      title: contactSeo.title || "Contact & Request a Quote | Vertex Groups Karad India",
      description: contactSeo.description || "Contact Vertex Groups at Koparde Haweli, Karad, Maharashtra. Call +91 80802 75383, email vertexgroups0912@gmail.com or upload CAD/DXF drawings for quotes.",
      canonical: canonicalUrl("/contact"),
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "ContactPage", name: "Contact Vertex Groups", url: canonicalUrl("/contact"), mainEntity: { "@id": `${SITE_ORIGIN}/#organization` } },
          orgJsonLd(),
          buildBreadcrumbLd([{ name: "Home", path: "/" }, { name: "Contact Us", path: "/contact" }])
        ]
      }
    });
    const settings = getSettings();
    const interest = params.get("interest") || "";
    const eqType = params.get("type") === "quote" ? "quote" : "enquiry";
    const prodSlug = params.get("product") || "";
    const waHref = `https://wa.me/${encodeURIComponent(settings.whatsapp_number)}?text=${encodeURIComponent("Hello Vertex Groups, I would like to enquire about your machinery.")}`;
    const inputCls = "w-full bg-white border border-steel px-4 py-3 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:border-royal focus:ring-1 focus:ring-royal transition-colors";
    const labelCls = "block font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 font-semibold mb-1.5";

    return `<div data-testid="contact-page">
      ${pageHero({
        eyebrowText: "CONTACT",
        title: "Let's Engineer Your Next Plant.",
        sub: "Share your machinery, plant or fabrication requirement — our engineering team responds with a technical discussion and quotation."
      })}
      <section class="bg-lightblue/50 bp-grid" data-testid="contact-main">
        <div class="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div class="lg:col-span-5 space-y-5">
            <div class="reveal-block">
              ${eyebrow("REACH US")}
              <h2 class="mt-3 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-navy">Vertex Groups</h2>
            </div>
            <div class="border border-steel bg-white p-6 space-y-5 reveal-block" style="--reveal-delay: 0.05s" data-testid="contact-info-card">
              <div class="flex gap-3.5 items-start" data-testid="contact-address">
                <span class="mt-0.5 flex h-9 w-9 items-center justify-center bg-navy text-white shrink-0">${I.svg("arrow-up-right", 16)}</span>
                <div>
                  <div class="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">Factory &amp; Office</div>
                  <div class="mt-1 text-sm text-navy font-medium leading-relaxed">${esc(settings.address)}</div>
                </div>
              </div>
              <div class="flex gap-3.5 items-start" data-testid="contact-phone">
                <span class="mt-0.5 flex h-9 w-9 items-center justify-center bg-navy text-white shrink-0">${I.svg("phone", 16)}</span>
                <div>
                  <div class="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">Phone</div>
                  <div class="mt-1 text-sm text-navy font-medium">${esc(settings.contact_phone)}</div>
                </div>
              </div>
              <div class="flex gap-3.5 items-start" data-testid="contact-email">
                <span class="mt-0.5 flex h-9 w-9 items-center justify-center bg-navy text-white shrink-0">${I.svg("mail", 16)}</span>
                <div>
                  <div class="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">Business Email</div>
                  <a href="mailto:${esc(settings.contact_email)}" class="mt-1 block text-sm text-royal font-medium hover:text-navy transition-colors">${esc(settings.contact_email)}</a>
                </div>
              </div>
              <div class="flex gap-3.5 items-start" data-testid="contact-hours">
                <span class="mt-0.5 flex h-9 w-9 items-center justify-center bg-navy text-white shrink-0">${I.svg("clock", 16)}</span>
                <div>
                  <div class="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">Working Hours</div>
                  <div class="mt-1 text-sm text-navy font-medium">Mon – Sat &middot; 9:00 AM – 6:00 PM IST</div>
                </div>
              </div>
            </div>
            <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" data-testid="contact-whatsapp-btn" style="--reveal-delay: 0.1s" class="flex items-center gap-3.5 border border-emerald-600/30 bg-emerald-50 hover:bg-emerald-100 p-5 transition-colors reveal-block">
              <span class="flex h-11 w-11 items-center justify-center bg-[#128C4A] text-white shrink-0">${I.svg("message-circle", 20)}</span>
              <div>
                <div class="font-display font-bold text-navy text-sm">WhatsApp Enquiry</div>
                <div class="text-xs text-slate-600 mt-0.5">Chat directly with our team for quick responses</div>
              </div>
            </a>
            <div class="border border-steel bg-white overflow-hidden reveal-block" style="--reveal-delay: 0.12s" data-testid="contact-map">
              <iframe title="Vertex Groups location map — Karad, Maharashtra" src="https://www.google.com/maps?q=${encodeURIComponent(settings.maps_query)}&output=embed" class="w-full h-64 border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" data-testid="contact-map-iframe"></iframe>
              <div class="px-5 py-3 border-t border-steel flex items-center justify-between">
                <span class="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">${esc(settings.maps_query)}</span>
                <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.maps_query)}" target="_blank" rel="noopener noreferrer" class="font-mono text-[10px] uppercase tracking-[0.14em] text-royal font-semibold hover:text-navy transition-colors" data-testid="contact-map-link">Open in Maps</a>
              </div>
            </div>
          </div>

          <div class="lg:col-span-7 reveal-block" style="--reveal-delay: 0.08s" id="enquiry-form-container">
            <form id="enquiry-form" data-eq-type="${esc(eqType)}" data-prod-slug="${esc(prodSlug)}" enctype="multipart/form-data" class="border p-6 sm:p-8 bg-white border-steel" data-testid="enquiry-form" novalidate>
              <div class="flex items-center justify-between gap-3 pb-5 border-b border-steel/60 mb-6">
                <div>
                  <h3 class="font-display font-bold text-lg text-navy">${eqType === "quote" ? "Request a Quote" : "Send an Enquiry"}</h3>
                  <p class="mt-1 text-xs text-slate-500">Fields marked * are required. Drawings / reference files accepted (PNG, JPG, PDF, DXF, DWG, ZIP — max 10 MB).</p>
                </div>
                <span class="hidden sm:block font-mono text-[10px] uppercase tracking-[0.2em] text-royal">REF &middot; RFQ</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label class="${labelCls}" for="eq-name">Name *</label>
                  <input id="eq-name" data-testid="enquiry-name-input" class="${inputCls}" placeholder="Your full name" />
                  <p id="err-eq-name" class="hidden mt-1 text-xs text-red-600" data-testid="enquiry-name-error"></p>
                </div>
                <div>
                  <label class="${labelCls}" for="eq-company">Company Name</label>
                  <input id="eq-company" data-testid="enquiry-company-input" class="${inputCls}" placeholder="Company / organization" />
                </div>
                <div>
                  <label class="${labelCls}" for="eq-mobile">Mobile Number *</label>
                  <input id="eq-mobile" data-testid="enquiry-mobile-input" class="${inputCls}" placeholder="+91 XXXXX XXXXX" />
                  <p id="err-eq-mobile" class="hidden mt-1 text-xs text-red-600" data-testid="enquiry-mobile-error"></p>
                </div>
                <div>
                  <label class="${labelCls}" for="eq-email">Email</label>
                  <input id="eq-email" type="email" data-testid="enquiry-email-input" class="${inputCls}" placeholder="you@company.com" />
                  <p id="err-eq-email" class="hidden mt-1 text-xs text-red-600" data-testid="enquiry-email-error"></p>
                </div>
                <div class="sm:col-span-2">
                  <label class="${labelCls}" for="eq-interest">Product / Service Interested In</label>
                  <select id="eq-interest" data-testid="enquiry-interest-select" class="${inputCls}">
                    <option value="">Select a product or service</option>
                    ${D.enquiryInterests.map((opt) => `<option value="${esc(opt)}" ${interest === opt ? "selected" : ""}>${esc(opt)}</option>`).join("")}
                    ${interest && !D.enquiryInterests.includes(interest) ? `<option value="${esc(interest)}" selected>${esc(interest)}</option>` : ""}
                  </select>
                </div>
                <div class="sm:col-span-2">
                  <label class="${labelCls}" for="eq-req">Project Requirements *</label>
                  <textarea id="eq-req" data-testid="enquiry-requirements-textarea" rows="4" class="${inputCls} resize-y" placeholder="Describe your requirement — product, capacity, material, site location, drawings available, timeline…"></textarea>
                  <p id="err-eq-req" class="hidden mt-1 text-xs text-red-600" data-testid="enquiry-requirements-error"></p>
                </div>
                <div class="sm:col-span-2">
                  <label class="${labelCls}" for="eq-file">Upload Drawing or Reference Image</label>
                  <label for="eq-file" class="flex items-center gap-3 border border-dashed border-steel hover:border-royal px-4 py-4 cursor-pointer transition-colors bg-lightblue/40" data-testid="enquiry-file-drop">
                    ${I.svg("cloud-upload", 20, "text-royal shrink-0")}
                    <span id="eq-file-label" class="text-sm text-slate-600">Click to attach drawing, layout or reference (optional)</span>
                  </label>
                  <input id="eq-file" data-testid="enquiry-file-input" type="file" accept=".png,.jpg,.jpeg,.webp,.pdf,.dxf,.dwg,.zip" class="hidden" />
                </div>
              </div>
              <button type="submit" data-testid="enquiry-submit-btn" class="mt-7 inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.16em] font-semibold px-8 py-4 border border-navy hover:bg-royal hover:border-royal transition-colors">
                ${I.svg("send", 14)} ${eqType === "quote" ? "Submit Quote Request" : "Submit Enquiry"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>`;
  }

  // ==================== ADMIN PORTAL (Local Mode) ====================

  function renderAdminLogin() {
    setSeo({ title: "Admin Login | Vertex Groups", description: "Vertex Groups admin portal login.", noindex: true });
    return `<div class="min-h-screen bg-obsidian bp-grid-dark flex items-center justify-center px-4" data-testid="admin-login-page">
      <div class="w-full max-w-md">
        <div class="flex flex-col items-center mb-8">
          ${I.logo(52)}
          <h1 class="mt-4 font-display font-extrabold text-white text-xl tracking-tight">VERTEX GROUPS</h1>
          <p class="mt-1 font-mono text-[10px] uppercase tracking-[0.3em] text-silver">Engineering Management Portal</p>
        </div>
        <form id="admin-login-form" class="border border-white/10 bg-white/[0.04] p-8" data-testid="admin-login-form">
          <div class="flex items-center gap-2 text-silver mb-6">
            ${I.svg("lock", 14, "text-royal")}
            <span class="font-mono text-[10px] uppercase tracking-[0.2em]">Authorized administrators only</span>
          </div>
          <label class="block font-mono text-[10px] uppercase tracking-[0.18em] text-silver font-semibold mb-1.5" for="admin-email">Email</label>
          <input id="admin-email" data-testid="admin-email-input" type="email" required value="vertexgroups0912@gmail.com" class="w-full bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-silver/40 focus:outline-none focus:border-royal transition-colors" placeholder="admin email" />
          <label class="mt-5 block font-mono text-[10px] uppercase tracking-[0.18em] text-silver font-semibold mb-1.5" for="admin-password">Password / Local Access Passcode</label>
          <input id="admin-password" data-testid="admin-password-input" type="password" required value="local-preview" class="w-full bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-silver/40 focus:outline-none focus:border-royal transition-colors" placeholder="••••••••" />
          <p class="mt-3 text-[11px] text-silver/70 leading-relaxed">Static local mode: changes save to your browser's local storage so you can preview product, project, enquiry, and settings management offline.</p>
          <button type="submit" data-testid="admin-login-submit-btn" class="mt-6 w-full inline-flex items-center justify-center gap-2 bg-royal text-white font-mono text-[11px] uppercase tracking-[0.16em] font-semibold px-6 py-4 hover:bg-navy border border-royal hover:border-navy transition-colors">
            ${I.svg("log-in", 14)} Sign In (Local Workspace)
          </button>
          <a href="${esc(routeHref("/"))}" class="mt-4 block text-center font-mono text-[10px] uppercase tracking-[0.18em] text-silver/70 hover:text-white transition-colors">&larr; Back to Website</a>
        </form>
      </div>
    </div>`;
  }

  let adminModalProduct = null;
  let adminModalProject = null;
  let adminEnquiryFilter = "";
  let adminExpandedEnquiry = null;

  function renderAdminShell(pathname) {
    const user = getAdminUser();
    if (!user) {
      navigate("/admin/login");
      return "";
    }
    const navItems = [
      { to: "/admin", icon: "layout-dashboard", label: "Dashboard" },
      { to: "/admin/products", icon: "package", label: "Products" },
      { to: "/admin/projects", icon: "folder-kanban", label: "Projects" },
      { to: "/admin/enquiries", icon: "inbox", label: "Enquiries" },
      { to: "/admin/settings", icon: "settings", label: "Settings" }
    ];

    let inner = "";
    if (pathname === "/admin/products") inner = renderAdminProducts();
    else if (pathname === "/admin/projects") inner = renderAdminProjects();
    else if (pathname === "/admin/enquiries") inner = renderAdminEnquiries();
    else if (pathname === "/admin/settings") inner = renderAdminSettings();
    else inner = renderAdminDashboard();

    return `<div class="min-h-screen bg-[#F4F7FA] flex" data-testid="admin-layout">
      <aside class="w-60 shrink-0 bg-obsidian min-h-screen flex flex-col sticky top-0 h-screen" data-testid="admin-sidebar">
        <div class="flex items-center gap-2.5 px-5 h-16 border-b border-white/10">
          ${I.logo(30)}
          <div>
            <div class="font-display font-extrabold text-white text-[13px] tracking-tight leading-none">VERTEX GROUPS</div>
            <div class="font-mono text-[8px] tracking-[0.28em] text-silver uppercase mt-1">Admin Portal</div>
          </div>
        </div>
        <nav class="flex-1 px-3 py-4 space-y-1" data-testid="admin-nav">
          ${navItems.map((item) => {
            const active = pathname === item.to;
            return `<a href="#${item.to}" data-testid="admin-nav-${item.label.toLowerCase()}" class="flex items-center gap-3 px-3.5 py-3 text-[13px] font-medium transition-colors ${active ? "bg-royal text-white" : "text-silver hover:text-white hover:bg-white/5"}">
              ${I.svg(item.icon, 16)} ${esc(item.label)}
            </a>`;
          }).join("")}
        </nav>
        <div class="px-3 pb-5 space-y-1">
          <a href="${esc(routeHref("/"))}" class="flex items-center gap-3 px-3.5 py-3 text-[13px] text-silver hover:text-white hover:bg-white/5 transition-colors" data-testid="admin-view-site-link">
            ${I.svg("external-link", 16)} View Website
          </a>
          <button type="button" id="admin-logout-btn" class="w-full flex items-center gap-3 px-3.5 py-3 text-[13px] text-silver hover:text-white hover:bg-white/5 transition-colors" data-testid="admin-logout-btn">
            ${I.svg("log-out", 16)} Logout
          </button>
        </div>
      </aside>
      <main class="flex-1 min-w-0">
        <div class="bg-white border-b border-steel px-6 h-16 flex items-center justify-between sticky top-0 z-20" data-testid="admin-topbar">
          <span class="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500">Engineering Management Portal (Local Mode)</span>
          <span class="font-mono text-xs text-navy font-semibold" data-testid="admin-user-email">${esc(user.email)}</span>
        </div>
        <div class="p-6 lg:p-8">${inner}</div>
      </main>
    </div>`;
  }

  function renderAdminDashboard() {
    setSeo({ title: "Admin Dashboard | Vertex Groups", noindex: true });
    const products = getProducts();
    const projects = getProjects();
    const enquiries = getEnquiries();
    const newCount = enquiries.filter((e) => e.status === "new").length;
    const stats = [
      { label: "Catalogue Products", value: products.length, icon: "package", to: "/admin/products" },
      { label: "Gallery Projects", value: projects.length, icon: "folder-kanban", to: "/admin/projects" },
      { label: "New Enquiries", value: newCount, icon: "inbox", to: "/admin/enquiries", accent: true },
      { label: "Total Enquiries", value: enquiries.length, icon: "inbox", to: "/admin/enquiries" }
    ];
    return `<div data-testid="admin-dashboard">
      <h1 class="font-display font-extrabold text-2xl text-navy tracking-tight">Dashboard</h1>
      <p class="mt-1 text-sm text-slate-500">Overview of the Vertex Groups website content and enquiries.</p>
      <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="admin-stats-grid">
        ${stats.map((s) => `
          <a href="#${s.to}" data-testid="admin-stat-${s.label.toLowerCase().replace(/\s+/g, "-")}" class="bg-white border border-steel p-5 hover:border-royal transition-colors group">
            <div class="flex items-center justify-between">
              ${I.svg(s.icon, 20, s.accent ? "text-amber" : "text-royal")}
              ${I.svg("arrow-right", 14, "text-silver group-hover:text-royal transition-colors")}
            </div>
            <div class="mt-4 font-display font-extrabold text-3xl text-navy">${s.value}</div>
            <div class="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">${esc(s.label)}</div>
          </a>
        `).join("")}
      </div>
      <div class="mt-10 bg-white border border-steel" data-testid="admin-recent-enquiries">
        <div class="px-5 py-4 border-b border-steel flex items-center justify-between">
          <span class="font-display font-bold text-navy">Recent Enquiries</span>
          <a href="#/admin/enquiries" class="font-mono text-[10px] uppercase tracking-[0.14em] text-royal font-semibold hover:text-navy transition-colors" data-testid="admin-view-all-enquiries">View All</a>
        </div>
        ${enquiries.length === 0 ? `<p class="px-5 py-8 text-sm text-slate-500">No enquiries yet. New website enquiries will appear here.</p>` : `
          <div class="divide-y divide-steel">
            ${enquiries.slice(0, 6).map((eq) => `
              <div class="px-5 py-4 flex flex-wrap items-center gap-3 justify-between" data-testid="admin-recent-enquiry-${esc(eq.id)}">
                <div>
                  <div class="font-semibold text-navy text-sm">${esc(eq.name)} <span class="font-normal text-slate-500">&middot; ${esc(eq.mobile)}</span></div>
                  <div class="mt-0.5 text-xs text-slate-500">${esc(eq.product_interest || "General enquiry")}</div>
                </div>
                <span class="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 ${eq.status === "new" ? "bg-amber/10 text-amber border border-amber/30" : "bg-lightblue text-navy border border-steel"}">${esc(eq.status)}</span>
              </div>
            `).join("")}
          </div>
        `}
      </div>
    </div>`;
  }

  function renderAdminProducts() {
    setSeo({ title: "Products Admin | Vertex Groups", noindex: true });
    const products = getProducts();
    const fw = "w-full bg-white border border-steel px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-royal transition-colors";
    const mw = "block font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 font-semibold mb-1.5";
    const cats = ["Raisin Processing Machinery", "Food Processing Machinery", "Industrial Fabrication", "Industrial Products"];
    const divs = ["raisin", "food", "fabrication", "products"];

    return `<div data-testid="admin-products">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="font-display font-extrabold text-2xl text-navy tracking-tight">Products &amp; Machinery</h1>
          <p class="mt-1 text-sm text-slate-500">${products.length} items in the catalogue.</p>
        </div>
        <button type="button" id="admin-add-product-btn" data-testid="admin-add-product-btn" class="inline-flex items-center gap-2 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-5 py-3 hover:bg-royal transition-colors">
          ${I.svg("plus", 14)} Add Product
        </button>
      </div>
      <div class="mt-8 bg-white border border-steel overflow-x-auto" data-testid="admin-products-table">
        <table class="w-full min-w-[820px] text-left">
          <thead>
            <tr class="border-b border-steel bg-lightblue/60">
              ${["Image", "Name", "Category", "Division", "Featured", "Actions"].map((h) => `<th class="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 font-semibold">${h}</th>`).join("")}
            </tr>
          </thead>
          <tbody class="divide-y divide-steel">
            ${products.map((p) => `
              <tr class="hover:bg-lightblue/40 transition-colors" data-testid="admin-product-row-${esc(p.slug)}">
                <td class="px-4 py-3">${p.image ? `<img src="${esc(p.image)}" alt="" class="h-11 w-14 object-cover border border-steel" />` : `<span class="text-xs text-slate-400">&mdash;</span>`}</td>
                <td class="px-4 py-3 font-semibold text-navy text-sm">${esc(p.name)}</td>
                <td class="px-4 py-3 text-xs text-slate-600">${esc(p.category)}</td>
                <td class="px-4 py-3 font-mono text-xs text-slate-600">${esc(p.division)}</td>
                <td class="px-4 py-3 text-xs">${p.featured ? "Yes" : "&mdash;"}</td>
                <td class="px-4 py-3">
                  <div class="flex gap-2">
                    <button type="button" data-edit-prod="${esc(p.slug)}" class="p-2 border border-steel text-slate-600 hover:border-royal hover:text-royal transition-colors admin-edit-prod">${I.svg("pencil", 14)}</button>
                    <button type="button" data-del-prod="${esc(p.slug)}" class="p-2 border border-steel text-slate-600 hover:border-red-500 hover:text-red-600 transition-colors admin-del-prod">${I.svg("trash-2", 14)}</button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      ${adminModalProduct ? `
        <div class="fixed inset-0 z-[80] bg-obsidian/70 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-8 px-4" data-testid="product-editor-modal">
          <form id="product-editor-form" class="w-full max-w-3xl bg-white border border-steel p-6 sm:p-8 my-auto">
            <div class="flex items-center justify-between pb-5 border-b border-steel mb-6">
              <h2 class="font-display font-extrabold text-xl text-navy">${adminModalProduct._existing ? "Edit Product" : "Add Product"}</h2>
              <button type="button" id="product-editor-close" class="p-2 text-slate-500 hover:text-navy">${I.svg("x", 20)}</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 max-h-[62vh] overflow-y-auto pr-1">
              <div><label class="${mw}">Name *</label><input id="pf-name" class="${fw}" required value="${esc(adminModalProduct.name)}" /></div>
              <div><label class="${mw}">Slug *</label><input id="pf-slug" class="${fw}" required value="${esc(adminModalProduct.slug)}" ${adminModalProduct._existing ? "disabled" : ""} /></div>
              <div><label class="${mw}">Category</label><select id="pf-category" class="${fw}">${cats.map((c) => `<option value="${esc(c)}" ${adminModalProduct.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
              <div><label class="${mw}">Division</label><select id="pf-division" class="${fw}">${divs.map((d) => `<option value="${esc(d)}" ${adminModalProduct.division === d ? "selected" : ""}>${esc(d)}</option>`).join("")}</select></div>
              <div class="sm:col-span-2"><label class="${mw}">Tagline</label><input id="pf-tagline" class="${fw}" value="${esc(adminModalProduct.tagline)}" /></div>
              <div class="sm:col-span-2"><label class="${mw}">Product Introduction</label><textarea id="pf-intro" class="${fw} resize-y" rows="3">${esc(adminModalProduct.intro)}</textarea></div>
              <div class="sm:col-span-2"><label class="${mw}">Working Principle</label><textarea id="pf-working" class="${fw} resize-y" rows="3">${esc(adminModalProduct.working_principle)}</textarea></div>
              <div><label class="${mw}">Main Components (one per line)</label><textarea id="pf-components" class="${fw} resize-y" rows="3">${esc((adminModalProduct.components || []).join("\n"))}</textarea></div>
              <div><label class="${mw}">Applications (one per line)</label><textarea id="pf-applications" class="${fw} resize-y" rows="3">${esc((adminModalProduct.applications || []).join("\n"))}</textarea></div>
              <div><label class="${mw}">Materials of Construction</label><input id="pf-materials" class="${fw}" value="${esc(adminModalProduct.materials)}" /></div>
              <div><label class="${mw}">Available Customization (one per line)</label><textarea id="pf-customization" class="${fw} resize-y" rows="3">${esc((adminModalProduct.customization || []).join("\n"))}</textarea></div>
              <div class="sm:col-span-2">
                <div class="flex items-center justify-between mb-2">
                  <label class="${mw} mb-0">Technical Specifications</label>
                  <button type="button" id="pf-add-spec" class="font-mono text-[10px] uppercase tracking-[0.12em] text-royal font-semibold hover:text-navy">+ Add Row</button>
                </div>
                <div id="pf-specs-rows" class="space-y-2">
                  ${(adminModalProduct.specs || []).map((s, idx) => `
                    <div class="flex gap-2 pf-spec-row">
                      <input class="${fw} pf-spec-label" placeholder="Label" value="${esc(s.label)}" />
                      <input class="${fw} pf-spec-value" placeholder="Value" value="${esc(s.value)}" />
                      <button type="button" data-idx="${idx}" class="px-2 text-slate-400 hover:text-red-600 pf-remove-spec">${I.svg("x", 16)}</button>
                    </div>
                  `).join("")}
                </div>
              </div>
              <div class="sm:col-span-2"><label class="${mw}">Main Image Path or URL</label><input id="pf-image" class="${fw}" value="${esc(adminModalProduct.image)}" /></div>
              <div class="flex gap-6 items-center sm:col-span-2">
                <label class="flex items-center gap-2 text-sm text-navy cursor-pointer"><input id="pf-featured" type="checkbox" ${adminModalProduct.featured ? "checked" : ""} class="h-4 w-4 accent-[#1769AA]" /> Featured on homepage</label>
                <label class="flex items-center gap-2 text-sm text-navy cursor-pointer"><input id="pf-legacy" type="checkbox" ${adminModalProduct.legacy ? "checked" : ""} class="h-4 w-4 accent-[#1769AA]" /> Legacy (Technotech Engineers)</label>
              </div>
            </div>
            <div class="mt-7 flex gap-3 justify-end border-t border-steel pt-5">
              <button type="button" id="product-form-cancel" class="px-6 py-3 border border-steel font-mono text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-600 hover:border-navy hover:text-navy transition-colors">Cancel</button>
              <button type="submit" class="px-6 py-3 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-royal transition-colors">Save Product</button>
            </div>
          </form>
        </div>
      ` : ""}
    </div>`;
  }

  function renderAdminProjects() {
    setSeo({ title: "Projects Admin | Vertex Groups", noindex: true });
    const projects = getProjects();
    const fw = "w-full bg-white border border-steel px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-royal transition-colors";
    const mw = "block font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 font-semibold mb-1.5";
    const cats = ["Raisin Processing Plants", "Food Processing Machinery", "Industrial Fabrication", "Laser Cutting Projects", "Stainless Steel Fabrication", "Customized Engineering Projects"];

    return `<div data-testid="admin-projects">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="font-display font-extrabold text-2xl text-navy tracking-tight">Projects &amp; Gallery</h1>
          <p class="mt-1 text-sm text-slate-500">${projects.length} projects published.</p>
        </div>
        <button type="button" id="admin-add-project-btn" class="inline-flex items-center gap-2 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-5 py-3 hover:bg-royal transition-colors">
          ${I.svg("plus", 14)} Add Project
        </button>
      </div>
      <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="admin-projects-grid">
        ${projects.map((p) => `
          <div class="bg-white border border-steel" data-testid="admin-project-card-${esc(p.slug)}">
            ${(p.images || [])[0] ? `<img src="${esc(p.images[0])}" alt="" class="w-full h-36 object-cover border-b border-steel" />` : ""}
            <div class="p-4">
              <div class="flex items-center gap-2">
                <span class="font-mono text-[9px] uppercase tracking-[0.14em] text-royal">${esc(p.category)}</span>
                ${p.legacy ? `<span class="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">&middot; Legacy</span>` : ""}
              </div>
              <h3 class="mt-1 font-display font-bold text-navy text-sm leading-snug">${esc(p.title)}</h3>
              <div class="mt-3 flex gap-2">
                <button type="button" data-edit-proj="${esc(p.slug)}" class="p-2 border border-steel text-slate-600 hover:border-royal hover:text-royal transition-colors admin-edit-proj">${I.svg("pencil", 14)}</button>
                <button type="button" data-del-proj="${esc(p.slug)}" class="p-2 border border-steel text-slate-600 hover:border-red-500 hover:text-red-600 transition-colors admin-del-proj">${I.svg("trash-2", 14)}</button>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
      ${adminModalProject ? `
        <div class="fixed inset-0 z-[80] bg-obsidian/70 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-8 px-4">
          <form id="project-editor-form" class="w-full max-w-2xl bg-white border border-steel p-6 sm:p-8 my-auto">
            <div class="flex items-center justify-between pb-5 border-b border-steel mb-6">
              <h2 class="font-display font-extrabold text-xl text-navy">${adminModalProject._existing ? "Edit Project" : "Add Project"}</h2>
              <button type="button" id="project-editor-close" class="p-2 text-slate-500 hover:text-navy">${I.svg("x", 20)}</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 max-h-[62vh] overflow-y-auto pr-1">
              <div><label class="${mw}">Project Title *</label><input id="pj-title" class="${fw}" required value="${esc(adminModalProject.title)}" /></div>
              <div><label class="${mw}">Slug *</label><input id="pj-slug" class="${fw}" required value="${esc(adminModalProject.slug)}" ${adminModalProject._existing ? "disabled" : ""} /></div>
              <div><label class="${mw}">Category</label><select id="pj-category" class="${fw}">${cats.map((c) => `<option value="${esc(c)}" ${adminModalProject.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
              <div class="flex items-end pb-1"><label class="flex items-center gap-2 text-sm text-navy cursor-pointer"><input id="pj-legacy" type="checkbox" ${adminModalProject.legacy ? "checked" : ""} class="h-4 w-4 accent-[#1769AA]" /> Legacy (Technotech Engineers)</label></div>
              <div class="sm:col-span-2"><label class="${mw}">Short Description</label><textarea id="pj-desc" class="${fw} resize-y" rows="3">${esc(adminModalProject.description)}</textarea></div>
              <div class="sm:col-span-2"><label class="${mw}">Scope of Work</label><textarea id="pj-scope" class="${fw} resize-y" rows="2">${esc(adminModalProject.scope)}</textarea></div>
              <div class="sm:col-span-2"><label class="${mw}">Technical Information</label><textarea id="pj-tech" class="${fw} resize-y" rows="2">${esc(adminModalProject.technical)}</textarea></div>
              <div class="sm:col-span-2"><label class="${mw}">Image Paths / URLs (one per line)</label><textarea id="pj-images" class="${fw} resize-y" rows="3">${esc((adminModalProject.images || []).join("\n"))}</textarea></div>
            </div>
            <div class="mt-7 flex gap-3 justify-end border-t border-steel pt-5">
              <button type="button" id="project-form-cancel" class="px-6 py-3 border border-steel font-mono text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-600 hover:border-navy hover:text-navy transition-colors">Cancel</button>
              <button type="submit" class="px-6 py-3 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-royal transition-colors">Save Project</button>
            </div>
          </form>
        </div>
      ` : ""}
    </div>`;
  }

  function renderAdminEnquiries() {
    setSeo({ title: "Enquiries Admin | Vertex Groups", noindex: true });
    const statuses = ["new", "contacted", "quoted", "closed"];
    const all = getEnquiries();
    const list = adminEnquiryFilter ? all.filter((e) => e.status === adminEnquiryFilter) : all;

    return `<div data-testid="admin-enquiries">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-display font-extrabold text-2xl text-navy tracking-tight">Enquiries</h1>
          <p class="mt-1 text-sm text-slate-500">${list.length} enquiries ${adminEnquiryFilter ? `&middot; status: ${esc(adminEnquiryFilter)}` : ""}</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="flex border border-steel bg-white" data-testid="enquiry-status-filters">
            ${["", ...statuses].map((st) => `
              <button type="button" data-eq-filter="${esc(st)}" class="px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] font-semibold transition-colors eq-filter-btn ${adminEnquiryFilter === st ? "bg-navy text-white" : "text-navy hover:bg-lightblue"}">${esc(st || "All")}</button>
            `).join("")}
          </div>
          <button type="button" id="enquiry-export-btn" class="inline-flex items-center gap-2 border border-steel bg-white px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-navy hover:border-royal transition-colors">
            ${I.svg("download", 13)} Export CSV
          </button>
        </div>
      </div>
      <div class="mt-8 space-y-3" data-testid="enquiries-list">
        ${list.length === 0 ? `
          <div class="bg-white border border-dashed border-steel py-16 text-center">
            <p class="font-display font-bold text-navy">No enquiries yet</p>
            <p class="mt-1 text-sm text-slate-500">Website enquiries and quote requests will appear here.</p>
          </div>
        ` : list.map((eq) => `
          <div class="bg-white border border-steel" data-testid="enquiry-card-${esc(eq.id)}">
            <button type="button" data-eq-toggle="${esc(eq.id)}" class="w-full px-5 py-4 flex flex-wrap items-center gap-3 justify-between text-left eq-toggle-btn">
              <div>
                <div class="font-semibold text-navy text-sm">${esc(eq.name)} <span class="font-normal text-slate-500">&middot; ${esc(eq.company || "—")} &middot; ${esc(eq.mobile)}</span></div>
                <div class="mt-0.5 text-xs text-slate-500">${esc(eq.product_interest || "General enquiry")} &middot; <span class="font-mono uppercase text-[10px]">${esc(eq.enquiry_type)}</span> &middot; ${esc(new Date(eq.created_at).toLocaleString("en-IN"))}</div>
              </div>
              <span class="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 border ${eq.status === "new" ? "bg-amber/10 text-amber border-amber/30" : "bg-lightblue text-navy border-steel"}">${esc(eq.status)}</span>
            </button>
            ${adminExpandedEnquiry === eq.id ? `
              <div class="px-5 pb-5 pt-1 border-t border-steel grid grid-cols-1 md:grid-cols-2 gap-5">
                <div class="space-y-2 text-sm">
                  <div><span class="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">Email: </span><span class="text-navy">${esc(eq.email || "—")}</span></div>
                  <div><span class="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">Product interest: </span><span class="text-navy">${esc(eq.product_interest || "—")}</span></div>
                  <div><span class="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">Requirements:</span><p class="mt-1 text-navy leading-relaxed whitespace-pre-wrap">${esc(eq.requirements)}</p></div>
                  ${eq.drawing_name ? `<div class="text-xs font-mono text-royal">Attached file: ${esc(eq.drawing_name)}</div>` : ""}
                </div>
                <div>
                  <span class="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">Update status</span>
                  <div class="mt-2 flex flex-wrap gap-2">
                    ${statuses.map((st) => `
                      <button type="button" data-eq-id="${esc(eq.id)}" data-eq-status="${esc(st)}" class="px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] font-semibold border transition-colors eq-status-btn ${eq.status === st ? "bg-navy text-white border-navy" : "border-steel text-navy hover:border-royal"}">${esc(st)}</button>
                    `).join("")}
                  </div>
                </div>
              </div>
            ` : ""}
          </div>
        `).join("")}
      </div>
    </div>`;
  }

  function renderAdminSettings() {
    setSeo({ title: "Settings Admin | Vertex Groups", noindex: true });
    const settings = getSettings();
    const fields = [
      { key: "contact_phone", label: "Contact Phone", hint: "Displayed across the website (header, footer, contact page)" },
      { key: "contact_email", label: "Business Email", hint: "Displayed on contact page and footer" },
      { key: "notification_email", label: "Enquiry Notification Email", hint: "New website enquiries are emailed to this inbox" },
      { key: "web3forms_key", label: "Web3Forms Access Key (Optional Fast Mail)", hint: "Free key from web3forms.com for instant <1s email delivery without FormSubmit delays" },
      { key: "whatsapp_number", label: "WhatsApp Number", hint: "Country code + number, digits only (e.g. 918080275383)" },
      { key: "address", label: "Factory Address", hint: "Displayed on the contact page and footer" },
      { key: "maps_query", label: "Google Maps Location Query", hint: "Used for the embedded map (e.g. Koparde Haweli, Karad, Maharashtra)" }
    ];
    return `<div data-testid="admin-settings">
      <h1 class="font-display font-extrabold text-2xl text-navy tracking-tight">Site Settings</h1>
      <p class="mt-1 text-sm text-slate-500">Update contact details shown across the website. Changes apply immediately.</p>
      <form id="settings-form" class="mt-8 max-w-2xl bg-white border border-steel p-6 sm:p-8 space-y-6" data-testid="settings-form">
        ${fields.map((f) => `
          <div>
            <label class="block font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 font-semibold mb-1.5" for="set-${f.key}">${esc(f.label)}</label>
            <input id="set-${f.key}" class="w-full bg-white border border-steel px-4 py-3 text-sm text-navy focus:outline-none focus:border-royal transition-colors" value="${esc(settings[f.key] || "")}" />
            <p class="mt-1.5 text-[11px] text-slate-400">${esc(f.hint)}</p>
          </div>
        `).join("")}
        <button type="submit" data-testid="settings-save-btn" class="inline-flex items-center gap-2 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-7 py-3.5 hover:bg-royal transition-colors">
          ${I.svg("save", 14)} Save Settings
        </button>
      </form>
    </div>`;
  }

  // ==================== INTERACTIVITY & EVENTS ====================

  let activeFlowTimer = null;
  let activeScrollCleanup = null;

  // Native hardware-composited scroll (no wheel hijacking or CSS scroll-behavior conflict)
  const smoothScroll = {
    setEnabled() {},
    reset() {}
  };

  function animateCounter(el) {
    if (el.dataset.counted === "1") return;
    el.dataset.counted = "1";
    const target = parseFloat(el.dataset.countTarget);
    if (Number.isNaN(target)) return;
    const prefix = el.dataset.countPrefix || "";
    const suffix = el.dataset.countSuffix || "";
    const decimals = parseInt(el.dataset.countDecimals || "0", 10);
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = prefix + target.toFixed(decimals) + suffix;
      return;
    }
    const start = performance.now();
    const duration = 800;
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function bindScrollAnimations() {
    if (activeScrollCleanup) {
      activeScrollCleanup();
      activeScrollCleanup = null;
    }

    const blocks = document.querySelectorAll(".reveal-block");
    const counters = document.querySelectorAll("[data-count-target]");

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -30px 0px", threshold: 0.02 });
      blocks.forEach((b) => obs.observe(b));

      const cntObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            cntObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.25 });
      counters.forEach((c) => cntObs.observe(c));
    } else {
      blocks.forEach((b) => b.classList.add("is-visible"));
      counters.forEach((c) => animateCounter(c));
    }

    const heroBg = document.getElementById("hero-parallax-bg");
    const heroContent = document.getElementById("hero-scroll-content");
    const progressBar = document.getElementById("scroll-progress-bar");
    const navbar = document.getElementById("main-navbar");
    const backTop = document.getElementById("back-to-top-btn");

    let docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let heroH = heroBg?.parentElement?.offsetHeight || 700;
    let ticking = false;

    const recalc = () => {
      docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (heroBg) heroH = heroBg.parentElement?.offsetHeight || 700;
    };

    const updateFrame = () => {
      ticking = false;
      const sy = window.scrollY;
      if (progressBar) {
        const pct = Math.max(0, Math.min(1, sy / docHeight));
        progressBar.style.transform = `scaleX(${pct})`;
      }
      if (navbar) {
        navbar.classList.toggle("is-scrolled", sy > 18);
      }
      if (backTop) {
        backTop.classList.toggle("is-visible", sy > 420);
      }
      if (heroBg && sy <= heroH + 60) {
        const progress = Math.max(0, Math.min(1, sy / heroH));
        heroBg.style.transform = `translate3d(0, ${(progress * 18).toFixed(2)}%, 0)`;
        if (heroContent) {
          const opacity = Math.max(0, Math.min(1, 1 - progress / 0.75));
          heroContent.style.opacity = opacity.toFixed(3);
        }
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateFrame);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", recalc, { passive: true });
    updateFrame();
    activeScrollCleanup = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", recalc);
    };
  }

  function attachEvents(pathname) {
    if (activeFlowTimer) {
      clearInterval(activeFlowTimer);
      activeFlowTimer = null;
    }

    // Back to top button
    document.getElementById("back-to-top-btn")?.addEventListener("click", () => {
      smoothScroll.reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Navbar quote + animated mobile drawer
    document.getElementById("nav-get-quote-btn")?.addEventListener("click", () => navigate("/contact?type=quote"));
    const drawer = document.getElementById("mobile-drawer");
    const openDrawer = () => drawer?.classList.add("is-open");
    const closeDrawer = () => drawer?.classList.remove("is-open");
    document.getElementById("nav-mobile-open-btn")?.addEventListener("click", openDrawer);
    document.getElementById("nav-mobile-close-btn")?.addEventListener("click", closeDrawer);
    document.getElementById("mobile-drawer-backdrop")?.addEventListener("click", closeDrawer);
    document.querySelectorAll("[data-drawer-link]").forEach((a) => a.addEventListener("click", closeDrawer));
    document.getElementById("nav-mobile-quote-btn")?.addEventListener("click", () => {
      closeDrawer();
      navigate("/contact?type=quote");
    });

    // Interactive Raisin 10-Stage Flow Stepper & Stage Jump
    const flowGrid = document.getElementById("raisin-flow-grid");
    if (flowGrid) {
      const stageCards = Array.from(flowGrid.querySelectorAll(".flow-stage-card"));
      let currentStage = 0;
      let paused = false;
      const setActiveStage = (idx) => {
        stageCards.forEach((c, i) => c.classList.toggle("is-flow-active", i === idx));
      };
      flowGrid.addEventListener("mouseenter", () => { paused = true; });
      flowGrid.addEventListener("mouseleave", () => { paused = false; });
      activeFlowTimer = setInterval(() => {
        if (paused || stageCards.length === 0) return;
        currentStage = (currentStage + 1) % stageCards.length;
        setActiveStage(currentStage);
      }, 2200);

      stageCards.forEach((card, idx) => {
        card.addEventListener("click", () => {
          currentStage = idx;
          setActiveStage(idx);
          const stageNum = card.getAttribute("data-jump-stage");
          const target = document.getElementById(`stage-detail-card-${stageNum}`);
          if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
            target.classList.remove("stage-flash");
            void target.offsetWidth;
            target.classList.add("stage-flash");
          }
        });
      });
    }

    // Products filter & live search
    if (pathname === "/products") {
      document.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          productsState.category = btn.getAttribute("data-cat");
          renderApp();
        });
      });
      const searchInput = document.getElementById("product-search-input");
      if (searchInput) {
        searchInput.addEventListener("input", (e) => {
          productsState.query = e.target.value;
          const all = getProducts();
          const q = productsState.query.trim().toLowerCase();
          const filtered = all.filter((p) => {
            const catOk = productsState.category === "All" || p.category === productsState.category;
            const qOk = !q || p.name.toLowerCase().includes(q) || (p.intro || "").toLowerCase().includes(q) || (p.tagline || "").toLowerCase().includes(q);
            return catOk && qOk;
          });
          const countEl = document.getElementById("product-count");
          if (countEl) {
            countEl.innerHTML = `${filtered.length} item${filtered.length === 1 ? "" : "s"} ${productsState.category !== "All" ? `&middot; ${esc(productsState.category)}` : ""}`;
          }
          const wrap = document.getElementById("products-grid-wrap");
          if (wrap) {
            wrap.innerHTML = filtered.length === 0
              ? `<div class="py-24 text-center border border-dashed border-steel" data-testid="products-empty"><p class="font-display font-bold text-navy text-lg">No machinery matches your filter</p><p class="mt-2 text-sm text-slate-500">Try a different category or search term.</p><button type="button" id="products-reset-btn" class="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3 border border-royal text-royal hover:bg-royal hover:text-white transition-colors">Reset Filters</button></div>`
              : `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 tab-panel-anim" data-testid="products-grid">${filtered.map((p) => productCard(p)).join("")}</div>`;
            document.getElementById("products-reset-btn")?.addEventListener("click", () => {
              productsState = { category: "All", query: "" };
              renderApp();
            });
          }
        });
      }
      document.getElementById("products-reset-btn")?.addEventListener("click", () => {
        productsState = { category: "All", query: "" };
        renderApp();
      });
    }

    // Product detail gallery lightbox
    document.querySelectorAll(".lb-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-lb-index") || 0);
        lightbox.open(window.__currentGallery || [], idx);
      });
    });

    // Raisin page tabs + smooth scroll + brochure lightbox
    document.getElementById("raisin-flow-jump-btn")?.addEventListener("click", () => {
      document.getElementById("process-flow")?.scrollIntoView({ behavior: "smooth" });
    });
    document.querySelectorAll("[data-raisin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        raisinTab = btn.getAttribute("data-raisin-tab");
        renderApp();
      });
    });
    document.querySelectorAll(".raisin-brochure-btn, .brochure-lb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-brochure-idx") || 0);
        lightbox.open(D.brochures.map((b) => ({ url: b.url, caption: b.caption })), idx);
      });
    });

    // Food processing division tabs
    document.querySelectorAll("[data-food-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        foodTab = btn.getAttribute("data-food-tab");
        renderApp();
      });
    });

    // Projects filter & lightbox
    document.querySelectorAll("[data-proj-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        projectsCategory = btn.getAttribute("data-proj-cat");
        renderApp();
      });
    });
    document.querySelectorAll(".proj-lb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pIdx = Number(btn.getAttribute("data-proj-idx") || 0);
        const iIdx = Number(btn.getAttribute("data-img-idx") || 0);
        const proj = (window.__projectsList || [])[pIdx];
        if (proj && proj.images) lightbox.open(proj.images, iIdx);
      });
    });

    // Contact / Enquiry form -> delivers to notification_email (vertexgroups0912@gmail.com) via FormSubmit + local backup
    const eqForm = document.getElementById("enquiry-form");
    if (eqForm) {
      const fileInput = document.getElementById("eq-file");
      const fileLabel = document.getElementById("eq-file-label");
      fileInput?.addEventListener("change", () => {
        const f = fileInput.files && fileInput.files[0];
        if (f && fileLabel) {
          fileLabel.innerHTML = `<span class="font-medium text-navy">${esc(f.name)}</span>`;
        }
      });
      eqForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("eq-name").value.trim();
        const company = document.getElementById("eq-company").value.trim();
        const mobile = document.getElementById("eq-mobile").value.trim();
        const email = document.getElementById("eq-email").value.trim();
        const interest = document.getElementById("eq-interest").value;
        const req = document.getElementById("eq-req").value.trim();
        const file = fileInput?.files?.[0];

        const setErr = (id, msg) => {
          const el = document.getElementById("err-" + id);
          if (el) {
            el.textContent = msg;
            el.classList.toggle("hidden", !msg);
          }
        };
        let valid = true;
        if (!name) { setErr("eq-name", "Please enter your name"); valid = false; } else setErr("eq-name", "");
        if (!mobile) { setErr("eq-mobile", "Please enter your mobile number"); valid = false; }
        else if (!/^[+0-9][0-9\s-]{7,16}$/.test(mobile)) { setErr("eq-mobile", "Enter a valid mobile number"); valid = false; }
        else setErr("eq-mobile", "");
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr("eq-email", "Enter a valid email address"); valid = false; } else setErr("eq-email", "");
        if (!req) { setErr("eq-req", "Please briefly describe your requirement"); valid = false; } else setErr("eq-req", "");
        if (file && file.size > 10 * 1024 * 1024) {
          showToast("Drawing / reference file must be 10 MB or smaller.", "error");
          valid = false;
        }

        if (!valid) return;

        const submitBtn = eqForm.querySelector('[type="submit"]');
        const eqType = eqForm.getAttribute("data-eq-type") || "enquiry";
        const origBtnHtml = submitBtn ? submitBtn.innerHTML : "";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `${I.svg("send", 14)} Sending…`;
        }

        const settings = getSettings();
        const rawTargetEmail = (settings.notification_email || settings.contact_email || "vertexgroups0912@gmail.com").trim();
        const targetEmail = rawTargetEmail.replace(/@gmaill\.com$/i, "@gmail.com");
        const entry = {
          id: "eq-" + Date.now(),
          name,
          company,
          mobile,
          email,
          product_interest: interest,
          product_slug: eqForm.getAttribute("data-prod-slug") || "",
          enquiry_type: eqType,
          requirements: req,
          drawing_name: file ? file.name : "",
          status: "new",
          created_at: new Date().toISOString()
        };
        const all = getEnquiries();
        all.unshift(entry);
        saveEnquiries(all);

        const mailtoSubject = encodeURIComponent(`${eqType === "quote" ? "Quote Request" : "Enquiry"}: ${interest || "Vertex Groups Machinery"} — ${name}`);
        const mailtoBody = encodeURIComponent(
          `Name: ${name}\nCompany: ${company || "-"}\nMobile: ${mobile}\nEmail: ${email || "-"}\nProduct / Service: ${interest || "-"}\n\nRequirements:\n${req}` +
          (file ? `\n\n(Attached file selected: ${file.name} — please attach it if sending via your email app)` : "")
        );
        const mailtoHref = `mailto:${encodeURIComponent(targetEmail)}?subject=${mailtoSubject}&body=${mailtoBody}`;
        const waHref = `https://wa.me/${encodeURIComponent(settings.whatsapp_number)}?text=${mailtoBody}`;

        const subjectLine = `New ${eqType === "quote" ? "Quote Request" : "Enquiry"} — ${interest || "Vertex Groups"} (${name})`;
        const web3Key = (settings.web3forms_key || "").trim();

        const sendMailAsync = async () => {
          if (IS_FILE) {
            return {
              emailed: false,
              needsActivation: false,
              serverMsg: "Email auto-delivery works on the live website (https://www.vertexgroups.co.in), not when opened as a local file."
            };
          }
          const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
          const timerId = ctrl ? setTimeout(() => ctrl.abort(), 45000) : null;
          try {
            if (web3Key && !file) {
              const res = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                keepalive: true,
                signal: ctrl ? ctrl.signal : undefined,
                body: JSON.stringify({
                  access_key: web3Key,
                  subject: subjectLine,
                  from_name: "Vertex Groups Website",
                  replyto: email || undefined,
                  Name: name,
                  Company: company || "—",
                  Mobile: mobile,
                  Email: email || "—",
                  Product_Service: interest || "General Enquiry",
                  Enquiry_Type: eqType.toUpperCase(),
                  Requirements: req
                })
              });
              const data = await res.json().catch(() => ({}));
              const ok = res.ok && (data.success === true || data.success === "true");
              return { emailed: ok, needsActivation: false, serverMsg: typeof data.message === "string" ? data.message : "" };
            }

            const fd = new FormData();
            fd.append("_subject", subjectLine);
            fd.append("_template", "table");
            fd.append("_captcha", "false");
            fd.append("_honey", "");
            fd.append("_url", window.location.href);
            if (email) fd.append("_replyto", email);
            fd.append("Name", name);
            fd.append("Company", company || "—");
            fd.append("Mobile", mobile);
            fd.append("Email", email || "—");
            fd.append("Product_Service", interest || "General Enquiry");
            fd.append("Enquiry_Type", eqType.toUpperCase());
            fd.append("Requirements", req);
            if (file) fd.append("attachment", file, file.name);

            const res = await fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
              method: "POST",
              headers: { Accept: "application/json" },
              keepalive: !file,
              signal: ctrl ? ctrl.signal : undefined,
              body: fd
            });
            const data = await res.json().catch(() => ({}));
            const msg = typeof data.message === "string" ? data.message : "";
            const ok = res.ok && (data.success === "true" || data.success === true);
            return { emailed: ok, needsActivation: !ok && /activat/i.test(msg), serverMsg: msg };
          } catch (err) {
            const timedOut = err && err.name === "AbortError";
            return {
              emailed: false,
              needsActivation: false,
              serverMsg: timedOut ? "Mail server took too long to reply." : (err && err.message ? err.message : "Network error while contacting mail service.")
            };
          } finally {
            if (timerId) clearTimeout(timerId);
          }
        };

        const renderResultCard = (wrapEl, state) => {
          const isSent = state.emailed;
          const isPending = state.pending;
          const isAct = state.needsActivation;
          const iconName = isSent ? "circle-check" : isPending ? "clock" : "mail";
          const iconColor = isSent ? "text-emerald-500" : isPending ? "text-royal" : "text-amber-500";
          const title = isSent
            ? "Enquiry Received"
            : isPending
            ? "Enquiry Recorded — Sending Email…"
            : isAct
            ? "Email Activation Required (One-Time)"
            : "Enquiry Recorded";
          const firstName = esc(name.split(" ")[0]);
          const kindLabel = eqType === "quote" ? "quote request" : "enquiry";
          const statusNote = isSent
            ? `Thank you, ${firstName}. Your ${kindLabel} has been sent to <strong class="text-navy">${esc(targetEmail)}</strong> and our engineering team will reach out shortly.`
            : isPending
            ? `Thank you, ${firstName}. Your ${kindLabel} is saved and currently delivering to <strong class="text-navy">${esc(targetEmail)}</strong> in the background. You can wait a moment for confirmation or send instantly via WhatsApp / Email below.`
            : isAct
            ? `One-time setup needed: FormSubmit has sent an <strong class="text-navy">Activate Form</strong> email to <strong class="text-navy">${esc(targetEmail)}</strong>. Check <strong>Inbox, Spam, and Promotions</strong> and click that activation link once to unlock automatic email delivery.`
            : `Thank you, ${firstName}. Your ${kindLabel} was recorded, but automatic email delivery did not complete${state.serverMsg ? ` (${esc(state.serverMsg)})` : ""}. Please click below to send via Email App or WhatsApp.`;

          wrapEl.innerHTML = `<div class="border p-8 sm:p-10 text-center bg-white border-steel" data-testid="enquiry-success">
            ${I.svg(iconName, 44, `mx-auto ${iconColor}`)}
            <h3 class="mt-4 font-display font-bold text-xl text-navy">${title}</h3>
            <p class="mt-2 text-sm text-slate-600 leading-relaxed">${statusNote}</p>
            <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a href="${esc(mailtoHref)}" class="inline-flex items-center gap-2 bg-navy text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-5 py-3 hover:bg-royal transition-colors">${I.svg("mail", 14)} Open in Email App</a>
              <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 bg-[#128C4A] text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-5 py-3 hover:bg-[#0d7a3f] transition-colors">${I.svg("message-circle", 14)} Send via WhatsApp</a>
              <button type="button" id="enquiry-new-btn" data-testid="enquiry-new-btn" class="font-mono text-[11px] uppercase tracking-[0.14em] font-semibold px-6 py-3 border border-royal text-royal hover:bg-royal hover:text-white transition-colors">Submit Another Enquiry</button>
            </div>
          </div>`;
          document.getElementById("enquiry-new-btn")?.addEventListener("click", () => renderApp());
        };

        const sendPromise = sendMailAsync();
        const quick = await Promise.race([
          sendPromise.then((res) => ({ finished: true, ...res })),
          new Promise((resolve) => setTimeout(() => resolve({ finished: false }), 2000))
        ]);

        const wrap = document.getElementById("enquiry-form-container");
        if (quick.finished) {
          if (quick.emailed) {
            showToast(`Quote request sent to ${targetEmail}.`);
          } else if (quick.needsActivation) {
            showToast(`Activation email sent to ${targetEmail}. Check Inbox & Spam.`, "info");
          } else {
            showToast("Enquiry saved. Use Email App or WhatsApp below to send.", "info");
          }
          if (wrap) {
            renderResultCard(wrap, quick);
          } else if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origBtnHtml;
          }
        } else {
          showToast("Enquiry saved — completing email delivery in background…", "info");
          if (wrap) {
            renderResultCard(wrap, { emailed: false, pending: true, needsActivation: false, serverMsg: "" });
            sendPromise.then((finalRes) => {
              if (!document.body.contains(wrap)) return;
              renderResultCard(wrap, finalRes);
              if (finalRes.emailed) {
                showToast(`Quote request sent to ${targetEmail}.`);
              } else if (finalRes.needsActivation) {
                showToast(`Activation email sent to ${targetEmail}. Check Inbox & Spam.`, "info");
              }
            });
          } else if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origBtnHtml;
          }
        }
      });
    }

    // Admin Login
    document.getElementById("admin-login-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("admin-email").value.trim();
      setAdminUser({ email });
      showToast("Signed in to local admin portal.");
      navigate("/admin");
    });

    // Admin Logout
    document.getElementById("admin-logout-btn")?.addEventListener("click", () => {
      setAdminUser(null);
      navigate("/admin/login");
    });

    // Admin Products CRUD
    document.getElementById("admin-add-product-btn")?.addEventListener("click", () => {
      adminModalProduct = { slug: "", name: "", category: "Food Processing Machinery", division: "food", tagline: "", intro: "", working_principle: "", components: [], applications: [], materials: "", customization: [], specs: [], image: D.images.customEng, gallery: [], featured: false, legacy: false, order: 100 };
      renderApp();
    });
    document.querySelectorAll(".admin-edit-prod").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-edit-prod");
        const found = getProducts().find((p) => p.slug === slug);
        if (found) {
          adminModalProduct = { ...found, _existing: found.slug };
          renderApp();
        }
      });
    });
    document.querySelectorAll(".admin-del-prod").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-del-prod");
        saveProducts(getProducts().filter((p) => p.slug !== slug));
        showToast("Product removed.");
        renderApp();
      });
    });
    document.getElementById("product-editor-close")?.addEventListener("click", () => { adminModalProduct = null; renderApp(); });
    document.getElementById("product-form-cancel")?.addEventListener("click", () => { adminModalProduct = null; renderApp(); });
    document.getElementById("pf-add-spec")?.addEventListener("click", () => {
      const container = document.getElementById("pf-specs-rows");
      if (!container) return;
      const row = document.createElement("div");
      row.className = "flex gap-2 pf-spec-row";
      row.innerHTML = `<input class="w-full bg-white border border-steel px-3.5 py-2.5 text-sm text-navy pf-spec-label" placeholder="Label" /><input class="w-full bg-white border border-steel px-3.5 py-2.5 text-sm text-navy pf-spec-value" placeholder="Value" /><button type="button" class="px-2 text-slate-400 hover:text-red-600 pf-remove-spec">${I.svg("x", 16)}</button>`;
      row.querySelector(".pf-remove-spec").addEventListener("click", () => row.remove());
      container.appendChild(row);
    });
    document.querySelectorAll(".pf-remove-spec").forEach((b) => b.addEventListener("click", () => b.closest(".pf-spec-row")?.remove()));
    document.getElementById("product-editor-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const splitLines = (id) => document.getElementById(id).value.split("\n").map((s) => s.trim()).filter(Boolean);
      const specs = Array.from(document.querySelectorAll(".pf-spec-row")).map((row) => ({
        label: row.querySelector(".pf-spec-label").value.trim(),
        value: row.querySelector(".pf-spec-value").value.trim()
      })).filter((s) => s.label && s.value);

      const rawSlug = (document.getElementById("pf-slug").value || document.getElementById("pf-name").value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const updated = {
        ...adminModalProduct,
        name: document.getElementById("pf-name").value.trim(),
        slug: adminModalProduct._existing || rawSlug,
        category: document.getElementById("pf-category").value,
        division: document.getElementById("pf-division").value,
        tagline: document.getElementById("pf-tagline").value.trim(),
        intro: document.getElementById("pf-intro").value.trim(),
        working_principle: document.getElementById("pf-working").value.trim(),
        components: splitLines("pf-components"),
        applications: splitLines("pf-applications"),
        materials: document.getElementById("pf-materials").value.trim(),
        customization: splitLines("pf-customization"),
        specs,
        image: document.getElementById("pf-image").value.trim(),
        gallery: [document.getElementById("pf-image").value.trim()].filter(Boolean),
        featured: document.getElementById("pf-featured").checked,
        legacy: document.getElementById("pf-legacy").checked
      };
      delete updated._existing;
      const list = [...getProducts()];
      if (adminModalProduct._existing) {
        const idx = list.findIndex((p) => p.slug === adminModalProduct._existing);
        if (idx >= 0) list[idx] = updated;
        showToast("Product updated.");
      } else {
        list.push(updated);
        showToast("Product added.");
      }
      saveProducts(list);
      adminModalProduct = null;
      renderApp();
    });

    // Admin Projects CRUD
    document.getElementById("admin-add-project-btn")?.addEventListener("click", () => {
      adminModalProject = { slug: "", title: "", category: "Raisin Processing Plants", description: "", scope: "", technical: "", images: [], legacy: false, order: 100 };
      renderApp();
    });
    document.querySelectorAll(".admin-edit-proj").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-edit-proj");
        const found = getProjects().find((p) => p.slug === slug);
        if (found) {
          adminModalProject = { ...found, _existing: found.slug };
          renderApp();
        }
      });
    });
    document.querySelectorAll(".admin-del-proj").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-del-proj");
        saveProjects(getProjects().filter((p) => p.slug !== slug));
        showToast("Project removed.");
        renderApp();
      });
    });
    document.getElementById("project-editor-close")?.addEventListener("click", () => { adminModalProject = null; renderApp(); });
    document.getElementById("project-form-cancel")?.addEventListener("click", () => { adminModalProject = null; renderApp(); });
    document.getElementById("project-editor-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const rawSlug = (document.getElementById("pj-slug").value || document.getElementById("pj-title").value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const updated = {
        ...adminModalProject,
        title: document.getElementById("pj-title").value.trim(),
        slug: adminModalProject._existing || rawSlug,
        category: document.getElementById("pj-category").value,
        legacy: document.getElementById("pj-legacy").checked,
        description: document.getElementById("pj-desc").value.trim(),
        scope: document.getElementById("pj-scope").value.trim(),
        technical: document.getElementById("pj-tech").value.trim(),
        images: document.getElementById("pj-images").value.split("\n").map((s) => s.trim()).filter(Boolean)
      };
      delete updated._existing;
      const list = [...getProjects()];
      if (adminModalProject._existing) {
        const idx = list.findIndex((p) => p.slug === adminModalProject._existing);
        if (idx >= 0) list[idx] = updated;
        showToast("Project updated.");
      } else {
        list.push(updated);
        showToast("Project added.");
      }
      saveProjects(list);
      adminModalProject = null;
      renderApp();
    });

    // Admin Enquiries
    document.querySelectorAll(".eq-filter-btn").forEach((b) => {
      b.addEventListener("click", () => {
        adminEnquiryFilter = b.getAttribute("data-eq-filter");
        renderApp();
      });
    });
    document.querySelectorAll(".eq-toggle-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-eq-toggle");
        adminExpandedEnquiry = adminExpandedEnquiry === id ? null : id;
        renderApp();
      });
    });
    document.querySelectorAll(".eq-status-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-eq-id");
        const st = b.getAttribute("data-eq-status");
        const list = getEnquiries().map((e) => (e.id === id ? { ...e, status: st } : e));
        saveEnquiries(list);
        showToast(`Marked as ${st}.`);
        renderApp();
      });
    });
    document.getElementById("enquiry-export-btn")?.addEventListener("click", () => {
      const rows = [["Name", "Company", "Mobile", "Email", "Interested In", "Type", "Requirements", "Status", "Date"]];
      getEnquiries().forEach((e) => rows.push([e.name, e.company, e.mobile, e.email, e.product_interest, e.enquiry_type, (e.requirements || "").replace(/\n/g, " "), e.status, e.created_at]));
      const csv = rows.map((r) => r.map((c) => `"${String(c == null ? "" : c).replace(/"/g, '""')}"`).join(",")).join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      a.download = "vertex-groups-enquiries.csv";
      a.click();
    });

    // Admin Settings
    document.getElementById("settings-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const updated = {
        contact_phone: document.getElementById("set-contact_phone").value.trim(),
        contact_email: document.getElementById("set-contact_email").value.trim(),
        notification_email: document.getElementById("set-notification_email").value.trim(),
        web3forms_key: (document.getElementById("set-web3forms_key")?.value || "").trim(),
        whatsapp_number: document.getElementById("set-whatsapp_number").value.trim(),
        address: document.getElementById("set-address").value.trim(),
        maps_query: document.getElementById("set-maps_query").value.trim()
      };
      saveSettings(updated);
      showToast("Settings saved.");
      renderApp();
    });
  }

  function renderApp() {
    const { pathname, params } = parseRoute();
    const isAdmin = pathname.startsWith("/admin");
    smoothScroll.setEnabled(!isAdmin);
    smoothScroll.reset();
    const root = document.getElementById("root");
    if (!root) return;

    if (pathname === "/admin/login") {
      root.innerHTML = renderAdminLogin();
      root.classList.remove("vg-booting");
      root.style.visibility = "visible";
      attachEvents(pathname);
      window.scrollTo(0, 0);
      return;
    }

    if (isAdmin) {
      root.innerHTML = renderAdminShell(pathname);
      root.classList.remove("vg-booting");
      root.style.visibility = "visible";
      attachEvents(pathname);
      window.scrollTo(0, 0);
      return;
    }

    let pageHtml = "";
    if (pathname === "/") pageHtml = renderHome();
    else if (pathname === "/about") pageHtml = renderAbout();
    else if (pathname === "/products") pageHtml = renderProducts(params);
    else if (pathname.startsWith("/products/")) pageHtml = renderProductDetail(pathname.slice("/products/".length));
    else if (pathname === "/raisin-processing-plant") pageHtml = renderRaisinPlant();
    else if (pathname === "/food-processing-solutions") pageHtml = renderFoodProcessing();
    else if (pathname === "/fabrication") pageHtml = renderFabrication();
    else if (pathname.startsWith("/services/")) pageHtml = renderProductDetail(pathname.slice("/services/".length));
    else if (pathname === "/infrastructure") pageHtml = renderInfrastructure();
    else if (pathname === "/projects") pageHtml = renderProjects();
    else if (pathname === "/contact") pageHtml = renderContact(params);
    else pageHtml = renderHome();

    const settings = getSettings();
    root.innerHTML = `<div class="min-h-screen flex flex-col">
      ${renderNavbar(pathname)}
      <main class="flex-1 page-route-anim">${pageHtml}</main>
      ${renderFooter(settings)}
      ${renderWhatsAppFloat(settings)}
    </div>`;

    root.classList.remove("vg-booting");
    root.style.visibility = "visible";
    window.scrollTo({ top: 0, behavior: "instant" });
    attachEvents(pathname);
    requestAnimationFrame(() => bindScrollAnimations());
  }

  window.addEventListener("popstate", renderApp);
  window.addEventListener("hashchange", renderApp);
  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", renderApp);
  } else {
    renderApp();
  }
})();
