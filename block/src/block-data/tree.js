/* ---------- 功能树视图（A09 / A10）：完全由表字段驱动 ---------- */
(function(){
  var F = {};          // 字段对象缓存
  var nodes = {}, list = [], roots = [], orphans = [];
  var tableTitle = "", tableId = "";
  var gapPage = false;

  function findField(name){
    var fs = (typeof api !== "undefined" ? api.fields : []) || [];
    for (var i = 0; i < fs.length; i++) if (fs[i].name === name) return fs[i];
    for (var j = 0; j < fs.length; j++) if (fs[j].name && fs[j].name.indexOf(name) >= 0) return fs[j];
    return null;
  }
  function cell(rec, f){
    if (!f) return [];
    var v = rec.fields ? rec.fields[f.id] : null;
    if (!v) return [];
    return Array.isArray(v) ? v : [v];
  }
  function linkIds(rec, f){
    var out = [];
    cell(rec, f).forEach(function(x){
      if (x && Array.isArray(x.record_ids)) out.push.apply(out, x.record_ids);
      else if (x && x.recordId) out.push(x.recordId);
    });
    return out;
  }
  function linkText(rec, f){
    var out = [];
    cell(rec, f).forEach(function(x){
      if (x && Array.isArray(x.text_arr)) out.push.apply(out, x.text_arr);
      else if (x && x.text) out.push(x.text);
    });
    return out.filter(Boolean);
  }
  function plain(rec, f){
    if (!f) return "";
    var v = rec.fields ? rec.fields[f.id] : "";
    if (typeof v === "string") return v;
    if (Array.isArray(v)) return v.map(function(x){ return (x && (x.text || x.name)) || ""; }).join("");
    if (v && typeof v === "object") return v.text || v.name || "";
    return v == null ? "" : String(v);
  }

  function esc(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" })[c]; }); }

  /* 字段存在性：树只显示表里有的东西 */
  function fieldReport(){
    var need = [
      ["功能编号","编号"], ["功能名称","名称"], ["层级","层级"],
      ["所属一级功能","上级"], ["功能定义","定义"],
      ["承载行为","承载行为"], ["依赖行为","依赖行为"],
      ["发出接口信息","发出接口"], ["接收接口信息","接收接口"],
      ["是否调整","调整标记"], ["产品特性域","产品特性域"],
      ["功能性能要求","性能要求"], ["实现约束","实现约束"]
    ];
    return need.map(function(p){ return { f: findField(p[0]), label: p[1] }; });
  }

  function build(){
    F = {
      code: findField("功能编号"), name: findField("功能名称"), level: findField("层级"),
      parent: findField("所属一级功能"), def: findField("功能定义"),
      beh: findField("承载行为"), dep: findField("依赖行为"),
      ifOut: findField("发出接口信息"), ifIn: findField("接收接口信息"),
      adjust: findField("是否调整"), domain: findField("产品特性域"),
      req: findField("功能性能要求"), con: findField("实现约束")
    };
    nodes = {}; list = []; roots = []; orphans = [];
    (typeof api !== "undefined" ? api.records : []).forEach(function(r){
      var code = plain(r, F.code).trim();
      if (!code) return;
      var n = {
        id: r.recordId, rec: r, code: code,
        name: plain(r, F.name).trim() || code,
        level: plain(r, F.level).trim(),
        def: plain(r, F.def).trim(),
        parentIds: linkIds(r, F.parent),
        behIds: linkIds(r, F.beh), behText: linkText(r, F.beh),
        depIds: linkIds(r, F.dep), depText: linkText(r, F.dep),
        ifOut: linkText(r, F.ifOut), ifIn: linkText(r, F.ifIn),
        adjust: plain(r, F.adjust).trim(),
        domain: plain(r, F.domain).trim(),
        req: plain(r, F.req).trim(), con: plain(r, F.con).trim(),
        children: []
      };
      nodes[r.recordId] = n; list.push(n);
    });

    // 父级只认「所属一级功能」链接，不按编号猜
    list.forEach(function(n){
      var pid = n.parentIds.length ? n.parentIds[0] : null;
      if (pid && nodes[pid]) { nodes[pid].children.push(n); n.parent = nodes[pid]; }
    });
    list.forEach(function(n){
      if (!n.parent) {
        if (n.level === "二级功能") orphans.push(n); else roots.push(n);
      }
    });
    roots.sort(byCode); orphans.sort(byCode);
    list.forEach(function(n){ n.children.sort(byCode); });

    // 缺口判定
    list.forEach(function(n){
      var g = [];
      if (n.level === "二级功能" && !n.parent) g.push("未填所属一级功能");
      if (n.level === "二级功能" && n.behIds.length === 0) g.push("无承载行为");
      if (n.level === "一级功能" && n.children.length === 0) g.push("无二级功能");
      if (!n.def) g.push("无功能定义");
      if (F.ifOut || F.ifIn) {
        if (n.level === "二级功能" && n.ifOut.length + n.ifIn.length === 0) g.push("无接口");
      }
      n.gaps = g;
    });
  }
  function byCode(a, b){ return a.code < b.code ? -1 : 1; }

  window.canRenderTree = function(){
    return !!(findField("功能编号") && findField("功能名称") && findField("层级"));
  };

  window.renderFunctionTree = function(){
    build();
    tableId = (typeof api !== "undefined" && api.table && api.table.id) || "";
    tableTitle = tableId === "tblNaKV2cfJJb1Th" ? "A10 功能清单（2.0 草稿）"
               : tableId === "tblUaxymLRvJMt7F" ? "A09 功能清单"
               : (typeof api !== "undefined" && api.tableName) || "功能清单";

    var side = document.getElementById("side");
    var stage = document.getElementById("stage");
    document.getElementById("graph").style.display = "none";
    document.getElementById("hint").style.display = "none";
    side.style.width = "48%"; side.style.flex = "0 0 48%";
    side.innerHTML = "";
    stage.innerHTML = '<div class="detail" id="detail"><div class="detail-empty">点击左侧功能查看明细</div></div>';

    var gapCount = list.filter(function(n){ return n.gaps.length; }).length;
    var noBeh = list.filter(function(n){ return n.level === "二级功能" && n.behIds.length === 0; }).length;
    var noChild = list.filter(function(n){ return n.level === "一级功能" && n.children.length === 0; }).length;
    var present = fieldReport().filter(function(x){ return x.f; }).length;
    var all = fieldReport().length;

    var head = document.createElement("div");
    head.className = "tree-head";
    head.innerHTML =
      '<div class="tree-title">' + esc(tableTitle) + ' · 功能树</div>'
      + '<div class="tree-sub">一级 ' + roots.length + ' ｜ 二级 ' + (list.length - roots.length)
      + ' ｜ 未归组 ' + orphans.length + ' ｜ 无承载行为 ' + noBeh + ' ｜ 无二级 ' + noChild
      + ' ｜ 表字段 ' + present + '/' + all + '</div>'
      + '<input id="treeSearch" class="tree-search" placeholder="搜索功能编号或名称…" />'
      + '<div class="tree-tools">'
      + '<button id="expandAll">全部展开</button><button id="collapseAll">全部折叠</button>'
      + '<button id="onlyGap">只看缺口 ' + gapCount + '</button>'
      + '<button id="gapList">缺口清单</button></div>';
    side.appendChild(head);

    var body = document.createElement("div");
    body.className = "tree-body";
    side.appendChild(body);

    function nodeHtml(n, depth){
      var badges = [];
      if (n.level === "二级功能" || n.behIds.length) badges.push('<span class="bd' + (n.behIds.length ? "" : " bad") + '">行为 ' + n.behIds.length + '</span>');
      if (F.ifOut || F.ifIn) badges.push('<span class="bd">接口 ' + (n.ifOut.length + n.ifIn.length) + '</span>');
      if (n.adjust) badges.push('<span class="bd adj-' + (n.adjust === "修改" ? "m" : n.adjust === "新增" ? "a" : "n") + '">' + esc(n.adjust) + '</span>');
      if (n.children.length) badges.push('<span class="bd">子 ' + n.children.length + '</span>');
      if (n.gaps.length) badges.push('<span class="bd bad">' + n.gaps.length + ' 处缺</span>');
      return '<div class="tnode" data-id="' + n.id + '">'
        + '<div class="trow' + (n.gaps.length ? " gap" : "") + '">'
        + (n.children.length ? '<span class="tcar" data-car="' + n.id + '">▾</span>' : '<span class="tcar none"></span>')
        + '<span class="tcode">' + esc(n.code) + '</span>'
        + '<span class="tname">' + esc(n.name) + '</span>'
        + '<span class="tbadges">' + badges.join("") + '</span></div>'
        + (n.children.length ? '<div class="tchildren" data-kids="' + n.id + '">'
            + n.children.map(function(c){ return nodeHtml(c, depth + 1); }).join("") + '</div>' : '')
        + '</div>';
    }

    function render(keyword, onlyGap){
      var kw = (keyword || "").trim().toLowerCase();
      function match(n){
        if (onlyGap && !n.gaps.length) return false;
        if (!kw) return true;
        return (n.code + " " + n.name).toLowerCase().indexOf(kw) >= 0;
      }
      function filterTree(n){
        var hit = match(n);
        var kids = (n.children || []).map(filterTree).filter(Boolean);
        if (hit || kids.length){
          var c = Object.create(n); c.children = kids; return c;
        }
        return null;
      }
      var groups = [];
      var rs = roots.map(filterTree).filter(Boolean);
      if (rs.length) groups.push(rs.map(function(n){ return nodeHtml(n, 0); }).join(""));
      var os = orphans.map(filterTree).filter(Boolean);
      if (os.length){
        groups.push('<div class="orphan-title">未归组（未填所属一级功能 ' + orphans.length + ' 条）</div>'
          + os.map(function(n){ return nodeHtml(n, 0); }).join(""));
      }
      body.innerHTML = groups.join("") || '<div class="tree-empty">没有匹配的功能</div>';
      bind();
    }

    function bind(){
      body.querySelectorAll(".tcar").forEach(function(el){
        el.onclick = function(e){
          e.stopPropagation();
          var id = el.getAttribute("data-car");
          var kids = body.querySelector('[data-kids="' + id + '"]'); if (!kids) return;
          var hide = kids.style.display !== "none";
          kids.style.display = hide ? "none" : "";
          el.textContent = hide ? "▸" : "▾";
        };
      });
      body.querySelectorAll(".trow").forEach(function(el){
        el.onclick = function(){
          var id = el.parentNode.getAttribute("data-id");
          body.querySelectorAll(".trow.on").forEach(function(x){ x.classList.remove("on"); });
          el.classList.add("on");
          showDetail(id);
        };
      });
    }

    function showDetail(id){
      var n = nodes[id]; if (!n) return;
      var d = document.getElementById("detail");
      function ul(items, empty){
        if (!items.length) return '<div class="d-empty">' + empty + '</div>';
        return '<ul class="d-list">' + items.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
      }
      d.innerHTML =
        '<div class="d-code">' + esc(n.code) + '</div>'
        + '<div class="d-name">' + esc(n.name) + '</div>'
        + '<div class="d-tags"><span class="bd">' + esc(n.level || "—") + '</span>'
        + (n.adjust ? '<span class="bd adj-' + (n.adjust === "修改" ? "m" : n.adjust === "新增" ? "a" : "n") + '">' + esc(n.adjust) + '</span>' : '')
        + (n.domain ? '<span class="bd">' + esc(n.domain) + '</span>' : '') + '</div>'
        + (n.gaps.length ? '<div class="d-gap"><b>数据缺口</b><ul>' + n.gaps.map(function(g){ return '<li>' + esc(g) + '</li>'; }).join("") + '</ul></div>' : '')
        + '<div class="d-sec"><h5>功能定义</h5><p>' + (esc(n.def) || "—") + '</p></div>'
        + (n.req ? '<div class="d-sec"><h5>功能性能要求</h5><p>' + esc(n.req) + '</p></div>' : '')
        + (n.con ? '<div class="d-sec"><h5>实现约束</h5><p>' + esc(n.con) + '</p></div>' : '')
        + '<div class="d-sec"><h5>承载行为（' + n.behText.length + '）</h5>' + ul(n.behText, "暂无承载行为") + '</div>'
        + '<div class="d-sec"><h5>依赖行为（' + n.depText.length + '）</h5>' + ul(n.depText, "无依赖行为") + '</div>'
        + (F.ifOut ? '<div class="d-sec"><h5>发出接口（' + n.ifOut.length + '）</h5>' + ul(n.ifOut, "无") + '</div>' : '')
        + (F.ifIn ? '<div class="d-sec"><h5>接收接口（' + n.ifIn.length + '）</h5>' + ul(n.ifIn, "无") + '</div>' : '')
        + (n.parent ? '<div class="d-sec"><h5>所属一级功能</h5><p>' + esc(n.parent.code + " " + n.parent.name) + '</p></div>' : '')
        + (n.children.length ? '<div class="d-sec"><h5>下级功能（' + n.children.length + '）</h5>' + ul(n.children.map(function(c){ return c.code + " " + c.name; }), "无") + '</div>' : '');
    }

    function showGapList(){
      var d = document.getElementById("detail");
      var flat = [];
      list.forEach(function(n){ if (n.gaps.length) flat.push({ n: n, gaps: n.gaps }); });
      d.innerHTML = '<div class="d-name">数据缺口清单</div>'
        + '<div class="d-tags"><span class="bd bad">共 ' + flat.length + ' 条功能有缺口</span></div>'
        + flat.map(function(x){
            return '<div class="d-sec"><h5>' + esc(x.n.code + " " + x.n.name) + '</h5><ul class="d-list">'
              + x.gaps.map(function(g){ return '<li>' + esc(g) + '</li>'; }).join("") + '</ul></div>';
          }).join("")
        + '<div class="d-sec"><h5>本表字段情况</h5><ul class="d-list">'
        + fieldReport().map(function(x){ return '<li>' + (x.f ? "有 " : "缺 ") + esc(x.label) + '</li>'; }).join("")
        + '</ul></div>';
    }

    var onlyGap = false;
    render("", false);
    document.getElementById("treeSearch").oninput = function(e){ render(e.target.value, onlyGap); };
    document.getElementById("expandAll").onclick = function(){
      body.querySelectorAll(".tchildren").forEach(function(k){ k.style.display = ""; });
      body.querySelectorAll(".tcar").forEach(function(c){ if (c.textContent !== "") c.textContent = "▾"; });
    };
    document.getElementById("collapseAll").onclick = function(){
      body.querySelectorAll(".tchildren").forEach(function(k){ k.style.display = "none"; });
      body.querySelectorAll(".tcar").forEach(function(c){ if (c.textContent !== "") c.textContent = "▸"; });
    };
    document.getElementById("onlyGap").onclick = function(e){
      onlyGap = !onlyGap; e.target.classList.toggle("on", onlyGap);
      render(document.getElementById("treeSearch").value, onlyGap);
    };
    document.getElementById("gapList").onclick = showGapList;

    if (typeof strip === "function"){
      strip("v" + VER + " · " + tableTitle + " ｜ 一级 " + roots.length + " ｜ 二级 " + (list.length - roots.length)
        + " ｜ 未归组 " + orphans.length + " ｜ 缺口 " + gapCount + " ｜ 表字段 " + present + "/" + all);
    }
  };
})();
