/* ---------- 功能树视图 v2：A09 / A10，数据全部取自表字段 ---------- */
(function(){
  var VER = "0.9.56";
  var F = {}, nodes = {}, list = [], roots = [], orphans = [];
  var tableTitle = "", tableId = "";
  var REF = { beh: {}, uc: {}, domain: {}, if: {}, ficd: {}, t4: null, srcField: null };
  var collapsed = {};   // 折叠状态，按节点 id 记
  var removed = [];     // 标记「删去」而不显示的记录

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
  function byCode(a, b){ return a.code < b.code ? -1 : 1; }

  var TBL_A05 = "tblJdMftfNNUgyv4", TBL_A04 = "tbl2gY1r6Cr736X2", TBL_A06 = "tblBN1Y5XciDkFlt", TBL_A11 = "tbl6a5gFFHT4aQa2";

  /* 拉取行为表与场景用例表，建立引用索引 */
  function loadRefs(){
    var t6v = null, t11v = null;
    return Promise.all([
      api.base.getTable(TBL_A05).catch(function(){ return null; }),
      api.base.getTable(TBL_A04).catch(function(){ return null; }),
      api.base.getTable(TBL_A06).catch(function(){ return null; }),
      api.base.getTable(TBL_A11).catch(function(){ return null; })
    ]).then(function(ts){
      var t5 = ts[0], t4 = ts[1], t6 = ts[2];
      t6v = t6; t11v = ts[3];
      REF.t4 = t4;
      if (t4){
        return loadAllRecords(t4).then(function(recs4){
          var f4 = { code: null, name: null, domain: null, src: null };
          return t4.getFieldMetaList().then(function(fs4){
            fs4.forEach(function(f){
              if (f.name === "场景用例编号") f4.code = f;
              if (f.name === "场景用例名称") f4.name = f;
              if (f.name.indexOf("产品特性域") >= 0) f4.domain = f;
              if (f.name === "时序图源码") { f4.src = f; REF.srcField = f; }
            });
            recs4.forEach(function(r){
              var id = r.recordId;
              REF.uc[id] = {
                id: id,
                code: plain(r, f4.code).trim(),
                name: plain(r, f4.name).trim(),
                domain: linkText(r, f4.domain).join("、"),
                src: plain(r, f4.src).trim()
              };
            });
            return t5;
          });
        });
      }
      return t5;
    }).then(function(t5){
      if (!t5) return;
      return t5.getFieldMetaList().then(function(fs5){
        var f5 = { code: null, name: null, uc: null, subj: null };
        fs5.forEach(function(f){
          if (f.name === "行为编号") f5.code = f;
          if (f.name === "行为名称") f5.name = f;
          if (f.name === "所属场景用例") f5.uc = f;
          if (f.name === "执行主体") f5.subj = f;
        });
        return loadAllRecords(t5).then(function(recs5){
          recs5.forEach(function(r){
            REF.beh[r.recordId] = {
              id: r.recordId,
              code: plain(r, f5.code).trim(),
              name: plain(r, f5.name).trim(),
              ucIds: linkIds(r, f5.uc),
              subj: linkText(r, f5.subj).join("、")
            };
          });
        });
      });
    }).then(function(){
      if (!t6v) return;
      return t6v.getFieldMetaList().then(function(fs6){
        var f6 = { code: null, info: null, uc: null, dir: null, type: null, send: null, recv: null };
        fs6.forEach(function(f){
          if (f.name === "接口编号") f6.code = f;
          if (f.name === "接口信息") f6.info = f;
          if (f.name === "所属场景用例") f6.uc = f;
          if (f.name === "方向") f6.dir = f;
          if (f.name === "类型") f6.type = f;
          if (f.name === "发出功能") f6.send = f;
          if (f.name === "接收功能") f6.recv = f;
        });
        return loadAllRecords(t6v).then(function(recs6){
          recs6.forEach(function(r){
            REF.if[r.recordId] = {
              id: r.recordId,
              code: plain(r, f6.code).trim(),
              name: plain(r, f6.info).trim(),
              dir: plain(r, f6.dir).trim(),
              type: plain(r, f6.type).trim(),
              send: linkText(r, f6.send),
              recv: linkText(r, f6.recv),
              ucIds: linkIds(r, f6.uc)
            };
          });
        });
      });
    }).then(function(){
      if (!t11v) return;
      return t11v.getFieldMetaList().then(function(fs11){
        var f11 = { code: null, info: null, dir: null, type: null, cat: null, orig: null, sendFn: null, recvFn: null, sendP: null, recvP: null, uc: null };
        fs11.forEach(function(f){
          if (f.name === "接口编号") f11.code = f;
          if (f.name === "接口信息") f11.info = f;
          if (f.name === "方向") f11.dir = f;
          if (f.name === "类型") f11.type = f;
          if (f.name === "接口类别") f11.cat = f;
          if (f.name === "原IF编号") f11.orig = f;
          if (f.name === "发出功能") f11.sendFn = f;
          if (f.name === "接收功能") f11.recvFn = f;
          if (f.name === "发出相关方") f11.sendP = f;
          if (f.name === "接收相关方") f11.recvP = f;
          if (f.name === "所属场景用例") f11.uc = f;
        });
        return loadAllRecords(t11v).then(function(recs11){
          recs11.forEach(function(r){
            REF.ficd[r.recordId] = {
              id: r.recordId,
              code: plain(r, f11.code).trim(),
              name: plain(r, f11.info).trim() || plain(r, f11.code).trim(),
              dir: plain(r, f11.dir).trim(),
              type: plain(r, f11.type).trim(),
              cat: plain(r, f11.cat).trim(),
              origIf: plain(r, f11.orig).trim(),
              sendFns: linkText(r, f11.sendFn),
              recvFns: linkText(r, f11.recvFn),
              sendParties: linkText(r, f11.sendP),
              recvParties: linkText(r, f11.recvP),
              ucIds: linkIds(r, f11.uc)
            };
          });
        });
      });
    });
  }

  function build(){
    F = {
      code: findField("功能编号"), name: findField("功能名称"), level: findField("层级"),
      parent: findField("所属一级功能"), def: findField("功能定义"),
      beh: findField("承载行为"), dep: findField("依赖行为"),
      ifOut: findField("发出接口信息"), ifIn: findField("接收接口信息"),
      ficdOut: findField("发出功能接口"), ficdIn: findField("接收功能接口"),
      adjust: findField("是否调整"), domain: findField("产品特性域"),
      req: findField("功能性能要求"), con: findField("实现约束")
    };
    nodes = {}; list = []; roots = []; orphans = []; removed = [];
    (typeof api !== "undefined" ? api.records : []).forEach(function(r){
      var code = plain(r, F.code).trim();
      if (!code) return;
      var adj = plain(r, F.adjust).trim();
      if (adj.indexOf("删") >= 0) { removed.push(code); return; }
      var n = {
        id: r.recordId, rec: r, code: code,
        name: plain(r, F.name).trim() || code,
        level: plain(r, F.level).trim(),
        def: plain(r, F.def).trim(),
        parentIds: linkIds(r, F.parent),
        behIds: linkIds(r, F.beh), depIds: linkIds(r, F.dep),
        ifOutText: linkText(r, F.ifOut), ifInText: linkText(r, F.ifIn),
        ifOutIds: linkIds(r, F.ifOut), ifInIds: linkIds(r, F.ifIn),
        ficdOutIds: linkIds(r, F.ficdOut), ficdInIds: linkIds(r, F.ficdIn),
        adjust: plain(r, F.adjust).trim(),
        domainField: plain(r, F.domain).trim(),
        req: plain(r, F.req).trim(), con: plain(r, F.con).trim(),
        children: []
      };
      nodes[r.recordId] = n; list.push(n);
    });

    list.forEach(function(n){
      var pid = n.parentIds.length ? n.parentIds[0] : null;
      if (pid && nodes[pid]) { nodes[pid].children.push(n); n.parent = nodes[pid]; }
    });
    list.forEach(function(n){
      if (!n.parent) { if (n.level === "二级功能") orphans.push(n); else roots.push(n); }
    });
    roots.sort(byCode); orphans.sort(byCode);
    list.forEach(function(n){ n.children.sort(byCode); });

    // 关联行为、UC、功能域
    list.forEach(function(n){
      function unpack(ids){
        var behs = [], ucIds = {}, domains = {};
        ids.forEach(function(bid){
          var b = REF.beh[bid];
          if (!b) return;
          var ucs = b.ucIds.map(function(uid){ return REF.uc[uid]; }).filter(Boolean);
          ucs.forEach(function(u){
            ucIds[u.id] = u; if (u.domain) domains[u.domain] = 1;
          });
          behs.push({ b: b, ucs: ucs });
        });
        return { list: behs, ucs: Object.keys(ucIds).map(function(k){ return ucIds[k]; }), domains: Object.keys(domains) };
      }
      n.beh = unpack(n.behIds);
      n.dep = unpack(n.depIds);
      // 发出与接收合并成一个接口列表；每条标明方向、对方（外部主体或功能）
      function unpackIf(ids, texts, kind){
        var arr = [], ucsMap = {};
        (ids || []).forEach(function(iid){
          var it = REF.if[iid];
          if (!it) return;
          var ucs = it.ucIds.map(function(uid){ return REF.uc[uid]; }).filter(Boolean);
          ucs.forEach(function(u){ ucsMap[u.id] = u; });
          var parts = String(it.dir || "").split("→").map(function(x){ return x.trim(); });
          var left = parts[0] || "", right = parts[1] || "";
          var other = "";
          if (kind === "out"){
            other = (it.recv && it.recv.length) ? it.recv.join("、") : (right && right !== "GAC-A6" ? right : left);
          } else {
            other = (it.send && it.send.length) ? it.send.join("、") : (left && left !== "GAC-A6" ? left : right);
          }
          arr.push({ kind: kind, i: it, other: other, ucs: ucs });
        });
        if (!arr.length && texts && texts.length){
          texts.forEach(function(t){ arr.push({ kind: kind, i: { id: "", code: "", name: t, dir: "", type: "", ucIds: [] }, other: "", ucs: [] }); });
        }
        return { list: arr, ucs: Object.keys(ucsMap).map(function(k){ return ucsMap[k]; }) };
      }
      var ifOutPack = unpackIf(n.ifOutIds, n.ifOutText, "out");
      var ifInPack = unpackIf(n.ifInIds, n.ifInText, "in");
      var seenIf = {};
      n.ifAll = { list: [], ucs: [] };
      ifOutPack.list.concat(ifInPack.list).forEach(function(x){
        var key = (x.i.id || x.i.name) + "|" + x.kind;
        if (seenIf[key]) return; seenIf[key] = 1;
        n.ifAll.list.push(x);
      });
      n.ifAll.ucs = ifOutPack.ucs.concat(ifInPack.ucs.filter(function(u){ return ifOutPack.ucs.indexOf(u) < 0; }));
      // FICD（A11 UAS级功能接口信息表）：来自 A10 的「发出功能接口 / 接收功能接口」，与 IF 并列展示
      // 同内容既在 IF 又在 FICD 时各列一条，不去重
      function partyName(t){ return String(t || "").replace(/^[A-Za-z0-9_-]+\s+/, ""); }
      function packFicd(ids, kind){
        var arr = [], ucsMap = {};
        (ids || []).forEach(function(fid){
          var it = REF.ficd[fid];
          if (!it) return;
          var ucs = it.ucIds.map(function(uid){ return REF.uc[uid]; }).filter(Boolean);
          ucs.forEach(function(u){ ucsMap[u.id] = u; });
          var others = [];
          if (kind === "out"){
            (it.recvFns || []).forEach(function(t){ others.push(t); });
            (it.recvParties || []).forEach(function(t){ others.push(partyName(t)); });
          } else {
            (it.sendFns || []).forEach(function(t){ others.push(t); });
            (it.sendParties || []).forEach(function(t){ others.push(partyName(t)); });
          }
          arr.push({ src: "ficd", kind: kind, i: { id: it.id, name: it.name, code: it.code }, other: others.join("、"), ucs: ucs, ficd: it });
        });
        return { list: arr, ucs: Object.keys(ucsMap).map(function(k){ return ucsMap[k]; }) };
      }
      var ficdOutPack = packFicd(n.ficdOutIds, "out");
      var ficdInPack = packFicd(n.ficdInIds, "in");
      ficdOutPack.list.concat(ficdInPack.list).forEach(function(x){ n.ifAll.list.push(x); });
      n.ifAll.ucs = n.ifAll.ucs.concat(ficdOutPack.ucs.concat(ficdInPack.ucs).filter(function(u){ return n.ifAll.ucs.indexOf(u) < 0; }));
      var dom = n.domainField ? [n.domainField] : [];
      n.domains = dom.concat(n.beh.domains.filter(function(d){ return dom.indexOf(d) < 0; }));
      var g = [];
      if (n.level === "二级功能" && !n.parent) g.push("未填所属一级功能");
      if (n.level === "二级功能" && n.behIds.length === 0) g.push("无承载行为");
      if (n.level === "一级功能" && n.children.length === 0) g.push("无二级功能");
      if (!n.def) g.push("无功能定义");
      if (F.ifOut || F.ifIn) {
        if (n.level === "二级功能" && n.ifOutIds.length + n.ifInIds.length === 0) g.push("无接口");
      }
      n.gaps = g;
    });
  }

  function fieldReport(){
    var need = [["功能编号","编号"],["功能名称","名称"],["层级","层级"],["所属一级功能","上级"],["功能定义","定义"],
      ["承载行为","承载行为"],["依赖行为","依赖行为"],["发出接口信息","发出接口"],["接收接口信息","接收接口"],
      ["是否调整","调整标记"],["产品特性域","产品特性域"],["功能性能要求","性能要求"],["实现约束","实现约束"]];
    return need.map(function(x){ return { f: findField(x[0]), label: x[1] }; });
  }

  window.canRenderUC = function(){
    return !!(findField("场景用例编号") && findField("时序图源码"));
  };

  window.renderUCView = function(){
    build();
    var fCode = findField("场景用例编号"), fName = findField("场景用例名称"), fSrc = findField("时序图源码");
    var fDom = findField("产品特性域");
    var list = (api.records || []).map(function(r){
      return { id: r.recordId, code: plain(r, fCode).trim(), name: plain(r, fName).trim(),
               domain: linkText(r, fDom).join("、"), src: plain(r, fSrc).trim() };
    }).filter(function(x){ return x.code; }).sort(function(a, b){ return a.code < b.code ? -1 : 1; });
    var side = document.getElementById("side"), stage = document.getElementById("stage");
    document.getElementById("graph").style.display = "none";
    document.getElementById("hint").style.display = "none";
    side.style.width = "300px"; side.style.flex = "0 0 300px";
    side.innerHTML = '<div class="tree-head"><div class="tree-title">场景用例 · 时序图</div>'
      + '<input id="ucSearch" class="tree-search" placeholder="搜索 UC 编号或名称…" /></div>'
      + '<div class="uc-list" id="ucList"></div>';
    stage.innerHTML = '<div class="uc-stage" id="ucStage"></div>';
    function show(x){
      document.querySelectorAll(".uc-item").forEach(function(el){ el.classList.toggle("on", el.getAttribute("data-id") === x.id); });
      var st = document.getElementById("ucStage");
      st.innerHTML = '<div class="uc-stage-head"><span class="uc-code">' + esc(x.code) + '</span> ' + esc(x.name)
        + (x.domain ? ' <span class="dom">' + esc(x.domain) + '</span>' : "") + '</div><div id="ucSvg"></div>';
      if (window.SeqView && x.src) window.SeqView.render(document.getElementById("ucSvg"), x.src);
      else document.getElementById("ucSvg").innerHTML = '<div class="seq-empty">该 UC 尚未填写时序图源码</div>';
    }
    function renderList(kw){
      var k = (kw || "").trim().toLowerCase();
      var items = list.filter(function(x){ return !k || (x.code + " " + x.name).toLowerCase().indexOf(k) >= 0; });
      document.getElementById("ucList").innerHTML = items.map(function(x){
        return '<div class="uc-item" data-id="' + x.id + '"><span class="uc-code">' + esc(x.code) + '</span> ' + esc(x.name) + '</div>';
      }).join("") || '<div class="tree-empty">没有匹配的 UC</div>';
      document.querySelectorAll(".uc-item").forEach(function(el){
        el.onclick = function(){ var x = list.filter(function(y){ return y.id === el.getAttribute("data-id"); })[0]; if (x) show(x); };
      });
    }
    renderList("");
    if (list.length) show(list[0]);
    document.getElementById("ucSearch").oninput = function(e){ renderList(e.target.value); };
    if (typeof strip === "function") strip("v" + VER + " · " + (api.tableName || "A04") + " ｜ UC " + list.length + " 个");
  };

  window.canRenderTree = function(){
    return !!(findField("功能编号") && findField("功能名称") && findField("层级"));
  };

  window.renderFunctionTree = function(){
    build();
    tableId = (typeof api !== "undefined" && api.table && api.table.id) || "";
    tableTitle = (typeof api !== "undefined" && api.tableName)
               || (typeof TBL_NAMES !== "undefined" && TBL_NAMES[tableId]) || "功能清单";

    var side = document.getElementById("side");
    var stage = document.getElementById("stage");
    document.getElementById("graph").style.display = "none";
    document.getElementById("hint").style.display = "none";
    side.style.width = "50%"; side.style.flex = "0 0 50%";
    side.innerHTML = "";
    stage.innerHTML = '<div class="detail" id="detail"><div class="detail-empty">点击左侧功能查看明细</div></div>';

    var gapCount = list.filter(function(n){ return n.gaps.length; }).length;
    var noBeh = list.filter(function(n){ return n.level === "二级功能" && n.behIds.length === 0; }).length;
    var noChild = list.filter(function(n){ return n.level === "一级功能" && n.children.length === 0; }).length;
    var present = fieldReport().filter(function(x){ return x.f; }).length;

    var head = document.createElement("div");
    head.className = "tree-head";
    head.innerHTML =
      '<input id="treeSearch" class="tree-search" placeholder="搜索功能编号或名称…" />'
      + '<div class="tree-tools">'
      + '<button id="expandAll">全部展开</button><button id="collapseAll">全部折叠</button>'
      + '<button id="onlyGap">只看缺口 ' + gapCount + '</button>'
      + '<button id="gapList">缺口清单</button></div>'
      + '<div class="tlegend"><span class="lg"><i class="lg1"></i>一级功能</span><span class="lg"><i class="lg2"></i>二级功能</span><span class="lg"><i class="lgg"></i>有缺口</span></div>';
    side.appendChild(head);

    var body = document.createElement("div");
    body.className = "tree-body";
    side.appendChild(body);

    function ucChips(ucs){
      if (!ucs.length) return "";
      var shown = ucs.slice(0, 3).map(function(u){ return '<span class="uc" data-uc="' + u.id + '">' + esc(u.code) + '</span>'; }).join("");
      return '<span class="ucs">' + shown + (ucs.length > 3 ? '<span class="more">+' + (ucs.length - 3) + '</span>' : "") + '</span>';
    }

    function nodeHtml(n, depth){
      // 卡片右上只保留「X 处缺」与「新增/修改」；行为、UC 等明细在第二行与右侧面板
      var badges = [];
      if (n.adjust) badges.push('<span class="bd adj-' + (n.adjust === "修改" ? "m" : n.adjust === "新增" ? "a" : "n") + '">' + esc(n.adjust) + '</span>');
      if (n.gaps.length) badges.push('<span class="bd bad">' + n.gaps.length + ' 处缺</span>');
      var dom = n.domains.length ? '<span class="dom">' + n.domains.map(esc).join("、") + '</span>' : "";
      var draggable = n.level === "二级功能" ? ' draggable="true"' : "";
      var droppable = n.level === "一级功能" ? ' data-drop="1"' : "";
      var isCol = !!collapsed[n.id];
      var chev = n.children.length
        ? '<span class="tchev" data-chev="' + n.id + '">' + (isCol ? "▸" : "▾") + '</span>'
        : '<span class="tchev none"></span>';
      return '<div class="tnode" data-id="' + n.id + '">'
        + '<div class="tcard ' + (n.level === "一级功能" ? "lv1" : "lv2") + (n.gaps.length ? " gap" : "") + '" data-id="' + n.id + '"' + draggable + droppable + '>' 
        + '<div class="tline">' + chev + '<span class="tcode">' + esc(n.code) + '</span><span class="tname">' + esc(n.name) + '</span>'
        + '<span class="tbadges">' + badges.join("") + '</span></div>'
        + '</div>'
        + (n.children.length ? '<div class="tchildren" data-kids="' + n.id + '"' + (isCol ? ' style="display:none"' : '') + '>'
            + n.children.map(function(c){ return nodeHtml(c, depth + 1); }).join("") + '</div>' : '')
        + '</div>';
    }

    function render(keyword, onlyGap){
      if (typeof hideHover === "function") hideHover();
      var kw = (keyword || "").trim().toLowerCase();
      function match(n){
        if (onlyGap && !n.gaps.length) return false;
        if (!kw) return true;
        return (n.code + " " + n.name).toLowerCase().indexOf(kw) >= 0;
      }
      function filterTree(n){
        var hit = match(n);
        var kids = (n.children || []).map(filterTree).filter(Boolean);
        if (hit || kids.length){ var c = Object.create(n); c.children = kids; return c; }
        return null;
      }
      var groups = [];
      var rs = roots.map(filterTree).filter(Boolean);
      if (rs.length) groups.push(rs.map(function(n){ return nodeHtml(n, 0); }).join(""));
      var os = orphans.map(filterTree).filter(Boolean);
      if (os.length) groups.push('<div class="orphan-title">未归组（未填所属一级功能 ' + orphans.length + ' 条）</div>'
        + os.map(function(n){ return nodeHtml(n, 0); }).join(""));
      body.innerHTML = groups.join("") || '<div class="tree-empty">没有匹配的功能</div>';
      bind();
    }

    var hoverTimer = null, hideTimer = null, hoverCard = null, hoverShown = false;
    function ucStats(n){
      var map = {};
      function add(u, key){
        if (!map[u.id]) map[u.id] = { u: u, beh: 0, dep: 0, ifc: 0 };
        map[u.id][key]++;
      }
      n.beh.list.forEach(function(x){ x.ucs.forEach(function(u){ add(u, "beh"); }); });
      n.dep.list.forEach(function(x){ x.ucs.forEach(function(u){ add(u, "dep"); }); });
      n.ifAll.list.forEach(function(x){ x.ucs.forEach(function(u){ add(u, "ifc"); }); });
      return Object.keys(map).map(function(k){ return map[k]; });
    }
    function hideHover(){
      hoverShown = false;
      hoverCard = null;
      var h = document.getElementById("funcHover");
      if (h) h.style.display = "none";
    }
    function hideHoverSoon(){
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function(){
        var h = document.getElementById("funcHover");
        if (h && h.matches && h.matches(":hover")) return;      // 鼠标进入浮层：保留
        if (hoverCard && hoverCard.matches && hoverCard.matches(":hover")) return; // 鼠标仍在卡片上
        hideHover();
      }, 220);
    }
    function scheduleHover(card){
      clearTimeout(hoverTimer); clearTimeout(hideTimer);
      hoverCard = card;
      hoverTimer = setTimeout(function(){
        // 计时到点时再确认一次鼠标是否还在卡片上，避免"人已移走仍弹出"
        if (!hoverCard || !hoverCard.matches || !hoverCard.matches(":hover")){ hoverCard = null; return; }
        showHover(hoverCard);
      }, 300);
    }
    function showHover(card){
      var id = card.getAttribute("data-id");
      var n = nodes[id];
      if (!n) return;
      var h = document.getElementById("funcHover");
      if (!h){
        h = document.createElement("div");
        h.id = "funcHover";
        document.body.appendChild(h);
        h.onmouseenter = function(){ clearTimeout(hideTimer); };
        h.onmouseleave = hideHoverSoon;
      }
      var stats = ucStats(n);
      // 以产品特性域为牵引：先列域，再列该域下的 UC
      var domMap = {}, domOrder = [];
      function addDom(d){
        if (domOrder.indexOf(d) < 0){ domOrder.push(d); domMap[d] = []; }
      }
      n.domains.forEach(addDom);
      stats.forEach(function(x){ addDom(x.u.domain || "未分域"); domMap[x.u.domain || "未分域"].push(x); });
      domOrder = domOrder.filter(function(d){ return domMap[d].length || n.domains.indexOf(d) >= 0; });
      var domHtml = domOrder.map(function(d){
        var list = (domMap[d] || []).slice().sort(function(a, b){ return a.u.code < b.u.code ? -1 : 1; });
        return '<div class="fh-dom-blk"><div class="fh-dom-h">' + esc(d)
          + '<span class="fh-dom-n">' + (list.length ? list.length + ' 个 UC' : '暂无关联 UC') + '</span></div>'
          + (list.length
              ? '<div class="fh-ucs">' + list.map(function(x){
                  return '<div class="fh-uc"><span class="uc-link" data-uc="' + x.u.id + '">' + esc(x.u.code + " " + x.u.name) + '</span>'
                    + '<span class="fh-cnt">行为 ' + x.beh + ' · 接口 ' + x.ifc + '</span></div>';
                }).join("") + '</div>'
              : '')
          + '</div>';
      }).join("");
      var tags = '<span class="bd">' + esc(n.level || "—") + '</span>'
        + (n.adjust ? '<span class="bd adj-' + (n.adjust === "修改" ? "m" : n.adjust === "新增" ? "a" : "n") + '">' + esc(n.adjust) + '</span>' : '')
        + (n.gaps.length ? '<span class="bd bad">' + n.gaps.length + ' 处缺</span>' : '');
      h.innerHTML =
        '<div class="fh-head"><span class="uc-code">' + esc(n.code) + '</span> <b>' + esc(n.name) + '</b></div>'
        + '<div class="fh-tags">' + tags + '</div>'
        + '<div class="fh-row"><span class="fh-k">承载行为</span><span class="fh-v">' + n.beh.list.length + ' 条</span>'
        + '<span class="fh-k" style="margin-left:10px">依赖行为</span><span class="fh-v">' + n.dep.list.length + ' 条</span>'
        + '<span class="fh-k" style="margin-left:10px">接口</span><span class="fh-v">' + n.ifAll.list.length + ' 条<span class="fh-ifb">IF ' + n.ifAll.list.filter(function(x){ return x.src !== "ficd"; }).length + ' · FICD ' + n.ifAll.list.filter(function(x){ return x.src === "ficd"; }).length + '</span></span></div>'
        + '<div class="fh-sub">产品特性域与 UC（' + domOrder.length + ' 个域 / ' + stats.length + ' 个 UC）</div>'
        + (domHtml || '<div class="fh-empty">暂无关联 UC</div>');
      h.style.display = "block";
      hoverShown = true;
      var r = card.getBoundingClientRect();
      var hw = h.offsetWidth, hh = h.offsetHeight;
      // 浮层放在所选功能条目的正下方、与条目左缘对齐；下方放不下再翻到条目上方
      var x = Math.round(r.left);
      if (x + hw > window.innerWidth - 10) x = Math.max(10, window.innerWidth - hw - 10);
      var y = Math.round(r.bottom + 6);
      if (y + hh > window.innerHeight - 10) y = Math.max(10, Math.round(r.top - hh - 6));
      h.style.left = x + "px";
      h.style.top = y + "px";
    }

    function bind(){
      body.querySelectorAll(".tcard").forEach(function(el){
        el.onclick = function(e){
          if (e.target.closest(".tcar")) return;
          var id = el.getAttribute("data-id");
          body.querySelectorAll(".tcard.on").forEach(function(x){ x.classList.remove("on"); });
          el.classList.add("on");
          showDetail(id);
        };
        el.ondragstart = function(e){
          if (el.getAttribute("draggable") !== "true") return;
          e.dataTransfer.setData("text/plain", el.getAttribute("data-id"));
          e.dataTransfer.effectAllowed = "move";
        };
        if (el.getAttribute("data-drop") === "1"){
          el.ondragover = function(e){ e.preventDefault(); el.classList.add("drop"); };
          el.ondragleave = function(){ el.classList.remove("drop"); };
          el.ondrop = function(e){
            e.preventDefault(); el.classList.remove("drop");
            var childId = e.dataTransfer.getData("text/plain");
            if (!childId || childId === el.getAttribute("data-id")) return;
            reparent(childId, el.getAttribute("data-id"));
          };
        }
      });
      body.querySelectorAll(".tchev").forEach(function(ch){
        ch.onclick = function(e){
          e.stopPropagation();
          var id = ch.getAttribute("data-chev");
          var kids = body.querySelector('[data-kids="' + id + '"]');
          if (!kids) return;
          var isHidden = kids.style.display === "none";
          kids.style.display = isHidden ? "" : "none";
          ch.textContent = isHidden ? "▾" : "▸";
          collapsed[id] = !isHidden;
        };
      });
      body.querySelectorAll(".tcard").forEach(function(card){
        card.onmouseenter = function(){ scheduleHover(card); };
        card.onmouseleave = function(){ clearTimeout(hoverTimer); hideHoverSoon(); };
      });
      body.querySelectorAll(".tcar").forEach(function(car){
        car.onclick = function(e){
          e.stopPropagation();
          var id = car.getAttribute("data-car");
          var kids = body.querySelector('[data-kids="' + id + '"]'); if (!kids) return;
          var hide = kids.style.display !== "none";
          kids.style.display = hide ? "none" : "";
          car.textContent = hide ? "▸" : "▾";
        };
      });
    }

    function toast(msg, bad){
      var t = document.getElementById("toast");
      if (!t){ t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
      t.textContent = msg; t.className = bad ? "bad" : ""; t.style.display = "block";
      clearTimeout(t._t); t._t = setTimeout(function(){ t.style.display = "none"; }, 3200);
    }

    function verifyParent(childId, parentId){
      return loadAllRecords(api.table).then(function(recs){
        api.records = recs;
        var hit = null;
        recs.forEach(function(r){ if (r.recordId === childId) hit = r; });
        if (!hit) return false;
        var f = F.parent;
        var v = hit.fields ? hit.fields[f.id] : null;
        var ids = [];
        (Array.isArray(v) ? v : [v]).forEach(function(x){
          if (x && Array.isArray(x.recordIds)) ids.push.apply(ids, x.recordIds);
          else if (x && Array.isArray(x.record_ids)) ids.push.apply(ids, x.record_ids);
        });
        return ids.indexOf(parentId) >= 0;
      });
    }

    function jumpToUC(ucId){
      try {
        var sdk = api.sdk || window.BlockBitable;
        var ui = sdk && sdk.bitable && sdk.bitable.ui;
        var done = function(ok){
          if (ok === false && typeof toast === "function") toast("宿主未允许打开", true);
        };
        var p = null;
        if (ui && ui.showRecordDetailDialog){
          p = ui.showRecordDetailDialog({ tableId: "tbl2gY1r6Cr736X2", recordId: ucId });
        } else if (ui && ui.switchToView){
          p = ui.switchToView("tbl2gY1r6Cr736X2", "vewoqaXB09");
        } else if (ui && ui.switchToTable){
          p = ui.switchToTable("tbl2gY1r6Cr736X2");
        }
        if (!p){ if (typeof toast === "function") toast("宿主未提供跳转能力", true); return; }
        Promise.resolve(p).then(done).catch(function(e){ if (typeof toast === "function") toast("打开失败：" + e.message, true); });
      } catch (e){ if (typeof toast === "function") toast("打开失败：" + e.message, true); }
    }

    function openUC(ucId){
      var u = REF.uc[ucId];
      if (!u){ if (typeof toast === "function") toast("未找到该 UC 的数据", true); return; }
      var ov = document.getElementById("ucOverlay");
      if (!ov){
        ov = document.createElement("div"); ov.id = "ucOverlay";
        document.body.appendChild(ov);
        ov.addEventListener("click", function(e){ if (e.target === ov) ov.style.display = "none"; });
        document.addEventListener("keydown", function(e){ if (e.key === "Escape" && ov.style.display === "block") ov.style.display = "none"; });
      }
      ov.innerHTML = '<div class="uc-modal">'
        + '<div class="uc-head"><div class="uc-title"><span class="uc-code">' + esc(u.code) + '</span> ' + esc(u.name)
        + (u.domain ? ' <span class="dom">' + esc(u.domain) + '</span>' : "") + '</div>'
        + '<div class="uc-actions">'
        + '<button id="ucRec" class="uc-btn">打开记录</button>'
        + '<button id="ucJump" class="uc-btn">在 A04 表中打开</button>'
        + '<button id="ucClose" class="uc-btn ghost">关闭</button></div></div>'
        + '<div class="uc-body" id="ucBody"></div></div>';
      ov.style.display = "block";
      document.getElementById("ucClose").onclick = function(){ ov.style.display = "none"; };
      document.getElementById("ucRec").onclick = function(){
        try {
          var sdk = api.sdk || window.BlockBitable;
          var ui = sdk && sdk.bitable && sdk.bitable.ui;
          if (ui && ui.showRecordDetailDialog){
            Promise.resolve(ui.showRecordDetailDialog({ tableId: "tbl2gY1r6Cr736X2", recordId: u.id })).catch(function(){});
          } else if (typeof toast === "function") toast("宿主未提供记录详情能力", true);
        } catch (e){ if (typeof toast === "function") toast("打开失败：" + e.message, true); }
      };
      document.getElementById("ucJump").onclick = function(){
        try {
          var sdk = api.sdk || window.BlockBitable;
          var ui = sdk && sdk.bitable && sdk.bitable.ui;
          var p = (ui && ui.switchToView) ? ui.switchToView("tbl2gY1r6Cr736X2", "vewoqaXB09")
                : (ui && ui.switchToTable ? ui.switchToTable("tbl2gY1r6Cr736X2") : null);
          if (!p){ if (typeof toast === "function") toast("宿主未提供跳转能力", true); return; }
          Promise.resolve(p).then(function(ok){ if (ok === false && typeof toast === "function") toast("宿主未允许跳转", true); }).catch(function(e){ if (typeof toast === "function") toast("跳转失败：" + e.message, true); });
        } catch (e){ if (typeof toast === "function") toast("跳转失败：" + e.message, true); }
      };
      var body = document.getElementById("ucBody");
      body.innerHTML = '<div class="seq-loading">正在读取该 UC 的最新时序图…</div>';
      function draw(src){
        if (window.SeqView && src) window.SeqView.render(body, src);
        else body.innerHTML = '<div class="seq-empty">该 UC 尚未填写时序图源码</div>';
      }
      var fresh = null;
      try {
        if (REF.t4 && REF.t4.getRecordById && REF.srcField){
          fresh = Promise.resolve(REF.t4.getRecordById(u.id)).then(function(rec){
            var v = rec && rec.fields ? rec.fields[REF.srcField.id] : "";
            var src = typeof v === "string" ? v : (Array.isArray(v) ? v.map(function(x){ return (x && (x.text || x.name)) || ""; }).join("") : "");
            if (src){ u.src = src; }
            return src || u.src;
          });
        }
      } catch (e) { fresh = null; }
      (fresh || Promise.resolve(u.src)).then(draw).catch(function(){ draw(u.src); });
    }

    function reparent(childId, parentId){
      var child = nodes[childId], parent = nodes[parentId];
      if (!child || !parent) return;
      if (child.parentIds.length && child.parentIds[0] === parentId) return;
      var ok = confirm("把「" + child.code + " " + child.name + "」挂到\n「" + parent.code + " " + parent.name + "」下？\n\n将写入表字段「所属一级功能」，双向引用会自动回写对端。");
      if (!ok) return;
      var fieldId = F.parent.id;
      // link 字段写入值形态：单个 IOpenLink { text, type, recordIds, tableId }
      var value = { recordIds: [parentId], tableId: tableId, text: parent.code + " " + parent.name, type: "text" };
      api.table.setCellValue(fieldId, childId, value).then(function(res){
        if (res === false) throw new Error("返回 false");
        return verifyParent(childId, parentId);
      }).then(function(ok2){
        if (!ok2) throw new Error("写入后回读未发现新父级");
        toast("已挂到 " + parent.code, false);
        build(); render(document.getElementById("treeSearch").value, onlyGap); showDetail(childId);
      }).catch(function(err){
        toast("写入失败：" + ((err && err.message) || err), true);
      });
    }

    function ul(items, empty){
      if (!items.length) return '<div class="d-empty">' + empty + '</div>';
      return '<ul class="d-list">' + items.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
    }

    function behBlock(title, pack, empty){
      if (!pack.list.length) return '<div class="d-sec ro"><h5><span class="sec-t">' + title + '（0）</span></h5><div class="d-empty">' + empty + '</div></div>';
      var byUc = {}, order = [];
      pack.list.forEach(function(x){
        if (!x.ucs.length){ (byUc["_none"] = byUc["_none"] || []).push(x.b); order.indexOf("_none") < 0 && order.push("_none"); }
        x.ucs.forEach(function(u){
          if (order.indexOf(u.id) < 0) order.push(u.id);
          (byUc[u.id] = byUc[u.id] || []).push(x.b);
        });
      });
      var html = '<div class="d-sec ro"><h5><span class="sec-t">' + title + '（' + pack.list.length + '）</span></h5>';
      order.forEach(function(k){
        var u = k === "_none" ? null : REF.uc[k];
        html += '<div class="beh-group"><div class="bg-h">'
          + (u ? '<span class="uc-link" data-uc="' + u.id + '">' + esc(u.code + " " + u.name) + '</span>' + (u.domain ? ' <span class="dom">' + esc(u.domain) + '</span>' : "") : "未关联 UC")
          + '</div><ul class="d-list">' + byUc[k].map(function(b){ return '<li>' + esc(b.code + " " + b.name) + (b.subj ? ' <span class="dom">' + esc(b.subj) + '</span>' : "") + '</li>'; }).join("") + '</ul></div>';
      });
      return html + '</div>';
    }

    function sectionRO(title, body){
      return '<div class="d-sec ro"><h5><span class="sec-t">' + title + '</span></h5>' + body + '</div>';
    }
    function sectionEdit(key, title, value){
      return '<div class="d-sec ed" data-edit="' + key + '">'
        + '<h5><span class="sec-t">' + title + '</span>'
        + '<button class="mini-edit" data-edit="' + key + '">编辑</button></h5>'
        + '<div class="ed-view"><p>' + (esc(value) || "—") + '</p></div>'
        + '<div class="ed-form"><textarea rows="3">' + esc(value || "") + '</textarea>'
        + '<div class="ed-acts"><button class="ed-save" data-edit="' + key + '">保存</button><button class="ed-cancel">取消</button></div></div>'
        + '</div>';
    }

    function saveField(id, key, val){
      var map = { def: F.def, req: F.req, con: F.con };
      var f = map[key];
      if (!f) return;
      api.table.setCellValue(f.id, id, val).then(function(res){
        if (res === false) throw new Error("返回 false");
        return loadAllRecords(api.table);
      }).then(function(recs){
        api.records = recs; build();
        var n2 = nodes[id] || {};
        var now = key === "def" ? n2.def : key === "req" ? n2.req : n2.con;
        if ((now || "") !== (val || "")) throw new Error("回读内容不一致");
        if (typeof toast === "function") toast("已保存「" + (key === "def" ? "功能定义" : key === "req" ? "功能性能要求" : "实现约束") + "」", false);
        render(document.getElementById("treeSearch").value, onlyGap);
        showDetail(id);
      }).catch(function(err){
        if (typeof toast === "function") toast("保存失败：" + ((err && err.message) || err), true);
      });
    }

    function ifBlock(title, pack, empty){
      if (!pack.list.length) return '<div class="d-sec ro"><h5><span class="sec-t">' + title + '（0）</span></h5><div class="d-empty">' + empty + '</div></div>';
      var ifN = 0, ficdN = 0;
      pack.list.forEach(function(x){ if (x.src === "ficd") ficdN++; else ifN++; });
      var legend = (ifN || ficdN)
        ? '<span class="if-legend"><span class="if-src if" title="外部接口信息表（IF）">IF</span>' + ifN + ' 条<span class="if-sep">·</span><span class="if-src ficd" title="UAS级功能接口信息表（FICD）">FICD</span>' + ficdN + ' 条</span>'
        : '';
      var total = pack.list.length;
      // 按「发出 / 接收」分组；每个接口只列一次（不再按 UC 重复）
      var groups = { out: [], in: [] };
      pack.list.forEach(function(x){ (groups[x.kind] || (groups[x.kind] = [])).push(x); });
      ["out", "in"].forEach(function(k){
        groups[k].sort(function(a, b){
          var af = a.src === "ficd" ? 1 : 0, bf = b.src === "ficd" ? 1 : 0;
          if (af !== bf) return af - bf;
          return String(a.i.name || "").localeCompare(String(b.i.name || ""), "zh-Hans-CN", { numeric: true });
        });
      });
      var closed = total > 12;
      var html = '<div class="d-sec ro ifsec"><h5><span class="sec-t">' + title + '（' + total + '）</span>' + legend + '</h5>';
      ["out", "in"].forEach(function(k){
        var arr = groups[k];
        if (!arr || !arr.length) return;
        var nIf = arr.filter(function(x){ return x.src !== "ficd"; }).length;
        var nF = arr.length - nIf;
        html += '<div class="if-grp' + (closed ? " closed" : "") + '">'
          + '<div class="if-grp-h"><span class="if-caret">▾</span><span class="if-grp-t">' + (k === "out" ? "发出" : "接收") + '</span>'
          + '<span class="if-grp-c">IF ' + nIf + ' · FICD ' + nF + '</span></div>'
          + '<div class="if-list">'
          + arr.map(function(x){
              var it = x.i;
              var isFicd = x.src === "ficd";
              var otherRaw = x.other || "未填对方";
              var who = esc(otherRaw) + (x.other ? (/A6-AF/.test(x.other) ? '（功能）' : '（外部）') : '');
              var srcTag = isFicd
                ? '<span class="if-src ficd" title="UAS级功能接口信息表（FICD）">FICD</span>'
                : '<span class="if-src if" title="外部接口信息表（IF）">IF</span>';
              var extras = "";
              if (isFicd && x.ficd && x.ficd.origIf) extras += '<span class="if-tag" title="来自 A06 原接口">原 ' + esc(x.ficd.origIf) + '</span>';
              var nm = it.name || it.code || "";
              var ucTitle = x.ucs && x.ucs.length ? x.ucs.map(function(u){ return u.code + " " + u.name; }).join("；") : "";
              var tip = nm + (ucTitle ? " ｜ UC：" + ucTitle : "");
              if (isFicd && x.ficd) tip += " ｜ 类别：" + (x.ficd.cat || "—") + " · 类型：" + (x.ficd.type || "—");
              // 直接体现发出方 → 接收方：发出组「本功能 → 对方」，接收组「对方 → 本功能」
              var route = k === "out"
                ? "本功能 <b>→</b> " + who
                : who + " <b>→</b> 本功能";
              return '<div class="if-row' + (isFicd ? " ficd" : "") + '">' + srcTag
                + '<span class="if-name" title="' + esc(tip) + '">' + esc(nm) + '</span>'
                + extras
                + '<span class="if-route" title="' + esc(otherRaw) + '">' + route + '</span>'
                + '</div>';
            }).join("")
          + '</div></div>';
      });
      return html + '</div>';
    }

    function showDetail(id){
      var n = nodes[id]; if (!n) return;
      var d = document.getElementById("detail");
      d.innerHTML =
        '<div class="d-code">' + esc(n.code) + '</div>'
        + '<div class="d-name">' + esc(n.name) + '</div>'
        + '<div class="d-tags"><span class="bd">' + esc(n.level || "—") + '</span>'
        + (n.adjust ? '<span class="bd adj-' + (n.adjust === "修改" ? "m" : n.adjust === "新增" ? "a" : "n") + '">' + esc(n.adjust) + '</span>' : '')
        + (n.domains.length ? n.domains.map(function(x){ return '<span class="bd">' + esc(x) + '</span>'; }).join("") : '')
        + '</div>'
        + (n.gaps.length ? '<div class="d-gap"><b>数据缺口</b><ul>' + n.gaps.map(function(g){ return '<li>' + esc(g) + '</li>'; }).join("") + '</ul></div>' : '')
        + (n.parent ? sectionRO("所属一级功能", '<p>' + esc(n.parent.code + " " + n.parent.name) + '</p>') : '')
        + sectionEdit("def", "功能定义", n.def)
        + behBlock("承载行为", n.beh, "暂无承载行为")
        + behBlock("依赖行为", n.dep, "无依赖行为")
        + ((F.ifOut || F.ifIn) ? ifBlock("接口", n.ifAll, "无") : '')
        + (n.children.length ? sectionRO("下级功能（" + n.children.length + "）", ul(n.children.map(function(c){ return c.code + " " + c.name; }), "无")) : '');

      d.querySelectorAll(".if-grp-h").forEach(function(h){
        h.onclick = function(){ h.parentNode.classList.toggle("closed"); };
      });
      d.querySelectorAll(".mini-edit").forEach(function(btn){
        btn.onclick = function(){
          var sec = btn.closest(".d-sec");
          sec.querySelector(".ed-view").style.display = "none";
          sec.querySelector(".ed-form").style.display = "block";
          btn.style.display = "none";
        };
      });
      d.querySelectorAll(".ed-cancel").forEach(function(btn){
        btn.onclick = function(){
          var sec = btn.closest(".d-sec");
          sec.querySelector(".ed-view").style.display = "";
          sec.querySelector(".ed-form").style.display = "none";
          sec.querySelector(".mini-edit").style.display = "";
        };
      });
      d.querySelectorAll(".ed-save").forEach(function(btn){
        btn.onclick = function(){
          var key = btn.getAttribute("data-edit");
          var sec = btn.closest(".d-sec");
          saveField(id, key, sec.querySelector("textarea").value);
        };
      });
    }

    function showGapList(){
      var d = document.getElementById("detail");
      var flat = list.filter(function(n){ return n.gaps.length; });
      d.innerHTML = '<div class="d-name">数据缺口清单</div>'
        + '<div class="d-tags"><span class="bd bad">共 ' + flat.length + ' 条功能有缺口</span></div>'
        + flat.map(function(n){
            return '<div class="d-sec"><h5>' + esc(n.code + " " + n.name) + '</h5><ul class="d-list">'
              + n.gaps.map(function(g){ return '<li>' + esc(g) + '</li>'; }).join("") + '</ul></div>';
          }).join("")
        + '<div class="d-sec"><h5>本表字段情况</h5><ul class="d-list">'
        + fieldReport().map(function(x){ return '<li>' + (x.f ? "有 " : "缺 ") + esc(x.label) + '</li>'; }).join("")
        + '</ul></div>';
    }

    var onlyGap = false;
    render("", false);
    body.addEventListener("scroll", hideHover);
    if (window.__hoverMoveHandler) document.removeEventListener("mousemove", window.__hoverMoveHandler);
    window.__hoverMoveHandler = function(e){
      if (!hoverShown) return;
      var t = e.target;
      if (t && t.closest && (t.closest(".tcard") || t.closest("#funcHover"))) return;
      clearTimeout(hoverTimer);
      hideHoverSoon();
    };
    document.addEventListener("mousemove", window.__hoverMoveHandler);
    // UC 标签/标题点击：走记录视图
    if (window.__ucClickHandler) document.removeEventListener("click", window.__ucClickHandler, true);
    window.__ucClickHandler = function(e){
      var t = e.target;
      var hit = t && t.closest ? t.closest("[data-uc]") : null;
      if (hit){ e.stopPropagation(); e.preventDefault(); openUC(hit.getAttribute("data-uc")); }
    };
    document.addEventListener("click", window.__ucClickHandler, true);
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
      strip("v" + VER);
    }
  };

  /* 启动时先拉引用数据，再渲染树 */
  var _render = window.renderFunctionTree;
  window.renderFunctionTree = function(){
    if (typeof strip === "function") strip("v" + VER + " · 读取行为与场景用例…");
    loadRefs().then(function(){
      _render();
    }).catch(function(e){
      if (typeof strip === "function") strip("v" + VER + " · 引用数据读取失败：" + ((e && e.message) || e), true);
      _render();
    });
  };
})();
