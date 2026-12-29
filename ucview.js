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
    if(!f)return [];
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
        count:window.SeqView.parse(plain(r,fSrc)).steps.filter(s=>s.kind==="msg").length,
        retired:/^【已停用】/.test(plain(r,fName).trim()),
        main: p.main || linkText(r,findField("主执行者")).join("、") || "未标明", related: p.related, ext: p.ext, inc: p.inc || []
      };
    }).filter(function(x){ return x.no; }).sort(function(a, b){ return a.no < b.no ? -1 : 1; });
  }

  // Identify occurrences inside a UC, not just pairs of UC numbers.
  // Steps are used only to scroll within the current rendering.
  function pathIndex(src) {
    var steps = window.SeqView.parse(src || "").steps;
    var stack = [], points = [], refs = [], messages = [];
    steps.forEach(function(st,i){
      if(st.kind==="blockend"){stack.pop();return;}
      if(st.kind==="block" || st.kind==="else"){
        if(st.kind==="else")stack.pop();
        stack.push({index:i,guard:st.guard||st.type||st.operator});
        points.push({i:i,name:stack[stack.length-1].guard,context:stack.map(function(q){return q.guard}).join(" / ")});
      }
      if(st.kind==="msg") messages.push({i:i,num:st.num,code:st.code,guard:stack.map(function(q){return q.guard}).join(" / ")});
      var text=st.text||st.guard||"";
      var codes=text.match(/\bUC-\d{2,}\b/g)||[];
      Array.from(new Set(codes)).forEach(function(code){
        var at=stack[stack.length-1];
        refs.push({code:code,i:i,at:at?at.index:i,branch:at?at.guard:"时序说明",text:text});
      });
    });
    return {points:points,refs:refs,messages:messages};
  }

  // Resolve links by record identity. The ACT or IF number on a message alone
  // must never pull in an unrelated row from another use case.
  async function pathEvidence(rec, model, kind){
    var isAct=kind==="act", names=isAct?["产生行为","复用的行为"]:["关联接口信息"];
    var fields=names.map(function(name){return api.fields.find(function(f){return f.name===name})});
    var ids=new Map(), tableId;
    fields.forEach(function(f,k){
      if(!f)return;
      var dest=f.property && (f.property.tableId||f.property.table_id);
      if(dest)tableId=dest;
      var val=rec.fields[f.id];
      (Array.isArray(val)?val:[val]).forEach(function(v){
        if(!v)return;
        var links=v.record_ids||v.recordIds||[typeof v==="string"?v:v.recordId||v.id];
        links.forEach(function(id){ if(id)ids.set(id,k); });
      });
    });
    if(!tableId||!api.base||!api.base.getTable)throw new Error("无法定位关联表");
    if(!ids.size)return [];
    var t=await api.base.getTable(tableId), meta=await t.getFieldMetaList(), records;
    if(t.getRecordsByIds){
      try{
        records=[];
        var keys=Array.from(ids.keys());
        for(var start=0;start<keys.length;start+=100){
          var page=await t.getRecordsByIds(keys.slice(start,start+100));
          records=records.concat(Array.isArray(page)?page:(page&&page.records)||[]);
        }
      }catch(e){records=null;}
    }
    if(!records||records.length!==ids.size)records=await loadAllRecords(t);
    var byId=new Map(records.filter(Boolean).map(function(r){return [r.recordId,r]}));
    function field(n){return meta.find(function(f){return f.name===n});}
    return Array.from(ids,function(pair){
      var row=byId.get(pair[0]);
      if(!row)return {name:"关联记录不可读",code:"",who:"",role:"待核对",carrier:"",dep:"",hits:[]};
      function read(n){return plain(row,field(n));}
      function links(n){return linkText(row,field(n)).join("、");}
      var code=read(isAct?"行为编号":"接口编号").trim();
      return {name:read(isAct?"行为名称":"承载数据"),code:code,who:isAct?links("执行主体"):read("方向"),
        role:isAct?(pair[1]?"复用":"产生"):"接口",carrier:links(isAct?"承载功能（10）":"FICD接口"),
        dep:isAct?links("依赖功能（10）"):links("发出功能"),owner:links("所属场景用例"),
        hits:model.messages.filter(function(m){return code && m.code===code})};
    });
  }
  function pathStyle(){
    if(document.getElementById("ucPathStyles"))return;
    var style=document.createElement("style");style.id="ucPathStyles";
    style.textContent=`
    .up{font-size:13px;line-height:1.55;border:1px solid #dce0eb;border-radius:8px;margin:12px 0 18px;background:white;color:#1f2328;overflow:hidden}
    .up button,.up input,.up select{font:inherit;color:inherit;max-width:100%;box-sizing:border-box}
    .up button,.up input,.up select{border-radius:5px;padding:5px 9px;border:1px solid #cfd5e2;background:#fff}
    .up select,.up button{cursor:pointer}
    .up button:hover,.up button:focus-visible,.up select:focus,.up input:focus{color:#42469A;border-color:#42469A}
    .up button:disabled{cursor:default;opacity:.45}
    .up .up-link{border:none;background:none;color:#42469a;padding:2px;overflow-wrap:anywhere;text-align:left}
    .up .up-main{background:#42469a;border-color:#42469a;color:#fff}
    .up .up-main:hover,.up .up-main:focus-visible{background:#34387e;color:white}
    .up .up-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    .up .up-tabs{background:#f7f8fa;padding:8px 12px;border-bottom:1px solid #e3e6eb}
    .up-tabs b{font-size:14px;margin-right:8px}.up-tabs button{background:none;border:1px solid transparent}
    .up-tabs button.active{background:#fff;border-color:#ced1eb;font-weight:600;color:#42469a}
    .up small,.up .up-dim{font-size:12px;color:#5a6473;font-weight:400}
    .up .up-list{max-height:350px;overflow:auto}.up .up-row{padding:12px 16px;border-bottom:1px solid #e3e6eb}
    .up .up-row:last-child{border-bottom:0}.up .up-row p{margin:6px 0 0;max-width:92ch;overflow-wrap:anywhere}
    .up .up-tag{font-weight:500;font-size:12px;color:#42469a;background:#f0f2fc;padding:2px 7px;border-radius:4px}
    .up .up-tag.draft{color:#8b5200;background:#fff5e4}
    .up .up-end{margin-left:auto}.up .up-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
    .up label{display:block;font-weight:600;margin:8px 0 0;min-width:0}.up label select,.up label input{font-weight:400;display:block;margin-top:4px;width:100%}
    .up .up-note{border-left:3px solid #42469a;background:#f7f8fa;padding:8px 10px;margin:8px 0;overflow-wrap:anywhere}
    .up .up-output{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr) auto;gap:6px;margin:8px 0}
    .up .up-output select{min-width:0;text-overflow:ellipsis}.up hr{border:none;border-top:1px solid #e3e6eb;margin:14px 0}
    .up .up-head{color:#5a6473;font-size:12px;margin-bottom:0;padding:0 8px}.up .up-head span:last-child{width:38px}
    .up .up-grid select{text-overflow:ellipsis}.up .up-output select:focus{border-color:#42469a}
    .ud-actions{flex-wrap:wrap}.ud-actions button{white-space:nowrap}
    @media(max-width:1000px){.up .up-output.up-head{display:none}}
    .up .up-error{color:#9b5a00;margin:8px 0}.up table{width:100%;border-collapse:collapse;font-size:12px}
    .up td,.up th{text-align:left;padding:8px;border-bottom:1px solid #e3e6eb;vertical-align:top;overflow-wrap:anywhere}
    .up table{table-layout:fixed;min-width:760px}.up th:first-child{width:36%}.up th:nth-child(2){width:12%}
    .up th{position:sticky;top:0;background:#f7f8fa}.up summary{cursor:pointer;color:#42469a}.up td b{white-space:nowrap}
.uc-stage{--primary:#42469a;--ink:#192744;--secondary:#596986;--stroke:#dfe4ee;background:#f6f8fc;padding:18px 22px 40px;color:var(--ink);font-size:14px;line-height:1.65;scroll-padding-top:62px;container:ucdesk / inline-size}
.uc-stage [hidden]{display:none!important}
.uc-stage button{font-family:inherit;cursor:pointer}
.uc-stage button:focus-visible,.uc-stage summary:focus-visible,.uc-item:focus-visible{outline:2px solid #777acf;outline-offset:2px}
#side:has(#ucSearch){padding:0 12px 14px;width:282px!important;flex:0 0 282px!important}
@media(min-width:801px){#side:has(#ucSearch) .tree-head{padding-top:14px}}
#side .uc-index-title{font-size:14px;font-weight:700;display:flex;justify-content:space-between;align-items:center;margin:2px 0 12px;color:#1b2d49}
.uc-index-title span{font-size:12px;font-weight:400;color:#687695}
#ucSearch{padding:9px 11px;border-color:#d9dfec;border-radius:7px;font-size:13px}
#ucDomains{line-height:1.65;gap:5px}
#ucDomains .dom-chip{border-radius:5px;font-size:11.5px;padding:3px 7px}
.uc-list .uc-item{border:1px solid transparent;border-bottom-color:#eff1f6;border-radius:6px;margin:2px 0;padding:10px;transition:none}
.uc-list .uc-item.on{box-shadow:inset 3px 0 0 #42469a;background:#eff0fc;border-color:#d7daf2}
.uc-list .uc-item-l{align-items:baseline}
.uc-list .uc-item-n{font-size:13px;font-weight:600;white-space:normal}
.uc-list .uc-item-m{margin-top:4px;font-size:12px;color:#687593;line-height:1.5}
.uc-stage .ud-wrap,.a04-overview{max-width:1500px;margin:0 auto;padding:0}
.a04-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.a04-head h2,.ud-title h2{color:var(--ink);font-size:23px;line-height:1.4;margin:4px 0}
.a04-head small,.a04-muted{font-size:12px;color:var(--secondary)}
.a04-tools,.a04-meta,.a04-tabs,.a04-opt,.a04-topline,.a04-title{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.a04-topline{font-size:12px;color:var(--secondary);gap:10px}
.a04-topline b{font:700 13px Consolas,monospace;color:#42469a;letter-spacing:.2px}
.a04-tools .uc-btn,.a04-head select,.a04-btn,.a04-body button.mini-edit{font-family:inherit;font-size:13px;padding:7px 12px;color:#39457b;border:1px solid #ccd4e6;background:#fff;border-radius:6px;line-height:1.55}
.a04-tools .a04-play{background:#42469a;color:white;border-color:#42469a;font-weight:600;display:inline-flex;align-items:center;gap:8px}
.a04-play:before{content:"";border-left:9px solid white;border-top:6px solid transparent;border-bottom:6px solid transparent}
.a04-tabs{position:sticky;top:-18px;z-index:6;gap:22px;margin:0 0 16px;padding:0 16px;background:white;border:1px solid var(--stroke);border-radius:9px}
.a04-tabs>button{color:#53617b;font-size:14px;line-height:22px;background:none;padding:12px 1px 11px;border:0;border-bottom:3px solid transparent;display:flex;align-items:center;gap:6px}
.a04-tabs>button[aria-pressed=true],.a04-tabs>button:hover{color:#42469a;border-color:#42469a;font-weight:650}
.a04-tabs small{font:600 12px 'Segoe UI',sans-serif;background:#eff1f8;color:#53617b;min-width:21px;border-radius:5px;padding:2px 5px}
.a04-pane{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(290px,1fr);gap:16px;align-items:start}
.a04-col{display:grid;min-width:0;gap:14px}
.a04-box,.a04-body .ud-seq,.a04-overview .ov-card{min-width:0;background:#fff;border:1px solid var(--stroke);border-radius:10px;box-shadow:0 2px 5px #25365d04;padding:18px 20px;margin:0}
.a04-box h3,.a04-overview h3{font-size:15px;margin:0 0 12px;line-height:1.5;color:#1b2d4b;display:flex;gap:9px;align-items:center}
.a04-box h3:before{content:"";width:4px;height:15px;background:#42469a;border-radius:2px}
.a04-box p{margin:0;overflow-wrap:anywhere}
.a04-body .ud-field{border:0;background:transparent;border-radius:0;padding:0;min-width:0;overflow-wrap:anywhere}
.a04-body .ud-k{font-size:13px;font-weight:650;color:#3e4c69}
.a04-body .ud-fh{justify-content:space-between;margin-bottom:5px}
.a04-body .ud-fv,.a04-copy,.a04-body .ud-item{font-size:14px;line-height:1.8;color:#293853;white-space:pre-line}
.a04-body .ud-field+.ud-field{margin-top:14px;border-top:1px solid #e7ebf3;padding-top:13px}
.a04-body button.mini-edit{font-size:12px;padding:3px 9px}
.a04-result{border-left:3px solid #179187;border-radius:4px;background:#eef8f7;margin-top:16px;padding:13px 15px}
.a04-result .ud-k{color:#096660}
.a04-roles{display:grid;gap:14px}
.a04-roles>div{display:grid;grid-template-columns:75px minmax(0,1fr);gap:7px;align-items:start}
.a04-roles>div>span:first-child{color:#596986;font-size:13px;line-height:27px}
.a04-tag{display:inline-flex;gap:5px;align-items:center;background:#f1f4f9;padding:4px 8px;border-radius:5px;font-size:13px;color:#334363;line-height:1.5;overflow-wrap:anywhere}
.a04-tag.actor{background:#eef0ff;color:#42469a;font-weight:600}
.a04-tag.subject{color:white;background:#42469a;font-weight:600}
.a04-tags{display:flex;gap:6px;flex-wrap:wrap}
.a04-stats button{display:flex;text-align:left;width:100%;align-items:center;background:none;border:none;border-top:1px solid #edf0f5;padding:11px 0;gap:8px;font-size:13px;color:#34405a}
.a04-stats button:first-child{border:0;padding-top:1px}
.a04-stats button:last-child{padding-bottom:1px}
.a04-stats button:hover,.a04-overview button:hover{color:var(--primary);background:#f5f7fd}
.a04-stats b{margin-left:auto;color:var(--primary);font-weight:600}
.a04-stats button:after,.a04-goto:after{content:"›";color:#6677a2;font-size:19px;line-height:1}
.a04-body details.a04-box summary{cursor:pointer;font-size:14px;font-weight:650;color:#344366}
.a04-body details.a04-box[open]>summary{margin-bottom:14px}
.a04-body .ud-sh{font-size:14px}
.a04-body .ud-sec{margin:0}
.a04-body .ud-seq{margin:12px 0 0;padding:15px;min-width:0}
.a04-body .ud-seq-head{flex-wrap:wrap;gap:8px}
.a04-body .ud-seq-acts{display:flex;flex-wrap:wrap;gap:6px}
.a04-body .up{margin:0 0 12px;border-radius:10px}
.a04-body .up .up-tabs{padding:11px 13px;background:white}
.a04-body .up .up-tabs button.active{background:#eff1fd;border-color:transparent}
.a04-body .up .up-list{max-height:clamp(300px,58vh,850px)}
.a04-body .up th,.a04-body .up td{font-size:13px;padding:11px 10px}
.a04-body .up .up-list td{line-height:1.65}
.a04-body .up tbody tr:hover{background:#f9faff}
.a04-body .up tbody details p{font-size:12px}
.a04-body .up td [data-step]{color:#42469a;background:#eef0fb;border:none;padding:2px 6px}
#udSeq [data-at-step]{fill:#42469a;fill-opacity:.12;stroke:#42469a;stroke-width:1.5px}
.a04-list-head,.a04-goto{display:grid;grid-template-columns:minmax(180px,1fr) minmax(100px,.6fr) minmax(180px,1.7fr) 64px 14px;align-items:center;gap:14px}
.a04-collection{background:white;border:1px solid var(--stroke);border-radius:10px;margin-bottom:14px;overflow:hidden}
.a04-collection h3{background:#eff2fa;margin:0;padding:10px 16px;font-size:14px}
.a04-collection h3 button{margin-left:auto;color:#42469a;font-size:12px;background:white;border:1px solid #d6dcef;padding:4px 9px;border-radius:5px}
.a04-list-head{background:white;color:#64728b;font-size:12px;line-height:1.5;padding:8px 16px;border-bottom:1px solid #e8ebf3}
.a04-goto{width:100%;border:none;background:white;border-top:1px solid #edf0f5;line-height:1.6;color:#354661;text-align:left;font-size:13px;padding:11px 16px}
.a04-goto .uc-code{display:block;font-size:12px}
.a04-goto strong{font-size:14px;color:var(--ink)}
.a04-goto .a04-out{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.a04-archive{margin:12px 2px;color:#697593;font-size:13px}
.a04-archive summary{cursor:pointer}
.a04-chapter{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:12px}
.a04-chapter select{max-width:100%;font:inherit;color:var(--ink);font-size:13px;border:1px solid #cfd7e7;padding:6px 8px;border-radius:6px}
.a04-chapter input{max-width:7em}
.a04-body .a04-meta{margin-bottom:10px}
.a04-names{overflow-wrap:anywhere;min-width:0}
@container ucdesk (max-width:870px){
.a04-pane{grid-template-columns:minmax(0,1fr)}
.a04-tabs{gap:13px;padding:0 10px}
.a04-tabs>button{font-size:13px}
.a04-list-head,.a04-goto{grid-template-columns:minmax(140px,1.3fr) minmax(100px,1fr) 65px 14px}
.a04-list-head span:nth-child(3),.a04-goto .a04-out{display:none}
}
@container ucdesk (max-width:530px){
.a04-box{padding:14px}
.a04-list-head,.a04-goto{grid-template-columns:1fr 92px 12px;gap:6px}
.a04-goto>span:nth-child(2),.a04-list-head>span:nth-child(2){display:none}
.a04-tabs{position:static;gap:4px 12px}
.a04-tabs>button{padding:6px 0}
.a04-chapter select{width:100%}
}
@media(max-width:800px){main:has(#ucStage){flex-direction:column}#side:has(#ucSearch){width:100%!important;flex:0 0 148px!important;padding:6px 10px}#side .uc-index-title,#ucDomains{display:none}#side:has(#ucSearch) .tree-head{margin:0;padding:0}#side .uc-list{display:flex;overflow-x:auto;gap:5px;padding:0}#side .uc-item{min-width:176px;max-width:215px;padding:6px}#stage:has(#ucStage){min-height:0}.uc-stage{padding:10px 9px 20px}}
.a04-chapter select{max-width:100%;width:calc(50% - 6px);text-overflow:ellipsis}
.a04-person,.a04-filter{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.a04-person button,.a04-filter select,.a04-filter input,#a04Actors td button{color:#384668;border:1px solid #d4dbee;background:white;border-radius:6px;font-size:13px;padding:7px 11px;max-width:100%}
.a04-filter .a04-muted{margin-right:auto}
.a04-person button[aria-pressed=true]{background:#42469a;color:#fff;border-color:#42469a}
.a04-scroll{overflow:auto;max-height:61vh;border:1px solid #e2e6ef;border-radius:8px}
#a04Actors table{width:100%;border-collapse:collapse;text-align:left;table-layout:fixed;min-width:650px;font-size:13px}
#a04Actors th{position:sticky;top:0;background:#eff2fa;padding:10px 14px}
#a04Actors th:first-child{width:94px}#a04Actors th:nth-child(2){width:22%}#a04Actors th:nth-child(3){width:30%}
#a04Actors td{padding:9px 14px;border-top:1px solid #e6eaf0;overflow-wrap:anywhere}
#a04Actors td small{display:block;color:#525c82;font-size:12px;margin-bottom:2px}
#a04Actors td .act{color:#127361}#a04Actors td .msg{color:#494eb6}
#a04Actors td:last-child{color:#596986;font-size:12px}
#a04Actors tr:hover{background:#f8faff}
#a04Actors td button{border:0;background:#eef1ff;color:#42469a;padding:4px 6px;white-space:nowrap}
.a04-body select:focus-visible,.a04-body summary:focus-visible{outline:2px solid #42469a}
.a04-body .a04-jump{padding:0;background:none;color:#42469a;border:0;float:right;font-size:13px;line-height:22px}
.a04-body [data-view="definition"]{white-space:nowrap}
@container ucdesk (max-width:630px){.a04-chapter select{width:100%}.a04-tabs{position:static;gap:0 12px}}

.sm-sheet{background:white;border:1px solid #d8dfed;border-radius:10px;overflow:hidden;color:#223453;margin:0 0 12px;display:flex;flex-direction:column}
.sm-bar,.sm-foot,.sm-endpoints,.sm-flip,.sm-nav,.sm-scale,.sm-switch{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.sm-bar{padding:11px 14px;border-bottom:1px solid #e1e7f0;font-size:14px}
.sm-bar>b{background:#eff1fc;padding:4px 14px 4px 10px;clip-path:polygon(0 0,100% 0,100% 72%,calc(100% - 8px) 100%,0 100%);color:#333a83}
.sm-sheet button,.sm-switch button{border:1px solid #d4dbee;border-radius:6px;background:white;color:#42469a;padding:5px 10px;font-size:13px;line-height:18px}
.sm-sheet button:enabled:hover,.sm-switch button:hover{background:#eff1fe}
.sm-nav{color:#65728b;font-size:12.5px;gap:2px;min-width:0;max-width:65%}
.sm-nav button,.sm-focus button,.sm-exchange button{background:transparent;border:0;padding:3px;font-size:13px;color:#42469a}
.sm-nav button{max-width:200px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
.sm-nav button:disabled{color:#1f3352;cursor:default;font-weight:600}
.sm-scale{margin-left:auto;gap:4px;flex-wrap:nowrap}
.sm-scale button[data-scale=up],.sm-scale button[data-scale=down],.sm-flip button{font-size:16px;padding:4px 8px}
.sm-viewport{overflow:auto;background-color:#fff;background-image:radial-gradient(#e1e6f1 .78px,transparent .9px);background-size:16px 16px;overscroll-behavior:contain;scrollbar-gutter:stable both-edges}
.sm-paper{min-width:796px;margin:0 auto}
.sm-paper svg,.sm-atlas svg{display:block;max-width:100%;height:auto}
#smFlow .sm-viewport{max-height:max(415px,calc(100vh - 352px))}
#smFlow .sm-paper{max-width:none}
#smContext .sm-viewport{max-height:max(436px,calc(100vh - 374px))}
#smContext.sm-full .sm-viewport{max-height:none}
.sm-hit{cursor:pointer;outline:none}
.sm-hit:focus-visible .sm-shape,.sm-hit:hover .sm-shape,.sm-hit.sm-on .sm-shape{stroke:#42469a;stroke-width:2;fill:#e8ecff}
.sm-hit:focus-visible text,.sm-hit:hover text{fill:#292e86}
.sm-hit[data-sm-guard]:is(:focus-visible,:hover) text{text-decoration:underline}
.sm-foot{font-size:13px;padding:11px 17px;line-height:1.55;min-height:44px;border-top:1px solid #e0e6f0;color:#5a6983;background:#fafbff}
.sm-focus{display:flex;flex-direction:column;min-width:103px;border-right:1px solid #dce3f2;padding-right:16px;align-items:start;font-size:15px;color:#283764}
.sm-focus button{padding:2px 0}
.sm-exchange{flex:1;padding:0 8px;min-width:180px}
.sm-exchange button{padding:2px 0;text-align:left;font-size:14px}
.sm-endpoints{gap:8px;color:#1e3256}
.sm-endpoints i{color:#098476;font-style:normal;font-size:17px}
.sm-endpoints small{font-size:12px;color:#08796e}
.sm-flip{margin-left:auto}
.sm-flip button:disabled{color:#aeb7cc;cursor:default}
.uc-stage.sm-zoom{container-type:normal}
.uc-stage.sm-zoom .sm-full{position:fixed;inset:8px;z-index:500;background:#fff;margin:0;box-shadow:0 0 0 15px #1b2d49aa}
.sm-full .sm-viewport,#smFlow.sm-full .sm-viewport{flex:1;max-height:none}
.sm-full .sm-paper{max-width:none}
.a04-body .a04-tabs{gap:0 18px}
.a04-body .a04-tabs>button:is([data-view=context],[data-view=flow]){font-weight:700}
.sm-switch{margin-left:auto;gap:0}
.sm-switch button[aria-pressed=true]{background:#42469a;color:white;border-color:#42469a}
.sm-switch button:first-child{border-radius:6px 0 0 6px}
.sm-switch button:last-child{border-radius:0 6px 6px 0}
.sm-atlas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(405px,100%),1fr));gap:8px;background:#fff;padding:13px 15px}
.sm-atlas>div{min-width:0;display:flex;align-items:center}
.sm-atlas svg{max-width:520px;margin:auto}
.sm-index .a04-list-head,.sm-index .a04-collection .ov-ucs,.a04-overview:not(.sm-index) .sm-atlas{display:none}
@container ucdesk (max-width:980px){.a04-body .a04-tabs{gap:0 14px}.a04-body .a04-tabs>button{font-size:13px;padding:8px 0}.sm-nav{max-width:96%}}
@container ucdesk (max-width:660px){.sm-bar,.sm-foot{gap:6px;padding:8px}.sm-exchange{padding:0}.sm-scale{margin-left:0}.sm-focus{min-width:80px}}

.sm-nav select{border:1px solid #d9dfef;background:#fff;color:#3c4784;border-radius:5px;font:inherit;padding:4px 6px;max-width:175px;margin-left:8px}
#smFlow .sm-paper svg{max-width:1130px;margin:0 auto}
#smFlow .sm-paper.sm-sized svg{max-width:none}
.sm-viewport{scrollbar-gutter:auto}
#ucSvg.sm-atlas{background:#fff;border:1px solid #d9dfef;border-radius:10px;display:grid}


#journey *{box-sizing:border-box}#journey{--brand:#41469a;--ink:#1b2e4c;--muted:#60708d;--line:#dce3ef;--mint:#007a71;--c:#41469a;--fg:#18253f;--bg:#f5f7fb;background:var(--bg);margin:0;color:var(--ink);font:14px/1.5 "HarmonyOS Sans SC","Microsoft YaHei UI","Microsoft YaHei",sans-serif}#journey .head,#journey .legend,#journey .tracebar,#journey .trail,#journey .seqlabel,#journey .actions,#journey #explain,#journey .dialogtitle,#journey footer{display:flex;align-items:center;gap:10px}#journey .skip{height:50px;padding:0 2.2%;color:#fff;background:linear-gradient(102deg,#383f8d,#5050a0 48%,#8b407e);font-size:14px}#journey .skip{font-size:16px;letter-spacing:.35px}#journey .divider{border-left:1px solid #ffffff5c;height:17px;margin:0 3px}#journey .grow{flex:1}#journey #rev{font-size:12px;opacity:.88;margin-right:5px}#journey .head{padding:14px 20px 12px;border-bottom:1px solid var(--line)}#journey .skip{max-width:1600px;margin:auto;padding:15px clamp(10px,2%,34px) 10px}#journey h1,#journey h2{margin:0;font-weight:700}#journey h1{font-size:20px}#journey h2{font-size:16px}#journey .subtitle,#journey #count,#journey footer{color:var(--muted);font-size:13px}#journey .subtitle{border-left:1px solid var(--line);padding-left:13px;margin-left:4px}#journey button,#journey select{border:1px solid #d0dbeb;border-radius:6px;padding:6px 12px;background:white;color:#3c4a71;font:inherit;font-size:13px;line-height:1.45;cursor:pointer}#journey button:enabled:hover,#journey select:hover{background:#f1f3ff;border-color:#acb5de}#journey button:disabled{opacity:.42;cursor:default}#journey button:focus-visible,#journey select:focus-visible{outline:2px solid #828bd9;outline-offset:2px}#journey button.help{border-color:#ffffff6e;background:#ffffff13;color:white}#journey button.help:hover{background:#ffffff2e}#journey button.primary,#journey button.primary:hover{color:white;background:var(--brand);border-color:var(--brand)}#journey button.primary:enabled:hover{background:#303879}#journey button.inline,#journey button.inline:hover{border:0;background:transparent;color:var(--brand);font-weight:600;white-space:nowrap}#journey .diagram,#journey .trace{border:1px solid var(--line);background:white;border-radius:12px;overflow:hidden;box-shadow:0 3px 8px #16367304}#journey .legend{font-size:12.5px;color:var(--muted);margin-right:12px;gap:18px}#journey .legend span{display:inline-flex;align-items:center;gap:7px}#journey .legend i{display:inline-block;width:21px;height:3px;border-radius:3px;background:var(--brand)}#journey .legend span+span i{background:#9caec7;height:2px}#journey #mapwrap{background-image:radial-gradient(#dce4f2 .74px,transparent .84px);background-size:17px 17px;overflow:auto;background-color:#fff}#journey #map{display:block;min-width:1030px;width:100%;max-width:1440px;margin:auto;user-select:none}#journey #map .hot{outline:none;cursor:pointer}#journey #map .hot:focus-visible .outline,#journey #map .hot:hover .outline{stroke:#493d98;stroke-width:2.5}#journey #map .hot:hover .edgeText,#journey #map .hot:focus-visible .edgeText{fill:var(--brand);text-decoration:underline}#journey #map text{pointer-events:none}#journey #explain{background:#f2f5fd;padding:8px 18px;border-top:1px solid #e2e9f6;gap:14px;font-size:14px;min-height:49px;line-height:1.65}#journey #insight{flex:1}#journey .lens{font-size:12.5px;color:var(--brand);font-weight:700;padding-right:14px;border-right:1px solid #cfd6ed;white-space:nowrap}#journey .trace{margin-top:13px}#journey .tracebar,#journey .seqlabel{padding:10px 18px;flex-wrap:wrap;border-bottom:1px solid #e4eaf3;gap:7px}#journey .tracebar{background:#fbfcff}#journey .trail{flex-wrap:wrap;gap:7px}#journey .trail span{color:#8a9cb9}#journey .trail button{display:flex;align-items:center;gap:7px;background:transparent;color:#465878;border-color:transparent;border-radius:6px;padding:6px 10px}#journey .trail b{font:600 12.5px 'Segoe UI',sans-serif;color:#576da0}#journey .trail button[aria-pressed=true]{background:#e9ecff;color:#343887;border-color:#c8cef2;font-weight:700}#journey .trail button[aria-pressed=true] b{color:inherit}#journey .actions{gap:6px;flex-wrap:wrap}#journey .actions select{min-width:100px;width:130px}#journey #count{font-size:12.5px;margin-left:5px}#journey #sequence{overflow:auto;position:relative;max-height:max(370px,calc(100vh - 667px));scrollbar-gutter:stable both-edges}#journey #sheet{min-width:910px;position:relative;margin:0 auto;max-width:1210px}#journey #bodyseq svg,#journey #frozen svg{display:block;width:100%!important;max-width:none!important}#journey #frozen{position:sticky;top:0;height:0;z-index:2;pointer-events:none}#journey #frozen svg{background:#fff;box-shadow:0 2px 5px #1d326213}#journey #bodyseq [data-msg]:is(:hover,:focus){stroke:#6a77ba;stroke-width:1.4;fill:#555ab60c;outline:none}#journey #bodyseq [data-uc-point]{cursor:pointer}#journey #bodyseq [data-uc-point]:hover{fill:var(--brand);text-decoration:underline}#journey #bodyseq [data-uc-point].chosen{font-weight:700;fill:#332c87}#journey #bodyseq [data-msg].chosen{stroke:#434aa2;stroke-width:1.8;fill:#38348d0b}#journey .trace.zoom,#journey .diagram.zoom{position:fixed;margin:0;inset:10px;z-index:10;box-shadow:0 0 0 100vmax #1b284db8;display:flex;flex-direction:column}#journey .diagram.zoom #mapwrap{display:grid;align-items:center;flex:1}#journey .diagram.zoom #map{max-width:none}#journey .trace.zoom #sequence{flex:1;max-height:none}#journey .trace.zoom #sheet{max-width:1350px}#journey .skip{overflow:hidden}#journey footer{padding:11px 4px 3px;font-size:12px;justify-content:space-between;flex-wrap:wrap}#journey dialog{width:min(665px,92vw);border:1px solid var(--line);padding:0;border-radius:12px;color:inherit;box-shadow:0 15px 65px #23284d30}#journey dialog::backdrop{background:#1b294f70}#journey .dialogtitle{padding:12px 20px;border-bottom:1px solid var(--line);font-size:17px}#journey .dialogtitle button{margin-left:auto;border:0;font-size:21px;padding:0 7px}#journey #info#journey{padding:16px 20px 20px;line-height:1.8}#journey #infobody p{margin:5px 0 15px}#journey #infobody p:last-child{margin-bottom:0}#journey #infobody strong{color:var(--brand)}#journey #infobody blockquote{background:#f5f7fc;margin:8px 0 18px;padding:10px 14px;border-left:3px solid #838bc6}#journey #player{width:min(1460px,97vw);max-height:96vh}#journey #mount{padding:0 18px 14px;position:relative}#journey #player .ucp-scene{min-height:360px}
@media(max-width:950px){.legend,.subtitle{display:none}#journey #map{min-width:970px}#journey .tracebar,#journey .seqlabel,#journey .head{padding:10px}#journey .trail{gap:3px}#journey .trail button{padding:4px}#journey .actions{width:100%}#journey #explain{font-size:13px;padding:8px}#journey .lens{display:none}#journey .skip{font-size:13px}#journey #rev{display:none}#journey .skip{font-size:14px}#journey #sequence{max-height:500px}}
@media(max-width:580px){.trail{width:100%}#journey .trail span{display:none}#journey .trail button{width:48%}#journey #explain{display:block}#journey .actions select{width:100px}#journey .actions button{font-size:12px;padding:6px}#journey .tracebar .grow{display:none}#journey h2{font-size:14px}#journey .skip{gap:6px}#journey #player{padding:0}#journey #mount{padding:0 5px}}#journey #spots{display:flex;gap:7px 14px;padding:6px 17px;flex-wrap:wrap;background:#f9fbfe;border-bottom:1px solid #e4eaf3}#journey #spots button{background:none;color:#4f6181;border:1px solid transparent;padding:3px 8px}#journey #spots button[aria-pressed=true],#journey #spots button:hover{background:#eff0ff;color:#373e8a;border-color:#d6daf6}#journey #spots:before{content:"关键位置";align-self:center;font-size:12.5px;color:#667797}#journey #seek{max-width:185px;text-overflow:ellipsis}#journey #bodyseq svg{background:white}#journey #player .ucp.anim-only .ucp-scene{height:65vh}

@media(min-width:1000px) and (max-height:949px){
header{height:44px}#journey .skip{padding-top:10px}#journey .head{padding:8px 18px}#journey .trace{margin-top:9px}#journey #map{max-width:1190px}#journey .diagram.zoom #map{max-width:1450px}#journey .tracebar,#journey .seqlabel{padding:7px 16px}#journey #explain{padding:6px 16px;min-height:42px}#journey #spots{padding:3px 15px}#journey #sheet{max-width:1090px}
}#journey #bodyseq [data-uc-point].chosen{fill:#333987}#journey #bodyseq svg{height:auto}#journey [hidden]{display:none!important}#journey .j-bar{display:flex;align-items:center;gap:10px;margin:0 0 9px;flex-wrap:wrap}#journey .j-bar b{font-size:16px;padding:0 5px}#journey #origin{max-width:100%;font-weight:600;color:var(--brand)}#journey #player .ucp button{padding:5px 9px}#journey #player .ucp button.ucp-play{color:white;background:var(--brand)}#journey #player .ucp .um-tile{padding:0}#journey #player .ucp{margin:0}#journey #player{max-width:98vw}#journey #mount{container-type:inline-size}#journey #map text{font-family:inherit}#journey .trace.zoom,#journey .diagram.zoom{z-index:50}#journey #map,#journey #frozen svg{height:auto}#journey #player .ucp.anim-only .ucp-scene:has(.um-shell){height:clamp(350px,calc(93vh - 125px),1080px)}#journey #player .ucp:not(.anim-only) .ucp-scene:has(.um-shell){min-height:340px}#journey #player .dialogtitle{padding:7px 18px}#journey #player .ucp button.um-crumb,#journey #player .ucp button.um-open{border:none;background:var(--pale);color:var(--arm)}#journey #player .ucp .um-guard button{white-space:normal}#journey #player .ucp button.um-crumb:hover{box-shadow:inset 0 0 0 1px var(--arm)}#journey #player .ucp button.um-btn{background:#fff}#journey #player .ucp .um-hold input{width:15px}#journey #map .hot[aria-pressed=true]:hover .outline{stroke:#0e1b65}#journey #page{font-size:12px;color:var(--muted)}#journey .head{flex-wrap:wrap}#journey #sequence{min-height:260px}#journey #bodyseq [data-msg]{cursor:pointer}

main:has(#journey) #side{display:none!important}
.uc-stage:has(#journey){padding:10px 1.3% 20px;container-type:normal}
#journey{max-width:1580px;margin:0 auto}
@media(max-width:800px){#side:has(#ucSearch) #ucDomains{display:block}#side:has(#ucSearch) #ucDomains .dom-chip{display:none}#ucJourney{margin-bottom:3px}}
#ucJourney{background:#43489c;color:white;padding:6px 10px;border-radius:5px;border:0;font-size:12px;cursor:pointer}

#journey #trace{overflow:visible;position:relative}
#journey #trace.zoom{position:fixed;z-index:60}
#journey #trace .tracebar{border-radius:12px 12px 0 0}
#journey #sequence{border-radius:0 0 12px 12px}
#journey .actions{position:relative;display:flex;align-items:center;gap:7px}
#journey .actions .jd-icon{display:grid;place-items:center;width:33px;height:33px;padding:0}
#journey .actions .jd-icon svg{width:17px;height:17px}
#journey #jdPanel{display:grid;position:absolute;right:0;top:calc(100% + 6px);z-index:8;min-width:196px;max-width:min(270px,90vw);padding:6px;border:1px solid #d8dfeb;box-shadow:0 6px 22px #1e315225;border-radius:9px;background:white;gap:2px;max-height:min(340px,60vh);overflow:auto}
#journey #jdPanel.jd-above{top:auto;bottom:calc(100% + 6px)}
#journey #jdPanel button,#journey #jdPanel #seek{font-size:13px;text-align:left;color:#2e4265;border:0;padding:8px 11px;border-radius:5px;min-width:178px;max-width:245px;background:#fff;width:100%;text-overflow:ellipsis}
#journey #jdPanel button:hover,#journey #jdPanel #seek:hover{background:#edf0ff}
#journey #jdPanel .jd-sep{margin:3px 7px;border-top:1px solid #e4e8f3}
#journey #jdMore[aria-expanded=true]{background:#e9edfc;color:#373e98}
#journey #continue{min-width:84px;height:33px}
#journey .jd-extend{font-weight:600;color:var(--brand)}
#journey #infobody{padding:16px 20px 20px;line-height:1.8}
@media(max-width:950px){#journey .seqlabel .actions{width:auto;margin-left:auto}}
@media(max-width:580px){#journey #trail button{width:auto}#journey #origin{max-width:100%}#journey .seqlabel h2{font-size:14px}#journey .actions{flex-wrap:nowrap}#journey #count{display:none}}


    #udSeq [data-uc-point]{cursor:pointer;text-decoration:underline;text-decoration-style:dotted}
    #udSeq [data-uc-point]:hover,#udSeq [data-uc-focus]{fill:#ab3e90;font-weight:bold}
    @media(max-width:1000px){.up .up-output,.up .up-grid{grid-template-columns:minmax(0,1fr)}.up .up-end{margin-left:0}}
    `;
    document.head.appendChild(style);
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
    pathStyle();
    var ucs = loadUCs();
    var diagrams = [];
    ucs.forEach(function(u){ if (!u.retired && diagrams.indexOf(u.diagram) < 0) diagrams.push(u.diagram); });
    diagrams.sort();
    var sel = { mode: "activity", diagram: null, uc: null };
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
    stage.querySelector("#ucStage")?.releaseActivity?.();
    for(const id of ["graph","hint"]){
      const canvas=document.getElementById(id);if(canvas)canvas.style.display="none";
    }
    side.style.width = "320px"; side.style.flex = "0 0 320px";
    side.innerHTML = '';
    stage.innerHTML = '<div class="uc-stage" id="ucStage"></div>';

    var head = document.createElement("div");
    head.className = "tree-head";
    head.innerHTML = '<div class="uc-index-title">场景用例<span>'+ucs.filter(u=>!u.retired).length+' 个当前用例</span></div><input id="ucSearch" class="tree-search" placeholder="搜索编号、用例、角色或条件" />'
      + '<div class="uc-domains" id="ucDomains"></div>';
    side.appendChild(head);
    var body = document.createElement("div");
    body.className = "uc-list";
    side.appendChild(body);

    function findUC(id){ return ucs.filter(function(x){ return x.id === id; })[0]; }

    function renderChips(){
      document.getElementById("ucDomains").innerHTML = '<button id="ucJourney">跨用例活动图</button>' +
        '<span class="dom-chip' + (sel.mode === "overview" ? " on" : "") + '" data-dgm="__all__">UC 总览</span>'
        + diagrams.map(function(d){
            var on = (sel.mode === "diagram" && sel.diagram === d) || (sel.mode === "detail" && sel.uc && sel.uc.diagram === d);
            return '<span class="dom-chip' + (on ? " on" : "") + '" data-dgm="' + esc(d) + '">' + esc(d) + '</span>';
          }).join("");
      document.getElementById("ucJourney").onclick=()=>enterJourney();
      document.querySelectorAll("#ucDomains .dom-chip").forEach(function(el2){
        el2.onclick = function(){
          var d = el2.getAttribute("data-dgm");
          if (d === "__all__"){ sel.mode = "overview"; sel.uc = null; }
          else { sel.mode = "diagram"; sel.diagram = d; sel.uc = null; }
          renderChips(); renderList(document.getElementById("ucSearch").value); renderMain();
        };
      });
    }

    function matchesUseCase(u,k){
      return !k || [u.no,u.name,u.brief,u.diagram,u.domain,u.main,...u.related,plain(u.rec,findField("触发")),plain(u.rec,findField("正常结果")),plain(u.rec,findField("时序图源码"))].join(" ").toLowerCase().includes(k);
    }
    document.getElementById("ucSearch").oninput=function(){renderList(this.value);filterOverview();};
    function renderList(kw){
      var k = (kw || "").trim().toLowerCase();
      var items = ucs.filter(function(u){
        if (sel.mode === "diagram" && u.diagram !== sel.diagram) return false;
        return (!u.retired||k) && matchesUseCase(u,k);
      });
      body.innerHTML = items.map(function(u){
        var on = sel.mode === "detail" && sel.uc && sel.uc.id === u.id;
        return '<div class="uc-item' + (on ? " on" : "") + '" data-id="' + u.id + '"><div class="uc-item-l"><span class="uc-code">' + esc(u.no) + '</span>'
          + '<span class="uc-item-n">' + esc(u.name) + '</span></div>'
          + '<div class="uc-item-m">' + esc(u.main) + ' ｜ ' + (u.retired?"已停用":u.count+" 步") + '</div></div>';
      }).join("") || '<div class="tree-empty">没有匹配的 UC</div>';
      body.querySelectorAll(".uc-item").forEach(function(el2){
        el2.setAttribute("role","button");el2.tabIndex=0;
        el2.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();el2.click()}};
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
      disposeJourney?.();
      if(document.querySelector("#udPlay .ucp"))document.getElementById("ucpEnd").click();
      document.getElementById("ucStage").classList.remove("sm-zoom");
      document.getElementById("ucStage").scrollTop=0;
      var st = document.getElementById("ucStage");
      if(sel.mode==="activity"){mountJourney(st);return}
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

    var catalogMap=true;
    function overviewHtml(){
      const filtered=ucs.filter(u=>!u.retired);
      function card(u){
        const result=plain(u.rec,findField("正常结果")).trim()||"未填写正常结果";
        return '<button class="a04-goto" data-uc="'+esc(u.id)+'"><span><span class="uc-code">'+esc(u.no)+'</span><strong>'+esc(u.name)+'</strong></span><span>'+esc(u.main)+'</span><span class="a04-out" title="'+esc(result)+'">'+esc(result)+'</span><span>'+u.count+' 步</span></button>';
      }
      let html='<div class="a04-overview sm-index"><div class="a04-head"><div><h2>用例总览</h2><small>'+diagrams.length+' 个分组　·　'+filtered.length+' 个当前用例　·　'+filtered.reduce((n,u)=>n+u.count,0)+' 条时序消息</small></div><div class="sm-switch"><button data-mode="map">用例图</button><button data-mode="list">清单</button></div><select id="a04Actor" aria-label="按主执行者筛选"><option value="">全部主执行者</option>'+
        Array.from(new Set(filtered.map(u=>u.main))).sort().map(m=>'<option>'+esc(m)+'</option>').join("")+'</select></div>';
      diagrams.forEach(d=>{
        const list=filtered.filter(u=>u.diagram===d);
        html+='<section class="a04-collection"><h3>'+esc(d)+' <small class="a04-muted" data-total>'+list.length+' 个用例</small><button class="ov-h" data-dgm="'+esc(d)+'">单独查看 ↗</button></h3><div class="sm-atlas"></div>'+
          '<div class="a04-list-head"><span>用例</span><span>主执行者</span><span>正常结果</span><span>时序</span></div><div class="ov-ucs">'+list.map(card).join("")+'</div></section>';
      });
      const retired=ucs.filter(u=>u.retired);
      if(retired.length)html+='<details class="a04-archive"><summary>已停用的历史编号 · '+retired.length+'</summary><div class="ov-ucs">'+retired.map(card).join("")+'</div></details>';
      return html+'<div id="a04Empty" class="tree-empty" hidden>没有匹配的用例</div></div>';
    }
    function filterOverview(){
      const a=document.getElementById("a04Actor");if(!a)return;
      document.querySelector(".a04-overview").classList.toggle("sm-index",catalogMap);
      document.querySelectorAll(".sm-switch button").forEach(b=>{
        b.setAttribute("aria-pressed",String((b.dataset.mode==="map")===catalogMap));
        b.onclick=()=>{catalogMap=b.dataset.mode==="map";filterOverview()};
      });
      const key=document.getElementById("ucSearch").value.trim().toLowerCase();
      let total=0;
      document.querySelectorAll(".a04-collection,.a04-archive").forEach(box=>{
        let matches=0,selected=[];
        box.querySelectorAll("[data-uc]").forEach(el=>{
          const u=findUC(el.dataset.uc);
          el.hidden=!matchesUseCase(u,key)||(a.value&&a.value!==u.main);
          if(!el.hidden){matches++;selected.push(u)}
        });
        box.hidden=!matches;total+=matches;
        const map=box.querySelector(".sm-atlas");
        if(map&&catalogMap)atlas(map,selected);
        if(box.hasAttribute("open")||box.tagName==="DETAILS")box.open=!!key&&!!matches;
        const t=box.querySelector("[data-total]");if(t)t.textContent=matches+" 个用例";
      });
      document.getElementById("a04Empty").hidden=!!total;
    }
    function bindOverview(){
      document.getElementById("a04Actor").onchange=filterOverview;filterOverview();
      document.querySelectorAll("#ucStage .ov-h").forEach(function(el2){
        el2.style.cursor = "pointer";
        el2.onclick = function(){
          sel.mode = "diagram"; sel.diagram = el2.getAttribute("data-dgm"); sel.uc = null;
          renderChips(); renderList(document.getElementById("ucSearch").value); renderMain();
        };
      });
      document.querySelectorAll("#ucStage .ov-ucs [data-uc]").forEach(function(el2){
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

    // Each viewer keeps its own unconfirmed paths. No table schema or field is written.
    var pathDrafts=[], pathReturn=null, pathCache=new Map();
    function mountPaths(u){
      var root=document.getElementById("ucPaths");
      if(!root||!window.SeqView)return;
      pathStyle();
      var srcField=findField("时序图源码");
      var live=ucs.filter(function(x){return !x.retired&&plain(x.rec,srcField).trim()});
      var byId=new Map(live.map(x=>[x.id,x]));
      if(!byId.has(u.id)){root.hidden=true;return;}
      var byNo=new Map();
      live.forEach(x=>byNo.set(x.no,byNo.has(x.no)?null:x));
      function model(x){
        var src=plain(x.rec,srcField), old=pathCache.get(x.id);
        if(!old||old.src!==src){
          old=pathIndex(src);old.src=src;
          pathCache.set(x.id,old);
        }
        return old;
      }
      var out=[],ins=[], m=model(u), tab="out",rev=0;
      live.forEach(function(x){
        model(x).refs.forEach(function(r){
          var t=byNo.get(r.code);
          if(t===x)return;
          var link={from:x,ref:r,to:t};
          if(x===u)out.push(link);
          if(t===u)ins.push(link);
        });
      });
      var btn=document.getElementById("udPaths");
      btn.textContent="处置路径";
      btn.dataset.ready="true";
      root.openView=show;
      function name(x){return x.no+" "+x.name;}
      function jump(x,desired){
        if(!x)return;
        pathReturn=desired; sel.mode="detail";sel.uc=x;sel.diagram=x.diagram;
        document.getElementById("ucSearch").value="";
        renderChips();renderList("");renderMain();
      }
      function relatedDrafts(){return pathDrafts.filter(d=>d.from===u.id||d.to===u.id||d.results.some(q=>q.target===u.id))}
      function body(title){
        rev++;switchPanel(title==="act"||title==="msg"?title:"paths");
        if(title==="act"||title==="msg"){root.innerHTML='<div class="up-box"></div>';return root.firstChild}
        root.innerHTML='<div class="up-bar up-tabs"><b>处置路径</b>'+
          [["out","本用例提及 "+out.length],["in","其他用例提及 "+ins.length],["draft","草稿 "+relatedDrafts().length]].map(t=>
            '<button data-tab="'+t[0]+'" class="'+(title===t[0]?'active':'')+'">'+t[1]+'</button>').join("")+
          '<button class="up-end up-link" data-new>＋ 添加路径</button></div><div class="up-box"></div>';
        root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>show(b.dataset.tab));
        root.querySelector("[data-new]").onclick=()=>editor(null);
        return root.querySelector(".up-box");
      }
      function focus(i){
        var text=document.querySelector('#udSeq [data-uc-point="'+i+'"]');
        if(!text)return;
        document.querySelectorAll("#udSeq [data-uc-focus]").forEach(t=>t.removeAttribute("data-uc-focus"));
        text.setAttribute("data-uc-focus","true");
        text.scrollIntoView({block:"center"});
      }
      function show(which){
        tab=which;
        var box=body(tab);
        if(which==="act"||which==="msg"){evidence(box,which,rev);return;}
        if(which==="draft"){draftList(box);return;}
        var incoming=which==="in", links=incoming?ins:out;
        box.innerHTML='<div class="up-row up-bar"><small>按时序中每次提及的位置列出。仅作核对，不自动判为转入或返回。</small>'+
          '<input class="up-end" type="search" placeholder="筛选用例、条件或原文" aria-label="筛选处置路径"></div><div class="up-list"></div>';
        var list=box.querySelector(".up-list"),input=box.querySelector("input");
        function draw(){
          var q=input.value.trim().toLowerCase();
          list.innerHTML=links.map(function(a,i){
            var r=a.ref, target=incoming?a.from:a.to, label=target?name(target):r.code+" · 未匹配到唯一有效记录";
            if(q&&!(label+" "+r.branch+" "+r.text).toLowerCase().includes(q))return "";
            return '<div class="up-row"><div class="up-bar"><span class="up-tag">'+esc(r.branch)+'</span><span> '+(incoming?'来自':'→')+'</span>'+
              '<button class="up-link" data-jump="'+i+'" '+(!target?'disabled':'')+'>'+esc(label)+'</button>'+
              (incoming?'':'<button class="up-end up-link" data-pos="'+i+'">定位时序</button><button data-rel="'+i+'">配置去向</button>')+
              '</div><p>'+esc(r.text)+'</p></div>';
          }).join("")||'<div class="up-row">没有匹配的时序引用。</div>';
        }
        list.onclick=function(e){
          var b=e.target.closest("button");if(!b)return;
          if(b.dataset.jump!=null){var k=links[b.dataset.jump];jump(incoming?k.from:k.to,incoming?"out":"in");}
          if(b.dataset.pos!=null)focus(links[b.dataset.pos].ref.i);
          if(b.dataset.rel!=null)editor(links[b.dataset.rel]);
        };
        input.oninput=draw;draw();
      }
      async function evidence(box,kind,token){
        box.innerHTML='<div class="up-row">正在读取本用例关联的记录…</div>';
        var rows;
        try{ rows=await pathEvidence(u.rec,m,kind); }
        catch(e){box.innerHTML='<div class="up-row">关联表读取失败，请检查表权限和关联字段。未将未读记录计为空。</div>';return;}
        if(token!==rev||!root.isConnected)return;
        var act=kind==="act",total=m.messages.filter(s=>s.code&&s.code.startsWith(act?"ACT-":"IF-")).length;
        var count=rows.filter(r=>r.role==="产生").length,reuse=rows.filter(r=>r.role==="复用").length;
        box.innerHTML='<div class="up-row up-bar"><b>'+esc(u.no)+' · '+rows.length+' 条关联记录</b><small>时序引用 '+total+' 次'+
         (act?'　产生 '+count+'　复用 '+reuse:'')+'</small><input type="search" class="up-end" placeholder="搜索编号、名称或功能" aria-label="筛选追溯记录"></div><div class="up-list"><table><thead><tr>'+
         (act?["行为 / 出现位置","执行主体","所属用例","承载功能","依赖功能"]:["接口 / 出现位置","方向","所属用例","关联功能接口","发出功能"]).map(s=>'<th>'+s+'</th>').join("")+'</tr></thead><tbody></tbody></table></div>';
        var input=box.querySelector("input");
        function draw(){
          var q=input.value.trim().toLowerCase();
          box.querySelector("tbody").innerHTML=rows.filter(r=>[r.code,r.name,r.who,r.owner,r.dep,r.carrier].join(" ").toLowerCase().includes(q)).map(r=>
            '<tr><td><b style="color:'+(act?"#2e7d32":"#42469a")+'">'+esc(r.code)+'</b>　'+esc(r.name)+
            '<details><summary>'+esc(r.role)+' · '+r.hits.length+' 次</summary>'+r.hits.map(v=>'<p><button type="button" data-step="'+v.num+'">第 '+v.num+' 步</button> '+esc(v.guard||"主流程")+'</p>').join("")+'</details></td>'+
            [r.who,r.owner,r.carrier,r.dep].map(t=>'<td>'+esc(t||"—")+'</td>').join("")+'</tr>').join("")||'<tr><td colspan="5">没有匹配的关联记录</td></tr>';
        }
        box.onclick=function(e){
          const hit=e.target.closest("[data-step]");if(!hit)return;
          switchPanel("seq");locateStep(hit.dataset.step);
        };
        input.oninput=draw;draw();
      }
      function point(x,i){
        if(!x)return null;
        if(i===-1)return {i:-1,name:"用例起点",context:"用例起点"};
        var a=model(x);
        return a.points.find(p=>p.i===i)||a.refs.filter(r=>r.i===i).map(r=>({i:i,context:r.text,name:r.text}))[0];
      }
      function draftList(box){
        var list=relatedDrafts();
        box.innerHTML='<div class="up-row"><small>草稿仅保留在本次插件会话。切换用例可反查，刷新后清除，不写入飞书。</small></div>'+
          list.map(function(d,i){
            var outdated=d.versions.some(v=>!byId.has(v.id)||model(byId.get(v.id)).src!==v.src);
            var a=byId.get(d.from), b=byId.get(d.to);
            return '<div class="up-row"><div class="up-bar"><span class="up-tag draft">'+(outdated?'原时序已变化，请重新核对':'会话草稿')+'</span><b>'+esc(d.fromName+' → '+d.toName)+'</b>'+
              (a&&a!==u?'<button class="up-link" data-open="'+i+'">查看来源</button>':'')+
              (b&&b!==u?'<button class="up-link" data-target="'+i+'">从目标反查</button>':'')+
              (a===u&&!outdated?'<button class="up-end" data-edit="'+i+'">编辑</button>':'')+'</div>'+
              '<p>'+esc(d.origin+' → '+d.entry)+'</p><p>'+esc(d.condition)+'</p>'+
              d.results.map(q=>'<p><span class="up-tag">'+esc(q.when)+'</span> → '+esc(q.dest)+'</p>').join("")+'</div>';
          }).join("")+(list.length?"":'<div class="up-row">从“本用例提及”选择具体分支并配置去向。</div>');
        box.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>jump(byId.get(list[b.dataset.open].from),"draft"));
        box.querySelectorAll("[data-target]").forEach(b=>b.onclick=()=>jump(byId.get(list[b.dataset.target].to),"draft"));
        box.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editor(null,list[b.dataset.edit]));
      }
      function editor(link,previous){
        var box=body("edit");
        function option(id,name){return '<option value="'+esc(id)+'">'+esc(name)+'</option>';}
        function options(x,first){
          return option("-1",first)+model(x).points.map(p=>option(p.i,p.context)).join("");
        }
        var ucOpts=live.map(x=>option(x.id,name(x))).join("");
        var extra=link&&link.ref.at===link.ref.i&&!m.points.some(p=>p.i===link.ref.i)?option(link.ref.i,link.ref.text):"";
        if(previous&&!m.points.some(p=>p.i===previous.at)&&previous.at!==-1)extra=option(previous.at,previous.origin);
        box.innerHTML='<div class="up-row"><div class="up-bar"><b>配置处置路径</b><span class="up-tag draft">会话草稿</span><small>分支和用例取自本表</small></div>'+
          '<div class="up-grid"><label>从 '+esc(u.no)+' 的哪一步转出<select id="prFrom">'+options(u,"用例起点")+extra+'</select></label>'+
          '<label>目标用例<select id="prTo">'+option("","选择有效用例")+ucOpts+'</select></label></div>'+
          '<div class="up-note" id="prNote"></div><div class="up-grid"><label>适用条件<input maxlength="240" type="text" id="prCond" placeholder="填写本次转接的适用条件"></label>'+
          '<label>在目标用例从哪里开始<select id="prEntry"></select></label></div>'+
          '<hr><div class="up-bar"><b>处置结果及下一步</b><button class="up-end up-link" id="prMore">＋ 增加结果</button></div>'+
          '<div class="up-output up-head"><span>目标用例中的结果分支</span><span>接续用例</span><span>从哪一步接续</span><span></span></div>'+
          '<div id="prRows"></div><div role="status" class="up-error" id="prWarn"></div>'+
          '<div class="up-bar"><button class="up-main" id="prSave">保存会话草稿</button><button id="prCancel">取消</button><small>只保存关系，不修改表内数据。</small></div></div>';
        var get=id=>box.querySelector("#pr"+id),from=get("From"),to=get("To"),entry=get("Entry"),rows=get("Rows"),cond=get("Cond");
        var target,ref=link&&link.ref;
        function describe(el){el.title=el.selectedOptions[0]?.textContent||"";}
        box.addEventListener("change",ev=>{if(ev.target.tagName==="SELECT")describe(ev.target);});
        from.value=String(previous?previous.at:ref?ref.at:-1);
        to.value=previous?previous.to:link&&link.to?link.to.id:"";
        function context(){
          var hits=m.refs.filter(r=>r.at===Number(from.value)&&(!target||r.code===target.no));
          get("Note").textContent=Array.from(new Set(hits.map(r=>r.text))).join(" ")||"原时序没有明确指向该用例，请核对关系。";
          if(!previous&&!cond.dataset.touched)cond.value=point(u,Number(from.value))?.name||"";
        }
        cond.oninput=()=>{cond.dataset.touched="1";};
        function add(q){
          if(!target)return;
          var row=document.createElement("div");row.className="up-output";
          row.innerHTML='<select aria-label="处置结果">'+options(target,"选择结果分支")+'</select>'+
            '<select aria-label="接续用例">'+option("","待确认")+option("end","结束本次处置")+ucOpts+'</select>'+
            '<select aria-label="接续位置"></select><button aria-label="移除结果">移除</button>';
          var [end,next,where]=row.querySelectorAll("select");
          function fill(){var x=byId.get(next.value);where.disabled=!x;where.innerHTML=x?options(x,"用例起点"):option("-1","—");}
          if(q){end.value=q.out;next.value=q.target;}
          next.onchange=()=>{fill();describe(where)};fill();
          if(q)where.value=q.point;
          [end,next,where].forEach(describe);
          row.querySelector("button").onclick=()=>row.remove();
          rows.appendChild(row);
        }
        function setup(loaded){
          target=byId.get(to.value);entry.disabled=!target;
          entry.innerHTML=target?options(target,"用例起点"):option("-1","请先选择目标用例");
          rows.innerHTML="";get("More").disabled=!target;get("Warn").textContent="";
          if(loaded){cond.value=loaded.condition;entry.value=loaded.begin;loaded.results.forEach(add);}
          else add();
          context();
        }
        setup(previous);from.onchange=context;
        to.onchange=()=>setup(null);
        get("More").onclick=()=>add();
        get("Cancel").onclick=()=>show(tab);
        get("Save").onclick=async function(){
          function fail(s){get("Warn").textContent=s;get("Save").disabled=false;}
          if(!target||!cond.value.trim()||!rows.children.length)return fail("请选择目标用例，填写条件并配置结果。");
          var dst=[u,target],results=[],seen=new Set();
          var at=Number(from.value),begin=Number(entry.value),origin=point(u,at),dest=point(target,begin);
          if(!origin||!dest)return fail("原分支已变化，请重选。");
          for(var r of rows.children){
            var [end,next,where]=r.querySelectorAll("select");
            var out=Number(end.value),nextUc=byId.get(next.value),pt=Number(where.value);
            if(out<0||seen.has(out))return fail("请选择目标用例的不同结果分支，避免同一结果对应多个去向。");
            seen.add(out);
            if(nextUc)dst.push(nextUc);
            var destination=nextUc?name(nextUc)+" · "+point(nextUc,pt).context:next.value==="end"?"结束本次处置":"待确认";
            results.push({out:end.value,when:point(target,out).context,target:next.value,point:where.value,dest:destination});
          }
          if(pathDrafts.some(d=>d!==previous&&d.from===u.id&&d.to===target.id&&d.begin===begin&&d.at===at&&d.condition===cond.value.trim()))return fail("同一处置路径已有草稿，请在原草稿中补充结果。");
          var versions=Array.from(new Set(dst),x=>({id:x.id,src:model(x).src}));
          var draft={from:u.id,fromName:name(u),to:target.id,toName:name(target),at:at,begin:begin,
            origin:origin.context,entry:dest.context,condition:cond.value.trim(),results:results,versions:versions};
          get("Save").disabled=true;
          try{
            if(api.table.getRecordById){
              var now=await Promise.all(versions.map(v=>api.table.getRecordById(v.id)));
              if(now.some((rec,i)=>!rec||plain(rec,srcField)!==versions[i].src))return fail("关联时序已变化。请刷新数据后重新核对。");
            }
          }catch(e){return fail("未能重新读取来源和目标记录，请确认读取权限或稍后再试。");}
          if(!box.isConnected)return;
          if(previous)pathDrafts[pathDrafts.indexOf(previous)]=draft;else pathDrafts.push(draft);
          show("draft");
        };
      }
      document.querySelectorAll("#udSeq [data-uc-point]").forEach(node=>{
        var i=Number(node.getAttribute("data-uc-point"));
        var candidates=out.filter(o=>o.ref.i===i||o.ref.at===i);
        var a=candidates.length===1?candidates[0]:null;
        if(!candidates.length&&!m.points.some(p=>p.i===i)){
          node.setAttribute("data-sm-point",i);node.removeAttribute("data-uc-point");return;
        }
        node.setAttribute("role","button");node.setAttribute("tabindex","0");
        node.setAttribute("aria-label","配置处置路径 "+node.textContent);
        var open=function(){
          editor(a||{from:u,ref:{at:candidates.length?candidates[0].ref.at:i,i:i,text:node.textContent},to:null});
          root.scrollIntoView({block:"start"});
        };
        node.onclick=open;node.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}};
      });
      if(pathReturn){var p=pathReturn;pathReturn=null; show(p);}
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
      if(document.querySelector("#udPlay .ucp"))document.getElementById("ucpEnd").click();
      var st = document.getElementById("ucStage");
      st.classList.remove("sm-zoom");
      st.innerHTML = '<div class="ud-wrap"><div class="ud-loading">正在读取最新记录…</div></div>';
      var loading = st.firstChild;
      freshRecord(u).then(function(rec){
        if (st.firstChild !== loading || sel.uc !== u) return;
        if (rec) u.rec = rec;
        u.main = parseSrc(plain(rec, findField("时序图源码"))).main || u.main;
        u.related = parseSrc(plain(rec, findField("时序图源码"))).related;
        u.brief=plain(rec,findField("场景用例概述")).trim();
        u.name=plain(rec,findField("场景用例名称")).trim();
        u.retired=/^【已停用】/.test(u.name);
        u.count=window.SeqView.parse(plain(rec,findField("时序图源码"))).steps.filter(s=>s.kind==="msg").length;
        st.innerHTML = detailHtml(u, rec);
        st.scrollTop=0;
        bindDetail(u);
        loadSeq(u, rec);
        mountPaths(u);
      });
    }

    // Filter occurrences, preserving order, guards and repeated references.
    function bindInteractions(src){
      const root=document.getElementById("a04Actors");
      const parsed=window.SeqView.parse(src),people=new Map(parsed.parts.map(p=>[p.alias,p.name]));
      const guards=[],rows=[];
      for(const s of parsed.steps){
        if(s.kind==="blockend"){guards.pop();continue}
        if(s.kind==="block"||s.kind==="else"){
          if(s.kind==="else")guards.pop();
          guards.push([(s.operator||s.type),s.guard].filter(Boolean).join(" "));continue
        }
        if(s.kind!=="msg")continue;
        const kind=s.code?.startsWith("ACT-")?"act":s.code?.startsWith("IF-")?"msg":"other";
        const from=people.get(s.frm)||s.frm,to=people.get(s.to)||s.to;
        rows.push({...s,kind,from,toName:to,conditions:guards.join(" / ")});
      }
      const buttons=[["","全部角色"],...people];
      root.innerHTML='<div class="a04-person">'+buttons.map(([id,label])=>'<button data-alias="'+esc(id)+'">'+esc(label)+'</button>').join("")+'</div>'+
        '<div class="a04-filter"><span class="a04-muted" aria-live="polite"></span><select aria-label="交互类型"></select>'+
        '<input aria-label="查找交互" type="search" placeholder="搜索内容、编号或条件"></div>'+
        '<div class="a04-scroll"><table><thead><tr><th>步骤</th><th>执行或收发</th><th>动作与消息</th><th>所在条件</th></tr></thead><tbody></tbody></table></div>';
      const input=root.querySelector("input"),mode=root.querySelector("select"),result=root.querySelector("tbody");
      let id="";
      function choose(next){
        id=next;
        root.querySelectorAll("[data-alias]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.alias===id)));
        const opts=id?[["","全部交互"],["act","执行行为"],["object","作为操作对象"],["out","发出接口"],["in","接收接口"],["other","其他交互"]]:
          [["","全部交互"],["act","行为"],["msg","接口"],["other","其他交互"]];
        mode.innerHTML=opts.map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join("");
        draw();
      }
      function draw(){
        const key=input.value.trim().toLowerCase();
        const matches=rows.filter(s=>{
          if(id&&s.frm!==id&&s.to!==id)return false;
          if(mode.value){
            if(!id||mode.value==="other"){if(s.kind!==mode.value)return false;}
            else if(mode.value==="act"||mode.value==="object"){
              if(s.kind!=="act"||(mode.value==="act"?s.frm!==id:s.to!==id||s.frm===id))return false;
            }else if(s.kind!=="msg"||(mode.value==="out"?s.frm!==id:s.to!==id))return false;
          }
          return !key||[s.from,s.toName,s.text,s.code,s.conditions].join(" ").toLowerCase().includes(key);
        });
        root.querySelector(".a04-muted").textContent=(id?people.get(id):"全部角色")+" · "+matches.length+" 步";
        result.innerHTML=matches.map(s=>{
          const dir=s.frm===s.to?"":s.kind==="act"?" 对 "+s.toName:" → "+s.toName;
          const label=s.kind==="act"?"行为":s.arrow.endsWith(")")?"异步":s.dashed?"答复":s.kind==="msg"?"接口":"交互";
          return '<tr><td><button data-step="'+s.num+'" title="定位时序图">第 '+s.num+' 步</button></td>'+
          '<td>'+esc(s.from+dir)+'</td><td><small class="'+s.kind+'">'+label+' '+esc(s.code||"")+'</small>'+esc(s.text)+'</td>'+
          '<td>'+esc(s.conditions||"主流程")+'</td></tr>';
        }).join("")||'<tr><td colspan="4">没有匹配的交互</td></tr>';
        root.querySelector(".a04-scroll").scrollTop=0;
      }
      root.onclick=e=>{
        const b=e.target.closest("button");if(!b)return;
        if(b.dataset.alias!==undefined)choose(b.dataset.alias);
        if(b.dataset.step){switchPanel("seq");locateStep(b.dataset.step)}
      };
      input.oninput=mode.onchange=draw;
      choose("");
    }

    // A04 supplies the use case wording and links. Message order comes from its current sequence.
    function detailHtml(u,rec){
      const src=plain(rec,findField("时序图源码")), parsed=window.SeqView.parse(src);
      const messages=parsed.steps.filter(s=>s.kind==="msg"), names=new Map(parsed.parts.map(p=>[p.alias,p.name]));
      const missing=!messages.length||u.retired;
      const subject=parsed.boxes.filter(g=>/^(GAC-A6|系统主体|系统)$/i.test(g.label)).flatMap(g=>g.members.map(key=>names.get(key))).filter(Boolean);
      const list=n=>linkText(rec,findField(n));
      const roles=(a,c)=>'<div class="a04-tags">'+(a.length?a.map(s=>'<span class="a04-tag '+(c||'')+'">'+esc(s)+'</span>').join(""):'<span class="a04-muted">未标明</span>')+'</div>';
      const controls=(n,k)=>fieldHtml({name:n,ro:!!k},rec);
      const tableActors=list("主执行者"), others=list("相关方");
      const roleLine=(label,values,c)=>'<div><span>'+label+'</span>'+roles(values,c)+'</div>';
      const codes=prefix=>messages.filter(s=>(s.code||"").startsWith(prefix)).length;
      const countLinks=keys=>{
        const ids=new Set();
        for(const key of keys){
          const f=findField(key);
          if(!f||!(f.id in rec.fields))return "—";
          const raw=rec.fields[f.id]||[];
          for(const v of (Array.isArray(raw)?raw:[raw])){
            if(!v)continue;
            const links=v.record_ids||v.recordIds||[v.recordId||v.id||(typeof v==="string"?v:null)];
            if(!links.length||links.some(k=>!k))return "—";
            for(const id of links)ids.add(id);
          }
        }
        return ids.size;
      };
      const acts=countLinks(["产生行为","复用的行为"]),ifcs=countLinks(["关联接口信息"]);
      const metric=(kind,label,num)=>'<button type="button" data-go="'+kind+'">'+label+'<b>'+num+'</b></button>';
      const tab=(kind,label,num,attrs='')=>'<button type="button" data-view="'+kind+'" aria-pressed="'+(kind===(missing?"definition":"context"))+'" '+attrs+'>'+label+(num!=null?'<small>'+num+'</small>':'')+'</button>';
      const panel=(title,content)=>'<section class="a04-box"><h3>'+title+'</h3>'+content+'</section>';
      const raw=FIELDS.filter(s=>s.key!=="spec").flatMap(s=>s.list).map(f=>fieldHtml(f,rec)).join("");
      const options=messages.map(s=>'<option value="'+s.num+'">'+s.num+'　'+esc((s.code||"")+' '+s.text)+'</option>').join("");
      const nav=missing?(u.retired?'':tab('seq','时序与动画',0)):tab("actors","参与者交互")+tab("seq","时序与动画",messages.length)+tab("paths","处置路径",null,'id="udPaths" aria-controls="ucPaths" aria-expanded="false"')+
        tab("act","行为归属",acts)+tab("msg","接口追溯",ifcs);
      return '<div class="ud-wrap a04-body">'+
        '<div class="a04-head"><div class="ud-title"><div class="a04-topline"><b>'+esc(u.no)+'</b><span> / </span>'+esc(u.diagram)+'</div><h2>'+esc(u.name)+'</h2></div>'+
        '<div class="ud-actions a04-tools"><button class="uc-btn" id="ucJourneyHere">用例接续</button><button class="uc-btn" id="ucBackTop">用例总览</button><button id="udBack" class="uc-btn">所属用例图</button>'+
        '<button id="udRec" class="uc-btn">打开飞书记录</button>'+
        (missing?'':'<button class="uc-btn a04-play" id="a04Play">'+(playBreak[u.id]?'断点续播':'播放动画')+'</button>')+'</div></div>'+
        '<nav class="a04-tabs" aria-label="用例视图">'+(missing?"":tab("context","用例图")+tab("flow","动作流图"))+tab("definition","用例定义")+nav+tab("source","关联数据")+'</nav>'+
        (missing?"":paper("用例图","smContext")+paper("动作流图","smFlow"))+
        '<div id="a04Definition" class="a04-pane"><div class="a04-col">'+
        panel("用例概述",'<p class="a04-copy">'+esc(plain(rec,findField("场景用例概述")).trim()||"未填写用例概述")+'</p>'+
          '<div class="a04-result">'+controls("正常结果")+'</div>')+
        panel("启动条件",controls("触发")+controls("前置条件"))+
        panel("其他结果与完成条件",controls("可选结果")+controls("后置条件"))+
        '</div><div class="a04-col">'+
        panel("系统与参与者"+(missing?'':'<button type="button" class="a04-jump" style="margin-left:auto" data-go="actors">查看交互 ›</button>'),'<div class="a04-roles">'+
          roleLine("系统主体",subject,"subject")+
          roleLine("主执行者",tableActors.length?tableActors:[u.main],"actor")+
          roleLine("相关方",others.length?others:u.related)+
          '</div>')+
        (missing?panel("时序图","当前记录没有可播放的消息。"):panel("交互与追溯",'<div class="a04-stats">'+
          metric("seq","时序消息",messages.length+" 步")+
          metric("act","行为",acts+" 条 · "+codes("ACT-")+" 次引用")+
          metric("msg","接口",ifcs+" 条 · "+codes("IF-")+" 次引用")+
          metric("paths","跨用例提及",pathIndex(src).refs.filter(r=>r.code!==u.no).length+" 处")+
          '</div>'))+
        panel("场景与归属",'<div class="a04-roles">'+roleLine("运行场景",list("运行场景"))+roleLine("产品特性域",list("产品特性域"))+'</div>')+
        '</div></div>'+
        '<div id="a04Actors" class="a04-box" hidden></div>'+
        '<div id="a04Source" hidden>'+panel("关联数据",raw||"暂无关联字段")+'</div>'+
        '<section id="ucPaths" class="up" hidden></section>'+
        '<div class="ud-seq" id="a04Seq" hidden><div class="ud-sh ud-seq-head"><span>时序图</span><span class="ud-seq-acts"><button class="mini-edit" id="seqPlay"' + (missing?" hidden":"") + '>'+(playBreak[u.id]?"▶ 断点续播":"▶ 开始播放")+'</button><button class="mini-edit" id="seqEdit">编辑时序图源码</button></span></div>'+
        '<div class="ed-form" id="seqForm"><textarea rows="10" id="seqTa" spellcheck="false">'+esc(src)+'</textarea><div class="ed-acts"><button class="ed-save" id="seqSave">保存并重绘</button><button class="ed-cancel" id="seqCancel">取消</button></div></div>'+
        '<div class="a04-chapter"' + (missing?" hidden":"") + '><select id="a04At" aria-label="按消息定位"><option value="">定位消息 · '+messages.length+' 步</option>'+options+'</select>'+
        '<select id="a04Guard" aria-label="按条件定位"><option value="">定位分支与条件</option>'+
        parsed.steps.map((s,i)=>(s.kind==="block"||s.kind==="else")&&s.guard?'<option value="'+i+'">'+esc((s.operator||s.type||"")+" · "+s.guard)+'</option>':"").join("")+'</select></div>'+
        '<div id="udSeq"></div><div id="udPlay" style="display:none"></div></div></div>';
    }

    function switchPanel(view,keepScroll){
      const root=document.getElementById("ucStage");
      const playing=root.querySelector("#udPlay .ucp");
      const context=root.querySelector("#smContext"),flow=root.querySelector("#smFlow");
      if(context){
        if(root.querySelector(".sm-full"))root.querySelector('.sm-full [data-scale="full"]').click();
        context.hidden=view!=="context";flow.hidden=view!=="flow";
        if(!flow.hidden)flow.openFlow();
      }
      if(playing && view!=="seq")document.getElementById("ucpEnd").click();
      root.querySelectorAll("[data-view]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.view===view)));
      document.getElementById("a04Definition").hidden=view!=="definition";
      document.getElementById("a04Actors").hidden=view!=="actors";
      document.getElementById("a04Source").hidden=view!=="source";
      document.getElementById("a04Seq").hidden=!(view==="seq"||view==="paths");
      document.getElementById("ucPaths").hidden=!["paths","act","msg"].includes(view);
      const paths=document.getElementById("udPaths");
      if(paths)paths.setAttribute("aria-expanded",String(view==="paths"));
      if(!keepScroll)root.scrollTop=0;
    }
    function locateStep(n){
      const el=document.querySelector('#udSeq [data-msg="'+Number(n)+'"]');
      if(!el)return;
      document.querySelectorAll("#udSeq [data-at-step],#udSeq [data-uc-focus]").forEach(x=>{x.removeAttribute("data-at-step");x.removeAttribute("data-uc-focus")});
      document.getElementById("a04At").value=n;
      document.getElementById("a04Guard").value="";
      el.setAttribute("data-at-step","true");
      el.scrollIntoView({block:"center",inline:"nearest"});
    }

    function bindDetail(u){
      const panelRoot=document.getElementById("ucStage");
      panelRoot.querySelectorAll("[data-go],[data-view]").forEach(e=>{
        e.onclick=function(){
          const v=e.dataset.view||e.dataset.go;
          if(v==="paths"||v==="act"||v==="msg"){
            const root=document.getElementById("ucPaths");
            if(root.openView)root.openView(v==="paths"?"out":v);
          }else switchPanel(v);
        };
      });
      bindInteractions(plain(u.rec,findField("时序图源码")));
      const context=panelRoot.querySelector("#smContext"),flow=panelRoot.querySelector("#smFlow");
      if(context){
        const data=diagramData(u);
        drawContext(context,u,data);
        flow.openFlow=()=>{if(!flow.querySelector("svg"))drawFlow(flow,u,data)};
        switchPanel("context");
      }
      const play=document.getElementById("a04Play");
      if(play)play.onclick=function(){
        if(document.querySelector("#udPlay .ucp")){document.getElementById("udPlay").scrollIntoView({block:"center"});return;}
        document.getElementById("seqPlay").click();
      };
      document.getElementById("a04At").onchange=function(){
        if(this.value)locateStep(this.value);
      };
      document.getElementById("a04Guard").onchange=function(){
        if(this.value==="")return;
        const target=document.querySelector('#udSeq [data-uc-point="'+Number(this.value)+'"]');
        if(target){
          document.getElementById("a04At").value="";
          document.querySelectorAll("#udSeq [data-uc-focus],#udSeq [data-at-step]").forEach(el=>{el.removeAttribute("data-uc-focus");el.removeAttribute("data-at-step")});
          target.setAttribute("data-uc-focus","true");
          target.scrollIntoView({block:"center",inline:"center"});
        }
      };
      var st = document.getElementById("ucStage");
      var back = document.getElementById("udBack");
      if(back){back.hidden=u.retired;back.onclick=goBack;}
      var backTop = document.getElementById("ucBackTop");
      const here=document.getElementById("ucJourneyHere");
      here.hidden=u.retired||!u.count;here.onclick=()=>enterJourney(u.no);
      if(journeyMemo){const back=document.createElement("button");back.textContent="返回活动图";back.className="uc-btn";back.onclick=()=>enterJourney();here.before(back)}
      if(backTop)backTop.onclick=function(){sel.mode="overview";sel.uc=null;sel.diagram=null;renderChips();renderList(document.getElementById("ucSearch").value);renderMain()};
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
      st.querySelectorAll(".ud-field .ed-cancel").forEach(function(btn){
        btn.onclick = function(){
          var sec = btn.closest(".ud-field");
          sec.querySelector(".ed-view").style.display = "";
          sec.querySelector(".ed-form").style.display = "none";
          sec.querySelector(".mini-edit").style.display = "";
        };
      });
      st.querySelectorAll(".ud-field .ed-save").forEach(function(btn){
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

    const activeStage=stage.querySelector("#ucStage");
    activeStage.releaseActivity=()=>{
      clearTimeout(refreshTimer);
      if(activeStage.querySelector("#udPlay .ucp"))UcPlay.finish();
      disposeJourney?.();
    };
    let reloadId=0;
    async function reloadPaths(){
      const id=++reloadId;
      refreshNeeded=false;
      try{
        const records=await loadAllRecords(api.table);
        if(!activeStage.isConnected||id!==reloadId)return;
        if(!records?.length)throw Error("记录不可读");
        if(activeStage.querySelector("dialog[open]")||sel.mode!=="activity"){refreshNeeded=true;return}
        if(JSON.stringify(records)===JSON.stringify(api.records))return;
        api.records=records;ucs=loadUCs();
        diagrams=Array.from(new Set(ucs.filter(u=>!u.retired).map(u=>u.diagram))).sort();
        renderChips();renderList(document.getElementById("ucSearch").value);renderMain();
      }catch{if(activeStage.isConnected&&typeof toast==="function")toast("未能刷新活动图，保留上次内容",true)}
    }
    function registerDataChange(){
      try {
        var sdk = api.sdk || window.BlockBitable;
        var br = sdk && sdk.bitable && sdk.bitable.bridge;
        if (!br || !br.onDataChange) return;
        br.onDataChange(function(){
          if(!activeStage.isConnected)return;
          refreshNeeded=true;
          if(sel.mode==="activity"){
            clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>{if(!activeStage.querySelector("dialog[open]"))reloadPaths()},600);
            return;
          }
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
      switchPanel("seq");
      document.querySelector(".a04-chapter").hidden=true;
      const topPlay=document.getElementById("a04Play");
      if(topPlay)topPlay.hidden=true;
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
          const jump=document.querySelector(".a04-chapter");
          if(jump)jump.hidden=false;
          if(topPlay){topPlay.hidden=false;topPlay.textContent=playBreak[u.id]?"断点续播":"播放动画"}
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

    // A04 diagrams are projections of the current record. Keep sequence positions separate
    // from message ordinals; a Note or an empty operand has only the former.
    const ink="#1c2f50", blue="#42469a", teal="#087869", muted="#5b6e89", wire="#768aa9";
    function diagramData(u){
      const src=plain(u.rec,findField("时序图源码")),p=window.SeqView.parse(src);
      const people=new Map(p.parts.map(x=>[x.alias,x.name]));
      const humans=new Set(Array.from(src.matchAll(/^\s*actor\s+(\w+)\s+as\s+/gm),m=>m[1]));
      const group=id=>p.boxes.find(b=>b.members.includes(id))?.label||"";
      const subject=p.parts.filter(x=>/^(GAC-A6|系统主体|系统)$/i.test(group(x.alias)));
      const main=p.parts.filter(x=>/主执行者/.test(group(x.alias)));
      const others=p.parts.filter(x=>!subject.includes(x)&&!main.includes(x));
      const rows=p.steps.filter(s=>s.kind==="msg");
      return {p,people,humans,main,others,rows,subject:subject.map(x=>x.name).join("、")};
    }
    function splitLabel(value,limit){
      const out=[];let line="",w=0;
      for(const ch of String(value||"").replace(/<br\s*\/?>/gi,"\n")){
        const add=/[ -~]/.test(ch) ? .58 : 1;
        if(ch==="\n"||w+add>limit){
          if(ch!=="\n"&&/[）】，、。！？；：》]/.test(ch)&&line.length>1){
            out.push(line.slice(0,-1));line=line.slice(-1);w=1;
          }else{out.push(line);line="";w=0}
        }
        if(ch!=="\n"){line+=ch;w+=add}
      }
      if(line)out.push(line);
      return out;
    }
    function label(parent,x,y,value,size=14,color=ink,bold=false,limit=80,align="middle"){
      const lines=splitLabel(value,limit);
      lines.forEach((s,i)=>txt(parent,x,y+size*.34+(i-(lines.length-1)/2)*size*1.36,s,size,color,align,bold?"650":"400"));
      return lines.length;
    }
    function path(g,d,stroke=wire,w=1.55,fill="none",dash=""){
      return el("path",{d,stroke,fill,"stroke-width":w,"stroke-linejoin":"round","stroke-linecap":"round","stroke-dasharray":dash||"none"},g);
    }
    function card(g,x,y,w,h,r,stroke,fill="#fff",line=1.4){
      return el("rect",{x,y,width:w,height:h,rx:r,fill,stroke,"stroke-width":line},g);
    }
    function clickNode(g,desc,run){
      g.setAttribute("class","sm-hit");g.setAttribute("tabindex","0");g.setAttribute("role","button");g.setAttribute("aria-label",desc);
      el("title",{},g).textContent=desc;
      g.onclick=run;
      g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();run(e)}};
      return g;
    }
    function human(g,x,y,c=blue,k=1){
      const a=el("g",{transform:"translate("+x+" "+y+") scale("+k+")"},g);
      el("circle",{cx:0,cy:-20,r:8,stroke:c,fill:"#fff","stroke-width":2.4},a);
      path(a,"M0 -12V9 M-15 -3H15 M-12 26L0 9L12 26",c,2.5);
    }
    function canvas(box,width,height,desc){
      box.replaceChildren();
      return el("svg",{viewBox:"0 0 "+width+" "+height,width:"100%",role:"group","aria-label":desc,xmlns:NS},box);
    }
    function paper(title,tag){
      return '<section class="sm-sheet" id="'+tag+'"><div class="sm-bar"><b>'+title+'</b><div class="sm-nav"></div>'+
        '<div class="sm-scale"><button data-scale="down" aria-label="缩小">−</button><button data-scale="fit" title="恢复适应宽度">适应宽度</button><button data-scale="up" aria-label="放大">＋</button><button data-scale="full">放大查看</button></div></div>'+
        '<div class="sm-viewport"><div class="sm-paper"></div></div><div class="sm-foot"></div></section>';
    }
    function sheet(root){
      const box=root.querySelector(".sm-paper"),scroll=root.querySelector(".sm-viewport");
      const fit=root.querySelector('[data-scale="fit"]');
      let scale=1;
      function size(z){
        scale=Math.min(2.4,Math.max(.65,z));
        box.style.width=scale*100+"%";
        box.style.minWidth="0";box.classList.add("sm-sized");
        fit.textContent=scale===1?"适应宽度":Math.round(scale*100)+"%";
      }
      root.querySelectorAll("[data-scale]").forEach(b=>b.onclick=()=>{
        if(b.dataset.scale==="full"){
          const full=root.classList.toggle("sm-full");
          b.textContent=full?"退出放大":"放大查看";
          b.setAttribute("aria-pressed",String(full));
          root.closest(".uc-stage").classList.toggle("sm-zoom",full);
          b.focus();
        }else size(b.dataset.scale==="fit"?1:scale+(b.dataset.scale==="down"?-.2:.2));
      });
      root.onkeydown=e=>{if(e.key==="Escape"&&root.classList.contains("sm-full"))root.querySelector('[data-scale="full"]').click()};
      return {box,scroll,foot:root.querySelector(".sm-foot"),nav:root.querySelector(".sm-nav")};
    }
    function showUC(u){
      sel.mode="detail";sel.uc=u;sel.diagram=u.diagram;
      renderChips();renderList(document.getElementById("ucSearch").value);renderMain();
      const current=body.querySelector(".uc-item.on");
      if(current&&body.clientWidth<body.scrollWidth)body.scrollLeft=current.offsetLeft-30;
      else if(current)side.scrollTop=Math.max(0,current.offsetTop-head.offsetHeight-46);
    }
    // A subject frame with the external actor associations. An association is deliberately
    // undirected. The inspector draws the actual endpoints, including actor-to-actor messages.
    function drawContext(root,u,d){
      const {box,nav,foot}=sheet(root);
      const left=d.main.slice(),right=d.others.slice();
      while(right.length>left.length+2)left.push(right.pop());
      const rows=Math.max(left.length,right.length,1);
      const H=Math.max(420,rows*128+36),y=H/2-12;
      const result=plain(u.rec,findField("正常结果")).trim();
      const svg=canvas(box,1080,H,"用例关系图 "+u.no+" "+u.name);
      const title=d.subject||"时序未列系统主体";
      const color=blue;
      const x=540;
      const frame=card(svg,338,14,404,H-28,6,"#6877b2","#f5f7ff",1.65);
      if(!d.subject)frame.setAttribute("stroke-dasharray","6 5");
      path(svg,"M338 54H502L516 40V14H344Q338 14 338 20Z","#6877b2",1.35,"#e6eafd");
      label(svg,426,34,"«subject»  系统主体",14,color,true);
      label(svg,x,80,title,21,color,true,17);
      const nameLines=splitLabel(u.name,14), ry=Math.max(60,36+nameLines.length*14);
      const along=[];
      for(const [side,roles] of [[-1,left],[1,right]]){
        roles.forEach((a,i)=>{
          const p=y+(i-(roles.length-1)/2)*Math.min(142,(H-157)/Math.max(1,roles.length-1));
          const slope=roles.length===1?0:(i/(roles.length-1)-.5)*1.13;
          const ey=y+ry*slope,ex=x+side*152*Math.sqrt(1-slope*slope);
          const ax=x+side*455,tx=x+side*222,ax2=x+side*302;
          const events=d.rows.filter(s=>s.frm===a.alias||s.to===a.alias);
          const main=d.main.includes(a),person=d.humans.has(a.alias),c=main?blue:teal;
          const g=el("g",{"data-sm-role":a.alias},svg), start=ax-side*(person?23:70);
          const line="M"+start+" "+p+"H"+tx+"L"+ex+" "+ey;
          path(g,line,main?"#7981bb":"#74a098",1.8);
          path(g,line,"transparent",14);
          const role=main?"主执行者":"相关方";
          const b=el("g",{},g);
          if(person){
            card(b,ax-75,p-58,150,119,10,"transparent","transparent").setAttribute("class","sm-shape");
            human(b,ax,p-3,c,1.12);
            label(b,ax,p-47,role,13,c,true);
            label(b,ax,p+44,a.name,16,ink,true,9);
          }else{
            card(b,ax-70,p-36,140,72,4,c,main?"#f3f3fe":"#eff9f6").setAttribute("class","sm-shape");
            label(b,ax,p-17,main?"«actor» 主执行者":"«actor»",13,c,true);
            label(b,ax,p+10,a.name,15,ink,true,8.5);
          }
          const exchanges=events.filter(s=>s.frm!==s.to);
          const first=exchanges.find(s=>/^IF-/.test(s.code))||exchanges[0]||events[0];
          if(first){
            const length=Array.from(first.text).length;
            const summary=splitLabel(first.text,length>9&&length<=18?Math.ceil(length/2):9);
            let l=summary.slice(0,2).join("\n");
            if(summary.length>2)l=l.slice(0,-1)+"…";
            label(g,ax2,p-(summary.length>1?26:17),l,13.2,ink,false,12);
            label(g,ax2,p+18,"参与 "+events.length+" 步",13,c,true);
          }
          clickNode(g,"查看"+a.name+"的交互",()=>inspect(a,events,events.indexOf(first)));
          along.push({a,events,g,first});
        });
      }
      const use=el("g",{"data-sm-use":u.no},svg);
      el("ellipse",{cx:x,cy:y,rx:152,ry,fill:"#fff",stroke:color,"stroke-width":2.1,class:"sm-shape"},use);
      label(use,x,y-ry*.49,"«use case»   "+u.no,14,color,true);
      label(use,x,y+5,u.name,19,ink,true,14);
      label(use,x,y+ry*.59,"查看动作流  ›",13,color,true);
      clickNode(use,"查看动作流图",()=>switchPanel("flow"));
      const memo=el("g",{},svg),my=H-109;
      path(memo,"M540 "+(y+ry)+"V"+my,wire,1.3,"none","4 4");
      path(memo,"M360 "+my+"h343l16 16v60H360Z","#b6c6df",1.2,"#fff").setAttribute("class","sm-shape");
      path(memo,"M703 "+my+"v16h16","#b6c6df",1.2);
      label(memo,377,my+16,"正常结果",13,teal,true,20,"start");
      const lines=splitLabel(result||"未填写正常结果",23);
      const excerpt=lines.length>2?lines[0]+"\n"+lines[1].slice(0,-1)+"…":lines.join("\n");
      label(memo,377,my+48,excerpt,14,ink,false,24,"start");
      clickNode(memo,result||"查看用例定义",()=>switchPanel("definition"));
      nav.textContent="实线表示参与关系，线上摘录一步交互";
      function inspect(a,events,index){
        along.forEach(t=>t.g.classList.toggle("sm-on",t.a===a));
        const event=events[index];
        foot.innerHTML='<div class="sm-focus"><strong>'+esc(a.name)+'</strong><button data-more>全部交互 ↗</button></div>';
        foot.querySelector("[data-more]").onclick=()=>{
          switchPanel("actors");
          const btn=Array.from(document.querySelectorAll("#a04Actors [data-alias]")).find(b=>b.dataset.alias===a.alias);
          if(btn)btn.click();
        };
        if(!event){foot.append("时序未记录该参与者的消息");return}
        const panel=document.createElement("div");panel.className="sm-exchange";
        const party=k=>esc(d.people.get(k)||k);
        panel.innerHTML='<div class="sm-endpoints"><b>'+party(event.frm)+'</b>'+(event.frm===event.to?' 执行 ':'<i>→</i><b>'+party(event.to)+'</b>')+'<small>'+esc(event.code||"")+'</small></div>'+
          '<button class="sm-event">'+esc(event.text)+'　·　第 '+event.num+' 步 ↗</button>';
        panel.querySelector("button").onclick=()=>{switchPanel("seq");locateStep(event.num)};
        foot.append(panel);
        const flip=document.createElement("div");flip.className="sm-flip";
        flip.innerHTML='<button aria-label="上一条">‹</button><span>'+(index+1)+' / '+events.length+'</span><button aria-label="下一条">›</button>';
        flip.querySelectorAll("button").forEach((b,i)=>{b.disabled=i?index+1===events.length:index===0;b.onclick=()=>inspect(a,events,index+(i?1:-1))});
        foot.append(flip);
      }
      if(along.length){const t=along[0];inspect(t.a,t.events,t.events.indexOf(t.first))}
      else foot.textContent="时序尚未标出外部参与者";
    }


    function actionTree(steps){
      const root={items:[],guard:"全部动作",type:"root",at:-1},stack=[root];
      let invalid=false;
      steps.forEach((s,at)=>{
        const active=stack[stack.length-1];
        if(s.kind==="block"){
          const group={kind:"group",type:s.type,at,arms:[]};
          active.items.push(group);
          const arm={guard:s.guard,at,type:s.type,items:[],group};
          group.arms.push(arm);stack.push(arm);
        }else if(s.kind==="else"){
          if(!active.group){invalid=true;return}
          const arm={guard:s.guard,type:s.operator,at,items:[],group:active.group};
          active.group.arms.push(arm);stack[stack.length-1]=arm;
        }else if(s.kind==="blockend"){
          if(stack.length===1)invalid=true;else stack.pop();
        }else active.items.push({...s,at});
      });
      return invalid||stack.length>1?null:root;
    }
    function drawFlow(root,u,d){
      const {box,nav,scroll,foot}=sheet(root);
      const tree=actionTree(d.p.steps);
      if(!tree||d.p.unknown.length){
        foot.textContent="时序包含未识别的语句或未闭合分支，请在时序与动画中核对原文。";return;
      }
      const views=[{node:tree,sy:0}],openRuns=new Set();
      const caption={alt:"互斥",opt:"可选",break:"中断",par:"并行",loop:"循环",critical:"临界区",rect:"分组"};
      const nestedItems=items=>items.flatMap(s=>s.kind==="group"?s.arms.flatMap(a=>nestedItems(a.items)):[s]);
      const name=k=>d.people.get(k)||k;
      const endpoints=s=>name(s.frm)+(s.to===s.frm?"":(/^ACT-/.test(s.code)?" 对 ":" → ")+name(s.to));
      const point=n=>{
        switchPanel("seq");
        const e=document.querySelector('#udSeq [data-uc-point="'+n+'"],#udSeq [data-sm-point="'+n+'"]');
        if(e){document.querySelectorAll("#udSeq [data-uc-focus],#udSeq [data-at-step]").forEach(t=>{t.removeAttribute("data-uc-focus");t.removeAttribute("data-at-step")});
          e.setAttribute("data-uc-focus","true");e.scrollIntoView({block:"center"})}
      };
      function enter(node){
        views[views.length-1].sy=scroll.scrollTop;
        views.push({node,sy:0});paint();
      }
      function paint(){
        const view=views[views.length-1],items=view.node.items;
        nav.replaceChildren();
        views.forEach(({node},i)=>{
          const b=document.createElement("button");b.textContent=(i?"› ":"")+(node.guard==="rect"?"分组":node.guard||node.type);
          b.title=b.textContent;b.disabled=i===views.length-1;
          b.onclick=()=>{views.length=i+1;paint()};
          nav.append(b);
        });
        const groups=items.filter(it=>it.kind==="group");
        if(groups.length){
          const picker=document.createElement("select");
          picker.setAttribute("aria-label","定位当前图中的分支");
          picker.add(new Option("定位分支 · "+groups.length+" 处",""));
          groups.forEach(block=>{
            const first=block.arms[0];
            picker.add(new Option((caption[block.type]||block.type)+"　"+(first.guard||first.type),first.at));
          });
          picker.onchange=()=>{
            if(picker.value==="")return;
            const g=box.querySelector('[data-sm-guard="'+Number(picker.value)+'"]');
            if(!g)return;
            scroll.scrollTop+=g.getBoundingClientRect().top-scroll.getBoundingClientRect().top-62;
            scroll.scrollLeft=Math.max(0,(scroll.scrollWidth-scroll.clientWidth)/2);
            picker.selectedIndex=0;
          };
          nav.append(picker);
        }
        const max=Math.max(3,...items.map(it=>it.arms?.length||1)),W=Math.max(938,300*max+26),x=W/2;
        const svg=canvas(box,W,500,"动作流图 "+u.no);
        box.style.minWidth=Math.round(W*.78)+"px";
        const a="#477198",amber="#9b6127";
        function arrow(x1,y1,x2,y2,c=a){
          const theta=Math.atan2(y2-y1,x2-x1),dx=Math.cos(theta),dy=Math.sin(theta);
          path(svg,"M"+x1+" "+y1+"L"+x2+" "+y2,c);
          path(svg,"M"+x2+" "+y2+"l"+(-8*dx+4*dy)+" "+(-8*dy-4*dx)+"l"+(-8*dy)+" "+(8*dx)+"Z",c,1,c);
        }
        const diamond=(cx,cy)=>path(svg,"M"+cx+" "+(cy-13)+"l18 13 -18 13 -18 -13Z",a,1.6,"#f4f8fe");
        function stop(cx,cy,exit){
          el("circle",{cx,cy,r:10,stroke:exit?amber:blue,"stroke-width":1.9,fill:"white"},svg);
          el("circle",{cx,cy,r:6,fill:exit?amber:blue},svg);
        }
        let y=25;
        el("circle",{cx:x,cy:y,r:8,fill:blue},svg);
        label(svg,x+18,y,views.length===1?"开始":"进入分支",13,muted,false,16,"start");
        y+=8;
        function action(s,fold){
          const set=fold||[s],first=set[0],last=set[set.length-1],msg=first.kind==="msg";
          const isIF=msg&&/^IF-/.test(s.code);
          if(!msg){
            // Notes annotate the path without consuming a step or becoming actions.
            const w=406,wrap=26,l=x+34;
            const h=34+splitLabel(s.text,wrap).length*19;
            const g=el("g",{"data-sm-note":s.at},svg);
            const cy=y+12+h/2;
            path(svg,"M"+x+" "+y+"V"+(y+h+22),a);
            path(g,"M"+x+" "+cy+"H"+l,"#b59e74",1.3,"none","4 4");
            path(g,"M"+l+" "+(y+12)+"h"+(w-15)+"l15 15v"+(h-15)+"h-"+w+"Z","#c9ad7b",1.3,"#fffaf0").setAttribute("class","sm-shape");
            path(g,"M"+(l+w-15)+" "+(y+12)+"v15h15","#c9ad7b",1.2);
            label(g,l+14,y+29,"时序说明",13,amber,true,20,"start");
            label(g,l+14,cy+10,s.text,14,ink,false,wrap,"start");
            clickNode(g,"定位说明 "+s.text,()=>point(s.at));y+=h+22;return;
          }
          const w=428,c=isIF&&!fold?teal:blue;
          let title=first.text;
          if(fold)title=first.text+"   …   "+last.text;
          const wrap=26;
          const meta=fold?"第 "+first.num+"–"+last.num+" 步　·　展开 "+set.length+" 步 ＋":
            "第 "+s.num+" 步　 "+endpoints(s)+"　 "+(s.code||"");
          const extra=(splitLabel(meta,30).length-1)*18;
          const h=32+Math.max(1,splitLabel(title,wrap).length)*21+14+extra;
          arrow(x,y,x,y+27);y+=27;
          const g=el("g",fold?{"data-sm-run":s.num}:{"data-sm-step":s.num},svg);
          card(g,x-w/2,y,w,h,15,c,isIF&&!fold?"#edf9f6":"#f3f5ff").setAttribute("class","sm-shape");
          label(g,x,y+17+extra/2,meta,13,c,true,30);label(g,x,y+(h+23+extra)/2,title,15,ink,true,wrap);
          clickNode(g,meta+" "+title,()=>{
            if(fold){openRuns.add(s.at);view.sy=scroll.scrollTop;paint()}
            else {switchPanel("seq");locateStep(s.num)}
          });
          y+=h;
        }
        function group(block){
          const {type,arms}=block,abrupt=type==="break",parallel=type==="par",loop=type==="loop",fork=parallel||type==="alt"||type==="critical"&&arms.length>1;
          const bypass=type==="opt"||abrupt||loop||(type==="alt"&&arms.length===1),plain=type==="rect"||type==="critical"&&!fork;
          const n=arms.length+(bypass?1:0);
          const w=Math.min(375,W/n-40),gap=w+32;
          const pos=i=>x+(i-(n-1)/2)*gap;
          const left=pos(0),right=pos(n-1);
          arrow(x,y,x,y+26);y+=39;
          function junction(cy){
            if(parallel)card(svg,left-14,cy-3,right-left+28,6,2,ink,ink);
            else if(!plain)diamond(x,cy);
            else el("circle",{cx:x,cy,r:4,fill:a},svg);
          }
          const top=y;
          if(parallel){path(svg,"M"+x+" "+(top-13)+"V"+top,a)}
          if(plain)path(svg,"M"+x+" "+(top-13)+"V"+top,a);
          if(n>1&&!parallel)path(svg,"M"+left+" "+top+"H"+right,a);
          junction(top);
          const kind=caption[type]||type;
          label(svg,x+23,top-15,kind+"  "+type,12.7,muted,true,40,"start");
          const details=arms.map(arm=>{
            const events=nestedItems(arm.items),ms=events.filter(s=>s.kind==="msg");
            const gname=arm.guard&&arm.guard!=="rect"?arm.guard:arm.type==="else"?"其他情况":kind;
            const direct=arm.items.find(item=>item.kind==="msg");
            const summary=direct?endpoints(direct)+"\n"+direct.text:
              arm.items[0]?.kind==="group"?"含 "+arm.items[0].arms.length+" 个子分支":events[0]?.text||"未列动作";
            const limit=Math.floor((w-28)/15);
            const l=splitLabel(summary,limit);
            return {arm,ms,gname,text:l.length>6?l.slice(0,6).join("\n").slice(0,-1)+"…":summary,limit};
          });
          const guardH=Math.max(...details.map(r=>splitLabel("["+r.gname+"]",Math.floor((w-14)/14)).length))*20;
          const rectY=top+guardH+39,rectH=55+Math.max(...details.map(r=>splitLabel(r.text,r.limit).length))*21;
          const bottom=rectY+rectH+36;
          details.forEach(({arm,ms,gname,text,limit},i)=>{
            const cx=pos(i),c=abrupt?amber:parallel?teal:blue;
            const guard=el("g",{"data-sm-guard":arm.at},svg);
            path(svg,"M"+cx+" "+(cx===x&&!parallel?top+13:top)+"V"+(top+17),a);
            arrow(cx,top+guardH+23,cx,rectY);
            label(guard,cx,top+20+guardH/2,"["+gname+"]",14,c,true,Math.floor((w-14)/14));
            clickNode(guard,"定位时序条件 "+gname,()=>point(arm.at));
            const node=el("g",{"data-sm-arm":arm.at},svg);
            card(node,cx-w/2,rectY,w,rectH,14,c,abrupt?"#fffaef":parallel?"#f0faf8":"#f6f7ff").setAttribute("class","sm-shape");
            const why=ms.length===0?"分支说明":ms.length===1?"第 "+ms[0].num+" 步":"第 "+ms[0].num+"–"+ms.at(-1).num+" 步";
            label(node,cx,rectY+17,why+(ms.length>1 && arm.items.some(z=>z.kind==="msg")?"　·　动作示例":""),13,c,true);
            label(node,cx,rectY+rectH/2,text,15,ink,true,limit);
            label(node,cx,rectY+rectH-15,arm.items.some(z=>z.kind==="group")?"展开子分支  ›":"展开分支  ›",12.8,c,true);
            clickNode(node,"展开 "+gname,()=>enter(arm));
          });
          const last=rectY+rectH;
          if(bypass)label(svg,right,(top+bottom)/2,"[条件不成立]",14,muted,false,20);
          if(bypass)path(svg,"M"+right+" "+top+"V"+((top+bottom)/2-16),a);
          const skip=(top+bottom)/2+16;
          if(abrupt){
            arrow(left,last,left,bottom-10,amber);
            stop(left,bottom,true);label(svg,left+18,bottom,"中断当前流程",13,amber,true,20,"start");
            path(svg,"M"+right+" "+skip+"V"+bottom+"H"+x,a);
            y=bottom;
          }else if(loop){
            const xx=left-w/2-16;
            path(svg,"M"+left+" "+last+"v18H"+xx+"V"+(top-23)+"H"+(x-45),a);
            arrow(x-45,top-23,x-11,top-6);
            label(svg,xx+10,top-36,"重复判断",12,muted,false,12,"start");
            path(svg,"M"+right+" "+skip+"V"+bottom+"H"+x,a);
            y=bottom;
          }else if(n===1){
            y=last;
          }else{
            for(let i=0;i<n;i++){
              const cx=pos(i),start=i===arms.length?skip:last;
              if(parallel||Math.abs(cx-x)<1)arrow(cx,start,cx,bottom-(parallel?3:13));
              else{
                const end=x+Math.sign(cx-x)*18;
                // Only the innermost pair terminates on the merge node.
                path(svg,"M"+cx+" "+start+"V"+bottom+"H"+(end+Math.sign(cx-x)*14),a);
                if(Math.abs(cx-x)<=gap+.1)arrow(end+Math.sign(cx-x)*14,bottom,end,bottom);
                else arrow(cx,start,cx,bottom);
              }
            }
            junction(bottom);y=bottom+(parallel?3:13);
          }
        }
        for(let i=0;i<items.length;i++){
          const s=items[i];
          if(s.kind==="group"){group(s);continue}
          let j=i+1;
          if(s.kind==="msg")while(j<items.length&&items[j].kind==="msg")j++;
          if(j-i>=5&&!openRuns.has(s.at)&&views.length===1){
            action(s,items.slice(i,j));i=j-1;
          }else{
            for(;i<j;i++)action(items[i]);i--;
          }
        }
        arrow(x,y,x,y+27);y+=37;
        if(views.length===1||view.node.group?.type==="break")stop(x,y,views.length>1);
        else path(svg,"M"+x+" "+(y-10)+"l10 10 -10 10 -10 -10Z",a,1.6,"white");
        const exit={break:"中断当前流程",loop:"返回循环判断",par:"等待并行汇合"};
        label(svg,x+19,y,views.length===1?"结束":exit[view.node.group?.type]||"回到上层流程",13,muted,false,20,"start");
        svg.setAttribute("viewBox","0 0 "+W+" "+(y+32));
        foot.textContent="从时序生成。点分支展开，点动作或方括号条件回到原时序。";
        if(openRuns.size){
          const b=document.createElement("button");b.textContent="折叠连续步骤";b.onclick=()=>{openRuns.clear();view.sy=0;paint()};foot.append(b)
        }
        scroll.scrollTop=view.sy;scroll.scrollLeft=0;
      }
      paint();
    }


    // One projection per primary actor. No association is inferred between use cases.
    function atlas(container,list){
      container.replaceChildren();
      const groups=new Map();
      list.forEach(u=>{
        const d=diagramData(u);
        const main=d.main.length?d.main:[{name:u.main}];
        for(const role of main){
          const key=JSON.stringify([d.subject,role.name,d.humans.has(role.alias)]);
          if(!groups.has(key))groups.set(key,[]);
          groups.get(key).push(u);
        }
      });
      for(const [key,items] of groups){
        const [subject,who,person]=JSON.parse(key);
        for(let index=0;index<items.length;index+=4){
          const page=items.slice(index,index+4),h=page.length*93+48;
          const box=document.createElement("div");container.append(box);
          const svg=canvas(box,490,h,who+"参与的用例");
          const y=84+(page.length-1)*46.5;
          const frame=card(svg,174,3,311,h-7,5,"#9da8d4","#f6f8ff",1.25);
          if(!subject)frame.setAttribute("stroke-dasharray","6 5");
          label(svg,330,22,"«subject»   "+(subject||"时序未列系统主体"),14,blue,true);
          if(person){
            human(svg,67,y-3,blue,.88);label(svg,67,y+31,who,15,ink,true,8);
          }else{
            card(svg,5,y-32,123,64,5,"#74a99e","#edf8f4");
            label(svg,66,y-15,"«actor»",13,teal,true);label(svg,66,y+8,who,14,ink,true,8);
          }
          page.forEach((u,i)=>{
            const cy=84+i*93;
            path(svg,"M"+(person?82:128)+" "+y+"L195 "+cy,wire);
            const g=el("g",{"data-sm-uc":u.no},svg);
            el("ellipse",{cx:330,cy,rx:135,ry:40,stroke:"#6d79b8","stroke-width":1.4,fill:"#fff",class:"sm-shape"},g);
            label(g,330,cy-18,u.no,12.8,blue,true);
            label(g,330,cy+7,u.name,15,ink,true,14);
            clickNode(g,u.no+" "+u.name,()=>showUC(u));
            g.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();showMenu(e.clientX,e.clientY,u)};
          });
        }
      }
    }
    function renderUseCase(name){
      const box=document.getElementById("ucSvg");
      box.className="sm-atlas";
      atlas(box,ucs.filter(u=>!u.retired&&u.diagram===name));
    }



// Use individual occurrences and their enclosing fragment. Never build an
// execution order from numeric UC suffixes, result fields or missing targets.
function collectPaths(){
  const data=Object.create(null),active=ucs.filter(u=>!u.retired&&/^UC-\d{2,}$/.test(u.no));
  for(const row of active){
    if(active.filter(v=>v.no===row.no).length!==1)continue;
    const src=plain(row.rec,findField("时序图源码"));
    if(!src.trim())continue;
    const model=SeqView.parse(src),count=model.steps.filter(s=>s.kind==="msg").length;
    if(!count)continue;
    data[row.no]={code:row.no,n:row.no.slice(3),name:row.name,row,src,model,count,outs:[],ins:[],refs:[]};
  }
  for(const u of Object.values(data)){
    function record(text,i,at,context,field){
      for(const hit of text.matchAll(/\bUC-\d{2,}\b/g)){
        const code=hit[0],dest=data[code];
        if(code===u.code)continue;
        const before=text.slice(0,hit.index).split(/[；。！？,，\n]/).pop().trim();
        const after=text.slice(hit.index+code.length).split(/[；。！？,，\n]/)[0];
        const handoff=/(?:转入|转至|转到|转交|进入|接续|跳转|移交给|转)$/.test(before);
        // An explicit instruction to act under another UC is distinct from
        // "as documented in ..." or an earlier submission by that UC.
        const delegation=/按$/.test(before)&&/^《[^》]+》(?:悬停或自动急停|执行备降|选择备降点|立即评估|继续或启动紧急着陆)/.test(after);
        const direct=i!=null&&dest&&!u.model.unknown.length&&!dest.model.unknown.length&&
          (handoff||delegation)&&
          !/(?:未|不|禁止|无需|避免|无须|取消|停止|已经|来自|引用|是否)[^，。]*$/.test(before)&&
          !/^(?:之前|以后|之后|前|后|时|的|中|所)/.test(after.trim());
        const e={u,code,dest,i,at,context,field,text,delegation,offset:hit.index};
        if(direct){u.outs.push(e);dest.ins.push(e)}
        else u.refs.push(e);
      }
    }
    const frames=[];
    u.model.steps.forEach((s,i)=>{
      if(s.kind==="blockend"){frames.pop();return}
      if(s.kind==="else")frames.pop();
      if(s.kind==="block"||s.kind==="else")frames.push({i,label:s.guard||s.type||s.operator});
      record(s.text||s.guard||"",i,frames.at(-1)?.i,frames.map(f=>f.label).filter(Boolean).join(" / "),"时序图");
    });
    for(const field of ["正常结果","可选结果","后置条件"])record(plain(u.row.rec,findField(field))||"",null,null,"",field);
  }
  return data;
}
let disposeJourney=null,journeyMemo=null,journeyStart=null,refreshNeeded=false;
function enterJourney(start){
  journeyStart=start||null;sel.mode="activity";sel.uc=null;sel.diagram=null;
  renderChips();renderMain();if(refreshNeeded)reloadPaths();
}
function mountJourney(st){
  const data=collectPaths(),all=Object.values(data);
  if(!all.length){sel.mode="overview";renderChips();renderMain();if(typeof toast==="function")toast("没有可唯一定位且含时序消息的在用用例",true);return}
  st.innerHTML="<div id=\"journey\">\n<div class=\"j-bar\">\n<button id=\"toCatalog\">用例总览</button><b>跨用例活动图</b>\n<select aria-label=\"按分组选择起始用例\" id=\"origin\"></select><select aria-label=\"选择转入、转出或其他提及\" id=\"direction\"></select>\n<button id=\"history\">返回上层</button>\n<span class=\"grow\"></span><button class=\"inline\" id=\"about\">范围与依据</button></div>\n<section class=\"diagram\" id=\"diagram\">\n<div class=\"head\"><h1>备降与避让</h1><span class=\"subtitle\">航线飞行中的处置路径</span><div class=\"grow\"></div>\n<div class=\"legend\"><span><i></i>当前路径</span><span><i></i>其他分支</span></div><button id=\"prior\" aria-label=\"上一条\">‹</button><span id=\"page\"></span><button id=\"later\" aria-label=\"下一条\">›</button><button id=\"magnify\" class=\"quiet\">放大活动图</button>\n</div>\n<div id=\"mapwrap\"><svg id=\"map\" viewBox=\"0 0 1310 345\" role=\"group\" aria-label=\"备降与避让活动图\"></svg></div>\n<div id=\"explain\"><span class=\"lens\">当前情形</span><span id=\"insight\"></span><button id=\"source\" class=\"inline\">查看原文 ↗</button></div>\n</section>\n<section class=\"trace\" id=\"trace\">\n<div class=\"tracebar\">\n<div class=\"trail\" id=\"trail\"></div>\n</div>\n<div class=\"seqlabel\"><h2 id=\"seqtitle\"></h2><span id=\"count\"></span><span class=\"grow\"></span>\n<div class=\"actions\">\n<button id=\"continue\" class=\"primary\">播放用例</button>\n<button id=\"zoomseq\" class=\"jd-icon\" title=\"展开时序图\" aria-label=\"展开时序图\"><svg viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M8 3H3v5M12 3h5v5M8 17H3v-5M12 17h5v-5\"/></svg></button>\n<button id=\"jdMore\" class=\"jd-icon\" title=\"更多操作\" aria-label=\"更多操作\" aria-expanded=\"false\" aria-controls=\"jdPanel\"><svg viewBox=\"0 0 20 20\" fill=\"currentColor\"><circle cx=\"3\" cy=\"10\" r=\"1.85\"/><circle cx=\"10\" cy=\"10\" r=\"1.85\"/><circle cx=\"17\" cy=\"10\" r=\"1.85\"/></svg></button>\n<div id=\"jdPanel\" hidden>\n<button id=\"detail\">用例详情</button>\n<button id=\"jdFollow\">从此用例继续展开</button>\n<div class=\"jd-sep\"></div>\n<button id=\"reset\">定位当前分支</button>\n<button id=\"first\">回到时序开头</button>\n<select id=\"seek\" aria-label=\"跳到消息或条件\"></select>\n<button id=\"fromHere\" hidden>从本步连播</button>\n</div></div></div>\n<div id=\"spots\"></div><div id=\"sequence\" tabindex=\"0\" aria-label=\"用例完整时序图，可上下滚动，点击消息播放单步动画\"><div id=\"sheet\"><div id=\"frozen\"></div><div id=\"bodyseq\"></div></div></div>\n</section>\n<footer>点击用例展开时序，点击条件核对跳转原文。点击时序箭头可播放该步动画。<span>条件摘编，不表示处置优先级</span></footer>\n\n<dialog id=\"info\"><div class=\"dialogtitle\"><b id=\"infotitle\"></b><button data-close=\"info\" aria-label=\"关闭\">×</button></div><div id=\"infobody\"></div></dialog>\n<dialog id=\"player\"><div class=\"dialogtitle\"><b id=\"ptitle\"></b><button data-close=\"player\" aria-label=\"关闭动画\">×</button></div><div id=\"mount\"></div></dialog>\n</div>";
  const host=st.querySelector("#journey"),$=s=>host.querySelector(s), NS="http://www.w3.org/2000/svg";
  const uc=n=>data["UC-"+n];
  const identity=(...names)=>{const found=all.filter(u=>names.includes(u.name));if(found.length!==1||found[0].model.unknown.length)throw Error("场景已变化");return found[0].n};
  let p,paths,preset=false;
  function pin(n,kind,match,caption){
  const u=uc(n), hits=[];
  u.model.steps.forEach((s,i)=>{
    if(s.kind===kind && (kind==="msg"?s.code===match:kind==="note"?s.text.includes(match):s.guard===match))hits.push(i);
  });
  if(hits.length!==1)throw Error(u.code+" 定位条件不唯一 "+match);
  return {n,i:hits[0],s:u.model.steps[hits[0]],caption};
}
try {
  const mission=identity("执行一次飞行任务"),divert=identity("执行备降飞行"),avoid=identity("执行避让"),lost=identity("链路降级处置"),land=identity("执行迫降飞行","执行紧急着陆");
  p={
  mission:pin(mission,"block","操控员决定备降、出现需要备降的故障或告警升级","进入备降处置"),
  submit:pin(mission,"note","已提交的指点备降指令由 UC-"+divert,"已提交指点备降指令"),
  accept:pin(divert,"else","其他用例已提交指点备降指令","接续已提交的指令"),
  before:pin(divert,"block","计划切换前遇障","切换前遇障"),
  beforeRef:pin(divert,"note","若暂停的是原航线","切换前转入避让"),
  change:pin(divert,"msg","ACT-"+divert+"-17","切换至备降计划"),
  after:pin(divert,"block","备降途中遇障","备降途中遇障"),
  afterRef:pin(divert,"note","悬停或自动急停，保留备降点","切换后转入避让"),
  avoid:pin(avoid,"note","先核实正在执行原航线还是备降","核实生效计划"),
  resume:pin(avoid,"block","任务仍在暂停，按人工恢复流程处理","核实人工恢复条件"),
  command:pin(avoid,"msg","IF-"+avoid+"-06","发出继续指令"),
  feedback:pin(avoid,"msg","IF-"+avoid+"-07","核实恢复状态"),
  old:pin(avoid,"block","暂停的是原航线任务","原航线实际恢复"),
  new:pin(avoid,"else","暂停的是备降任务","备降实际恢复"),
  oldRef:pin(avoid,"note","继续飞往原定着陆点","恢复后继续原航线"),
  newRef:pin(avoid,"note","接续 UC-"+divert,"恢复后继续备降"),
  route:pin(mission,"note","恢复原航线后才接续原航路点","接续原航路点"),
  divert:pin(divert,"block","备降航段","接续备降航段"),
  wait:pin(avoid,"block","操控员尚未确认可以通行、未选择继续或当前无法发令","尚未满足人工恢复条件"),
  hold:pin(avoid,"note","不报告已恢复","暂停未恢复"),
  lost:pin(avoid,"block","主备操控链路均中断","主备链路中断"),
  lostRef:pin(avoid,"note","不能统一按 15 秒恢复","失联转链路降级处置"),
  link:pin(lost,"block","主备链均不可用","主备链均不可用"),
  urgent:pin(avoid,"block","避让或悬停期间满足紧急着陆条件","满足紧急着陆条件"),
  urgentRef:pin(avoid,"note","不等待冲突解除或先恢复飞行","直接转紧急着陆"),
  land:uc(land).name==="执行迫降飞行"
    ?pin(land,"block","满足紧急着陆条件且尚未进入紧急着陆导引","核对紧急着陆条件")
    :pin(land,"block","尚未在告警处置中停止原飞行计划","核对原计划是否已停止"),
  guide:pin(land,"msg","ACT-"+land+"-25","迫降导引请求")
};
paths=[
  {tag:"原航线已恢复",id:mission,title:"接续原航线",from:p.old,ref:p.oldRef,to:p.route,txt:"遇障时备降计划尚未生效。确认原航线已恢复后，继续飞往原定着陆点，并跟踪备降请求的处理结果。"},
  {tag:"备降已恢复",id:divert,title:"接续备降航段",from:p.new,ref:p.newRef,to:p.divert,txt:"遇障时备降计划已经生效。确认备降任务实际恢复后，继续飞往原备降点，无须重新选点。"},
  {tag:"仍在暂停，尚未恢复",id:avoid,title:"暂不接续任务",from:p.wait,ref:p.hold,to:p.hold,txt:"以人工恢复为例，操控员尚未确认可通行、未选择继续或无法发令时，不报告任务已恢复。"},
  {tag:"主备操控链路均中断",id:lost,title:"链路降级处置",from:p.lost,ref:p.lostRef,to:p.link,txt:"链路中断后要区分人工悬停和避障急停。通信恢复不等于任务已恢复，人工悬停的恢复条件仍待核。"},
  {tag:"满足紧急着陆条件",id:land,title:uc(land).name,from:p.urgent,ref:p.urgentRef,to:p.land,txt:"避让或悬停期间已满足紧急着陆条件，直接转入紧急着陆，不等待冲突解除，也不先恢复原任务。"}
];

  for(const [mark,n]of [[p.submit,divert],[p.beforeRef,avoid],[p.afterRef,avoid],[p.newRef,divert],[p.lostRef,lost],[p.urgentRef,land]]){
    if(!mark.s.text.includes("UC-"+n))throw Error("路径原文已变更");
  }
  pin(lost,"else","正在备降且任务暂停");pin(lost,"else","尚未备降");
  pin(divert,"block","备降仍在暂停，尚未恢复");
  preset=true;
 }catch{p=null;paths=null}

  let plan=1,out=1,stage=1,focus=p?.after;
  const origin=$("#origin"),direction=$("#direction");
  for(const d of diagrams){
    const group=document.createElement("optgroup");group.label=d;
    for(const u of all.filter(u=>u.row.diagram===d))group.append(new Option(u.code+"　"+u.name,u.code));
    if(group.childElementCount)origin.append(group);
  }
  // The selector and its history always use a real record. A verified
  // multi-hop path is a view within its starting UC.
  const canTrace=code=>preset&&code===uc(p.mission.n).code;
  function choices(root){
    const options=[["outs","转出"],["ins","转入"],["refs","其他提及"]].map(([v,k])=>new Option(k+" "+root[v].length,v));
    if(canTrace(root.code))options.unshift(new Option("接续路径","route"));
    direction.replaceChildren(...options);
    direction.value=mode;
  }
  const stamp=JSON.stringify(all.map(u=>[u.row.id,u.name,u.code,u.src,u.refs.map(e=>e.text)]));
  const memo=!journeyStart&&journeyMemo?.stamp===stamp?journeyMemo:null;
  if(memo){plan=memo.plan;out=memo.out}
  let current=journeyStart&&data[journeyStart]?journeyStart:memo?.current||origin.value;
  journeyStart=null;
  let mode=memo?.mode||(canTrace(current)?"route":""),idx=memo?.idx||0,history=memo?.history||[],marksNow=[];
  function save(){return {current,mode,idx,stage,plan,out,point:focus?.i,selected}}
  function follow(code,dir="",at=0){
    history.push(save());
    history=history.slice(-24);
    current=code;mode=dir||(canTrace(current)?"route":"");idx=at;
    if(mode==="route")go(0);else explore();
  }
  function first(u){
    const i=u.model.steps.findIndex(s=>s.kind==="msg");
    return {n:u.n,i,s:u.model.steps[i],caption:"首条消息"};
  }
  function anchor(u,i,caption){
    return {n:u.n,i,s:u.model.steps[i],caption};
  }
  const cut=(s,n)=>s.length>n?s.slice(0,n-1)+"…":s;
  function controls(){
    origin.value=current;
    const composed=mode==="route";
    choices(data[current]);
    $("#prior").hidden=$("#later").hidden=$("#page").hidden=composed;
    $("#history").hidden=!history.length;
    $("#map").setAttribute("aria-label",composed?current+" 接续路径":"用例接续与引用");
    if(composed){$("h1").textContent=current+"　"+data[current].name;$(".subtitle").textContent="备降与避让";$(".legend").hidden=false;$(".lens").textContent="当前情形"}
  }
  function explore(side){
    if($("#diagram").classList.contains("zoom"))toggle("diagram",false);
    controls();
    const root=data[current];
    if(!mode)mode=root.outs.length?"outs":root.ins.length?"ins":"refs";
    const inbound=mode==="ins",clues=mode==="refs",rows=root[mode],count=rows.length;
    direction.value=mode;
    idx=Math.max(0,Math.min(idx,count-1));
    const start=idx-idx%4,e=rows[idx],src=e?.u||root,target=clues?null:e?.dest;
    stage=(side??inbound)&&target?1:0;
    focus=stage?first(target):e?.i!=null?anchor(src,e.i,"接续原文"):first(src);
    marksNow=[first(src)];
    if(e?.at!=null&&e.at!==e.i)marksNow.push(anchor(src,e.at,"所在条件"));
    if(e?.i!=null)marksNow.push(focus.n===src.n?focus:anchor(src,e.i,clues?"提及原文":"接续原文"));
    if(stage)marksNow=[focus];
    $("h1").textContent=clues?"相关提及":"用例接续";
    $(".subtitle").textContent=clues?"仅供查阅，不作为控制流":"按当前时序原文展开一层";
    $(".legend").hidden=clues||!count;
    $(".lens").textContent=clues?"原文线索":"接续依据";
    $("#page").textContent=count?(idx+1)+" / "+count:"";
    $("#prior").disabled=!idx;$("#later").disabled=idx>=count-1;
    $("#prior").hidden=$("#later").hidden=$("#page").hidden=count<2;
    $("#insight").textContent=e?[(e.context||e.field),cut(e.text,112),!e.dest?"目标未载入或无法唯一定位":""].filter(Boolean).join("　·　"):
      "本组没有可显示的记录。可切换转入、转出或其他提及，查看不同来源。";
    $("#source").disabled=!e;
    $("#source").onclick=()=>{if(e)showInfo("原文依据",[{n:e.u.n,caption:e.field,s:{text:e.text}}],e.context,clues?"此处仅作引用，无自动接续。":(e.delegation?"原文要求按该用例执行指定动作。":"原文含明确的接续用语。")+"目标从首条消息打开，未推断该用例的执行入口。")};
    map.replaceChildren();markers();
    const height=96+83*Math.max(1,Math.min(4,count));
    map.setAttribute("viewBox","0 "+(172-Math.min(345,height)/2)+" 1310 "+Math.min(345,height));
    const base=inbound?1075:225;
    const subset=rows.slice(start,start+4);
    // Symmetric rows. Non-central branches leave from the top/bottom
    // vertex, with at least 26.5 units of straight line before the elbow.
    const ys=subset.map((v,j)=>172+(j-(subset.length-1)/2)*83);
    const here=inbound?1:0;
    if(subset.length===1&&!clues){
      path(map,"M365 172H935",true);
    }else if(subset.length&&!clues){
      const d=inbound?871:429;
      path(map,inbound?"M890 172H935":"M365 172H410",true);
      for(const j of ys.map((_,j)=>j).sort((a,b)=>Number(a===idx-start)-Number(b===idx-start))){
        const y=ys[j],join=y===172?172:y<172?157:187;
        const curve=inbound?"M365 "+y+(y===172?"H852":"H871V"+join):"M"+(y===172?448:d)+" "+join+(y===172?"":"V"+y)+"H935";
        path(map,curve,j===idx-start);
      }
      diamond(d,172);
    }
    node(base,172,280,root.n,cut(root.name,14),target?here:0,true,"root",()=>explore(here));
    if(!count)text(map,inbound?435:870,172,"没有可定位的"+(clues?"提及":"接续"),17,colors.wire);
    for(const [j,r] of subset.entries()){
      const y=ys[j],on=j+start===idx,v=inbound?r.u:r.dest;
      const jump=next=>{idx=j+start;explore(next)};
      if(clues){
        const g=hot(r.text,"ref"+j,()=>jump(0));
        rect(g,418,y-32,844,64,10,on?"#edf0ff":"#fff",on?colors.blue:"#c7d2e4",1.25,"outline");
        text(g,840,y-12,r.field+"　·　"+r.code+"　"+(v?.name||"未载入或不可用"),15,colors.blue,650);
        text(g,840,y+12,cut(r.text,48),14);
      }else{
        const desc=r.context.split(" / ").pop()||r.text;
        guard(inbound?608:690,y,405,cut(desc,26),on,"cond"+j,()=>jump(0));
        map.lastChild.querySelector("title").textContent=[r.context,r.text].join("\n");
        node(inbound?225:1075,y,280,v.n,cut(v.name,14),1-here,on,"next"+j,()=>jump(1-here));
      }
    }
    const trail=$("#trail");trail.replaceChildren();
    [src,target].filter(Boolean).forEach((v,i)=>{
      if(i)trail.append("→");
      const b=document.createElement("button");b.textContent=v.code+" "+v.name;b.setAttribute("aria-pressed",String(i===stage));b.onclick=()=>explore(i);trail.append(b);
    });
    $("#seqtitle").textContent=uc(focus.n).code+"  "+uc(focus.n).name+" · 时序图";
    $("#count").textContent=uc(focus.n).count+" 条消息";
    showSequence();
  }
  const map=$("#map"),paper=$("#bodyseq"),scroller=$("#sequence");
const colors={ink:"#203457",blue:"#42469a",wire:"#9aaac4",teal:"#00796e"};
function el(tag,attrs,g=map){
  const e=document.createElementNS(NS,tag);
  for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);
  g.append(e);return e;
}
function text(g,x,y,s,size,fill=colors.ink,weight=500,cls=""){
  const t=el("text",{x,y,"text-anchor":"middle","dominant-baseline":"central","font-size":size,fill,"font-weight":weight,class:cls},g);
  t.textContent=s;return t;
}
function path(g,d,active,tip=true){
  const c=active?colors.blue:colors.wire;
  return el("path",{d,fill:"none",stroke:c,"stroke-linecap":"round","stroke-linejoin":"round","stroke-width":active?2.45:1.65,"marker-end":tip?"url(#"+(active?"lit":"off")+")":"none"},g);
}
function hot(label,key,fn){
  const g=el("g",{class:"hot",tabindex:0,role:"button","aria-label":label,"data-key":key});
  el("title",{},g).textContent=label;
  g.onclick=fn;g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn();map.querySelector('[data-key="'+key+'"]')?.focus({preventScroll:true})}};
  return g;
}
function rect(g,x,y,w,h,rx,fill,stroke="none",sw=1.4,cls=""){
  return el("rect",{x,y,width:w,height:h,rx,fill,stroke,"stroke-width":sw,class:cls},g);
}
function diamond(x,y,active=true){
  el("path",{"data-junction":x+","+y,d:"M"+x+" "+(y-15)+"l19 15 -19 15 -19 -15Z",fill:"#f0f1ff",stroke:active?colors.blue:colors.wire,"stroke-width":1.9});
}
function node(x,y,w,n,title,idx,isOn,key,action){
  const active=isOn&&stage===idx,ink=active?"white":colors.ink;
  const g=hot("打开 UC-"+n+" "+title+" 时序图",key,action);
  g.setAttribute("aria-pressed",String(active));g.dataset.code=n;
  if(active)rect(g,x-w/2-4,y-38,w+8,76,19,"#d2d6f6");
  rect(g,x-w/2,y-34,w,68,15,active?colors.blue:isOn?"#eff1ff":"#fff",isOn?colors.blue:"#a8b7cb",isOn?1.9:1.45,"outline");
  const tx=text(g,x,y-13,"UC-"+n+(key==="exit2"?" · 保持当前状态":""),13.5,active?"#e6e9ff":isOn?colors.blue:"#536789",700);
  tx.setAttribute("letter-spacing",".45");
  text(g,x,y+11,title,17,ink,660);
  el("path",{d:"M"+(x+w/2-25)+" "+(y-20)+"h10v10m0-10 -10 10",fill:"none",stroke:active?"white":isOn?colors.blue:"#8697b2","stroke-width":1.4,"stroke-linecap":"round"},g);
}
function guard(x,y,w,label,lit,key,fn){
  const g=hot("定位条件 "+label,key,fn);
  rect(g,x-w/2,y-14,w,28,6,lit?"#e9edff":"white",lit?"#c2c9ef":"none",1,"outline");
  text(g,x,y,"["+label+"]",14,lit?"#343985":"#465f80",lit?660:550,"edgeText");
}
function choosePlan(i){
  plan=i;out=i;go(1);
}
function chooseExit(i,edge){
  out=i;if(i<2)plan=i;go(edge?2:3,edge?paths[i].from:paths[i].to);
}
function markers(){
  const defs=el("defs",{});
  for(const [id,c]of [["lit",colors.blue],["off",colors.wire]]){
    const m=el("marker",{id,markerWidth:9,markerHeight:9,refX:9,refY:4.5,orient:"auto",markerUnits:"userSpaceOnUse"},defs);
    el("path",{d:"M0 0L9 4.5 0 9Z",fill:c},m);
  }
}
function renderMap(){
  map.setAttribute("viewBox","0 0 1310 345");map.replaceChildren();markers();
  el("circle",{cx:29,cy:78,r:8.5,fill:colors.blue});
  path(map,"M38 78H61",true);
  path(map,"M253 78H455",true);
  path(map,"M649 78H692",true);
  diamond(711,78);diamond(970,78);
  for(let i=0;i<2;i++){
    const y=i?122:34;
    path(map,"M711 "+(i?93:63)+"V"+y+"H970V"+(i?93:63),plan===i);
    guard(841,y,146,i?"备降途中遇障":"计划切换前遇障",plan===i,"plan"+i,()=>choosePlan(i));
  }
  path(map,"M989 78H1046",true);
  path(map,"M1154 112V152H655V173",true);
  text(map,509,150,"避让或悬停期间，按实际状态接续",14,"#506988",550);
  const xs=[135,395,655,915,1175],runs=["M636 188H135V261","M636 188H395V261","M655 203V261","M674 188H915V261","M674 188H1175V261"];
  const order=[0,1,2,3,4].filter(i=>i!==out).concat(out);
  for(const i of order)path(map,runs[i],i===out);
  diamond(655,188);
  guard(354,78,162,"已提交指点备降指令",true,"submitted",()=>go(0,p.submit));
  node(157,78,192,p.mission.n,uc(p.mission.n).name,0,true,"mission",()=>go(0));
  node(552,78,194,p.divert.n,uc(p.divert.n).name,1,true,"diversion",()=>go(1));
  node(1154,78,216,p.avoid.n,uc(p.avoid.n).name,2,true,"avoid",()=>go(2));
  paths.forEach((r,i)=>{
    guard(xs[i],235,193,r.tag,out===i,"guard"+i,()=>chooseExit(i,true));
    node(xs[i],295,214,r.id,r.title,3,out===i,"exit"+i,()=>chooseExit(i,false));
  });
}
function route(){
  return [p.mission,plan?p.after:p.before,p.avoid,paths[out].to];
}
function trail(){
  const list=$("#trail");list.replaceChildren();
  const names=["航线飞行",plan?"备降途中遇障":"切换前遇障","执行避让",paths[out].title];
  route().forEach((t,i)=>{
    if(i){const arrow=document.createElement("span");arrow.textContent=(i===3&&out===2?"·":"→");list.append(arrow)}
    const b=document.createElement("button"),code=document.createElement("b");
    code.textContent=i===3&&out===2?"本用例":"UC-"+t.n;b.append(code,names[i]);b.onclick=()=>go(i);
    b.setAttribute("aria-pressed",String(i===stage));b.dataset.pos=i;list.append(b);
  });
  $("#insight").textContent=paths[out].txt;
  $("#seqtitle").textContent="UC-"+focus.n+"  "+uc(focus.n).name+" · 时序图";
  $("#count").textContent=uc(focus.n).count+" 条消息";
}

let token=0,selected=null;
function focusIndex(i){
  const item=uc(focus.n).model.steps[i];
  const elmt=paper.querySelector(item.kind==="msg"?'[data-msg="'+item.num+'"]':'[data-uc-point="'+i+'"]');
  if(!elmt)return;
  selected=i;updatePlay();
  paper.querySelector(".chosen")?.classList.remove("chosen");
  paper.querySelector(".halo")?.remove();
  elmt.classList.add("chosen");
  if(item.kind!=="msg"){
    const b=elmt.getBBox(),h=rect(elmt.ownerSVGElement,b.x-5,b.y-3,b.width+10,b.height+6,4,"#e5eaff","#98a2e2",1,"halo");
    h.setAttribute("pointer-events","none");elmt.before(h);
  }
  const a=elmt.getBoundingClientRect(),bounds=scroller.getBoundingClientRect(),frozen=$("#frozen svg").getBoundingClientRect().height;
  const pad=22;
  scroller.scrollTop+=a.top-bounds.top-frozen-pad;
  scroller.scrollLeft+=a.width>bounds.width-30?a.left-bounds.left-16:a.left+a.width/2-bounds.left-bounds.width/2;
  $("#seek").value=String(i);
  host.querySelectorAll("#spots button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.step===String(i))));
}
function freezeHeads(svg){
  // Keep long participant names inside their lanes on both the diagram and sticky copy.
  for(const label of svg.querySelectorAll('rect[y="40"] + text[y="65"]')){
    const width=label.previousElementSibling.width.baseVal.value-8;
    if(label.getComputedTextLength()<=width)continue;
    const name=label.textContent;
    const parts=name.match(/^(.+?)[（(]/);
    const mid=parts?parts[1].length:Math.ceil(name.length/2);
    label.replaceChildren();
    label.setAttribute("font-size",13);
    for(const [i,line] of [name.slice(0,mid),name.slice(mid)].entries()){
      const span=el("tspan",{x:label.getAttribute("x"),y:56+i*15},label);
      span.textContent=line;
      if(span.getComputedTextLength()>width){
        span.setAttribute("textLength",width);
        span.setAttribute("lengthAdjust","spacingAndGlyphs");
      }
    }
  }
  const w=svg.viewBox.baseVal.width,head=$("#frozen");head.replaceChildren();
  const cap=el("svg",{viewBox:"0 0 "+w+" 86",width:"100%","aria-hidden":"true"},head);
  for(const e of svg.children){
    if(!["text","rect","line"].includes(e.localName))continue;
    const y=Number(e.getAttribute(e.localName==="line"?"y1":"y"));
    if(y>78||e.hasAttribute("data-msg"))continue;
    const c=e.cloneNode(true);
    if(e.localName==="rect"&&Number(e.getAttribute("height"))>86)c.setAttribute("height",76);
    if(e.localName==="line")c.setAttribute("y2",86);
    cap.append(c);
  }
}
function showSequence(){
  const u=uc(focus.n),id=++token;
  if(paper.dataset.uc!==u.code){
    paper.dataset.uc=u.code;
    SeqView.render(paper,u.src,index=>play(u,index));
    const svg=paper.querySelector("svg");freezeHeads(svg);
    if(svg.querySelectorAll("[data-msg]").length!==u.count)throw Error("消息未对齐");
    const picker=$("#seek");picker.replaceChildren(new Option("定位步骤…",""));
    u.model.steps.forEach((s,i)=>{
      let name=s.kind==="msg"?"第 "+s.num+" 步　"+s.text+"  "+(s.code||""):s.guard?"["+s.guard+"]":s.kind==="note"?"说明 · "+s.text:"";
      if(name)picker.add(new Option(name,i));
    });
    paper.querySelectorAll("[data-uc-point]").forEach(t=>{
      const i=+t.dataset.ucPoint;
      t.onclick=()=>{focusIndex(i);showInfo("时序原文",[{n:focus.n,s:u.model.steps[i],caption:u.name}])};
    });
  }
  const spots=$("#spots");
  let marks=marksNow;
  if(mode==="route"){
  const keys=[[p.mission,p.submit],[p.accept,plan?p.after:p.before,p.change],[p.avoid,...(out<=2?[p.resume]:[]),...(out<2?[p.feedback]:[]),paths[out].from],[paths[out].to]];
  if(stage===3&&out===3)keys[3].push(pin(p.link.n,"else",plan?"正在备降且任务暂停":"尚未备降",plan?"备降暂停时的处置":"尚未备降时的处置"));
  if(stage===3&&out===4)keys[3].push(p.guide);
  if(stage===3&&out===1)keys[3].push(pin(p.divert.n,"block","备降仍在暂停，尚未恢复","未恢复时的限制"));
  if(stage===3&&out===2)keys[3].unshift(p.wait);
  if(stage===1&&!plan)keys[1].pop();
  marks=Array.from(new Set(keys[stage])).sort((a,b)=>a.i-b.i);
  }
  selected=null;updatePlay();
  spots.replaceChildren();
  for(const a of marks){
    const b=document.createElement("button");b.textContent=a.caption;b.dataset.step=a.i;
    b.onclick=()=>focusIndex(a.i);spots.append(b);
  }
  $("#reset").onclick=()=>focusIndex(focus.i);
  $("#first").onclick=()=>{
    ++token;scroller.scrollTop=0;scroller.scrollLeft=0;selected=null;updatePlay();
    $("#seek").value="";paper.querySelector(".chosen")?.classList.remove("chosen");paper.querySelector(".halo")?.remove();
    spots.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed","false"));
  };
  requestAnimationFrame(()=>{if(id===token&&host.isConnected)focusIndex(focus.i)});
}
function toggle(id,force){
  const section=$("#"+id),b=$(id==="diagram"?"#magnify":"#zoomseq");
  const full=force===undefined?!section.classList.contains("zoom"):force;
  section.classList.toggle("zoom",full);
  const title=full?"返回双图":id==="diagram"?"放大活动图":"展开时序图";
  if(id==="diagram")b.textContent=title;
  else{
    b.title=title;b.setAttribute("aria-label",title);
    b.querySelector("path").setAttribute("d",full?"M3 8h5V3M12 3v5h5M3 12h5v5M12 17v-5h5":"M8 3H3v5M12 3h5v5M8 17H3v-5M12 17h5v-5");
  }
  b.setAttribute("aria-pressed",String(full));
  if(id==="trace"&&selected!=null)focusIndex(selected);
}
let idle=true;
function go(i,pin){
  if(i<0||i>=4)return;
  if($("#diagram").classList.contains("zoom"))toggle("diagram",false);
  controls();
  $("#source").disabled=false;
  $("#source").onclick=()=>showInfo("这条路径的依据",[p.submit,plan?p.afterRef:p.beforeRef,paths[out].ref,paths[out].to],
    "摘自当前用例的时序说明、消息或条件。",out===0?"接续原航线按原任务和恢复状态定位，原文未指定唯一的接续消息。":"接续位置用于查阅，未新增跳转关系。");
  stage=i;focus=pin||route()[i];renderMap();trail();showSequence();
  if(!$("#trace").classList.contains("zoom")){
    const top=$("#trace").getBoundingClientRect().top;
    if(idle===false && top>innerHeight-357)st.scrollTop+=Math.min(top-20,top+375-innerHeight);
  }
}
function showInfo(title,pins,intro="",extra=""){
  $("#infotitle").textContent=title;
  const box=$("#infobody");box.replaceChildren();
  function add(tag,txt){const node=document.createElement(tag);node.textContent=txt;box.append(node)}
  if(intro)add("p",intro);
  for(const mark of pins){
    add("strong","UC-"+mark.n+"　"+mark.caption);
    add("blockquote",mark.s.text||mark.s.guard);
  }
  if(extra)add("p",extra);
  $("#info").showModal();
}


function updatePlay(){
 const u=uc(focus.n),bp=playBreak[u.row.id];
 $("#continue").textContent=bp?.source===u.src?"断点续播":"播放用例";
 $("#fromHere").hidden=u.model.steps[selected]?.kind!=="msg";
 $("#jdFollow").hidden=u.code===current;
}
function play(u,index,continuous=false){
 const key=u.row.id,stored=playBreak[key],from=Number.isInteger(index),single=from&&!continuous;
 const bp=!from&&stored?.source===u.src?stored:null;
 $("#ptitle").textContent=u.code+"　"+u.name+" · 时序动画";
 $("#player").showModal();
 let cursor;
 UcPlay.mount($("#mount"),u.src,{single,resumeAt:from?index:bp?.step,position:bp?.position,speed:bp?.speed,
   onEnd(step,speed,position){cursor=step;playBreak[key]={step,speed,source:u.src,position}},
   onClose(){
     $("#player").close();$("#mount").replaceChildren();
     const i=u.model.steps.findIndex(s=>s.kind==="msg"&&s.num===cursor+1);
     if(i>=0)focusIndex(i);updatePlay();
     if(refreshNeeded)reloadPaths();
   }});
}
$("#continue").onclick=()=>play(uc(focus.n));
$("#fromHere").onclick=()=>{const u=uc(focus.n),s=u.model.steps[selected];if(s?.kind==="msg")play(u,s.num-1,true)};
$("#jdFollow").onclick=()=>follow(uc(focus.n).code);
const menu=$("#jdPanel"),more=$("#jdMore");
function setMenu(open){
  menu.hidden=!open;more.setAttribute("aria-expanded",String(open));
  if(open){
    const pos=more.getBoundingClientRect();
    menu.classList.toggle("jd-above",pos.bottom+menu.offsetHeight+12>innerHeight&&pos.top>menu.offsetHeight+12);
  }
}
more.onclick=()=>setMenu(menu.hidden);
function dismiss(e){if(!menu.contains(e.target)&&!more.contains(e.target))setMenu(false)}
document.addEventListener("pointerdown",dismiss,true);
menu.addEventListener("click",e=>{if(e.target.closest("button"))setMenu(false)},true);
menu.onchange=()=>setMenu(false);
host.addEventListener("focusin",dismiss);

$("#player").oncancel=e=>{e.preventDefault();UcPlay.finish()};
$("#player [data-close]").onclick=()=>UcPlay.finish();
$("#info [data-close]").onclick=()=>$("#info").close();
$("#info").onclose=()=>{if(refreshNeeded)reloadPaths()};
$("#about").onclick=()=>showInfo("路径如何生成",[],
 "按当前记录的时序原文查找明确的转入、转到、接续和部分指明具体动作的处置要求。同一目标在不同条件下分别保留。选择条件核对来源，选择目标查看完整时序。目标默认从首条消息打开。",
 "仅提及、结果字段里的引用、目标缺失或无法唯一识别时，归入其他提及。同一用例有可以核对的连续路径时，可在该用例下查看。接续点只用于定位，不表示已执行或专业裁决。");
$("#magnify").onclick=()=>toggle("diagram");$("#zoomseq").onclick=()=>toggle("trace");
$("#seek").onchange=e=>{if(e.target.value!=="")focusIndex(+e.target.value)};
$("#detail").onclick=()=>showUC(uc(focus.n).row);
$("#toCatalog").onclick=()=>{sel.mode="overview";renderChips();renderList(document.getElementById("ucSearch").value);renderMain()};
origin.onchange=()=>follow(origin.value);
direction.onchange=()=>{mode=direction.value;idx=0;if(mode==="route")go(0);else explore()};
$("#prior").onclick=()=>{idx--;explore(0)};
$("#later").onclick=()=>{idx++;explore(0)};
function restore(saved){
 if(saved){current=saved.current;mode=saved.mode;idx=saved.idx;plan=saved.plan;out=saved.out}
 if(mode==="route"){
   const at=saved?.stage??0,base=route()[at],u=uc(base.n);
   go(at,saved?.point!=null?anchor(u,saved.point,"上次位置"):base);
 }else explore(saved?.stage);
 if(saved?.selected!=null)requestAnimationFrame(()=>{if(host.isConnected)focusIndex(saved.selected)});
}
$("#history").onclick=()=>restore(history.pop());
function escape(e){
 if(e.key!=="Escape"||$("dialog[open]"))return;
 if(!menu.hidden){setMenu(false);more.focus();return}
 const z=$(".zoom");if(z)toggle(z.id,false);
}
document.addEventListener("keydown",escape);
disposeJourney=()=>{
  ++token;document.removeEventListener("keydown",escape);document.removeEventListener("pointerdown",dismiss,true);
  if($("#player").open)UcPlay.finish();
  journeyMemo={...save(),stamp,history};
  disposeJourney=null;
};
restore(memo);idle=false;


}

    renderChips();
    renderList("");
    renderMain();
    registerDataChange();
    if (typeof strip === "function") strip("v" + VER);
  };
})();
