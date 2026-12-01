// 卡面替换图鉴：读 data/site.json，画三个职业的卡图网格和大图对比。纯原生 JS，不依赖任何外部文件。
// 中英双语：首次按浏览器语言（任一项 zh 开头就中文），顶栏可切换，选过记在 localStorage。
(function () {
  "use strict"

  var STYLE = {
    IroncladFemPortraits: { short: "铁甲", shortEn: "Ironclad", icon: "ironclad", accent: "#e0573f" },
    NecrobinderFemPortraits: { short: "亡灵", shortEn: "Necrobinder", icon: "necrobinder", accent: "#9fa6ff" },
    RegentFemPortraits: { short: "储君", shortEn: "Regent", icon: "regent", accent: "#f0943a" },
  }

  // ---------------- 界面文字 ----------------
  // 用词规矩：中文统一说「替换」；英文说 replace / replaced art。
  var STR = {
    zh: {
      siteName: "卡面替换图鉴",
      docTitle: "卡面替换图鉴 · 杀戮尖塔 2",
      desc: "杀戮尖塔 2 卡图替换 mod（铁甲战士、亡灵契约师、储君）的全部卡图，可与原版对比。",
      kicker: "杀戮尖塔 2 · 卡图替换 mod",
      navLabel: "导航",
      loading: "正在载入卡图……",
      loadError: "卡图数据没载入成功，刷新一下试试。",
      heroCount: function (n) { return "已替换 <b>" + n + "</b> 张" },
      workshop: "Steam 创意工坊",
      progress: function (a, t) { return "已替换 <b>" + a + "</b> / " + t + " 张" },
      progressMp: function (a, t) { return "多人卡 <b>" + a + "</b> / " + t + " 张 · 以后的阶段" },
      exemptNote: function (n) { return "另有 " + n + " 张没有角色出镜，无需替换" },
      groupAncient: "先古卡",
      groupMulti: "多人卡 · 以后的阶段",
      tagExempt: "无需替换",
      tagOriginal: "未替换",
      tagLegacy: "旧版",
      tagAlt: function (n) { return "+" + n + " 异画" },
      original: "原版",
      replaced: "替换版",
      stateWip: "正在施工中",
      statePart: "正在施工中，部分完成",
      stateDone: "基本完成",
      back: "返回",
      close: "关闭",
      prev: "上一张",
      next: "下一张",
      footerBanner: "喜欢的话，来 B 站看看作者吧",
      biliHome: "B 站主页",
      afdian: "爱发电打赏",
      kofiBtn: "Ko-fi（海外打赏）",
      updated: function (d) { return "数据更新于 " + d },
      legal: "《杀戮尖塔 2》及其美术素材版权归 Mega Crit 所有<br>本站是粉丝制作的 mod 展示页，与官方无关",
      tbBili: "B站",
      tbSupport: "支持作者",
      authorTitle: function (n) { return "作者 " + n + " 的 B 站主页" },
      supportTitle: "支持作者",
      supportText: "喜欢这些卡图的话，可以请作者喝杯咖啡。国内用爱发电，海外用 Ko-fi。",
      supportAfd: "爱发电（国内）",
      supportKofi: "Ko-fi（海外）",
      kofiTitle: "Ko-fi 打赏",
      kofiFallback: "打不开？去 Ko-fi 主页",
      lbAncient: " · 先古",
      lbExempt: "无需替换",
      lbMulti: "多人卡",
      hintOriginal: "这张还没替换，先看看原版。",
      hintDrag: function (l) { return "左右拖动对比原版 · 点「原版」「" + l + "」整张切换" },
      hintLegacy: "这张的替换图已降为旧版：游戏里默认显示原版，图鉴里可以切到旧版。",
      hintExempt: "这张没有角色出镜，无需替换。",
      hintMulti: "多人卡属于以后的阶段，还没替换，先看看原版。",
    },
    en: {
      siteName: "Card Art Gallery",
      docTitle: "Card Art Gallery · Slay the Spire 2",
      desc: "Every card from the Slay the Spire 2 card art replacement mods (Ironclad, Necrobinder, Regent), side by side with the originals.",
      kicker: "Slay the Spire 2 · Card art replacement mods",
      navLabel: "Navigation",
      loading: "Loading cards…",
      loadError: "Couldn't load the card data. Try refreshing.",
      heroCount: function (n) { return "<b>" + n + "</b> replaced" },
      workshop: "Steam Workshop",
      progress: function (a, t) { return "Replaced <b>" + a + "</b> / " + t },
      progressMp: function (a, t) { return "Multiplayer <b>" + a + "</b> / " + t + " · coming later" },
      exemptNote: function (n) { return n + " more " + (n === 1 ? "card has" : "cards have") + " no character in the art, so no replacement needed" },
      groupAncient: "Ancient Cards",
      groupMulti: "Multiplayer · Coming Later",
      tagExempt: "Not needed",
      tagOriginal: "Not replaced",
      tagLegacy: "Old",
      tagAlt: function (n) { return "+" + n + " alt" },
      original: "Original",
      replaced: "Replaced",
      stateWip: "Work in progress",
      statePart: "In progress · partly done",
      stateDone: "Mostly complete",
      back: "Back",
      close: "Close",
      prev: "Previous",
      next: "Next",
      footerBanner: "Enjoying the art?",
      biliHome: "Bilibili",
      afdian: "Tip on Afdian",
      kofiBtn: "Tip on Ko-fi",
      updated: function (d) { return "Data updated " + d },
      legal: "Slay the Spire 2 and its art belong to Mega Crit<br>This is a fan-made mod showcase, not affiliated with Mega Crit",
      tbBili: "Bilibili",
      tbSupport: "Support",
      authorTitle: function (n) { return n + " on Bilibili" },
      supportTitle: "Support the Artist",
      supportText: "If you enjoy the art, you can buy the artist a coffee. Ko-fi works worldwide; Afdian is for China.",
      supportAfd: "Afdian (China)",
      supportKofi: "Ko-fi",
      kofiTitle: "Tip on Ko-fi",
      kofiFallback: "Not loading? Open Ko-fi",
      lbAncient: " · Ancient",
      lbExempt: "No replacement needed",
      lbMulti: "Multiplayer",
      hintOriginal: "Not replaced yet. Here's the original.",
      hintDrag: function (l) { return "Drag to compare with the original · Tap “Original” or “" + l + "” to see either in full" },
      hintLegacy: "This replacement has been retired: the game shows the original by default, but you can still view the old art here.",
      hintExempt: "No character in this art, so it doesn't need replacing.",
      hintMulti: "Multiplayer cards come in a later phase. Not replaced yet. Here's the original.",
    },
  }
  var LANG_KEY = "site-lang"
  var LANG = detectLang()
  function detectLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY)
      if (saved === "zh" || saved === "en") return saved
    } catch (_) {}
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]
    for (var i = 0; i < list.length; i++) if (/^zh/i.test(list[i] || "")) return "zh"
    return "en"
  }
  function t(key) {
    var s = STR[LANG][key]
    if (s == null) s = STR.zh[key]
    return typeof s === "function" ? s.apply(null, Array.prototype.slice.call(arguments, 1)) : s
  }
  /** 英文模式取 obj[key + "En"]，缺了退回中文字段。 */
  function loc(obj, key) {
    if (!obj) return null
    if (LANG === "en") { var v = obj[key + "En"]; if (v != null && v !== "") return v }
    return obj[key]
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
  /** 有游戏画的整卡上半部就用它（英文模式优先英文卡），没有退回原图。 */
  function face(im) { return im ? loc(im, "card") || im : null }

  // 页面里写死的文字、<html lang>、<title>
  function applyStatic() {
    var root = document.documentElement
    root.lang = LANG === "en" ? "en" : "zh-CN"
    document.title = t("docTitle")
    var desc = document.querySelector('meta[name="description"]')
    if (desc) desc.setAttribute("content", t("desc"))
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) { el.textContent = t(el.dataset.i18n) })
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (el) { el.setAttribute("aria-label", t(el.dataset.i18nAria)) })
    Array.prototype.forEach.call(document.querySelectorAll(".lang-btn"), function (b) {
      var on = b.dataset.lang === LANG
      b.classList.toggle("on", on)
      b.setAttribute("aria-pressed", on ? "true" : "false")
    })
  }
  function setLang(l) {
    if (l === LANG) return
    LANG = l
    try { localStorage.setItem(LANG_KEY, l) } catch (_) {}
    applyStatic()
    closeDialog()
    if (data) render()
    else if (loadFailed) showLoadError()
  }
  Array.prototype.forEach.call(document.querySelectorAll(".lang-btn"), function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang) })
  })
  applyStatic()

  var data = null, loadFailed = false

  fetch("data/site.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json() })
    .then(function (d) { data = d; render() })
    .catch(function () { loadFailed = true; showLoadError() })
  function showLoadError() { $("mods").innerHTML = ""; $("mods").appendChild(h("p", { class: "error", text: t("loadError") })) }

  /** 网格里显示的那张：有主图显示主图，其余显示原版（没原版就退回第一张替换图）。 */
  function gridImg(card) {
    if (card.status === "anime" && card.art[0]) return card.art[0]
    return card.original || card.art[0] || null
  }

  function render() {
    var mods = data.mods || []
    var hero = $("hero-classes")
    var links = $("topbar-links")
    hero.innerHTML = ""
    links.innerHTML = ""
    mods.forEach(function (m) {
      var st = STYLE[m.modId] || {}
      var href = "#" + m.modId
      hero.appendChild(h("a", { class: "hero-class", href: href, style: st.accent ? "--accent:" + st.accent : null }, [
        icon(st, "hero-class-icon"),
        h("span", { class: "hero-class-body" }, [
          h("span", { class: "hero-class-name", text: loc(m, "className") }),
          h("span", { class: "hero-class-count", html: t("heroCount", m.stats.anime) }),
        ]),
      ]))
      var short = LANG === "en" ? m.classNameEn || st.shortEn : st.short
      links.appendChild(h("a", { href: href, "data-mod": m.modId }, [icon(st, "topbar-icon"), h("span", { text: short || loc(m, "className") })]))
    })

    var main = $("mods")
    main.innerHTML = ""
    mods.forEach(function (m, mi) { main.appendChild(renderMod(m, mi)) })
    renderAuthor()
    renderFooter()
    watchSections()
    if (lb.open) renderLb()
  }

  function renderMod(m, mi) {
    var st = STYLE[m.modId] || {}
    var pct = m.stats.total ? Math.round((m.stats.anime / m.stats.total) * 100) : 0
    var mp = m.stats.multiplayer
    var mpPct = mp && mp.total ? Math.round((mp.anime / mp.total) * 100) : 0
    var btns = [
      m.links && m.links.workshop
        ? h("a", { class: "btn", href: m.links.workshop, target: "_blank", rel: "noopener", text: t("workshop") })
        : null,
      m.links && m.links.nexus
        ? h("a", { class: "btn btn-alt", href: m.links.nexus, target: "_blank", rel: "noopener", text: "Nexus Mods" })
        : null,
    ]
    var head = h("div", { class: "mod-head" }, [
      h("div", { class: "banner mod-banner" }, [h("h2", { text: loc(m, "className") })]),
      h("div", { class: "panel mod-panel" }, [
        h("div", { class: "mod-top" }, [
          m.cover ? h("img", { class: "mod-cover", src: m.cover.thumb, alt: "", loading: "lazy", decoding: "async" }) : null,
          h("div", { class: "mod-titles" }, [
            h("p", { class: "mod-title", text: loc(m, "title") }),
            h("div", { class: "mod-meta" }, [
              m.version ? h("span", { class: "mod-ver", text: m.version }) : null,
              buildState(m.stats),
            ]),
          ]),
        ]),
        h("div", { class: "mod-progress" }, [
          h("div", { class: "mod-progress-row" }, [
            h("span", { html: t("progress", m.stats.anime, m.stats.total) }),
            h("span", { text: pct + "%" }),
          ]),
          h("div", { class: "mod-bar" }, [h("i", { style: "width:" + pct + "%" })]),
          mp && mp.total ? h("div", { class: "mod-progress-mp" }, [
            h("div", { class: "mod-progress-row" }, [
              h("span", { html: t("progressMp", mp.anime, mp.total) }),
              h("span", { text: mpPct + "%" }),
            ]),
            h("div", { class: "mod-bar mod-bar-mp" }, [h("i", { style: "width:" + mpPct + "%" })]),
          ]) : null,
          m.stats.exempt ? h("p", { class: "mod-exempt", text: t("exemptNote", m.stats.exempt) }) : null,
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
    group(t("groupAncient"), tall, flat.length, "ancient")
    group(t("groupMulti"), multi, flat.length + tall.length, "multi")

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
    var name = loc(c, "name")
    var variants = c.art.filter(function (a) { return a.kind === "variant" }).length
    var art = h("div", { class: "tile-art" + (framed ? " framed" : ""), style: im ? "aspect-ratio:" + im.w + "/" + im.h : null })
    if (im) art.appendChild(lazyImg(im.thumb, "main", name))
    var exempt = c.tag === "exempt" && c.status !== "anime"
    var tags = h("span", { class: "tile-tags" }, [
      exempt ? h("span", { class: "tag", text: t("tagExempt") }) : null,
      c.status === "original" && !exempt ? h("span", { class: "tag", text: t("tagOriginal") }) : null,
      c.status === "legacy" && !exempt ? h("span", { class: "tag", text: t("tagLegacy") }) : null,
      variants ? h("span", { class: "tag tag-alt", text: t("tagAlt", variants) }) : null,
    ])

    var tile = h("button", {
      type: "button",
      class: "tile is-" + c.status + (exempt ? " exempt" : c.status !== "anime" ? " dim" : ""),
      "data-m": mi, "data-c": ci, title: name, "aria-label": name,
    }, [art, tags.childNodes.length ? tags : null])
    // 电脑上停在卡上会淡出原版（第一次停上去才去载）
    var peek = framed ? c.original && loc(c.original, "card") : c.original
    if (c.status === "anime" && peek) {
      tile.addEventListener("mouseenter", function once() {
        tile.removeEventListener("mouseenter", once)
        if (!window.matchMedia("(hover: hover)").matches) return
        art.appendChild(lazyImg(peek.thumb, "peek", ""))
        tile.appendChild(h("span", { class: "tag peek-label", text: t("original") }))
      })
    }
    tile.addEventListener("click", function () { openLb(mi, ci) })
    return tile
  }

  // 施工状态（用户 11-30 定）：单人已替换 <40% 施工中，40%–85% 部分完成，≥85% 基本完成。
  function buildState(stats) {
    if (!stats || !stats.total) return null
    var r = stats.anime / stats.total
    var s = r < 0.4 ? ["wip", t("stateWip")] : r < 0.85 ? ["part", t("statePart")] : ["done", t("stateDone")]
    return h("span", { class: "mod-state mod-state-" + s[0], text: s[1] })
  }

  // ---------------- 打赏弹层 ----------------
  // 页底 Ko-fi 按钮和顶栏「支持作者」共用这一个弹层。Ko-fi 官方打赏面板点了才建 iframe
  // （国内可能打不开，不拖慢首页），不引 Ko-fi 的脚本。
  var dlg = null // { box, lastFocus }
  function closeDialog() {
    if (!dlg) return
    var d = dlg
    dlg = null
    d.box.remove()
    document.removeEventListener("keydown", onDialogKey)
    if (d.lastFocus && d.lastFocus.isConnected) d.lastFocus.focus()
  }
  function onDialogKey(e) { if (e.key === "Escape") { e.preventDefault(); closeDialog() } }
  /** kofiOnly：页底 Ko-fi 按钮，直接打开 Ko-fi 面板；否则先给爱发电 / Ko-fi 两个选择。 */
  function openSupport(kofiOnly) {
    closeDialog()
    var L = data.links || {}
    var kofiUrl = L.kofi
    var lastFocus = document.activeElement
    var body = h("div", { class: "kofi-body" })
    var title = h("p", { class: "kofi-title", text: kofiOnly ? t("kofiTitle") : t("supportTitle") })
    function showKofi() {
      if (!kofiUrl || body.firstChild) return
      var user = kofiUrl.replace(/\/+$/, "").split("/").pop()
      body.appendChild(h("iframe", { class: "kofi-frame", title: "Ko-fi", loading: "eager",
        src: "https://ko-fi.com/" + encodeURIComponent(user) + "/?hidefeed=true&widget=true&embed=true&preview=true" }))
      body.appendChild(h("a", { class: "kofi-fallback", href: kofiUrl, target: "_blank", rel: "noopener", text: t("kofiFallback") }))
      title.textContent = t("kofiTitle")
    }
    var closeBtn = h("button", { class: "lb-close", type: "button", "data-close": "", "aria-label": t("close"), text: t("back") })
    var kids = [h("div", { class: "kofi-head" }, [closeBtn, title])]
    if (!kofiOnly) {
      var afd = L.afdian ? h("a", { class: "btn btn-afd", href: L.afdian, target: "_blank", rel: "noopener", text: t("supportAfd") }) : null
      var kofi = kofiUrl ? h("a", { class: "btn", href: kofiUrl, target: "_blank", rel: "noopener", text: t("supportKofi") }) : null
      if (kofi) kofi.addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return
        e.preventDefault(); showKofi()
      })
      kids.push(h("p", { class: "support-text", text: t("supportText") }))
      kids.push(h("div", { class: "support-btns" }, LANG === "en" ? [kofi, afd] : [afd, kofi]))
    }
    kids.push(body)
    var box = h("div", { class: "kofi", role: "dialog", "aria-modal": "true", "aria-label": title.textContent }, [
      h("div", { class: "kofi-backdrop", "data-close": "" }),
      h("div", { class: "kofi-panel panel" }, kids),
    ])
    box.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeDialog() })
    document.addEventListener("keydown", onDialogKey)
    document.body.appendChild(box)
    dlg = { box: box, lastFocus: lastFocus }
    if (kofiOnly) showKofi()
    closeBtn.focus()
  }
  /** 普通点击开弹层；Ctrl/中键等照常开新标签。 */
  function opensSupport(el, kofiOnly) {
    el.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return
      e.preventDefault(); openSupport(kofiOnly)
    })
    return el
  }

  function primaryCredit() {
    var cs = data.credits || []
    for (var i = 0; i < cs.length; i++) if (cs[i].primary) return cs[i]
    return cs[0] || null
  }

  // 顶栏右边：主要作者的头像和名字、B站、支持作者
  function renderAuthor() {
    var box = $("topbar-author")
    box.innerHTML = ""
    var L = data.links || {}
    var p = primaryCredit()
    var bili = L.bilibili || (p && p.url)
    if (p) {
      var name = loc(p, "name")
      var kids = [
        p.avatar ? h("img", { class: "tb-avatar", src: p.avatar, alt: "", width: 64, height: 64, decoding: "async" }) : null,
        h("span", { class: "tb-name", text: name }),
      ]
      var url = p.url || bili
      box.appendChild(url
        ? h("a", { class: "tb-author", href: url, target: "_blank", rel: "noopener", title: t("authorTitle", name) }, kids)
        : h("span", { class: "tb-author" }, kids))
    }
    if (bili) box.appendChild(h("a", { class: "btn btn-sm btn-bili", href: bili, target: "_blank", rel: "noopener", text: t("tbBili") }))
    var support = L.afdian || L.kofi
    if (support) box.appendChild(opensSupport(h("a", { class: "btn btn-sm tb-support", href: support, target: "_blank", rel: "noopener", "aria-haspopup": "dialog", text: t("tbSupport") }), false))
  }

  function renderFooter() {
    var L = data.links || {}
    var kids = [
      h("div", { class: "banner footer-banner" }, [h("p", { text: t("footerBanner") })]),
      h("div", { class: "footer-btns" }, [
        L.bilibili ? h("a", { class: "btn btn-bili", href: L.bilibili, target: "_blank", rel: "noopener", text: t("biliHome") }) : null,
        L.afdian ? h("a", { class: "btn btn-afd", href: L.afdian, target: "_blank", rel: "noopener", text: t("afdian") }) : null,
        L.kofi ? opensSupport(h("a", { class: "btn btn-alt", href: L.kofi, target: "_blank", rel: "noopener", text: t("kofiBtn") }), true) : null,
      ]),
    ]
    if (data.credits && data.credits.length) {
      kids.push(h("ul", { class: "credits" }, data.credits.map(function (c) {
        var name = loc(c, "name")
        var pic = c.avatar ? h("img", { class: "credit-avatar", src: c.avatar, alt: "", width: 64, height: 64, loading: "lazy", decoding: "async" }) : null
        if (pic && c.url) pic = h("a", { class: "credit-face", href: c.url, target: "_blank", rel: "noopener", tabindex: "-1", "aria-hidden": "true" }, [pic])
        return h("li", { class: pic ? "has-avatar" : null }, [
          pic,
          h("span", { text: loc(c, "role") }),
          c.url ? h("a", { href: c.url, target: "_blank", rel: "noopener", text: name }) : document.createTextNode(name),
        ])
      })))
    }
    var date = data.generatedAt ? new Date(data.generatedAt) : null
    var dateText = date && !isNaN(date) ? t("updated", date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate())) + "<br>" : ""
    kids.push(h("p", { class: "fine", html: dateText + t("legal") }))
    var footer = $("footer")
    footer.innerHTML = ""
    footer.appendChild(h("div", { class: "footer-inner" }, kids))
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n }

  // 顶栏一直在；宽屏上中间的职业链接跟着滚动高亮当前职业
  var sectionIo = null
  function watchSections() {
    if (!("IntersectionObserver" in window)) return
    if (sectionIo) sectionIo.disconnect()
    var links = {}
    Array.prototype.forEach.call(document.querySelectorAll(".topbar-links a"), function (a) { links[a.dataset.mod] = a })
    sectionIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return
        for (var k in links) links[k].classList.toggle("on", k === e.target.dataset.mod)
      })
    }, { rootMargin: "-45% 0px -50% 0px" })
    Array.prototype.forEach.call(document.querySelectorAll("section.mod"), function (s) { sectionIo.observe(s) })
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
    var tile = document.querySelector('.tile[data-m="' + lb.m + '"][data-c="' + lb.c + '"]')
    if (tile) tile.focus({ preventScroll: true })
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
    var tag = c.tag === "exempt" ? t("lbExempt") : c.tag === "multiplayer" ? t("lbMulti") : ""
    $("lb-class").textContent = loc(m, "className") + (c.rarity === "ancient" ? t("lbAncient") : "") + (tag ? " · " + tag : "")
    $("lb-name").textContent = loc(c, "name")
    $("lb-count").textContent = lb.c + 1 + " / " + m.view.length
    ;["lb-prev", "lb-prev2"].forEach(function (id) { $(id).disabled = lb.c === 0 })
    ;["lb-next", "lb-next2"].forEach(function (id) { $(id).disabled = lb.c === m.view.length - 1 })

    var tabs = $("lb-tabs")
    tabs.innerHTML = ""
    if (c.art.length > 1 || (c.art[0] && c.art[0].kind !== "main")) {
      c.art.forEach(function (a, i) {
        var b = h("button", { type: "button", class: "lb-tab" + (i === lb.a ? " on" : ""), text: artLabel(a) })
        b.addEventListener("click", function () { lb.a = i; renderLb() })
        tabs.appendChild(b)
      })
    }

    var art = c.art[lb.a] || null
    var orig = c.original
    var hint
    if (c.status === "original") hint = t("hintOriginal")
    else if (art && orig) hint = t("hintDrag", femLabel(art))
    else hint = ""
    if (c.status === "legacy") hint = t("hintLegacy")
    if (c.status !== "anime" && c.tag === "exempt") hint = t("hintExempt")
    if (c.status === "original" && c.tag === "multiplayer") hint = t("hintMulti")
    $("lb-hint").textContent = hint

    buildCmp(art, orig)
  }
  /** 卡图标签：数据里是中文（主图 / 异画 N / 旧版 N），英文模式按种类翻。 */
  function artLabel(a) {
    if (LANG !== "en") return a.label
    if (a.labelEn) return a.labelEn
    var n = /(\d+)\s*$/.exec(a.label || "")
    n = n ? " " + n[1] : ""
    if (a.kind === "main") return "Main"
    if (a.kind === "variant") return "Alt" + n
    if (a.kind === "legacy") return "Old" + n
    return a.label
  }
  function femLabel(a) { return a.kind === "main" ? t("replaced") : artLabel(a) }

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
    // 两边都有卡框图才用卡框图；否则都退回原图。英文模式优先英文卡框图，缺了用中文的。
    var label = art ? femLabel(art) : ""
    var origFrame = orig && (art && Object.hasOwn(art, "originalCard") ? loc(art, "originalCard") : loc(orig, "card"))
    var framed = (!art || !!art.card) && (!orig || !!origFrame)
    var splitFrames = framed && art && art.splitFrames
    if (framed) { art = art && loc(art, "card"); orig = origFrame }
    var ref = art || orig
    if (!ref) return
    cmp.dataset.w = ref.w; cmp.dataset.h = ref.h
    var both = !!(art && orig)
    cmp.classList.toggle("single", !both)
    cmp.classList.toggle("framed", framed)
    if (orig) {
      var o = h("img", { class: splitFrames ? "orig orig-split" : "orig", alt: t("original") })
      if (splitFrames) o.style.clipPath = "inset(0 calc(100% - var(--x, 50%)) 0 0)"
      progressive(o, orig); cmp.appendChild(o)
    }
    if (art) { var f = h("img", { class: both ? "fem" : "", alt: label }); progressive(f, art); cmp.appendChild(f) }
    if (both) {
      cmp.appendChild(h("div", { class: "cmp-line" }, [h("span", { class: "cmp-knob" })]))
      var tl = h("button", { type: "button", class: "cmp-tag left", text: t("original") })
      var tr = h("button", { type: "button", class: "cmp-tag right", text: label })
      tl.addEventListener("click", function () { touched = true; setX(lb.x >= 99 ? 50 : 100, true) })
      tr.addEventListener("click", function () { touched = true; setX(lb.x <= 1 ? 50 : 0, true) })
      ;[tl, tr].forEach(function (b) { b.addEventListener("pointerdown", function (e) { e.stopPropagation() }) })
      cmp.appendChild(tl); cmp.appendChild(tr)
    } else {
      cmp.appendChild(h("span", { class: "cmp-tag " + (art ? "right" : "left"), text: art ? label : t("original") }))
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
  ;["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { cmp.addEventListener(ev, function () { dragging = false }) })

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
