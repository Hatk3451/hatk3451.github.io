// 卡面替换图鉴：读 data/site.json，画三个职业的卡图网格和大图对比。纯原生 JS，不依赖任何外部文件。
(function () {
  "use strict"

  var STYLE = {
    IroncladFemPortraits: { short: "铁甲", icon: "ironclad", accent: "#e0573f" },
    NecrobinderFemPortraits: { short: "亡灵", icon: "necrobinder", accent: "#9fa6ff" },
    RegentFemPortraits: { short: "储君", icon: "regent", accent: "#f0943a" },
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
  function icon(st, cls) {
    return st.icon ? h("img", { class: cls, src: "assets/icon-" + st.icon + ".webp", alt: "", width: 85, height: 85, decoding: "async" }) : null
  }
  /** 有游戏画的整卡上半部就用它，没有退回原图。 */
  function face(im) { return im ? im.card || im : null }

  var data = null

  fetch("data/site.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json() })
    .then(function (d) { data = d; render() })
    .catch(function () {
      $("mods").innerHTML = '<p class="error">卡图数据没载入成功，刷新一下试试。</p>'
    })

  /** 网格里显示的那张：有主图显示主图，其余显示原版（没原版就退回第一张替换图）。 */
  function gridImg(card) {
    if (card.status === "anime" && card.art[0]) return card.art[0]
    return card.original || card.art[0] || null
  }

  function render() {
    var mods = data.mods || []
    var hero = $("hero-classes")
    var links = $("topbar-links")
    mods.forEach(function (m) {
      var st = STYLE[m.modId] || {}
      var href = "#" + m.modId
      hero.appendChild(h("a", { class: "hero-class", href: href, style: st.accent ? "--accent:" + st.accent : null }, [
        icon(st, "hero-class-icon"),
        h("span", { class: "hero-class-body" }, [
          h("span", { class: "hero-class-name", text: m.className }),
          h("span", { class: "hero-class-count", html: "已替换 <b>" + m.stats.anime + "</b> 张" }),
        ]),
      ]))
      links.appendChild(h("a", { href: href, "data-mod": m.modId }, [icon(st, "topbar-icon"), h("span", { text: st.short || m.className })]))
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
    var mp = m.stats.multiplayer
    var mpPct = mp && mp.total ? Math.round((mp.anime / mp.total) * 100) : 0
    var btns = [
      m.links && m.links.workshop
        ? h("a", { class: "btn", href: m.links.workshop, target: "_blank", rel: "noopener", text: "Steam 创意工坊" })
        : null,
      m.links && m.links.nexus
        ? h("a", { class: "btn btn-alt", href: m.links.nexus, target: "_blank", rel: "noopener", text: "Nexus Mods" })
        : null,
    ]
    var head = h("div", { class: "mod-head" }, [
      h("div", { class: "banner mod-banner" }, [h("h2", { text: m.className })]),
      h("div", { class: "panel mod-panel" }, [
        h("div", { class: "mod-top" }, [
          m.cover ? h("img", { class: "mod-cover", src: m.cover.thumb, alt: "", loading: "lazy", decoding: "async" }) : null,
          h("div", { class: "mod-titles" }, [
            h("p", { class: "mod-title", text: m.title }),
            h("div", { class: "mod-meta" }, [
              m.version ? h("span", { class: "mod-ver", text: m.version }) : null,
              buildState(m.stats),
            ]),
          ]),
        ]),
        h("div", { class: "mod-progress" }, [
          h("div", { class: "mod-progress-row" }, [
            h("span", { html: "已替换 <b>" + m.stats.anime + "</b> / " + m.stats.total + " 张" }),
            h("span", { text: pct + "%" }),
          ]),
          h("div", { class: "mod-bar" }, [h("i", { style: "width:" + pct + "%" })]),
          mp && mp.total ? h("div", { class: "mod-progress-mp" }, [
            h("div", { class: "mod-progress-row" }, [
              h("span", { html: "多人卡 <b>" + mp.anime + "</b> / " + mp.total + " 张 · 以后的阶段" }),
              h("span", { text: mpPct + "%" }),
            ]),
            h("div", { class: "mod-bar mod-bar-mp" }, [h("i", { style: "width:" + mpPct + "%" })]),
          ]) : null,
          m.stats.exempt ? h("p", { class: "mod-exempt", text: "另有 " + m.stats.exempt + " 张没有角色出镜，无需替换" }) : null,
        ]),
        h("div", { class: "mod-btns" }, btns),
      ]),
    ])

    // 先古卡的卡框不一样，单独排一组；大图里的上一张/下一张也按页面上的顺序走。
    // 多人卡属于以后的阶段，放在最后单独一组。
    var flat = [], tall = [], multi = []
    m.cards.forEach(function (c) { (c.tag === "multiplayer" ? multi : isAncient(c) ? tall : flat).push(c) })
    m.view = flat.concat(tall, multi)
    var grid = h("div", { class: "grid" })
    flat.forEach(function (c, i) { grid.appendChild(renderTile(c, mi, i)) })
    var kids = [head, grid]
    function group(title, cards, start, cls) {
      if (!cards.length) return
      kids.push(h("h3", { class: "grid-sub" }, [h("span", { text: title })]))
      var g = h("div", { class: "grid few " + cls })
      cards.forEach(function (c, i) { g.appendChild(renderTile(c, mi, start + i)) })
      kids.push(g)
    }
    group("先古卡", tall, flat.length, "ancient")
    group("多人卡 · 以后的阶段", multi, flat.length + tall.length, "multi")

    return h("section", {
      class: "mod", id: m.modId, "data-mod": m.modId,
      style: st.accent ? "--accent:" + st.accent : null,
    }, [h("div", { class: "mod-inner" }, kids)])
  }
  function isAncient(c) {
    if (c.rarity === "ancient") return true
    var im = gridImg(c)
    return !!(im && im.h > im.w)
  }

  function renderTile(c, mi, ci) {
    var src = gridImg(c)
    var im = face(src)
    var framed = !!(src && src.card)
    var variants = c.art.filter(function (a) { return a.kind === "variant" }).length
    var art = h("div", { class: "tile-art" + (framed ? " framed" : ""), style: im ? "aspect-ratio:" + im.w + "/" + im.h : null })
    if (im) art.appendChild(lazyImg(im.thumb, "main", c.name))
    var exempt = c.tag === "exempt" && c.status !== "anime"
    var tags = h("span", { class: "tile-tags" }, [
      exempt ? h("span", { class: "tag", text: "无需替换" }) : null,
      c.status === "original" && !exempt ? h("span", { class: "tag", text: "未替换" }) : null,
      c.status === "legacy" && !exempt ? h("span", { class: "tag", text: "旧版" }) : null,
      variants ? h("span", { class: "tag tag-alt", text: "+" + variants + " 异画" }) : null,
    ])

    var tile = h("button", {
      type: "button",
      class: "tile is-" + c.status + (exempt ? " exempt" : c.status !== "anime" ? " dim" : ""),
      "data-m": mi, "data-c": ci, title: c.name, "aria-label": c.name,
    }, [art, tags.childNodes.length ? tags : null])
    // 电脑上停在卡上会淡出原版（第一次停上去才去载）
    var peek = framed ? c.original && c.original.card : c.original
    if (c.status === "anime" && peek) {
      tile.addEventListener("mouseenter", function once() {
        tile.removeEventListener("mouseenter", once)
        if (!window.matchMedia("(hover: hover)").matches) return
        art.appendChild(lazyImg(peek.thumb, "peek", ""))
        tile.appendChild(h("span", { class: "tag peek-label", text: "原版" }))
      })
    }
    tile.addEventListener("click", function () { openLb(mi, ci) })
    return tile
  }

  // 施工状态（用户 11-30 定）：单人已替换 <40% 施工中，40%–85% 部分完成，≥85% 基本完成。
  function buildState(stats) {
    if (!stats || !stats.total) return null
    var r = stats.anime / stats.total
    var s = r < 0.4 ? ["wip", "正在施工中"] : r < 0.85 ? ["part", "正在施工中，部分完成"] : ["done", "基本完成"]
    return h("span", { class: "mod-state mod-state-" + s[0], text: s[1] })
  }

  // Ko-fi 官方打赏面板：点了才建 iframe（国内可能打不开，不拖慢首页），不引 Ko-fi 的脚本。
  function kofiButton(url) {
    var user = url.replace(/\/+$/, "").split("/").pop()
    var box = null, lastFocus = null
    function close() {
      if (!box) return
      box.remove(); box = null
      document.removeEventListener("keydown", onKey)
      if (lastFocus) lastFocus.focus()
    }
    function onKey(e) { if (e.key === "Escape") { e.preventDefault(); close() } }
    function open() {
      lastFocus = document.activeElement
      var frame = h("iframe", { class: "kofi-frame", title: "Ko-fi", loading: "eager",
        src: "https://ko-fi.com/" + encodeURIComponent(user) + "/?hidefeed=true&widget=true&embed=true&preview=true" })
      var closeBtn = h("button", { class: "lb-close", type: "button", "data-close": "", "aria-label": "关闭", text: "返回" })
      box = h("div", { class: "kofi", role: "dialog", "aria-modal": "true", "aria-label": "Ko-fi 打赏" }, [
        h("div", { class: "kofi-backdrop", "data-close": "" }),
        h("div", { class: "kofi-panel panel" }, [
          h("div", { class: "kofi-head" }, [closeBtn, h("p", { class: "kofi-title", text: "Ko-fi 打赏" })]),
          frame,
          h("a", { class: "kofi-fallback", href: url, target: "_blank", rel: "noopener", text: "打不开？去 Ko-fi 主页" }),
        ]),
      ])
      box.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close() })
      document.addEventListener("keydown", onKey)
      document.body.appendChild(box)
      closeBtn.focus()
    }
    var btn = h("a", { class: "btn btn-alt", href: url, target: "_blank", rel: "noopener", text: "Ko-fi（海外打赏）" })
    btn.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return
      e.preventDefault(); open()
    })
    return btn
  }

  function renderFooter() {
    var L = data.links || {}
    var kids = [
      h("div", { class: "banner footer-banner" }, [h("p", { text: "喜欢的话，来 B 站看看作者吧" })]),
      h("div", { class: "footer-btns" }, [
        L.bilibili ? h("a", { class: "btn btn-bili", href: L.bilibili, target: "_blank", rel: "noopener", text: "B 站主页" }) : null,
        L.afdian ? h("a", { class: "btn btn-afd", href: L.afdian, target: "_blank", rel: "noopener", text: "爱发电打赏" }) : null,
        L.kofi ? kofiButton(L.kofi) : null,
      ]),
    ]
    if (data.credits && data.credits.length) {
      kids.push(h("ul", { class: "credits" }, data.credits.map(function (c) {
        var pic = c.avatar ? h("img", { class: "credit-avatar", src: c.avatar, alt: "", width: 64, height: 64, loading: "lazy", decoding: "async" }) : null
        if (pic && c.url) pic = h("a", { class: "credit-face", href: c.url, target: "_blank", rel: "noopener", tabindex: "-1", "aria-hidden": "true" }, [pic])
        return h("li", { class: pic ? "has-avatar" : null }, [
          pic,
          h("span", { text: c.role }),
          c.url ? h("a", { href: c.url, target: "_blank", rel: "noopener", text: c.name }) : document.createTextNode(c.name),
        ])
      })))
    }
    var date = data.generatedAt ? new Date(data.generatedAt) : null
    var dateText = date && !isNaN(date) ? "数据更新于 " + date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate()) + "<br>" : ""
    kids.push(h("p", { class: "fine", html: dateText + "《杀戮尖塔 2》及其美术素材版权归 Mega Crit 所有<br>本站是粉丝制作的 mod 展示页，与官方无关" }))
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
    $("lb-class").textContent = m.className + (c.rarity === "ancient" ? " · 先古" : "") + (TAG_ZH[c.tag] ? " · " + TAG_ZH[c.tag] : "")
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
    if (c.status === "original") hint = "这张还没替换，先看看原版。"
    else if (art && orig) hint = "左右拖动对比原版 · 点「原版」「" + femLabel(art) + "」整张切换"
    else hint = ""
    if (c.status === "legacy") hint = "这张的替换图已降为旧版：游戏里默认显示原版，图鉴里可以切到旧版。"
    if (c.status !== "anime" && c.tag === "exempt") hint = "这张没有角色出镜，无需替换。"
    if (c.status === "original" && c.tag === "multiplayer") hint = "多人卡属于以后的阶段，还没替换，先看看原版。"
    $("lb-hint").textContent = hint

    buildCmp(art, orig)
  }
  var TAG_ZH = { exempt: "无需替换", multiplayer: "多人卡" }
  function femLabel(a) { return a.kind === "main" ? "替换版" : a.label }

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
    // 两边都有卡框图才用卡框图；否则都退回原图。
    var label = art ? femLabel(art) : ""
    var origFrame = orig && (art && Object.hasOwn(art, "originalCard") ? art.originalCard : orig.card)
    var framed = (!art || !!art.card) && (!orig || !!origFrame)
    var splitFrames = framed && art && art.splitFrames
    if (framed) { art = art && art.card; orig = origFrame }
    var ref = art || orig
    if (!ref) return
    cmp.dataset.w = ref.w; cmp.dataset.h = ref.h
    var both = !!(art && orig)
    cmp.classList.toggle("single", !both)
    cmp.classList.toggle("framed", framed)
    if (orig) {
      var o = h("img", { class: splitFrames ? "orig orig-split" : "orig", alt: "原版" })
      if (splitFrames) o.style.clipPath = "inset(0 calc(100% - var(--x, 50%)) 0 0)"
      progressive(o, orig); cmp.appendChild(o)
    }
    if (art) { var f = h("img", { class: both ? "fem" : "", alt: label }); progressive(f, art); cmp.appendChild(f) }
    if (both) {
      cmp.appendChild(h("div", { class: "cmp-line" }, [h("span", { class: "cmp-knob" })]))
      var tl = h("button", { type: "button", class: "cmp-tag left", text: "原版" })
      var tr = h("button", { type: "button", class: "cmp-tag right", text: label })
      tl.addEventListener("click", function () { touched = true; setX(lb.x >= 99 ? 50 : 100, true) })
      tr.addEventListener("click", function () { touched = true; setX(lb.x <= 1 ? 50 : 0, true) })
      ;[tl, tr].forEach(function (t) { t.addEventListener("pointerdown", function (e) { e.stopPropagation() }) })
      cmp.appendChild(tl); cmp.appendChild(tr)
    } else {
      cmp.appendChild(h("span", { class: "cmp-tag " + (art ? "right" : "left"), text: art ? label : "原版" }))
    }
    // 先整张显示替换图，停一下再把对比线滑到中间，顺便提示能拖。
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
      cmp.querySelectorAll(".fem, .cmp-line, .orig-split").forEach(function (el) {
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
    cmp.querySelectorAll(".fem, .cmp-line, .orig-split").forEach(function (el) { el.style.transition = "" })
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
