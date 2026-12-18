/* ---------- UC 动画播放器：时序图逐步揭示 + 2.5D 场景动画（供 A04 详情页使用） ---------- */
(function(){
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent){
    var e = document.createElementNS(NS, tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function text(p, x, y, s, size, fill, anchor, weight){
    var t = el("text", { x: x, y: y, fill: fill || "#1f2328", "font-size": size || 13,
      "text-anchor": anchor || "middle", "font-weight": weight || "400" }, p);
    t.textContent = s; return t;
  }

  var STEP_MS = 1300;
  var ROW_H = 46;
  var SEQ_TOP = 112, SEQ_BOT = 420;
  var BOX_TINTS = [["#EEF2FC", "#B9C6E6"], ["#F3F0FA", "#C9BEE4"], ["#EDF6F4", "#AED4CC"], ["#FDF3EC", "#E5C4AC"]];
  var S = { steps: [], parts: [], boxes: [], blocks: [], i: 0, playing: false, speed: 1, off: null, manual: false, lastOff: 0, rowsVisible: 1 };
  var raf = null, stepStart = 0;
  var refs = null;

  /* 行为分类配色 */
  var ACT_CLASSES = [
    { key: "判定", color: "#6A3FA0", re: /判定|决策|确定|选择|确认|决定/ },
    { key: "记录", color: "#0F766E", re: /记录|登记|存档|归档|写入|更新|生成|编制/ },
    { key: "检查", color: "#1450A0", re: /检查|核对|校验|验证|自检|检测|识别|监控/ },
    { key: "执行", color: "#2E7D32", re: /执行|启动|建立|完成|处置|调整|恢复|释放|解除/ }
  ];
  var ACT_OTHER = { key: "其他", color: "#5A6473" };
  function actClass(t){ for (var i = 0; i < ACT_CLASSES.length; i++) if (ACT_CLASSES[i].re.test(t || "")) return ACT_CLASSES[i]; return ACT_OTHER; }
  function actColor(t){ return actClass(t).color; }

  /* 2.5D 轴测 */
  var ISO_U = 104, ISO_CX = 468, ISO_CY = 250;
  function iso(x, y, z){
    return { x: ISO_CX + (x - y) * 0.866 * ISO_U, y: ISO_CY + (x + y) * 0.5 * ISO_U - (z || 0) * ISO_U };
  }
  function poly(g, pts, fill, stroke, sw){
    var d = pts.map(function(p){ return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
    el("polygon", { points: d, fill: fill, stroke: stroke || "none", "stroke-width": sw || 1 }, g);
  }
  function isoPlatform(g, x, y, w, d, h, tone){
    var t = tone || { top: "#E8EFFB", left: "#C9D8F0", right: "#B7C9E8", edge: "#9DB2D6" };
    var A = iso(x - w, y - d, h), B = iso(x + w, y - d, h), C = iso(x + w, y + d, h), D = iso(x - w, y + d, h);
    var D2 = iso(x - w, y + d, 0), C2 = iso(x + w, y + d, 0), B2 = iso(x + w, y - d, 0);
    poly(g, [A, D, D2, C2], t.left, t.edge);
    poly(g, [C, B, B2, C2], t.right, t.edge);
    poly(g, [A, B, C, D], t.top, t.edge, 1.2);
    return { A: A, B: B, C: C, D: D };
  }
  function isoBox(g, x, y, z, w, d, hh, c){
    var col = c || { top: "#FFFFFF", left: "#D7E2F5", right: "#BFD0EC", edge: "#8FA7CC" };
    var A = iso(x - w, y - d, z + hh), B = iso(x + w, y - d, z + hh), C = iso(x + w, y + d, z + hh), D = iso(x - w, y + d, z + hh);
    var D2 = iso(x - w, y + d, z), C2 = iso(x + w, y + d, z), B2 = iso(x + w, y - d, z);
    poly(g, [A, D, D2, C2], col.left, col.edge);
    poly(g, [C, B, B2, C2], col.right, col.edge);
    poly(g, [A, B, C, D], col.top, col.edge, 1.1);
    return { A: A, B: B, C: C, D: D };
  }
  function isoGrid(g){
    for (var i = -4; i <= 4; i++){
      var a = iso(i, -4, 0), b = iso(i, 4, 0);
      el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: "#E6ECF6", "stroke-width": 1 }, g);
      var c = iso(-4, i, 0), d = iso(4, i, 0);
      el("line", { x1: c.x, y1: c.y, x2: d.x, y2: d.y, stroke: "#E6ECF6", "stroke-width": 1 }, g);
    }
  }
  function isoPerson(g, p, c){
    var col = c || "#3D4B66";
    el("ellipse", { cx: p.x, cy: p.y + 2, rx: 15, ry: 5, fill: "#B9C4D8", opacity: 0.45 }, g);
    el("circle", { cx: p.x, cy: p.y - 40, r: 8.5, fill: col }, g);
    el("path", { d: "M " + (p.x - 13) + " " + (p.y - 26) + " q 13 -8 26 0 l 2 12 q -15 6 -30 0 z", fill: col }, g);
    el("path", { d: "M " + (p.x - 9) + " " + (p.y - 14) + " q 9 -4 18 0 l 1 14 q -10 4 -20 0 z", fill: col, opacity: 0.92 }, g);
  }
  function isoAircraft(g, p, accent){
    var col = accent || "#42469A";
    el("ellipse", { cx: p.x, cy: p.y + 30, rx: 34, ry: 10, fill: "#C3CEE4", opacity: 0.35 }, g);
    [[-26, -14], [26, -14], [-26, 12], [26, 12]].forEach(function(d){
      var dx = d[0], dy = d[1];
      el("line", { x1: p.x, y1: p.y - 2, x2: p.x + dx, y2: p.y + dy, stroke: col, "stroke-width": 2.4, "stroke-linecap": "round" }, g);
      el("ellipse", { cx: p.x + dx, cy: p.y + dy, rx: 14, ry: 4.4, fill: "#AAB6D0" }, g);
      el("ellipse", { cx: p.x + dx, cy: p.y + dy - 1.2, rx: 11, ry: 2.6, fill: "#D6DEEC" }, g);
    });
    el("rect", { x: p.x - 21, y: p.y - 9, width: 42, height: 15, rx: 7.5, fill: col }, g);
    el("ellipse", { cx: p.x, cy: p.y - 7, rx: 12, ry: 5.5, fill: "#B9C2E8" }, g);
    el("circle", { cx: p.x + 15, cy: p.y - 1, r: 2.4, fill: "#E8B04B" }, g);
  }
  function isoAntenna(g, p, col){
    el("line", { x1: p.x, y1: p.y, x2: p.x, y2: p.y - 34, stroke: col, "stroke-width": 2.4 }, g);
    el("line", { x1: p.x - 9, y1: p.y, x2: p.x, y2: p.y - 22, stroke: col, "stroke-width": 2 }, g);
    el("line", { x1: p.x + 9, y1: p.y, x2: p.x, y2: p.y - 22, stroke: col, "stroke-width": 2 }, g);
    el("circle", { cx: p.x, cy: p.y - 36, r: 4, fill: col }, g);
    el("path", { d: "M " + (p.x - 12) + " " + (p.y - 46) + " a 15 15 0 0 1 24 0", stroke: "#B9BEE0", "stroke-width": 1.4, fill: "none" }, g);
  }
  function aliasName(a){
    var p = null;
    for (var i = 0; i < S.parts.length; i++) if (S.parts[i].alias === a) p = S.parts[i];
    return p ? p.name : a;
  }
  function branchContext(i){
    var bs = (S.blocks || []).filter(function(b){ return i >= b.start && i <= b.end; });
    if (!bs.length) return null;
    var b = bs[bs.length - 1], elseIdx = null;
    for (var k = b.start; k <= i; k++) if (S.steps[k] && S.steps[k].kind === "else") elseIdx = k;
    var inElse = elseIdx !== null;
    return { type: b.type, guard: inElse ? S.steps[elseIdx].guard : b.guard, inElse: inElse };
  }

  /* ---------- 时序图（收缩窗口 + 自动滚动） ---------- */
  function layoutSeq(){
    var n = S.parts.length, W = 780, L = 56, R = 724;
    var slot = (R - L) / Math.max(n, 1), xs = {};
    S.parts.forEach(function(p, i){ xs[p.alias] = L + slot * (i + 0.5); });
    return { xs: xs, W: W, L: L, R: R, slot: slot };
  }
  function sizeSeq(){
    // 固定 780x420 视口：收缩后窗口里约显示 6 行，超出部分自动滚动
    var W = 780, H = 420;
    refs.seqSvg.setAttribute("viewBox", "0 0 " + W + " " + H);
    SEQ_BOT = H - 14;
  }
  function drawSeq(){
    var svg = refs.seqSvg; svg.innerHTML = "";
    var lay = layoutSeq(), xs = lay.xs, W = lay.W, slot = lay.slot;
    var pad = 26, now = S.i;
    var rowsVisible = Math.max(1, Math.floor((SEQ_BOT - SEQ_TOP) / ROW_H));
    S.rowsVisible = rowsVisible;
    var autoOff = Math.max(0, now - (rowsVisible - 1));
    var maxOff = Math.max(autoOff, Math.min(now, Math.max(0, S.steps.length - rowsVisible)));
    var offset;
    if (S.manual && S.off !== null && S.off !== undefined){
      offset = Math.max(0, Math.min(maxOff, Math.round(S.off)));
    } else {
      offset = autoOff;
    }
    S.lastOff = offset;
    if (refs && refs.followBtn) refs.followBtn.style.display = (S.manual && offset !== autoOff) ? "" : "none";
    S.boxes.forEach(function(b, bi){
      var mem = b.members.filter(function(a){ return xs[a] !== undefined; });
      if (!mem.length) return;
      var x1 = Math.max(4, Math.min.apply(null, mem.map(function(a){ return xs[a]; })) - slot / 2 + 4);
      var x2 = Math.min(W - 4, Math.max.apply(null, mem.map(function(a){ return xs[a]; })) + slot / 2 - 4);
      var tint = BOX_TINTS[bi % BOX_TINTS.length];
      el("rect", { x: x1, y: 10, width: x2 - x1, height: SEQ_BOT + 8, rx: 6, fill: tint[0], stroke: tint[1], "stroke-width": 1 }, svg);
      el("rect", { x: x1, y: 10, width: x2 - x1, height: 24, rx: 6, fill: tint[1], opacity: 0.55 }, svg);
      text(svg, (x1 + x2) / 2, 27, b.label || "分组", 14, "#3b4560", "middle", "700");
    });
    S.parts.forEach(function(p){
      var cx = xs[p.alias], w = Math.max(58, Math.min(slot - 8, 150));
      el("rect", { x: cx - w / 2, y: 40, width: w, height: 38, rx: 5, fill: "#fff", stroke: "#7c89a8", "stroke-width": 1.4 }, svg);
      text(svg, cx, 65, p.name, 15, "#22304a", "middle", "700");
      el("line", { x1: cx, y1: 78, x2: cx, y2: SEQ_BOT + 8, stroke: "#93a0b8", "stroke-width": 1.4, "stroke-dasharray": "6 6" }, svg);
    });
    var clipId = "seqclip";
    var defs = el("defs", {}, svg);
    var cp = el("clipPath", { id: clipId }, defs);
    el("rect", { x: 0, y: SEQ_TOP, width: W, height: SEQ_BOT - SEQ_TOP + 8 }, cp);
    var g = el("g", { "clip-path": "url(#" + clipId + ")" }, svg);
    function yOf(i){ return SEQ_TOP + (i - offset) * ROW_H + ROW_H * 0.55; }
    (S.blocks || []).forEach(function(b){
      var a = Math.max(b.start, offset), z = Math.min(b.end, now);
      if (z < a) return;
      var c = b.type === "opt" ? "#42469A" : "#A33B57";
      var y1 = yOf(a) - ROW_H * 0.5 + 4, y2 = yOf(z) + ROW_H * 0.5 - 4;
      el("rect", { x: pad, y: y1, width: W - pad * 2, height: Math.max(20, y2 - y1), rx: 3, fill: "none", stroke: c, "stroke-width": 1.4 }, g);
      el("rect", { x: pad, y: y1, width: 86, height: 15, rx: 3, fill: c, opacity: 0.14 }, g);
      text(g, pad + 6, y1 + 12, (b.type + "  " + b.guard).slice(0, 20), 12.5, c, "start", "700");
    });
    for (var i = offset; i <= now; i++){
      var st = S.steps[i]; if (!st) continue;
      var y = yOf(i), isNow = (i === now);
      var color = isNow ? "#AB3E90" : "#4b5563";
      if (st.kind === "msg"){
        var x1 = xs[st.frm] !== undefined ? xs[st.frm] : 120;
        var x2 = xs[st.to] !== undefined ? xs[st.to] : W - 120;
        if (x1 === x2){
          el("path", { d: "M " + x1 + " " + y + " h 62 v 15 h -56", fill: "none", stroke: color, "stroke-width": isNow ? 2.4 : 1.4 }, g);
          el("polygon", { points: x1 + "," + (y + 15) + " " + (x1 + 9) + "," + (y + 9) + " " + (x1 + 9) + "," + (y + 21), fill: color }, g);
        } else {
          el("line", { x1: x1, y1: y, x2: x2, y2: y, stroke: color, "stroke-width": isNow ? 2.4 : 1.4, "stroke-dasharray": st.dashed ? "7 5" : "" }, g);
          var dir = x2 > x1 ? 1 : -1;
          el("polygon", { points: x2 + "," + y + " " + (x2 - 11 * dir) + "," + (y - 5) + " " + (x2 - 11 * dir) + "," + (y + 5), fill: color }, g);
        }
        var cx0 = Math.min(x1, x2) + (x1 === x2 ? 74 : 16);
        el("circle", { cx: cx0 - 7, cy: y + 15, r: 9, fill: isNow ? "#AB3E90" : "#9aa3b2" }, g);
        text(g, cx0 - 7, y + 19, String(st.num), 10, "#fff", "middle", "700");
        var lbl = (st.text || "") + (st.code ? "（" + st.code + "）" : "");
        var est = 0;
        for (var ci = 0; ci < lbl.length; ci++) est += lbl.charCodeAt(ci) > 255 ? 14 : 7.8;
        var tx;
        if (x1 === x2){
          // 自调用：标签单行居中放在循环箭头正上方（超出画布边缘时向里收）
          tx = Math.round(x1 + 31 - est / 2);
          tx = Math.max(pad + 6, Math.min(tx, W - pad - est));
        } else {
          tx = cx0 + 7;
          if (tx + est > W - pad) tx = Math.max(Math.min(x1, x2) + 12, W - pad - est - 6);
        }
        if (isNow) el("rect", { x: tx - 4, y: y - 22, width: est + 8, height: 24, rx: 5, fill: "#F6E8F3" }, g);
        text(g, tx, y - 8, lbl, 14, color, "start", isNow ? "700" : "400");
      } else if (st.kind === "note"){
        el("rect", { x: pad + 36, y: y - 15, width: W - pad * 2 - 72, height: 30, rx: 3, fill: isNow ? "#FFF8E6" : "#FFFDF6", stroke: "#C9A227", "stroke-width": 1 }, g);
        text(g, pad + 46, y + 5, "Note  " + st.text, 13.5, "#6b5a12", "start", "400");
      }
    }
  }

  /* ---------- 2.5D 场景 ---------- */
  var SCENE_W = 900, SCENE_H = 720;
  function sizeScene(){
    var box = refs.sceneWrap.getBoundingClientRect();
    if (!box.width || !box.height) return;
    SCENE_W = 900;
    SCENE_H = Math.max(460, Math.round(900 * box.height / box.width));
    refs.sceneSvg.setAttribute("viewBox", "0 0 " + SCENE_W + " " + SCENE_H);
  }
  function drawScene(progress){
    var svg = refs.sceneSvg; svg.innerHTML = "";
    var W = SCENE_W, H = SCENE_H;
    el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFCFE" }, svg);
    var grid = el("g", {}, svg);
    var root = grid;
    var st = S.steps[S.i];
    var A6ALIAS = "A6";
    for (var pi = 0; pi < S.parts.length; pi++) if (S.parts[pi].name === "GAC-A6") A6ALIAS = S.parts[pi].alias;
    function isA6(a){ return a === A6ALIAS; }
    var SYSTEM = ["机队服务站", "高域云服务器", "维护升级终端", "局方", "维修系统", "航材备件管理系统", "空域属地管理方", "空域管理平台（UOM）", "气象服务系统", "导航服务系统"];
    var nodes = {}, RING = 2.55;
    var others = S.parts.filter(function(p){ return p.name !== "GAC-A6"; });
    var cnt = others.length;
    others.forEach(function(p, i){
      var a = Math.PI + i * (Math.PI * 2 / Math.max(cnt, 1));
      nodes[p.alias] = { x: RING * Math.cos(a), y: RING * Math.sin(a) * 0.78, z: 0, t: SYSTEM.indexOf(p.name) >= 0 ? "system" : "person" };
    });

    var fadeDefs = el("defs", {}, svg);
    var fade = el("radialGradient", { id: "ucpFloorFade", cx: "50%", cy: "52%", r: "62%" }, fadeDefs);
    el("stop", { offset: "50%", "stop-color": "#F4F7FD", "stop-opacity": "1" }, fade);
    el("stop", { offset: "100%", "stop-color": "#FFFFFF", "stop-opacity": "1" }, fade);
    svg.insertBefore(fadeDefs, grid);
    var fadeRect = el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#ucpFloorFade)" }, svg);
    svg.insertBefore(fadeRect, grid);

    Object.keys(nodes).forEach(function(a){
      var n = nodes[a];
      var sh = iso(n.x, n.y, 0.01);
      el("ellipse", { cx: sh.x, cy: sh.y + 8, rx: 34, ry: 12, fill: "#8FA0BF", opacity: 0.13 }, grid);
      isoPlatform(grid, n.x, n.y, 0.30, 0.30, 0.05);
      n.pt = iso(n.x, n.y, 0.05);
    });

    var a6base = iso(0, 0, 0.07);
    isoPlatform(grid, 0, 0, 0.34, 0.28, 0.07, { top: "#EEF1FC", left: "#D3D8F0", right: "#C2C8E9", edge: "#A6ABD6" });
    var acPt = { x: a6base.x, y: a6base.y - 150 };
    el("line", { x1: a6base.x, y1: a6base.y - 4, x2: acPt.x, y2: acPt.y + 10, stroke: "#C9CFE8", "stroke-width": 1.2, "stroke-dasharray": "4 6" }, grid);
    var gsP = iso(0.36, 0.30, 0.07), gsPt = { x: gsP.x, y: gsP.y };

    Object.keys(nodes).forEach(function(a){
      var n = nodes[a], pt = n.pt;
      var active = st && st.kind === "msg" && (st.frm === a || st.to === a);
      if (active) el("ellipse", { cx: pt.x, cy: pt.y + 6, rx: 42, ry: 16, fill: "#AB3E90", opacity: 0.10 }, grid);
      if (n.t === "system"){
        isoBox(grid, n.x, n.y, 0.06, 0.14, 0.14, 0.44, { top: "#FFFFFF", left: "#DCE6F8", right: "#C4D4F0", edge: "#93A9CC" });
        for (var k = 1; k <= 3; k++){
          var yy = pt.y - 12 - k * 9;
          el("line", { x1: pt.x - 10, y1: yy, x2: pt.x + 8, y2: yy + 4, stroke: "#A9BCDA", "stroke-width": 1.6 }, grid);
        }
        el("circle", { cx: pt.x + 11, cy: pt.y - 40, r: 2.4, fill: active ? "#AB3E90" : "#7FD3A8" }, grid);
      } else {
        isoPerson(grid, { x: pt.x, y: pt.y - 12 }, active ? "#AB3E90" : "#3D4B66");
      }
      text(root, pt.x, pt.y + 20, aliasName(a), 10.5, active ? "#AB3E90" : "#48546B", "middle", "700");
      if (active) el("circle", { cx: pt.x, cy: pt.y - 14, r: 34, fill: "none", stroke: "#AB3E90", "stroke-width": 2, opacity: 0.55 }, grid);
    });

    el("ellipse", { cx: acPt.x, cy: acPt.y + 36, rx: 40, ry: 12, fill: "#C9D3EA", opacity: 0.3 }, grid);
    isoAircraft(grid, acPt, "#42469A");
    text(root, acPt.x, acPt.y - 30, "AirCab", 11, "#42469A", "middle", "700");
    isoAntenna(grid, gsPt, "#42469A");
    text(root, gsPt.x + 2, gsPt.y + 16, "遥控站", 10.5, "#42469A", "middle", "700");
    el("line", { x1: acPt.x, y1: acPt.y + 12, x2: gsPt.x, y2: gsPt.y - 30, stroke: "#AAB4D4", "stroke-width": 2, "stroke-dasharray": "3 6" }, grid);
    text(root, (acPt.x + gsPt.x) / 2 + 18, (acPt.y + gsPt.y) / 2 - 20, "专网链路", 10, "#77839B", "start", "400");

    if (st && st.kind === "msg"){
      var s = isA6(st.frm) ? gsPt : (nodes[st.frm] ? nodes[st.frm].pt : null);
      var t2 = isA6(st.to) ? gsPt : (nodes[st.to] ? nodes[st.to].pt : null);
      if (s && t2 && st.frm !== st.to){
        var CC = { x: a6base.x, y: a6base.y - 30 };
        var midx = (s.x + t2.x) / 2 - CC.x, midy = (s.y + t2.y) / 2 - CC.y;
        var len = Math.max(1, Math.sqrt(midx * midx + midy * midy));
        var bulge = 1.55;
        var mx = CC.x + midx * bulge, my = CC.y + midy * bulge;
        el("path", {
          d: "M " + s.x + " " + (s.y - 18) + " Q " + mx + " " + my + " " + t2.x + " " + (t2.y - 18),
          fill: "none", stroke: st.dashed ? "#9AA3C7" : "#42469A",
          "stroke-width": st.dashed ? 2 : 2.6, "stroke-dasharray": st.dashed ? "10 7" : "none", "stroke-linecap": "round"
        }, grid);
        var tt = Math.max(0, Math.min(1, progress));
        var x = (1 - tt) * (1 - tt) * s.x + 2 * (1 - tt) * tt * mx + tt * tt * t2.x;
        var y = (1 - tt) * (1 - tt) * (s.y - 18) + 2 * (1 - tt) * tt * my + tt * tt * (t2.y - 18);
        el("circle", { cx: x, cy: y, r: 10, fill: "#AB3E90" }, grid);
        el("circle", { cx: x, cy: y, r: 17, fill: "none", stroke: "#AB3E90", "stroke-width": 2, opacity: 0.28 }, grid);
        text(root, x, y + 3.5, "✉", 10, "#fff", "middle", "700");
      }
    }

    if (st && st.kind === "msg" && st.frm === st.to){
      var host = isA6(st.frm) ? acPt : (nodes[st.frm] ? nodes[st.frm].pt : null);
      if (host){
        var txt = (st.text || "").slice(0, 14);
        var col = actColor(txt);
        var bw = Math.max(86, txt.length * 12 + 22), bh = 27;
        var bx = Math.min(W - 14 - bw, Math.max(14, host.x - bw / 2));
        var by = host.y - (isA6(st.frm) ? 96 : 62);
        el("line", { x1: host.x, y1: host.y - 26, x2: host.x, y2: by + bh, stroke: col, "stroke-width": 1.2, "stroke-dasharray": "3 3", opacity: 0.55 }, root);
        el("rect", { x: bx, y: by, width: bw, height: bh, rx: 13, fill: "#fff", stroke: col, "stroke-width": 1.8 }, root);
        el("circle", { cx: bx + 12, cy: by + bh / 2, r: 4.5, fill: col }, root);
        text(root, bx + 22, by + 18, txt, 12, col, "start", "700");
      }
    }

    var bc = branchContext(S.i);
    if (bc){
      var bcol = bc.type === "loop" ? "#2E7D32" : bc.type === "opt" ? "#5B63B8" : (bc.inElse ? "#42469A" : "#A33B57");
      el("rect", { x: 10, y: 34, width: W - 20, height: H - 96, rx: 12, fill: bcol, opacity: 0.035 }, svg);
      el("rect", { x: 10, y: 34, width: W - 20, height: H - 96, rx: 12, fill: "none", stroke: bcol, "stroke-width": bc.type === "opt" ? 1.6 : 2.2, "stroke-dasharray": bc.type === "opt" ? "6 8" : "9 7" }, svg);
      var label = (bc.inElse ? "else  " : "") + bc.type + "  " + bc.guard;
      var lw = Math.min(W - 70, label.length * 12.5 + 24);
      el("rect", { x: 22, y: 22, width: lw, height: 26, rx: 13, fill: "#fff", stroke: bcol, "stroke-width": 1.6 }, svg);
      el("circle", { cx: 36, cy: 35, r: 5, fill: bcol }, svg);
      text(svg, 48, 40, label.slice(0, 26), 12, bcol, "start", "700");
    }

    var pts = Object.keys(nodes).map(function(a){ return nodes[a].pt; }).concat([acPt, gsPt, a6base]);
    if (pts.length){
      var xs2 = pts.map(function(q){ return q.x; }), ys2 = pts.map(function(q){ return q.y; });
      var minX = Math.min.apply(null, xs2) - 46, maxX = Math.max.apply(null, xs2) + 46;
      var minY = Math.min.apply(null, ys2) - 56, maxY = Math.max.apply(null, ys2) + 46;
      var bw2 = Math.max(1, maxX - minX), bh2 = Math.max(1, maxY - minY);
      var k = Math.min(3.2, (W * 0.95) / bw2, (H * 0.92) / bh2);
      var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      var dx = W / 2 - cx * k, dy = H * 0.54 - cy * k;
      root.setAttribute("transform", "translate(" + dx.toFixed(1) + "," + dy.toFixed(1) + ") scale(" + k.toFixed(3) + ")");
    }
  }

  /* ---------- 底部步骤条 ---------- */
  function updateFooter(){
    var st = S.steps[S.i];
    var tag = refs.footerTag, detail = refs.footerDetail, prog = refs.footerProg, bar = refs.footerBar;
    if (!tag) return;
    if (!st){ tag.textContent = ""; detail.textContent = ""; prog.textContent = ""; return; }
    if (st.kind === "msg" && st.code){
      var type = st.code.split("-")[0];
      tag.textContent = type + " " + st.code;
      tag.className = "tag " + type;
      detail.textContent = st.text || "";
      bar.style.background = type === "ACT" ? "#1e6e3c" : "#1450a0";
    } else if (st.kind === "msg"){
      tag.textContent = "消息"; tag.className = "tag"; detail.textContent = st.text || ""; bar.style.background = "#8a919c";
    } else if (st.kind === "note"){
      tag.textContent = "说明"; tag.className = "tag"; detail.textContent = st.text || ""; bar.style.background = "#8a919c";
    } else {
      tag.textContent = "分镜"; tag.className = "tag";
      detail.textContent = st.kind === "blockend" ? ("结束 " + st.type) : ((st.type || "") + " " + (st.guard || "")).trim();
      bar.style.background = "#8a919c";
    }
    prog.textContent = "步骤 " + (S.i + 1) + " / " + S.steps.length;
  }

  /* ---------- 播放控制 ---------- */
  var started = false;
  function followNow(){
    S.manual = false; S.off = null;
    drawSeq();
  }
  function bindSeqScroll(){
    var wrap = refs.seqWrap;
    if (!wrap) return;
    wrap.addEventListener("wheel", function(e){
      e.preventDefault();
      var delta = e.deltaY > 0 ? 1 : -1;
      var cur = S.lastOff || 0;
      S.off = cur + delta;
      S.manual = true;
      drawSeq();
    }, { passive: false });
    var drag = null;
    wrap.addEventListener("mousedown", function(e){
      if (e.button !== 0) return;
      drag = { y: e.clientY, off: S.lastOff || 0 };
      wrap.style.cursor = "grabbing";
    });
    window.addEventListener("mousemove", function(e){
      if (!drag) return;
      var rows = (drag.y - e.clientY) / ROW_H;
      S.off = drag.off + Math.round(rows);
      S.manual = true;
      drawSeq();
    });
    window.addEventListener("mouseup", function(){
      if (!drag) return;
      drag = null;
      wrap.style.cursor = "";
    });
  }
  function setPlayLabel(txt){ if (refs && refs.playBtn) refs.playBtn.textContent = txt; }
  function showEndBtn(on){ if (refs && refs.endBtn) refs.endBtn.style.display = on ? "" : "none"; }
  function reflectPlayState(){
    if (S.playing) setPlayLabel("❚❚ 暂停播放");
    else if (S.i >= S.steps.length - 1 && S.steps.length) setPlayLabel("▶ 重新播放");
    else if (S.i > 0) setPlayLabel("▶ 继续播放");
    else setPlayLabel("▶ 开始播放");
  }
  function endPlay(){
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    if (refs && refs.onEnd) refs.onEnd(S.i, S.speed);
    if (refs && refs.onClose) refs.onClose();
  }
  function tick(ts){
    if (!S.playing) return;
    if (!stepStart) stepStart = ts;
    var dur = STEP_MS / S.speed;
    var p = Math.min(1, (ts - stepStart) / dur);
    S.curP = p;
    drawScene(p);
    if (p >= 1){
      if (S.i >= S.steps.length - 1){ pause(); return; }
      S.i++; stepStart = 0; S.curP = 0; refresh();
    }
    raf = requestAnimationFrame(tick);
  }
  function play(){
    started = true;
    S.manual = false; S.off = null;
    if (S.i >= S.steps.length - 1) S.i = -1;
    S.playing = true; stepStart = 0; S.curP = 0;
    setPlayLabel("❚❚ 暂停播放");
    showEndBtn(true);
    raf = requestAnimationFrame(tick);
  }
  function pause(){
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    reflectPlayState();
    drawScene(1);
  }
  function refresh(){
    if (!S.manual) S.off = null;
    sizeSeq();
    sizeScene();
    drawSeq();
    drawScene(S.playing ? 0 : 1);
    updateFooter();
    if (refs.seek){ refs.seek.max = String(Math.max(1, S.steps.length)); refs.seek.value = String(S.i + 1); }
    if (refs.stepLabel) refs.stepLabel.textContent = (S.i + 1) + " / " + S.steps.length;
  }
  function gotoStep(i){
    if (!S.steps.length) return;
    S.manual = false; S.off = null;
    S.i = Math.max(0, Math.min(S.steps.length - 1, i));
    refresh();
    if (!S.playing) reflectPlayState();
  }

  function esc(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" })[c]; }); }

  /* ---------- 挂载 ---------- */
  function mount(box, mermaid, opts){
    opts = opts || {};
    var onClose = opts.onClose || null;
    if (window.__ucPlayStop) { try { window.__ucPlayStop(); } catch (e) {} }
    var parsed = (window.SeqView && window.SeqView.parse) ? window.SeqView.parse(mermaid || "") : { parts: [], steps: [], boxes: [], blocks: [] };
    S.parts = parsed.parts || []; S.steps = parsed.steps || []; S.boxes = parsed.boxes || []; S.blocks = parsed.blocks || [];
    S.i = 0; S.playing = false; S.speed = (opts && opts.speed) || 1; S.off = null; S.manual = false; S.curP = 0;
    box.innerHTML =
      '<div class="ucp">'
      + '<div class="ucp-seq" id="ucpSeqWrap"><svg id="ucpSeq" viewBox="0 0 780 420" preserveAspectRatio="xMidYMid meet"></svg><button class="ucp-follow" id="ucpFollow" style="display:none">⤓ 回到当前步骤</button></div>'
      + '<div class="ucp-ctrl">'
      + '<button id="ucpRestart" title="重播">↺</button>'
      + '<button id="ucpPrev" title="上一步">◀</button>'
      + '<button id="ucpPlay" class="primary">▶ 开始播放</button>'
      + '<button id="ucpNext" title="下一步">▶</button>'
      + '<select id="ucpSpeed" title="播放倍速"><option value="0.5">0.5X</option><option value="1">1X</option><option value="2">2X</option><option value="4">4X</option><option value="8">8X</option><option value="16">16X</option></select>'
      + '<input id="ucpSeek" type="range" min="1" max="1" value="1" step="1" />'
      + '<span id="ucpStepLabel">1 / 1</span>'
      + '<button id="ucpFull" title="切换分屏/动画全屏">⛶ 动画全屏</button>'
      + '<button id="ucpEnd" title="结束播放" style="display:none">✕ 结束播放</button>'
      + '</div>'
      + '<div class="ucp-scene" id="ucpSceneWrap"><svg id="ucpScene" viewBox="0 0 900 460" preserveAspectRatio="xMidYMid meet"></svg></div>'
      + '<div class="ucp-foot"><div class="bar" id="ucpBar"></div><div class="tag" id="ucpTag"></div><div class="detail" id="ucpDetail"></div><div class="prog" id="ucpProg"></div></div>'
      + '</div>';
    refs = {
      box: box,
      seqWrap: document.getElementById("ucpSeqWrap"), seqSvg: document.getElementById("ucpSeq"),
      sceneWrap: document.getElementById("ucpSceneWrap"), sceneSvg: document.getElementById("ucpScene"),
      playBtn: document.getElementById("ucpPlay"), seek: document.getElementById("ucpSeek"),
      stepLabel: document.getElementById("ucpStepLabel"),
      footerTag: document.getElementById("ucpTag"), footerDetail: document.getElementById("ucpDetail"),
      footerProg: document.getElementById("ucpProg"), footerBar: document.getElementById("ucpBar"),
      endBtn: document.getElementById("ucpEnd"), fullBtn: document.getElementById("ucpFull"),
      followBtn: document.getElementById("ucpFollow"),
      speedSel: document.getElementById("ucpSpeed"),
      root: box.querySelector(".ucp"), onEnd: opts.onEnd || null, onClose: onClose
    };
    document.getElementById("ucpPlay").onclick = function(){ if (S.playing) pause(); else play(); };
    document.getElementById("ucpRestart").onclick = function(){ pause(); S.manual = false; S.off = null; S.i = 0; refresh(); play(); };
    document.getElementById("ucpPrev").onclick = function(){ pause(); gotoStep(S.i - 1); };
    document.getElementById("ucpNext").onclick = function(){ pause(); gotoStep(S.i + 1); };
    document.getElementById("ucpSeek").oninput = function(e){ pause(); gotoStep(parseInt(e.target.value, 10) - 1); };
    document.getElementById("ucpSpeed").onchange = function(e){
      var sp = parseFloat(e.target.value) || 1;
      S.speed = sp;
      if (S.playing){
        // 平滑衔接：保持当前步骤已完成的进度比例
        stepStart = performance.now() - (S.curP || 0) * (STEP_MS / sp);
      }
    };
    document.getElementById("ucpEnd").onclick = endPlay;
    var followBtn = document.getElementById("ucpFollow");
    if (followBtn) followBtn.onclick = followNow;
    bindSeqScroll();
    document.getElementById("ucpFull").onclick = function(){
      if (!refs.root) return;
      var on = refs.root.classList.toggle("anim-only");
      refs.fullBtn.textContent = on ? "⛶ 退出全屏" : "⛶ 动画全屏";
      setTimeout(function(){ sizeScene(); drawScene(S.playing ? 0 : 1); }, 30);
    };

    if (refs.speedSel) refs.speedSel.value = String(S.speed);
    if (typeof opts.resumeAt === "number" && opts.resumeAt >= 0 && opts.resumeAt < S.steps.length){
      S.i = opts.resumeAt;
      started = true;
      showEndBtn(true);
    }
    refresh();
    if (S.steps.length) play();
    return { stop: stop };
  }
  function stop(){
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }
  window.__ucPlayStop = stop;

  window.UcPlay = { mount: mount, stop: stop };
})();
