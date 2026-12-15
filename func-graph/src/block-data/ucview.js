/* ---------- A04 场景用例：UC 总览 + 分域用例图（数据来自表字段） ---------- */
(function(){
  var NS = "http://www.w3.org/2000/svg";
  function esc(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" })[c]; }); }
  function el(tag, attrs, parent){
    var e = document.createElementNS(NS, tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(p, x, y, s, size, fill, anchor, weight){
    var t = el("text", { x: x, y: y, fill: fill || "#1f2328", "font-size": size || 12,
      "text-anchor": anchor || "middle", "font-weight": weight || "400" }, p);
    t.textContent = s; return t;
  }
  function findField(name){
    var fs = (typeof api !== "undefined" ? api.fields : []) || [];
    for (var i = 0; i < fs.length; i++) if (fs[i].name === name) return fs[i];
    for (var j = 0; j < fs.length; j++) if (fs[j].name && fs[j].name.indexOf(name) >= 0) return fs[j];
    return null;
  }
  function plain(rec, f){
    if (!f) return "";
    var v = rec.fields ? rec.fields[f.id] : "";
    if (typeof v === "string") return v;
    if (Array.isArray(v)) return v.map(function(x){ return (x && (x.text || x.name)) || ""; }).join("");
    if (v && typeof v === "object") return v.text || v.name || "";
    return v == null ? "" : String(v);
  }
  function linkText(rec, f){
    var v = rec.fields ? rec.fields[f.id] : null;
    if (!v) return [];
    var out = [];
    (Array.isArray(v) ? v : [v]).forEach(function(x){
      if (x && Array.isArray(x.text_arr)) out.push.apply(out, x.text_arr);
      else if (x && x.text) out.push(x.text);
    });
    return out.filter(Boolean);
  }

  /* 从时序图源码里解析：主执行者、相关方、对外转出的 UC */
  function parseSrc(src){
    var main = "", related = [], ext = [];
    if (!src) return { main: main, related: related, ext: ext };
    var lines = src.split("\n");
    var curBox = "";
    lines.forEach(function(raw){
      var s = raw.trim();
      var bm = s.match(/^box\b(.*)$/);
      if (bm){ curBox = bm[1].replace(/rgb\([^)]*\)/g, "").trim(); return; }
      if (/^(actor|participant)\s+\w+\s+as\s+/.test(s)){
        var name = s.replace(/^(actor|participant)\s+\w+\s+as\s+/, "").trim();
        if (/主执行者/.test(curBox)) main = name;
        else if (/相关方/.test(curBox)) related.push(name);
        return;
      }
      if (s === "end"){ curBox = ""; return; }
      var m = s.match(/转\s*(UC-\d{2})/g);
      if (m) m.forEach(function(x){ var c = x.replace(/转\s*/, ""); if (ext.indexOf(c) < 0) ext.push(c); });
    });
    related = related.filter(function(x, i, a){ return a.indexOf(x) === i; });
    return { main: main, related: related, ext: ext };
  }

  function loadUCs(){
    var fNo = findField("场景用例编号"), fName = findField("场景用例名称"),
        fDom = findField("产品特性域"), fSrc = findField("时序图源码"),
        fBrief = findField("场景用例概述");
    return (api.records || []).map(function(r){
      var p = parseSrc(plain(r, fSrc));
      return {
        id: r.recordId,
        no: plain(r, fNo).trim(),
        name: plain(r, fName).trim(),
        brief: plain(r, fBrief).trim(),
        domain: linkText(r, fDom).join("") || "未分域",
        main: p.main || "未标明",
        related: p.related,
        ext: p.ext
      };
    }).filter(function(x){ return x.no; }).sort(function(a, b){ return a.no < b.no ? -1 : 1; });
  }

  window.canRenderUC = function(){
    return !!(findField("场景用例编号") && findField("时序图源码"));
  };

  window.renderUCView = function(){
    var ucs = loadUCs();
    var domains = [];
    ucs.forEach(function(u){ if (domains.indexOf(u.domain) < 0) domains.push(u.domain); });
    domains.sort();
    var sel = { domain: domains[0] || "", uc: null, overview: true };

    var side = document.getElementById("side"), stage = document.getElementById("stage");
    document.getElementById("graph").style.display = "none";
    document.getElementById("hint").style.display = "none";
    side.style.width = "330px"; side.style.flex = "0 0 330px";
    side.innerHTML = '';
    stage.innerHTML = '<div class="uc-stage" id="ucStage"></div>';

    var head = document.createElement("div");
    head.className = "tree-head";
    head.innerHTML = '<div class="tree-title">场景用例 · UC 图</div>'
      + '<div class="uc-sum">共 ' + ucs.length + ' 个 UC ｜ ' + domains.length + ' 个产品特性域</div>'
      + '<input id="ucSearch" class="tree-search" placeholder="搜索 UC 编号或名称…" />'
      + '<div class="uc-domains" id="ucDomains"></div>';
    side.appendChild(head);
    var body = document.createElement("div");
    body.className = "uc-list";
    side.appendChild(body);

    function renderDomains(){
      document.getElementById("ucDomains").innerHTML =
        '<span class="dom-chip" data-dom="__all__">全部 UC</span>'
        + domains.map(function(d){
            return '<span class="dom-chip' + (sel.domain === d && !sel.overview ? " on" : "") + '" data-dom="' + esc(d) + '">' + esc(d) + '</span>';
          }).join("");
      document.querySelectorAll(".dom-chip").forEach(function(el){
        el.onclick = function(){
          var d = el.getAttribute("data-dom");
          if (d === "__all__"){ sel.overview = true; }
          else { sel.overview = false; sel.domain = d; }
          renderList(document.getElementById("ucSearch").value);
          renderMain();
          renderDomains();
        };
      });
    }

    function renderList(kw){
      var k = (kw || "").trim().toLowerCase();
      var items = ucs.filter(function(u){
        if (!sel.overview && u.domain !== sel.domain) return false;
        return !k || (u.no + " " + u.name).toLowerCase().indexOf(k) >= 0;
      });
      body.innerHTML = items.map(function(u){
        return '<div class="uc-item" data-id="' + u.id + '"><div class="uc-item-l"><span class="uc-code">' + esc(u.no) + '</span>'
          + '<span class="uc-item-n">' + esc(u.name) + '</span></div>'
          + '<div class="uc-item-m">' + esc(u.main) + (u.ext.length ? ' ｜ 转 ' + esc(u.ext.join(" ")) : "") + '</div></div>';
      }).join("") || '<div class="tree-empty">没有匹配的 UC</div>';
      body.querySelectorAll(".uc-item").forEach(function(el){
        el.onclick = function(){
          var id = el.getAttribute("data-id");
          var u = ucs.filter(function(x){ return x.id === id; })[0];
          if (!u) return;
          sel.uc = u; sel.domain = u.domain; sel.overview = false;
          body.querySelectorAll(".uc-item").forEach(function(x){ x.classList.toggle("on", x.getAttribute("data-id") === id); });
          renderDomains();
          renderMain();
        };
      });
      if (sel.uc) body.querySelectorAll(".uc-item").forEach(function(x){ x.classList.toggle("on", x.getAttribute("data-id") === sel.uc.id); });
    }

    function renderMain(){
      var st = document.getElementById("ucStage");
      if (sel.overview){ st.innerHTML = overviewHtml(); return; }
      st.innerHTML = '<div class="uc-stage-head"><span class="uc-code">' + esc(sel.domain) + '</span> 用例图</div><div id="ucSvg"></div>'
        + '<div id="ucRel"></div>';
      drawDomain(sel.domain);
      if (sel.uc) drawUCInfo(sel.uc);
    }

    function overviewHtml(){
      var html = '<div class="uc-stage-head">UC 总览 · 6 个产品特性域</div><div class="ov-grid">';
      domains.forEach(function(d){
        var list = ucs.filter(function(u){ return u.domain === d; });
        var mains = [];
        list.forEach(function(u){ if (mains.indexOf(u.main) < 0) mains.push(u.main); });
        html += '<div class="ov-card"><div class="ov-h">' + esc(d) + '</div>'
          + '<div class="ov-m">主执行者：' + esc(mains.join("、")) + '</div>'
          + '<ul class="ov-ucs">' + list.map(function(u){
              return '<li data-uc="' + u.id + '"><span class="uc-code">' + esc(u.no) + '</span> ' + esc(u.name) + '</li>';
            }).join("") + '</ul></div>';
      });
      html += '</div>';
      setTimeout(function(){
        document.querySelectorAll(".ov-ucs li").forEach(function(el){
          el.onclick = function(){
            var u = ucs.filter(function(x){ return x.id === el.getAttribute("data-uc"); })[0];
            if (!u) return;
            sel.uc = u; sel.domain = u.domain; sel.overview = false;
            renderDomains(); renderList(document.getElementById("ucSearch").value); renderMain();
          };
        });
      }, 0);
      return html;
    }

    /* 分域用例图：主执行者 → UC（节点内标相关方），同域 extend 虚线，跨域列下方 */
    function drawDomain(domain){
      var list = ucs.filter(function(u){ return u.domain === domain; });
      var byNo = {};
      ucs.forEach(function(u){ byNo[u.no] = u; });
      var mains = [];
      list.forEach(function(u){ if (mains.indexOf(u.main) < 0) mains.push(u.main); });
      var W = 980;
      var rowH = 84, top = 70;
      var H = top + Math.max(list.length, mains.length) * rowH + 60;
      var svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", style: "display:block;max-width:" + W + "px" }, document.getElementById("ucSvg"));

      var actorX = 90, ucX = 600;
      var actorY = {};
      mains.forEach(function(m, i){ actorY[m] = top + i * rowH + 20; });
      var ucY = {};
      list.forEach(function(u, i){ ucY[u.no] = top + i * rowH; });

      // extend 连线（同域）
      list.forEach(function(u){
        u.ext.forEach(function(target){
          var t = byNo[target];
          if (!t || t.domain !== domain) return;
          var x1 = ucX + 150, y1 = ucY[u.no] + 22, x2 = ucX + 150, y2 = ucY[t.no] + 22;
          var mx = ucX + 210;
          var d = "M " + x1 + " " + y1 + " C " + mx + " " + y1 + ", " + mx + " " + y2 + ", " + (ucX + 190) + " " + y2;
          el("path", { d: d, fill: "none", stroke: "#A33B57", "stroke-width": 1.3, "stroke-dasharray": "5 4", "marker-end": "url(#arrow)" }, svg);
          txt(svg, ucX + 218, (y1 + y2) / 2, "«extend»", 10.5, "#A33B57", "start", "600");
        });
      });
      var defs = el("defs", {}, svg);
      var mk = el("marker", { id: "arrow", markerWidth: 8, markerHeight: 8, refX: 7, refY: 4, orient: "auto" }, defs);
      el("path", { d: "M0,0 L8,4 L0,8 Z", fill: "#A33B57" }, mk);

      // 主执行者
      mains.forEach(function(m){
        var y = actorY[m];
        el("circle", { cx: actorX, cy: y - 20, r: 8, fill: "#fff", stroke: "#42469A", "stroke-width": 1.6 }, svg);
        el("line", { x1: actorX, y1: y - 12, x2: actorX, y2: y + 8, stroke: "#42469A", "stroke-width": 1.6 }, svg);
        el("line", { x1: actorX - 10, y1: y - 4, x2: actorX + 10, y2: y - 4, stroke: "#42469A", "stroke-width": 1.6 }, svg);
        el("line", { x1: actorX - 8, y1: y + 18, x2: actorX, y2: y + 8, stroke: "#42469A", "stroke-width": 1.6 }, svg);
        el("line", { x1: actorX + 8, y1: y + 18, x2: actorX, y2: y + 8, stroke: "#42469A", "stroke-width": 1.6 }, svg);
        txt(svg, actorX, y + 36, m, 12.5, "#2a2f6b", "middle", "700");
      });

      // 连线：主执行者 → UC
      list.forEach(function(u){
        var y1 = actorY[u.main] + 4, y2 = ucY[u.no] + 22;
        el("line", { x1: actorX + 12, y1: y1, x2: ucX - 156, y2: y2, stroke: "#9AA7C7", "stroke-width": 1.2 }, svg);
      });

      // UC 节点（椭圆）与相关方
      list.forEach(function(u){
        var y = ucY[u.no];
        el("ellipse", { cx: ucX, cy: y + 22, rx: 158, ry: 27, fill: "#F6F7FE", stroke: "#42469A", "stroke-width": 1.4 }, svg);
        txt(svg, ucX, y + 15, u.no + " " + u.name, 12, "#22304a", "middle", "700");
        if (u.related.length) txt(svg, ucX, y + 32, "相关方：" + u.related.join("、").slice(0, 30), 10, "#7a8396", "middle", "400");
        txt(svg, ucX - 168, y + 26, "«include»", 0, "none", "start", "400");
      });

      // 跨域 extend 列表
      var cross = [];
      list.forEach(function(u){ u.ext.forEach(function(t){ var x = byNo[t]; if (x && x.domain !== domain) cross.push(u.no + " → " + t + "（" + x.domain + "）"); }); });
      var rel = document.getElementById("ucRel");
      if (rel){
        rel.innerHTML = (cross.length ? '<div class="cross-ext"><b>跨域 extend</b>：' + esc(cross.join("；")) + '</div>' : '')
          + '<div class="uc-legend"><span class="lg"><i class="lg-act"></i>主执行者</span><span class="lg"><i class="lg-uc"></i>UC</span><span class="lg"><i class="lg-ext"></i>同域 extend</span></div>';
      }
    }

    function drawUCInfo(u){
      var rel = document.getElementById("ucRel");
      if (!rel) return;
      var html = '<div class="uc-detail"><div class="ud-h"><span class="uc-code">' + esc(u.no) + '</span> ' + esc(u.name) + '</div>'
        + '<div class="ud-row"><b>主执行者</b>：' + esc(u.main) + '</div>'
        + '<div class="ud-row"><b>相关方</b>：' + (u.related.length ? esc(u.related.join("、")) : "无") + '</div>'
        + (u.ext.length ? '<div class="ud-row"><b>转出</b>：' + esc(u.ext.join("、")) + '</div>' : '')
        + (u.brief ? '<div class="ud-row"><b>正常结果</b>：' + esc(u.brief) + '</div>' : '')
        + '<button class="uc-open" data-id="' + u.id + '">打开记录视图</button>'
        + '</div>';
      rel.innerHTML = html + rel.innerHTML;
      var btn = rel.querySelector(".uc-open");
      if (btn) btn.onclick = function(){
        try {
          var sdk = api.sdk || window.BlockBitable;
          var ui = sdk && sdk.bitable && sdk.bitable.ui;
          if (ui && ui.showRecordDetailDialog){
            Promise.resolve(ui.showRecordDetailDialog({ tableId: "tbl2gY1r6Cr736X2", recordId: btn.getAttribute("data-id") })).catch(function(){});
          }
        } catch (e){}
      };
    }

    renderDomains();
    renderList("");
    renderMain();
    if (typeof strip === "function") strip("v" + VER + " · A04 场景用例 ｜ UC " + ucs.length + " ｜ 产品特性域 " + domains.length + " ｜ 用例图（数据取自表）");
  };
})();
