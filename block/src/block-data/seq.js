/* ---------- 静态时序图渲染（从 UC 动画渲染页复用解析器的精简版） ---------- */
(function(){
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent){
    var e = document.createElementNS(NS, tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(p, x, y, s, size, fill, anchor, weight){
    var t = el("text", { x: x, y: y, fill: fill || "#1f2328", "font-size": size || 13,
      "text-anchor": anchor || "middle", "font-weight": weight || "400" }, p);
    t.textContent = s; return t;
  }

  function parse(mermaid){
    var parts = [], steps = [], blocks = [], stack = [], boxes = [], unknown = [];
    var curBox = null, num = 0;
    mermaid.split("\n").forEach(function(raw){
      var s = raw.trim();
      if (!s || s.indexOf("%%") === 0 || s.indexOf("sequenceDiagram") === 0 || s.indexOf("autonumber") === 0) return;
      var m;
      if (/^box\b/.test(s)){
        curBox = { label: s.replace(/^box\s*/, "").replace(/rgb\([^)]*\)/g, "").replace(/\s+/g, " ").trim(), members: [] };
        boxes.push(curBox); return;
      }
      if ((m = s.match(/^(actor|participant)\s+(\w+)\s+as\s+(.+)$/))){
        parts.push({ alias: m[2], name: m[3].trim() });
        if (curBox) curBox.members.push(m[2]);
        return;
      }
      if ((m = s.match(/^(alt|opt|loop|par|critical|break|rect)\b\s*(.*)$/))){
        var type = m[1], guard = m[2].trim();
        if (type === "rect") guard = "rect";
        stack.push({ type: type, guard: guard, start: steps.length });
        steps.push({ sourceText:s, kind: "block", type: type, guard: guard, id: stack.length });
        return;
      }
      if ((m = s.match(/^(else|and|option)\b\s*(.*)$/))){
        steps.push({ sourceText:s, kind: "else", operator: m[1], guard: m[2].trim() || "", id: stack.length }); return;
      }
      if (s === "end"){
        if (stack.length){
          var b = stack.pop();
          steps.push({ sourceText:s, kind: "blockend", type: b.type, id: b.start });
          blocks.push({ type: b.type, guard: b.guard, start: b.start, end: steps.length - 1 });
        } else if (curBox) curBox = null;
        return;
      }
      if (/^(activate|deactivate|title|autonumber)\b/.test(s)) return;
      if (/^links?\b/.test(s)) return;
      if ((m = s.match(/^Note\s+over\s+([^:]+):\s*(.+)$/))){
        steps.push({ sourceText:s, kind: "note", over: m[1].trim(), text: m[2].trim() }); return;
      }
      if ((m = s.match(/^Note\s+(left of|right of)\s+(\w+)\s*:\s*(.+)$/))){
        steps.push({ sourceText:s, kind: "note", over: m[2], text: m[3].trim() }); return;
      }
      if ((m = s.match(/^(\w+)\s*(--?>>|--?x|--?\)|--?>)\s*[+-]?(\w+)\s*:\s*(.+)$/))){
        var label = m[4].trim(), code = null;
        var cm = label.match(/[（(]([A-Z]{2,4}-\d{2}-\d{2})[）)]/);
        if (cm){ code = cm[1]; label = label.replace(/[（(][A-Z]{2,4}-\d{2}-\d{2}[）)]/, "").trim(); }
        num += 1;
        steps.push({ sourceText:s, kind: "msg", frm: m[1], to: m[3], arrow: m[2], dashed: m[2].indexOf("--") === 0, text: label, code: code, num: num });
        return;
      }
      unknown.push(s);
    });
    return { parts: parts, steps: steps, boxes: boxes, blocks: blocks, unknown: unknown };
  }

  function measureW(str, fs){
    var w = 0;
    for (var i = 0; i < str.length; i++) w += str.charCodeAt(i) > 255 ? fs : fs * 0.56;
    return w;
  }
  function wrapByW(str, fs, maxW){
    var lines = [], cur = "", w = 0;
    for (var i = 0; i < str.length; i++){
      var ch = str.charAt(i), cw = ch.charCodeAt(0) > 255 ? fs : fs * 0.56;
      if (w + cw > maxW && cur){ lines.push(cur); cur = ch; w = cw; }
      else { cur += ch; w += cw; }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  var BOX_TINTS = [["#EEF2FC", "#B9C6E6"], ["#F3F0FA", "#C9BEE4"], ["#EDF6F4", "#AED4CC"], ["#FDF3EC", "#E5C4AC"]];

  /* 渲染整张时序图到 container（自动高度，不截断） */
  function render(container, mermaid, onPick){
    container.innerHTML = "";
    var P = parse(mermaid || "");
    if (!P.parts.length){
      container.innerHTML = '<div class="seq-empty">该 UC 没有可解析的时序图源码</div>';
      return;
    }
    var cw = (container.parentNode && container.parentNode.clientWidth) || 0;
    var narrow = cw && cw < 700;
    var W = narrow ? 760 : 940, L = narrow ? 56 : 70, R = W - L, TOP = 96, ROW = 44;
    var n = P.parts.length;
    P.steps.forEach(function(st){
      if(st.kind==="block" || st.kind==="else")
        W=Math.max(W,measureW(st.guard,13)+172+st.id*20);
    });
    R=W-L;
    var slot = (R - L) / Math.max(n, 1), xs = {};
    P.parts.forEach(function(p, i){ xs[p.alias] = L + slot * (i + 0.5); });
    var H = TOP + P.steps.length * ROW + 46;
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", style: "display:block;max-width:" + W + "px;margin:0 auto" }, container);

    P.boxes.forEach(function(b, bi){
      var mem = b.members.filter(function(a){ return xs[a] !== undefined; });
      if (!mem.length) return;
      var x1 = Math.max(4, Math.min.apply(null, mem.map(function(a){ return xs[a]; })) - slot / 2 + 4);
      var x2 = Math.min(W - 4, Math.max.apply(null, mem.map(function(a){ return xs[a]; })) + slot / 2 - 4);
      var tint = BOX_TINTS[bi % BOX_TINTS.length];
      el("rect", { x: x1, y: 10, width: x2 - x1, height: H - 14, rx: 6, fill: tint[0], stroke: tint[1], "stroke-width": 1 }, svg);
      el("rect", { x: x1, y: 10, width: x2 - x1, height: 24, rx: 6, fill: tint[1], opacity: 0.55 }, svg);
      txt(svg, (x1 + x2) / 2, 27, b.label || "分组", 14, "#3b4560", "middle", "700");
    });

    P.parts.forEach(function(p){
      var cx = xs[p.alias], w = Math.max(58, Math.min(slot - 8, 150));
      el("rect", { x: cx - w / 2, y: 40, width: w, height: 38, rx: 5, fill: "#fff", stroke: "#7c89a8", "stroke-width": 1.4 }, svg);
      txt(svg, cx, 65, p.name, 15, "#22304a", "middle", "700");
      el("line", { x1: cx, y1: 78, x2: cx, y2: H - 8, stroke: "#93a0b8", "stroke-width": 1.4, "stroke-dasharray": "6 6" }, svg);
    });

    function yOf(i){ return TOP + i * ROW + ROW * 0.55; }
    function condition(st, y, separator, step){
      var inset=14+Math.max(0,st.id-1)*9, c=st.type==="loop"?"#2E7D32":"#42469A";
      var op=st.operator||st.type, badge=measureW(op,12)+20, x=inset+badge+10;
      if(separator)el("line",{x1:inset,x2:W-inset,y1:y-15,y2:y-15,stroke:c,"stroke-dasharray":"7 5"},svg);
      el("path",{d:"M"+inset+" "+(y-10)+"h"+badge+"v12l-7 7h-"+(badge-7)+"Z",fill:"#EEF2FC",stroke:c},svg);
      txt(svg,inset+7,y+4,op,12,c,"start","700");
      if(st.guard){
        el("rect",{x:x-3,y:y-11,width:measureW(st.guard,13)+25,height:20,fill:"#fff"},svg);
        var label=txt(svg,x,y+4,"["+st.guard+"]",13,c,"start","600");
        label.setAttribute("data-guard",st.guard);
        label.setAttribute("data-uc-point",step);
      }
    }
    P.blocks.forEach(function(b){
      var st=P.steps[b.start], inset=14+Math.max(0,st.id-1)*9;
      var y1=yOf(b.start)-15, y2=yOf(b.end)+10;
      el("rect",{x:inset,y:y1,width:W-2*inset,height:y2-y1,rx:3,fill:"none",stroke:"#7286AA","stroke-width":1.4},svg);
      condition(st,y1+10,false,b.start);
    });
    function tip(st,x,y,dir,color){
      var base=x-10*dir;
      if(st.arrow.endsWith("x"))el("path",{d:"M"+(x-5)+" "+(y-5)+"l10 10m-10 0l10 -10",stroke:color,"stroke-width":2},svg);
      else if(st.arrow.endsWith(")"))el("path",{d:"M"+base+" "+(y-5)+"L"+x+" "+y+"L"+base+" "+(y+5),stroke:color,"stroke-width":2,fill:"none"},svg);
      else if(st.arrow.endsWith(">>"))el("polygon",{points:x+","+y+" "+base+","+(y-5)+" "+base+","+(y+5),fill:color},svg);
    }

    P.steps.forEach(function(st, i){
      if (!st || st.kind === "block" || st.kind === "blockend") return;
      if(st.kind==="else"){condition(st,yOf(i),true,i);return;}
      var y = yOf(i);
      if (st.kind === "msg"){
        var x1 = xs[st.frm] !== undefined ? xs[st.frm] : 120;
        var x2 = xs[st.to] !== undefined ? xs[st.to] : W - 120;
        var color = /^ACT-/.test(st.code) ? "#2E7D32" : /^IF-/.test(st.code) ? "#42469A" : "#4b5563";
        if (x1 === x2){
          el("path", { d: "M " + x1 + " " + y + " h 62 v 15 h -62", "stroke-dasharray":st.dashed?"7 5":"", fill: "none", stroke: color, "stroke-width": 1.4 }, svg);
          tip(st,x1,y+15,-1,color);
        } else {
          el("line", { x1: x1, y1: y, x2: x2, y2: y, stroke: color, "stroke-width": 1.4, "stroke-dasharray": st.dashed ? "7 5" : "" }, svg);
          var dir = x2 > x1 ? 1 : -1;
          tip(st,x2,y,dir,color);
        }
        var cx0 = Math.min(x1, x2) + (x1 === x2 ? 74 : 16);
        el("circle", { cx: cx0 - 7, cy: y + 15, r: 9, fill: "#9aa3b2" }, svg);
        txt(svg, cx0 - 7, y + 19, String(st.num), 10, "#fff", "middle", "700");
        var lbl = (st.text || "") + (st.code ? "（" + st.code + "）" : "");
        var est = measureW(lbl, 13.5);
        if (x1 === x2){
          // 自调用：标签单行居中放在循环箭头正上方；超出画布边缘时向里收
          var loopCx = x1 + 31;
          var sxt = Math.round(loopCx - est / 2);
          sxt = Math.max(8, Math.min(sxt, W - 20 - est));
          if (est <= W - 28){
            txt(svg, sxt, y - 8, lbl, 13.5, color, "start", "400");
          } else {
            var slines = wrapByW(lbl, 13.5, Math.max(120, W - 28));
            slines.forEach(function(ln, k){
              txt(svg, 8, y - 8 - (slines.length - 1 - k) * 16, ln, 13.5, color, "start", "400");
            });
          }
        } else {
          var tx0 = cx0 + 7;
          if (tx0 + est > W - 20) tx0 = Math.max(Math.min(x1, x2) + 12, W - 20 - est);
          var avail = W - 20 - tx0;
          if (est <= avail) txt(svg, tx0, y - 8, lbl, 13.5, color, "start", "400");
          else {
            var lines = wrapByW(lbl, 13.5, Math.max(120, avail));
            lines.forEach(function(ln, k){
              txt(svg, tx0, y - 8 - (lines.length - 1 - k) * 16, ln, 13.5, color, "start", "400");
            });
          }
        }
      } else if (st.kind === "note"){
        el("rect", { x: 56, y: y - 15, width: W - 112, height: 30, rx: 3, fill: "#FFFDF6", stroke: "#C9A227", "stroke-width": 1 }, svg);
        var noteTxt = "Note  " + st.text;
        var nfs = 13;
        var nw = measureW(noteTxt, nfs);
        var navail = W - 112 - 16;
        if (nw > navail) nfs = Math.max(9.5, nfs * navail / nw);
        txt(svg, 66, y + 5, noteTxt, nfs, "#6b5a12", "start", "400").setAttribute("data-uc-point",i);
      }
    });
    if(typeof onPick==="function")P.steps.forEach(function(st,i){
      if(st.kind!=="msg")return;
      var hit=el("rect",{x:0,y:yOf(i)-ROW*.55,width:W,height:ROW,fill:"transparent",cursor:"pointer","data-arrow":st.arrow,"data-msg":st.num,role:"button",tabindex:0,"aria-label":"播放时序 "+st.num+" "+st.text},svg);
      el("title",{},hit).textContent="播放时序 "+st.num+" · "+st.text;
      hit.onclick=function(){onPick(st.num-1)};
      hit.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();onPick(st.num-1)}};
    });
    return P;
  }

function validateMermaid(text){
  const errs=[], warns=[];
  if(!text||text.indexOf("sequenceDiagram")<0) return {errs:["缺少 sequenceDiagram 声明，无法解析"],warns:[]};
  const stack=[]; const declared=new Set(); const used=new Set(); const codes=Object.create(null);
  let inBox=0;
  text.split("\n").forEach((raw,idx)=>{
    const s=raw.trim(), ln=idx+1;
    if(!s||s.startsWith("%%")||/^sequenceDiagram/.test(s)||/^autonumber/.test(s)) return;
    if(/^box\b/.test(s)){ inBox++; return; }
    if(s==="end"){
      if(stack.length) stack.pop();
      else if(inBox>0) inBox--;
      else errs.push(`第 ${ln} 行：多余的 end`);
      return;
    }
    let m;
    if(m=s.match(/^(actor|participant)\s+(\w+)\s+as\s+(\S.*)$/)){ declared.add(m[2]); return; }
    if(m=s.match(/^(alt|opt|loop|par|critical|break|rect)\b\s*(.*)$/)){
      if(m[1]!=="rect" && !m[2].trim()) warns.push(`第 ${ln} 行：${m[1]} 缺少条件描述`);
      stack.push(m[1]); return;
    }
    if(m=s.match(/^(else|and|option)\b\s*(.*)$/)){
      if(stack[stack.length-1]!==({else:"alt",and:"par",option:"critical"})[m[1]]) errs.push("第 "+ln+" 行分支与外层片段不匹配");
      if(!m[2].trim()) warns.push("第 "+ln+" 行缺少分支条件");
      return;
    }
    if(/^Note\s+(over|left of|right of)\s+/.test(s)){
      const who=s.replace(/^Note\s+(over|left of|right of)\s+/,"").split(":")[0].split(",");
      who.forEach(a=>used.add(a.trim()));
      return;
    }
    if(m=s.match(/^(\w+)\s*(--?>>|--?x|--?\)|--?>)\s*[+-]?(\w+)\s*:\s*(.*)$/)){
      used.add(m[1]); used.add(m[3]);
      if(m[2]==="->"||m[2]==="-->")warns.push("第 "+ln+" 行缺少箭头，请明确消息方向");
      if(/[>)x]\s*[+-]\w+\s*:/.test(s.split(":")[0]+":"))warns.push("第 "+ln+" 行仅显示消息，未绘制激活条");
      if(!m[4].trim()) errs.push(`第 ${ln} 行：消息缺少文字`);
      const cm=m[4].match(/[（(]([A-Z]{2,4}-\d{2}-\d{2})[）)]/);
      if(cm){
        const c=cm[1], nm=m[4].replace(/[（(][A-Z]{2,4}-\d{2}-\d{2}[）)]/,"").trim();
        if(codes[c] && codes[c].name!==nm) errs.push(`第 ${ln} 行：编号 ${c} 重复使用且名称不同（第 ${codes[c].ln} 行为「${codes[c].name}」）`);
        else if(!codes[c]) codes[c]={name:nm,ln};
      }
      return;
    }
    if(/^(activate|deactivate)\b/.test(s)){warns.push("第 "+ln+" 行未绘制激活条");return;}
    errs.push(`第 ${ln} 行：无法识别「${s.slice(0,28)}」`);
  });
  if(stack.length) errs.push(`有 ${stack.length} 个块缺少 end（${stack.join("、")}）`);
  if(inBox>0) errs.push(`有 ${inBox} 个 box 缺少 end`);
  if(!declared.size)errs.push("请声明参与方");
  if(declared.size){
    [...used].forEach(a=>{ if(a && !declared.has(a)) errs.push(`参与方「${a}」未声明 actor/participant`); });
  }
  if(!/^\s*sequenceDiagram\s*$/m.test(text))errs.push("请单独声明 sequenceDiagram");
  if(!/^\s*\w+\s*(?:--?>>|--?x|--?\)|--?>)\s*[+-]?\w+\s*:\s*\S/m.test(text))errs.push("未找到消息");
  return {errs,warns};
}
  window.SeqView = { parse: parse, render: render, validate: validateMermaid };
})();
