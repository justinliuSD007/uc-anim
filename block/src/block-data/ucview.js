/* ---------- A04 场景用例：总览 / UC 图 / UC 详情（说明书+行为+接口+时序图） ---------- */
(function(){
  var NS = "http://www.w3.org/2000/svg";
  var T4 = "tbl2gY1r6Cr736X2";
  var APP_TOKEN = "KtljbY9iSaTNi6sEAQOcOsURnlc";
  var t4Handle = null, srcFieldId = null, F = {};
  var activeViewId = null, recordViewId = null, refreshTimer = null;
  var playBreak = {};   // 断点续播：按 UC 记最后结束的步骤；仅存内存，刷新页面即清空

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
  function parseSrc(src){
    var main = "", related = [], ext = [], inc = [];
    if (!src) return { main: main, related: related, ext: ext, inc: inc };
    var lines = src.split("\n"), curBox = "";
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
      var mi = s.match(/(?:include|包含)\s*[：:]?\s*(UC-\d{2})/gi);
      if (mi) mi.forEach(function(x){ var c = (x.match(/UC-\d{2}/) || [""])[0]; if (c && inc.indexOf(c) < 0) inc.push(c); });
    });
    related = related.filter(function(x, i, a){ return a.indexOf(x) === i; });
    return { main: main, related: related, ext: ext, inc: inc };
  }

  var FIELDS = [
    { key: "spec", list: [
      { name: "主执行者", ro: true }, { name: "相关方", ro: true },
      { name: "触发", edit: true }, { name: "前置条件", edit: true },
      { name: "正常结果", edit: true }, { name: "可选结果", edit: true }, { name: "后置条件", edit: true }
    ]},
    { key: "beh", title: "行为", list: [
      { name: "产生行为", ro: true }, { name: "复用的行为", ro: true }
    ]},
    { key: "ifc", title: "接口信息", list: [
      { name: "关联接口信息", ro: true }, { name: "UAS级功能接口信息（FICD）", ro: true }
    ]},
    { key: "other", title: "其他", list: [
      { name: "产品特性域", ro: true }, { name: "运行场景", ro: true }, { name: "UC详情", ro: true }
    ]}
  ];

  function loadUCs(){
    var fNo = findField("场景用例编号"), fName = findField("场景用例名称"),
        fDom = findField("产品特性域"), fSrc = findField("时序图源码"),
        fBrief = findField("场景用例概述"), fMap = findField("UC图");
    if (fSrc) srcFieldId = fSrc.id;
    return (api.records || []).map(function(r){
      var p = parseSrc(plain(r, fSrc));
      var dom = linkText(r, fDom).join("") || "未分域";
      var map = fMap ? plain(r, fMap).trim() : "";
      return {
        id: r.recordId, rec: r,
        no: plain(r, fNo).trim(),
        name: plain(r, fName).trim(),
        brief: plain(r, fBrief).trim(),
        domain: dom, diagram: map || dom,
        main: p.main || "未标明", related: p.related, ext: p.ext, inc: p.inc || []
      };
    }).filter(function(x){ return x.no; }).sort(function(a, b){ return a.no < b.no ? -1 : 1; });
  }

  window.canRenderUC = function(){
    return !!(findField("场景用例编号") && findField("时序图源码"));
  };

  /* 读最新记录（失败退回缓存） */
  function freshRecord(u){
    try {
      if (!t4Handle && api.base) t4Handle = api.base.getTable(T4);
      if (t4Handle){
        return Promise.resolve(t4Handle).then(function(t){
          return (t.getRecordById ? t.getRecordById(u.id) : null);
        }).then(function(rec){ return rec || u.rec; }).catch(function(){ return u.rec; });
      }
    } catch (e) {}
    return Promise.resolve(u.rec);
  }

  window.renderUCView = function(){
    t4Handle = null;
    var ucs = loadUCs();
    var diagrams = [];
    ucs.forEach(function(u){ if (diagrams.indexOf(u.diagram) < 0) diagrams.push(u.diagram); });
    diagrams.sort();
    var sel = { mode: "overview", diagram: null, uc: null };
    try {
      if (api.base && api.base.getActiveView){
        Promise.resolve(api.base.getActiveView()).then(function(v){
          if (v) activeViewId = v.id || v.viewId || v.viewID || null;
        }).catch(function(){});
      }
    } catch (e){}
    // 记录链接要落到标准表格视图：当前“用例可视化”是插件视图，带 record 打开卡片会 404
    try {
      if (api.table && api.table.getViewMetaList){
        Promise.resolve(api.table.getViewMetaList()).then(function(vs){
          var grids = (vs || []).filter(function(v){ return v && (v.type === 1 || v.type === "Grid" || v.type === "grid"); });
          var pick = null;
          for (var i = 0; i < grids.length; i++) if (/清单/.test(grids[i].name || "")) { pick = grids[i]; break; }
          if (!pick) pick = grids[0] || null;
          if (pick && pick.id) recordViewId = pick.id;
        }).catch(function(){});
      }
    } catch (e){}

    var side = document.getElementById("side"), stage = document.getElementById("stage");
    document.getElementById("graph").style.display = "none";
    document.getElementById("hint").style.display = "none";
    side.style.width = "320px"; side.style.flex = "0 0 320px";
    side.innerHTML = '';
    stage.innerHTML = '<div class="uc-stage" id="ucStage"></div>';

    var head = document.createElement("div");
    head.className = "tree-head";
    head.innerHTML = '<input id="ucSearch" class="tree-search" placeholder="搜索 UC 编号或名称…" />'
      + '<div class="uc-domains" id="ucDomains"></div>';
    side.appendChild(head);
    var body = document.createElement("div");
    body.className = "uc-list";
    side.appendChild(body);

    function findUC(id){ return ucs.filter(function(x){ return x.id === id; })[0]; }

    function renderChips(){
      document.getElementById("ucDomains").innerHTML =
        '<span class="dom-chip' + (sel.mode === "overview" ? " on" : "") + '" data-dgm="__all__">UC 总览</span>'
        + diagrams.map(function(d){
            var on = (sel.mode === "diagram" && sel.diagram === d) || (sel.mode === "detail" && sel.uc && sel.uc.diagram === d);
            return '<span class="dom-chip' + (on ? " on" : "") + '" data-dgm="' + esc(d) + '">' + esc(d) + '</span>';
          }).join("");
      document.querySelectorAll("#ucDomains .dom-chip").forEach(function(el2){
        el2.onclick = function(){
          var d = el2.getAttribute("data-dgm");
          if (d === "__all__"){ sel.mode = "overview"; sel.uc = null; }
          else { sel.mode = "diagram"; sel.diagram = d; sel.uc = null; }
          renderChips(); renderList(document.getElementById("ucSearch").value); renderMain();
        };
      });
    }

    function renderList(kw){
      var k = (kw || "").trim().toLowerCase();
      var items = ucs.filter(function(u){
        if (sel.mode === "diagram" && u.diagram !== sel.diagram) return false;
        return !k || (u.no + " " + u.name).toLowerCase().indexOf(k) >= 0;
      });
      body.innerHTML = items.map(function(u){
        var on = sel.mode === "detail" && sel.uc && sel.uc.id === u.id;
        return '<div class="uc-item' + (on ? " on" : "") + '" data-id="' + u.id + '"><div class="uc-item-l"><span class="uc-code">' + esc(u.no) + '</span>'
          + '<span class="uc-item-n">' + esc(u.name) + '</span></div>'
          + '<div class="uc-item-m">' + esc(u.main) + ' ｜ ' + esc(u.diagram) + (u.ext.length ? ' ｜ 转 ' + esc(u.ext.join(" ")) : "") + '</div></div>';
      }).join("") || '<div class="tree-empty">没有匹配的 UC</div>';
      body.querySelectorAll(".uc-item").forEach(function(el2){
        el2.onclick = function(){
          var u = findUC(el2.getAttribute("data-id"));
          if (!u) return;
          sel.mode = "detail"; sel.uc = u; sel.diagram = u.diagram;
          body.querySelectorAll(".uc-item").forEach(function(x){ x.classList.toggle("on", x === el2); });
          renderChips(); renderMain();
        };
        el2.oncontextmenu = function(ev){
          ev.preventDefault(); ev.stopPropagation();
          var u = findUC(el2.getAttribute("data-id"));
          if (u) showMenu(ev.clientX, ev.clientY, u);
        };
      });
    }

    function goBack(){
      if (sel.mode === "detail"){
        sel.mode = "diagram"; sel.diagram = (sel.uc && sel.uc.diagram) || sel.diagram; sel.uc = null;
      } else if (sel.mode === "diagram"){
        sel.mode = "overview"; sel.uc = null;
      } else return;
      renderChips(); renderList(document.getElementById("ucSearch").value); renderMain();
    }

    function renderMain(){
      var st = document.getElementById("ucStage");
      if (sel.mode === "overview"){ st.innerHTML = overviewHtml(); bindOverview(); return; }
      if (sel.mode === "diagram"){
        st.innerHTML = '<div class="uc-stage-head"><button class="uc-back" id="ucBack" title="返回上一级" aria-label="返回上一级">←</button><span>' + esc(sel.diagram) + ' · UC 图</span></div><div id="ucSvg"></div><div id="ucRel"></div>';
        var bk = document.getElementById("ucBack");
        if (bk) bk.onclick = goBack;
        renderUseCase(sel.diagram);
        return;
      }
      renderDetail(sel.uc);
    }

    function overviewHtml(){
      var html = '<div class="uc-stage-head">UC 总览 · ' + diagrams.length + ' 张 UC 图 / ' + ucs.length + ' 个 UC</div><div class="ov-grid">';
      diagrams.forEach(function(d){
        var list = ucs.filter(function(u){ return u.diagram === d; });
        var mains = [], doms = [];
        list.forEach(function(u){ if (mains.indexOf(u.main) < 0) mains.push(u.main); if (doms.indexOf(u.domain) < 0) doms.push(u.domain); });
        html += '<div class="ov-card"><div class="ov-h" data-dgm="' + esc(d) + '">' + esc(d) + '</div>'
          + '<div class="ov-m">主执行者：' + esc(mains.join("、")) + '</div>'
          + '<div class="ov-m">产品特性域：' + esc(doms.join("、")) + '</div>'
          + '<ul class="ov-ucs">' + list.map(function(u){
              return '<li data-uc="' + u.id + '"><span class="uc-code">' + esc(u.no) + '</span> ' + esc(u.name) + '</li>';
            }).join("") + '</ul></div>';
      });
      return html + '</div>';
    }
    function bindOverview(){
      document.querySelectorAll("#ucStage .ov-h").forEach(function(el2){
        el2.style.cursor = "pointer";
        el2.onclick = function(){
          sel.mode = "diagram"; sel.diagram = el2.getAttribute("data-dgm"); sel.uc = null;
          renderChips(); renderList(document.getElementById("ucSearch").value); renderMain();
        };
      });
      document.querySelectorAll("#ucStage .ov-ucs li").forEach(function(el2){
        el2.onclick = function(){
          var u = findUC(el2.getAttribute("data-uc"));
          if (!u) return;
          sel.mode = "detail"; sel.uc = u; sel.diagram = u.diagram;
          renderChips(); renderList(document.getElementById("ucSearch").value); renderMain();
        };
        el2.oncontextmenu = function(ev){
          ev.preventDefault(); ev.stopPropagation();
          var u = findUC(el2.getAttribute("data-uc"));
          if (u) showMenu(ev.clientX, ev.clientY, u);
        };
      });
    }

    /* ---------- UC 详情：上=记录数据（可改），下=时序图 ---------- */
    function fieldHtml(item, rec){
      var f = findField(item.name);
      if (!f) return "";
      if (item.ro){
        var vals = linkText(rec, f);
        var isLink = f.type === 18 || f.type === 21;
        var content;
        if (isLink){
          // 一项一行：有的字段把多个名称用逗号串在一个 text 里，这里拆开
          var items = [];
          vals.forEach(function(t){
            String(t).split(/[,，]/).forEach(function(x){ x = x.trim(); if (x) items.push(x); });
          });
          content = items.length
            ? items.map(function(t){ return '<div class="ud-item">' + esc(t) + '</div>'; }).join("")
            : '<span class="ud-empty">—</span>';
        } else {
          var v = plain(rec, f).trim();
          if (f.name === "UC详情" && v){
            var raw = rec.fields ? rec.fields[f.id] : null;
            var url = raw && raw.link ? raw.link : "";
            content = url ? '<a class="ud-link" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(v) + '</a>' : esc(v);
          } else {
            content = v ? esc(v) : '<span class="ud-empty">—</span>';
          }
        }
        return '<div class="ud-field ro"><div class="ud-fh"><span class="ud-k">' + esc(item.name) + '</span></div><div class="ud-fv">' + content + '</div></div>';
      }
      // 可编辑
      var val = plain(rec, f).trim();
      return '<div class="ud-field ed" data-fid="' + f.id + '" data-fname="' + esc(item.name) + '">'
        + '<div class="ud-fh"><span class="ud-k">' + esc(item.name) + '</span><button class="mini-edit">编辑</button></div>'
        + '<div class="ed-view"><div class="ud-fv">' + (val ? esc(val).replace(/\n/g, "<br>") : '<span class="ud-empty">—</span>') + '</div></div>'
        + '<div class="ed-form"><textarea rows="3">' + esc(val) + '</textarea>'
        + '<div class="ed-acts"><button class="ed-save">保存</button><button class="ed-cancel">取消</button></div></div>'
        + '</div>';
    }

    function renderDetail(u){
      var st = document.getElementById("ucStage");
      st.innerHTML = '<div class="ud-wrap"><div class="ud-loading">正在读取最新记录…</div></div>';
      freshRecord(u).then(function(rec){
        if (rec) u.rec = rec;
        u.main = parseSrc(plain(rec, findField("时序图源码"))).main || u.main;
        u.related = parseSrc(plain(rec, findField("时序图源码"))).related;
        st.innerHTML = detailHtml(u, rec);
        bindDetail(u);
        loadSeq(u, rec);
      });
    }

    function detailHtml(u, rec){
      var secHtml = FIELDS.map(function(sec){
        var rows = sec.list.map(function(item){ return fieldHtml(item, rec); }).join("");
        if (!rows) return "";
        var title = sec.title || "用例说明书";
        return '<div class="ud-sec"><div class="ud-sh">' + esc(title) + '</div><div class="ud-grid">' + rows + '</div></div>';
      }).join("");
      return '<div class="ud-wrap">'
        + '<div class="ud-head"><div class="ud-title"><button class="uc-back" id="ucBackTop" title="返回上一级" aria-label="返回上一级">←</button><span class="uc-code">' + esc(u.no) + '</span> <b>' + esc(u.name) + '</b>'
        + (u.diagram ? ' <span class="dom">' + esc(u.diagram) + '</span>' : '') + '</div>'
        + '<div class="ud-actions"><button id="udBack" class="uc-btn ghost">← 返回 UC 图</button>'
        + '<button id="udRec" class="uc-btn">打开飞书记录</button></div></div>'
        + secHtml
        + '<div class="ud-seq"><div class="ud-sh ud-seq-head"><span>时序图</span><span class="ud-seq-acts"><button class="mini-edit" id="seqPlay">' + (playBreak[u.id] != null ? "▶ 断点续播" : "▶ 开始播放") + '</button><button class="mini-edit" id="seqEdit">编辑时序图源码</button></span></div>'
        + '<div class="ed-form" id="seqForm"><textarea rows="10" id="seqTa" spellcheck="false">' + esc(plain(rec, findField("时序图源码"))) + '</textarea>'
        + '<div class="ed-acts"><button class="ed-save" id="seqSave">保存并重绘</button><button class="ed-cancel" id="seqCancel">取消</button></div></div>'
        + '<div id="udSeq"></div><div id="udPlay" style="display:none"></div></div>'
        + '</div>';
    }

    function bindDetail(u){
      var st = document.getElementById("ucStage");
      var back = document.getElementById("udBack");
      if (back) back.onclick = goBack;
      var backTop = document.getElementById("ucBackTop");
      if (backTop) backTop.onclick = goBack;
      var recBtn = document.getElementById("udRec");
      if (recBtn) recBtn.onclick = function(){
        try {
          var sdk = api.sdk || window.BlockBitable;
          var ui = sdk && sdk.bitable && sdk.bitable.ui;
          if (ui && ui.showRecordDetailDialog) Promise.resolve(ui.showRecordDetailDialog({ tableId: T4, recordId: u.id })).catch(function(){});
        } catch (e){}
      };
      var seqPlay = document.getElementById("seqPlay");
      if (seqPlay) seqPlay.onclick = function(){
        var src = plain(u.rec, findField("时序图源码"));
        startPlayer(u, src);
      };
      var seqEdit = document.getElementById("seqEdit");
      if (seqEdit) seqEdit.onclick = function(){
        var f = document.getElementById("seqForm"); if (f) f.style.display = "block";
        seqEdit.style.display = "none";
        var ta = document.getElementById("seqTa"); if (ta) ta.focus();
      };
      var seqCancel = document.getElementById("seqCancel");
      if (seqCancel) seqCancel.onclick = function(){
        var f = document.getElementById("seqForm"); if (f) f.style.display = "none";
        if (seqEdit) seqEdit.style.display = "";
      };
      var seqSave = document.getElementById("seqSave");
      if (seqSave) seqSave.onclick = function(){
        var ta = document.getElementById("seqTa");
        saveSource(u, ta ? ta.value : "");
      };
      st.querySelectorAll(".ud-field .mini-edit").forEach(function(btn){
        btn.onclick = function(){
          var sec = btn.closest(".ud-field");
          sec.querySelector(".ed-view").style.display = "none";
          sec.querySelector(".ed-form").style.display = "block";
          btn.style.display = "none";
        };
      });
      st.querySelectorAll(".ed-cancel").forEach(function(btn){
        btn.onclick = function(){
          var sec = btn.closest(".ud-field");
          sec.querySelector(".ed-view").style.display = "";
          sec.querySelector(".ed-form").style.display = "none";
          sec.querySelector(".mini-edit").style.display = "";
        };
      });
      st.querySelectorAll(".ed-save").forEach(function(btn){
        btn.onclick = function(){
          var sec = btn.closest(".ud-field");
          var fid = sec.getAttribute("data-fid"), fname = sec.getAttribute("data-fname");
          var val = sec.querySelector("textarea").value;
          saveField(u, fid, fname, val);
        };
      });
    }

    function saveField(u, fid, fname, val){
      if (!api.table || !api.table.setCellValue){
        if (typeof toast === "function") toast("当前环境不支持写入", true);
        return;
      }
      api.table.setCellValue(fid, u.id, val).then(function(res){
        if (res === false) throw new Error("返回 false");
        return freshRecord(u);
      }).then(function(rec){
        if (rec) u.rec = rec;
        var now = plain(rec, { id: fid }).trim();
        if ((now || "") !== (val || "")) throw new Error("回读内容不一致");
        if (typeof toast === "function") toast("已保存「" + fname + "」", false);
        renderList(document.getElementById("ucSearch").value);
        renderDetail(u);
      }).catch(function(err){
        if (typeof toast === "function") toast("保存失败：" + ((err && err.message) || err), true);
      });
    }

    function saveSource(u, val){
      var lint=window.SeqView.validate(val);
      if(lint.errs.length){
        toast("未保存，"+lint.errs[0],true);
        return;
      }
      if(lint.warns.length)toast(lint.warns[0],true);
      var f = findField("时序图源码");
      if (!f || !api.table || !api.table.setCellValue){
        if (typeof toast === "function") toast("当前环境不支持写入", true);
        return;
      }
      api.table.setCellValue(f.id, u.id, val).then(function(res){
        if (res === false) throw new Error("返回 false");
        return freshRecord(u);
      }).then(function(rec){
        if (rec) u.rec = rec;
        var now = plain(rec, f);
        if ((now || "") !== (val || "")) throw new Error("回读内容不一致");
        delete playBreak[u.id];
        if (typeof toast === "function") toast("时序图源码已保存，正在重绘", false);
        renderList(document.getElementById("ucSearch").value);
        renderDetail(u);
      }).catch(function(err){
        if (typeof toast === "function") toast("保存失败：" + ((err && err.message) || err), true);
      });
    }

    /* ---------- 记录链接 / 右键评论 ---------- */
    function recordUrl(u){
      var vid = recordViewId || activeViewId || null;
      var p = null;
      try {
        var sdk = api.sdk || window.BlockBitable;
        var br = sdk && sdk.bitable && sdk.bitable.bridge;
        if (br && br.getBitableUrl && vid){
          p = Promise.resolve(br.getBitableUrl({ tableId: T4, viewId: vid, recordId: u.id })).catch(function(){ return null; });
        }
      } catch (e) {}
      return Promise.resolve(p).then(function(url){
        if (url && typeof url === "string" && /^https?:\/\//.test(url)) return url;
        return "https://govy.feishu.cn/base/" + APP_TOKEN + "?table=" + T4 + (vid ? "&view=" + vid : "") + "&record=" + u.id;
      });
    }
    function copyText(txt){
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt).then(function(){ return true; }).catch(function(){ return false; });
      } catch (e) {}
      return Promise.resolve(false);
    }
    function openUrl(url){
      var w = null;
      try { w = window.open(url, "_blank"); } catch (e) {}
      if (!w){ copyText(url).then(function(){ if (typeof toast === "function") toast("已复制记录链接，请在浏览器打开后评论", false); }); }
    }
    function openRecordCard(u){
      recordUrl(u).then(function(url){ openUrl(url); });
    }
    function openRecordDetail(u){
      try {
        var sdk = api.sdk || window.BlockBitable;
        var ui = sdk && sdk.bitable && sdk.bitable.ui;
        if (ui && ui.showRecordDetailDialog) Promise.resolve(ui.showRecordDetailDialog({ tableId: T4, recordId: u.id })).catch(function(){});
      } catch (e){}
    }
    var menuEl = null;
    function hideMenu(){
      if (menuEl){ menuEl.style.display = "none"; }
    }
    function showMenu(x, y, u){
      if (!menuEl){
        menuEl = document.createElement("div");
        menuEl.id = "ucMenu";
        document.body.appendChild(menuEl);
        document.addEventListener("click", hideMenu);
        document.addEventListener("keydown", function(e){ if (e.key === "Escape") hideMenu(); });
        window.addEventListener("blur", hideMenu);
      }
      menuEl.innerHTML = '<div class="um-title">' + esc(u.no + " " + u.name) + '</div>'
        + '<div class="um-item" data-act="comment">💬 评论（打开记录卡片 · 评论 Tab）</div>'
        + '<div class="um-item" data-act="record">📄 打开记录详情</div>'
        + '<div class="um-item" data-act="copy">🔗 复制记录链接</div>';
      menuEl.style.display = "block";
      var w = menuEl.offsetWidth, h = menuEl.offsetHeight;
      menuEl.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + "px";
      menuEl.style.top = Math.max(8, Math.min(y, window.innerHeight - h - 8)) + "px";
      menuEl.querySelectorAll(".um-item").forEach(function(it){
        it.onclick = function(ev){
          ev.stopPropagation();
          var act = it.getAttribute("data-act");
          hideMenu();
          if (act === "comment") openRecordCard(u);
          else if (act === "record") openRecordDetail(u);
          else if (act === "copy") recordUrl(u).then(function(url){ return copyText(url).then(function(ok){ if (typeof toast === "function") toast(ok ? "已复制记录链接" : "复制失败，请手动复制：" + url, !ok); }); });
        };
      });
    }
    function bindContextMenus(scope){
      scope.querySelectorAll("[data-uc], [data-id]").forEach(function(el2){
        if (!el2.classList.contains("uc-item") && !el2.classList.contains("ov-ucs") && !el2.classList.contains("uc-node")) return;
      });
      scope.querySelectorAll(".uc-item").forEach(function(el2){
        el2.oncontextmenu = function(ev){
          ev.preventDefault(); ev.stopPropagation();
          var u = findUC(el2.getAttribute("data-id")); if (u) showMenu(ev.clientX, ev.clientY, u);
        };
      });
    }
    function registerDataChange(){
      try {
        var sdk = api.sdk || window.BlockBitable;
        var br = sdk && sdk.bitable && sdk.bitable.bridge;
        if (!br || !br.onDataChange) return;
        br.onDataChange(function(){
          if (sel.mode !== "detail" || !sel.uc) return;
          clearTimeout(refreshTimer);
          refreshTimer = setTimeout(function(){
            var u = sel.uc;
            freshRecord(u).then(function(rec){
              if (!rec || !sel.uc || sel.uc.id !== u.id) return;
              var changed = JSON.stringify(rec.fields) !== JSON.stringify((u.rec && u.rec.fields) || {});
              u.rec = rec;
              if (changed){
                u.main = parseSrc(plain(rec, findField("时序图源码"))).main || u.main;
                renderDetail(u);
              }
            }).catch(function(){});
          }, 600);
        });
      } catch (e) {}
    }

    function startPlayer(u, src, at){
      var box = document.getElementById("udPlay");
      var seqStatic = document.getElementById("udSeq");
      var seqPlay = document.getElementById("seqPlay");
      if (!box) return;
      if (!window.UcPlay){
        if (typeof toast === "function") toast("播放器未加载", true);
        return;
      }
      var bp = (playBreak[u.id] != null) ? playBreak[u.id] : null;
      if(bp && bp.source!==src){delete playBreak[u.id];bp=null;}
      var resumeAt = typeof at==="number"?at:bp && typeof bp === "object" ? bp.step : bp;
      var resumeSpeed = bp && typeof bp === "object" ? bp.speed : 1;
      if (seqStatic) seqStatic.style.display = "none";
      box.style.display = "block";
      if (seqPlay) seqPlay.style.display = "none";
      window.UcPlay.mount(box, src || "", {
        resumeAt: resumeAt, single:typeof at==="number",
        speed: resumeSpeed || 1,
        position: typeof at==='number' ? null : bp?.position,
        onEnd: function(step, speed, position){
          playBreak[u.id] = { step: step, speed: speed || 1,source:src,position };
          if (typeof toast === "function") toast("已结束播放，可点「断点续播」继续", false);
        },
        onClose: function(){
          box.style.display = "none";
          box.innerHTML = "";
          if (seqStatic) seqStatic.style.display = "";
          if (seqPlay){
            seqPlay.style.display = "";
            seqPlay.textContent = (playBreak[u.id] != null ? "▶ 断点续播" : "▶ 开始播放");
          }
        }
      });
      try { box.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e){}
    }

    function loadSeq(u, rec){
      var box = document.getElementById("udSeq");
      if (!box) return;
      box.innerHTML = '<div class="seq-loading">正在渲染时序图…</div>';
      var src = plain(rec, findField("时序图源码"));
      if(window.SeqView && src){
        window.SeqView.render(box,src,function(index){startPlayer(u,src,index)});
      }
      else box.innerHTML = '<div class="seq-empty">该 UC 尚未填写时序图源码</div>';
    }

    /* ---------- UC 图：mermaid usecase-beta 渲染（失败回退自绘 SVG） ---------- */
    var mmdPromise = null, mmdSeq = 0;
    function loadMermaid(){
      if (window.mermaid && window.mermaid.render) return Promise.resolve(window.mermaid);
      if (mmdPromise) return mmdPromise;
      mmdPromise = new Promise(function(resolve, reject){
        var s = document.createElement("script");
        s.src = "./vendor/mermaid-bundle.js";
        s.onload = function(){
          try {
            if (!window.mermaid) return reject(new Error("mermaid 未就绪"));
            window.mermaid.initialize({ startOnLoad: false, securityLevel: "loose", usecase: { useMaxWidth: false } });
            resolve(window.mermaid);
          } catch (e){ reject(e); }
        };
        s.onerror = function(){ reject(new Error("mermaid 脚本加载失败")); };
        document.head.appendChild(s);
      });
      return mmdPromise;
    }
    function lbl(t){ return '"' + String(t == null ? "" : t).replace(/"/g, "#quot;").replace(/\n/g, " ") + '"'; }
    function ucId(no){ return "U_" + String(no).replace(/[^A-Za-z0-9_]/g, "_"); }
    function buildMmdSource(name, list){
      var byNo = {};
      ucs.forEach(function(u){ byNo[u.no] = u; });
      var actorIds = {}, src = ["usecase-beta", "direction TD"];
      list.forEach(function(u){
        if (!actorIds[u.main]) actorIds[u.main] = "A" + (Object.keys(actorIds).length + 1);
      });
      Object.keys(actorIds).forEach(function(m){ src.push("actor " + actorIds[m] + "(" + lbl(m) + ")"); });
      list.forEach(function(u){ src.push(ucId(u.no) + "(" + lbl(u.no + " " + u.name) + ")"); });
      list.forEach(function(u){ src.push(actorIds[u.main] + " --> " + ucId(u.no)); });
      var seen = {};
      list.forEach(function(u){
        (u.ext || []).forEach(function(t){
          var x = byNo[t];
          if (!x || x.diagram !== name) return;
          var key = "e:" + u.no + ">" + t;
          if (seen[key]) return; seen[key] = 1;
          src.push(ucId(u.no) + " ..> : extend " + ucId(t));
        });
      });
      list.forEach(function(u){
        (u.inc || []).forEach(function(t){
          var x = byNo[t];
          if (!x || x.diagram !== name) return;
          var key = "i:" + u.no + ">" + t;
          if (seen[key]) return; seen[key] = 1;
          src.push(ucId(u.no) + " ..> : include " + ucId(t));
        });
      });
      return src.join("\n");
    }
    function bindMmdClicks(box, list){
      var svg = box.querySelector("svg");
      if (!svg) return;
      function hitUC(target){
        var g = target;
        while (g && g !== svg){
          var t = "";
          try { t = g.textContent || ""; } catch (e) {}
          var codes = list.filter(function(u){ return t.indexOf(u.no) >= 0; });
          if (codes.length === 1) return codes[0];
          g = g.parentNode;
        }
        return null;
      }
      svg.addEventListener("click", function(ev){
        var u = hitUC(ev.target);
        if (u){
          ev.stopPropagation(); ev.preventDefault();
          sel.mode = "detail"; sel.uc = u; sel.diagram = u.diagram;
          renderChips(); renderList(document.getElementById("ucSearch").value); renderMain();
        }
      });
      svg.addEventListener("mousemove", function(ev){
        try { svg.style.cursor = hitUC(ev.target) ? "pointer" : "default"; } catch (e) {}
      });
      svg.addEventListener("contextmenu", function(ev){
        var u = hitUC(ev.target);
        if (u){ ev.preventDefault(); ev.stopPropagation(); showMenu(ev.clientX, ev.clientY, u); }
      });
    }
    // 主执行者按类别换图标：人=火柴人（保留原样）、团队=双人、系统=齿轮、单位/组织=楼宇
    function actorKind(name){
      if (/团队|小组|班组|部门/.test(name)) return "team";
      if (/GAC|系统|平台|服务器|云|设备|软件/i.test(name)) return "system";
      if (/服务站|运营方|公司|中心|基地|局|所|站$|方$/.test(name)) return "org";
      return "person";
    }
    function decorateActorIcons(box){
      var actors = box.querySelectorAll("g.usecase-actor");
      Array.prototype.forEach.call(actors, function(g){
        var name = (g.getAttribute("aria-label") || "").replace(/^actor\s+/, "").trim();
        if (!name){
          var lb = g.querySelector(".usecase-actor-label");
          name = lb ? (lb.textContent || "").trim() : "";
        }
        var kind = actorKind(name);
        if (kind === "person") return;
        var glyph = g.querySelector(".usecase-actor-glyph");
        if (!glyph) return;
        var stick = glyph.querySelector(".usecase-actor-stick");
        if (!stick) return;
        var cs = window.getComputedStyle(stick);
        var col = cs.stroke && cs.stroke !== "none" ? cs.stroke : "#8E7CE0";
        var sw = parseFloat(cs.strokeWidth) || 2;
        var NS = "http://www.w3.org/2000/svg";
        function mk(tag, attrs){
          var e = document.createElementNS(NS, tag);
          Object.keys(attrs).forEach(function(k){ e.setAttribute(k, attrs[k]); });
          return e;
        }
        var grp = mk("g", { "class": "actor-icon actor-icon-" + kind, fill: "none", stroke: col, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round", style: "filter:none" });
        function add(tag, attrs){ attrs = Object.assign({ style: "filter:none" }, attrs); grp.appendChild(mk(tag, attrs)); }
        if (kind === "org"){
          add("path", { d: "M -18 -6 L 0 -30 L 18 -6" });
          add("path", { d: "M -14 -6 V 22 H 14 V -6" });
          add("rect", { x: -4.5, y: 4, width: 9, height: 18 });
          add("rect", { x: -9.5, y: -4, width: 6, height: 6 });
          add("rect", { x: 3.5, y: -4, width: 6, height: 6 });
        } else if (kind === "team"){
          // 后排（右）：小一号
          add("circle", { cx: 9.5, cy: -18, r: 6.5 });
          add("path", { d: "M 2.5 22 V 9 A 9 9 0 0 1 20.5 9 V 22" });
          // 前排（左）：大一号，白底遮住后排交叠
          add("circle", { cx: -7.5, cy: -22, r: 7.5, fill: "#fff" });
          add("path", { d: "M -21 22 V 9 A 12.5 12.5 0 0 1 4 9 V 22", fill: "#fff" });
        } else if (kind === "system"){
          var d = "";
          for (var i = 0; i < 8; i++){
            var a = i * Math.PI / 4;
            var x1 = Math.cos(a) * 14.5, y1 = -3 + Math.sin(a) * 14.5;
            var x2 = Math.cos(a) * 20.5, y2 = -3 + Math.sin(a) * 20.5;
            d += (i ? " " : "") + "M " + x1.toFixed(1) + " " + y1.toFixed(1) + " L " + x2.toFixed(1) + " " + y2.toFixed(1);
          }
          add("path", { d: d });
          add("circle", { cx: 0, cy: -3, r: 14 });
          add("circle", { cx: 0, cy: -3, r: 5.2 });
        }
        stick.parentNode.replaceChild(grp, stick);
      });
    }
    function renderUseCase(name){
      var list = ucs.filter(function(u){ return u.diagram === name; });
      var box = document.getElementById("ucSvg");
      if (!box) return;
      box.innerHTML = '<div class="seq-loading">正在绘制 UC 图…</div>';
      loadMermaid().then(function(mmd){
        var id = "ucm" + (++mmdSeq);
        return mmd.render(id, buildMmdSource(name, list)).then(function(res){
          box.innerHTML = (res && res.svg) ? res.svg : "";
          var svgEl = box.querySelector("svg");
          if (svgEl && svgEl.viewBox && svgEl.viewBox.baseVal && svgEl.viewBox.baseVal.width){
            var vb = svgEl.viewBox.baseVal;
            svgEl.setAttribute("width", vb.width);
            svgEl.setAttribute("height", vb.height);
            svgEl.style.width = vb.width + "px";
            svgEl.style.height = vb.height + "px";
            // 不超过原始尺寸：比容器窄就按原尺寸，比容器宽则等比缩到容器宽
            svgEl.style.maxWidth = "100%";
            svgEl.style.height = "auto";
            svgEl.style.display = "block";
          }
          decorateActorIcons(box);
          box.scrollLeft = 0; box.scrollTop = 0;
          bindMmdClicks(box, list);
          var rel = document.getElementById("ucRel");
          if (rel) rel.innerHTML = '<div class="uc-legend"><span class="lg"><i class="lg-act"></i>主执行者</span><span class="lg"><i class="lg-uc"></i>UC（点击看详情与时序图）</span><span class="lg"><i class="lg-ext"></i>«extend»</span></div>'
            + '<div class="uc-hint">参与者图标：火柴人=人员，双人=团队，齿轮=系统，楼宇=单位/组织。点击图中任一 UC 或左侧列表中的 UC，查看该 UC 的说明书、行为、接口与时序图。</div>';
        });
      }).catch(function(err){
        try { drawDiagram(name); }
        catch (e){ box.innerHTML = '<div class="seq-empty">UC 图渲染失败：' + esc((err && err.message) || err) + '</div>'; }
      });
    }

    /* ---------- UC 图（自绘回退） ---------- */
    function drawDiagram(name){
      var list = ucs.filter(function(u){ return u.diagram === name; });
      var byNo = {};
      ucs.forEach(function(u){ byNo[u.no] = u; });
      var mains = [], doms = [];
      list.forEach(function(u){ if (mains.indexOf(u.main) < 0) mains.push(u.main); if (doms.indexOf(u.domain) < 0) doms.push(u.domain); });
      var W = 980;
      var rowH = 84, top = 70;
      var H = top + Math.max(list.length, mains.length) * rowH + 60;
      var svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", style: "display:block;max-width:" + W + "px" }, document.getElementById("ucSvg"));
      var defs = el("defs", {}, svg);
      var mk = el("marker", { id: "arrow", markerWidth: 8, markerHeight: 8, refX: 7, refY: 4, orient: "auto" }, defs);
      el("path", { d: "M0,0 L8,4 L0,8 Z", fill: "#A33B57" }, mk);

      var actorX = 90, ucX = 600;
      var actorY = {}, ucY = {};
      mains.forEach(function(m, i){ actorY[m] = top + i * rowH + 20; });
      list.forEach(function(u, i){ ucY[u.no] = top + i * rowH; });

      list.forEach(function(u){
        u.ext.forEach(function(target){
          var t = byNo[target];
          if (!t || t.diagram !== name) return;
          var y1 = ucY[u.no] + 22, y2 = ucY[t.no] + 22;
          var mx = ucX + 210;
          var d = "M " + (ucX + 150) + " " + y1 + " C " + mx + " " + y1 + ", " + mx + " " + y2 + ", " + (ucX + 190) + " " + y2;
          el("path", { d: d, fill: "none", stroke: "#A33B57", "stroke-width": 1.3, "stroke-dasharray": "5 4", "marker-end": "url(#arrow)" }, svg);
          txt(svg, ucX + 218, (y1 + y2) / 2, "«extend»", 10.5, "#A33B57", "start", "600");
        });
      });

      mains.forEach(function(m){
        var y = actorY[m];
        el("circle", { cx: actorX, cy: y - 20, r: 8, fill: "#fff", stroke: "#42469A", "stroke-width": 1.6 }, svg);
        el("line", { x1: actorX, y1: y - 12, x2: actorX, y2: y + 8, stroke: "#42469A", "stroke-width": 1.6 }, svg);
        el("line", { x1: actorX - 10, y1: y - 4, x2: actorX + 10, y2: y - 4, stroke: "#42469A", "stroke-width": 1.6 }, svg);
        el("line", { x1: actorX - 8, y1: y + 18, x2: actorX, y2: y + 8, stroke: "#42469A", "stroke-width": 1.6 }, svg);
        el("line", { x1: actorX + 8, y1: y + 18, x2: actorX, y2: y + 8, stroke: "#42469A", "stroke-width": 1.6 }, svg);
        txt(svg, actorX, y + 36, m, 12.5, "#2a2f6b", "middle", "700");
      });

      list.forEach(function(u){
        var y1 = actorY[u.main] + 4, y2 = ucY[u.no] + 22;
        el("line", { x1: actorX + 12, y1: y1, x2: ucX - 156, y2: y2, stroke: "#9AA7C7", "stroke-width": 1.2 }, svg);
      });

      list.forEach(function(u){
        var y = ucY[u.no];
        var g = el("g", { style: "cursor:pointer" }, svg);
        el("ellipse", { cx: ucX, cy: y + 22, rx: 158, ry: 27, fill: "#F6F7FE", stroke: "#42469A", "stroke-width": 1.4 }, g);
        txt(g, ucX, y + 15, u.no + " " + u.name, 12, "#22304a", "middle", "700");
        if (u.related.length) txt(g, ucX, y + 32, "相关方：" + u.related.join("、").slice(0, 30), 10, "#7a8396", "middle", "400");
        g.onclick = function(){ sel.mode = "detail"; sel.uc = u; sel.diagram = u.diagram; renderChips(); renderList(document.getElementById("ucSearch").value); renderMain(); };
      });

      var cross = [];
      list.forEach(function(u){ u.ext.forEach(function(t){ var x = byNo[t]; if (x && x.diagram !== name) cross.push(u.no + " → " + t + "（" + x.diagram + "）"); }); });
      var rel = document.getElementById("ucRel");
      if (rel){
        rel.innerHTML = (cross.length ? '<div class="cross-ext"><b>跨图 extend</b>：' + esc(cross.join("；")) + '</div>' : '')
          + '<div class="uc-legend"><span class="lg"><i class="lg-act"></i>主执行者</span><span class="lg"><i class="lg-uc"></i>UC（点击看详情与时序图）</span><span class="lg"><i class="lg-ext"></i>同图 extend</span></div>'
          + '<div class="uc-hint">点击任一 UC 或左侧列表中的 UC，查看该 UC 的说明书、行为、接口与时序图。</div>';
      }
    }

    renderChips();
    renderList("");
    renderMain();
    registerDataChange();
    if (typeof strip === "function") strip("v" + VER);
  };
})();
