/* ---------- 功能树视图 v2：A09 / A10，数据全部取自表字段 ---------- */
(function(){
  // 读取入口页面的 VER，避免功能树加载后覆盖页面版本号。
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
      else if (x && Array.isArray(x.recordIds)) out.push.apply(out, x.recordIds);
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
      if (n.level === "二级功能" && !n.def) g.push("无功能定义");
      if (n.level==="二级功能" && F.ifOut && F.ifIn && F.ficdOut && F.ficdIn &&
          !n.ifOutIds.length && !n.ifInIds.length && !n.ficdOutIds.length && !n.ficdInIds.length) {
        g.push("外部接口 IF 和功能接口 FICD 均无关联");
      }
      n.gaps = g;
    });
  }

  function fieldReport(){
    var need = [["功能编号","编号"],["功能名称","名称"],["层级","层级"],["所属一级功能","上级"],["功能定义","定义"],
      ["承载行为","承载行为"],["依赖行为","依赖行为"],["发出接口信息","发出接口"],["接收接口信息","接收接口"],
      ["发出功能接口","发出功能接口 FICD"],["接收功能接口","接收功能接口 FICD"],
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
    side.style.width = "min(50%, clamp(460px, 30%, 680px))"; side.style.flex = "0 0 auto";
    side.innerHTML = "";
    stage.innerHTML = '<div class="detail" id="detail"><div class="detail-empty">点击左侧功能查看明细</div></div>';

    var head = document.createElement("div");
    head.className = "tree-head";
    head.innerHTML =
      '<input id="treeSearch" class="tree-search" placeholder="搜索功能编号或名称…" />'
      + '<div class="tree-tools"><div class="tree-actions">'
      + '<button type="button" id="expandAll">全部展开</button><button type="button" id="collapseAll">全部折叠</button>'
      + '<button type="button" id="gapList">缺口清单</button></div>'
      + '<button type="button" id="sysArchBtn" class="tree-overview">'
      + '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">'
      + '<rect x="7" y="2" width="6" height="4.5" rx="1"/><path d="M10 6.5V10M4.5 13.5V10h11v3.5"/>'
      + '<rect x="1.5" y="13.5" width="6" height="4.5" rx="1"/><rect x="12.5" y="13.5" width="6" height="4.5" rx="1"/></svg>'
      + '功能架构总图</button></div>'
      + '<div class="tlegend"><span class="lg"><i class="lg1"></i>一级功能</span><span class="lg"><i class="lg2"></i>二级功能</span>'
      + '<span class="lg drag-hint"><span class="grip-dots" aria-hidden="true"></span>拖动调整归属</span></div>';
    side.appendChild(head);

    var body = document.createElement("div");
    body.className = "tree-body";
    side.appendChild(body);

    function ucChips(ucs){
      if (!ucs.length) return "";
      var shown = ucs.slice(0, 3).map(function(u){ return '<span class="uc" data-uc="' + u.id + '">' + esc(u.code) + '</span>'; }).join("");
      return '<span class="ucs">' + shown + (ucs.length > 3 ? '<span class="more">+' + (ucs.length - 3) + '</span>' : "") + '</span>';
    }

    // 记录详情弹窗只能编辑字段。评论要在普通表格的原生记录卡片中查看和填写。
    var sourceTable = api.table, gridPromise = null, recordLinks = new WeakMap();
    var commentIcon = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'
      + '<path d="M5 3.5h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H9l-4.5 2.7v-2.75A3 3 0 0 1 2 12.5v-6a3 3 0 0 1 3-3Z"/><path d="M6 8h8M6 11h5"/></svg>';
    function commentLink(n,compact){
      return '<a class="fn-comment' + (compact ? ' fn-row-comment' : '') + '" role="link" tabindex="0" draggable="false"'
        + ' target="_blank" rel="noopener noreferrer" aria-label="' + esc(n.code + ' ' + n.name + '，在原表查看或添加评论（新窗口）')
        + '" title="打开原表记录，点右上角「评论」查看或添加修改意见">'
        + commentIcon + (compact ? '' : '原表评论 ↗') + '</a>';
    }

    async function recordLink(n){
      var sdk = api.sdk || window.BlockBitable || window.BaseSDK;
      var br = sdk && sdk.bitable && sdk.bitable.bridge;
      if (!sourceTable || !sourceTable.id || !n.id || !sourceTable.getViewMetaList || !br || !br.getBitableUrl) return null;
      if (!gridPromise){
        gridPromise = withTimeout(sourceTable.getViewMetaList(),5000,"获取表格视图").then(function(views){
          return views.filter(function(v){
            return v && v.id && (v.type === 1 || String(v.type).toLowerCase() === "grid");
          });
        }).catch(function(){ gridPromise = null; return []; });
      }
      var grids = await gridPromise;
      // 一级和二级清单分别过滤了另一层级，不能按视图顺序选第一个。
      var grid = grids.find(function(v){ return v.name === n.level + "清单"; })
              || grids.find(function(v){ return v.name === "功能清单"; });
      if (!grid || api.table !== sourceTable) return null;
      var target = {tableId:sourceTable.id, viewId:grid.id, recordId:n.id};
      var url = new URL(await withTimeout(br.getBitableUrl(target),5000,"获取记录链接"));
      if (url.protocol !== "https:" || !/(^|[.])(feishu[.]cn|larksuite[.]com)$/.test(url.hostname)) return null;
      var q = url.searchParams;
      if (q.get("table") !== target.tableId || q.get("view") !== target.viewId || q.get("record") !== target.recordId) return null;
      return url.href;
    }

    function bindComment(link,n){
      function current(){
        return link.isConnected && api.table === sourceTable && nodes[n.id] === n;
      }
      // 只为当前详情和鼠标、键盘触达的气泡生成链接，列表重绘和同一条目共用请求。
      function prepare(){
        if (!recordLinks.has(n)){
          var request = recordLink(n).catch(function(){ return null; }).then(function(url){
            if (!url) recordLinks.delete(n);
            return url;
          });
          recordLinks.set(n,request);
        }
        return recordLinks.get(n).then(function(url){
          if (url && current()) link.href = url;
        });
      }
      link.onpointerenter = link.onfocus = prepare;
      if (!link.classList.contains("fn-row-comment")) prepare();
      link.onkeydown = function(e){
        if (e.key === " " || (e.key === "Enter" && !link.href)){
          e.preventDefault();
          if (!e.repeat) link.click();
        }
      };
      link.onclick = async function(e){
        e.stopPropagation();
        hideHover();
        if (current() && link.href) return;
        e.preventDefault();
        if (!current()){ toast("当前记录已变化，请刷新后重试。",true); return; }
        if (link.hasAttribute("aria-busy")) return;
        link.setAttribute("aria-busy","true");
        await prepare();
        link.removeAttribute("aria-busy");
        if (!current()) return;
        if (!link.href){ toast("无法定位原表记录，请检查清单视图和访问权限后重试。",true); return; }
        // 长时间等待宿主后，浏览器可能已不允许自动开新页。
        if (navigator.userActivation && !navigator.userActivation.isActive){
          toast("原表记录已就绪，请再次点击评论。",false);
          return;
        }
        link.click();
      };
    }

    function nodeHtml(n, depth){
      // 评论入口与状态徽标共用行尾，悬停时不改变名称宽度。
      var badges = [];
      if (n.adjust) badges.push('<span class="bd adj-' + (n.adjust === "修改" ? "m" : n.adjust === "新增" ? "a" : "n") + '">' + esc(n.adjust) + '</span>');
      if (n.gaps.length) badges.push('<span class="bd bad">' + n.gaps.length + ' 处缺</span>');
      var dom = n.domains.length ? '<span class="dom">' + n.domains.map(esc).join("、") + '</span>' : "";
      var grip = n.level === "二级功能"
        ? '<span class="tdrag" draggable="true" role="img" aria-label="拖动此处调整所属一级功能"><span class="grip-dots" aria-hidden="true"></span></span>'
        : "";
      var droppable = n.level === "一级功能" ? ' data-drop="1"' : "";
      var isCol = !!collapsed[n.id];
      var chev = n.children.length
        ? '<span class="tchev" data-chev="' + n.id + '">' + (isCol ? "▸" : "▾") + '</span>'
        : (grip ? "" : '<span class="tchev none"></span>');
      return '<div class="tnode" data-id="' + n.id + '">'
        + '<div class="tcard ' + (n.level === "一级功能" ? "lv1" : "lv2") + (n.gaps.length ? " gap" : "") + '" data-id="' + n.id + '"' + droppable + '>' + grip
        + '<div class="tline">' + chev + '<span class="tcode">' + esc(n.code) + '</span><span class="tname"><span class="tname-text">' + esc(n.name) + '</span></span>'
        + '<span class="tbadges">' + commentLink(n,true) + badges.join("") + '</span></div>'
        + '</div>'
        + (n.children.length ? '<div class="tchildren" data-kids="' + n.id + '"' + (isCol ? ' style="display:none"' : '') + '>'
            + n.children.map(function(c){ return nodeHtml(c, depth + 1); }).join("") + '</div>' : '')
        + '</div>';
    }

    function render(keyword){
      if (typeof hideHover === "function") hideHover();
      var kw = (keyword || "").trim().toLowerCase();
      function match(n){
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

    // 仅用于左侧功能列表。FICD 连线提示使用独立的悬停逻辑。
    var cardDwell = 320, cardExit = 30;
    var hoverTimer = null, hideTimer = null, hoverCard = null, hoverShown = false;
    var pointerX = 0, pointerY = 0;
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
      clearTimeout(hoverTimer);
      clearTimeout(hideTimer);
      hoverTimer = hideTimer = hoverCard = null;
      hoverShown = false;
      var h = document.getElementById("funcHover");
      if (h) h.style.display = "none";
    }
    function keepHover(){
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    function hideHoverSoon(){
      if (!hoverShown){ hideHover(); return; }
      if (hideTimer !== null) return;
      // 一般移出只安排一次收起，避免反复移动推迟计时。
      hideTimer = setTimeout(hideHover,cardExit);
    }
    // 只取文本节点的边界，排除容器被拉宽的空白。裁切和遮挡由实际命中元素判定。
    function onNameText(name,x,y){
      var text = name.querySelector(".tname-text");
      if (!text || !text.textContent.trim()) return false;
      var range = document.createRange();
      range.selectNodeContents(text);
      var r = range.getBoundingClientRect();
      return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
    }
    function scheduleHover(card,name,ev){
      if (ev.pointerType === "touch" || ev.buttons){ hideHover(); return; }
      pointerX = ev.clientX;
      pointerY = ev.clientY;
      if (!onNameText(name,pointerX,pointerY)){ hideHoverSoon(); return; }
      if (hoverCard !== card) hideHover();
      keepHover();
      // 同一名称内连续移动仍算停留，只有离开文字或换行才重新计时。
      if (hoverShown || hoverTimer !== null) return;
      hoverCard = card;
      hoverTimer = setTimeout(function(){
        hoverTimer = null;
        // 显示前按最新坐标核对文字范围和遮挡，兼容截断的名称。
        if (hoverCard !== card || !card.isConnected
            || !name.contains(document.elementFromPoint(pointerX,pointerY))
            || !onNameText(name,pointerX,pointerY)){ hideHover(); return; }
        showHover(card);
      },cardDwell);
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
      }
      h.onmouseenter = keepHover;
      h.onmouseleave = hideHoverSoon;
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
      var y = Math.round(r.bottom + 3);
      if (y + hh > window.innerHeight - 10) y = Math.max(10, Math.round(r.top - hh - 3));
      h.dataset.side = y < r.top ? "above" : "below";
      h.style.left = x + "px";
      h.style.top = y + "px";
    }

    function bind(){
      // 只有本次列表中从手柄发起的拖动才允许更改归属。
      var dragSource = null;
      function clearDrag(){
        if (dragSource) dragSource.classList.remove("dragging");
        dragSource = null;
        body.querySelectorAll(".tcard.drop").forEach(function(el){ el.classList.remove("drop"); });
      }
      body.querySelectorAll(".tcard").forEach(function(el){
        var id = el.getAttribute("data-id");
        bindComment(el.querySelector(".fn-comment"),nodes[id]);
        el.onclick = function(e){
          if (e.target.closest(".tcar,.tdrag,.fn-comment")) return;
          body.querySelectorAll(".tcard.on").forEach(function(x){ x.classList.remove("on"); });
          el.classList.add("on");
          showDetail(id);
        };
        var grip = el.querySelector(".tdrag");
        if (grip){
          grip.ondragstart = function(e){
            hideHover();
            dragSource = el;
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain",el.dataset.id);
            var r = el.getBoundingClientRect();
            e.dataTransfer.setDragImage(el,e.clientX-r.left,e.clientY-r.top);
            el.classList.add("dragging");
          };
          grip.ondragend = clearDrag;
        }
        if (el.getAttribute("data-drop") === "1"){
          el.ondragenter = el.ondragover = function(e){
            if (!dragSource) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            el.classList.add("drop");
          };
          el.ondragleave = function(e){
            if (!el.contains(e.relatedTarget)) el.classList.remove("drop");
          };
          el.ondrop = function(e){
            if (!dragSource) return;
            e.preventDefault();
            var childId = dragSource.dataset.id;
            clearDrag();
            reparent(childId,el.dataset.id);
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
        var name = card.querySelector(".tname");
        card.onmouseenter = function(){
          if (hoverCard && hoverCard !== card) hideHover();
        };
        // 点击名称时按下会收起浮窗，松开后停留在原处也能重新触发。
        name.onpointerenter = name.onpointermove = name.onpointerup = function(ev){
          scheduleHover(card,name,ev);
        };
        name.onpointerleave = name.onpointercancel = hideHoverSoon;
        card.onmousemove = function(ev){
          if (!hoverShown || hoverCard !== card || name.contains(ev.target)) return;
          // 穿过内边距时只在继续向浮窗移动的瞬间续期，停在空白处仍会收起。
          var r = name.getBoundingClientRect(), h = document.getElementById("funcHover");
          var toward = h.dataset.side === "above"
            ? ev.clientY <= r.top && ev.movementY < 0
            : ev.clientY >= r.bottom && ev.movementY > 0;
          if (toward && ev.clientX >= r.left && ev.clientX < r.right) keepHover();
          hideHoverSoon();
        };
        card.onmouseleave = hideHoverSoon;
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
        return linkIds(hit, F.parent).indexOf(parentId) >= 0;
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
        build(); render(document.getElementById("treeSearch").value); showDetail(childId);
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
        render(document.getElementById("treeSearch").value);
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
    /* ---------- 全系统总图：按接口关系排布 · 节点自适应 · 正交走廊走线（横平竖直，不斜穿、不穿块、不重合） ---------- */
    function globalArchBlock(n, sysMode){
      function shortP(t){ return String(t || "").replace(/^[A-Za-z0-9_-]+\s+/, ""); }
      function wrapPx(str, maxPx, fs){
        str = String(str || ""); var lines = [], cur = "", w = 0;
        for (var i = 0; i < str.length; i++){
          var ch = str.charAt(i), cw = ch.charCodeAt(0) > 255 ? fs : fs * 0.56;
          if (w + cw > maxPx && cur){ lines.push(cur); cur = ch; w = cw; } else { cur += ch; w += cw; }
        }
        if (cur) lines.push(cur); return lines.length ? lines : [""];
      }

      /* ---- 1. 按 REF.ficd 现算聚合边（(from,to) 聚合，字段多值 split） ---- */
      var edges = {};
      Object.keys(REF.ficd).forEach(function(id){
        var it = REF.ficd[id]; if (!it) return;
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
      var fns = Object.keys(fn).sort();
      var pset = {}; Object.keys(edges).forEach(function(k){ var e = edges[k]; if (!fn[e.from]) pset[e.from] = 1; if (!fn[e.to]) pset[e.to] = 1; });
      var parties = Object.keys(pset).sort();
      var allCodes = fns.concat(parties);
      var deg = {}; allCodes.forEach(function(c){ deg[c] = 0; });
      Object.keys(edges).forEach(function(k){ var e = edges[k]; if (deg[e.from] != null) deg[e.from]++; if (deg[e.to] != null) deg[e.to]++; });
      // 两种总图共享邻接排位，坐标由名称、端口和实际连线决定。
      var COLP = [
        ["A6-AF10-03", "A6-AF01-02", "维修主管", "维修员", "飞行主管", "A6-AF19-01", "运营方", "A6-AF02-04", "A6-AF16-04", "A6-AF01-01"],
        ["A6-AF01-04", "A6-AF17-01", "A6-AF17-02", "维护升级终端", "A6-AF18-02", "A6-AF15-03", "A6-AF15-01", "A6-AF15-02", "乘员", "A6-AF01-05"],
        ["A6-AF07-02", "系留与运输", "机务地勤", "A6-AF10-04", "高域云服务器", "机队服务站", "A6-AF18-01", "A6-AF10-01", "A6-AF16-03", "A6-AF10-02"],
        ["A6-AF14-01", "A6-AF02-06", "A6-AF08-01", "A6-AF18-03", "A6-AF04-01", "A6-AF12-02", "A6-AF12-03", "A6-AF04-04", "A6-AF13-04", "A6-AF05-01"],
        ["A6-AF01-03", "A6-AF09-01", "A6-AF04-03", "A6-AF03-08", "A6-AF14-02", "操控员", "A6-AF13-02", "A6-AF13-03", "A6-AF13-01", "A6-AF04-02"],
        ["A6-AF11-01", "A6-AF02-02", "A6-AF02-03", "A6-AF08-02", "A6-AF14-04", "A6-AF05-02", "A6-AF06-02", "A6-AF03-05", "A6-AF03-06", "A6-AF16-02"],
        ["自然环境", "应急保障团队", "A6-AF18-04", "A6-AF12-01", "A6-AF03-09", "A6-AF03-04", "A6-AF06-01", "A6-AF03-03", "A6-AF03-01", "备份操控员"],
        ["A6-AF02-05", "A6-AF16-01", "A6-AF02-01", "A6-AF13-05", "A6-AF10-05", "A6-AF03-07", "A6-AF03-02", "A6-AF07-01", "卫星导航系统", "起降场地"]
      ];
      var columns = COLP.map(function(){ return []; });
      var seen = {};
      COLP.forEach(function(arr, c){
        arr.forEach(function(k){
          if (k.indexOf("AF") === 0){
            fns.forEach(function(code){ if (!seen[code] && code.indexOf("A6-" + k + "-") === 0){ columns[c].push(fn[code]); seen[code] = 1; } });
          } else if (fn[k]){
            if (!seen[k]){ columns[c].push(fn[k]); seen[k] = 1; }
          } else if (pset[k] && !seen[k]){
            columns[c].push({ code: k, name: k }); seen[k] = 1;
          }
        });
      });
      function shortestCol(){ var bi = 0; for (var i = 1; i < columns.length; i++) if (columns[i].length < columns[bi].length) bi = i; return bi; }
      fns.forEach(function(code){ if (!seen[code]){ columns[shortestCol()].push(fn[code]); seen[code] = 1; } });
      parties.forEach(function(p){ if (!seen[p]){ columns[shortestCol()].push({ code: p, name: p }); seen[p] = 1; } });
      var C = columns.length;
      var R = 0; columns.forEach(function(a){ if (a.length > R) R = a.length; });
      var colOf = {}, rowOf = {};
      columns.forEach(function(arr, c){
        var m = arr.length;
        arr.forEach(function(x, i){
          colOf[x.code] = c;
          rowOf[x.code] = m <= 1 ? Math.floor(R / 2) : Math.round(i * (R - 1) / (m - 1));
        });
      });

      var E = [];
      Object.keys(edges).forEach(function(k, idx){
        var e = edges[k];
        E.push({ i: idx, from: e.from, to: e.to, items: e.items,
                 cu: colOf[e.from], cv: colOf[e.to], ru: rowOf[e.from], rv: rowOf[e.to] });
      });

      /* ---- 3. 端口侧别：相邻列面向彼此；同列同侧 U 形；远跨列的端口侧别可自由翻转以平衡块高 ---- */
      var sideU = {}, sideV = {}, loads = {}, farEnds = [], sameColEdges = [];
      allCodes.forEach(function(c){ loads[c] = { L: 0, R: 0 }; });
      E.forEach(function(e){
        if (Math.abs(e.cu - e.cv) === 1){
          if (e.cu < e.cv){ sideU[e.i] = "R"; sideV[e.i] = "L"; loads[e.from].R++; loads[e.to].L++; }
          else { sideU[e.i] = "L"; sideV[e.i] = "R"; loads[e.from].L++; loads[e.to].R++; }
        } else if (e.cu === e.cv){
          sameColEdges.push(e);
        } else {
          if (e.cu < e.cv){ sideU[e.i] = "R"; sideV[e.i] = "L"; loads[e.from].R++; loads[e.to].L++; }
          else { sideU[e.i] = "L"; sideV[e.i] = "R"; loads[e.from].L++; loads[e.to].R++; }
          farEnds.push({ e: e.i, end: "u" }, { e: e.i, end: "v" });
        }
      });
      sameColEdges.sort(function(a, b){ return (Math.abs(a.ru - a.rv) - Math.abs(b.ru - b.rv)) || (a.i - b.i); });
      sameColEdges.forEach(function(e){
        var costL = Math.pow(loads[e.from].L + 1, 2) + Math.pow(loads[e.to].L + 1, 2);
        var costR = Math.pow(loads[e.from].R + 1, 2) + Math.pow(loads[e.to].R + 1, 2);
        var s = costL <= costR ? "L" : "R";
        sideU[e.i] = s; sideV[e.i] = s;
        loads[e.from][s]++; loads[e.to][s]++;
      });
      for (var pass = 0; pass < 2000; pass++){
        var bf = null, bGain = 0;
        for (var fi = 0; fi < farEnds.length; fi++){
          var f = farEnds[fi], fe = E[f.e];
          var fs2 = f.end === "u" ? sideU[f.e] : sideV[f.e];
          var fcode = f.end === "u" ? fe.from : fe.to;
          var fopp = fs2 === "L" ? "R" : "L";
          var fgain = loads[fcode][fs2] - loads[fcode][fopp];
          // 端口尚有空间时优先朝向对端，少绕一列。
          if (loads[fcode][fs2] <= 12) continue;
          if (fgain >= 2 && fgain > bGain){ bGain = fgain; bf = f; }
        }
        if (!bf) break;
        var be = E[bf.e], bs = bf.end === "u" ? sideU[bf.e] : sideV[bf.e], bmo = bs === "L" ? "R" : "L";
        var bcode = bf.end === "u" ? be.from : be.to;
        loads[bcode][bs]--; loads[bcode][bmo]++;
        if (bf.end === "u") sideU[bf.e] = bmo; else sideV[bf.e] = bmo;
      }
      // 全系统和功能详情使用同一套几何参数。完成布线后才读取选中功能。
      var BW = 348, FS = 40, CF = 26;
      var PS = 12, SP = 11, LSP = 12, PAD = 18;
      var lineH = 45, codeH = 30;
      function corrOf(col, side){ return side === "R" ? col + 1 : col; }
      var colX = [], trackX = columns.map(function(){ return {}; });
      trackX.push({});
      var ck, xs, TW;

      /* ---- 5. 横向干线：远跨列边每条占一条独立行间车道（y 唯一，不重合） ---- */
      var lanes = [];
      for (ck = 0; ck <= R; ck++) lanes.push([]);
      var farEdges = E.filter(function(e){ return Math.abs(e.cu - e.cv) >= 2; });
      farEdges.sort(function(a, b){
        var d = Math.abs(a.cu - a.cv) - Math.abs(b.cu - b.cv);
        if (d) return d;
        var ka = a.from + a.to, kb = b.from + b.to;
        return ka < kb ? -1 : ka > kb ? 1 : (a.i - b.i);
      });
      farEdges.forEach(function(e){
        var cands = [];
        if (e.ru < e.rv){ for (var k2 = e.ru + 1; k2 <= e.rv; k2++) cands.push(k2); }
        else if (e.ru > e.rv){ for (k2 = e.rv + 1; k2 <= e.ru; k2++) cands.push(k2); }
        else { cands.push(e.ru); cands.push(e.ru + 1); }
        var bch = cands[0], bsc = 1e18, mid = (cands[0] + cands[cands.length - 1]) / 2;
        for (var cj = 0; cj < cands.length; cj++){
          var kc = cands[cj];
          var sc = lanes[kc].length * 2 + Math.abs(kc - mid) * 0.2;
          if (sc < bsc){ bsc = sc; bch = kc; }
        }
        lanes[bch].push(e); e.channel = bch;
      });
      var chH = [], chTop = [], rowY = [], laneY = [];
      for (ck = 0; ck <= R; ck++){
        chH.push(12 + lanes[ck].length * LSP);
        laneY.push({});
        for (var lj = 0; lj < lanes[ck].length; lj++) laneY[ck][lanes[ck][lj].i] = 6 + (lj + 0.5) * LSP;
      }
      var rowH = [], nodeH = {}, nodeW = {}, sysLines = {}, pull = {};
      function balancedLines(name){
        var lines = wrapPx(name, BW-22, FS);
        if (lines.length < 2) return lines;
        var width = Math.ceil(name.length/lines.length);
        var balanced = wrapPx(name, Math.min(width*FS,BW-22), FS);
        return balanced.length === lines.length ? balanced : lines;
      }
      allCodes.forEach(function(code){
        pull[code] = 0;
        sysLines[code] = balancedLines(fn[code] ? fn[code].name : code);
        var count = sysLines[code].length;
        var longest = Math.max.apply(null,sysLines[code].map(function(line){ return line.replace(/[^ -~]/g,"aa").length*FS/2; }));
        nodeW[code] = Math.min(BW,Math.max((fn[code] ? 8 : 5)*CF, Math.ceil(longest)+32));
        var textH = count*lineH + (fn[code] ? codeH : 0) + 20;
        var portH = Math.max(loads[code].L, loads[code].R)*PS + 24;
        nodeH[code] = Math.max(textH, portH);
        var r = rowOf[code];
        rowH[r] = Math.max(rowH[r] || 0, nodeH[code]);
      });
      E.forEach(function(e){
        var sign = Math.sign(e.rv-e.ru);
        pull[e.from] += sign; pull[e.to] -= sign;
      });
      var yy = PAD;
      for (var rr0 = 0; rr0 < R; rr0++){ chTop[rr0] = yy; yy += chH[rr0]; rowY[rr0] = yy; yy += rowH[rr0]; }
      chTop[R] = yy; yy += chH[R];
      var TH = Math.ceil(yy + PAD);

      /* ---- 6. 块矩形 + 端口 y（同列加微偏移：跨列端口 y 永不相等，杜绝同 y 重叠） ---- */
      var rect = {};
      allCodes.forEach(function(code){
        var cc1 = colOf[code], rr1 = rowOf[code];
        // 在各自行带的空余空间内向连接较多的一侧靠拢，整格移动，保留交错端口。
        var slack = (rowH[rr1]-nodeH[code])/2;
        var shift = Math.round(Math.floor(slack/PS)*pull[code]/Math.max(1,deg[code]))*PS;
        rect[code] = {y:rowY[rr1]+slack+shift, w:nodeW[code], h:nodeH[code], c:cc1, r:rr1};
      });
      var ports = {};
      allCodes.forEach(function(c){ ports[c] = { L: [], R: [] }; });
      E.forEach(function(e){
        ports[e.from][sideU[e.i]].push({ e: e.i, other: e.to, otherRow: e.rv, otherCol: e.cv, kind: "out" });
        ports[e.to][sideV[e.i]].push({ e: e.i, other: e.from, otherRow: e.ru, otherCol: e.cu, kind: "in" });
      });
      var portY = {};
      allCodes.forEach(function(code){
        ["L", "R"].forEach(function(side){
          var ps = ports[code][side];
          ps.sort(function(a, b){ var ka = a.kind === "out" ? 0 : 1, kb = b.kind === "out" ? 0 : 1; if (ka !== kb) return ka - kb; return (a.otherRow - b.otherRow) || (a.otherCol - b.otherCol) || (a.e - b.e); });
          // 走廊左右两侧相差半个端口间距，避免相向水平段重合。
          var y0 = rect[code].y + rect[code].h/2 - Math.floor(ps.length/2)*PS + (side === "L" ? PS/2 : 0);
          ps.forEach(function(p, j){ portY[p.e + "|" + (p.kind === "out" ? "u" : "v")] = y0 + j * PS; });
        });
      });

      /* ---- 7. 生成正交折线：同列/相邻列 Z/U 形（2 拐），远跨列走行间干线（4 拐） ---- */
      // 仅纵向区间不相交且有端点间隙的线段可复用同一竖轨。
      {
        var spans = trackX.map(function(){ return []; });
        E.forEach(function(e){
          var u = corrOf(e.cu,sideU[e.i]), v = corrOf(e.cv,sideV[e.i]);
          var a = portY[e.i+"|u"], b = portY[e.i+"|v"];
          function add(k,y,z){ spans[k].push({i:e.i, lo:Math.min(y,z), hi:Math.max(y,z)}); }
          if (u === v) add(u,a,b);
          else {
            var midY = chTop[e.channel]+laneY[e.channel][e.i];
            add(u,a,midY); add(v,b,midY);
          }
        });
        xs = PAD;
        spans.forEach(function(group,k){
          var ends = [];
          group.sort(function(a,b){ return a.lo-b.lo || a.hi-b.hi; });
          group.forEach(function(seg){
            var slot = 0;
            while (slot < ends.length && ends[slot]+SP > seg.lo) slot++;
            ends[slot] = seg.hi;
            trackX[k][seg.i] = [xs+16+slot*SP];
          });
          xs += ends.length ? 32+(ends.length-1)*SP : 12;
          if (k < C){ colX[k] = xs; xs += BW; }
        });
        TW = xs+PAD;
        allCodes.forEach(function(code){
          var p = rect[code], load = loads[code];
          var bias = (load.R-load.L)/Math.max(1,load.R+load.L);
          p.x = colX[p.c]+Math.round((BW-p.w)*(0.5+0.42*bias));
        });
      }
      function portPoint(code, side, y){ var r = rect[code]; return { x: side === "R" ? r.x + r.w : r.x, y: y }; }
      function dedupe(pts){
        var out = [];
        for (var i = 0; i < pts.length; i++){
          var q = out[out.length - 1];
          if (!q || Math.abs(q.x - pts[i].x) > 0.01 || Math.abs(q.y - pts[i].y) > 0.01) out.push(pts[i]);
        }
        for (var k2 = 1; k2 < out.length - 1; ){
          var a = out[k2 - 1], b = out[k2], c = out[k2 + 1];
          var hor = Math.abs(a.y - b.y) < 0.01 && Math.abs(b.y - c.y) < 0.01;
          var ver = Math.abs(a.x - b.x) < 0.01 && Math.abs(b.x - c.x) < 0.01;
          if (hor || ver) out.splice(k2, 1); else k2++;
        }
        return out;
      }
      var paths = [];
      E.forEach(function(e){
        var sU = sideU[e.i], sV = sideV[e.i];
        var yU = portY[e.i + "|u"], yV = portY[e.i + "|v"];
        var pU = portPoint(e.from, sU, yU), pV = portPoint(e.to, sV, yV);
        var ku = corrOf(e.cu, sU), kv = corrOf(e.cv, sV);
        var pts;
        if (Math.abs(e.cu - e.cv) <= 1){
          var tx = trackX[ku][e.i][0];
          pts = [pU, { x: tx, y: yU }, { x: tx, y: yV }, pV];
        } else {
          var x1 = trackX[ku][e.i][0], x2 = trackX[kv][e.i][0];
          var ly = chTop[e.channel] + laneY[e.channel][e.i];
          pts = [pU, { x: x1, y: yU }, { x: x1, y: ly }, { x: x2, y: ly }, { x: x2, y: yV }, pV];
        }
        paths.push(dedupe(pts));
      });

      // 在每条走廊内独立排列平行轨道。仅移动轨道，不移动端口或增添折点。
      // 交换两条轨道只改变它们与彼此引出段的交叉数，按此计算插入代价。
      function orderTracks(groups, axis){
        var other = axis === "x" ? "y" : "x";
        groups.forEach(function(group){
          var bySlot = new Map();
          group.forEach(function(seg){
            var points = paths[seg.i], j = seg.j;
            var a = points[j], b = points[j+1], slot = a[axis];
            if (!bySlot.has(slot)) bySlot.set(slot,[]);
            bySlot.get(slot).push({a:a,b:b,forwardA:points[j-1][axis]>slot,
              forwardB:points[j+2][axis]>slot,lo:Math.min(a[other],b[other]),hi:Math.max(a[other],b[other])});
          });
          function cost(left,right){
            var count = 0;
            left.forEach(function(l){ right.forEach(function(r){
              if (l.forwardA && r.lo<l.a[other] && l.a[other]<r.hi) count++;
              if (l.forwardB && r.lo<l.b[other] && l.b[other]<r.hi) count++;
              if (!r.forwardA && l.lo<r.a[other] && r.a[other]<l.hi) count++;
              if (!r.forwardB && l.lo<r.b[other] && r.b[other]<l.hi) count++;
            }); });
            return count;
          }
          var slots = Array.from(bySlot.keys()).sort(function(a,b){ return a-b; });
          var order = slots.map(function(x){ return bySlot.get(x); });
          var costs = order.map(function(a){ return order.map(function(b){ return cost(a,b); }); });
          var seq = [];
          order.forEach(function(_,i){
            var best = seq.length, delta = 0, min = 0;
            for (var j = seq.length-1; j>=0; j--){
              delta += costs[i][seq[j]]-costs[seq[j]][i];
              if (delta<min){ min=delta; best=j; }
            }
            seq.splice(best,0,i);
          });
          // 再将每条轨道移到使总交叉数下降最多的位置。
          for (var pass=0; pass<3; pass++){
            var changed = false;
            order.forEach(function(_,i){
              var old = seq.indexOf(i), best = old, min = 0;
              for (var dir=-1; dir<=1; dir+=2){
                var delta = 0;
                for (var j=old+dir; j>=0 && j<seq.length; j+=dir){
                  delta += dir*(costs[seq[j]][i]-costs[i][seq[j]]);
                  if (delta<min){ min=delta; best=j; }
                }
              }
              if (old!==best){ seq.splice(old,1); seq.splice(best,0,i); changed=true; }
            });
            if (!changed) break;
          }
          seq.forEach(function(id,index){
            order[id].forEach(function(seg){ seg.a[axis] = seg.b[axis] = slots[index]; });
          });
        });
      }
      var vertical = trackX.map(function(){ return []; });
      var horizontal = lanes.map(function(){ return []; });
      E.forEach(function(e){
        var pts = paths[e.i];
        if (pts.length < 4) return;
        vertical[corrOf(e.cu,sideU[e.i])].push({i:e.i,j:1});
        if (pts.length === 6){
          horizontal[e.channel].push({i:e.i,j:2});
          vertical[corrOf(e.cv,sideV[e.i])].push({i:e.i,j:3});
        }
      });
      orderTracks(vertical,"x");
      // 同一横向通道中共用一个竖轨的端点不能交换先后，否则竖段会重合。
      horizontal.forEach(function(group,k){
        var uses = new Map();
        group.forEach(function(seg){
          paths[seg.i].slice(2,4).forEach(function(p){ uses.set(p.x,(uses.get(p.x)||0)+1); });
        });
        horizontal[k] = group.filter(function(seg){
          return paths[seg.i].slice(2,4).every(function(p){ return uses.get(p.x)===1; });
        });
      });
      orderTracks(horizontal,"y");

      // 仅消除相邻同排端口错位造成的半格台阶。固定块、其他路径及已有交叉的位置顺序。
      function canAlign(e, y){
        var pts = paths[e.i], x0 = Math.min(pts[0].x,pts[3].x), x1 = Math.max(pts[0].x,pts[3].x);
        var gap = PS/2;
        for (var code of [e.from,e.to]){
          var box = rect[code];
          if (y < box.y+10 || y > box.y+box.h-10) return false;
        }
        for (var i=0; i<paths.length; i++){
          if (i===e.i) continue;
          var q = paths[i];
          for (var j=1; j<q.length; j++){
            var a=q[j-1], b=q[j];
            if (Math.max(a.x,b.x)<x0 || Math.min(a.x,b.x)>x1) continue;
            if (a.y===b.y){
              // 同一块侧边保留完整端口间距，其他平行段至少相隔半格。
              var port = a.x===x0 || b.x===x0 || a.x===x1 || b.x===x1;
              if (Math.abs(y-a.y)<(port ? PS : gap)) return false;
            } else {
              var lo=Math.min(a.y,b.y), hi=Math.max(a.y,b.y);
              if (Math.abs(y-lo)<gap || Math.abs(y-hi)<gap) return false;
              var oldY=(a.x<pts[1].x)===(pts[0].x<pts[1].x) ? pts[0].y : pts[3].y;
              if ((lo<oldY && oldY<hi)!==(lo<y && y<hi)) return false;
            }
          }
        }
        return true;
      }
      E.forEach(function(e){
        var pts = paths[e.i];
        if (pts.length!==4 || Math.abs(e.cu-e.cv)!==1 || e.ru!==e.rv ||
            Math.abs(pts[0].y-pts[3].y)!==PS/2) return;
        for (var y of [pts[3].y,pts[0].y]){
          if (!canAlign(e,y)) continue;
          paths[e.i]=[{x:pts[0].x,y:y},{x:pts[3].x,y:y}];
          break;
        }
      });

      /* ---- 8. 画线（高亮：流入绿 / 发出紫；其余淡线），箭头在入块边界 ---- */
      var cur = !sysMode && fn[n.code] ? n.code : null;
      var rel = new Set(), edgePaths = [];
      // 只切换颜色和线宽，桥、补段、箭头与其所属的路径共用同一份样式。
      var paints = E.map(function(e){
        if (!cur) return {dir:"", stroke:"#6B7FA3", arrow:"#394F75", width:1.8};
        if (e.from !== cur && e.to !== cur)
          return {dir:"", stroke:"#CDD4DF", arrow:"#BEC9D9", width:1.8};
        var out = e.from === cur, color = out ? "#B01E8A" : "#087340";
        rel.add(out ? e.to : e.from);
        return {dir:out ? "out" : "in", stroke:color, arrow:color, width:3.4};
      });
      E.forEach(function(e){
        var pts = paths[e.i];
        var d = "M " + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
        for (var pi = 1; pi < pts.length; pi++) d += " L " + pts[pi].x.toFixed(1) + " " + pts[pi].y.toFixed(1);
        var last = pts[pts.length - 1], prev = pts[pts.length - 2];
        var ux = last.x - prev.x, uy = last.y - prev.y, ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
        var paint = paints[e.i], tipCol = paint.arrow;
        var arrowLength = 11, arrowHalf = 4.7;
        var tip = '<polygon points="' + last.x.toFixed(1) + ',' + last.y.toFixed(1) + ' ' + (last.x - ux * arrowLength - uy * arrowHalf).toFixed(1) + ',' + (last.y - uy * arrowLength + ux * arrowHalf).toFixed(1) + ' ' + (last.x - ux * arrowLength + uy * arrowHalf).toFixed(1) + ',' + (last.y - uy * arrowLength - ux * arrowHalf).toFixed(1) + '" fill="' + tipCol + '"/>';
        var fdata = e.items.map(function(it){ return (it.code || "") + "|" + (it.data || String(it.name || "").replace(/^FICD[-\w]*\s+/, "")); }).join("\n");
        edgePaths.push('<g class="arch-edge" data-edge="'+e.i+'" data-from="'+esc(e.from)+'" data-to="'+esc(e.to)+'" data-ficd="'+esc(fdata)+'" data-dir="'+paint.dir+'">'
          + '<path d="'+d+'" fill="none" stroke="'+paint.stroke+'" stroke-width="'+paint.width+'" stroke-linejoin="round"/>'+tip+'</g>');
      });

      var blocks = [];
      allCodes.forEach(function(code){
        var p = rect[code], isFn = !!fn[code], current = code===cur, near = rel.has(code);
        var rows = sysLines[code], center = p.x+p.w/2;
        var top = p.y+(p.h-rows.length*lineH-(isFn ? codeH : 0))/2;
        var ink = current ? "#1E2366" : isFn ? "#2E5A96" : "#30704B";
        var fill = current ? "#42469A" : isFn ? (near ? "#B6BAE8" : "#E9F1FC") : (near ? "#D6EDDD" : "#E9F6EC");
        var title = isFn ? code+" "+fn[code].name : code;
        blocks.push('<g class="arch-node" data-code="'+esc(code)+'"'+(cur && !current && !near ? ' opacity="0.32"' : '')+'><title>'+esc(title+"（"+deg[code]+" 对关系）")+'</title>'
          + '<rect x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'" rx="8" fill="'+fill+'" stroke="'+ink+'" stroke-width="'+(current ? 4 : near ? 3.5 : 2.5)+'"/>'
          + (isFn ? '<text x="'+center+'" y="'+(top+CF*0.9)+'" text-anchor="middle" fill="'+(current ? "#DEE3FF" : ink)+'" font-size="'+CF+'">'+esc(code)+'</text>' : "")
          + rows.map(function(line,j){ return '<text x="'+center+'" y="'+(top+(isFn ? codeH : 0)+FS*0.93+j*lineH)+'" text-anchor="middle" fill="'+(current ? "#FFFFFF" : isFn ? "#142C50" : "#175034")+'" font-size="'+FS+'" font-weight="600">'+esc(line)+'</text>'; }).join("")+'</g>');
      });

      /* 横线跨越，竖线保持连续。 */
      var crossMarks = [];
      for (var ca = 0; ca < E.length; ca++){
        var pA = paths[E[ca].i];
        for (var cb = ca + 1; cb < E.length; cb++){
          var pB = paths[E[cb].i];
          for (var sa = 1; sa < pA.length; sa++){
            var A0 = pA[sa - 1], A1 = pA[sa];
            var Ah = Math.abs(A0.y - A1.y) < 0.01;
            for (var sb = 1; sb < pB.length; sb++){
              var B0 = pB[sb - 1], B1 = pB[sb];
              var Bh = Math.abs(B0.y - B1.y) < 0.01;
              if (Ah === Bh) continue;
              var hE = Ah ? E[ca] : E[cb];
              var hseg = Ah ? [A0, A1] : [B0, B1];
              var vseg = Ah ? [B0, B1] : [A0, A1];
              var hx0 = Math.min(hseg[0].x, hseg[1].x), hx1 = Math.max(hseg[0].x, hseg[1].x);
              var vy0 = Math.min(vseg[0].y, vseg[1].y), vy1 = Math.max(vseg[0].y, vseg[1].y);
              var cx0 = vseg[0].x, cy0 = hseg[0].y;
              if (cx0 > hx0 + 0.5 && cx0 < hx1 - 0.5 && cy0 > vy0 + 0.5 && cy0 < vy1 - 0.5){
                var hPaint = paints[hE.i];
                var rr = 2.5, pts = [];
                for (var kk = 0; kk <= 6; kk++){ var aa = Math.PI * (1 - kk / 6); pts.push((cx0 + rr * Math.cos(aa)).toFixed(1) + "," + (cy0 - rr * Math.sin(aa)).toFixed(1)); }
                // 被跨越的竖线不断：白底圆盖掉横线后，按原样式把这一小段竖线补回（再画横线拱桥）
                var vE = Ah ? E[cb] : E[ca];
                var vPaint = paints[vE.i];
                crossMarks.push('<g class="cross-hop"' +  ' data-h="'+hE.i+'" data-v="'+vE.i+'"'  + '><circle cx="' + cx0.toFixed(1) + '" cy="' + cy0.toFixed(1) + '" r="' + (rr + 0.4) + '" fill="#FBF9F3"/><line x1="' + cx0.toFixed(1) + '" y1="' + (cy0 - rr - 0.8).toFixed(1) + '" x2="' + cx0.toFixed(1) + '" y2="' + (cy0 + rr + 0.8).toFixed(1) + '" stroke="' + vPaint.stroke + '" stroke-width="' + vPaint.width + '" stroke-linecap="butt"/><polyline points="' + pts.join(" ") + '" fill="none" stroke="' + hPaint.stroke + '" stroke-width="' + hPaint.width + '" stroke-linecap="round" stroke-linejoin="round"/></g>');
              }
            }
          }
        }
      }

      var svg = '<svg viewBox="0 0 '+TW+' '+TH+'" data-fit="window" data-focus="'+esc(cur || "")+'" style="display:block;width:100%;height:auto;margin:auto">'
        + edgePaths.join("") + blocks.join("") + crossMarks.join("") + '</svg>';
      if (sysMode) return '<div class="archsec sys-arch" data-sys="1">' + svg + '</div>';
      return '<div class="d-sec ro archsec">' + archHead(n)
        + '<div class="arch-wrap" style="overflow:auto">' + svg + '</div>'
        + '<div class="arch-legend">'
        + (cur ? '<span><i class="arch-sw" style="background:#42469A"></i>当前功能</span><span><i class="arch-sw" style="background:#B6BAE8"></i>相关功能</span><span><i class="arch-sw" style="background:#D6EDDD"></i>相关方</span>'
          + '<span style="color:#087340">接收</span><span style="color:#B01E8A">发出</span>' : '')
        + '<span>点击连线查看 FICD · 点击空白放大</span></div></div>';
    }

    function archTabs(n){
      var hasSingle = (n.ficdOutIds || []).concat(n.ficdInIds || []).some(function(id){ return !!REF.ficd[id]; });
      function tab(view,label){
        var active = view === archView;
        var disabled = view === "single" && !hasSingle;
        return '<button type="button" class="arch-tab'+(active ? ' on' : '')+'" data-v="'+view+'" aria-pressed="'+active+'"'
          + (disabled ? ' disabled title="当前功能暂无收发接口"' : '')+'>'+label+'</button>';
      }
      return '<span class="arch-tabs" role="group" aria-label="功能架构视图">'+tab("single","单功能")+tab("global","总图")+'</span>';
    }
    function archHead(n){
      return '<h5><span class="sec-t">功能架构图（FICD）</span>' + archTabs(n) + '<span class="arch-zoom" role="button" title="点开放大查看">⤢ 放大</span></h5>';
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

      // 按实际出现的列居中，空侧不占位，外框留出相同边距。
      var PAD = 8, HALO = 3, LW = 126, CW = 146, RW = 126, GAP = 128;
      // 仅差一个字就能放下的标题略微加宽，避免尾字另起一行。
      var titleWidth = Math.ceil(measurePx(n.name || "",12.5)) + 26;
      if (titleWidth > CW && titleWidth <= CW + 14) CW = titleWidth;
      var xL = PAD, xC = PAD + (left.length ? LW + GAP : HALO), xR = xC + CW + GAP;
      var W = (right.length ? xR + RW : xC + CW + HALO) + PAD;
      // 每个对端按接口记录逐条排线。多行名称占用额外网格，保持左右端口错开。
      var GRID = 34, FONT = 10, LINE_HEIGHT = 12;
      left.concat(right).forEach(function(g){
        var offset = 0;
        g.ports = g.items.map(function(item, i){
          var lines = splitLabel(label(item), 10);
          var steps = Math.ceil((lines.length * LINE_HEIGHT + 8) / GRID);
          offset += (i ? steps : steps - 1) * GRID;
          return { item: item, lines: lines, offset: offset };
        });
        g.span = offset;
        g.nmLines = g.isFn ? wrapPx(g.name.replace(/^\S+\s+/, ""), LW - 16, 11.5) : [];
        var th = g.isFn ? (30 + Math.max(0, g.nmLines.length - 1) * 13 + 8) : 28;
        g.h = g.span ? Math.max(th, g.span + 42) : th;
      });

      var lh = 0, rh = 0;
      left.forEach(function(g, i){ lh += g.h + (i ? 10 : 0); });
      right.forEach(function(g, i){ rh += g.h + (i ? 10 : 0); });
      var cLines = wrapPx(n.name, CW - 24, 12.5);
      var cH0 = 38 + (cLines.length - 1) * 16;
      var H = Math.max(lh, rh) + 10;
      var ly0 = (H - lh) / 2, ry0 = (H - rh) / 2;
      var yy = ly0; left.forEach(function(g){ g.y = yy; yy += g.h + 10; });
      yy = ry0; right.forEach(function(g){ g.y = yy; yy += g.h + 10; });

      function placePorts(groups, phase){
        var arrows = [], prevBottom = -Infinity;
        groups.forEach(function(g){
          var inset = (g.h - g.span) / 2;
          var first = phase + GRID * Math.round((g.y + inset - phase) / GRID);
          while (first - inset < prevBottom + 8) first += GRID;
          g.y = first - inset;
          prevBottom = g.y + g.h;
          g.ports.forEach(function(port){
            arrows.push({ g: g, item: port.item, lines: port.lines, by: first + port.offset });
          });
        });
        return arrows;
      }
      var lArr = placePorts(left, 0), rArr = placePorts(right, GRID / 2);

      // 先让本功能对齐首末端口的中点，再按整幅图的上下边界确定画布。
      var amin = Infinity, amax = -Infinity;
      lArr.concat(rArr).forEach(function(a){ amin = Math.min(amin,a.by); amax = Math.max(amax,a.by); });
      var cH = Math.max(cH0 + 16, amax - amin + 28);
      var cY = (amin + amax - cH) / 2;
      var topY = cY - HALO, botY = cY + cH + HALO;
      left.concat(right).forEach(function(g){
        topY = Math.min(topY,g.y);
        botY = Math.max(botY,g.y+g.h);
      });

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
      var COL_IN = "#0B8A47", COL_OUT = "#B01E8A";
      var TXT_IN = "#0B6B3A", TXT_OUT = "#8C1268";

      function emitArrow(a, dir){
        var g = a.g, isIn = dir === "in";
        var col = isIn ? COL_IN : COL_OUT, txtcol = isIn ? TXT_IN : TXT_OUT;
        var tipx = isIn ? xC : xR;
        var x1 = isIn ? xL + LW : xC + CW;
        var pts = [{ x: x1, y: a.by }, { x: tipx - 1, y: a.by }];
        var tipY = a.by;
        var tip = '<polygon points="' + tipx + ',' + tipY.toFixed(1) + ' ' + (tipx - 7) + ',' + (tipY - 3.3).toFixed(1) + ' ' + (tipx - 7) + ',' + (tipY + 3.3).toFixed(1) + '" fill="' + col + '"/>';
        var code = a.item.code || "", name = label(a.item);
        var fdataS = code + "|" + name;
        var sfrom = isIn ? g.name : (n.code + " " + n.name);
        var sto = isIn ? (n.code + " " + n.name) : g.name;
        edges.push('<g class="arch-edge" data-from="' + esc(sfrom) + '" data-to="' + esc(sto) + '" data-ficd="' + esc(fdataS) + '" data-dir="' + (isIn ? "in" : "out") + '"><title>' + esc((isIn ? "接收：" : "发出：") + g.name + "\n" + (code ? code + " " : "") + name) + '</title>'
          + '<path d="' + rpath(isIn ? pts : pts) + '" fill="none" stroke="' + col + '" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' + tip + '</g>');

        // 标签：画在水平连线上方、间隙正中（居中）
        var lx = isIn ? (x1 + xC) / 2 : (xC + CW + xR) / 2;
        var lines = a.lines;
        var ly0 = a.by - 5;
        topY = Math.min(topY, ly0 - (lines.length-1)*LINE_HEIGHT - FONT);
        labels.push('<g class="arch-label">'
          + lines.map(function(ln, k){
              return '<text x="' + lx + '" y="' + (ly0 - (lines.length - 1 - k) * LINE_HEIGHT) + '" font-size="' + FONT + '" fill="' + txtcol + '" text-anchor="middle">' + esc(ln) + '</text>';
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
        + '<rect x="' + (xC - 3) + '" y="' + (cY - 3).toFixed(1) + '" width="' + (CW + 6) + '" height="' + (cH + 6).toFixed(1) + '" rx="9" fill="none" stroke="#6C70C9" stroke-opacity="0.55" stroke-width="2.2"/>'
        + '<rect x="' + xC + '" y="' + cY.toFixed(1) + '" width="' + CW + '" height="' + cH.toFixed(1) + '" rx="6" fill="#42469A" stroke="#1E2366" stroke-width="2.2"/>'
        + '<text x="' + (xC + 12) + '" y="' + (cTop + 11) + '" font-size="10.5" fill="#C9D1F5">' + esc(n.code) + '</text>'
        + cLines.map(function(ln, i){ return '<text x="' + (xC + 12) + '" y="' + (cTop + 30 + i * 16) + '" font-size="12.5" font-weight="700" fill="#FFFFFF">' + esc(ln) + '</text>'; }).join("")
        + '</g>');

      H = botY - topY + 2*PAD;
      var svg = '<svg viewBox="0 ' + (topY-PAD) + ' ' + W + ' ' + H + '" width="100%" preserveAspectRatio="xMidYMid meet" style="display:block;max-width:' + W + 'px;margin:0 auto">' + edges.join("") + blocks.join("") + labels.join("") + '</svg>';
      return '<div class="d-sec ro archsec">' + archHead(n)
        + '<div class="arch-wrap" title="点击放大查看">' + svg + '</div>'
        + '<div class="arch-legend"><span><i class="arch-sw cur"></i>本功能</span><span><i class="arch-sw func"></i>其他功能</span><span><i class="arch-sw party"></i>相关方（外部）</span>'
        + '<span style="color:#0B6B3A">——▶ 接收（上游 → 本功能）</span><span style="color:#8C1268">——▶ 发出（本功能 → 下游）</span>'
        + '<span>线上文字 = FICD 承载数据（悬停看编号）</span></div>'
        + '</div>';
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

    function bindEdgeTips(root){
      var tipEl = document.getElementById("archEdgeTip");
      if (!tipEl){ tipEl = document.createElement("div"); tipEl.id = "archEdgeTip"; document.body.appendChild(tipEl); }
      if (!window.__archTipDeleg){
        window.__archTipDeleg = true;
        // 浮层可能比放大窗口更早插入 DOM，显式置顶；移动时只更新合成层位置。
        tipEl.style.cssText = "display:none;position:fixed;z-index:100005;pointer-events:none;left:0;top:0;width:max-content;max-width:min(460px,calc(100vw - 16px));box-sizing:border-box;overflow-wrap:anywhere;white-space:normal;will-change:transform";
        var curG = null, pending = 0, frame = 0, width = 0, height = 0, px = 0, py = 0;
        function hideTip(){
          clearTimeout(pending); pending = 0;
          if (frame) cancelAnimationFrame(frame);
          frame = 0; curG = null; tipEl.style.display = "none";
        }
        tipEl.dismiss = hideTip;
        function placeTip(ev){
          px = ev.clientX; py = ev.clientY;
          if (frame) return;
          frame = requestAnimationFrame(function(){
            frame = 0;
            if (!curG || !curG.isConnected){ hideTip(); return; }
            var x = px+14+width <= innerWidth-6 ? px+14 : px-width-14;
            var y = py+14+height <= innerHeight-6 ? py+14 : py-height-14;
            tipEl.style.transform = "translate3d("+Math.max(6,x)+"px,"+Math.max(6,y)+"px,0)";
          });
        }
        function showTip(g, ev){
          var t = document.getElementById("archEdgeTip"); if (!t) return;
          var frm = g.getAttribute("data-from") || "", to = g.getAttribute("data-to") || "";
          var dir = g.getAttribute("data-dir") || "";
          var tag = dir === "in" ? '<span class="dtag in">接收</span>' : dir === "out" ? '<span class="dtag out">发出</span>' : "";
          var lines = (g.getAttribute("data-ficd") || "").split("\n").filter(function(x){ return x; });
          t.innerHTML = '<div class="t">' + tag + esc(frm) + ' → ' + esc(to) + '</div>' + lines.map(function(x){ var q = x.split("|"); return '<div><span class="c">' + esc(q[0] || "") + '</span> ' + esc(q.slice(1).join("|")) + '</div>'; }).join("");
          t.className = dir === "in" ? "in" : dir === "out" ? "out" : "";
          t.style.display = "block";
          width = t.offsetWidth; height = t.offsetHeight;
          placeTip(ev);
        }
        // 文档级 mousemove 委托：每次移动都按当前所在元素重判，避免 mouseenter 不再触发导致弹不出
        document.addEventListener("mousemove", function(ev){
          var tg = ev.target;
          var g = tg && tg.closest ? tg.closest(".arch-edge") : null;
          if (g && g.dataset.noHover) g = null;
          var out = ev.clientX <= 0 || ev.clientY <= 0 || ev.clientX >= window.innerWidth || ev.clientY >= window.innerHeight;
          if (!g || out || g.ownerSVGElement.dataset.pinned || ev.buttons){
            if (curG) hideTip();
            return;
          }
          px = ev.clientX; py = ev.clientY;
          if (g === curG){ if (!pending) placeTip(ev); return; }
          hideTip();
          curG = g;
          // 快速扫过密集线束时不连续弹窗。停留后按最新指针位置显示。
          pending = setTimeout(function(){
            pending = 0;
            if (curG !== g || !g.isConnected || g.ownerSVGElement.dataset.pinned) return;
            showTip(g,{clientX:px,clientY:py});
          },65);
        });
        document.addEventListener("mousedown", hideTip);
        document.addEventListener("mouseleave", hideTip);
        document.documentElement.addEventListener("mouseleave", hideTip);
        window.addEventListener("blur", hideTip);
        document.addEventListener("mouseout", function(ev){ if (!ev.relatedTarget) hideTip(); });
      }
      root.querySelectorAll(".arch-edge:not([data-no-hover])").forEach(function(g){ g.style.cursor = "pointer"; });
    }

    function enableCtrlWheelZoom(el){
      el.addEventListener("wheel", function(ev){
        if (!ev.ctrlKey) return;
        var svg = el.querySelector("svg"); if (!svg) return;
        ev.preventDefault();
        var vb = (svg.getAttribute("viewBox") || "0 0 662 400").split(/\s+/).map(Number);
        var W = vb[2] || 662, H = vb[3] || 400;
        var cur = svg.clientWidth / W || 1;
        var nz = Math.max(0.01, Math.min(4, cur * (ev.deltaY < 0 ? 1.12 : 1 / 1.12)));
        var r = el.getBoundingClientRect();
        var px = (ev.clientX - r.left + el.scrollLeft) / (W * cur), py = (ev.clientY - r.top + el.scrollTop) / (H * cur);
        el.setAttribute("data-zoom", nz);
        svg.style.width = Math.round(W * nz) + "px";
        svg.style.height = Math.round(H * nz) + "px";
        svg.style.maxWidth = "none";
        el.scrollLeft = px * W * nz - (ev.clientX - r.left);
        el.scrollTop = py * H * nz - (ev.clientY - r.top);
      }, { passive: false });
    }

    // 跨线桥与原线同步着色，避免高亮时用直线盖住桥。
    function bindSystemFocus(svg, detail){
      if (!svg || !svg.querySelector(".arch-edge[data-edge]")) return;
      var edges = Array.from(svg.querySelectorAll(".arch-edge")).sort(function(a,b){ return a.dataset.edge-b.dataset.edge; });
      var nodes = Array.from(svg.querySelectorAll(".arch-node"));
      var marks = edges.map(function(){ return []; });
      svg.querySelectorAll(".cross-hop").forEach(function(g){
        g.style.pointerEvents = "none";
        marks[g.dataset.h].push(g.querySelector("polyline"));
        marks[g.dataset.v].push(g.querySelector("line"));
      });
      function focus(code){
        if (selected != null) return;
        var active = code != null, related = new Set([code]);
        edges.forEach(function(g,i){
          var a = g.dataset.from, b = g.dataset.to;
          var color = a === code ? "#B01E8A" : b === code ? "#087340" : "";
          if (color){ related.add(a); related.add(b); }
          var stroke = color || (active ? "#CBD1DC" : "");
          var path = g.querySelector("path");
          path.style.stroke = stroke;
          path.style.strokeWidth = color ? "3.4" : "";
          g.querySelector("polygon").style.fill = stroke;
          marks[i].forEach(function(m){
            m.style.stroke = stroke;
            m.style.strokeWidth = color ? "3.4" : "";
          });
        });
        nodes.forEach(function(n){
          n.style.opacity = !active || related.has(n.dataset.code) ? "" : "0.42";
          n.querySelector("rect").style.strokeWidth = n.dataset.code === code ? "5" : "";
        });
      }
      if (!detail) nodes.forEach(function(n){
        n.onmouseenter = function(){ focus(n.dataset.code); };
        n.onmouseleave = function(){ focus(null); };
      });
      // 按原始边号处理悬停与锁定，移开时恢复当前视角的颜色。
      var red = "#E11D2E";
      function trace(i,on){
        var g = edges[i], color = on ? red : "";
        var width = on ? "4" : "";
        [g.querySelector("path")].concat(marks[i]).forEach(function(part){
          part.style.stroke = color;
          part.style.strokeWidth = width || (g.dataset.noHover ? part.getAttribute("stroke-width") : "");
          part.style.opacity = on ? "1" : "";
        });
        g.querySelector("polygon").style.fill = color;
      }
      var selected = null, panel = null;
      var host = svg.closest(".arch-zoom-box,.archsec") || svg.parentElement;
      function clearSelection(){
        if (selected != null) trace(selected,false);
        selected = null;
        delete svg.dataset.pinned;
        if (panel) panel.remove();
        panel = null;
      }
      svg.clearSelection = clearSelection;
      svg.addEventListener("click",function(ev){
        if (selected == null || ev.target.closest(".arch-node")) return;
        ev.stopPropagation();
        clearSelection();
      });
      function bind(el,i){
        el.style.cursor = "pointer";
        if (detail && !edges[i].dataset.dir){
          // 无关线不响应悬停，保留明确点击选中能力。
          el.dataset.noHover = "1";
          el.style.cursor = "inherit";
          el.querySelector("path").style.strokeWidth = el.querySelector("path").getAttribute("stroke-width");
        } else {
          el.onmouseenter = function(){ if (selected == null) trace(i,true); };
          el.onmouseleave = function(){ if (selected == null) trace(i,false); };
        }
        el.onclick = function(ev){
          ev.stopPropagation();
          var wrap = svg.closest(".arch-wrap,.arch-zoom-body");
          if (wrap && wrap.__drag){ wrap.__drag=false; return; }
          var same = selected === i;
          clearSelection();
          if (same) return;
          selected = i;
          svg.dataset.pinned = "1";
          trace(i,true);
          var tip = document.getElementById("archEdgeTip");
          if (tip && tip.dismiss) tip.dismiss();
          var d = edges[i].dataset;
          panel = document.createElement("div");
          panel.className = "ficd-selection";
          panel.style.cssText = "position:fixed;z-index:100001;bottom:7vh;"+(ev.clientX>innerWidth/2?"left":"right")+":5vw;width:min(380px,75vw);max-height:36vh;overflow:auto;background:white;color:#172944;border:1px solid #ccd4e4;border-top:3px solid #E11D2E;border-radius:8px;padding:14px;box-shadow:0 4px 22px #17294426;font:14px/1.7 Microsoft YaHei,sans-serif;overflow-wrap:anywhere;white-space:normal;user-select:text";
          var close = document.createElement("button");
          close.textContent = "取消选中";
          close.style.cssText = "float:right;cursor:pointer";
          close.onclick = clearSelection;
          panel.appendChild(close);
          var title = document.createElement("strong");
          title.textContent = d.from+" → "+d.to;
          panel.appendChild(title);
          (d.ficd || "").split("\n").forEach(function(item){
            var row = document.createElement("div");
            row.style.cssText = "margin-top:8px;padding-top:6px;border-top:1px solid #e3e8ef";
            row.textContent = item.replace("|","  ") || "暂无 FICD 信息";
            panel.appendChild(row);
          });
          panel.onclick = function(e){ e.stopPropagation(); };
          host.appendChild(panel);
        };
      }
      edges.forEach(function(g,i){
        if (!g.querySelector(".edge-hit")){
          var hit = g.querySelector("path").cloneNode(false);
          hit.setAttribute("class","edge-hit");
          hit.setAttribute("stroke","transparent"); hit.style.strokeWidth = "6";
          hit.setAttribute("pointer-events","stroke"); g.appendChild(hit);
        }
        bind(g,i);
      });
    }

    function openSysArch(){
      var old = document.getElementById("sysArchMask");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var host = document.createElement("div");
      var model = {code:"__SYS__"};
      host.innerHTML = globalArchBlock(model, true);
      var srcSvg = host.querySelector("svg"); if (!srcSvg) return;
      var vb = (srcSvg.getAttribute("viewBox") || "0 0 1000 800").split(/\s+/).map(Number);
      var W = vb[2] || 1000, H = vb[3] || 800;
      var mask = document.createElement("div");
      mask.id = "sysArchMask"; mask.className = "arch-zoom-mask";
      mask.innerHTML = '<div class="arch-zoom-box">'
        + '<div class="arch-zoom-head"><b>功能架构总图</b><span class="arch-zoom-tip">悬停功能块看收发（绿入、紫出） · 点击连线锁定 FICD · 拱桥表示跨越</span>'
        + '<span class="arch-zoom-ctl"><button type="button" data-z="out" title="缩小">−</button><span class="arch-zoom-pct"></span><button type="button" data-z="in" title="放大">＋</button><button type="button" data-z="fitwin">适应窗口</button><button type="button" data-z="fit">适应宽度</button><button type="button" data-z="close">关闭</button></span></div>'
        + '<div class="arch-zoom-body"></div></div>';
      document.body.appendChild(mask);
      var body = mask.querySelector(".arch-zoom-body");
      var stage = document.createElement("div"); stage.className = "arch-zoom-stage"; body.appendChild(stage);
      var svg = srcSvg.cloneNode(true); svg.removeAttribute("style"); svg.style.display = "block"; svg.style.maxWidth = "none"; stage.appendChild(svg);
      enablePan(body);
      bindEdgeTips(svg);
      bindSystemFocus(svg);
      var zoom = 1;
      function apply(){ svg.style.width = Math.round(W * zoom) + "px"; svg.style.height = Math.round(H * zoom) + "px"; mask.querySelector(".arch-zoom-pct").textContent = Math.round(zoom * 100) + "%"; }
      function fitW(){ zoom = Math.max(0.01, Math.min(3, (body.clientWidth - 32) / W)); apply(); body.scrollTop = 0; body.scrollLeft = 0; }
      function fitWin(){ var zw = (body.clientWidth - 32) / W, zh = (body.clientHeight - 32) / H; zoom = Math.max(0.01, Math.min(3, Math.min(zw, zh))); apply(); body.scrollTop = 0; body.scrollLeft = 0; }
      function close(){
        var tip = document.getElementById("archEdgeTip"); if (tip && tip.dismiss) tip.dismiss();
        document.removeEventListener("keydown", onKey);
        if (mask.parentNode) mask.parentNode.removeChild(mask);
      }
      function onKey(ev){ if (ev.key === "Escape") close(); }
      mask.querySelectorAll("button[data-z]").forEach(function(btn){ btn.onclick = function(){
        var z = btn.getAttribute("data-z");
        if (z === "close") return close();
        if (z === "in") zoom = Math.min(4, zoom * 1.25);
        else if (z === "out") zoom = Math.max(0.01, zoom / 1.25);
        else if (z === "fit") return fitW();
        else if (z === "fitwin") return fitWin();
        apply();
      }; });
      mask.onclick = function(ev){ if (ev.target === mask) close(); };
      body.addEventListener("wheel", function(ev){
        if (!ev.ctrlKey) return;
        ev.preventDefault();
        var r = body.getBoundingClientRect();
        var px = (ev.clientX - r.left + body.scrollLeft) / (W * zoom), py = (ev.clientY - r.top + body.scrollTop) / (H * zoom);
        zoom = Math.max(0.01, Math.min(4, zoom * (ev.deltaY < 0 ? 1.12 : 1 / 1.12)));
        apply();
        body.scrollLeft = px * W * zoom - (ev.clientX - r.left);
        body.scrollTop = py * H * zoom - (ev.clientY - r.top);
      }, { passive: false });
      svg.querySelectorAll(".arch-node").forEach(function(el){
        var code = el.getAttribute("data-code") || ""; var target = null;
        list.forEach(function(x){ if (x.code === code) target = x; });
        if (target){ el.style.cursor = "pointer"; el.onclick = function(ev){ ev.stopPropagation(); close(); pickNode(target.id); }; }
      });
      document.addEventListener("keydown", onKey);
      fitWin();

    }

    function switchArchView(d,n,view){
      var sec = d.querySelector(".archsec");
      if (!sec || view === archView) return false;
      var previous = archView;
      archView = view;
      var html = archBlock(n);
      if (!html){ archView = previous; return false; }
      var tip = document.getElementById("archEdgeTip");
      if (tip && tip.dismiss) tip.dismiss();
      sec.outerHTML = html;
      bindArch(d,n);
      return true;
    }

    function openArchZoom(n){
      var d = document.getElementById("detail");
      var src = d.querySelector(".archsec .arch-wrap svg");
      if (!src) return;
      var old = document.getElementById("archZoomMask");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var W,H,svg,minZoom,zoom;
      var positions = {};
      var mask = document.createElement("div");
      mask.id = "archZoomMask"; mask.className = "arch-zoom-mask";
      mask.innerHTML = '<div class="arch-zoom-box">'
        + '<div class="arch-zoom-head"><b>' + esc(n.code) + ' ' + esc(n.name) + '</b>' + archTabs(n) + '<span class="arch-zoom-tip"></span>'
        + '<span class="arch-zoom-ctl"><button type="button" data-z="out" title="缩小">−</button><span class="arch-zoom-pct"></span><button type="button" data-z="in" title="放大">＋</button><button type="button" data-z="fitwin">适应窗口</button><button type="button" data-z="fit">适应宽度</button><button type="button" data-z="close">关闭</button></span></div>'
        + '<div class="arch-zoom-body"></div></div>';
      document.body.appendChild(mask);
      var body = mask.querySelector(".arch-zoom-body");
      var stage = document.createElement("div");
      stage.className = "arch-zoom-stage";
      body.appendChild(stage);
      enablePan(body);
      function loadView(){
        if (src.clearSelection) src.clearSelection();
        src.querySelectorAll(".arch-edge:hover").forEach(function(el){ if (el.onmouseleave) el.onmouseleave(); });
        svg = src.cloneNode(true);
        svg.removeAttribute("style");
        svg.style.display = "block";
        svg.style.maxWidth = "none";
        stage.replaceChildren(svg);
        W = svg.viewBox.baseVal.width;
        H = svg.viewBox.baseVal.height;
        minZoom = archView === "global" ? 0.01 : 0.2;
        mask.querySelector(".arch-zoom-tip").textContent = archView === "global" ? "绿入、紫出 · 点击连线查看 FICD" : "功能架构图（FICD）";
        mask.querySelectorAll(".arch-tab").forEach(function(tab){
          var active = tab.dataset.v === archView;
          tab.classList.toggle("on",active);
          tab.setAttribute("aria-pressed",String(active));
        });
        if (archView === "global") bindSystemFocus(svg,!!svg.dataset.focus);
        var saved = positions[archView];
        if (saved){
          zoom = saved.zoom;
          apply();
          body.scrollLeft = saved.left;
          body.scrollTop = saved.top;
        } else fitWin();
      }
      mask.querySelectorAll(".arch-tab").forEach(function(tab){
        tab.onclick = function(){
          if (tab.dataset.v === archView) return;
          positions[archView] = {zoom:zoom,left:body.scrollLeft,top:body.scrollTop};
          if (!switchArchView(d,n,tab.dataset.v)) return;
          if (svg.clearSelection) svg.clearSelection();
          src = d.querySelector(".archsec .arch-wrap svg");
          loadView();
        };
      });
      function apply(){
        svg.style.width = Math.round(W * zoom) + "px";
        svg.style.height = Math.round(H * zoom) + "px";
        mask.querySelector(".arch-zoom-pct").textContent = Math.round(zoom * 100) + "%";
      }
      body.addEventListener("wheel", function(ev){
        if (!ev.ctrlKey) return;
        ev.preventDefault();
        var r = body.getBoundingClientRect();
        var px = (ev.clientX - r.left + body.scrollLeft) / (W * zoom), py = (ev.clientY - r.top + body.scrollTop) / (H * zoom);
        zoom = Math.max(minZoom, Math.min(4, zoom * (ev.deltaY < 0 ? 1.12 : 1 / 1.12)));
        apply();
        body.scrollLeft = px * W * zoom - (ev.clientX - r.left);
        body.scrollTop = py * H * zoom - (ev.clientY - r.top);
      }, { passive: false });
      function fitW(){ zoom = Math.max(minZoom, Math.min(3, (body.clientWidth - 32) / W)); apply(); body.scrollTop = 0; body.scrollLeft = 0; }
      function fitWin(){
        var zw = (body.clientWidth - 32) / W, zh = (body.clientHeight - 32) / H;
        zoom = Math.max(minZoom, Math.min(3, Math.min(zw, zh)));
        apply(); body.scrollTop = 0; body.scrollLeft = 0;
      }
      function close(){
        var tip = document.getElementById("archEdgeTip"); if (tip && tip.dismiss) tip.dismiss();
        document.removeEventListener("keydown", onKey);
        if (mask.parentNode) mask.parentNode.removeChild(mask);
      }
      function onKey(ev){ if (ev.key === "Escape") close(); }
      mask.querySelectorAll("button[data-z]").forEach(function(btn){
        btn.onclick = function(){
          var z = btn.getAttribute("data-z");
          if (z === "close") return close();
          if (z === "in") zoom = Math.min(4, zoom * 1.25);
          else if (z === "out") zoom = Math.max(minZoom, zoom / 1.25);
          else if (z === "fit") return fitW();
          else if (z === "fitwin") return fitWin();
          apply();
        };
      });
      mask.onclick = function(ev){ if (ev.target === mask) close(); };
      stage.addEventListener("click",function(ev){
        var el = ev.target.closest(".arch-node");
        if (!el) return;
        var target = list.find(function(x){ return x.code === el.dataset.code; });
        if (target){ ev.stopPropagation(); close(); pickNode(target.id); }
      });
      document.addEventListener("keydown", onKey);
      loadView();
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
          var map = awrap.querySelector("svg");
          bindSystemFocus(map,!!map.dataset.focus);
          awrap.classList.add("arch-global-wrap");
          enablePan(awrap);
        }
      }
      if (awrap) enableCtrlWheelZoom(awrap);
      var az = d.querySelector(".archsec .arch-zoom");
      if (az) az.onclick = function(ev){ if (ev) ev.stopPropagation(); openArchZoom(n); };
      bindEdgeTips(d);
      d.querySelectorAll(".arch-tab").forEach(function(tb){
        tb.onclick = function(ev){
          if (ev) ev.stopPropagation();
          switchArchView(d,n,tb.dataset.v);
        };
      });
    }

    function showDetail(id){
      var n = nodes[id]; if (!n) return;
      var d = document.getElementById("detail");
      d.innerHTML =
        '<div class="fn-heading"><div><div class="d-code">' + esc(n.code) + '</div><div class="d-name">' + esc(n.name) + '</div></div>'
        + commentLink(n,false) + '</div>'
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

      bindComment(d.querySelector(".fn-comment"),n);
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
      const groups=list.filter(n=>n.level==="一级功能"&&!n.def);
      d.innerHTML = '<div class="d-name">数据缺口清单</div>'
        + (F.ifOut&&F.ifIn&&F.ficdOut&&F.ficdIn?'':'<p>接口关联字段不完整，本次未统计接口缺口。请查看下方字段情况。</p>')
        + (groups.length?'<details style="margin:12px 0;color:#526581"><summary style="cursor:pointer">一级功能未填定义 · '+groups.length+' 项，单独统计</summary>'+groups.map(n=>'<div>'+esc(n.code+' '+n.name)+'</div>').join('')+'</details>':'')
        + '<div class="d-tags"><span class="bd bad">共 ' + flat.length + ' 条功能有缺口</span></div>'
        + flat.map(function(n){
            return '<div class="d-sec"><h5>' + esc(n.code + " " + n.name) + '</h5><ul class="d-list">'
              + n.gaps.map(function(g){ return '<li>' + esc(g) + '</li>'; }).join("") + '</ul></div>';
          }).join("")
        + '<div class="d-sec"><h5>本表字段情况</h5><ul class="d-list">'
        + fieldReport().map(function(x){ return '<li>' + (x.f ? "有 " : "缺 ") + esc(x.label) + '</li>'; }).join("")
        + '</ul></div>';
    }

    render("");
    body.addEventListener("mousedown",hideHover);
    if (window.__clearFuncHover){
      window.__clearFuncHover();
      side.removeEventListener("scroll",window.__clearFuncHover,true);
      window.removeEventListener("blur",window.__clearFuncHover);
      document.removeEventListener("mouseleave",window.__clearFuncHover);
    }
    window.__clearFuncHover = hideHover;
    side.addEventListener("scroll",hideHover,true);
    window.addEventListener("blur",hideHover);
    document.addEventListener("mouseleave",hideHover);
    // UC 标签/标题点击：走记录视图
    if (window.__ucClickHandler) document.removeEventListener("click", window.__ucClickHandler, true);
    window.__ucClickHandler = function(e){
      var t = e.target;
      var hit = t && t.closest ? t.closest("[data-uc]") : null;
      if (hit){ e.stopPropagation(); e.preventDefault(); openUC(hit.getAttribute("data-uc")); }
    };
    document.addEventListener("click", window.__ucClickHandler, true);
    document.getElementById("treeSearch").oninput = function(e){ render(e.target.value); };
    document.getElementById("expandAll").onclick = function(){
      body.querySelectorAll(".tchildren").forEach(function(k){ k.style.display = ""; });
      body.querySelectorAll(".tcar").forEach(function(c){ if (c.textContent !== "") c.textContent = "▾"; });
    };
    document.getElementById("collapseAll").onclick = function(){
      body.querySelectorAll(".tchildren").forEach(function(k){ k.style.display = "none"; });
      body.querySelectorAll(".tcar").forEach(function(c){ if (c.textContent !== "") c.textContent = "▸"; });
    };
    document.getElementById("gapList").onclick = showGapList;
    document.getElementById("sysArchBtn").onclick = openSysArch;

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
