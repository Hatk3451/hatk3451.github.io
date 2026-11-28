// 卡面娘化图鉴：读 data/site.json，画三个职业的卡图网格和大图对比。纯原生 JS，不依赖任何外部文件。
(function () {
  "use strict"

  var STYLE = {
    IroncladFemPortraits: { short: "铁甲", accent: "#e0675a", glow: "rgba(200, 71, 60, 0.16)" },
    NecrobinderFemPortraits: { short: "亡灵", accent: "#c79be8", glow: "rgba(170, 110, 220, 0.15)" },
    RegentFemPortraits: { short: "储君", accent: "#eda55a", glow: "rgba(230, 150, 60, 0.15)" },
  }
  var TYPE_ZH = { attack: "攻击", skill: "技能", power: "能力", status: "状态", curse: "诅咒", quest: "任务" }

  var ICON = {
    steam: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="15" cy="9.5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.6" cy="15.4" r="1.9" fill="currentColor"/><path d="M8.6 15.4l4.6-4.2" stroke="currentColor" stroke-width="1.8"/></svg>',
    nexus: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v11m0 0l-4.5-4.5M12 14l4.5-4.5M4 17v2.5h16V17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bili: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7.5 3.5l3 3m6-3l-3 3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><rect x="2.8" y="6.5" width="18.4" height="13.5" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 11.5v2M15.5 11.5v2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" fill="currentColor"/></svg>',
    knob: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  }

  var $ = function (id) { return document.getElementById(id) }
  function h(tag, attrs, kids) {
    var el = document.createElement(tag)
    if (attrs) for (var k in attrs) {
      var v = attrs[k]
      if (v == null || v === false) continue
      if (k === "class") el.className = v
      else if (k === "text") el.textContent = v
      else if (k === "html") el.innerHTML = v
      else if (k === "style") el.style.cssText = v
      else el.setAttribute(k, v === true ? "" : v)
    }
    if (kids) kids.forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c) })
    return el
  }
  function lazyImg(src, cls, alt) {
    var img = h("img", { src: src, class: cls, alt: alt || "", loading: "lazy", decoding: "async", draggable: "false" })
    var done = function () { img.classList.add("ok") }
    if (img.complete && img.naturalWidth) done()
    else img.addEventListener("load", done)
    return img
  }

  var data = null

  fetch("data/site.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json() })
    .then(function (d) { data = d; render() })
    .catch(function () {
      $("mods").innerHTML = '<p class="error">卡图数据没载入成功，刷新一下试试。</p>'
    })

  /** 网格里显示的那张：有主图显示主图，其余显示原版（没原版就退回第一张娘化图）。 */
  function gridImg(card) {
    if (card.status === "anime" && card.art[0]) return card.art[0]
    return card.original || card.art[0] || null
  }

  function render() {
    var mods = data.mods || []
    // 首屏三个职业入口
    var hero = $("hero-classes")
    var links = $("topbar-links")
    mods.forEach(function (m) {
      var st = STYLE[m.modId] || {}
      var href = "#" + m.modId
      hero.appendChild(h("a", { class: "hero-class", href: href }, [
        m.cover ? h("img", { src: m.cover.thumb, alt: m.className, decoding: "async" }) : null,
        h("span", { class: "hero-class-body" }, [
          h("span", { class: "hero-class-name", text: m.className }),
          h("span", { class: "hero-class-count", text: "已娘化 " + m.stats.anime + " 张" }),
        ]),
      ]))
      links.appendChild(h("a", { href: href, "data-mod": m.modId, text: st.short || m.className }))
    })

    var main = $("mods")
    main.innerHTML = ""
    mods.forEach(function (m, mi) { main.appendChild(renderMod(m, mi)) })
    renderFooter()
    setupTopbar()
  }

  function renderMod(m, mi) {
    var st = STYLE[m.modId] || {}
    var pct = m.stats.total ? Math.round((m.stats.anime / m.stats.total) * 100) : 0
    var btns = [
      m.links && m.links.workshop
        ? h("a", { class: "btn btn-gold", href: m.links.workshop, target: "_blank", rel: "noopener", html: ICON.steam + "<span>Steam 创意工坊</span>" })
        : null,
      m.links && m.links.nexus
        ? h("a", { class: "btn", href: m.links.nexus, target: "_blank", rel: "noopener", html: ICON.nexus + "<span>Nexus Mods</span>" })
        : null,
    ]
    var head = h("div", { class: "mod-head" }, [
      m.cover ? h("img", { class: "mod-cover", src: m.cover.thumb, alt: "", loading: "lazy", decoding: "async" }) : null,
      h("div", { class: "mod-titles" }, [
        h("p", { class: "mod-class" }, [m.className, m.version ? h("span", { class: "mod-ver", text: m.version }) : null]),
        h("h2", { class: "mod-title", text: m.title }),
      ]),
      m.description ? h("p", { class: "mod-desc", text: m.description }) : null,
      h("div", { class: "mod-progress" }, [
        h("div", { class: "mod-progress-row" }, [
          h("span", { html: "已娘化 <b>" + m.stats.anime + "</b> / " + m.stats.total + " 张" }),
          h("span", { text: pct + "%" }),
        ]),
        h("div", { class: "mod-bar" }, [h("i", { style: "width:" + pct + "%" })]),
      ]),
      h("div", { class: "mod-btns" }, btns),
    ])

    // 先古卡是竖图，单独排一行；大图里的上一张/下一张也按页面上的顺序走。
    var flat = [], tall = []
    m.cards.forEach(function (c) { (isTall(c) ? tall : flat).push(c) })
    m.view = flat.concat(tall)
    var grid = h("div", { class: "grid" })
    flat.forEach(function (c, i) { grid.appendChild(renderTile(c, mi, i)) })
    var kids = [head, grid]
    if (tall.length) {
      kids.push(h("h3", { class: "grid-sub", text: "先古卡" }))
      var tg = h("div", { class: "grid tall" })
      tall.forEach(function (c, i) { tg.appendChild(renderTile(c, mi, flat.length + i)) })
      kids.push(tg)
    }

    return h("section", {
      class: "mod", id: m.modId, "data-mod": m.modId,
      style: (st.accent ? "--accent:" + st.accent + ";" : "") + (st.glow ? "--glow:" + st.glow : ""),
    }, [h("div", { class: "mod-inner" }, kids)])
  }
  function isTall(c) { var im = gridImg(c); return !!(im && im.h > im.w) }

  function renderTile(c, mi, ci) {
    var im = gridImg(c)
    var tall = im && im.h > im.w
    var variants = c.art.filter(function (a) { return a.kind === "variant" }).length
    var art = h("div", { class: "tile-art", style: tall ? "aspect-ratio:" + im.w + "/" + im.h : null })
    if (im) art.appendChild(lazyImg(im.thumb, "main", c.name))
    if (c.status === "original") art.appendChild(h("span", { class: "badge", text: "未娘化" }))
    if (c.status === "legacy") art.appendChild(h("span", { class: "badge legacy", text: "旧版" }))
    if (variants) art.appendChild(h("span", { class: "chip-alt", text: "+" + variants + " 异画" }))

    var tile = h("button", {
      type: "button",
      class: "tile" + (tall ? " tall" : "") + (c.status !== "anime" ? " dim" : ""),
      "data-m": mi, "data-c": ci, title: c.name,
    }, [
      art,
      h("div", { class: "tile-meta" }, [
        h("i", { class: "tile-gem r-" + (c.rarity || "common") }),
        h("span", { class: "tile-name", text: c.name }),
        c.type && TYPE_ZH[c.type] ? h("span", { class: "tile-type", text: TYPE_ZH[c.type] }) : null,
      ]),
    ])
    // 电脑上停在卡上会淡出原版（第一次停上去才去载）
    if (c.status === "anime" && c.original) {
      tile.addEventListener("mouseenter", function once() {
        tile.removeEventListener("mouseenter", once)
        if (!window.matchMedia("(hover: hover)").matches) return
        art.insertBefore(lazyImg(c.original.thumb, "peek", ""), art.querySelector(".badge, .chip-alt"))
        art.appendChild(h("span", { class: "badge peek-label", text: "原版" }))
      })
    }
    tile.addEventListener("click", function () { openLb(mi, ci) })
    return tile
  }

  function renderFooter() {
    var L = data.links || {}
    var kids = [
      h("p", { class: "footer-title", text: "喜欢的话，来 B 站看看作者吧" }),
      h("p", { class: "footer-sub", text: "卡图娘化的视频系列「HATK的卡图娘化」就在 B 站" }),
      h("div", { class: "footer-btns" }, [
        L.bilibili ? h("a", { class: "btn btn-bili", href: L.bilibili, target: "_blank", rel: "noopener", html: ICON.bili + "<span>B 站主页</span>" }) : null,
        L.afdian ? h("a", { class: "btn btn-afd", href: L.afdian, target: "_blank", rel: "noopener", html: ICON.heart + "<span>爱发电打赏</span>" }) : null,
      ]),
    ]
    if (data.credits && data.credits.length) {
      kids.push(h("ul", { class: "credits" }, data.credits.map(function (c) {
        return h("li", null, [
          h("span", { text: c.role }),
          c.url ? h("a", { href: c.url, target: "_blank", rel: "noopener", text: c.name }) : document.createTextNode(c.name),
        ])
      })))
    }
    var date = data.generatedAt ? new Date(data.generatedAt) : null
    var dateText = date && !isNaN(date) ? "数据更新于 " + date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate()) + "<br>" : ""
    kids.push(h("p", { class: "fine", html: dateText + "《杀戮尖塔 2》版权归 Mega Crit 所有<br>本站是粉丝制作的 mod 展示页，与官方无关" }))
    $("footer").appendChild(h("div", { class: "footer-inner" }, kids))
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n }

  function setupTopbar() {
    var bar = $("topbar")
    var hero = document.querySelector(".hero-classes")
    if (!("IntersectionObserver" in window)) { bar.classList.add("show"); return }
    new IntersectionObserver(function (es) {
      bar.classList.toggle("show", !es[0].isIntersecting && es[0].boundingClientRect.top < 0)
    }).observe(hero)
    var links = {}
    Array.prototype.forEach.call(document.querySelectorAll(".topbar-links a"), function (a) { links[a.dataset.mod] = a })
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return
        for (var k in links) links[k].classList.toggle("on", k === e.target.dataset.mod)
      })
    }, { rootMargin: "-45% 0px -50% 0px" })
    Array.prototype.forEach.call(document.querySelectorAll("section.mod"), function (s) { io.observe(s) })
  }

  // ---------------- 大图对比 ----------------
  var lb = { open: false, m: 0, c: 0, a: 0, x: 50 }
  var lbEl = $("lb"), cmp = $("cmp")

  if (history.state && history.state.lb) history.replaceState(null, "")

  function openLb(mi, ci) {
    lb.m = mi; lb.c = ci; lb.a = 0; lb.x = 50
    if (!lb.open) {
      lb.open = true
      lbEl.hidden = false
      document.body.classList.add("lb-open")
      history.pushState({ lb: true }, "")
    }
    renderLb()
  }
  function closeLb() {
    if (!lb.open) return
    if (history.state && history.state.lb) history.back() // 由 popstate 真正关掉
    else hideLb()
  }
  function hideLb() {
    lb.open = false
    lbEl.hidden = true
    document.body.classList.remove("lb-open")
    cmp.innerHTML = ""
    var t = document.querySelector('.tile[data-m="' + lb.m + '"][data-c="' + lb.c + '"]')
    if (t) t.focus({ preventScroll: true })
  }
  window.addEventListener("popstate", function () { if (lb.open && !(history.state && history.state.lb)) hideLb() })

  function step(d) {
    var cards = data.mods[lb.m].view
    var n = lb.c + d
    if (n < 0 || n >= cards.length) return
    lb.c = n; lb.a = 0; lb.x = 50
    renderLb()
  }

  function renderLb() {
    var m = data.mods[lb.m], c = m.view[lb.c]
    var st = STYLE[m.modId] || {}
    lbEl.style.setProperty("--accent", st.accent || "")
    $("lb-class").textContent = m.className + (c.rarity === "ancient" ? " · 先古" : "")
    $("lb-name").textContent = c.name
    $("lb-count").textContent = lb.c + 1 + " / " + m.view.length
    ;["lb-prev", "lb-prev2"].forEach(function (id) { $(id).disabled = lb.c === 0 })
    ;["lb-next", "lb-next2"].forEach(function (id) { $(id).disabled = lb.c === m.view.length - 1 })

    var tabs = $("lb-tabs")
    tabs.innerHTML = ""
    if (c.art.length > 1 || (c.art[0] && c.art[0].kind !== "main")) {
      c.art.forEach(function (a, i) {
        var b = h("button", { type: "button", class: "lb-tab" + (i === lb.a ? " on" : ""), text: a.label })
        b.addEventListener("click", function () { lb.a = i; renderLb() })
        tabs.appendChild(b)
      })
    }

    var art = c.art[lb.a] || null
    var orig = c.original
    var hint
    if (c.status === "original") hint = "这张还没娘化，先看看原版。"
    else if (art && orig) hint = "左右拖动对比原版 · 点「原版」「" + femLabel(art) + "」整张切换"
    else hint = ""
    if (c.status === "legacy") hint = "这张的娘化图已降为旧版：游戏里默认显示原版，图鉴里可以切到旧版。"
    $("lb-hint").textContent = hint

    buildCmp(art, orig)
  }
  function femLabel(a) { return a.kind === "main" ? "娘化" : a.label }

  function progressive(img, im) {
    img.src = im.thumb
    if (im.full && im.full !== im.thumb) {
      var big = new Image()
      big.decoding = "async"
      big.onload = function () { if (img.isConnected) img.src = im.full }
      big.src = im.full
    }
  }

  function buildCmp(art, orig) {
    cmp.innerHTML = ""
    var ref = art || orig
    if (!ref) return
    cmp.dataset.w = ref.w; cmp.dataset.h = ref.h
    var both = !!(art && orig)
    cmp.classList.toggle("single", !both)
    if (orig) { var o = h("img", { class: "orig", alt: "原版" }); progressive(o, orig); cmp.appendChild(o) }
    if (art) { var f = h("img", { class: both ? "fem" : "", alt: femLabel(art) }); progressive(f, art); cmp.appendChild(f) }
    if (both) {
      cmp.appendChild(h("div", { class: "cmp-line" }, [h("span", { class: "cmp-knob", html: ICON.knob })]))
      var tl = h("button", { type: "button", class: "cmp-tag left", text: "原版" })
      var tr = h("button", { type: "button", class: "cmp-tag right", text: femLabel(art) })
      tl.addEventListener("click", function () { touched = true; setX(lb.x >= 99 ? 50 : 100, true) })
      tr.addEventListener("click", function () { touched = true; setX(lb.x <= 1 ? 50 : 0, true) })
      ;[tl, tr].forEach(function (t) { t.addEventListener("pointerdown", function (e) { e.stopPropagation() }) })
      cmp.appendChild(tl); cmp.appendChild(tr)
    } else {
      cmp.appendChild(h("span", { class: "cmp-tag " + (art ? "right" : "left"), text: art ? femLabel(art) : "原版" }))
    }
    // 先整张显示娘化图，停一下再把对比线滑到中间，顺便提示能拖。
    clearTimeout(revealTimer)
    if (both) {
      var token = (lb.token = {})
      setX(0, false)
      revealTimer = setTimeout(function () { if (lb.token === token && !touched) setX(50, true, 0.8) }, 650)
    } else setX(lb.x, false)
    touched = false
    fitCmp()
  }
  var revealTimer = 0, touched = false

  function setX(x, animate, secs) {
    lb.x = Math.max(0, Math.min(100, x))
    if (animate) {
      var s = secs || 0.35
      cmp.querySelectorAll(".fem, .cmp-line").forEach(function (el) {
        el.style.transition = "clip-path " + s + "s cubic-bezier(.4,0,.2,1), left " + s + "s cubic-bezier(.4,0,.2,1)"
        setTimeout(function () { el.style.transition = "" }, s * 1000 + 30)
      })
    }
    cmp.style.setProperty("--x", lb.x + "%")
  }

  function fitCmp() {
    if (!lb.open || !cmp.dataset.w) return
    // 图片框按剩余空间算：中间一栏的宽，减去下面标签和提示后的高
    var center = $("lb-center"), under = $("lb-under")
    var aw = center.clientWidth
    var ah = center.clientHeight - (under.offsetHeight ? under.offsetHeight + 14 : 0)
    var r = cmp.dataset.w / cmp.dataset.h
    var w = Math.min(aw, ah * r, +cmp.dataset.w * 1.25)
    cmp.style.width = Math.floor(w) + "px"
    cmp.style.height = Math.floor(w / r) + "px"
  }
  window.addEventListener("resize", fitCmp)

  // 拖动对比线
  var dragging = false
  function xFrom(e) { var b = cmp.getBoundingClientRect(); return ((e.clientX - b.left) / b.width) * 100 }
  cmp.addEventListener("pointerdown", function (e) {
    if (cmp.classList.contains("single")) return
    dragging = true
    touched = true
    cmp.querySelectorAll(".fem, .cmp-line").forEach(function (el) { el.style.transition = "" })
    try { cmp.setPointerCapture(e.pointerId) } catch (_) {}
    setX(xFrom(e))
  })
  cmp.addEventListener("pointermove", function (e) { if (dragging) setX(xFrom(e)) })
  ;["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { cmp.addEventListener(t, function () { dragging = false }) })

  lbEl.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeLb() })
  ;["lb-prev", "lb-prev2"].forEach(function (id) { $(id).addEventListener("click", function () { step(-1) }) })
  ;["lb-next", "lb-next2"].forEach(function (id) { $(id).addEventListener("click", function () { step(1) }) })
  document.addEventListener("keydown", function (e) {
    if (!lb.open) return
    if (e.key === "Escape") { e.preventDefault(); closeLb() }
    else if (e.key === "ArrowLeft") step(-1)
    else if (e.key === "ArrowRight") step(1)
  })
})()
