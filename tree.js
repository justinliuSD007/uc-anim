/* ---------- 功能树视图 v2：A09 / A10，数据全部取自表字段 ---------- */
(function(){
  var VER = "0.9.113";
  var F = {}, nodes = {}, list = [], roots = [], orphans = [];
  var archView = "single";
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
        var f11 = { code: null, info: null, data: null, dir: null, type: null, cat: null, orig: null, sendFn: null, recvFn: null, sendP: null, recvP: null, party: null, uc: null };
        fs11.forEach(function(f){
          if (f.name === "接口编号") f11.code = f;
          if (f.name === "接口信息") f11.info = f;
          if (f.name === "承载数据") f11.data = f;
          if (f.name === "方向") f11.dir = f;
          if (f.name === "类型") f11.type = f;
          if (f.name === "接口类别") f11.cat = f;
          if (f.name === "原IF编号") f11.orig = f;
          if (f.name === "发出功能") f11.sendFn = f;
          if (f.name === "接收功能") f11.recvFn = f;
          if (f.name === "发出相关方") f11.sendP = f;
          if (f.name === "接收相关方") f11.recvP = f;
          if (f.name === "相关方") f11.party = f;
          if (f.name === "所属场景用例") f11.uc = f;
        });
        return loadAllRecords(t11v).then(function(recs11){
          recs11.forEach(function(r){
            // 新 schema：A11 只保留一个「相关方」字段 + 「方向」文本；旧 schema 的发出/接收相关方字段已移除
            var pns = linkText(r, f11.party);
            var dirs = plain(r, f11.dir).trim();
            var sp = linkText(r, f11.sendP), rp = linkText(r, f11.recvP);
            if (!sp.length && !rp.length && pns.length){
              var seg = dirs.split("→").map(function(x){ return x.trim(); });
              if (seg[0] === "GAC-A6") rp = pns.slice();
              else if (seg[1] === "GAC-A6") sp = pns.slice();
              else { sp = pns.slice(); rp = pns.slice(); }
            }
            REF.ficd[r.recordId] = {
              id: r.recordId,
              code: plain(r, f11.code).trim(),
              name: plain(r, f11.info).trim() || plain(r, f11.code).trim(),
              data: plain(r, f11.data).trim(),
              dir: plain(r, f11.dir).trim(),
              type: plain(r, f11.type).trim(),
              cat: plain(r, f11.cat).trim(),
              origIf: plain(r, f11.orig).trim(),
              sendFns: linkText(r, f11.sendFn),
              recvFns: linkText(r, f11.recvFn),
              sendParties: sp,
              recvParties: rp,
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
          var oitems = other ? String(other).split("、").map(function(t){
            var isFn = /^A6-AF/.test(t);
            return { name: isFn ? t.replace(/^A6-AF\S*\s+/, "") : t, fn: isFn };
          }) : [];
          arr.push({ kind: kind, i: it, other: oitems.map(function(o){ return o.name; }).join("、"), otherItems: oitems, ucs: ucs });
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
          var otherItems = [];
          function splitAdd(arr, fn){
            (arr || []).forEach(function(t){
              String(t || "").split(/[、,，]/).forEach(function(z){ z = z.trim(); if (z) otherItems.push({ name: partyName(z), fn: fn }); });
            });
          }
          if (kind === "out"){
            splitAdd(it.recvFns, true); splitAdd(it.recvParties, false);
          } else {
            splitAdd(it.sendFns, true); splitAdd(it.sendParties, false);
          }
          arr.push({ src: "ficd", kind: kind, i: { id: it.id, name: it.name, code: it.code }, other: otherItems.map(function(o){ return o.name; }).join("、"), otherItems: otherItems, ucs: ucs, ficd: it });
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
              var oitems = x.otherItems || null;
              var who = "";
              if (oitems && oitems.length){
                who = oitems.map(function(o){ return esc(o.name) + (o.fn ? '（功能）' : '（外部）'); }).join("、");
              } else if (x.other){
                who = esc(x.other) + (/A6-AF/.test(x.other) ? '（功能）' : '（外部）');
              } else {
                who = esc(otherRaw);
              }
              var srcTag = isFicd
                ? '<span class="if-src ficd" title="UAS级功能接口信息表（FICD）">FICD</span>'
                : '<span class="if-src if" title="外部接口信息表（IF）">IF</span>';
              var extras = "";
              if (isFicd && x.ficd && x.ficd.origIf) extras += '<span class="if-tag" title="对应 A06 接口">' + esc(x.ficd.origIf) + '</span>';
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

    /* ---------- 功能架构图（BDD 风格）：左侧上游 → 本功能 → 右侧下游；折线箭头 + 线上写承载数据 ---------- */
    /* ---------- 全系统总图：当前功能居中 → 直接相关按「发出/接收」分列左右 → 其余环绕外圈；块大小按连接数；直线直连不重合，跨中心的长线绕行 ---------- */
    function globalArchBlock(n){
      function shortP(t){ return String(t || "").replace(/^[A-Za-z0-9_-]+\s+/, ""); }
      function wrapPx(str, maxPx, fs){
        str = String(str || ""); var lines = [], cur = "", w = 0;
        for (var i = 0; i < str.length; i++){
          var ch = str.charAt(i), cw = ch.charCodeAt(0) > 255 ? fs : fs * 0.56;
          if (w + cw > maxPx && cur){ lines.push(cur); cur = ch; w = cw; } else { cur += ch; w += cw; }
        }
        if (cur) lines.push(cur); return lines.length ? lines : [""];
      }
      function tcut(str, k){ str = String(str || ""); return str.length > k ? str.slice(0, k - 1) + "…" : str; }

      /* ---- 1. 按 REF.ficd 现算聚合边（(from,to) 聚合，字段多值 split） ---- */
      var edges = {}, totalF = 0;
      Object.keys(REF.ficd).forEach(function(id){
        var it = REF.ficd[id]; if (!it) return; totalF++;
        var dirs = String(it.dir || "").split("→").map(function(x){ return x.trim(); });
        var leftP = dirs[0] && dirs[0] !== "GAC-A6" ? shortP(dirs[0]) : "";
        var rightP = dirs[1] && dirs[1] !== "GAC-A6" ? shortP(dirs[1]) : "";
        function sp(a){ var o = []; (a || []).forEach(function(t){ String(t || "").split(/[、,，]/).forEach(function(z){ z = z.trim(); if (z) o.push(z); }); }); return o; }
        var sfn = sp(it.sendFns), rfn = sp(it.recvFns);
        var froms = sfn.length ? sfn.map(function(t){ return t.split(" ")[0]; }) : (leftP ? [leftP] : sp(it.sendParties).map(shortP));
        var tos = rfn.length ? rfn.map(function(t){ return t.split(" ")[0]; }) : (rightP ? [rightP] : sp(it.recvParties).map(shortP));
        froms.forEach(function(a){ tos.forEach(function(b){ if (!a || !b || a === b) return; var k = a + "|" + b; (edges[k] = edges[k] || { from: a, to: b, items: [] }).items.push(it); }); });
      });
      var fn = {}; list.forEach(function(x){ if (x.level === "二级功能") fn[x.code] = x; });
      var cur = n.code;
      var fns = Object.keys(fn).sort();
      var pset = {}; Object.keys(edges).forEach(function(k){ var e = edges[k]; if (!fn[e.from]) pset[e.from] = 1; if (!fn[e.to]) pset[e.to] = 1; });
      var parties = Object.keys(pset).sort();
      var allCodes = fns.concat(parties);
      var deg = {}; allCodes.forEach(function(c){ deg[c] = 0; });
      Object.keys(edges).forEach(function(k){ var e = edges[k]; if (deg[e.from] != null) deg[e.from]++; if (deg[e.to] != null) deg[e.to]++; });
      var curIsFn = !!fn[cur];
      var rel = {};
      Object.keys(edges).forEach(function(k){ var e = edges[k]; if (e.from === cur) rel[e.to] = 1; else if (e.to === cur) rel[e.from] = 1; });

      /* ---- 2. 块大小：随连接数放大（当前块与其余块同一规则，仅高亮边框） ---- */
      var GAP = 12;                     // 圆周上两锚点之间留给相邻块的间隔
      var SZ = {};
      allCodes.forEach(function(code){
        var s = 1 + Math.min(0.55, deg[code] / 60);
        if (fn[code]){
          var w = 88 * s, fs = 10.5 * s;
          var lines = wrapPx(fn[code].name, w - 14, fs);
          SZ[code] = { w: w, h: 26 * s + Math.max(1, lines.length) * 12 * s, s: s, fs: fs, cf: 9.5 * s, lines: lines, isFn: true };
        } else {
          SZ[code] = { w: 88 * s, h: 26 * s, s: s, fs: 11.5 * s, cf: 0, lines: [], isFn: false };
        }
      });

      /* ---- 3. 环序：收到（→当前）在左、发出（当前→）在右；其余按编号分上下两段 ---- */
      var outSet = {}, inSet = {};
      Object.keys(edges).forEach(function(k){ var e = edges[k]; if (e.from === cur) outSet[e.to] = 1; if (e.to === cur) inSet[e.from] = 1; });
      var ringCodes = allCodes.filter(function(c){ return !(c === cur && curIsFn); });
      var right = ringCodes.filter(function(c){ return outSet[c]; }).sort();
      var left = ringCodes.filter(function(c){ return inSet[c] && !outSet[c]; }).sort();
      var rest = ringCodes.filter(function(c){ return !outSet[c] && !inSet[c]; }).sort();
      function wt(c, th){
        var s = SZ[c];
        if (th == null) return Math.max(s.w, s.h) + GAP;
        return Math.abs(s.w * Math.sin(th)) + Math.abs(s.h * Math.cos(th)) + GAP;
      }
      function sumW(a){ var t = 0; a.forEach(function(c){ t += wt(c, null); }); return t; }
      var wR = sumW(right), wL = sumW(left), wRest = sumW(rest);
      var S = wR + wL + wRest;
      var split = 0, accW = 0;
      for (; split < rest.length; split++){ if (accW + wt(rest[split], null) / 2 > wRest / 2) break; accW += wt(rest[split], null); }
      var restA = rest.slice(0, split), restB = rest.slice(split);
      var seq = right.concat(restA, left, restB);
      var ang = {}, accA = 0;
      seq.forEach(function(c){ var wq = wt(c, null); ang[c] = -Math.PI * wR / S + 2 * Math.PI * (accA + wq / 2) / S; accA += wq; });
      // 先粗排，再按每块的「切向投影宽」迭代收紧角度（左右对称，间距均匀）
      for (var ai = 0; ai < 12; ai++){
        var tt = 0, wr2 = 0;
        seq.forEach(function(c){ tt += wt(c, ang[c]); });
        right.forEach(function(c){ wr2 += wt(c, ang[c]); });
        var a0i = -Math.PI * wr2 / tt, ac2 = 0;
        seq.forEach(function(c){ var wq = wt(c, ang[c]); ang[c] = a0i + 2 * Math.PI * (ac2 + wq / 2) / tt; ac2 += wq; });
      }

      /* ---- 4. 凸环布局：每块沿自己的方向居中放在半径 R 的圆外，离圆心最近的点正好落在圆上 → 锚点—锚点的弦只在圆内走，不碰任何环上块 ---- */
      var centerRect = null;
      if (curIsFn){ var cs0 = SZ[cur]; centerRect = { x: -cs0.w / 2, y: -cs0.h / 2, w: cs0.w, h: cs0.h }; }
      function centerDist(th, w, h, Rr){
        var ux = Math.cos(th), uy = Math.sin(th), lo = 0, hi = Rr + Math.hypot(w, h) + 4;
        for (var k = 0; k < 36; k++){
          var mid = (lo + hi) / 2, cx = mid * ux, cy = mid * uy;
          var dx = Math.max(Math.abs(cx) - w / 2, 0), dy = Math.max(Math.abs(cy) - h / 2, 0);
          if (Math.hypot(dx, dy) >= Rr) hi = mid; else lo = mid;
        }
        return hi;
      }
      function placeRing(Rr){
        var m = {};
        seq.forEach(function(c){
          var s = SZ[c], th = ang[c], d = centerDist(th, s.w, s.h, Rr);
          m[c] = { x: d * Math.cos(th) - s.w / 2, y: d * Math.sin(th) - s.h / 2, w: s.w, h: s.h };
        });
        return m;
      }
      function boxOverlap(a, b, gap){
        return a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
      }
      var R = S / (2 * Math.PI), ringPos = null;
      for (var iter = 0; iter < 400; iter++){
        ringPos = placeRing(R);
        var bad = false;
        for (var i = 0; i < seq.length && !bad; i++){
          var ra = ringPos[seq[i]];
          for (var j = i + 1; j < seq.length; j++){ if (boxOverlap(ra, ringPos[seq[j]], 4)){ bad = true; break; } }
        }
        if (!bad && centerRect){
          for (var k2 = 0; k2 < seq.length; k2++){ if (boxOverlap(ringPos[seq[k2]], centerRect, 8)){ bad = true; break; } }
        }
        if (!bad) break;
        R *= 1.04;
      }
      var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
      seq.forEach(function(c){ var r = ringPos[c]; minX = Math.min(minX, r.x); minY = Math.min(minY, r.y); maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h); });
      if (centerRect){ minX = Math.min(minX, centerRect.x); minY = Math.min(minY, centerRect.y); maxX = Math.max(maxX, centerRect.x + centerRect.w); maxY = Math.max(maxY, centerRect.y + centerRect.h); }
      var PAD = 16, W = Math.ceil(maxX - minX) + PAD * 2, H = Math.ceil(maxY - minY) + PAD * 2;
      var ox = PAD - minX, oy = PAD - minY, pos = {};
      seq.forEach(function(c){
        var r = ringPos[c], s = SZ[c], x = r.x + ox, y = r.y + oy;
        pos[c] = { x: x, y: y, w: s.w, h: s.h, cx: x + s.w / 2, cy: y + s.h / 2, isFn: s.isFn, fs: s.fs, cf: s.cf, lines: s.lines, s: s.s };
      });
      if (curIsFn){
        var sC = SZ[cur], xc = centerRect.x + ox, yc = centerRect.y + oy;
        pos[cur] = { x: xc, y: yc, w: sC.w, h: sC.h, cx: xc + sC.w / 2, cy: yc + sC.h / 2, isFn: true, fs: sC.fs, cf: sC.cf, lines: sC.lines, s: sC.s };
      }
      if (centerRect){ centerRect = { x: centerRect.x + ox, y: centerRect.y + oy, w: centerRect.w, h: centerRect.h }; }
      /* 环上每块离圆心最近的点就是它的锚点（在圆上）：锚点—锚点的弦只在圆内走，不会碰到任何环上块 */
      var anc = {};
      seq.forEach(function(c){
        var r = ringPos[c];
        var ax0 = (0 < r.x) ? r.x : (0 > r.x + r.w) ? r.x + r.w : 0;
        var ay0 = (0 < r.y) ? r.y : (0 > r.y + r.h) ? r.y + r.h : 0;
        anc[c] = { x: ax0 + ox, y: ay0 + oy };
      });
      var curRect = centerRect || (curIsFn ? pos[cur] : null);

      /* ---- 5. 连线：环上块连各自圆上锚点（弦只在圆内 → 不穿块）；当前块从边界放射直连；双向对反向折一下防重合；穿过中心块的长弦沿外扩框角点绕行 ---- */
      function rayExit(px, py, qx, qy, r){
        var dx = qx - px, dy = qy - py;
        var tx = dx > 1e-9 ? (r.x + r.w - px) / dx : dx < -1e-9 ? (r.x - px) / dx : 1e9;
        var ty = dy > 1e-9 ? (r.y + r.h - py) / dy : dy < -1e-9 ? (r.y - py) / dy : 1e9;
        var t = Math.min(tx, ty);
        if (!(t > 0) || t > 1e9) t = 0;
        return { x: px + dx * t, y: py + dy * t };
      }
      function segHitsRect(x1, y1, x2, y2, r, pad){
        var minx = r.x - pad, maxx = r.x + r.w + pad, miny = r.y - pad, maxy = r.y + r.h + pad;
        var dx = x2 - x1, dy = y2 - y1, t0 = 0, t1 = 1;
        var p = [-dx, dx, -dy, dy], q = [x1 - minx, maxx - x1, y1 - miny, maxy - y1];
        for (var i = 0; i < 4; i++){
          if (Math.abs(p[i]) < 1e-9){ if (q[i] < 0) return false; }
          else {
            var tq = q[i] / p[i];
            if (p[i] < 0){ if (tq > t1) return false; if (tq > t0) t0 = tq; }
            else { if (tq < t0) return false; if (tq < t1) t1 = tq; }
          }
        }
        return t1 - t0 > 1e-6;
      }
      function detourIdx(A, B, cr, pad){
        var r = { x: cr.x - pad, y: cr.y - pad, w: cr.w + pad * 2, h: cr.h + pad * 2 };
        var c4 = [{ x: r.x, y: r.y }, { x: r.x + r.w, y: r.y }, { x: r.x + r.w, y: r.y + r.h }, { x: r.x, y: r.y + r.h }];
        var rs = { x: r.x + 0.5, y: r.y + 0.5, w: r.w - 1, h: r.h - 1 };
        function ok(a, b){ return !segHitsRect(a.x, a.y, b.x, b.y, rs, 0); }
        function dl(a, b){ return Math.hypot(a.x - b.x, a.y - b.y); }
        var best = null, bl = 1e18, i, j, c, l;
        for (i = 0; i < 4; i++){
          c = c4[i];
          if (ok(A, c) && ok(c, B)){ l = dl(A, c) + dl(c, B); if (l < bl){ bl = l; best = [i]; } }
        }
        if (!best){
          for (i = 0; i < 4; i++) for (j = 0; j < 4; j++){
            if (i === j) continue;
            var c1 = c4[i], c2 = c4[j];
            if (ok(A, c1) && ok(c1, c2) && ok(c2, B)){ l = dl(A, c1) + dl(c1, c2) + dl(c2, B); if (l < bl){ bl = l; best = [i, j]; } }
          }
        }
        return best || [];
      }
      // 绕行点：同一个中心块角点会被多条线使用，按使用顺序沿对角向外错开 11px，避免共线重合
      var cornerUse = [0, 0, 0, 0];
      function cornerPoint(idx, lane){
        var cr = centerRect, pp = 10, x1 = cr.x - pp, y1 = cr.y - pp, x2 = cr.x + cr.w + pp, y2 = cr.y + cr.h + pp;
        var c = [{ x: x1, y: y1, sx: -1, sy: -1 }, { x: x2, y: y1, sx: 1, sy: -1 }, { x: x2, y: y2, sx: 1, sy: 1 }, { x: x1, y: y2, sx: -1, sy: 1 }][idx];
        var o = lane * 11 / Math.SQRT2;
        return { x: c.x + c.sx * o, y: c.y + c.sy * o };
      }

      var recs = [];
      Object.keys(edges).forEach(function(k){
        var e = edges[k], A = pos[e.from], B = pos[e.to]; if (!A || !B) return;
        var isHi = e.from === cur || e.to === cur;
        var rev = !!edges[e.to + "|" + e.from];
        var isV = rev && !(e.from < e.to);
        var pts, vinfo = null, gates = [];
        if (isHi){
          var oth = e.from === cur ? e.to : e.from, OA = anc[oth];
          var ep = rayExit(pos[cur].cx, pos[cur].cy, OA.x, OA.y, curRect);
          if (e.from === cur) pts = [ep, OA]; else pts = [OA, ep];
          if (isV){
            var vx = OA.x - ep.x, vy = OA.y - ep.y, vl = Math.hypot(vx, vy) || 1;
            var mv = { x: (ep.x + OA.x) / 2 - vy / vl * 14, y: (ep.y + OA.y) / 2 + vx / vl * 14 };
            pts = e.from === cur ? [ep, mv, OA] : [OA, mv, ep];
          }
        } else {
          var pA = anc[e.from], pB = anc[e.to];
          pts = [pA, pB];
          if (isV){
            // 双向对：反向在弦中点朝圆心方向折一下（折点仍在圆内 → 不碰环上块；两端方向都朝圆内 → 不碰自身块）
            var mxv = (pA.x + pB.x) / 2 - ox, myv = (pA.y + pB.y) / 2 - oy;
            var mlv = Math.hypot(mxv, myv) || 1, dshift = Math.min(26, mlv * 0.25);
            var mvv = { x: ox + mxv - mxv / mlv * dshift, y: oy + myv - myv / mlv * dshift };
            pts = [pA, mvv, pB];
            vinfo = { A: pA, B: pB };
          }
          // 非「当前」边的弦若穿过中心块：沿中心块外扩框的角点绕行
          if (centerRect){
            var outPts = [pts[0]];
            for (var qi = 1; qi < pts.length; qi++){
              var qa = outPts[outPts.length - 1], qb = pts[qi];
              if (segHitsRect(qa.x, qa.y, qb.x, qb.y, centerRect, 6)){
                var idxs = detourIdx(qa, qb, centerRect, 10);
                for (var zi = 0; zi < idxs.length; zi++){
                  var ln = cornerUse[idxs[zi]]++;
                  gates.push({ pi: outPts.length, idx: idxs[zi], lane: ln });
                  outPts.push(cornerPoint(idxs[zi], ln));
                }
              }
              outPts.push(qb);
            }
            pts = outPts;
          }
        }
        recs.push({ e: e, isHi: isHi, isV: isV, pts: pts, gates: gates, v: vinfo, sg: null });
      });

      /* ---- 5b. 局部修线：折点/绕行点偶尔会与别的线共线重合 → 换折点、换绕行点，直到没有一般方向的共线重合 ---- */
      function ov1(s, t){
        var ax = s[2] - s[0], ay = s[3] - s[1], bx = t[2] - t[0], by = t[3] - t[1];
        var la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
        if (la < 0.5 || lb < 0.5) return 0;
        if (Math.abs(ax * by - ay * bx) / (la * lb) > 1e-3) return 0;
        var ux = ax / la, uy = ay / la;
        var p1 = Math.min(s[0] * ux + s[1] * uy, s[2] * ux + s[3] * uy), p2 = Math.max(s[0] * ux + s[1] * uy, s[2] * ux + s[3] * uy);
        var q1 = Math.min(t[0] * ux + t[1] * uy, t[2] * ux + t[3] * uy), q2 = Math.max(t[0] * ux + t[1] * uy, t[2] * ux + t[3] * uy);
        var lo = Math.max(p1, q1), hi = Math.min(p2, q2);
        if (hi - lo <= 1.5) return 0;
        var um = (lo + hi) / 2;
        var sx = s[0] + (um - (s[0] * ux + s[1] * uy)) * ux, sy = s[1] + (um - (s[0] * ux + s[1] * uy)) * uy;
        var tx = t[0] + (um - (t[0] * ux + t[1] * uy)) * ux, ty = t[1] + (um - (t[0] * ux + t[1] * uy)) * uy;
        return Math.hypot(tx - sx, ty - sy) <= 0.8 ? hi - lo : 0;
      }
      function ovSeg(s, t){ var a = ov1(s, t), b = ov1(t, s); return a > b ? a : b; }
      function segsOf(pts){ var o = []; for (var i = 1; i < pts.length; i++) o.push([+pts[i - 1].x.toFixed(1), +pts[i - 1].y.toFixed(1), +pts[i].x.toFixed(1), +pts[i].y.toFixed(1)]); return o; }
      function findOv(){
        for (var i = 0; i < recs.length; i++) for (var j = i + 1; j < recs.length; j++){
          var A = recs[i].sg, B = recs[j].sg;
          for (var p = 0; p < A.length; p++) for (var q = 0; q < B.length; q++) if (ovSeg(A[p], B[q]) > 1.5) return [i, j];
        }
        return null;
      }
      function ovOthers(ri, sg){
        for (var i = 0; i < recs.length; i++){
          if (i === ri) continue;
          var B = recs[i].sg;
          for (var p = 0; p < sg.length; p++) for (var q = 0; q < B.length; q++) if (ovSeg(sg[p], B[q]) > 1.5) return true;
        }
        return false;
      }
      function pathOK(pts){
        for (var i = 1; i < pts.length; i++){
          var a = pts[i - 1], b = pts[i];
          if (centerRect && segHitsRect(a.x, a.y, b.x, b.y, centerRect, 4)) return false;
          if (i < pts.length - 1 && Math.hypot(b.x - ox, b.y - oy) > R - 2) return false;
        }
        return true;
      }
      function gateCands(rec){
        var out = [], adds = [1, 2, 3, 5, 8, 12];
        for (var gi = 0; gi < rec.gates.length; gi++){
          var gt = rec.gates[gi];
          for (var ai = 0; ai < adds.length; ai++){
            var np = rec.pts.slice();
            np[gt.pi] = cornerPoint(gt.idx, gt.lane + adds[ai]);
            out.push(np);
          }
        }
        return out;
      }
      function vCands(rec){
        var pA = rec.v.A, pB = rec.v.B, out = [];
        var mx = (pA.x + pB.x) / 2, my = (pA.y + pB.y) / 2;
        var dx = pB.x - pA.x, dy = pB.y - pA.y, dl = Math.hypot(dx, dy) || 1;
        var px = -dy / dl, py = dx / dl;
        var cx = ox - mx, cy = oy - my, cl = Math.hypot(cx, cy) || 1;
        var nx = cx / cl, ny = cy / cl;
        var sh = [[26, 0], [44, 0], [64, 0], [90, 0], [18, 0], [26, 26], [26, -26], [44, 26], [44, -26], [64, 26], [64, -26], [26, 48], [26, -48], [44, 48], [44, -48], [70, 36], [70, -36], [90, 30], [90, -30], [18, 26], [18, -26], [36, 0], [52, 30], [52, -30]];
        for (var si = 0; si < sh.length; si++){
          var m = { x: mx + nx * sh[si][0] + px * sh[si][1], y: my + ny * sh[si][0] + py * sh[si][1] };
          if (Math.hypot(m.x - ox, m.y - oy) >= R - 2) continue;
          out.push([pA, m, pB]);
        }
        return out;
      }
      recs.forEach(function(r){ r.sg = segsOf(r.pts); });
      for (var rnd = 0; rnd < 260; rnd++){
        var hit = findOv();
        if (!hit) break;
        var fixed = false;
        for (var sd = 0; sd < 2 && !fixed; sd++){
          var ridx = sd ? hit[1] : hit[0], rrec = recs[ridx];
          if (rrec.isHi) continue;
          var rcands = gateCands(rrec).concat(rrec.v ? vCands(rrec) : []);
          for (var ci = 0; ci < rcands.length; ci++){
            if (!pathOK(rcands[ci])) continue;
            var rsg = segsOf(rcands[ci]);
            if (ovOthers(ridx, rsg)) continue;
            rrec.pts = rcands[ci]; rrec.sg = rsg; fixed = true; break;
          }
        }
        if (!fixed) break;
      }

      var dimPaths = [], hiPaths = [], hiInfo = [];
      recs.forEach(function(rec){
        var e = rec.e, pts = rec.pts, isHi = rec.isHi;
        var d = "M " + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
        for (var pi = 1; pi < pts.length; pi++) d += " L " + pts[pi].x.toFixed(1) + " " + pts[pi].y.toFixed(1);
        var last = pts[pts.length - 1], prev = pts[pts.length - 2];
        var ux = last.x - prev.x, uy = last.y - prev.y, ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
        var tipCol = isHi ? (e.from === cur ? "#42469A" : "#2E7D32") : "#9BA8C0";
        var tip = '<polygon points="' + last.x.toFixed(1) + ',' + last.y.toFixed(1) + ' ' + (last.x - ux * 7 - uy * 3.3).toFixed(1) + ',' + (last.y - uy * 7 + ux * 3.3).toFixed(1) + ' ' + (last.x - ux * 7 + uy * 3.3).toFixed(1) + ',' + (last.y - uy * 7 - ux * 3.3).toFixed(1) + '" fill="' + tipCol + '"/>';
        var title = '<title>' + esc(e.from + " → " + e.to + "：" + e.items.length + " 条 FICD\n" + e.items.slice(0, 8).map(function(it){ return (it.code || "") + " " + (it.data || it.name || ""); }).join("\n")) + '</title>';
        if (isHi){
          var col = e.from === cur ? "#42469A" : "#2E7D32";
          hiPaths.push('<g>' + title + '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="1.3" stroke-linejoin="round"/>' + tip + '</g>');
          var other = e.from === cur ? e.to : e.from, o = pos[other], cpos = pos[cur];
          var lls = e.items.length > 4 ? [e.items.length + " 条 FICD"] : e.items.map(function(it){ return it.data || String(it.name || "").replace(/^FICD[-\w]*\s+/, ""); });
          hiInfo.push({ ang: Math.atan2(o.cy - cpos.cy, o.cx - cpos.cx), lls: lls, col: e.from === cur ? "#33397F" : "#1F6D31", other: other });
        } else {
          dimPaths.push('<g>' + title + '<path d="' + d + '" fill="none" stroke="#B6C0D2" stroke-width="0.9" opacity="0.26" stroke-linejoin="round"/>' + tip + '</g>');
        }
      });

      /* 高亮线的承载数据：沿各自的放射线，用多条候选半径带贪心避让（标签都在圆内 → 不会压到方块） */
      var bandT = [0.62, 0.50, 0.74, 0.86, 0.42, 0.68, 0.56, 0.80];
      var labels = [], placedL = [];
      function lblw(s){ var w = 0; for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 255 ? 9.6 : 5.4; return w; }
      hiInfo.forEach(function(h){ h.ang = Math.atan2(anc[h.other].y - pos[cur].cy, anc[h.other].x - pos[cur].cx); });
      hiInfo.sort(function(a, b){ return a.ang - b.ang; });
      hiInfo.forEach(function(h, i){
        var cpos = pos[cur], OA = anc[h.other], nl = h.lls.length;
        var wmax = 0; h.lls.forEach(function(ln){ wmax = Math.max(wmax, lblw(ln)); });
        var bw = wmax + 10, bh = nl * 11.5 + 4, pick = 0, pickScore = 1e18;
        for (var bi = 0; bi < bandT.length; bi++){
          var tt = bandT[bi], lx0 = cpos.cx + (OA.x - cpos.cx) * tt, ly0 = cpos.cy + (OA.y - cpos.cy) * tt;
          var bx = lx0 - bw / 2, by = ly0 - bh / 2, sc = 0;
          for (var pi = 0; pi < placedL.length; pi++){
            var q = placedL[pi];
            var ix = Math.min(bx + bw, q.x + q.w) - Math.max(bx, q.x);
            var iy = Math.min(by + bh, q.y + q.h) - Math.max(by, q.y);
            if (ix > -6 && iy > -3) sc += (Math.max(0, ix + 6) + 1) * (Math.max(0, iy + 3) + 1);
          }
          if (sc === 0){ pick = bi; pickScore = 0; break; }
          if (sc < pickScore){ pickScore = sc; pick = bi; }
        }
        var t = bandT[pick], lx = cpos.cx + (OA.x - cpos.cx) * t, ly = cpos.cy + (OA.y - cpos.cy) * t;
        placedL.push({ x: lx - bw / 2, y: ly - bh / 2, w: bw, h: bh });
        labels.push('<g class="arch-label">' + h.lls.map(function(ln, k2){
          return '<text class="lbl" x="' + lx.toFixed(1) + '" y="' + (ly + 3.5 + (k2 - (nl - 1) / 2) * 11.5).toFixed(1) + '" font-size="9.5" font-weight="600" fill="' + h.col + '" text-anchor="middle" paint-order="stroke" stroke="#FBF9F3" stroke-width="3" stroke-linejoin="round">' + esc(ln) + '</text>';
        }).join("") + '</g>');
      });

      /* ---- 6. 画块 ---- */
      var blocks = [];
      allCodes.forEach(function(code){
        var p = pos[code]; if (!p) return;
        if (p.isFn){
          var isCur = code === cur, unrel = !isCur && !rel[code];
          var lines = p.lines || [], lh = 12 * p.s, th = lines.length * lh + 13 * p.s, ty = p.y + (p.h - th) / 2;
          blocks.push('<g class="arch-node" data-code="' + esc(code) + '"' + (unrel ? ' opacity="0.32"' : '') + '><title>' + esc(code + " " + fn[code].name + "（" + deg[code] + " 对关系）") + '</title>'
            + (isCur ? '<rect x="' + (p.x - 3).toFixed(1) + '" y="' + (p.y - 3).toFixed(1) + '" width="' + (p.w + 6).toFixed(1) + '" height="' + (p.h + 6).toFixed(1) + '" rx="' + (8 * p.s).toFixed(1) + '" fill="none" stroke="#42469A" stroke-opacity="0.4" stroke-width="2.2"/>' : '')
            + '<rect x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" width="' + p.w.toFixed(1) + '" height="' + p.h.toFixed(1) + '" rx="' + (5 * p.s).toFixed(1) + '" fill="' + (isCur ? "#C9DCF7" : rel[code] ? "#DCEBFF" : "#E9F1FC") + '" stroke="' + (isCur ? "#244C82" : "#2E5A96") + '" stroke-width="' + (isCur ? 2.2 : rel[code] ? 1.5 : 1.2) + '"/>'
            + '<text x="' + (p.x + 8 * p.s).toFixed(1) + '" y="' + (ty + 10 * p.s).toFixed(1) + '" font-size="' + p.cf.toFixed(1) + '" fill="#5A6E8C">' + esc(code) + '</text>'
            + lines.map(function(ln, ii){ return '<text x="' + (p.x + 8 * p.s).toFixed(1) + '" y="' + (ty + 22 * p.s + ii * lh).toFixed(1) + '" font-size="' + p.fs.toFixed(1) + '" font-weight="600" fill="#1B2B45">' + esc(ln) + '</text>'; }).join("")
            + '</g>');
        } else {
          blocks.push('<g class="arch-node" data-code="' + esc(code) + '"' + (rel[code] ? '' : ' opacity="0.32"') + '><title>' + esc(code + "（" + deg[code] + " 对关系）") + '</title>'
            + '<rect x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" width="' + p.w.toFixed(1) + '" height="' + p.h.toFixed(1) + '" rx="' + (5 * p.s).toFixed(1) + '" fill="' + (rel[code] ? "#DCEBFF" : "#E9F6EC") + '" stroke="#6BAF80" stroke-width="1.2"/>'
            + '<text x="' + (p.x + 9 * p.s).toFixed(1) + '" y="' + (p.cy + 4 * p.s).toFixed(1) + '" font-size="' + (11.5 * p.s).toFixed(1) + '" font-weight="600" fill="#1E5E33">' + esc(tcut(code, 8)) + '</text></g>');
        }
      });

      var sub = "全系统 · " + fns.length + " 个二级功能 · " + parties.length + " 个相关方 · " + Object.keys(edges).length + " 对关系（" + totalF + " 条 FICD）｜当前功能居中 · 块大小按连接数";
      var fx = curIsFn ? pos[cur].cx : W / 2, fy = curIsFn ? pos[cur].cy : H / 2;
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" data-fit="window" style="display:block;width:' + W + 'px;max-width:none;height:auto;margin:0">' + dimPaths.join("") + blocks.join("") + hiPaths.join("") + labels.join("") + '</svg>';
      return '<div class="d-sec ro archsec">' + archHead(sub)
        + '<div class="arch-wrap" title="点击放大查看" data-fx="' + fx.toFixed(1) + '" data-fy="' + fy.toFixed(1) + '" style="max-height:520px;overflow:auto">' + svg + '</div>'
        + '<div class="arch-legend"><span><i class="arch-sw cur"></i>当前功能</span><span><i class="arch-sw rel"></i>相关功能</span><span><i class="arch-sw func"></i>其他功能</span><span><i class="arch-sw party"></i>相关方（外部）</span>'
        + '<span style="color:#2E7D32">——▶ 流入当前功能</span><span style="color:#42469A">——▶ 当前功能发出</span>'
        + '<span>块越大 = 关系越多 · 当前功能居中，相关功能按收/发分列左右，其余环绕外圈 · 直线直连不重合并避开方块，跨中心时绕行 · 高亮线标承载数据 · 已自动滚到当前功能，点空白处放大可看全图</span></div>'
        + '</div>';
    }

    function archHead(sub){
      var tabs = '<span class="arch-tabs"><span class="arch-tab' + (archView === "single" ? " on" : "") + '" data-v="single">单功能</span><span class="arch-tab' + (archView === "global" ? " on" : "") + '" data-v="global">总图</span></span>';
      return '<h5><span class="sec-t">功能架构图（FICD）</span>' + tabs + '<span class="arch-zoom" role="button" title="点开放大查看">⤢ 放大</span></h5>';
    }

    function archBlock(n){
      if (archView === "global") return globalArchBlock(n);
      var outs = (n.ficdOutIds || []).map(function(id){ return REF.ficd[id]; }).filter(Boolean);
      var ins = (n.ficdInIds || []).map(function(id){ return REF.ficd[id]; }).filter(Boolean);
      function uniq(arr){ var seen = {}; return arr.filter(function(x){ if (seen[x.id]) return false; seen[x.id] = 1; return true; }); }
      outs = uniq(outs); ins = uniq(ins);
      if (!outs.length && !ins.length) return "";
      function shortParty(t){ return String(t || "").replace(/^[A-Za-z0-9_-]+\s+/, ""); }
      function collect(items, dir){
        var map = {}, order = [];
        items.forEach(function(it){
          var targets = dir === "out"
            ? (it.recvFns.length ? it.recvFns : it.recvParties)
            : (it.sendFns.length ? it.sendFns : it.sendParties);
          var flat = [];
          targets.forEach(function(t){ String(t || "").split(/[、,，]/).forEach(function(z){ z = z.trim(); if (z) flat.push(z); }); });
          flat.forEach(function(t){
            var isFn = /^A6-AF/.test(t);
            var nm = isFn ? t : shortParty(t);
            if (!map[nm]){ map[nm] = { name: nm, isFn: isFn, items: [] }; order.push(nm); }
            if (!map[nm].items.some(function(x){ return x.id === it.id; })) map[nm].items.push(it);
          });
        });
        return order.map(function(k){ return map[k]; }).sort(function(a, b){
          if (a.isFn !== b.isFn) return a.isFn ? -1 : 1;
          return a.name.localeCompare(b.name, "zh-Hans-CN", { numeric: true });
        });
      }
      var left = collect(ins, "in");    // 上游：其他功能/相关方 → 本功能
      var right = collect(outs, "out"); // 下游：本功能 → 其他功能/相关方
      if (!left.length && !right.length) return "";

      function tcut(str, k){ str = String(str || ""); return str.length > k ? str.slice(0, k - 1) + "…" : str; }
      function label(it){ return it.data || String(it.name || "").replace(/^FICD[-\w]*\s+/, "") || it.code || ""; }
      function wrapPx(str, maxPx, fs){
        str = String(str || "");
        var lines = [], cur = "", w = 0;
        for (var i = 0; i < str.length; i++){
          var ch = str.charAt(i), cw = ch.charCodeAt(0) > 255 ? fs : fs * 0.56;
          if (w + cw > maxPx && cur){ lines.push(cur); cur = ch; w = cw; }
          else { cur += ch; w += cw; }
        }
        if (cur) lines.push(cur);
        return lines.length ? lines : [""];
      }
      function measurePx(str, fs){ var w = 0; for (var i = 0; i < str.length; i++) w += str.charCodeAt(i) > 255 ? fs : fs * 0.56; return w; }
      function splitLabel(str, maxChars){
        str = String(str || "");
        if (str.length <= maxChars) return [str];
        var n = Math.ceil(str.length / maxChars), per = Math.ceil(str.length / n), out = [];
        for (var i = 0; i < str.length; i += per) out.push(str.slice(i, i + per));
        return out;
      }

      var PAD = 4, LW = 126, CW = 146, RW = 126, GAP = 128;
      var xL = PAD, xC = xL + LW + GAP, xR = xC + CW + GAP;
      var W = xR + RW + PAD;
      var MAXAG = 10, ARROW_GAP = 34;

      left.concat(right).forEach(function(g){
        g.agg = g.items.length > MAXAG;
        g.arrows = g.agg ? 1 : g.items.length;
        g.nmLines = g.isFn ? wrapPx(g.name.replace(/^\S+\s+/, ""), LW - 16, 11.5) : [];
        var th = g.isFn ? (30 + Math.max(0, g.nmLines.length - 1) * 13 + 8) : 28;
        g.h = g.arrows > 1 ? Math.max(th, (g.arrows - 1) * ARROW_GAP + 42) : th;
      });

      var lh = 0, rh = 0;
      left.forEach(function(g, i){ lh += g.h + (i ? 10 : 0); });
      right.forEach(function(g, i){ rh += g.h + (i ? 10 : 0); });
      var cLines = wrapPx(n.name, CW - 24, 12.5);
      var cH0 = 38 + (cLines.length - 1) * 16;
      var nL = 0, nR = 0;
      left.forEach(function(g){ nL += g.arrows; });
      right.forEach(function(g){ nR += g.arrows; });
      var H = Math.max(lh, rh) + 10;
      var ly0 = (H - lh) / 2, ry0 = (H - rh) / 2;
      var yy = ly0; left.forEach(function(g){ g.y = yy; yy += g.h + 10; });
      yy = ry0; right.forEach(function(g){ g.y = yy; yy += g.h + 10; });

      // 每条箭头在块上的 y（by）；中心块覆盖所有 by，连线水平直连 → 不拐弯、不交叉
      var lArr = [], rArr = [];
      left.forEach(function(g){
        for (var i = 0; i < g.arrows; i++) lArr.push({ g: g, i: i, by: g.y + g.h / 2 + (i - (g.arrows - 1) / 2) * ARROW_GAP });
      });
      right.forEach(function(g){
        for (var i = 0; i < g.arrows; i++) rArr.push({ g: g, i: i, by: g.y + g.h / 2 + (i - (g.arrows - 1) / 2) * ARROW_GAP });
      });
      // 左右线分“行”：左侧箭头落 34 的偶数倍行、右侧落奇数倍行 → 两侧任意两线至少差 17px，不会同高对穿
      var GRID = 34;
      function snapColumn(arr, rightSide){
        var prevBottom = -1e9;
        arr.forEach(function(g){
          var odd = g.arrows % 2 === 1;
          var residue = rightSide ? (odd ? 17 : 0) : (odd ? 0 : 17);
          var c = g.y + g.h / 2;
          var nc = residue + GRID * Math.round((c - residue) / GRID);
          var ny = nc - g.h / 2;
          while (ny < prevBottom + 8){ nc += GRID; ny = nc - g.h / 2; }
          g.y = ny; prevBottom = ny + g.h;
        });
      }
      snapColumn(left, false);
      snapColumn(right, true);
      lArr.forEach(function(a){ a.by = a.g.y + a.g.h / 2 + (a.i - (a.g.arrows - 1) / 2) * ARROW_GAP; });
      rArr.forEach(function(a){ a.by = a.g.y + a.g.h / 2 + (a.i - (a.g.arrows - 1) / 2) * ARROW_GAP; });

      // 顶部归一 + 重新算总高（右列移位后仍在画布内）
      var topY = 1e9, botY = -1e9;
      left.concat(right).forEach(function(g){ if (g.y < topY) topY = g.y; if (g.y + g.h > botY) botY = g.y + g.h; });
      var ddy = 8 - topY;
      left.concat(right).forEach(function(g){ g.y += ddy; });
      lArr.concat(rArr).forEach(function(a){ a.by += ddy; });
      H = (botY - topY) + 16;
      var amin = Infinity, amax = -Infinity;
      lArr.concat(rArr).forEach(function(a){ if (a.by < amin) amin = a.by; if (a.by > amax) amax = a.by; });
      var cH = Math.max(cH0 + 16, amax - amin + 28);
      var cY = Math.max(2, (amin + amax) / 2 - cH / 2);
      if (cY + cH > H - 2) H = cY + cH + 2;

      function rpath(pts){
        var r = 6, d = "M " + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
        for (var i = 1; i < pts.length - 1; i++){
          var p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
          var v1x = p1.x - p0.x, v1y = p1.y - p0.y, l1 = Math.sqrt(v1x * v1x + v1y * v1y) || 1;
          var v2x = p2.x - p1.x, v2y = p2.y - p1.y, l2 = Math.sqrt(v2x * v2x + v2y * v2y) || 1;
          var rr = Math.min(r, l1 / 2, l2 / 2);
          var ax = p1.x - (v1x / l1) * rr, ay = p1.y - (v1y / l1) * rr;
          var bx = p1.x + (v2x / l2) * rr, by = p1.y + (v2y / l2) * rr;
          d += " L " + ax.toFixed(1) + " " + ay.toFixed(1) + " Q " + p1.x.toFixed(1) + " " + p1.y.toFixed(1) + " " + bx.toFixed(1) + " " + by.toFixed(1);
        }
        var last = pts[pts.length - 1];
        return d + " L " + last.x.toFixed(1) + " " + last.y.toFixed(1);
      }

      var edges = [], labels = [], blocks = [];
      var COL_IN = "#2E7D32", COL_OUT = "#42469A";
      var TXT_IN = "#1F6D31", TXT_OUT = "#33397F";
      var FONT = 10, LABEL_MAX = 112;

      function emitArrow(a, dir){
        var g = a.g, isIn = dir === "in";
        var col = isIn ? COL_IN : COL_OUT, txtcol = isIn ? TXT_IN : TXT_OUT;
        var tipx = isIn ? xC : xR;
        var x1 = isIn ? xL + LW : xC + CW;
        var pts = [{ x: x1, y: a.by }, { x: tipx - 1, y: a.by }];
        var tipY = a.by;
        var tip = '<polygon points="' + tipx + ',' + tipY.toFixed(1) + ' ' + (tipx - 7) + ',' + (tipY - 3.3).toFixed(1) + ' ' + (tipx - 7) + ',' + (tipY + 3.3).toFixed(1) + '" fill="' + col + '"/>';
        var tipList = g.agg
          ? g.items.map(function(it){ return (it.code || "") + " " + label(it); })
          : [(g.items[a.i] && g.items[a.i].code ? g.items[a.i].code + " " : "") + (g.items[a.i] ? label(g.items[a.i]) : "")];
        edges.push('<g class="arch-edge"><title>' + esc((isIn ? "接收：" : "发出：") + g.name + "\n" + tipList.join("\n")) + '</title>'
          + '<path d="' + rpath(isIn ? pts : pts) + '" fill="none" stroke="' + col + '" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' + tip + '</g>');

        // 标签：画在水平连线上方、间隙正中（居中）
        var lx = isIn ? (x1 + xC) / 2 : (xC + CW + xR) / 2;
        var lines;
        if (g.agg){
          lines = [(g.items.length + " 条 FICD")];
        } else {
          lines = splitLabel(label(g.items[a.i]) || "", 10);
        }
        var ly0 = a.by - 5;
        labels.push('<g class="arch-label">'
          + lines.map(function(ln, k){
              return '<text x="' + lx + '" y="' + (ly0 - (lines.length - 1 - k) * 12) + '" font-size="' + FONT + '" fill="' + txtcol + '" text-anchor="middle">' + esc(ln) + '</text>';
            }).join("") + '</g>');
      }
      lArr.forEach(function(a){ emitArrow(a, "in"); });
      rArr.forEach(function(a){ emitArrow(a, "out"); });

      function block(g, x, y){
        var w = g.isFn ? LW : RW;
        var isFn = g.isFn;
        var tip = g.name + "\n" + g.items.map(function(it){ return (it.code || "") + " " + label(it); }).join("\n");
        var s = '<g class="arch-node ' + (isFn ? "func" : "party") + '" data-code="' + esc(isFn ? g.name.split(" ")[0] : g.name) + '">'
          + '<title>' + esc(tip) + '</title>'
          + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + g.h + '" rx="5" fill="' + (isFn ? "#E9F1FC" : "#E9F6EC") + '" stroke="' + (isFn ? "#2E5A96" : "#6BAF80") + '" stroke-width="1.2"/>';
        if (isFn){
          var ty = y + (g.h - (g.nmLines.length * 13 + 14)) / 2;
          s += '<text x="' + (x + 8) + '" y="' + (ty + 11) + '" font-size="10.5" fill="#5A6E8C">' + esc(tcut(g.name.split(" ")[0], 12)) + '</text>';
          g.nmLines.forEach(function(ln, i){
            s += '<text x="' + (x + 8) + '" y="' + (ty + 26 + i * 13) + '" font-size="11.5" font-weight="600" fill="#1B2B45">' + esc(ln) + '</text>';
          });
        } else {
          s += '<text x="' + (x + 9) + '" y="' + (y + g.h / 2 + 4) + '" font-size="12" font-weight="600" fill="#1E5E33">' + esc(tcut(g.name, 8)) + '</text>';
        }
        s += '</g>';
        return s;
      }
      left.forEach(function(g){ blocks.push(block(g, xL, g.y)); });
      right.forEach(function(g){ blocks.push(block(g, xR, g.y)); });

      var cTop = cY + Math.max(4, (cH - cH0) / 2);
      blocks.push('<g class="arch-center"><title>' + esc(n.code + " " + n.name) + '</title>'
        + '<rect x="' + (xC - 3) + '" y="' + (cY - 3).toFixed(1) + '" width="' + (CW + 6) + '" height="' + (cH + 6).toFixed(1) + '" rx="9" fill="none" stroke="#42469A" stroke-opacity="0.4" stroke-width="2.2"/>'
        + '<rect x="' + xC + '" y="' + cY.toFixed(1) + '" width="' + CW + '" height="' + cH.toFixed(1) + '" rx="6" fill="#C9DCF7" stroke="#244C82" stroke-width="2.2"/>'
        + '<text x="' + (xC + 12) + '" y="' + (cTop + 11) + '" font-size="10.5" fill="#4A5F80">' + esc(n.code) + '</text>'
        + cLines.map(function(ln, i){ return '<text x="' + (xC + 12) + '" y="' + (cTop + 30 + i * 16) + '" font-size="12.5" font-weight="700" fill="#16233A">' + esc(ln) + '</text>'; }).join("")
        + '</g>');

      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" preserveAspectRatio="xMidYMid meet" style="display:block;max-width:' + W + 'px;margin:0 auto">' + edges.join("") + blocks.join("") + labels.join("") + '</svg>';
      var sub = '基于 A11 FICD · ' + (ins.length + outs.length) + ' 条（发出 ' + outs.length + ' · 接收 ' + ins.length + '）';
      return '<div class="d-sec ro archsec">' + archHead(sub)
        + '<div class="arch-wrap" title="点击放大查看">' + svg + '</div>'
        + '<div class="arch-legend"><span><i class="arch-sw cur"></i>本功能</span><span><i class="arch-sw func"></i>其他功能</span><span><i class="arch-sw party"></i>相关方（外部）</span>'
        + '<span style="color:#2E7D32">——▶ 接收（上游 → 本功能）</span><span style="color:#42469A">——▶ 发出（本功能 → 下游）</span>'
        + '<span>线上文字 = FICD 承载数据（悬停看编号）</span></div>'
        + '</div>';
    }

    function bindLabelHover(root){
      root.querySelectorAll(".arch-label text, text.lbl").forEach(function(t){
        t.style.cursor = "default";
        t.addEventListener("mouseenter", function(){ t.classList.add("lbl-hover"); });
        t.addEventListener("mouseleave", function(){ t.classList.remove("lbl-hover"); });
      });
    }

    function enablePan(el){
      el.addEventListener("mousedown", function(ev){
        if (ev.button !== 0) return;
        if (ev.target && ev.target.closest && ev.target.closest(".arch-node")) return;
        var sx = ev.clientX, sy = ev.clientY, sl = el.scrollLeft, st = el.scrollTop, moved = false;
        el.style.cursor = "grabbing";
        function mv(e2){
          var dx = e2.clientX - sx, dy = e2.clientY - sy;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
          if (moved){ el.scrollLeft = sl - dx; el.scrollTop = st - dy; }
        }
        function up(){
          window.removeEventListener("mousemove", mv); window.removeEventListener("mouseup", up);
          el.style.cursor = "";
          if (moved){ el.__drag = true; setTimeout(function(){ el.__drag = false; }, 60); }
        }
        window.addEventListener("mousemove", mv); window.addEventListener("mouseup", up);
        if (el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight) ev.preventDefault();
      });
    }

    function openArchZoom(n){
      var src = document.querySelector(".archsec .arch-wrap svg");
      if (!src) return;
      var old = document.getElementById("archZoomMask");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var vb = (src.getAttribute("viewBox") || "0 0 662 400").split(/\s+/).map(Number);
      var W = vb[2] || 662, H = vb[3] || 400;
      var mask = document.createElement("div");
      mask.id = "archZoomMask"; mask.className = "arch-zoom-mask";
      mask.innerHTML = '<div class="arch-zoom-box">'
        + '<div class="arch-zoom-head"><b>' + esc(n.code) + ' ' + esc(n.name) + '</b><span class="arch-zoom-tip">功能架构图（FICD）</span>'
        + '<span class="arch-zoom-ctl"><button type="button" data-z="out" title="缩小">−</button><span class="arch-zoom-pct"></span><button type="button" data-z="in" title="放大">＋</button><button type="button" data-z="fitwin">适应窗口</button><button type="button" data-z="fit">适应宽度</button><button type="button" data-z="close">关闭</button></span></div>'
        + '<div class="arch-zoom-body"></div></div>';
      document.body.appendChild(mask);
      var body = mask.querySelector(".arch-zoom-body");
      var stage = document.createElement("div");
      stage.className = "arch-zoom-stage";
      body.appendChild(stage);
      var svg = src.cloneNode(true);
      svg.removeAttribute("style");
      svg.style.display = "block"; svg.style.maxWidth = "none";
      stage.appendChild(svg);
      bindLabelHover(svg);
      enablePan(body);
      var zoom = 1;
      var prefWidth = src.getAttribute("data-fit") === "width";
      function apply(){
        svg.style.width = Math.round(W * zoom) + "px";
        svg.style.height = Math.round(H * zoom) + "px";
        mask.querySelector(".arch-zoom-pct").textContent = Math.round(zoom * 100) + "%";
      }
      function fitW(){ zoom = Math.max(0.2, Math.min(3, (body.clientWidth - 32) / W)); apply(); body.scrollTop = 0; body.scrollLeft = 0; }
      function fitWin(){
        var zw = (body.clientWidth - 32) / W, zh = (body.clientHeight - 32) / H;
        zoom = Math.max(0.2, Math.min(3, Math.min(zw, zh)));
        apply(); body.scrollTop = 0; body.scrollLeft = 0;
      }
      function close(){
        document.removeEventListener("keydown", onKey);
        if (mask.parentNode) mask.parentNode.removeChild(mask);
      }
      function onKey(ev){ if (ev.key === "Escape") close(); }
      mask.querySelectorAll("button[data-z]").forEach(function(btn){
        btn.onclick = function(){
          var z = btn.getAttribute("data-z");
          if (z === "close") return close();
          if (z === "in") zoom = Math.min(4, zoom * 1.25);
          else if (z === "out") zoom = Math.max(0.2, zoom / 1.25);
          else if (z === "fit") return fitW();
          else if (z === "fitwin") return fitWin();
          apply();
        };
      });
      mask.onclick = function(ev){ if (ev.target === mask) close(); };
      svg.querySelectorAll(".arch-node").forEach(function(el){
        var code = el.getAttribute("data-code") || "";
        var target = null;
        list.forEach(function(x){ if (x.code === code) target = x; });
        if (target){
          el.style.cursor = "pointer";
          el.onclick = function(ev){ ev.stopPropagation(); close(); pickNode(target.id); };
        }
      });
      document.addEventListener("keydown", onKey);
      if (prefWidth) fitW(); else {
        fitWin();
        // 总图很大：默认「适应窗口」后略微放大一点，既能看全貌，也保留下拖拽平移的余量
        if (zoom < 0.8){ zoom = Math.min(3, zoom * 1.18); apply(); }
      }
    }

    function pickNode(id){
      if (!nodes[id]) return;
      body.querySelectorAll(".tcard.on").forEach(function(x){ x.classList.remove("on"); });
      var card = body.querySelector('.tcard[data-id="' + id + '"]');
      if (card) card.classList.add("on");
      showDetail(id);
      var d = document.getElementById("detail");
      try { if (d && d.scrollIntoView) d.scrollIntoView({ block: "start" }); } catch (e) {}
    }

    function bindArch(d, n){
      d.querySelectorAll(".arch-node").forEach(function(el){
        var code = el.getAttribute("data-code") || "";
        var target = null;
        list.forEach(function(x){ if (x.code === code) target = x; });
        if (target){
          el.setAttribute("data-id", target.id);
          el.style.cursor = "pointer";
          el.onclick = function(){ pickNode(target.id); };
        } else {
          el.style.cursor = "default";
        }
      });
      var awrap = d.querySelector(".archsec .arch-wrap");
      if (awrap){
        awrap.onclick = function(ev){
          if (awrap.__drag){ awrap.__drag = false; return; }
          var t = ev.target;
          if (t && t.closest && t.closest(".arch-node")) return;
          openArchZoom(n);
        };
        if (archView === "global"){
          awrap.classList.add("arch-global-wrap");
          enablePan(awrap);
          var fx0 = parseFloat(awrap.getAttribute("data-fx") || ""), fy0 = parseFloat(awrap.getAttribute("data-fy") || "");
          if (isFinite(fx0) && isFinite(fy0)){
            awrap.scrollLeft = Math.max(0, fx0 - awrap.clientWidth / 2);
            awrap.scrollTop = Math.max(0, fy0 - awrap.clientHeight / 2);
          }
        }
      }
      var az = d.querySelector(".archsec .arch-zoom");
      if (az) az.onclick = function(ev){ if (ev) ev.stopPropagation(); openArchZoom(n); };
      bindLabelHover(d);
      d.querySelectorAll(".arch-tab").forEach(function(tb){
        tb.onclick = function(ev){
          if (ev) ev.stopPropagation();
          var v = tb.getAttribute("data-v") || "single";
          if (v === archView) return;
          archView = v;
          var sec = d.querySelector(".archsec");
          if (!sec) return;
          sec.outerHTML = archBlock(n);
          bindArch(d, n);
        };
      });
    }

    function showDetail(id){
      var n = nodes[id]; if (!n) return;
      var d = document.getElementById("detail");
      d.innerHTML =
        '<div class="d-code">' + esc(n.code) + '</div>'         + '<div class="d-name">' + esc(n.name) + '</div>'
        + '<div class="d-tags"><span class="bd">' + esc(n.level || "—") + '</span>'
        + (n.adjust ? '<span class="bd adj-' + (n.adjust === "修改" ? "m" : n.adjust === "新增" ? "a" : "n") + '">' + esc(n.adjust) + '</span>' : '')
        + (n.domains.length ? n.domains.map(function(x){ return '<span class="bd">' + esc(x) + '</span>'; }).join("") : '')
        + '</div>'
        + (n.gaps.length ? '<div class="d-gap"><b>数据缺口</b><ul>' + n.gaps.map(function(g){ return '<li>' + esc(g) + '</li>'; }).join("") + '</ul></div>' : '')
        + (n.parent ? sectionRO("所属一级功能", '<p>' + esc(n.parent.code + " " + n.parent.name) + '</p>') : '')
        + sectionEdit("def", "功能定义", n.def)
        + archBlock(n)
        + behBlock("承载行为", n.beh, "暂无承载行为")
        + behBlock("依赖行为", n.dep, "无依赖行为")
        + ((F.ifOut || F.ifIn) ? ifBlock("接口", n.ifAll, "无") : '')
        + (n.children.length ? sectionRO("下级功能（" + n.children.length + "）", ul(n.children.map(function(c){ return c.code + " " + c.name; }), "无")) : '');

      d.querySelectorAll(".if-grp-h").forEach(function(h){
        h.onclick = function(){ h.parentNode.classList.toggle("closed"); };
      });
      bindArch(d, n);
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
