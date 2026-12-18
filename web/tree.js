/* ---------- 功能树视图 v2：A09 / A10，数据全部取自表字段 ---------- */
(function(){
  var VER = "0.9.109";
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
    /* ---------- 全系统总图：每功能1块、按连接数放大并居中排布；连线走块间通道的正交折线，不穿块 ---------- */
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

      // 布局：二级功能按连接数从中心向外排（块大小随连接数放大）；相关方单独抽到最外围（底部带）
      var COLS = 5, SLOTW = 600, SLOTH = 400, PAD = 8;
      var fnRows = Math.ceil(fns.length / COLS), pRows = Math.ceil(parties.length / COLS);
      var rows = fnRows + pRows;
      var W = PAD * 2 + COLS * SLOTW, H = PAD * 2 + rows * SLOTH;
      var fslots = [];
      for (var rr = 0; rr < fnRows; rr++) for (var cc = 0; cc < COLS; cc++) fslots.push({ c: cc, r: rr });
      var ccx = (COLS - 1) / 2, rcy = (fnRows - 1) / 2;
      fslots.sort(function(a, b){ return (Math.pow(a.c - ccx, 2) + Math.pow(a.r - rcy, 2)) - (Math.pow(b.c - ccx, 2) + Math.pow(b.r - rcy, 2)); });
      var pos = {};
      function place(code, sl){
        var s = 1 + Math.min(0.55, deg[code] / 60);
        var isFn = !!fn[code];
        var fs = 11.5 * s, cf = 10.5 * s;
        var nm = isFn ? fn[code].name : code;
        var lines = isFn ? wrapPx(nm, 126 * s - 16, fs) : [];
        var w = Math.min(126 * s, SLOTW - 10), h;
        if (isFn) h = 30 * s + Math.max(0, lines.length - 1) * 13 * s + 8 * s; else h = 28 * s;
        h = Math.min(h, SLOTH - 12);
        var slotX = PAD + sl.c * SLOTW, slotY = PAD + sl.r * SLOTH;
        var x = slotX + (SLOTW - w) / 2, y = slotY + (SLOTH - h) / 2;
        pos[code] = { x: x, y: y, w: w, h: h, cx: x + w / 2, cy: y + h / 2, isFn: isFn, fs: fs, cf: cf, lines: lines, s: s, c: sl.c, r: sl.r };
      }
      var orderF = fns.slice().sort(function(a, b){ if (deg[b] !== deg[a]) return deg[b] - deg[a]; return a < b ? -1 : 1; });
      orderF.forEach(function(code, i){ place(code, fslots[i]); });
      var orderP = parties.slice().sort(function(a, b){ if (deg[b] !== deg[a]) return deg[b] - deg[a]; return a < b ? -1 : 1; });
      orderP.forEach(function(code, i){ place(code, { c: i % COLS, r: fnRows + Math.floor(i / COLS) }); });

      // ---- A* 正交布线：栅格以块为障碍；已用格复用代价高（≈禁止），交叉允许 ----
      var GS = 8;
      var GW = Math.ceil(W / GS), GH = Math.ceil(H / GS);
      var blocked = new Uint8Array(GW * GH), eUsed = new Set();
      // 块位抖动：不强制对齐，打散后给布线腾出不同通道
      var jseed = 7;
      function jrnd(){ jseed = (jseed * 1103515245 + 12345) & 0x7fffffff; return jseed / 0x7fffffff; }
      Object.keys(pos).forEach(function(code){ var p = pos[code]; var dx = Math.round((jrnd() - 0.5) * 120), dy = Math.round((jrnd() - 0.5) * 80); p.x += dx; p.y += dy; p.cx += dx; p.cy += dy; });
      Object.keys(pos).forEach(function(code){ var p = pos[code]; if (!p) return;
        var x0 = Math.max(0, Math.floor((p.x - 4) / GS)), x1 = Math.min(GW - 1, Math.floor((p.x + p.w + 4) / GS));
        var y0 = Math.max(0, Math.floor((p.y - 4) / GS)), y1 = Math.min(GH - 1, Math.floor((p.y + p.h + 4) / GS));
        for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) blocked[yy * GW + xx] = 1;
      });
      function astar(sx, sy, tx, ty, relax){
        var N = GW * GH, INF = 1e12;
        var g = new Float32Array(N); g.fill(INF);
        var f = new Float32Array(N); f.fill(INF);
        var prev = new Int32Array(N); prev.fill(-1);
        var ddir = new Int8Array(N); ddir.fill(-1);
        var heap = [];
        function push(sc, idx){ heap.push([sc, idx]); var i = heap.length - 1; while (i > 0){ var q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; var t = heap[q]; heap[q] = heap[i]; heap[i] = t; i = q; } }
        function pop(){ var top = heap[0], last = heap.pop(); if (heap.length){ heap[0] = last; var i = 0; for (;;){ var l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; var t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; } } return top; }
        var sidx = sy * GW + sx, tidx = ty * GW + tx; var pops = 0;
        g[sidx] = 0; f[sidx] = (Math.abs(sx - tx) + Math.abs(sy - ty)) * 10; push(f[sidx], sidx);
        var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        while (heap.length){
          var it = pop(), idx = it[1]; pops++;
          if (pops <= 3) (window.__dbgPop = window.__dbgPop || []).push({ idx: idx, tidx: tidx, f: it[0], fy: f[idx], g0: g[idx] });
          if (idx === tidx) break;
          if (it[0] > f[idx]) continue;
          var cx = idx % GW, cy = (idx / GW) | 0;
          for (var d = 0; d < 4; d++){
            var nx = cx + nb[d][0], ny = cy + nb[d][1];
            if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
            var ni = ny * GW + nx;
            if (blocked[ni]) continue;
            var ek = idx < ni ? idx * 1000000 + ni : ni * 1000000 + idx;
            var uPen = 0;
            if (eUsed.has(ek)){ if (!relax) continue; uPen = 300; }
            var nd = g[idx] + 10 + uPen + (ddir[idx] >= 0 && ddir[idx] !== d ? 50 : 0);
            if (nd < g[ni]){ g[ni] = nd; ddir[ni] = d; prev[ni] = idx; f[ni] = nd + (Math.abs(nx - tx) + Math.abs(ny - ty)) * 10; push(f[ni], ni); }
          }
        }
        (window.__astStats = window.__astStats || []).push({ sidx: sidx, tidx: tidx, pops: pops, gt: g[tidx], pt: prev[tidx] });
        if (prev[tidx] < 0 && tidx !== sidx) return null;
        var path = []; for (var cur = tidx; cur >= 0; cur = prev[cur]) path.push(cur); path.reverse(); return path;
      }
      function nearestFree(x, y){
        var cx = Math.max(0, Math.min(GW - 1, Math.floor(x / GS))), cy = Math.max(0, Math.min(GH - 1, Math.floor(y / GS)));
        if (!blocked[cy * GW + cx]) return [cx, cy];
        for (var r = 1; r < 12; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++){
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          var nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && ny >= 0 && nx < GW && ny < GH && !blocked[ny * GW + nx]) return [nx, ny];
        }
        return [cx, cy];
      }

      var dimPaths = [], hiPaths = [], labels = [], blocks = [], rel = {};
      var eList = Object.keys(edges).map(function(k){ return edges[k]; }).filter(function(e){ return pos[e.from] && pos[e.to]; });
      eList.forEach(function(e){
        var A = pos[e.from], B = pos[e.to];
        e.isHi = e.from === cur || e.to === cur;
        e.lls = e.isHi ? (e.items.length > 4 ? [e.items.length + " 条 FICD"] : e.items.map(function(it){ return it.data || String(it.name || "").replace(/^FICD[-\w]*\s+/, ""); })) : [];
        if (e.isHi){ if (e.from === cur) rel[e.to] = 1; else rel[e.from] = 1; }
        e.right = B.cx >= A.cx;
        var sx = A.cx + (e.right ? A.w / 2 + 10 : -A.w / 2 - 10), sy = A.cy;
        var ex = B.cx + (e.right ? -B.w / 2 - 10 : B.w / 2 + 10), ey = B.cy;
        var sc = nearestFree(sx, sy), tc = nearestFree(ex, ey);
        e.path = astar(sc[0], sc[1], tc[0], tc[1]);
        if (e.from === "A6-AF16-04" || e.from === "A6-AF03-08") { (window.__dbg = window.__dbg || []).push({ from: e.from, to: e.to, right: e.right, A: [A.cx, A.cy, A.w, A.h], B: [B.cx, B.cy, B.w, B.h], sx: sx, sy: sy, ex: ex, ey: ey, sc: sc, tc: tc, len: e.path ? e.path.length : -1 }); }
        if (!e.path) e.path = astar(sc[0], sc[1], tc[0], tc[1], true);
        if (!e.path){ e.path = []; var fcx = sc[0], fcy = sc[1]; e.path.push(fcy * GW + fcx); while (fcx !== tc[0]){ fcx += (tc[0] > fcx ? 1 : -1); e.path.push(fcy * GW + fcx); } while (fcy !== tc[1]){ fcy += (tc[1] > fcy ? 1 : -1); e.path.push(fcy * GW + fcx); } }
        for (var pi = 1; pi < e.path.length; pi++){ var a0 = e.path[pi - 1], b0 = e.path[pi]; eUsed.add(a0 < b0 ? a0 * 1000000 + b0 : b0 * 1000000 + a0); }
        e.sx = sc[0]; e.sy = sc[1];
      });

      eList.forEach(function(e){
        var A = pos[e.from], B = pos[e.to];
        var cells = e.path;
        // 转点 + 去共线
        var pts = [];
        for (var i = 0; i < cells.length; i++){
          var x = (cells[i] % GW) * GS + GS / 2, y = ((cells[i] / GW) | 0) * GS + GS / 2;
          pts.push({ x: x, y: y });
        }
        var sim = [pts[0]];
        for (var i = 1; i < pts.length - 1; i++){
          var a = sim[sim.length - 1], b = pts[i], c = pts[i + 1];
          if ((Math.abs(a.x - b.x) < 0.01 && Math.abs(b.x - c.x) < 0.01) || (Math.abs(a.y - b.y) < 0.01 && Math.abs(b.y - c.y) < 0.01)) continue;
          sim.push(b);
        }
        sim.push(pts[pts.length - 1]);
        var d = "M " + sim[0].x.toFixed(1) + " " + sim[0].y.toFixed(1);
        for (var j = 1; j < sim.length; j++) d += " L " + sim[j].x.toFixed(1) + " " + sim[j].y.toFixed(1);
        var lp = sim[sim.length - 1], lq = sim[sim.length - 2] || lp;
        var vx = lp.x - lq.x, vy = lp.y - lq.y, vl = Math.sqrt(vx * vx + vy * vy) || 1; vx /= vl; vy /= vl;
        var tip = '<polygon points="' + lp.x.toFixed(1) + ',' + lp.y.toFixed(1) + ' ' + (lp.x - vx * 7 - vy * 3.3).toFixed(1) + ',' + (lp.y - vy * 7 + vx * 3.3).toFixed(1) + ' ' + (lp.x - vx * 7 + vy * 3.3).toFixed(1) + ',' + (lp.y - vy * 7 - vx * 3.3).toFixed(1) + '" fill="' + (e.isHi ? (e.from === cur ? "#42469A" : "#2E7D32") : "#9BA8C0") + '"/>';
        var title = '<title>' + esc(e.from + " → " + e.to + "：" + e.items.length + " 条 FICD\n" + e.items.slice(0, 8).map(function(it){ return (it.code || "") + " " + (it.data || it.name || ""); }).join("\n")) + '</title>';
        if (e.isHi){
          var col = e.from === cur ? "#42469A" : "#2E7D32", tcol = e.from === cur ? "#33397F" : "#1F6D31";
          hiPaths.push('<g>' + title + '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="1.3"/>' + tip + '</g>');
          // 标签：放最长水平段中点上方
          var bi = 0, bl = 0;
          for (var k = 1; k < sim.length; k++){ if (Math.abs(sim[k].y - sim[k - 1].y) < 0.01 && Math.abs(sim[k].x - sim[k - 1].x) > bl){ bl = Math.abs(sim[k].x - sim[k - 1].x); bi = k; } }
          var mx = sim[0].x + 6, my = (sim[0].y + sim[sim.length - 1].y) / 2;
          if (bi >= 1 && bl > 0){ mx = (sim[bi].x + sim[bi - 1].x) / 2; my = sim[bi].y; }
          e.lls.forEach(function(ln, ii){ labels.push('<text class="lbl" x="' + mx.toFixed(1) + '" y="' + (my - 5 - (e.lls.length - 1 - ii) * 12).toFixed(1) + '" font-size="9.5" font-weight="600" fill="' + tcol + '" text-anchor="middle">' + esc(ln) + '</text>'); });
        } else {
          dimPaths.push('<g>' + title + '<path d="' + d + '" fill="none" stroke="#B6C0D2" stroke-width="0.9" opacity="0.26"/>' + tip + '</g>');
        }
      });

      allCodes.forEach(function(code){
        var p = pos[code]; if (!p) return;
        if (p.isFn){
          var isCur = code === cur;
          var unrel = !isCur && !rel[code];
          blocks.push('<g class="arch-node" data-code="' + esc(code) + '"' + (unrel ? ' opacity="0.32"' : '') + '><title>' + esc(code + " " + fn[code].name + "（" + deg[code] + " 对关系）") + '</title>'
            + (isCur ? '<rect x="' + (p.x - 3).toFixed(1) + '" y="' + (p.y - 3).toFixed(1) + '" width="' + (p.w + 6).toFixed(1) + '" height="' + (p.h + 6).toFixed(1) + '" rx="' + (8 * p.s).toFixed(1) + '" fill="none" stroke="#42469A" stroke-opacity="0.4" stroke-width="2.2"/>' : '')
            + '<rect x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" width="' + p.w.toFixed(1) + '" height="' + p.h.toFixed(1) + '" rx="' + (5 * p.s).toFixed(1) + '" fill="' + (isCur ? "#C9DCF7" : rel[code] ? "#DCEBFF" : "#E9F1FC") + '" stroke="' + (isCur ? "#244C82" : "#2E5A96") + '" stroke-width="' + (isCur ? 2.2 : rel[code] ? 1.5 : 1.2) + '"/>' 
            + '<text x="' + (p.x + 8 * p.s).toFixed(1) + '" y="' + (p.y + (p.h - (p.lines.length * 13 * p.s + 14 * p.s)) / 2 + 11 * p.s).toFixed(1) + '" font-size="' + p.cf.toFixed(1) + '" fill="#5A6E8C">' + esc(code) + '</text>'
            + p.lines.map(function(ln, ii){ return '<text x="' + (p.x + 8 * p.s).toFixed(1) + '" y="' + (p.y + (p.h - (p.lines.length * 13 * p.s + 14 * p.s)) / 2 + 26 * p.s + ii * 13 * p.s).toFixed(1) + '" font-size="' + p.fs.toFixed(1) + '" font-weight="600" fill="#1B2B45">' + esc(ln) + '</text>'; }).join("")
            + '</g>');
        } else {
          blocks.push('<g class="arch-node" data-code="' + esc(code) + '"' + (rel[code] ? '' : ' opacity="0.32"') + '><title>' + esc(code + "（" + deg[code] + " 对关系）") + '</title>'
            + '<rect x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" width="' + p.w.toFixed(1) + '" height="' + p.h.toFixed(1) + '" rx="' + (5 * p.s).toFixed(1) + '" fill="' + (rel[code] ? "#DCEBFF" : "#E9F6EC") + '" stroke="#6BAF80" stroke-width="1.2"/>' 
            + '<text x="' + (p.x + 9 * p.s).toFixed(1) + '" y="' + (p.cy + 4 * p.s).toFixed(1) + '" font-size="' + (12 * p.s).toFixed(1) + '" font-weight="600" fill="#1E5E33">' + esc(tcut(code, 8)) + '</text></g>');
        }
      });

      var sub = "全系统 · " + fns.length + " 个二级功能 · " + parties.length + " 个相关方 · " + Object.keys(edges).length + " 对关系（" + totalF + " 条 FICD）｜块大小/位置按连接数 · 当前功能高亮";
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" data-fit="width" style="display:block;width:' + W + 'px;max-width:none;height:auto;margin:0">' + dimPaths.join("") + blocks.join("") + hiPaths.join("") + labels.join("") + '</svg>';
      return '<div class="d-sec ro archsec">' + archHead(sub)
        + '<div class="arch-wrap" title="点击放大查看" style="max-height:520px;overflow:auto">' + svg + '</div>'
        + '<div class="arch-legend"><span><i class="arch-sw cur"></i>当前功能</span><span><i class="arch-sw rel"></i>相关功能</span><span><i class="arch-sw func"></i>其他功能</span><span><i class="arch-sw party"></i>相关方（外部）</span>'
        + '<span style="color:#2E7D32">——▶ 流入当前功能</span><span style="color:#42469A">——▶ 当前功能发出</span>'
        + '<span>块越大 = 关系越多 · 相关方在最外围（底部带）· 连线走块间通道（横线走行间、竖线走列间）· 高亮线标承载数据 · 点击可放大</span></div>'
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
      function fitW(){ zoom = Math.max(0.5, Math.min(3, (body.clientWidth - 32) / W)); apply(); body.scrollTop = 0; body.scrollLeft = 0; }
      function fitWin(){
        var zw = (body.clientWidth - 32) / W, zh = (body.clientHeight - 32) / H;
        zoom = Math.max(0.5, Math.min(3, Math.min(zw, zh)));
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
          else if (z === "out") zoom = Math.max(0.4, zoom / 1.25);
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
      if (prefWidth) fitW(); else fitWin();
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
