// 卡面替换图鉴：读 data/site.json，画各职业的卡图网格和大图对比。纯原生 JS，不依赖任何外部文件。
// 中英双语：首次按浏览器语言（任一项 zh 开头就中文），顶栏可切换，选过记在 localStorage。
(function () {
  "use strict"

  // pick：首页「卡面替换」横幅上这个职业亮出哪张卡（数据里 mod.featured 优先，都没有就挑第一张已替换的稀有卡）
  var STYLE = {
    IroncladFemPortraits: { short: "铁甲", shortEn: "Ironclad", icon: "ironclad", accent: "#e0573f", pick: ["Feed", "Rage", "BattleTrance"] },
    NecrobinderFemPortraits: { short: "亡灵", shortEn: "Necrobinder", icon: "necrobinder", accent: "#9fa6ff", pick: ["Fear", "Cleanse", "DanseMacabre"] },
    RegentFemPortraits: { short: "储君", shortEn: "Regent", icon: "regent", accent: "#f0943a", pick: ["Comet", "Charge", "Monologue"] },
  }
  // 杂图展示各组的强调色（按卡的真实职业 classId）；没列的用默认金色
  var SKETCH_ACCENT = { fool: "#86d16b", silent: "#5fc29a", ironclad: "#e0573f", necrobinder: "#9fa6ff", regent: "#f0943a", defect: "#5aa9e6" }
  // 职业面板、顶栏导航的顺序（用户 12-04 定）；数据里多出来的 mod 排在最后
  var MOD_ORDER = Object.keys(STYLE)
  /** 数字写成「四个」「four」；超出就直接写数字。 */
  var NUM_ZH = ["零", "一", "两", "三", "四", "五", "六", "七", "八", "九", "十"]
  var NUM_EN = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]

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
      groupAncient: "先古卡",
      groupMulti: "多人卡 · 以后的阶段",
      tagExempt: "无需替换",
      tagLegacy: "旧版",
      tagAlt: function (n) { return "+" + n + " 异画" },
      original: "原版",
      replaced: "替换版",
      stateWip: "施工中",
      statePart: "施工中，部分完成",
      stateMost: "基本完成",
      stateDone: "完成",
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
      artKicker: function (n) { return "作者的 mod · " + (NUM_ZH[n] || n) + "个职业" },
      sketchTitle: "杂图展示",
      sketchNav: "杂图",
      sketchNote: "纯属做着玩的杂图",
      artName: "卡面替换",
      artDesc: "使得你卡面插画的角色变成美少女，我说这就是尖塔的诅咒你能反驳我吗？",
      tmKicker: "作者的 mod · 全部卡牌",
      tmPageKicker: "作者的 mod",
      tmDesc: "使得你卡面文本中的文本变成简单的图标和数字，我说这就是尖塔的诅咒你能反驳我吗？",
      tmBack: "返回卡图图鉴",
      hereNow: "当前页",
      tmModes: "显示",
      tmGroups: "分组",
      tmFilter: "只看有变化的牌",
      tmChanged: function (n) { return "有变化 <b>" + n + "</b>" },
      tmAll: function (n) { return "全部 <b>" + n + "</b>" },
      tmKeys: "键盘 1 / 2 / 3 快速切换",
      tmSame: "无变化",
      tmEmpty: "这一组的牌几种显示都一样。",
      tmHintSame: "这张牌几种显示都一样。",
      tmHintPick: "点一张，全页都换成这种显示",
      hdLabel: "手牌演示",
      hdHint: "指着牌，预告它花掉和拿回的能量、星星；点一下打出（手机上点一下预告，再点一下打出）",
      hdTurn: "回合开始",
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
      groupAncient: "Ancient Cards",
      groupMulti: "Multiplayer · Coming Later",
      tagExempt: "Not needed",
      tagLegacy: "Old",
      tagAlt: function (n) { return "+" + n + " alt" },
      original: "Original",
      replaced: "Replaced",
      stateWip: "Work in progress",
      statePart: "In progress · partly done",
      stateMost: "Mostly complete",
      stateDone: "Complete",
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
      artKicker: function (n) { return "By the author · " + (NUM_EN[n] || n) + (n === 1 ? " class" : " classes") },
      sketchTitle: "Odds & Ends",
      sketchNav: "Odds & Ends",
      sketchNote: "Just made for fun.",
      artName: "Card Art Replacement",
      artDesc: "Turns the characters in your card art into cute girls. I say this is the Spire's curse — can you prove me wrong?",
      tmKicker: "By the author · every card",
      tmPageKicker: "A mod by the author",
      tmDesc: "Turns the text on your cards into simple icons and numbers. I say this is the Spire's curse — can you prove me wrong?",
      tmBack: "Back to Card Art",
      hereNow: "You're here",
      tmModes: "Style",
      tmGroups: "Groups",
      tmFilter: "Only cards that change",
      tmChanged: function (n) { return "Changed <b>" + n + "</b>" },
      tmAll: function (n) { return "All <b>" + n + "</b>" },
      tmKeys: "Press 1 / 2 / 3 to switch",
      tmSame: "Unchanged",
      tmEmpty: "Every card in this group looks the same in all styles.",
      tmHintSame: "This card looks the same in every style.",
      tmHintPick: "Click one to use that style for the whole page",
      hdLabel: "Hand demo",
      hdHint: "Point at a card to preview the energy and stars it spends and gives back; click to play it (on phones, tap to preview, tap again to play)",
      hdTurn: "New Turn",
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
    .then(function (d) { data = d; sortMods(d.mods || []); render() })
    .catch(function () { loadFailed = true; showLoadError() })
  /** 按 MOD_ORDER 排（原地排，大图按 data.mods 的下标找面板）；不认识的 mod 保持原来的先后排在最后。 */
  function sortMods(mods) {
    var rank = function (m) { var i = MOD_ORDER.indexOf(m.modId); return i < 0 ? MOD_ORDER.length : i }
    var idx = mods.map(function (m, i) { return { m: m, i: i } })
    idx.sort(function (a, b) { return rank(a.m) - rank(b.m) || a.i - b.i })
    idx.forEach(function (x, i) { mods[i] = x.m })
  }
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
    hero.style.setProperty("--n", Math.max(1, mods.length))
    hero.classList.toggle("many", mods.length > 3)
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
    // 大图按下标找卡墙：先是各职业面板，再是杂图展示的各组
    var sketches = sketchGroups()
    data.boards = mods.concat(sketches)
    if (sketches.length) links.appendChild(h("a", { href: "#sketches", "data-mod": "sketches", class: "topbar-sketch" }, [h("span", { text: t("sketchNav") })]))
    // 作者的两个作品：卡面替换（每个职业一个 mod）、更直观的手牌，两条同样式的横幅叠在职业面板上面
    var works = $("hero-works")
    if (!works) { works = h("div", { class: "hero-works", id: "hero-works" }); hero.parentNode.insertBefore(works, hero) }
    works.innerHTML = ""
    fillWorks(works, mods, null)
    if (hasTm()) {
      var sample = tmSample()
      links.appendChild(h("a", { href: TM_HASH, "data-mod": "tm", class: "topbar-tm" }, [
        sample ? h("img", { class: "topbar-card", src: tmSrc(sample, tmModeId(tmDefaultMode())), alt: "", decoding: "async" }) : null,
        h("span", { text: loc(data.textMod, "title") }),
      ]))
    }

    var main = $("mods")
    main.innerHTML = ""
    mods.forEach(function (m, mi) { main.appendChild(renderMod(m, mi)) })
    if (sketches.length) main.appendChild(renderSketches(sketches, mods.length))
    renderAuthor()
    renderFooter()
    watchSections()
    if (lb.open) renderLb()
    route(true)
  }

  function renderMod(m, mi) {
    var st = STYLE[m.modId] || {}
    var L = m.links || {}
    var btns = [
      L.workshop
        ? h("a", { class: "btn", href: L.workshop, target: "_blank", rel: "noopener", text: t("workshop") })
        : null,
      L.nexus
        ? h("a", { class: "btn btn-alt", href: L.nexus, target: "_blank", rel: "noopener", text: "Nexus Mods" })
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
        h("div", { class: "mod-btns" }, btns),
      ]),
    ])

    return h("section", {
      class: "mod", id: m.modId, "data-mod": m.modId,
      style: st.accent ? "--accent:" + st.accent : null,
    }, [h("div", { class: "mod-inner" }, [head].concat(renderWall(m, mi, "")))])
  }

  /** 一面卡墙（职业面板和杂图展示共用）：b.cards → 网格节点列表，顺带填 b.view（大图的上一张/下一张按它走）。
   *  卡墙只放已替换和无需替换的（用户 12-04 定）：已替换排前，旧版其次，无需替换排后，未替换的不显示。
   *  先古卡的卡框不一样，单独排一组；多人卡属于以后的阶段，放在最后单独一组。flatCls：主网格额外的 class。 */
  function renderWall(b, mi, flatCls) {
    var shown = wallCards(b)
    var flat = [], tall = [], multi = []
    shown.forEach(function (c) { (c.tag === "multiplayer" ? multi : isAncient(c) ? tall : flat).push(c) })
    b.view = flat.concat(tall, multi)
    var kids = []
    if (flat.length) {
      var grid = h("div", { class: "grid" + (flatCls ? " " + flatCls : "") })
      flat.forEach(function (c, i) { grid.appendChild(renderTile(c, mi, i)) })
      kids.push(grid)
    }
    function group(title, cards, start, cls) {
      if (!cards.length) return
      kids.push(h("h3", { class: "grid-sub" }, [h("span", { text: title })]))
      var g = h("div", { class: "grid few " + cls })
      cards.forEach(function (c, i) { g.appendChild(renderTile(c, mi, start + i)) })
      kids.push(g)
    }
    group(t("groupAncient"), tall, flat.length, "ancient")
    group(t("groupMulti"), multi, flat.length + tall.length, "multi")
    return kids
  }
  function wallCards(b) {
    return (b.cards || []).filter(function (c) { return wallRank(c) >= 0 })
      .map(function (c, i) { return { c: c, i: i } })
      .sort(function (a, b) { return wallRank(a.c) - wallRank(b.c) || a.i - b.i })
      .map(function (x) { return x.c })
  }

  // ---------------- 杂图展示（data.sketches） ----------------
  // 做着玩、不上创意工坊的卡（用户 12-04 定）：按卡的真实职业分组，每组小标题＋卡墙，没有施工状态、按钮和统计。
  /** 有能显示的卡的组；一组都没有时整个区不显示。 */
  function sketchGroups() {
    var s = data.sketches
    return (s && s.groups || []).filter(function (g) { return wallCards(g).length > 0 })
  }
  function sketchAccent(g) { return SKETCH_ACCENT[g.classId] || "" }
  /** start：第一组在 data.boards 里的下标（排在各职业面板后面）。 */
  function renderSketches(groups, start) {
    var kids = [
      h("div", { class: "banner mod-banner sketch-banner" }, [h("h2", { text: t("sketchTitle") })]),
      h("p", { class: "sketch-note", text: t("sketchNote") }),
    ]
    groups.forEach(function (g, gi) {
      var ic = g.icon ? h("img", { class: "sketch-icon", src: "assets/" + g.icon, alt: "", width: 85, height: 85, decoding: "async" }) : null
      var accent = sketchAccent(g)
      kids.push(h("div", { class: "sketch-group", "data-class": g.classId, style: accent ? "--accent:" + accent : null },
        [h("h3", { class: "grid-sub sketch-sub" }, [ic, h("span", { text: loc(g, "className") })])]
          .concat(renderWall(g, start + gi, "few"))))
    })
    return h("section", { class: "mod sketches", id: "sketches", "data-mod": "sketches" }, [h("div", { class: "mod-inner" }, kids)])
  }
  /** 卡墙上的先后：0 已替换，1 旧版（替换图降级了，图鉴里还能看），2 无需替换；-1 未替换，不显示。 */
  function wallRank(c) {
    if (c.status === "anime") return 0
    if (c.tag === "exempt") return 2
    if (c.status === "legacy") return 1
    return -1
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
      c.status === "legacy" && !exempt ? h("span", { class: "tag", text: t("tagLegacy") }) : null,
      variants ? h("span", { class: "tag tag-alt", text: t("tagAlt", variants) }) : null,
    ])

    var tile = h("button", {
      type: "button",
      class: "tile is-" + c.status + (exempt ? " exempt" : ""),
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

  // 施工状态（用户 11-30 定，12-04 加「完成」、去掉进度条）：单人已替换 <40% 施工中，40%–85% 施工中，部分完成，
  // ≥85% 基本完成，全部替换完成。total 已经不含无需替换的卡。
  function buildState(stats) {
    if (!stats || !stats.total) return null
    var r = stats.anime / stats.total
    var s = r >= 1 ? ["done", t("stateDone")] : r >= 0.85 ? ["most", t("stateMost")]
      : r >= 0.4 ? ["part", t("statePart")] : ["wip", t("stateWip")]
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

  // ---------------- 「更直观的手牌」展示页（#clearer-hand） ----------------
  // 数据在 data.textMod（格式见 .outsource/textmod-contract.md），没有就不显示入口。
  // 同一页里换视图：首屏和职业网格藏起来，显示 <main id="tm">。
  // 每张卡把几种模式的图叠在一起（同一网址只放一张），切模式只改网格上的 data-m，不重新载图，所以不闪。
  var TM_HASH = "#clearer-hand"
  var TM_MODE_KEY = "tm-mode"
  var tmState = { mode: -1, group: 0, only: true, view: "gallery", galleryY: 0 }
  var tmEls = null // { grid, groups, filter, modes, count }

  function hasTm() { var tm = data && data.textMod; return !!(tm && tm.groups && tm.groups.length && tm.modes && tm.modes.length) }
  function tmModes() { return data.textMod.modes }
  function tmModeId(i) { var m = tmModes()[i]; return m ? m.id : null }
  function tmDefaultMode() {
    var ms = tmModes(), want = data.textMod.defaultMode
    for (var i = 0; i < ms.length; i++) if (ms[i].id === want) return i
    return ms.length - 1
  }
  function tmMode() {
    if (tmState.mode < 0 || tmState.mode >= tmModes().length) {
      var saved = null
      try { saved = localStorage.getItem(TM_MODE_KEY) } catch (_) {}
      var i = tmModes().map(function (m) { return m.id }).indexOf(saved)
      tmState.mode = i >= 0 ? i : tmDefaultMode()
    }
    return tmState.mode
  }
  /** 英文模式用 imgEn，整张缺或缺某种模式都退回 img。 */
  function tmSrc(card, modeId) {
    var en = LANG === "en" && card.imgEn && card.imgEn[modeId]
    return en || (card.img && card.img[modeId]) || null
  }
  function tmSample() {
    var g = data.textMod.groups
    for (var i = 0; i < g.length; i++) for (var j = 0; j < (g[i].cards || []).length; j++) if (g[i].cards[j].changed) return g[i].cards[j]
    return g[0].cards && g[0].cards[0]
  }
  function tmGroupCards(gi) {
    var cards = (data.textMod.groups[gi] || {}).cards || []
    return tmState.only ? cards.filter(function (c) { return c.changed }) : cards
  }
  function tmCount(g) {
    var n = 0
    ;(g.cards || []).forEach(function (c) { if (c.changed) n++ })
    return n
  }

  /** 作者的两个作品横幅（首页和「更直观的手牌」页共用）；current："art" / "tm"，那条标成当前页、不可点。 */
  function fillWorks(box, mods, current) {
    if (mods.length) box.appendChild(renderArtEntry(mods, current === "art"))
    if (hasTm()) box.appendChild(renderTmEntry(current === "tm"))
    return box
  }

  /** 首屏的作品横幅：左边扇形叠三张卡（cards: [{src, w, h}]，第 3 张在最上面），中间小字/名字/说明，右边箭头。
   *  here：就是当前页，用 div 不用链接，右边箭头换成「当前页」小牌。 */
  function workEntry(cls, href, cards, kicker, name, line, here) {
    var fan = h("span", { class: "hero-work-fan", "aria-hidden": "true" })
    cards.forEach(function (c, i) {
      fan.appendChild(h("img", {
        class: "hero-work-card c" + i, src: c.src, alt: "", decoding: "async", width: c.w, height: c.h,
        style: c.w && c.h ? "--ar:" + (c.w / c.h).toFixed(3) : null,
      }))
    })
    var attrs = here ? { class: "hero-work here " + cls, "aria-current": "page" } : { class: "hero-work " + cls, href: href }
    return h(here ? "div" : "a", attrs, [
      fan,
      h("span", { class: "hero-work-body" }, [
        h("span", { class: "hero-work-kicker", text: kicker }),
        h("span", { class: "hero-work-name", text: name }),
        h("span", { class: "hero-work-line" }, sentences(line)),
      ]),
      here
        ? h("span", { class: "hero-work-here", text: t("hereNow") })
        : h("img", { class: "hero-work-go", src: "assets/arrow-r.webp", alt: "", width: 72, height: 72 }),
    ])
  }

  /** 英文说明按第一个句号拆成两段（宽屏各占一行，窄屏照常折行）；中文不拆。 */
  function sentences(s) {
    var m = /^(.+?\.)\s+(.+)$/.exec(s)
    return m ? [h("span", { text: m[1] + " " }), h("span", { text: m[2] })] : [s]
  }

  /** 卡面替换：每个职业亮一张已替换的卡（游戏渲染的卡面，没有就用插画本身）。 */
  function artPick(m) {
    var st = STYLE[m.modId] || {}
    var ids = [m.featured].concat(st.pick || [])
    var done = m.cards.filter(function (c) { return c.status === "anime" && c.art[0] })
    var withCard = done.filter(function (c) { return c.art[0].card })
    var pool = withCard.length ? withCard : done
    for (var i = 0; i < ids.length; i++) {
      for (var j = 0; j < pool.length; j++) if (ids[i] && pool[j].id === ids[i]) return pool[j]
    }
    return pool.filter(function (c) { return c.rarity === "rare" })[0] || pool[0] || null
  }
  /** 两条横幅亮同一组三张卡，按 左、中、右 排（用户 12-02 定）：art 是卡面替换的卡 ID，tm 是手牌 mod 的卡 ID。 */
  var FEATURED = [
    { mod: "IroncladFemPortraits", art: "Hellraiser", tm: "HELLRAISER" },
    { mod: "RegentFemPortraits", art: "KinglyPunch", tm: "KINGLY_PUNCH" },
    { mod: "NecrobinderFemPortraits", art: "Parse", tm: "PARSE" },
  ]
  function renderArtEntry(mods, here) {
    var cards = []
    FEATURED.forEach(function (f) {
      var m = mods.filter(function (x) { return x.modId === f.mod })[0]
      if (!m) return
      var c = m.cards.filter(function (x) { return x.id === f.art && x.status === "anime" && x.art[0] })[0] || artPick(m)
      var im = c && face(c.art[0])
      if (im && im.thumb) cards.push({ src: im.thumb, w: im.w, h: im.h })
    })
    if (cards.length < 3) {
      cards = []
      mods.slice(0, 3).forEach(function (m) {
        var c = artPick(m), im = c && face(c.art[0])
        if (im && im.thumb) cards.push({ src: im.thumb, w: im.w, h: im.h })
      })
    }
    // 中间那张放最上面：按 左、右、中 的顺序叠
    if (cards.length === 3) cards = [cards[0], cards[2], cards[1]]
    return workEntry("hero-art", "#" + mods[0].modId, cards, t("artKicker", mods.length), t("artName"), t("artDesc"), here)
  }

  /** 更直观的手牌：和卡面替换横幅同一组三张卡（默认模式的卡面），左中右对应；缺卡时退回一张卡的三种模式。 */
  function renderTmEntry(here) {
    var tm = data.textMod, cards = [], mode = tmModeId(tmDefaultMode())
    FEATURED.forEach(function (f) {
      var c = null
      tm.groups.forEach(function (g) { (g.cards || []).forEach(function (x) { if (x.id === f.tm) c = x }) })
      var src = c && tmSrc(c, mode)
      if (src) cards.push({ src: src, w: c.w, h: c.h })
    })
    if (cards.length === 3) cards = [cards[0], cards[2], cards[1]]
    else {
      var c = tmSample()
      cards = []
      if (c) tmModes().forEach(function (m) {
        var src = tmSrc(c, m.id)
        if (src) cards.push({ src: src, w: c.w, h: c.h })
      })
    }
    return workEntry("hero-tm", TM_HASH, cards, t("tmKicker"), loc(tm, "title"), t("tmDesc"), here)
  }

  /** 按网址决定显示哪个视图；rerender：数据或语言变了，在原地重画不滚动。 */
  function route(rerender) {
    var want = hasTm() && location.hash === TM_HASH ? "tm" : "gallery"
    var was = tmState.view
    if (want === "tm") {
      if (was !== "tm") tmState.galleryY = scrollY
      $("top").hidden = true
      $("mods").hidden = true
      $("tm").hidden = false
      tmState.view = "tm"
      if (rerender || was !== "tm" || !tmEls) renderTm()
      document.title = loc(data.textMod, "title") + " · " + t("siteName")
      if (was !== "tm") scrollTo(0, 0)
    } else {
      $("top").hidden = false
      $("mods").hidden = false
      $("tm").hidden = true
      tmState.view = "gallery"
      if (tmLb.open) hideTmLb()
      document.title = t("docTitle")
      if (was === "tm") {
        var id = location.hash.slice(1)
        var target = id && id !== "top" ? document.getElementById(id) : null
        if (target) target.scrollIntoView()
        else scrollTo(0, location.hash === "#top" ? 0 : tmState.galleryY)
      }
    }
    Array.prototype.forEach.call(document.querySelectorAll(".topbar-links a"), function (a) {
      if (tmState.view === "tm" || a.dataset.mod === "tm") a.classList.toggle("on", tmState.view === "tm" && a.dataset.mod === "tm")
    })
  }
  window.addEventListener("hashchange", function () { if (data) route(false) })
  if (location.hash === TM_HASH) $("top").hidden = true // 数据到之前先别闪出首屏

  function renderTm() {
    var tm = data.textMod
    var main = $("tm")
    main.innerHTML = ""
    if (tmState.group >= tm.groups.length) tmState.group = 0

    var head = h("div", { class: "mod-head tm-head" }, [
      h("div", { class: "banner mod-banner tm-banner" }, [h("h1", { text: loc(tm, "title") })]),
      h("div", { class: "panel mod-panel tm-panel" }, [
        h("p", { class: "tm-kicker", text: t("tmPageKicker") + (tm.version ? " · v" + String(tm.version).replace(/^v/i, "") : "") }),
        h("p", { class: "tm-desc", text: t("tmDesc") }),
        h("div", { class: "mod-btns tm-btns" }, [
          tm.workshopUrl ? h("a", { class: "btn", href: tm.workshopUrl, target: "_blank", rel: "noopener", text: t("workshop") }) : null,
          h("a", { class: "btn btn-alt", href: "#top", text: t("tmBack") }),
        ]),
      ]),
    ])

    var modes = h("div", { class: "tm-modes", role: "group", "aria-label": t("tmModes") })
    tmModes().forEach(function (m, i) {
      var b = h("button", { type: "button", class: "lb-tab tm-mode", "data-i": i, text: loc(m, "name") })
      b.addEventListener("click", function () { setTmMode(i) })
      modes.appendChild(b)
    })
    var filter = h("div", { class: "tm-filter", role: "group", "aria-label": t("tmFilter") })
    var groups = h("div", { class: "tm-groups", role: "group", "aria-label": t("tmGroups") })
    var grid = h("div", { class: "tm-grid" })
    var bar = h("div", { class: "tm-bar" }, [h("div", { class: "tm-bar-inner" }, [
      modes,
      filter,
      h("span", { class: "tm-keys", text: t("tmKeys") }),
    ])])
    // 和首页同一份作品横幅：这页那条标成当前页，另一条去卡面替换
    var works = fillWorks(h("div", { class: "hero-works tm-works" }), data.mods || [], "tm")
    main.appendChild(h("div", { class: "tm-inner" }, [head, works]))
    main.appendChild(bar)
    // 手牌演示放在控制条下、卡面墙上：跟着控制条切的模式换卡面
    main.appendChild(h("div", { class: "tm-inner" }, [hdBuild(), groups, grid]))
    tmEls = { grid: grid, groups: groups, filter: filter, modes: modes }
    renderTmFilter()
    renderTmGroups()
    renderTmGrid()
    setTmMode(tmMode(), true)
    if (tmLb.open) renderTmLb()
  }

  function renderTmFilter() {
    var f = tmEls.filter, g = data.textMod.groups[tmState.group]
    f.innerHTML = ""
    ;[[true, t("tmChanged", tmCount(g))], [false, t("tmAll", (g.cards || []).length)]].forEach(function (o) {
      var b = h("button", { type: "button", class: "tm-chip" + (tmState.only === o[0] ? " on" : ""), "aria-pressed": tmState.only === o[0] ? "true" : "false", html: o[1] })
      b.addEventListener("click", function () {
        if (tmState.only === o[0]) return
        tmState.only = o[0]
        renderTmFilter(); renderTmGroups(); renderTmGrid(); tmKeepInView()
      })
      f.appendChild(b)
    })
  }

  function renderTmGroups() {
    var box = tmEls.groups
    box.innerHTML = ""
    data.textMod.groups.forEach(function (g, gi) {
      var n = tmState.only ? tmCount(g) : (g.cards || []).length
      var on = gi === tmState.group
      var b = h("button", { type: "button", class: "lb-tab tm-group" + (on ? " on" : ""), "aria-pressed": on ? "true" : "false" }, [
        g.icon ? h("img", { class: "tm-group-icon", src: g.icon, alt: "", width: 85, height: 85, decoding: "async" }) : null,
        h("span", { text: loc(g, "name") }),
        h("span", { class: "tm-group-n", text: String(n) }),
      ])
      b.addEventListener("click", function () {
        if (tmState.group === gi) return
        tmState.group = gi
        renderTmFilter(); renderTmGroups(); renderTmGrid(); tmKeepInView()
      })
      box.appendChild(b)
    })
  }

  function renderTmGrid() {
    var grid = tmEls.grid
    var cards = tmGroupCards(tmState.group)
    grid.innerHTML = ""
    grid.classList.toggle("empty", !cards.length)
    if (!cards.length) { grid.appendChild(h("p", { class: "tm-empty", text: t("tmEmpty") })); return }
    var ids = tmModes().map(function (m) { return m.id })
    cards.forEach(function (c, ci) {
      var name = loc(c, "name")
      var art = h("span", { class: "tm-card-art", style: c.w && c.h ? "aspect-ratio:" + c.w + "/" + c.h : null })
      // 同一网址只放一张，class 里记下它属于哪几种模式（m0 m1 …）
      var byUrl = {}
      ids.forEach(function (id, i) {
        var src = tmSrc(c, id)
        if (!src) return
        if (byUrl[src]) { byUrl[src].classList.add("m" + i); return }
        var img = lazyImg(src, "tm-img m" + i, name)
        byUrl[src] = img
        art.appendChild(img)
      })
      var tile = h("button", { type: "button", class: "tm-card" + (c.changed ? "" : " same"), "data-i": ci, title: name, "aria-label": name }, [
        art,
        c.changed ? null : h("span", { class: "tile-tags" }, [h("span", { class: "tag", text: t("tmSame") })]),
      ])
      tile.addEventListener("click", function () { openTmLb(ci) })
      grid.appendChild(tile)
    })
    grid.dataset.m = tmMode()
  }

  /** 换分组或筛选后，如果已经滚过了分组按钮，就把分组按钮拉回到控制条下面。 */
  function tmKeepInView() {
    var bar = document.querySelector(".tm-bar")
    var top = tmEls.groups.getBoundingClientRect().top
    var off = (bar ? bar.offsetHeight : 0) + document.getElementById("topbar").offsetHeight + 8
    if (top < off) scrollTo(0, top + scrollY - off)
  }

  function setTmMode(i, quiet) {
    if (!hasTm() || i < 0 || i >= tmModes().length) return
    tmState.mode = i
    if (!quiet) try { localStorage.setItem(TM_MODE_KEY, tmModeId(i)) } catch (_) {}
    if (tmEls) {
      tmEls.grid.dataset.m = i
      if (hd) hd.root.dataset.m = i
      Array.prototype.forEach.call(tmEls.modes.children, function (b) {
        var on = +b.dataset.i === i
        b.classList.toggle("on", on)
        b.setAttribute("aria-pressed", on ? "true" : "false")
      })
    }
    if (tmLb.open) tmLbMode()
  }

  // ---------- 展示页顶部的手牌演示（data.textMod.demo，字段见 .outsource/textmod-contract.md「demo」） ----------
  // 模仿 mod 的手牌抬高和能量球/星星条：指着牌，牌抬高拉直放大，上面的球和星预告要花的（抬起发亮）、
  // 不够的（红色虚位）、拿回的（绿色虚影带加号）；点一下打出，用掉的能量缩成灰空壳，星星直接消失。
  // 坐标一律是游戏 1920×1080 的参考像素，只取画面底部 HD_TOP 以下那一截（world 里 y = 游戏 y − HD_TOP），
  // 整块按舞台宽度缩放。牌在 requestAnimationFrame 里只改 transform/opacity，停稳就不再跑；球的变化交给 CSS 过渡。
  // 光晕、调色、发亮都是 CSS/SVG 滤镜作用在导出的两张游戏贴图上，不另画图。
  var HD_TOP = 580, HD_H = 500, HD_CW = 300, HD_CH = 422
  var HD_REST = 0.6, HD_FOCUS = 0.85 // 手里的牌、指着的牌相对卡图原尺寸的倍率（已含 mod 的手牌 85%）
  var HD_REST_Y = 993 - HD_TOP // 手牌中间那张的中心
  var HD_KINDS = ["real", "miss", "gain", "shell"]
  var HD_TAKE = { real: ["shell"], miss: ["shell", "gain"], gain: ["shell", "miss"], shell: ["miss", "gain", "real"] }
  var hd = null // 当前演示
  var hdSave = null // 换语言重画时保留进度：{ energy, stars, gone: { id: true } }

  function hdClamp(v, a, b) { return v < a ? a : v > b ? b : v }
  function hdData() {
    var tm = data.textMod, d = tm && tm.demo
    if (!d || !d.cards || !d.cards.length || !d.assets || !d.assets.energy || !d.assets.star || !d.states) return null
    var g = (tm.groups || []).filter(function (x) { return x.id === d.character })[0]
    if (!g) return null
    var cards = []
    d.cards.forEach(function (c) {
      var face = (g.cards || []).filter(function (x) { return x.id === c.id })[0]
      if (face) cards.push({ id: c.id, info: c, face: face })
    })
    return cards.length ? { d: d, cards: cards } : null
  }

  /** SVG 颜色矩阵：先按亮度去色 grey，再乘 rgb，再向白混 white；add 是额外加的常量。 */
  function hdMatrix(lum, grey, rgb, white, add) {
    var w = white || 0, out = []
    for (var c = 0; c < 3; c++) {
      for (var j = 0; j < 3; j++) out.push(rgb[c] * ((1 - grey) * (c === j ? 1 : 0) + grey * lum[j]) * (1 - w))
      out.push(0, w + (add ? add[c] : 0))
    }
    out.push(0, 0, 0, 1, 0)
    return out.map(function (v) { return +v.toFixed(4) }).join(" ")
  }
  /** 各状态的滤镜：图标调色几种，光晕是同一贴图的剪影染色再高斯模糊。 */
  function hdFilters(S) {
    var lum = S.layers.luminance || [0.299, 0.587, 0.114]
    var sp = S.spend, mix = function (a, w) { return a.map(function (v) { return v + (1 - v) * w }) }
    var f = function (id, m) { return '<filter id="' + id + '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + m + '"/></filter>' }
    var halo = function (id, rgb, blur) {
      return '<filter id="' + id + '" x="-100%" y="-100%" width="300%" height="300%" color-interpolation-filters="sRGB">' +
        '<feColorMatrix type="matrix" values="0 0 0 0 ' + rgb[0] + " 0 0 0 0 " + rgb[1] + " 0 0 0 0 " + rgb[2] + ' 0 0 0 0.9 0"/>' +
        '<feGaussianBlur stdDeviation="' + blur + '"/></filter>'
    }
    var shineRgb = sp.shineRgb || [1, 1, 1], base = sp.shineBase || 0
    var svg = '<svg class="hd-defs" width="0" height="0" aria-hidden="true" focusable="false">' +
      f("hd-f-spend", hdMatrix(lum, sp.grey || 0, sp.rgb, sp.white)) +
      f("hd-f-spent", hdMatrix(lum, S.spent.grey, S.spent.rgb)) +
      f("hd-f-miss", hdMatrix(lum, S.missing.grey || 0, S.missing.rgb)) +
      f("hd-f-gain", hdMatrix(lum, S.gain.grey, S.gain.rgb)) +
      f("hd-f-shine", hdMatrix(lum, 0, shineRgb, 0, shineRgb.map(function (v) { return v * base }))) +
      halo("hd-h-spend-energy", mix(S.layers.energyHalo, sp.haloWhite), 10) +
      halo("hd-h-spend-star", mix(S.layers.starHalo, sp.haloWhite), 10) +
      halo("hd-h-miss", S.missing.haloRgb, 10) +
      halo("hd-h-gain", S.gain.haloRgb, 10) + "</svg>"
    var box = h("div", { html: svg })
    return box.firstChild
  }

  function hdBuild() {
    hdDestroy()
    if (!hasTm()) return null
    var dd = hdData()
    if (!dd) return null
    var d = dd.d, S = d.states, ids = tmModes().map(function (m) { return m.id })
    var world = h("div", { class: "hd-world" })
    var stage = h("div", { class: "hd-stage" }, [world])
    var turn = h("button", { type: "button", class: "btn hd-turn", text: t("hdTurn") })
    var root = h("section", { class: "hd", "aria-label": t("hdLabel"), "data-m": tmMode() }, [
      hdFilters(S),
      h("p", { class: "hd-hint", text: t("hdHint") }),
      h("div", { class: "hd-wrap" }, [h("div", { class: "hd-box" }, [stage, h("div", { class: "hd-frame" })]), turn]),
    ])
    hd = {
      root: root, stage: stage, world: world, d: d, S: S, R: S.rows, M: S.motion,
      W: 1400, s: 1, side: 200, narrow: false, cards: [], focus: null, kbd: null, follow: 0, my: null, top: 0,
      energy: d.energyMax, stars: d.starsStart, rx: null, ry: null, raf: 0, last: 0, timers: [], lastType: "mouse",
    }
    if (hdSave) { hd.energy = hdSave.energy; hd.stars = hdSave.stars }

    // 卡：每种模式一张图叠在一起（同一网址只放一张），换模式只改 data-m
    dd.cards.forEach(function (x, i) {
      var name = loc(x.face, "name")
      var el = h("button", { type: "button", class: "hd-card", "data-id": x.id, "aria-label": name, title: name })
      var byUrl = {}
      ids.forEach(function (id, mi) {
        var src = tmSrc(x.face, id)
        if (!src) return
        if (byUrl[src]) { byUrl[src].classList.add("m" + mi); return }
        var img = h("img", { class: "hd-img m" + mi, src: src, alt: "", decoding: "async", draggable: "false" })
        var done = function () { img.classList.add("ok") }
        if (img.complete && img.naturalWidth) done()
        else img.addEventListener("load", done)
        byUrl[src] = img
        el.appendChild(img)
      })
      var c = { id: x.id, info: x.info, el: el, i: i, x: 0, y: 0, r: 0, s: HD_REST, o: 1, gone: !!(hdSave && hdSave.gone[x.id]), playing: 0, shake: 0, drawAt: 0, tf: "", z: -1 }
      if (c.gone) el.style.visibility = "hidden"
      hdCardEvents(c)
      hd.cards.push(c)
      world.appendChild(el)
    })

    // 左下的能量和星星计数（游戏里的能量球位置），数字跟着走
    hd.numE = h("span", { class: "hd-num" })
    hd.numS = h("span", { class: "hd-num" })
    hd.counter = h("div", { class: "hd-counter" }, [
      h("span", { class: "hd-count hd-count-e" }, [h("img", { src: d.assets.energy, alt: "", draggable: "false" }), hd.numE]),
      h("span", { class: "hd-count hd-count-s" }, [h("img", { src: d.assets.star, alt: "", draggable: "false" }), hd.numS]),
    ])
    world.appendChild(hd.counter)

    // 卡上方的两排：能量在下，星星在上一排
    var haloRows = h("div", { class: "hd-rows-halo" })
    hd.rows = h("div", { class: "hd-rows" }, [haloRows])
    hd.lanes = {
      energy: { kind: "energy", src: d.assets.energy, max: hd.R.energySlots, cap: d.energyMax, orbs: [], lit: 0, push: false, gain: 0 },
      star: { kind: "star", src: d.assets.star, max: hd.R.starSlots, cap: 0, orbs: [], lit: 0, push: false, gain: 0 },
    }
    ;["energy", "star"].forEach(function (k, r) {
      var lane = hd.lanes[k]
      lane.hl = h("div", { class: "hd-halos" })
      lane.il = h("div", { class: "hd-icons" })
      lane.el = h("div", { class: "hd-row hd-row-" + k, style: r ? "transform:translateY(" + (-hd.R.starRisePx * hd.R.baseScale) + "px)" : null }, [lane.il])
      lane.hrow = h("div", { class: "hd-row hd-row-" + k, style: lane.el.style.cssText }, [lane.hl])
      haloRows.appendChild(lane.hrow)
      hd.rows.appendChild(lane.el)
    })
    world.appendChild(hd.rows)

    turn.addEventListener("click", hdNewTurn)
    stage.addEventListener("pointerdown", function (e) { hd.lastType = e.pointerType || "mouse" }, true)
    stage.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hd.top = stage.getBoundingClientRect().top })
    stage.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return
      if (!hd.top) hd.top = stage.getBoundingClientRect().top
      hd.my = (e.clientY - hd.top) / hd.s + HD_TOP
      hdKick()
    })
    stage.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hd.my = null; hd.top = 0; hdKick() } })
    // 触屏点空白处：收起预告
    stage.addEventListener("click", function (e) { if (!e.target.closest(".hd-card")) hdFocus(null) })
    hd.onScroll = function () { hd.top = 0 }
    window.addEventListener("scroll", hd.onScroll, { passive: true })
    if (window.ResizeObserver) {
      hd.ro = new ResizeObserver(function () { hdResize() })
      hd.ro.observe(stage)
    } else {
      hd.onResize = hdResize
      window.addEventListener("resize", hd.onResize)
      setTimeout(hdResize, 0)
    }
    hdRefresh({ instant: true })
    return root
  }

  function hdDestroy() {
    if (!hd) return
    if (hd.raf) cancelAnimationFrame(hd.raf)
    if (hd.ro) hd.ro.disconnect()
    if (hd.onResize) window.removeEventListener("resize", hd.onResize)
    window.removeEventListener("scroll", hd.onScroll)
    hd.timers.forEach(clearTimeout)
    var gone = {}
    hd.cards.forEach(function (c) { if (c.gone || c.playing) gone[c.id] = true })
    hdSave = { energy: hd.energy, stars: hd.stars, gone: gone }
    hd = null
  }
  function hdLater(fn, ms) {
    var me = hd
    var id = setTimeout(function () { if (hd === me) fn() }, ms)
    me.timers.push(id)
    if (me.timers.length > 200) me.timers.splice(0, 100)
  }

  /** 舞台宽度变了：窄屏换一个窄些的画面（牌挤紧一点），整块缩放。 */
  function hdResize() {
    if (!hd) return
    var w = hd.stage.clientWidth
    if (!w) return
    var narrow = w < 700
    hd.narrow = narrow
    hd.W = narrow ? 760 : 1400
    hd.side = narrow ? 16 : 200
    hd.s = w / hd.W
    hd.root.classList.toggle("narrow", narrow)
    hd.stage.style.height = Math.round(HD_H * hd.s) + "px"
    hd.world.style.width = hd.W + "px"
    hd.world.style.height = HD_H + "px"
    hd.world.style.transform = "scale(" + hd.s + ")"
    // 计数：宽屏在左下（游戏的能量球位置），窄屏手牌占满宽度，挪到左上
    hd.counter.style.transform = narrow ? "translate(118px, 100px)" : "translate(150px, 290px)"
    hd.top = 0
    hdKick()
  }

  function hdCardEvents(c) {
    var el = c.el
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hd.leaveT = 0; hdFocus(c) } })
    el.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "mouse" || hd.focus !== c) return
      // 移到旁边那张时先离开再进入：稍等一下，免得预告收起又亮起
      var mark = hd.leaveT = {}
      hdLater(function () { if (hd.leaveT === mark && hd.focus === c) hdFocus(null) }, 40)
    })
    el.addEventListener("focus", function () {
      if (!el.matches || !el.matches(":focus-visible")) return
      hd.kbd = c
      hdFocus(c)
    })
    el.addEventListener("blur", function () { if (hd.kbd === c) { hd.kbd = null; if (hd.focus === c) hdFocus(null) } })
    el.addEventListener("click", function (e) {
      e.stopPropagation()
      if (c.gone || c.playing) return
      // 触屏：点一下=指着，再点同一张=打出
      if (hd.lastType !== "mouse" && hd.lastType !== "pen" && hd.focus !== c && hd.kbd !== c) { hdFocus(c); return }
      hdPlay(c)
    })
  }

  function hdFocus(c) {
    if (!hd || hd.focus === c) return
    hd.focus = c
    hdRefresh()
    hdKick()
  }
  function hdCanPlay(f) { return hd.energy >= f.energyCost && hd.stars >= f.starCost }

  /** 一排要几颗：mod 的 Fill（EnergyOrbs.cs:647）。 */
  function hdWant(lane, value, cost, gain) {
    var count = hdClamp(value, 0, lane.max), lit = hdClamp(cost, 0, count)
    var lacking = hdClamp(cost - value, 0, lane.max - count)
    var gainN = hdClamp(gain, 0, lane.max - (count - lit))
    var shell = Math.max(Math.min(lane.cap, lane.max) - count - lacking - gainN, 0)
    return { real: count, lit: lit, miss: lacking, gain: gainN, shell: shell }
  }

  /** 按当前资源和指着的牌重排两排球。opts.instant：不播出现动画（刚建好时）；opts.stagger：实球补回一颗颗来。 */
  function hdRefresh(opts) {
    opts = opts || {}
    var f = hd.focus && hd.focus.info
    var ok = f && hdCanPlay(f)
    hdLane(hd.lanes.energy, hdWant(hd.lanes.energy, hd.energy, f ? f.energyCost : 0, ok ? f.gainEnergy : 0), opts)
    hdLane(hd.lanes.star, hdWant(hd.lanes.star, hd.stars, f ? f.starCost : 0, ok ? f.gainStars : 0), opts)
    // 和星无关的牌：星排整体变淡
    var starRel = f && (f.starCost > 0 || f.gainStars > 0)
    hd.lanes.star.el.classList.toggle("dim", !!f && !starRel)
    hd.lanes.star.hrow.classList.toggle("dim", !!f && !starRel)
    hd.numE.textContent = hd.energy + "/" + hd.d.energyMax
    hd.numS.textContent = String(hd.stars)
  }

  function hdLane(lane, want, opts) {
    var live = function (k) { return lane.orbs.filter(function (o) { return !o.leaving && o.kind === k }) }
    var pool = []
    HD_KINDS.forEach(function (k) {
      var have = live(k)
      for (var i = have.length - 1; i >= want[k]; i--) pool.push(have[i])
    })
    var filled = 0
    HD_KINDS.forEach(function (k) {
      for (var n = live(k).length; n < want[k]; n++) {
        var o = null
        HD_TAKE[k].some(function (from) {
          for (var i = 0; i < pool.length; i++) if (pool[i].kind === from) { o = pool.splice(i, 1)[0]; return true }
          return false
        })
        var delay = opts.stagger && k === "real" ? filled++ * hd.M.staggerMs : 0
        if (o) hdSetKind(o, k, delay, k === "real")
        else hdAddOrb(lane, k, opts.instant ? 0 : delay, opts.instant)
      }
    })
    pool.forEach(function (o) { hdLeave(lane, o, 0) })
    // 获得：先在右端长出来，再顶到留下的球后面（mod 的「右侧长出小能量球然后顶过来」）
    if (want.gain !== lane.gain) {
      lane.gain = want.gain
      lane.push = false
      if (want.gain > 0 && want.lit > 0) {
        var mark = lane.pushMark = {}
        hdLater(function () { if (lane.pushMark === mark) { lane.push = true; hdLayout(lane) } }, hd.M.softAppearMs + 60)
      }
    }
    // 点亮最右边的 lit 颗实球
    var reals = live("real")
    lane.lit = want.lit
    reals.forEach(function (o, i) { o.el.classList.toggle("lit", i >= reals.length - want.lit) })
    hdLayout(lane)
  }

  function hdAddOrb(lane, kind, delay, instant) {
    var src = lane.src
    var mk = function (cls, filter) { return h("img", { class: cls, src: src, alt: "", draggable: "false", decoding: "async", style: filter ? "filter:url(#" + filter + ")" : null }) }
    // 同一颗球拆成两份：光晕放在下面一层（所有光晕都在所有图标下面，mod 的 layers.order），图标在上面一层，
    // 两份的位置、浮动、出现退场、状态完全同步
    var R = hd.R, k = lane.orbs.length
    var delayBob = (-((R.bobPhasePerSlot * k) / R.bobRadPerSecond) % (Math.PI * 2 / R.bobRadPerSecond)).toFixed(3) + "s"
    var tree = function (kids) {
      var bob = h("span", { class: "hd-bob", style: "animation-delay:" + delayBob }, [h("span", { class: "hd-life" }, [h("span", { class: "hd-st" }, kids)])])
      return h("span", { class: "hd-orb k-" + kind, style: "transition:none" }, [bob])
    }
    var hel = tree([
      mk("hd-h hd-h-spend", "hd-h-spend-" + lane.kind),
      mk("hd-h hd-h-miss", "hd-h-miss"),
      mk("hd-h hd-h-gain", "hd-h-gain"),
    ])
    var iel = tree([
      mk("hd-l hd-l-full"),
      mk("hd-l hd-l-spend", "hd-f-spend"),
      mk("hd-l hd-l-spent", "hd-f-spent"),
      mk("hd-l hd-l-miss", "hd-f-miss"),
      mk("hd-l hd-l-gain", "hd-f-gain"),
      mk("hd-shine", "hd-f-shine"),
      h("b", { class: "hd-plus", text: "+" }),
    ])
    var el = hdTwin(hel, iel)
    lane.hl.appendChild(hel)
    lane.il.appendChild(iel)
    var o = { kind: kind, el: el, leaving: false, placed: false }
    if (!instant) {
      var soft = kind === "miss" || kind === "gain"
      if (delay) el.style.visibility = "hidden"
      var go = function () {
        el.style.visibility = ""
        el.classList.add(soft ? "soft" : "pop")
        if (!soft) el.classList.add("flash")
        hdLater(function () { el.classList.remove("soft", "pop", "flash") }, soft ? hd.M.softAppearMs + 30 : hd.M.appearMs + 30)
      }
      if (delay) hdLater(go, delay)
      else go()
    }
    lane.orbs.push(o)
    return o
  }
  /** 两个元素当一个用：类名、transform/transition/visibility、移除都同步。 */
  function hdTwin(a, b) {
    var both = function (fn) { fn(a); fn(b) }
    var style = {}
    ;["transform", "transition", "visibility"].forEach(function (p) {
      Object.defineProperty(style, p, { set: function (v) { both(function (e) { e.style[p] = v }) } })
    })
    return {
      style: style,
      classList: {
        add: function () { var n = arguments; both(function (e) { e.classList.add.apply(e.classList, n) }) },
        remove: function () { var n = arguments; both(function (e) { e.classList.remove.apply(e.classList, n) }) },
        toggle: function (n, on) { both(function (e) { e.classList.toggle(n, on) }) },
      },
      remove: function () { both(function (e) { if (e.parentNode) e.parentNode.removeChild(e) }) },
    }
  }
  function hdSetKind(o, kind, delay, flash) {
    o.kind = kind
    var apply = function () {
      o.el.classList.remove("k-real", "k-miss", "k-gain", "k-shell", "lit")
      o.el.classList.add("k-" + kind)
      if (flash) {
        o.el.classList.add("flash")
        hdLater(function () { o.el.classList.remove("flash") }, hd.M.appearMs + 30)
      }
    }
    if (delay) hdLater(apply, delay)
    else apply()
  }
  function hdLeave(lane, o, delay) {
    o.leaving = true
    var go = function () {
      o.el.classList.remove("lit")
      o.el.classList.add("leave")
      if (o.kind === "miss" || o.kind === "gain") o.el.classList.add("leave-soft")
      hdLater(function () {
        var i = lane.orbs.indexOf(o)
        if (i >= 0) lane.orbs.splice(i, 1)
        o.el.remove()
        hdLayout(lane) // 退场的缩没了，剩下的再合拢
      }, hd.M.leaveMs + 20)
    }
    if (delay) hdLater(go, delay)
    else go()
  }

  /** 排位：mod 的 EnergyOrbs.cs:375–479（多了就缩小，星星满 8 颗折到上层间隙）。 */
  function hdLayout(lane) {
    var R = hd.R, star = lane.kind === "star"
    var live = lane.orbs.filter(function (o) { return !o.leaving })
    var reals = live.filter(function (o) { return o.kind === "real" })
    var litFrom = reals.length - lane.lit
    var rank = function (o) {
      if (o.kind === "real") return reals.indexOf(o) >= litFrom ? 2 : 0
      return o.kind === "gain" ? (lane.push ? 1 : 4) : o.kind === "miss" ? 3 : 5
    }
    var order = live.map(function (o, i) { return { o: o, r: rank(o), i: i } })
    order.sort(function (a, b) { return a.r - b.r || a.i - b.i })
    var n = order.length, wrap = R.wrapColumns
    var cols = star ? Math.min(n, wrap) : n
    var fit = hdClamp(1 - R.fitStep * (cols - R.fitAfter), R.fitMin, 1)
    var size = fit * R.baseScale * (star ? R.starScale : 1)
    var spacing = R.spacingPx * size
    var start = -Math.max(cols - 1, 0) * spacing / 2
    var above = star && n > wrap ? n - wrap : 0
    var aboveStart = start + spacing * (0.5 + Math.trunc((wrap - 1 - above) / 2))
    order.forEach(function (x, k) {
      var upper = above > 0 && k >= wrap
      var px = upper ? aboveStart + spacing * (k - wrap) : start + spacing * k
      var py = upper ? -R.wrapRisePx * size : 0
      var sc = size * (upper ? R.wrapScale : 1)
      x.o.el.style.transform = "translate(" + px.toFixed(2) + "px," + py.toFixed(2) + "px) scale(" + sc.toFixed(4) + ")"
      if (!x.o.placed) {
        x.o.placed = true
        var el = x.o.el
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.transition = "" }) })
      }
    })
  }

  function hdPlay(c) {
    var f = c.info
    var now = performance.now()
    if (!hdCanPlay(f)) { c.shake = now; hdKick(); return }
    var M = hd.M
    c.playing = now
    c.el.blur()
    if (hd.kbd === c) hd.kbd = null
    hd.focus = null
    // 实际花掉：能量从右往左一颗颗缩成空壳，星星一颗颗退场；预告的获得原地变成实球
    var spend = function (lane, n, shell) {
      var reals = lane.orbs.filter(function (o) { return !o.leaving && o.kind === "real" })
      for (var i = 0; i < n && i < reals.length; i++) {
        var o = reals[reals.length - 1 - i]
        if (shell) { o.el.classList.remove("lit"); hdSetKind(o, "shell", i * M.staggerMs) }
        else hdLeave(lane, o, i * M.staggerMs)
      }
      lane.orbs.forEach(function (o) { if (!o.leaving && o.kind === "gain") hdSetKind(o, "real", 0, true) })
      lane.gain = 0
      lane.push = false
      lane.lit = 0
    }
    spend(hd.lanes.energy, f.energyCost, true)
    spend(hd.lanes.star, f.starCost, false)
    hd.energy += f.gainEnergy - f.energyCost
    hd.stars += f.gainStars - f.starCost
    hdRefresh()
    hdKick()
  }

  /** 回合开始：打出去的牌从左下抽回来，能量补满，星星回到开局数。 */
  function hdNewTurn() {
    if (!hd) return
    var now = performance.now(), k = 0
    hd.focus = null
    hd.kbd = null
    hd.cards.forEach(function (c) {
      if (!c.gone && !c.playing) return
      c.gone = false
      c.playing = 0
      c.drawAt = now + k++ * hd.S.hand.drawStaggerMs
      c.x = -120; c.y = HD_H + 120; c.r = -40; c.s = 0.3; c.init = true
      c.el.style.visibility = ""
    })
    hd.energy = hd.d.energyMax
    hd.stars = hd.d.starsStart
    hdRefresh({ stagger: true })
    hdKick()
  }

  function hdKick() { if (hd && !hd.raf) { hd.last = 0; hd.raf = requestAnimationFrame(hdTick) } }

  function hdTick(now) {
    if (!hd) return
    hd.raf = 0
    var dt = hd.last ? Math.min(0.05, (now - hd.last) / 1000) : 1 / 60
    hd.last = now
    var H = hd.S.hand, W = hd.W, busy = false
    var ease = function (rate) { return 1 - Math.exp(-rate * dt) }
    var hand = hd.cards.filter(function (c) { return !c.gone && !c.playing && !(c.drawAt > now) })
    var n = hand.length, mid = (n - 1) / 2
    var spacing = n > 1 ? Math.min(165, (W - 2 * hd.side - HD_CW * HD_REST) / (n - 1)) : 0
    var fi = hand.indexOf(hd.focus)
    // 手牌抬高：鼠标往下过了斜坡就按 1−(1−t)² 抬满；指着牌时抬满（HandRaise.cs）
    var want = 0
    if (fi >= 0) want = 1
    else if (hd.my != null && !hd.narrow) {
      var full = H.gameHandTop + H.restHalfCard * (1 - hd.d.handScale) - hd.d.raise * H.liftMaxPx / H.referenceHeightPx
      var tt = hdClamp((hd.my / H.referenceHeightPx - (full - H.followRamp)) / H.followRamp, 0, 1)
      want = 1 - (1 - tt) * (1 - tt)
    }
    hd.follow += (want - hd.follow) * ease(H.followRate)
    if (Math.abs(want - hd.follow) > 0.002) busy = true
    var lift = hd.d.raise * H.liftMaxPx * hd.follow
    var halfF = HD_CW * HD_FOCUS / 2
    hand.forEach(function (c, i) {
      var o = i - mid
      c.tx = W / 2 + o * spacing; c.ty = HD_REST_Y + o * o * 7 - lift; c.tr = o * 4; c.ts = HD_REST
      if (i === fi) {
        // 指着的牌：拉直放大，底端贴着画面底边
        c.tx = hdClamp(c.tx, hd.side + halfF, W - hd.side - halfF); c.ty = HD_H + H.focusBottomPx - HD_CH * HD_FOCUS / 2; c.tr = 0; c.ts = HD_FOCUS
      } else if (fi >= 0) {
        var dd = Math.abs(i - fi)
        if (dd <= H.neighborPushSlots) c.tx += (i > fi ? 1 : -1) * H.neighborPushPx * (H.neighborPushSlots - dd + 1) / H.neighborPushSlots
      }
      c.z = i === fi ? 50 : i + 1
    })
    var minTop = Infinity
    hd.cards.forEach(function (c) {
      if (c.gone) return
      var op = 1
      if (c.drawAt > now) { busy = true; op = 0; c.tx = c.x; c.ty = c.y; c.tr = c.r; c.ts = c.s } // 还在抽牌堆里等着
      else if (c.playing) {
        // 打出：朝画面中间飞、转正、缩小，后段淡出
        var p = (now - c.playing) / H.playMs
        c.tx = W / 2; c.ty = 150; c.tr = 0; c.ts = HD_FOCUS * H.playScale; c.z = 60
        op = p < H.playFadeStart ? 1 : hdClamp(1 - (p - H.playFadeStart) / (1 - H.playFadeStart), 0, 1)
        if (p >= 1) { c.gone = true; c.playing = 0; c.el.style.visibility = "hidden"; return }
        busy = true
      }
      if (!c.init) { c.init = true; c.x = c.tx; c.y = c.ty; c.r = c.tr; c.s = c.ts } // 刚建好：直接摆到位
      var kp = c.playing ? ease(H.playRate) : ease(H.positionRate)
      c.x += (c.tx - c.x) * kp
      c.y += (c.ty - c.y) * kp
      c.r += (c.tr - c.r) * ease(H.rotationRate)
      c.s += (c.ts - c.s) * ease(H.scaleRate)
      if (Math.abs(c.tx - c.x) > 0.3 || Math.abs(c.ty - c.y) > 0.3 || Math.abs(c.tr - c.r) > 0.05 || Math.abs(c.ts - c.s) > 0.001) busy = true
      var dx = 0
      if (c.shake) {
        // 打不出：左右抖一下，越抖越小
        var st = (now - c.shake) / 1000, dur = H.shakeMs / 1000
        if (st < dur) { dx = H.shakePx * Math.sin(H.shakeRadPerSecond * st) * (1 - st / dur); busy = true }
        else c.shake = 0
      }
      var tf = "translate(" + (c.x + dx - HD_CW / 2).toFixed(2) + "px," + (c.y - HD_CH / 2).toFixed(2) + "px) rotate(" + c.r.toFixed(3) + "deg) scale(" + c.s.toFixed(4) + ")"
      if (tf !== c.tf) { c.tf = tf; c.el.style.transform = tf }
      if (op !== c.o) { c.o = op; c.el.style.opacity = op }
      if (c.z !== c.zz) { c.zz = c.z; c.el.style.zIndex = c.z }
      if (!c.playing && !(c.drawAt > now)) minTop = Math.min(minTop, c.y - HD_CH * c.s / 2)
    })
    // 两排球：在最高那张牌的上面，横向跟着指着的牌（没指着就在手牌中间）
    if (minTop === Infinity) minTop = HD_REST_Y - HD_CH * HD_REST / 2
    var R = hd.R
    var ry = minTop - R.gapPx * R.baseScale
    var rx = hdClamp(fi >= 0 ? hand[fi].x : W / 2, 140, W - 140)
    hd.rx = hd.rx == null ? rx : hd.rx + (rx - hd.rx) * ease(R.positionXRate)
    hd.ry = hd.ry == null ? ry : hd.ry + (ry - hd.ry) * ease(R.positionYRate)
    if (Math.abs(rx - hd.rx) > 0.3 || Math.abs(ry - hd.ry) > 0.3) busy = true
    var rtf = "translate(" + hd.rx.toFixed(2) + "px," + hd.ry.toFixed(2) + "px)"
    if (rtf !== hd.rtf) { hd.rtf = rtf; hd.rows.style.transform = rtf }
    if (busy) hd.raf = requestAnimationFrame(hdTick)
  }

  // 键盘 1 / 2 / 3 切模式（展示页和它的大图里都管用）
  document.addEventListener("keydown", function (e) {
    if (tmState.view !== "tm" || dlg || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
    var n = +e.key
    if (n >= 1 && n <= tmModes().length) { setTmMode(n - 1); return }
    if (!tmLb.open) return
    if (e.key === "Escape") { e.preventDefault(); closeTmLb() }
    else if (e.key === "ArrowLeft") tmStep(-1)
    else if (e.key === "ArrowRight") tmStep(1)
  })

  // ---------- 展示页的大图：几种模式并排（窄屏一次一张，用按钮切） ----------
  var tmLb = { open: false, i: 0, el: null }
  function tmLbEl() {
    if (tmLb.el) return tmLb.el
    var q = {}
    var mk = function (k, el) { q[k] = el; return el }
    var root = h("div", { class: "lb tm-lb", role: "dialog", "aria-modal": "true", hidden: true }, [
      h("div", { class: "lb-backdrop", "data-close": "" }),
      h("div", { class: "lb-panel" }, [
        h("div", { class: "lb-head" }, [
          mk("close", h("button", { class: "lb-close", type: "button", "data-close": "" })),
          h("div", { class: "lb-titles" }, [mk("group", h("span", { class: "lb-class" })), mk("name", h("h2", { class: "lb-name" }))]),
        ]),
        h("div", { class: "lb-stage" }, [
          mk("prev", h("button", { class: "lb-nav lb-prev", type: "button" })),
          mk("center", h("div", { class: "lb-center tm-lb-center" }, [
            mk("trio", h("div", { class: "tm-trio" })),
            mk("under", h("div", { class: "lb-under" }, [mk("tabs", h("div", { class: "lb-tabs tm-lb-tabs" })), mk("hint", h("p", { class: "lb-hint" }))])),
          ])),
          mk("next", h("button", { class: "lb-nav lb-next", type: "button" })),
        ]),
        h("div", { class: "lb-foot" }, [h("div", { class: "lb-pager" }, [
          mk("prev2", h("button", { class: "lb-arrow prev", type: "button" })),
          mk("count", h("span", { class: "lb-count" })),
          mk("next2", h("button", { class: "lb-arrow next", type: "button" })),
        ])]),
      ]),
    ])
    root.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeTmLb() })
    ;[q.prev, q.prev2].forEach(function (b) { b.addEventListener("click", function () { tmStep(-1) }) })
    ;[q.next, q.next2].forEach(function (b) { b.addEventListener("click", function () { tmStep(1) }) })
    // 窄屏一次一张：左右滑动换模式
    var sx = null
    q.trio.addEventListener("pointerdown", function (e) { sx = e.clientX })
    q.trio.addEventListener("pointerup", function (e) {
      if (sx == null || !tmNarrow()) return
      var dx = e.clientX - sx
      sx = null
      if (Math.abs(dx) > 40) setTmMode((tmMode() + (dx < 0 ? 1 : -1) + tmModes().length) % tmModes().length)
    })
    q.trio.addEventListener("pointercancel", function () { sx = null })
    document.body.appendChild(root)
    tmLb.el = root
    tmLb.q = q
    return root
  }
  function openTmLb(i) {
    var root = tmLbEl()
    tmLb.i = i
    if (!tmLb.open) {
      tmLb.open = true
      root.hidden = false
      document.body.classList.add("lb-open")
      history.pushState({ tmlb: true }, "")
    }
    renderTmLb()
  }
  function closeTmLb() {
    if (!tmLb.open) return
    if (history.state && history.state.tmlb) history.back()
    else hideTmLb()
  }
  function hideTmLb() {
    tmLb.open = false
    tmLb.el.hidden = true
    document.body.classList.remove("lb-open")
    var tile = tmEls && tmEls.grid.querySelector('.tm-card[data-i="' + tmLb.i + '"]')
    if (tile && tmState.view === "tm") tile.focus({ preventScroll: true })
  }
  window.addEventListener("popstate", function () { if (tmLb.open && !(history.state && history.state.tmlb)) hideTmLb() })
  if (history.state && history.state.tmlb) history.replaceState(null, "")

  function tmStep(d) {
    var n = tmLb.i + d
    if (n < 0 || n >= tmGroupCards(tmState.group).length) return
    tmLb.i = n
    renderTmLb()
  }

  function renderTmLb() {
    var q = tmLb.q, g = data.textMod.groups[tmState.group]
    var cards = tmGroupCards(tmState.group)
    var c = cards[tmLb.i]
    if (!c) return hideTmLb()
    q.close.textContent = t("back")
    q.close.setAttribute("aria-label", t("close"))
    ;[q.prev, q.prev2].forEach(function (b) { b.disabled = tmLb.i === 0; b.setAttribute("aria-label", t("prev")) })
    ;[q.next, q.next2].forEach(function (b) { b.disabled = tmLb.i === cards.length - 1; b.setAttribute("aria-label", t("next")) })
    q.group.textContent = loc(g, "name")
    q.name.textContent = loc(c, "name")
    tmLb.el.setAttribute("aria-label", loc(c, "name"))
    q.count.textContent = tmLb.i + 1 + " / " + cards.length

    q.trio.innerHTML = ""
    q.tabs.innerHTML = ""
    tmModes().forEach(function (m, i) {
      var src = tmSrc(c, m.id)
      var img = h("img", { class: "tm-fig-img", alt: loc(c, "name") + " · " + loc(m, "name"), decoding: "async", draggable: "false" })
      if (src) img.src = src
      var fig = h("button", { type: "button", class: "tm-fig", "data-i": i, title: loc(m, "name") }, [img, h("span", { class: "tm-cap", text: loc(m, "name") })])
      fig.addEventListener("click", function () { if (!tmNarrow()) setTmMode(i) })
      q.trio.appendChild(fig)
      var tab = h("button", { type: "button", class: "lb-tab", "data-i": i, text: loc(m, "name") })
      tab.addEventListener("click", function () { setTmMode(i) })
      q.tabs.appendChild(tab)
    })
    q.trio.dataset.w = c.w || 300
    q.trio.dataset.h = c.h || 422
    q.hint.textContent = !c.changed ? t("tmHintSame") : tmNarrow() ? "" : t("tmHintPick")
    tmLbMode()
    fitTm()
  }
  function tmLbMode() {
    var q = tmLb.q, mi = tmMode()
    ;[q.trio, q.tabs].forEach(function (box) {
      Array.prototype.forEach.call(box.children, function (b) {
        var on = +b.dataset.i === mi
        b.classList.toggle("on", on)
        b.setAttribute("aria-pressed", on ? "true" : "false")
      })
    })
  }
  function tmNarrow() { return window.matchMedia("(max-width: 719px)").matches }
  function fitTm() {
    if (!tmLb.open) return
    var q = tmLb.q
    var n = tmNarrow() ? 1 : q.trio.children.length
    var gap = n > 1 ? 18 : 0
    var cap = 40 // 每张下面的模式名
    var aw = q.center.clientWidth
    var ah = q.center.clientHeight - (q.under.offsetHeight ? q.under.offsetHeight + 14 : 0) - (n > 1 ? cap : 0)
    var r = q.trio.dataset.w / q.trio.dataset.h
    var w = Math.floor(Math.max(60, Math.min((aw - gap * (n - 1)) / n, ah * r, +q.trio.dataset.w * 1.6)))
    q.trio.style.setProperty("--fw", w + "px")
    q.trio.style.setProperty("--fh", Math.floor(w / r) + "px")
  }
  window.addEventListener("resize", fitTm)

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
    var cards = data.boards[lb.m].view
    var n = lb.c + d
    if (n < 0 || n >= cards.length) return
    lb.c = n; lb.a = 0; lb.x = 50
    renderLb()
  }

  function renderLb() {
    var m = data.boards[lb.m], c = m.view[lb.c]
    var st = STYLE[m.modId] || {}
    lbEl.style.setProperty("--accent", st.accent || sketchAccent(m))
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
