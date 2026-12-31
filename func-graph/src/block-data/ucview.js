/* ---------- A04 场景用例：总览 / UC 图 / UC 详情（说明书+行为+接口+时序图） ---------- */
// Scene configuration and execution paths are read-only projections.
// A path occurrence is addressed by its owning record and stepId.
window.UCPaths=(()=>{
 const list=v=>Array.isArray(v)?v:v==null?[]:[v];
 const raw=v=>list(v).map(x=>typeof x==='string'?x:x?.text??x?.name??'').join('');
 const ids=v=>[...new Set(list(v).flatMap(x=>x?.record_ids||x?.recordIds||[x?.recordId||x?.id]).filter(Boolean))];
 const parse=s=>{const v=JSON.parse(s);if(v?.version!==1)throw Error('未知格式版本');return v};
 const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
 const shape={A02:['场景编号','场景名称','04_场景用例-运行场景'],A04:['场景用例编号','时序图源码','运行场景'],A08:['代号','任务阶段'],A12:['路径编号','执行路径定义','涉及用例','运行场景','飞行阶段']};
 const kind=fields=>Object.keys(shape).find(k=>shape[k].every(n=>fields.some(f=>f.name===n)));
 function grid(t){
  const byName=new Map(t.fields.map(f=>[f.name,f])),read=(r,n)=>r?.fields[byName.get(n)?.id];
  return {t,rows:t.records,lookup:new Map(t.records.map(r=>[r.recordId,r])),text:(r,n)=>raw(read(r,n)),ids:(r,n)=>ids(read(r,n)),target:n=>byName.get(n)?.property?.tableId||byName.get(n)?.property?.table_id};
 }
 function unique(items,key){
  const m=new Map();
  for(const x of items){const id=key(x);m.set(id,m.has(id)?null:x)}
  return m;
 }
 async function indexSource(source){
  const model=SeqView.parse(source),stack=[],occ=new Map(),points=new Map(),positions=[];
  for(const [i,s] of model.steps.entries()){
   if(s.kind==='block')stack.push(s.sourceText);
   if(s.kind==='else')stack[stack.length-1]=s.sourceText;
   if(s.kind==='blockend'){stack.pop();continue}
   const n=(occ.get(s.sourceText)||0)+1;occ.set(s.sourceText,n);
   positions.push({i,s,n,context:stack.slice()});
  }
  await Promise.all([...occ.keys()].map(async line=>occ.set(line,await digest(line))));
  for(const p of positions)points.set(occ.get(p.s.sourceText)+'/'+p.n,p);
  return {model,points,hash:await digest(source)};
 }
 async function read(host){
  const entry=kind(host.fields)||'A04',db={},issues=[],meta=await Promise.resolve().then(()=>host.base.getTableMetaList()).catch(()=>[]);
  const hostGrid=grid(host),cached=new Map();
  async function fetchGrid(k){
   try{
    if(k===entry){db[k]=hostGrid;return}
    const hit=meta.filter(t=>t.name?.startsWith(k+'_'));
    const via=k==='A04'?hostGrid.target(entry==='A12'?'涉及用例':'04_场景用例-运行场景'):k==='A02'?hostGrid.target('运行场景'):k==='A08'?hostGrid.target('飞行阶段'):null;
    const id=hit.length===1?hit[0].id:!hit.length?via:null;
    if(!id||via&&via!==id)throw Error();
    const table=await host.base.getTable(id),fields=await table.getFieldMetaList();
    if(kind(fields)!==k)throw Error();
    const records=await loadAllRecords(table);
    if(!Array.isArray(records))throw Error();
    db[k]=grid({...host,table,fields,records,tableName:k});
   }catch{issues.push(k+' 读取失败，请检查权限、字段和关联目标')}
  }
  await Promise.all(Object.keys(shape).map(fetchGrid));
  const {A02:c,A04:u,A08:f,A12:p}=db;
  if(!u)throw Error('无法读取 A04 用例，请检查访问权限和关联目标');
  const scenes=(c?.rows||[]).map(r=>({id:r.recordId,code:c.text(r,'场景编号'),title:c.text(r,'场景名称'),brief:c.text(r,'场景概述'),r,candidates:[],views:[],warnings:[]}));
  scenes.sort((a,b)=>a.code.localeCompare(b.code));
  const subjects=u.rows.filter(r=>!u.text(r,'场景用例名称').startsWith('【已停用】')).map(r=>({id:r.recordId,code:u.text(r,'场景用例编号'),name:u.text(r,'场景用例名称'),src:u.text(r,'时序图源码'),scenes:u.ids(r,'运行场景'),r}));
  const use=unique(subjects,x=>x.code),byScene=unique(scenes,x=>x.code),byId=new Map(scenes.map(x=>[x.id,x]));
  const linksOk=c&&c.target('04_场景用例-运行场景')===u.t.table.id&&u.target('运行场景')===c.t.table.id;
  for(const scene of scenes){
   const back=c.ids(scene.r,'04_场景用例-运行场景');
   scene.ucs=linksOk?subjects.filter(x=>x.scenes.includes(scene.id)).sort((a,b)=>a.code.localeCompare(b.code)):[];
   if(!linksOk||back.length!==scene.ucs.length||scene.ucs.some(x=>!back.includes(x.id)))scene.warnings.push('场景与用例关联不一致，请核对');
  }
  const paths=(p?.rows||[]).map(r=>({id:r.recordId,code:p.text(r,'路径编号'),name:p.text(r,'路径名称'),r,
    source:p.text(r,'分析依据'),status:p.text(r,'分析状态')||'待核',result:p.text(r,'预期结果'),desc:p.text(r,'情形描述'),
    scenes:p.ids(r,'运行场景'),phases:p.ids(r,'飞行阶段').map(id=>f?.text(f.lookup.get(id),'任务阶段')).filter(Boolean),steps:[],warnings:[]}));
  const byPath=unique(paths,x=>x.code);
  await Promise.all(paths.map(async path=>{
   try{
    const src=p.text(path.r,'执行路径定义'),j=parse(src),links=p.ids(path.r,'涉及用例');
    if(!j.sources||!j.anchors||!Array.isArray(j.steps)||!j.steps.length)throw Error('路径步骤缺失');
    path.hash=await digest(src);
    if(!path.code||!byPath.get(path.code))path.warnings.push('路径编号缺失或重复');
    if(!c||!f||!path.scenes.length||!path.phases.length||p.target('运行场景')!==c.t.table.id||p.target('涉及用例')!==u.t.table.id||p.target('飞行阶段')!==f.t.table.id||
      path.phases.length!==p.ids(path.r,'飞行阶段').length||path.scenes.some(id=>!byId.has(id)))path.warnings.push('路径关联目标待核');
    const docs=new Map(),changed=new Set(),refs=Object.keys(j.sources),steps=unique(j.steps,s=>s.stepId);
    if(refs.length!==links.length||refs.some(k=>!j.steps.some(s=>s.uc===k)))path.warnings.push('涉及用例与步骤不一致');
    await Promise.all(refs.map(async code=>{
      const row=use.get(code),s=j.sources[code];
      if(!row||!row.src||s.recordId!==row.id||!links.includes(row.id))return;
      if(!cached.has(row.id))cached.set(row.id,indexSource(row.src));
      const doc=await cached.get(row.id);
      if(doc.hash!==s.sourceHash)changed.add(code);
      else if(!doc.model.unknown.length)docs.set(code,doc);
    }));
    for(const step of j.steps){
      const row=use.get(step.uc),doc=docs.get(step.uc),marks=[];
      let issue=!step.stepId||!steps.get(step.stepId)?'步骤标识无效':changed.has(step.uc)?'时序版本已变化':!doc?'用例关联或时序已变化':'';
      for(const key of list(step.anchors)){
        const a=j.anchors[key],hit=a&&doc?.points.get(a.sha256+'/'+a.occurrence);
        const type=hit&&({msg:'message',note:'note',block:'gate',else:'gate'})[hit.s.kind];
        if(!hit||a.uc!==step.uc||a.kind!==type||JSON.stringify(a.context)!==JSON.stringify(hit.context)||
            !Array.isArray(a.ref)||a.ref.some(t=>!hit.s.sourceText.includes(t))){issue||='原文位置或分支条件待核';continue}
        marks.push({...hit,key});
      }
      if(list(step.items).some(item=>!item||!Array.isArray(item.anchors)||item.anchors.some(k=>!marks.some(x=>x.key===k))))issue||='动作与原文位置不一致';
      if(!marks.length)issue||='没有有效原文位置';
      path.steps.push({...step,row,marks,issue,review:step.review||'',items:list(step.items)});
    }
    if(path.steps.some(s=>s.issue))path.warnings.push('部分步骤待重新核对');
   }catch(e){path.warnings.push(e instanceof SyntaxError?'路径定义格式有误':e.message==='未知格式版本'?e.message:'路径定义或校验不可用')}
  }));
  paths.sort((a,b)=>a.code.localeCompare(b.code));

  const owned=[];
  for(const scene of scenes){
    scene.paths=paths.filter(x=>x.scenes.includes(scene.id)&&p.target('运行场景')===c.t.table.id);
    const text=c.text(scene.r,'场景视图配置');
    if(!text)continue;
    try{
      const j=parse(text);
      if(j.scene!==scene.code||j.sceneRecordId!==scene.id||!Array.isArray(j.views)||byScene.get(scene.code)!==scene)throw Error();
      for(const view of j.views)owned.push({view,j,scene});
    }catch{scene.warnings.push('配置版本、格式或所属场景不符')}
  }
  const keyMap=unique(owned,x=>x.view?.viewId);
  for(const {view:v,j,scene} of owned){
    if(!v?.viewId||!keyMap.get(v.viewId)){scene.warnings.push('视图编号缺失或重复');continue}
    if(v.stage==='候选主题'){scene.candidates.push(v.title);continue}
    const entries=[scene];
    for(const code of list(v.alsoVisibleIn)){
      const target=byScene.get(code);
      if(target&&target.id===j.sceneRefs?.[code])entries.push(target);
      else scene.warnings.push('跨场景入口待核');
    }
    for(const sc of new Set(entries)){
      const choices=list(v.selections).map(item=>{
        if(item?.type==='evidence')return {evidence:item};
        const path=byPath.get(item?.path);
        if(item?.type!=='pathRange'||!path||path.id!==item.pathRecordId||!path.hash||path.hash!==item.definitionHash)
          return {issue:'引用的路径或版本已变化'};
        const lo=path.steps.findIndex(s=>s.stepId===item.fromStep),hi=path.steps.findIndex(s=>s.stepId===item.throughStep);
        if(lo<0||hi<lo||path.warnings.length)return {issue:'步骤范围或来源待核',path};
        return {path,lo,hi,when:item.when,direct:path.scenes.includes(sc.id)};
      });
      sc.views.push({...v,choices,owner:scene.code,note:v.entryNotes?.[sc.code]||''});
    }
  }
  return {source:u.t,entry,scenes,paths,issues,subjects,host,read};
 }
 return {read,kind};
})();


window.canRenderUC=()=>['场景用例编号','时序图源码'].every(n=>api.fields.some(f=>f.name===n));
window.renderUCView=function(source=api,library=null){
(function(api){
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
    style.textContent+=`#journey .j-bar select#pathPicker{max-width:min(32vw,365px);overflow:hidden;text-overflow:ellipsis}
#journey .j-bar button[aria-pressed=true],#journey .rp-tabs button[aria-pressed=true]{background:#41469a;color:#fff;border-color:#41469a}
#journey.rp-browse footer,#journey.rp-browse .j-bar b{display:none}
#pathShelf{background:#fff;border:1px solid #dce3ef;border-radius:14px;overflow:hidden;line-height:1.6;font-size:14px}
#journey #pathShelf h1{font-size:21px;letter-spacing:.2px}
#pathShelf small{font-size:12px;color:#647692}
#pathShelf .rp-code,#pathShelf .rp-ucs small{font-variant-numeric:tabular-nums;font-weight:650;color:#43499e}
#pathShelf p{margin:6px 0 12px;color:#475f7c;max-width:78em;overflow-wrap:anywhere}
#pathShelf .rp-top,#pathShelf .rp-row,#pathShelf .rp-line,#pathShelf .rp-tabs{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
#pathShelf .rp-top{padding:14px 22px;border-bottom:1px solid #e0e6f1}
#pathShelf .rp-top button{margin-left:auto}
#pathShelf .rp-layout{display:grid;grid-template-columns:minmax(218px,23%) 1fr;min-height:min(72vh,680px)}
#pathShelf .rp-side{border-right:1px solid #dce3ef;background:#f8faff;padding:10px;overflow:auto;max-height:calc(100vh - 185px)}
#journey #pathShelf .rp-side button{display:flex;gap:10px;align-items:center;white-space:normal;text-align:left;width:100%;background:none;border:none;color:#243656;font-size:14px;min-height:44px;padding:8px 10px}
#pathShelf .rp-side small{flex:none;font-family:Consolas,monospace}
#journey #pathShelf .rp-side button[aria-pressed=true]{background:#e8eaff;color:#35398b;box-shadow:inset 3px 0 #4649a2;font-weight:650}
#journey #pathShelf .rp-side button:hover,#journey #pathShelf .rp-ucs button:hover{background:#eef1fb}
#pathShelf .rp-main{padding:23px 28px;min-width:0}
#pathShelf .rp-tabs{gap:7px;margin:19px 0 12px;border-bottom:1px solid #e1e5ef;padding-bottom:15px}
#pathShelf .rp-ucs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:10px;margin-top:17px}
#journey #pathShelf .rp-ucs button{display:flex;align-items:center;gap:13px;text-align:left;white-space:normal;padding:16px 14px;border-radius:9px;font-size:14px;color:#253856;border-color:#dae2f0}
#pathShelf .rp-ucs strong{margin-left:auto;font-size:19px;color:#6269ad}
#pathShelf .rp-rows{padding:0 22px}
#pathShelf .rp-main .rp-rows{padding:0}
#pathShelf .rp-line{justify-content:space-between;border-bottom:1px solid #e3e8f1;padding:16px 0}
#pathShelf .rp-line:last-child{border:none}
#pathShelf .rp-line p{margin:5px 0 2px}
#pathShelf .rp-status{display:inline-block;padding:2px 8px;color:#176d68;background:#e4f5ef;border-radius:5px;font-size:12px}
#pathShelf .rp-status.review,#pathShelf .rp-warn{color:#8c5217;background:#fff5e4}
#pathShelf .rp-warn{padding:8px 12px;border-radius:6px}
#pathShelf .rp-option{border-top:1px solid #dce3ef;margin-top:15px;padding:15px 0 2px}
#pathShelf .rp-option .rp-row{margin-bottom:7px}
#pathShelf .rp-option button{margin-right:9px}
#pathShelf .rp-empty{padding:28px 12px;color:#657895}
#pathShelf select{max-width:100%}
#journey .rp-path #map{width:100%;margin:auto}
#journey #trail span{white-space:normal}
#journey .rp-path .subtitle{color:#86551c}
#journey #trail button{white-space:normal}
#journey #spots button{max-width:225px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
@media(max-width:760px){
 #pathShelf .rp-layout{grid-template-columns:1fr}
 #pathShelf .rp-side{max-height:146px;border-bottom:1px solid #dce3ef}
 #pathShelf .rp-main{padding:15px}
 #journey .j-bar select#pathPicker{max-width:100%}
}

#journey .rp-candidates{margin:0 0 12px;line-height:1.9;color:#536781;font-size:13px}
#journey .rp-candidates summary{cursor:pointer}
#journey #playPoint{color:#3d4291;background:#f0f2ff;border-color:#b3bbee}
#journey .rp-path.zoom #map{max-width:none!important}
#journey .rp-path #map{min-height:158px}
#journey #trail .rp-note{color:#415579;font-size:12px;padding:2px 8px;background:#edf2ff;border-radius:5px;white-space:nowrap}

`;
    style.textContent+=`#journey .hub-tabs{display:flex;gap:3px;border-radius:8px;padding:3px;border:1px solid #d9dfeb;background:#edf0f7}
#journey .hub-tabs button{background:transparent;border-color:transparent;font-weight:600;padding:5px 14px;white-space:nowrap}
#journey .hub-tabs button[aria-pressed=true]:hover{background:#363b8b}
#journey #map [data-peer]:hover .outline{fill:#f3f5ff}
#journey .hub-detail{border-top:1px solid #dce3ef;background:#f8faff;padding:8px 18px 11px;line-height:1.65;font-size:14px}
#journey .hub-head,#journey .hub-choices,#journey .hub-refs,#journey .hub-quote{display:flex;align-items:center;gap:7px 10px;flex-wrap:wrap}
#journey .hub-head{color:#39418e}
#journey .hub-head span{font-size:13px;color:#60708d}
#journey .hub-head .inline{margin-left:auto}
#journey .hub-refs{padding:14px 18px;max-height:28vh;overflow:auto}
#journey .hub-choices{margin:6px 0 10px;max-height:148px;overflow:auto;padding:2px 0}
#journey .hub-choices button,#journey .hub-refs button{font-size:13px;text-align:left;white-space:normal;padding:5px 10px}
#journey .hub-choices button[aria-pressed=true],#journey .hub-refs button[aria-pressed=true]{color:white;background:#42469a;border-color:#42469a}
#journey .hub-guard{font-weight:620;color:#384c6e}
#journey .hub-quote>div{flex:1 1 260px;max-height:120px;overflow:auto;overflow-wrap:anywhere}
#journey .hub-quote mark{font-weight:700;background:#dce3ff;color:#303884;border-radius:3px}
#journey .hub-caption{color:var(--muted);font-size:13px;padding:0 22px}
#journey .head #pathPicker{max-width:min(100%,455px);font-weight:650;color:#383e8f;text-overflow:ellipsis}
#journey #pathShelf .rp-top,#journey #pathShelf .rp-top .rp-tabs{flex-wrap:wrap}
#journey #pathShelf .rp-top .rp-tabs{margin:0}
#journey .diagram.zoom .hub-detail{max-height:42vh;overflow:auto}
#journey .diagram.zoom #mapwrap{display:block;min-height:0}
#journey .diagram.zoom:not(.rp-path) #map{margin:2vh auto}
@media(max-width:680px){
 #journey .hub-tabs button{padding:5px 10px}
 #journey .hub-detail,#journey .hub-refs{padding:8px 10px}
 #journey .j-bar{gap:6px}
 #journey #origin{max-width:calc(100% - 106px)}
 #journey .hub-quote{gap:2px}
 #journey .hub-head .inline{margin-left:0}
}
#journey #pathShelf .rp-top .rp-tabs{padding:0;border:0}
#journey #pathShelf .rp-line>div{flex:1 1 65%;min-width:0}
#journey #pathShelf .hub-route{line-height:1.8;overflow-wrap:anywhere;color:#415579}
#journey #infobody .hub-warning{color:#85511e;background:#fff4e3;border-radius:7px;padding:8px 12px;margin:0 0 10px}
#journey #infobody summary{cursor:pointer;color:#4b568d}
#journey #infobody details{margin-bottom:12px}
#journey .hub-empty:not(.rp-path) .subtitle{display:inline}
#journey .hub-empty:not(.rp-path) .head{flex-wrap:wrap}
#journey #pathShelf .rp-top .rp-tabs button{margin-left:0}`;
    style.textContent+=`#journey #trace:not(.zoom) #sequence{overflow:visible;max-height:none;min-height:0;scrollbar-gutter:auto}
#journey #trace:not(.zoom) #sheet{min-width:0;width:min(100%,var(--reading-short,100%))}
#journey #trace:not(.zoom) #frozen{top:var(--dock-h,50px);z-index:4}
#journey #trace:not(.zoom) .seqlabel{position:sticky;top:0;background:#fff;z-index:5;box-shadow:0 2px 10px #1d326209}
#journey #trace .seqlabel{gap:10px;padding:7px 13px}
#journey .read-jump{background:#eef1ff;border:0;color:#393f90;font-weight:600;min-width:114px;white-space:nowrap}
#journey .read-track{width:clamp(100px,14vw,220px);height:5px;accent-color:#42469a;cursor:pointer}
#journey .read-context{font-size:14px;font-weight:650;color:#42469a;max-width:24vw;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#journey #count{font-variant-numeric:tabular-nums;min-width:116px;text-align:center}
#journey .head{padding:7px 16px}
#journey #diagram:not(.zoom) .head h1{font-size:17px}
#journey .trace{margin-top:9px}
#journey #mapwrap{background-size:20px 20px}
.uc-stage:has(#journey){padding-top:0;overflow-anchor:none;scrollbar-gutter:stable}
@media(max-width:1050px){#journey .read-track{display:none}}
@media(max-width:860px){#journey .read-context{display:none}}
#journey{padding-top:10px}
#journey #trace.zoom .read-jump{display:none}
#journey .read-jump.to-top{background:#42469a;color:#fff;box-shadow:0 1px 3px #181e5015}
#journey .read-jump.to-top:hover{background:#333780}
#journey .read-top{position:fixed;z-index:6;width:38px;height:38px;display:grid;place-items:center;padding:0;border-radius:50%;border:1px solid #cdd5ee;box-shadow:0 3px 15px #27376424;background:#fff;color:#42469a}
#journey .read-top:hover{background:#42469a;color:#fff}
@media(max-width:860px){#journey .read-context{display:none}}
@media(max-width:690px){#journey .seqlabel #count{display:none}#journey .seqlabel #seqtitle{font-size:13px}}
@media(max-width:540px){#journey .seqlabel .actions{margin-left:auto}}`;
    style.textContent+=`
#journey #map .leg-choice.leg-lit .outline{fill:#f0f2ff;stroke:#42469a;stroke-width:2.2}
#journey #diagram .leg-back{font-weight:600;color:#42469a;background:#f1f3fe;border-color:#d8def8}
#journey #diagram .leg-back:hover{background:#e6eaff}
#journey .diagram.zoom #mapwrap{overflow:auto}
#journey #bodyseq [data-uc-point].chosen.lr-mark{fill:#6b5a12;font-weight:400}
#journey #bodyseq .lr-target{font-weight:700;fill:#302e89}
#journey #leg-reading{margin-top:10px;border:1px solid var(--line);border-radius:12px;background:#fff;container-type:inline-size}
#journey .lr-head{display:flex;align-items:center;gap:10px;padding:8px 16px;border-bottom:1px solid #e7ecf5;color:var(--ink);font-size:16px}
#journey .lr-open{color:var(--brand);font-weight:600}
#journey .lr-flow{display:grid;grid-template-columns:minmax(182px,25%) 1fr;align-items:center;gap:48px;max-width:1030px;margin:auto;padding:30px 26px 34px;line-height:1.5;text-align:center;color:var(--ink)}
#journey .lr-from,#journey .lr-to{position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;border-radius:10px;padding:12px 14px;font-size:17px;overflow-wrap:anywhere;text-wrap:balance}
#journey .lr-from{background:#f1f4ff;border:1px solid #bcc8f1}
#journey .lr-from span,#journey .lr-to span{font-size:13px;letter-spacing:.02em;line-height:1.65;font-weight:600}
#journey .lr-from span{color:var(--brand)}
#journey .lr-from:before{content:'';position:absolute;left:100%;top:calc(50% - 1px);width:50px;height:2px;background:var(--brand)}
#journey .split .lr-from:after{content:'';position:absolute;left:calc(100% + 49px);top:50%;z-index:1;transform:translate(-50%,-50%) rotate(45deg);width:15px;height:15px;border:2px solid var(--brand);background:#f2f4ff}
#journey .lr-row{display:grid;grid-template-columns:1fr minmax(184px,37%);position:relative;align-items:center;color:#566b88;--wire:#a4b3c9;padding:9px 0}
#journey .lr-row.active{color:var(--brand);--wire:var(--brand)}
#journey .lr-row:before{content:'';position:absolute;left:0;right:37%;top:calc(50% - 1px);border-top:2px solid var(--wire)}
#journey .split .lr-row:first-child:before{height:50%;border-left:2px solid var(--wire)}
#journey .split .lr-row:last-child:before{top:auto;bottom:calc(50% - 1px);height:50%;border:0;border-bottom:2px solid var(--wire);border-left:2px solid var(--wire)}
#journey .lr-guard{margin:0 32px;position:relative;justify-self:center;background:#fff;padding:5px 12px;font-size:15px;text-wrap:balance}
#journey .active .lr-guard{font-weight:650;font-size:16px}
#journey .lr-to{background:#fff;border:1px solid #b6c5dc;color:#516482;gap:0}
#journey .lr-to:before{content:'';position:absolute;right:100%;top:50%;transform:translateY(-50%);border:5px solid transparent;border-right:0;border-left:9px solid var(--wire)}
#journey .lr-to:after{content:'↗';position:absolute;right:9px;top:4px;font-size:16px;opacity:.75}
#journey .lr-to small{font-size:13px;line-height:1.45;margin:5px 0 0;color:#e6edff}
#journey .active .lr-to{background:var(--brand);color:white;border-color:var(--brand)}
#journey .lr-to:hover{border-color:var(--brand);box-shadow:0 0 0 3px #42469a20}
#journey .active .lr-to:hover{background:#343984}
#journey .lr-back{display:none}
@container (max-width:970px){
 #journey .lr-back{display:inline-block;background:#eef1ff;border:none;color:var(--brand);padding:6px 9px;font-weight:600}
 #journey .lr-head{gap:7px;padding:8px 10px}
}
@container (max-width:350px){
 #journey .lr-head strong{display:none}
}
@container (max-width:760px){
 #journey .lr-flow{display:flex;flex-direction:column;gap:20px;padding:16px 12px 22px}
 #journey .lr-from{width:min(320px,95%);padding:8px}
 #journey .lr-from:before{left:calc(50% - 1px);top:100%;width:2px;height:22px}
 #journey .split .lr-from:after{left:50%;top:calc(100% + 21px);width:12px;height:12px}
 #journey .lr-branches{width:100%;display:flex;justify-content:center;max-width:540px}
 #journey .lr-row{display:flex;flex-direction:column;justify-content:space-between;flex:1;padding:20px 0 0;max-width:300px}
 #journey .lr-guard,#journey .active .lr-guard{margin:auto 5px;font-size:14px;padding:6px 0}
 #journey .lr-to{margin-top:22px;width:94%;font-size:15px;padding:10px}
 #journey .lr-to:before{left:50%;top:auto;bottom:100%;right:auto;transform:translateX(-50%);border:5px solid transparent;border-bottom:0;border-top:9px solid var(--wire)}
 #journey .lr-row:before,#journey .split .lr-row:first-child:before,#journey .split .lr-row:last-child:before{left:calc(50% - 1px);right:0;top:0;height:80%;border:0;border-left:2px solid var(--wire)}
 #journey .split .lr-row:first-child:before{border-top:2px solid var(--wire)}
 #journey .split .lr-row:last-child:before{left:0;right:calc(50% - 1px);border:0;border-right:2px solid var(--wire);border-top:2px solid var(--wire)}
}


`;
    document.head.appendChild(style);
  }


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

  function init(){
    t4Handle = null;
    pathStyle();
    var ucs=loadUCs(),sceneMemory=null,initialShelf=library?.entry==="A02"?"scenes":library?.entry==="A12"?"paths":"";
    let refreshSeq=0;
    async function reloadLibrary(button){
      if(!library)return;
      const request=++refreshSeq;
      if(button){button.disabled=true;button.textContent='刷新中…'}
      try{
        const host=library.host,table=host.table;
        const records=await loadAllRecords(table);
        const fresh=await library.read({...host,records,fields:await table.getFieldMetaList()});
        if(request!==refreshSeq||!activeStage.isConnected)return;
        if(activeStage.querySelector("dialog[open]")||sel.mode!=="activity"){refreshNeeded=true;return}
        library=fresh;api=fresh.source;ucs=loadUCs();
        diagrams=[...new Set(ucs.filter(u=>!u.retired).map(u=>u.diagram))].sort();
        refreshModel();renderChips();renderList(document.getElementById('ucSearch').value);
        refreshNeeded=false;renderMain();
      }catch{if(button)button.title='刷新失败，保留原页面';if(typeof toast==='function')toast('刷新失败，请检查读取权限',true)}
      finally{if(button){button.disabled=false;button.textContent='刷新'}}
    }
    // Keep maintenance controls out of the playback toolbar.
    let revision=0,bindings=null,mappingRead=null;
    const missingModel={};
    function refreshModel(){
      if(!window.UCMotion?.readModel)return;
      const rev=++revision;bindings=null;
      mappingRead=window.UCMotion.readModel(api.base,api.fields,api.records).catch(()=>new Map()).then(groups=>{
        if(rev===revision)bindings=groups;
        return rev===revision?groups:mappingRead;
      });
      return mappingRead;
    }
    refreshModel();
    const mountTickets=new WeakMap();
    function mountAnimation(box,src,rowId,opts){
      const ticket={};mountTickets.set(box,ticket);
      function run(groups){
        if(box.isConnected&&mountTickets.get(box)===ticket&&!box.closest('dialog:not([open])'))
          window.UcPlay.mount(box,src,{...opts,mapping:{...(groups?.get(rowId)||missingModel),task:opts.task,corridorFrom:opts.corridorFrom}});
      }
      if(bindings)return run(bindings);
      box.textContent='正在核对动画关联…';
      (mappingRead||refreshModel()).then(run);
    }
    function mappingPanel(rowId){
      const box=document.createElement('dialog');
      box.id='umReview';box.setAttribute('aria-label','动画映射检查');
      box.innerHTML=`<style>
#umReview{width:min(1160px,95vw);height:min(815px,93vh);padding:0;border:1px solid #d2daef;border-radius:15px;background:white;color:#192e50;font:14px/1.55 "Microsoft YaHei",sans-serif;box-shadow:0 16px 60px #12295732}
#umReview[open]{display:flex;flex-direction:column}#umReview::backdrop{background:#14233e65}
#umReview *{box-sizing:border-box}#umReview .bar,#umReview .filter,#umReview .total{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:14px 21px}
#umReview .bar{border-bottom:1px solid #e4e9f3}#umReview strong{font-size:19px;margin-right:auto}
#umReview .total{background:#f4f7fd;gap:20px;padding-block:16px}
#umReview small{font-size:12px;color:#536887}#umReview b{color:#3d4797;font-size:17px;margin-left:5px}
#umReview button,#umReview input,#umReview select{border:1px solid #cdd8ec;border-radius:6px;background:#fff;color:#284379;padding:7px 12px;font:inherit;max-width:100%}
#umReview button{cursor:pointer}#umReview button:hover{background:#eef2ff;border-color:#747ec0}
#umReview input{flex:1;min-width:138px}#umReview select{max-width:300px}#umReview .filter{border-bottom:1px solid #dee6f3}
#umReview .layout{display:grid;grid-template-columns:292px minmax(0,1fr);flex:1;min-height:0}
#umReview .cases,#umReview .detail{overflow:auto;scrollbar-width:thin}
#umReview .cases{border-right:1px solid #dfe6f2;padding:8px}
#umReview .cases button{border:0;text-align:left;display:block;width:100%;margin-bottom:3px;padding:9px 12px;line-height:1.5}
#umReview button[aria-pressed=true]{background:#edf0fe;color:#343a8a;box-shadow:inset 3px 0 #474a9c;font-weight:650}
#umReview .score{display:flex;gap:8px;align-items:center;margin-top:3px;font-weight:400}
#umReview .track{height:4px;flex:1;background:#dae4f4;border-radius:3px;overflow:hidden}
#umReview i{display:block;height:100%;background:#208683}
#umReview .summary{padding:14px 18px}#umReview .bad{color:#a14c12}#umReview .ok{color:#096c64}
#umReview table{border-collapse:separate;border-spacing:0;font:inherit;width:100%;text-align:left}
#umReview td,#umReview th{padding:10px 12px;border-bottom:1px solid #e8edf6;vertical-align:top}
#umReview td:first-child{padding-left:18px}#umReview th{position:sticky;top:0;background:#f4f7fd;color:#536887;font-size:13px;z-index:1}
#umReview th:first-child{padding-left:18px}#umReview td small{display:block;overflow-wrap:anywhere}
#umReview .jump{border:none;padding:2px;color:#3d4797;font-weight:600;white-space:nowrap}
#umReview .foot{padding:10px 20px;border-top:1px solid #dfe6f3}
@media(max-width:790px){#umReview .layout{display:flex;flex-direction:column}#umReview .cases{max-height:135px;border-bottom:1px solid #dfe6f2;flex-shrink:0}#umReview .total{gap:7px;font-size:12px}#umReview .bar,#umReview .filter,#umReview .total{padding:9px 12px}#umReview .detail{font-size:12px;flex:1}#umReview .foot{font-size:11px}#umReview td,#umReview th{padding:6px}#umReview td:first-child,#umReview th:first-child{padding-left:6px}}
</style><div class="bar"><strong>动画映射检查</strong><button class="reload">重新检查</button><button class="close">关闭</button></div>
<div class="total" aria-live="polite">正在读取关联数据…</div>
<div class="filter"><input type="search" aria-label="筛选用例和消息" placeholder="搜索用例、参与者、动作或编号"><select aria-label="筛选映射状态"><option value="">全部消息</option><option value="issues">待处理</option><option value="pending">待映射</option><option value="conflict">冲突</option><option value="review">变更复核</option><option value="dialogue">角色交互</option></select></div>
<div class="layout"><div class="cases"></div><div class="detail"></div></div>
<small class="foot">覆盖率按已匹配的行为和接口计算。角色之间的直接交互单列。点击步骤可核对时序原文和动画。</small>`;
      const $=s=>box.querySelector(s),input=$('input'),filter=$('select');
      let reports=[],chosen=typeof rowId==="string"?rowId:null,cycle=0;
      function draw(){
        const q=input.value.trim().toLowerCase(),type=filter.value;
        const ok=m=>!type||(type==='issues'?m.state!=='mapped'&&m.state!=='dialogue':m.state===type);
        const grouped=reports.map(r=>{
          const all=(r.u.no+' '+r.u.name).toLowerCase().includes(q);
          const list=r.list.filter(m=>(ok(m)||r.changes.length&&['review','issues'].includes(type))&&(all||[m.title,m.tag,m.actors,m.reason].join(' ').toLowerCase().includes(q)));
          return {...r,list};
        }).filter(r=>r.list.length||r.changes.length&&!q&&['','review','issues'].includes(type));
        const cur=grouped.find(r=>r.u.id===chosen)||grouped[0];chosen=cur?.u.id;
        const cases=$('.cases'),detail=$('.detail'),scroll=cases.scrollTop;
        cases.replaceChildren();detail.scrollTop=0;
        for(const r of grouped){
          const b=document.createElement('button');b.setAttribute('aria-pressed',String(r===cur));
          b.innerHTML=esc(r.u.no+'　'+r.u.name)+'<small class="score"><span class="track"><i style="width:'+r.cover+'%"></i></span>'+r.cover+'%'+(r.issues||r.changes.length?' · 待处理':'')+'</small>';
          b.onclick=()=>{chosen=r.u.id;draw()};cases.append(b);
        }
        cases.scrollTop=scroll;
        if(chosen&&scroll===0)cases.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
        if(!cur){detail.innerHTML='<div class="summary">没有符合条件的记录。</div>';return}
        const labels={mapped:'已匹配',dialogue:'角色交互',conflict:'冲突',review:'变更复核',pending:'待映射'};
        detail.innerHTML='<div class="summary"><b>'+esc(cur.u.no+' '+cur.u.name)+'</b>　'+cur.list.length+' 条消息'+cur.changes.map(c=>'<div class="bad">'+esc(c)+'</div>').join('')+'</div>'+
         '<table><thead><tr><th>时序</th><th>主体与动作</th><th>映射结果</th><th>状态</th></tr></thead><tbody>'+cur.list.map(m=>'<tr><td><button class="jump" data-to="'+m.num+'">第 '+m.num+' 步</button></td><td>'+esc(m.title)+'<small>'+esc(m.actors)+'</small></td><td>'+esc(m.caption||'—')+'<small>'+esc(m.tag)+'</small></td><td class="'+(m.state==='mapped'?'ok':m.state==='dialogue'?'':'bad')+'">'+labels[m.state]+(m.reason&&m.state!=='dialogue'?'<small>'+esc(m.reason)+'</small>':'')+'</td></tr>').join('')+'</tbody></table>';
        detail.onclick=e=>{
          const btn=e.target.closest('[data-to]');if(!btn)return;
          const num=Number(btn.dataset.to);box.close();enterJourney(cur.u.no);
          requestAnimationFrame(()=>document.querySelector('#bodyseq[data-uc="'+cur.u.no+'"] [data-msg="'+num+'"]')?.dispatchEvent(new MouseEvent('click',{bubbles:true})));
        };
      }
      async function check(reload){
        const token=++cycle;$('.reload').disabled=true;
        try{
          if(reload){
            const records=await loadAllRecords(api.table);
            if(!box.open||token!==cycle)return;
            if(!records?.length)throw Error();
            const changed=JSON.stringify(api.records)!==JSON.stringify(records);
            api.records=records;ucs=loadUCs();diagrams=Array.from(new Set(ucs.filter(u=>!u.retired).map(u=>u.diagram))).sort();
            if(changed){renderChips();renderList(document.getElementById('ucSearch').value);if(sel.mode==='activity')renderMain()}
            refreshModel();
          }
          const models=await mappingRead;
          if(!box.open||token!==cycle)return;
          reports=ucs.filter(u=>!u.retired).map(u=>{
            const src=plain(u.rec,findField('时序图源码')),raw=window.SeqView.parse(src);
            const r=window.UCMotion.inspectMapping(raw,src,models.get(u.id)||missingModel);
            const assigned=r.list.filter(m=>m.state!=='dialogue'),count=assigned.filter(m=>!m.neutral&&(m.state==='mapped'||m.state==='review')).length;
            if(!r.steps)r.changes.push('没有可播放的消息');
            return {...r,u,cover:assigned.length?Math.floor(100*count/assigned.length):r.steps?100:0};
          });
          const list=reports.flatMap(r=>r.list),num=k=>list.filter(m=>m.state===k).length;
          reports.sort((a,b)=>(b.issues+b.changes.length)-(a.issues+a.changes.length));
          $('.total').innerHTML=[['用例',reports.length],['时序消息',list.length],['已匹配',num('mapped')],['角色交互',num('dialogue')],['待映射',num('pending')],['冲突',num('conflict')],['变更复核',num('review')+reports.filter(r=>r.changes.length).length]].map(([t,n])=>'<span>'+t+'<b>'+n+'</b></span>').join('');
          draw();
        }catch{$('.total').textContent='读取失败，请确认数据表和关联表的读取权限后重试。';$('.cases').replaceChildren();$('.detail').replaceChildren()}
        finally{$('.reload').disabled=false}
      }
      document.body.append(box);box.showModal();box.onclose=()=>box.remove();
      input.oninput=draw;filter.onchange=draw;$('.close').onclick=()=>box.close();$('.reload').onclick=()=>check(true);
      check(false);
    }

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
    if(window.UCMotion?.inspectMapping){
      const button=document.createElement("button");
      button.id="ucMappingCheck";button.className="uc-btn";button.type="button";
      button.title="检查时序消息与动画的对应关系";button.textContent="映射检查";
      button.style.cssText="font-size:12px;font-weight:400;padding:3px 7px";
      head.querySelector(".uc-index-title").append(button);
    }
    side.appendChild(head);
    const checkButton=head.querySelector('#ucMappingCheck');
    if(checkButton)checkButton.onclick=mappingPanel;
    var body = document.createElement("div");
    body.className = "uc-list";
    side.appendChild(body);

    function findUC(id){ return ucs.filter(function(x){ return x.id === id; })[0]; }

    function renderChips(){
      document.getElementById("ucDomains").innerHTML = '<button id="ucJourney">用例活动图</button>' +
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
      let paths;
      function pathLabel(a){
        if(a.caption)return a.caption;
        paths??=collectPaths();
        const r=a.ref;
        const direct=paths[a.from.no]?.outs.filter(e=>e.i===r.i&&e.code===r.code&&e.text===r.text);
        return a.caption=direct?.length===1?legText(direct[0]):shortGuard(r.branch);
      }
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
        box.innerHTML='<div class="up-row up-bar"><small>仅列时序提及，未必发生跳转。</small>'+
          '<input class="up-end" type="search" placeholder="筛选用例、条件或原文" aria-label="筛选处置路径"></div><div class="up-list"></div>';
        var list=box.querySelector(".up-list"),input=box.querySelector("input");
        function draw(){
          var q=input.value.trim().toLowerCase();
          list.innerHTML=links.map(function(a,i){
            var r=a.ref, target=incoming?a.from:a.to, label=target?name(target):r.code+" · 未匹配到唯一有效记录";
            // A note can name several use cases. An exact code selects one
            // endpoint; prose still matches the complete note and condition.
            const endpoint=incoming?a.from.no:r.code;
            if(/^uc-\d{2,}$/.test(q)?endpoint.toLowerCase()!==q:
              q&&!(label+" "+r.branch+" "+r.text+" "+pathLabel(a)).toLowerCase().includes(q))return "";
            return '<div class="up-row"><div class="up-bar"><span class="up-tag">'+esc(pathLabel(a))+'</span><span> '+(incoming?'来自':'→')+'</span>'+
              '<button class="up-link" data-jump="'+i+'" '+(!target?'disabled':'')+'>'+esc(label)+'</button>'+
              (incoming?'':'<button class="up-end up-link" data-pos="'+i+'">定位时序</button><button data-rel="'+i+'">配置去向</button>')+
              '<button class="up-link" data-quote aria-expanded="false">原文</button></div>'+
              '<p hidden>'+esc(r.branch)+'　'+esc(r.text)+'</p></div>';
          }).join("")||'<div class="up-row">没有匹配的时序引用。</div>';
        }
        list.onclick=function(e){
          var b=e.target.closest("button");if(!b)return;
          if(b.hasAttribute('data-quote')){
            const p=b.closest('.up-row').querySelector('p');
            p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));
            b.textContent=p.hidden?'原文':'收起';return;
          }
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
        // Several notes may refer to the same record. Keep all evidence
        // in context(), but never infer a target across different records.
        var first=candidates[0],unique=first?.to&&candidates.every(c=>c.to?.id===first.to.id);
        var a=candidates.length===1||unique?first:null;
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
      if(library)return reloadLibrary();
      const id=++reloadId;
      refreshNeeded=false;
      try{
        const records=await loadAllRecords(api.table);
        if(!activeStage.isConnected||id!==reloadId)return;
        if(!records?.length)throw Error("记录不可读");
        if(activeStage.querySelector("dialog[open]")||sel.mode!=="activity"){refreshNeeded=true;return}
        if(JSON.stringify(records)===JSON.stringify(api.records)){refreshModel();return}
        api.records=records;ucs=loadUCs();refreshModel();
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
              api.records=api.records.map(r=>r.recordId===u.id?rec:r);
              refreshModel();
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
      mountAnimation(box,src||"",u.id,{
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



// Presentation only. Neither these abbreviations nor their order determine
// which transfers exist. Unknown clauses stay readable, including negations.
function shortGuard(s){
  return s.replace(/主备操控链路均中断/g,'主备链路中断')
    .replace('主备操控链路持续中断','主备链路持续中断')
    .replace('已悬停，随后','悬停后').replace('A6 悬停后','悬停后')
    .replace('等待确认时 ','待确认时').replace('计划切换前 ','切换前')
    .replace('计划切换前悬停','切换前悬停').replace(/，?且无须紧急着陆/,'，无需紧急着陆')
    .replace('悬停等待期间','悬停等待时')
    .replace('失联前未悬停，主备链路中断','主备链路中断前未悬停')
    .replace('失联前已人工悬停或自动悬停','失联前已悬停')
    .replace('失联前尚未悬停','失联前未悬停')
    .replace('已收到偏出飞行管道告警','收到偏出管道告警')
    .replace('自动飞行中因环境或自身原因偏出飞行管道','自动飞行偏出管道')
    .replace('A6 在自动飞行中自行飞出管道','自动飞行偏出管道')
    .replace('操控员在管道内或越界后按“退出AP”','操控员已按“退出AP”')
    .replace('下降或悬停时操控员按“退出AP”并接管','下降或悬停时退出AP接管')
    .replace('操控链路可用且操控员主动退出自动飞行模式','链路可用，操控员退出自动飞行')
    .replace(/(爬升|进近)时遇障，需要绕行或悬停/,'$1遇障，需绕行或悬停')
    .replace('已切换至备降计划','已切至备降计划')
    .replace('等待后已无法飞抵可用的着陆点','等待后无可达着陆点')
    .replace('接地前满足紧急着陆条件','接地前需紧急着陆')
    .replace('等待中出现需要紧急着陆的故障','等待中故障，需紧急着陆')
    .replace('等待期间满足自主紧急着陆条件','等待中需自主紧急着陆')
    .replace('备降途中满足紧急着陆条件，包括绕行或悬停期间','备降中需紧急着陆')
    .replace('避让或悬停期间满足紧急着陆条件','避让或悬停时需紧急着陆')
    .replace('沿原航线避让时，操控员决定备降','原航线避让时决定备降')
    .replace('操控员具备发令条件并决定就地着陆','可发令，决定就地着陆')
    .replace('操控员决定从当前悬停位置直接下降且具备发令条件','悬停时可发令，决定原地下降')
    .replace('持续失联，原路径持续受阻且已满足就地自动着陆条件','持续失联且航路受阻，可就地自动着陆')
    .replace('持续失联，备降任务仍有效，确认原路径的碰撞风险已消除，原备降点仍可达','持续失联，备降有效、风险已消除且原备降点可达')
    .replace('丧失两个动力单元、已无可达着陆点或失联且导航位置无效','丧失两个动力单元、无可达落点或失联且导航位置无效')
    .replace('人工悬停或自动悬停后主备链路中断','悬停后主备链路中断')
    .replace('其余适用关键事件且未收到着陆请求，核对自主启动条件','其他关键事件，无着陆请求')
    .replace('无需紧急着陆，操控员决定指点备降且具备发令条件','无需紧急着陆，可发令且决定指点备降')
    .replace('A6 已悬停，操控员选择就地着陆且具备发令条件','悬停时可发令，选择就地着陆')
    .replace('发生需要迫降的故障且操控员可以发令','故障需迫降，操控员可发令');
}
// A shared note is not a sequence of calls. Only compare alternative destinations
// when the guard and the two explicit targets identify the priority rule.
function legPriority(e){
  const pair=e.u.outs.filter(x=>x.i===e.i);
  const priority=e.text.match(/[，,]([^，,。；]+)优先转\s*(UC-\d+)\b/);
  const arms=e.context.split(' / ').pop().split('或');
  if(pair.length!==2||!priority||arms.length!==2||!pair[0].delegation||
     pair[0].code===priority[2]||pair[1].code!==priority[2]||
     arms[1]!==priority[1]+'条件成立'||!arms[0]||arms[0].includes(priority[1])||
     !pair.every(x=>x.context===e.context&&x.text===e.text))return null;
  return {primary:pair[1],normal:pair[0],event:priority[1],arms};
}

// Read only the selected mention. Never borrow an adjacent message, an
// action from a sibling fragment, or the first step in the destination UC.
function legReading(e){
  const rule=legPriority(e);
  const stack=e.context.split(' / ');
  const cruise=stack.includes('巡航段按航路点推进');
  const phase=cruise?'巡航':'';
  if(rule){
    const {event,normal,primary,arms}=rule;
    const landing=event==='紧急着陆'&&arms[0]==='已切换至备降计划';
    return {phase,headline:landing?'紧急着陆优先于备降':event+'优先',
      routes:[{edge:primary,guard:arms[1]},
        {edge:normal,guard:landing?'已切换至备降计划，且无需紧急着陆':arms[0]+'，且'+event+'条件不成立'}]};
  }
  let guard=legText(e),headline=e.u.name;
  const before=e.text.slice(0,e.offset);
  // Separate a triggering event from a subsequent operator decision, only
  // when the note explicitly supplies both. Neither is a completed action.
  if(guard==='飞出电子围栏，需人工接管'&&before.startsWith('终止当前自动飞行段。')){
    headline='飞出电子围栏';guard='自动飞行段终止，需人工接管';
  }else if(guard==='偏出管道，按需退出AP'&&before.endsWith('需要接管时，操控员可随时按“退出AP”，转 ')){
    headline='自动飞行偏出管道';guard='需接管时，操控员按“退出AP”';
  }else if(guard==='就地着陆请求有效，A6已完成判断'&&stack.includes('途中已悬停，操控链路可用且操控员决定就地着陆')){
    headline='悬停中决定就地着陆';guard='请求有效，A6 已完成判断';
  }else if(guard==='进近时无可达落点，自动转入'&&stack.includes('进近前发现原定起降坪不可用')){
    headline='原定起降坪不可用';guard='已无可达着陆点，自动转入';
  }
  const tail=e.text.slice(e.offset+e.code.length).replace(/^《[^》]+》/,'').split(/[。；]/)[0].trim();
  // These short consequences require a complete match to the source note.
  // Unfamiliar or compound continuations stay available in the original.
  const details={
    '，停止原计划，不等待先备降或飞回管道':'停止原计划，无需先备降或飞回管道',
    '，由“提供备降处置”校验指定点，保留操控员的选择':'校验指定点，保留操控员的选择',
    '请求就地着陆，无须先按“继续”或飞往备降点':'请求就地着陆，无需先恢复飞行或飞往备降点',
    '，无须先恢复原航线':'无需先恢复原航线',
    '，沿用退出结果并核对手动操纵响应':'核对手动操纵响应',
    '，不等待冲突解除或先恢复飞行':'无需等待冲突解除或先恢复飞行'
  };
  let effect=Object.hasOwn(details,tail)?details[tail]:'';
  if(!effect&&/^(?:[，]?(?:核实|校验|沿用|无须|不等待|按实际|按当前|执行|记录|从本次|立即评估|飞回管道|结束本次))/.test(tail)
      &&tail.length<=22&&!/UC-|或转|[；。]/.test(tail))effect=tail.replace(/^，/,'');
  if(!tail&&e.text.slice(e.offset).endsWith('》。沿用本次请求和判断结果，从当前悬停位置直接下降，无须先恢复原任务'))
    effect='从悬停位置直接下降，无需先恢复原任务';
  return {phase,headline,routes:[{edge:e,guard,effect}]};
}

// Offsets are relative to the source note and can differ for the same UC.
function legSpan(e){
  const before=e.text.slice(0,e.offset),tail=e.text.slice(e.offset+e.code.length);
  let start=before.search(/[^。；，,！？\n]*$/);
  if(/^(?:仍转|转|按|接续)$/.test(before.slice(start).trim())){
    const sentence=before.search(/[^。；！？\n]*$/);
    if(!/UC-\d+/.test(before.slice(sentence,start)))start=sentence;
  }
  const end=e.offset+e.code.length+tail.match(/^[^。；，,！？\n]*/)[0].length;
  return {start,end};
}

function legText(e){
  const stack=e.context.split(' / '),guard=stack.pop()||'';
  // Read the predicate belonging to this occurrence, not every reference in
  // the note. Match whole phrases before removing any surrounding context.
  const before=e.text.slice(0,e.offset),after=e.text.slice(e.offset+e.code.length);
  const clause=before.split(/[。；！？]/).pop().trim();
  const left=clause.split(/[，,]/).pop().trim();
  const right=after.replace(/^《[^》]+》/,'').split(/[。；，,]/)[0].trim();
  const rule=legPriority(e);
  if(rule)return e===rule.primary?rule.event+'优先':shortGuard(rule.arms[0])+'，'+rule.event+'优先';
  if(left==='已提交的指点备降指令转')return '指点备降指令已提交';
  if(guard==='适用的放行条件或备降条件未满足'&&left==='推迟起飞时转')return '放行或备降条件不符，推迟起飞';
  if(guard==='航空器飞出电子围栏'&&left.endsWith('时转'))return '飞出电子围栏，'+left.slice(0,-2);
  if(guard==='自动飞行中因环境或自身原因偏出飞行管道'&&clause==='需要接管时，操控员可随时按“退出AP”，转')return '偏出管道，按需退出AP';
  if(guard==='已收到偏出飞行管道告警'&&clause==='需要接管且自动飞行仍接通时按“退出AP”，转')return '偏出管道，需接管且AP仍接通';
  if(guard==='需要绕行或悬停'&&stack.includes('巡航段按航路点推进')&&stack.includes('障碍物触发探测与避让告警'))return '巡航遇障，需绕行或悬停';
  if(guard==='操控链路降级'&&stack.includes('巡航段按航路点推进'))return '巡航时操控链路降级';
  if(guard==='满足紧急着陆条件'&&stack.includes('巡航段按航路点推进'))return '巡航中需紧急着陆';
  if(guard==='A6 已收到有效请求并完成判断'&&stack.some(x=>x.includes('决定就地着陆')))return '就地着陆请求有效，A6已完成判断';
  if(guard==='暂停的是备降任务'&&left==='接续'&&clause.startsWith('继续飞往原备降点'))return '恢复原备降任务';
  if(guard==='A6 已悬停，操控员可以发令并决定就地着陆，当前无须紧急着陆'&&left==='已由操控员确认就地着陆时转')return '悬停中确认就地着陆（非紧急）';
  if(left==='失联时按'&&guard==='自动选定的目标或切换条件不再有效')return '目标或切换条件失效且失联';
  if(left==='手动飞行需按'&&right==='飞回管道再指点'&&guard.includes('手动飞行仍在管道外'))return '手动飞行，需先飞回管道';
  if(left==='有告警时按'&&guard.endsWith('无法确认冲突是否解除'))return '冲突解除未明且有告警';
  if(left==='链路异常按'&&guard.includes('未选择继续'))return '尚未恢复，链路异常';
  if(left==='链路异常时转'&&guard==='原任务仍在暂停或已经退出')return '暂停或退出后链路异常';
  if(left==='已无可达着陆点时自动转'&&guard==='不能按原计划进近')return '进近时无可达落点，自动转入';
  if(left==='满足紧急着陆条件时转'&&guard.includes('已转入其他处置'))return '暂停或转出后需紧急着陆';
  if(/^切换条件不/.test(guard)&&/^(?:满足紧急着陆条件时|紧急着陆)优先转$/.test(left))return '切换时紧急着陆优先';
  if(left==='优先转'&&guard==='已满足紧急着陆条件')return '紧急着陆优先';
  if(left==='优先转'&&guard==='等待期间满足自主紧急着陆条件')return '等待中自主紧急着陆优先';
  if(guard==='A6 已悬停，操控员选择就地着陆且具备发令条件'&&clause==='操控员按“一键着陆”并二次确认，转')return '悬停中二次确认就地着陆';
  if(left==='需要紧急着陆时直接转'&&guard==='仍在管道外')return '管道外需紧急着陆';
  if(left==='需要自动备降时接续'&&clause.startsWith('双链路中断时按'))return '双链路中断，需自动备降';
  if(left==='途中决定就地着陆或满足紧急着陆条件时转')return '途中决定就地着陆或需紧急着陆';
  if(!guard){
    if(clause==='接地前如须紧急着陆，仍转')return '接地前需紧急着陆';
    if(left==='转'&&after.includes('加载未成功时'))return '同步并加载新任务';
    if(left==='后续进近、着陆及停桨加锁接续')return '进近、着陆及停桨加锁';
    if(clause==='如另有信息安全事件，按')return '另有信息安全事件';
    if(left==='接续'&&after.includes('寿命预警与剩余寿命'))return '核验寿命预警与剩余寿命';
  }
  const condition=left.match(/^(.+?)(?:时|则)(?:立即|自动|直接)?(?:转|转入|按|接续)$/);
  if(condition){
    const trigger=shortGuard(condition[1].replace(/^如/,'').replace('等待或改航后已无可达着陆点','等待或改航后无可达着陆点'));
    return left.endsWith('自动转')?trigger+'，自动转入':trigger;
  }
  if(left==='链路降级按')return '链路降级';
  if(/^.+转$/.test(left)&&!/(直接|优先|立即|仍|自动)转$/.test(left))return shortGuard(left.slice(0,-1));
  if(left==='转'&&clause.endsWith('，转')){
    const prefix=clause.slice(0,-2);
    if(/时$/.test(prefix))return shortGuard(prefix.slice(0,-1));
    if(/(?:需要|需|仅当|如果|确认|按“)/.test(prefix))return shortGuard(prefix);
  }
  if(guard)return shortGuard(guard);
  return clause.replace(/(?:接续|转入|转)$/,'').trim()||right||'查看接续条件';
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
        const delegation=/按$/.test(before)&&/^《[^》]+》(?:悬停或自动急停|执行备降|选择备降点|立即评估|继续或启动紧急着陆|等待(?=[。，]|$)|接续(?=[。，]|$)|处理(?=[。，]|$)|飞回管道再指点|从本次航线数据中选择备降点|记录并上传)/.test(after);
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
  st.innerHTML="<div id=\"journey\">\n<div class=\"j-bar\">\n<button id=\"toCatalog\">用例总览</button>\n<select aria-label=\"选择当前用例\" id=\"origin\"></select>\n<button id=\"history\">返回上层</button>\n<span class=\"grow\"></span><button class=\"inline\" id=\"about\">范围与依据</button></div>\n<section class=\"diagram\" id=\"diagram\">\n<div class=\"head\"><h1></h1><span class=\"subtitle\"></span><div class=\"grow\"></div>\n<div class=\"legend\"><span><i></i>当前路径</span><span><i></i>其他分支</span></div><button id=\"prior\" aria-label=\"上一条\">‹</button><span id=\"page\"></span><button id=\"later\" aria-label=\"下一条\">›</button><button id=\"magnify\" class=\"quiet\">放大活动图</button>\n</div>\n<div id=\"mapwrap\"><svg id=\"map\" viewBox=\"0 0 1310 345\" role=\"group\" aria-label=\"用例活动图\"></svg></div>\n<div id=\"explain\"><span class=\"lens\">当前情形</span><span id=\"insight\"></span><button id=\"source\" class=\"inline\">查看原文 ↗</button></div>\n</section>\n<section class=\"trace\" id=\"trace\">\n<div class=\"tracebar\">\n<div class=\"trail\" id=\"trail\"></div>\n</div>\n<div class=\"seqlabel\"><h2 id=\"seqtitle\"></h2><span id=\"count\"></span><span class=\"grow\"></span>\n<div class=\"actions\">\n<button id=\"continue\" class=\"primary\">播放用例</button>\n<button id=\"zoomseq\" class=\"jd-icon\" title=\"展开时序图\" aria-label=\"展开时序图\"><svg viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M8 3H3v5M12 3h5v5M8 17H3v-5M12 17h5v-5\"/></svg></button>\n<button id=\"jdMore\" class=\"jd-icon\" title=\"更多操作\" aria-label=\"更多操作\" aria-expanded=\"false\" aria-controls=\"jdPanel\"><svg viewBox=\"0 0 20 20\" fill=\"currentColor\"><circle cx=\"3\" cy=\"10\" r=\"1.85\"/><circle cx=\"10\" cy=\"10\" r=\"1.85\"/><circle cx=\"17\" cy=\"10\" r=\"1.85\"/></svg></button>\n<div id=\"jdPanel\" hidden>\n<button id=\"detail\">用例详情</button>\n<button id=\"jdFollow\">从此用例继续展开</button>\n<div class=\"jd-sep\"></div>\n<button id=\"reset\">定位当前分支</button>\n<button id=\"first\">回到时序开头</button>\n<select id=\"seek\" aria-label=\"跳到消息或条件\"></select>\n<button id=\"fromHere\" hidden>从本步连播</button>\n</div></div></div>\n<div id=\"spots\"></div><div id=\"sequence\" tabindex=\"0\" aria-label=\"用例完整时序图，可上下滚动，点击消息播放单步动画\"><div id=\"sheet\"><div id=\"frozen\"></div><div id=\"bodyseq\"></div></div></div>\n</section>\n<footer>点击时序消息可播放本步动画。<span>用例按编号排列，位置不代表执行顺序或优先级。</span></footer>\n\n<dialog id=\"info\"><div class=\"dialogtitle\"><b id=\"infotitle\"></b><button data-close=\"info\" aria-label=\"关闭\">×</button></div><div id=\"infobody\"></div></dialog>\n<dialog id=\"player\"><div class=\"dialogtitle\"><b id=\"ptitle\"></b><button data-close=\"player\" aria-label=\"关闭动画\">×</button></div><div id=\"mount\"></div></dialog>\n</div>";
  const host=st.querySelector("#journey"),$=s=>host.querySelector(s), NS="http://www.w3.org/2000/svg";
  const uc=n=>data["UC-"+n];

  let stage=0,focus=null;
  const origin=$("#origin");
  for(const d of diagrams){
    const group=document.createElement("optgroup");group.label=d;
    for(const u of all.filter(u=>u.row.diagram===d))group.append(new Option(u.code+"　"+u.name,u.code));
    if(group.childElementCount)origin.append(group);
  }
// A02, A12 and A04 share the same surface, with independent pickers.
const bar=$('.j-bar'),shelf=document.createElement('section');
shelf.id='pathShelf';shelf.hidden=true;bar.after(shelf);
const make=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
function btn(txt,run,cls=''){const b=make('button',txt,cls);b.type='button';b.onclick=run;return b}
const nav=make('nav','','hub-tabs');
nav.setAttribute('aria-label','用例视图');
const views=[
  ['activity','用例活动图',()=>switchView('activity')],
  ['path','场景推演',()=>browse('related')],
  ['refs','引用依据',()=>switchView('refs')]
];
for(const [id,name,run] of views){
  if(id==='path'&&!library)continue;
  const b=btn(name,run);b.dataset.view=id;nav.append(b);
}
origin.after(nav);
const pathPicker=make('select');pathPicker.id='pathPicker';pathPicker.setAttribute('aria-label','选择执行路径');
const retry=btn('刷新',()=>reloadLibrary(retry),'inline');
if(library)$('#about').before(retry);
const listButton=btn('路径列表',()=>browse('related'),'inline');
$('#diagram h1').before(listButton,pathPicker);
const detail=make('section','','hub-detail'),refs=make('div','','hub-refs');
detail.setAttribute('aria-label','接续条件与原文');
$('#mapwrap').after(refs,detail);
let browsing='',sceneId=sceneMemory?.id,tab=sceneMemory?.tab||'ucs',viewId=sceneMemory?.view,segmentPath=null;
const catalog=()=>library?.paths||[],related=code=>catalog().filter(r=>r.steps.some(s=>s.uc===code));
const valid=r=>r&&!r.warnings.length&&r.steps.length&&r.steps.every(s=>!s.issue&&data[s.uc]?.row.id===s.row?.id);
const stateTag=t=>make('span',t,/核|待|变化/.test(t)?'rp-status review':'rp-status');
const sceneNow=()=>library.scenes.find(s=>s.id===sceneId)||library.scenes[0];
function page(section){
 browsing=section;
 reading.hidden=true;quickTop.hidden=true;legControls();
 const list=!!section,inPath=mode==='path',inRefs=mode==='refs';
 shelf.hidden=!list;host.classList.toggle('rp-browse',list);
 for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.view===(list?'path':mode)));
 $('#diagram').hidden=$('#trace').hidden=list;
 $('#history').hidden=list||!history.length;
 pathPicker.hidden=listButton.hidden=!inPath;
 $('#diagram h1').hidden=inPath;
 $('#mapwrap').hidden=$('#magnify').hidden=inRefs;
 $('footer').hidden=false;
 $('#explain').hidden=$('.tracebar').hidden=!inPath;
 $('#spots').hidden=!inPath;
 for(const el of [$('#prior'),$('#page'),$('#later')])el.hidden=!inPath;
 refs.hidden=!inRefs;detail.hidden=inPath;$('.legend').hidden=true;
}
function browse(which){
 if(!library)return;
 page(which);shelf.replaceChildren();shelf.scrollTop=0;
 const top=make('div','','rp-top'),tabs=make('div','','rp-tabs');
 const matches=related(current);
 for(const [key,name,count] of [['related',current+' 相关路径',matches.length],['paths','全部路径',catalog().length],['scenes','运行场景',library.scenes.length]]){
   const b=btn(name+'  '+count,()=>browse(key));b.dataset.scope=key;b.setAttribute('aria-pressed',String(which===key));tabs.append(b);
 }
 top.append(tabs);
 if(mode==='path')top.append(btn('返回推演',()=>{page('');drawPath(stage)},'inline'));
 shelf.append(top);
 if(library.issues.length)shelf.append(make('div',library.issues.join('　'),'rp-warn'));
 if(which!=='scenes'){
   shelf.append(make('p',which==='related'?'以下路径包含 '+current+'，完整的上下游关系见用例活动图。':'按已编排的步骤查看各条路径。','hub-caption'));
   showRows(shelf,which==='related'?matches:catalog(),null);return;
 }

 const scene=sceneNow();if(!scene){shelf.append(make('p','当前没有可读取的场景。','rp-empty'));return}
 sceneId=scene.id;
 const layout=make('div','','rp-layout'),side=make('div','','rp-side'),main=make('div','','rp-main');
 shelf.append(layout);layout.append(side,main);
 for(const e of library.scenes){
   const b=btn('',()=>{sceneId=e.id;viewId=null;tab=e.paths.length?'paths':'ucs';browse('scenes')});
   b.append(make('small',e.code),make('span',e.title));b.dataset.scene=e.code;b.setAttribute('aria-pressed',String(e===scene));side.append(b);
 }
 side.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
 main.append(make('small',scene.code,'rp-code'),make('h1',scene.title),make('p',scene.brief));
 for(const warning of scene.warnings)main.append(make('div',warning,'rp-warn'));
 const nav=make('div','','rp-tabs');main.append(nav);
 for(const [key,label,rows] of [['ucs','关联用例',scene.ucs],['paths','执行路径',scene.paths],['views','分支对照',scene.views]]){
   const b=btn(label+'  '+rows.length,()=>{tab=key;browse('scenes')});
   b.dataset.tab=key;b.setAttribute('aria-pressed',String(tab===key));nav.append(b);
 }
 sceneMemory={id:sceneId,tab,view:viewId};
 if(tab==='paths'){showRows(main,scene.paths,scene);return}
 if(tab==='ucs'){
   const cells=make('div','','rp-ucs');main.append(cells);
   for(const x of scene.ucs){
    const b=btn('',()=>follow(x.code));
    b.disabled=!data[x.code]||data[x.code].row.id!==x.id;
    b.append(make('small',x.code),make('span',x.name),make('strong','›'));cells.append(b);
   }
   if(!scene.ucs.length)main.append(make('p','无可显示的关联用例。','rp-empty'));
   return;
 }
 if(scene.candidates.length){
   const d=make('details','','rp-candidates');
   d.append(make('summary','候选目录 · '+scene.candidates.length+' 项，仅供查阅'));
   for(const t of scene.candidates)d.append(make('div',t));
   main.append(d);
 }
 const view=scene.views.find(x=>x.viewId===viewId)||scene.views[0];
 if(!view){main.append(make('p',scene.warnings.length?'场景配置待核。':'本场景暂未配置分支对照。','rp-empty'));return}
 viewId=view.viewId;sceneMemory.view=viewId;
 const select=make('select');select.setAttribute('aria-label','选择对照内容');
 for(const v of scene.views)select.add(new Option(v.title,v.viewId));
 select.value=viewId;select.onchange=()=>{viewId=select.value;browse('scenes')};
 const header=make('div','','rp-row');
 header.append(select,stateTag(view.stage),make('small',view.template||view.kind));
 if(view.owner!==scene.code)header.append(stateTag('引用自 '+view.owner));
 main.append(header);
 for(const s of [view.focus,view.scope,view.note,view.caution])if(s)main.append(make('p',s,s===view.caution?'rp-warn':''));
 for(const opt of view.choices){
   const row=make('div','','rp-option');main.append(row);
   if(opt.evidence){
     const e=opt.evidence;row.append(make('b',e.subject),make('p',e.trigger+' · '+e.review),make('small',e.evidence));
   }else if(opt.issue)row.append(make('b',opt.path?.code||'路径'),stateTag(opt.issue));
   else{
     const {path:r,lo,hi}=opt,range=make('div','','rp-row');
     range.append(make('small',r.code),stateTag(opt.direct?'直接关联':'引用对照'),stateTag(r.status));
     row.append(range,make('b',opt.when),make('p',r.steps.slice(lo,hi+1).map(s=>s.branch).join(' → ')));
     row.append(btn('查看所选步骤',()=>openPath(r,lo,hi),'primary'),btn('完整路径',()=>openPath(r)));
   }
 }
}
function showRows(container,rows,scene){
 const group=make('div','','rp-rows');container.append(group);
 if(!rows.length)group.append(make('div',library.issues.some(t=>t.startsWith('A12'))?'路径暂不可读。':'当前没有直接关联的路径。','rp-empty'));
 for(const r of rows){
  const title=make('div','','rp-row'),body=make('div');
  title.append(make('small',r.code,'rp-code'),make('b',r.name),stateTag(r.status));
  const stale=r.steps.some(s=>s.issue==='时序版本已变化');
  if(!valid(r))title.lastChild.replaceWith(stateTag(stale?'时序已更新，路径待核':'来源待核'));
  body.append(title,make('p',r.steps.map(s=>[s.uc,s.branch].filter(Boolean).join(' ')).join('  →  ')||r.desc,'hub-route'),make('small',r.phases.join('、')));
  const line=make('div','','rp-line');
  line.append(body,btn(valid(r)?'查看路径  ›':stale?'查看步骤  ›':'查看依据',()=>valid(r)?openPath(r,0,r.steps.length-1,0,browsing==='related'):pathEvidence(r)));
  group.append(line);
 }
}
function pathEvidence(r,step){
 showInfo(r.code+'　'+r.name,[],[r.status,...r.warnings,r.desc,r.result,r.source].filter(Boolean).join('　'));
 const body=$('#infobody');
 const changed=[...new Set(r.steps.filter(s=>s.issue==='时序版本已变化').map(s=>s.uc))];
 if(changed.length){
   const note=make('p',changed.join('、')+' 的时序已更新。下方保留原路径步骤，待复核后再联动播放。','hub-warning');
   const details=make('details');details.append(make('summary','情形、预期结果与编制依据'),...body.children);
   body.append(note,details);
 }
 for(const s of step?[step]:r.steps){
  body.append(make('strong',s.stepId+'　'+s.uc+'　'+s.branch),make('p',[s.summary,s.issue,s.issue?'':s.review].filter(Boolean).join('　')));
  for(const x of s.items)body.append(make('p',[x.actor,x.kind,x.label].filter(Boolean).join('　·　')));
  if(!s.issue){
    for(const hit of s.marks)body.append(make('blockquote',hit.s.sourceText));
    if(!valid(r)&&s.marks.length&&data[s.uc]?.row.id===s.row?.id){
      const at=r.steps.indexOf(s);
      body.append(btn('只查看这一步',()=>{$('#info').close();openPath(r,at,at)},'inline'));
    }
  }
 }
}

  // Group only within one kind and direction. Preserve the original occurrences,
  // including multiple distinct targets in a single note.
  function groupLinks(u,kind){
    const byCode=new Map();
    for(const e of u[kind]){
      const peer=kind==='ins'?e.u:e.dest,code=kind==='ins'?e.u.code:e.code;
      if(!byCode.has(code))byCode.set(code,{kind,code,peer,items:[]});
      byCode.get(code).items.push(e);
    }
    return [...byCode.values()].sort((a,b)=>Number(a.code.slice(3))-Number(b.code.slice(3)));
  }
  const stamp=JSON.stringify([all.map(u=>[u.row.id,u.name,u.code,u.src,u.refs.map(e=>[e.field,e.text])]),catalog().map(r=>[r.id,r.hash,r.warnings])]);
  const memo=!journeyStart&&journeyMemo?.stamp===stamp?journeyMemo:null;
  // Choose a useful overview even when no pre-authored path is current.
  const mainUC=all.map(u=>({u,count:new Set(u.outs.map(e=>e.code)).size}))
    .sort((a,b)=>b.count-a.count||b.u.outs.length-a.u.outs.length)[0].u;
  let current=journeyStart&&data[journeyStart]?journeyStart:memo?.current||mainUC.code;
  let mode=memo?.mode||'activity',history=memo?.history||[],marksNow=[],pick=null,idx=0;
  journeyStart=null;
  function save(){
    return {current,mode,idx,stage,kind:pick?.kind,peer:pick?.code,selected,id:segmentPath?.r.id,lo:segmentPath?.lo,hi:segmentPath?.hi};
  }
  function follow(code,next='activity') {
    if(!data[code])return;
    if(current!==code){history.push(save());history=history.slice(-24)}
    current=code;switchView(next);
  }
  function switchView(next){
    if($('#diagram').classList.contains('zoom'))toggle('diagram',false);
    mode=next;pick=null;idx=0;explore();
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
    origin.value=current;page('');
    $('#diagram').classList.toggle('rp-path',mode==='path');
  }
  function explore(){
    segmentPath=null;controls();
    const root=data[current],clues=mode==='refs';
    const groups=clues?groupLinks(root,'refs'):[];
    if(clues)$('#diagram h1').textContent='原文引用';
    $('#diagram').classList.toggle('hub-empty',!clues&&!root.ins.length&&!root.outs.length);
    if(clues){map.replaceChildren();map.removeAttribute('aria-label')}
    $('.subtitle').textContent=clues?root.refs.length+' 处提及，未计入用例接续':'选择上游或下游用例，查看接续条件和对应时序';
    refs.replaceChildren();
    if(clues){
      pick=groups.find(g=>g.code===pick?.code)||groups[0]||null;
      if(!groups.length)refs.append(make('p','当前用例没有其他引用。','hub-caption'));
      for(const g of groups){
        const b=btn(g.code+'  '+(g.peer?.name||'未载入或无法定位')+'  ·  '+g.items.length+' 处',()=>selectGroup(g));
        b.dataset.peer=g.code;refs.append(b);
      }
    }else drawHub();
    showGroup();
  }
  function selectGroup(g){
    pick=g;idx=g&&mode==='activity'?-1:0;
    legControls();
    if(mode==='activity'){
      drawHub();viewport.scrollTop=0;
      if(pick)backHub.focus({preventScroll:true});
    }
    showGroup();
  }
  function showGroup(){
    reading.hidden=true;trace.hidden=$('footer').hidden=false;
    for(const b of refs.children)if(b.dataset.peer)b.setAttribute('aria-pressed',String(b.dataset.peer===pick?.code));
    detail.hidden=mode!=='refs'||!pick;detail.replaceChildren();
    if(mode==='activity'&&pick){
      if(idx<0){
        const u=pick.items[0].u;
        focus=first(u);marksNow=[];
        $('#seqtitle').textContent=u.code+'  '+u.name+' · 时序图';
        $('#count').textContent=u.count+' 条消息';
        showSequence(false);
      }else showOccurrence(false);
      return;
    }
    if(!pick){showOccurrence(false);return}
    const head=make('div','','hub-head');
    head.append(make('strong',current+' 提及 '+pick.code),make('span','引用 '+pick.items.length+' 处'));
    if(pick.peer)head.append(btn('展开 '+pick.code+' '+pick.peer.name+'  →',()=>follow(pick.code),'inline'));
    detail.append(head);
    const items=make('div','','hub-choices');
    if(pick.items.length>1){
      const labels=pick.items.map(x=>x.field+' · '+cut(x.text.slice(Math.max(0,x.offset-12)),28));
      pick.items.forEach((x,j)=>{
        const title=labels.filter(s=>s===labels[j]).length>1?(j+1)+' · '+labels[j]:labels[j];
        const b=btn(title,()=>{idx=j;showOccurrence(true)});
        b.title=[x.context,x.text].filter(Boolean).join('\n');items.append(b);
      });
      detail.append(items);
    }
    detail.append(make('div','','hub-quote'));
    showOccurrence();
  }
  function showOccurrence(move=pick?.items.length===1){
    const e=pick?.items[idx],root=data[current],src=e?.u||root;
    if(e&&pick.kind==='refs'){
      const box=detail.querySelector('.hub-quote');
      [...detail.querySelectorAll('.hub-choices button')].forEach((b,j)=>b.setAttribute('aria-pressed',String(idx===j)));
      box.replaceChildren();
      const quote=make('div');
      if(e.context)quote.append(make('div',e.context,'hub-guard'));
      else quote.append(make('div',e.field,'hub-guard'));
      const tail=e.text.slice(e.offset+e.code.length);
      const end=e.offset+e.code.length+(tail.match(/^《[^》]+》/)?.[0].length||0);
      // Keep long field references centered on this particular mention.
      const before=e.text.slice(0,e.offset),after=e.text.slice(end);
      const left=before.length>55?'…'+before.slice(-55):before;
      quote.append(left,make('mark',e.text.slice(e.offset,end)),cut(after,76));
      box.append(quote,btn('查看原文 ↗',()=>showInfo('引用依据',
        [{n:src.n,caption:e.field,s:{text:e.text}}],e.context,
        '这里仅保留原文提及。'),'inline'));
    }
    const nonSequence=e&&e.i==null;
    $('#trace').hidden=$('footer').hidden=!!nonSequence;
    focus=e?.i!=null?anchor(src,e.i,pick.kind==='refs'?'引用原文':'接续原文'):first(src);
    marksNow=[];
    if(nonSequence){++token;selected=null;return}
    $('#seqtitle').textContent=src.code+'  '+src.name+' · 时序图';
    $('#count').textContent=src.count+' 条消息';
    const guide=mode==='activity'&&e;
    showSequence(move&&!guide);
    if(guide)showReading(e,move);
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
const backHub=btn('‹ 返回上下游',()=>selectGroup(null),'leg-back');
const original=btn('查看原文 ↗',()=>{
  const e=pick?.items[idx];if(!e)return;
  showInfo('接续原文',[{n:e.u.n,caption:e.field,s:{text:e.text}}],e.context);
},'inline');
$('#diagram h1').before(backHub);
$('#magnify').before(original);
function legControls(){
  const open=mode==='activity'&&!!pick;
  backHub.hidden=!open;
  original.hidden=!open||idx<0;
  if(mode==='activity')$('#diagram h1').textContent=open?'接续条件':'上下游关系';
}
function paintLegs(active){
  for(const node of map.querySelectorAll('[data-leg]')){
    const lit=Number(node.dataset.leg)===active;
    if(node.localName==='path')node.setAttribute('visibility',lit?'visible':'hidden');
    else{
      node.setAttribute('aria-pressed',String(Number(node.dataset.leg)===idx));
      node.classList.toggle('leg-lit',lit);
    }
  }
}
function drawLegs(W){
  const {items,peer}=pick,source=items[0].u,target=items[0].dest;
  const n=items.length,cx=W/2,narrow=W<660,stacked=n>1&&W<n*167+30;
  const fs=narrow?14:15,gap=32,nodeH=56,nodeW=Math.min(286,W-32);
  const contentWidth=stacked?Math.min(W-100,460):Math.min(n===1?332:266,(W-24)/n-20);
  const mid=Math.min((W-24)/n,326);
  const ctx=document.createElement('canvas').getContext('2d');
  ctx.font='600 '+fs+'px "Microsoft YaHei",sans-serif';
  function lines(s){
    const limit=contentWidth-28;
    if(ctx.measureText(s).width<=limit)return [s];
    // Prefer a clause boundary so that words such as 紧急着陆 stay intact.
    const splits=[...s.matchAll(/[，。、]|(?=且|或|需)/gu)].map(m=>m.index+m[0].length)
      .map(i=>[s.slice(0,i),s.slice(i)])
      .filter(pair=>pair.every(row=>row.length>=3&&ctx.measureText(row).width<=limit))
      .sort((a,b)=>Math.abs(a[0].length-a[1].length)-Math.abs(b[0].length-b[1].length));
    if(splits.length)return splits[0];
    const tokens=s.match(/紧急着陆|自动着陆|主备链路|着陆点|备降点|“[^”]{1,8}”|UC-\d+|[A-Za-z0-9-]+|./gu)||[];
    const rows=[];
    let line='';
    for(const t of tokens){
      if(line&&ctx.measureText(line+t).width>limit&&!/^[，。、；”）\]]$/.test(t)){
        rows.push(line);line='';
      }
      line+=t;
    }
    if(line)rows.push(line.trim());
    return rows;
  }
  const labels=items.map(legText);
  const legs=items.map((e,j)=>{
    // Keep separate occurrences distinct even when their short labels match.
    const label=labels[j],same=labels.filter(s=>s===label).length>1;
    const phase=e.context.split(' / ').at(-2);
    const title=same?(phase&&labels.every((s,k)=>j===k||s!==label||items[k].context.split(' / ').at(-2)!==phase)
      ?shortGuard(phase)+' · '+label:label+' · '+(labels.slice(0,j).filter(s=>s===label).length+1)):label;
    const rows=lines('['+title+']');
    return {e,j,rows,h:22*rows.length,x:stacked?cx:cx+(j-(n-1)/2)*mid};
  });
  const y1=12+nodeH,y2=y1+gap,span=Math.max(...legs.map(l=>l.h))+22;
  let bottom=y2;
  for(const l of legs){
    l.y=stacked?bottom:y2;l.height=stacked?l.h+22:span;
    bottom=l.y+l.height+(stacked&&l.j<n-1?10:0);
  }
  const end=bottom+gap;
  map.setAttribute('viewBox','0 0 '+W+' '+(end+nodeH+12));
  map.setAttribute('aria-label',source.code+' '+source.name+' 到 '+target.code+' '+target.name+' 的接续条件');
  $('.subtitle').textContent='点击条件查看 '+source.code+' 时序解读';
  function endNode(u,y){
    const current=u===data[origin.value],toPeer=u===peer;
    const label=u.code+' '+u.name;
    const g=hot((toPeer?'展开用例 ':'返回上下游 ')+label,'leg-'+u.code,()=>toPeer?follow(u.code):selectGroup(null));
    rect(g,cx-nodeW/2,y,nodeW,nodeH,10,current?colors.blue:'#eff3ff',colors.blue,1.7,'outline');
    text(g,cx,y+16,u.code,13,current?'#e7ebff':colors.blue,650);
    text(g,cx,y+37,u.name,16,current?'white':colors.ink,700);
    if(toPeer)text(g,cx+nodeW/2-17,y+14,'↗',16,colors.blue,600);
  }
  endNode(source,12);
  const paths=[];
  for(const l of legs){
    const x=l.x,y=l.y;
    const left=cx-contentWidth/2,right=cx+contentWidth/2,cy=y+l.height/2;
    const a=stacked?'M'+cx+' '+y1+'v15H'+(left-26)+'V'+cy+'H'+left:
      'M'+cx+' '+y1+'v15H'+x+'V'+y;
    const b=stacked?'M'+right+' '+cy+'h26V'+(end-15)+'H'+cx+'V'+end:
      'M'+x+' '+(y+l.height)+'V'+(end-15)+'H'+cx+'V'+end;
    paths.push([a,b]);
    path(map,a,false,false);path(map,b,false);
  }
  for(const {j} of legs){
    const [a,b]=paths[j];
    path(map,a,true,false).dataset.leg=j;
    path(map,b,true).dataset.leg=j;
  }
  for(const {e,j,x,y,height,rows} of legs){
    const g=hot([legText(e),'查看时序解读'].filter(Boolean).join('\n'),'leg'+j,()=>{
      idx=j;paintLegs(j);legControls();
      if($('#diagram').classList.contains('zoom'))toggle('diagram',false);
      showOccurrence(true);
    });
    g.dataset.leg=j;g.classList.add('leg-choice');
    const w=contentWidth;
    rect(g,x-w/2,y,w,height,9,'white','#cbd5e9',1.25,'outline');
    g.onmouseenter=g.onfocus=()=>paintLegs(j);
    g.onmouseleave=g.onblur=()=>paintLegs(idx);
    const top=y+(height-(rows.length-1)*22)/2;
    rows.forEach((s,i)=>text(g,x,top+22*i,s,fs,colors.blue,620));
  }
  endNode(target,end);
  paintLegs(idx);
}


function drawHub(){
  const wrap=$('#mapwrap'),root=data[current];
  const input=groupLinks(root,'ins'),output=groupLinks(root,'outs');
  const width=Math.round(wrap.clientWidth);
  if(!width)return;
  const W=Math.max(320,Math.min(width,$('#diagram').classList.contains('zoom')?1880:1530));
  const compact=W<680,gutter=compact?57:88,space=W-gutter-18,cx=gutter+space/2;
  const cols=Math.max(1,Math.floor((space+12)/(compact?121:134)));
  const dense=!$('#diagram').classList.contains('zoom');
  const cardH=compact?72:dense?58:66,gap=dense?26:38,step=cardH+gap,midH=dense?58:70;
  const rows=list=>Math.ceil(list.length/cols);
  const cy=(dense?10:18)+rows(input)*step+midH/2;
  const H=cy+midH/2+rows(output)*step+(dense?10:18);
  lastWidth=width;map.replaceChildren();markers();
  map.style.minWidth='0';map.style.maxWidth=W+'px';
  if(pick){drawLegs(W);return}
  map.setAttribute('viewBox','0 0 '+W+' '+H);
  map.setAttribute('aria-label',root.code+' '+root.name+'，上游 '+input.length+' 个用例，下游 '+output.length+' 个用例');
  const cards=[];
  function rowLabel(y,label,count){
    const x=(gutter-10)/2;
    text(map,x,y-(count?9:0),label,compact?12:14,'#536886',620);
    if(count)text(map,x,y+11,count+' 个',12,'#667b96',540);
  }
  function card(x,y,w,u,group){
    const main=!group,h=main?midH:cardH,up=group?.kind==='ins';
    const key=main?'root':group.kind+'-'+u.code;
    const hint=main?'':'，查看接续条件';
    const g=hot(u.code+' '+u.name+hint,key,()=>selectGroup(group));
    if(group){g.dataset.kind=group.kind;g.dataset.peer=u.code}
    rect(g,x-w/2,y-h/2,w,h,main?12:10,main?colors.blue:'#fff',main?colors.blue:up?'#98c6c0':'#b9c6e0',1.45,'outline');
    if(group){
      const n=el('g',{transform:'translate('+(x+w/2-22)+' '+(y-h/2+9)+')',stroke:up?colors.teal:colors.blue,'stroke-width':1.5,'stroke-linecap':'round',fill:'none',opacity:'.72'},g);
      el('path',{d:group.items.length>1?'M6 1V5M1 10V5H11V10M6 5V10':'M3 2H10V9M10 2L2 10'},n);
    }
    const fs=main?17:compact?13:w<165?14:15;
    const chars=Array.from(u.name),cap=Math.floor((w-14)/fs);
    const split=chars.length>cap?Math.ceil(chars.length/2):0;
    text(g,x,y-(split?20:12),u.code,compact?11.5:13,main?'#e4e6ff':up?colors.teal:colors.blue,620);
    const lines=split?[chars.slice(0,split),chars.slice(split)]:[chars];
    lines.forEach((line,j)=>{
      const t=text(g,x,y+(split?-1+j*18:11),line.join(''),fs,main?'white':colors.ink,690);
      if(t.getComputedTextLength()>w-12){t.setAttribute('textLength',w-12);t.setAttribute('lengthAdjust','spacingAndGlyphs')}
    });
  }
  function branch(list,dir){
    if(!list.length)return;
    const n=rows(list),inbound=dir<0,neck=cy+dir*midH/2;
    const perRow=Math.ceil(list.length/n),pitch=Math.min(252,(space+12)/perRow),w=pitch-12;
    const lane=gutter-9;
    // Each row has its own bus and an outer spine for wrapped rows.
    // The source and destination share the same anchor coordinates for both line styles.
    for(let r=0;r<n;r++){
      const start=(inbound?n-1-r:r)*perRow,group=list.slice(start,start+perRow);
      const bus=neck+dir*(r*step+gap/2),near=bus+dir*gap/2;
      const coords=group.map((_,i)=>cx+(i-(group.length-1)/2)*pitch);
      const left=n>1?lane:coords[0],right=coords.at(-1);
      if(right>left)path(map,'M'+left+' '+bus+'H'+right,false,false);
      if(!r)path(map,inbound?'M'+cx+' '+bus+'V'+neck:'M'+cx+' '+neck+'V'+bus,false,inbound);
      else path(map,'M'+lane+' '+(bus-dir*step)+'V'+bus,false,false);
      group.forEach((group,i)=>{
        const x=coords[i],y=near+dir*cardH/2;
        path(map,inbound?'M'+x+' '+near+'V'+bus:'M'+x+' '+bus+'V'+near,false,!inbound);
        cards.push(()=>card(x,y,w,group.peer,group));
      });
    }
    rowLabel(neck+dir*(gap+cardH/2+(n-1)*step/2),inbound?'上游':'下游',list.length);
  }
  branch(input,-1);branch(output,1);
  rowLabel(cy,'当前');
  for(const draw of cards)draw();
  card(cx,cy,Math.min(space,258),root,null);
  const empty=!input.length&&!output.length;
  $('.subtitle').textContent=empty?'未找到明确接续，可直接查看下方时序图':!input.length?'仅有下游接续，选择用例查看条件':!output.length?'仅有上游接续，选择用例查看条件':'点选上游或下游用例，展开对应的跳转分支';
}
let lastWidth=0;
const hubObserver=new ResizeObserver(()=>{
  const width=$('#mapwrap').clientWidth;
  if(!host.isConnected||mode!=='activity'||!width||lastWidth===width)return;
  drawHub();
});
hubObserver.observe($('#mapwrap'));

function markers(){
  const defs=el("defs",{});
  for(const [id,c]of [["lit",colors.blue],["off",colors.wire]]){
    const m=el("marker",{id,markerWidth:9,markerHeight:9,refX:9,refY:4.5,orient:"auto",markerUnits:"userSpaceOnUse"},defs);
    el("path",{d:"M0 0L9 4.5 0 9Z",fill:c},m);
  }
}
function openPath(r,lo=0,hi=r.steps.length-1,at=lo,preserveRoot=false){
 const isolated=lo===hi&&!r.steps[lo]?.issue&&data[r.steps[lo]?.uc]?.row.id===r.steps[lo]?.row?.id&&r.steps[lo]?.marks.length;
 if((!valid(r)&&!isolated)||!r.steps[lo]||!r.steps[hi])return pathEvidence(r);
 pick=null;idx=0;
 if(!preserveRoot)current=r.steps[lo].uc;
 segmentPath={r,lo,hi};mode='path';page('');
 drawPath(Math.min(hi,Math.max(at,lo)));
}
function drawPath(i){
 const {r,lo,hi}=segmentPath,step=r.steps[i];if(!step||i<lo||i>hi)return;
 stage=i;mode='path';controls();
 pathPicker.hidden=false;pathPicker.replaceChildren();
 for(const x of related(current))pathPicker.add(new Option(x.code+'　'+x.name,x.id));
 pathPicker.value=r.id;
 pathPicker.onchange=()=>{const next=catalog().find(x=>x.id===pathPicker.value);if(next)openPath(next,0,next.steps.length-1,0,true);pathPicker.value=segmentPath.r.id};
 $('#prior').hidden=$('#later').hidden=$('#page').hidden=false;
 $('#prior').disabled=i===lo;$('#later').disabled=i===hi;$('#page').textContent=(i-lo+1)+' / '+(hi-lo+1);
 $('#prior').setAttribute('aria-label','上一步');$('#later').setAttribute('aria-label','下一步');
 $('#diagram h1').textContent=r.name;$('.subtitle').textContent=[r.status,...r.phases].join(' · ');
 $('.legend').hidden=true;
 const full=lo===0&&hi===r.steps.length-1;
 $('.lens').textContent=step.stepId+'  '+(step.review.includes('待核')?step.review:'当前步骤');
 $('#insight').textContent=step.summary;
 $('#source').disabled=false;$('#source').textContent='查看依据 ↗';$('#source').onclick=()=>pathEvidence(r,step);
 map.replaceChildren();markers();
 const count=hi-lo+1,W=Math.max(744,256*count+42),dx=256,x0=(W-dx*(count-1))/2,y=75,w=211;
 map.setAttribute('viewBox','0 0 '+W+' 191');map.setAttribute('aria-label',r.name+'，按步骤查看时序');
 map.style.minWidth=Math.min(W,Math.max(640,218*count))+'px';map.style.maxWidth=W+'px';
 el('circle',{cx:x0-w/2-34,cy:y,r:7.5,fill:colors.blue});
 path(map,'M'+(x0-w/2-26.5)+' '+y+'H'+(x0-w/2),true);
 for(let k=lo;k<=hi;k++){
  const s=r.steps[k],x=x0+(k-lo)*dx,chosen=i===k,done=k<=i;
  if(k>lo)path(map,'M'+(x-dx+w/2)+' '+y+'H'+(x-w/2),done);
  const g=hot(s.uc+' '+s.branch,'step'+k,()=>drawPath(k));
  g.dataset.stepId=s.stepId;g.setAttribute('aria-pressed',String(chosen));
  text(g,x,20,s.stepId+(s.review.includes('待核')?' · '+s.review:''),13,s.review.includes('待核')?'#9c5519':chosen?colors.blue:'#687994',640);
  if(chosen)rect(g,x-w/2-4,y-37,w+8,74,16,'#d7d9ff');
  rect(g,x-w/2,y-33,w,66,13,chosen?colors.blue:done?'#f0f2ff':'white',done?colors.blue:'#a4b5cf',1.6,'outline');
  text(g,x,y-13,s.uc,13.5,chosen?'#e3e6ff':colors.blue,660);
  text(g,x,y+11,cut(data[s.uc].name,13),15,chosen?'white':colors.ink,700);
  const label=Array.from(String(s.branch)),lines=Math.min(3,Math.ceil(label.length/15));
  for(let a=0;a<lines;a++)text(g,x,131+a*20,label.slice(15*a,15*(a+1)).join('')+(a===2&&label.length>45?'…':''),14,chosen?colors.blue:'#485d7b',chosen?670:480);
 }
 const wrap=$('#mapwrap'),mid=(x0+(i-lo)*dx)*map.getBoundingClientRect().width/W;
 if(mid-w/2<wrap.scrollLeft||mid+w/2>wrap.scrollLeft+wrap.clientWidth)wrap.scrollLeft=mid-wrap.clientWidth/2;
 const trail=$('#trail');trail.replaceChildren();
 const items=step.items;
 if(!step.marks.some(m=>m.s.kind==='msg'))trail.append(make('span','条件与说明 · 本步无独立消息','rp-note'));
 if(items.length)for(const [j,obj] of items.entries()){
   if(j)trail.append('→');
   const hit=step.marks.find(m=>obj.anchors?.includes(m.key));
   const b=btn([obj.actor,obj.label].filter(Boolean).join(' · '),()=>hit&&focusIndex(hit.i));
   b.disabled=!hit;trail.append(b);
 }else trail.append(make('span',i===hi?r.result:r.desc));
 if(!full&&valid(r))trail.append(btn('查看完整路径',()=>openPath(r,0,r.steps.length-1,i),'inline'));
 const u=data[step.uc];
 marksNow=step.marks.map(h=>anchor(u,h.i,h.s.kind==='msg'?'第 '+h.s.num+' 步':h.s.kind==='note'?'说明 · '+cut(h.s.text,12):cut(h.s.guard,16)));
 focus=marksNow.find(m=>m.s.kind==='msg')||marksNow[0];
 $('#seqtitle').textContent=u.code+'  '+u.name+' · 时序图';$('#count').textContent='共 '+u.count+' 条消息';
 showSequence();
}
function pathContext(u,index){
 if(mode!=='path'||!valid(segmentPath.r)||!Number.isInteger(index))return {};
 const {r}=segmentPath,s=r.steps[stage],msg=s.marks.find(h=>h.s.kind==='msg'&&h.s.num===index+1);
 if(!msg||u.code!==s.uc)return {};
 // Use only evidence up to this occurrence. Never infer an earlier
 // manoeuvre from a later step or from an alternative arm of this UC.
 const past=r.steps.slice(0,stage+1).flatMap(x=>[x.branch,...x.marks.filter(h=>x!==s||h.i<=msg.i).flatMap(m=>m.context)]);
 const hint=past.reverse().find(t=>/计划切换前遇障|暂停的是原航线任务|巡航段遇障|备降途中遇障|暂停的是备降任务|已在执行备降|接续原备降航段/.test(t));
 const task=!hint?null:/备降途中遇障|暂停的是备降任务|已在执行备降|接续原备降航段/.test(hint)?'diversion':'route';
 const lane=s.marks.filter(h=>h.i<msg.i&&h.s.kind==='msg'&&/^向[左右]侧子管道避让$/.test(h.s.text));
 return {task,corridorFrom:lane.length===1?lane[0].s.num-1:null};
}
function pathScope(){
 return mode==='path'?[segmentPath.r.id,segmentPath.r.hash,segmentPath.r.steps[stage].stepId,segmentPath.lo,segmentPath.hi].join('/'):'';
}
let token=0,selected=null;
const playPoint=btn('',()=>{
 const u=uc(focus.n),step=u.model.steps[selected];
 if(step?.kind==='msg')play(u,step.num-1);
});
playPoint.id='playPoint';$('#continue').before(playPoint);
function breakKey(u){return [u.row.id,pathScope()].join(':')}
// The sequence and the activity diagram share one vertical scroll surface.
// The expanded sequence has its own scroll surface, with the same SVG coordinates.
const viewport=host.closest('.uc-stage'),trace=$('#trace'),label=$('.seqlabel');
// Keep the condition picker in sight. The complete sequence is still the
// unchanged source diagram, with its own reading position and zoom controls.
const reading=make('section');
reading.id='leg-reading';reading.hidden=true;
reading.setAttribute('aria-label','本次接续的时序解读');
reading.setAttribute('aria-live','polite');
trace.before(reading);
function showReading(e,move){
  const {phase,headline,routes}=legReading(e);
  const head=make('div','','lr-head'),flow=make('div','','lr-flow');
  const open=btn('查看完整时序 ↓',()=>{
    if(pick?.items[idx]!==e||mode!=='activity')return;
    trace.hidden=$('footer').hidden=false;
    if(trace.classList.contains("zoom"))toggle("trace",false);
    if(resumeAt){
      viewport.scrollTop=resumeAt;
      scheduleRead();
    }else focusIndex(e.i);
    flowBack.focus({preventScroll:true});
  },'lr-open');
  open.setAttribute('aria-controls','trace');
  const back=btn('↑ 活动图',()=>{viewport.scrollTop=0;backHub.focus({preventScroll:true})},'lr-back');
  head.append(make('strong','时序解读'),back,make('span','','grow'),open);
  const from=make('div','','lr-from');
  from.append(make('span',e.u.code+(phase?' · '+phase:'')),make('strong',headline));
  const branch=make('div','','lr-branches');
  if(routes.length>1)flow.classList.add('split');
  for(const {edge,guard,effect} of routes){
    const active=edge===e;
    const row=make('div','','lr-row'+(active?' active':''));
    const label=make('span',guard,'lr-guard');
    const to=btn('',()=>follow(edge.code),'lr-to');
    to.append(make('span',edge.code),make('strong',edge.dest.name));
    to.setAttribute('aria-label','展开 '+edge.code+' '+edge.dest.name);
    if(effect)to.append(make('small',effect));
    if(active)row.setAttribute('aria-current','true');
    row.append(label,to);branch.append(row);
  }
  flow.append(from,branch);
  reading.replaceChildren(head,flow);
  reading.hidden=false;
  trace.hidden=$('footer').hidden=quickTop.hidden=true;
  if(!move){viewport.scrollTop=0;return}
  const bottom=reading.getBoundingClientRect().bottom;
  const area=viewport.getBoundingClientRect();
  if(bottom>area.bottom||bottom<area.top){
    const reveal=Math.min(bottom-area.bottom+14,reading.getBoundingClientRect().top-area.top-10);
    viewport.scrollTop+=reveal;
  }
}


const flowMode=()=>!trace.classList.contains('zoom');
const toolbarTop=()=>viewport.getBoundingClientRect().top;
let resumeAt=0,pendingRead=0,zoomStart=0,oldTop=0,zoomRow=0;
function goTop(){
  resumeAt=viewport.scrollTop;
  if(!reading.hidden){
    trace.hidden=$('footer').hidden=quickTop.hidden=true;
    $('.lr-open').textContent='继续阅读时序 ↓';
  }
  viewport.scrollTop=0;
  origin.focus({preventScroll:true});
  scheduleRead();
}
const flowBack=btn('阅读时序 ↓',()=>{
  if(flowBack.classList.contains('to-top')){goTop();return}
  const start=viewport.scrollTop+label.getBoundingClientRect().top-toolbarTop();
  viewport.scrollTop=Math.max(start,resumeAt);
  scheduleRead();
},'read-jump');
// A second target by the scrollbar only appears in unused sheet margins.
const quickTop=btn('',goTop,'read-top');
quickTop.hidden=true;
quickTop.innerHTML='<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3h12M4.5 11.5 10 6l5.5 5.5M10 6v11"/></svg>';
host.append(quickTop);
const activeContext=make('span','','read-context');
const track=make('input','','read-track');
track.type='range';track.min=1;track.setAttribute('aria-label','按消息步号定位');
label.prepend(flowBack);$('#count').before(activeContext);$('#count').after(track);
let readPoints=[];
function syncRead(){
  if(!host.isConnected||trace.hidden||!focus||!paper.firstChild){quickTop.hidden=true;return}
  const top=toolbarTop(),rect=label.getBoundingClientRect(),area=viewport.getBoundingClientRect();
  const h=Math.ceil(rect.height),docked=rect.top<=top+2;
  const action=mode==='refs'?'返回引用':mode==='path'?'返回路径':'返回活动图';
  const back=docked||viewport.scrollTop>Math.min(120,area.height*.2);
  const caption=back?'↑ '+action:resumeAt?'继续阅读 ↓':'阅读时序 ↓';
  if(flowBack.textContent!==caption)flowBack.textContent=caption;
  flowBack.classList.toggle('to-top',back);
  flowBack.hidden=!back&&trace.getBoundingClientRect().bottom<=area.bottom+1;
  const side=trace.getBoundingClientRect().right-$('#sheet').getBoundingClientRect().right;
  quickTop.hidden=!back||!flowMode()||side<72||!!$('.zoom')||viewport.scrollTop<area.height;
  if(!quickTop.hidden){
    quickTop.title=action;quickTop.setAttribute('aria-label',action);
    quickTop.style.left=Math.round(trace.getBoundingClientRect().right-55)+'px';
    quickTop.style.top=Math.round(Math.min(innerHeight,area.bottom)-65)+'px';
  }
  if(trace.style.getPropertyValue('--dock-h')!==h+'px')trace.style.setProperty('--dock-h',h+'px');
  const src=uc(focus.n),svg=paper.querySelector('svg');
  if(!svg||!readPoints.length)return;
  const viewBox=svg.viewBox.baseVal,frame=scroller.getBoundingClientRect();
  if(flowMode()&&src.count<12){
    const available=area.bottom-frame.top-viewport.scrollTop-9;
    const fit=Math.floor(available*viewBox.width/viewBox.height);
    const w=fit>=Math.min(.9*viewBox.width,frame.width*.91)?fit+'px':'100%';
    if(trace.style.getPropertyValue('--reading-short')!==w)trace.style.setProperty('--reading-short',w);
  }
  if(track.hidden)return;
  const bounds=svg.getBoundingClientRect();
  if(!bounds.height)return;
  const sy=viewBox.height/bounds.height;
  const y=($('#frozen svg').getBoundingClientRect().bottom-bounds.top)*sy;
  const bottom=(Math.min(flowMode()?area.bottom:innerHeight,frame.bottom)-bounds.top)*sy;
  let lo=0,hi=readPoints.length-1;
  while(lo<hi){
    const m=(lo+hi)>>1;
    if(readPoints[m].bottom<=y)lo=m+1;else hi=m;
  }
  if(!track.matches(':active')&&document.activeElement!==track)track.value=lo+1;
  let last=lo;
  while(last+1<readPoints.length&&readPoints[last+1].top<bottom)last++;
  const visible=readPoints[lo].top<bottom&&readPoints[lo].bottom>y;
  const text=visible?'可见 '+(lo+1)+(last>lo?'–'+(last+1):'')+' / '+src.count+' 步':src.count+' 条消息';
  if($('#count').textContent!==text)$('#count').textContent=text;
}
track.oninput=()=>{
  const i=uc(focus.n).model.steps.findIndex(s=>s.kind==='msg'&&s.num===Number(track.value));
  if(i>=0)focusIndex(i);
};
function scheduleRead(){
  if(pendingRead)return;
  pendingRead=requestAnimationFrame(()=>{pendingRead=0;syncRead()});
}
viewport.addEventListener('scroll',scheduleRead,{passive:true});
scroller.addEventListener('scroll',scheduleRead,{passive:true});
const readObserver=new ResizeObserver(scheduleRead);
readObserver.observe(label);readObserver.observe(viewport);readObserver.observe(trace);
function readPosition(target,move){
  if(!move){viewport.scrollTop=0;scheduleRead();return}
  const header=label.offsetHeight,head=$('#frozen svg').getBoundingClientRect().height;
  const pos=target.getBoundingClientRect(),top=toolbarTop();
  const line=viewport.scrollTop+pos.top-top;
  const before=Math.max(30,(viewport.clientHeight-header-head-pos.height)*.34);
  const start=viewport.scrollTop+scroller.getBoundingClientRect().top-top-header;
  viewport.scrollTop=Math.max(0,start,line-header-head-before);
  scheduleRead();
}
function positionBeforeZoom(full){
  const ref=paper.getBoundingClientRect();
  if(full)oldTop=viewport.scrollTop;
  zoomRow=($('#frozen svg').getBoundingClientRect().bottom-ref.top)/Math.max(1,ref.height);
  return !full&&Math.abs(scroller.scrollTop-zoomStart)>2;
}
function positionAfterZoom(full,moved){
  const rect=paper.getBoundingClientRect(),offset=zoomRow*rect.height-$('#frozen svg').getBoundingClientRect().height;
  if(full){
    scroller.scrollTop=offset;zoomStart=scroller.scrollTop;
  }else if(moved){
    viewport.scrollTop+=rect.top+offset-toolbarTop()-label.offsetHeight;
  }else viewport.scrollTop=oldTop;
  scheduleRead();
}


function clearHighlight(){
  const prev=paper.querySelector('.chosen');
  if(prev?.classList.contains('lr-mark')){
    prev.textContent=prev.textContent;
    prev.classList.remove('lr-mark');
  }
  prev?.classList.remove('chosen');
  paper.querySelector('.halo')?.remove();
}
function markClause(node,i){
  const e=mode==='activity'&&pick?.items[idx];
  if(!e||e.i!==i||e.u!==uc(focus.n)||node.localName!=='text'||node.children.length)return node;
  const raw=node.textContent;
  if(!raw.endsWith(e.text))return node;
  const offset=raw.length-e.text.length,{start,end}=legSpan(e);
  if(start===0&&end===e.text.length)return node;
  node.classList.add('lr-mark');
  node.textContent=raw.slice(0,offset+start);
  const target=el('tspan',{class:'lr-target'},node);
  target.textContent=e.text.slice(start,end);
  node.append(raw.slice(offset+end));
  return target;
}
function focusIndex(i,move=true){
  const item=uc(focus.n).model.steps[i];
  const elmt=paper.querySelector(item.kind==="msg"?'[data-msg="'+item.num+'"]':'[data-uc-point="'+i+'"]');
  if(!elmt)return;
  selected=i;updatePlay();
  clearHighlight();
  elmt.classList.add("chosen");
  const target=item.kind==='note'?markClause(elmt,i):elmt;
  if(item.kind!=="msg"){
    const b=target.getBBox(),h=rect(elmt.ownerSVGElement,b.x-5,b.y-3,b.width+10,b.height+6,4,"#e5eaff","#98a2e2",1,"halo");
    h.setAttribute("pointer-events","none");elmt.before(h);
  }
  const a=target.getBoundingClientRect(),bounds=scroller.getBoundingClientRect(),frozen=$("#frozen svg").getBoundingClientRect().height;
  const pad=22;
  if(flowMode())readPosition(elmt,move);else scroller.scrollTop+=a.top-bounds.top-frozen-pad;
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
function showSequence(move=true){
  resumeAt=0;
  const edge=pick?.items[idx];
  activeContext.textContent=mode==='activity'&&pick?
    (edge?legText(edge)+' ':'')+'→ '+pick.items[0].code+' '+pick.items[0].dest.name:'';
  activeContext.title=edge?.text||'';
  const u=uc(focus.n),id=++token;
  if(paper.dataset.uc!==u.code){
    paper.dataset.uc=u.code;
    SeqView.render(paper,u.src,index=>play(u,index));
    const svg=paper.querySelector("svg");freezeHeads(svg);
    readPoints=Array.from(svg.querySelectorAll('[data-msg]'),node=>{
      const top=node.y.baseVal.value;
      return {top,bottom:top+node.height.baseVal.value};
    });
    track.hidden=u.count<8;track.max=u.count;
    trace.style.removeProperty('--reading-short');
    if(svg.querySelectorAll("[data-msg]").length!==u.count)throw Error("消息未对齐");
    const picker=$("#seek");picker.replaceChildren(new Option("定位步骤…",""));
    u.model.steps.forEach((s,i)=>{
      let name=s.kind==="msg"?"第 "+s.num+" 步　"+s.text+"  "+(s.code||""):s.guard?"["+s.guard+"]":s.kind==="note"?"说明 · "+s.text:"";
      if(s.kind==="else"&&s.guard?.startsWith("其他用例已提交指点备降指令"))name=s.guard.includes("悬停后失联")?"[A6 已收到操控员的备降指令，且未发生悬停后失联]":"[A6 已收到操控员的备降指令]";
      if(name)picker.add(new Option(name,i));
    });
    paper.querySelectorAll("[data-uc-point]").forEach(t=>{
      const i=+t.dataset.ucPoint;
      t.onclick=()=>{focusIndex(i);showInfo("时序原文",[{n:focus.n,s:u.model.steps[i],caption:u.name}])};
    });
  }
  const spots=$("#spots");
  let marks=marksNow;

  selected=null;updatePlay();
  spots.replaceChildren();
  for(const a of marks){
    const b=document.createElement("button");b.textContent=a.caption;b.dataset.step=a.i;
    b.onclick=()=>focusIndex(a.i);spots.append(b);
  }
  $("#reset").onclick=()=>focusIndex(focus.i);
  $("#first").onclick=()=>{
    if(flowMode())viewport.scrollTop+=scroller.getBoundingClientRect().top-toolbarTop()-label.offsetHeight;
    ++token;scroller.scrollTop=0;scroller.scrollLeft=0;selected=null;updatePlay();
    $("#seek").value="";clearHighlight();
    spots.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed","false"));
  };
  requestAnimationFrame(()=>{if(id===token&&host.isConnected&&!trace.hidden)focusIndex(focus.i,move)});
}
function toggle(id,force){
  const section=$("#"+id),b=$(id==="diagram"?"#magnify":"#zoomseq");
  const full=force===undefined?!section.classList.contains("zoom"):force;
  const moved=id==="trace"&&positionBeforeZoom(full);
  section.classList.toggle("zoom",full);
  const title=full?"返回双图":id==="diagram"?"放大活动图":"展开时序图";
  if(id==="diagram")b.textContent=title;
  else{
    b.title=title;b.setAttribute("aria-label",title);
    b.querySelector("path").setAttribute("d",full?"M3 8h5V3M12 3v5h5M3 12h5v5M12 17v-5h5":"M8 3H3v5M12 3h5v5M8 17H3v-5M12 17h5v-5");
  }
  b.setAttribute("aria-pressed",String(full));
  if(id==="trace")positionAfterZoom(full,moved);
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
 const u=uc(focus.n),bp=playBreak[breakKey(u)],step=u.model.steps[selected];
 const pointed=mode==="path"&&marksNow.some(m=>m.i===selected&&m.s.kind==="msg");
 playPoint.hidden=!pointed;
 if(pointed)playPoint.textContent="播放第 "+step.num+" 步";
 $("#continue").textContent=bp?.source===u.src&&bp.scope===pathScope()?"断点续播":"播放用例";
 $("#fromHere").hidden=u.model.steps[selected]?.kind!=="msg";
 $("#jdFollow").hidden=u.code===current;
}
function play(u,index,continuous=false){
 const key=breakKey(u),stored=playBreak[key],from=Number.isInteger(index),single=from&&!continuous;
 const scope=pathScope(),bp=!from&&stored?.source===u.src&&stored.scope===scope?stored:null;
 $("#ptitle").textContent=u.code+"　"+u.name+" · 时序动画";
 $("#player").showModal();
 let cursor;
 mountAnimation($("#mount"),u.src,u.row.id,{...pathContext(u,index),single,resumeAt:from?index:bp?.step,position:bp?.position,speed:bp?.speed,
   onEnd(step,speed,position){cursor=step;playBreak[key]={step,speed,source:u.src,position,scope}},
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
if(window.UCMotion?.inspectMapping){
  const audit=document.createElement("button");
  audit.type="button";audit.textContent="动画映射检查";
  audit.onclick=()=>mappingPanel(uc(focus.n)?.row.id);
  menu.append(audit);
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
$("#about").onclick=()=>showInfo("怎样读这张图",[],
 "用例活动图按 A04 时序中的明确接续归组。上游指向当前用例，当前用例指向下游。点选相邻用例展开接续分支。各分支可能发生在不同阶段，按原文先后排列。选择条件可查看时序解读，点击目标可展开该用例。查看完整时序时定位到写明接续的原文。",
 "场景推演按 A12 已编路径展示，可从运行场景查看 A02 关联。引用依据单独收录其他提及，包括结果字段和暂时无法定位的目标。");
$("#magnify").onclick=()=>toggle("diagram");$("#zoomseq").onclick=()=>toggle("trace");
$("#seek").onchange=e=>{if(e.target.value!=="")focusIndex(+e.target.value)};
$("#detail").onclick=()=>showUC(uc(focus.n).row);
$("#toCatalog").onclick=()=>{sel.mode="overview";renderChips();renderList(document.getElementById("ucSearch").value);renderMain()};
origin.onchange=()=>{
  const target=origin.value,scope=browsing||mode;
  follow(target,scope==='refs'?'refs':'activity');
  if(!['refs','activity'].includes(scope)&&library)browse('related');
};
$("#prior").onclick=()=>{if(mode==='path')drawPath(stage-1)};
$("#later").onclick=()=>{if(mode==='path')drawPath(stage+1)};
function restore(saved){
 if(!saved){switchView('activity');return}
 current=saved.current;mode=saved.mode;
 if(mode==='path'){
   const r=related(current).find(x=>x.id===saved.id&&valid(x));
   if(!r){switchView('activity');return}
   openPath(r,saved.lo,saved.hi,saved.stage,true);
 }else{
   pick=saved.kind?groupLinks(data[current],saved.kind).find(g=>g.code===saved.peer):null;
   idx=pick?.items[saved.idx]?saved.idx:mode==="activity"&&pick?-1:0;
   explore();
 }
 const ticket=token;
 if(saved.selected!=null&&!(pick&&idx<0))requestAnimationFrame(()=>{if(ticket===token&&host.isConnected&&!trace.hidden&&uc(focus.n)?.model.steps[saved.selected])focusIndex(saved.selected,mode!=="activity"||!pick)});
}

$("#history").onclick=()=>restore(history.pop());
function escape(e){
 if(e.key!=="Escape"||$("dialog[open]"))return;
 if(!menu.hidden){setMenu(false);more.focus();return}
 const z=$(".zoom");if(z)toggle(z.id,false);else if(mode==="activity"&&pick&&!browsing)selectGroup(null);
}
document.addEventListener("keydown",escape);
disposeJourney=()=>{
  hubObserver.disconnect();readObserver.disconnect();cancelAnimationFrame(pendingRead);
  viewport.removeEventListener('scroll',scheduleRead);scroller.removeEventListener('scroll',scheduleRead);
  ++token;document.removeEventListener("keydown",escape);document.removeEventListener("pointerdown",dismiss,true);
  if($("#player").open)UcPlay.finish();
  journeyMemo={...save(),stamp,history};if(browsing)initialShelf=browsing;
  disposeJourney=null;
};
restore(memo);if(initialShelf){const key=initialShelf;initialShelf="";browse(key)}


}

    renderChips();
    renderList("");
    renderMain();
    registerDataChange();
    if (typeof strip === "function") strip("v" + VER);
  };
  init();
})(source);
};
